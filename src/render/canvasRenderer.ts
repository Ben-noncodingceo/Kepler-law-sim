/**
 * Canvas Renderer for KeplerLab
 * 
 * Handles all 2D canvas rendering:
 * - Background with stars
 * - Sun (central body)
 * - Orbit paths
 * - Planets/bodies with trails
 * - Area sectors (Kepler's second law)
 * - Perihelion markers
 * - Velocity vectors
 */

import { generateOrbitPath, OrbitalElements, trueAnomalyFromEccentric, radiusFromEccentric } from '../physics/kepler';
import { COLORS, BODY_SIZES, ANIMATION } from '../constants/orbits';
import { SceneState, RenderContext, VisualizationOptions, Point, MercuryOptions, BodyState } from '../types';

// ============================================
// Coordinate Transformations
// ============================================

/**
 * Convert AU coordinates to canvas pixels
 */
export function auToPixel(
  x: number,
  y: number,
  ctx: RenderContext
): { px: number; py: number } {
  return {
    px: ctx.centerX + x * ctx.scale,
    py: ctx.centerY - y * ctx.scale  // Y is flipped in canvas
  };
}

// ============================================
// Background Rendering
// ============================================

/**
 * Render starfield background
 */
export function renderBackground(ctx: RenderContext): void {
  const { ctx: c, width, height } = ctx;
  
  // Deep space gradient
  const gradient = c.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, Math.max(width, height) / 1.5
  );
  gradient.addColorStop(0, '#0F1624');
  gradient.addColorStop(0.5, '#0A0E1A');
  gradient.addColorStop(1, '#050810');
  
  c.fillStyle = gradient;
  c.fillRect(0, 0, width, height);
  
  // Stars (deterministic based on position for consistency)
  c.fillStyle = 'rgba(255, 255, 255, 0.8)';
  const seed = 12345;
  const starCount = 150;
  
  for (let i = 0; i < starCount; i++) {
    const hash = (seed * (i + 1) * 16807) % 2147483647;
    const x = (hash % width);
    const y = ((hash * 48271) % 2147483647) % height;
    const size = (hash % 3) * 0.5 + 0.5;
    const alpha = 0.3 + (hash % 100) / 140;
    
    c.globalAlpha = alpha;
    c.beginPath();
    c.arc(x, y, size, 0, Math.PI * 2);
    c.fill();
  }
  
  c.globalAlpha = 1;
}

// ============================================
// Sun Rendering
// ============================================

/**
 * Render the Sun at the center
 */
export function renderSun(ctx: RenderContext): void {
  const { ctx: c, centerX, centerY } = ctx;
  
  // Outer glow
  const glowRadius = BODY_SIZES.sun * 3;
  const glow = c.createRadialGradient(
    centerX, centerY, BODY_SIZES.sun * 0.5,
    centerX, centerY, glowRadius
  );
  glow.addColorStop(0, 'rgba(253, 184, 19, 0.6)');
  glow.addColorStop(0.4, 'rgba(253, 140, 19, 0.3)');
  glow.addColorStop(1, 'rgba(253, 100, 19, 0)');
  
  c.fillStyle = glow;
  c.beginPath();
  c.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
  c.fill();
  
  // Sun body
  const sunGradient = c.createRadialGradient(
    centerX - 5, centerY - 5, 0,
    centerX, centerY, BODY_SIZES.sun
  );
  sunGradient.addColorStop(0, '#FFF8E0');
  sunGradient.addColorStop(0.3, '#FDB813');
  sunGradient.addColorStop(1, '#E8890C');
  
  c.fillStyle = sunGradient;
  c.beginPath();
  c.arc(centerX, centerY, BODY_SIZES.sun, 0, Math.PI * 2);
  c.fill();
}

// ============================================
// Orbit Path Rendering
// ============================================

/**
 * Render an orbit path
 */
export function renderOrbitPath(
  ctx: RenderContext,
  elements: OrbitalElements,
  color: string = COLORS.orbit
): void {
  const { ctx: c } = ctx;
  const points = generateOrbitPath(elements, ANIMATION.orbitPathPoints);
  
  if (points.length < 2) return;
  
  c.strokeStyle = color;
  c.lineWidth = 1;
  c.setLineDash([5, 3]);
  
  c.beginPath();
  const first = auToPixel(points[0].x, points[0].y, ctx);
  c.moveTo(first.px, first.py);
  
  for (let i = 1; i < points.length; i++) {
    const { px, py } = auToPixel(points[i].x, points[i].y, ctx);
    c.lineTo(px, py);
  }
  
  c.closePath();
  c.stroke();
  c.setLineDash([]);
}

