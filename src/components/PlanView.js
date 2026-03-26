/**
 * PlanView.js: SVG-based visualization with aggressive label collision protection and unit display.
 */
export function renderPlanView(walls, results, container) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const padding = 60;

  let minX = 0, maxX = 60, minY = -5, maxY = 35;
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
  const ty = (y) => height - (padding + (y - minY) * scale);

  let svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" style="background: #000;">
      <defs>
        <pattern id="grid" width="${scale * 5}" height="${scale * 5}" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.05)" />
        </pattern>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 Z" fill="#10b981" />
        </marker>
      </defs>
      
      <rect width="100%" height="100%" fill="url(#grid)" />
  `;

  // Sort walls to handle labels in order
  const sortedWalls = [...walls].sort((a,b) => a.cx - b.cx);

  sortedWalls.forEach((wall, idx) => {
    const wallRes = results?.wallResults?.find(r => r.id === wall.id);
    const color = wallRes ? '#06b6d4' : '#94a3b8';
    
    // Position labels at different heights to avoid overlap
    // idx % 3 provides three vertical tiers
    const tiers = [-30, -60, -90];
    const yOffset = tiers[idx % 3];
    
    svg += `
      <g>
        <line x1="${tx(wall.x1)}" y1="${ty(wall.y1)}" x2="${tx(wall.x2)}" y2="${ty(wall.y2)}" 
              stroke="${color}" stroke-width="4" stroke-linecap="round" />
        
        <!-- Label Background for readability -->
        <rect x="${tx(wall.cx) - 40}" y="${ty(wall.cy) + yOffset - 12}" width="80" height="15" rx="4" fill="rgba(0,0,0,0.8)" />
        
        <text x="${tx(wall.cx)}" y="${ty(wall.cy) + yOffset}" 
              fill="${color}" font-size="0.7rem" font-weight="600" text-anchor="middle" font-family="'JetBrains Mono', monospace">
              ${wall.name} (${wall.length.toFixed(1)}')
        </text>

        ${wallRes && wallRes.total > 0 ? `
          <line x1="${tx(wall.cx)}" y1="${ty(wall.cy)}" x2="${tx(wall.cx)}" y2="${ty(wall.cy) - wallRes.total * 5}" 
                stroke="#10b981" stroke-width="2" marker-end="url(#arrow)" />
          <text x="${tx(wall.cx)}" y="${ty(wall.cy) - wallRes.total * 5 - 10}" 
                fill="#10b981" font-size="0.7rem" font-weight="800" text-anchor="middle">
                ${wallRes.total.toFixed(2)} kips
          </text>
        ` : ''}
      </g>
    `;
  });

  if (results && results.crX !== undefined) {
    const cx = tx(results.crX);
    const cy = ty(minY + (maxY - minY) / 2);
    svg += `
      <g>
        <circle cx="${cx}" cy="${cy}" r="10" fill="none" stroke="#3b82f6" stroke-width="1" stroke-dasharray="2 2" />
        <circle cx="${cx}" cy="${cy}" r="3" fill="#3b82f6" />
        <text x="${cx + 8}" y="${cy - 8}" fill="#3b82f6" font-size="0.75rem" font-weight="800">C.R.</text>
      </g>
    `;
  }

  svg += `</svg>`;
  container.innerHTML = svg;
}
