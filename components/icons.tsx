import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** Shared gold gradients — rendered once at page root. */
export function IconDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <defs>
        <linearGradient id="tsl-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eccb95" />
          <stop offset="45%" stopColor="#d6a868" />
          <stop offset="100%" stopColor="#b07c3c" />
        </linearGradient>
        <linearGradient id="tsl-gold-soft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3dab0" />
          <stop offset="55%" stopColor="#dfb57c" />
          <stop offset="100%" stopColor="#c08d4c" />
        </linearGradient>
        <linearGradient id="tsl-gold-deep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9ad71" />
          <stop offset="100%" stopColor="#a8712f" />
        </linearGradient>
        <linearGradient id="tsl-gold-pale" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbe7c2" />
          <stop offset="100%" stopColor="#e0b77a" />
        </linearGradient>
        <linearGradient id="tsl-avatar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5b7cf7" />
          <stop offset="50%" stopColor="#3f5ce0" />
          <stop offset="100%" stopColor="#6a3fd8" />
        </linearGradient>
        <linearGradient id="tsl-send" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7b6cf6" />
          <stop offset="100%" stopColor="#5f3ee0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const stroke = {
  fill: "none",
  stroke: "url(#tsl-gold)",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/* ---------------- navigation ---------------- */

export function IconSearch(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...props}>
      <circle
        cx="10.8"
        cy="10.8"
        r="6.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M15.7 15.7 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconUser(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...props}>
      <circle
        cx="12"
        cy="8"
        r="3.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M5.4 19.2c.5-3.3 3.1-5.2 6.6-5.2s6.1 1.9 6.6 5.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------------- hero ---------------- */

export function IconArrow(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M4 12h15M13.5 5.8 20 12l-6.5 6.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------------- AI feature icons (filled, gold gradient) ---------------- */

export function IconChatHeart(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...props}>
      <path
        d="M18.4 5.6c-7.2 0-13 5-13 11.2 0 3.3 1.7 6.2 4.4 8.2-.2 2.3-1.1 4.3-2.7 5.8-.4.4-.2 1 .4 1 3.3-.1 6-1.2 7.9-2.7 1 .2 2 .3 3 .3 7.2 0 13-5 13-11.2S25.6 5.6 18.4 5.6Z"
        fill="url(#tsl-gold)"
      />
      <circle cx="13.4" cy="16.4" r="1.5" fill="#fff8ec" />
      <circle cx="18.6" cy="16.4" r="1.5" fill="#fff8ec" />
      <circle cx="23.8" cy="16.4" r="1.5" fill="#fff8ec" />
      <path
        d="M33.2 21.1c-2.5-2.4-6.6-.8-6.6 2.4 0 2.9 3.4 5.3 6.6 7.8 3.2-2.5 6.6-4.9 6.6-7.8 0-3.2-4.1-4.8-6.6-2.4Z"
        fill="url(#tsl-gold-deep)"
        stroke="#fdf8ee"
        strokeWidth="1.5"
        transform="translate(-5.4 1.2) scale(.92)"
      />
    </svg>
  );
}

export function IconUserSparkle(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...props}>
      <circle cx="16" cy="12.2" r="5.6" fill="url(#tsl-gold)" />
      <path
        d="M5.4 32.6c.5-6.1 4.9-10 10.6-10 3.1 0 5.8 1.1 7.6 3.1-1.5.6-2.6 1.5-3.5 2.7-2.6 3.4-3.6 6.9-3.3 10.2H8.1c-1.6 0-2.8-1.3-2.7-3Z"
        fill="url(#tsl-gold)"
      />
      <path
        d="M29.5 8.4c.4 2.2 1.2 3.6 2.5 4.6-1.3 1-2.1 2.4-2.5 4.6-.4-2.2-1.2-3.6-2.5-4.6 1.3-1 2.1-2.4 2.5-4.6Z"
        fill="url(#tsl-gold-deep)"
      />
      <path
        d="M33.6 20.2c.3 1.6.9 2.6 1.8 3.3-.9.7-1.5 1.7-1.8 3.3-.3-1.6-.9-2.6-1.8-3.3.9-.7 1.5-1.7 1.8-3.3Z"
        fill="url(#tsl-gold-deep)"
      />
    </svg>
  );
}

