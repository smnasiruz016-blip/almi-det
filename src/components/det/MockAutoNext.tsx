"use client";

// RR-476 · inside a mock no result is shown between the sections, as in the real test: the answer is saved and the next section opens. The
// button is there for a browser that does not run the automatic step.

import { useEffect, useRef } from "react";

export function MockAutoNext({ action, isLast }: { action: () => Promise<void>; isLast: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const sent = useRef(false);
  useEffect(() => {
    const t = setTimeout(() => {
      if (sent.current) return;
      sent.current = true;
      form.current?.requestSubmit();
    }, 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <form ref={form} action={action} className="space-y-4 rounded-2xl border border-almi-bg-peach bg-almi-paper p-6">
      <p className="text-lg font-semibold text-almi-ink" role="status">
        Saved. {isLast ? "Your report is next." : "The next section is opening."}
      </p>
      <p className="text-sm text-almi-text">Results come at the end, as in the real test.</p>
      <button type="submit" className="lv-btn lv-btn-primary">
        {isLast ? "See my report" : "Next section"} →
      </button>
    </form>
  );
}
