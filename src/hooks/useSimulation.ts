/**
 * Simulation Hook
 * 
 * Manages the animation loop and simulation state
 */

import { useRef, useCallback, useEffect } from 'react';
import { DEFAULT_SPEED_MULTIPLIER } from '../constants/orbits';
import { SpeedSetting, SceneState, MercuryOptions, EarthMoonOptions, CustomOrbitOptions, VisualizationOptions, Point } from '../types';
import { updateScene, initScene, SceneType } from '../scenes';
import { render } from '../render/canvasRenderer';

interface UseSimulationProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  sceneType: SceneType;
  isPlaying: boolean;
  speed: SpeedSetting;
  mercuryOptions: MercuryOptions;
  earthMoonOptions: EarthMoonOptions;
  customOrbitOptions: CustomOrbitOptions;
  visualizationOptions: VisualizationOptions;
  onStateUpdate: (scene: SceneState, simTime: number) => void;
}

export function useSimulation({
  canvasRef,
  sceneType,
  isPlaying,
  speed,
  mercuryOptions,
  earthMoonOptions,
  customOrbitOptions,
  visualizationOptions,
  onStateUpdate
}: UseSimulationProps) {
  const sceneRef = useRef<SceneState | null>(null);
  const simTimeRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const prevPositionsRef = useRef<Map<string, Point>>(new Map());
  
  // Initialize scene
  const initializeScene = useCallback(() => {
    sceneRef.current = initScene(
      sceneType,
      mercuryOptions,
      earthMoonOptions,
      customOrbitOptions
    );
    simTimeRef.current = 0;
    lastFrameTimeRef.current = null;
    prevPositionsRef.current = new Map();
    
    // Initial render
    if (canvasRef.current && sceneRef.current) {
      prevPositionsRef.current = render(
        canvasRef.current,
        sceneRef.current,
        visualizationOptions,
        mercuryOptions,
        prevPositionsRef.current
      );
      onStateUpdate(sceneRef.current, simTimeRef.current);
    }
  }, [sceneType, mercuryOptions, earthMoonOptions, customOrbitOptions, visualizationOptions, canvasRef, onStateUpdate]);
  
  // Reset simulation
  const reset = useCallback(() => {
    initializeScene();
  }, [initializeScene]);
  
  // Animation loop
  const animate = useCallback((timestamp: number) => {
    if (!isPlaying || !canvasRef.current || !sceneRef.current) {
      animationIdRef.current = requestAnimationFrame(animate);
      return;
    }
    
    // Calculate delta time
    if (lastFrameTimeRef.current === null) {
      lastFrameTimeRef.current = timestamp;
    }
    
    const deltaMs = timestamp - lastFrameTimeRef.current;
    lastFrameTimeRef.current = timestamp;
    
    // Update simulation time (convert ms to years with speed multiplier)
    // 1 second real time = speedMultiplier years simulation time
    const speedMultiplier = DEFAULT_SPEED_MULTIPLIER[speed];
    const deltaYears = (deltaMs / 1000) * speedMultiplier;
    simTimeRef.current += deltaYears;
    
    // Update scene
    sceneRef.current = updateScene(
      sceneRef.current,
      simTimeRef.current,
      mercuryOptions,
      earthMoonOptions,
      customOrbitOptions
    );
    
    // Render
    prevPositionsRef.current = render(
      canvasRef.current,
      sceneRef.current,
      visualizationOptions,
      mercuryOptions,
      prevPositionsRef.current
    );
    
    // Callback with updated state
    onStateUpdate(sceneRef.current, simTimeRef.current);
    
    // Continue loop
    animationIdRef.current = requestAnimationFrame(animate);
  }, [isPlaying, speed, mercuryOptions, earthMoonOptions, customOrbitOptions, visualizationOptions, canvasRef, onStateUpdate]);
  
  // Start/stop animation
  useEffect(() => {
    if (isPlaying) {
      lastFrameTimeRef.current = null;  // Reset time tracking
      animationIdRef.current = requestAnimationFrame(animate);
    }
    
    return () => {
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isPlaying, animate]);
  
  // Initialize on scene type change
  useEffect(() => {
    initializeScene();
  }, [sceneType]);  // Only reinit on scene type change
  
  // Handle custom orbit parameter changes
  useEffect(() => {
    if (sceneType === 'custom' && sceneRef.current) {
      // Re-render with new parameters
      sceneRef.current = updateScene(
        sceneRef.current,
        simTimeRef.current,
        mercuryOptions,
        earthMoonOptions,
        customOrbitOptions
      );
      
      if (canvasRef.current) {
        prevPositionsRef.current = render(
          canvasRef.current,
          sceneRef.current,
          visualizationOptions,
          mercuryOptions,
          prevPositionsRef.current
        );
        onStateUpdate(sceneRef.current, simTimeRef.current);
      }
    }
  }, [customOrbitOptions.energy, customOrbitOptions.angularMomentum, customOrbitOptions.initialPhase]);
  
  // Re-render on visualization options change
  useEffect(() => {
    if (canvasRef.current && sceneRef.current) {
      prevPositionsRef.current = render(
        canvasRef.current,
        sceneRef.current,
        visualizationOptions,
        mercuryOptions,
        prevPositionsRef.current
      );
    }
  }, [visualizationOptions, mercuryOptions, canvasRef]);
  
  return {
    reset,
    simTime: simTimeRef.current
  };
}

