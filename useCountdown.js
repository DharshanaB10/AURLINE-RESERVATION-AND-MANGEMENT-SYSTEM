import { useEffect, useState } from "react";

export function useCountdown(targetDate) {
  const [remaining, setRemaining] = useState(() => Math.max(0, new Date(targetDate) - new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(Math.max(0, new Date(targetDate) - new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { hours, minutes, seconds, expired: remaining <= 0 };
}
