"use client";

import { useEffect, useState } from "react";

/** Live clock for Patna (IST). Renders nothing on the server to avoid hydration drift. */
export default function LocalTime({ timeZone = "Asia/Kolkata", className }: { timeZone?: string; className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone, hour12: false });
    const update = () => setNow(fmt.format(new Date()));
    update();
    const id = window.setInterval(update, 15_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return (
    <span className={["tabular-nums", className].filter(Boolean).join(" ")} suppressHydrationWarning>
      {now ?? "--:--"} IST
    </span>
  );
}
