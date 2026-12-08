// Simülasyonlar için ortak canvas yardımcıları.

export interface CanvasCtx {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
}

/** Canvas'ı yüksek DPI ekranlara göre boyutlandırır; mantıksal boyutları döndürür. */
export function fitCanvas(canvas: HTMLCanvasElement, aspect = 0.5): CanvasCtx {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth || 600;
  const height = Math.round(width * aspect);
  canvas.style.height = `${height}px`;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

/** Tema renklerini CSS değişkenlerinden okur. */
export function themeColors() {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string) => s.getPropertyValue(n).trim();
  return {
    bg: v('--bg'),
    surface: v('--surface'),
    text: v('--text'),
    muted: v('--text-muted'),
    border: v('--border'),
    primary: v('--primary'),
    accent: v('--accent'),
    success: v('--success'),
    danger: v('--danger'),
  };
}

export function arrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label?: string,
  width = 2.5,
) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = Math.min(10, len * 0.4);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(a) * head * 0.8, y2 - Math.sin(a) * head * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(a - 0.4), y2 - head * Math.sin(a - 0.4));
  ctx.lineTo(x2 - head * Math.cos(a + 0.4), y2 - head * Math.sin(a + 0.4));
  ctx.closePath();
  ctx.fill();
  if (label) {
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lx = x2 + Math.cos(a) * 14;
    const ly = y2 + Math.sin(a) * 14;
    ctx.fillText(label, lx, ly);
  }
  ctx.restore();
}

/** Basit bir zaman grafiği çizer (ör. x–t, v–t). */
export function plot(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  data: { t: number; v: number }[],
  opts: { tMax: number; vMin: number; vMax: number; color: string; label: string; colors: ReturnType<typeof themeColors> },
) {
  const { x, y, w, h } = box;
  const c = opts.colors;
  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.strokeStyle = c.border;
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  const range = opts.vMax - opts.vMin || 1;
  const yOf = (v: number) => y + h - ((v - opts.vMin) / range) * h;
  // sıfır çizgisi
  if (opts.vMin < 0 && opts.vMax > 0) {
    ctx.strokeStyle = c.muted;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, yOf(0));
    ctx.lineTo(x + w, yOf(0));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.strokeStyle = opts.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  data.forEach((p, i) => {
    const px = x + (p.t / opts.tMax) * w;
    const py = yOf(Math.max(opts.vMin, Math.min(opts.vMax, p.v)));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.fillStyle = c.muted;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(opts.label, x + 6, y + 4);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('t', x + w - 4, y + h - 2);
  ctx.restore();
}

/** Bir range input'unu output elemanına bağlar ve değeri döndüren fonksiyon verir. */
export function bindRange(root: HTMLElement, name: string, onChange: () => void, digits = 1) {
  const input = root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
  const out = root.querySelector<HTMLOutputElement>(`output[data-for="${name}"]`);
  const update = () => {
    if (out) out.textContent = Number(input.value).toFixed(digits) + (out.dataset.unit ? ' ' + out.dataset.unit : '');
    onChange();
  };
  input.addEventListener('input', update);
  if (out) out.textContent = Number(input.value).toFixed(digits) + (out.dataset.unit ? ' ' + out.dataset.unit : '');
  return () => Number(input.value);
}

export const fmt = (n: number, d = 2) => (Math.abs(n) < 1e-9 ? 0 : n).toFixed(d).replace('.', ',');
