# ❄️ Snowman by Sia — 3D Winter Night Interactive Experience

An immersive, fully interactive WebGL 3D winter world built with **Three.js** and **Web Audio API**, capturing the poetic, emotional, and magical atmosphere of **"Snowman" by Sia**.

---

## 🌟 Quick Start Guide

### Option 1: Double-Click Launcher (Easiest)
Simply double-click the **`run_server.bat`** file located in `D:\data\WEB DEV\`.
It will automatically launch Python's local server and open your default browser to `http://localhost:8080`.

### Option 2: Run via Terminal / Command Prompt
Open PowerShell or Command Prompt, then run:

```bash
cd "D:\data\WEB DEV"
python -m http.server 8080
```

Then visit: [http://localhost:8080](http://localhost:8080) in Chrome, Edge, Brave, or Firefox.

---

## ❄️ Key Features & Systems

### 1. 🌌 Living Winter Environment
- **Navy Night Sky & Realistic Moon**: Custom procedural shader moon with crater details, dynamic moon phases (*Full, Gibbous, Half, Crescent, New, Supermoon*), 8 color presets (*Natural, Ice Blue, Pink Moon, Blood Orange, Golden, Purple, Lavender, Cyan*), and volumetric glow halo.
- **Aurora Borealis (Northern Lights)**: Real-time animated GLSL wave ribbons glowing across the night horizon with customizable green and cyan hues.
- **Distant Snow-Capped Mountains & Pine Forest**: Over 36 snow-laden procedurally instanced conifers, mountain ridges, and a rustic wooden winter cabin with warm glowing windows.
- **Twinkling Night Sky**: 1,200 twinkling stars and intermittent shooting stars with trailing tails.

### 2. 🎵 Built-In Music Engine & Procedural Synth
- **Browser Autoplay Compliant**: Elegant *"Enter the Winter"* introductory gateway unlocks Web Audio context cleanly across all modern browsers.
- **Procedural "Snowman" Synthesizer**: Built-in harmonic celesta and winter piano chord progression synthesizes the emotional melody of Sia's "Snowman" without requiring external downloads or infringing copyrights.
- **Custom Audio Importer**: Use the 📂 folder button on the music HUD or settings drawer to load your own MP3/WAV/OGG audio file.
- **3D Audio-Reactivity**: Web Audio `AnalyserNode` frequency bins pulse the moon's halo and lantern glow in harmony with the music.

### 3. 📜 Real-Time Synchronized Lyrics
- Floating cinematic typography synchronized down to the exact second with `audio.currentTime`.
- Displays currently sung line in highlighted ice-white glow with subtle preview of previous and upcoming lines.
- External JSON file support: includes `data/lyrics.json` with timestamped cues for "Snowman" by Sia.
- Allows importing custom lyrics JSON via the Lyrics Settings tab.

### 4. ⛄ Customizable 3D Snowman Character
- Procedural multi-sphere snow body with realistic snow shading, coal eyes, smiling mouth, and carrot nose.
- **Accessories**: Top hat with silk ribbon, cozy winter knit beanie, and a waving winter scarf reacting to the wind.
- **Vintage Lantern**: Hand-held rustic lantern holding a warm amber point light that flickers softly on the snow.
- **Interactive Eye Tracking & Breathing**: Snowman smoothly breathes, and his head/eyes gently follow your mouse cursor around the scene.

### 5. 🏔️ Interactive Snow Terrain & Footprints
- 3D undulating hills and valleys covered in snow.
- **Dynamic Snow Displacement**: Click and drag your mouse across the snow to carve realistic footprint trails and depressions.
- **Elastic Snow Recovery**: Snow gradually settles back over time as new snow falls.

### 6. ⚙️ Floating Glassmorphic Settings Panel (10 Categories)
Press **`S`** or click the **Settings** button in the top bar to open the extensive customizer:
1. **🌕 Moon**: Phases, colors, size, brightness, glow radius, light intensity, position.
2. **❄️ Snowfall**: Presets (*Gentle, Romantic, Heavy Snowstorm, Magical, Blizzard, Slow Motion*), density (up to 12,000 particles), fall speed, wind direction, snowflake shapes (*Round, Star Crystal, Ice Dust*).
3. **⛄ Snowman**: Hat styles, scarf colors, ribbon colors, accessories, arm poses, breathing speed, cursor tracking toggle.
4. **🏔️ Ground**: Interactive deformation toggle, brush size, depth, recovery speed, snow tint.
5. **💡 Lighting**: Moonlight, ambient winter blue, hemisphere fill, lantern warmth.
6. **🌌 Sky & Aurora**: Aurora borealis colors and speed, sky gradients, fog density, shooting stars.
7. **🎥 Camera**: Quick presets (*Wide Cinematic, Snowman Close-up, Moon Focus, Landscape, Ground-Level*), Auto-Orbit cinematic turntable.
8. **🎵 Music**: Play/pause, track volume, audio file loader, procedural synth fallback.
9. **📜 Lyrics**: Floating lyrics display toggle, font size, opacity, user sync offset calibration (-5s to +5s), custom lyrics JSON loader.
10. **⚡ Quality**: Resolution pixel ratio (0.75x to 2.0x), soft shadow map toggle, performance stats.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| **`S`** or **`H`** | Open / Close Settings Customization Drawer |
| **`Space`** | Play / Pause Music |
| **`M`** | Mute / Unmute Audio |
| **`R`** | Randomize Winter World |
| **`F`** | Toggle Fullscreen |
| **`Esc`** | Close Settings Drawer |

---

## 📁 Project Structure

```text
D:\data\WEB DEV\
├── index.html                  # Main WebGL application entry
├── run_server.bat              # One-click Python server launcher
├── SNOWMAN_EXPERIENCE_GUIDE.md # Documentation & reference
├── css/
│   ├── style.css               # Midnight palette, intro screen, HUD, lyrics
│   └── settings.css            # Glassmorphic customization drawer & controls
├── js/
│   ├── config.js               # Reactive state, presets & JSON import/export
│   ├── audio.js                # Web Audio API engine & procedural synth
│   ├── lyrics.js               # Real-time audio-synchronized lyrics
│   ├── moon.js                 # 3D moon shader, phases, color presets & glow
│   ├── snow.js                 # GPU BufferGeometry particle snowfall system
│   ├── snowman.js              # 3D snowman, scarf physics & cursor tracking
│   ├── ground.js               # Snow terrain & interactive displacement
│   ├── environment.js          # Aurora Borealis, pine forest, cabin & stars
│   ├── scene.js                # Three.js orchestrator, camera & OrbitControls
│   ├── ui.js                   # HUD top bar, music player & settings engine
│   └── main.js                 # App bootstrap & "Enter the Winter" intro
└── data/
    └── lyrics.json             # Timestamped lyrics cues for "Snowman" by Sia
```
