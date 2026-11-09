/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: THREE.JS SCENE ENGINE
 * ============================================================================
 * Central WebGL Orchestrator:
 * - Scene, Camera, Renderer with ACESFilmic Tone Mapping & Soft Shadows
 * - OrbitControls with smooth inertia & Damping
 * - Animated Camera Presets (Wide, Snowman, Moon, Landscape, Ground)
 * - Cinematic Auto-Orbit Mode
 * - Raycaster for Ground Snow Displacement & Pointer Interactions
 * ============================================================================
 */

(function () {
  'use strict';

  class WinterScene {
    constructor(canvasContainer) {
      this.container = canvasContainer;
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.controls = null;

      // Lighting references
      this.ambientLight = null;
      this.hemisphereLight = null;

      // Sub-systems
      this.moon = null;
      this.snow = null;
      this.snowman = null;
      this.ground = null;
      this.environment = null;

      // Raycasting
      this.raycaster = new THREE.Raycaster();
      this.mouseNorm = new THREE.Vector2(0, 0);
      this.mouseWorldPoint = new THREE.Vector3(0, 0, 0);
      this.headScreen = new THREE.Vector3();
      this.headRightScreen = new THREE.Vector3();
      this.headUpScreen = new THREE.Vector3();
      this.headRightOffset = new THREE.Vector3(0.9, 0, 0);
      this.headUpOffset = new THREE.Vector3(0, 0.9, 0);

      // Parallax
      this.parallaxX = 0;
      this.parallaxY = 0;
      this.targetParallaxX = 0;
      this.targetParallaxY = 0;

      // Clock
      this.clock = new THREE.Clock();
      this.isRunning = false;

      // Camera preset animation state
      this.isTransitioningCamera = false;

      this.initWebGL();
      this.initLighting();
      this.initSystems();
      this.initEvents();
      this.updateFromConfig();
    }

    initWebGL() {
      // 1. Scene with atmospheric deep blue fog
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x030816);
      this.scene.fog = new THREE.FogExp2(0x0a162b, 0.014);

      // 2. Camera
      const confFov = window.WinterConfig ? window.WinterConfig.get('camera.fov', 52) : 52;
      this.camera = new THREE.PerspectiveCamera(confFov, this.width / this.height, 0.1, 800);
      this.camera.position.set(0, 9, 32);

      // 3. Renderer with high-end filmic tone mapping & shadows
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        stencil: false
      });
      this.renderer.setSize(this.width, this.height);
      const pixelRatio = window.WinterConfig ? window.WinterConfig.get('performance.pixelRatio', 1.5) : Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(pixelRatio);

      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.container.appendChild(this.renderer.domElement);

      // 4. OrbitControls
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.target.set(0, 4.5, 0);
      this.controls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't go below snow ground
      this.controls.minDistance = 3.5;
      this.controls.maxDistance = 140;
    }

    initLighting() {
      // Ambient soft blue winter light
      this.ambientLight = new THREE.AmbientLight(0x6080b0, 0.45);
      this.scene.add(this.ambientLight);

      // Sky hemisphere light (cool sky, white ground bounce)
      this.hemisphereLight = new THREE.HemisphereLight(0x5588cc, 0xd0e0ff, 0.35);
      this.scene.add(this.hemisphereLight);
    }

    initSystems() {
      // 1. Procedural Moon & Directional Moonlight
      this.moon = new window.MoonSystem(this.scene);

      // 2. 3D Snowman Character
      this.snowman = new window.SnowmanCharacter(this.scene);

      // 3. Interactive Snow Ground & Terrain
      this.ground = new window.GroundSnowSystem(this.scene);

      // 4. Environment (Mountains, Pine Forest, Cabin, Aurora, Stars)
      this.environment = new window.EnvironmentSystem(this.scene);

      // 5. Instanced Particle Snowfall System
      this.snow = new window.SnowfallSystem(this.scene);
    }

    initEvents() {
      // Window resize
      window.addEventListener('resize', () => this.onWindowResize(), { passive: true });

      // Mouse & Pointer movement for raycasting, eye tracking & parallax
      window.addEventListener('mousemove', e => this.onPointerMove(e), { passive: true });
      window.addEventListener('touchmove', e => {
        if (e.touches && e.touches[0]) {
          this.onPointerMove(e.touches[0]);
        }
      }, { passive: true });

      // Click / Drag on ground snow
      window.addEventListener('mousedown', e => {
        if (e.button === 0) { // left click
          this.checkGroundDisplacement(true);
        }
      });
      window.addEventListener('mouseup', () => {
        if (this.ground) this.ground.isMouseDown = false;
      });

      // Listen to config changes
      if (window.WinterConfig) {
        window.WinterConfig.subscribe(() => {
          this.updateFromConfig();
        });
      }
    }

    onPointerMove(e) {
      this.mouseNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNorm.y = -(e.clientY / window.innerHeight) * 2 + 1;

      // Parallax target
      const parallaxAllowed = window.WinterConfig ? window.WinterConfig.get('camera.mouseParallax', true) : true;
      if (parallaxAllowed) {
        const intensity = window.WinterConfig ? window.WinterConfig.get('camera.parallaxIntensity', 0.5) : 0.5;
        this.targetParallaxX = this.mouseNorm.x * intensity * 2.2;
        this.targetParallaxY = this.mouseNorm.y * intensity * 1.5;
      }

      // Snowman Head & Eye Tracking
      if (this.snowman) {
        this.camera.updateMatrixWorld();
        const head = this.snowman.headGroup;
        head.getWorldPosition(this.headScreen);
        this.headScreen.project(this.camera);

        this.headRightScreen.copy(this.headRightOffset);
        head.localToWorld(this.headRightScreen).project(this.camera);
        this.headUpScreen.copy(this.headUpOffset);
        head.localToWorld(this.headUpScreen).project(this.camera);

        const rangeX = Math.max(Math.abs(this.headRightScreen.x - this.headScreen.x) * 1.7, 0.055);
        const rangeY = Math.max(Math.abs(this.headUpScreen.y - this.headScreen.y) * 1.7, 0.055);
        const targetX = THREE.MathUtils.clamp((this.mouseNorm.x - this.headScreen.x) / rangeX, -1, 1);
        const targetY = THREE.MathUtils.clamp((this.mouseNorm.y - this.headScreen.y) / rangeY, -1, 1);
        this.snowman.setCursorTarget(targetX, targetY);
      }

      // Ground Raycast for Interactive Snow Displacement & Snow particles
      this.checkGroundDisplacement(false);
    }

    checkGroundDisplacement(isClick) {
      if (!this.ground || !this.ground.groundMesh) return;

      const allowDisplacement = window.WinterConfig ? window.WinterConfig.get('ground.interactiveDisplacement', true) : true;
      if (!allowDisplacement) return;

      this.raycaster.setFromCamera(this.mouseNorm, this.camera);
      const intersects = this.raycaster.intersectObject(this.ground.groundMesh);

      if (intersects.length > 0) {
        const hit = intersects[0];
        this.mouseWorldPoint.copy(hit.point);

        // Notify snow system for particle deflection
        if (this.snow) {
          this.snow.setMousePosition(hit.point);
        }

        // Apply ground snow displacement
        if (hit.uv) {
          const depth = isClick ? 0.65 : 0.35;
          const radius = isClick ? 24 : 16;
          this.ground.displaceSnowAtUV(hit.uv, radius, depth);
        }
      }
    }

    onWindowResize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();

      this.renderer.setSize(this.width, this.height);
      const pixelRatio = window.WinterConfig ? window.WinterConfig.get('performance.pixelRatio', 1.5) : Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(pixelRatio);
    }

    // Camera preset transition with smooth GSAP interpolation
    setCameraPreset(presetName) {
      const presets = window.WinterConfig ? window.WinterConfig.presets.camera : null;
      if (!presets || !presets[presetName]) return;

      const p = presets[presetName];
      const characterOffset = presetName === 'snowman' && this.snowman
        ? this.snowman.root.position.x - 9.5
        : 0;
      const cameraPosition = [p.pos[0] + characterOffset, p.pos[1], p.pos[2]];
      const cameraTarget = [p.target[0] + characterOffset, p.target[1], p.target[2]];
      this.isTransitioningCamera = true;

      if (window.gsap) {
        window.gsap.to(this.camera.position, {
          x: cameraPosition[0],
          y: cameraPosition[1],
          z: cameraPosition[2],
          duration: 1.8,
          ease: 'power3.inOut'
        });

        window.gsap.to(this.controls.target, {
          x: cameraTarget[0],
          y: cameraTarget[1],
          z: cameraTarget[2],
          duration: 1.8,
          ease: 'power3.inOut',
          onUpdate: () => this.controls.update(),
          onComplete: () => {
            this.isTransitioningCamera = false;
          }
        });

        if (p.fov) {
          window.gsap.to(this.camera, {
            fov: p.fov,
            duration: 1.8,
            ease: 'power3.inOut',
            onUpdate: () => this.camera.updateProjectionMatrix()
          });
        }
      } else {
        this.camera.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2]);
        this.controls.target.set(cameraTarget[0], cameraTarget[1], cameraTarget[2]);
        if (p.fov) {
          this.camera.fov = p.fov;
          this.camera.updateProjectionMatrix();
        }
        this.controls.update();
        this.isTransitioningCamera = false;
      }
    }

    updateFromConfig() {
      if (!window.WinterConfig) return;
      const conf = window.WinterConfig.state;

      // Lighting & Fog
      this.ambientLight.intensity = conf.lighting.ambientIntensity;
      this.renderer.toneMappingExposure = conf.lighting.sceneBrightness * 1.1;

      const fogCol = new THREE.Color(conf.environment.fogColor);
      this.scene.fog.color.copy(fogCol);
      this.scene.fog.density = conf.environment.fogDensity;
      this.scene.background.set(conf.environment.skyColorTop);

      // Camera auto-rotate
      this.controls.autoRotate = conf.camera.autoRotate;
      this.controls.autoRotateSpeed = conf.camera.autoRotateSpeed;

      // Quality level adjustments
      const q = conf.performance.quality;
      const qPresets = window.WinterConfig.presets.quality;
      if (q && qPresets[q]) {
        const qp = qPresets[q];
        this.renderer.shadowMap.enabled = qp.shadows;
        this.renderer.setPixelRatio(qp.pixelRatio);
      }

      // Propagate updates to sub-systems
      if (this.moon) this.moon.updateFromConfig();
      if (this.snow) this.snow.updateFromConfig();
      if (this.snowman) this.snowman.updateFromConfig();
      if (this.ground) this.ground.updateFromConfig();
      if (this.environment) this.environment.updateFromConfig();
    }

    start() {
      if (this.isRunning) return;
      this.isRunning = true;
      this.clock.start();
      this.renderLoop();
    }

    renderLoop() {
      if (!this.isRunning) return;
      requestAnimationFrame(() => this.renderLoop());

      const delta = this.clock.getDelta();
      const elapsed = this.clock.getElapsedTime();

      // Audio frequency energy for live scene reactivity
      const audioEnergy = window.WinterAudio ? window.WinterAudio.getAudioEnergy() : { bass: 0.1, mid: 0.1, treble: 0.1, average: 0.1 };

      // Parallax smooth lerp
      this.parallaxX += (this.targetParallaxX - this.parallaxX) * 0.05;
      this.parallaxY += (this.targetParallaxY - this.parallaxY) * 0.05;

      // Update Sub-systems
      if (this.moon) this.moon.animate(delta, elapsed, audioEnergy);
      if (this.snow) this.snow.animate(delta, elapsed, audioEnergy);
      if (this.snowman) this.snowman.animate(delta, elapsed, audioEnergy);
      if (this.ground) this.ground.animate(delta, elapsed);
      if (this.environment) this.environment.animate(delta, elapsed, audioEnergy);

      // Controls update (unless transitioning camera)
      if (!this.isTransitioningCamera) {
        this.controls.update();
      }

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.WinterScene = WinterScene;
})();
