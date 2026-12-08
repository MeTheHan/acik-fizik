// Prosedürel Sınav Motoru için Dinamik SVG Diyagram ve Grafik Üreticisi
// Her diyagram, o sorunun anlık parametreleriyle (açı, hız, direnç, grafik noktaları)
// açık/koyu temaya tam uyumlu, sıfır dış bağımlılıklı temiz SVG olarak üretilir.

export type DiagramSpec =
  | { type: 'vt-graph'; t1: number; t2: number; vMax: number }
  | { type: 'fx-graph'; f1: number; f2: number; x1: number; x2: number }
  | { type: 'ft-graph'; fMax: number; dtMs: number }
  | { type: 'horiz-proj'; h: number; vx: number }
  | { type: 'incline'; angle: number; m: number; mu: number }
  | { type: 'two-blocks'; m1: number; m2: number; F: number }
  | { type: 'elevator'; m: number; a: number; up: boolean }
  | { type: 'rollercoaster'; h1: number; h2: number }
  | { type: 'collision'; m1: number; v1: number; m2: number; v2: number; stick: boolean }
  | { type: 'circuit-par'; V: number; R1: number; R2: number }
  | { type: 'circuit-ser'; V: number; R1: number; R2: number }
  | { type: 'snell'; n1: number; n2: number; th1: number; tir?: boolean }
  | { type: 'seesaw'; m1: number; r1: number; m2: number | string; r2: number }
  | { type: 'lorentz'; qSign: 1 | -1; v: number; B: number }
  | { type: 'carnot'; thLabel: string; tcLabel: string; qh?: number }
  | { type: 'orbit'; k: number; F1: number }
  | { type: 'wave'; lam: number; A: number }
  | { type: 'hydraulic'; A1: number; A2: number; F1: number }
  | { type: 'venturi'; v1: number; k: number }
  | { type: 'pendulum'; T1: number; k: number }
  | { type: 'spring-box'; k: number; m: number; A: number }
  | { type: 'spaceship'; beta: number; L0: number }
  | { type: 'qwell'; n2: number; n1: number; E1: number }
  | { type: 'halflife'; m0: number; th: number; n: number }
  | { type: 'kepler'; a: number }
  | { type: 'mirror-ray'; fVal: number; doVal: number }
  | { type: 'lens-ray'; fVal: number; doVal: number; ho: number }
  | { type: 'capacitor'; Cmf: number; V: number }
  | { type: 'transformer'; N1: number; N2: number; V1: number }
  | { type: 'bandgap'; Eg: number }
  | { type: 'quarks'; qList: string[]; title: string }
  | { type: 'density-mix'; d1: number; v1: number; d2: number; v2: number }
  | { type: 'phase-curve'; m: number; Tson: number }
  | { type: 'young-slit'; L: number; lam: number; d: number }
  | { type: 'blackhole'; M: number }
  | { type: 'entropy-box'; N: number; nL: number };

const svgWrap = (inner: string, w = 420, h = 185, label = 'Soru diyagramı') =>
  `<svg class="q-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="af-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
      </marker>
    </defs>
    ${inner}
  </svg>`;

const f = (n: number) => String(Number(n.toFixed(2))).replace('.', ',');

