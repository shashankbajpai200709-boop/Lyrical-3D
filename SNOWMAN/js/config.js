/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: CONFIGURATION & PRESETS
 * ============================================================================
 * Centralized, fully reactive state configuration for the 3D environment.
 * Supports presets, persistence via localStorage, import/export JSON,
 * and live parameter updates without reloading the WebGL context.
 * ============================================================================
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'snowman_winter_config_v1';

  // ─── DEFAULT CONFIGURATION ──────────────────────────────────────────
  const DEFAULT_CONFIG = {
    // 1. Environment & Sky
    environment: {
      skyColorTop: '#030816',
      skyColorBottom: '#0d1f3c',
      fogDensity: 0.014,
      fogColor: '#0a162b',
      starsCount: 1200,
      starsTwinkle: true,
      auroraEnabled: true,
      auroraColor1: '#2af598',
      auroraColor2: '#009efd',
      auroraSpeed: 0.8,
      shootingStarsEnabled: true,
      cabinGlow: true,
    },

    // 2. Moon System
    moon: {
      type: 'full', // 'full', 'half', 'crescent', 'new', 'gibbous', 'supermoon'
      colorPreset: 'natural', // 'natural', 'iceBlue', 'pink', 'bloodOrange', 'golden', 'purple', 'lavender', 'cyan', 'custom'
      color: '#f2f6ff',
      size: 14,
      brightness: 2.2,
      glowIntensity: 1.8,
      glowRadius: 2.5,
      halo: true,
      posX: 80,
      posY: 110,
      posZ: -280,
      lightIntensity: 1.4,
      textureDetail: 1.0,
      shadowIntensity: 0.75,
    },

    // 3. Snowfall System
    snowfall: {
      enabled: true,
      density: 4500, // particle count
      speed: 1.2,
      size: 1.4,
      shape: 'round', // 'round', 'star', 'crystal', 'dust'
      windDirection: 45, // degrees
      windStrength: 1.5,
      rotation: true,
      depth: 300,
      brightness: 1.0,
      preset: 'gentle',
    },

    // 4. 3D Snowman
    snowman: {
      height: 1.0,
      headSize: 1.0,
      bodyProportions: 1.0,
      snowColor: '#f0f5fc',
      snowRoughness: 0.75,
      snowSparkle: 0.8,
      hatStyle: 'tophat', // 'tophat', 'beanie', 'none'
      hatColor: '#12151b',
      ribbonColor: '#c92a2a',
      scarfStyle: 'flowing', // 'flowing', 'wrapped', 'classic'
      scarfColor: '#c92a2a',
      scarfWindReaction: 1.0,
      noseShape: 'carrot', // 'carrot', 'icicle', 'button'
      noseColor: '#f76707',
      eyeStyle: 'coal', // 'coal', 'glossy', 'button'
      armsPose: 'welcoming', // 'welcoming', 'waving', 'resting'
      accessory: 'lantern', // 'lantern', 'broom', 'none'
      lanternColor: '#ffb347',
      lanternFlicker: true,
      idleBreathing: true,
      headTracking: true,
      eyesTracking: true,
      preset: 'gentleman',
    },

    // 5. Ground Snow & Interactive Displacement
    ground: {
      depth: 1.2,
      smoothness: 0.8,
      roughness: 0.85,
      reflectivity: 0.35,
      sparkleIntensity: 1.2,
      sparkleDensity: 1.0,
      color: '#e2edfc',
      footprintVisibility: true,
      interactiveDisplacement: true,
      displacementRadius: 2.8,
      displacementDepth: 0.45,
      recoverySpeed: 0.985, // rate at which compressed snow recovers
    },

    // 6. Lighting & Atmosphere
    lighting: {
      sceneBrightness: 1.0,
      moonlightIntensity: 1.5,
      ambientIntensity: 0.45,
      blueAtmosphere: 0.6,
      warmLighting: 0.4,
      snowReflection: 0.7,
      shadowIntensity: 0.6,
      backgroundDarkness: 0.95,
      bloomIntensity: 0.7,
      preset: 'midnightBlue',
    },

    // 7. Camera & Controls
    camera: {
      fov: 52,
      autoRotate: false,
      autoRotateSpeed: 0.4,
      mouseParallax: true,
      parallaxIntensity: 0.5,
      preset: 'wide', // 'wide', 'snowman', 'moon', 'landscape', 'ground'
    },

    // 8. Music & Audio
    music: {
      volume: 0.75,
      muted: false,
      loop: true,
      fadeInDuration: 2.5,
      fadeOutDuration: 1.5,
      proceduralMelody: true, // plays gentle Sia Snowman piano/bells when no file is provided
    },

    // 9. Lyrics Experience
    lyrics: {
      enabled: true,
      fontSize: 1.3, // rem
      glowEffect: true,
      position: 'center-bottom', // 'center-bottom', 'floating-3d', 'top'
      showUpcoming: true,
      syncOffset: 0.0, // seconds manual calibration
    },

    // 10. Performance & Quality
    performance: {
      quality: 'high', // 'ultra', 'high', 'medium', 'low'
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      shadowQuality: 'high',
      postProcessing: true,
      cursorInteraction: true,
      fpsCounter: false,
    }
  };

  // ─── PRESET DEFINITIONS ─────────────────────────────────────────────
  const PRESETS = {
    // Moon Color Presets
    moonColors: {
      natural:     { color: '#f2f6ff', light: '#d8e5ff', glow: '#aaccff' },
      iceBlue:     { color: '#a5d8ff', light: '#74c0fc', glow: '#4dabf7' },
      pink:        { color: '#ffb7d5', light: '#fcc2d7', glow: '#faa2c1' },
      bloodOrange: { color: '#ff6b4a', light: '#ff922b', glow: '#f76707' },
      golden:      { color: '#ffd166', light: '#ffe066', glow: '#fab005' },
      purple:      { color: '#b388ff', light: '#d0bfff', glow: '#9775fa' },
      lavender:    { color: '#e5dbff', light: '#d0bfff', glow: '#b197fc' },
      cyan:        { color: '#66d9e8', light: '#3bc9db', glow: '#15aabf' }
    },

    // Snowfall Presets
    snowfall: {
      gentle: {
        density: 3500, speed: 1.0, size: 1.3, windStrength: 1.0, shape: 'round', brightness: 1.0
      },
      romantic: {
        density: 4500, speed: 0.7, size: 1.6, windStrength: 0.5, shape: 'star', brightness: 1.2
      },
      heavy: {
        density: 8000, speed: 2.4, size: 1.5, windStrength: 3.5, shape: 'crystal', brightness: 0.95
      },
      magical: {
        density: 5500, speed: 0.9, size: 1.8, windStrength: 1.2, shape: 'star', brightness: 1.4
      },
      blizzard: {
        density: 12000, speed: 4.5, size: 1.2, windStrength: 7.0, shape: 'dust', brightness: 0.85
      },
      slowmo: {
        density: 3000, speed: 0.35, size: 2.0, windStrength: 0.2, shape: 'crystal', brightness: 1.3
      }
    },

    // Snowman Presets
    snowman: {
      gentleman: {
        hatStyle: 'tophat', hatColor: '#101319', ribbonColor: '#c92a2a',
        scarfStyle: 'flowing', scarfColor: '#c92a2a', accessory: 'lantern',
        armsPose: 'welcoming', snowColor: '#f0f5fc'
      },
      cozy: {
        hatStyle: 'beanie', hatColor: '#2b8a3e', ribbonColor: '#e9ecef',
        scarfStyle: 'wrapped', scarfColor: '#2b8a3e', accessory: 'broom',
        armsPose: 'resting', snowColor: '#f8f9fa'
      },
      frosty: {
        hatStyle: 'tophat', hatColor: '#1c1f26', ribbonColor: '#1971c2',
        scarfStyle: 'classic', scarfColor: '#1971c2', accessory: 'none',
        armsPose: 'waving', snowColor: '#e7f5ff'
      },
      starlight: {
        hatStyle: 'none', hatColor: '#000000', ribbonColor: '#000000',
        scarfStyle: 'flowing', scarfColor: '#7048e8', accessory: 'lantern',
        armsPose: 'welcoming', snowColor: '#f3f0ff'
      }
    },

    // Lighting Presets
    lighting: {
      midnightBlue: {
        sceneBrightness: 1.0, moonlightIntensity: 1.5, ambientIntensity: 0.45,
        blueAtmosphere: 0.65, warmLighting: 0.35, fogColor: '#0a162b', skyTop: '#030816', skyBottom: '#0d1f3c'
      },
      arcticNight: {
        sceneBrightness: 1.1, moonlightIntensity: 2.0, ambientIntensity: 0.55,
        blueAtmosphere: 0.9, warmLighting: 0.2, fogColor: '#0c1b33', skyTop: '#020611', skyBottom: '#102a4c'
      },
      pinkDream: {
        sceneBrightness: 1.15, moonlightIntensity: 1.6, ambientIntensity: 0.5,
        blueAtmosphere: 0.4, warmLighting: 0.7, fogColor: '#1f1327', skyTop: '#13091e', skyBottom: '#2d1839'
      },
      goldenWinter: {
        sceneBrightness: 1.2, moonlightIntensity: 1.7, ambientIntensity: 0.5,
        blueAtmosphere: 0.3, warmLighting: 0.85, fogColor: '#1c1712', skyTop: '#100c08', skyBottom: '#2b2118'
      },
      purpleFantasy: {
        sceneBrightness: 1.05, moonlightIntensity: 1.5, ambientIntensity: 0.45,
        blueAtmosphere: 0.5, warmLighting: 0.6, fogColor: '#170e28', skyTop: '#0b0618', skyBottom: '#23153c'
      },
      moonlitForest: {
        sceneBrightness: 0.95, moonlightIntensity: 1.8, ambientIntensity: 0.35,
        blueAtmosphere: 0.7, warmLighting: 0.4, fogColor: '#091522', skyTop: '#030a13', skyBottom: '#0f2438'
      },
      deepSpace: {
        sceneBrightness: 0.85, moonlightIntensity: 1.3, ambientIntensity: 0.25,
        blueAtmosphere: 0.5, warmLighting: 0.25, fogColor: '#050a14', skyTop: '#000206', skyBottom: '#081220'
      }
    },

    // Camera Presets (position: [x,y,z], target: [x,y,z], fov)
    camera: {
      wide: {
        pos: [0, 9, 32],
        target: [0, 4.5, 0],
        fov: 52
      },
      snowman: {
        pos: [12, 5.2, 10.5],
        target: [9.5, 4.8, 0],
        fov: 42
      },
      moon: {
        pos: [-10, 16, 26],
        target: [30, 48, -120],
        fov: 46
      },
      landscape: {
        pos: [-24, 15, 38],
        target: [4, 4, -10],
        fov: 58
      },
      ground: {
        pos: [0, 1.2, 14],
        target: [0, 3.5, 0],
        fov: 62
      }
    },

    // Quality Levels
    quality: {
      ultra: {
        density: 8500, shadows: true, shadowMapSize: 2048, aurora: true,
        groundDisplacement: true, bloom: true, stars: 1800, pixelRatio: Math.min(window.devicePixelRatio || 1, 2)
      },
      high: {
        density: 4500, shadows: true, shadowMapSize: 1024, aurora: true,
        groundDisplacement: true, bloom: true, stars: 1200, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.75)
      },
      medium: {
        density: 2200, shadows: false, shadowMapSize: 512, aurora: true,
        groundDisplacement: false, bloom: false, stars: 700, pixelRatio: 1
      },
      low: {
        density: 900, shadows: false, shadowMapSize: 256, aurora: false,
        groundDisplacement: false, bloom: false, stars: 350, pixelRatio: 1
      }
    }
  };

  // ─── STATE MANAGEMENT ───────────────────────────────────────────────
  let currentConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  const listeners = new Set();

  function loadSavedConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Deep merge with defaults to ensure all keys exist
        deepMerge(currentConfig, parsed);
      }
    } catch (e) {
      console.warn('Could not load saved winter config:', e);
    }
  }

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentConfig));
    } catch (e) {
      console.warn('Could not save winter config:', e);
    }
  }

  function deepMerge(target, source) {
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        deepMerge(target[key], source[key]);
      } else if (source[key] !== undefined) {
        target[key] = source[key];
      }
    }
    return target;
  }

  function set(path, value, notify = true) {
    const keys = path.split('.');
    let obj = currentConfig;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]]) obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;

    if (notify) {
      saveConfig();
      notifyListeners(path, value);
    }
  }

  function get(path, fallback = undefined) {
    const keys = path.split('.');
    let obj = currentConfig;
    for (let i = 0; i < keys.length; i++) {
      if (obj === undefined || obj === null) return fallback;
      obj = obj[keys[i]];
    }
    return obj !== undefined ? obj : fallback;
  }

  function notifyListeners(path, value) {
    listeners.forEach(fn => {
      try {
        fn(path, value, currentConfig);
      } catch (err) {
        console.error('Config listener error on ' + path, err);
      }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function resetCategory(category) {
    if (DEFAULT_CONFIG[category]) {
      currentConfig[category] = JSON.parse(JSON.stringify(DEFAULT_CONFIG[category]));
      saveConfig();
      notifyListeners(category, currentConfig[category]);
    }
  }

  function resetAll() {
    currentConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    saveConfig();
    notifyListeners('*', currentConfig);
  }

  function exportJSON() {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(currentConfig, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', 'snowman-winter-settings.json');
    dlAnchor.click();
  }

  function importJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      deepMerge(currentConfig, parsed);
      saveConfig();
      notifyListeners('*', currentConfig);
      return true;
    } catch (e) {
      console.error('Failed to parse settings JSON:', e);
      return false;
    }
  }

  function randomize() {
    const moonColorKeys = Object.keys(PRESETS.moonColors);
    const randomMoonColor = moonColorKeys[Math.floor(Math.random() * moonColorKeys.length)];
    const moonTypes = ['full', 'gibbous', 'crescent', 'supermoon'];
    const randomMoonType = moonTypes[Math.floor(Math.random() * moonTypes.length)];

    const lightingKeys = Object.keys(PRESETS.lighting);
    const randomLighting = lightingKeys[Math.floor(Math.random() * lightingKeys.length)];

    const snowPresets = Object.keys(PRESETS.snowfall);
    const randomSnow = snowPresets[Math.floor(Math.random() * snowPresets.length)];

    const snowmanPresets = Object.keys(PRESETS.snowman);
    const randomSnowman = snowmanPresets[Math.floor(Math.random() * snowmanPresets.length)];

    set('moon.type', randomMoonType, false);
    set('moon.colorPreset', randomMoonColor, false);
    set('moon.color', PRESETS.moonColors[randomMoonColor].color, false);
    set('snowfall.preset', randomSnow, false);
    deepMerge(currentConfig.snowfall, PRESETS.snowfall[randomSnow]);
    set('snowman.preset', randomSnowman, false);
    deepMerge(currentConfig.snowman, PRESETS.snowman[randomSnowman]);
    set('lighting.preset', randomLighting, false);
    deepMerge(currentConfig.lighting, PRESETS.lighting[randomLighting]);

    saveConfig();
    notifyListeners('*', currentConfig);
  }

  // Load on script execution
  loadSavedConfig();

  // Export to window
  window.WinterConfig = {
    get,
    set,
    subscribe,
    resetCategory,
    resetAll,
    randomize,
    exportJSON,
    importJSON,
    state: currentConfig,
    presets: PRESETS,
    defaults: DEFAULT_CONFIG
  };
})();
