import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ---------------- form / utility ---------------- */

export function IconCheck(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m4.5 12.6 4.7 4.7 10.3-10.6" {...line} strokeWidth={2} />
    </Svg>
  );
}

export function IconChevronDown(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6 9.5 6 6 6-6" {...line} strokeWidth={1.6} />
    </Svg>
  );
}

export function IconAlert(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" {...line} />
      <path d="M12 7.6v5.2" {...line} strokeWidth={1.6} />
      <circle cx="12" cy="16.2" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconLock(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4.8" y="10.4" width="14.4" height="9.6" rx="2.4" {...line} />
      <path d="M8.2 10.2V8a3.8 3.8 0 0 1 7.6 0v2.2" {...line} />
      <circle cx="12" cy="15.2" r="1.1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconSpark(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M12 2.6c.5 4.8 2.2 6.7 7 7.4-4.8.7-6.5 2.6-7 7.4-.5-4.8-2.2-6.7-7-7.4 4.8-.7 6.5-2.6 7-7.4Z"
        fill="currentColor"
        stroke="none"
      />
    </Svg>
  );
}

/* ---------------- benefit icons (gold line style) ---------------- */

/** Traceable supply — shield with a check. */
export function ApplyIconTrace(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2.8 5 5.7v5.2c0 4.4 2.8 7.7 7 9.3 4.2-1.6 7-4.9 7-9.3V5.7l-7-2.9Z" {...line} />
      <path d="m8.9 11.7 2.2 2.2 4-4.3" {...line} strokeWidth={1.5} />
    </Svg>
  );
}

/** Range of categories — four tiles. */
export function ApplyIconRange(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.6" y="3.6" width="7.2" height="7.2" rx="1.8" {...line} />
      <rect x="13.2" y="3.6" width="7.2" height="7.2" rx="1.8" {...line} />
      <rect x="3.6" y="13.2" width="7.2" height="7.2" rx="1.8" {...line} />
      <rect x="13.2" y="13.2" width="7.2" height="7.2" rx="1.8" {...line} />
    </Svg>
  );
}

/** Catalog / documents — a sheet with lines. */
export function ApplyIconSupport(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 3.4h8.2L18.8 8v12.6H6z" {...line} />
      <path d="M14 3.6V8.2h4.6" {...line} />
      <path d="M9 12.2h6.2M9 15.4h6.2M9 18.2h3.6" {...line} />
    </Svg>
  );
}

/** One point of contact — a conversation bubble. */
export function ApplyIconTeam(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M4.2 5.4h15.6a1.6 1.6 0 0 1 1.6 1.6v8.6a1.6 1.6 0 0 1-1.6 1.6H9.4L5 20.8v-3.6h-.8A1.6 1.6 0 0 1 2.6 15.6V7a1.6 1.6 0 0 1 1.6-1.6Z"
        {...line}
      />
      <path d="M8 10.2h.02M12 10.2h.02M16 10.2h.02" {...line} strokeWidth={2.2} />
    </Svg>
  );
}

/** Shield + lock used in the privacy note. */
export function IconShieldLock(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2.8 5 5.7v5.2c0 4.4 2.8 7.7 7 9.3 4.2-1.6 7-4.9 7-9.3V5.7l-7-2.9Z" {...line} />
      <rect x="9" y="10.9" width="6" height="5.1" rx="1.2" {...line} />
      <path d="M10.4 10.7V9.6a1.6 1.6 0 0 1 3.2 0v1.1" {...line} />
    </Svg>
  );
}
