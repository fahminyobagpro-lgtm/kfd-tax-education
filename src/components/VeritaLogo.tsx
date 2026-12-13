import React from "react";

interface VeritaMarkProps {
  variant?: "light" | "dark";
  size?: number;
  className?: string;
}

/**
 * Ikon V Verita: dua garis tegas dengan lengan kanan lebih panjang
 * (tanda centang sekaligus panah naik) + garis Emas Mutu (#C9A227) di bawahnya.
 * Proporsi, sudut tegas, dan garis emas dijaga tetap sesuai Brand Guidelines v2.0.
 */
export function VeritaMark({
  variant = "light",
  size = 36,
  className = "",
}: VeritaMarkProps) {
  const strokeColor = variant === "dark" ? "#FAF9F6" : "#0E1F3A";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 15L22.2 33.2L37.5 9.5"
        stroke={strokeColor}
        strokeWidth="5.4"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <rect x="12" y="38.5" width="24" height="3.5" fill="#C9A227" />
    </svg>
  );
}

interface VeritaLogoProps {
  variant?: "light" | "dark";
  showSubtitle?: boolean;
  subtitle?: string;
}

export function VeritaLogo({
  variant = "light",
  showSubtitle = true,
  subtitle = "PAJAK · AKUNTANSI · EKONOMI",
}: VeritaLogoProps) {
  const titleColor = variant === "dark" ? "text-[#FAF9F6]" : "text-[#0E1F3A]";
  const subColor = variant === "dark" ? "text-[#EEF1F5]/80" : "text-[#4A5568]";

  return (
    <span className="inline-flex items-center gap-2 sm:gap-3">
      <VeritaMark
        variant={variant}
        size={32}
        className="shrink-0 sm:h-9 sm:w-9"
      />
      <span className="leading-none">
        <span
          className={`verita-wordmark block whitespace-nowrap text-[12.5px] leading-tight tracking-[0.12em] sm:text-[15.5px] sm:tracking-[0.16em] ${titleColor}`}
        >
          VERITA INDONESIA
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 block whitespace-nowrap text-[8px] font-semibold uppercase tracking-[0.09em] sm:text-[9.5px] sm:tracking-[0.12em] ${subColor}`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}

export function LedgerPatternStrip({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="h-9 w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="0" y1="8" x2="1200" y2="8" stroke="#EEF1F5" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="0" y1="22" x2="1200" y2="22" stroke="#EEF1F5" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="0" y1="36" x2="1200" y2="36" stroke="#EEF1F5" strokeOpacity="0.16" strokeWidth="1" />
        {[24, 148, 290, 440, 590, 740, 884, 1028, 1140].map((x) => (
          <rect key={`r1-${x}`} x={x} y="7" width="10" height="2" fill="#C9A227" />
        ))}
        {[82, 224, 372, 518, 668, 812, 956, 1094].map((x) => (
          <rect key={`r2-${x}`} x={x} y="21" width="10" height="2" fill="#C9A227" />
        ))}
        {[46, 186, 332, 478, 630, 776, 920, 1064].map((x) => (
          <rect key={`r3-${x}`} x={x} y="35" width="10" height="2" fill="#C9A227" />
        ))}
      </svg>
    </div>
  );
}

interface SectionHeadingProps {
  label?: string;
  title: string;
  description?: string;
  tone?: "light" | "dark";
  as?: "h1" | "h2";
}

export function SectionHeading({
  label,
  title,
  description,
  tone = "light",
  as = "h2",
}: SectionHeadingProps) {
  const isDark = tone === "dark";
  const HeadingTag = as;
  return (
    <div>
      <span className="verita-gold-rule" aria-hidden="true" />
      {label && (
        <p
          className={`mt-3 text-xs font-bold uppercase tracking-[0.14em] ${
            isDark ? "text-[#C9A227]" : "text-[#2F5D8C]"
          }`}
        >
          {label}
        </p>
      )}
      <HeadingTag
        className={`mt-2 font-serif text-2xl font-bold leading-snug sm:text-3xl ${
          isDark ? "text-[#FAF9F6]" : "text-[#0E1F3A]"
        }`}
      >
        {title}
      </HeadingTag>
      {description && (
        <p
          className={`mt-3 max-w-[70ch] text-sm leading-relaxed sm:text-base ${
            isDark ? "text-[#EEF1F5]/85" : "text-[#4A5568]"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