export function IconGrapes(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...props}>
      <path
        d="M22 8.6c.2-1 .9-2 2.1-2.7M22 8.6c1.9-.2 3.9.6 5.4 2.2 1.4 1.5 2 3.4 1.8 5.1-.1.9-.6 1.4-1.4 1.3-1.6-.1-3.4-1-4.7-2.4-1.3-1.5-2-3.2-1.8-4.6.1-.6.3-1.1.7-1.6Z"
        fill="url(#tsl-gold)"
      />
      <path
        d="M21.8 9.2c-.5 1.7-.6 3.4-.3 5"
        fill="none"
        stroke="url(#tsl-gold-deep)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <ellipse cx="18.4" cy="16" rx="3.4" ry="3.6" fill="url(#tsl-gold)" />
      <ellipse cx="24.3" cy="17" rx="3.2" ry="3.4" fill="url(#tsl-gold-deep)" />
      <ellipse cx="14.9" cy="21.6" rx="3.2" ry="3.4" fill="url(#tsl-gold-deep)" />
      <ellipse cx="20.7" cy="22.6" rx="3.3" ry="3.5" fill="url(#tsl-gold)" />
      <ellipse cx="26.3" cy="23.4" rx="3" ry="3.2" fill="url(#tsl-gold-deep)" />
      <ellipse cx="17.6" cy="28.3" rx="3.2" ry="3.4" fill="url(#tsl-gold)" />
      <ellipse cx="23.5" cy="29.2" rx="3" ry="3.2" fill="url(#tsl-gold-deep)" />
      <ellipse cx="20.4" cy="34.5" rx="2.7" ry="2.9" fill="url(#tsl-gold)" />
    </svg>
  );
}

export function IconPaw(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...props}>
      <ellipse cx="12.2" cy="13.4" rx="3.5" ry="4.6" fill="url(#tsl-gold-deep)" transform="rotate(-18 12.2 13.4)" />
      <ellipse cx="20" cy="10.6" rx="3.6" ry="4.9" fill="url(#tsl-gold)" />
      <ellipse cx="27.8" cy="13.4" rx="3.5" ry="4.6" fill="url(#tsl-gold-deep)" transform="rotate(18 27.8 13.4)" />
      <ellipse cx="33" cy="21.6" rx="3.2" ry="3.9" fill="url(#tsl-gold)" transform="rotate(38 33 21.6)" />
      <path
        d="M20 19.2c4.9 0 9.3 3.7 10.2 8.3.6 3.1-1.4 5.9-4.5 5.9h-11.4c-3.1 0-5.1-2.8-4.5-5.9.9-4.6 5.3-8.3 10.2-8.3Z"
        fill="url(#tsl-gold)"
      />
    </svg>
  );
}

/* ---------------- category icons (filled silhouettes) ---------------- */

export function IconLeaf(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" {...props}>
      <path
        d="M26.5 5.8c-8.9-.8-15.5 2.4-18.4 7.6-2.1 3.8-1 7.6 1.4 9.4 2.2 1.7 5.4 1.6 7.6-.6 3.6-3.5 4.7-8.7 9.4-16.4Z"
        fill="url(#tsl-gold)"
      />
      <path
        d="M6.2 28.8c1.1-6.9 5.2-12.2 11.4-15.1"
        fill="none"
        stroke="url(#tsl-gold-deep)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M10.5 21.9c-1.5-.2-2.9-1-4.1-2.4M14.2 18c-.7-1.6-2-2.8-3.7-3.5"
        fill="none"
        stroke="url(#tsl-gold-deep)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconPawLine(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" {...props}>
      <ellipse cx="9.4" cy="11.2" rx="2.7" ry="3.5" fill="url(#tsl-gold)" transform="rotate(-18 9.4 11.2)" />
      <ellipse cx="16" cy="8.8" rx="2.8" ry="3.7" fill="url(#tsl-gold)" />
      <ellipse cx="22.6" cy="11.2" rx="2.7" ry="3.5" fill="url(#tsl-gold)" transform="rotate(18 22.6 11.2)" />
      <ellipse cx="27.2" cy="18.2" rx="2.4" ry="2.9" fill="url(#tsl-gold)" transform="rotate(38 27.2 18.2)" />
      <path
        d="M16 16.6c3.9 0 7.4 2.9 8.1 6.5.5 2.4-1.1 4.6-3.6 4.6h-9c-2.5 0-4.1-2.2-3.6-4.6.7-3.6 4.2-6.5 8.1-6.5Z"
        fill="url(#tsl-gold)"
      />
    </svg>
  );
}

