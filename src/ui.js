/**
 * UI Rendering Functions
 */

export function renderWallList(walls, container, onDelete) {
  container.innerHTML = '';
  walls.forEach((wall) => {
    const wallDiv = document.createElement('div');
    wallDiv.className = 'wall-entry';
    wallDiv.innerHTML = `
      <div class="label" style="grid-column: span 3; color: var(--text-secondary); font-size: 0.75rem;">${wall.name}</div>
      <input type="number" step="0.5" value="${wall.cx}" data-id="${wall.id}" data-prop="cx" placeholder="X">
      <input type="number" step="0.5" value="${wall.length}" data-id="${wall.id}" data-prop="length" placeholder="L">
      <input type="number" step="0.5" value="${wall.getRigidity()}" data-id="${wall.id}" data-prop="k" placeholder="k">
      <button class="secondary delete-btn" data-id="${wall.id}" style="padding: 0; background: transparent; color: #ef4444; border: none; font-size: 1.2rem;">&times;</button>
    `;
    container.appendChild(wallDiv);

    // Event listeners for inputs
    wallDiv.querySelectorAll('input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const id = e.target.dataset.id;
        const prop = e.target.dataset.prop;
        const value = parseFloat(e.target.value);
        // We'll update state in main.js
      });
    });

    wallDiv.querySelector('.delete-btn').addEventListener('click', () => {
      onDelete(wall.id);
    });
  });
}

export function renderResults(results, container) {
  if (results.error) {
    container.innerHTML = `<p style="color: #ef4444;">${results.error}</p>`;
    return;
  }

  const { wallResults, crX, eccentricity, Mt } = results;

  let html = `
    <div style="margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.9rem;">
      <div style="display: flex; justify-content: space-between;">
        <span>Center of Rigidity (X):</span>
        <span class="value" style="color: var(--accent-cyan); font-family: 'JetBrains Mono'; font-weight: 600;">${crX.toFixed(2)}'</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Eccentricity (e):</span>
        <span class="value" style="color: var(--accent-blue);">${eccentricity.toFixed(2)}'</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Torsional Moment:</span>
        <span class="value" style="color: var(--accent-neon);">${Mt.toFixed(2)} k-ft</span>
      </div>
    </div>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left;">
      <tr style="color: var(--text-secondary); border-bottom: 1px solid var(--border-color);">
        <th style="padding: 0.5rem 0;">Wall</th>
        <th style="padding: 0.5rem 0;">Direct</th>
        <th style="padding: 0.5rem 0;">Torsion</th>
        <th style="padding: 0.5rem 0;">Total</th>
      </tr>
  `;

  wallResults.forEach((res) => {
    html += `
      <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <td style="padding: 0.5rem 0; font-weight: 500;">${res.name}</td>
        <td style="padding: 0.5rem 0;">${res.direct.toFixed(2)}k</td>
        <td style="padding: 0.5rem 0; color: ${res.torsional < 0 ? '#ef4444' : '#10b981'}">${res.torsional.toFixed(2)}k</td>
        <td style="padding: 0.5rem 0; font-weight: 600; color: var(--accent-cyan);">${res.total.toFixed(2)}k</td>
      </tr>
    `;
  });

  html += `</table>`;
  container.innerHTML = html;
}
