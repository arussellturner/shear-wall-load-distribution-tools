/**
 * UI Rendering Functions for NDS SDPWS Tool
 */
import { LookupTables } from './logic/LookupTables.js';

export function renderWallList(walls, container, onDelete, onUpdate) {
  container.innerHTML = '';
  walls.forEach((wall) => {
    const wallDiv = document.createElement('div');
    wallDiv.className = 'wall-entry-card card';
    wallDiv.style.marginBottom = '1rem';
    wallDiv.style.borderLeft = '4px solid var(--accent-cyan)';
    
    wallDiv.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
        <span style="color: var(--accent-cyan); font-weight: 600;">${wall.name}</span>
        <button class="secondary delete-btn" data-id="${wall.id}" style="color: #ef4444; border: none; background: none; font-size: 1.2rem; cursor: pointer;">&times;</button>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
        <div class="wall-input-group">
          <label>X-Pos (ft)</label>
          <input type="number" step="0.1" value="${wall.cx}" data-id="${wall.id}" data-prop="cx">
        </div>
        <div class="wall-input-group">
          <label>Length (ft)</label>
          <input type="number" step="0.1" value="${wall.length}" data-id="${wall.id}" data-prop="length">
        </div>
        <div class="wall-input-group">
          <label>Height (ft)</label>
          <input type="number" step="0.1" value="${wall.height}" data-id="${wall.id}" data-prop="height">
        </div>
        <div class="wall-input-group">
          <label>Nail Spacing</label>
          <select data-id="${wall.id}" data-prop="nailSpacing">
            <option value="6" ${wall.nailSpacing === 6 ? 'selected' : ''}>6"</option>
            <option value="4" ${wall.nailSpacing === 4 ? 'selected' : ''}>4"</option>
            <option value="3" ${wall.nailSpacing === 3 ? 'selected' : ''}>3"</option>
            <option value="2" ${wall.nailSpacing === 2 ? 'selected' : ''}>2"</option>
          </select>
        </div>
        <div class="wall-input-group">
          <label>HDU Hold-Down</label>
          <select data-id="${wall.id}" data-prop="hduModel">
             ${LookupTables.holdDowns.map(h => `<option value="${h.model}" ${wall.hduModel === h.model ? 'selected' : ''}>${h.model}</option>`).join('')}
          </select>
        </div>
        <div class="wall-input-group">
          <label>Chords (Size/Qty)</label>
          <div style="display: flex; gap: 0.25rem;">
             <select data-id="${wall.id}" data-prop="chordSize" style="flex: 2;">
                ${LookupTables.chordSizes.map(s => `<option value="${s.name}" ${wall.chordSize === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
             </select>
             <input type="number" value="${wall.chordQty}" data-id="${wall.id}" data-prop="chordQty" style="flex: 1; padding: 0.5rem;">
          </div>
        </div>
      </div>
    `;
    container.appendChild(wallDiv);

    // Listeners
    wallDiv.querySelectorAll('input, select').forEach((el) => {
      el.addEventListener('change', (e) => {
        const id = parseInt(e.target.dataset.id);
        const prop = e.target.dataset.prop;
        const val = e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value;
        onUpdate(id, prop, val);
      });
    });

    wallDiv.querySelector('.delete-btn').addEventListener('click', () => onDelete(wall.id));
  });
}

export function renderResults(results, container) {
  if (results.error) {
    container.innerHTML = `<p style="color: #ef4444; font-size: 0.9rem;">Error: ${results.error}</p>`;
    return;
  }

  const { wallResults, crX, eccentricity, Mt } = results;

  container.innerHTML = `
    <div style="margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
      <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
         <span>Center of Rigidity:</span>
         <span style="color: var(--accent-cyan); font-weight: 600;">${crX.toFixed(2)}'</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
         <span>Eccentricity:</span>
         <span style="color: ${Math.abs(eccentricity) > 5 ? '#ef4444' : 'var(--accent-blue)'};">${eccentricity.toFixed(2)}'</span>
      </div>
    </div>
    <div style="overflow-x: auto;">
      <table style="width: 100%; font-size: 0.75rem; text-align: left;">
        <thead>
          <tr style="color: var(--text-secondary);">
            <th>Wall</th>
            <th>Force (k)</th>
            <th>% Total</th>
          </tr>
        </thead>
        <tbody>
          ${wallResults.map(w => `
            <tr>
              <td>${w.name}</td>
              <td style="color: var(--accent-cyan); font-weight: 600;">${w.total.toFixed(2)}</td>
              <td>${((w.total / 10) * 10).toFixed(0)}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function renderLookupManager(container) {
   container.innerHTML = `
     <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
        <section>
          <h3 style="color: var(--accent-cyan); margin-bottom: 1rem;">Lumber Species (E Value)</h3>
          <table style="width: 100%; border: 1px solid var(--border-color);">
            <tr style="color: var(--text-secondary);"><th>Species</th><th>E (psi)</th></tr>
            ${LookupTables.species.map(s => `<tr><td>${s.name}</td><td><input type="number" value="${s.E}" style="background: none; border: none; padding: 0.25rem;"></td></tr>`).join('')}
          </table>
        </section>
        <section>
          <h3 style="color: var(--accent-blue); margin-bottom: 1rem;">Hold-Downs (Delta_a)</h3>
          <table style="width: 100%; border: 1px solid var(--border-color);">
            <tr style="color: var(--text-secondary);"><th>Model</th><th>Δa (in)</th></tr>
            ${LookupTables.holdDowns.map(h => `<tr><td>${h.model}</td><td><input type="number" step="0.001" value="${h.deltaA}" style="background: none; border: none;"></td></tr>`).join('')}
          </table>
        </section>
        <section style="grid-column: span 2;">
          <h3 style="color: var(--accent-neon); margin-bottom: 1rem;">Shear Panels (Ga values - SDPWS Table 4.3A)</h3>
          <table style="width: 100%; border: 1px solid var(--border-color);">
            <tr style="color: var(--text-secondary);"><th>Thick</th><th>Nail</th><th>Spacing</th><th>Ga (k/in)</th></tr>
            ${LookupTables.gaValues.map(g => `<tr><td>${g.thickness}</td><td>${g.nailSize}</td><td>${g.spacing}"</td><td><input type="number" value="${g.Ga}" style="background: none; border: none;"></td></tr>`).join('')}
          </table>
        </section>
     </div>
   `;
}
