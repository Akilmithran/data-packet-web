"use client";

/**
 * Decorative instrument framing: corner ticks + an optional coordinate/
 * reference label. Wraps a bordered panel (a map, a data grid) to read as
 * a measured artifact rather than a plain box.
 */
export default function Frame({
  children,
  label,
  className = "",
}: {
  children: React.ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Corner className="top-0 left-0 border-t border-l" />
      <Corner className="top-0 right-0 border-t border-r" />
      <Corner className="bottom-0 left-0 border-b border-l" />
      <Corner className="bottom-0 right-0 border-b border-r" />
      {label && (
        <div className="absolute -top-5 left-0 font-mono text-[9px] tick text-charcoal-soft/70 hidden sm:block">
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <span
      className={`pointer-events-none absolute h-2.5 w-2.5 border-ink/40 z-10 ${className}`}
    />
  );
}
