import { useCallback, useEffect, useState } from "react";

/** Countdown until another OTP can be requested. Based on the clock, so it stays correct in background tabs. */
export function useOtpCooldown(initialSeconds = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [run, setRun] = useState({ seconds: initialSeconds });

  useEffect(() => {
    if (run.seconds <= 0) return;
    const endsAt = Date.now() + run.seconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [run]);

  const startCooldown = useCallback((seconds: number) => {
    setSecondsLeft(seconds);
    setRun({ seconds });
  }, []);

  return { secondsLeft, startCooldown };
}

export type UseOtpCooldownReturn = ReturnType<typeof useOtpCooldown>;
