"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";

const localDate = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  dateStyle: "medium",
  timeStyle: "short",
});

export function LocalTime() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 15000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="flex min-h-6 items-center gap-2 text-sm text-muted tabular-nums">
      {now && (
        <>
          <Clock3 aria-hidden className="size-4" />
          <time dateTime={now.toISOString()}>{localDate.format(now)} PHT</time>
        </>
      )}
    </div>
  );
}
