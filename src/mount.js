// Use as an ES module in the homepage. Call the returned function on unmount.
export function mountBildora(hero, src = '/Bildora-Overlay-V3.1.html') {
  const url = new URL(src, location.href);
  if (url.origin !== location.origin) throw Error('Serve the V3.1 overlay on the same origin');
  url.searchParams.set('embed', '1');
  url.searchParams.set('v', '3.1b');

  const frame = document.createElement('iframe');
  const button = document.createElement('button');
  frame.src = url.href;
  frame.tabIndex = -1;
  frame.title = 'Bildora industrial robot';
  frame.allow = 'autoplay';
  frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;pointer-events:none;z-index:1';
  button.type = 'button';
  button.textContent = 'DON’T CLICK';
  button.style.cssText = 'position:absolute;top:13%;right:3%;z-index:3;background:#ad5351;color:white;font:600 clamp(9px,.8vw,12px) Arial;border:0;padding:.62em 1em;border-radius:4px;box-shadow:none;cursor:pointer';

  // --- Parent-window Web Audio engine (preserves exact V3.1 sound characteristics) ---
  // Keep gesture handling in the parent because the iframe ignores pointer events.
  const RATIOS = [1, 2.04, 4.1];
  const GAINS = [0.6, 0.27, 0.1];
  const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'keydown', 'click'];
  let audio = null;
  let amp = null;
  let osc = null;
  let lastSpeed = 0;
  let attemptedAutoplay = false;
  let disposed = false;
  let unlockListenersActive = false;

  function attachUnlockListeners() {
    if (unlockListenersActive || disposed) return;
    unlockListenersActive = true;
    for (const evt of UNLOCK_EVENTS) {
      window.addEventListener(evt, onFirstInteraction, { capture: true, passive: true });
    }
  }

  function removeUnlockListeners() {
    if (!unlockListenersActive) return;
    unlockListenersActive = false;
    for (const evt of UNLOCK_EVENTS) {
      window.removeEventListener(evt, onFirstInteraction, true);
    }
  }

  function ensureAudio() {
    if (disposed) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audio) {
        audio = new AudioCtx();
        amp = audio.createGain();
        amp.gain.value = 0;
        amp.connect(audio.destination);
        osc = RATIOS.map((n, i) => {
          const o = audio.createOscillator();
          const g = audio.createGain();
          g.gain.value = GAINS[i];
          o.frequency.value = 100 * n;
          o.connect(g).connect(amp);
          o.start();
          return o;
        });
        audio.addEventListener('statechange', () => {
          if (disposed || !audio) return;
          if (audio.state === 'running') {
            removeUnlockListeners();
            if (!document.hidden) {
              applyMotion(lastSpeed);
            }
          } else if (audio.state === 'suspended' || audio.state === 'interrupted') {
            attachUnlockListeners();
          }
        });
      }
      if (audio.state === 'suspended' || audio.state === 'interrupted') {
        const res = audio.resume();
        if (res && typeof res.then === 'function') {
          res.then(() => {
            if (!disposed && audio?.state === 'running') {
              removeUnlockListeners();
              if (!document.hidden) {
                applyMotion(lastSpeed);
              }
            }
          }).catch(() => {});
        }
      } else if (audio.state === 'running') {
        removeUnlockListeners();
        applyMotion(lastSpeed);
      }
      return audio;
    } catch {
      return null;
    }
  }

  function applyMotion(speed) {
    if (!Number.isFinite(speed)) return;
    lastSpeed = Math.max(0, Math.min(1, speed));
    if (!audio || !amp || !osc || audio.state !== 'running' || document.hidden || disposed) return;
    const now = audio.currentTime;
    amp.gain.setTargetAtTime(0.16 * lastSpeed, now, 0.05);
    osc.forEach((o, i) => {
      o.frequency.setTargetAtTime((100 + 150 * lastSpeed) * RATIOS[i], now, 0.05);
    });
  }

  function playTap() {
    if (!audio || audio.state !== 'running' || document.hidden || disposed) return;
    try {
      const now = audio.currentTime;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = 400 + Math.random() * 600;
      g.gain.setValueAtTime(0.116, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      o.connect(g).connect(audio.destination);
      o.onended = () => {
        try {
          o.disconnect();
          g.disconnect();
        } catch {}
      };
      o.start(now);
      o.stop(now + 0.1);
    } catch {}
  }

  function onFirstInteraction() {
    ensureAudio();
  }

  function onVisibilityChange() {
    if (!audio || !amp) return;
    try {
      if (document.hidden) {
        amp.gain.cancelScheduledValues(audio.currentTime);
        amp.gain.setValueAtTime(0, audio.currentTime);
      } else {
        ensureAudio();
      }
    } catch {}
  }

  function onFrameMessage(e) {
    if (e.source !== frame.contentWindow || e.origin !== url.origin) return;
    const d = e.data;
    if (!d || d.channel !== 'bildora-v3-audio') return;
    if (d.type === 'motion') {
      if (!attemptedAutoplay && !document.hidden) {
        attemptedAutoplay = true;
        if (!audio) ensureAudio();
      }
      applyMotion(d.speed);
    } else if (d.type === 'tap') {
      playTap();
    }
  }

  attachUnlockListeners();
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('message', onFrameMessage);

  const send = (data) => frame.contentWindow?.postMessage({ channel: 'bildora-v3', ...data }, url.origin);
  function move(e) {
    const r = frame.getBoundingClientRect();
    if (!r.width || !r.height) return;
    send({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  }
  function leave() {
    send({ action: 'leave' });
  }
  button.onclick = () => {
    ensureAudio();
    send({ action: 'scatter' });
  };

  hero.append(frame, button);
  const resize = new ResizeObserver(() => {
    const narrow = hero.clientWidth / hero.clientHeight < 1.5;
    frame.style.height = narrow ? (hero.clientWidth / 1.75) + 'px' : '100%';
    frame.style.aspectRatio = narrow ? '1.75' : 'auto';
    frame.style.top = narrow ? 'auto' : '0';
    button.style.top = narrow ? 'auto' : '13%';
    button.style.bottom = narrow ? (hero.clientWidth / 1.75 * 0.91) + 'px' : 'auto';
  });
  resize.observe(hero);
  hero.addEventListener('pointermove', move);
  hero.addEventListener('pointerleave', leave);

  return () => {
    disposed = true;
    resize.disconnect();
    removeUnlockListeners();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('message', onFrameMessage);
    hero.removeEventListener('pointermove', move);
    hero.removeEventListener('pointerleave', leave);
    if (osc) {
      for (const o of osc) {
        try {
          o.stop();
          o.disconnect();
        } catch {}
      }
      osc = null;
    }
    if (amp) {
      try {
        amp.disconnect();
      } catch {}
      amp = null;
    }
    if (audio) {
      audio.close().catch(() => {});
      audio = null;
    }
    button.remove();
    frame.remove();
  };
}
