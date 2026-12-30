// Keep the browser's native wheel, momentum and pinch handling. The scroll
// position is the destination. Camera, text and hash all follow the same clock.
export function chapterScroll(
  track: HTMLElement,
  end: number,
  reduced: MediaQueryList,
  paint: (progress: number) => void,
) {
  let position = 0,
    target = 0,
    anchor = 0;
  let speed = 0,
    frame = 0,
    last = 0,
    settleTimer = 0;
  let touching = false,
    writing = -1,
    height = 0;
  const limit = (v: number) => Math.max(0, Math.min(end, v));
  const stride = () => (track.scrollHeight - track.clientHeight) / end;
  function write(stop: number) {
    writing = Math.round(stride() * stop);
    track.scrollTop = writing;
  }

  function advance(now: number) {
    frame = 0;
    if (track.hidden) return;
    // Exact step of a critically damped spring. Preserve velocity as input
    // changes and cap a dropped frame so a slow GPU cannot skip the approach.
    const dt = Math.min(0.064, Math.max(0, (now - last) / 1000));
    last = now;
    const omega = Math.max(position, target) > end - 1 ? 5.6 : 9;
    const offset = position - target,
      decay = Math.exp(-omega * dt);
    const drift = (speed + omega * offset) * dt;
    position = limit(target + (offset + drift) * decay);
    speed = (speed - omega * drift) * decay;
    if (
      reduced.matches ||
      (Math.abs(target - position) < 0.001 && Math.abs(speed) < 0.008)
    ) {
      position = target;
      speed = 0;
    } else frame = requestAnimationFrame(advance);
    paint(position);
  }
  function aim(to: number) {
    target = limit(to);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(advance);
    }
  }
  function cancel() {
    clearTimeout(settleTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    touching = false;
    speed = 0;
  }
  function jump(stop: number, smooth = true) {
    cancel();
    target = anchor = limit(stop);
    write(anchor);
    if (smooth && !reduced.matches && Math.abs(position - target) <= 1.2)
      aim(target);
    else {
      // Deep links and distant chapter choices should not fly past every scene.
      position = target;
      paint(position);
    }
  }
  function settle() {
    clearTimeout(settleTimer);
    if (touching) return;
    settleTimer = window.setTimeout(() => {
      if (track.hidden) return;
      const delta = target - anchor;
      if (Math.abs(delta) >= 0.28) anchor += Math.sign(delta);
      write(anchor);
      aim(anchor);
    }, 185);
  }
  function scroll() {
    if (track.hidden || !stride()) return;
    const top = track.scrollTop;
    if (writing >= 0 && Math.abs(top - writing) < 1) return;
    writing = -1;
    const raw = top / stride();
    // One uninterrupted gesture can explore one adjacent scene. Momentum
    // beyond it is discarded when the gesture ends, including on touch screens.
    const distance = Math.max(-1, Math.min(1, raw - anchor));
    aim(anchor + distance);
    if (Math.abs(raw - anchor) > 1.01) write(target);
    settle();
  }
  track.addEventListener("scroll", scroll, { passive: true });
  track.addEventListener(
    "touchstart",
    () => {
      touching = true;
      clearTimeout(settleTimer);
    },
    { passive: true },
  );
  const release = () => {
    touching = false;
    if (target !== anchor || writing < 0) settle();
  };
  track.addEventListener("touchend", release, { passive: true });
  track.addEventListener("touchcancel", release, { passive: true });
  new ResizeObserver(() => {
    if (track.hidden || !track.clientHeight) return;
    if (height && track.clientHeight !== height) write(target);
    height = track.clientHeight;
  }).observe(track);
  reduced.addEventListener("change", () => {
    if (!track.hidden) jump(Math.round(target), false);
  });
  return { jump, cancel };
}
