/**
 * Kepler Equation Solver and Orbital Mechanics
 * 
 * Units: AU (distance), year (time), μ = 4π² AU³/year² (gravitational parameter)
 * 
 * This module implements the Kepler equation solver using Newton-Raphson iteration
 * and provides functions for orbital state calculations.
 */

// Gravitational parameter for the Sun: μ = GM = 4π² AU³/year²
// This gives T = 1 year for a = 1 AU (Earth's orbit)
export const MU_SUN = 4 * Math.PI * Math.PI;

// Maximum iterations for Newton-Raphson
const MAX_ITERATIONS = 20;
// Convergence threshold
const EPSILON = 1e-10;

/**
 * Normalize angle to [0, 2π)
 */
export function normalizeAngle(angle: number): number {
  const twoPi = 2 * Math.PI;
  let normalized = angle % twoPi;
  if (normalized < 0) normalized += twoPi;
  return normalized;
}

/**
 * Normalize angle to [-π, π)
 */
export function normalizeAnglePi(angle: number): number {
  let normalized = normalizeAngle(angle);
  if (normalized >= Math.PI) normalized -= 2 * Math.PI;
  return normalized;
}

/**
 * Solve Kepler's equation: E - e*sin(E) = M
 * 
 * Uses Newton-Raphson iteration: E_{n+1} = E_n - (E_n - e*sin(E_n) - M) / (1 - e*cos(E_n))
 * 
 * @param M Mean anomaly (radians)
 * @param e Eccentricity (0 <= e < 1 for ellipse)
 * @returns E Eccentric anomaly (radians)
 */
export function solveKeplerEllipse(M: number, e: number): number {
  // Normalize M to [-π, π] for better convergence
  const Mnorm = normalizeAnglePi(M);
  
  // Initial guess: E = M for low eccentricity, better guess for high e
  let E = e < 0.8 ? Mnorm : Mnorm + e * Math.sign(Math.sin(Mnorm));
  
  // Special case: circular orbit
  if (e === 0) return Mnorm;
  
  // Newton-Raphson iteration
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const sinE = Math.sin(E);
    const cosE = Math.cos(E);
    const f = E - e * sinE - Mnorm;
    const fPrime = 1 - e * cosE;
    
    const deltaE = f / fPrime;
    E = E - deltaE;
    
    if (Math.abs(deltaE) < EPSILON) {
      break;
    }
  }
  
  return E;
}

/**
 * Calculate true anomaly from eccentric anomaly
 * 
 * ν = 2 * arctan(sqrt((1+e)/(1-e)) * tan(E/2))
 */
export function trueAnomalyFromEccentric(E: number, e: number): number {
  const halfE = E / 2;
  const tanHalfE = Math.tan(halfE);
  const factor = Math.sqrt((1 + e) / (1 - e));
  return 2 * Math.atan(factor * tanHalfE);
}

/**
 * Calculate orbital radius from semi-major axis and eccentric anomaly
 * 
 * r = a * (1 - e * cos(E))
 */
export function radiusFromEccentric(a: number, e: number, E: number): number {
  return a * (1 - e * Math.cos(E));
}

/**
 * Calculate orbital radius from semi-latus rectum and true anomaly
 * 
 * r = p / (1 + e * cos(ν))
 */
export function radiusFromTrue(p: number, e: number, nu: number): number {
  return p / (1 + e * Math.cos(nu));
}

/**
 * Orbital state at a given time
 */
export interface OrbitalState {
  x: number;          // x position (AU)
  y: number;          // y position (AU)
  r: number;          // radial distance (AU)
  nu: number;         // true anomaly (radians)
  E: number;          // eccentric anomaly (radians)
  M: number;          // mean anomaly (radians)
  vx: number;         // x velocity (AU/year)
  vy: number;         // y velocity (AU/year)
  v: number;          // speed (AU/year)
}

/**
 * Orbital elements
 */
export interface OrbitalElements {
  a: number;          // semi-major axis (AU)
  e: number;          // eccentricity
  omega: number;      // argument of perihelion (radians)
  M0: number;         // mean anomaly at epoch (radians)
  mu: number;         // gravitational parameter
}

/**
 * Calculate mean motion (n) from semi-major axis
 * n = sqrt(μ/a³)
 */
