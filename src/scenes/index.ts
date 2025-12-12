/**
 * Scene Management
 * 
 * Handles initialization and state updates for all four scene types:
 * 1. Earth - Simple Earth orbiting Sun
 * 2. Earth+Moon - Earth with Moon overlay
 * 3. Mercury - Mercury with optional precession
 * 4. Custom - User-defined energy/angular momentum
 */

import {
  stateFromElements,
  orbitalPeriod,
  arealVelocity,
  elementsFromEnergyAngularMomentum,
  OrbitalElements
} from '../physics/kepler';

import {
  EARTH_ORBIT,
  MERCURY_ORBIT,
  MOON_ORBIT,
  MERCURY_PRECESSION_PER_ORBIT,
  MERCURY_PERIOD,
  COLORS,
  BODY_SIZES,
  MU
} from '../constants/orbits';

import {
  SceneType,
  BodyState,
  SceneState,
  MercuryOptions,
  EarthMoonOptions,
  CustomOrbitOptions,
  OrbitInfo
} from '../types';

// Re-export SceneType for use in hooks
export type { SceneType };

// ============================================
// Earth Scene
// ============================================

export function initEarthScene(): SceneState {
  const state = stateFromElements(EARTH_ORBIT, 0);
  
  const earth: BodyState = {
    name: 'Earth',
    elements: { ...EARTH_ORBIT },
    state,
    color: COLORS.earth,
    trailColor: COLORS.earthTrail,
    size: BODY_SIZES.earth,
    trail: []
  };
  
  return {
    type: 'earth',
    bodies: [earth]
  };
}

export function updateEarthScene(scene: SceneState, simTime: number): SceneState {
  const earth = scene.bodies[0];
  const newState = stateFromElements(earth.elements, simTime);
  
  // Update trail
  const trail = [...earth.trail, { x: newState.x, y: newState.y }];
  if (trail.length > 200) trail.shift();
  
  return {
    ...scene,
    bodies: [{
      ...earth,
      state: newState,
      trail
    }]
  };
}

// ============================================
// Earth + Moon Scene
// ============================================

export function initEarthMoonScene(options: EarthMoonOptions): SceneState {
  const earthState = stateFromElements(EARTH_ORBIT, 0);
  
  // Moon orbit uses Earth's μ (much smaller)
  const moonLocalState = stateFromElements(MOON_ORBIT, 0);
  
  // Scale moon position for visibility
  const scale = options.moonScaleFactor;
  const moonState = {
    ...moonLocalState,
    x: earthState.x + moonLocalState.x * scale,
    y: earthState.y + moonLocalState.y * scale
  };
  
  const earth: BodyState = {
    name: 'Earth',
    elements: { ...EARTH_ORBIT },
    state: earthState,
    color: COLORS.earth,
    trailColor: COLORS.earthTrail,
    size: BODY_SIZES.earth,
    trail: []
  };
  
  const moon: BodyState = {
    name: 'Moon',
    elements: { ...MOON_ORBIT },
    state: moonState,
    color: COLORS.moon,
    trailColor: COLORS.moonTrail,
    size: BODY_SIZES.moon,
    trail: []
  };
  
  return {
    type: 'earth-moon',
    bodies: [earth, moon]
  };
}

export function updateEarthMoonScene(
  scene: SceneState,
  simTime: number,
  options: EarthMoonOptions
): SceneState {
  const earthBody = scene.bodies[0];
  const moonBody = scene.bodies[1];
  
  // Update Earth
  const earthState = stateFromElements(earthBody.elements, simTime);
  const earthTrail = [...earthBody.trail, { x: earthState.x, y: earthState.y }];
  if (earthTrail.length > 200) earthTrail.shift();
  
  // Update Moon (if visible)
  let updatedMoon = moonBody;
  if (options.showMoon) {
    // Moon's orbital time is independent (uses its own period)
    // We calculate moon's local position, then add to Earth
    const moonLocalState = stateFromElements(moonBody.elements, simTime);
    
    const scale = options.moonScaleFactor;
    const moonState = {
      ...moonLocalState,
      x: earthState.x + moonLocalState.x * scale,
      y: earthState.y + moonLocalState.y * scale,
      vx: earthState.vx + moonLocalState.vx * scale,
      vy: earthState.vy + moonLocalState.vy * scale
    };
    
    const moonTrail = [...moonBody.trail, { x: moonState.x, y: moonState.y }];
    if (moonTrail.length > 200) moonTrail.shift();
    
    updatedMoon = {
      ...moonBody,
      state: moonState,
      trail: moonTrail
    };
  }
  
  return {
    ...scene,
    bodies: [
      { ...earthBody, state: earthState, trail: earthTrail },
      updatedMoon
    ]
  };
}

// ============================================
// Mercury Precession Scene
// ============================================

export function initMercuryScene(_options: MercuryOptions): SceneState {
  const state = stateFromElements(MERCURY_ORBIT, 0);
  
  const mercury: BodyState = {
    name: 'Mercury',
    elements: { ...MERCURY_ORBIT },
    state,
    color: COLORS.mercury,
    trailColor: COLORS.mercuryTrail,
    size: BODY_SIZES.mercury,
    trail: []
  };
  
  return {
    type: 'mercury',
    bodies: [mercury],
    currentOmega: MERCURY_ORBIT.omega
  };
}

