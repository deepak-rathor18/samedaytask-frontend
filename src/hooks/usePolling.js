import { useEffect, useRef, useState } from "react";

export default function usePolling(callback, initialSeconds = 60, enabled = true) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return undefined;

    setSeconds(initialSeconds);
    const countdown = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          callbackRef.current();
          return initialSeconds;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(countdown);
  }, [enabled, initialSeconds]);

  return seconds;
}
