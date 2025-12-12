/**
 * Internationalization (i18n) for KeplerLab
 * 
 * Supports: Simplified Chinese (default), English
 */

export type Language = 'zh' | 'en';

export interface Translations {
  // App title
  appTitle: string;
  appSubtitle: string;
  
  // Scene names
  sceneTitle: string;
  sceneEarth: string;
  sceneEarthMoon: string;
  sceneMercury: string;
  sceneCustom: string;
  
  // Playback controls
  playbackTitle: string;
  play: string;
  pause: string;
  reset: string;
  speed: string;
  
  // Moon options
  moonOptionsTitle: string;
  showMoon: string;
  moonScale: string;
  
  // Mercury options
  precessionTitle: string;
  enablePrecession: string;
  magnification: string;
  exaggeratedNote: string;
  showPerihelion: string;
  
  // Custom orbit
  orbitalParamsTitle: string;
  energy: string;
  angularMomentum: string;
  initialPhase: string;
  
  // Visualization
  visualizationTitle: string;
  orbitPath: string;
  bodyTrail: string;
  areaSector: string;
  velocityVector: string;
  
  // Info panel
  orbitalParameters: string;
  semiMajorAxis: string;
  eccentricity: string;
  period: string;
  currentRadius: string;
  currentSpeed: string;
  trueAnomaly: string;
  keplerThirdLaw: string;
  keplerThirdNote: string;
  keplerSecondLaw: string;
  keplerSecondNote: string;
  simulationTime: string;
  
  // Units
  days: string;
  years: string;
  
  // Keybinds
  keybindPlayPause: string;
  keybindReset: string;
  keybindSpeed: string;
  
  // Language
  language: string;
}

const zh: Translations = {
  appTitle: 'KeplerLab',
  appSubtitle: '交互式轨道力学演示',
  
  sceneTitle: '场景',
  sceneEarth: '地球',
  sceneEarthMoon: '地球+月球',
  sceneMercury: '水星',
  sceneCustom: '自定义',
  
  playbackTitle: '播放控制',
  play: '▶ 播放',
  pause: '⏸ 暂停',
  reset: '↺ 重置',
  speed: '速度',
  
  moonOptionsTitle: '月球选项',
  showMoon: '显示月球',
  moonScale: '月球轨道缩放',
  
  precessionTitle: '近日点进动',
  enablePrecession: '启用进动',
  magnification: '放大倍数',
  exaggeratedNote: '为便于观察已夸大显示',
  showPerihelion: '显示近日点标记',
  
  orbitalParamsTitle: '轨道参数',
  energy: '比能量 (ε)',
  angularMomentum: '比角动量 (h)',
  initialPhase: '初始相位',
  
  visualizationTitle: '可视化选项',
  orbitPath: '轨道路径',
  bodyTrail: '运动轨迹',
  areaSector: '面积扇形（第二定律）',
  velocityVector: '速度矢量',
  
  orbitalParameters: '轨道参数',
  semiMajorAxis: '半长轴',
  eccentricity: '偏心率',
  period: '周期',
  currentRadius: '当前距离',
  currentSpeed: '当前速度',
  trueAnomaly: '真近点角',
  keplerThirdLaw: '开普勒第三定律',
  keplerThirdNote: '对于日心轨道应等于 1 (μ = 4π²)',
  keplerSecondLaw: '开普勒第二定律',
  keplerSecondNote: '对于给定轨道恒定（面积速度）',
  simulationTime: '模拟时间',
  
  days: '天',
  years: '年',
  
  keybindPlayPause: '播放/暂停',
  keybindReset: '重置',
  keybindSpeed: '速度',
  
  language: '语言'
};

const en: Translations = {
  appTitle: 'KeplerLab',
  appSubtitle: 'Interactive Orbital Mechanics',
  
  sceneTitle: 'Scene',
  sceneEarth: 'Earth',
  sceneEarthMoon: 'Earth + Moon',
  sceneMercury: 'Mercury',
  sceneCustom: 'Custom',
  
  playbackTitle: 'Playback',
  play: '▶ Play',
  pause: '⏸ Pause',
  reset: '↺ Reset',
  speed: 'Speed',
  
  moonOptionsTitle: 'Moon Options',
  showMoon: 'Show Moon',
  moonScale: 'Moon Orbit Scale',
  
  precessionTitle: 'Precession',
  enablePrecession: 'Enable Precession',
  magnification: 'Magnification',
  exaggeratedNote: 'Exaggerated for visibility',
  showPerihelion: 'Show Perihelion Marker',
  
  orbitalParamsTitle: 'Orbital Parameters',
  energy: 'Energy (ε)',
  angularMomentum: 'Angular Momentum (h)',
  initialPhase: 'Initial Phase',
  
  visualizationTitle: 'Visualization',
  orbitPath: 'Orbit Path',
  bodyTrail: 'Body Trail',
  areaSector: 'Area Sector (2nd Law)',
  velocityVector: 'Velocity Vector',
  
  orbitalParameters: 'Orbital Parameters',
  semiMajorAxis: 'Semi-major axis',
  eccentricity: 'Eccentricity',
  period: 'Period',
  currentRadius: 'Current radius',
  currentSpeed: 'Current speed',
  trueAnomaly: 'True anomaly',
  keplerThirdLaw: "Kepler's Third Law",
  keplerThirdNote: 'Should equal 1 for Sun-centered orbits (μ = 4π²)',
  keplerSecondLaw: "Kepler's Second Law",
  keplerSecondNote: 'Constant for any given orbit (equal-area law)',
  simulationTime: 'Simulation Time',
  
  days: 'days',
  years: 'years',
  
  keybindPlayPause: 'Play/Pause',
  keybindReset: 'Reset',
  keybindSpeed: 'Speed',
  
  language: 'Language'
};

export const translations: Record<Language, Translations> = { zh, en };

export function getTranslations(lang: Language): Translations {
  return translations[lang];
}

