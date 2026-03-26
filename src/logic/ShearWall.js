/**
 * ShearWall.js
 *
 * Implements SDPWS Equation 4.3-1 (three-term deflection):
 *
 *   δ_SW = (8·v·h³) / (E·A·b)  +  (v·h) / (1000·Ga)  +  (h·Δa) / b
 *
 * Variable names match the equation exactly:
 *   b  = shear wall length (ft)                [wall.b]
 *   h  = shear wall height (ft)                [wall.h]
 *   v  = unit shear force (plf)                [argument]
 *   E  = modulus of elasticity of end posts (psi)  [from species lookup]
 *   A  = area of end post cross-section (in²)      [from chord lookup]
 *   Ga = apparent shear stiffness (kips/in)        [from sheathing/nail lookup]
 *   Δa = vertical chord deformation (in)           [from hold-down lookup]
 */
import { getGa, getChordArea, getSpeciesE, getDeltaA, getAllowableShear, getAspectReductionFactor } from './LookupTables.js';

export class ShearWall {
  constructor(id, name, options = {}) {
    this.id   = id;
    this.name = name;

    // ── Geometry ──────────────────────────────────────────────────────────
    this.x1 = options.x1 ?? 0;
    this.y1 = options.y1 ?? 0;
    this.x2 = options.x2 ?? 0;
    this.y2 = options.y2 ?? 0;

    // b = shear wall length (ft) — derived from geometry
    this.b = Math.sqrt(Math.pow(this.x2 - this.x1, 2) + Math.pow(this.y2 - this.y1, 2));
    // h = shear wall height (ft)
    this.h = options.h ?? options.height ?? 10;

    // Legacy aliases so the rest of the codebase doesn't break immediately
    this.length = this.b;
    this.height = this.h;

    // ── Per-wall configuration ────────────────────────────────────────────
    // Nailing o.c. (inches) — used to look up Ga and vNominal
    this.nailSpacing = options.nailSpacing ?? 6;
    // Hold-down model — used to look up Δa
    this.hduModel    = options.hduModel    ?? 'HDU2-SDS2.5';
    // Chord section — used to look up A
    this.chordSize   = options.chordSize   ?? '2x4';
    this.chordQty    = options.chordQty    ?? 2;

    // Derived centroid positions
    this.cx = (this.x1 + this.x2) / 2;
    this.cy = (this.y1 + this.y2) / 2;
    // All piers in this tool are shear walls resisting lateral load
    this.isVertical = true;
  }

  /**
   * Aspect-ratio reduction factor per SDPWS Section 4.3.3.2
   * For h/b between 2:1 and 3.5:1:  C_ar = 1.25 - 0.125·(h/b)
   */
  getAspectRatioFactor() {
    const ratio = this.h / this.b;
    if (ratio > 3.5) return 0;          // wall not usable
    if (ratio > 2.0) return 1.25 - 0.125 * ratio;
    return 1.0;
  }

  /**
   * SDPWS Eq. 4.3-1 — three-term deflection (inches) for a given unit shear v (plf).
   *
   *   δ = (8·v·h³)/(E·A·b)  +  (v·h)/(1000·Ga)  +  (h·Δa)/b
   *
   * All inputs in standard engineering units:
   *   v  → plf
   *   h,b → ft
   *   E  → psi
   *   A  → in²
   *   Ga → kips/in
   *   Δa → in
   * Returns δ in inches.
   */
  getDeflection(v, globalConfig) {
    const { species, sheathing, nailSize } = globalConfig;

    const h  = this.h;                                         // ft
    const b  = this.b;                                         // ft
    const E  = getSpeciesE(species);                           // psi
    const A  = getChordArea(this.chordSize, this.chordQty);    // in²
    const Ga = getGa(sheathing, nailSize, this.nailSpacing);   // kips/in
    const Da = getDeltaA(this.hduModel);                       // Δa, in

    if (b <= 0 || Ga <= 0) return Infinity;

    // Term 1 — bending of end posts: (8·v·h³) / (E·A·b)
    const term1 = (8 * v * Math.pow(h, 3)) / (E * A * b);

    // Term 2 — panel shear + nail slip: (v·h) / (1000·Ga)
    const term2 = (v * h) / (1000 * Ga);

    // Term 3 — anchorage: (h·Δa) / b
    const term3 = (h * Da) / b;

    return term1 + term2 + term3;
  }

  /**
   * Stiffness k = V_wall / δ  evaluated at the wall's own ASD capacity
   * (i.e., at v = v_ASD for this wall's nailing and sheathing).
   *
   * Per the WoodWorks article / SDPWS §4.3.5.5.1, stiffness for the equal-
   * deflection method is k_i = V_cap_i / δ_i  where both are calculated at
   * the wall's own capacity — NOT at an arbitrary reference load.
   *
   * asdFactor: 2.0 for wind, 2.8 for seismic.
   */
  getStiffness(globalConfig) {
    const asdFactor = globalConfig.designMode === 'seismic' ? 2.8 : 2.0;
    const { sheathing, nailSize } = globalConfig;

    // ASD unit shear capacity for this wall (plf)
    let v_asd = getAllowableShear(sheathing, nailSize, this.nailSpacing, asdFactor);

    // Apply aspect-ratio reduction
    const C_ar = this.getAspectRatioFactor();
    v_asd = v_asd * C_ar;

    if (v_asd <= 0) return 0;

    // Total ASD shear capacity of this wall (kips)
    const V_cap = (v_asd * this.b) / 1000;   // kips

    // Deflection at that capacity (in)
    const delta = this.getDeflection(v_asd, globalConfig);

    if (delta <= 0 || !isFinite(delta)) return 0;

    // k = V_cap / δ  (kips/in)
    return V_cap / delta;
  }

  /**
   * ASD unit shear capacity (plf) for this wall, including aspect-ratio reduction.
   */
  getCapacity_v(globalConfig) {
    const asdFactor = globalConfig.designMode === 'seismic' ? 2.8 : 2.0;
    const { sheathing, nailSize } = globalConfig;
    const v_raw = getAllowableShear(sheathing, nailSize, this.nailSpacing, asdFactor);
    return v_raw * this.getAspectRatioFactor();
  }
}
