"use client";

import { useMemo, type ReactNode } from "react";
import { useSayOnChange } from "@/components/read-aloud";
import { nodeText } from "@/lib/speech";

/**
 * The pinned "what do I do RIGHT NOW" strip (DESIGN.md §10). Sits at the top
 * of a lsn-card on every teach/exam/fix screen: one verb-first line a
 * non-reader can act on. Keep it under ten words. With read-aloud on the task
 * is spoken every time it changes — the strip a kid most needs read to them.
 */
export function NowStrip({ children }: { children: ReactNode }) {
  const text = useMemo(() => nodeText(children), [children]);
  useSayOnChange(children, text);

  return (
    <div className="now">
      <span className="now-tag">👉 NOW:</span>
      <span className="now-task">{children}</span>
    </div>
  );
}
