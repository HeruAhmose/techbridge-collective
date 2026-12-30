import type { ReactNode } from "react";
import Footer from "./Footer";

/** Keep shared navigation and the site footer outside the named page landmark.
 * A neutral role-bearing div avoids applying native main-element CSS rules.
 */
export default function SecondaryPageFrame({
  headingId,
  children,
}: {
  headingId: string;
  children: ReactNode;
}) {
  return (
    <div style={{ background: "var(--tb-forest)", color: "var(--tb-cream)" }}>
      <div role="main" aria-labelledby={headingId}>
        {children}
      </div>
      <Footer />
    </div>
  );
}
