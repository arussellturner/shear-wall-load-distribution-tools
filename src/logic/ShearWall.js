/**
 * Represents a single Shear Wall.
 */
export class ShearWall {
  constructor(id, name, x1, y1, x2, y2, thickness = 0.5, modulus = 1000) {
    this.id = id;
    this.name = name;
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
    this.thickness = thickness; // ft
    this.modulus = modulus; // ksi or relative

    // Geometry
    this.length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    this.isVertical = Math.abs(x1 - x2) < 0.01;
    this.isHorizontal = Math.abs(y1 - y2) < 0.01;
    
    // Position of center
    this.cx = (x1 + x2) / 2;
    this.cy = (y1 + y2) / 2;

    // Rigidity (Simplification: proportional to L^3 for benders, or L for shear)
    // Most users use relative stiffness proportional to Length or L^3
    // We'll use a standard relative stiffness k = L for now, but can be updated.
    this.k = this.length; 
  }

  getRigidity() {
    return this.k;
  }

  getCenter() {
    return { x: this.cx, y: this.cy };
  }
}
