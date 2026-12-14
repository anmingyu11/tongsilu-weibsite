# 待办清单（TODO）

> 记录项目上线前后尚未闭环的事项。每完成一条，把状态改为「已完成」并注明处理时间与验证方式。
>
> 最近更新：2026-12-14（Asia/Shanghai）。

## 状态说明

| 状态 | 含义 |
| --- | --- |
| 待办 | 条件未满足，尚不能开始 |
| 进行中 | 已开始处理 |
| 已完成 | 已落地并验证 |
| 阻塞 | 受外部条件阻塞，需等待 |

---

## 1. 生产域名申请后填写百度统计站点 ID

| 项 | 内容 |
| --- | --- |
| 状态 | **待办**（等待生产域名申请完成） |
| 优先级 | 中 |
| 影响范围 | 前端统计；未填写时百度统计不生效（不加载 `hm.js`） |
| 负责环节 | 域名就绪后由部署 / 前端负责人执行 |

### 背景

前端已接入百度统计，代码位置：

- [lib/analytics.ts](../lib/analytics.ts#L11)：`BAIDU_TONGJI_ID = process.env.NEXT_PUBLIC_BAIDU_TONGJI_ID ?? ""`，为空时整段逻辑短路。
- [components/analytics/baidu-analytics.tsx](../components/analytics/baidu-analytics.tsx#L28-L34)：`BAIDU_TONGJI_ID` 为空直接 `return null`，不注入脚本；否则插入 `https://hm.baidu.com/hm.js?<ID>`。
- 国内站与英文站同域（`/` 与 `/en`）共用同一个站点 ID，分别在 [app/(cn)/layout.tsx](../app/(cn)/layout.tsx) 与 [app/(en)/layout.tsx](../app/(en)/layout.tsx) 中引入。

因此 **填写前统计不会生效**，属于预期行为，不是缺陷。

### 待办内容

生产域名申请好之后，在部署环境变量中填写：

```ini
NEXT_PUBLIC_BAIDU_TONGJI_ID=<32 位站点 ID>
```

### 需要的信息

1. **百度统计站点 ID**：在百度统计后台新建/选中站点后，从安装代码 `hm.js?` 后面取那串 **32 位十六进制字符**（示例形式：`hm.js?0123456789abcdef0123456789abcdef`，实际以后台为准）。
2. **写入位置**：前端环境变量文件（自有服务器为 `/srv/tongsilu/.env.production`；Vercel 为项目 Settings → Environment Variables），变量名固定 `NEXT_PUBLIC_BAIDU_TONGJI_ID`。
3. **执行时机**：`NEXT_PUBLIC_*` 在**构建期**编译进产物，必须在 `next build` **之前**写好，改完要重新构建，仅重启进程无效。

### 验收标准

- 生产页面的 HTML 中出现 `<script id="baidu-tongji" src="https://hm.baidu.com/hm.js?<ID>">`。
- 可用命令行快速核对：

```bash
curl -sS https://<生产域名>/ | grep -o 'hm.baidu.com/hm.js?[a-z0-9]*' | head -1
```

- 百度统计后台「实时访客」能看到访问记录；`/` → `/en` 这类前端路由跳转的 PV 由 `BaiduAnalytics` 手动补报，不应出现 PV 翻倍。

### 参考

- 环境变量模板：[.env.example](../.env.example)
- 生产部署与排查：[生产部署命令清单.md](./生产部署命令清单.md)（环境变量一节、故障排查表中的「百度统计无数据」条目）
