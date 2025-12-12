/**
 * Unit Tests for Kepler Equation Solver
 * 
 * Tests cover:
 * 1. Kepler equation solver accuracy
 * 2. Circular orbit special case (e=0)
 * 3. Various eccentricity ranges
 * 4. Earth orbit returns to initial position after 1 year
 * 5. Energy/angular momentum to orbital elements conversion
 */

import { describe, it, expect } from 'vitest';
import {
  solveKeplerEllipse,
  trueAnomalyFromEccentric,
  radiusFromEccentric,
  stateFromElements,
  orbitalPeriod,
  meanMotion,
  elementsFromEnergyAngularMomentum,
  MU_SUN,
  normalizeAngle,
  OrbitalElements
} from './kepler';

/**
 * Helper to compare angles modulo 2π
 */
function angleResidual(E: number, e: number, M: number): number {
  // Kepler equation: E - e*sin(E) = M
  // Both sides should match modulo 2π
  const lhs = E - e * Math.sin(E);
  const diff = lhs - M;
  // Normalize to [-π, π], handling negative numbers properly
  const twoPi = 2 * Math.PI;
  let normalized = diff % twoPi;
  if (normalized > Math.PI) normalized -= twoPi;
  if (normalized < -Math.PI) normalized += twoPi;
  return Math.abs(normalized);
}

describe('solveKeplerEllipse', () => {
  it('should return E = M for circular orbit (e = 0)', () => {
    const testCases = [0, Math.PI / 4, Math.PI / 2, Math.PI, -Math.PI / 2];
    
    for (const M of testCases) {
      const E = solveKeplerEllipse(M, 0);
      // For e=0, Kepler equation is E = M, so residual should be ~0
      const residual = angleResidual(E, 0, M);
      expect(residual).toBeLessThan(1e-10);
    }
  });

  it('should satisfy Kepler equation E - e*sin(E) = M', () => {
    const testCases = [
      { M: 0.5, e: 0.1 },
      { M: 1.0, e: 0.3 },
      { M: 2.0, e: 0.5 },
      { M: 3.0, e: 0.7 },
      { M: Math.PI, e: 0.2 },
      { M: -1.5, e: 0.4 },
    ];

    for (const { M, e } of testCases) {
      const E = solveKeplerEllipse(M, e);
      const residual = angleResidual(E, e, M);
      expect(residual).toBeLessThan(1e-10);
    }
  });

  it('should handle high eccentricity (e = 0.9)', () => {
    const testCases = [0.1, 1.0, 2.0, 3.0, -1.0, -2.0];
    
    for (const M of testCases) {
      const E = solveKeplerEllipse(M, 0.9);
      const residual = angleResidual(E, 0.9, M);
      expect(residual).toBeLessThan(1e-9);
    }
  });

  it('should handle negative mean anomaly', () => {
    const M = -Math.PI / 3;
    const e = 0.3;
    const E = solveKeplerEllipse(M, e);
    
    // Normalize for comparison
    const normalizedM = normalizeAngle(M);
    const residual = Math.abs(normalizeAngle(E) - e * Math.sin(E) - normalizedM);
    expect(residual).toBeLessThan(1e-8);
  });
});

describe('trueAnomalyFromEccentric', () => {
  it('should return 0 when E = 0', () => {
    const nu = trueAnomalyFromEccentric(0, 0.5);
    expect(Math.abs(nu)).toBeLessThan(1e-10);
  });

  it('should return π when E = π', () => {
    const nu = trueAnomalyFromEccentric(Math.PI, 0.5);
    expect(Math.abs(nu - Math.PI)).toBeLessThan(1e-10);
  });

  it('should equal E for circular orbit (e = 0)', () => {
    const testCases = [0, Math.PI / 4, Math.PI / 2, Math.PI];
    
    for (const E of testCases) {
      const nu = trueAnomalyFromEccentric(E, 0);
      expect(Math.abs(nu - E)).toBeLessThan(1e-10);
    }
  });
});

describe('radiusFromEccentric', () => {
  it('should return a at E = π/2 for low eccentricity', () => {
    const a = 1.0;
    const e = 0.0;
    const r = radiusFromEccentric(a, e, Math.PI / 2);
    expect(Math.abs(r - a)).toBeLessThan(1e-10);
  });

  it('should return a(1-e) at perihelion (E = 0)', () => {
    const a = 1.0;
    const e = 0.2;
    const r = radiusFromEccentric(a, e, 0);
    expect(Math.abs(r - a * (1 - e))).toBeLessThan(1e-10);
  });

  it('should return a(1+e) at aphelion (E = π)', () => {
    const a = 1.0;
    const e = 0.2;
    const r = radiusFromEccentric(a, e, Math.PI);
    expect(Math.abs(r - a * (1 + e))).toBeLessThan(1e-10);
  });
});

describe('orbitalPeriod and meanMotion', () => {
  it('should give T = 1 year for a = 1 AU with μ = 4π²', () => {
    const T = orbitalPeriod(1.0, MU_SUN);
    expect(Math.abs(T - 1.0)).toBeLessThan(1e-10);
  });

  it('should satisfy T = 2π/n', () => {
    const a = 2.0;
    const n = meanMotion(a, MU_SUN);
    const T = orbitalPeriod(a, MU_SUN);
    expect(Math.abs(T - 2 * Math.PI / n)).toBeLessThan(1e-10);
  });

  it('should satisfy Kepler third law: T² ∝ a³', () => {
    const T1 = orbitalPeriod(1.0, MU_SUN);
    const T2 = orbitalPeriod(2.0, MU_SUN);
    
    // T²/a³ should be constant
    const ratio1 = (T1 * T1) / (1.0 * 1.0 * 1.0);
    const ratio2 = (T2 * T2) / (2.0 * 2.0 * 2.0);
    
    expect(Math.abs(ratio1 - ratio2)).toBeLessThan(1e-10);
  });
});

