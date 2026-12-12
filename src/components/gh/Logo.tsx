export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs><linearGradient id="ghg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--accent)" /></linearGradient></defs>
      <rect width="64" height="64" rx="14" fill="var(--card)" />
      <circle cx="32" cy="32" r="18" fill="none" stroke="url(#ghg)" strokeWidth="5" />
      <path d="M32 8v10M32 46v10M8 32h10M46 32h10" stroke="url(#ghg)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="32" r="5" fill="url(#ghg)" />
    </svg>
  );
}
export function Logo() {
  return (
    <div className="flex items-center gap-2.5" dir="ltr">
      <LogoMark />
      <span className="font-display text-lg font-bold tracking-wide">GameHunter <span className="text-brand">AI</span></span>
    </div>
  );
}
