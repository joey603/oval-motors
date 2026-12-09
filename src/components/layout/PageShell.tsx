import type { ReactNode } from "react";

/** Dark showroom ambient — same as home «המלאי הנבחר» */
export function PageShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`section-stock relative min-h-screen overflow-hidden pt-28 ${className}`}>
      <div className="section-stock-glow pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative">{children}</div>
    </div>
  );
}
