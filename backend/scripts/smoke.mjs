#!/usr/bin/env node
/**
 * 通丝路双站后端 · 契约冒烟测试（docs/api-contract.md）
 *
 * 用法（后端已在 3002 运行）：
 *   node scripts/smoke.mjs            # 或 npm run smoke
 *   BASE_URL=http://localhost:3002/api/v1 ADMIN_TOKEN=xxx node scripts/smoke.mjs
 *
 * 实现：每个请求通过子进程调用系统 curl，响应由 Node 解析与断言；失败时退出码 1。
 *
 * 注意：
 * - 会向数据库写入若干测试申请（公司名带 [smoke] 前缀）以及 10 条限流测试记录；
 * - 成功提交均用 X-Forwarded-For 模拟独立 IP，不会消耗本机 127.0.0.1 / ::1 的限流额度；
 * - 限流用例每次运行使用随机 IP，可重复执行。
 */
import { execFileSync } from 'node:child_process';
import { randomInt } from 'node:crypto';

const BASE = process.env.BASE_URL ?? 'http://localhost:3002/api/v1';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? 'tongsilu-admin-dev';
const RUN_ID = `${Date.now().toString(36)}${randomInt(1000, 9999)}`;

let passed = 0;
let failed = 0;

const green = (text) => `\x1b[32m${text}\x1b[0m`;
const red = (text) => `\x1b[31m${text}\x1b[0m`;
const dim = (text) => `\x1b[2m${text}\x1b[0m`;

function section(title) {
  console.log(`\n=== ${title} ===`);
}

function check(condition, label, detail) {
  if (condition) {
    passed += 1;
    console.log(`  ${green('PASS')} ${label}`);
  } else {
    failed += 1;
    console.log(`  ${red('FAIL')} ${label}${detail ? ` ${dim(`— ${detail}`)}` : ''}`);
  }
}

