/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: SETTINGS & HUD UI ENGINE
 * ============================================================================
 * Comprehensive glassmorphic floating settings interface with 10 categories:
 * 1. Environment, 2. Moon, 3. Snowfall, 4. Snowman, 5. Ground,
 * 6. Lighting, 7. Camera, 8. Music, 9. Lyrics, 10. Performance
 * Includes live two-way data binding, presets, JSON import/export,
 * audio player HUD, and keyboard shortcuts.
 * ============================================================================
 */

(function () {
  'use strict';

  class WinterUIManager {
    constructor() {
      this.panel = null;
      this.musicPlayerHUD = null;
      this.activeTab = 'moon';
      this.isOpen = false;

      this.initHUD();
      this.initSettingsPanel();
      this.initKeyboardShortcuts();
      this.bindAudioEvents();
    }

    // ─── 1. TOP BAR & MUSIC PLAYER HUD ──────────────────────────────────
    initHUD() {
      const hud = document.createElement('div');
      hud.id = 'winter-hud';
      hud.className = 'winter-hud';
      hud.innerHTML = `
        <!-- Top Control Bar -->
        <header class="hud-topbar">
          <div class="hud-brand">
            <span class="hud-logo-icon">❄️</span>
            <span class="hud-logo-title">3D Winter Night</span>
            <span class="hud-logo-subtitle">by Shashank :)</span>
          </div>

          <div class="hud-actions">
            <!-- Camera Preset Quick Switcher -->
            <div class="hud-dropdown-wrap">
              <button class="hud-btn" id="btn-camera-dropdown" title="Camera Presets">
                <span>🎥</span>
                <span class="hud-btn-text">View</span>
                <span class="hud-arrow">▾</span>
              </button>
              <div class="hud-dropdown-menu" id="camera-preset-menu">
                <button class="hud-dropdown-item active" data-cam="wide">Wide Cinematic</button>
                <button class="hud-dropdown-item" data-cam="snowman">Snowman Close-up</button>
                <button class="hud-dropdown-item" data-cam="moon">Moon Focus</button>
                <button class="hud-dropdown-item" data-cam="landscape">Landscape View</button>
                <button class="hud-dropdown-item" data-cam="ground">Ground-Level View</button>
              </div>
            </div>

            <!-- Randomize Environment Button -->
            <button class="hud-btn" id="btn-randomize" title="Randomize Winter World">
              <span>🎲</span>
              <span class="hud-btn-text">Randomize</span>
            </button>

            <!-- Settings Toggle Button -->
            <button class="hud-btn hud-btn-accent" id="btn-toggle-settings" title="Toggle Settings Panel (Press 'S' or 'H')">
              <span>⚙️</span>
              <span class="hud-btn-text">Settings</span>
              <span class="hud-badge-key">S</span>
            </button>

            <!-- Fullscreen Button -->
            <button class="hud-btn hud-btn-icon" id="btn-fullscreen" title="Toggle Fullscreen">
              <span>⛶</span>
            </button>
          </div>
        </header>

        <!-- Floating Music Player Widget -->
        <div class="music-player-hud" id="music-player-hud">
          <div class="music-controls">
            <!-- Restart Button -->
            <button class="music-btn" id="music-restart" title="Restart Song">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 4v6h6M23 20v-6h-6M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
            </button>

            <!-- Play/Pause Button -->
            <button class="music-btn music-btn-play" id="music-play-pause" title="Play / Pause">
              <svg id="music-play-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <svg id="music-pause-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:none;"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            </button>

            <!-- Track Info & Scrubber -->
            <div class="music-info-group">
              <div class="music-title-row">
                <span class="music-track-title" id="music-track-title">Snowman — Sia</span>
                <span class="music-time-display" id="music-time-display">0:00 / 3:16</span>
              </div>
              <div class="music-progress-wrap" id="music-progress-wrap">
                <div class="music-progress-bar" id="music-progress-bar"></div>
              </div>
            </div>

            <!-- Volume Button & Slider -->
            <div class="music-volume-group">
              <button class="music-btn music-btn-vol" id="music-mute-btn" title="Mute / Unmute">
                <svg id="icon-vol-high" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                <svg id="icon-vol-mute" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none;"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
              </button>
              <input type="range" class="music-volume-slider" id="music-volume-slider" min="0" max="1" step="0.01" value="0.75" title="Volume" />
            </div>

            <!-- Audio File Import Button -->
            <label class="music-file-btn" title="Load your own audio file">
              <span>📂</span>
              <input type="file" id="audio-file-input" accept="audio/*" style="display:none;" />
            </label>
          </div>
        </div>
      `;

      document.body.appendChild(hud);

      // Event Listeners for Topbar & HUD
      const btnToggle = document.getElementById('btn-toggle-settings');
      btnToggle.addEventListener('click', () => this.togglePanel());

      const btnRandom = document.getElementById('btn-randomize');
      btnRandom.addEventListener('click', () => {
        if (window.WinterConfig) window.WinterConfig.randomize();
        this.syncInputsWithState();
      });

      const btnFull = document.getElementById('btn-fullscreen');
      btnFull.addEventListener('click', () => this.toggleFullscreen());

      // Camera Presets Dropdown
      const camBtn = document.getElementById('btn-camera-dropdown');
      const camMenu = document.getElementById('camera-preset-menu');
      camBtn.addEventListener('click', e => {
        e.stopPropagation();
        camMenu.classList.toggle('active');
      });

      document.addEventListener('click', () => {
        camMenu.classList.remove('active');
      });

      camMenu.querySelectorAll('[data-cam]').forEach(btn => {
        btn.addEventListener('click', () => {
          const cam = btn.dataset.cam;
          camMenu.querySelectorAll('[data-cam]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.appScene) {
            window.appScene.setCameraPreset(cam);
          }
          camMenu.classList.remove('active');
        });
      });

      // Audio Player Listeners
      const playBtn = document.getElementById('music-play-pause');
      playBtn.addEventListener('click', () => {
        if (window.WinterAudio) window.WinterAudio.togglePlay();
      });

      const restartBtn = document.getElementById('music-restart');
      restartBtn.addEventListener('click', () => {
        if (window.WinterAudio) window.WinterAudio.restart();
      });

      const muteBtn = document.getElementById('music-mute-btn');
      muteBtn.addEventListener('click', () => {
        if (window.WinterAudio) window.WinterAudio.toggleMute();
      });

      const volSlider = document.getElementById('music-volume-slider');
      volSlider.addEventListener('input', e => {
        if (window.WinterAudio) window.WinterAudio.setVolume(parseFloat(e.target.value));
      });

      const progressWrap = document.getElementById('music-progress-wrap');
      progressWrap.addEventListener('click', e => {
        const rect = progressWrap.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (window.WinterAudio) {
          window.WinterAudio.seek(pct * window.WinterAudio.duration);
        }
      });

      const fileInput = document.getElementById('audio-file-input');
      fileInput.addEventListener('change', e => {
        if (e.target.files && e.target.files[0] && window.WinterAudio) {
          window.WinterAudio.loadUserAudioFile(e.target.files[0]);
        }
      });
    }

    // ─── 2. FLOATING GLASSMORPHIC SETTINGS PANEL ────────────────────────
    initSettingsPanel() {
      const panel = document.createElement('aside');
      panel.id = 'settings-panel';
      panel.className = 'settings-panel';
      panel.innerHTML = `
        <div class="settings-header">
          <div class="settings-title">
            <span>⚙️</span>
            <span>Winter World Controls</span>
          </div>
          <div class="settings-header-actions">
            <button class="settings-tool-btn" id="btn-export-settings" title="Export Settings JSON">💾 Export</button>
            <label class="settings-tool-btn" title="Import Settings JSON">
              📥 Import
              <input type="file" id="settings-file-import" accept=".json" style="display:none;" />
            </label>
            <button class="settings-close-btn" id="btn-close-settings" title="Close Panel (S)">✕</button>
          </div>
        </div>

        <!-- Navigation Tabs -->
        <nav class="settings-tabs" id="settings-tabs-nav">
          <button class="settings-tab-btn active" data-tab="moon">🌕 Moon</button>
          <button class="settings-tab-btn" data-tab="snowfall">❄️ Snowfall</button>
          <button class="settings-tab-btn" data-tab="snowman">⛄ Snowman</button>
          <button class="settings-tab-btn" data-tab="ground">🏔️ Ground</button>
          <button class="settings-tab-btn" data-tab="lighting">💡 Lighting</button>
          <button class="settings-tab-btn" data-tab="environment">🌌 Sky &amp; Aurora</button>
          <button class="settings-tab-btn" data-tab="camera">🎥 Camera</button>
          <button class="settings-tab-btn" data-tab="music">🎵 Music</button>
          <button class="settings-tab-btn" data-tab="lyrics">📜 Lyrics</button>
          <button class="settings-tab-btn" data-tab="performance">⚡ Quality</button>
        </nav>

        <!-- Dynamic Settings Content Body -->
        <div class="settings-body" id="settings-body-content">
          <!-- Populated dynamically based on active tab -->
        </div>

        <!-- Settings Footer Actions -->
        <div class="settings-footer">
          <button class="settings-footer-btn" id="btn-reset-category">Reset Tab</button>
          <button class="settings-footer-btn settings-footer-danger" id="btn-reset-all">Reset All</button>
        </div>
      `;

      document.body.appendChild(panel);
      this.panel = panel;

      // Tab switcher events
      panel.querySelectorAll('.settings-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          panel.querySelectorAll('.settings-tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.activeTab = btn.dataset.tab;
          this.renderTabContent(this.activeTab);
        });
      });

      // Close button
      document.getElementById('btn-close-settings').addEventListener('click', () => {
        this.closePanel();
      });

      // Export / Import
      document.getElementById('btn-export-settings').addEventListener('click', () => {
        if (window.WinterConfig) window.WinterConfig.exportJSON();
      });

      document.getElementById('settings-file-import').addEventListener('change', e => {
        if (e.target.files && e.target.files[0] && window.WinterConfig) {
          const reader = new FileReader();
          reader.onload = ev => {
            window.WinterConfig.importJSON(ev.target.result);
            this.syncInputsWithState();
          };
          reader.readAsText(e.target.files[0]);
        }
      });

      // Reset buttons
      document.getElementById('btn-reset-category').addEventListener('click', () => {
        if (window.WinterConfig) {
          window.WinterConfig.resetCategory(this.activeTab);
          this.renderTabContent(this.activeTab);
        }
      });

      document.getElementById('btn-reset-all').addEventListener('click', () => {
        if (confirm('Reset entire winter environment to defaults?')) {
          if (window.WinterConfig) {
            window.WinterConfig.resetAll();
            this.renderTabContent(this.activeTab);
          }
        }
      });

      // Initial tab render
      this.renderTabContent(this.activeTab);
    }

    // ─── 3. TAB RENDERERS ───────────────────────────────────────────────
    renderTabContent(tabKey) {
      const container = document.getElementById('settings-body-content');
      if (!container || !window.WinterConfig) return;

      const conf = window.WinterConfig.state;
      let html = '';

      switch (tabKey) {
        // ─── 1. MOON TAB ──────────────────────────────────────────────
        case 'moon':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Moon Phase &amp; Style</h4>
              <div class="control-grid-pills">
                ${['full', 'gibbous', 'half', 'crescent', 'new', 'supermoon'].map(p => `
                  <button class="pill-btn ${conf.moon.type === p ? 'active' : ''}" data-moon-type="${p}">${p.toUpperCase()}</button>
                `).join('')}
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Color Presets</h4>
              <div class="control-grid-colors">
                ${Object.keys(window.WinterConfig.presets.moonColors).map(k => `
                  <button class="color-preset-btn ${conf.moon.colorPreset === k ? 'active' : ''}" data-moon-color="${k}" style="background-color: ${window.WinterConfig.presets.moonColors[k].color};" title="${k}">
                    <span>${k}</span>
                  </button>
                `).join('')}
              </div>
              <div class="control-row" style="margin-top: 12px;">
                <label>Custom Color</label>
                <input type="color" class="color-picker-input" data-cfg="moon.color" value="${conf.moon.color}" />
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Size, Glow &amp; Position</h4>
              <div class="control-row">
                <label>Moon Size</label>
                <input type="range" min="6" max="30" step="0.5" value="${conf.moon.size}" data-cfg="moon.size" />
                <span class="val-display">${conf.moon.size}</span>
              </div>
              <div class="control-row">
                <label>Brightness</label>
                <input type="range" min="0.5" max="4.0" step="0.1" value="${conf.moon.brightness}" data-cfg="moon.brightness" />
                <span class="val-display">${conf.moon.brightness}</span>
              </div>
              <div class="control-row">
                <label>Glow / Halo Radius</label>
                <input type="range" min="0.2" max="3.5" step="0.1" value="${conf.moon.glowIntensity}" data-cfg="moon.glowIntensity" />
                <span class="val-display">${conf.moon.glowIntensity}</span>
              </div>
              <div class="control-row">
                <label>Moonlight Intensity</label>
                <input type="range" min="0.2" max="3.0" step="0.1" value="${conf.moon.lightIntensity}" data-cfg="moon.lightIntensity" />
                <span class="val-display">${conf.moon.lightIntensity}</span>
              </div>
              <div class="control-row">
                <label>Position X</label>
                <input type="range" min="-180" max="180" step="5" value="${conf.moon.posX}" data-cfg="moon.posX" />
                <span class="val-display">${conf.moon.posX}</span>
              </div>
              <div class="control-row">
                <label>Position Y (Height)</label>
                <input type="range" min="40" max="180" step="5" value="${conf.moon.posY}" data-cfg="moon.posY" />
                <span class="val-display">${conf.moon.posY}</span>
              </div>
              <div class="control-row">
                <label>Halo Visible</label>
                <input type="checkbox" ${conf.moon.halo ? 'checked' : ''} data-cfg-bool="moon.halo" />
              </div>
            </div>
          `;
          break;

        // ─── 2. SNOWFALL TAB ──────────────────────────────────────────
        case 'snowfall':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Snowfall Presets</h4>
              <div class="control-grid-pills">
                ${['gentle', 'romantic', 'heavy', 'magical', 'blizzard', 'slowmo'].map(p => `
                  <button class="pill-btn ${conf.snowfall.preset === p ? 'active' : ''}" data-snow-preset="${p}">${p.toUpperCase()}</button>
                `).join('')}
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Snowflake Parameters</h4>
              <div class="control-row">
                <label>Snowfall Enabled</label>
                <input type="checkbox" ${conf.snowfall.enabled ? 'checked' : ''} data-cfg-bool="snowfall.enabled" />
              </div>
              <div class="control-row">
                <label>Flake Density (Count)</label>
                <input type="range" min="800" max="12000" step="200" value="${conf.snowfall.density}" data-cfg="snowfall.density" />
                <span class="val-display">${conf.snowfall.density}</span>
              </div>
              <div class="control-row">
                <label>Fall Speed</label>
                <input type="range" min="0.2" max="5.0" step="0.1" value="${conf.snowfall.speed}" data-cfg="snowfall.speed" />
                <span class="val-display">${conf.snowfall.speed}</span>
              </div>
              <div class="control-row">
                <label>Snowflake Size</label>
                <input type="range" min="0.5" max="3.5" step="0.1" value="${conf.snowfall.size}" data-cfg="snowfall.size" />
                <span class="val-display">${conf.snowfall.size}</span>
              </div>
              <div class="control-row">
                <label>Wind Strength</label>
                <input type="range" min="0" max="8.0" step="0.2" value="${conf.snowfall.windStrength}" data-cfg="snowfall.windStrength" />
                <span class="val-display">${conf.snowfall.windStrength}</span>
              </div>
              <div class="control-row">
                <label>Wind Direction (°)</label>
                <input type="range" min="-180" max="180" step="10" value="${conf.snowfall.windDirection}" data-cfg="snowfall.windDirection" />
                <span class="val-display">${conf.snowfall.windDirection}°</span>
              </div>
              <div class="control-row">
                <label>Shape</label>
                <select data-cfg="snowfall.shape">
                  <option value="round" ${conf.snowfall.shape === 'round' ? 'selected' : ''}>Round Soft</option>
                  <option value="star" ${conf.snowfall.shape === 'star' ? 'selected' : ''}>Star Crystal</option>
                  <option value="dust" ${conf.snowfall.shape === 'dust' ? 'selected' : ''}>Ice Dust</option>
                </select>
              </div>
            </div>
          `;
          break;

        // ─── 3. SNOWMAN TAB ───────────────────────────────────────────
        case 'snowman':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Snowman Presets</h4>
              <div class="control-grid-pills">
                ${['gentleman', 'cozy', 'frosty', 'starlight'].map(p => `
                  <button class="pill-btn ${conf.snowman.preset === p ? 'active' : ''}" data-snowman-preset="${p}">${p.toUpperCase()}</button>
                `).join('')}
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Hat &amp; Scarf</h4>
              <div class="control-row">
                <label>Hat Style</label>
                <select data-cfg="snowman.hatStyle">
                  <option value="tophat" ${conf.snowman.hatStyle === 'tophat' ? 'selected' : ''}>Top Hat</option>
                  <option value="beanie" ${conf.snowman.hatStyle === 'beanie' ? 'selected' : ''}>Winter Beanie</option>
                  <option value="none" ${conf.snowman.hatStyle === 'none' ? 'selected' : ''}>None</option>
                </select>
              </div>
              <div class="control-row">
                <label>Scarf Color</label>
                <input type="color" class="color-picker-input" data-cfg="snowman.scarfColor" value="${conf.snowman.scarfColor}" />
              </div>
              <div class="control-row">
                <label>Ribbon Color</label>
                <input type="color" class="color-picker-input" data-cfg="snowman.ribbonColor" value="${conf.snowman.ribbonColor}" />
              </div>
              <div class="control-row">
                <label>Accessory</label>
                <select data-cfg="snowman.accessory">
                  <option value="lantern" ${conf.snowman.accessory === 'lantern' ? 'selected' : ''}>Vintage Lantern</option>
                  <option value="none" ${conf.snowman.accessory === 'none' ? 'selected' : ''}>None</option>
                </select>
              </div>
              <div class="control-row">
                <label>Arms Pose</label>
                <select data-cfg="snowman.armsPose">
                  <option value="welcoming" ${conf.snowman.armsPose === 'welcoming' ? 'selected' : ''}>Welcoming</option>
                  <option value="waving" ${conf.snowman.armsPose === 'waving' ? 'selected' : ''}>Waving</option>
                  <option value="resting" ${conf.snowman.armsPose === 'resting' ? 'selected' : ''}>Resting</option>
                </select>
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Animation &amp; Interaction</h4>
              <div class="control-row">
                <label>Idle Breathing</label>
                <input type="checkbox" ${conf.snowman.idleBreathing ? 'checked' : ''} data-cfg-bool="snowman.idleBreathing" />
              </div>
              <div class="control-row">
                <label>Cursor Eye &amp; Head Tracking</label>
                <input type="checkbox" ${conf.snowman.headTracking ? 'checked' : ''} data-cfg-bool="snowman.headTracking" />
              </div>
            </div>
          `;
          break;

        // ─── 4. GROUND TAB ────────────────────────────────────────────
        case 'ground':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Snow Surface Properties</h4>
              <div class="control-row">
                <label>Snow Tint</label>
                <input type="color" class="color-picker-input" data-cfg="ground.color" value="${conf.ground.color}" />
              </div>
              <div class="control-row">
                <label>Terrain Roughness</label>
                <input type="range" min="0.3" max="1.0" step="0.05" value="${conf.ground.roughness}" data-cfg="ground.roughness" />
                <span class="val-display">${conf.ground.roughness}</span>
              </div>
              <div class="control-row">
                <label>Moonlight Reflectivity</label>
                <input type="range" min="0.05" max="0.8" step="0.05" value="${conf.ground.reflectivity}" data-cfg="ground.reflectivity" />
                <span class="val-display">${conf.ground.reflectivity}</span>
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Interactive Snow Displacement</h4>
              <div class="control-row">
                <label>Interactive Displacement</label>
                <input type="checkbox" ${conf.ground.interactiveDisplacement ? 'checked' : ''} data-cfg-bool="ground.interactiveDisplacement" />
              </div>
              <p class="control-hint">✨ Move mouse over the ground to displace snow. Click and drag to leave footprint paths!</p>
            </div>
          `;
          break;

        // ─── 5. LIGHTING TAB ──────────────────────────────────────────
        case 'lighting':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Atmospheric Presets</h4>
              <div class="control-grid-pills">
                ${Object.keys(window.WinterConfig.presets.lighting).map(p => `
                  <button class="pill-btn ${conf.lighting.preset === p ? 'active' : ''}" data-lighting-preset="${p}">${p.toUpperCase()}</button>
                `).join('')}
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Lighting Controls</h4>
              <div class="control-row">
                <label>Scene Brightness</label>
                <input type="range" min="0.4" max="2.0" step="0.05" value="${conf.lighting.sceneBrightness}" data-cfg="lighting.sceneBrightness" />
                <span class="val-display">${conf.lighting.sceneBrightness}</span>
              </div>
              <div class="control-row">
                <label>Ambient Fill Light</label>
                <input type="range" min="0.1" max="1.0" step="0.05" value="${conf.lighting.ambientIntensity}" data-cfg="lighting.ambientIntensity" />
                <span class="val-display">${conf.lighting.ambientIntensity}</span>
              </div>
              <div class="control-row">
                <label>Fog Density</label>
                <input type="range" min="0.005" max="0.035" step="0.002" value="${conf.environment.fogDensity}" data-cfg="environment.fogDensity" />
                <span class="val-display">${conf.environment.fogDensity}</span>
              </div>
              <div class="control-row">
                <label>Fog Color</label>
                <input type="color" class="color-picker-input" data-cfg="environment.fogColor" value="${conf.environment.fogColor}" />
              </div>
            </div>
          `;
          break;

        // ─── 6. ENVIRONMENT TAB ───────────────────────────────────────
        case 'environment':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Aurora Borealis (Northern Lights)</h4>
              <div class="control-row">
                <label>Aurora Visible</label>
                <input type="checkbox" ${conf.environment.auroraEnabled ? 'checked' : ''} data-cfg-bool="environment.auroraEnabled" />
              </div>
              <div class="control-row">
                <label>Primary Aurora Color</label>
                <input type="color" class="color-picker-input" data-cfg="environment.auroraColor1" value="${conf.environment.auroraColor1}" />
              </div>
              <div class="control-row">
                <label>Secondary Aurora Color</label>
                <input type="color" class="color-picker-input" data-cfg="environment.auroraColor2" value="${conf.environment.auroraColor2}" />
              </div>
              <div class="control-row">
                <label>Wave Speed</label>
                <input type="range" min="0.2" max="2.5" step="0.1" value="${conf.environment.auroraSpeed}" data-cfg="environment.auroraSpeed" />
                <span class="val-display">${conf.environment.auroraSpeed}</span>
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Stars &amp; Cabin</h4>
              <div class="control-row">
                <label>Shooting Stars</label>
                <input type="checkbox" ${conf.environment.shootingStarsEnabled ? 'checked' : ''} data-cfg-bool="environment.shootingStarsEnabled" />
              </div>
              <div class="control-row">
                <label>Cabin Window Glow</label>
                <input type="checkbox" ${conf.environment.cabinGlow ? 'checked' : ''} data-cfg-bool="environment.cabinGlow" />
              </div>
            </div>
          `;
          break;

        // ─── 7. CAMERA TAB ────────────────────────────────────────────
        case 'camera':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Camera Views</h4>
              <div class="control-grid-pills">
                ${['wide', 'snowman', 'moon', 'landscape', 'ground'].map(c => `
                  <button class="pill-btn ${conf.camera.preset === c ? 'active' : ''}" data-cam-tab="${c}">${c.toUpperCase()}</button>
                `).join('')}
              </div>
            </div>

            <div class="control-section">
              <h4 class="control-section-title">Camera Movement</h4>
              <div class="control-row">
                <label>Cinematic Auto-Rotate</label>
                <input type="checkbox" ${conf.camera.autoRotate ? 'checked' : ''} data-cfg-bool="camera.autoRotate" />
              </div>
              <div class="control-row">
                <label>Auto-Rotate Speed</label>
                <input type="range" min="0.1" max="2.0" step="0.1" value="${conf.camera.autoRotateSpeed}" data-cfg="camera.autoRotateSpeed" />
                <span class="val-display">${conf.camera.autoRotateSpeed}</span>
              </div>
              <div class="control-row">
                <label>Mouse Parallax Tilt</label>
                <input type="checkbox" ${conf.camera.mouseParallax ? 'checked' : ''} data-cfg-bool="camera.mouseParallax" />
              </div>
            </div>
          `;
          break;

        // ─── 8. MUSIC TAB ─────────────────────────────────────────────
        case 'music':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Playback &amp; Track</h4>
              <div class="control-row">
                <label>Music Volume</label>
                <input type="range" min="0" max="1" step="0.02" value="${conf.music.volume}" id="cfg-music-vol" />
                <span class="val-display">${Math.round(conf.music.volume * 100)}%</span>
              </div>
              <div class="control-row">
                <label>Loop Track</label>
                <input type="checkbox" ${conf.music.loop ? 'checked' : ''} data-cfg-bool="music.loop" />
              </div>
              <div class="control-row" style="margin-top: 14px;">
                <label>Upload Audio File</label>
                <label class="hud-btn" style="cursor:pointer;">
                  <span>Choose file...</span>
                  <input type="file" id="tab-audio-file-input" accept="audio/*" style="display:none;" />
                </label>
              </div>
              <p class="control-hint">✨ Select your own "Snowman — Sia.mp3" file, or enjoy the built-in procedural winter piano &amp; music box melody!</p>
            </div>
          `;
          break;

        // ─── 9. LYRICS TAB ────────────────────────────────────────────
        case 'lyrics':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Lyrics HUD</h4>
              <div class="control-row">
                <label>Display Lyrics</label>
                <input type="checkbox" ${conf.lyrics.enabled ? 'checked' : ''} data-cfg-bool="lyrics.enabled" />
              </div>
              <div class="control-row">
                <label>Font Size</label>
                <input type="range" min="0.9" max="2.2" step="0.1" value="${conf.lyrics.fontSize}" data-cfg="lyrics.fontSize" />
                <span class="val-display">${conf.lyrics.fontSize}rem</span>
              </div>
              <div class="control-row">
                <label>Timing Calibration (s)</label>
                <input type="range" min="-3.0" max="3.0" step="0.1" value="${conf.lyrics.syncOffset}" data-cfg="lyrics.syncOffset" />
                <span class="val-display">${conf.lyrics.syncOffset}s</span>
              </div>
              <div class="control-row" style="margin-top: 12px;">
                <label>Import Lyrics JSON</label>
                <label class="hud-btn" style="cursor:pointer;">
                  <span>Choose JSON...</span>
                  <input type="file" id="tab-lyrics-file-input" accept=".json" style="display:none;" />
                </label>
              </div>
            </div>
          `;
          break;

        // ─── 10. PERFORMANCE TAB ──────────────────────────────────────
        case 'performance':
          html = `
            <div class="control-section">
              <h4 class="control-section-title">Graphics Quality Presets</h4>
              <div class="control-grid-pills">
                ${['ultra', 'high', 'medium', 'low'].map(q => `
                  <button class="pill-btn ${conf.performance.quality === q ? 'active' : ''}" data-quality-preset="${q}">${q.toUpperCase()}</button>
                `).join('')}
              </div>
            </div>
            <div class="control-section">
              <div class="control-row">
                <label>Interactive Pointer Deflection</label>
                <input type="checkbox" ${conf.performance.cursorInteraction ? 'checked' : ''} data-cfg-bool="performance.cursorInteraction" />
              </div>
              <div class="control-row">
                <label>Pixel Ratio (DPI)</label>
                <span class="val-display">${window.devicePixelRatio.toFixed(1)}x</span>
              </div>
            </div>
          `;
          break;
      }

      container.innerHTML = html;
      this.bindInputs(container);
    }

    // ─── 4. TWO-WAY DATA BINDINGS ───────────────────────────────────────
    bindInputs(parentEl) {
      // Range sliders
      parentEl.querySelectorAll('input[type="range"][data-cfg]').forEach(slider => {
        const path = slider.dataset.cfg;
        const valDisplay = slider.parentElement.querySelector('.val-display');

        slider.addEventListener('input', e => {
          const num = parseFloat(e.target.value);
          if (valDisplay) {
            valDisplay.textContent = path.includes('Direction') ? `${num}°` : num;
          }
          if (window.WinterConfig) window.WinterConfig.set(path, num);
        });
      });

      // Checkboxes
      parentEl.querySelectorAll('input[type="checkbox"][data-cfg-bool]').forEach(chk => {
        const path = chk.dataset.cfgBool;
        chk.addEventListener('change', e => {
          if (window.WinterConfig) window.WinterConfig.set(path, e.target.checked);
        });
      });

      // Color inputs
      parentEl.querySelectorAll('input[type="color"][data-cfg]').forEach(colorInput => {
        const path = colorInput.dataset.cfg;
        colorInput.addEventListener('input', e => {
          if (window.WinterConfig) window.WinterConfig.set(path, e.target.value);
        });
      });

      // Select dropdowns
      parentEl.querySelectorAll('select[data-cfg]').forEach(select => {
        const path = select.dataset.cfg;
        select.addEventListener('change', e => {
          if (window.WinterConfig) window.WinterConfig.set(path, e.target.value);
        });
      });

      // Moon Type Pills
      parentEl.querySelectorAll('[data-moon-type]').forEach(btn => {
        btn.addEventListener('click', () => {
          const type = btn.dataset.moonType;
          parentEl.querySelectorAll('[data-moon-type]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.WinterConfig) window.WinterConfig.set('moon.type', type);
        });
      });

      // Moon Color Preset Buttons
      parentEl.querySelectorAll('[data-moon-color]').forEach(btn => {
        btn.addEventListener('click', () => {
          const colorKey = btn.dataset.moonColor;
          parentEl.querySelectorAll('[data-moon-color]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.WinterConfig) {
            window.WinterConfig.set('moon.colorPreset', colorKey, false);
            const hex = window.WinterConfig.presets.moonColors[colorKey].color;
            window.WinterConfig.set('moon.color', hex);
          }
        });
      });

      // Snowfall Preset Buttons
      parentEl.querySelectorAll('[data-snow-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = btn.dataset.snowPreset;
          parentEl.querySelectorAll('[data-snow-preset]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.WinterConfig) {
            window.WinterConfig.set('snowfall.preset', p, false);
            const presetObj = window.WinterConfig.presets.snowfall[p];
            for (const k in presetObj) {
              window.WinterConfig.set(`snowfall.${k}`, presetObj[k], false);
            }
            window.WinterConfig.set('snowfall.enabled', true);
            this.renderTabContent('snowfall');
          }
        });
      });

      // Snowman Preset Buttons
      parentEl.querySelectorAll('[data-snowman-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = btn.dataset.snowmanPreset;
          parentEl.querySelectorAll('[data-snowman-preset]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.WinterConfig) {
            window.WinterConfig.set('snowman.preset', p, false);
            const presetObj = window.WinterConfig.presets.snowman[p];
            for (const k in presetObj) {
              window.WinterConfig.set(`snowman.${k}`, presetObj[k], false);
            }
            window.WinterConfig.set('snowman.height', 1.0);
            this.renderTabContent('snowman');
          }
        });
      });

      // Lighting Preset Buttons
      parentEl.querySelectorAll('[data-lighting-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = btn.dataset.lightingPreset;
          parentEl.querySelectorAll('[data-lighting-preset]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.WinterConfig) {
            window.WinterConfig.set('lighting.preset', p, false);
            const presetObj = window.WinterConfig.presets.lighting[p];
            for (const k in presetObj) {
              if (k.startsWith('sky') || k === 'fogColor') {
                window.WinterConfig.set(`environment.${k}`, presetObj[k], false);
              } else {
                window.WinterConfig.set(`lighting.${k}`, presetObj[k], false);
              }
            }
            window.WinterConfig.set('lighting.sceneBrightness', presetObj.sceneBrightness);
            this.renderTabContent('lighting');
          }
        });
      });

      // Camera Tab Buttons
      parentEl.querySelectorAll('[data-cam-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = btn.dataset.camTab;
          parentEl.querySelectorAll('[data-cam-tab]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.appScene) {
            window.appScene.setCameraPreset(c);
          }
        });
      });

      // Quality Preset Buttons
      parentEl.querySelectorAll('[data-quality-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const q = btn.dataset.qualityPreset;
          parentEl.querySelectorAll('[data-quality-preset]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (window.WinterConfig) {
            window.WinterConfig.set('performance.quality', q);
            const qp = window.WinterConfig.presets.quality[q];
            if (qp) {
              window.WinterConfig.set('snowfall.density', qp.density);
              window.WinterConfig.set('environment.auroraEnabled', qp.aurora);
            }
          }
        });
      });

      // Tab audio file upload
      const tabAudioInput = parentEl.querySelector('#tab-audio-file-input');
      if (tabAudioInput) {
        tabAudioInput.addEventListener('change', e => {
          if (e.target.files && e.target.files[0] && window.WinterAudio) {
            window.WinterAudio.loadUserAudioFile(e.target.files[0]);
          }
        });
      }

      // Tab lyrics file upload
      const tabLyricsInput = parentEl.querySelector('#tab-lyrics-file-input');
      if (tabLyricsInput) {
        tabLyricsInput.addEventListener('change', e => {
          if (e.target.files && e.target.files[0] && window.WinterLyrics) {
            window.WinterLyrics.importLyricsFile(e.target.files[0]);
          }
        });
      }

      // Music vol in tab
      const tabVol = parentEl.querySelector('#cfg-music-vol');
      if (tabVol) {
        tabVol.addEventListener('input', e => {
          const v = parseFloat(e.target.value);
          if (window.WinterAudio) window.WinterAudio.setVolume(v);
          const disp = tabVol.parentElement.querySelector('.val-display');
          if (disp) disp.textContent = `${Math.round(v * 100)}%`;
        });
      }
    }

    syncInputsWithState() {
      this.renderTabContent(this.activeTab);
    }

    // ─── 5. AUDIO HUD BINDINGS ──────────────────────────────────────────
    bindAudioEvents() {
      if (!window.WinterAudio) return;

      const playIcon = document.getElementById('music-play-icon');
      const pauseIcon = document.getElementById('music-pause-icon');
      const titleEl = document.getElementById('music-track-title');
      const timeDisplay = document.getElementById('music-time-display');
      const progressBar = document.getElementById('music-progress-bar');
      const volSlider = document.getElementById('music-volume-slider');
      const volHigh = document.getElementById('icon-vol-high');
      const volMute = document.getElementById('icon-vol-mute');

      const formatTime = sec => {
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
      };

      window.WinterAudio.subscribe((event, data) => {
        if (event === 'play') {
          playIcon.style.display = 'none';
          pauseIcon.style.display = 'block';
          if (data.title) titleEl.textContent = data.title;
        } else if (event === 'pause' || event === 'ended') {
          playIcon.style.display = 'block';
          pauseIcon.style.display = 'none';
        } else if (event === 'timeupdate') {
          const cur = formatTime(data.currentTime);
          const dur = formatTime(data.duration);
          timeDisplay.textContent = `${cur} / ${dur}`;
          const pct = Math.min(100, (data.currentTime / data.duration) * 100);
          progressBar.style.width = `${pct}%`;
        } else if (event === 'volumechange') {
          volSlider.value = data.volume;
          volHigh.style.display = data.isMuted || data.volume === 0 ? 'none' : 'block';
          volMute.style.display = data.isMuted || data.volume === 0 ? 'block' : 'none';
        } else if (event === 'loaded') {
          titleEl.textContent = data.title;
        }
      });
    }

    // ─── 6. KEYBOARD SHORTCUTS & UTILITIES ──────────────────────────────
    initKeyboardShortcuts() {
      window.addEventListener('keydown', e => {
        // 'S' or 'H' to toggle Settings Panel
        if ((e.key === 's' || e.key === 'S' || e.key === 'h' || e.key === 'H') && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
          this.togglePanel();
        }
        // 'Space' to Play / Pause music
        if (e.code === 'Space' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
          e.preventDefault();
          if (window.WinterAudio) window.WinterAudio.togglePlay();
        }
        // 'M' to mute/unmute
        if ((e.key === 'm' || e.key === 'M') && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
          if (window.WinterAudio) window.WinterAudio.toggleMute();
        }
        // 'R' to Randomize
        if ((e.key === 'r' || e.key === 'R') && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
          if (window.WinterConfig) {
            window.WinterConfig.randomize();
            this.syncInputsWithState();
          }
        }
      });
    }

    togglePanel() {
      if (this.isOpen) {
        this.closePanel();
      } else {
        this.openPanel();
      }
    }

    openPanel() {
      this.isOpen = true;
      this.panel.classList.add('open');
      const btn = document.getElementById('btn-toggle-settings');
      if (btn) btn.classList.add('active');
    }

    closePanel() {
      this.isOpen = false;
      this.panel.classList.remove('open');
      const btn = document.getElementById('btn-toggle-settings');
      if (btn) btn.classList.remove('active');
    }

    toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
    }
  }

  window.WinterUIManager = WinterUIManager;
})();
