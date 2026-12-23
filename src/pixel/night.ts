// Keep the sky transparent. Draw only while a spell is moving.
export function nightSky(
  sky: HTMLElement,
  reduced: MediaQueryList,
  play: (notes: number[]) => void,
) {
  const canvas = sky.querySelector("canvas")!;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const moon = sky.querySelector<HTMLButtonElement>(".moon")!;
  const palette = ["#fff9cc", "#ffc460", "#82ebff", "#e1acff"];
  type Spark = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    born: number;
    life: number;
    color: string;
    meteor?: boolean;
  };
  let sparks: Spark[] = [];
  let frame = 0;
  let lastTrail = 0;
  const scale = 2;
  const resize = () => {
    canvas.width = Math.ceil(sky.clientWidth / scale);
    canvas.height = Math.ceil(sky.clientHeight / scale);
    sparks = [];
  };
  new ResizeObserver(resize).observe(sky);

  const paint = (now: number) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sparks = sparks.filter((s) => now < s.born + s.life);
    for (const s of sparks) {
      const t = (now - s.born) / s.life;
      if (t < 0) continue;
      const x = Math.round(s.x + s.vx * t);
      const y = Math.round(s.y + s.vy * t + (s.meteor ? 0 : 24 * t * t));
      const opacity = Math.min(1, (1 - t) * 2);
      ctx.fillStyle = s.color;
      if (s.meteor) {
        const tail = Math.min(1, t * 6);
        for (let i = 1; i <= 36; i++) {
          ctx.globalAlpha = opacity * (1 - i / 37);
          ctx.fillRect(
            x + Math.round(i * tail * 1.75),
            y - Math.round(i * tail * 0.87),
            2,
            1,
          );
        }
      }
      ctx.globalAlpha = opacity;
      const r = s.meteor ? 3 : Math.round(1.4 * (1 - t));
      ctx.fillRect(x - r, y, 2 * r + 1, 1);
      ctx.fillRect(x, y - r, 1, 2 * r + 1);
    }
    frame = sparks.length ? requestAnimationFrame(paint) : 0;
  };
  function draw() {
    if (sparks.length > 140) sparks.splice(0, sparks.length - 140);
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function cast(event: MouseEvent, trail: boolean) {
    if ((event.target as Element).closest("button, a, dialog")) return;
    const now = performance.now();
    if (trail && (reduced.matches || now - lastTrail < 38)) return;
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / scale;
    const y = (event.clientY - box.top) / scale;
    if (trail) {
      lastTrail = now;
      sparks.push({
        x,
        y,
        vx: Math.random() * 10 - 5,
        vy: -10,
        born: now,
        life: 430,
        color: palette[Math.floor(Math.random() * 4)],
      });
    } else {
      const notes = [523, 659, 784, 988, 1175];
      play([notes[Math.min(4, Math.floor((x / canvas.width) * 5))]]);
      if (reduced.matches) return;
      for (let i = 0; i < 28; i++) {
        const a = (i * Math.PI * 2) / 28;
        const v = (13 + Math.random() * 28) * (i % 2 ? 1 : 1.45);
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 12,
          born: now,
          life: 600 + Math.random() * 420,
          color: palette[i % 4],
        });
      }
    }
    draw();
  }
  sky.addEventListener("click", (e) => cast(e, false));
  sky.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") cast(e, true);
  });
  moon.onclick = () => {
    play([1175, 988, 784, 659, 523, 392]);
    if (reduced.matches) {
      moon.classList.toggle("lit");
      return;
    }
    for (let i = 0; i < 18; i++) {
      const distance = Math.min(canvas.width * 0.75, 270 + Math.random() * 130);
      sparks.push({
        x: canvas.width * (0.18 + Math.random() * 0.97),
        y: canvas.height * (Math.random() * 0.41 - 0.05),
        vx: -distance,
        vy: distance / 2,
        born: performance.now() + i * 130,
        life: 840 + Math.random() * 570,
        color: palette[i % 4],
        meteor: true,
      });
    }
    draw();
  };
}
