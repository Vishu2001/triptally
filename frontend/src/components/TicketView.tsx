import type { ReactNode } from "react";

import type { Mode } from "@/lib/types";
import Icon from "./Icon";

/** fit: how long the two names are together, so they can share the line in letters of the same size (lib/lettering.ts). */
export default function TicketView({ mode, fit, children }: { mode: Mode; fit: number; children: ReactNode }) {
  return (
    <div className="ticket-view" style={{ "--fit": fit } as React.CSSProperties}>
      <div className="relative">
        <div className="ticket-route" aria-hidden="true">
          <Icon name={mode} className={mode === "flight" ? "size-8 rotate-90" : "size-8"} />
        </div>
        <div className="ticket-ends">{children}</div>
      </div>
    </div>
  );
}
