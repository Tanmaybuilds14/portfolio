import { useEffect, useState } from "react";

export function useLocalTime(timeZone: string) {
  const getTime = () =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    }).format(new Date());

  const [time, setTime] = useState(getTime);

  useEffect(() => {
    const update = () => setTime(getTime());
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
    // getTime is intentionally recreated; the interval only needs the zone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);

  return time;
}