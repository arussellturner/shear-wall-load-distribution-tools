/**
 * Professional Lookup Tables for NDS SDPWS 3-Term Deflection
 */

export const LookupTables = {
  // Lumber Species: E in psi, G is specific gravity
  species: [
    { name: 'Douglas Fir-L', E: 1600000, G: 0.50 },
    { name: 'Hem-Fir', E: 1300000, G: 0.43 },
    { name: 'Spruce-Pine-Fir', E: 1200000, G: 0.42 },
  ],

  // Sheathing: Mapping (Thickness + Nail Size + Spacing) to Ga (kips/in)
  // Values approximated from SDPWS Table 4.3A for Wood Structural Panels
  gaValues: [
    { thickness: '7/16"', nailSize: '8d', spacing: 6, Ga: 11.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 6, Ga: 13.0 },
    { thickness: '7/16"', nailSize: '8d', spacing: 4, Ga: 15.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 4, Ga: 18.0 },
    { thickness: '7/16"', nailSize: '8d', spacing: 3, Ga: 22.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 3, Ga: 26.0 },
    { thickness: '7/16"', nailSize: '8d', spacing: 2, Ga: 31.0 },
    { thickness: '15/32"', nailSize: '10d', spacing: 2, Ga: 38.0 },
  ],

  // Hold-Down Units: Delta_a (in) at allowable load
  holdDowns: [
    { model: 'HDU2-SDS2.5', deltaA: 0.055 },
    { model: 'HDU4-SDS2.5', deltaA: 0.082 },
    { model: 'HDU5-SDS2.5', deltaA: 0.101 },
    { model: 'HDU8-SDS2.5', deltaA: 0.125 },
    { model: 'None', deltaA: 0.0 }, // Case where no hold-down is used (not recommended for SW)
  ],

  // Chord Sizes: Area A in sq inches
  chordSizes: [
    { name: '2x4', area: 5.25 },
    { name: '2x6', area: 8.25 },
    { name: '3x4', area: 8.75 },
    { name: '4x4', area: 12.25 },
    { name: '4x6', area: 19.25 },
  ],
};

/**
 * Get apparent shear stiffness Ga (kips/in)
 */
export function getGa(thickness, nailSize, spacing) {
  const match = LookupTables.gaValues.find(
    (v) => v.thickness === thickness && v.nailSize === nailSize && v.spacing === spacing
  );
  return match ? match.Ga : 11.0; // Default or closest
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
