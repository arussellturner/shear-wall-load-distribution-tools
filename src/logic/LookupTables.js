/**
 * Professional Lookup Tables for NDS SDPWS 3-Term Deflection & Optimization
 */

export const LookupTables = {
  // Lumber Species: E in psi, G is specific gravity
  species: [
    { name: 'Douglas Fir-L', E: 1600000, G: 0.50 },
    { name: 'Hem-Fir', E: 1300000, G: 0.43 },
    { name: 'Spruce-Pine-Fir', E: 1200000, G: 0.42 },
  ],

  // Sheathing & Nailing: Nominal Unit Shear (plf) from SDPWS Table 4.3A
  // (We divide these by 2.0 for Wind or 2.8 for Seismic for ASD)
  vNominal: [
    { thickness: '7/16"', nailSize: '8d', spacing: 6, v: 480 },
    { thickness: '7/16"', nailSize: '8d', spacing: 4, v: 700 },
    { thickness: '7/16"', nailSize: '8d', spacing: 3, v: 900 },
    { thickness: '7/16"', nailSize: '8d', spacing: 2, v: 1170 },
    { thickness: '15/32"', nailSize: '10d', spacing: 6, v: 620 },
    { thickness: '15/32"', nailSize: '10d', spacing: 4, v: 920 },
    { thickness: '15/32"', nailSize: '10d', spacing: 3, v: 1200 },
    { thickness: '15/32"', nailSize: '10d', spacing: 2, v: 1540 },
  ],

  // Ga values previously defined
  gaValues: [
    { thickness: '7/16"', nailSize: '8d', spacing: 6, Ga: 11.0 },
    { thickness: '7/16"', nailSize: '8d', spacing: 4, Ga: 15.0 },
    { thickness: '7/16"', nailSize: '8d', spacing: 3, Ga: 22.0 },
    { thickness: '7/16"', nailSize: '8d', spacing: 2, Ga: 31.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 6, Ga: 13.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 4, Ga: 18.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 3, Ga: 26.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 2, Ga: 38.0 },
  ],

  // Hold-Down Units: Delta_a (in) and Allowable Tension T-ASD (lbs)
  holdDowns: [
    { model: 'None', deltaA: 0.0, T: 0 },
    { model: 'HDU2-SDS2.5', deltaA: 0.055, T: 3085 },
    { model: 'HDU4-SDS2.5', deltaA: 0.082, T: 4565 },
    { model: 'HDU5-SDS2.5', deltaA: 0.101, T: 5645 },
    { model: 'HDU8-SDS2.5', deltaA: 0.125, T: 7890 },
    { model: 'HDU11-SDS2.5', deltaA: 0.140, T: 11100 },
  ],

  // Chord Sizes: Area A in sq inches
  chordSizes: [
    { name: '2x4', area: 5.25 },
    { name: '4x4', area: 12.25 },
    { name: '4x6', area: 19.25 },
    { name: '6x6', area: 30.25 },
  ],
};

/**
 * Get apparent shear stiffness Ga (kips/in)
 */
export function getGa(thickness, nailSize, spacing) {
  const match = LookupTables.gaValues.find(
    (v) => v.thickness === thickness && v.nailSize === nailSize && v.spacing === spacing
  );
  return match ? match.Ga : 11.0;
}

/**
 * Get Allowable Unit Shear (v_asd) in plf
 */
export function getAllowableShear(thickness, nailSize, spacing, asdFactor = 2.0) {
    const match = LookupTables.vNominal.find(
        (v) => v.thickness === thickness && v.nailSize === nailSize && v.spacing === spacing
    );
    return match ? (match.v / asdFactor) : 0;
}

/**
 * Optimize Nail Spacing (find maximal spacing that satisfies v_actual)
 */
export function getOptimalSpacing(v_actual, thickness, nailSize, asdFactor) {
    const options = [6, 4, 3, 2];
    for (let s of options) {
        if (getAllowableShear(thickness, nailSize, s, asdFactor) >= v_actual) {
            return s;
        }
    }
    return 2; // Default to tightest if none satisfy
}

/**
 * Get Chord Area from size and quantity
 */
export function getChordArea(sizeName, qty) {
  const match = LookupTables.chordSizes.find((s) => s.name === sizeName);
  return match ? match.area * qty : 5.25 * qty;
}

/**
 * Get Species Modulus
 */
export function getSpeciesE(speciesName) {
  const match = LookupTables.species.find((s) => s.name === speciesName);
  return match ? match.E : 1600000;
}

/**
 * Get Hold-down deflection Delta_a
 */
export function getDeltaA(model) {
  const match = LookupTables.holdDowns.find((h) => h.model === model);
  return match ? match.deltaA : 0.0;
}

/**
 * Find Optimal HDU for a given uplift T_actual (lbs)
 */
export function getOptimalHDU(T_actual) {
    const options = [...LookupTables.holdDowns].sort((a,b) => a.T - b.T);
    for (let h of options) {
        if (h.T >= T_actual) return h;
    }
    return options[options.length-1]; // Return largest if exceeded
}

/**
 * Aspect-ratio reduction factor per SDPWS §4.3.3.2
 * C_ar = 1.25 - 0.125·(h/b)  for 2 < h/b ≤ 3.5
 * Returns 0 if aspect ratio > 3.5 (wall not permitted).
 */
export function getAspectReductionFactor(h, b) {
    const ratio = h / b;
    if (ratio > 3.5) return 0;
    if (ratio > 2.0) return 1.25 - 0.125 * ratio;
    return 1.0;
}
