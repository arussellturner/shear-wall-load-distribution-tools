/**
 * PlanView.js: SVG-based interactive visualization of the shear wall plan with overlapping protection.
 */
export function renderPlanView(walls, results, container) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const padding = 100; // Increased padding for better visibility

  // Find bounds for scaling
  let minX = 0, maxX = 60, minY = -5, maxY = 35;
  if (walls.length > 0) {
    minX = Math.min(...walls.flatMap(w => [w.x1, w.x2])) - 10;
    maxX = Math.max(...walls.flatMap(w => [w.x1, w.x2])) + 10;
    minY = Math.min(...walls.flatMap(w => [w.y1, w.y2])) - 10;
    maxY = Math.max(...walls.flatMap(w => [w.y1, w.y2])) + 10;
  }

  const scaleX = (width - 2 * padding) / (maxX - minX);
  const scaleY = (height - 2 * padding) / (maxY - minY);
  const scale = Math.min(scaleX, scaleY);

  const tx = (x) => padding + (x - minX) * scale;
  const ty = (y) => height - (padding + (y - minY) * scale);

  let svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" width="${scale * 5}" height="${scale * 5}" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1.5" fill="rgba(255,255,255,0.08)" />
        </pattern>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 Z" fill="var(--accent-neon)" />
        </marker>
        <marker id="arrow-blue" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 Z" fill="var(--accent-blue)" />
        </marker>
      </defs>
      
      <rect width="100%" height="100%" fill="url(#grid)" />

      <!-- X and Y axis lines -->
      <line x1="${tx(minX)}" y1="${ty(0)}" x2="${tx(maxX)}" y2="${ty(0)}" stroke="var(--border-color)" stroke-width="1" />
      <line x1="${tx(0)}" y1="${ty(minY)}" x2="${tx(0)}" y2="${ty(maxY)}" stroke="var(--border-color)" stroke-width="1" />
  `;

  walls.forEach((wall, idx) => {
    const wallRes = results?.wallResults?.find(r => r.id === wall.id);
    const color = wallRes ? 'var(--accent-cyan)' : 'var(--text-secondary)';
    
    // Label overlap protection: Alternate Y-offset for labels if walls are close
    const labelYOffset = (idx % 2 === 0) ? -20 : -40;
    
    svg += `
      <g>
        <!-- Wall Line -->
        <line x1="${tx(wall.x1)}" y1="${ty(wall.y1)}" x2="${tx(wall.x2)}" y2="${ty(wall.y2)}" 
              stroke="${color}" stroke-width="5" stroke-linecap="round" filter="url(#glow)" />
        
        <!-- Wall Label -->
        <text x="${tx(wall.cx)}" y="${ty(wall.cy) + labelYOffset}" 
              fill="${color}" font-size="0.8rem" font-weight="600" text-anchor="middle" font-family="JetBrains Mono">
              ${wall.name} (L=${wall.length}')
        </text>

        ${wallRes && wallRes.total > 0 ? `
          <!-- Force Vector -->
          <line x1="${tx(wall.cx)}" y1="${ty(wall.cy)}" x2="${tx(wall.cx)}" y2="${ty(wall.cy) - wallRes.total * 6}" 
                stroke="var(--accent-neon)" stroke-width="3" marker-end="url(#arrow)" />
          <rect x="${tx(wall.cx) - 15}" y="${ty(wall.cy) - wallRes.total * 6 - 20}" width="30" height="15" rx="3" fill="rgba(0,0,0,0.6)" />
          <text x="${tx(wall.cx)}" y="${ty(wall.cy) - wallRes.total * 6 - 10}" 
                fill="var(--accent-neon)" font-size="0.75rem" font-weight="700" text-anchor="middle">
                ${wallRes.total.toFixed(2)}k
          </text>
        ` : ''}
      </g>
    `;
  });

  // Center of Rigidity (CR) Marker
  if (results && results.crX !== undefined) {
    const cx = tx(results.crX);
    const cy = ty(minY + (maxY - minY) / 2); // Center vertical
    svg += `
      <g>
        <circle cx="${cx}" cy="${cy}" r="15" fill="none" stroke="var(--accent-blue)" stroke-width="1" stroke-dasharray="2 2" />
        <circle cx="${cx}" cy="${cy}" r="4" fill="var(--accent-blue)" />
        <line x1="${cx - 20}" y1="${cy}" x2="${cx + 20}" y2="${cy}" stroke="var(--accent-blue)" stroke-width="1" />
        <line x1="${cx}" y1="${cy - 20}" x2="${cx}" y2="${cy + 20}" stroke="var(--accent-blue)" stroke-width="1" />
        <text x="${cx + 10}" y="${cy - 10}" fill="var(--accent-blue)" font-size="0.8rem" font-weight="800">C.R.</text>
      </g>
    `;
  }

  // Applied Load Vector
  if (results && !results.error) {
    const V_total = results.vTotal || 10; // Magnitude
    const x_load = results.xLoad || tx(results.crX); // Location
    // Placeholder for load visualization if needed
  }

  svg += `</svg>`;
  container.innerHTML = svg;
}
