/**
 * PlanView.js: SVG-based interactive visualization of the shear wall plan.
 */
export function renderPlanView(walls, results, container) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const padding = 60;

  // Find bounds for scaling
  let minX = -10, maxX = 50, minY = -10, maxY = 50;
  if (walls.length > 0) {
    minX = Math.min(...walls.flatMap(w => [w.x1, w.x2])) - 5;
    maxX = Math.max(...walls.flatMap(w => [w.x1, w.x2])) + 5;
    minY = Math.min(...walls.flatMap(w => [w.y1, w.y2])) - 5;
    maxY = Math.max(...walls.flatMap(w => [w.y1, w.y2])) + 5;
  }

  const scaleX = (width - 2 * padding) / (maxX - minX);
  const scaleY = (height - 2 * padding) / (maxY - minY);
  const scale = Math.min(scaleX, scaleY);

  const tx = (x) => padding + (x - minX) * scale;
  const ty = (y) => height - (padding + (y - minY) * scale); // Invert Y for plan view

  let svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <!-- Grid -->
      <defs>
        <pattern id="grid" width="${scale * 5}" height="${scale * 5}" patternUnits="userSpaceOnUse">
          <path d="M ${scale * 5} 0 L 0 0 0 ${scale * 5}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />

      <!-- Walls -->
  `;

  walls.forEach((wall) => {
    const wallRes = results?.wallResults?.find(r => r.id === wall.id);
    const color = wallRes ? 'var(--accent-cyan)' : 'var(--text-secondary)';
    const strokeWidth = 4;
    
    svg += `
      <g class="wall-group" style="cursor: pointer;">
        <line x1="${tx(wall.x1)}" y1="${ty(wall.y1)}" x2="${tx(wall.x2)}" y2="${ty(wall.y2)}" 
              stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" />
        <text x="${tx(wall.cx)}" y="${ty(wall.cy) - 10}" fill="${color}" font-size="0.7rem" text-anchor="middle" font-family="JetBrains Mono">${wall.name}</text>
        ${wallRes ? `
          <!-- Force Vector -->
          <line x1="${tx(wall.cx)}" y1="${ty(wall.cy)}" x2="${tx(wall.cx)}" y2="${ty(wall.cy) - wallRes.total * 5}" 
                stroke="var(--accent-neon)" stroke-width="2" marker-end="url(#arrow)" />
          <text x="${tx(wall.cx)}" y="${ty(wall.cy) - wallRes.total * 5 - 5}" fill="var(--accent-neon)" font-size="0.65rem" text-anchor="middle">${wallRes.total.toFixed(1)}k</text>
        ` : ''}
      </g>
    `;
  });

  // Center of Rigidity (CR) Marker
  if (results && results.crX !== undefined) {
    svg += `
      <circle cx="${tx(results.crX)}" cy="${height / 2}" r="6" fill="none" stroke="var(--accent-blue)" stroke-width="2" />
      <line x1="${tx(results.crX) - 10}" y1="${height / 2}" x2="${tx(results.crX) + 10}" y2="${height / 2}" stroke="var(--accent-blue)" stroke-width="1" />
      <line x1="${tx(results.crX)}" y1="${height / 2 - 10}" x2="${tx(results.crX)}" y2="${height / 2 + 10}" stroke="var(--accent-blue)" stroke-width="1" />
      <text x="${tx(results.crX) + 12}" y="${height / 2 + 5}" fill="var(--accent-blue)" font-size="0.75rem" font-weight="600">CR</text>
    `;
  }

  svg += `
    <defs>
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
        <path d="M0,0 L10,5 L0,10 Z" fill="var(--accent-neon)" />
      </marker>
    </defs>
    </svg>
  `;

  container.innerHTML = svg;
}
