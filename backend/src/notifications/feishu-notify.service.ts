import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';

/** 两个飞书群：询盘（报价/样品）与加入我们（合作申请） */
export type FeishuGroup = 'inquiry' | 'join';

export const FEISHU_GROUP_LABELS: Record<FeishuGroup, string> = {
  inquiry: '询盘',
  join: '加入我们',
};

const SITE_LABELS: Record<string, string> = {
  cn: '中文站',
  en: '英文站',
};

const INTENT_LABELS: Record<string, string> = {
  partner: '合作申请',
  quote: '报价请求',
  sample: '样品请求',
};

const BUSINESS_TYPE_LABELS: Record<string, string> = {
  distributor: '经销商 (distributor)',
  agent: '代理商 (agent)',
  wholesaler: '批发商 (wholesaler)',
  retailer: '零售商 (retailer)',
  manufacturer: '生产/OEM (manufacturer)',
  gift_group: '礼品团购·企业采购 (gift_group)',
  ecommerce: '跨境电商·线上渠道 (ecommerce)',
  other: '其他 (other)',
};

/** 两个群各用一个主题色区分（询盘暖色 / 加入我们品牌深蓝） */
const GROUP_CARD_TEMPLATES: Record<FeishuGroup, 'orange' | 'indigo'> = {
  inquiry: 'orange',
  join: 'indigo',
};

/** 单次请求超时，避免飞书抖动拖住进程 */
const REQUEST_TIMEOUT_MS = 8000;

/** 提交入口（由 site + intent 唯一确定）→ 投递的群 + 卡片展示名 */
export interface SubmitEntry {
  group: FeishuGroup;
  /** 卡片里的「来源入口」，对应页面上的按钮 */
  label: string;
  /** 提交类型，用于卡片标题 */
  intentLabel: string;
}

/**
 * 按入口按钮决定投递的群：
 * - 英文站 Quote（/en/partner?intent=quote）→ 「询盘」
 * - 英文站 Sample（/en/partner?intent=sample）→ 「询盘」
 * - 英文站 Partnership Application（/en/partner?intent=partner）→ 「加入我们」
 * - 中文站「提交合作申请」（/partner）→ 「加入我们」
 * 现有 site + intent 已足以区分三个入口，无需前端新增字段。
 */
const ENTRY_BY_SITE_INTENT: Record<string, SubmitEntry> = {
  'en:quote': { group: 'inquiry', label: '英文站 · Quote', intentLabel: '报价请求' },
  'en:sample': { group: 'inquiry', label: '英文站 · Sample', intentLabel: '样品请求' },
  'en:partner': {
    group: 'join',
    label: '英文站 · Partnership Application',
    intentLabel: '合作申请',
  },
  'cn:partner': {
    group: 'join',
    label: '中文站 · 提交合作申请',
    intentLabel: '合作申请',
  },
};

export function resolveEntry(site: string, intent: string): SubmitEntry {
  const known = ENTRY_BY_SITE_INTENT[`${site}:${intent}`];
  if (known) return known;
  // 兜底：未登记的入口按 intent 归类，并如实展示站点与类型
  return {
    group: intent === 'partner' ? 'join' : 'inquiry',
    label: `${SITE_LABELS[site] ?? site} · ${INTENT_LABELS[intent] ?? intent}`,
    intentLabel: INTENT_LABELS[intent] ?? '提交',
  };
}

export interface ApplicationNotice {
  reference: string;
  site: string;
  intent: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  businessType: string;
  /** 已解析为展示名的意向品类 */
  categories: string[];
  volume: string;
  message: string;
  createdAt: Date;
}

interface HookTarget {
  hook: string;
  signKey: string;
}

function readSetting(config: ConfigService, key: string): string {
  return String(config.get<string>(key) ?? '').trim();
}

function toText(value: string): string {
  const text = String(value ?? '').trim();
  return text.length > 0 ? text : '—';
}

