"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { IconClose, IconSearch } from "@/components/icons";
import {
  BUSINESS_TYPES,
  CATALOG,
  INTENT_LABELS,
  type Intent,
  type SiteKey,
} from "@/lib/catalog";
import styles from "./admin.module.css";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3002/api/v1";
const TOKEN_KEY = "tsl_admin_token";
const PAGE_SIZE = 20;

type Status = "new" | "contacted" | "qualified" | "closed";

type Application = {
  id: string;
  reference: string;
  site: SiteKey;
  intent: Intent;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  businessType: string;
  categories: string[];
  volume: string;
  message: string;
  consent: boolean;
  status: Status;
  adminNote: string;
  locale: string;
  sourcePath: string;
  createdAt: string;
  updatedAt: string;
  ip?: string;
  userAgent?: string;
};

type Filters = { site: string; intent: string; status: string; q: string };

const STATUS_LABEL: Record<Status, string> = {
  new: "新申请",
  contacted: "已联系",
  qualified: "已跟进",
  closed: "已关闭",
};

const SITE_LABEL: Record<SiteKey, string> = {
  cn: "国内站",
  en: "海外站",
};

function fmtDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminConsole() {
  const [booted, setBooted] = useState(false);
  const [token, setToken] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [tokenError, setTokenError] = useState("");
  const [checking, setChecking] = useState(false);

  const [filters, setFilters] = useState<Filters>({
    site: "",
    intent: "",
    status: "",
    q: "",
  });
  const [page, setPage] = useState(1);
  const [list, setList] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [selected, setSelected] = useState<Application | null>(null);
  const [drawerStatus, setDrawerStatus] = useState<Status>("new");
  const [drawerNote, setDrawerNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [drawerError, setDrawerError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let savedToken = "";
    try {
      savedToken = window.localStorage.getItem(TOKEN_KEY) ?? "";
    } catch {
      savedToken = "";
    }
    setToken(savedToken);
    setTokenInput(savedToken);
    setBooted(true);
  }, []);

  const fetchList = useCallback(
    async (nextPage: number, nextFilters: Filters, quiet = false) => {
      if (!token) return;
      if (!quiet) setLoading(true);
      setBanner(null);
      const sp = new URLSearchParams();
      if (nextFilters.site) sp.set("site", nextFilters.site);
      if (nextFilters.intent) sp.set("intent", nextFilters.intent);
      if (nextFilters.status) sp.set("status", nextFilters.status);
      if (nextFilters.q.trim()) sp.set("q", nextFilters.q.trim());
      sp.set("page", String(nextPage));
      sp.set("pageSize", String(PAGE_SIZE));
      try {
        const res = await fetch(`${API_BASE}/applications?${sp.toString()}`, {
          headers: { "x-admin-token": token },
          cache: "no-store",
        });
        if (res.status === 401) {
          setToken("");
          try {
            window.localStorage.removeItem(TOKEN_KEY);
          } catch {
            /* ignore */
          }
          setTokenError("Token 无效或已失效，请重新输入。");
          return;
        }
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as
            | { message?: string | string[] }
            | null;
          const msg = Array.isArray(data?.message)
            ? data?.message.join("；")
            : data?.message;
          throw new Error(msg || `请求失败（HTTP ${res.status}）`);
        }
        const data = (await res.json()) as {
          items?: Application[];
          total?: number;
        };
        setList(Array.isArray(data.items) ? data.items : []);
        setTotal(typeof data.total === "number" ? data.total : 0);
      } catch (error) {
        setBanner({
          kind: "error",
          text:
            error instanceof Error && error.message
              ? error.message
              : "无法连接后端服务，请确认 backend 已在 3002 端口运行。",
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useEffect(() => {
    if (!booted || !token) return;
    void fetchList(1, { site: "", intent: "", status: "", q: "" });
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted, token]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [selected]);

  const enterConsole = async (event: React.FormEvent) => {
    event.preventDefault();
    const candidate = tokenInput.trim();
    if (!candidate) {
      setTokenError("请输入管理员 Token。");
      return;
    }
    setChecking(true);
    setTokenError("");
    try {
      const res = await fetch(`${API_BASE}/applications?page=1&pageSize=1`, {
        headers: { "x-admin-token": candidate },
        cache: "no-store",
      });
      if (res.status === 401) {
        setTokenError("Token 无效，请检查后重试。");
        return;
      }
      if (!res.ok) {
        throw new Error(`后端返回 HTTP ${res.status}`);
      }
      try {
        window.localStorage.setItem(TOKEN_KEY, candidate);
      } catch {
        /* ignore */
      }
      setToken(candidate);
    } catch (error) {
      setTokenError(
        error instanceof Error && error.message
          ? `${error.message}，请确认 backend 已启动（3002 端口）。`
          : "无法连接后端服务，请确认 backend 已启动（3002 端口）。",
      );
    } finally {
      setChecking(false);
    }
  };

  const logout = () => {
    setToken("");
    setTokenInput("");
    setList([]);
    setTotal(0);
    setSelected(null);
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  };

  const applyFilter = (patch: Partial<Filters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    setPage(1);
    void fetchList(1, next);
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void fetchList(1, filters);
  };

  const gotoPage = (nextPage: number) => {
    if (nextPage < 1) return;
    const maxPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (nextPage > maxPage) return;
    setPage(nextPage);
    void fetchList(nextPage, filters);
  };

  const refresh = () => {
    setRefreshing(true);
    void fetchList(page, filters, true);
  };

  const openDrawer = (app: Application) => {
    setSelected(app);
    setDrawerStatus(app.status);
    setDrawerNote(app.adminNote ?? "");
    setDrawerError("");
    setSaved(false);
  };

  const saveDrawer = async () => {
    if (!selected) return;
    setSaving(true);
    setDrawerError("");
    setSaved(false);
    try {
      const res = await fetch(`${API_BASE}/applications/${selected.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
        },
        body: JSON.stringify({
          status: drawerStatus,
          adminNote: drawerNote.slice(0, 2000),
        }),
      });
      if (res.status === 401) {
        setSelected(null);
        setToken("");
        setTokenError("Token 无效或已失效，请重新输入。");
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as
          | { message?: string | string[] }
          | null;
        const msg = Array.isArray(data?.message)
          ? data?.message.join("；")
          : data?.message;
        throw new Error(msg || `保存失败（HTTP ${res.status}）`);
      }
      const updated = (await res.json()) as Application;
      setList((items) =>
        items.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
      );
      setSelected((current) => (current ? { ...current, ...updated } : current));
      setSaved(true);
    } catch (error) {
      setDrawerError(
        error instanceof Error && error.message
          ? error.message
          : "保存失败，请稍后重试。",
      );
    } finally {
      setSaving(false);
    }
  };

  const maxPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasActiveFilter = Boolean(
    filters.site || filters.intent || filters.status || filters.q.trim(),
  );

  const categoryLabel = useMemo(
    () => (site: SiteKey, slug: string) =>
      CATALOG[site].find((c) => c.slug === slug)?.name ?? slug,
    [],
  );
  const businessLabel = (site: SiteKey, value: string) =>
    BUSINESS_TYPES[site].find((o) => o.value === value)?.label ?? value;

  const siteBadge = (site: SiteKey) => (
    <span className={`${styles.badge} ${site === "cn" ? styles.badgeCn : styles.badgeEn}`}>
      {SITE_LABEL[site]}
    </span>
  );

  const intentBadge = (site: SiteKey, intent: Intent) => (
    <span className={`${styles.badge} ${styles.badgeIntent}`}>
      {INTENT_LABELS[intent][site]}
    </span>
  );

  return (
    <div className={styles.page}>
      <div className={styles.aurora} aria-hidden="true" />
      <header className={styles.topbar}>
        <a className={styles.brand} href="/" aria-label="通丝路首页">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/footer-emblem.png"
            alt=""
            width={44}
            height={44}
            className={styles.brandEmblem}
          />
          <span className={styles.brandText}>
            <span className={styles.brandName}>通丝路</span>
            <span className={styles.brandSub}>申请管理后台 · ADMIN</span>
          </span>
        </a>
        <nav className={styles.topnav} aria-label="快捷入口">
          <a href="/">返回首页</a>
          <a href="/en">英文站</a>
          <a href="/partner">申请页</a>
          <a href="/en/partner">EN 申请页</a>
        </nav>
      </header>

      {!token ? (
        <main className={styles.gateWrap}>
          <form className={styles.gate} onSubmit={enterConsole}>
            <span className={styles.gateEyebrow}>TONG SILU · ADMIN</span>
            <h1 className={styles.gateTitle}>申请管理后台</h1>
            <p className={styles.gateDesc}>
              查看并跟进来自国内站与英文站的合作伙伴申请与询盘。请输入管理员
              Token 进入。
            </p>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>管理员 Token</span>
              <input
                type="password"
                className={styles.input}
                value={tokenInput}
                onChange={(event) => setTokenInput(event.target.value)}
                placeholder="粘贴 ADMIN_TOKEN"
                autoComplete="off"
                spellCheck={false}
                autoFocus
              />
            </label>
            {tokenError ? (
              <p className={styles.formError} role="alert">
                {tokenError}
              </p>
            ) : null}
            <button className={`btn btn--gold ${styles.gateBtn}`} type="submit" disabled={checking}>
              <span>{checking ? "验证中…" : "进入管理台"}</span>
              <span className={styles.gateBtnArrow} aria-hidden="true">
                →
              </span>
            </button>
            <p className={styles.gateHint}>
              本地默认 Token：<code>tongsilu-admin-dev</code>（见 <code>backend/.env</code>）。
              生产环境请改为强随机值并接入真实权限体系。
            </p>
          </form>
        </main>
      ) : (
        <main className={styles.main}>
          <div className={styles.headRow}>
            <div>
              <p className={styles.eyebrow}>PARTNER APPLICATIONS</p>
              <h1 className={styles.title}>申请管理</h1>
              <p className={styles.desc}>
                国内站与英文站的合作申请、询价与样品请求，共{" "}
                <strong>{total}</strong> 条{hasActiveFilter ? "（当前筛选）" : ""}。
              </p>
            </div>
            <div className={styles.headActions}>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={refresh}
                disabled={refreshing || loading}
              >
                {refreshing ? "刷新中…" : "刷新"}
              </button>
              <button type="button" className={styles.ghostBtn} onClick={logout}>
                退出
              </button>
            </div>
          </div>

          <div className={styles.toolbar}>
            <form className={styles.search} onSubmit={submitSearch}>
              <IconSearch />
              <input
                className={styles.searchInput}
                type="search"
                value={filters.q}
                onChange={(event) => setFilters({ ...filters, q: event.target.value })}
                placeholder="搜索公司 / 联系人 / 邮箱 / 电话 / 编号"
                aria-label="搜索申请"
              />
              <button className={styles.searchBtn} type="submit">
                搜索
              </button>
            </form>
            <div className={styles.selects}>
              <label className={styles.selectWrap}>
                <span className={styles.srOnly}>站点</span>
                <select
                  value={filters.site}
                  onChange={(event) => applyFilter({ site: event.target.value })}
                >
                  <option value="">全部站点</option>
                  <option value="cn">国内站</option>
                  <option value="en">海外站</option>
                </select>
              </label>
              <label className={styles.selectWrap}>
                <span className={styles.srOnly}>意图</span>
                <select
                  value={filters.intent}
                  onChange={(event) => applyFilter({ intent: event.target.value })}
                >
                  <option value="">全部意图</option>
                  <option value="partner">渠道合作</option>
                  <option value="quote">询价</option>
                  <option value="sample">样品</option>
                </select>
              </label>
              <label className={styles.selectWrap}>
                <span className={styles.srOnly}>状态</span>
                <select
                  value={filters.status}
                  onChange={(event) => applyFilter({ status: event.target.value })}
                >
                  <option value="">全部状态</option>
                  {(Object.keys(STATUS_LABEL) as Status[]).map((key) => (
                    <option key={key} value={key}>
                      {STATUS_LABEL[key]}
                    </option>
                  ))}
                </select>
              </label>
              {hasActiveFilter ? (
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={() => applyFilter({ site: "", intent: "", status: "", q: "" })}
                >
                  清空
                </button>
              ) : null}
            </div>
          </div>

          {banner ? (
            <div
              className={`${styles.banner} ${banner.kind === "error" ? styles.bannerError : ""}`}
              role="alert"
            >
              {banner.text}
            </div>
          ) : null}

          <section className={styles.list} aria-busy={loading}>
            {loading && list.length === 0 ? (
              <div className={styles.loading}>正在加载申请…</div>
            ) : null}
            {!loading && list.length === 0 && !banner ? (
              <div className={styles.empty}>
                <span className={styles.emptyMark}>✦</span>
                <p className={styles.emptyTitle}>暂无申请</p>
                <p className={styles.emptyDesc}>
                  {hasActiveFilter
                    ? "当前筛选条件下没有记录，试试清空筛选。"
                    : "提交一份申请后，记录会实时出现在这里。"}
                </p>
                <a className={styles.emptyLink} href="/partner">
                  去国内站申请页 →
                </a>
              </div>
            ) : null}
            {list.map((app) => (
              <article key={app.id} className={styles.row}>
                <div className={styles.rowMain}>
                  <div className={styles.rowTags}>
                    <span className={styles.ref}>{app.reference}</span>
                    {siteBadge(app.site)}
                    {intentBadge(app.site, app.intent)}
                  </div>
                  <h2 className={styles.company}>{app.company}</h2>
                  <p className={styles.contact}>
                    {app.contactName}
                    <span className={styles.dot}>·</span>
                    <a href={`mailto:${app.email}`}>{app.email}</a>
                    <span className={styles.dot}>·</span>
                    <a href={`tel:${app.phone}`}>{app.phone}</a>
                  </p>
                  <p className={styles.metaLine}>
                    {app.location}
                    <span className={styles.dot}>·</span>
                    {businessLabel(app.site, app.businessType)}
                    {app.volume ? (
                      <>
                        <span className={styles.dot}>·</span>
                        {app.volume}
                      </>
                    ) : null}
                  </p>
                  <div className={styles.chips}>
                    {app.categories.map((slug) => (
                      <span key={slug} className={styles.chip}>
                        {categoryLabel(app.site, slug)}
                      </span>
                    ))}
                  </div>
                </div>
                <div className={styles.rowSide}>
                  <span className={`${styles.status} ${styles[`status_${app.status}`]}`}>
                    {STATUS_LABEL[app.status]}
                  </span>
                  <time className={styles.time} dateTime={app.createdAt}>
                    {fmtDate(app.createdAt)}
                  </time>
                  <button
                    type="button"
                    className={styles.openBtn}
                    onClick={() => openDrawer(app)}
                  >
                    查看 / 处理
                  </button>
                </div>
              </article>
            ))}
          </section>

          {total > 0 ? (
            <div className={styles.pager}>
              <span className={styles.pagerInfo}>
                第 {page} / {maxPage} 页 · 共 {total} 条
              </span>
              <div className={styles.pagerBtns}>
                <button
                  type="button"
                  className={styles.ghostBtn}
                  onClick={() => gotoPage(page - 1)}
                  disabled={page <= 1 || loading}
                >
                  ← 上一页
                </button>
                <button
                  type="button"
                  className={styles.ghostBtn}
                  onClick={() => gotoPage(page + 1)}
                  disabled={page >= maxPage || loading}
                >
                  下一页 →
                </button>
              </div>
            </div>
          ) : null}

          <footer className={styles.footNote}>
            API：<code>{API_BASE}</code> · 管理 Token 仅用于本地演示，生产请接入正式权限体系。
          </footer>
        </main>
      )}

      {selected ? (
        <div className={styles.overlay} role="presentation" onClick={() => setSelected(null)}>
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHead}>
              <div>
                <p className={styles.drawerRef}>{selected.reference}</p>
                <h2 id="drawer-title" className={styles.drawerTitle}>
                  {selected.company}
                </h2>
                <div className={styles.drawerTags}>
                  {siteBadge(selected.site)}
                  {intentBadge(selected.site, selected.intent)}
                  <span className={`${styles.status} ${styles[`status_${selected.status}`]}`}>
                    {STATUS_LABEL[selected.status]}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setSelected(null)}
                aria-label="关闭"
              >
                <IconClose />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <dl className={styles.dl}>
                <div>
                  <dt>联系人</dt>
                  <dd>{selected.contactName}</dd>
                </div>
                <div>
                  <dt>邮箱</dt>
                  <dd>
                    <a href={`mailto:${selected.email}`}>{selected.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>电话</dt>
                  <dd>
                    <a href={`tel:${selected.phone}`}>{selected.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt>地区</dt>
                  <dd>{selected.location}</dd>
                </div>
                <div>
                  <dt>类型</dt>
                  <dd>{businessLabel(selected.site, selected.businessType)}</dd>
                </div>
                <div>
                  <dt>规模 / 数量</dt>
                  <dd>{selected.volume || "—"}</dd>
                </div>
                <div>
                  <dt>意向品类</dt>
                  <dd>
                    <span className={styles.chips}>
                      {selected.categories.map((slug) => (
                        <span key={slug} className={styles.chip}>
                          {categoryLabel(selected.site, slug)}
                        </span>
                      ))}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>来源</dt>
                  <dd>
                    <code>{selected.sourcePath || "—"}</code>
                  </dd>
                </div>
                <div>
                  <dt>提交时间</dt>
                  <dd>{fmtDate(selected.createdAt)}</dd>
                </div>
                {selected.ip ? (
                  <div>
                    <dt>IP</dt>
                    <dd>
                      <code>{selected.ip}</code>
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className={styles.messageBlock}>
                <p className={styles.messageTitle}>需求说明</p>
                <p className={styles.message}>{selected.message}</p>
              </div>

              <div className={styles.hr} />

              <div className={styles.handleRow}>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>处理状态</span>
                  <select
                    className={styles.select}
                    value={drawerStatus}
                    onChange={(event) => {
                      setDrawerStatus(event.target.value as Status);
                      setSaved(false);
                    }}
                  >
                    {(Object.keys(STATUS_LABEL) as Status[]).map((key) => (
                      <option key={key} value={key}>
                        {STATUS_LABEL[key]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className={styles.field}>
                <span className={styles.fieldLabel}>
                  跟进备注 <span className={styles.counter}>{drawerNote.length}/2000</span>
                </span>
                <textarea
                  className={styles.textarea}
                  value={drawerNote}
                  maxLength={2000}
                  onChange={(event) => {
                    setDrawerNote(event.target.value);
                    setSaved(false);
                  }}
                  placeholder="记录沟通进展、报价/寄样情况、下一步计划…"
                  rows={5}
                />
              </label>

              {drawerError ? (
                <p className={styles.formError} role="alert">
                  {drawerError}
                </p>
              ) : null}
              {saved ? (
                <p className={styles.formOk} role="status">
                  已保存 ✓
                </p>
              ) : null}

              <div className={styles.drawerActions}>
                <button
                  type="button"
                  className={styles.ghostBtn}
                  onClick={() => setSelected(null)}
                >
                  关闭
                </button>
                <button
                  type="button"
                  className={`btn btn--gold ${styles.saveBtn}`}
                  onClick={saveDrawer}
                  disabled={saving}
                >
                  {saving ? "保存中…" : "保存处理结果"}
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
