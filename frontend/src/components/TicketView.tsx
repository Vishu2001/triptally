import type { ReactNode } from "react";

import type { Mode } from "@/lib/types";
import Icon from "./Icon";

export default function TicketView({ mode, children }: { mode: Mode; children: ReactNode }) {
  return (
    <div className="ticket-view">
      <div className="ticket-route" aria-hidden="true">
        <Icon name={mode} className={mode === "flight" ? "size-8 rotate-90" : "size-8"} />
      </div>
      <div className="flex items-start justify-between gap-3">{children}</div>
    </div>
  );
}
