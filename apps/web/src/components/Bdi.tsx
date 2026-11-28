import type { ReactNode } from "react";

/** Wraps mixed-direction content (plates, job numbers, phone numbers, English names) so it never scrambles inside Arabic sentences. */
export function Bdi({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <bdi dir="auto" className={className}>
      {children}
    </bdi>
  );
}
