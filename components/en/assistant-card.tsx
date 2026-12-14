"use client";

import { useCallback, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EN_ASSISTANT,
  EN_CATEGORY_CARDS,
  matchEnCategories,
} from "@/lib/en-content";
import {
  EnIconArrow,
  EnIconChevron,
  EnIconSearch,
  EnIconSparkle,
} from "@/components/en/en-icons";
import styles from "./assistant-card.module.css";

const CATEGORY_BY_SLUG = new Map(EN_CATEGORY_CARDS.map((c) => [c.slug, c]));

function namesFor(slugs: string[]): string {
  return slugs
    .map((slug) => CATEGORY_BY_SLUG.get(slug)?.name ?? slug)
    .join(", ");
}

/**
 * Sourcing Assistant — the interactive card in the hero.
 * - Enter / "Match Products": match keywords to categories → scroll + highlight
 *   them via the `en:focus-categories` window event; when nothing matches the
 *   query is carried to /en/partner?intent=quote&message=… .
 * - Quick rows highlight their category; "View more" scrolls to #products.
 * The card itself is lightweight and all state lives here; the category grid
 * listens to the events so the hero stays server-rendered.
 */
export default function AssistantCard() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const statusId = useId();

  const focusSlugs = useCallback((slugs: string[]) => {
    window.dispatchEvent(
      new CustomEvent("en:focus-categories", { detail: { slugs } }),
    );
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = query.trim();
    if (!text) {
      setStatus(EN_ASSISTANT.emptyPrompt);
      inputRef.current?.focus();
      return;
    }
    const matches = matchEnCategories(text);
    if (matches.length > 0) {
      setStatus(
        EN_ASSISTANT.matchOneTemplate
          .replace("{query}", text)
          .replace("{names}", namesFor(matches)),
      );
      focusSlugs(matches);
      return;
    }
    setStatus(EN_ASSISTANT.noMatchTemplate.replace("{query}", text));
    router.push(
      `/en/partner?intent=quote&message=${encodeURIComponent(text)}`,
    );
  };

  const handleQuick = (slug: string) => {
    const name = CATEGORY_BY_SLUG.get(slug)?.name ?? slug;
    setStatus(EN_ASSISTANT.quickTemplate.replace("{name}", name));
    focusSlugs([slug]);
  };

  const handleViewMore = () => {
    window.dispatchEvent(new CustomEvent("en:show-all-categories"));
    setStatus("");
  };

  return (
    <div className={styles.card} id="sourcing-assistant">
      <div className={styles.head}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.headIcon}
          src="/images/en/hero-assistant-icon.png"
          alt=""
          width={50}
          height={50}
        />
        <div className={styles.headText}>
          <h2 className={styles.title}>
            {EN_ASSISTANT.title}
            <EnIconSparkle className={styles.sparkle} width={15} height={15} />
          </h2>
          <p className={styles.desc}>{EN_ASSISTANT.description}</p>
        </div>
      </div>

      <form className={styles.form} role="search" onSubmit={handleSubmit}>
        <label className="en-sr-only" htmlFor="sourcing-assistant-input">
          Search product categories
        </label>
        <div className={styles.inputWrap}>
          <EnIconSearch className={styles.inputIcon} width={21} height={21} />
          <input
            ref={inputRef}
            id="sourcing-assistant-input"
            name="q"
            className={styles.input}
            type="search"
            autoComplete="off"
            placeholder={EN_ASSISTANT.placeholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-describedby={statusId}
          />
        </div>
        <button
          type="submit"
          className={`en-btn en-btn--gold ${styles.matchBtn}`}
        >
          {EN_ASSISTANT.submit}
          <EnIconArrow width={19} height={19} />
        </button>
      </form>

      <ul className={styles.quickList} aria-label="Popular categories">
        {EN_ASSISTANT.quickRows.map((row) => {
          const cat = CATEGORY_BY_SLUG.get(row.slug);
          return (
            <li key={row.slug}>
              <button
                type="button"
                className={styles.quickRow}
                onClick={() => handleQuick(row.slug)}
              >
                <span
                  className={styles.quickIcon}
                  style={{ background: cat?.tile ?? "#eef0f3" }}
                  aria-hidden="true"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={row.icon} alt="" width={30} height={30} loading="lazy" />
                </span>
                <span className={styles.quickText}>
                  <span className={styles.quickTitle}>{row.label}</span>
                  <span className={styles.quickNote}>
                    <span className={styles.quickNoteDesktop}>
                      {row.desktopNote}
                    </span>
                    <span className={styles.quickNoteMobile}>
                      {row.mobileNote}
                    </span>
                  </span>
                </span>
                <EnIconChevron className={styles.quickChevron} width={14} height={14} />
              </button>
            </li>
          );
        })}
      </ul>

      <a
        className={styles.more}
        href="#products"
        onClick={handleViewMore}
      >
        {EN_ASSISTANT.more}
        <EnIconChevron width={13} height={13} />
      </a>

      <p
        id={statusId}
        className={styles.status}
        role="status"
        aria-live="polite"
        data-empty={status ? undefined : "true"}
      >
        {status}
      </p>
    </div>
  );
}
