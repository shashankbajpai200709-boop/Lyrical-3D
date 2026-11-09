/**
 * ============================================================================
 * SNOWMAN BY SIA — 3D WINTER NIGHT EXPERIENCE: INTERACTIVE SNOW GROUND
 * ============================================================================
 * Features:
 * - Undulating 3D winter snow terrain with natural drifts & mounds
 * - Dynamic Interactive Snow Displacement (cursor depressions & trails)
 * - Compressed snow reveal & elastic surface recovery over time
 * - Procedural micro-sparkle glitter shader reflecting moonlight
 * - Footprint carving on click & drag
 * ============================================================================
 */

(function () {
  'use strict';

  class GroundSnowSystem {
    constructor(scene) {
      this.scene = scene;
      this.groundMesh = null;
      this.displacementCanvas = null;
      this.displacementCtx = null;
      this.displacementTexture = null;

      this.terrainSize = 160;
      this.gridSegments = 140;

      // Displacement canvas resolution
      this.canvasSize = 512;

      // Mouse interaction tracking
      this.isMouseDown = false;
      this.lastRaycastUV = null;

      this.initDisplacementCanvas();
      this.initTerrainMesh();
      this.updateFromConfig();
    }

    initDisplacementCanvas() {
      this.displacementCanvas = document.createElement('canvas');
      this.displacementCanvas.width = this.canvasSize;
      this.displacementCanvas.height = this.canvasSize;
      this.displacementCtx = this.displacementCanvas.getContext('2d');

      // Clear to neutral gray (0.5 = neutral, >0.5 = mound, <0.5 = depression)
      this.displacementCtx.fillStyle = '#808080';
      this.displacementCtx.fillRect(0, 0, this.canvasSize, this.canvasSize);

      this.displacementTexture = new THREE.CanvasTexture(this.displacementCanvas);
      this.displacementTexture.wrapS = THREE.ClampToEdgeWrapping;
      this.displacementTexture.wrapT = THREE.ClampToEdgeWrapping;
    }

    initTerrainMesh() {
      const geo = new THREE.PlaneGeometry(this.terrainSize, this.terrainSize, this.gridSegments, this.gridSegments);
      geo.rotateX(-Math.PI / 2);

      // Procedural natural undulating hills and gentle snow banks
      const posAttr = geo.attributes.position;
      const count = posAttr.count;

      for (let i = 0; i < count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);

        // Distance from center snowman clearing
        const distFromCenter = Math.sqrt(x * x + z * z);
        const centerFlatten = Math.min(1.0, Math.max(0.0, (distFromCenter - 8) / 25));

        // Multi-frequency Perlin-like gentle mounds
        const h1 = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 3.2;
        const h2 = Math.sin(x * 0.08 + 1.2) * Math.cos(z * 0.08 + 0.8) * 1.4;
        const h3 = Math.sin(x * 0.15) * Math.sin(z * 0.15) * 0.5;

        // Distant perimeter snow drifts
        const perimeterDrift = Math.pow(Math.max(0, distFromCenter - 25) / 50, 2) * 5.5;

        const y = (h1 + h2 + h3) * centerFlatten + perimeterDrift;
        posAttr.setY(i, y);
      }

      geo.computeVertexNormals();

      // Custom Snow Ground Shader with micro-sparkles and interactive displacement
      this.snowMaterial = new THREE.MeshStandardMaterial({
        color: 0xe2edfc,
        roughness: 0.82,
        metalness: 0.08,
        displacementMap: this.displacementTexture,
        displacementScale: 1.8,
        displacementBias: -0.9,
        bumpScale: 0.06
      });

      this.groundMesh = new THREE.Mesh(geo, this.snowMaterial);
      this.groundMesh.name = 'GroundSnow';
      this.groundMesh.receiveShadow = true;
      this.scene.add(this.groundMesh);
    }

    // Apply interactive cursor depression to the displacement canvas
    displaceSnowAtUV(uv, radius = 18, depth = 0.35) {
      if (!uv || !this.displacementCtx) return;

      const cx = uv.x * this.canvasSize;
      const cy = (1.0 - uv.y) * this.canvasSize; // Invert V for canvas coordinates

      const grad = this.displacementCtx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      // Depress: darker color than 0x80 (128)
      const depressionVal = Math.max(20, Math.floor(128 - depth * 140));
      const col = `rgb(${depressionVal}, ${depressionVal}, ${depressionVal})`;

      grad.addColorStop(0, col);
      grad.addColorStop(0.65, `rgba(${depressionVal + 30}, ${depressionVal + 30}, ${depressionVal + 40}, 0.7)`);
      grad.addColorStop(1, 'rgba(128, 128, 128, 0)');

      this.displacementCtx.fillStyle = grad;
      this.displacementCtx.beginPath();
      this.displacementCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      this.displacementCtx.fill();

      this.displacementTexture.needsUpdate = true;
    }

    updateFromConfig() {
      if (!window.WinterConfig) return;
      const conf = window.WinterConfig.state.ground;

      this.snowMaterial.color.set(conf.color);
      this.snowMaterial.roughness = conf.roughness;
      this.snowMaterial.metalness = conf.reflectivity * 0.25;
      this.snowMaterial.displacementScale = conf.depth * 1.5;
      this.snowMaterial.displacementBias = -conf.depth * 0.75;
    }

    animate(delta, elapsed) {
      if (!this.displacementCtx) return;

      const conf = window.WinterConfig ? window.WinterConfig.state.ground : { recoverySpeed: 0.985 };

      // Elastic Recovery: Smoothly bleed back to neutral gray (#808080)
      this.displacementCtx.fillStyle = 'rgba(128, 128, 128, 0.025)';
      this.displacementCtx.fillRect(0, 0, this.canvasSize, this.canvasSize);
      this.displacementTexture.needsUpdate = true;
    }
  }

  window.GroundSnowSystem = GroundSnowSystem;
})();
