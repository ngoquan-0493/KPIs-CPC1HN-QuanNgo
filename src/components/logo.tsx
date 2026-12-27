// Dau hieu cua web: vien nang nghieng tren nen vang.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#ffd447" />
      <g transform="rotate(-45 20 20)">
        <path d="M20 12.5h7.5a7.5 7.5 0 0 1 0 15H20Z" fill="#fff" />
        <path d="M20 12.5h-7.5a7.5 7.5 0 0 0 0 15H20Z" fill="#16235c" />
        <rect x="5" y="12.5" width="30" height="15" rx="7.5" fill="none" stroke="#16235c" strokeWidth="2.4" />
      </g>
    </svg>
  );
}
