/**
 * Distribution Engine modified for NDS SDPWS with Optimization & Units
 */
import { ShearWall } from './ShearWall.js';
import { getAllowableShear, getOptimalSpacing, getOptimalHDU, LookupTables } from './LookupTables.js';

export class DistributionEngine {
  constructor(walls = [], globalConfig = {}) {
    this.walls = walls;
    this.globalConfig = globalConfig;
    this.asdFactor = globalConfig.designMode === 'wind' ? 2.0 : 2.8;
  }

  /**
   * Distribute a lateral load V_total and optimize components.
   */
  calculateRigid(V_total, x_load) {
    const activePiers = this.walls.filter((w) => w.b > 0);
    if (activePiers.length === 0) return { error: 'No shear wall piers defined.' };

    // 2. Center of Rigidity (CR)
    const rigidities = activePiers.map((wall) => ({
      id: wall.id,
      k: wall.getStiffness(this.globalConfig),
      cx: wall.cx,
    }));

    let sumK = 0;
    let sumKX = 0;
    rigidities.forEach((r) => {
      sumK += r.k;
      sumKX += r.k * r.cx;
    });
    const crX = sumKX / sumK;

    // 3. Torsional Moment (Mt)
    const eccentricity = x_load - crX;
    const Mt = V_total * eccentricity;

    // 4. Polar Moment of Inertia (J)
    let J = 0;
    rigidities.forEach((r) => {
      J += r.k * Math.pow(r.cx - crX, 2);
    });

    // 5. Force Distribution & Component Optimization
    const wallResults = this.walls.map((wall) => {
      let v_direct = 0;
      let v_torsional = 0;
      let v_actual_plf = 0;
      let suggestions = null;

      if (wall.b > 0) {
        const k = wall.getStiffness(this.globalConfig);
        v_direct    = (k / sumK) * V_total;
        v_torsional = (Mt * k * (wall.cx - crX)) / (J || 1);
        const V_wall_kips = v_direct + v_torsional;   // kips

        // Unit shear v (plf) = V_wall / b
        const b = wall.b;
        v_actual_plf = b > 0 ? (V_wall_kips * 1000) / b : 0;

        // Allowable shear for display (ASD)
        const allowableV = getAllowableShear(
          this.globalConfig.sheathing, this.globalConfig.nailSize,
          wall.nailSpacing, this.asdFactor
        ) * wall.getAspectRatioFactor();

        // Optimal nail spacing and HDU
        const optimalSpacing = getOptimalSpacing(
          v_actual_plf, this.globalConfig.sheathing,
          this.globalConfig.nailSize, this.asdFactor
        );

        // Uplift T = (v × h²) / (2 × b)  → same as moment/arm
        // Simplified: T = V_wall × h / b  (overturning / length)
        const h = wall.h;
        const uplift_lbs = b > 0 ? (V_wall_kips * 1000 * h) / b : 0;
        const optimalHDU = getOptimalHDU(uplift_lbs);

        suggestions = {
          optimalSpacing,
          allowableV,
          isOverloaded: v_actual_plf > allowableV,
          uplift: uplift_lbs,
          suggestedHDU: optimalHDU.model,
        };
      }

      return {
        id: wall.id,
        name: wall.name,
        direct: v_direct,
        torsional: v_torsional,
        total: v_direct + v_torsional,
        v_actual_plf,
        ...suggestions,
      };
    });

    return {
      crX,
      eccentricity,
      Mt,
      vTotal: V_total,
      xLoad: x_load,
      wallResults,
      diaphragm: 'rigid',
    };
  }

  calculateFlexible(V_total, x_load) {
    // Proportional to stiffness even in flexible for "equal deflection" method requested
    const rigidData = this.calculateRigid(V_total, x_load);
    rigidData.diaphragm = 'flexible';
    rigidData.wallResults.forEach(r => r.torsional = 0); // No torsion in flexible
    return rigidData;
  }
}
