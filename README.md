# KeplerLab 🪐

An interactive web-based demonstration of Kepler's Laws of Planetary Motion. Built with React, TypeScript, and Canvas 2D.

![KeplerLab Screenshot](https://via.placeholder.com/800x400/0A0E1A/FDB813?text=KeplerLab)

## Features

### Four Interactive Scenes

1. **Earth Orbit** - Classic Earth orbiting the Sun on a Kepler ellipse
2. **Earth + Moon** - Dual orbit overlay showing Earth-Sun and Moon-Earth systems
3. **Mercury Precession** - Demonstrates perihelion precession (with exaggeration for visibility)
4. **Custom Orbit** - Define your own orbit using energy (ε) and angular momentum (h) parameters

### Kepler's Laws Visualization

- **First Law**: Elliptical orbits with the Sun at one focus
- **Second Law**: Equal areas swept in equal times (visible with area sector toggle)
- **Third Law**: T²/a³ = constant (displayed in info panel)

### Interactive Controls

- Play/Pause/Reset animation
- Three speed settings (0.5×, 2×, 8×)
- Visualization toggles (orbit path, trail, area sector, velocity vector)
- Scene-specific controls (precession magnification, moon scale, orbital parameters)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Kepler-law-sim

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

### Run Tests

```bash
npm test
```

## Physics Model

### Units

- **Distance**: Astronomical Units (AU)
- **Time**: Years
- **Gravitational Parameter**: μ = 4π² AU³/year²

This unit system gives Earth (a = 1 AU) a period of exactly 1 year.

### Kepler Equation

The core physics uses Kepler's equation solved via Newton-Raphson iteration:

```
M = E - e·sin(E)
```

Where:
- M = Mean anomaly (proportional to time)
- E = Eccentric anomaly (intermediate variable)
- e = Eccentricity

The true anomaly ν is calculated from E:

```
ν = 2·arctan(√((1+e)/(1-e)) · tan(E/2))
```

And the orbital radius:

```
r = a·(1 - e·cos(E))
```

### Energy and Angular Momentum

For the custom orbit mode, orbital elements are derived from specific mechanical energy (ε) and specific angular momentum (h):

```
Semi-latus rectum: p = h²/μ
Eccentricity: e = √(1 + 2εh²/μ²)
Semi-major axis: a = -μ/(2ε)  (for ellipse)
```

### Mercury Precession

The precession simulation adds a time-varying argument of perihelion:

```
ω(t) = ω₀ + ω̇·t
```

The real GR precession rate (~43 arcsec/century) is too small to observe, so a magnification factor (default 50,000×) is applied.

## Project Structure

```
src/
├── physics/
│   ├── kepler.ts      # Kepler equation solver & orbital mechanics
│   └── kepler.test.ts # Unit tests
├── constants/
│   └── orbits.ts      # Orbital parameters & defaults
├── scenes/
│   └── index.ts       # Scene initialization & updates
├── render/
│   └── canvasRenderer.ts  # Canvas 2D rendering
├── components/
│   ├── ControlPanel.tsx   # UI controls
│   └── InfoPanel.tsx      # Orbital info display
├── hooks/
│   └── useSimulation.ts   # Animation loop hook
├── types/
│   └── index.ts       # TypeScript interfaces
├── App.tsx            # Main application
├── App.css            # Styles
└── main.tsx           # Entry point
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play/Pause |
| `R` | Reset simulation |
| `1` | Slow speed (0.5×) |
| `2` | Medium speed (2×) |
| `3` | Fast speed (8×) |

## Adjusting Default Parameters

Orbital parameters are defined in `src/constants/orbits.ts`:

```typescript
// Earth orbit
export const EARTH_ORBIT: OrbitalElements = {
  a: 1.0,           // Semi-major axis (AU)
  e: 0.0167,        // Eccentricity
  omega: ...,       // Argument of perihelion
  M0: 0,            // Initial mean anomaly
  mu: MU            // Gravitational parameter
};
```

Visualization settings:

```typescript
export const BODY_SIZES = {
  sun: 20,      // pixels
  earth: 8,
  mercury: 5,
  moon: 4
};

export const COLORS = {
  sun: '#FDB813',
  earth: '#4A90D9',
  ...
};
```

## Browser Support

- Chrome (latest) ✓
- Safari (latest) ✓
- Firefox (latest) ✓
- Edge (latest) ✓

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Orbital mechanics based on classical Kepler problem solutions
- Inspired by various astronomy education tools
- Built with Vite, React, and TypeScript

