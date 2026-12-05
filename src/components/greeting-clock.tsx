"use client";

import { useEffect, useState } from "react";

type Greeting = "Good Morning" | "Good Afternoon" | "Good Evening";

function getGreeting(hours: number): Greeting {
  if (hours < 12) return "Good Morning";
  if (hours < 18) return "Good Afternoon";
  return "Good Evening";
}

export default function GreetingClock() {
  const [timeNow, setTimeNow] = useState<Date | null>(null);

  useEffect(() => {
    const updateTime = () => setTimeNow(new Date());

    updateTime();

    const interval = window.setInterval(updateTime, 30_000);

    return () => window.clearInterval(interval);
  }, []);

  const greeting = timeNow ? getGreeting(timeNow.getHours()) : "Hello";

  const time = timeNow?.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  const date = timeNow?.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return (
    <div className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-muted-foreground lg:justify-start">
      <span aria-hidden="true" className="text-base text-secondary-emphasis">
        ☀
      </span>

      <span className="font-bold text-primary">{greeting}</span>

      {timeNow && (
        <>
          <span aria-hidden="true">·</span>

          <span className="hidden sm:inline">{date}</span>

          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>

          <span>{time}</span>
        </>
      )}
    </div>
  );
}
