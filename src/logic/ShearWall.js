/**
 * Represents a single Shear Wall using NDS SDPWS 3-term deflection.
 */
import { getGa, getChordArea, getSpeciesE, getDeltaA } from './LookupTables.js';

export class ShearWall {
  constructor(id, name, options) {
    this.id = id;
    this.name = name;
    
    // Geometry
    this.x1 = options.x1 || 0;
    this.y1 = options.y1 || 0;
    this.x2 = options.x2 || 0;
    this.y2 = options.y2 || 0;
    this.height = options.height || 10; // ft
    this.length = Math.sqrt(Math.pow(this.x2 - this.x1, 2) + Math.pow(this.y2 - this.y1, 2));

    // Per-wall configuration
    this.nailSpacing = options.nailSpacing || 6;
    this.hduModel = options.hduModel || 'HDU2-SDS2.5';
    this.chordSize = options.chordSize || '2x4';
    this.chordQty = options.chordQty || 2;

    // Derived positions
    this.cx = (this.x1 + this.x2) / 2;
    this.cy = (this.y1 + this.y2) / 2;
    this.isVertical = Math.abs(this.x1 - this.x2) < 0.01;
  }

  /**
   * Calculate deflection Delta (in) for a given unit shear v (plf).
   * Formula: Delta = (8vh^3)/(EAL) + (vh)/(1000Ga) + (hDelta_a)/L
   */
  getDeflection(v, globalConfig) {
    const { species, sheathing, nailSize } = globalConfig;
    
    // 1. Inputs
    const h = this.height; // ft
    const L = this.length; // ft
    const E = getSpeciesE(species); // psi
    const A = getChordArea(this.chordSize, this.chordQty); // in^2
    const Ga = getGa(sheathing, nailSize, this.nailSpacing); // kips/in
    const Delta_a = getDeltaA(this.hduModel); // in

    // 2. Calculation terms
    // Bending: (8 * v * h^3) / (E * A * L)
    const term1 = (8 * v * Math.pow(h, 3)) / (E * A * L);
    
    // Shear + Nail Slip: (v * h) / (1000 * Ga)
    const term2 = (v * h) / (1000 * Ga);
    
    // Anchorage: (h * Delta_a) / L
    const term3 = (h * Delta_a) / L;

    return term1 + term2 + term3;
  }

  /**
   * Stiffness k = 1 / Delta (calculated for unit load)
   */
  getStiffness(globalConfig) {
    // We use a reference v (e.g. 1000 plf) to get the relative stiffness
    const delta = this.getDeflection(1000, globalConfig);
    return delta > 0 ? 1 / delta : 0;
  }
}
