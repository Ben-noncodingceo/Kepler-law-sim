/**
 * KeplerLab Main Application
 * 
 * Interactive demonstration of Kepler's Laws of Planetary Motion
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { InfoPanel } from './components/InfoPanel';
import { useSimulation } from './hooks/useSimulation';
import { getOrbitInfo } from './scenes';
import {
  SceneType,
  SpeedSetting,
  VisualizationOptions,
  MercuryOptions,
  EarthMoonOptions,
  CustomOrbitOptions,
  SceneState,
  OrbitInfo
} from './types';
import { CUSTOM_DEFAULTS, MOON_DISPLAY_SCALE } from './constants/orbits';
import { Language, getTranslations } from './i18n';
import './App.css';

function App() {
  // Canvas ref
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Language state (default to Chinese)
  const [language, setLanguage] = useState<Language>('zh');
  const t = getTranslations(language);
  
  // Application state
  const [scene, setScene] = useState<SceneType>('earth');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedSetting>('medium');
  const [simTime, setSimTime] = useState(0);
  const [orbitInfo, setOrbitInfo] = useState<OrbitInfo>({
    a: 1, e: 0.0167, T: 1, r: 1, v: 6.28,
    nu: 0, arealVelocity: 3.14
  });
  
  // Visualization options
  const [visualization, setVisualization] = useState<VisualizationOptions>({
    showTrail: true,
    showAreaSector: false,
    showVelocityVector: false,
    showOrbitPath: true
  });
  
  // Scene-specific options
  const [mercuryOptions, setMercuryOptions] = useState<MercuryOptions>({
    precessionEnabled: true,
    precessionMultiplier: 50000,
    showPerihelionMarker: true
  });
  
  const [earthMoonOptions, setEarthMoonOptions] = useState<EarthMoonOptions>({
    showMoon: true,
    moonScaleFactor: MOON_DISPLAY_SCALE
  });
  
  const [customOptions, setCustomOptions] = useState<CustomOrbitOptions>({
    energy: CUSTOM_DEFAULTS.energy,
    angularMomentum: CUSTOM_DEFAULTS.angularMomentum,
    initialPhase: CUSTOM_DEFAULTS.initialPhase
  });
  
  // State update callback
  const handleStateUpdate = useCallback((sceneState: SceneState, time: number) => {
    setSimTime(time);
    const info = getOrbitInfo(sceneState);
    setOrbitInfo(info);
  }, []);
  
  // Simulation hook
  const { reset } = useSimulation({
    canvasRef,
    sceneType: scene,
    isPlaying,
    speed,
    mercuryOptions,
    earthMoonOptions,
    customOrbitOptions: customOptions,
    visualizationOptions: visualization,
    onStateUpdate: handleStateUpdate
  });
  
  // Handle canvas resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const container = canvasRef.current.parentElement;
        if (container) {
          const rect = container.getBoundingClientRect();
          canvasRef.current.width = rect.width;
          canvasRef.current.height = rect.height;
        }
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Handle scene change
  const handleSceneChange = useCallback((newScene: SceneType) => {
    setScene(newScene);
    setIsPlaying(false);
    setSimTime(0);
  }, []);
  
  // Handle play/pause
  const handlePlayPause = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);
  
  // Handle reset
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setSimTime(0);
    reset();
  }, [reset]);
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      
      switch (e.key) {
        case ' ':
          e.preventDefault();
          handlePlayPause();
          break;
        case 'r':
          handleReset();
          break;
        case '1':
          setSpeed('slow');
          break;
        case '2':
          setSpeed('medium');
          break;
        case '3':
          setSpeed('fast');
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePlayPause, handleReset]);

  return (
    <div className="app">
      <main className="main-content">
        <div className="canvas-container">
          <canvas ref={canvasRef} className="orbit-canvas" />
          <div className="canvas-overlay">
            <div className="keybinds">
              <span><kbd>Space</kbd> {t.keybindPlayPause}</span>
              <span><kbd>R</kbd> {t.keybindReset}</span>
              <span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> {t.keybindSpeed}</span>
            </div>
          </div>
        </div>
        
        <aside className="sidebar">
          <ControlPanel
            scene={scene}
            isPlaying={isPlaying}
            speed={speed}
            visualization={visualization}
            mercuryOptions={mercuryOptions}
            earthMoonOptions={earthMoonOptions}
            customOptions={customOptions}
            language={language}
            t={t}
            onSceneChange={handleSceneChange}
            onPlayPause={handlePlayPause}
            onReset={handleReset}
            onSpeedChange={setSpeed}
            onVisualizationChange={setVisualization}
            onMercuryOptionsChange={setMercuryOptions}
            onEarthMoonOptionsChange={setEarthMoonOptions}
            onCustomOptionsChange={setCustomOptions}
            onLanguageChange={setLanguage}
          />
          
          <InfoPanel
            info={orbitInfo}
            simTime={simTime}
            t={t}
          />
        </aside>
      </main>
    </div>
  );
}

export default App;