export function updateMercuryScene(
  scene: SceneState,
  simTime: number,
  options: MercuryOptions
): SceneState {
  const mercury = scene.bodies[0];
  
  // Calculate precession if enabled
  let currentOmega = MERCURY_ORBIT.omega;
  if (options.precessionEnabled) {
    // Precession rate: radians per year
    const precessionRate = (MERCURY_PRECESSION_PER_ORBIT / MERCURY_PERIOD) * options.precessionMultiplier;
    currentOmega = MERCURY_ORBIT.omega + precessionRate * simTime;
  }
  
  // Create elements with current omega
  const elements: OrbitalElements = {
    ...mercury.elements,
    omega: currentOmega
  };
  
  const newState = stateFromElements(elements, simTime);
  
  // Update trail
  const trail = [...mercury.trail, { x: newState.x, y: newState.y }];
  if (trail.length > 500) trail.shift();  // Longer trail for precession
  
  return {
    ...scene,
    bodies: [{
      ...mercury,
      elements,
      state: newState,
      trail
    }],
    currentOmega
  };
}

// ============================================
// Custom Orbit Scene
// ============================================

export function initCustomScene(options: CustomOrbitOptions): SceneState {
  const derived = elementsFromEnergyAngularMomentum(
    options.energy,
    options.angularMomentum,
    MU
  );
  
  // Only support elliptical orbits in MVP - we clamp e below
  
  const elements: OrbitalElements = {
    a: derived.a,
    e: Math.min(derived.e, 0.95),
    omega: 0,
    M0: options.initialPhase,
    mu: MU
  };
  
  const state = stateFromElements(elements, 0);
  
  const body: BodyState = {
    name: 'Custom',
    elements,
    state,
    color: '#E8B4B8',  // Soft pink
    trailColor: 'rgba(232, 180, 184, 0.6)',
    size: 8,
    trail: []
  };
  
  return {
    type: 'custom',
    bodies: [body],
    derivedElements: derived
  };
}

export function updateCustomScene(
  scene: SceneState,
  simTime: number,
  options: CustomOrbitOptions
): SceneState {
  // Recalculate elements from energy/angular momentum in case they changed
  const derived = elementsFromEnergyAngularMomentum(
    options.energy,
    options.angularMomentum,
    MU
  );
  
  const body = scene.bodies[0];
  
  // Check if orbital elements need updating
  const newA = derived.a;
  const newE = Math.min(derived.e, 0.95);
  
  const elementsChanged = 
    Math.abs(body.elements.a - newA) > 1e-6 ||
    Math.abs(body.elements.e - newE) > 1e-6 ||
    Math.abs(body.elements.M0 - options.initialPhase) > 1e-6;
  
  const elements: OrbitalElements = {
    a: newA,
    e: newE,
    omega: 0,
    M0: options.initialPhase,
    mu: MU
  };
  
  const newState = stateFromElements(elements, simTime);
  
  // Clear trail if elements changed, otherwise update
  let trail = elementsChanged ? [] : [...body.trail, { x: newState.x, y: newState.y }];
  if (trail.length > 200) trail.shift();
  
  return {
    ...scene,
    bodies: [{
      ...body,
      elements,
      state: newState,
      trail
    }],
    derivedElements: derived
  };
}

// ============================================
// Scene Initialization Factory
// ============================================

export function initScene(
  type: SceneType,
  mercuryOptions: MercuryOptions,
  earthMoonOptions: EarthMoonOptions,
  customOptions: CustomOrbitOptions
): SceneState {
  switch (type) {
    case 'earth':
      return initEarthScene();
    case 'earth-moon':
      return initEarthMoonScene(earthMoonOptions);
    case 'mercury':
      return initMercuryScene(mercuryOptions);
    case 'custom':
      return initCustomScene(customOptions);
  }
}

export function updateScene(
  scene: SceneState,
  simTime: number,
  mercuryOptions: MercuryOptions,
  earthMoonOptions: EarthMoonOptions,
  customOptions: CustomOrbitOptions
): SceneState {
  switch (scene.type) {
    case 'earth':
      return updateEarthScene(scene, simTime);
    case 'earth-moon':
      return updateEarthMoonScene(scene, simTime, earthMoonOptions);
    case 'mercury':
      return updateMercuryScene(scene, simTime, mercuryOptions);
    case 'custom':
      return updateCustomScene(scene, simTime, customOptions);
  }
}

// ============================================
// Info Extraction
// ============================================

export function getOrbitInfo(scene: SceneState, bodyIndex: number = 0): OrbitInfo {
  const body = scene.bodies[bodyIndex];
  if (!body) {
    return {
      a: 0, e: 0, T: 0, r: 0, v: 0, nu: 0,
      arealVelocity: 0
    };
  }
  
  const { elements, state } = body;
  const T = orbitalPeriod(elements.a, elements.mu);
  const areal = arealVelocity(elements);
  
  // Kepler's third law: T²/a³ = 4π²/μ ≈ 1 for μ = 4π²
  const keplerRatio = (T * T) / (elements.a * elements.a * elements.a);
  
  return {
    a: elements.a,
    e: elements.e,
    T,
    r: state.r,
    v: state.v,
    nu: state.nu,
    arealVelocity: areal,
    keplerRatio
  };
}