// ============================================
// Trail Rendering
// ============================================

/**
 * Render body trail with fade effect
 */
export function renderTrail(
  ctx: RenderContext,
  trail: Point[],
  color: string
): void {
  const { ctx: c } = ctx;
  
  if (trail.length < 2) return;
  
  for (let i = 1; i < trail.length; i++) {
    const progress = i / trail.length;
    const alpha = progress * 0.8;
    
    const start = auToPixel(trail[i - 1].x, trail[i - 1].y, ctx);
    const end = auToPixel(trail[i].x, trail[i].y, ctx);
    
    c.strokeStyle = color;
    c.globalAlpha = alpha;
    c.lineWidth = 2 * progress + 0.5;
    
    c.beginPath();
    c.moveTo(start.px, start.py);
    c.lineTo(end.px, end.py);
    c.stroke();
  }
  
  c.globalAlpha = 1;
}

// ============================================
// Body Rendering
// ============================================

/**
 * Render a celestial body
 */
export function renderBody(
  ctx: RenderContext,
  x: number,
  y: number,
  size: number,
  color: string,
  name?: string
): void {
  const { ctx: c } = ctx;
  const { px, py } = auToPixel(x, y, ctx);
  
  // Glow effect
  const glow = c.createRadialGradient(px, py, 0, px, py, size * 2);
  glow.addColorStop(0, color);
  glow.addColorStop(0.5, color + '80');
  glow.addColorStop(1, 'transparent');
  
  c.fillStyle = glow;
  c.beginPath();
  c.arc(px, py, size * 2, 0, Math.PI * 2);
  c.fill();
  
  // Body
  const bodyGradient = c.createRadialGradient(
    px - size * 0.3, py - size * 0.3, 0,
    px, py, size
  );
  bodyGradient.addColorStop(0, '#FFFFFF');
  bodyGradient.addColorStop(0.3, color);
  bodyGradient.addColorStop(1, adjustBrightness(color, -30));
  
  c.fillStyle = bodyGradient;
  c.beginPath();
  c.arc(px, py, size, 0, Math.PI * 2);
  c.fill();
  
  // Label
  if (name) {
    c.fillStyle = 'rgba(255, 255, 255, 0.7)';
    c.font = '11px "SF Mono", Monaco, monospace';
    c.textAlign = 'center';
    c.fillText(name, px, py + size + 14);
  }
}

// ============================================
// Area Sector Rendering (Kepler's 2nd Law)
// ============================================

/**
 * Calculate the "mean anomaly like" quantity for area calculation.
 * For an ellipse, the area swept from E=0 to E is proportional to (E - e*sin(E))
 * This is analogous to the mean anomaly M in Kepler's equation.
 */
function areaParameter(E: number, e: number): number {
  return E - e * Math.sin(E);
}

/**
 * Find eccentric anomaly E given the area parameter M = E - e*sin(E)
 * This is the inverse of areaParameter, solved via Newton iteration.
 */
function eccentricAnomalyFromAreaParam(M: number, e: number): number {
  // Initial guess
  let E = M;
  
  for (let i = 0; i < 20; i++) {
    const f = E - e * Math.sin(E) - M;
    const fPrime = 1 - e * Math.cos(E);
    const delta = f / fPrime;
    E = E - delta;
    
    if (Math.abs(delta) < 1e-12) break;
  }
  
  return E;
}

/**
 * Generate points along an ellipse arc from E1 to E2.
 * Handles wrap-around when E1 > E2 (crosses 2π boundary).
 */
