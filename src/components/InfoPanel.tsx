/**
 * Info Panel Component
 * 
 * Displays real-time orbital information:
 * - Semi-major axis (a)
 * - Eccentricity (e)
 * - Period (T)
 * - Current radius (r)
 * - Current speed (v)
 * - Kepler's third law verification (T²/a³)
 */

import React from 'react';
import { OrbitInfo } from '../types';
import { Translations } from '../i18n';

interface InfoPanelProps {
  info: OrbitInfo;
  simTime: number;
  t: Translations;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ info, simTime, t }) => {
  const formatNumber = (n: number, decimals: number = 4): string => {
    if (!isFinite(n)) return '∞';
    return n.toFixed(decimals);
  };

  const formatAngle = (radians: number): string => {
    const degrees = (radians * 180 / Math.PI) % 360;
    return `${degrees.toFixed(1)}°`;
  };

  const formatTime = (years: number): string => {
    if (years < 0.1) {
      return `${(years * 365.25).toFixed(1)} ${t.days}`;
    }
    return `${years.toFixed(3)} ${t.years}`;
  };

  return (
    <div className="info-panel">
      <h2 className="info-title">{t.orbitalParameters}</h2>
      
      <div className="info-grid">
        <div className="info-item">
          <span className="info-label">{t.semiMajorAxis}</span>
          <span className="info-value">
            <span className="info-symbol">a</span>
            {formatNumber(info.a, 4)} AU
          </span>
        </div>
        
        <div className="info-item">
          <span className="info-label">{t.eccentricity}</span>
          <span className="info-value">
            <span className="info-symbol">e</span>
            {formatNumber(info.e, 4)}
          </span>
        </div>
        
        <div className="info-item">
          <span className="info-label">{t.period}</span>
          <span className="info-value">
            <span className="info-symbol">T</span>
            {formatTime(info.T)}
          </span>
        </div>
        
        <div className="info-item">
          <span className="info-label">{t.currentRadius}</span>
          <span className="info-value">
            <span className="info-symbol">r</span>
            {formatNumber(info.r, 4)} AU
          </span>
        </div>
        
        <div className="info-item">
          <span className="info-label">{t.currentSpeed}</span>
          <span className="info-value">
            <span className="info-symbol">v</span>
            {formatNumber(info.v, 3)} AU/yr
          </span>
        </div>
        
        <div className="info-item">
          <span className="info-label">{t.trueAnomaly}</span>
          <span className="info-value">
            <span className="info-symbol">ν</span>
            {formatAngle(info.nu)}
          </span>
        </div>
      </div>

      <div className="kepler-law">
        <h3 className="kepler-title">{t.keplerThirdLaw}</h3>
        <div className="kepler-equation">
          <span className="equation">T² / a³ = </span>
          <span className="equation-value">
            {info.keplerRatio ? formatNumber(info.keplerRatio, 6) : '—'}
          </span>
        </div>
        <p className="kepler-note">
          {t.keplerThirdNote}
        </p>
      </div>

      <div className="areal-velocity">
        <h3 className="kepler-title">{t.keplerSecondLaw}</h3>
        <div className="kepler-equation">
          <span className="equation">dA/dt = </span>
          <span className="equation-value">
            {formatNumber(info.arealVelocity, 4)} AU²/yr
          </span>
        </div>
        <p className="kepler-note">
          {t.keplerSecondNote}
        </p>
      </div>

      <div className="sim-time">
        <span className="sim-label">{t.simulationTime}:</span>
        <span className="sim-value">{formatTime(simTime)}</span>
      </div>
    </div>
  );
};
