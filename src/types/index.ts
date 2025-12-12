/**
 * Type definitions for KeplerLab
 */

import { OrbitalElements, OrbitalState, DerivedElements } from '../physics/kepler';

// ============================================
// Scene Types
// ============================================

export type SceneType = 'earth' | 'earth-moon' | 'mercury' | 'custom';

export type SpeedSetting = 'slow' | 'medium' | 'fast';

// ============================================
// State Interfaces
// ============================================

export interface SimulationState {
  isPlaying: boolean;
  speed: SpeedSetting;
  simTime: number;  // Simulation time in years
}

export interface VisualizationOptions {
  showTrail: boolean;
  showAreaSector: boolean;
  showVelocityVector: boolean;
  showOrbitPath: boolean;
}

export interface MercuryOptions {
  precessionEnabled: boolean;
  precessionMultiplier: number;  // Magnification factor
  showPerihelionMarker: boolean;
}

export interface EarthMoonOptions {
  showMoon: boolean;
  moonScaleFactor: number;  // Display scale for moon orbit
}

export interface CustomOrbitOptions {
  energy: number;         // Specific mechanical energy
  angularMomentum: number; // Specific angular momentum
  initialPhase: number;    // Initial mean anomaly
}

// ============================================
// Body State
// ============================================

export interface BodyState {
  name: string;
  elements: OrbitalElements;
  state: OrbitalState;
  color: string;
  trailColor: string;
  size: number;
  trail: { x: number; y: number }[];
}

// ============================================
// Scene State
// ============================================

export interface SceneState {
  type: SceneType;
  bodies: BodyState[];
  derivedElements?: DerivedElements;  // For custom orbit mode
  currentOmega?: number;  // For Mercury precession
}

// ============================================
// Full Application State
// ============================================

export interface AppState {
  scene: SceneType;
  simulation: SimulationState;
  visualization: VisualizationOptions;
  mercuryOptions: MercuryOptions;
  earthMoonOptions: EarthMoonOptions;
  customOrbitOptions: CustomOrbitOptions;
}

// ============================================
// Info Panel Data
// ============================================

export interface OrbitInfo {
  a: number;        // Semi-major axis (AU)
  e: number;        // Eccentricity
  T: number;        // Period (years)
  r: number;        // Current radius (AU)
  v: number;        // Current speed (AU/year)
  nu: number;       // True anomaly (radians)
  arealVelocity: number;  // dA/dt (AU²/year)
  keplerRatio?: number;   // T²/a³ (should be ~1 for Sun-centered)
}

// ============================================
// Rendering Types
// ============================================

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scale: number;        // pixels per AU
  centerX: number;
  centerY: number;
}

export interface Point {
  x: number;
  y: number;
}

