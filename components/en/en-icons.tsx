import type { CSSProperties } from "react";

type IconProps = {
  className?: string;
  style?: CSSProperties;
  width?: number | string;
  height?: number | string;
};

function base({ className, style, width = 18, height = 18 }: IconProps) {
  return { className, style, width, height } as const;
}

/** thin → arrow used in the gold CTAs, links and "Match Products" */
export function EnIconArrow(props: IconProps) {
  return (
    <svg
      {...base({ width: 20, height: 20, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 12h15M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EnIconSearch(props: IconProps) {
  return (
    <svg
      {...base({ width: 20, height: 20, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="6.4" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M16 16l4.2 4.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EnIconMenu(props: IconProps) {
  return (
    <svg
      {...base({ width: 22, height: 22, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EnIconClose(props: IconProps) {
  return (
    <svg
      {...base({ width: 22, height: 22, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EnIconChevron(props: IconProps) {
  return (
    <svg
      {...base({ width: 14, height: 14, ...props })}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M6 3.5L10.5 8 6 12.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 4-point sparkle that follows the mobile assistant title */
export function EnIconSparkle(props: IconProps) {
  return (
    <svg
      {...base({ width: 16, height: 16, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.6c.5 4.6 2.8 7.1 7.4 7.9-4.6.8-6.9 3.3-7.4 7.9-.5-4.6-2.8-7.1-7.4-7.9 4.6-.8 6.9-3.3 7.4-7.9z"
        fill="currentColor"
      />
      <path
        d="M19.2 16.2c.2 1.7 1 2.6 2.8 2.9-1.8.3-2.6 1.2-2.8 2.9-.2-1.7-1-2.6-2.8-2.9 1.8-.3 2.6-1.2 2.8-2.9z"
        fill="currentColor"
      />
    </svg>
  );
}

export function EnIconEnvelope(props: IconProps) {
  return (
    <svg
      {...base({ width: 18, height: 18, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="3"
        y="5.4"
        width="18"
        height="13.2"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3.6 6.6L12 13l8.4-6.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EnIconBox(props: IconProps) {
  return (
    <svg
      {...base({ width: 18, height: 18, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M4.3 7.4L12 11.6l7.7-4.2M12 11.6V21M8 5.2l8 4.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EnIconGlobe(props: IconProps) {
  return (
    <svg
      {...base({ width: 20, height: 20, ...props })}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M3.4 12h17.2M12 3.4c2.4 2.2 3.6 5.1 3.6 8.6s-1.2 6.4-3.6 8.6c-2.4-2.2-3.6-5.1-3.6-8.6S9.6 5.6 12 3.4z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