export function meanMotion(a: number, mu: number = MU_SUN): number {
  return Math.sqrt(mu / (a * a * a));
}

/**
 * Calculate orbital period from semi-major axis
 * T = 2π / n = 2π * sqrt(a³/μ)
 */
export function orbitalPeriod(a: number, mu: number = MU_SUN): number {
  return 2 * Math.PI / meanMotion(a, mu);
}

/**
 * Calculate complete orbital state from elements and time
 * 
 * @param elements Orbital elements
 * @param t Time since epoch (years)
 * @returns Complete orbital state
 */
export function stateFromElements(elements: OrbitalElements, t: number): OrbitalState {
  const { a, e, omega, M0, mu } = elements;
  
  // Calculate mean anomaly at time t
  const n = meanMotion(a, mu);
  const M = M0 + n * t;
  
  // Solve Kepler equation for eccentric anomaly
  const E = solveKeplerEllipse(M, e);
  
  // Calculate true anomaly
  const nu = trueAnomalyFromEccentric(E, e);
  
  // Calculate radius
  const r = radiusFromEccentric(a, e, E);
  
  // Position in orbital plane (with argument of perihelion)
  const angle = nu + omega;
  const x = r * Math.cos(angle);
  const y = r * Math.sin(angle);
  
  // Velocity calculation
  // v = sqrt(μ * (2/r - 1/a)) from vis-viva equation
  const vMag = Math.sqrt(mu * (2 / r - 1 / a));
  
  // Velocity direction is perpendicular to radius in the direction of motion
  // For ellipse: v_r = (n*a*e*sin(E)) / sqrt(1-e²*sin²(E))
  // v_θ = (n*a*sqrt(1-e²)) / (1-e*cos(E))
  // Simplified using angular momentum: h = r * v_θ = sqrt(μ * a * (1-e²))
  const h = Math.sqrt(mu * a * (1 - e * e));
  const vTheta = h / r;  // tangential velocity
  const vRadial = mu * e * Math.sin(nu) / h;  // radial velocity
  
  // Convert to Cartesian
  const vx = vRadial * Math.cos(angle) - vTheta * Math.sin(angle);
  const vy = vRadial * Math.sin(angle) + vTheta * Math.cos(angle);
  
  return {
    x, y, r, nu, E, M,
    vx, vy, v: vMag
  };
}

/**
 * Orbit type classification
 */
export type OrbitType = 'circular' | 'ellipse' | 'parabola' | 'hyperbola';

/**
 * Elements derived from energy and angular momentum
 */
export interface DerivedElements {
  e: number;          // eccentricity
  p: number;          // semi-latus rectum
  a: number;          // semi-major axis (NaN for parabola)
  type: OrbitType;    // orbit type
  T: number;          // period (Infinity for non-bound orbits)
}

/**
 * Calculate orbital elements from specific energy and angular momentum
 * 
 * Specific energy: ε = v²/2 - μ/r
 * Specific angular momentum: h = |r × v|
 * 
 * Relations:
 * - p = h²/μ (semi-latus rectum)
 * - e = sqrt(1 + 2εh²/μ²)
 * - a = -μ/(2ε) for ellipse/hyperbola
 * 
 * @param epsilon Specific mechanical energy (AU²/year²)
 * @param h Specific angular momentum (AU²/year)
 * @param mu Gravitational parameter
 */
export function elementsFromEnergyAngularMomentum(
  epsilon: number,
  h: number,
  mu: number = MU_SUN
): DerivedElements {
  // Semi-latus rectum
  const p = (h * h) / mu;
  
  // Eccentricity
  const eSq = 1 + (2 * epsilon * h * h) / (mu * mu);
  const e = Math.sqrt(Math.max(0, eSq)); // Clamp to avoid sqrt of negative
  
  // Determine orbit type and calculate a
  let type: OrbitType;
  let a: number;
  let T: number;
  
  if (Math.abs(e) < 1e-6) {
    type = 'circular';
    a = p;
    T = orbitalPeriod(a, mu);
  } else if (e < 1 - 1e-6) {
    type = 'ellipse';
    a = -mu / (2 * epsilon);
    T = orbitalPeriod(a, mu);
  } else if (Math.abs(e - 1) < 1e-6) {
    type = 'parabola';
    a = Infinity;
    T = Infinity;
  } else {
    type = 'hyperbola';
    a = -mu / (2 * epsilon);  // Negative for hyperbola
    T = Infinity;
  }
  
  return { e, p, a, type, T };
}

