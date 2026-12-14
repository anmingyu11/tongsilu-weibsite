"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import TrackedLink from "@/components/analytics/tracked-link";
import {
  EN_CATEGORY_CARDS,
  categoryQuoteHref,
} from "@/lib/en-content";
import styles from "./category-grid.module.css";

/**
 * "Our Product Categories" — six cards. Client component only because the
 * Sourcing Assistant highlights/scrolls to matched cards via window events.
 * Each card links straight to the quote form with its category preselected.
 */
export default function CategoryGrid() {
  const [active, setActive] = useState<string[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const onFocus = (event: Event) => {
      const slugs = (event as CustomEvent<{ slugs?: string[] }>).detail?.slugs;
      if (!Array.isArray(slugs) || slugs.length === 0) return;
      setActive(slugs);
      const first = document.querySelector<HTMLElement>(
        `[data-en-category="${slugs[0]}"]`,
      );
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const target = first ?? sectionRef.current;
      target?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center",
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => setActive([]), 9000);
    };
    const onShowAll = () => {
      setActive([]);
      clearTimer();
    };
    window.addEventListener("en:focus-categories", onFocus as EventListener);
    window.addEventListener("en:show-all-categories", onShowAll);
    return () => {
      window.removeEventListener("en:focus-categories", onFocus as EventListener);
      window.removeEventListener("en:show-all-categories", onShowAll);
      clearTimer();
    };
  }, [clearTimer]);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      id="products"
      aria-labelledby="en-categories-title"
    >
      <div className={styles.inner}>
        <header className={`${styles.head} reveal`}>
          <h2 className={styles.title} id="en-categories-title">
            Our Product Categories
          </h2>
          <p className={styles.sub}>Six categories for global buyers</p>
        </header>

        <ul className={styles.grid}>
          {EN_CATEGORY_CARDS.map((card, index) => {
            const isActive = active.includes(card.slug);
            return (
              <li
                key={card.slug}
                data-en-category={card.slug}
                className={`${styles.card} ${isActive ? styles.active : ""} reveal`}
                style={
                  {
                    "--reveal-delay": `${index * 70}ms`,
                    "--tile": card.tile,
                  } as CSSProperties
                }
              >
                <TrackedLink
                  className={styles.link}
                  href={categoryQuoteHref(card.slug)}
                  aria-label={`${card.name} — request a quote`}
                  site="en"
                  category="product"
                  action={card.name}
                  label="Categories"
                >
                  <span className={styles.tile} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className={styles.icon}
                      src={card.icon}
                      alt=""
                      width={96}
                      height={96}
                      loading="lazy"
                    />
                  </span>
                  <span className={styles.body}>
                    <span className={styles.name}>{card.name}</span>
                    <span className={styles.desc}>{card.desc}</span>
                  </span>
                </TrackedLink>
                <span className={styles.badge} aria-hidden={!isActive}>
                  Matched
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
