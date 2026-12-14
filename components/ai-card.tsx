"use client";

import { useEffect, useRef, useState } from "react";
import { aiAssistant } from "@/lib/content";
import {
  IconDots,
  IconRobotAvatar,
  IconSend,
  IconWineTiny,
} from "@/components/icons";
import styles from "./ai-card.module.css";

const TYPE_SPEED = 42;
const HOLD_TIME = 3600;

export default function AiCard() {
  const [queryIndex, setQueryIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [value, setValue] = useState("");
  const [custom, setCustom] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduce) {
      setTyped(aiAssistant.demoQueries[0]);
      return;
    }

    const full = aiAssistant.demoQueries[queryIndex];

    if (custom) {
      setTyped(custom);
      return;
    }

    let i = 0;
    setTyped("");

    const tick = () => {
      if (paused) return;
      i += 1;
      setTyped(full.slice(0, i));
      if (i < full.length) {
        timer.current = setTimeout(tick, TYPE_SPEED);
      } else {
        timer.current = setTimeout(() => {
          setQueryIndex((index) => (index + 1) % aiAssistant.demoQueries.length);
        }, HOLD_TIME);
      }
    };

    timer.current = setTimeout(tick, 320);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [queryIndex, custom, paused]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (!text) {
      inputRef.current?.focus();
      return;
    }
    setCustom(`${text}，为你智能推荐…`);
    setValue("");
    setPaused(false);
  };

  return (
    <div
      className={styles.card}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className={styles.header}>
        <IconRobotAvatar size={55} />
        <div className={styles.headText}>
          <h2 className={styles.title}>{aiAssistant.title}</h2>
          <p className={styles.subtitle}>{aiAssistant.subtitle}</p>
        </div>
        <span className={styles.dots} aria-hidden="true">
          <IconDots />
        </span>
      </div>

      <div className={styles.bubble}>
        <p className={styles.bubbleText}>
          {typed || "\u00A0"}
          {!custom && typed.length < aiAssistant.demoQueries[queryIndex].length ? (
            <span className={styles.caret} aria-hidden="true" />
          ) : null}
        </p>
        <span className={styles.bubbleIcon} aria-hidden="true">
          <IconWineTiny />
        </span>
      </div>

      <ul className={styles.steps}>
        {aiAssistant.steps.map((step, index) => (
          <li
            key={step}
            className={styles.step}
            style={{ "--i": index } as React.CSSProperties}
          >
            <span className={styles.dot} aria-hidden="true" />
            {step}
          </li>
        ))}
      </ul>

      <form className={styles.input} onSubmit={submit}>
        <input
          ref={inputRef}
          className={styles.field}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={aiAssistant.placeholder}
          aria-label="告诉我你的需求"
        />
        <button className={styles.send} type="submit" aria-label="发送需求">
          <IconSend />
        </button>
      </form>
    </div>
  );
}