/**
 * Calculate energy and angular momentum bounds for elliptical orbits
 * 
 * For a bound elliptical orbit:
 * - ε < 0
 * - e < 1 => 2εh²/μ² > -1 => h² > -μ²/(2ε)
 * 
 * Given h, the minimum energy for bound orbit is ε_min = -μ²/(2h²) (e=0, circular)
 * Maximum energy is ε = 0 (e=1, parabolic escape)
 * 
 * @param h Angular momentum
 * @param mu Gravitational parameter
 */
export function energyBoundsForH(h: number, mu: number = MU_SUN): { min: number; max: number } {
  const minEnergy = -mu * mu / (2 * h * h);
  return { min: minEnergy, max: 0 };
}

/**
 * Calculate angular momentum bounds for given energy (must be negative for ellipse)
 * 
 * For e ∈ [0, 1): h_min = μ/sqrt(-2ε) (circular), h_max → ∞ (but e→1)
 * For practical purposes, we limit e < 0.95
 */
export function angularMomentumBoundsForE(
  epsilon: number,
  maxE: number = 0.95,
  mu: number = MU_SUN
): { min: number; max: number } {
  if (epsilon >= 0) {
    return { min: 0, max: Infinity };
  }
  
  // h_min for circular orbit (e=0): h² = -μ²/(2ε) => h = μ/sqrt(-2ε)
  const hMin = mu / Math.sqrt(-2 * epsilon);
  
  // h_max for e = maxE: e² = 1 + 2εh²/μ² => h² = (e² - 1)μ²/(2ε)
  const hMaxSq = (maxE * maxE - 1) * mu * mu / (2 * epsilon);
  const hMax = Math.sqrt(Math.abs(hMaxSq));
  
  return { min: hMin, max: hMax };
}

/**
 * Generate orbit path points for rendering
 * 
 * Samples the orbit uniformly in eccentric anomaly for better point distribution
 * 
 * @param elements Orbital elements
 * @param numPoints Number of points to generate
 */
export function generateOrbitPath(
  elements: OrbitalElements,
  numPoints: number = 360
): { x: number; y: number }[] {
  const { a, e, omega } = elements;
  const points: { x: number; y: number }[] = [];
  
  for (let i = 0; i <= numPoints; i++) {
    const E = (2 * Math.PI * i) / numPoints;
    const nu = trueAnomalyFromEccentric(E, e);
    const r = radiusFromEccentric(a, e, E);
    
    const angle = nu + omega;
    points.push({
      x: r * Math.cos(angle),
      y: r * Math.sin(angle)
    });
  }
  
  return points;
}

/**
 * Calculate area swept by radius vector between two true anomalies
 * 
 * For an ellipse: A = (ab/2) * (E2 - E1 - e*(sin(E2) - sin(E1)))
 * where a, b are semi-major and semi-minor axes, E is eccentric anomaly
 * 
 * This demonstrates Kepler's second law: dA/dt = h/2 = constant
 */
export function areaSector(
  elements: OrbitalElements,
  nu1: number,
  nu2: number
): number {
  const { a, e } = elements;
  const b = a * Math.sqrt(1 - e * e);  // semi-minor axis
  
  // Convert true anomalies to eccentric anomalies
  const tanHalfNu1 = Math.tan(nu1 / 2);
  const tanHalfNu2 = Math.tan(nu2 / 2);
  const factor = Math.sqrt((1 - e) / (1 + e));
  
  const E1 = 2 * Math.atan(factor * tanHalfNu1);
  const E2 = 2 * Math.atan(factor * tanHalfNu2);
  
  // Area swept
  const area = (a * b / 2) * (E2 - E1 - e * (Math.sin(E2) - Math.sin(E1)));
  
  return Math.abs(area);
}

/**
 * Calculate areal velocity (rate of area sweep)
 * 
 * dA/dt = h/2 = sqrt(μ * a * (1-e²)) / 2
 * 
 * This is constant for a given orbit (Kepler's second law)
 */
export function arealVelocity(elements: OrbitalElements): number {
  const { a, e, mu } = elements;
  const h = Math.sqrt(mu * a * (1 - e * e));
  return h / 2;
}