function eq(actual, expected, label) {
  check(
    actual === expected,
    label,
    `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
  );
}

function deepEqSet(actual, expected, label) {
  const a = Array.isArray(actual) ? [...actual].sort() : [];
  const b = [...expected].sort();
  check(
    JSON.stringify(a) === JSON.stringify(b),
    label,
    `expected keys [${b.join(', ')}], got [${a.join(', ')}]`,
  );
}

function match(value, regex, label) {
  check(regex.test(String(value)), label, `value ${JSON.stringify(value)} !~ ${regex}`);
}

function isIsoDate(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

/** 用系统 curl 发请求；返回 { status, headers, body, json }。 */
function curl(method, path, options = {}) {
  const { headers = {}, body, rawBody, query } = options;
  let url = `${BASE}${path}`;
  if (query) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    }
    const qs = params.toString();
    if (qs) {
      url += (url.includes('?') ? '&' : '?') + qs;
    }
  }
  const requestHeaders = { 'User-Agent': 'tongsilu-smoke/1.0', ...headers };
  const hasBody = body !== undefined || rawBody !== undefined;
  if (hasBody && !Object.keys(requestHeaders).some((key) => key.toLowerCase() === 'content-type')) {
    requestHeaders['Content-Type'] = 'application/json';
  }
  const args = ['-sS', '-i', '--max-time', '30', '-X', method, url];
  for (const [key, value] of Object.entries(requestHeaders)) {
    args.push('-H', `${key}: ${value}`);
  }
  if (rawBody !== undefined) {
    args.push('--data-binary', rawBody);
  } else if (body !== undefined) {
    args.push('--data-binary', typeof body === 'string' ? body : JSON.stringify(body));
  }

  let output;
  try {
    output = execFileSync('curl', args, {
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
    });
  } catch (error) {
    return {
      status: 0,
      headers: {},
      body: '',
      json: undefined,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  const separator = output.indexOf('\r\n\r\n');
  const head = separator === -1 ? output : output.slice(0, separator);
  const bodyText = separator === -1 ? '' : output.slice(separator + 4);
  const lines = head.split('\r\n');
  const statusMatch = /^HTTP\/\S+\s+(\d+)/.exec(lines[0] ?? '');
  const status = statusMatch ? Number(statusMatch[1]) : 0;
  const responseHeaders = {};
  for (const line of lines.slice(1)) {
    const index = line.indexOf(':');
    if (index > 0) {
      responseHeaders[line.slice(0, index).trim().toLowerCase()] = line
        .slice(index + 1)
        .trim();
    }
  }
  let json;
  try {
    json = bodyText.length > 0 ? JSON.parse(bodyText) : undefined;
  } catch {
    json = undefined;
  }
  return { status, headers: responseHeaders, body: bodyText, json };
}

function postApplication(payload, { ip, userAgent = 'tongsilu-smoke/1.0', headers = {} } = {}) {
  return curl('POST', '/applications', {
    body: payload,
    headers: {
      'X-Forwarded-For': ip,
      'User-Agent': userAgent,
      ...headers,
    },
  });
}

function adminHeaders(token = ADMIN_TOKEN) {
  return { 'x-admin-token': token };
}

function isFieldErrors(json, expectedFields) {
  if (!json || json.statusCode !== 400 || json.message !== 'Validation failed') {
    return false;
  }
  if (!Array.isArray(json.errors) || json.errors.length === 0) {
    return false;
  }
  if (!json.errors.every((entry) => typeof entry?.field === 'string' && typeof entry?.message === 'string')) {
    return false;
  }
  const fields = new Set(json.errors.map((entry) => entry.field));
  return expectedFields.every((field) => fields.has(field));
}

function expectValidationError(response, expectedFields, label) {
  const ok = response.status === 400 && isFieldErrors(response.json, expectedFields);
  check(
    ok,
    label,
    `expected 400 + errors[${expectedFields.join(', ')}], got HTTP ${response.status}: ${response.body.slice(0, 400)}`,
  );
  return ok;
}

const REQUIRED_FIELDS = [
  'site',
  'company',
  'contactName',
  'email',
  'phone',
  'location',
  'businessType',
  'categories',
  'message',
  'consent',
];

function baseCn(overrides = {}) {
  return {
    site: 'cn',
    company: `[smoke] 杭州通丝路贸易有限公司 ${RUN_ID}`,
    contactName: '张三',
    email: `smoke-${RUN_ID}-cn@example.com`,
    phone: '+86 138 0000 0000',
    location: '浙江省杭州市',
    businessType: 'distributor',
    categories: ['herbs'],
    volume: '年采购 500 万元',
    message: '希望了解道地中药材与精品红酒的渠道合作政策，请尽快联系。',
    consent: true,
    sourcePath: '/partner',
    ...overrides,
  };
}

function baseEn(overrides = {}) {
  return {
    site: 'en',
    intent: 'quote',
    company: `Global Sourcing LLC ${RUN_ID}`,
    contactName: 'Jane Doe',
    email: `smoke-${RUN_ID}-en@example.com`,
    phone: '+1 (555) 123-4567',
    location: 'United States / California',
    businessType: 'manufacturer',
    categories: ['herbal-ingredients', 'safety-ppe'],
    volume: '20ft container / quarter',
    message: 'Please send FOB pricing and MOQ for herbal ingredients and safety PPE.',
    consent: true,
    sourcePath: '/en/partner?intent=quote&category=herbal-ingredients',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
section('1. GET /health 与 GET /meta/categories');
// ---------------------------------------------------------------------------
{
  const res = curl('GET', '/health');
  eq(res.status, 200, 'GET /health → 200');
  deepEqSet(res.json ? Object.keys(res.json) : [], ['status', 'service', 'version', 'database', 'timestamp'], 'health 响应字段');
  eq(res.json?.status, 'ok', 'health.status=ok');
  eq(res.json?.service, 'tongsilu-backend', 'health.service=tongsilu-backend');
  eq(res.json?.version, '0.1.0', 'health.version=0.1.0');
  eq(res.json?.database, 'up', 'health.database=up');
  check(isIsoDate(res.json?.timestamp), 'health.timestamp 为 ISO 时间', res.json?.timestamp);
}

{
  const cn = curl('GET', '/meta/categories', { query: { site: 'cn' } });
  eq(cn.status, 200, 'GET /meta/categories?site=cn → 200');
  deepEqSet(cn.json ? Object.keys(cn.json) : [], ['site', 'items'], 'meta 响应字段');
  eq(cn.json?.site, 'cn', 'meta.site=cn');
  eq(cn.json?.items?.length, 4, 'cn 品类数=4');
  eq(
    (cn.json?.items ?? []).map((item) => item.slug).join(','),
    'herbs,fine-wine,pets,glassware',
    'cn 品类顺序（sortOrder 升序）',
  );
  deepEqSet(
    cn.json?.items?.[0] ? Object.keys(cn.json.items[0]) : [],
    ['slug', 'nameZh', 'nameEn', 'audience', 'businessModel', 'highlights', 'compliance', 'priority', 'sortOrder'],
    'meta item 字段与契约一致',
  );
  eq(cn.json?.items?.[0]?.nameZh, '道地中药材', 'cn 首项 nameZh=道地中药材');
  eq(cn.json?.items?.[0]?.nameEn, 'Herbal (Domestic)', 'cn 首项 nameEn=Herbal (Domestic)');
}

{
  const en = curl('GET', '/meta/categories', { query: { site: 'en' } });
  eq(en.status, 200, 'GET /meta/categories?site=en → 200');
  eq(en.json?.site, 'en', 'meta.site=en');
  eq(en.json?.items?.length, 6, 'en 品类数=6');
  eq(
    (en.json?.items ?? []).map((item) => item.slug).join(','),
    'herbal-ingredients,pet-supplies,hardware-building-materials,glassware,safety-ppe,machine-tools',
    'en 品类顺序（sortOrder 升序）',
  );
  eq(en.json?.items?.[0]?.priority, '重点', 'en 首项 priority=重点');
}

expectValidationError(
  curl('GET', '/meta/categories', { query: { site: 'xx' } }),
  ['site'],
  'GET /meta/categories?site=xx → 400 + errors[site]',
);
expectValidationError(
  curl('GET', '/meta/categories'),
  ['site'],
  'GET /meta/categories（缺 site）→ 400 + errors[site]',
);

// ---------------------------------------------------------------------------
section('2. POST /applications 成功用例（cn partner / en quote / 最小必填）');
// ---------------------------------------------------------------------------
let cnId = '';
let cnReference = '';
let enId = '';
let enReference = '';
let minId = '';
let minReference = '';
let cnReferenceForSearch = '';

{
  const payload = {
    ...baseCn({
      company: `   [smoke] 杭州通丝路贸易有限公司 ${RUN_ID}   `,
      contactName: '  张三  ',
      email: `  smoke-${RUN_ID}-cn@example.com  `,
      location: '  浙江省杭州市  ',
      categories: ['herbs', 'fine-wine', 'herbs'],
      volume: '  年采购 500 万元  ',
      sourcePath: '  /partner  ',
      website: '',
      // 以下为契约外字段：whitelist 应忽略，不得写入
      status: 'closed',
      adminNote: 'whitelist 不应生效',
      ip: '1.2.3.4',
      userAgent: 'injected',
    }),
  };
  const res = postApplication(payload, { ip: '198.51.100.11', userAgent: 'tongsilu-smoke-cn/1.0' });
  eq(res.status, 201, 'POST 合法 CN partner → 201');
  deepEqSet(res.json ? Object.keys(res.json) : [], ['id', 'reference', 'status', 'intent', 'site', 'createdAt'], '201 响应字段与契约一致');
  check(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(res.json?.id ?? ''), 'id 为 UUID', res.json?.id);
  match(res.json?.reference ?? '', /^TS-\d{8}-[A-Z0-9]{4}$/, 'reference 匹配 TS-YYYYMMDD-XXXX');
  eq(res.json?.status, 'new', 'status=new');
  eq(res.json?.intent, 'partner', '未传 intent 默认 partner');
  eq(res.json?.site, 'cn', 'site=cn');
  check(isIsoDate(res.json?.createdAt), 'createdAt 为 ISO 时间');
  check(!('ip' in (res.json ?? {})) && !('userAgent' in (res.json ?? {})), '201 响应不泄露 ip/userAgent');
  cnId = res.json?.id ?? '';
  cnReference = res.json?.reference ?? '';
  cnReferenceForSearch = cnReference;
}

{
  const res = postApplication(baseEn(), { ip: '198.51.100.12', userAgent: 'tongsilu-smoke-en/1.0' });
  eq(res.status, 201, 'POST 合法 EN quote → 201');
  eq(res.json?.intent, 'quote', 'intent=quote');
  eq(res.json?.site, 'en', 'site=en');
  match(res.json?.reference ?? '', /^TS-\d{8}-[A-Z0-9]{4}$/, 'EN reference 格式正确');
  enId = res.json?.id ?? '';
  enReference = res.json?.reference ?? '';
}

{
  const payload = {
    site: 'cn',
    intent: 'quote',
    company: `[smoke] 最小字段测试 ${RUN_ID}`,
    contactName: '李四',
    email: `smoke-${RUN_ID}-min@example.com`,
    phone: '+86 139 0000 0000',
    location: '上海市',
    businessType: 'ecommerce',
    categories: ['pets'],
    message: '这是仅包含必填字段的最小提交，用于验证默认值是否正确。',
    consent: true,
  };
  const res = postApplication(payload, { ip: '198.51.100.13', userAgent: 'tongsilu-smoke-min/1.0' });
  eq(res.status, 201, 'POST 最小必填字段（cn quote）→ 201');
  eq(res.json?.intent, 'quote', 'intent=quote（显式）');
  minId = res.json?.id ?? '';
  minReference = res.json?.reference ?? '';
}

check(cnReference !== enReference, '不同申请的 reference 不重复');

// ---------------------------------------------------------------------------
section('3. POST /applications 校验错误（均为 400 + errors，且不消耗限流额度）');
// ---------------------------------------------------------------------------
const invalidIp = '203.0.113.10';

{
  const payload = baseCn();
  for (const field of ['company', 'contactName', 'email', 'phone', 'location', 'businessType', 'categories', 'message', 'consent']) {
    delete payload[field];
  }
  expectValidationError(
    postApplication(payload, { ip: invalidIp }),
    ['company', 'contactName', 'email', 'phone', 'location', 'businessType', 'categories', 'message', 'consent'],
    '缺字段（company/contactName/email/phone/location/businessType/categories/message/consent）→ 400',
  );
}

expectValidationError(
  postApplication(baseCn({ email: 'not-an-email' }), { ip: invalidIp }),
  ['email'],
  '非法邮箱 → 400 + errors[email]',
);
expectValidationError(
  postApplication(baseCn({ site: 'global' }), { ip: invalidIp }),
  ['site'],
  '非法 site → 400 + errors[site]',
);
expectValidationError(
  postApplication(baseCn({ intent: 'rfq' }), { ip: invalidIp }),
  ['intent'],
  '非法 intent → 400 + errors[intent]',
);
expectValidationError(
  postApplication(baseCn({ businessType: 'unknown' }), { ip: invalidIp }),
  ['businessType'],
  '非法 businessType → 400 + errors[businessType]',
);
expectValidationError(
  postApplication(baseCn({ categories: ['herbal-ingredients'] }), { ip: invalidIp }),
  ['categories'],
  '非本站在售品类（cn 提交 en slug）→ 400 + errors[categories]',
);
expectValidationError(
  postApplication(baseEn({ categories: ['herbs'] }), { ip: invalidIp }),
  ['categories'],
  '非本站在售品类（en 提交 cn slug）→ 400 + errors[categories]',
);
expectValidationError(
  postApplication(baseCn({ categories: [] }), { ip: invalidIp }),
  ['categories'],
  'categories 为空 → 400 + errors[categories]',
);
expectValidationError(
  postApplication(baseCn({ categories: Array.from({ length: 9 }, () => 'herbs') }), { ip: invalidIp }),
  ['categories'],
  'categories 超过 8 个 → 400 + errors[categories]',
);
expectValidationError(
  postApplication(baseCn({ categories: [123] }), { ip: invalidIp }),
  ['categories'],
  'categories 含非字符串 → 400 + errors[categories]',
);
expectValidationError(
  postApplication(baseCn({ message: '太短' }), { ip: invalidIp }),
  ['message'],
  'message 少于 10 字 → 400 + errors[message]',
);
expectValidationError(
  postApplication(baseCn({ message: '字'.repeat(2001) }), { ip: invalidIp }),
  ['message'],
  'message 超过 2000 字 → 400 + errors[message]',
);
expectValidationError(
  postApplication(baseCn({ consent: false }), { ip: invalidIp }),
  ['consent'],
  'consent=false → 400 + errors[consent]',
);
expectValidationError(
  postApplication(baseCn({ consent: 'true' }), { ip: invalidIp }),
  ['consent'],
  'consent 为非布尔字符串 "true" → 400 + errors[consent]',
);
expectValidationError(
  postApplication(baseCn({ phone: 'call me maybe' }), { ip: invalidIp }),
  ['phone'],
  'phone 含非法字符 → 400 + errors[phone]',
);
expectValidationError(
  postApplication(baseCn({ phone: '123' }), { ip: invalidIp }),
  ['phone'],
  'phone 少于 5 字符 → 400 + errors[phone]',
);
expectValidationError(
  postApplication(baseCn({ company: '   ' }), { ip: invalidIp }),
  ['company'],
  'company 仅空白（trim 后为空）→ 400 + errors[company]',
);
expectValidationError(
  postApplication(baseCn({ volume: 'x'.repeat(121) }), { ip: invalidIp }),
  ['volume'],
  'volume 超过 120 字 → 400 + errors[volume]',
);
expectValidationError(
  postApplication(baseCn({ sourcePath: '/'.padEnd(201, 'x') }), { ip: invalidIp }),
  ['sourcePath'],
  'sourcePath 超过 200 字 → 400 + errors[sourcePath]',
);

{
  const honeypotPayload = baseCn({
    company: `[smoke] honeypot ${RUN_ID}`,
    email: `smoke-${RUN_ID}-hp@example.com`,
    website: 'https://spam.example',
  });
  const res = postApplication(honeypotPayload, { ip: invalidIp });
  expectValidationError(res, ['website'], '蜜罐 website 非空 → 400 + errors[website]');
  eq(res.json?.statusCode, 400, '蜜罐请求不返回 201');
}

{
  const res = postApplication('{ "site": ', { ip: invalidIp });
  eq(res.status, 400, '非法 JSON 请求体 → 400');
  check(
    res.json && typeof res.json.statusCode === 'number' && typeof res.json.message === 'string',
    '非法 JSON 错误体为 JSON { statusCode, message }',
    res.body.slice(0, 200),
  );
}

// ---------------------------------------------------------------------------
section('4. 管理接口鉴权（x-admin-token）');
// ---------------------------------------------------------------------------
{
  const res = curl('GET', '/applications');
  eq(res.status, 401, 'GET /applications 无 token → 401');
  eq(res.json?.statusCode, 401, '401 错误体 statusCode=401');
  check(typeof res.json?.message === 'string', '401 错误体含 message');

  const wrong = curl('GET', '/applications', { headers: adminHeaders('wrong-token') });
  eq(wrong.status, 401, 'GET /applications 错误 token → 401');

  const noTokenDetail = curl('GET', `/applications/${cnId}`);
  eq(noTokenDetail.status, 401, 'GET /applications/:id 无 token → 401');

  const noTokenPatch = curl('PATCH', `/applications/${cnId}`, { body: { status: 'contacted' } });
  eq(noTokenPatch.status, 401, 'PATCH /applications/:id 无 token → 401');
}

// ---------------------------------------------------------------------------
section('5. GET /applications 列表 / 过滤 / 搜索 / 分页');
// ---------------------------------------------------------------------------
const LIST_KEYS = [
  'id',
  'reference',
  'site',
  'intent',
  'company',
  'contactName',
  'email',
  'phone',
  'location',
  'businessType',
  'categories',
  'volume',
  'message',
  'consent',
  'status',
  'adminNote',
  'locale',
  'sourcePath',
  'createdAt',
  'updatedAt',
];

{
  const res = curl('GET', '/applications', { headers: adminHeaders() });
  eq(res.status, 200, 'GET /applications 正确 token → 200');
  check(Array.isArray(res.json?.items), 'items 为数组');
  check(Number.isInteger(res.json?.total) && res.json.total >= 3, 'total 为数字且包含已提交记录', String(res.json?.total));
  eq(res.json?.page, 1, '默认 page=1');
  eq(res.json?.pageSize, 20, '默认 pageSize=20');
  deepEqSet(res.json ? Object.keys(res.json) : [], ['items', 'total', 'page', 'pageSize'], '列表响应字段');
  const items = res.json?.items ?? [];
  deepEqSet(items[0] ? Object.keys(items[0]) : [], LIST_KEYS, '列表项字段与契约一致');
  check(items.every((item) => !('ip' in item) && !('userAgent' in item)), '列表项不返回 ip/userAgent');
  const sorted = items.every((item, index) => index === 0 || Date.parse(items[index - 1].createdAt) >= Date.parse(item.createdAt));
  check(sorted, '列表按 createdAt 倒序');
  const ids = new Set(items.map((item) => item.id));
  check(ids.has(cnId) && ids.has(enId) && ids.has(minId), '已创建的 3 条记录都能在列表中找到');
}

{
  const res = curl('GET', '/applications', { headers: adminHeaders(), query: { site: 'en', intent: 'quote' } });
  eq(res.status, 200, '过滤 site=en&intent=quote → 200');
  const items = res.json?.items ?? [];
  check(items.length > 0 && items.every((item) => item.site === 'en' && item.intent === 'quote'), '过滤结果均为 en + quote');
  check(items.some((item) => item.id === enId), '过滤结果包含 EN quote 记录');
  check(!items.some((item) => item.id === cnId), '过滤结果不包含 CN partner 记录');
  eq(res.json?.total, items.length, 'total 与过滤后 items 数一致（未分页溢出时）');
}

{
  const res = curl('GET', '/applications', { headers: adminHeaders(), query: { status: 'new' } });
  eq(res.status, 200, '过滤 status=new → 200');
  check((res.json?.items ?? []).every((item) => item.status === 'new'), '过滤结果均为 new');
}

{
  const byReference = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: enReference },
  });
  eq(byReference.status, 200, '按 reference 搜索 → 200');
  eq(byReference.json?.total, 1, 'reference 精确匹配 1 条');
  eq(byReference.json?.items?.[0]?.id, enId, 'reference 搜索命中 EN 记录');

  const byCompany = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: `global sourcing llc ${RUN_ID}` },
  });
  eq(byCompany.status, 200, '按 company 模糊搜索（小写）→ 200');
  check((byCompany.json?.items ?? []).some((item) => item.id === enId), 'company 模糊搜索不区分大小写');

  const byEmail = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: `smoke-${RUN_ID}-min@example.com` },
  });
  eq(byEmail.json?.total, 1, '按 email 搜索命中 1 条');
  eq(byEmail.json?.items?.[0]?.id, minId, 'email 搜索命中最小字段记录');

  const byPhone = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: '138 0000' },
  });
  check((byPhone.json?.items ?? []).some((item) => item.id === cnId), '按 phone 模糊搜索命中 CN 记录');

  const byName = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: '李四' },
  });
  check((byName.json?.items ?? []).some((item) => item.id === minId), '按 contactName 搜索命中最小字段记录');

  const honeypotSearch = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: `honeypot ${RUN_ID}` },
  });
  eq(honeypotSearch.json?.total, 0, '蜜罐请求未入库（搜索结果为 0）');

  const noMatch = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: `no-such-${RUN_ID}-xyz` },
  });
  eq(noMatch.status, 200, '无匹配搜索 → 200');
  eq(noMatch.json?.total, 0, '无匹配搜索 total=0');
  eq(noMatch.json?.items?.length, 0, '无匹配搜索 items=[]');
}

{
  const page1 = curl('GET', '/applications', { headers: adminHeaders(), query: { page: 1, pageSize: 2 } });
  eq(page1.status, 200, '分页 page=1&pageSize=2 → 200');
  eq(page1.json?.page, 1, 'page=1 回显');
  eq(page1.json?.pageSize, 2, 'pageSize=2 回显');
  check((page1.json?.items ?? []).length <= 2, 'pageSize=2 时 items 数 ≤ 2');
  const total = page1.json?.total;
  const page2 = curl('GET', '/applications', { headers: adminHeaders(), query: { page: 2, pageSize: 2 } });
  eq(page2.status, 200, '分页 page=2&pageSize=2 → 200');
  eq(page2.json?.total, total, '不同页 total 一致');
  const page1Ids = (page1.json?.items ?? []).map((item) => item.id);
  const page2Ids = (page2.json?.items ?? []).map((item) => item.id);
  check(page2Ids.every((id) => !page1Ids.includes(id)), '分页无重复记录');

  const clamped = curl('GET', '/applications', { headers: adminHeaders(), query: { pageSize: 500 } });
  eq(clamped.status, 200, 'pageSize=500 → 200');
  eq(clamped.json?.pageSize, 100, 'pageSize 超过 100 时按 100 处理');

  const beyond = curl('GET', '/applications', { headers: adminHeaders(), query: { page: 9999, pageSize: 20 } });
  eq(beyond.status, 200, '超出范围的 page → 200');
  eq(beyond.json?.items?.length, 0, '超出范围的 page 返回空 items');
  check(beyond.json?.total === total, '超出范围的 page 仍返回正确 total');
}

expectValidationError(
  curl('GET', '/applications', { headers: adminHeaders(), query: { site: 'xx' } }),
  ['site'],
  '列表过滤 site 非法 → 400 + errors[site]',
);
expectValidationError(
  curl('GET', '/applications', { headers: adminHeaders(), query: { intent: 'rfq' } }),
  ['intent'],
  '列表过滤 intent 非法 → 400 + errors[intent]',
);
expectValidationError(
  curl('GET', '/applications', { headers: adminHeaders(), query: { status: 'pending' } }),
  ['status'],
  '列表过滤 status 非法 → 400 + errors[status]',
);
expectValidationError(
  curl('GET', '/applications', { headers: adminHeaders(), query: { page: 0 } }),
  ['page'],
  'page=0 → 400 + errors[page]',
);
expectValidationError(
  curl('GET', '/applications', { headers: adminHeaders(), query: { page: 'abc' } }),
  ['page'],
  'page=abc → 400 + errors[page]',
);
expectValidationError(
  curl('GET', '/applications', { headers: adminHeaders(), query: { pageSize: 0 } }),
  ['pageSize'],
  'pageSize=0 → 400 + errors[pageSize]',
);

// ---------------------------------------------------------------------------
section('6. GET /applications/:id 详情');
// ---------------------------------------------------------------------------
{
  const res = curl('GET', `/applications/${cnId}`, { headers: adminHeaders() });
  eq(res.status, 200, 'GET /applications/:id（CN）→ 200');
  deepEqSet(
    res.json ? Object.keys(res.json) : [],
    [...LIST_KEYS, 'ip', 'userAgent'],
    '详情字段 = 列表字段 + ip + userAgent',
  );
  eq(res.json?.id, cnId, 'id 匹配');
  eq(res.json?.reference, cnReference, 'reference 匹配');
  eq(res.json?.status, 'new', '初始 status=new（忽略 POST 中注入的 closed）');
  eq(res.json?.adminNote, '', '初始 adminNote=""（忽略 POST 中注入的 adminNote）');
  eq(res.json?.company, `[smoke] 杭州通丝路贸易有限公司 ${RUN_ID}`, 'company 已 trim');
  eq(res.json?.contactName, '张三', 'contactName 已 trim');
  eq(res.json?.email, `smoke-${RUN_ID}-cn@example.com`, 'email 已 trim');
  eq(res.json?.location, '浙江省杭州市', 'location 已 trim');
  eq(res.json?.volume, '年采购 500 万元', 'volume 已 trim');
  eq(res.json?.sourcePath, '/partner', 'sourcePath 已 trim');
  eq(JSON.stringify(res.json?.categories), JSON.stringify(['herbs', 'fine-wine']), 'categories 已去重且保持顺序');
  eq(res.json?.intent, 'partner', 'intent 默认 partner');
  eq(res.json?.locale, 'zh', 'locale 按 site 推断为 zh');
  eq(res.json?.ip, '198.51.100.11', '入库 ip 为请求来源（未被请求体注入覆盖）');
  eq(res.json?.userAgent, 'tongsilu-smoke-cn/1.0', '入库 userAgent 为请求头（未被请求体注入覆盖）');
  check(isIsoDate(res.json?.createdAt) && isIsoDate(res.json?.updatedAt), 'createdAt/updatedAt 为 ISO 时间');
  eq(res.json?.consent, true, 'consent=true');
}

{
  const res = curl('GET', `/applications/${enId}`, { headers: adminHeaders() });
  eq(res.status, 200, 'GET /applications/:id（EN）→ 200');
  eq(res.json?.site, 'en', 'site=en');
  eq(res.json?.intent, 'quote', 'intent=quote');
  eq(res.json?.locale, 'en', 'locale 按 site 推断为 en');
  eq(res.json?.businessType, 'manufacturer', 'businessType=manufacturer');
  eq(res.json?.ip, '198.51.100.12', 'EN ip 入库');
  eq(res.json?.userAgent, 'tongsilu-smoke-en/1.0', 'EN userAgent 入库');
  eq(res.json?.sourcePath, '/en/partner?intent=quote&category=herbal-ingredients', 'EN sourcePath 保留');
}

{
  const res = curl('GET', `/applications/${minId}`, { headers: adminHeaders() });
  eq(res.status, 200, 'GET /applications/:id（最小必填）→ 200');
  eq(res.json?.volume, '', '未传 volume 默认 ""');
  eq(res.json?.sourcePath, '', '未传 sourcePath 默认 ""');
  eq(res.json?.adminNote, '', 'adminNote 默认 ""');
  eq(res.json?.locale, 'zh', 'locale 默认 zh');
  eq(res.json?.intent, 'quote', 'intent=quote');
  eq(res.json?.status, 'new', 'status 默认 new');
  eq(res.json?.ip, '198.51.100.13', '最小必填 ip 入库');
  eq(res.json?.userAgent, 'tongsilu-smoke-min/1.0', '最小必填 userAgent 入库');
}

{
  const notFound = curl('GET', '/applications/00000000-0000-4000-8000-000000000000', { headers: adminHeaders() });
  eq(notFound.status, 404, '不存在的 UUID → 404');
  eq(notFound.json?.statusCode, 404, '404 错误体 statusCode=404');
  check(typeof notFound.json?.message === 'string', '404 错误体含 message');

  const malformed = curl('GET', '/applications/not-a-uuid', { headers: adminHeaders() });
  eq(malformed.status, 404, '非法 id 格式 → 404（按不存在处理）');
}

// ---------------------------------------------------------------------------
section('7. PATCH /applications/:id（状态流转 + adminNote）');
// ---------------------------------------------------------------------------
{
  const res = curl('PATCH', `/applications/${cnId}`, {
    headers: adminHeaders(),
    body: { status: 'contacted', adminNote: '  已电话沟通，待寄样  ' },
  });
  eq(res.status, 200, 'PATCH status=contacted + adminNote → 200');
  eq(res.json?.status, 'contacted', 'status 更新为 contacted');
  eq(res.json?.adminNote, '已电话沟通，待寄样', 'adminNote 已 trim 并保存');
  check(!('ip' in (res.json ?? {})) && !('userAgent' in (res.json ?? {})), 'PATCH 响应不返回 ip/userAgent（与列表项一致）');
  deepEqSet(res.json ? Object.keys(res.json) : [], LIST_KEYS, 'PATCH 返回字段与列表项一致');
  check(isIsoDate(res.json?.updatedAt), 'PATCH 返回 updatedAt');

  const detail = curl('GET', `/applications/${cnId}`, { headers: adminHeaders() });
  eq(detail.json?.status, 'contacted', '详情确认 status=contacted');
  eq(detail.json?.adminNote, '已电话沟通，待寄样', '详情确认 adminNote 已保存');
  check(
    Date.parse(detail.json?.updatedAt) >= Date.parse(detail.json?.createdAt),
    'updatedAt ≥ createdAt',
  );
}

{
  const qualified = curl('PATCH', `/applications/${cnId}`, {
    headers: adminHeaders(),
    body: { status: 'qualified' },
  });
  eq(qualified.status, 200, 'PATCH status=qualified → 200');
  eq(qualified.json?.status, 'qualified', 'status=qualified');
  eq(qualified.json?.adminNote, '已电话沟通，待寄样', '仅更新 status 时 adminNote 保持不变');

  const closed = curl('PATCH', `/applications/${cnId}`, {
    headers: adminHeaders(),
    body: { status: 'closed' },
  });
  eq(closed.status, 200, 'PATCH status=closed → 200');
  eq(closed.json?.status, 'closed', 'status=closed');

  const filtered = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { status: 'closed', q: cnReferenceForSearch },
  });
  eq(filtered.json?.total, 1, '更新后按 status=closed 可检索到该记录');
  eq(filtered.json?.items?.[0]?.id, cnId, 'status 过滤命中 CN 记录');
}

{
  const res = curl('PATCH', `/applications/${enId}`, {
    headers: adminHeaders(),
    body: { adminNote: 'Waiting for sample feedback' },
  });
  eq(res.status, 200, 'PATCH 仅 adminNote（EN）→ 200');
  eq(res.json?.adminNote, 'Waiting for sample feedback', 'adminNote 更新成功');
  eq(res.json?.status, 'new', '仅更新 adminNote 时 status 保持不变');

  const clear = curl('PATCH', `/applications/${enId}`, {
    headers: adminHeaders(),
    body: { adminNote: '' },
  });
  eq(clear.status, 200, 'PATCH adminNote=""（清空）→ 200');
  eq(clear.json?.adminNote, '', 'adminNote 可清空为空字符串');
}

expectValidationError(
  curl('PATCH', `/applications/${cnId}`, { headers: adminHeaders(), body: { status: 'pending' } }),
  ['status'],
  'PATCH 非法 status → 400 + errors[status]',
);
expectValidationError(
  curl('PATCH', `/applications/${cnId}`, { headers: adminHeaders(), body: {} }),
  ['body'],
  'PATCH 空 body（缺少至少一个字段）→ 400 + errors[body]',
);
expectValidationError(
  curl('PATCH', `/applications/${cnId}`, { headers: adminHeaders(), body: { unknownField: 'x' } }),
  ['body'],
  'PATCH 仅未知字段（whitelist 后为空）→ 400 + errors[body]',
);
expectValidationError(
  curl('PATCH', `/applications/${cnId}`, { headers: adminHeaders(), body: { adminNote: 'x'.repeat(2001) } }),
  ['adminNote'],
  'PATCH adminNote 超过 2000 字 → 400 + errors[adminNote]',
);
expectValidationError(
  curl('PATCH', `/applications/${cnId}`, { headers: adminHeaders(), body: { status: null } }),
  ['status'],
  'PATCH status=null → 400 + errors[status]',
);
expectValidationError(
  curl('PATCH', `/applications/${cnId}`, { headers: adminHeaders(), body: { adminNote: 123 } }),
  ['adminNote'],
  'PATCH adminNote 非字符串 → 400 + errors[adminNote]',
);

{
  const notFound = curl('PATCH', '/applications/00000000-0000-4000-8000-000000000000', {
    headers: adminHeaders(),
    body: { status: 'contacted' },
  });
  eq(notFound.status, 404, 'PATCH 不存在的 id → 404');
  eq(notFound.json?.statusCode, 404, 'PATCH 404 错误体 statusCode=404');
}

// ---------------------------------------------------------------------------
section('8. 限流：每 IP 每 10 分钟最多 10 次成功提交，超限 429');
// ---------------------------------------------------------------------------
{
  const rateIp = `198.18.${randomInt(1, 250)}.${randomInt(1, 250)}`;
  const rateCompanyPrefix = `[smoke] 限流测试 ${RUN_ID}`;

  // 先发一条校验失败请求：不应占用额度
  const invalidFirst = postApplication(baseCn({ email: 'bad-email' }), { ip: rateIp });
  expectValidationError(invalidFirst, ['email'], '限流 IP 先发 1 条校验失败请求 → 400（不占额度）');

  const references = [];
  let all201 = true;
  for (let i = 1; i <= 10; i += 1) {
    const res = postApplication(
      baseCn({
        company: `${rateCompanyPrefix} #${String(i).padStart(2, '0')}`,
        email: `smoke-rate-${RUN_ID}-${i}@example.com`,
        message: `限流测试第 ${i} 条：这是合法的测试提交，用于验证每 IP 10 次/10 分钟的限制策略。`,
      }),
      { ip: rateIp },
    );
    if (res.status !== 201) {
      all201 = false;
      check(false, `限流第 ${i} 次提交 → 201`, `got HTTP ${res.status}: ${res.body.slice(0, 200)}`);
    } else {
      references.push(res.json?.reference);
    }
  }
  check(all201, `同一 IP 连续 10 次合法提交均 201（第 1 次校验失败不占额度）`, `IP=${rateIp}`);
  check(new Set(references).size === references.length, '10 条限流测试记录的 reference 互不重复');

  const eleventh = postApplication(
    baseCn({
      company: `[smoke] 限流超限不应入库 ${RUN_ID}`,
      email: `smoke-rate-${RUN_ID}-11@example.com`,
      message: '第 11 次提交应当被限流拦截，不应入库。',
    }),
    { ip: rateIp },
  );
  eq(eleventh.status, 429, '同一 IP 第 11 次提交 → 429');
  eq(eleventh.json?.statusCode, 429, '429 错误体 statusCode=429');
  check(typeof eleventh.json?.message === 'string' && eleventh.json.message.length > 0, '429 错误体含 message');
  const retryAfter = Number(eleventh.headers['retry-after']);
  check(Number.isInteger(retryAfter) && retryAfter > 0 && retryAfter <= 600, '429 响应带 Retry-After（1–600 秒）', `Retry-After=${eleventh.headers['retry-after']}`);

  const blockedSearch = curl('GET', '/applications', {
    headers: adminHeaders(),
    query: { q: `限流超限不应入库 ${RUN_ID}` },
  });
  eq(blockedSearch.json?.total, 0, '被 429 拦截的提交未入库');

  const otherIp = postApplication(
    baseCn({
      company: `[smoke] 其他 IP 不受影响 ${RUN_ID}`,
      email: `smoke-rate-${RUN_ID}-other@example.com`,
      message: '其他 IP 的合法提交不应受上一个 IP 的限流影响。',
    }),
    { ip: `198.18.${randomInt(1, 250)}.${randomInt(1, 250)}` },
  );
  eq(otherIp.status, 201, '限流 IP 被限后，其他 IP 仍可正常提交（201）');
}

