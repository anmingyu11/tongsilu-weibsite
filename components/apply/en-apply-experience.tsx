"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
} from "react";
import { getApplyCopy } from "@/lib/apply-options";
import type { Intent } from "@/lib/catalog";
import ApplyHero from "./apply-hero";
import ApplicationForm from "./application-form";
import ApplySupport from "./apply-support";
import styles from "./apply.module.css";

type EnApplyExperienceProps = {
  initialIntent: Intent;
  initialCategory?: string | null;
  initialMessage?: string;
};

function isIntent(value: string | null): value is Intent {
  return value === "partner" || value === "quote" || value === "sample";
}

function readIntentFromLocation(): Intent {
  if (typeof window === "undefined") return "partner";
  const raw = new URLSearchParams(window.location.search).get("intent");
  return isIntent(raw) ? raw : "partner";
}

/**
 * Client shell for /en/partner: owns the intent switcher (Partner / Quote /
 * Sample), keeps it in sync with `?intent=` and renders the matching copy.
 * The hero title, subtitle, form heading, submit label and success copy all
 * come from `getApplyCopy("en", intent)`.
 */
export default function EnApplyExperience({
  initialIntent,
  initialCategory,
  initialMessage = "",
}: EnApplyExperienceProps) {
  const [intent, setIntent] = useState<Intent>(initialIntent);
  const copy = useMemo(() => getApplyCopy("en", intent), [intent]);
  const initialCategories = useMemo(
    () => (initialCategory ? [initialCategory] : []),
    [initialCategory],
  );

  /** history.replaceState keeps the page state AND the URL query in sync. */
  const syncUrl = useCallback((next: Intent) => {
    const params = new URLSearchParams(window.location.search);
    params.set("intent", next);
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, []);

  /* Normalize a missing/invalid ?intent= on first paint (default: partner),
     keeping category/message params intact. */
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("intent");
    if (raw !== initialIntent) syncUrl(initialIntent);
  }, [initialIntent, syncUrl]);

  /* Keep the browser tab title + description in step with the intent
     (history.replaceState does not re-run the server metadata). */
  useEffect(() => {
    document.title = `${copy.title} | TONG SILU GROUP`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", copy.subtitle);
  }, [copy.title, copy.subtitle]);

  /* Support back/forward navigation between intent URLs. */
  useEffect(() => {
    const onPopState = () => setIntent(readIntentFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleSelect =
    (next: Intent) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      if (next === intent) return;
      setIntent(next);
      syncUrl(next);
    };

  return (
    <>
      <ApplyHero site="en" copy={copy}>
        <nav className={styles.tabs} aria-label="Application type">
          {copy.tabs.map((tab) => {
            const active = tab.intent === intent;
            return (
              <a
                key={tab.intent}
                className={`${styles.tab} ${active ? styles.tabActive : ""}`}
                href={`/en/partner?intent=${tab.intent}`}
                aria-label={tab.ariaLabel}
                aria-current={active ? "page" : undefined}
                onClick={handleSelect(tab.intent)}
              >
                {tab.label}
              </a>
            );
          })}
        </nav>
      </ApplyHero>

      <div className={styles.applyZone}>
        <ApplicationForm
          site="en"
          intent={intent}
          initialCategories={initialCategories}
          initialMessage={initialMessage}
        />
        <ApplySupport site="en" />
      </div>
    </>
  );
}