function formatTime(date: Date): string {
  const formatted = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${formatted} (UTC+8)`;
}

/** lark_md 会解析 <at> 等标签，用户输入里的尖括号替换为全角，避免误触发 @所有人 */
function escapeLarkMd(value: string): string {
  return value.replace(/</g, '＜').replace(/>/g, '＞');
}

/** 卡片里的「标签 + 值」单元；isShort 为 true 时按两列并排 */
function mdField(label: string, value: string, isShort = true) {
  return {
    is_short: isShort,
    text: {
      tag: 'lark_md',
      content: `**${label}**\n${escapeLarkMd(toText(value))}`,
    },
  };
}

/**
 * 申请/询盘入库后推送到飞书群自定义机器人（方案 A：webhook）。
 *
 * 约定：
 * - webhook 通过环境变量配置（FEISHU_INQUIRY_HOOK / FEISHU_JOIN_HOOK），不硬编码；
 * - 投递的群由提交入口决定（见 resolveEntry），卡片里同时展示「来源入口」；
 * - 未配置对应群时静默跳过（只记一条 warn），提交照常成功；
 * - 发送为 fire-and-forget，飞书超时/报错只记日志，绝不改变 POST /applications 的结果。
 */
@Injectable()
export class FeishuNotifyService {
  private readonly logger = new Logger(FeishuNotifyService.name);
  private readonly targets: Record<FeishuGroup, HookTarget>;
  private readonly missingLogged = new Set<FeishuGroup>();

  constructor(config: ConfigService) {
    this.targets = {
      inquiry: {
        hook: readSetting(config, 'FEISHU_INQUIRY_HOOK'),
        signKey: readSetting(config, 'FEISHU_INQUIRY_SIGN_KEY'),
      },
      join: {
        hook: readSetting(config, 'FEISHU_JOIN_HOOK'),
        signKey: readSetting(config, 'FEISHU_JOIN_SIGN_KEY'),
      },
    };

    for (const group of Object.keys(this.targets) as FeishuGroup[]) {
      // 只报告是否配置，不打印 webhook 地址（含 token）
      this.logger.log(
        `飞书「${FEISHU_GROUP_LABELS[group]}」群通知：${
          this.targets[group].hook ? '已配置' : '未配置（跳过）'
        }`,
      );
    }
  }

  /** 按提交入口分发到对应群；同步返回，不阻塞请求。 */
  notify(notice: ApplicationNotice): void {
    const entry = resolveEntry(notice.site, notice.intent);
    const group = entry.group;
    const label = FEISHU_GROUP_LABELS[group];
    const target = this.targets[group];

    if (!target.hook) {
      if (!this.missingLogged.has(group)) {
        this.missingLogged.add(group);
        this.logger.warn(
          `未配置「${label}」群 webhook（${
            group === 'join' ? 'FEISHU_JOIN_HOOK' : 'FEISHU_INQUIRY_HOOK'
          }），已跳过通知；提交本身不受影响`,
        );
      }
      return;
    }

    void this.send(target, group, notice).catch((error: unknown) => {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `「${label}」群通知发送失败（申请 ${notice.reference} 已入库）：${reason}`,
      );
    });
  }

  private async send(
    target: HookTarget,
    group: FeishuGroup,
    notice: ApplicationNotice,
  ): Promise<void> {
    const payload: Record<string, unknown> = {
      msg_type: 'interactive',
      card: this.buildCard(notice, group),
    };

    if (target.signKey) {
      const timestamp = String(Math.floor(Date.now() / 1000));
      payload.timestamp = timestamp;
      payload.sign = createHmac('sha256', `${timestamp}\n${target.signKey}`)
        .update('')
        .digest('base64');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(target.hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data = (await response.json().catch(() => null)) as {
        code?: number;
        StatusCode?: number;
        msg?: string;
      } | null;
      const code = data?.code ?? data?.StatusCode;
      if (code !== 0) {
        throw new Error(
          `飞书返回 code=${code ?? 'unknown'} msg=${data?.msg ?? 'unknown'}`,
        );
      }
      this.logger.log(
        `已推送「${FEISHU_GROUP_LABELS[group]}」群（申请 ${notice.reference}）`,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * 交互式消息卡片：标题区分群与提交类型，主题色区分两类群消息；
   * 「来源入口」与结构化字段两列并排，需求说明独立区块，避免整段纯文本堆叠。
   */
  private buildCard(
    notice: ApplicationNotice,
    group: FeishuGroup,
  ): Record<string, unknown> {
    const entry = resolveEntry(notice.site, notice.intent);
    const businessType =
      BUSINESS_TYPE_LABELS[notice.businessType] ?? notice.businessType;
    const categories =
      notice.categories.length > 0 ? notice.categories.join('、') : '';

    return {
      config: { wide_screen_mode: true },
      header: {
        template: GROUP_CARD_TEMPLATES[group],
        title: {
          tag: 'plain_text',
          content: `【${FEISHU_GROUP_LABELS[group]}】新的${entry.intentLabel}`,
        },
      },
      elements: [
        {
          tag: 'div',
          fields: [
            mdField('编号', notice.reference),
            mdField('来源入口', entry.label),
            mdField('公司', notice.company),
            mdField('联系人', notice.contactName),
            mdField('邮箱', notice.email),
            mdField('电话', notice.phone),
            mdField('地区', notice.location),
            mdField('合作类型', businessType),
            mdField('意向品类', categories, false),
            mdField('规模', notice.volume),
            mdField('提交时间', formatTime(notice.createdAt)),
          ],
        },
        { tag: 'hr' },
        {
          tag: 'div',
          text: { tag: 'lark_md', content: '**需求说明**' },
        },
        {
          tag: 'div',
          text: { tag: 'plain_text', content: toText(notice.message) },
        },
        {
          tag: 'note',
          elements: [
            { tag: 'plain_text', content: '通丝路官网 · 表单提交自动通知' },
          ],
        },
      ],
    };
  }
}