// ---------------------------------------------------------------------------
section('9. CORS');
// ---------------------------------------------------------------------------
{
  const preflight = curl('OPTIONS', '/applications', {
    headers: {
      Origin: 'http://localhost:3300',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type,x-admin-token',
      'User-Agent': 'tongsilu-smoke/1.0',
    },
  });
  check(preflight.status === 204 || preflight.status === 200, 'CORS 预检 OPTIONS（Origin http://localhost:3300）→ 204', `got HTTP ${preflight.status}`);
  eq(preflight.headers['access-control-allow-origin'], 'http://localhost:3300', '预检返回 Access-Control-Allow-Origin');
  match(preflight.headers['access-control-allow-headers'] ?? '', /x-admin-token/i, '预检允许 x-admin-token 请求头');
  match(preflight.headers['access-control-allow-methods'] ?? '', /POST/i, '预检允许 POST 方法');

  const allowed = curl('GET', '/health', { headers: { Origin: 'http://127.0.0.1:3300' } });
  eq(allowed.headers['access-control-allow-origin'], 'http://127.0.0.1:3300', '实际请求 Origin http://127.0.0.1:3300 → 允许');

  const denied = curl('GET', '/health', { headers: { Origin: 'http://evil.example' } });
  check(denied.headers['access-control-allow-origin'] === undefined, '未授权 Origin（http://evil.example）不返回 Access-Control-Allow-Origin');
}

// ---------------------------------------------------------------------------
console.log(`\n=== 结果：${passed} passed, ${failed} failed ===`);
if (failed > 0) {
  process.exitCode = 1;
}