export function renderDiagram(spec?: DiagramSpec): string {
  if (!spec) return '';

  switch (spec.type) {
    case 'vt-graph': {
      const { t1, t2, vMax } = spec;
      const x0 = 56, y0 = 148, xEnd = 370, yTop = 26;
      const x1 = x0 + (t1 / t2) * (xEnd - x0);
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <polygon points="${x0},${y0} ${x1},${yTop} ${xEnd},${yTop} ${xEnd},${y0}" fill="var(--primary)" opacity="0.16" />
        <g stroke="var(--text-muted)" stroke-width="1.5">
          <line x1="${x0}" y1="${y0}" x2="${xEnd + 16}" y2="${y0}" marker-end="url(#af-arr)" />
          <line x1="${x0}" y1="${y0}" x2="${x0}" y2="14" marker-end="url(#af-arr)" />
        </g>
        <g stroke="var(--border)" stroke-dasharray="4 4">
          <line x1="${x1}" y1="${yTop}" x2="${x1}" y2="${y0}" />
          <line x1="${xEnd}" y1="${yTop}" x2="${xEnd}" y2="${y0}" />
          <line x1="${x0}" y1="${yTop}" x2="${x1}" y2="${yTop}" />
        </g>
        <polyline points="${x0},${y0} ${x1},${yTop} ${xEnd},${yTop}" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linejoin="round" />
        <circle cx="${x1}" cy="${yTop}" r="4.5" fill="var(--primary)" />
        <circle cx="${xEnd}" cy="${yTop}" r="4.5" fill="var(--primary)" />
        <g fill="var(--text)" font-size="12" font-weight="700" font-family="system-ui">
          <text x="${x0 - 8}" y="${yTop + 4}" text-anchor="end">${vMax}</text>
          <text x="${x0 - 8}" y="${y0 + 4}" text-anchor="end">0</text>
          <text x="${x1}" y="${y0 + 18}" text-anchor="middle">${t1} s</text>
          <text x="${xEnd}" y="${y0 + 18}" text-anchor="middle">${t2} s</text>
          <text x="${x0 - 10}" y="16" text-anchor="end" fill="var(--primary)">v (m/s)</text>
          <text x="${xEnd + 18}" y="${y0 + 4}" fill="var(--text-muted)">t</text>
        </g>
      `, 420, 185, 'Hız-zaman grafiği');
    }

    case 'fx-graph': {
      const { f1, f2, x1, x2 } = spec;
      const x0 = 56, y0 = 148, xEnd = 365, yTop = 28;
      const fMax = Math.max(f1, f2);
      const xm = x0 + (x1 / x2) * (xEnd - x0);
      const y1 = y0 - (f1 / fMax) * (y0 - yTop);
      const y2 = y0 - (f2 / fMax) * (y0 - yTop);
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <polygon points="${x0},${y0} ${x0},${y1} ${xm},${y1} ${xm},${y0}" fill="var(--primary)" opacity="0.2" />
        <polygon points="${xm},${y0} ${xm},${y2} ${xEnd},${y2} ${xEnd},${y0}" fill="var(--accent)" opacity="0.2" />
        <g stroke="var(--text-muted)" stroke-width="1.5">
          <line x1="${x0}" y1="${y0}" x2="${xEnd + 18}" y2="${y0}" marker-end="url(#af-arr)" />
          <line x1="${x0}" y1="${y0}" x2="${x0}" y2="14" marker-end="url(#af-arr)" />
        </g>
        <polyline points="${x0},${y1} ${xm},${y1} ${xm},${y2} ${xEnd},${y2}" fill="none" stroke="var(--primary)" stroke-width="3" />
        <line x1="${xEnd}" y1="${y2}" x2="${xEnd}" y2="${y0}" stroke="var(--border)" stroke-dasharray="4 4" />
        <g fill="var(--text)" font-size="12" font-weight="700" font-family="system-ui">
          <text x="${x0 - 8}" y="${y1 + 4}" text-anchor="end">${f1}</text>
          ${f2 !== f1 ? `<text x="${x0 - 8}" y="${y2 + 4}" text-anchor="end">${f2}</text>` : ''}
          <text x="${x0 - 8}" y="${y0 + 4}" text-anchor="end">0</text>
          <text x="${xm}" y="${y0 + 18}" text-anchor="middle">${x1} m</text>
          <text x="${xEnd}" y="${y0 + 18}" text-anchor="middle">${x2} m</text>
          <text x="${x0 - 10}" y="16" text-anchor="end" fill="var(--primary)">F (N)</text>
          <text x="${xEnd + 20}" y="${y0 + 4}" fill="var(--text-muted)">x</text>
        </g>
      `, 420, 185, 'Kuvvet-konum grafiği');
    }

    case 'ft-graph': {
      const { fMax, dtMs } = spec;
      const x0 = 56, y0 = 148, xEnd = 350, yTop = 30, xm = (x0 + xEnd) / 2;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <polygon points="${x0},${y0} ${xm},${yTop} ${xEnd},${y0}" fill="var(--danger)" opacity="0.2" />
        <g stroke="var(--text-muted)" stroke-width="1.5">
          <line x1="${x0}" y1="${y0}" x2="${xEnd + 24}" y2="${y0}" marker-end="url(#af-arr)" />
          <line x1="${x0}" y1="${y0}" x2="${x0}" y2="14" marker-end="url(#af-arr)" />
        </g>
        <polyline points="${x0},${y0} ${xm},${yTop} ${xEnd},${y0}" fill="none" stroke="var(--danger)" stroke-width="3" />
        <line x1="${x0}" y1="${yTop}" x2="${xm}" y2="${yTop}" stroke="var(--border)" stroke-dasharray="4 4" />
        <g fill="var(--text)" font-size="12" font-weight="700" font-family="system-ui">
          <text x="${x0 - 8}" y="${yTop + 4}" text-anchor="end">${fMax}</text>
          <text x="${x0 - 8}" y="${y0 + 4}" text-anchor="end">0</text>
          <text x="${xEnd}" y="${y0 + 18}" text-anchor="middle">${f(dtMs)} s</text>
          <text x="${x0 - 10}" y="16" text-anchor="end" fill="var(--danger)">F (N)</text>
          <text x="${xEnd + 26}" y="${y0 + 4}" fill="var(--text-muted)">t</text>
        </g>
      `, 420, 185, 'Kuvvet-zaman grafiği');
    }

    case 'horiz-proj': {
      const { h, vx } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="20" y="55" width="76" height="105" fill="var(--surface-2)" stroke="var(--border)" stroke-width="2" />
        <line x1="20" y1="160" x2="400" y2="160" stroke="var(--text-muted)" stroke-width="2" />
        <path d="M 96 48 Q 225 48 335 160" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-dasharray="6 5" />
        <circle cx="96" cy="48" r="8" fill="var(--danger)" />
        <g color="var(--success)" stroke="currentColor" stroke-width="2.5">
          <line x1="106" y1="48" x2="178" y2="48" marker-end="url(#af-arr)" />
        </g>
        <circle cx="335" cy="160" r="5" fill="var(--primary)" />
        <g fill="var(--text)" font-size="12" font-weight="700" font-family="system-ui">
          <text x="145" y="38" fill="var(--success)" text-anchor="middle">v₀ = ${vx} m/s</text>
          <text x="58" y="112" text-anchor="middle">h = ${h} m</text>
          <text x="218" y="176" text-anchor="middle" fill="var(--primary)">x = ? m</text>
        </g>
      `, 420, 185, 'Yatay atış diyagramı');
    }

    case 'incline': {
      const { angle, m, mu } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <polygon points="70,156 350,156 70,38" fill="var(--surface-2)" stroke="var(--text-muted)" stroke-width="2" />
        <path d="M 304 156 A 46 46 0 0 1 312 136" fill="none" stroke="var(--accent)" stroke-width="2" />
        <g transform="translate(185,87) rotate(22.8)">
          <rect x="-22" y="-32" width="44" height="32" rx="5" fill="var(--primary)" />
          <text x="0" y="-12" text-anchor="middle" fill="#fff" font-size="12" font-weight="700" font-family="system-ui">${m} kg</text>
        </g>
        <g fill="var(--text)" font-size="12" font-weight="700" font-family="system-ui">
          <text x="286" y="148" fill="var(--accent)">${angle}°</text>
          <text x="270" y="50" fill="var(--text-muted)">μₖ = ${f(mu)}</text>
          <text x="270" y="68" fill="var(--text-muted)">g = 10 m/s²</text>
        </g>
      `, 420, 185, 'Eğik düzlem diyagramı');
    }

    case 'two-blocks': {
      const { m1, m2, F } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="20" y1="138" x2="400" y2="138" stroke="var(--text-muted)" stroke-width="2" />
        <rect x="65" y="88" width="66" height="50" rx="6" fill="var(--primary)" />
        <rect x="200" y="78" width="76" height="60" rx="6" fill="var(--accent)" />
        <line x1="131" y1="112" x2="200" y2="112" stroke="var(--text)" stroke-width="3" />
        <g color="var(--danger)" stroke="currentColor" stroke-width="3">
          <line x1="276" y1="108" x2="365" y2="108" marker-end="url(#af-arr)" />
        </g>
        <g font-size="13" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="98" y="118" fill="#fff">${m1} kg</text>
          <text x="238" y="113" fill="#fff">${m2} kg</text>
          <text x="165" y="102" fill="var(--text)">T = ?</text>
          <text x="322" y="96" fill="var(--danger)">F = ${F} N</text>
          <text x="210" y="162" fill="var(--text-muted)" font-size="11">Sürtünmesiz yatay zemin</text>
        </g>
      `, 420, 185, 'İple bağlı iki kutu');
    }

    case 'elevator': {
      const { m, a, up } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="210" y1="0" x2="210" y2="26" stroke="var(--text-muted)" stroke-width="2" />
        <rect x="140" y="26" width="140" height="142" rx="8" fill="var(--surface)" stroke="var(--text)" stroke-width="2.5" />
        <rect x="172" y="148" width="76" height="14" rx="3" fill="var(--border)" />
        <circle cx="210" cy="64" r="14" fill="var(--primary)" />
        <rect x="194" y="82" width="32" height="44" rx="8" fill="var(--primary)" />
        <line x1="201" y1="126" x2="196" y2="148" stroke="var(--primary)" stroke-width="5" stroke-linecap="round" />
        <line x1="219" y1="126" x2="224" y2="148" stroke="var(--primary)" stroke-width="5" stroke-linecap="round" />
        <g color="var(--accent)" stroke="currentColor" stroke-width="3">
          <line x1="312" y1="${up ? 132 : 52}" x2="312" y2="${up ? 52 : 132}" marker-end="url(#af-arr)" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui">
          <text x="326" y="96" fill="var(--accent)">a = ${a} m/s²</text>
          <text x="326" y="114" fill="var(--text-muted)">(${up ? 'yukarı' : 'aşağı'})</text>
          <text x="64" y="96" fill="var(--text)" text-anchor="middle">m = ${m} kg</text>
          <text x="64" y="114" fill="var(--text-muted)" text-anchor="middle">N = ? N</text>
        </g>
      `, 420, 185, 'Asansör diyagramı');
    }

    case 'rollercoaster': {
      const { h1, h2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="20" y1="160" x2="400" y2="160" stroke="var(--text-muted)" stroke-width="2" />
        <path d="M 40 38 C 110 38 140 156 205 156 C 260 156 275 88 325 88 C 365 88 380 120 395 140" fill="none" stroke="var(--primary)" stroke-width="4" />
        <circle cx="52" cy="34" r="9" fill="var(--danger)" />
        <circle cx="325" cy="82" r="9" fill="var(--success)" />
        <g stroke="var(--border)" stroke-dasharray="4 4">
          <line x1="52" y1="42" x2="52" y2="160" />
          <line x1="325" y1="90" x2="325" y2="160" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="52" y="20" fill="var(--danger)">v₁ = 0</text>
          <text x="84" y="106" fill="var(--text)">h₁ = ${f(h1)} m</text>
          <text x="325" y="66" fill="var(--success)">v₂ = ?</text>
          <text x="358" y="130" fill="var(--text)">h₂ = ${f(h2)} m</text>
        </g>
      `, 420, 185, 'Roller coaster enerji korunumu');
    }

    case 'collision': {
      const { m1, v1, m2, v2, stick } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="20" y1="136" x2="400" y2="136" stroke="var(--text-muted)" stroke-width="2" />
        <rect x="75" y="84" width="66" height="52" rx="6" fill="var(--primary)" />
        <rect x="255" y="84" width="66" height="52" rx="6" fill="var(--danger)" />
        <g color="var(--primary)" stroke="currentColor" stroke-width="2.5">
          <line x1="108" y1="68" x2="178" y2="68" marker-end="url(#af-arr)" />
        </g>
        ${v2 !== 0 ? `<g color="var(--danger)" stroke="currentColor" stroke-width="2.5"><line x1="288" y1="68" x2="${288 + Math.sign(v2) * 58}" y2="68" marker-end="url(#af-arr)" /></g>` : ''}
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="108" y="114" fill="#fff">${m1} kg</text>
          <text x="288" y="114" fill="#fff">${m2} kg</text>
          <text x="142" y="56" fill="var(--primary)">v₁ = ${v1} m/s</text>
          <text x="288" y="56" fill="var(--danger)">v₂ = ${v2} m/s</text>
          <text x="210" y="164" fill="var(--text-muted)">${stick ? 'Çarpışma sonrası birbirine yapışırlar (e = 0)' : 'Tam esnek çarpışma (e = 1)'}</text>
        </g>
      `, 420, 185, 'Çarpışma diyagramı');
    }

    case 'circuit-par': {
      const { V, R1, R2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <g stroke="var(--text)" stroke-width="2.5" fill="none">
          <path d="M 85 40 H 335 V 148 H 85 Z" />
          <line x1="225" y1="40" x2="225" y2="148" />
        </g>
        <rect x="70" y="76" width="30" height="36" fill="var(--bg)" />
        <line x1="72" y1="86" x2="98" y2="86" stroke="var(--danger)" stroke-width="3.5" />
        <line x1="78" y1="100" x2="92" y2="100" stroke="var(--text)" stroke-width="5" />
        <rect x="205" y="74" width="40" height="40" rx="6" fill="var(--surface)" stroke="var(--primary)" stroke-width="2.5" />
        <rect x="315" y="74" width="40" height="40" rx="6" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="48" y="98" fill="var(--danger)">${V} V</text>
          <text x="225" y="98" fill="var(--primary)">${R1} Ω</text>
          <text x="335" y="98" fill="var(--accent)">${R2} Ω</text>
          <text x="155" y="30" fill="var(--text)">I_top = ? →</text>
        </g>
      `, 420, 185, 'Paralel devre şeması');
    }

    case 'circuit-ser': {
      const { V, R1, R2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="90" y="42" width="240" height="104" fill="none" stroke="var(--text)" stroke-width="2.5" />
        <rect x="75" y="76" width="30" height="36" fill="var(--bg)" />
        <line x1="77" y1="86" x2="103" y2="86" stroke="var(--danger)" stroke-width="3.5" />
        <line x1="83" y1="100" x2="97" y2="100" stroke="var(--text)" stroke-width="5" />
        <rect x="145" y="26" width="52" height="32" rx="6" fill="var(--surface)" stroke="var(--primary)" stroke-width="2.5" />
        <rect x="235" y="26" width="52" height="32" rx="6" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="52" y="98" fill="var(--danger)">${V} V</text>
          <text x="171" y="46" fill="var(--primary)">${R1} Ω</text>
          <text x="261" y="46" fill="var(--accent)">${R2} Ω</text>
          <text x="210" y="166" fill="var(--text-muted)">Seri devre · I = ?</text>
        </g>
      `, 420, 185, 'Seri devre şeması');
    }

    case 'snell': {
      const { n1, n2, th1 } = spec;
      const cx = 210, cy = 94, L = 78;
      const r1 = (th1 * Math.PI) / 180;
      const sin2 = (n1 / n2) * Math.sin(r1);
      const r2 = sin2 <= 1 ? Math.asin(sin2) : 0;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="94" fill="var(--bg)" />
        <rect x="0" y="94" width="420" height="91" fill="var(--primary)" opacity="0.14" />
        <line x1="0" y1="${cy}" x2="420" y2="${cy}" stroke="var(--text)" stroke-width="2" />
        <line x1="${cx}" y1="10" x2="${cx}" y2="175" stroke="var(--text-muted)" stroke-dasharray="4 4" stroke-width="1.5" />
        <line x1="${cx - L * Math.sin(r1)}" y1="${cy - L * Math.cos(r1)}" x2="${cx}" y2="${cy}" stroke="var(--danger)" stroke-width="3" />
        ${sin2 <= 1 ? `<line x1="${cx}" y1="${cy}" x2="${cx + L * Math.sin(r2)}" y2="${cy + L * Math.cos(r2)}" stroke="var(--danger)" stroke-width="3" />` : ''}
        <g font-size="12" font-weight="700" font-family="system-ui">
          <text x="16" y="26" fill="var(--text)">Ortam 1: n₁ = ${f(n1)}</text>
          <text x="16" y="116" fill="var(--text)">Ortam 2: n₂ = ${f(n2)}</text>
          <text x="${cx - 32}" y="44" fill="var(--accent)">θ₁=${th1}°</text>
          <text x="${cx + 16}" y="150" fill="var(--primary)">${sin2 <= 1 ? 'θ₂ = ?' : 'Tam Yansıma?'}</text>
        </g>
      `, 420, 185, 'Işığın kırılması diyagramı');
    }

    case 'seesaw': {
      const { m1, r1, m2, r2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <polygon points="210,122 190,162 230,162" fill="var(--surface-2)" stroke="var(--text)" stroke-width="2" />
        <rect x="46" y="112" width="328" height="10" rx="4" fill="var(--accent)" />
        <rect x="76" y="72" width="44" height="40" rx="5" fill="var(--primary)" />
        <rect x="304" y="72" width="44" height="40" rx="5" fill="var(--danger)" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="98" y="96" fill="#fff">${m1} kg</text>
          <text x="326" y="96" fill="#fff">${typeof m2 === 'number' ? m2 + ' kg' : m2}</text>
          <text x="152" y="142" fill="var(--text)">r₁ = ${f(r1)} m</text>
          <text x="270" y="142" fill="var(--text)">r₂ = ${f(r2)} m</text>
        </g>
      `, 420, 185, 'Tahterevalli tork dengesi');
    }

    case 'lorentz': {
      const { qSign, v, B } = spec;
      const xs = [170, 225, 280, 335, 385].flatMap((x) => [35, 92, 148].map((y) => `<text x="${x}" y="${y}">⊗</text>`)).join('');
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="145" y="0" width="275" height="185" fill="var(--primary)" opacity="0.08" />
        <g fill="var(--text-muted)" font-size="14" text-anchor="middle">${xs}</g>
        <path d="${qSign > 0 ? 'M 60 95 H 150 A 56 56 0 0 0 206 39' : 'M 60 95 H 150 A 56 56 0 0 1 206 151'}" fill="none" stroke="${qSign > 0 ? 'var(--danger)' : 'var(--primary)'}" stroke-width="2.5" stroke-dasharray="5 4" />
        <circle cx="72" cy="95" r="12" fill="${qSign > 0 ? 'var(--danger)' : 'var(--primary)'}" />
        <text x="72" y="100" text-anchor="middle" fill="#fff" font-weight="800" font-size="15">${qSign > 0 ? '+' : '−'}</text>
        <g font-size="12" font-weight="700" font-family="system-ui">
          <text x="26" y="68" fill="var(--success)">v = ${v} m/s →</text>
          <text x="275" y="20" text-anchor="middle" fill="var(--primary)">B = ${f(B)} T (⊗ içeri)</text>
        </g>
      `, 420, 185, 'Manyetik alanda yüklü parçacık');
    }

    case 'carnot': {
      const { thLabel, tcLabel, qh } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="115" y="14" width="190" height="32" rx="8" fill="#e03131" />
        <rect x="115" y="140" width="190" height="32" rx="8" fill="#1971c2" />
        <circle cx="210" cy="93" r="28" fill="var(--surface)" stroke="var(--text)" stroke-width="2.5" />
        <g color="var(--danger)" stroke="currentColor" stroke-width="3"><line x1="210" y1="46" x2="210" y2="62" marker-end="url(#af-arr)" /></g>
        <g color="var(--primary)" stroke="currentColor" stroke-width="3"><line x1="210" y1="121" x2="210" y2="137" marker-end="url(#af-arr)" /></g>
        <g color="var(--success)" stroke="currentColor" stroke-width="3"><line x1="238" y1="93" x2="318" y2="93" marker-end="url(#af-arr)" /></g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="210" y="34" fill="#fff">🔥 Sıcak: ${thLabel}</text>
          <text x="210" y="160" fill="#fff">❄️ Soğuk: ${tcLabel}</text>
          <text x="210" y="97" fill="var(--text)">η = ?</text>
          <text x="355" y="97" fill="var(--success)">İş (W)</text>
          ${qh ? `<text x="155" y="62" fill="var(--danger)">Q_H = ${qh} J</text>` : ''}
        </g>
      `, 420, 185, 'Carnot ısı makinesi');
    }

    case 'orbit': {
      const { k, F1 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="#0d1326" />
        <circle cx="110" cy="92" r="32" fill="#228be6" />
        <circle cx="110" cy="92" r="142" fill="none" stroke="rgba(255,255,255,0.22)" stroke-dasharray="5 5" />
        <line x1="110" y1="92" x2="252" y2="92" stroke="#ffd43b" stroke-dasharray="4 3" />
        <circle cx="252" cy="92" r="7" fill="#ffd43b" />
        <g font-size="12" font-weight="700" font-family="system-ui" fill="#fff">
          <text x="110" y="96" text-anchor="middle">R</text>
          <text x="192" y="84" text-anchor="middle" fill="#ffd43b">r = ${k}R</text>
          <text x="330" y="96" text-anchor="middle">Yüzeyde: ${F1} N</text>
          <text x="330" y="114" text-anchor="middle" fill="#748ffc">Yörüngede: ? N</text>
        </g>
      `, 420, 185, 'Uydu yörünge uzaklığı');
    }

    case 'wave': {
      const { lam, A } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="24" y1="96" x2="396" y2="96" stroke="var(--border)" stroke-dasharray="4 4" />
        <path d="M 30 96 Q 75 26 120 96 T 210 96 T 300 96 T 390 96" fill="none" stroke="var(--primary)" stroke-width="3" />
        <g stroke="var(--accent)" stroke-width="2">
          <line x1="75" y1="44" x2="255" y2="44" />
          <line x1="75" y1="38" x2="75" y2="50" />
          <line x1="255" y1="38" x2="255" y2="50" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="165" y="34" fill="var(--accent)">λ = ${f(lam)} m</text>
          <text x="345" y="54" fill="var(--success)">Genlik A = ${f(A)} m</text>
        </g>
      `, 420, 185, 'Dalga diyagramı');
    }

    case 'hydraulic': {
      const { A1, A2, F1 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <path d="M 88 76 V 150 H 332 V 76 H 242 V 122 H 138 V 76 Z" fill="var(--primary)" opacity="0.22" stroke="var(--primary)" stroke-width="2" />
        <rect x="88" y="64" width="50" height="14" rx="3" fill="var(--text)" />
        <rect x="242" y="64" width="90" height="14" rx="3" fill="var(--text)" />
        <g color="var(--danger)" stroke="currentColor" stroke-width="2.5">
          <line x1="113" y1="24" x2="113" y2="58" marker-end="url(#af-arr)" />
        </g>
        <g color="var(--success)" stroke="currentColor" stroke-width="2.5">
          <line x1="287" y1="62" x2="287" y2="26" marker-end="url(#af-arr)" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="113" y="18" fill="var(--danger)">F₁ = ${F1} N ↓</text>
          <text x="287" y="18" fill="var(--success)">F₂ = ? ↑</text>
          <text x="113" y="104" fill="var(--text)">A₁ = ${A1} cm²</text>
          <text x="287" y="104" fill="var(--text)">A₂ = ${A2} cm²</text>
        </g>
      `, 420, 185, 'Hidrolik kriko şeması');
    }

    case 'venturi': {
      const { v1, k } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <path d="M 24 56 H 150 L 185 80 H 275 L 310 56 H 396 V 136 H 310 L 275 112 H 185 L 150 136 H 24 Z" fill="var(--primary)" opacity="0.18" stroke="var(--primary)" stroke-width="2.2" />
        <g color="var(--primary)" stroke="currentColor" stroke-width="2.4">
          <line x1="48" y1="96" x2="115" y2="96" marker-end="url(#af-arr)" />
          <line x1="196" y1="96" x2="266" y2="96" marker-end="url(#af-arr)" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="86" y="42" fill="var(--text)">A₁ · P₁</text>
          <text x="86" y="88" fill="var(--primary)">v₁ = ${v1} m/s</text>
          <text x="230" y="42" fill="var(--danger)">A₂ = A₁ / ${k} · P₂</text>
          <text x="230" y="164" fill="var(--text-muted)">ΔP = P₁ − P₂ = ?</text>
        </g>
      `, 420, 185, 'Venturi borusu akış şeması');
    }

    case 'pendulum': {
      const { T1, k } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="60" y1="22" x2="360" y2="22" stroke="var(--text)" stroke-width="3" />
        <line x1="130" y1="22" x2="108" y2="96" stroke="var(--text-muted)" stroke-width="2" />
        <circle cx="108" cy="96" r="13" fill="var(--primary)" />
        <line x1="290" y1="22" x2="255" y2="146" stroke="var(--text-muted)" stroke-width="2" />
        <circle cx="255" cy="146" r="18" fill="var(--accent)" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="108" y="100" fill="#fff">m</text>
          <text x="148" y="64" fill="var(--text)">L</text>
          <text x="122" y="132" fill="var(--primary)">T₁ = ${f(T1)} s</text>
          <text x="255" y="150" fill="#fff">2m</text>
          <text x="304" y="86" fill="var(--text)">${k}L</text>
          <text x="322" y="152" fill="var(--accent)">T₂ = ?</text>
        </g>
      `, 420, 185, 'Basit sarkaç karşılaştırması');
    }

    case 'spring-box': {
      const { k, m, A } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="36" y1="40" x2="36" y2="136" stroke="var(--text)" stroke-width="4" />
        <line x1="36" y1="136" x2="386" y2="136" stroke="var(--border)" stroke-width="2" />
        <path d="M 38 106 L 58 106 L 68 88 L 84 124 L 100 88 L 116 124 L 132 88 L 148 124 L 164 88 L 178 106 L 200 106" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" />
        <rect x="200" y="78" width="66" height="58" rx="7" fill="var(--accent)" />
        <line x1="233" y1="42" x2="233" y2="150" stroke="var(--border)" stroke-dasharray="4 4" />
        <line x1="320" y1="42" x2="320" y2="150" stroke="var(--danger)" stroke-dasharray="4 4" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="118" y="66" fill="var(--primary)">k = ${k} N/m</text>
          <text x="233" y="112" fill="#fff">${m} kg</text>
          <text x="276" y="54" fill="var(--danger)">← A = ${f(A)} m →</text>
          <text x="233" y="168" fill="var(--text-muted)">x = 0 (v_maks = ?)</text>
        </g>
      `, 420, 185, 'Yaylı sarkaç şeması');
    }

    case 'spaceship': {
      const { beta, L0 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="#0d1326" />
        <path d="M 110 92 L 152 68 H 268 L 315 92 L 268 116 H 152 Z" fill="#4c6ef5" stroke="#91a7ff" stroke-width="2" />
        <circle cx="242" cy="92" r="10" fill="#a5d8ff" />
        <g color="#ffd43b" stroke="currentColor" stroke-width="2.8">
          <line x1="322" y1="92" x2="386" y2="92" marker-end="url(#af-arr)" />
        </g>
        <g stroke="#e2e8f0" stroke-width="1.5">
          <line x1="110" y1="138" x2="315" y2="138" />
          <line x1="110" y1="132" x2="110" y2="144" />
          <line x1="315" y1="132" x2="315" y2="144" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="212" y="38" fill="#cbd5e1">Durgun boy: L₀ = ${L0} m</text>
          <text x="355" y="78" fill="#ffd43b">v = ${f(beta)}c</text>
          <text x="212" y="162" fill="#74c0fc">Dünya’dan ölçülen boy: L = ?</text>
        </g>
      `, 420, 185, 'Göreli boy kısalması uzay gemisi');
    }

    case 'qwell': {
      const { n2, n1, E1 } = spec;
      const ys: Record<number, number> = { 1: 150, 2: 122, 3: 82, 4: 34 };
      const yTop = ys[n2] ?? 60;
      const yBot = ys[n1] ?? 150;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <path d="M 96 18 V 164 H 324 V 18" fill="none" stroke="var(--text)" stroke-width="3.5" />
        ${[1, 2, 3, 4].map((k) => `<line x1="98" y1="${ys[k]}" x2="322" y2="${ys[k]}" stroke="${k === n2 || k === n1 ? 'var(--primary)' : 'var(--border)'}" stroke-width="${k === n2 || k === n1 ? 2.5 : 1.3}" stroke-dasharray="${k === n2 || k === n1 ? '' : '4 4'}" /><text x="334" y="${ys[k] + 4}" font-size="11" font-weight="700" font-family="system-ui" fill="${k === n2 || k === n1 ? 'var(--primary)' : 'var(--text-muted)'}">n=${k} (${f(k * k * E1)} eV)</text>`).join('')}
        <g color="var(--danger)" stroke="currentColor" stroke-width="3">
          <line x1="210" y1="${yTop + 4}" x2="210" y2="${yBot - 6}" marker-end="url(#af-arr)" />
        </g>
        <text x="155" y="${(yTop + yBot) / 2 + 4}" font-size="12" font-weight="700" font-family="system-ui" fill="var(--danger)">hf = ? eV</text>
        <text x="64" y="96" font-size="12" font-weight="700" font-family="system-ui" fill="var(--text-muted)" text-anchor="middle">V = ∞</text>
      `, 420, 185, '1B kuantum kuyusu enerji geçişi');
    }

    case 'halflife': {
      const { m0, th, n } = spec;
      const x0 = 54, y0 = 148, xEnd = 368, yTop = 26;
      const pts = Array.from({ length: 41 }, (_, i) => {
        const u = i / 40;
        const x = x0 + u * (xEnd - x0);
        const y = y0 - Math.pow(0.5, u * n) * (y0 - yTop);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <g stroke="var(--text-muted)" stroke-width="1.5">
          <line x1="${x0}" y1="${y0}" x2="${xEnd + 16}" y2="${y0}" marker-end="url(#af-arr)" />
          <line x1="${x0}" y1="${y0}" x2="${x0}" y2="14" marker-end="url(#af-arr)" />
        </g>
        <polyline points="${pts}" fill="none" stroke="var(--success)" stroke-width="3" />
        <circle cx="${xEnd}" cy="${y0 - Math.pow(0.5, n) * (y0 - yTop)}" r="5" fill="var(--danger)" />
        <g font-size="12" font-weight="700" font-family="system-ui">
          <text x="${x0 - 8}" y="${yTop + 4}" text-anchor="end" fill="var(--text)">${m0} g</text>
          <text x="${x0 - 8}" y="${y0 + 4}" text-anchor="end" fill="var(--text-muted)">0</text>
          <text x="${xEnd}" y="${y0 + 18}" text-anchor="middle" fill="var(--danger)">t = ${n * th} gün (${n} T½)</text>
          <text x="230" y="42" fill="var(--success)">T₁/₂ = ${th} gün</text>
        </g>
      `, 420, 185, 'Radyoaktif yarı ömür bozunma eğrisi');
    }

    case 'kepler': {
      const { a } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="#0d1326" />
        <ellipse cx="210" cy="94" rx="145" ry="64" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-dasharray="5 4" />
        <line x1="65" y1="94" x2="210" y2="94" stroke="#74c0fc" stroke-width="2" />
        <circle cx="152" cy="94" r="14" fill="#fcc419" />
        <circle cx="332" cy="60" r="7" fill="#38bdf8" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="152" y="126" fill="#ffd43b">Güneş</text>
          <text x="122" y="84" fill="#74c0fc">a = ${a} AU</text>
          <text x="332" y="46" fill="#e2e8f0">T = ? yıl</text>
        </g>
      `, 420, 185, 'Kepler eliptik yörüngesi');
    }

    case 'mirror-ray': {
      const { fVal, doVal } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="20" y1="104" x2="395" y2="104" stroke="var(--border)" stroke-width="1.5" />
        <path d="M 328 24 Q 354 104 328 180" fill="none" stroke="var(--primary)" stroke-width="4" />
        <circle cx="242" cy="104" r="4.5" fill="var(--danger)" />
        <g color="var(--primary)" stroke="currentColor" stroke-width="3">
          <line x1="110" y1="104" x2="110" y2="52" marker-end="url(#af-arr)" />
        </g>
        <path d="M 110 52 H 338 L 195 152" fill="none" stroke="#f59f00" stroke-width="1.8" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="110" y="42" fill="var(--primary)">Cisim</text>
          <text x="242" y="122" fill="var(--danger)">F (f = ${fVal} cm)</text>
          <text x="224" y="166" fill="var(--text-muted)">dₒ = ${doVal} cm  ·  dᵢ = ?</text>
        </g>
      `, 420, 185, 'Çukur ayna ışın diyagramı');
    }

    case 'lens-ray': {
      const { fVal, doVal, ho } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <line x1="18" y1="98" x2="402" y2="98" stroke="var(--border)" stroke-width="1.5" />
        <path d="M 210 22 Q 226 98 210 174 Q 194 98 210 22 Z" fill="var(--primary)" opacity="0.22" stroke="var(--primary)" stroke-width="2.5" />
        <circle cx="145" cy="98" r="4" fill="var(--danger)" />
        <circle cx="275" cy="98" r="4" fill="var(--danger)" />
        <g color="var(--primary)" stroke="currentColor" stroke-width="3">
          <line x1="92" y1="98" x2="92" y2="52" marker-end="url(#af-arr)" />
        </g>
        <path d="M 92 52 H 210 L 348 150" fill="none" stroke="#f59f00" stroke-width="1.8" />
        <line x1="92" y1="52" x2="348" y2="152" stroke="#20c997" stroke-width="1.6" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="92" y="42" fill="var(--primary)">hₒ = ${ho} cm</text>
          <text x="145" y="116" fill="var(--danger)">F</text>
          <text x="275" y="116" fill="var(--danger)">F’ (${fVal} cm)</text>
          <text x="210" y="176" fill="var(--text-muted)">dₒ = ${doVal} cm  ·  |hᵢ| = ?</text>
        </g>
      `, 420, 185, 'İnce kenarlı mercek diyagramı');
    }

    case 'capacitor': {
      const { Cmf, V } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="84" y="44" width="252" height="96" fill="none" stroke="var(--text)" stroke-width="2.4" />
        <rect x="68" y="74" width="32" height="36" fill="var(--bg)" />
        <line x1="72" y1="84" x2="96" y2="84" stroke="var(--danger)" stroke-width="3.5" />
        <line x1="78" y1="98" x2="90" y2="98" stroke="var(--text)" stroke-width="5" />
        <rect x="320" y="68" width="32" height="48" fill="var(--bg)" />
        <line x1="316" y1="82" x2="356" y2="82" stroke="var(--primary)" stroke-width="4.5" />
        <line x1="316" y1="100" x2="356" y2="100" stroke="var(--primary)" stroke-width="4.5" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="46" y="96" fill="var(--danger)">${V} V</text>
          <text x="380" y="96" fill="var(--primary)">${Cmf} mF</text>
          <text x="210" y="166" fill="var(--text-muted)">Depolanan enerji E = ½CV² = ?</text>
        </g>
      `, 420, 185, 'Sığaç devresi şeması');
    }

    case 'transformer': {
      const { N1, N2, V1 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="135" y="42" width="150" height="100" fill="none" stroke="var(--text-muted)" stroke-width="14" rx="4" />
        <g stroke="var(--primary)" stroke-width="3.2">
          ${[56, 74, 92, 110, 128].map((y) => `<line x1="122" y1="${y}" x2="148" y2="${y}" />`).join('')}
        </g>
        <g stroke="var(--danger)" stroke-width="3.2">
          ${[52, 66, 80, 94, 108, 122, 134].map((y) => `<line x1="272" y1="${y}" x2="298" y2="${y}" />`).join('')}
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="68" y="88" fill="var(--primary)">V₁ = ${V1} V</text>
          <text x="68" y="106" fill="var(--text-muted)">N₁ = ${N1}</text>
          <text x="352" y="88" fill="var(--danger)">V₂ = ?</text>
          <text x="352" y="106" fill="var(--text-muted)">N₂ = ${N2}</text>
          <text x="210" y="168" fill="var(--text-muted)">İdeal AC Transformatör</text>
        </g>
      `, 420, 185, 'İdeal AC transformatör şeması');
    }

    case 'bandgap': {
      const { Eg } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="76" y="20" width="268" height="44" rx="6" fill="var(--primary)" opacity="0.18" stroke="var(--primary)" stroke-width="2" />
        <rect x="76" y="122" width="268" height="44" rx="6" fill="var(--success)" opacity="0.2" stroke="var(--success)" stroke-width="2" />
        <g color="var(--danger)" stroke="currentColor" stroke-width="2.5">
          <line x1="210" y1="68" x2="210" y2="116" marker-end="url(#af-arr)" />
        </g>
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="210" y="46" fill="var(--primary)">İletim Bandı (e⁻)</text>
          <text x="210" y="148" fill="var(--success)">Valans Bandı (oyuk +)</text>
          <text x="296" y="96" fill="var(--danger)">E_g = ${f(Eg)} eV → λ = ? nm</text>
        </g>
      `, 420, 185, 'Yarı iletken enerji bant aralığı ve LED geçişi');
    }

    case 'quarks': {
      const { qList, title } = spec;
      const cols = ['#e03131', '#2b8a3e', '#1971c2'];
      const pts = qList.length === 2 ? [[168, 92], [252, 92]] : [[210, 56], [168, 120], [252, 120]];
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <circle cx="210" cy="92" r="68" fill="var(--primary)" opacity="0.1" stroke="var(--primary)" stroke-width="2" stroke-dasharray="6 4" />
        ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="20" fill="${cols[i % 3]}" /><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="800" font-family="system-ui">${qList[i]}</text>`).join('')}
        <text x="210" y="176" text-anchor="middle" fill="var(--text-muted)" font-size="12" font-weight="700" font-family="system-ui">${title} · Toplam yük Q = ?</text>
      `, 420, 185, 'Hadron kuark bileşimi diyagramı');
    }

    case 'density-mix': {
      const { d1, v1, d2, v2 } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="34" y="64" width="74" height="72" rx="6" fill="#1971c2" opacity="0.28" stroke="#1971c2" stroke-width="2.2" />
        <rect x="134" y="64" width="74" height="72" rx="6" fill="#e8590c" opacity="0.28" stroke="#e8590c" stroke-width="2.2" />
        <rect x="276" y="42" width="102" height="94" rx="8" fill="#7048e8" opacity="0.22" stroke="#7048e8" stroke-width="2.4" />
        <g color="var(--text-muted)" stroke="currentColor" stroke-width="2.5">
          <line x1="222" y1="100" x2="262" y2="100" marker-end="url(#af-arr)" />
        </g>
        <g font-size="11.5" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="71" y="96" fill="#1971c2">d₁ = ${d1}</text>
          <text x="71" y="114" fill="var(--text-muted)">V₁ = ${v1} cm³</text>
          <text x="121" y="106" fill="var(--text)" font-size="18">+</text>
          <text x="171" y="96" fill="#e8590c">d₂ = ${d2}</text>
          <text x="171" y="114" fill="var(--text-muted)">V₂ = ${v2} cm³</text>
          <text x="327" y="88" fill="#7048e8">Karışım</text>
          <text x="327" y="108" fill="var(--text)">d_kar = ?</text>
          <text x="210" y="166" fill="var(--text-muted)">Türdeş Sıvı Karışımı (d_kar = m_top / V_top)</text>
        </g>
      `, 420, 185, 'Sıvı karışımı özkütle diyagramı');
    }

    case 'phase-curve': {
      const { m, Tson } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <g stroke="var(--text-muted)" stroke-width="1.5">
          <line x1="58" y1="146" x2="386" y2="146" marker-end="url(#af-arr)" />
          <line x1="58" y1="146" x2="58" y2="18" marker-end="url(#af-arr)" />
        </g>
        <polyline points="58,122 214,122 350,42" fill="none" stroke="var(--danger)" stroke-width="3.2" stroke-linejoin="round" />
        <line x1="214" y1="122" x2="214" y2="146" stroke="var(--border)" stroke-dasharray="4 4" />
        <line x1="58" y1="42" x2="350" y2="42" stroke="var(--border)" stroke-dasharray="4 4" />
        <circle cx="58" cy="122" r="4" fill="var(--primary)" />
        <circle cx="214" cy="122" r="4.5" fill="var(--danger)" />
        <circle cx="350" cy="42" r="4.5" fill="var(--danger)" />
        <g font-size="11.5" font-weight="700" font-family="system-ui">
          <text x="50" y="126" text-anchor="end" fill="var(--text)">0 °C</text>
          <text x="50" y="46" text-anchor="end" fill="var(--danger)">${Tson} °C</text>
          <text x="136" y="112" text-anchor="middle" fill="var(--primary)">Erime (Q₁ = mLₑ)</text>
          <text x="292" y="96" text-anchor="middle" fill="var(--accent)">Isınma (Q₂ = mcΔT)</text>
          <text x="210" y="168" text-anchor="middle" fill="var(--text-muted)">m = ${m} g buz → ${Tson} °C su · Q_top = ?</text>
        </g>
      `, 420, 185, 'Hâl değişimi ve ısınma grafiği');
    }

    case 'young-slit': {
      const { L, lam, d } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="#0d1326" />
        <g stroke="#e03131" stroke-width="2">
          <line x1="26" y1="74" x2="108" y2="74" />
          <line x1="26" y1="110" x2="108" y2="110" />
        </g>
        <g stroke="#cbd5e1" stroke-width="5">
          <line x1="114" y1="24" x2="114" y2="66" />
          <line x1="114" y1="82" x2="114" y2="102" />
          <line x1="114" y1="118" x2="114" y2="160" />
        </g>
        <g stroke="#ff6b6b" stroke-width="1.4" opacity="0.65">
          <line x1="116" y1="74" x2="340" y2="50" />
          <line x1="116" y1="110" x2="340" y2="50" />
          <line x1="116" y1="74" x2="340" y2="92" />
          <line x1="116" y1="110" x2="340" y2="92" />
        </g>
        <rect x="340" y="22" width="10" height="140" fill="#1e293b" stroke="#64748b" />
        ${[36, 64, 92, 120, 148].map((y) => `<rect x="341" y="${y - 6}" width="8" height="12" rx="2" fill="#ff8787" />`).join('')}
        <g font-size="11.5" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="64" y="56" fill="#ff8787">λ = ${lam} nm</text>
          <text x="90" y="96" fill="#74c0fc">d=${f(d)}</text>
          <text x="228" y="156" fill="#cbd5e1">← L = ${f(L)} m →</text>
          <text x="382" y="82" fill="#ffd43b">Δx = ?</text>
        </g>
      `, 420, 185, 'Young çift yarık girişim şeması');
    }

    case 'blackhole': {
      const { M } = spec;
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="#0b1020" />
        <g stroke="rgba(116,192,252,0.28)" stroke-width="1" fill="none">
          <path d="M 30 40 Q 210 66 390 40" />
          <path d="M 30 145 Q 210 119 390 145" />
          <path d="M 110 18 Q 145 92 110 167" />
          <path d="M 310 18 Q 275 92 310 167" />
        </g>
        <circle cx="210" cy="92" r="46" fill="none" stroke="#ff922b" stroke-width="3" opacity="0.65" />
        <circle cx="210" cy="92" r="32" fill="#000" stroke="#ffd43b" stroke-width="2.4" />
        <line x1="210" y1="92" x2="242" y2="92" stroke="#74c0fc" stroke-width="2" />
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="210" y="28" fill="#ffd43b">Kara Delik · M = ${M} M☉</text>
          <text x="284" y="96" fill="#74c0fc">R_s = ? km</text>
          <text x="210" y="170" fill="#cbd5e1">Olay Ufku: R_s = 2GM / c²</text>
        </g>
      `, 420, 185, 'Kara delik Schwarzschild olay ufku diyagramı');
    }

    case 'entropy-box': {
      const { N, nL } = spec;
      const nR = N - nL;
      const lDots = Array.from({ length: nL }, (_, i) => `<circle cx="${82 + (i % 2) * 58}" cy="${64 + Math.floor(i / 2) * 34}" r="8" fill="#1971c2" />`).join('');
      const rDots = Array.from({ length: nR }, (_, i) => `<circle cx="${254 + (i % 2) * 58}" cy="${64 + Math.floor(i / 2) * 34}" r="8" fill="#e8590c" />`).join('');
      return svgWrap(`
        <rect x="0" y="0" width="420" height="185" rx="12" fill="var(--bg)" />
        <rect x="44" y="34" width="332" height="114" rx="8" fill="var(--surface)" stroke="var(--text)" stroke-width="2.4" />
        <line x1="210" y1="34" x2="210" y2="148" stroke="var(--primary)" stroke-width="2.5" stroke-dasharray="6 4" />
        ${lDots}${rDots}
        <g font-size="12" font-weight="700" font-family="system-ui" text-anchor="middle">
          <text x="127" y="24" fill="#1971c2">Sol Oda: N_L = ${nL}</text>
          <text x="293" y="24" fill="#e8590c">Sağ Oda: N_R = ${nR}</text>
          <text x="210" y="170" fill="var(--text-muted)">Toplam N = ${N} molekül · Mikro-durum Ω = ?</text>
        </g>
      `, 420, 185, 'İki bölmeli Boltzmann entropi kutusu');
    }
  }
}
