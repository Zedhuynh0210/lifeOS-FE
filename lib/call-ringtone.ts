export function startIncomingRingtone(): () => void {
  if (typeof window === "undefined") return () => {};
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return () => {};

  let ctx: AudioContext | null = null;
  let intervalId: ReturnType<typeof setInterval> | null = null;

  const playChime = () => {
    try {
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") void ctx.resume();

      const now = ctx.currentTime;
      const notes = [659.25, 880];
      notes.forEach((freq, idx) => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.18);
        gain.gain.setValueAtTime(0.001, now + idx * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.18 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.18 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.18);
        osc.stop(now + idx * 0.18 + 0.36);
      });
    } catch {
      // Browser autoplay policy may block audio until user gesture
    }
  };

  playChime();
  intervalId = setInterval(playChime, 2200);

  return () => {
    if (intervalId) clearInterval(intervalId);
    if (ctx) {
      void ctx.close().catch(() => {});
      ctx = null;
    }
  };
}