export function IconWineGlass(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" {...props}>
      <path
        d="M9.6 5.4h12.8l-.7 7.1c-.4 4-2.9 6.7-5.7 6.7s-5.3-2.7-5.7-6.7l-.7-7.1Z"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.9 9.6c1.9 1 3.9 1.5 6.1 1.5s4.2-.5 6.1-1.5"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M16 19.2v7.4M12.2 26.9h7.6"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconGlassware(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" {...props}>
      <path
        d="M12.4 5.2h7.2v6.6c0 2.6-1.6 4.5-3.6 4.5s-3.6-1.9-3.6-4.5V5.2Z"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16 16.3v6.6M18.3 5.2h1.3M9.7 27.5h12.6M22.6 8.2v14.4c0 2.4 1.3 3.4 3.6 3.4"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------------- tool icons (line art) ---------------- */

export function IconPairing(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" {...props}>
      <path
        d="M11.6 7.4h6.8l-.4 5.6c-.2 2.6-1.4 4.3-3 4.3s-2.8-1.7-3-4.3l-.4-5.6Z"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M12 10.3c1 .6 2 1 3 1s2-.4 3-1M15 17.3v5.1M10.8 24.1h8.4"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M25.1 9.2h4.2c.9 0 1.6.7 1.6 1.6v18.4h-7.4V10.8c0-.9.7-1.6 1.6-1.6Z"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M23.5 14.4h7M26.2 4.8v3.2"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconCompass(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" {...props}>
      <path
        d="M12 4.6 7.4 9.2M28 4.6l4.6 4.6M4.6 28l4.6 4.6M35.4 28 30.8 32.6"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="8.4" fill="none" stroke="url(#tsl-gold)" strokeWidth="1.7" />
      <path
        d="M23.9 15.4c.5-.5 1.3-.1 1.1.6l-2.2 7.4c-.1.4-.4.7-.8.8l-7.4 2.2c-.7.2-1.1-.6-.6-1.1l6.8-6.8c.4-.4.9-.7 1.4-.9l1.7-.2Z"
        fill="url(#tsl-gold)"
      />
      <path d="M11.4 11.4 6 6" fill="none" stroke="url(#tsl-gold)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconBookLeaf(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" {...props}>
      <path
        d="M20 10.6c-3.1-2.6-7.3-3.4-11.4-2.2-.8.2-1.2.8-1.2 1.6v17.4c0 1 .9 1.6 1.8 1.3 3.9-1.1 7.8-.4 10.8 2.1 3-2.5 6.9-3.2 10.8-2.1.9.3 1.8-.3 1.8-1.3V10c0-.8-.4-1.4-1.2-1.6-4.1-1.2-8.3-.4-11.4 2.2Z"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M20 10.8v20.1" fill="none" stroke="url(#tsl-gold)" strokeWidth="1.4" />
      <path
        d="M7.2 14.2c3.1-.4 6 .3 8.5 2M7.6 19.4c2.6-.3 5 .3 7.2 1.7"
        fill="none"
        stroke="url(#tsl-gold)"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity=".85"
      />
      <path
        d="M28.9 9.3c1.7-2.2 4-2.7 6.7-2 0 2.9-.6 5.2-2.8 6.7-1.6 1.1-3.4 1.3-4.9.8-.5-1.6-.2-3.4 1-5.5Z"
        fill="url(#tsl-gold)"
      />
    </svg>
  );
}

/* ---------------- partner icons (dark section, gold line art) ---------------- */

export function IconHandshake(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" {...props}>
      <path
        d="M4.5 20.2 12 15l5.4 4.4 4.2-2.6 3.1 2.6-6.2 5.4-5.4-3.2M43.5 19.8 36 14.3l-6.6 5"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.8 24.8c1.2-1.2 3-1.1 4.1.1l3.4 3.6-6.2 5.4-2.6-2.9c-1.1-1.2-1.1-3 0-4.2l1.3-2Z"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="m20.6 31.5 5.6 5.5c.9.9 2.4.9 3.3 0l1.9-2c.9-.9.9-2.4 0-3.3l-1.3-1.3"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m11.9 15.2-2.5-2.1 3.4-2.9 2.8 2.4M35.9 14.5l2.6-2 2.9 3.1-2.6 2.2"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconGift(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" {...props}>
      <path
        d="M9 22.4h30v16.2c0 1.3-1 2.3-2.3 2.3H11.3c-1.3 0-2.3-1-2.3-2.3V22.4Z"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M6.8 16.4h34.4v6H6.8zM24 16.4v24.5" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.8" strokeLinejoin="round" />
      <path
        d="M24 16.2c-1.3-4.6-4.4-7.1-7.3-6-2.3.9-2.8 4.1 1.2 6M24 16.2c1.3-4.6 4.4-7.1 7.3-6 2.3.9 2.8 4.1-1.2 6"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconGlobeNetwork(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" {...props}>
      <circle cx="24" cy="24" r="10.4" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.8" />
      <ellipse cx="24" cy="24" rx="4.6" ry="10.4" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.5" />
      <path d="M13.6 24h20.8M14.4 19.2h19.2M14.4 28.8h19.2" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.4" />
      <circle cx="34.4" cy="13.8" r="4.2" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.7" />
      <circle cx="14" cy="34.8" r="3.4" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.6" />
      <path d="M31.2 16.6 27.6 20M17 33.1l4.2-4.7" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="40.5" cy="27.2" r="2.1" fill="url(#tsl-gold-soft)" />
    </svg>
  );
}

export function IconCrown(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" {...props}>
      <path
        d="M8.2 17.6 13 25l5.6-10.6L24 25l5.4-10.6L35 25l4.8-7.4v19.2c0 1.4-1.1 2.6-2.6 2.6H10.8c-1.4 0-2.6-1.1-2.6-2.6V17.6Z"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="8.2" cy="14.2" r="2.2" fill="url(#tsl-gold-soft)" />
      <circle cx="18.6" cy="11" r="2.2" fill="url(#tsl-gold-soft)" />
      <circle cx="29.4" cy="11" r="2.2" fill="url(#tsl-gold-soft)" />
      <circle cx="39.8" cy="14.2" r="2.2" fill="url(#tsl-gold-soft)" />
      <circle cx="24" cy="32.4" r="3" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.6" />
    </svg>
  );
}

export function IconChip(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" {...props}>
      <rect x="12.6" y="12.6" width="22.8" height="22.8" rx="2.4" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.8" />
      <rect x="19" y="19" width="10" height="10" rx="1.2" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.6" />
      <path
        d="M17.4 4.8v7.8M24 4.8v7.8M30.6 4.8v7.8M17.4 35.4v7.8M24 35.4v7.8M30.6 35.4v7.8M4.8 17.4h7.8M4.8 24h7.8M4.8 30.6h7.8M35.4 17.4h7.8M35.4 24h7.8M35.4 30.6h7.8"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconPackage(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" {...props}>
      <path
        d="M24 5.4 41 13v20.4L24 41 7 33.4V13L24 5.4Z"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M7 13.2 24 20.8l17-7.6M24 20.8V41" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M15.4 9.2 32.6 17v7.6" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function IconMegaphone(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" {...props}>
      <path
        d="M10.4 20.2 34 8.6c1.6-.8 3.4.4 3.4 2.2v20.4c0 1.8-1.8 3-3.4 2.2L10.4 24.8"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 20.2H7.8c-1.3 0-2.4 1.1-2.4 2.4v4.8c0 1.3 1.1 2.4 2.4 2.4h2.6v-9.6Z"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m12.6 25 2.2 11.2c.2 1.2 1.2 2 2.4 2h1.6c1.5 0 2.6-1.4 2.3-2.9L18.6 24"
        fill="none"
        stroke="url(#tsl-gold-soft)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M40.4 17.2h3.4M39 23.6h4.2M40.4 30h3.4" fill="none" stroke="url(#tsl-gold-soft)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------- footer value icons ---------------- */

export function IconGlobeLine(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" {...props}>
      <circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="20" cy="20" rx="6.2" ry="14" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M6 20h28M8.4 12.4h23.2M8.4 27.6h23.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function IconBoxLine(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" {...props}>
      <path d="M20 5.6 32.6 11v17L20 34 7.4 28V11L20 5.6Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7.6 11.2 20 16.8l12.4-5.6M20 16.8V34" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M13.6 8.6 26 14v5.4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function IconShieldCheck(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" {...props}>
      <path
        d="M20 5.2c3.6 1.9 7.6 2.8 11.4 2.9v12.2c0 6.6-4.2 11.2-11.4 14.5-7.2-3.3-11.4-7.9-11.4-14.5V8.1C12.4 8 16.4 7.1 20 5.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m13.4 20.2 4.4 4.4 8.8-9.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconAiNetwork(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" {...props}>
      <circle cx="20" cy="20" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="20" cy="7" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="20" cy="33" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="7" cy="20" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="33" cy="20" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10.8" cy="10.8" r="2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="29.2" cy="29.2" r="2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="29.2" cy="10.8" r="2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="10.8" cy="29.2" r="2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M20 9.4v6M20 24.6v6M9.4 20h6M24.6 20h6M12.3 12.3l4 4M23.7 23.7l4 4M27.7 12.3l-4 4M16.3 23.7l-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/* ---------------- AI assistant card ---------------- */

export function IconRobotAvatar({ size = 56 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flex: "0 0 auto",
        position: "relative",
        display: "grid",
        placeItems: "center",
        borderRadius: "50%",
        background:
          "radial-gradient(120% 120% at 28% 20%, #9db7ff 0%, #5d7bf3 38%, #3e56d8 62%, #5a35c9 100%)",
        boxShadow:
          "0 0 0 3px rgba(255,255,255,.85), 0 0 0 4px rgba(120,140,220,.22), 0 10px 22px -8px rgba(58,74,180,.55), inset 0 2px 8px rgba(255,255,255,.35)",
      }}
    >
      <svg viewBox="0 0 48 48" width={size * 0.62} height={size * 0.62} aria-hidden="true">
        <defs>
          <linearGradient id="robot-head" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#d7e3ff" />
          </linearGradient>
        </defs>
        <rect x="11" y="13.5" width="26" height="20" rx="8" fill="url(#robot-head)" />
        <rect x="8.6" y="18" width="3.6" height="8.6" rx="1.8" fill="#e7eeff" />
        <rect x="35.8" y="18" width="3.6" height="8.6" rx="1.8" fill="#e7eeff" />
        <path d="M24 13.5V8.6" stroke="#eaf1ff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="7.2" r="2.6" fill="#fff" />
        <rect x="16.6" y="20.4" width="5.2" height="5.2" rx="2.6" fill="#2f49c8" />
        <rect x="26.2" y="20.4" width="5.2" height="5.2" rx="2.6" fill="#2f49c8" />
        <path d="M20 29.4c2.6 1.2 5.4 1.2 8 0" stroke="#8fa4ee" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

export function IconSend({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        d="M4.3 11.2 19.4 4.6c.8-.3 1.5.5 1.2 1.3l-6.3 14.9c-.4.9-1.6.9-2 0l-2.1-5.4-5.4-2c-.9-.3-.9-1.6-.5-2.2Z"
        fill="#ffffff"
      />
      <path d="m10.2 15.4 4.4-4.6" stroke="#6b5cf0" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function IconWineTiny({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M7.4 3.6h9.2l-.5 5.1c-.3 2.9-2.1 4.8-4.1 4.8s-3.8-1.9-4.1-4.8l-.5-5.1Z" fill="none" stroke="url(#tsl-gold-deep)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 13.5v6.4M8.9 20.4h6.2" fill="none" stroke="url(#tsl-gold-deep)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8 6.6c1.2.7 2.6 1 4 1s2.8-.3 4-1" fill="url(#tsl-gold)" opacity=".85" />
    </svg>
  );
}

export function IconDots() {
  return (
    <svg viewBox="0 0 24 6" width="20" height="6" aria-hidden="true">
      <circle cx="3" cy="3" r="1.7" fill="#8e94a6" />
      <circle cx="12" cy="3" r="1.7" fill="#8e94a6" />
      <circle cx="21" cy="3" r="1.7" fill="#8e94a6" />
    </svg>
  );
}

export function IconHamburger({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconClose({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------- brand marks ---------------- */

/** Nav circular emblem — traced from the design (radiating silk-road seal). */
export function BrandSeal({ size = 52 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="seal-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d8b175" />
          <stop offset="50%" stopColor="#c69a5c" />
          <stop offset="100%" stopColor="#b5854a" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#seal-gold)" strokeLinecap="round">
        <circle cx="32" cy="32" r="29.5" strokeWidth="1.7" />
        <circle cx="32" cy="32" r="26.4" strokeWidth="0.9" opacity=".75" />
        <path
          d="M6.4 34.6c6.4-3.7 13.1-4.6 19.8-2.7 5.9 1.7 12.3 1.3 18.2-1.4 4.4-2 8.5-2.6 13-2"
          strokeWidth="1.5"
        />
        <path d="M31.6 5.6v16.2M32.4 42.4v16" strokeWidth="1.4" />
        <path
          d="M31.8 19.4c-2.4-2.1-4.1-4.6-5.1-7.9M32.1 19.4c2.4-2.1 4.1-4.6 5.1-7.9M28.6 20.7c-3.1-.9-5.7-2.5-7.9-5M31.9 20.9c-.7-3.1-.5-6 .6-9.1M35.1 20.7c3.1-.9 5.7-2.5 7.9-5"
          strokeWidth="1.25"
        />
        <path
          d="M32.2 44.6c-2.4 2.1-4.1 4.6-5.1 7.9M31.9 44.6c2.4 2.1 4.1 4.6 5.1 7.9M35.4 43.3c3.1.9 5.7 2.5 7.9 5M32.1 43.1c.7 3.1.5 6-.6 9.1M28.9 43.3c-3.1.9-5.7 2.5-7.9 5"
          strokeWidth="1.25"
        />
        <path d="M14.6 21.4c1.8 3.6 4.3 6.3 7.6 8.1M49.4 21.4c-1.8 3.6-4.3 6.3-7.6 8.1" strokeWidth="1.2" />
        <path d="M9.6 25.2c2.4 4.7 5.8 8.2 10.2 10.6M54.4 25.2c-2.4 4.7-5.8 8.2-10.2 10.6" strokeWidth="1.1" />
        <path d="M13.4 44.4c2.1-3.4 4.9-5.9 8.4-7.5M50.6 44.4c-2.1-3.4-4.9-5.9-8.4-7.5" strokeWidth="1.15" />
      </g>
    </svg>
  );
}

/** Footer swirl mark — traced from the design. */
export function BrandSwirl({ size = 76 }: { size?: number }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="swirl-gold-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7ddb4" />
          <stop offset="45%" stopColor="#e9c48d" />
          <stop offset="100%" stopColor="#cf9d5c" />
        </linearGradient>
        <linearGradient id="swirl-gold-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3d3a2" />
          <stop offset="55%" stopColor="#ddb173" />
          <stop offset="100%" stopColor="#b98443" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="35.4" fill="none" stroke="#0b1a33" strokeWidth="4.6" />
      <path
        d="M40 6.6c9.1 0 17.3 3.6 23.2 9.5-11.1 1.5-20.5 7.4-26.6 16.2-2.9 4.2-5 9.1-6.2 14.4-4.6-3-8.2-7.3-10.3-12.4C15.1 24 25.6 9.9 40 6.6Z"
        fill="url(#swirl-gold-a)"
      />
      <path
        d="M71.9 26.9c2.6 9.5 1.5 19.4-2.6 27.8-5.7-10.5-14.6-18.3-25.4-21.8-1.8-.6-3.7-1.1-5.6-1.4 2.7-4.8 6.7-8.6 11.7-10.7 7.6-3.2 15.8-1.3 21.9 6.1Z"
        fill="url(#swirl-gold-b)"
      />
      <path
        d="M67.3 58.4c-6.5 8.6-16.2 13.9-26.7 14.9 6.6-8.3 9.7-18.5 9-28.7-.1-2.2-.4-4.3-.9-6.4 5.9-.7 11.7.6 16.6 4 6.4 4.4 8.9 10.9 6 16.2Z"
        fill="url(#swirl-gold-a)"
      />
      <path
        d="M38.4 73.5c-9.6-.3-18.6-4.7-24.9-11.8 10.3-1.4 19.5-6.9 25.6-15.2 1.3-1.8 2.5-3.7 3.4-5.7 5.3 2.7 9.4 7.3 11.4 13.1 2.8 8.1-.8 15.9-6.9 19.2-.5.2-1.1.4-1.6.5l-7-.1Z"
        fill="url(#swirl-gold-b)"
      />
      <path
        d="M11.3 56.9C6.7 48.6 5.5 38.8 8 29.4c6.8 8.4 15.7 14.4 25.8 16.9 2.1.5 4.2.9 6.3 1.1-2 5.7-5.6 10.6-10.5 13.9-6.4 4.3-13.5 4.5-18.3-4.4Z"
        fill="url(#swirl-gold-a)"
      />
      <path
        d="M10.1 26.6C15.4 17 24.3 10.6 34.7 8.7c-5.4 9.1-7.4 19.8-5.5 29.9.3 1.7.7 3.4 1.2 5-5.9 1.4-11.9.8-17.2-2-6.6-3.5-9.8-9.9-8.1-15.3.2-.6.4-1.2.6-1.8l4.4 2.1Z"
        fill="url(#swirl-gold-b)"
        opacity=".98"
      />
    </svg>
  );
}
