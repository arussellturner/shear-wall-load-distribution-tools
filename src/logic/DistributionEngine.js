/**
 * Distribution Engine for calculating shear wall forces for both rigid and flexible diaphragms.
 */
import { ShearWall } from './ShearWall.js';

export class DistributionEngine {
  constructor(walls = []) {
    this.walls = walls;
  }

  /**
   * Distribute a lateral load V_total at location (x_load) assuming a rigid diaphragm.
   * This handles torsional shear.
   */
  calculateRigid(V_total, x_load, diaphragmType = 'rigid') {
    // Separate walls into horizontal (X) and vertical (Y)
    const wallsY = this.walls.filter((w) => w.isVertical);
    const wallsX = this.walls.filter((w) => !w.isVertical); // Horizontal or angled

    if (wallsY.length === 0) return { error: 'No vertical walls to support Y-direction load.' };

    // 1. Center of Rigidity (CR) for Y direction logic
    // We only consider vertical walls for a Y-direction lateral load (standard simplification)
    let sumK_y = 0;
    let sumKX_y = 0;

    wallsY.forEach((wall) => {
      const k = wall.getRigidity();
      sumK_y += k;
      sumKX_y += k * wall.cx;
    });

    const crX = sumKX_y / sumK_y;

    // 2. Eccentricity (e)
    // Inherent eccentricity: CR_x vs Load_x
    const e_inherent = x_load - crX;
    
    // Accidental eccentricity (5% of total building dimension if needed)
    // We'll skip accidental for now to keep it clean, but it's an enhancement.
    const eccentricity = e_inherent;

    // 3. Torsional Moment (M_t)
    const Mt = V_total * eccentricity;

    // 4. Polar Moment of Inertia (J) - sum(k * r^2)
    let J = 0;
    wallsY.forEach((wall) => {
      J += wall.getRigidity() * Math.pow(wall.cx - crX, 2);
    });
    // Also include horizontal walls in J if they can resist rotation (standard)
    wallsX.forEach((wall) => {
      J += wall.getRigidity() * Math.pow(wall.cy - 0, 2); // Simple Y relative offset
    });

    // 5. Individual wall forces
    const wallResults = this.walls.map((wall) => {
      let v_direct = 0;
      let v_torsional = 0;

      if (wall.isVertical) {
        // Direct shear (proportional to stiffness)
        v_direct = (wall.getRigidity() / sumK_y) * V_total;
        // Torsional shear: Mt * k * r / J
        v_torsional = (Mt * wall.getRigidity() * (wall.cx - crX)) / J;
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
   * Distribute a lateral load V_total based on tributary areas (Flexible).
   */
  calculateFlexible(V_total, x_load) {
    // Simplification: Divide total force into segments between walls
    const wallsY = this.walls.filter((w) => w.isVertical).sort((a,b) => a.cx - b.cx);
    
    if (wallsY.length < 2) return { error: 'Need at least 2 walls for flexible distribution.' };

    // Simply supported beam analogy between each line of walls
    // For now, we'll use a very basic proportional distribution for the demo.
    // Real flexible distribution requires finding spans and tributary widths.
    const totalLength = wallsY[wallsY.length-1].cx - wallsY[0].cx;
    
    const wallResults = this.walls.map((wall) => {
      let totalForce = 0;
      if (wall.isVertical) {
         // Placeholder for tributary math (proportional to spacing)
         totalForce = V_total / wallsY.length; 
      }
      return {
        id: wall.id,
        name: wall.name,
        direct: totalForce,
        torsional: 0,
        total: totalForce,
      };
    });

    return {
      wallResults,
      diaphragm: 'flexible',
    };
  }
}
