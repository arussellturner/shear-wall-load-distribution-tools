/**
 * PlanView.js – SVG plan view with true aspect-ratio preservation.
 *
 * A single pixels-per-foot scale is derived from whichever axis is more
 * constrained (horizontal or vertical), then applied to BOTH axes so that
 * a 10 ft × 10 ft wall always renders as a perfect square regardless of the
 * container's proportions.
 */
export function renderPlanView(walls, results, container) {
  const W = container.clientWidth  || 800;
  const H = container.clientHeight || 400;

  // ── margins for labels / callouts ─────────────────────────────────────────
  const PAD_L = 40;   // left
  const PAD_R = 80;   // right  (height callout lives here)
  const PAD_T = 60;   // top    (shear-force arrows)
  const PAD_B = 70;   // bottom (length dimension callouts)

  const drawW = W - PAD_L - PAD_R;   // pixels available for drawing
  const drawH = H - PAD_T - PAD_B;

  // ── world-space bounds ────────────────────────────────────────────────────
  const vertWalls = walls.filter(w => w.isVertical);

  let worldXmin = 0, worldXmax = 60;
  if (vertWalls.length > 0) {
    // include the full footprint of each pier (cx ± length/2)
    worldXmin = Math.min(...vertWalls.map(w => w.cx - w.length / 2)) - 4;
    worldXmax = Math.max(...vertWalls.map(w => w.cx + w.length / 2)) + 4;
  }

  const worldW    = worldXmax - worldXmin;                    // ft horizontal
  const wallH_ft  = vertWalls.length > 0
    ? Math.max(...vertWalls.map(w => w.height))
    : 10;                                                     // ft vertical

  // Add a small vertical margin in world space so the rect isn't flush
  const worldH = wallH_ft * 1.05;

  // ── SINGLE unified scale ──────────────────────────────────────────────────
  // Choose the scale that fits the tighter axis; use it for BOTH X and Y.
  const scaleX = drawW / worldW;
  const scaleY = drawH / worldH;
  const scale  = Math.min(scaleX, scaleY);   // ← one number for everything

  // ── coordinate transforms ─────────────────────────────────────────────────
  // Centre the drawing inside the available area
  const usedW  = worldW   * scale;
  const usedH  = wallH_ft * scale;
  const offX   = PAD_L + (drawW - usedW) / 2;   // horizontal centering offset
  const offY   = PAD_T + (drawH - usedH) / 2;   // vertical  centering offset

  // world X → SVG x
  const sx = xFt => offX + (xFt - worldXmin) * scale;
  // wall top / bottom in SVG
  const wallTop    = offY;
  const wallBottom = offY + wallH_ft * scale;
  const wallMidY   = (wallTop + wallBottom) / 2;

  // ── colours ───────────────────────────────────────────────────────────────
  const CYAN  = '#06b6d4';
  const NEON  = '#10b981';
  const BLUE  = '#3b82f6';
  const DIM   = '#94a3b8';
  const BG    = 'rgba(0,0,0,0.75)';

  // ── SVG helpers ───────────────────────────────────────────────────────────
  const tick   = (x1, y1, x2, y2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${DIM}" stroke-width="1"/>`;
  const dline  = (x1, y, x2) =>
    `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${DIM}" stroke-width="1" stroke-dasharray="3 2"/>`;
  const txt    = (x, y, t, anchor='middle', fill=DIM, size='0.7rem') =>
    `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}"
       font-family="'JetBrains Mono',monospace" font-weight="600">${t}</text>`;
  const pill   = (x, y, w=70, h=16) =>
    `<rect x="${x - w/2}" y="${y - h + 3}" width="${w}" height="${h}" rx="3" fill="${BG}"/>`;

  // ── build SVG ─────────────────────────────────────────────────────────────
  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"
    xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.04)"/>
      </pattern>
      <marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill="${NEON}"/>
      </marker>
    </defs>
    <rect width="100%" height="100%" fill="url(#dots)"/>`;

  // ── height callout (right side) ───────────────────────────────────────────
  if (vertWalls.length > 0) {
    const hrX = W - PAD_R + 18;
    svg += `
      ${tick(hrX - 5, wallTop,    hrX + 5, wallTop)}
      ${tick(hrX - 5, wallBottom, hrX + 5, wallBottom)}
      <line x1="${hrX}" y1="${wallTop}" x2="${hrX}" y2="${wallBottom}"
            stroke="${DIM}" stroke-width="1.5"/>
      ${txt(hrX + 16, wallMidY + 5, `h = ${wallH_ft}'`, 'start', CYAN, '0.75rem')}`;
  }

  // Sort walls left-to-right for tier cycling
  const sorted = [...vertWalls].sort((a, b) => a.cx - b.cx);
  const tiers  = [-44, -24, -4];  // y-offsets relative to wallTop for label tiers

  sorted.forEach((wall, idx) => {
    const wallRes = results?.wallResults?.find(r => r.id === wall.id);
    const cx      = sx(wall.cx);
    const halfPx  = (wall.length / 2) * scale;   // ← SAME scale as height
    const leftX   = cx - halfPx;
    const rightX  = cx + halfPx;
    const pxH     = wall.height * scale;          // pixel height of THIS wall
    const wTop    = offY + (wallH_ft - wall.height) * scale * 0.5; // centre if walls differ
    const wBot    = wTop + pxH;

    // ── pier rectangle ───────────────────────────────────────────────────
    svg += `
      <rect x="${leftX}" y="${wTop}" width="${rightX - leftX}" height="${wBot - wTop}"
            fill="rgba(6,182,212,0.08)" stroke="${CYAN}" stroke-width="2" rx="2"/>`;

    // ── shear-force arrow + label (above, tiered) ────────────────────────
    const tierY = wallTop + tiers[idx % 3];
    if (wallRes && wallRes.total > 0) {
      const kips     = wallRes.total.toFixed(2);
      const arrowLen = Math.min(wallRes.total * 10, halfPx * 0.8);
      const arrowY   = tierY - 6;
      svg += `
        <line x1="${cx + arrowLen + 4}" y1="${arrowY}" x2="${cx + 4}" y2="${arrowY}"
              stroke="${NEON}" stroke-width="2" marker-end="url(#arr)"/>
        ${pill(cx + arrowLen / 2 + 4, arrowY - 2, 84, 16)}
        ${txt(cx + arrowLen / 2 + 4, arrowY - 4, `V = ${kips} k`, 'middle', NEON, '0.68rem')}`;
    }

    // Wall name
    svg += `
      ${pill(cx, wTop + 15, 70, 16)}
      ${txt(cx, wTop + 15, wall.name, 'middle', CYAN, '0.72rem')}`;

    // ── length dimension callout (below pier) ────────────────────────────
    const dimY = wBot + 28;
    svg += `
      ${tick(leftX,  wBot + 4, leftX,  wBot + 22)}
      ${tick(rightX, wBot + 4, rightX, wBot + 22)}
      ${dline(leftX, dimY,     rightX)}
      ${pill(cx, dimY, 72, 16)}
      ${txt(cx, dimY - 2, `b = ${wall.length}'`, 'middle', DIM, '0.7rem')}`;

    // unit shear below
    if (wallRes?.v_actual_plf !== undefined) {
      const col = wallRes.v_actual_plf > (wallRes.allowableV || 0) ? '#ef4444' : NEON;
      svg += txt(cx, dimY + 18, `v = ${wallRes.v_actual_plf.toFixed(0)} plf`, 'middle', col, '0.65rem');
    }
  });

  // ── Center of Rigidity ────────────────────────────────────────────────────
  if (results?.crX !== undefined) {
    const crSvgX = sx(results.crX);
    svg += `
      <circle cx="${crSvgX}" cy="${wallMidY}" r="9" fill="none"
              stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <circle cx="${crSvgX}" cy="${wallMidY}" r="3" fill="${BLUE}"/>
      ${pill(crSvgX, wallMidY - 15, 36, 14)}
      ${txt(crSvgX, wallMidY - 17, 'C.R.', 'middle', BLUE, '0.7rem')}`;
  }

  svg += `</svg>`;
  container.innerHTML = svg;
}
