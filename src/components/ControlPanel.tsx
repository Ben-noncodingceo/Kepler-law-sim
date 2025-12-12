/**
 * Control Panel Component
 * 
 * Contains:
 * - Scene tabs
 * - Play/Pause/Reset controls
 * - Speed selector
 * - Scene-specific options
 * - Visualization toggles
 */

import React from 'react';
import {
  SceneType,
  SpeedSetting,
  VisualizationOptions,
  MercuryOptions,
  EarthMoonOptions,
  CustomOrbitOptions
} from '../types';
import { CUSTOM_BOUNDS } from '../constants/orbits';
import { Language, Translations } from '../i18n';

interface ControlPanelProps {
  scene: SceneType;
  isPlaying: boolean;
  speed: SpeedSetting;
  visualization: VisualizationOptions;
  mercuryOptions: MercuryOptions;
  earthMoonOptions: EarthMoonOptions;
  customOptions: CustomOrbitOptions;
  language: Language;
  t: Translations;
  onSceneChange: (scene: SceneType) => void;
  onPlayPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: SpeedSetting) => void;
  onVisualizationChange: (options: VisualizationOptions) => void;
  onMercuryOptionsChange: (options: MercuryOptions) => void;
  onEarthMoonOptionsChange: (options: EarthMoonOptions) => void;
  onCustomOptionsChange: (options: CustomOrbitOptions) => void;
  onLanguageChange: (lang: Language) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  scene,
  isPlaying,
  speed,
  visualization,
  mercuryOptions,
  earthMoonOptions,
  customOptions,
  language,
  t,
  onSceneChange,
  onPlayPause,
  onReset,
  onSpeedChange,
  onVisualizationChange,
  onMercuryOptionsChange,
  onEarthMoonOptionsChange,
  onCustomOptionsChange,
  onLanguageChange
}) => {
  const scenes: { id: SceneType; label: string; icon: string }[] = [
    { id: 'earth', label: t.sceneEarth, icon: '🌍' },
    { id: 'earth-moon', label: t.sceneEarthMoon, icon: '🌍🌙' },
    { id: 'mercury', label: t.sceneMercury, icon: '☿️' },
    { id: 'custom', label: t.sceneCustom, icon: '⚙️' }
  ];

  const speeds: { id: SpeedSetting; label: string }[] = [
    { id: 'slow', label: '0.1×' },
    { id: 'medium', label: '0.5×' },
    { id: 'fast', label: '2×' }
  ];

  return (
    <div className="control-panel">
      <div className="panel-header">
        <div className="header-top">
          <h1 className="title">
            <span className="title-icon">🪐</span>
            {t.appTitle}
          </h1>
          <button 
            className="lang-btn"
            onClick={() => onLanguageChange(language === 'zh' ? 'en' : 'zh')}
          >
            {language === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
        <p className="subtitle">{t.appSubtitle}</p>
      </div>

      {/* Scene Tabs */}
      <section className="section">
        <h2 className="section-title">{t.sceneTitle}</h2>
        <div className="scene-tabs">
          {scenes.map(s => (
            <button
              key={s.id}
              className={`tab ${scene === s.id ? 'active' : ''}`}
              onClick={() => onSceneChange(s.id)}
            >
              <span className="tab-icon">{s.icon}</span>
              <span className="tab-label">{s.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Playback Controls */}
      <section className="section">
        <h2 className="section-title">{t.playbackTitle}</h2>
        <div className="playback-controls">
          <button 
            className={`play-btn ${isPlaying ? 'playing' : ''}`}
            onClick={onPlayPause}
          >
            {isPlaying ? t.pause : t.play}
          </button>
          <button className="reset-btn" onClick={onReset}>
            {t.reset}
          </button>
        </div>
        
        <div className="speed-selector">
          <label>{t.speed}:</label>
          <div className="speed-buttons">
            {speeds.map(s => (
              <button
                key={s.id}
                className={`speed-btn ${speed === s.id ? 'active' : ''}`}
                onClick={() => onSpeedChange(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Scene-specific Options */}
      {scene === 'earth-moon' && (
        <section className="section">
          <h2 className="section-title">{t.moonOptionsTitle}</h2>
          <div className="option-row">
            <label>
              <input
                type="checkbox"
                checked={earthMoonOptions.showMoon}
                onChange={e => onEarthMoonOptionsChange({
                  ...earthMoonOptions,
                  showMoon: e.target.checked
                })}
              />
              {t.showMoon}
            </label>
          </div>
          <div className="slider-row">
            <label>{t.moonScale}: {earthMoonOptions.moonScaleFactor}×</label>
            <input
              type="range"
              min="1"
              max="50"
              value={earthMoonOptions.moonScaleFactor}
              onChange={e => onEarthMoonOptionsChange({
                ...earthMoonOptions,
                moonScaleFactor: parseInt(e.target.value)
              })}
            />
          </div>
        </section>
      )}

      {scene === 'mercury' && (
        <section className="section">
          <h2 className="section-title">{t.precessionTitle}</h2>
          <div className="option-row">
            <label>
              <input
                type="checkbox"
                checked={mercuryOptions.precessionEnabled}
                onChange={e => onMercuryOptionsChange({
                  ...mercuryOptions,
                  precessionEnabled: e.target.checked
                })}
              />
              {t.enablePrecession}
            </label>
          </div>
          <div className="slider-row">
            <label>
              {t.magnification}: {mercuryOptions.precessionMultiplier.toLocaleString()}×
            </label>
            <input
              type="range"
              min="1000"
              max="100000"
              step="1000"
              value={mercuryOptions.precessionMultiplier}
              onChange={e => onMercuryOptionsChange({
                ...mercuryOptions,
                precessionMultiplier: parseInt(e.target.value)
              })}
            />
            <span className="hint">{t.exaggeratedNote}</span>
          </div>
          <div className="option-row">
            <label>
              <input
                type="checkbox"
                checked={mercuryOptions.showPerihelionMarker}
                onChange={e => onMercuryOptionsChange({
                  ...mercuryOptions,
                  showPerihelionMarker: e.target.checked
                })}
              />
              {t.showPerihelion}
            </label>
          </div>
        </section>
      )}

      {scene === 'custom' && (
        <section className="section">
          <h2 className="section-title">{t.orbitalParamsTitle}</h2>
          <div className="slider-row">
            <label>
              {t.energy}: {customOptions.energy.toFixed(3)} AU²/yr²
            </label>
            <input
              type="range"
              min={CUSTOM_BOUNDS.energy.min}
              max={CUSTOM_BOUNDS.energy.max}
              step="0.1"
              value={customOptions.energy}
              onChange={e => onCustomOptionsChange({
                ...customOptions,
                energy: parseFloat(e.target.value)
              })}
            />
          </div>
          <div className="slider-row">
            <label>
              {t.angularMomentum}: {customOptions.angularMomentum.toFixed(2)} AU²/yr
            </label>
            <input
              type="range"
              min={CUSTOM_BOUNDS.angularMomentum.min}
              max={CUSTOM_BOUNDS.angularMomentum.max}
              step="0.1"
              value={customOptions.angularMomentum}
              onChange={e => onCustomOptionsChange({
                ...customOptions,
                angularMomentum: parseFloat(e.target.value)
              })}
            />
          </div>
          <div className="slider-row">
            <label>
              {t.initialPhase}: {(customOptions.initialPhase * 180 / Math.PI).toFixed(0)}°
            </label>
            <input
              type="range"
              min="0"
              max={2 * Math.PI}
              step="0.1"
              value={customOptions.initialPhase}
              onChange={e => onCustomOptionsChange({
                ...customOptions,
                initialPhase: parseFloat(e.target.value)
              })}
            />
          </div>
        </section>
      )}

      {/* Visualization Options */}
      <section className="section">
        <h2 className="section-title">{t.visualizationTitle}</h2>
        <div className="option-row">
          <label>
            <input
              type="checkbox"
              checked={visualization.showOrbitPath}
              onChange={e => onVisualizationChange({
                ...visualization,
                showOrbitPath: e.target.checked
              })}
            />
            {t.orbitPath}
          </label>
        </div>
        <div className="option-row">
          <label>
            <input
              type="checkbox"
              checked={visualization.showTrail}
              onChange={e => onVisualizationChange({
                ...visualization,
                showTrail: e.target.checked
              })}
            />
            {t.bodyTrail}
          </label>
        </div>
        <div className="option-row">
          <label>
            <input
              type="checkbox"
              checked={visualization.showAreaSector}
              onChange={e => onVisualizationChange({
                ...visualization,
                showAreaSector: e.target.checked
              })}
            />
            {t.areaSector}
          </label>
        </div>
        <div className="option-row">
          <label>
            <input
              type="checkbox"
              checked={visualization.showVelocityVector}
              onChange={e => onVisualizationChange({
                ...visualization,
                showVelocityVector: e.target.checked
              })}
            />
            {t.velocityVector}
          </label>
        </div>
      </section>
    </div>
  );
};
