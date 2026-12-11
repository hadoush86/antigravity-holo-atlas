/* ==========================================================================
   Holo Atlas — Tier-1 3D Hologram Diorama Engine (Three.js r147)
   Apple-Grade PBR Water, Atmospheric Sky + Aurora Dome, Volumetric Clouds,
   Real Shadows, Architectural Glass Buildings, Avatar/LOTR/GoT Fantasy World,
   2-View LRU Cache, 0.5s HUD Collision Avoidance & On-Device Hologram Mode
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // Playful Web Audio Synthesizer (zero external files)
  // ------------------------------------------------------------------------
  const SFX = (function () {
    let ctx = null;
    let muted = false;
    function ensure() {
      if (muted) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC(); } catch (_) { return null; }
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, dur, type, vol, delay) {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol || 0.06, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    return {
      isMuted: () => muted,
      toggleMute() { muted = !muted; return muted; },
      tap() { tone(660, 0.06, "triangle", 0.045); },
      fly() {
        tone(330, 0.14, "sine", 0.04, 0);
        tone(495, 0.16, "sine", 0.04, 0.05);
      },
      style(idx) {
        if (idx === 2) {
          // Ethereal fantasy shimmer chord
          [392, 493.88, 587.33, 783.99, 987.77].forEach((n, i) => tone(n, 0.35, "sine", 0.05, i * 0.055));
        } else {
          tone(523.25, 0.11, "triangle", 0.05, 0);
          tone(659.25, 0.13, "triangle", 0.05, 0.05);
          tone(783.99, 0.16, "sine", 0.045, 0.1);
        }
      },
      discover() {
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((n, i) =>
          tone(n, 0.32, i % 2 ? "triangle" : "sine", 0.068, i * 0.06)
        );
      },
      holo(on) {
        if (on) {
          tone(330, 0.18, "sine", 0.045, 0);
          tone(660, 0.24, "triangle", 0.045, 0.065);
        } else {
          tone(480, 0.14, "sine", 0.038, 0);
          tone(280, 0.16, "sine", 0.038, 0.055);
        }
      },
    };
  })();

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------
  function hexToSrgbVec3(hex) {
    const h = hex.replace("#", "");
    return new THREE.Vector3(
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255
    );
  }

  function b64ToUint8(b64) {
    const bin = atob(b64.trim());
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function polyArea2(pts) {
    let a = 0;
    for (let i = 0, n = pts.length; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a * 0.5;
  }

  function ptInTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay;
    const v1x = bx - ax, v1y = by - ay;
    const v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y;
    const d01 = v0x * v1x + v0y * v1y;
    const d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y;
    const d12 = v1x * v2x + v1y * v2y;
    const inv = d00 * d11 - d01 * d01;
    if (Math.abs(inv) < 1e-12) return false;
    const u = (d11 * d02 - d01 * d12) / inv;
    const v = (d00 * d12 - d01 * d02) / inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  function triangulate2D(ring) {
    const n = ring.length;
    if (n < 3) return [];
    if (n === 3) return [0, 1, 2];
    const idx = [];
    for (let i = 0; i < n; i++) idx.push(i);
    const tris = [];
    let guard = 0;
    while (idx.length > 3 && guard++ < n * n) {
      let clipped = false;
      const m = idx.length;
      for (let i = 0; i < m; i++) {
        const i0 = idx[(i - 1 + m) % m], i1 = idx[i], i2 = idx[(i + 1) % m];
        const a = ring[i0], b = ring[i1], c = ring[i2];
        const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (cross <= 1e-10) continue;
        let inside = false;
        for (let j = 0; j < m; j++) {
          const ij = idx[j];
          if (ij === i0 || ij === i1 || ij === i2) continue;
          if (ptInTri(ring[ij][0], ring[ij][1], a[0], a[1], b[0], b[1], c[0], c[1])) {
            inside = true;
            break;
          }
        }
        if (!inside) {
          tris.push(i0, i1, i2);
          idx.splice(i, 1);
          clipped = true;
          break;
        }
      }
      if (!clipped) {
        tris.push(idx[0], idx[1], idx[2]);
        idx.splice(1, 1);
      }
    }
    if (idx.length === 3) tris.push(idx[0], idx[1], idx[2]);
    return tris;
  }

  // ------------------------------------------------------------------------
  // Shared Shader Uniforms (patched via onBeforeCompile on Terrain, Buildings & Sky)
  // ------------------------------------------------------------------------
  const SHARED_UNIFORMS = {
    uTime: { value: 0 },
    uStyle: { value: 0 }, // 0 = Real, 1 = Paper, 2 = Fantasy
    uHolo: { value: 0 },
    uSeaLevel: { value: 0 },
    uMaxElev: { value: 0.25 },
    uSunDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
    uPalette: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0.2, 0.7, 0.5)) },
    uWaterShallow: { value: hexToSrgbVec3("#14e5d0") },
    uWaterMid: { value: hexToSrgbVec3("#0082ad") },
    uWaterDeep: { value: hexToSrgbVec3("#031938") },
    uPaperWaterShallow: { value: hexToSrgbVec3("#32f2db") },
    uPaperWaterDeep: { value: hexToSrgbVec3("#0074a8") },
    uBldWall: { value: [hexToSrgbVec3("#fff9ef"), hexToSrgbVec3("#ffe6cf"), hexToSrgbVec3("#e5fbff")] },
    uBldRoof: { value: [hexToSrgbVec3("#ff5d5d"), hexToSrgbVec3("#ff9f1c"), hexToSrgbVec3("#00b4d8")] },
  };

  function applyGroupPaletteUniforms(groupId) {
    const grp = window.ATLAS_GROUPS.find((g) => g.id === groupId) || window.ATLAS_GROUPS[0];
    grp.paperPalette.forEach((hex, i) => SHARED_UNIFORMS.uPalette.value[i].copy(hexToSrgbVec3(hex)));
    grp.buildingPalette.walls.forEach((hex, i) => SHARED_UNIFORMS.uBldWall.value[i].copy(hexToSrgbVec3(hex)));
    grp.buildingPalette.roofs.forEach((hex, i) => SHARED_UNIFORMS.uBldRoof.value[i].copy(hexToSrgbVec3(hex)));
    SHARED_UNIFORMS.uWaterShallow.value.copy(hexToSrgbVec3(grp.waterTheme.shallow));
    SHARED_UNIFORMS.uWaterMid.value.copy(hexToSrgbVec3(grp.waterTheme.mid));
    SHARED_UNIFORMS.uWaterDeep.value.copy(hexToSrgbVec3(grp.waterTheme.deep));
    SHARED_UNIFORMS.uPaperWaterShallow.value.copy(hexToSrgbVec3(grp.waterTheme.paperShallow));
    SHARED_UNIFORMS.uPaperWaterDeep.value.copy(hexToSrgbVec3(grp.waterTheme.paperDeep));
  }

  // ------------------------------------------------------------------------
  // Cinematic Atmospheric Sky Dome + Pandora/LOTR Aurora & Starfield
  // ------------------------------------------------------------------------
  function buildSkyDome() {
    const geo = new THREE.SphereGeometry(18, 36, 24);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: SHARED_UNIFORMS,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uStyle;
        uniform float uHolo;
        uniform vec3 uSunDir;
        varying vec3 vDir;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
          float horizon = pow(1.0 - abs(d.y), 4.5);

          float wReal = clamp(1.0 - uStyle, 0.0, 1.0);
          float wPaper = clamp(1.0 - abs(uStyle - 1.0), 0.0, 1.0);
          float wFan = clamp(uStyle - 1.0, 0.0, 1.0);

          // Real mode: Apple Maps twilight-ocean deep studio atmosphere + subtle golden sun halo
          vec3 realZenith = vec3(0.018, 0.048, 0.115);
          vec3 realMid    = vec3(0.032, 0.105, 0.215);
          vec3 realHoriz  = vec3(0.085, 0.205, 0.315);
          vec3 realSky = mix(realHoriz, realMid, smoothstep(0.42, 0.65, h));
          realSky = mix(realSky, realZenith, smoothstep(0.62, 0.92, h));
          float sunAmt = max(0.0, dot(d, normalize(uSunDir)));
          realSky += vec3(0.55, 0.42, 0.25) * pow(sunAmt, 16.0) * 0.45;
          realSky += vec3(0.18, 0.28, 0.36) * horizon * 0.25;

          // Paper mode: vivid editorial cerulean-indigo gallery backdrop
          vec3 paperZenith = vec3(0.045, 0.095, 0.24);
          vec3 paperHoriz  = vec3(0.12, 0.25, 0.45);
          vec3 paperSky = mix(paperHoriz, paperZenith, smoothstep(0.38, 0.88, h));
          paperSky += vec3(0.28, 0.18, 0.38) * horizon * 0.3;

          // Fantasy mode: Deep Pandora / Middle-earth Cosmos + Starfield + Animated Aurora Borealis!
          vec3 fanZenith = vec3(0.014, 0.012, 0.048);
          vec3 fanHoriz  = vec3(0.055, 0.035, 0.14);
          vec3 fanSky = mix(fanHoriz, fanZenith, smoothstep(0.35, 0.85, h));

          // Swirling cosmic nebula tint
          float neb = 0.5 + 0.5 * sin(d.x * 4.5 + d.z * 3.5 + uTime * 0.08) * cos(d.y * 5.0 - d.x * 3.0);
          fanSky += vec3(0.09, 0.03, 0.18) * neb * smoothstep(0.35, 0.78, h);

          // Sweeping animated Aurora Borealis ribbons!
          if (wFan > 0.01 && d.y > -0.15) {
            float wave1 = sin(d.x * 5.2 + uTime * 0.38 + sin(d.z * 4.0) * 1.4);
            float wave2 = cos(d.z * 6.4 - uTime * 0.29 + d.x * 2.5);
            float curtain = smoothstep(0.55, 0.98, 0.5 + 0.5 * wave1 * wave2) * smoothstep(-0.05, 0.28, d.y) * smoothstep(0.88, 0.22, d.y);
            vec3 aurCol = mix(vec3(0.05, 0.95, 0.78), vec3(0.68, 0.22, 0.98), 0.5 + 0.5 * sin(d.x * 3.0 + uTime * 0.25));
            fanSky += aurCol * curtain * 0.65;
          }

          // Twinkling crisp starfield in Fantasy sky
          if (wFan > 0.01 && d.y > 0.0) {
            vec2 suv = floor(vec2(atan(d.z, d.x) * 42.0, asin(clamp(d.y, -1.0, 1.0)) * 42.0));
            float sr = hash21(suv);
            if (sr > 0.968) {
              float tw = 0.45 + 0.55 * sin(uTime * (2.5 + fract(sr * 80.0) * 4.0) + sr * 40.0);
              fanSky += vec3(0.82, 0.92, 1.0) * tw * smoothstep(0.02, 0.35, d.y) * 0.85;
            }
          }

          vec3 col = realSky * wReal + paperSky * wPaper + fanSky * wFan;
          if (uHolo > 0.01) {
            col = mix(col, vec3(0.01, 0.07, 0.12), uHolo * 0.75);
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    return new THREE.Mesh(geo, mat);
  }

  // ------------------------------------------------------------------------
  // Volumetric Drifting Cloud Wisps Layer
  // ------------------------------------------------------------------------
  function createCloudTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, "rgba(255,255,255,0.62)");
    g.addColorStop(0.45, "rgba(235,246,255,0.28)");
    g.addColorStop(1, "rgba(220,240,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  let _sharedCloudTex = null;

  function buildCloudLayer(maxWorldY) {
    if (!_sharedCloudTex) _sharedCloudTex = createCloudTexture();
    const group = new THREE.Group();
    const puffs = [];
    const altBase = Math.max(0.14, maxWorldY * 0.92);

    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: _sharedCloudTex,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        color: 0xf4f9ff,
      });
      const size = 0.22 + (i % 4) * 0.075;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.45, size), mat);
      m.rotation.x = -Math.PI / 2;
      const x0 = ((i * 0.37) % 1.2) - 0.6;
      const z0 = ((i * 0.53) % 1.2) - 0.6;
      const y0 = altBase + (i % 3) * 0.028;
      m.position.set(x0, y0, z0);
      group.add(m);
      puffs.push({ mesh: m, mat, x0, y0, z0, speed: 0.008 + (i % 3) * 0.004 });
    }

    return {
      group,
      update(t, styleVal) {
        const isFan = styleVal > 1.3;
        puffs.forEach((p, idx) => {
          const x = ((p.x0 + t * p.speed + 0.85) % 1.7) - 0.85;
          p.mesh.position.set(x, p.y0 + Math.sin(t * 0.5 + idx) * 0.006, p.z0);
          const edgeFade = Math.max(0, 1 - Math.abs(x) / 0.82);
          p.mat.opacity = (isFan ? 0.2 : 0.25) * edgeFade;
          p.mat.color.setHex(isFan ? 0xa5b4fc : 0xf4f9ff);
        });
      },
    };
  }

  // ------------------------------------------------------------------------
  // Tier-1 PBR Terrain & Ocean Shader (onBeforeCompile + SHARED_UNIFORMS)
  // ------------------------------------------------------------------------
  function createTerrainMaterial(satTexture) {
    const mat = new THREE.MeshStandardMaterial({
      map: satTexture,
      roughness: 0.82,
      metalness: 0.05,
    });
    mat.onBeforeCompile = function (shader) {
      Object.assign(shader.uniforms, SHARED_UNIFORMS);

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          attribute float aWaterDepth;
          varying float vWaterDepth;
          varying float vWorldY;
          varying vec3 vWorldPos;
          varying vec3 vWorldNorm;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vWaterDepth = aWaterDepth;
          vec4 wp = modelMatrix * vec4(transformed, 1.0);
          vWorldPos = wp.xyz;
          vWorldY = transformed.y;
          vWorldNorm = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uTime;
          uniform float uStyle;
          uniform float uHolo;
          uniform float uSeaLevel;
          uniform float uMaxElev;
          uniform vec3 uSunDir;
          uniform vec3 uPalette[8];
          uniform vec3 uWaterShallow;
          uniform vec3 uWaterMid;
          uniform vec3 uWaterDeep;
          uniform vec3 uPaperWaterShallow;
          uniform vec3 uPaperWaterDeep;
          varying float vWaterDepth;
          varying float vWorldY;
          varying vec3 vWorldPos;
          varying vec3 vWorldNorm;

          vec3 toLin(vec3 srgb) {
            return pow(max(srgb, vec3(0.0)), vec3(2.2));
          }
          // Multi-octave organic FBM noise for natural water ripples & Pandora veins
          float waveVal(vec2 p) {
            return sin(p.x) * cos(p.y);
          }`
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          vec3 satLin = diffuseColor.rgb;
          vec3 satSrgb = pow(max(satLin, vec3(0.0001)), vec3(1.0 / 2.2));
          float wReal = clamp(1.0 - uStyle, 0.0, 1.0);
          float wPaper = clamp(1.0 - abs(uStyle - 1.0), 0.0, 1.0);
          float wFantasy = clamp(uStyle - 1.0, 0.0, 1.0);

          float elevNorm = clamp((vWorldY - uSeaLevel) / max(0.015, uMaxElev), 0.0, 1.0);
          float slope = 1.0 - clamp(vWorldNorm.y, 0.0, 1.0);
          vec3 viewDirW = normalize(cameraPosition - vWorldPos);

          if (vWaterDepth > 0.004) {
            // === PHYSICALLY-BASED ANIMATED OCEAN SHADER ===
            vec2 wp = vWorldPos.xz;
            // Subtle organic warp breaks up geometric distance rings
            float warp = 0.016 * sin(wp.x * 32.0 + wp.y * 23.0) + 0.011 * cos(wp.x * 57.0 - wp.y * 41.0);
            float d = clamp(vWaterDepth + warp * smoothstep(0.0, 0.14, vWaterDepth), 0.0, 1.0);

            // Multi-octave animated wave normal perturbation
            float w1 = sin(wp.x * 78.0 + wp.y * 42.0 + uTime * 2.1);
            float w2 = cos(wp.x * 54.0 - wp.y * 86.0 - uTime * 1.7);
            float w3 = sin((wp.x - wp.y) * 124.0 + uTime * 2.9);
            vec3 waveN = normalize(vec3((w1 + w3 * 0.45) * 0.065, 1.0, (w2 - w3 * 0.45) * 0.065));

            // Physically-based Fresnel sky reflection & sun specular glint
            float fresnel = pow(1.0 - max(dot(waveN, viewDirW), 0.0), 4.0);
            vec3 reflDir = reflect(-viewDirW, waveN);
            float sunSpec = pow(max(dot(reflDir, normalize(uSunDir)), 0.0), 92.0);
            float caustic = pow(0.5 + 0.5 * w1 * w2, 2.0) * smoothstep(0.24, 0.0, d);

            // Real ocean: lush coral-reef turquoise hugging shore -> deep marine sapphire
            vec3 cShallow = toLin(uWaterShallow) * 0.72;
            vec3 cMid     = toLin(uWaterMid) * 0.65;
            vec3 cDeep    = toLin(uWaterDeep) * 0.85;
            vec3 realWater = mix(cShallow, cMid, smoothstep(0.008, 0.11, d));
            realWater = mix(realWater, cDeep, smoothstep(0.09, 0.36, d));
            // Keep natural reef color from Sentinel-2 right at shoreline
            realWater = mix(realWater, satLin * vec3(0.85, 1.12, 1.16), 0.30 * smoothstep(0.18, 0.0, d));
            realWater += vec3(0.12, 0.32, 0.36) * caustic * 0.35;
            realWater = mix(realWater, vec3(0.14, 0.28, 0.48), fresnel * 0.52);
            realWater += vec3(1.0, 0.92, 0.76) * sunSpec * 0.95;

            // Delicate animated lapping surf foam right at water's edge
            float surfWave = sin(d * 95.0 - uTime * 3.4 + w1 * 2.0);
            float foam = smoothstep(0.026, 0.003, d) * (0.65 + 0.35 * surfWave);
            realWater = mix(realWater, vec3(0.86, 0.97, 1.0), foam * 0.58);

            // Paper style water: clean tactile stepped papercraft ocean
            float stepD = floor(clamp(d * 2.2, 0.0, 1.0) * 6.0) / 6.0;
            vec3 paperWater = mix(toLin(uPaperWaterShallow) * 0.82, toLin(uPaperWaterDeep) * 0.76, smoothstep(0.0, 0.85, stepD));
            float paperRing = smoothstep(0.055, 0.0, abs(fract(d * 14.0 - uTime * 0.12) - 0.5));
            paperWater += vec3(0.12, 0.24, 0.28) * paperRing * smoothstep(0.36, 0.0, d);
            paperWater = mix(paperWater, vec3(0.95, 0.99, 1.0), foam * 0.62);

            // Fantasy style water: Pandora bioluminescent midnight starry lagoon!
            vec3 fanShallow = toLin(vec3(0.05, 0.88, 0.85));
            vec3 fanMid     = toLin(vec3(0.03, 0.18, 0.42));
            vec3 fanDeep    = toLin(vec3(0.015, 0.028, 0.11));
            vec3 fanWater = mix(fanShallow, fanMid, smoothstep(0.01, 0.14, d));
            fanWater = mix(fanWater, fanDeep, smoothstep(0.12, 0.42, d));
            // Aurora reflection on dark starry water
            vec3 auroraRefl = mix(vec3(0.06, 0.75, 0.68), vec3(0.45, 0.16, 0.85), 0.5 + 0.5 * sin(wp.x * 6.0 + uTime * 0.5));
            fanWater = mix(fanWater, auroraRefl * 0.55, fresnel * 0.62);
            float starGlint = pow(max(0.0, sin(wp.x * 110.0 + uTime * 1.5) * cos(wp.y * 105.0 - uTime * 1.9)), 10.0);
            fanWater += vec3(0.22, 0.95, 0.95) * (caustic * 0.55 + starGlint * 1.1);
            fanWater = mix(fanWater, vec3(0.35, 1.0, 0.96), foam * 0.72);

            diffuseColor.rgb = realWater * wReal + paperWater * wPaper + fanWater * wFantasy;
          } else {
            // === LAND SHADING ===
            float r = satSrgb.r, g = satSrgb.g, b = satSrgb.b;
            float lum = 0.299 * r + 0.587 * g + 0.114 * b;
            float maxC = max(r, max(g, b));
            float minC = min(r, min(g, b));
            float sat = (maxC - minC) / max(0.001, maxC);

            // Real style: rich Apple Maps satellite grading + crisp micro-contrast & golden-hour slope depth
            float gray = dot(satLin, vec3(0.299, 0.587, 0.114));
            vec3 realLand = mix(vec3(gray), satLin, 1.18);
            // Subtle cliff rock highlight & warm sunlit rim
            realLand *= (0.94 + 0.14 * clamp(dot(vWorldNorm, normalize(uSunDir)), 0.0, 1.0));
            realLand = mix(realLand, realLand * vec3(1.06, 1.02, 0.95), smoothstep(0.45, 0.92, elevNorm) * 0.35);

            // Paper style: vivid saturated papercraft diorama using exact per-region hex palettes (pow 2.2)
            float veg = smoothstep(0.015, 0.11, g - max(r * 0.96, b * 0.96));
            float sand = smoothstep(0.40, 0.64, lum) * smoothstep(0.01, 0.15, r - b) * smoothstep(0.24, 0.02, elevNorm);
            float town = smoothstep(0.30, 0.08, sat) * smoothstep(0.25, 0.58, lum) * smoothstep(0.28, 0.04, elevNorm);

            vec3 paperCol = toLin(uPalette[0]);
            paperCol = mix(paperCol, toLin(uPalette[1]), veg * 0.88);
            paperCol = mix(paperCol, toLin(uPalette[3]), town * 0.78);
            paperCol = mix(paperCol, toLin(uPalette[2]), sand * 0.92);
            paperCol = mix(paperCol, toLin(uPalette[4]), smoothstep(0.14, 0.34, elevNorm));
            paperCol = mix(paperCol, toLin(uPalette[5]), smoothstep(0.36, 0.60, elevNorm));
            paperCol = mix(paperCol, toLin(uPalette[6]), max(smoothstep(0.58, 0.78, elevNorm), smoothstep(0.26, 0.55, slope) * 0.85));
            paperCol = mix(paperCol, toLin(uPalette[7]), smoothstep(0.76, 0.94, elevNorm));

            // Crisp stepped topographic paper terraces
            float contourPhase = fract(elevNorm * 16.0);
            float contourLine = smoothstep(0.055, 0.0, contourPhase) + smoothstep(0.945, 1.0, contourPhase);
            paperCol *= (0.86 + 0.14 * floor(elevNorm * 16.0) / 16.0);
            paperCol = mix(paperCol, paperCol * 1.15 + vec3(0.015), contourLine * 0.32);

            // === FANTASY WORLD: AVATAR PANDORA + LORD OF THE RINGS + GAME OF THRONES ===
            // Deep twilight obsidian-sapphire valleys so bioluminescence EXPLODES!
            vec3 fanObsidian = toLin(vec3(0.045, 0.075, 0.165)); // Westeros/Pandora deep dusk valley
            vec3 fanForest   = toLin(vec3(0.035, 0.32, 0.28));   // Deep emerald Pandora jungle
            vec3 fanSand     = toLin(vec3(0.42, 0.31, 0.16));    // Moonlit Valyrian golden dunes
            vec3 fanRidge    = toLin(vec3(0.16, 0.10, 0.36));    // Amethyst mountain flanks
            vec3 fanCliff    = toLin(vec3(0.09, 0.07, 0.14));    // Dragonstone volcanic basalt cliffs
            vec3 fanPeak     = toLin(vec3(0.68, 0.78, 0.98));    // Starlit Misty Mountains summits

            vec3 fanCol = mix(fanObsidian, fanForest, veg * 0.95);
            fanCol = mix(fanCol, fanSand, sand * 0.85);
            fanCol = mix(fanCol, fanRidge, smoothstep(0.16, 0.52, elevNorm));
            fanCol = mix(fanCol, fanCliff, smoothstep(0.24, 0.58, slope) * 0.78);
            fanCol = mix(fanCol, fanPeak, smoothstep(0.72, 0.95, elevNorm));

            diffuseColor.rgb = realLand * wReal + paperCol * wPaper + fanCol * wFantasy;
          }`
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float wFanEm = clamp(uStyle - 1.0, 0.0, 1.0);
          if (wFanEm > 0.01) {
            float en = clamp((vWorldY - uSeaLevel) / max(0.015, uMaxElev), 0.0, 1.0);
            float sl = 1.0 - clamp(vWorldNorm.y, 0.0, 1.0);
            vec2 wp = vWorldPos.xz;
            if (vWaterDepth <= 0.004) {
              // Bioluminescent Pandora Eywa neural forest veins & golden runic ley-lines!
              float veinNoise = sin(wp.x * 42.0 + sin(wp.y * 28.0) * 2.2) * cos(wp.y * 38.0 - sin(wp.x * 24.0) * 2.0);
              float bioVeins = smoothstep(0.86, 0.98, abs(veinNoise)) * smoothstep(0.65, 0.02, en);
              float leyPulse = 0.55 + 0.45 * sin(uTime * 2.1 - en * 12.0 + wp.x * 8.0);
              float leyLines = smoothstep(0.055, 0.0, abs(fract(en * 10.0 - uTime * 0.025) - 0.5));
              // Molten amber/gold volcanic ridge fissures on steep cliffs (GoT Dragonstone / Mount Doom touch)
              float magmaGlow = smoothstep(0.32, 0.65, sl) * smoothstep(0.35, 0.82, en) * (0.6 + 0.4 * sin(uTime * 2.6 + wp.x * 18.0));

              vec3 eywaCyan = vec3(0.06, 0.95, 0.85) * (bioVeins * 0.85 + leyLines * 0.45) * leyPulse;
              vec3 valyrianGold = vec3(1.0, 0.48, 0.12) * magmaGlow * 0.58;
              vec3 summitAura = vec3(0.45, 0.68, 1.0) * smoothstep(0.74, 1.0, en) * 0.34;
              totalEmissiveRadiance += (eywaCyan + valyrianGold + summitAura) * wFanEm;
            } else {
              // Glowing bioluminescent shoreline tide
              float bioShore = smoothstep(0.16, 0.0, vWaterDepth) * (0.65 + 0.35 * sin(uTime * 2.4 + wp.x * 20.0));
              totalEmissiveRadiance += vec3(0.04, 0.52, 0.58) * bioShore * wFanEm;
            }
          }
          if (uHolo > 0.005) {
            float scan = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.5 - uTime * 6.5);
            float grid = smoothstep(0.955, 1.0, max(abs(sin(vWorldPos.x * 42.0)), abs(sin(vWorldPos.z * 42.0))));
            vec3 holoCyan = vec3(0.06, 0.90, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, holoCyan * (0.26 + 0.74 * dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.25))), uHolo * 0.64);
            totalEmissiveRadiance += holoCyan * (0.14 + 0.14 * scan + 0.26 * grid) * uHolo;
          }`
        );
    };
    return mat;
  }

  // ------------------------------------------------------------------------
  // Architectural Glass & Vivid Papercraft Building Material
  // ------------------------------------------------------------------------
  function createBuildingMaterial() {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.36,
      metalness: 0.26,
    });
    mat.onBeforeCompile = function (shader) {
      Object.assign(shader.uniforms, SHARED_UNIFORMS);
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          attribute float aIsRoof;
          attribute float aSeed;
          attribute float aHeightNorm;
          attribute float aLocalY;
          varying float vIsRoof;
          varying float vSeed;
          varying float vHeightNorm;
          varying float vLocalY;
          varying vec3 vWorldPos;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vIsRoof = aIsRoof;
          vSeed = aSeed;
          vHeightNorm = aHeightNorm;
          vLocalY = aLocalY;
          vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uTime;
          uniform float uStyle;
          uniform float uHolo;
          uniform vec3 uBldWall[3];
          uniform vec3 uBldRoof[3];
          varying float vIsRoof;
          varying float vSeed;
          varying float vHeightNorm;
          varying float vLocalY;
          varying vec3 vWorldPos;
          vec3 toLinB(vec3 srgb) { return pow(max(srgb, vec3(0.0)), vec3(2.2)); }`
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float wPaperB = clamp(1.0 - abs(uStyle - 1.0), 0.0, 1.0);
          // Grounded contact ambient occlusion near base of every building
          float baseAO = mix(0.62, 1.0, smoothstep(0.0, 0.35, vLocalY));

          // Real style: Apple Maps 3D architectural limestone, glass curtain walls & sunlit windows
          vec3 lowTone = mix(toLinB(vec3(0.84, 0.80, 0.74)), toLinB(vec3(0.76, 0.78, 0.82)), vSeed);
          vec3 glassTone = mix(toLinB(vec3(0.32, 0.56, 0.76)), toLinB(vec3(0.55, 0.76, 0.90)), vLocalY);
          vec3 realWall = mix(lowTone, glassTone, smoothstep(0.08, 0.45, vHeightNorm));

          // Crisp architectural floor bands & vertical mullion rhythm on skyscrapers
          float floorBand = smoothstep(0.38, 0.52, fract(vWorldPos.y * 210.0));
          float colBand = smoothstep(0.45, 0.6, fract((vWorldPos.x + vWorldPos.z) * 180.0));
          float glassMask = smoothstep(0.06, 0.22, vHeightNorm) * (1.0 - vIsRoof);
          realWall = mix(realWall, realWall * 0.72, floorBand * glassMask * 0.42);
          realWall = mix(realWall, realWall * 1.15, colBand * (1.0 - floorBand) * glassMask * 0.22);

          vec3 realRoof = mix(toLinB(vec3(0.88, 0.86, 0.83)), toLinB(vec3(0.78, 0.86, 0.94)), smoothstep(0.25, 0.7, vHeightNorm));
          vec3 realCol = mix(realWall, realRoof, vIsRoof) * baseAO;

          // Paper style: vivid saturated contrasting papercraft walls & roofs per region!
          vec3 pWall = vSeed < 0.33 ? toLinB(uBldWall[0]) : (vSeed < 0.66 ? toLinB(uBldWall[1]) : toLinB(uBldWall[2]));
          vec3 pRoof = vSeed < 0.33 ? toLinB(uBldRoof[0]) : (vSeed < 0.66 ? toLinB(uBldRoof[1]) : toLinB(uBldRoof[2]));
          vec3 paperCol = mix(pWall, pRoof, vIsRoof) * mix(0.8, 1.0, baseAO);

          diffuseColor.rgb = mix(realCol, paperCol, wPaperB);`
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          // Subtle warm golden-hour window shimmer on tall Real skyscrapers
          float tallGlass = smoothstep(0.14, 0.55, vHeightNorm) * (1.0 - vIsRoof) * clamp(1.0 - uStyle, 0.0, 1.0);
          float winSpark = smoothstep(0.65, 0.95, sin(vWorldPos.y * 320.0 + vSeed * 40.0) * cos((vWorldPos.x - vWorldPos.z) * 260.0));
          totalEmissiveRadiance += vec3(0.85, 0.72, 0.45) * winSpark * tallGlass * 0.14;

          if (uHolo > 0.005) {
            float scan = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.5 - uTime * 6.5);
            vec3 holoCyan = vec3(0.1, 0.92, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, holoCyan * (0.38 + 0.62 * vIsRoof), uHolo * 0.7);
            totalEmissiveRadiance += holoCyan * (0.22 + 0.24 * vIsRoof + 0.14 * scan) * uHolo;
          }`
        );
    };
    return mat;
  }

  // ------------------------------------------------------------------------
  // Build Extruded Buildings (Merged Single BufferGeometry + Real Shadows)
  // ------------------------------------------------------------------------
  function buildBuildingsMesh(bldB64, demDm, demW, demH, worldW, worldD, yScale, vExag, seaLevel) {
    if (!bldB64 || bldB64.length < 12) return null;
    const bytes = b64ToUint8(bldB64);
    if (bytes.byteLength < 8) return null;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const count = dv.getUint32(0, true);
    if (count === 0) return null;

    function sampleDemY(nxNorm, nyNorm) {
      const c = Math.max(0, Math.min(demW - 1, Math.round(nxNorm * (demW - 1))));
      const r = Math.max(0, Math.min(demH - 1, Math.round(nyNorm * (demH - 1))));
      const dm = demDm[r * demW + c];
      return dm <= 0 ? seaLevel : dm * 0.1 * yScale * vExag;
    }

    const pos = [], norm = [], isRoof = [], seeds = [], hNorms = [], localY = [];
    let off = 8;
    const bldVExag = Math.max(1.0, vExag * 0.9);

    for (let i = 0; i < count; i++) {
      if (off + 4 > dv.byteLength) break;
      const numPts = dv.getUint16(off, true);
      const heightDm = dv.getUint16(off + 2, true);
      off += 4;
      if (off + numPts * 4 > dv.byteLength) break;

      const pts = [];
      let cx = 0, cy = 0;
      for (let p = 0; p < numPts; p++) {
        const nx = dv.getUint16(off, true) / 65535.0;
        const ny = dv.getUint16(off + 2, true) / 65535.0;
        off += 4;
        cx += nx;
        cy += ny;
        pts.push([(nx - 0.5) * worldW, (ny - 0.5) * worldD]);
      }
      if (numPts < 3) continue;
      cx /= numPts;
      cy /= numPts;
      if (polyArea2(pts) < 0) pts.reverse();

      const baseY = sampleDemY(cx, cy) - 0.002;
      const hMeters = heightDm * 0.1;
      const hWorld = Math.max(0.0026, hMeters * yScale * bldVExag);
      const topY = baseY + hWorld;
      const seed = ((i * 2654435761) >>> 0) / 4294967295.0;
      const hNorm = Math.min(1.0, hMeters / 240.0);

      const tris = triangulate2D(pts);
      for (let t = 0; t < tris.length; t += 3) {
        const a = pts[tris[t]], b = pts[tris[t + 1]], c = pts[tris[t + 2]];
        pos.push(a[0], topY, a[1], c[0], topY, c[1], b[0], topY, b[1]);
        norm.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
        isRoof.push(1, 1, 1);
        seeds.push(seed, seed, seed);
        hNorms.push(hNorm, hNorm, hNorm);
        localY.push(1, 1, 1);
      }

      for (let p = 0; p < numPts; p++) {
        const a = pts[p], b = pts[(p + 1) % numPts];
        const dx = b[0] - a[0], dz = b[1] - a[1];
        const len = Math.hypot(dx, dz) || 1;
        const nx = dz / len, nz = -dx / len;

        pos.push(a[0], baseY, a[1], b[0], baseY, b[1], b[0], topY, b[1]);
        norm.push(nx, 0, nz, nx, 0, nz, nx, 0, nz);
        isRoof.push(0, 0, 0);
        seeds.push(seed, seed, seed);
        hNorms.push(hNorm, hNorm, hNorm);
        localY.push(0, 0, 1);

        pos.push(a[0], baseY, a[1], b[0], topY, b[1], a[0], topY, a[1]);
        norm.push(nx, 0, nz, nx, 0, nz, nx, 0, nz);
        isRoof.push(0, 0, 0);
        seeds.push(seed, seed, seed);
        hNorms.push(hNorm, hNorm, hNorm);
        localY.push(0, 1, 1);
      }
    }

    if (pos.length === 0) return null;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geom.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
    geom.setAttribute("aIsRoof", new THREE.Float32BufferAttribute(isRoof, 1));
    geom.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));
    geom.setAttribute("aHeightNorm", new THREE.Float32BufferAttribute(hNorms, 1));
    geom.setAttribute("aLocalY", new THREE.Float32BufferAttribute(localY, 1));
    const mesh = new THREE.Mesh(geom, createBuildingMaterial());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  }

  // ------------------------------------------------------------------------
  // Precision Apple-Hardware Obsidian & Titanium Floating Diorama Plinth
  // ------------------------------------------------------------------------
  function buildDioramaPlinth(demDm, demW, demH, worldW, worldD, yScale, vExag, seaLevel) {
    const group = new THREE.Group();
    const baseDepth = -0.052;
    const pos = [], norm = [];

    function getY(c, r) {
      const dm = demDm[r * demW + c];
      return dm <= 0 ? seaLevel : dm * 0.1 * yScale * vExag;
    }

    function addStrip(pts, nx, nz) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        pos.push(a[0], a[1], a[2], b[0], baseDepth, b[2], b[0], b[1], b[2]);
        pos.push(a[0], a[1], a[2], a[0], baseDepth, a[2], b[0], baseDepth, b[2]);
        for (let k = 0; k < 6; k++) norm.push(nx, 0, nz);
      }
    }

    const north = [], south = [], west = [], east = [];
    for (let c = 0; c < demW; c++) {
      const x = (c / (demW - 1) - 0.5) * worldW;
      north.push([x, getY(c, 0), -0.5 * worldD]);
      south.push([x, getY(c, demH - 1), 0.5 * worldD]);
    }
    for (let r = 0; r < demH; r++) {
      const z = (r / (demH - 1) - 0.5) * worldD;
      west.push([-0.5 * worldW, getY(0, r), z]);
      east.push([0.5 * worldW, getY(demW - 1, r), z]);
    }
    addStrip(south, 0, 1);
    addStrip(north.reverse(), 0, -1);
    addStrip(east, 1, 0);
    addStrip(west.reverse(), -1, 0);

    const skirtGeo = new THREE.BufferGeometry();
    skirtGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    skirtGeo.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
    const skirtMat = new THREE.MeshStandardMaterial({
      color: 0x091326,
      roughness: 0.35,
      metalness: 0.65,
    });
    group.add(new THREE.Mesh(skirtGeo, skirtMat));

    // Sleek brushed-titanium bottom bezel rim
    const bezelGeo = new THREE.BoxGeometry(worldW + 0.018, 0.014, worldD + 0.018);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x1e2c44,
      roughness: 0.28,
      metalness: 0.85,
      emissive: 0x0b2a48,
      emissiveIntensity: 0.35,
    });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.y = baseDepth - 0.006;
    group.add(bezel);

    // Subtle floating holographic under-glow halo
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 128;
    glowCanvas.height = 128;
    const gctx = glowCanvas.getContext("2d");
    const grad = gctx.createRadialGradient(64, 64, 14, 64, 64, 62);
    grad.addColorStop(0, "rgba(34, 245, 216, 0.42)");
    grad.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
    grad.addColorStop(1, "rgba(10, 20, 40, 0)");
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(worldW * 1.48, worldD * 1.48),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = baseDepth - 0.018;
    group.add(halo);

    return group;
  }

  // ------------------------------------------------------------------------
  // Aerial 3D Render Fallback (when a landmark lacks a Wikimedia photo)
  // ------------------------------------------------------------------------
  function generateAerialRenderDataUrl(viewBundle, mark) {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext("2d");
    const [lonMin, latMin, lonMax, latMax] = viewBundle.meta.bounds;
    const u = Math.max(0.05, Math.min(0.95, (mark.lon - lonMin) / (lonMax - lonMin)));
    const v = Math.max(0.05, Math.min(0.95, (latMax - mark.lat) / (latMax - latMin)));

    ctx.fillStyle = "#08203a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (viewBundle.satImg && viewBundle.satImg.naturalWidth > 0) {
      const iw = viewBundle.satImg.naturalWidth;
      const ih = viewBundle.satImg.naturalHeight;
      const cropW = Math.round(iw * 0.26);
      const cropH = Math.round(cropW * (400 / 640));
      const sx = Math.max(0, Math.min(iw - cropW, Math.round(u * iw - cropW * 0.5)));
      const sy = Math.max(0, Math.min(ih - cropH, Math.round(v * ih - cropH * 0.5)));
      ctx.drawImage(viewBundle.satImg, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
    }

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "rgba(6, 20, 42, 0.2)");
    grad.addColorStop(0.55, "rgba(6, 20, 42, 0.0)");
    grad.addColorStop(1, "rgba(4, 14, 30, 0.68)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(34, 245, 216, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(320, 200, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#22f5d8";
    ctx.beginPath();
    ctx.arc(320, 200, 4.5, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toDataURL("image/jpeg", 0.88);
  }

  // ------------------------------------------------------------------------
  // Main App Controller
  // ------------------------------------------------------------------------
  const App = {
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,
    worldRoot: null,
    sunLight: null,
    hemiLight: null,
    rimLight: null,

    viewCache: new Map(), // Strict LRU max 2 views
    activeBundle: null,
    currentViewId: "mahe",
    loadToken: 0,

    targetStyle: 0,
    styleName: ["real", "paper", "fantasy"],

    camTarget: new THREE.Vector3(0, 0.03, 0),
    camTargetGoal: new THREE.Vector3(0, 0.03, 0),
    camAz: -52 * Math.PI / 180,
    camAzGoal: -32 * Math.PI / 180,
    camEl: 48 * Math.PI / 180,
    camElGoal: 38 * Math.PI / 180,
    camDist: 1.55,
    camDistGoal: 1.24,

    holoActive: false,
    holoStream: null,
    holoVideo: null,
    holoCanvas: null,
    holoCtx: null,
    holoDetector: null,
    holoTimer: 0,
    holoHeadX: 0,
    holoHeadY: 0,
    holoHeadXGoal: 0,
    holoHeadYGoal: 0,

    dprCurrent: Math.min(window.devicePixelRatio || 1, 2),
    fpsFrames: 0,
    fpsLast: performance.now(),
    paused: false,
    contextLost: false,
    rafId: 0,

    hudRects: [],
    lastHudMeasure: 0,
    labelEls: [],
    creatureLabelEls: [],
    selectedId: null,
    photoCredits: {},
    clockTimer: 0,
  };

  function checkWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (_) {
      return false;
    }
  }

  function showWebGLFallback() {
    const fb = document.getElementById("webgl-fallback");
    if (fb) fb.classList.remove("hidden");
  }

  function initRenderer() {
    App.canvas = document.getElementById("atlas-canvas");
    if (!window.THREE || !checkWebGL()) {
      showWebGLFallback();
      return false;
    }
    try {
      App.renderer = new THREE.WebGLRenderer({
        canvas: App.canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (_) {
      showWebGLFallback();
      return false;
    }

    App.dprCurrent = Math.min(window.devicePixelRatio || 1, 2);
    App.renderer.setPixelRatio(App.dprCurrent);
    App.renderer.outputEncoding = THREE.sRGBEncoding;
    App.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    App.renderer.toneMappingExposure = 1.05;
    App.renderer.shadowMap.enabled = true;
    App.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    App.scene = new THREE.Scene();
    App.camera = new THREE.PerspectiveCamera(40, 1, 0.01, 45);

    // Physical Sky Dome + Pandora Aurora Starfield
    App.scene.add(buildSkyDome());

    // Cinematic 3-point lighting with real directional sun shadows
    App.hemiLight = new THREE.HemisphereLight(0xdff5ff, 0x11223d, 0.78);
    App.scene.add(App.hemiLight);

    App.sunLight = new THREE.DirectionalLight(0xfff2da, 1.48);
    App.sunLight.position.set(1.9, 2.5, 1.5);
    App.sunLight.castShadow = true;
    App.sunLight.shadow.mapSize.set(1024, 1024);
    App.sunLight.shadow.camera.near = 0.5;
    App.sunLight.shadow.camera.far = 7.0;
    App.sunLight.shadow.camera.left = -1.1;
    App.sunLight.shadow.camera.right = 1.1;
    App.sunLight.shadow.camera.top = 1.1;
    App.sunLight.shadow.camera.bottom = -1.1;
    App.sunLight.shadow.bias = -0.0005;
    App.scene.add(App.sunLight);

    App.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.52);
    App.rimLight.position.set(-2.2, 1.3, -1.8);
    App.scene.add(App.rimLight);

    App.worldRoot = new THREE.Group();
    App.scene.add(App.worldRoot);

    App.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      App.contextLost = true;
      showToast("Graphics context paused — restoring…");
    });
    App.canvas.addEventListener("webglcontextrestored", () => {
      App.contextLost = false;
      clearViewCache();
      loadView(App.currentViewId, true);
      showToast("3D view restored!");
    });

    handleResize();
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", () => {
      App.paused = document.hidden;
      if (!App.paused) {
        App.fpsLast = performance.now();
        App.fpsFrames = 0;
      }
    });
    return true;
  }

  function handleResize() {
    if (!App.renderer || !App.camera) return;
    const stage = document.getElementById("map-stage");
    const w = Math.max(1, stage ? stage.clientWidth : window.innerWidth);
    const h = Math.max(1, stage ? stage.clientHeight : window.innerHeight);
    App.renderer.setSize(w, h, false);
    App.camera.aspect = w / h;
    App.camera.updateProjectionMatrix();
    App.lastHudMeasure = 0;
  }

  // ------------------------------------------------------------------------
  // LRU View Cache (Max 2 Views in GPU Memory)
  // ------------------------------------------------------------------------
  function disposeViewBundle(bundle) {
    if (!bundle) return;
    if (bundle.group3D && bundle.group3D.parent) bundle.group3D.parent.remove(bundle.group3D);
    if (bundle.group3D) {
      bundle.group3D.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map && m.map !== _sharedCloudTex) m.map.dispose();
            m.dispose();
          });
        }
      });
    }
  }

  function clearViewCache() {
    App.viewCache.forEach((b) => disposeViewBundle(b));
    App.viewCache.clear();
    App.activeBundle = null;
  }

  function putViewInLRU(id, bundle) {
    if (App.viewCache.has(id)) App.viewCache.delete(id);
    App.viewCache.set(id, bundle);
    while (App.viewCache.size > 2) {
      const oldestKey = App.viewCache.keys().next().value;
      if (oldestKey === id) break;
      const oldest = App.viewCache.get(oldestKey);
      App.viewCache.delete(oldestKey);
      disposeViewBundle(oldest);
    }
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  // ------------------------------------------------------------------------
  // Build View Bundle (320x320 Terrain + Buildings + Plinth + Clouds + Fantasy)
  // ------------------------------------------------------------------------
  async function buildViewBundle(viewDef) {
    const base = `data/${viewDef.id}`;
    const [meta, demTxt, bldTxt, satImg] = await Promise.all([
      fetch(`${base}/meta.json`).then((r) => r.json()),
      fetch(`${base}/dem.b64.txt`).then((r) => r.text()),
      fetch(`${base}/bld.b64.txt`).then((r) => r.text()),
      loadImage(`${base}/img.jpg`),
    ]);

    const demBytes = b64ToUint8(demTxt);
    const demDm = new Int16Array(demBytes.buffer, demBytes.byteOffset, demBytes.byteLength / 2);
    const demW = meta.demW;
    const demH = meta.demH;

    const [lonMin, latMin, lonMax, latMax] = meta.bounds;
    const midLat = (latMin + latMax) * 0.5;
    const widthM = (lonMax - lonMin) * 111320 * Math.cos((midLat * Math.PI) / 180);
    const heightM = (latMax - latMin) * 111320;
    const maxSpanM = Math.max(widthM, heightM);
    const worldW = (widthM / maxSpanM) * 1.42;
    const worldD = (heightM / maxSpanM) * 1.42;
    const yScale = 1.42 / maxSpanM;
    const vExag = meta.vExag || 1.6;
    const seaLevel = 0.0;

    const geom = new THREE.PlaneGeometry(worldW, worldD, demW - 1, demH - 1);
    geom.rotateX(-Math.PI / 2);
    const posAttr = geom.attributes.position;
    const waterDepth = new Float32Array(posAttr.count);
    let maxWorldY = 0.02;

    for (let r = 0; r < demH; r++) {
      for (let c = 0; c < demW; c++) {
        const idx = r * demW + c;
        const dm = demDm[idx];
        if (dm <= 0) {
          posAttr.setY(idx, seaLevel);
          waterDepth[idx] = Math.min(1.0, Math.max(0.01, -dm / 260.0));
        } else {
          const wy = dm * 0.1 * yScale * vExag;
          posAttr.setY(idx, wy);
          waterDepth[idx] = 0.0;
          if (wy > maxWorldY) maxWorldY = wy;
        }
      }
    }
    geom.setAttribute("aWaterDepth", new THREE.BufferAttribute(waterDepth, 1));
    geom.computeVertexNormals();

    const satTex = new THREE.Texture(satImg);
    satTex.encoding = THREE.sRGBEncoding;
    satTex.anisotropy = Math.min(8, App.renderer.capabilities.getMaxAnisotropy());
    satTex.needsUpdate = true;

    const terrainMesh = new THREE.Mesh(geom, createTerrainMaterial(satTex));
    terrainMesh.receiveShadow = true;

    const group3D = new THREE.Group();
    group3D.add(terrainMesh);
    group3D.add(buildDioramaPlinth(demDm, demW, demH, worldW, worldD, yScale, vExag, seaLevel));

    const bldMesh = buildBuildingsMesh(bldTxt, demDm, demW, demH, worldW, worldD, yScale, vExag, seaLevel);
    if (bldMesh) group3D.add(bldMesh);

    const cloudLayer = buildCloudLayer(maxWorldY);
    group3D.add(cloudLayer.group);

    function geoToWorld(lon, lat, extraY) {
      const u = Math.max(0, Math.min(1, (lon - lonMin) / (lonMax - lonMin)));
      const v = Math.max(0, Math.min(1, (latMax - lat) / (latMax - latMin)));
      const c = Math.round(u * (demW - 1));
      const r = Math.round(v * (demH - 1));
      const dm = demDm[r * demW + c];
      const baseY = dm <= 0 ? seaLevel : dm * 0.1 * yScale * vExag;
      return new THREE.Vector3((u - 0.5) * worldW, baseY + (extraY || 0), (v - 0.5) * worldD);
    }

    // Subtle glowing 3D pin beacons on terrain surface
    const pinGroup = new THREE.Group();
    const pinPositions = new Map();
    const pinDotGeo = new THREE.SphereGeometry(0.007, 10, 10);
    meta.marks.forEach((m) => {
      const p = geoToWorld(m.lon, m.lat, 0.01);
      pinPositions.set(m.id, p);
      const col = m.type === "peak" ? 0xc084fc : m.type === "beach" ? 0xffd84d : m.go ? 0x22f5d8 : 0x38bdf8;
      const dot = new THREE.Mesh(pinDotGeo, new THREE.MeshBasicMaterial({ color: col }));
      dot.position.copy(p);
      pinGroup.add(dot);
    });
    group3D.add(pinGroup);

    const bundle = {
      id: viewDef.id,
      viewDef,
      meta,
      satImg,
      demDm,
      group3D,
      terrainMesh,
      bldMesh,
      cloudLayer,
      pinGroup,
      pinPositions,
      creaturesGroup: null,
      creatureEntries: [],
      fantasyProps: null,
      maxWorldY,
      geoToWorld,
    };

    // Build Fantasy World: Sculpted 3D Creatures + Floating Hallelujah Islands + Beacons + 600 Spores!
    const creaturesGroup = new THREE.Group();
    if (window.HOLO_FANTASY) {
      const list = window.HOLO_FANTASY.getCreaturesForView(viewDef.id);
      list.forEach((c) => {
        const basePos = geoToWorld(c.lon, c.lat, c.altOffset || 0.02);
        const mesh = window.HOLO_FANTASY.buildCreatureMesh(c);
        mesh.scale.setScalar(0.062);
        mesh.position.copy(basePos);
        creaturesGroup.add(mesh);
        bundle.creatureEntries.push({ creature: c, mesh, basePos });
      });
      if (typeof window.HOLO_FANTASY.buildFantasyWorldProps === "function") {
        bundle.fantasyProps = window.HOLO_FANTASY.buildFantasyWorldProps(bundle);
        creaturesGroup.add(bundle.fantasyProps.group);
      }
    }
    creaturesGroup.visible = App.targetStyle === 2;
    group3D.add(creaturesGroup);
    bundle.creaturesGroup = creaturesGroup;

    return bundle;
  }

  async function loadView(viewId, silent) {
    const viewDef = window.ATLAS_VIEWS.find((v) => v.id === viewId);
    if (!viewDef) return;

    const myToken = ++App.loadToken;
    App.currentViewId = viewId;
    App.selectedId = null;
    closeCard();
    updateNavUI(viewDef);
    updateThemeAccent(viewDef);

    const loader = document.getElementById("loading-pill");
    if (loader) loader.classList.remove("hidden");

    try {
      let bundle = App.viewCache.get(viewId);
      if (!bundle) {
        bundle = await buildViewBundle(viewDef);
        if (myToken !== App.loadToken) {
          disposeViewBundle(bundle);
          return;
        }
        putViewInLRU(viewId, bundle);
      } else {
        putViewInLRU(viewId, bundle);
      }
      if (myToken !== App.loadToken) return;

      if (App.activeBundle && App.activeBundle !== bundle) {
        App.activeBundle.group3D.visible = false;
      }
      if (!bundle.group3D.parent) App.worldRoot.add(bundle.group3D);
      bundle.group3D.visible = true;
      App.activeBundle = bundle;

      applyGroupPaletteUniforms(viewDef.group);
      SHARED_UNIFORMS.uMaxElev.value = bundle.maxWorldY;
      SHARED_UNIFORMS.uSeaLevel.value = 0.0;

      syncStyleVisibility();

      App.camTargetGoal.set(0, bundle.maxWorldY * 0.22, 0);
      App.camAzGoal = (viewDef.az * Math.PI) / 180;
      App.camElGoal = (viewDef.el * Math.PI) / 180;
      App.camDistGoal = viewDef.dist || 1.24;

      if (!silent) SFX.fly();
      rebuildPinLabels(bundle);
    } catch (err) {
      console.error("Failed to load view:", viewId, err);
      showToast("Could not load view data.");
    } finally {
      if (myToken === App.loadToken && loader) loader.classList.add("hidden");
    }
  }

  // ------------------------------------------------------------------------
  // Visual Style Switching (Real | Paper | Fantasy)
  // ------------------------------------------------------------------------
  function syncStyleVisibility() {
    if (!App.activeBundle) return;
    const isFantasy = App.targetStyle === 2;
    const isPaper = App.targetStyle === 1;
    if (App.activeBundle.bldMesh) App.activeBundle.bldMesh.visible = !isFantasy;
    if (App.activeBundle.creaturesGroup) App.activeBundle.creaturesGroup.visible = isFantasy;

    // Tune scene lighting cinematically per style!
    if (App.sunLight && App.hemiLight && App.rimLight && App.renderer) {
      if (isFantasy) {
        App.sunLight.color.setHex(0xb8d4ff);
        App.sunLight.intensity = 1.15;
        App.hemiLight.color.setHex(0x6888e8);
        App.hemiLight.groundColor.setHex(0x090b24);
        App.hemiLight.intensity = 0.72;
        App.rimLight.color.setHex(0x22f5d8);
        App.rimLight.intensity = 1.1;
        App.renderer.toneMappingExposure = 1.14;
      } else if (isPaper) {
        App.sunLight.color.setHex(0xfffaf0);
        App.sunLight.intensity = 1.25;
        App.hemiLight.color.setHex(0xebf7ff);
        App.hemiLight.groundColor.setHex(0x1f2d48);
        App.hemiLight.intensity = 0.74;
        App.rimLight.color.setHex(0x7dd3fc);
        App.rimLight.intensity = 0.45;
        App.renderer.toneMappingExposure = 0.96;
      } else {
        App.sunLight.color.setHex(0xfff1d6);
        App.sunLight.intensity = 1.48;
        App.hemiLight.color.setHex(0xdff5ff);
        App.hemiLight.groundColor.setHex(0x11223d);
        App.hemiLight.intensity = 0.78;
        App.rimLight.color.setHex(0x38bdf8);
        App.rimLight.intensity = 0.52;
        App.renderer.toneMappingExposure = 1.05;
      }
    }

    document.body.classList.toggle("mode-fantasy", isFantasy);
    document.body.classList.toggle("mode-paper", isPaper);

    // Sync segmented style buttons + legacy toggle button
    document.querySelectorAll("[data-style-choice]").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.styleChoice) === App.targetStyle);
    });
    const legacyBtn = document.getElementById("btn-style");
    if (legacyBtn) {
      const lbl = legacyBtn.querySelector(".hud-btn-label");
      if (lbl) lbl.textContent = ["Real", "Paper", "Fantasy"][App.targetStyle];
      legacyBtn.dataset.style = App.styleName[App.targetStyle];
    }
  }

  function setStyle(idx) {
    App.targetStyle = ((idx % 3) + 3) % 3;
    syncStyleVisibility();
    SFX.style(App.targetStyle);
    if (App.activeBundle) rebuildPinLabels(App.activeBundle);
    if (App.targetStyle === 2 && App.activeBundle) {
      const here = App.activeBundle.creatureEntries.length;
      if (here > 0) {
        showToast(`Fantasy Realm · ${here} mythic creature${here > 1 ? "s" : ""} spotted here`);
      } else {
        showToast("Fantasy Realm · Explore other views to discover hidden creatures");
      }
    }
  }

  // ------------------------------------------------------------------------
  // HTML Pin Labels & Creature Mini-Cards + 0.5 s HUD Collision Avoidance
  // ------------------------------------------------------------------------
  function measureHudRects() {
    const rects = [];
    document.querySelectorAll("[data-hud-obstacle]").forEach((el) => {
      if (el.offsetParent === null) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        rects.push({ left: r.left - 5, top: r.top - 5, right: r.right + 5, bottom: r.bottom + 5 });
      }
    });
    App.hudRects = rects;
  }

  function rectsOverlap(a, b) {
    return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  }

  function rebuildPinLabels(bundle) {
    const layer = document.getElementById("labels-layer");
    if (!layer) return;
    layer.innerHTML = "";
    App.labelEls = [];
    App.creatureLabelEls = [];

    const isFantasy = App.targetStyle === 2;

    bundle.meta.marks.forEach((mark) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `map-pin pin-${mark.type}${mark.go ? " pin-portal" : ""}`;
      btn.setAttribute("aria-label", mark.name);
      const badge = mark.type === "peak" && mark.elev ? ` <span class="pin-elev">${mark.elev}m</span>` : mark.go ? ` <span class="pin-go">↗</span>` : "";
      btn.innerHTML = `<span class="pin-dot"></span><span class="pin-text">${mark.name}${badge}</span>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectMark(mark);
      });
      layer.appendChild(btn);
      App.labelEls.push({
        kind: "mark",
        id: mark.id,
        mark,
        el: btn,
        worldPos: bundle.pinPositions.get(mark.id),
        priority: mark.go ? 3 : mark.type === "peak" ? 2 : 1,
      });
    });

    if (isFantasy && window.HOLO_FANTASY) {
      bundle.creatureEntries.forEach((entry) => {
        const c = entry.creature;
        const elInfo = window.HOLO_FANTASY.ELEMENTS[c.element];
        const found = window.HOLO_FANTASY.isFound(c.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `creature-minicard${found ? " is-found" : ""}`;
        btn.style.setProperty("--el-color", elInfo.color);
        btn.setAttribute("aria-label", `${c.name}, ${c.hp} HP`);
        btn.innerHTML = `
          <span class="cmc-icon">${elInfo.icon}</span>
          <span class="cmc-body">
            <span class="cmc-name">${c.name}${found ? " ✓" : ""}</span>
            <span class="cmc-hp">${c.hp} HP · ${elInfo.label}</span>
          </span>`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectCreature(entry);
        });
        layer.appendChild(btn);
        App.creatureLabelEls.push({
          kind: "creature",
          id: c.id,
          entry,
          el: btn,
          priority: 10,
        });
      });
    }
  }

  const _projVec = new THREE.Vector3();

  function updateLabels(now) {
    if (!App.activeBundle || !App.camera) return;
    const stage = document.getElementById("map-stage");
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const w = stageRect.width;
    const h = stageRect.height;

    // Measure HUD obstacles strictly every 0.5 s (500 ms)
    if (now - App.lastHudMeasure >= 500) {
      measureHudRects();
      App.lastHudMeasure = now;
    }

    const items = [];
    if (App.targetStyle === 2) {
      App.creatureLabelEls.forEach((item) => {
        const p = item.entry.mesh.position;
        _projVec.set(p.x, p.y + 0.056, p.z).project(App.camera);
        if (_projVec.z > 1) { item.el.classList.add("occluded"); return; }
        items.push({
          item,
          sx: (_projVec.x * 0.5 + 0.5) * w,
          sy: (-_projVec.y * 0.5 + 0.5) * h,
          prio: item.id === App.selectedId ? 100 : item.priority,
        });
      });
    }

    App.labelEls.forEach((item) => {
      if (!item.worldPos) return;
      _projVec.copy(item.worldPos);
      _projVec.y += 0.015;
      _projVec.project(App.camera);
      if (_projVec.z > 1) { item.el.classList.add("occluded"); return; }
      items.push({
        item,
        sx: (_projVec.x * 0.5 + 0.5) * w,
        sy: (-_projVec.y * 0.5 + 0.5) * h,
        prio: item.id === App.selectedId ? 90 : item.priority,
      });
    });

    items.sort((a, b) => b.prio - a.prio);

    const placed = [];
    for (let i = 0; i < items.length; i++) {
      const { item, sx, sy } = items[i];
      const el = item.el;
      const bw = el.offsetWidth || 92;
      const bh = el.offsetHeight || 28;

      if (sx < bw * 0.5 + 6 || sx > w - bw * 0.5 - 6 || sy < bh + 8 || sy > h - 10) {
        el.classList.add("occluded");
        continue;
      }

      const screenBox = {
        left: stageRect.left + sx - bw * 0.5 - 3,
        top: stageRect.top + sy - bh - 5,
        right: stageRect.left + sx + bw * 0.5 + 3,
        bottom: stageRect.top + sy + 3,
      };

      let blocked = false;
      for (let j = 0; j < App.hudRects.length; j++) {
        if (rectsOverlap(screenBox, App.hudRects[j])) { blocked = true; break; }
      }
      if (!blocked) {
        for (let j = 0; j < placed.length; j++) {
          if (rectsOverlap(screenBox, placed[j])) { blocked = true; break; }
        }
      }
      if (blocked) {
        el.classList.add("occluded");
        continue;
      }

      placed.push(screenBox);
      el.classList.remove("occluded");
      el.style.transform = `translate3d(${Math.round(sx - bw * 0.5)}px, ${Math.round(sy - bh)}px, 0)`;
    }
  }

  // ------------------------------------------------------------------------
  // Pin & Creature Selection + Landmark & Trading Card Sheets
  // ------------------------------------------------------------------------
  function flyToPoint(vec3, dist, elDeg) {
    App.camTargetGoal.copy(vec3);
    if (dist != null) App.camDistGoal = dist;
    if (elDeg != null) App.camElGoal = (elDeg * Math.PI) / 180;
    SFX.fly();
  }

  function onSelectMark(mark) {
    if (!App.activeBundle) return;
    App.selectedId = mark.id;
    const p = App.activeBundle.pinPositions.get(mark.id);
    if (p) flyToPoint(p, 0.7, 33);
    openLandmarkCard(mark);
  }

  function onSelectCreature(entry) {
    const c = entry.creature;
    App.selectedId = c.id;
    const target = entry.mesh.position.clone();
    const isFlying = c.mode === "fly";
    flyToPoint(target, isFlying ? 0.56 : 0.6, isFlying ? 21 : 29);

    const isNew = window.HOLO_FANTASY.markFound(c.id);
    updateHuntCounter();
    if (isNew) {
      SFX.discover();
      showToast(`Discovered ${c.name}! (${window.HOLO_FANTASY.getFoundCount()} / ${window.HOLO_FANTASY.getTotalCount()})`);
      if (App.activeBundle) rebuildPinLabels(App.activeBundle);
    } else {
      SFX.tap();
    }
    openCreatureCard(c);
  }

  function openLandmarkCard(mark) {
    if (window.HOLO_FANTASY) {
      window.HOLO_FANTASY.destroyCardPreview();
      window.HOLO_FANTASY.detachFoilTilt();
    }
    const panel = document.getElementById("info-card");
    const content = document.getElementById("info-card-body");
    if (!panel || !content) return;

    const info = (window.LANDMARK_INFO && window.LANDMARK_INFO[mark.id]) || {};
    const credit = App.photoCredits[mark.id];
    const desc = info.desc || `${mark.name} is a notable landmark in ${App.activeBundle.viewDef.name}.`;

    let photoSrc = "";
    let creditHtml = "";
    let isRender = false;

    if (credit && credit.file) {
      photoSrc = credit.file;
      creditHtml = `Photo: <strong>${escapeHtml(credit.author)}</strong> · <a href="${escapeHtml(credit.licenseUrl || credit.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(credit.license)}</a> (Wikimedia Commons)`;
    } else {
      photoSrc = generateAerialRenderDataUrl(App.activeBundle, mark);
      isRender = true;
      creditHtml = `<span class="render-badge">Aerial 3D Render</span> Generated in-app from Sentinel-2 imagery & Copernicus 30 m DEM`;
    }

    const typeLabel = mark.type.charAt(0).toUpperCase() + mark.type.slice(1);
    const elevBadge = mark.elev ? `<span class="lc-chip">${mark.elev} m</span>` : "";
    const coordStr = `${Math.abs(mark.lat).toFixed(3)}°${mark.lat >= 0 ? "N" : "S"}, ${Math.abs(mark.lon).toFixed(3)}°${mark.lon >= 0 ? "E" : "W"}`;
    const openViewBtn = mark.go
      ? `<button type="button" class="btn-primary" id="lc-open-view">Open ${escapeHtml(mark.name)} View ↗</button>`
      : "";

    content.innerHTML = `
      <div class="landmark-card">
        <div class="lc-media">
          <img id="lc-img" src="${photoSrc}" alt="${escapeHtml(mark.name)}" loading="eager" />
          <div class="lc-scrim"></div>
          ${isRender ? `<span class="lc-render-pill">Aerial 3D Render</span>` : ""}
          <div class="lc-media-overlay">
            <div class="lc-chips">
              <span class="lc-chip lc-type-${mark.type}">${typeLabel}</span>
              ${elevBadge}
              <span class="lc-chip lc-coord">${coordStr}</span>
            </div>
            <h2 class="lc-title">${escapeHtml(mark.name)}</h2>
          </div>
        </div>
        <div class="lc-credit">${creditHtml}</div>
        <p class="lc-desc">${escapeHtml(desc)}</p>
        <div class="lc-actions">
          <button type="button" class="btn-secondary" id="lc-fly-to">Fly To</button>
          ${openViewBtn}
        </div>
      </div>`;

    const imgEl = document.getElementById("lc-img");
    if (imgEl && !isRender) {
      imgEl.onerror = function () {
        imgEl.onerror = null;
        imgEl.src = generateAerialRenderDataUrl(App.activeBundle, mark);
        const cred = content.querySelector(".lc-credit");
        if (cred) {
          cred.innerHTML = `<span class="render-badge">Aerial 3D Render</span> Generated in-app from Sentinel-2 imagery & Copernicus 30 m DEM`;
        }
      };
    }

    document.getElementById("lc-fly-to").addEventListener("click", () => {
      const p = App.activeBundle && App.activeBundle.pinPositions.get(mark.id);
      if (p) flyToPoint(p, 0.54, 29);
    });
    const goBtn = document.getElementById("lc-open-view");
    if (goBtn && mark.go) {
      goBtn.addEventListener("click", () => {
        SFX.tap();
        loadView(mark.go);
      });
    }
    showCardPanel("landmark");
  }

  function openCreatureCard(creature) {
    const panel = document.getElementById("info-card");
    const content = document.getElementById("info-card-body");
    if (!panel || !content || !window.HOLO_FANTASY) return;

    content.innerHTML = window.HOLO_FANTASY.renderTradingCard(creature);
    showCardPanel("creature");

    const shell = content.querySelector(".tc-shell");
    const stage = document.getElementById("tc-3d-stage");
    if (stage) window.HOLO_FANTASY.mountCardPreview(stage, creature);
    if (shell) window.HOLO_FANTASY.attachFoilTilt(shell, stage);
  }

  function showCardPanel(kind) {
    const panel = document.getElementById("info-card");
    if (!panel) return;
    panel.dataset.kind = kind;
    panel.classList.add("open");
    document.body.classList.add("card-open");
    setTimeout(handleResize, 280);
  }

  function closeCard() {
    const panel = document.getElementById("info-card");
    if (panel) panel.classList.remove("open");
    document.body.classList.remove("card-open");
    App.selectedId = null;
    if (window.HOLO_FANTASY) {
      window.HOLO_FANTASY.destroyCardPreview();
      window.HOLO_FANTASY.detachFoilTilt();
    }
    setTimeout(handleResize, 280);
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  // ------------------------------------------------------------------------
  // Creature Hunt Sheet
  // ------------------------------------------------------------------------
  function updateHuntCounter() {
    if (!window.HOLO_FANTASY) return;
    const el = document.getElementById("hunt-count");
    if (el) el.textContent = `${window.HOLO_FANTASY.getFoundCount()} / ${window.HOLO_FANTASY.getTotalCount()}`;
  }

  function openHuntSheet() {
    if (!window.HOLO_FANTASY) return;
    SFX.tap();
    const found = window.HOLO_FANTASY.getFoundCount();
    const total = window.HOLO_FANTASY.getTotalCount();
    const remaining = total - found;

    const modal = document.getElementById("hunt-modal");
    const body = document.getElementById("hunt-modal-body");
    if (!modal || !body) return;

    const statusLine =
      remaining === 0
        ? "All 12 mythic creatures discovered! Tap any card to inspect its sculpted 3D figure."
        : `${remaining} creature${remaining === 1 ? " is" : "s are"} still hiding across Seychelles, Cape Town & Dubai. Switch to Fantasy mode to spot them!`;

    const rows = window.HOLO_FANTASY.CREATURES.map((c) => {
      const isFound = window.HOLO_FANTASY.isFound(c.id);
      const el = window.HOLO_FANTASY.ELEMENTS[c.element];
      return `
        <button type="button" class="hunt-row ${isFound ? "found" : "hidden-one"}" data-cid="${c.id}" data-vid="${c.viewId}">
          <span class="hunt-pip" style="background:${el.color}">${el.icon}</span>
          <span class="hunt-row-info">
            <strong>${isFound ? c.name : "??? · Mythic Creature"}</strong>
            <span>${isFound ? `${c.regionName} · ${c.hp} HP · ${c.rarity}` : c.hint}</span>
          </span>
          <span class="hunt-row-cta">${isFound ? "Card" : "Go ↗"}</span>
        </button>`;
    }).join("");

    body.innerHTML = `<p class="hunt-status">${statusLine}</p><div class="hunt-list">${rows}</div>`;
    body.querySelectorAll(".hunt-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.cid;
        const vid = btn.dataset.vid;
        modal.classList.add("hidden");
        const c = window.HOLO_FANTASY.getCreatureById(cid);
        if (window.HOLO_FANTASY.isFound(cid)) {
          openCreatureCard(c);
        } else {
          if (App.targetStyle !== 2) setStyle(2);
          if (App.currentViewId !== vid) loadView(vid);
          else showToast(`Search carefully around ${c.regionName}!`);
        }
      });
    });
    modal.classList.remove("hidden");
  }

  // ------------------------------------------------------------------------
  // Hologram Mode (On-Device Front Camera Head Tracking + Cyan Scanlines)
  // ------------------------------------------------------------------------
  function requestHoloMode() {
    if (App.holoActive) { stopHoloMode(); return; }
    SFX.tap();
    const promptModal = document.getElementById("holo-prompt");
    if (promptModal) promptModal.classList.remove("hidden");
  }

  async function startHoloMode(useCamera) {
    const promptModal = document.getElementById("holo-prompt");
    if (promptModal) promptModal.classList.add("hidden");

    App.holoActive = true;
    document.body.classList.add("mode-holo");
    const btn = document.getElementById("btn-holo");
    if (btn) btn.classList.add("active");
    SFX.holo(true);

    if (useCamera && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        App.holoStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 160 }, height: { ideal: 120 } },
          audio: false,
        });
        App.holoVideo = document.createElement("video");
        App.holoVideo.playsInline = true;
        App.holoVideo.muted = true;
        App.holoVideo.srcObject = App.holoStream;
        await App.holoVideo.play();

        App.holoCanvas = document.createElement("canvas");
        App.holoCanvas.width = 64;
        App.holoCanvas.height = 48;
        App.holoCtx = App.holoCanvas.getContext("2d", { willReadFrequently: true });
        if ("FaceDetector" in window) {
          try { App.holoDetector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }); } catch (_) {}
        }
        App.holoTimer = setInterval(sampleHeadPosition, 80);
        showToast("Hologram Active · Move your head for 3D parallax (on-device)");
      } catch (_) {
        showToast("Hologram Active · Tilt device or drag for parallax");
      }
    } else {
      showToast("Hologram Active · Tilt device or drag for parallax");
    }
    window.addEventListener("deviceorientation", onHoloOrient);
  }

  function onHoloOrient(e) {
    if (!App.holoActive || App.holoStream) return;
    if (e.gamma == null || e.beta == null) return;
    App.holoHeadXGoal = Math.max(-1, Math.min(1, e.gamma / 28));
    App.holoHeadYGoal = Math.max(-1, Math.min(1, (e.beta - 45) / 28));
  }

  async function sampleHeadPosition() {
    if (!App.holoActive || !App.holoVideo || App.holoVideo.readyState < 2) return;
    try {
      if (App.holoDetector) {
        const faces = await App.holoDetector.detect(App.holoVideo);
        if (faces && faces.length > 0) {
          const bb = faces[0].boundingBox;
          const vw = App.holoVideo.videoWidth || 160;
          const vh = App.holoVideo.videoHeight || 120;
          App.holoHeadXGoal = -(((bb.x + bb.width * 0.5) / vw) * 2 - 1);
          App.holoHeadYGoal = -(((bb.y + bb.height * 0.5) / vh) * 2 - 1);
          return;
        }
      }
      App.holoCtx.drawImage(App.holoVideo, 0, 0, 64, 48);
      const data = App.holoCtx.getImageData(0, 0, 64, 48).data;
      let sumX = 0, sumY = 0, wSum = 0;
      for (let y = 4; y < 44; y++) {
        for (let x = 6; x < 58; x++) {
          const i = (y * 64 + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
          const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
          if (cr > 132 && cr < 178 && cb > 75 && cb < 130 && r > 60) {
            sumX += x; sumY += y; wSum += 1;
          }
        }
      }
      if (wSum > 25) {
        App.holoHeadXGoal = Math.max(-1, Math.min(1, -((sumX / wSum / 64) * 2 - 1) * 1.6));
        App.holoHeadYGoal = Math.max(-1, Math.min(1, -((sumY / wSum / 48) * 2 - 1) * 1.4));
      }
    } catch (_) {}
  }

  function stopHoloMode() {
    App.holoActive = false;
    document.body.classList.remove("mode-holo");
    const btn = document.getElementById("btn-holo");
    if (btn) btn.classList.remove("active");
    if (App.holoTimer) { clearInterval(App.holoTimer); App.holoTimer = 0; }
    if (App.holoStream) { App.holoStream.getTracks().forEach((t) => t.stop()); App.holoStream = null; }
    App.holoVideo = null;
    App.holoHeadXGoal = 0;
    App.holoHeadYGoal = 0;
    window.removeEventListener("deviceorientation", onHoloOrient);
    if (App.camera) { App.camera.clearViewOffset(); App.camera.updateProjectionMatrix(); }
    SFX.holo(false);
  }

  // ------------------------------------------------------------------------
  // Orbit, Pinch Zoom & Pan Controls
  // ------------------------------------------------------------------------
  function initControls() {
    const el = App.canvas;
    const pointers = new Map();
    let prevDist = 0, prevMid = null;

    function getPair() {
      const arr = Array.from(pointers.values());
      return {
        dist: Math.hypot(arr[1].x - arr[0].x, arr[1].y - arr[0].y),
        mx: (arr[0].x + arr[1].x) * 0.5,
        my: (arr[0].y + arr[1].y) * 0.5,
      };
    }

    function panBy(dx, dy) {
      const scale = App.camDist * 0.0014;
      const rightX = Math.cos(App.camAz), rightZ = -Math.sin(App.camAz);
      const fwdX = -Math.sin(App.camAz), fwdZ = -Math.cos(App.camAz);
      App.camTargetGoal.x = Math.max(-0.68, Math.min(0.68, App.camTargetGoal.x - (rightX * dx - fwdX * dy) * scale));
      App.camTargetGoal.z = Math.max(-0.68, Math.min(0.68, App.camTargetGoal.z - (rightZ * dx - fwdZ * dy) * scale));
    }

    el.addEventListener("pointerdown", (e) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, btn: e.button, shift: e.shiftKey });
      if (pointers.size === 2) {
        const pair = getPair();
        prevDist = pair.dist;
        prevMid = { x: pair.mx, y: pair.my };
      }
    });

    el.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      prev.x = e.clientX; prev.y = e.clientY;
      if (pointers.size === 1) {
        if (prev.btn === 2 || prev.shift) panBy(dx, dy);
        else {
          App.camAzGoal -= dx * 0.0068;
          App.camElGoal = Math.max(0.18, Math.min(1.42, App.camElGoal + dy * 0.0056));
        }
      } else if (pointers.size === 2) {
        const pair = getPair();
        if (prevDist > 0) App.camDistGoal = Math.max(0.36, Math.min(2.35, App.camDistGoal * (prevDist / Math.max(10, pair.dist))));
        if (prevMid) panBy(pair.mx - prevMid.x, pair.my - prevMid.y);
        prevDist = pair.dist;
        prevMid = { x: pair.mx, y: pair.my };
      }
    });

    function endPtr(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) { prevDist = 0; prevMid = null; }
    }
    el.addEventListener("pointerup", endPtr);
    el.addEventListener("pointercancel", endPtr);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      App.camDistGoal = Math.max(0.36, Math.min(2.35, App.camDistGoal * (e.deltaY > 0 ? 1.08 : 0.92)));
    }, { passive: false });
  }

  // ------------------------------------------------------------------------
  // Top Navigation, Live Local Clock & Theme Accent
  // ------------------------------------------------------------------------
  function buildTopNav() {
    const groupBar = document.getElementById("group-tabs");
    if (!groupBar) return;
    groupBar.innerHTML = "";
    window.ATLAS_GROUPS.forEach((g) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "group-tab";
      b.dataset.group = g.id;
      b.textContent = g.shortLabel;
      b.addEventListener("click", () => {
        SFX.tap();
        const firstView = window.ATLAS_VIEWS.find((v) => v.group === g.id && !v.detail);
        if (firstView) loadView(firstView.id);
      });
      groupBar.appendChild(b);
    });
  }

  function updateNavUI(viewDef) {
    document.querySelectorAll(".group-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.group === viewDef.group);
    });

    const viewBar = document.getElementById("view-pills");
    if (viewBar) {
      viewBar.innerHTML = "";
      if (viewDef.detail && viewDef.parent) {
        const parentView = window.ATLAS_VIEWS.find((v) => v.id === viewDef.parent);
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "view-pill view-back";
        backBtn.innerHTML = `← ${parentView ? parentView.nav : "Back"}`;
        backBtn.addEventListener("click", () => { SFX.tap(); loadView(viewDef.parent); });
        viewBar.appendChild(backBtn);

        const curBtn = document.createElement("span");
        curBtn.className = "view-pill active";
        curBtn.textContent = viewDef.nav;
        viewBar.appendChild(curBtn);
      } else {
        window.ATLAS_VIEWS.filter((v) => v.group === viewDef.group && !v.detail).forEach((v) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `view-pill${v.id === viewDef.id ? " active" : ""}`;
          btn.textContent = v.nav;
          btn.addEventListener("click", () => {
            if (v.id !== App.currentViewId) { SFX.tap(); loadView(v.id); }
          });
          viewBar.appendChild(btn);
        });
      }
    }

    const titleEl = document.getElementById("view-title");
    const subEl = document.getElementById("view-subtitle");
    if (titleEl) titleEl.textContent = viewDef.name;
    if (subEl) subEl.textContent = viewDef.subtitle;
    updateLocalClock(viewDef);
    App.lastHudMeasure = 0;
  }

  function updateThemeAccent(viewDef) {
    document.documentElement.style.setProperty("--accent", viewDef.accent);
    document.documentElement.style.setProperty("--cover", viewDef.cover);
  }

  function updateLocalClock(viewDef) {
    const clockEl = document.getElementById("local-clock");
    if (!clockEl || !viewDef) return;
    try {
      clockEl.textContent = new Intl.DateTimeFormat([], {
        timeZone: viewDef.tz,
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
    } catch (_) {
      clockEl.textContent = "";
    }
  }

  let toastTimer = 0;
  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  // ------------------------------------------------------------------------
  // Main 60 fps Render Loop
  // ------------------------------------------------------------------------
  const tStart = performance.now();

  function animate(now) {
    App.rafId = requestAnimationFrame(animate);
    if (App.paused || App.contextLost || !App.renderer) return;

    const elapsed = (now - tStart) * 0.001;
    SHARED_UNIFORMS.uTime.value = elapsed;
    SHARED_UNIFORMS.uStyle.value += (App.targetStyle - SHARED_UNIFORMS.uStyle.value) * 0.11;
    SHARED_UNIFORMS.uHolo.value += ((App.holoActive ? 1 : 0) - SHARED_UNIFORMS.uHolo.value) * 0.1;

    App.camTarget.lerp(App.camTargetGoal, 0.11);
    App.camAz += (App.camAzGoal - App.camAz) * 0.12;
    App.camEl += (App.camElGoal - App.camEl) * 0.12;
    App.camDist += (App.camDistGoal - App.camDist) * 0.12;

    App.holoHeadX += (App.holoHeadXGoal - App.holoHeadX) * 0.12;
    App.holoHeadY += (App.holoHeadYGoal - App.holoHeadY) * 0.12;

    const eyeAz = App.camAz + App.holoHeadX * 0.24 * SHARED_UNIFORMS.uHolo.value;
    const eyeEl = Math.max(0.16, Math.min(1.44, App.camEl + App.holoHeadY * 0.16 * SHARED_UNIFORMS.uHolo.value));

    App.camera.position.set(
      App.camTarget.x + App.camDist * Math.cos(eyeEl) * Math.sin(eyeAz),
      App.camTarget.y + App.camDist * Math.sin(eyeEl),
      App.camTarget.z + App.camDist * Math.cos(eyeEl) * Math.cos(eyeAz)
    );
    App.camera.lookAt(App.camTarget);

    if (SHARED_UNIFORMS.uHolo.value > 0.01) {
      const stage = document.getElementById("map-stage");
      const sw = stage ? stage.clientWidth : window.innerWidth;
      const sh = stage ? stage.clientHeight : window.innerHeight;
      App.camera.setViewOffset(
        sw, sh,
        -App.holoHeadX * sw * 0.065 * SHARED_UNIFORMS.uHolo.value,
        App.holoHeadY * sh * 0.065 * SHARED_UNIFORMS.uHolo.value,
        sw, sh
      );
    } else if (App.camera.view && App.camera.view.enabled) {
      App.camera.clearViewOffset();
    }

    if (App.activeBundle) {
      if (App.activeBundle.cloudLayer) {
        App.activeBundle.cloudLayer.update(elapsed, SHARED_UNIFORMS.uStyle.value);
      }
      if (App.targetStyle === 2 && window.HOLO_FANTASY) {
        App.activeBundle.creatureEntries.forEach((entry) => {
          window.HOLO_FANTASY.animateCreature(entry.mesh, entry.creature, elapsed, entry.basePos);
        });
        if (App.activeBundle.fantasyProps) {
          App.activeBundle.fantasyProps.update(elapsed);
        }
      }
    }

    App.renderer.render(App.scene, App.camera);
    updateLabels(now);

    // Adaptive Pixel Ratio for steady 60 fps on mobile
    App.fpsFrames++;
    if (now - App.fpsLast >= 1200) {
      const fps = (App.fpsFrames * 1000) / (now - App.fpsLast);
      App.fpsFrames = 0;
      App.fpsLast = now;
      const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (fps < 46 && App.dprCurrent > 1.0) {
        App.dprCurrent = Math.max(1.0, App.dprCurrent - 0.25);
        App.renderer.setPixelRatio(App.dprCurrent);
      } else if (fps > 57 && App.dprCurrent < maxDpr) {
        App.dprCurrent = Math.min(maxDpr, App.dprCurrent + 0.15);
        App.renderer.setPixelRatio(App.dprCurrent);
      }
    }
  }

  // ------------------------------------------------------------------------
  // Boot & Event Wiring
  // ------------------------------------------------------------------------
  async function boot() {
    buildTopNav();
    updateHuntCounter();

    try {
      const resp = await fetch("photos/credits.json");
      if (resp.ok) App.photoCredits = await resp.json();
    } catch (_) {}

    // Direct 3-way segmented style buttons + cycle button
    document.querySelectorAll("[data-style-choice]").forEach((btn) => {
      btn.addEventListener("click", () => setStyle(Number(btn.dataset.styleChoice)));
    });
    const btnStyle = document.getElementById("btn-style");
    if (btnStyle) btnStyle.addEventListener("click", () => setStyle(App.targetStyle + 1));

    const btnHolo = document.getElementById("btn-holo");
    if (btnHolo) btnHolo.addEventListener("click", requestHoloMode);

    const btnReset = document.getElementById("btn-reset");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        if (!App.activeBundle) return;
        const v = App.activeBundle.viewDef;
        App.camTargetGoal.set(0, App.activeBundle.maxWorldY * 0.22, 0);
        App.camAzGoal = (v.az * Math.PI) / 180;
        App.camElGoal = (v.el * Math.PI) / 180;
        App.camDistGoal = v.dist || 1.24;
        SFX.fly();
      });
    }

    const btnHunt = document.getElementById("btn-hunt");
    if (btnHunt) btnHunt.addEventListener("click", openHuntSheet);

    const btnAbout = document.getElementById("btn-about");
    if (btnAbout) {
      btnAbout.addEventListener("click", () => {
        SFX.tap();
        document.getElementById("about-modal").classList.remove("hidden");
      });
    }

    const btnMute = document.getElementById("btn-mute");
    if (btnMute) {
      btnMute.addEventListener("click", () => {
        const m = SFX.toggleMute();
        btnMute.textContent = m ? "Sound: Off" : "Sound: On";
      });
    }

    const btnCloseCard = document.getElementById("btn-close-card");
    if (btnCloseCard) btnCloseCard.addEventListener("click", () => { SFX.tap(); closeCard(); });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SFX.tap();
        const target = document.getElementById(btn.dataset.closeModal);
        if (target) target.classList.add("hidden");
      });
    });

    const holoAllow = document.getElementById("holo-allow-cam");
    if (holoAllow) holoAllow.addEventListener("click", () => startHoloMode(true));
    const holoTiltOnly = document.getElementById("holo-tilt-only");
    if (holoTiltOnly) holoTiltOnly.addEventListener("click", () => startHoloMode(false));

    App.clockTimer = setInterval(() => {
      const v = window.ATLAS_VIEWS.find((x) => x.id === App.currentViewId);
      if (v) updateLocalClock(v);
    }, 15000);

    if (!initRenderer()) return;
    initControls();
    await loadView("mahe", true);
    App.rafId = requestAnimationFrame(animate);
  }

  window.HOLO_ATLAS = {
    loadView,
    setStyle,
    closeCard,
    openHuntSheet,
    getState: () => ({
      viewId: App.currentViewId,
      style: App.styleName[App.targetStyle],
      holo: App.holoActive,
      lruSize: App.viewCache.size,
      lruKeys: Array.from(App.viewCache.keys()),
      found: window.HOLO_FANTASY ? window.HOLO_FANTASY.getFoundCount() : 0,
    }),
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
