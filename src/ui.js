/**
 * UI Rendering Functions for NDS SDPWS Tool with Units and Optimization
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
          <label>Nailing o.c. (in)</label>
          <select data-id="${wall.id}" data-prop="nailSpacing">
             <option value="6" ${wall.nailSpacing === 6 ? 'selected' : ''}>6"</option>
             <option value="4" ${wall.nailSpacing === 4 ? 'selected' : ''}>4"</option>
             <option value="3" ${wall.nailSpacing === 3 ? 'selected' : ''}>3"</option>
             <option value="2" ${wall.nailSpacing === 2 ? 'selected' : ''}>2"</option>
          </select>
        </div>
        <div class="wall-input-group">
          <label>Hold-Down</label>
          <select data-id="${wall.id}" data-prop="hduModel">
             ${LookupTables.holdDowns.map(h => `<option value="${h.model}" ${wall.hduModel === h.model ? 'selected' : ''}>${h.model}</option>`).join('')}
          </select>
        </div>
        <div class="wall-input-group">
          <label>Chord Qty/Size</label>
          <div style="display: flex; gap: 0.25rem;">
             <input type="number" value="${wall.chordQty}" data-id="${wall.id}" data-prop="chordQty" style="flex: 1; padding: 0.5rem;">
             <select data-id="${wall.id}" data-prop="chordSize" style="flex: 2;">
                ${LookupTables.chordSizes.map(s => `<option value="${s.name}" ${wall.chordSize === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
             </select>
          </div>
        </div>
      </div>
    `;
    container.appendChild(wallDiv);

    wallDiv.querySelectorAll('input, select').forEach((el) => {
      const eventType = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(eventType, (e) => {
        const id = parseInt(e.target.dataset.id);
        const prop = e.target.dataset.prop;
        let val = e.target.value;
        
        // Robust numeric conversion for structural parameters
        if (['nailSpacing', 'chordQty', 'height', 'cx', 'length'].includes(prop)) {
            val = parseFloat(val);
        }
        
        if (!isNaN(val) || el.tagName === 'SELECT') {
            onUpdate(id, prop, val);
        }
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
         <span style="color: var(--accent-cyan); font-weight: 600;">${crX.toFixed(2)} ft</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
         <span>Eccentricity (e):</span>
         <span style="color: var(--accent-blue);">${eccentricity.toFixed(2)} ft</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
         <span>Moment (Mt):</span>
         <span style="color: var(--accent-neon);">${Mt.toFixed(1)} k-ft</span>
      </div>
    </div>
    
    <div style="overflow-x: auto;">
      <table style="width: 100%; font-size: 0.75rem; text-align: left; border-collapse: collapse;">
        <thead>
          <tr style="color: var(--text-secondary); border-bottom: 1px solid var(--border-color);">
            <th style="padding: 0.4rem 0.2rem;">Pier</th>
            <th style="padding: 0.4rem 0.2rem;">Shear (k)</th>
            <th style="padding: 0.4rem 0.2rem;">Actual (plf)</th>
            <th style="padding: 0.4rem 0.2rem;">HDU Sugg</th>
          </tr>
        </thead>
        <tbody>
          ${wallResults.map(w => `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
              <td style="padding: 0.5rem 0.2rem; font-weight: 600;">${w.name}</td>
              <td style="padding: 0.5rem 0.2rem; color: var(--accent-cyan);">${w.total?.toFixed(2) || 0} kips</td>
              <td style="padding: 0.5rem 0.2rem; color: ${w.v_actual_plf > (w.allowableV || 0) ? '#ef4444' : 'var(--accent-neon)'};">
                 ${w.v_actual_plf?.toFixed(0) || 0} plf<br/>
                 <small style="opacity: 0.7;">(Suggest: ${w.optimalSpacing || 6}")</small>
              </td>
              <td style="padding: 0.5rem 0.2rem;">
                 ${w.suggestedHDU || 'None'}<br/>
                 <small style="opacity: 0.7;">(${w.uplift?.toFixed(0) || 0} lbs)</small>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}
