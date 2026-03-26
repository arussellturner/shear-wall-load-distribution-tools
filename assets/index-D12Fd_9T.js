(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={species:[{name:`Douglas Fir-L`,E:16e5,G:.5},{name:`Hem-Fir`,E:13e5,G:.43},{name:`Spruce-Pine-Fir`,E:12e5,G:.42}],vNominal:[{thickness:`7/16"`,nailSize:`8d`,spacing:6,v:480},{thickness:`7/16"`,nailSize:`8d`,spacing:4,v:700},{thickness:`7/16"`,nailSize:`8d`,spacing:3,v:900},{thickness:`7/16"`,nailSize:`8d`,spacing:2,v:1170},{thickness:`15/32"`,nailSize:`10d`,spacing:6,v:620},{thickness:`15/32"`,nailSize:`10d`,spacing:4,v:920},{thickness:`15/32"`,nailSize:`10d`,spacing:3,v:1200},{thickness:`15/32"`,nailSize:`10d`,spacing:2,v:1540}],gaValues:[{thickness:`7/16"`,nailSize:`8d`,spacing:6,Ga:11},{thickness:`7/16"`,nailSize:`8d`,spacing:4,Ga:15},{thickness:`7/16"`,nailSize:`8d`,spacing:3,Ga:22},{thickness:`7/16"`,nailSize:`8d`,spacing:2,Ga:31},{thickness:`15/32"`,nailSize:`10d`,spacing:6,Ga:13},{thickness:`15/32"`,nailSize:`10d`,spacing:4,Ga:18},{thickness:`15/32"`,nailSize:`10d`,spacing:3,Ga:26},{thickness:`15/32"`,nailSize:`10d`,spacing:2,Ga:38}],holdDowns:[{model:`None`,deltaA:0,T:0},{model:`HDU2-SDS2.5`,deltaA:.055,T:3085},{model:`HDU4-SDS2.5`,deltaA:.082,T:4565},{model:`HDU5-SDS2.5`,deltaA:.101,T:5645},{model:`HDU8-SDS2.5`,deltaA:.125,T:7890},{model:`HDU11-SDS2.5`,deltaA:.14,T:11100}],chordSizes:[{name:`2x4`,area:5.25},{name:`4x4`,area:12.25},{name:`4x6`,area:19.25},{name:`6x6`,area:30.25}]};function t(t,n,r){let i=e.gaValues.find(e=>e.thickness===t&&e.nailSize===n&&e.spacing===r);return i?i.Ga:11}function n(t,n,r,i=2){let a=e.vNominal.find(e=>e.thickness===t&&e.nailSize===n&&e.spacing===r);return a?a.v/i:0}function r(e,t,r,i){for(let a of[6,4,3,2])if(n(t,r,a,i)>=e)return a;return 2}function i(t,n){let r=e.chordSizes.find(e=>e.name===t);return r?r.area*n:5.25*n}function a(t){let n=e.species.find(e=>e.name===t);return n?n.E:16e5}function o(t){let n=e.holdDowns.find(e=>e.model===t);return n?n.deltaA:0}function s(t){let n=[...e.holdDowns].sort((e,t)=>e.T-t.T);for(let e of n)if(e.T>=t)return e;return n[n.length-1]}var c=class{constructor(e,t,n={}){this.id=e,this.name=t,this.x1=n.x1??0,this.y1=n.y1??0,this.x2=n.x2??0,this.y2=n.y2??0,this.b=Math.sqrt((this.x2-this.x1)**2+(this.y2-this.y1)**2),this.h=n.h??n.height??10,this.length=this.b,this.height=this.h,this.nailSpacing=n.nailSpacing??6,this.hduModel=n.hduModel??`HDU2-SDS2.5`,this.chordSize=n.chordSize??`2x4`,this.chordQty=n.chordQty??2,this.cx=(this.x1+this.x2)/2,this.cy=(this.y1+this.y2)/2,this.isVertical=!0}getAspectRatioFactor(){let e=this.h/this.b;return e>3.5?0:e>2?1.25-.125*e:1}getDeflection(e,n){let{species:r,sheathing:s,nailSize:c}=n,l=this.h,u=this.b,d=a(r),f=i(this.chordSize,this.chordQty),p=t(s,c,this.nailSpacing),m=o(this.hduModel);if(u<=0||p<=0)return 1/0;let h=8*e*l**3/(d*f*u),g=e*l/(1e3*p),_=l*m/u;return h+g+_}getStiffness(e){let t=e.designMode===`seismic`?2.8:2,{sheathing:r,nailSize:i}=e,a=n(r,i,this.nailSpacing,t),o=this.getAspectRatioFactor();if(a*=o,a<=0)return 0;let s=a*this.b/1e3,c=this.getDeflection(a,e);return c<=0||!isFinite(c)?0:s/c}getCapacity_v(e){let t=e.designMode===`seismic`?2.8:2,{sheathing:r,nailSize:i}=e;return n(r,i,this.nailSpacing,t)*this.getAspectRatioFactor()}},l=class{constructor(e=[],t={}){this.walls=e,this.globalConfig=t,this.asdFactor=t.designMode===`wind`?2:2.8}calculateRigid(e,t){let i=this.walls.filter(e=>e.b>0);if(i.length===0)return{error:`No shear wall piers defined.`};let a=i.map(e=>({id:e.id,k:e.getStiffness(this.globalConfig),cx:e.cx})),o=0,c=0;a.forEach(e=>{o+=e.k,c+=e.k*e.cx});let l=c/o,u=t-l,d=e*u,f=0;return a.forEach(e=>{f+=e.k*(e.cx-l)**2}),{crX:l,eccentricity:u,Mt:d,vTotal:e,xLoad:t,wallResults:this.walls.map(t=>{let i=0,a=0,c=0,u=null;if(t.b>0){let p=t.getStiffness(this.globalConfig);i=p/o*e,a=d*p*(t.cx-l)/(f||1);let m=i+a,h=t.b;c=h>0?m*1e3/h:0;let g=n(this.globalConfig.sheathing,this.globalConfig.nailSize,t.nailSpacing,this.asdFactor)*t.getAspectRatioFactor(),_=r(c,this.globalConfig.sheathing,this.globalConfig.nailSize,this.asdFactor),v=t.h,y=h>0?m*1e3*v/h:0,b=s(y);u={optimalSpacing:_,allowableV:g,isOverloaded:c>g,uplift:y,suggestedHDU:b.model}}return{id:t.id,name:t.name,direct:i,torsional:a,total:i+a,v_actual_plf:c,...u}}),diaphragm:`rigid`}}calculateFlexible(e,t){let n=this.calculateRigid(e,t);return n.diaphragm=`flexible`,n.wallResults.forEach(e=>e.torsional=0),n}};function u(t,n,r,i){n.innerHTML=``,t.forEach(t=>{let a=document.createElement(`div`);a.className=`wall-entry-card card`,a.style.marginBottom=`1rem`,a.style.borderLeft=`4px solid var(--accent-cyan)`,a.innerHTML=`
      <div style="margin-bottom: 0.75rem;">
        <span style="color: var(--accent-cyan); font-weight: 600; font-size: 0.9rem;">${t.name}</span>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
        <div class="wall-input-group">
          <label>b — Length (ft)</label>
          <input type="number" step="0.1" value="${t.b}" data-id="${t.id}" data-prop="b">
        </div>
        <div class="wall-input-group">
          <label>h — Height (ft)</label>
          <input type="number" step="0.1" value="${t.h}" data-id="${t.id}" data-prop="h">
        </div>
        <div class="wall-input-group">
          <label>X-Position (ft)</label>
          <input type="number" step="0.1" value="${t.cx}" data-id="${t.id}" data-prop="cx">
        </div>
        <div class="wall-input-group">
          <label>Nail Spacing o.c. (in)</label>
          <select data-id="${t.id}" data-prop="nailSpacing">
             <option value="6" ${t.nailSpacing===6?`selected`:``}>6"</option>
             <option value="4" ${t.nailSpacing===4?`selected`:``}>4"</option>
             <option value="3" ${t.nailSpacing===3?`selected`:``}>3"</option>
             <option value="2" ${t.nailSpacing===2?`selected`:``}>2"</option>
          </select>
        </div>
        <div class="wall-input-group">
          <label>Δa — Hold-Down Model</label>
          <select data-id="${t.id}" data-prop="hduModel">
             ${e.holdDowns.map(e=>`<option value="${e.model}" ${t.hduModel===e.model?`selected`:``}>${e.model}</option>`).join(``)}
          </select>
        </div>
        <div class="wall-input-group">
          <label>A — Chord: Qty × Size</label>
          <div style="display: flex; gap: 0.25rem;">
             <input type="number" value="${t.chordQty}" data-id="${t.id}" data-prop="chordQty" style="flex: 1; padding: 0.5rem;">
             <select data-id="${t.id}" data-prop="chordSize" style="flex: 2;">
                ${e.chordSizes.map(e=>`<option value="${e.name}" ${t.chordSize===e.name?`selected`:``}>${e.name}</option>`).join(``)}
             </select>
          </div>
        </div>
      </div>

      <button class="delete-btn" data-id="${t.id}" style="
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
    `,n.appendChild(a),a.querySelectorAll(`select`).forEach(e=>{e.addEventListener(`change`,e=>{let t=parseInt(e.target.dataset.id),n=e.target.dataset.prop;i(t,n,e.target.value)})}),a.querySelectorAll(`input[type="number"]`).forEach(e=>{e.addEventListener(`focus`,e=>e.target.select()),e.addEventListener(`blur`,e=>{let t=parseInt(e.target.dataset.id),n=e.target.dataset.prop,r=[`nailSpacing`,`chordQty`,`h`,`b`,`cx`].includes(n)?parseFloat(e.target.value):e.target.value;isNaN(r)||i(t,n,r)})}),a.querySelector(`.delete-btn`).addEventListener(`click`,()=>r(t.id))})}function d(e,t){if(e.error){t.innerHTML=`<p style="color: #ef4444; font-size: 0.9rem;">Error: ${e.error}</p>`;return}let{wallResults:n,crX:r,eccentricity:i,Mt:a}=e;t.innerHTML=`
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
  `}function p(e,t,n){let r=n.clientWidth||800,i=n.clientHeight||400,a=r-40-80,o=i-60-70,s=e.filter(e=>e.isVertical),c=0,l=60;s.length>0&&(c=Math.min(...s.map(e=>e.cx-e.length/2))-4,l=Math.max(...s.map(e=>e.cx+e.length/2))+4);let u=l-c,d=s.length>0?Math.max(...s.map(e=>e.height)):10,f=d*1.05,p=a/u,m=o/f,h=Math.min(p,m),g=u*h,_=d*h,v=40+(a-g)/2,y=60+(o-_)/2,b=e=>v+(e-c)*h,x=y,S=y+d*h,C=(x+S)/2,w=`#06b6d4`,T=`#10b981`,E=`#3b82f6`,D=`#94a3b8`,O=(e,t,n,r)=>`<line x1="${e}" y1="${t}" x2="${n}" y2="${r}" stroke="${D}" stroke-width="1"/>`,k=(e,t,n)=>`<line x1="${e}" y1="${t}" x2="${n}" y2="${t}" stroke="${D}" stroke-width="1" stroke-dasharray="3 2"/>`,A=(e,t,n,r=`middle`,i=D,a=`0.7rem`)=>`<text x="${e}" y="${t}" fill="${i}" font-size="${a}" text-anchor="${r}"
       font-family="'JetBrains Mono',monospace" font-weight="600">${n}</text>`,j=(e,t,n=70,r=16)=>`<rect x="${e-n/2}" y="${t-r+3}" width="${n}" height="${r}" rx="3" fill="rgba(0,0,0,0.75)"/>`,M=`<svg width="${r}" height="${i}" viewBox="0 0 ${r} ${i}"
    xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.04)"/>
      </pattern>
      <marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill="${T}"/>
      </marker>
    </defs>
    <rect width="100%" height="100%" fill="url(#dots)"/>`;if(s.length>0){let e=r-80+18;M+=`
      ${O(e-5,x,e+5,x)}
      ${O(e-5,S,e+5,S)}
      <line x1="${e}" y1="${x}" x2="${e}" y2="${S}"
            stroke="${D}" stroke-width="1.5"/>
      ${A(e+16,C+5,`h = ${d}'`,`start`,w,`0.75rem`)}`}let N=[...s].sort((e,t)=>e.cx-t.cx),P=[-44,-24,-4];if(N.forEach((e,n)=>{let r=t?.wallResults?.find(t=>t.id===e.id),i=b(e.cx),a=e.length/2*h,o=i-a,s=i+a,c=e.height*h,l=y+(d-e.height)*h*.5,u=l+c;M+=`
      <rect x="${o}" y="${l}" width="${s-o}" height="${u-l}"
            fill="rgba(6,182,212,0.08)" stroke="${w}" stroke-width="2" rx="2"/>`;let f=x+P[n%3];if(r&&r.total>0){let e=r.total.toFixed(2),t=Math.min(r.total*10,a*.8),n=f-6;M+=`
        <line x1="${i+t+4}" y1="${n}" x2="${i+4}" y2="${n}"
              stroke="${T}" stroke-width="2" marker-end="url(#arr)"/>
        ${j(i+t/2+4,n-2,84,16)}
        ${A(i+t/2+4,n-4,`V = ${e} k`,`middle`,T,`0.68rem`)}`}M+=`
      ${j(i,l+15,70,16)}
      ${A(i,l+15,e.name,`middle`,w,`0.72rem`)}`;let p=u+28;if(M+=`
      ${O(o,u+4,o,u+22)}
      ${O(s,u+4,s,u+22)}
      ${k(o,p,s)}
      ${j(i,p,72,16)}
      ${A(i,p-2,`b = ${e.length}'`,`middle`,D,`0.7rem`)}`,r?.v_actual_plf!==void 0){let e=r.v_actual_plf>(r.allowableV||0)?`#ef4444`:T;M+=A(i,p+18,`v = ${r.v_actual_plf.toFixed(0)} plf`,`middle`,e,`0.65rem`)}}),t?.crX!==void 0){let e=b(t.crX);M+=`
      <circle cx="${e}" cy="${C}" r="9" fill="none"
              stroke="${E}" stroke-width="1.5" stroke-dasharray="3 2"/>
      <circle cx="${e}" cy="${C}" r="3" fill="${E}"/>
      ${j(e,C-15,36,14)}
      ${A(e,C-17,`C.R.`,`middle`,E,`0.7rem`)}`}M+=`</svg>`,n.innerHTML=M}var m={species:`Douglas Fir-L`,sheathing:`7/16"`,nailSize:`8d`,designMode:`wind`},h=[new c(1,`Wall A`,{x1:10,y1:0,x2:20,y2:0,h:10,nailSpacing:6}),new c(2,`Wall B`,{x1:25,y1:0,x2:35,y2:0,h:10,nailSpacing:4}),new c(3,`Wall C`,{x1:40,y1:0,x2:50,y2:0,h:10,nailSpacing:2})],g=null,_=document.getElementById(`wall-list`),v=document.getElementById(`results-content`),y=document.getElementById(`canvas-container`),b=document.getElementById(`add-wall-btn`),x=document.getElementById(`calculate-btn`),S=document.getElementById(`diaphragm-type`),C=document.getElementById(`load-magnitude`),w=document.getElementById(`load-location`),T=document.getElementById(`lookup-modal`),E=document.getElementById(`view-lookups-btn`),D=document.getElementById(`close-lookup-btn`),O=document.getElementById(`lookup-editor-content`);function k(){u(h,_,M,N),p(h,g,y),g&&d(g,v)}function A(){let e=new l(h,m),t=parseFloat(C.value)||0,n=parseFloat(w.value)||0;g=S.value===`rigid`?e.calculateRigid(t,n):e.calculateFlexible(t,n),k()}function j(){let e=Date.now(),t=`Wall ${String.fromCharCode(65+h.length%26)}`,n=(h[h.length-1]?.cx||0)+15;h.push(new c(e,t,{x1:n-10/2,y1:0,x2:n+10/2,y2:0,h:10})),k()}function M(e){h=h.filter(t=>t.id!==e),g?A():k()}function N(e,t,n){let r=h.find(t=>t.id===e);if(r){if(t===`cx`){let e=r.b/2;r.x1=n-e,r.x2=n+e,r.cx=n}else t===`b`?(r.b=n,r.length=n,r.x1=r.cx-n/2,r.x2=r.cx+n/2):t===`h`?(r.h=n,r.height=n):r[t]=n;g?A():k()}}function P(e,t){m[e]=t,g&&A()}b.addEventListener(`click`,j),x.addEventListener(`click`,A),document.addEventListener(`focusin`,e=>{e.target.type===`number`&&e.target.select()}),document.getElementById(`global-species`).addEventListener(`change`,e=>P(`species`,e.target.value)),document.getElementById(`global-sheathing`).addEventListener(`change`,e=>P(`sheathing`,e.target.value)),document.getElementById(`global-nail-size`).addEventListener(`change`,e=>P(`nailSize`,e.target.value)),document.getElementById(`design-mode`).addEventListener(`change`,e=>P(`designMode`,e.target.value)),E.addEventListener(`click`,()=>{f(O),T.style.display=`block`}),D.addEventListener(`click`,()=>{T.style.display=`none`,A()}),window.addEventListener(`resize`,()=>{p(h,g,y)}),k(),console.log(`NDS SPDWS Shear Wall Tool Initialized`);