describe('stateFromElements', () => {
  const earthElements: OrbitalElements = {
    a: 1.0,
    e: 0.0167,
    omega: 0,
    M0: 0,
    mu: MU_SUN
  };

  it('should return to approximately the same position after one period', () => {
    const state0 = stateFromElements(earthElements, 0);
    const state1 = stateFromElements(earthElements, 1.0); // 1 year
    
    const dx = state1.x - state0.x;
    const dy = state1.y - state0.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Should return to within 1e-3 AU
    expect(distance).toBeLessThan(1e-3);
  });

  it('should start at perihelion when M0 = 0', () => {
    const state = stateFromElements(earthElements, 0);
    
    // At perihelion, r = a(1-e)
    const expectedR = earthElements.a * (1 - earthElements.e);
    expect(Math.abs(state.r - expectedR)).toBeLessThan(1e-6);
  });

  it('should have maximum speed at perihelion', () => {
    const perihelionState = stateFromElements(earthElements, 0);
    const aphelionState = stateFromElements(earthElements, 0.5); // Half period
    
    expect(perihelionState.v).toBeGreaterThan(aphelionState.v);
  });

  it('should conserve angular momentum (constant h = r × v)', () => {
    const times = [0, 0.25, 0.5, 0.75, 1.0];
    const angularMomenta: number[] = [];
    
    for (const t of times) {
      const state = stateFromElements(earthElements, t);
      // h = |r × v| = |x*vy - y*vx|
      const h = Math.abs(state.x * state.vy - state.y * state.vx);
      angularMomenta.push(h);
    }
    
    // All should be approximately equal
    const h0 = angularMomenta[0];
    for (const h of angularMomenta) {
      expect(Math.abs(h - h0) / h0).toBeLessThan(0.01); // Within 1%
    }
  });
});

describe('elementsFromEnergyAngularMomentum', () => {
  it('should classify circular orbit correctly (e ≈ 0)', () => {
    // For circular orbit: ε = -μ/(2a), h = √(μa)
    const a = 1.0;
    const epsilon = -MU_SUN / (2 * a);
    const h = Math.sqrt(MU_SUN * a);
    
    const result = elementsFromEnergyAngularMomentum(epsilon, h, MU_SUN);
    
    expect(result.type).toBe('circular');
    expect(Math.abs(result.e)).toBeLessThan(1e-5);
    expect(Math.abs(result.a - a)).toBeLessThan(1e-6);
  });

  it('should classify elliptical orbit correctly', () => {
    // For e = 0.5, a = 1: h = √(μ*a*(1-e²)) = √(μ*0.75)
    const a = 1.0;
    const e = 0.5;
    const epsilon = -MU_SUN / (2 * a);
    const h = Math.sqrt(MU_SUN * a * (1 - e * e));
    
    const result = elementsFromEnergyAngularMomentum(epsilon, h, MU_SUN);
    
    expect(result.type).toBe('ellipse');
    expect(Math.abs(result.e - e)).toBeLessThan(1e-6);
  });

  it('should give correct period for ellipse', () => {
    const a = 2.0;
    const epsilon = -MU_SUN / (2 * a);
    const h = Math.sqrt(MU_SUN * a * 0.75); // e = 0.5
    
    const result = elementsFromEnergyAngularMomentum(epsilon, h, MU_SUN);
    
    // T = 2π√(a³/μ)
    const expectedT = 2 * Math.PI * Math.sqrt(a * a * a / MU_SUN);
    expect(Math.abs(result.T - expectedT)).toBeLessThan(1e-6);
  });

  it('should identify parabolic orbit (e = 1, ε = 0)', () => {
    const h = 5.0;
    const epsilon = 0;
    
    const result = elementsFromEnergyAngularMomentum(epsilon, h, MU_SUN);
    
    expect(result.type).toBe('parabola');
    expect(Math.abs(result.e - 1)).toBeLessThan(1e-5);
  });

  it('should identify hyperbolic orbit (ε > 0)', () => {
    const h = 5.0;
    const epsilon = 1.0;
    
    const result = elementsFromEnergyAngularMomentum(epsilon, h, MU_SUN);
    
    expect(result.type).toBe('hyperbola');
    expect(result.e).toBeGreaterThan(1);
  });
});

describe('Integration: Full orbital evolution', () => {
  it('should trace complete ellipse over one period', () => {
    const elements: OrbitalElements = {
      a: 1.5,
      e: 0.3,
      omega: Math.PI / 4,
      M0: 0,
      mu: MU_SUN
    };
    
    const T = orbitalPeriod(elements.a, MU_SUN);
    const numPoints = 100;
    const positions: { x: number; y: number }[] = [];
    
    for (let i = 0; i <= numPoints; i++) {
      const t = (i / numPoints) * T;
      const state = stateFromElements(elements, t);
      positions.push({ x: state.x, y: state.y });
    }
    
    // First and last positions should match
    const dx = positions[numPoints].x - positions[0].x;
    const dy = positions[numPoints].y - positions[0].y;
    expect(Math.sqrt(dx * dx + dy * dy)).toBeLessThan(1e-3);
  });
});

