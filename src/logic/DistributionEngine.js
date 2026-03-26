/**
 * Distribution Engine modified for NDS SDPWS stiffness.
 */
import { ShearWall } from './ShearWall.js';

export class DistributionEngine {
  constructor(walls = [], globalConfig = {}) {
    this.walls = walls;
    this.globalConfig = globalConfig;
  }

  /**
   * Distribute a lateral load V_total assuming a rigid diaphragm.
   */
  calculateRigid(V_total, x_load) {
    const wallsY = this.walls.filter((w) => w.isVertical);
    if (wallsY.length === 0) return { error: 'No vertical walls to support Y-direction load.' };

    // 1. Calculate stiffness k for each wall based on NDS deflection
    const rigidities = wallsY.map((wall) => ({
      id: wall.id,
      k: wall.getStiffness(this.globalConfig),
      cx: wall.cx,
    }));

    // 2. Center of Rigidity (CR)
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

    // 5. Individual wall forces
    const wallResults = this.walls.map((wall) => {
      let v_direct = 0;
      let v_torsional = 0;

      if (wall.isVertical) {
        const k = wall.getStiffness(this.globalConfig);
        v_direct = (k / sumK) * V_total;
        v_torsional = (Mt * k * (wall.cx - crX)) / J;
      }

      return {
        id: wall.id,
        name: wall.name,
        direct: v_direct,
        torsional: v_torsional,
        total: v_direct + v_torsional,
      };
    });

    return {
      crX,
      eccentricity,
      Mt,
      wallResults,
      diaphragm: 'rigid',
    };
  }

  /**
   * Proportional distribution for flexible diaphragms based on stiffness.
   * (Actually, flexible should be tributary area, but since the user asked for equal deflection calculation method, they might mean that even in flexible cases we consider the wall properties).
   * Note: Pure flexible is tributary, but many engineers use stiffness even in flexible for comparative purposes.
   * We'll stick to a simple proportional for now unless the user clarifies tributary spans.
   */
  calculateFlexible(V_total, x_load) {
    const wallsY = this.walls.filter((w) => w.isVertical);
    if (wallsY.length === 0) return { error: 'No vertical walls.' };

    let sumK = 0;
    wallsY.forEach((w) => (sumK += w.getStiffness(this.globalConfig)));

    const wallResults = this.walls.map((wall) => {
        let totalForce = 0;
        if (wall.isVertical) {
            totalForce = (wall.getStiffness(this.globalConfig) / sumK) * V_total;
        }
        return {
            id: wall.id,
            name: wall.name,
            direct: totalForce,
            torsional: 0,
            total: totalForce,
        };
    });

    return { wallResults, diaphragm: 'flexible' };
  }
}