function generateArcPoints(
  E1: number,
  E2: number,
  a: number,
  e: number,
  omega: number,
  numPoints: number
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  
  // Calculate the angular span (always positive, going forward)
  let deltaE = E2 - E1;
  if (deltaE < 0) {
    deltaE += 2 * Math.PI;
  }
  
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    let E = E1 + t * deltaE;
    
    // Keep E in reasonable range for numerical stability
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
 * Render constant-area sector demonstrating Kepler's 2nd Law.
 * The sector always covers 1/8 of the total ellipse area,
 * but its shape changes: narrow at perihelion, wide at aphelion.
 */
export function renderConstantAreaSector(
  ctx: RenderContext,
  body: BodyState
): void {
  const { ctx: c, centerX, centerY } = ctx;
  const { elements, state } = body;
  const { a, e, omega } = elements;
  
  // Current eccentric anomaly (normalize to [0, 2π))
  let E2 = state.E % (2 * Math.PI);
  if (E2 < 0) E2 += 2 * Math.PI;
  
  // Area fraction for the sector (1/8 of ellipse = 1/8 of full orbit)
  const areaFraction = 1 / 8;
  
  // The "area parameter" at E2: M2 = E2 - e*sin(E2)
  // For 1/8 of the area, we need: M2 - M1 = 2π * (1/8) = π/4
  const M2 = areaParameter(E2, e);
  const M1 = M2 - areaFraction * 2 * Math.PI;
  
  // Find E1 from M1
  const E1 = eccentricAnomalyFromAreaParam(M1, e);
  
  // Generate points along the arc
  const numPoints = 80;
  const points = generateArcPoints(E1, E2, a, e, omega, numPoints);
  
  if (points.length < 2) return;
  
  // Draw filled sector
  c.fillStyle = COLORS.areaSector;
  c.beginPath();
  c.moveTo(centerX, centerY);
  
  for (const pt of points) {
    const { px, py } = auToPixel(pt.x, pt.y, ctx);
    c.lineTo(px, py);
  }
  
  c.closePath();
  c.fill();
  
  // Draw boundary lines
  c.strokeStyle = 'rgba(255, 200, 100, 0.6)';
  c.lineWidth = 2;
  
  // Line from Sun to start of sector
  const startPt = auToPixel(points[0].x, points[0].y, ctx);
  c.beginPath();
  c.moveTo(centerX, centerY);
  c.lineTo(startPt.px, startPt.py);
  c.stroke();
  
  // Line from Sun to end of sector (current position)
  const endPt = auToPixel(points[points.length - 1].x, points[points.length - 1].y, ctx);
  c.beginPath();
  c.moveTo(centerX, centerY);
  c.lineTo(endPt.px, endPt.py);
  c.stroke();
  
  // Draw arc outline
  c.strokeStyle = 'rgba(255, 200, 100, 0.4)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(startPt.px, startPt.py);
  for (let i = 1; i < points.length; i++) {
    const { px, py } = auToPixel(points[i].x, points[i].y, ctx);
    c.lineTo(px, py);
  }
  c.stroke();
}

/**
 * Legacy render area sector (simple triangle between two positions)
 */
export function renderAreaSector(
  ctx: RenderContext,
  x: number,
  y: number,
  prevX: number,
  prevY: number
): void {
  const { ctx: c, centerX, centerY } = ctx;
  
  const current = auToPixel(x, y, ctx);
  const prev = auToPixel(prevX, prevY, ctx);
  
  // Draw sector
  c.fillStyle = COLORS.areaSector;
  c.beginPath();
  c.moveTo(centerX, centerY);
  c.lineTo(prev.px, prev.py);
  c.lineTo(current.px, current.py);
  c.closePath();
  c.fill();
  
  // Radius lines
  c.strokeStyle = 'rgba(255, 200, 100, 0.5)';
  c.lineWidth = 1;
  
  c.beginPath();
  c.moveTo(centerX, centerY);
  c.lineTo(current.px, current.py);
  c.stroke();
}

// ============================================
// Perihelion Marker
// ============================================

/**
 * Render perihelion direction marker
 */
export function renderPerihelionMarker(
  ctx: RenderContext,
  omega: number,
  a: number,
  e: number
): void {
  const { ctx: c, centerX, centerY, scale } = ctx;
  
  // Perihelion distance
  const rPerihelion = a * (1 - e);
  const px = centerX + rPerihelion * Math.cos(omega) * scale;
  const py = centerY - rPerihelion * Math.sin(omega) * scale;
  
  // Direction line from Sun to perihelion
  c.strokeStyle = COLORS.perihelionMarker;
  c.lineWidth = 2;
  c.setLineDash([8, 4]);
  
  c.beginPath();
  c.moveTo(centerX, centerY);
  c.lineTo(px, py);
  c.stroke();
  
  c.setLineDash([]);
  
  // Marker at perihelion
  c.fillStyle = COLORS.perihelionMarker;
  c.beginPath();
  c.arc(px, py, 5, 0, Math.PI * 2);
  c.fill();
  
  // Label
  c.fillStyle = 'rgba(255, 107, 107, 0.9)';
  c.font = '10px "SF Mono", Monaco, monospace';
  c.textAlign = 'center';
  c.fillText('Perihelion', px, py - 12);
}

// ============================================
// Velocity Vector
// ============================================

/**
 * Render velocity vector
 */
export function renderVelocityVector(
  ctx: RenderContext,
  x: number,
  y: number,
  vx: number,
  vy: number,
  scaleFactor: number = 0.03
): void {
  const { ctx: c } = ctx;
  const { px, py } = auToPixel(x, y, ctx);
  
  // Scale velocity for display
  const vxScaled = vx * scaleFactor * ctx.scale;
  const vyScaled = -vy * scaleFactor * ctx.scale;  // Flip Y
  
  const endX = px + vxScaled;
  const endY = py + vyScaled;
  
  // Arrow
  c.strokeStyle = '#4ECDC4';
  c.lineWidth = 2;
  
  c.beginPath();
  c.moveTo(px, py);
  c.lineTo(endX, endY);
  c.stroke();
  
  // Arrowhead
  const angle = Math.atan2(vyScaled, vxScaled);
  const headLen = 8;
  
  c.fillStyle = '#4ECDC4';
  c.beginPath();
  c.moveTo(endX, endY);
  c.lineTo(
    endX - headLen * Math.cos(angle - Math.PI / 6),
    endY - headLen * Math.sin(angle - Math.PI / 6)
  );
  c.lineTo(
    endX - headLen * Math.cos(angle + Math.PI / 6),
    endY - headLen * Math.sin(angle + Math.PI / 6)
  );
  c.closePath();
  c.fill();
}

// ============================================
// Main Render Function
// ============================================

/**
 * Main render function - renders entire scene
 */
export function render(
  canvas: HTMLCanvasElement,
  scene: SceneState,
  options: VisualizationOptions,
  mercuryOptions: MercuryOptions,
  prevPositions: Map<string, Point>
): Map<string, Point> {
  const c = canvas.getContext('2d');
  if (!c) return prevPositions;
  
  const width = canvas.width;
  const height = canvas.height;
  
  // Dynamic scale based on scene
  let scale = 250;  // Default: 250 px/AU
  if (scene.type === 'mercury') {
    scale = 500;  // Zoom in for Mercury
  } else if (scene.type === 'custom') {
    // Adjust scale based on orbit size
    const maxA = Math.max(...scene.bodies.map(b => b.elements.a));
    scale = Math.min(250, 180 / maxA);
  }
  
  const ctx: RenderContext = {
    ctx: c,
    width,
    height,
    scale,
    centerX: width / 2,
    centerY: height / 2
  };
  
  // Clear and draw background
  renderBackground(ctx);
  
  // Draw Sun
  renderSun(ctx);
  
  // Draw orbit paths
  if (options.showOrbitPath) {
    for (const body of scene.bodies) {
      renderOrbitPath(ctx, body.elements, 'rgba(255, 255, 255, 0.2)');
    }
  }
  
  // Track new positions for area sector
  const newPositions = new Map<string, Point>();
  
  // Draw bodies
  for (const body of scene.bodies) {
    // Trail
    if (options.showTrail && body.trail.length > 0) {
      renderTrail(ctx, body.trail, body.trailColor);
    }
    
    // Area sector - constant area (1/8 of ellipse) demonstrating Kepler's 2nd law
    if (options.showAreaSector) {
      renderConstantAreaSector(ctx, body);
    }
    
    // Body
    renderBody(ctx, body.state.x, body.state.y, body.size, body.color, body.name);
    
    // Velocity vector
    if (options.showVelocityVector) {
      renderVelocityVector(
        ctx,
        body.state.x, body.state.y,
        body.state.vx, body.state.vy
      );
    }
    
    newPositions.set(body.name, { x: body.state.x, y: body.state.y });
  }
  
  // Mercury-specific: perihelion marker
  if (scene.type === 'mercury' && mercuryOptions.showPerihelionMarker) {
    const mercury = scene.bodies[0];
    const omega = scene.currentOmega ?? mercury.elements.omega;
    renderPerihelionMarker(ctx, omega, mercury.elements.a, mercury.elements.e);
  }
  
  return newPositions;
}

// ============================================
// Utility Functions
// ============================================

/**
 * Adjust color brightness
 */
function adjustBrightness(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
  return `rgb(${r}, ${g}, ${b})`;
}

