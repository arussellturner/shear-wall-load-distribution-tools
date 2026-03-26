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
      <div style="margin-bottom: 0.75rem;">
        <span style="color: var(--accent-cyan); font-weight: 600; font-size: 0.9rem;">${wall.name}</span>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
        <div class="wall-input-group">
          <label>b — Length (ft)</label>
          <input type="number" step="0.1" value="${wall.b}" data-id="${wall.id}" data-prop="b">
        </div>
        <div class="wall-input-group">
          <label>h — Height (ft)</label>
          <input type="number" step="0.1" value="${wall.h}" data-id="${wall.id}" data-prop="h">
        </div>
        <div class="wall-input-group">
          <label>X-Position (ft)</label>
          <input type="number" step="0.1" value="${wall.cx}" data-id="${wall.id}" data-prop="cx">
        </div>
        <div class="wall-input-group">
          <label>Nail Spacing o.c. (in)</label>
          <select data-id="${wall.id}" data-prop="nailSpacing">
             <option value="6" ${wall.nailSpacing === 6 ? 'selected' : ''}>6"</option>
             <option value="4" ${wall.nailSpacing === 4 ? 'selected' : ''}>4"</option>
             <option value="3" ${wall.nailSpacing === 3 ? 'selected' : ''}>3"</option>
             <option value="2" ${wall.nailSpacing === 2 ? 'selected' : ''}>2"</option>
          </select>
        </div>
        <div class="wall-input-group">
          <label>Δa — Hold-Down Model</label>
          <select data-id="${wall.id}" data-prop="hduModel">
             ${LookupTables.holdDowns.map(h => `<option value="${h.model}" ${wall.hduModel === h.model ? 'selected' : ''}>${h.model}</option>`).join('')}
          </select>
        </div>
        <div class="wall-input-group">
          <label>A — Chord: Qty × Size</label>
          <div style="display: flex; gap: 0.25rem;">
             <input type="number" value="${wall.chordQty}" data-id="${wall.id}" data-prop="chordQty" style="flex: 1; padding: 0.5rem;">
             <select data-id="${wall.id}" data-prop="chordSize" style="flex: 2;">
                ${LookupTables.chordSizes.map(s => `<option value="${s.name}" ${wall.chordSize === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
             </select>
          </div>
        </div>
      </div>

      <button class="delete-btn" data-id="${wall.id}" style="
        margin-top: 0.75rem;
        width: 100%;
        background: transparent;
        border: 1px solid rgba(239,68,68,0.4);
        color: #ef4444;
        font-size: 0.78rem;
        padding: 0.45rem;
        border-radius: 0.5rem;
        cursor: pointer;
        letter-spacing: 0.02em;
        transition: background 0.2s, border-color 0.2s;
      " onmouseover="this.style.background='rgba(239,68,68,0.12)'; this.style.borderColor='#ef4444';"
         onmouseout="this.style.background='transparent'; this.style.borderColor='rgba(239,68,68,0.4)';"
      >Delete Wall</button>
    `;
    container.appendChild(wallDiv);

    // SELECT elements — commit immediately on change
    wallDiv.querySelectorAll('select').forEach((el) => {
      el.addEventListener('change', (e) => {
        const id   = parseInt(e.target.dataset.id);
        const prop = e.target.dataset.prop;
        onUpdate(id, prop, e.target.value);
      });
    });

    // NUMBER inputs — commit on blur only (prevents re-render mid-typing)
    // focus → select all so the user can immediately type a replacement value
    wallDiv.querySelectorAll('input[type="number"]').forEach((el) => {
      el.addEventListener('focus', (e) => e.target.select());

      el.addEventListener('blur', (e) => {
        const id   = parseInt(e.target.dataset.id);
        const prop = e.target.dataset.prop;
        const numericProps = ['nailSpacing', 'chordQty', 'h', 'b', 'cx'];
        let val = numericProps.includes(prop)
          ? parseFloat(e.target.value)
          : e.target.value;
        if (!isNaN(val)) onUpdate(id, prop, val);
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

export function renderLookupManager(container) {
  container.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
      <div>
        <h3 style="color: var(--accent-cyan); margin-bottom: 1rem; font-size: 0.9rem;">Allowable Unit Shear (v_asd) - plf</h3>
        <table style="width: 100%; font-size: 0.75rem; border-collapse: collapse;">
          <thead style="border-bottom: 1px solid var(--border-color);">
            <tr>
              <th style="padding: 0.5rem; text-align: left;">Sheathing</th>
              <th style="padding: 0.5rem; text-align: left;">Nail</th>
              <th style="padding: 0.5rem; text-align: left;">Spacing</th>
              <th style="padding: 0.5rem; text-align: left;">Nominal (plf)</th>
            </tr>
          </thead>
          <tbody>
            ${LookupTables.vNominal.map(v => `
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                <td style="padding: 0.5rem;">${v.thickness}</td>
                <td style="padding: 0.5rem;">${v.nailSize}</td>
                <td style="padding: 0.5rem;">${v.spacing}"</td>
                <td style="padding: 0.5rem;">${v.v}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      
      <div>
        <h3 style="color: var(--accent-cyan); margin-bottom: 1rem; font-size: 0.9rem;">Hold-Down Capacities (lbs)</h3>
        <table style="width: 100%; font-size: 0.75rem; border-collapse: collapse;">
          <thead style="border-bottom: 1px solid var(--border-color);">
            <tr>
              <th style="padding: 0.5rem; text-align: left;">Model</th>
              <th style="padding: 0.5rem; text-align: left;">Delta_a (in)</th>
              <th style="padding: 0.5rem; text-align: left;">Allowable (lbs)</th>
            </tr>
          </thead>
          <tbody>
            ${LookupTables.holdDowns.map(h => `
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                <td style="padding: 0.5rem;">${h.model}</td>
                <td style="padding: 0.5rem;">${h.deltaA}</td>
                <td style="padding: 0.5rem;">${h.T}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
