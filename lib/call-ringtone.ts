let sharedAudioContext: AudioContext | null = null;
let unlockListenersAttached = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext ||
    null
  );
}

function getSharedAudioContext(): AudioContext | null {
  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) return null;
  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    sharedAudioContext = new AudioCtx();
  }
  return sharedAudioContext;
}

export function unlockCallAudio(): void {
  try {
    const ctx = getSharedAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore autoplay errors
  }
}

export function installCallAudioUnlock(): () => void {
  if (typeof window === "undefined" || unlockListenersAttached) {
    return () => {};
  }
  unlockListenersAttached = true;

  const handleGesture = () => {
    unlockCallAudio();
    if (sharedAudioContext && sharedAudioContext.state === "running") {
      cleanup();
    }
  };

  const cleanup = () => {
    window.removeEventListener("pointerdown", handleGesture, true);
    window.removeEventListener("keydown", handleGesture, true);
    unlockListenersAttached = false;
  };

  window.addEventListener("pointerdown", handleGesture, true);
  window.addEventListener("keydown", handleGesture, true);

  return cleanup;
}

function createToneSession(
  scheduleBurst: (
    ctx: AudioContext,
    masterGain: GainNode,
    registerOsc: (osc: OscillatorNode) => void
  ) => void,
  intervalMs: number
): () => void {
  const ctx = getSharedAudioContext();
  if (!ctx) return () => {};

  let stopped = false;
  const activeOscillators = new Set<OscillatorNode>();
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(1, ctx.currentTime);
  masterGain.connect(ctx.destination);

  const registerOsc = (osc: OscillatorNode) => {
    activeOscillators.add(osc);
    osc.onended = () => {
      activeOscillators.delete(osc);
    };
  };

  const trigger = () => {
    if (stopped) return;
    try {
      if (ctx.state === "suspended") {
        void ctx
          .resume()
          .then(() => {
            if (!stopped) scheduleBurst(ctx, masterGain, registerOsc);
          })
          .catch(() => {});
        return;
      }
      scheduleBurst(ctx, masterGain, registerOsc);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  };

  const onLateGesture = () => {
    if (stopped) return;
    if (ctx.state === "suspended") {
      void ctx
        .resume()
        .then(() => {
          if (!stopped) scheduleBurst(ctx, masterGain, registerOsc);
        })
        .catch(() => {});
    }
  };

  window.addEventListener("pointerdown", onLateGesture, true);
  window.addEventListener("keydown", onLateGesture, true);

  trigger();
  const intervalId = setInterval(trigger, intervalMs);

  return () => {
    stopped = true;
    clearInterval(intervalId);
    window.removeEventListener("pointerdown", onLateGesture, true);
    window.removeEventListener("keydown", onLateGesture, true);

    try {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.04);
    } catch {
      // Ignore fade-out errors
    }

    activeOscillators.forEach((osc) => {
      try {
        osc.stop(ctx.currentTime + 0.05);
      } catch {
        // Already stopped
      }
    });
    activeOscillators.clear();

    setTimeout(() => {
      try {
        masterGain.disconnect();
      } catch {
        // Already disconnected
      }
    }, 80);
  };
}

/**
 * Caller ringback tone ("tút... tút..."): classic 440Hz + 480Hz dual sine pulse.
 */
export function startOutgoingRingbackTone(): () => void {
  return createToneSession((ctx, masterGain, registerOsc) => {
    const now = ctx.currentTime;
    const duration = 1.25;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(0.065, now + 0.045);
    envelope.gain.setValueAtTime(0.065, now + duration - 0.06);
    envelope.gain.linearRampToValueAtTime(0.0001, now + duration);
    envelope.connect(masterGain);

    [440, 480].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(envelope);
      registerOsc(osc);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    });
  }, 3200);
}

/**
 * Callee incoming web ringtone: warm harmonic melody repeating every 2.6s.
 */
export function startIncomingRingtone(): () => void {
  const melody: Array<{ freq: number; offset: number; dur: number; vol: number }> = [
    { freq: 659.25, offset: 0.0, dur: 0.28, vol: 0.09 },  // E5
    { freq: 830.61, offset: 0.16, dur: 0.28, vol: 0.085 }, // G#5
    { freq: 987.77, offset: 0.32, dur: 0.34, vol: 0.095 }, // B5
    { freq: 1318.51, offset: 0.5, dur: 0.48, vol: 0.08 },  // E6
    { freq: 987.77, offset: 0.84, dur: 0.28, vol: 0.08 },  // B5
    { freq: 1108.73, offset: 1.04, dur: 0.45, vol: 0.085 }, // C#6
  ];

  return createToneSession((ctx, masterGain, registerOsc) => {
    const now = ctx.currentTime;

    melody.forEach(({ freq, offset, dur, vol }) => {
      const start = now + offset;
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.exponentialRampToValueAtTime(vol, start + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      noteGain.connect(masterGain);

      const mainOsc = ctx.createOscillator();
      mainOsc.type = "sine";
      mainOsc.frequency.setValueAtTime(freq, start);
      mainOsc.connect(noteGain);
      registerOsc(mainOsc);
      mainOsc.start(start);
      mainOsc.stop(start + dur + 0.02);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.0001, start);
      harmonicGain.gain.exponentialRampToValueAtTime(vol * 0.28, start + 0.02);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.7);
      harmonicGain.connect(masterGain);

      const harmonicOsc = ctx.createOscillator();
      harmonicOsc.type = "triangle";
      harmonicOsc.frequency.setValueAtTime(freq * 2, start);
      harmonicOsc.connect(harmonicGain);
      registerOsc(harmonicOsc);
      harmonicOsc.start(start);
      harmonicOsc.stop(start + dur * 0.75);
    });
  }, 2600);
}
