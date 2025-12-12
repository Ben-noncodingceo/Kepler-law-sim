/**
 * Orbital Constants and Default Parameters
 * 
 * All distances in AU, time in years, angles in radians
 * Gravitational parameter μ = 4π² AU³/year²
 */

import { MU_SUN, OrbitalElements } from '../physics/kepler';

// ============================================
// Physical Constants
// ============================================

export const MU = MU_SUN;  // 4π² AU³/year²

// ============================================
// Earth Orbital Parameters
// ============================================

export const EARTH_ORBIT: OrbitalElements = {
  a: 1.0,             // 1 AU
  e: 0.0167,          // eccentricity
  omega: Math.PI * 102.9 / 180,  // longitude of perihelion (~102.9°)
  M0: 0,              // mean anomaly at epoch
  mu: MU
};

// ============================================
// Mercury Orbital Parameters
// ============================================

export const MERCURY_ORBIT: OrbitalElements = {
  a: 0.387,           // ~0.387 AU
  e: 0.2056,          // high eccentricity
  omega: Math.PI * 29.1 / 180,  // argument of perihelion
  M0: 0,
  mu: MU
};

// Mercury precession rate (GR prediction): ~43 arcseconds per century
// In radians per orbit: ~5.02e-7 rad/orbit
// For demonstration, we use a magnified value
export const MERCURY_PRECESSION_PER_ORBIT = 5.02e-7;  // radians per orbit (real GR value)
export const MERCURY_PERIOD = 0.241;  // years

// ============================================
// Moon Orbital Parameters (around Earth)
// ============================================

// Moon's actual semi-major axis: ~384,400 km = ~0.00257 AU
// For visualization, we scale this up significantly
export const MOON_ACTUAL_A = 0.00257;  // AU (real value)

export const MOON_ORBIT: OrbitalElements = {
  a: MOON_ACTUAL_A,
  e: 0.0549,          // Moon's eccentricity
  omega: 0,           // simplified
  M0: 0,
  mu: 0.0001184       // μ_Earth in AU³/year² (much smaller than Sun)
};

// Moon orbital period: ~27.3 days = ~0.0748 years
export const MOON_PERIOD = 0.0748;

// Default display scale for Moon orbit (makes it visible relative to Earth's orbit)
export const MOON_DISPLAY_SCALE = 25;

// ============================================
// Visualization Defaults
// ============================================

export const DEFAULT_SPEED_MULTIPLIER = {
  slow: 0.1,
  medium: 0.5,
  fast: 2
};

// Canvas scale: pixels per AU
export const DEFAULT_SCALE = 250;  // px/AU

// Body sizes (visual, not to scale)
export const BODY_SIZES = {
  sun: 20,      // pixels
  earth: 8,
  mercury: 5,
  moon: 4
};

// Colors
export const COLORS = {
  sun: '#FDB813',
  sunGlow: 'rgba(253, 184, 19, 0.3)',
  earth: '#4A90D9',
  earthTrail: 'rgba(74, 144, 217, 0.6)',
  mercury: '#A0522D',
  mercuryTrail: 'rgba(160, 82, 45, 0.6)',
  moon: '#C0C0C0',
  moonTrail: 'rgba(192, 192, 192, 0.6)',
  orbit: 'rgba(255, 255, 255, 0.3)',
  areaSector: 'rgba(255, 200, 100, 0.25)',
  perihelionMarker: '#FF6B6B',
  background: '#0A0E1A'
};

// ============================================
// Custom Orbit Defaults and Bounds
// ============================================

// Default values for custom orbit mode
export const CUSTOM_DEFAULTS = {
  energy: -0.5 * MU,     // ε (gives a=1 AU)
  angularMomentum: 6.28, // h (gives roughly e=0.2)
  initialPhase: 0
};

// Bounds for sliders (elliptical orbits only)
export const CUSTOM_BOUNDS = {
  energy: {
    min: -2 * MU,   // Tighter orbits
    max: -0.1       // Close to parabolic but still bound
  },
  angularMomentum: {
    min: 1,
    max: 12
  },
  maxEccentricity: 0.95
};

// ============================================
// Animation Settings
// ============================================

export const ANIMATION = {
  trailLength: 200,           // Number of trail points
  trailFadeStart: 0.8,        // Start fading at 80% of trail
  areaSectorDuration: 0.05,   // Time span for area sector display (years)
  orbitPathPoints: 720        // Points for orbit path rendering
};

