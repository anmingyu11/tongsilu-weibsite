"use client";

import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { navItems } from "@/lib/content";
import {
  IconClose,
  IconHamburger,
  IconSearch,
  IconUser,
} from "@/components/icons";
import styles from "./site-nav.module.css";

export default function SiteNav({
  linksBase = "",
  activeHref = "#top",
}: {
  linksBase?: string;
  /** href of the link to highlight; pass null to highlight none (e.g. on a sub-page) */
  activeHref?: string | null;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}
      data-open={open || undefined}
    >
      <div className={styles.inner}>
        <a className={styles.brand} href={`${linksBase}#top`} aria-label="通丝路集团首页">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/nav-lockup-transparent.png"
            alt="通丝路 TONG SILU GROUP"
            width={149}
            height={54}
            className={styles.brandImg}
          />
        </a>

        <nav className={styles.menu} aria-label="主导航">
          {navItems.map((item, index) => (
            <a
              key={item.label}
              href={`${linksBase}${item.href}`}
              className={`${styles.link} ${item.href === activeHref ? styles.active : ""}`}
              onClick={
                item.label === "关于我们"
                  ? () => trackEvent("cn", "button", "关于我们", "导航")
                  : undefined
              }
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <button className={styles.iconBtn} type="button" aria-label="搜索">
            <IconSearch />
          </button>
          <button className={styles.iconBtn} type="button" aria-label="个人中心">
            <IconUser />
          </button>
        </div>

        <button
          className={styles.burger}
          type="button"
          aria-label={open ? "关闭菜单" : "打开菜单"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <IconClose /> : <IconHamburger />}
        </button>
      </div>

      <div
        className={`${styles.mobilePanel} ${open ? styles.mobileOpen : ""}`}
        inert={!open}
      >
        <nav className={styles.mobileMenu} aria-label="移动端导航">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={`${linksBase}${item.href}`}
              onClick={() => {
                if (item.label === "关于我们") {
                  trackEvent("cn", "button", "关于我们", "导航（移动）");
                }
                setOpen(false);
              }}
              className={styles.mobileLink}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
