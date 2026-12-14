"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { EN_NAV_LINKS, EN_ROUTES } from "@/lib/en-content";
import { EnIconClose, EnIconMenu, EnIconSearch } from "@/components/en/en-icons";
import styles from "./site-nav.module.css";

/**
 * English site navigation — shared by /en and /en/partner.
 * All links are absolute ("/en#products" …) so the component works on any
 * route. Fixed white bar; on ≤1000px it collapses to logo + search + burger.
 */
export default function EnSiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const closeMenu = useCallback(() => setOpen(false), []);

  /** 「About Us」导航点击计入按钮埋点（桌面 / 移动共用）。 */
  const trackAboutUs = useCallback((label: string) => {
    trackEvent("en", "button", "About Us", label);
  }, []);

  /** 「Get a Quote」导航按钮点击计入 Request a Quote 埋点。 */
  const trackQuote = useCallback((label: string) => {
    trackEvent("en", "button", "Request a Quote", label);
  }, []);

  /** Mobile search: focus the Sourcing Assistant when present, else go to the categories. */
  const handleSearch = useCallback(() => {
    setOpen(false);
    const input = document.getElementById(
      "sourcing-assistant-input",
    ) as HTMLInputElement | null;
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => input.focus({ preventScroll: true }), 420);
      return;
    }
    window.location.href = "/en#products";
  }, []);

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}
      data-open={open || undefined}
    >
      <div className={styles.inner}>
        <a className={styles.brand} href={EN_ROUTES.home} aria-label="TONG SILU GROUP — home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.brandDesktop}
            src="/images/brand/en-nav-logo.png"
            alt="TONG SILU GROUP"
            width={220}
            height={54}
            fetchPriority="high"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.brandMobile}
            src="/images/brand/en-nav-logo-mobile.png"
            alt="TONG SILU GROUP"
            width={212}
            height={28}
            fetchPriority="high"
          />
        </a>

        <nav className={styles.menu} aria-label="Primary">
          {EN_NAV_LINKS.map((item) => (
            <a
              key={item.label}
              className={styles.link}
              href={item.href}
              onClick={
                item.label === "About Us"
                  ? () => trackAboutUs("Nav")
                  : undefined
              }
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Search products"
            onClick={handleSearch}
          >
            <EnIconSearch width={19} height={19} />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="en-mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <EnIconClose width={20} height={20} /> : <EnIconMenu width={20} height={20} />}
          </button>
        </div>

        <a
          className={styles.quote}
          href={EN_ROUTES.quote}
          onClick={() => trackQuote("Nav")}
        >
          Get a Quote
        </a>
      </div>

      <div
        id="en-mobile-menu"
        className={`${styles.mobilePanel} ${open ? styles.mobileOpen : ""}`}
        hidden={!open}
      >
        <nav className={styles.mobileMenu} aria-label="Mobile">
          {EN_NAV_LINKS.map((item) => (
            <a
              key={item.label}
              className={styles.mobileLink}
              href={item.href}
              onClick={() => {
                if (item.label === "About Us") trackAboutUs("Nav (mobile)");
                closeMenu();
              }}
            >
              {item.label}
            </a>
          ))}
          <a
            className={`en-btn en-btn--gold ${styles.mobileQuote}`}
            href={EN_ROUTES.quote}
            onClick={() => {
              trackQuote("Nav (mobile)");
              closeMenu();
            }}
          >
            Get a Quote
          </a>
        </nav>
      </div>
    </header>
  );
}
