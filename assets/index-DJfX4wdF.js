(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={species:[{name:`Douglas Fir-L`,E:16e5,G:.5},{name:`Hem-Fir`,E:13e5,G:.43},{name:`Spruce-Pine-Fir`,E:12e5,G:.42}],vNominal:[{thickness:`7/16"`,nailSize:`8d`,spacing:6,v:480},{thickness:`7/16"`,nailSize:`8d`,spacing:4,v:700},{thickness:`7/16"`,nailSize:`8d`,spacing:3,v:900},{thickness:`7/16"`,nailSize:`8d`,spacing:2,v:1170},{thickness:`15/32"`,nailSize:`10d`,spacing:6,v:620},{thickness:`15/32"`,nailSize:`10d`,spacing:4,v:920},{thickness:`15/32"`,nailSize:`10d`,spacing:3,v:1200},{thickness:`15/32"`,nailSize:`10d`,spacing:2,v:1540}],gaValues:[{thickness:`7/16"`,nailSize:`8d`,spacing:6,Ga:11},{thickness:`7/16"`,nailSize:`8d`,spacing:4,Ga:15},{thickness:`7/16"`,nailSize:`8d`,spacing:3,Ga:22},{thickness:`7/16"`,nailSize:`8d`,spacing:2,Ga:31},{thickness:`15/32"`,nailSize:`10d`,spacing:6,Ga:13},{thickness:`15/32"`,nailSize:`10d`,spacing:4,Ga:18},{thickness:`15/32"`,nailSize:`10d`,spacing:3,Ga:26},{thickness:`15/32"`,nailSize:`10d`,spacing:2,Ga:38}],holdDowns:[{model:`None`,deltaA:0,T:0},{model:`HDU2-SDS2.5`,deltaA:.055,T:3085},{model:`HDU4-SDS2.5`,deltaA:.082,T:4565},{model:`HDU5-SDS2.5`,deltaA:.101,T:5645},{model:`HDU8-SDS2.5`,deltaA:.125,T:7890},{model:`HDU11-SDS2.5`,deltaA:.14,T:11100}],chordSizes:[{name:`2x4`,area:5.25},{name:`4x4`,area:12.25},{name:`4x6`,area:19.25},{name:`6x6`,area:30.25}]};function t(t,n,r){let i=e.gaValues.find(e=>e.thickness===t&&e.nailSize===n&&e.spacing===r);return i?i.Ga:11}function n(t,n,r,i=2){let a=e.vNominal.find(e=>e.thickness===t&&e.nailSize===n&&e.spacing===r);return a?a.v/i:0}function r(e,t,r,i){for(let a of[6,4,3,2])if(n(t,r,a,i)>=e)return a;return 2}function i(t,n){let r=e.chordSizes.find(e=>e.name===t);return r?r.area*n:5.25*n}function a(t){let n=e.species.find(e=>e.name===t);return n?n.E:16e5}function o(t){let n=e.holdDowns.find(e=>e.model===t);return n?n.deltaA:0}function s(t){let n=[...e.holdDowns].sort((e,t)=>e.T-t.T);for(let e of n)if(e.T>=t)return e;return n[n.length-1]}var c=class{constructor(e,t,n){this.id=e,this.name=t,this.x1=n.x1||0,this.y1=n.y1||0,this.x2=n.x2||0,this.y2=n.y2||0,this.height=n.height||10,this.length=Math.sqrt((this.x2-this.x1)**2+(this.y2-this.y1)**2),this.nailSpacing=n.nailSpacing||6,this.hduModel=n.hduModel||`HDU2-SDS2.5`,this.chordSize=n.chordSize||`2x4`,this.chordQty=n.chordQty||2,this.cx=(this.x1+this.x2)/2,this.cy=(this.y1+this.y2)/2,this.isVertical=Math.abs(this.x1-this.x2)<.01}getDeflection(e,n){let{species:r,sheathing:s,nailSize:c}=n,l=this.height,u=this.length,d=a(r),f=i(this.chordSize,this.chordQty),p=t(s,c,this.nailSpacing),m=o(this.hduModel),h=8*e*l**3/(d*f*u),g=e*l/(1e3*p),_=l*m/u;return h+g+_}getStiffness(e){let t=this.getDeflection(1e3,e);return t>0?1/t:0}},l=class{constructor(e=[],t={}){this.walls=e,this.globalConfig=t,this.asdFactor=t.designMode===`wind`?2:2.8}calculateRigid(e,t){let i=this.walls.filter(e=>e.isVertical);if(i.length===0)return{error:`No vertical walls.`};let a=i.map(e=>({id:e.id,k:e.getStiffness(this.globalConfig),cx:e.cx})),o=0,c=0;a.forEach(e=>{o+=e.k,c+=e.k*e.cx});let l=c/o,u=t-l,d=e*u,f=0;return a.forEach(e=>{f+=e.k*(e.cx-l)**2}),{crX:l,eccentricity:u,Mt:d,vTotal:e,xLoad:t,wallResults:this.walls.map(t=>{let i=0,a=0,c=0,u=null;if(t.isVertical){let p=t.getStiffness(this.globalConfig);i=p/o*e,a=d*p*(t.cx-l)/f;let m=i+a;c=m*1e3/t.length;let h=r(c,this.globalConfig.sheathing,this.globalConfig.nailSize,this.asdFactor),g=n(this.globalConfig.sheathing,this.globalConfig.nailSize,t.nailSpacing,this.asdFactor),_=m*1e3*t.height/t.length,v=s(_);u={optimalSpacing:h,allowableV:g,isOverloaded:c>g,uplift:_,suggestedHDU:v.model}}return{id:t.id,name:t.name,direct:i,torsional:a,total:i+a,v_plf:c,...u}}),diaphragm:`rigid`}}calculateFlexible(e,t){let n=this.calculateRigid(e,t);return n.diaphragm=`flexible`,n.wallResults.forEach(e=>e.torsional=0),n}};function u(t,n,r,i){n.innerHTML=``,t.forEach(t=>{let a=document.createElement(`div`);a.className=`wall-entry-card card`,a.style.marginBottom=`1rem`,a.style.borderLeft=`4px solid var(--accent-cyan)`,a.innerHTML=`
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
        <span style="color: var(--accent-cyan); font-weight: 600;">${t.name}</span>
        <button class="secondary delete-btn" data-id="${t.id}" style="color: #ef4444; border: none; background: none; font-size: 1.2rem; cursor: pointer;">&times;</button>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
        <div class="wall-input-group">
          <label>X-Pos (ft)</label>
          <input type="number" step="0.1" value="${t.cx}" data-id="${t.id}" data-prop="cx">
        </div>
        <div class="wall-input-group">
          <label>Length (ft)</label>
          <input type="number" step="0.1" value="${t.length}" data-id="${t.id}" data-prop="length">
        </div>
        <div class="wall-input-group">
          <label>Height (ft)</label>
          <input type="number" step="0.1" value="${t.height}" data-id="${t.id}" data-prop="height">
        </div>
        <div class="wall-input-group">
          <label>Nailing o.c. (in)</label>
          <select data-id="${t.id}" data-prop="nailSpacing">
             <option value="6" ${t.nailSpacing===6?`selected`:``}>6"</option>
             <option value="4" ${t.nailSpacing===4?`selected`:``}>4"</option>
             <option value="3" ${t.nailSpacing===3?`selected`:``}>3"</option>
             <option value="2" ${t.nailSpacing===2?`selected`:``}>2"</option>
          </select>
        </div>
        <div class="wall-input-group">
          <label>Hold-Down</label>
          <select data-id="${t.id}" data-prop="hduModel">
             ${e.holdDowns.map(e=>`<option value="${e.model}" ${t.hduModel===e.model?`selected`:``}>${e.model}</option>`).join(``)}
          </select>
        </div>
        <div class="wall-input-group">
          <label>Chord Qty/Size</label>
          <div style="display: flex; gap: 0.25rem;">
             <input type="number" value="${t.chordQty}" data-id="${t.id}" data-prop="chordQty" style="flex: 1; padding: 0.5rem;">
             <select data-id="${t.id}" data-prop="chordSize" style="flex: 2;">
                ${e.chordSizes.map(e=>`<option value="${e.name}" ${t.chordSize===e.name?`selected`:``}>${e.name}</option>`).join(``)}
             </select>
          </div>
        </div>
      </div>
    `,n.appendChild(a),a.querySelectorAll(`input, select`).forEach(e=>{let t=e.tagName===`SELECT`?`change`:`input`;e.addEventListener(t,t=>{let n=parseInt(t.target.dataset.id),r=t.target.dataset.prop,a=t.target.value;[`nailSpacing`,`chordQty`,`height`,`cx`,`length`].includes(r)&&(a=parseFloat(a)),(!isNaN(a)||e.tagName===`SELECT`)&&i(n,r,a)})}),a.querySelector(`.delete-btn`).addEventListener(`click`,()=>r(t.id))})}function d(e,t){if(e.error){t.innerHTML=`<p style="color: #ef4444; font-size: 0.9rem;">Error: ${e.error}</p>`;return}let{wallResults:n,crX:r,eccentricity:i,Mt:a}=e;t.innerHTML=`
    <div style="margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
      <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
         <span>Center of Rigidity:</span>
         <span style="color: var(--accent-cyan); font-weight: 600;">${r.toFixed(2)} ft</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
         <span>Eccentricity (e):</span>
         <span style="color: var(--accent-blue);">${i.toFixed(2)} ft</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 0.85rem;">
         <span>Moment (Mt):</span>
         <span style="color: var(--accent-neon);">${a.toFixed(1)} k-ft</span>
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
          ${n.map(e=>`
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
              <td style="padding: 0.5rem 0.2rem; font-weight: 600;">${e.name}</td>
              <td style="padding: 0.5rem 0.2rem; color: var(--accent-cyan);">${e.total?.toFixed(2)||0} kips</td>
              <td style="padding: 0.5rem 0.2rem; color: ${e.v_actual_plf>(e.allowableV||0)?`#ef4444`:`var(--accent-neon)`};">
                 ${e.v_actual_plf?.toFixed(0)||0} plf<br/>
                 <small style="opacity: 0.7;">(Suggest: ${e.optimalSpacing||6}")</small>
              </td>
              <td style="padding: 0.5rem 0.2rem;">
                 ${e.suggestedHDU||`None`}<br/>
                 <small style="opacity: 0.7;">(${e.uplift?.toFixed(0)||0} lbs)</small>
              </td>
            </tr>
          `).join(``)}
        </tbody>
      </table>
    </div>
  `}function f(t){t.innerHTML=`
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
            ${e.vNominal.map(e=>`
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                <td style="padding: 0.5rem;">${e.thickness}</td>
                <td style="padding: 0.5rem;">${e.nailSize}</td>
                <td style="padding: 0.5rem;">${e.spacing}"</td>
                <td style="padding: 0.5rem;">${e.v}</td>
              </tr>
            `).join(``)}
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
            ${e.holdDowns.map(e=>`
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                <td style="padding: 0.5rem;">${e.model}</td>
                <td style="padding: 0.5rem;">${e.deltaA}</td>
                <td style="padding: 0.5rem;">${e.T}</td>
              </tr>
            `).join(``)}
          </tbody>
        </table>
      </div>
    </div>
  `}function p(e,t,n){let r=n.clientWidth,i=n.clientHeight,a=0,o=60,s=-5,c=35;e.length>0&&(a=Math.min(...e.flatMap(e=>[e.x1,e.x2]))-5,o=Math.max(...e.flatMap(e=>[e.x1,e.x2]))+5,s=Math.min(...e.flatMap(e=>[e.y1,e.y2]))-5,c=Math.max(...e.flatMap(e=>[e.y1,e.y2]))+5);let l=(r-120)/(o-a),u=(i-120)/(c-s),d=Math.min(l,u),f=e=>60+(e-a)*d,p=e=>i-(60+(e-s)*d),m=`
    <svg width="${r}" height="${i}" viewBox="0 0 ${r} ${i}" xmlns="http://www.w3.org/2000/svg" style="background: #000;">
      <defs>
        <pattern id="grid" width="${d*5}" height="${d*5}" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.05)" />
        </pattern>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 Z" fill="#10b981" />
        </marker>
      </defs>
      
      <rect width="100%" height="100%" fill="url(#grid)" />
  `;if([...e].sort((e,t)=>e.cx-t.cx).forEach((e,n)=>{let r=t?.wallResults?.find(t=>t.id===e.id),i=r?`#06b6d4`:`#94a3b8`,a=[-30,-60,-90][n%3];m+=`
      <g>
        <line x1="${f(e.x1)}" y1="${p(e.y1)}" x2="${f(e.x2)}" y2="${p(e.y2)}" 
              stroke="${i}" stroke-width="4" stroke-linecap="round" />
        
        <!-- Label Background for readability -->
        <rect x="${f(e.cx)-40}" y="${p(e.cy)+a-12}" width="80" height="15" rx="4" fill="rgba(0,0,0,0.8)" />
        
        <text x="${f(e.cx)}" y="${p(e.cy)+a}" 
              fill="${i}" font-size="0.7rem" font-weight="600" text-anchor="middle" font-family="'JetBrains Mono', monospace">
              ${e.name} (${e.length.toFixed(1)}')
        </text>

        ${r&&r.total>0?`
          <line x1="${f(e.cx)}" y1="${p(e.cy)}" x2="${f(e.cx)}" y2="${p(e.cy)-r.total*5}" 
                stroke="#10b981" stroke-width="2" marker-end="url(#arrow)" />
          <text x="${f(e.cx)}" y="${p(e.cy)-r.total*5-10}" 
                fill="#10b981" font-size="0.7rem" font-weight="800" text-anchor="middle">
                ${r.total.toFixed(2)} kips
          </text>
        `:``}
      </g>
    `}),t&&t.crX!==void 0){let e=f(t.crX),n=p(s+(c-s)/2);m+=`
      <g>
        <circle cx="${e}" cy="${n}" r="10" fill="none" stroke="#3b82f6" stroke-width="1" stroke-dasharray="2 2" />
        <circle cx="${e}" cy="${n}" r="3" fill="#3b82f6" />
        <text x="${e+8}" y="${n-8}" fill="#3b82f6" font-size="0.75rem" font-weight="800">C.R.</text>
      </g>
    `}m+=`</svg>`,n.innerHTML=m}var m={species:`Douglas Fir-L`,sheathing:`7/16"`,nailSize:`8d`,designMode:`wind`},h=[new c(1,`Wall A`,{x1:10,y1:0,x2:10,y2:10,height:10,nailSpacing:6}),new c(2,`Wall B`,{x1:25,y1:0,x2:25,y2:10,height:10,nailSpacing:4}),new c(3,`Wall C`,{x1:40,y1:0,x2:40,y2:10,height:10,nailSpacing:2})],g=null,_=document.getElementById(`wall-list`),v=document.getElementById(`results-content`),y=document.getElementById(`canvas-container`),b=document.getElementById(`add-wall-btn`),x=document.getElementById(`calculate-btn`),S=document.getElementById(`diaphragm-type`),C=document.getElementById(`load-magnitude`),w=document.getElementById(`load-location`),T=document.getElementById(`lookup-modal`),E=document.getElementById(`view-lookups-btn`),D=document.getElementById(`close-lookup-btn`),O=document.getElementById(`lookup-editor-content`);function k(){u(h,_,M,N),p(h,g,y),g&&d(g,v)}function A(){let e=new l(h,m),t=parseFloat(C.value)||0,n=parseFloat(w.value)||0;g=S.value===`rigid`?e.calculateRigid(t,n):e.calculateFlexible(t,n),k()}function j(){let e=Date.now(),t=`Wall ${String.fromCharCode(65+h.length%26)}`,n=(h[h.length-1]?.cx||0)+15;h.push(new c(e,t,{x1:n,y1:0,x2:n,y2:10,height:10})),k()}function M(e){h=h.filter(t=>t.id!==e),g?A():k()}function N(e,t,n){let r=h.find(t=>t.id===e);r&&(t===`cx`||t===`x1`||t===`x2`?(r.x1=n,r.x2=n,r.cx=n):(r[t]=n,r.length=Math.sqrt((r.x2-r.x1)**2+(r.y2-r.y1)**2)),g?A():k())}function P(e,t){m[e]=t,g&&A()}b.addEventListener(`click`,j),x.addEventListener(`click`,A),document.getElementById(`global-species`).addEventListener(`change`,e=>P(`species`,e.target.value)),document.getElementById(`global-sheathing`).addEventListener(`change`,e=>P(`sheathing`,e.target.value)),document.getElementById(`global-nail-size`).addEventListener(`change`,e=>P(`nailSize`,e.target.value)),document.getElementById(`design-mode`).addEventListener(`change`,e=>P(`designMode`,e.target.value)),E.addEventListener(`click`,()=>{f(O),T.style.display=`block`}),D.addEventListener(`click`,()=>{T.style.display=`none`,A()}),window.addEventListener(`resize`,()=>{p(h,g,y)}),k(),console.log(`NDS SPDWS Shear Wall Tool Initialized`);