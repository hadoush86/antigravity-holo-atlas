/* ==========================================================================
   Holo Atlas — 3D Hologram Diorama Engine (Three.js r147, Single WebGL Canvas)
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // Playful Web Audio Synthesizer (zero external audio files)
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
      gain.gain.exponentialRampToValueAtTime(vol || 0.08, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    return {
      isMuted: () => muted,
      toggleMute() { muted = !muted; return muted; },
      tap() { tone(620, 0.07, "triangle", 0.055); },
      fly() {
        tone(340, 0.14, "sine", 0.045, 0);
        tone(510, 0.16, "sine", 0.045, 0.055);
      },
      style() {
        tone(523.25, 0.12, "triangle", 0.055, 0);
        tone(659.25, 0.14, "triangle", 0.055, 0.055);
        tone(783.99, 0.18, "sine", 0.05, 0.11);
      },
      discover() {
        // Joyful sparkling discovery chime!
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((n, i) => tone(n, 0.28, i % 2 ? "triangle" : "sine", 0.075, i * 0.068));
      },
      holo(on) {
        if (on) {
          tone(330, 0.18, "sine", 0.05, 0);
          tone(660, 0.24, "triangle", 0.05, 0.07);
        } else {
          tone(480, 0.14, "sine", 0.04, 0);
          tone(280, 0.16, "sine", 0.04, 0.06);
        }
      },
    };
  })();

  // ------------------------------------------------------------------------
  // Utilities: Hex -> sRGB Vec3, Base64 -> TypedArray, 2D Ear-Clipping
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
    const len = bin.length;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) out[i] = bin.charCodeAt(i);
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
    // Returns index triples into `ring` assuming CCW winding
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
        const i0 = idx[(i - 1 + m) % m];
        const i1 = idx[i];
        const i2 = idx[(i + 1) % m];
        const a = ring[i0], b = ring[i1], c = ring[i2];
        const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (cross <= 1e-10) continue;
        let inside = false;
        for (let j = 0; j < m; j++) {
          const ij = idx[j];
          if (ij === i0 || ij === i1 || ij === i2) continue;
          const p = ring[ij];
          if (ptInTri(p[0], p[1], a[0], a[1], b[0], b[1], c[0], c[1])) {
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
        // Fallback ear for slightly degenerate footprint
        tris.push(idx[0], idx[1], idx[2]);
        idx.splice(1, 1);
      }
    }
    if (idx.length === 3) tris.push(idx[0], idx[1], idx[2]);
    return tris;
  }

  // ------------------------------------------------------------------------
  // Shared Shader Uniforms (patched via onBeforeCompile on Terrain & Buildings)
  // ------------------------------------------------------------------------
  const SHARED_UNIFORMS = {
    uTime: { value: 0 },
    uStyle: { value: 0 }, // 0 = Real, 1 = Paper, 2 = Fantasy
    uHolo: { value: 0 },  // 0..1 hologram blend
    uSeaLevel: { value: 0 },
    uMaxElev: { value: 0.25 },
    uPalette: {
      value: Array.from({ length: 8 }, () => new THREE.Vector3(0.2, 0.7, 0.5)),
    },
    uWaterShallow: { value: hexToSrgbVec3("#1af0d2") },
    uWaterMid: { value: hexToSrgbVec3("#00a6c7") },
    uWaterDeep: { value: hexToSrgbVec3("#04254d") },
    uPaperWaterShallow: { value: hexToSrgbVec3("#32f2db") },
    uPaperWaterDeep: { value: hexToSrgbVec3("#0082b4") },
    uBldWall: {
      value: [hexToSrgbVec3("#fff9ef"), hexToSrgbVec3("#ffe6cf"), hexToSrgbVec3("#e5fbff")],
    },
    uBldRoof: {
      value: [hexToSrgbVec3("#ff5d5d"), hexToSrgbVec3("#ff9f1c"), hexToSrgbVec3("#00b4d8")],
    },
  };

  function applyGroupPaletteUniforms(groupId) {
    const grp = window.ATLAS_GROUPS.find((g) => g.id === groupId) || window.ATLAS_GROUPS[0];
    grp.paperPalette.forEach((hex, i) => {
      SHARED_UNIFORMS.uPalette.value[i].copy(hexToSrgbVec3(hex));
    });
    grp.buildingPalette.walls.forEach((hex, i) => {
      SHARED_UNIFORMS.uBldWall.value[i].copy(hexToSrgbVec3(hex));
    });
    grp.buildingPalette.roofs.forEach((hex, i) => {
      SHARED_UNIFORMS.uBldRoof.value[i].copy(hexToSrgbVec3(hex));
    });
    SHARED_UNIFORMS.uWaterShallow.value.copy(hexToSrgbVec3(grp.waterTheme.shallow));
    SHARED_UNIFORMS.uWaterMid.value.copy(hexToSrgbVec3(grp.waterTheme.mid));
    SHARED_UNIFORMS.uWaterDeep.value.copy(hexToSrgbVec3(grp.waterTheme.deep));
    SHARED_UNIFORMS.uPaperWaterShallow.value.copy(hexToSrgbVec3(grp.waterTheme.paperShallow));
    SHARED_UNIFORMS.uPaperWaterDeep.value.copy(hexToSrgbVec3(grp.waterTheme.paperDeep));
  }

  function createTerrainMaterial(satTexture) {
    const mat = new THREE.MeshStandardMaterial({
      map: satTexture,
      roughness: 0.84,
      metalness: 0.04,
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
          }`
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          vec3 satLin = diffuseColor.rgb;
          vec3 satSrgb = pow(max(satLin, vec3(0.0001)), vec3(1.0 / 2.2));
          float wPaper = clamp(1.0 - abs(uStyle - 1.0), 0.0, 1.0);
          float wFantasy = clamp(uStyle - 1.0, 0.0, 1.0);
          float wReal = clamp(1.0 - uStyle, 0.0, 1.0);

          float elevNorm = clamp((vWorldY - uSeaLevel) / max(0.015, uMaxElev), 0.0, 1.0);
          float slope = 1.0 - clamp(vWorldNorm.y, 0.0, 1.0);

          if (vWaterDepth > 0.004) {
            // === WATER COLOUR-GRADING (Turquoise Lagoons, Coral Shallows, Deep Ocean) ===
            float organicWave = 0.018 * sin(vWorldPos.x * 28.0 + vWorldPos.z * 21.0) + 0.012 * cos(vWorldPos.x * 47.0 - vWorldPos.z * 39.0);
            float d = clamp(vWaterDepth + organicWave * smoothstep(0.0, 0.15, vWaterDepth), 0.0, 1.0);
            float caustic = sin(vWorldPos.x * 52.0 + uTime * 1.9) * cos(vWorldPos.z * 48.0 - uTime * 1.5);
            float caustic2 = sin((vWorldPos.x + vWorldPos.z) * 74.0 - uTime * 2.4);
            float reefShimmer = (0.5 + 0.5 * caustic * caustic2) * smoothstep(0.24, 0.0, d);

            vec3 cShallow = toLin(uWaterShallow) * 0.82;
            vec3 cMid = toLin(uWaterMid) * 0.78;
            vec3 cDeep = toLin(uWaterDeep);

            vec3 realWater = mix(cShallow, cMid, smoothstep(0.01, 0.13, d));
            realWater = mix(realWater, cDeep, smoothstep(0.11, 0.44, d));
            // Blend subtle satellite reef detail right near shore
            realWater = mix(realWater, satLin * vec3(0.85, 1.12, 1.18), 0.28 * smoothstep(0.22, 0.0, d));
            realWater += vec3(0.14, 0.34, 0.38) * reefShimmer * 0.38;
            // Crisp shoreline foam
            float foam = smoothstep(0.032, 0.004, d) * (0.72 + 0.28 * sin(uTime * 3.0 + vWorldPos.x * 35.0));
            realWater = mix(realWater, vec3(0.82, 0.96, 1.0), foam * 0.5);

            // Paper style water: vivid stepped turquoise-to-cobalt papercraft
            float stepD = floor(clamp(d * 1.8, 0.0, 1.0) * 6.0) / 6.0;
            vec3 paperWater = mix(toLin(uPaperWaterShallow) * 0.88, toLin(uPaperWaterDeep) * 0.82, smoothstep(0.0, 0.85, stepD));
            float waveRing = smoothstep(0.06, 0.0, abs(fract(d * 12.0 - uTime * 0.14) - 0.5));
            paperWater += vec3(0.10, 0.22, 0.26) * waveRing * smoothstep(0.42, 0.0, d);
            paperWater = mix(paperWater, vec3(0.92, 0.99, 1.0), foam * 0.55);

            // Fantasy style water: enchanted bioluminescent starry lagoon
            vec3 fanShallow = toLin(vec3(0.10, 0.92, 0.84));
            vec3 fanDeep = toLin(vec3(0.03, 0.08, 0.32));
            vec3 fanWater = mix(fanShallow, fanDeep, smoothstep(0.015, 0.38, d));
            float sparkle = pow(max(0.0, sin(vWorldPos.x * 92.0 + uTime * 1.4) * cos(vWorldPos.z * 88.0 - uTime * 1.8)), 8.0);
            fanWater += vec3(0.28, 0.85, 0.95) * (reefShimmer * 0.55 + sparkle * 0.75);
            fanWater = mix(fanWater, vec3(0.55, 1.0, 0.95), foam * 0.65);

            diffuseColor.rgb = realWater * wReal + paperWater * wPaper + fanWater * wFantasy;
          } else {
            // === LAND CLASSIFICATION ===
            // Real style: vivid true-colour Sentinel-2 with crisp clarity
            vec3 realLand = satLin * 1.08;

            // Paper style: classify into 8 vivid classes using height, vegetation & sand detection
            float r = satSrgb.r, g = satSrgb.g, b = satSrgb.b;
            float lum = 0.299 * r + 0.587 * g + 0.114 * b;
            float maxC = max(r, max(g, b));
            float minC = min(r, min(g, b));
            float sat = (maxC - minC) / max(0.001, maxC);

            // Vegetation, sand/beach, and urban/town indicators from Sentinel-2 RGB
            float veg = smoothstep(0.015, 0.12, g - max(r * 0.96, b * 0.96));
            float sand = smoothstep(0.42, 0.66, lum) * smoothstep(0.01, 0.16, r - b) * smoothstep(0.22, 0.02, elevNorm);
            float town = smoothstep(0.30, 0.08, sat) * smoothstep(0.26, 0.58, lum) * smoothstep(0.28, 0.04, elevNorm);

            vec3 cLowland  = toLin(uPalette[0]);
            vec3 cPark     = toLin(uPalette[1]);
            vec3 cBeach    = toLin(uPalette[2]);
            vec3 cTown     = toLin(uPalette[3]);
            vec3 cHills    = toLin(uPalette[4]);
            vec3 cHighland = toLin(uPalette[5]);
            vec3 cRock     = toLin(uPalette[6]);
            vec3 cSummit   = toLin(uPalette[7]);

            vec3 paperCol = cLowland;
            paperCol = mix(paperCol, cPark, veg * 0.88);
            paperCol = mix(paperCol, cTown, town * 0.78);
            paperCol = mix(paperCol, cBeach, sand * 0.92);
            paperCol = mix(paperCol, cHills, smoothstep(0.14, 0.34, elevNorm));
            paperCol = mix(paperCol, cHighland, smoothstep(0.36, 0.60, elevNorm));
            paperCol = mix(paperCol, cRock, max(smoothstep(0.58, 0.78, elevNorm), smoothstep(0.28, 0.58, slope) * 0.85));
            paperCol = mix(paperCol, cSummit, smoothstep(0.76, 0.94, elevNorm));

            // Crisp papercraft stepped contour terraces & tactile matte paper grain
            float contourPhase = fract(elevNorm * 14.0);
            float contourLine = smoothstep(0.06, 0.0, contourPhase) + smoothstep(0.94, 1.0, contourPhase);
            paperCol *= (0.93 + 0.07 * floor(elevNorm * 14.0) / 14.0);
            paperCol = mix(paperCol, paperCol * 1.18 + vec3(0.02), contourLine * 0.32);

            // Fantasy style: enchanted storybook glowing terrain
            vec3 fanLow  = toLin(vec3(0.09, 0.56, 0.45));
            vec3 fanPark = toLin(vec3(0.05, 0.82, 0.55));
            vec3 fanMid  = toLin(vec3(0.24, 0.22, 0.74));
            vec3 fanHigh = toLin(vec3(0.58, 0.28, 0.92));
            vec3 fanPeak = toLin(vec3(0.86, 0.92, 1.0));
            vec3 fanCol = mix(fanLow, fanPark, veg);
            fanCol = mix(fanCol, toLin(vec3(0.98, 0.82, 0.36)), sand * 0.75);
            fanCol = mix(fanCol, fanMid, smoothstep(0.18, 0.48, elevNorm));
            fanCol = mix(fanCol, fanHigh, smoothstep(0.46, 0.76, elevNorm));
            fanCol = mix(fanCol, fanPeak, smoothstep(0.76, 0.95, elevNorm));

            // Glowing bioluminescent ley-line contours
            float pulse = 0.6 + 0.4 * sin(uTime * 2.2 - elevNorm * 10.0);
            float ley = smoothstep(0.07, 0.0, abs(fract(elevNorm * 9.0 - uTime * 0.04) - 0.5));
            fanCol += toLin(vec3(0.18, 0.98, 0.88)) * ley * 0.42 * pulse;

            diffuseColor.rgb = realLand * wReal + paperCol * wPaper + fanCol * wFantasy;
          }`
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float wFanEm = clamp(uStyle - 1.0, 0.0, 1.0);
          if (wFanEm > 0.01) {
            float en = clamp((vWorldY - uSeaLevel) / max(0.015, uMaxElev), 0.0, 1.0);
            float glowBand = smoothstep(0.65, 1.0, en) * 0.22;
            totalEmissiveRadiance += vec3(0.16, 0.42, 0.55) * glowBand * wFanEm;
            if (vWaterDepth > 0.004) {
              totalEmissiveRadiance += vec3(0.04, 0.28, 0.36) * smoothstep(0.35, 0.0, vWaterDepth) * wFanEm;
            }
          }
          if (uHolo > 0.005) {
            float scan = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.45 - uTime * 6.0);
            float grid = smoothstep(0.95, 1.0, max(abs(sin(vWorldPos.x * 38.0)), abs(sin(vWorldPos.z * 38.0))));
            vec3 holoCyan = vec3(0.06, 0.88, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, holoCyan * (0.28 + 0.72 * dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.25))), uHolo * 0.62);
            totalEmissiveRadiance += holoCyan * (0.14 + 0.14 * scan + 0.22 * grid) * uHolo;
          }`
        );
    };
    return mat;
  }

  function createBuildingMaterial() {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0.12,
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
          varying float vIsRoof;
          varying float vSeed;
          varying float vHeightNorm;
          varying vec3 vWorldPos;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vIsRoof = aIsRoof;
          vSeed = aSeed;
          vHeightNorm = aHeightNorm;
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
          varying vec3 vWorldPos;
          vec3 toLinB(vec3 srgb) { return pow(max(srgb, vec3(0.0)), vec3(2.2)); }`
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float wPaperB = clamp(1.0 - abs(uStyle - 1.0), 0.0, 1.0);
          // Real style: sleek sunlit ivory/sandstone & glass skyscraper tint
          vec3 realWall = mix(toLinB(vec3(0.86, 0.84, 0.80)), toLinB(vec3(0.68, 0.82, 0.94)), smoothstep(0.12, 0.65, vHeightNorm));
          vec3 realRoof = toLinB(vec3(0.94, 0.93, 0.90));
          // Subtle glass floor bands on taller towers
          float floors = smoothstep(0.45, 0.55, fract(vWorldPos.y * 165.0)) * smoothstep(0.08, 0.25, vHeightNorm) * (1.0 - vIsRoof);
          realWall = mix(realWall, realWall * 0.78, floors * 0.35);
          vec3 realCol = mix(realWall, realRoof, vIsRoof);

          // Paper style: contrasting vivid walls and roofs per region!
          vec3 pWall = vSeed < 0.33 ? toLinB(uBldWall[0]) : (vSeed < 0.66 ? toLinB(uBldWall[1]) : toLinB(uBldWall[2]));
          vec3 pRoof = vSeed < 0.33 ? toLinB(uBldRoof[0]) : (vSeed < 0.66 ? toLinB(uBldRoof[1]) : toLinB(uBldRoof[2]));
          vec3 paperCol = mix(pWall, pRoof, vIsRoof);

          diffuseColor.rgb = mix(realCol, paperCol, wPaperB);`
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          if (uHolo > 0.005) {
            float scan = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.45 - uTime * 6.0);
            vec3 holoCyan = vec3(0.1, 0.92, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, holoCyan * (0.4 + 0.6 * vIsRoof), uHolo * 0.68);
            totalEmissiveRadiance += holoCyan * (0.2 + 0.22 * vIsRoof + 0.14 * scan) * uHolo;
          }`
        );
    };
    return mat;
  }

  // ------------------------------------------------------------------------
  // Build Extruded Buildings (Merged Single BufferGeometry)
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
      if (dm <= 0) return seaLevel;
      return dm * 0.1 * yScale * vExag;
    }

    // First pass: estimate vertex capacity and collect valid polygons
    const pos = [];
    const norm = [];
    const isRoof = [];
    const seeds = [];
    const hNorms = [];

    let off = 8;
    const bldVExag = Math.max(1.0, vExag * 0.85);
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

      // Ensure consistent CCW winding in XZ plane
      if (polyArea2(pts) < 0) pts.reverse();

      const baseY = sampleDemY(cx, cy) - 0.002;
      const hMeters = heightDm * 0.1;
      const hWorld = Math.max(0.0025, hMeters * yScale * bldVExag);
      const topY = baseY + hWorld;
      const seed = ((i * 2654435761) >>> 0) / 4294967295.0;
      const hNorm = Math.min(1.0, hMeters / 260.0);

      // Roof triangles (ear-clipped)
      const tris = triangulate2D(pts);
      for (let t = 0; t < tris.length; t += 3) {
        const a = pts[tris[t]], b = pts[tris[t + 1]], c = pts[tris[t + 2]];
        // Wind roof CCW looking from +Y (normal = 0, +1, 0)
        pos.push(a[0], topY, a[1], c[0], topY, c[1], b[0], topY, b[1]);
        norm.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
        isRoof.push(1, 1, 1);
        seeds.push(seed, seed, seed);
        hNorms.push(hNorm, hNorm, hNorm);
      }

      // Extruded wall quads
      for (let p = 0; p < numPts; p++) {
        const a = pts[p];
        const b = pts[(p + 1) % numPts];
        const dx = b[0] - a[0], dz = b[1] - a[1];
        const len = Math.hypot(dx, dz) || 1;
        // Outward normal for CCW polygon in (x, z)
        const nx = dz / len, nz = -dx / len;

        // Triangle 1
        pos.push(a[0], baseY, a[1], b[0], baseY, b[1], b[0], topY, b[1]);
        norm.push(nx, 0, nz, nx, 0, nz, nx, 0, nz);
        isRoof.push(0, 0, 0);
        seeds.push(seed, seed, seed);
        hNorms.push(hNorm, hNorm, hNorm);
        // Triangle 2
        pos.push(a[0], baseY, a[1], b[0], topY, b[1], a[0], topY, a[1]);
        norm.push(nx, 0, nz, nx, 0, nz, nx, 0, nz);
        isRoof.push(0, 0, 0);
        seeds.push(seed, seed, seed);
        hNorms.push(hNorm, hNorm, hNorm);
      }
    }

    if (pos.length === 0) return null;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geom.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
    geom.setAttribute("aIsRoof", new THREE.Float32BufferAttribute(isRoof, 1));
    geom.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));
    geom.setAttribute("aHeightNorm", new THREE.Float32BufferAttribute(hNorms, 1));
    const mesh = new THREE.Mesh(geom, createBuildingMaterial());
    mesh.frustumCulled = false;
    return mesh;
  }

  // ------------------------------------------------------------------------
  // Build Diorama Skirt / Pedestal under Terrain Edges
  // ------------------------------------------------------------------------
  function buildDioramaSkirt(demDm, demW, demH, worldW, worldD, yScale, vExag, seaLevel) {
    const baseDepth = -0.055;
    const pos = [];
    const norm = [];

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

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geom.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0c1e38,
      roughness: 0.72,
      metalness: 0.25,
    });
    return new THREE.Mesh(geom, mat);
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
      const cropW = Math.round(iw * 0.28);
      const cropH = Math.round(cropW * (400 / 640));
      const sx = Math.max(0, Math.min(iw - cropW, Math.round(u * iw - cropW * 0.5)));
      const sy = Math.max(0, Math.min(ih - cropH, Math.round(v * ih - cropH * 0.5)));
      ctx.drawImage(viewBundle.satImg, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
    }

    // Subtle elevation hillshade + holographic crosshair overlay
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "rgba(6, 20, 42, 0.22)");
    grad.addColorStop(0.55, "rgba(6, 20, 42, 0.0)");
    grad.addColorStop(1, "rgba(4, 14, 30, 0.65)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Target reticle at center
    ctx.strokeStyle = "rgba(34, 245, 216, 0.85)";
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

    // View LRU Cache (strict max 2 views in GPU memory!)
    viewCache: new Map(),
    activeBundle: null,
    currentViewId: "mahe",
    loadToken: 0,

    // Style: 0 = Real, 1 = Paper, 2 = Fantasy
    targetStyle: 0,
    styleName: ["real", "paper", "fantasy"],

    // Camera spherical orbit state
    camTarget: new THREE.Vector3(0, 0.03, 0),
    camTargetGoal: new THREE.Vector3(0, 0.03, 0),
    camAz: -32 * Math.PI / 180,
    camAzGoal: -32 * Math.PI / 180,
    camEl: 38 * Math.PI / 180,
    camElGoal: 38 * Math.PI / 180,
    camDist: 1.24,
    camDistGoal: 1.24,

    // Hologram head-tracking parallax state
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

    // Adaptive DPR & loop state
    dprCurrent: Math.min(window.devicePixelRatio || 1, 2),
    fpsFrames: 0,
    fpsLast: performance.now(),
    paused: false,
    contextLost: false,
    rafId: 0,

    // HUD collision avoidance (measured every 0.5 s, NOT every frame!)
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
        alpha: true,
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
    App.renderer.toneMappingExposure = 1.08;

    App.scene = new THREE.Scene();
    App.camera = new THREE.PerspectiveCamera(42, 1, 0.01, 40);

    // Rich sunlit + sky bounce lighting
    const hemi = new THREE.HemisphereLight(0xdff4ff, 0x162944, 0.85);
    App.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff6e5, 1.35);
    sun.position.set(1.8, 3.2, 2.2);
    App.scene.add(sun);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-2.5, 1.4, -2.0);
    App.scene.add(rim);

    App.worldRoot = new THREE.Group();
    App.scene.add(App.worldRoot);

    // WebGL Context Loss & Restore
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
    App.lastHudMeasure = 0; // force HUD re-measure after resize
  }

  // ------------------------------------------------------------------------
  // LRU View Cache (Max 2 Views in Memory, Clean GPU Disposal)
  // ------------------------------------------------------------------------
  function disposeViewBundle(bundle) {
    if (!bundle) return;
    if (bundle.group3D && bundle.group3D.parent) {
      bundle.group3D.parent.remove(bundle.group3D);
    }
    if (bundle.group3D) {
      bundle.group3D.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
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
    // Strict LRU limit: keep at most 2 views in memory!
    while (App.viewCache.size > 2) {
      const oldestKey = App.viewCache.keys().next().value;
      if (oldestKey === id) break;
      const oldest = App.viewCache.get(oldestKey);
      App.viewCache.delete(oldestKey);
      disposeViewBundle(oldest);
    }
  }

  // ------------------------------------------------------------------------
  // Load & Build a View Bundle from data/<viewId>/
  // ------------------------------------------------------------------------
  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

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

    // Preserve real geographic aspect ratio (cos(midLat) lon scaling)
    const [lonMin, latMin, lonMax, latMax] = meta.bounds;
    const midLat = (latMin + latMax) * 0.5;
    const widthM = (lonMax - lonMin) * 111320 * Math.cos((midLat * Math.PI) / 180);
    const heightM = (latMax - latMin) * 111320;
    const maxSpanM = Math.max(widthM, heightM);
    const worldW = (widthM / maxSpanM) * 1.4;
    const worldD = (heightM / maxSpanM) * 1.4;
    const yScale = 1.4 / maxSpanM;
    const vExag = meta.vExag || 1.6;
    const seaLevel = 0.0;

    // Terrain Geometry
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
    satTex.anisotropy = Math.min(4, App.renderer.capabilities.getMaxAnisotropy());
    satTex.needsUpdate = true;

    const terrainMat = createTerrainMaterial(satTex);
    const terrainMesh = new THREE.Mesh(geom, terrainMat);

    const group3D = new THREE.Group();
    group3D.add(terrainMesh);

    const skirtMesh = buildDioramaSkirt(demDm, demW, demH, worldW, worldD, yScale, vExag, seaLevel);
    group3D.add(skirtMesh);

    const bldMesh = buildBuildingsMesh(bldTxt, demDm, demW, demH, worldW, worldD, yScale, vExag, seaLevel);
    if (bldMesh) group3D.add(bldMesh);

    // Helper: convert (lon, lat) -> 3D world point on terrain surface
    function geoToWorld(lon, lat, extraY) {
      const u = Math.max(0, Math.min(1, (lon - lonMin) / (lonMax - lonMin)));
      const v = Math.max(0, Math.min(1, (latMax - lat) / (latMax - latMin)));
      const c = Math.round(u * (demW - 1));
      const r = Math.round(v * (demH - 1));
      const dm = demDm[r * demW + c];
      const baseY = dm <= 0 ? seaLevel : dm * 0.1 * yScale * vExag;
      return new THREE.Vector3((u - 0.5) * worldW, baseY + (extraY || 0), (v - 0.5) * worldD);
    }

    // 3D Landmark Pin Stems (subtle glowing dots on surface)
    const pinGroup = new THREE.Group();
    const pinPositions = new Map();
    const pinDotGeo = new THREE.SphereGeometry(0.0085, 10, 10);
    meta.marks.forEach((m) => {
      const p = geoToWorld(m.lon, m.lat, 0.012);
      pinPositions.set(m.id, p);
      const col = m.type === "peak" ? 0xc084fc : m.type === "beach" ? 0xffd84d : m.go ? 0x22f5d8 : 0x38bdf8;
      const dot = new THREE.Mesh(pinDotGeo, new THREE.MeshBasicMaterial({ color: col }));
      dot.position.copy(p);
      pinGroup.add(dot);
    });
    group3D.add(pinGroup);

    // 3D Fantasy Creatures for this view
    const creaturesGroup = new THREE.Group();
    const creatureEntries = [];
    if (window.HOLO_FANTASY) {
      const list = window.HOLO_FANTASY.getCreaturesForView(viewDef.id);
      list.forEach((c) => {
        const basePos = geoToWorld(c.lon, c.lat, c.altOffset || 0.02);
        const mesh = window.HOLO_FANTASY.buildCreatureMesh(c);
        mesh.scale.setScalar(0.055);
        mesh.position.copy(basePos);
        creaturesGroup.add(mesh);
        creatureEntries.push({ creature: c, mesh, basePos });
      });
    }
    creaturesGroup.visible = App.targetStyle === 2;
    group3D.add(creaturesGroup);

    return {
      id: viewDef.id,
      viewDef,
      meta,
      satImg,
      demDm,
      group3D,
      terrainMesh,
      bldMesh,
      pinGroup,
      pinPositions,
      creaturesGroup,
      creatureEntries,
      maxWorldY,
      geoToWorld,
    };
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
        // Touch in LRU
        putViewInLRU(viewId, bundle);
      }

      if (myToken !== App.loadToken) return;

      // Hide previously active bundle without disposing (kept in LRU up to 2!)
      if (App.activeBundle && App.activeBundle !== bundle) {
        App.activeBundle.group3D.visible = false;
      }
      if (!bundle.group3D.parent) {
        App.worldRoot.add(bundle.group3D);
      }
      bundle.group3D.visible = true;
      App.activeBundle = bundle;

      applyGroupPaletteUniforms(viewDef.group);
      SHARED_UNIFORMS.uMaxElev.value = bundle.maxWorldY;
      SHARED_UNIFORMS.uSeaLevel.value = 0.0;

      // Apply current style visibility (Fantasy hides buildings, shows creatures!)
      syncStyleVisibility();

      // Fly camera smoothly to view default azimuth/elevation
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
  // Visual Style Switching (Real -> Paper -> Fantasy)
  // ------------------------------------------------------------------------
  function syncStyleVisibility() {
    if (!App.activeBundle) return;
    const isFantasy = App.targetStyle === 2;
    if (App.activeBundle.bldMesh) {
      App.activeBundle.bldMesh.visible = !isFantasy;
    }
    if (App.activeBundle.creaturesGroup) {
      App.activeBundle.creaturesGroup.visible = isFantasy;
    }
    document.body.classList.toggle("mode-fantasy", isFantasy);
    document.body.classList.toggle("mode-paper", App.targetStyle === 1);
  }

  function setStyle(idx) {
    App.targetStyle = ((idx % 3) + 3) % 3;
    syncStyleVisibility();
    SFX.style();

    const labels = ["Real", "Paper", "Fantasy"];
    const btn = document.getElementById("btn-style");
    if (btn) {
      btn.querySelector(".hud-btn-label").textContent = labels[App.targetStyle];
      btn.dataset.style = App.styleName[App.targetStyle];
    }

    if (App.activeBundle) rebuildPinLabels(App.activeBundle);
    if (App.targetStyle === 2 && App.activeBundle) {
      const here = App.activeBundle.creatureEntries.length;
      if (here > 0) {
        showToast(`Fantasy Mode · ${here} creature${here > 1 ? "s" : ""} spotted here!`);
      } else {
        showToast("Fantasy Mode · Explore other views to find hidden creatures!");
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
        rects.push({
          left: r.left - 6,
          top: r.top - 6,
          right: r.right + 6,
          bottom: r.bottom + 6,
        });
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

    // 1. Landmark pin labels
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

    // 2. Fantasy Creature Mini-Cards on the Map!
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
          priority: 10, // Highest priority in Fantasy mode!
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

    // Measure HUD obstacles every 0.5 s (500 ms), NEVER every frame!
    if (now - App.lastHudMeasure >= 500) {
      measureHudRects();
      App.lastHudMeasure = now;
    }

    const items = [];
    const isFantasy = App.targetStyle === 2;

    // Collect creature mini-cards (if Fantasy mode)
    if (isFantasy) {
      App.creatureLabelEls.forEach((item) => {
        const p = item.entry.mesh.position;
        _projVec.set(p.x, p.y + 0.048, p.z).project(App.camera);
        if (_projVec.z > 1) {
          item.el.classList.add("occluded");
          return;
        }
        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;
        items.push({ item, sx, sy, prio: item.id === App.selectedId ? 100 : item.priority });
      });
    }

    // Collect landmark pins
    App.labelEls.forEach((item) => {
      if (!item.worldPos) return;
      _projVec.copy(item.worldPos);
      _projVec.y += 0.015;
      _projVec.project(App.camera);
      if (_projVec.z > 1) {
        item.el.classList.add("occluded");
        return;
      }
      const sx = (_projVec.x * 0.5 + 0.5) * w;
      const sy = (-_projVec.y * 0.5 + 0.5) * h;
      items.push({ item, sx, sy, prio: item.id === App.selectedId ? 90 : item.priority });
    });

    items.sort((a, b) => b.prio - a.prio);

    const placed = [];
    for (let i = 0; i < items.length; i++) {
      const { item, sx, sy } = items[i];
      const el = item.el;
      const bw = el.offsetWidth || 100;
      const bh = el.offsetHeight || 30;

      // Out of stage viewport bounds check
      if (sx < bw * 0.5 + 6 || sx > w - bw * 0.5 - 6 || sy < bh + 8 || sy > h - 10) {
        el.classList.add("occluded");
        continue;
      }

      // Screen-space rect (offset to viewport coords for comparing against HUD rects)
      const screenBox = {
        left: stageRect.left + sx - bw * 0.5 - 4,
        top: stageRect.top + sy - bh - 6,
        right: stageRect.left + sx + bw * 0.5 + 4,
        bottom: stageRect.top + sy + 4,
      };

      let hitsHud = false;
      for (let j = 0; j < App.hudRects.length; j++) {
        if (rectsOverlap(screenBox, App.hudRects[j])) {
          hitsHud = true;
          break;
        }
      }
      if (hitsHud) {
        el.classList.add("occluded");
        continue;
      }

      let hitsLabel = false;
      for (let j = 0; j < placed.length; j++) {
        if (rectsOverlap(screenBox, placed[j])) {
          hitsLabel = true;
          break;
        }
      }
      if (hitsLabel) {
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
    if (p) flyToPoint(p, 0.72, 34);
    openLandmarkCard(mark);
  }

  function onSelectCreature(entry) {
    const c = entry.creature;
    App.selectedId = c.id;
    // Frame flying creatures cleanly in view by targeting their real 3D altitude!
    const target = entry.mesh.position.clone();
    const isFlying = c.mode === "fly";
    const camEl = isFlying ? 22 : 30;
    const camDist = isFlying ? 0.58 : 0.62;
    flyToPoint(target, camDist, camEl);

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
    const openViewBtn = mark.go
      ? `<button type="button" class="btn-primary" id="lc-open-view">Open ${escapeHtml(mark.name)} View ↗</button>`
      : "";

    content.innerHTML = `
      <div class="landmark-card">
        <div class="lc-media">
          <img id="lc-img" src="${photoSrc}" alt="${escapeHtml(mark.name)}" loading="eager" />
          ${isRender ? `<span class="lc-render-pill">Aerial 3D Render</span>` : ""}
          <div class="lc-chips">
            <span class="lc-chip lc-type-${mark.type}">${typeLabel}</span>
            ${elevBadge}
          </div>
        </div>
        <div class="lc-credit">${creditHtml}</div>
        <h2 class="lc-title">${escapeHtml(mark.name)}</h2>
        <p class="lc-desc">${escapeHtml(desc)}</p>
        <div class="lc-actions">
          <button type="button" class="btn-secondary" id="lc-fly-to">Fly To</button>
          ${openViewBtn}
        </div>
      </div>`;

    // Fallback to Aerial 3D Render if a Wikimedia image fails to load!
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
      if (p) flyToPoint(p, 0.56, 30);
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
    if (stage) {
      window.HOLO_FANTASY.mountCardPreview(stage, creature);
    }
    if (shell) {
      window.HOLO_FANTASY.attachFoilTilt(shell, stage);
    }
  }

  function showCardPanel(kind) {
    const panel = document.getElementById("info-card");
    if (!panel) return;
    panel.dataset.kind = kind;
    panel.classList.add("open");
    document.body.classList.add("card-open"); // hides hint text + triggers side-by-side layout on unfold!
    setTimeout(handleResize, 260);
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
    setTimeout(handleResize, 260);
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  // ------------------------------------------------------------------------
  // Creature Hunt Sheet & Counter
  // ------------------------------------------------------------------------
  function updateHuntCounter() {
    if (!window.HOLO_FANTASY) return;
    const found = window.HOLO_FANTASY.getFoundCount();
    const total = window.HOLO_FANTASY.getTotalCount();
    const el = document.getElementById("hunt-count");
    if (el) el.textContent = `${found} / ${total}`;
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
        ? "All 12 legendary creatures discovered! Tap any card to inspect its 3D figure."
        : `${remaining} creature${remaining === 1 ? " is" : "s are"} still hiding across Seychelles, Cape Town & Dubai. Switch to Fantasy mode to spot them!`;

    const rows = window.HOLO_FANTASY.CREATURES.map((c) => {
      const isFound = window.HOLO_FANTASY.isFound(c.id);
      const el = window.HOLO_FANTASY.ELEMENTS[c.element];
      return `
        <button type="button" class="hunt-row ${isFound ? "found" : "hidden-one"}" data-cid="${c.id}" data-vid="${c.viewId}">
          <span class="hunt-pip" style="background:${el.color}">${el.icon}</span>
          <span class="hunt-row-info">
            <strong>${isFound ? c.name : "??? · Hidden Creature"}</strong>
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
          else showToast(`Look closely around ${c.regionName}!`);
        }
      });
    });

    modal.classList.remove("hidden");
  }

  // ------------------------------------------------------------------------
  // Hologram Mode (On-Device Front Camera Head Tracking + Cyan Scanlines)
  // ------------------------------------------------------------------------
  function requestHoloMode() {
    if (App.holoActive) {
      stopHoloMode();
      return;
    }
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

    // Also blend gentle device orientation tilt if available
    window.addEventListener("deviceorientation", onHoloOrient);
  }

  function onHoloOrient(e) {
    if (!App.holoActive || App.holoStream) return;
    if (e.gamma == null || e.beta == null) return;
    App.holoHeadXGoal = Math.max(-1, Math.min(1, e.gamma / 30));
    App.holoHeadYGoal = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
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
          // Mirror X because front camera is mirrored
          App.holoHeadXGoal = -(((bb.x + bb.width * 0.5) / vw) * 2 - 1);
          App.holoHeadYGoal = -(((bb.y + bb.height * 0.5) / vh) * 2 - 1);
          return;
        }
      }
      // Lightweight on-device pure-JS skin-tone / bright face centroid tracker (works on iOS Safari!)
      App.holoCtx.drawImage(App.holoVideo, 0, 0, 64, 48);
      const data = App.holoCtx.getImageData(0, 0, 64, 48).data;
      let sumX = 0, sumY = 0, wSum = 0;
      for (let y = 4; y < 44; y++) {
        for (let x = 6; x < 58; x++) {
          const i = (y * 64 + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          // Broad YCbCr-inspired skin/warm-face tone detector
          const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
          const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
          if (cr > 132 && cr < 178 && cb > 75 && cb < 130 && r > 60) {
            sumX += x;
            sumY += y;
            wSum += 1;
          }
        }
      }
      if (wSum > 25) {
        const cx = sumX / wSum / 64;
        const cy = sumY / wSum / 48;
        App.holoHeadXGoal = Math.max(-1, Math.min(1, -(cx * 2 - 1) * 1.6));
        App.holoHeadYGoal = Math.max(-1, Math.min(1, -(cy * 2 - 1) * 1.4));
      }
    } catch (_) {}
  }

  function stopHoloMode() {
    App.holoActive = false;
    document.body.classList.remove("mode-holo");
    const btn = document.getElementById("btn-holo");
    if (btn) btn.classList.remove("active");
    if (App.holoTimer) {
      clearInterval(App.holoTimer);
      App.holoTimer = 0;
    }
    if (App.holoStream) {
      App.holoStream.getTracks().forEach((t) => t.stop());
      App.holoStream = null;
    }
    App.holoVideo = null;
    App.holoHeadXGoal = 0;
    App.holoHeadYGoal = 0;
    window.removeEventListener("deviceorientation", onHoloOrient);
    if (App.camera) {
      App.camera.clearViewOffset();
      App.camera.updateProjectionMatrix();
    }
    SFX.holo(false);
  }

  // ------------------------------------------------------------------------
  // Orbit, Pinch Zoom & Pan Pointer Controls
  // ------------------------------------------------------------------------
  function initControls() {
    const el = App.canvas;
    const pointers = new Map();
    let prevDist = 0;
    let prevMid = null;

    function getPair() {
      const arr = Array.from(pointers.values());
      const dx = arr[1].x - arr[0].x;
      const dy = arr[1].y - arr[0].y;
      return {
        dist: Math.hypot(dx, dy),
        mx: (arr[0].x + arr[1].x) * 0.5,
        my: (arr[0].y + arr[1].y) * 0.5,
      };
    }

    function panBy(dx, dy) {
      const scale = App.camDist * 0.0014;
      const rightX = Math.cos(App.camAz);
      const rightZ = -Math.sin(App.camAz);
      const fwdX = -Math.sin(App.camAz);
      const fwdZ = -Math.cos(App.camAz);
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
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;

      if (pointers.size === 1) {
        if (prev.btn === 2 || prev.shift) {
          panBy(dx, dy);
        } else {
          App.camAzGoal -= dx * 0.0068;
          App.camElGoal = Math.max(0.18, Math.min(1.42, App.camElGoal + dy * 0.0056));
        }
      } else if (pointers.size === 2) {
        const pair = getPair();
        if (prevDist > 0) {
          const factor = prevDist / Math.max(10, pair.dist);
          App.camDistGoal = Math.max(0.36, Math.min(2.35, App.camDistGoal * factor));
        }
        if (prevMid) {
          panBy(pair.mx - prevMid.x, pair.my - prevMid.y);
        }
        prevDist = pair.dist;
        prevMid = { x: pair.mx, y: pair.my };
      }
    });

    function endPtr(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) {
        prevDist = 0;
        prevMid = null;
      }
    }
    el.addEventListener("pointerup", endPtr);
    el.addEventListener("pointercancel", endPtr);
    el.addEventListener("contextmenu", (e) => e.preventDefault());

    el.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 1.08 : 0.92;
        App.camDistGoal = Math.max(0.36, Math.min(2.35, App.camDistGoal * factor));
      },
      { passive: false }
    );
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
    // Highlight active group tab
    document.querySelectorAll(".group-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.group === viewDef.group);
    });

    // Populate view pills for active group (excluding detail views like Victoria!)
    const viewBar = document.getElementById("view-pills");
    if (viewBar) {
      viewBar.innerHTML = "";
      if (viewDef.detail && viewDef.parent) {
        const parentView = window.ATLAS_VIEWS.find((v) => v.id === viewDef.parent);
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "view-pill view-back";
        backBtn.innerHTML = `← ${parentView ? parentView.nav : "Back"}`;
        backBtn.addEventListener("click", () => {
          SFX.tap();
          loadView(viewDef.parent);
        });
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
            if (v.id !== App.currentViewId) {
              SFX.tap();
              loadView(v.id);
            }
          });
          viewBar.appendChild(btn);
        });
      }
    }

    // Update header title, subtitle & live local clock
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
      const fmt = new Intl.DateTimeFormat([], {
        timeZone: viewDef.tz,
        hour: "2-digit",
        minute: "2-digit",
      });
      clockEl.textContent = fmt.format(new Date());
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
  // Main Render Loop (60 fps target, Adaptive DPR, Pause when hidden)
  // ------------------------------------------------------------------------
  const tStart = performance.now();

  function animate(now) {
    App.rafId = requestAnimationFrame(animate);
    if (App.paused || App.contextLost || !App.renderer) return;

    const elapsed = (now - tStart) * 0.001;
    SHARED_UNIFORMS.uTime.value = elapsed;

    // Smoothly transition shader uniforms
    SHARED_UNIFORMS.uStyle.value += (App.targetStyle - SHARED_UNIFORMS.uStyle.value) * 0.12;
    const holoGoal = App.holoActive ? 1.0 : 0.0;
    SHARED_UNIFORMS.uHolo.value += (holoGoal - SHARED_UNIFORMS.uHolo.value) * 0.1;

    // Smoothly damp camera orbit & fly-to
    App.camTarget.lerp(App.camTargetGoal, 0.11);
    App.camAz += (App.camAzGoal - App.camAz) * 0.12;
    App.camEl += (App.camElGoal - App.camEl) * 0.12;
    App.camDist += (App.camDistGoal - App.camDist) * 0.12;

    // Smoothly damp hologram head tracking parallax
    App.holoHeadX += (App.holoHeadXGoal - App.holoHeadX) * 0.12;
    App.holoHeadY += (App.holoHeadYGoal - App.holoHeadY) * 0.12;

    const cosEl = Math.cos(App.camEl);
    const sinEl = Math.sin(App.camEl);
    const eyeAz = App.camAz + App.holoHeadX * 0.24 * SHARED_UNIFORMS.uHolo.value;
    const eyeEl = Math.max(0.16, Math.min(1.44, App.camEl + App.holoHeadY * 0.16 * SHARED_UNIFORMS.uHolo.value));

    App.camera.position.set(
      App.camTarget.x + App.camDist * Math.cos(eyeEl) * Math.sin(eyeAz),
      App.camTarget.y + App.camDist * Math.sin(eyeEl),
      App.camTarget.z + App.camDist * Math.cos(eyeEl) * Math.cos(eyeAz)
    );
    App.camera.lookAt(App.camTarget);

    // Off-axis frustum shift for genuine window-into-screen hologram depth!
    if (SHARED_UNIFORMS.uHolo.value > 0.01) {
      const stage = document.getElementById("map-stage");
      const sw = stage ? stage.clientWidth : window.innerWidth;
      const sh = stage ? stage.clientHeight : window.innerHeight;
      const ox = -App.holoHeadX * sw * 0.065 * SHARED_UNIFORMS.uHolo.value;
      const oy = App.holoHeadY * sh * 0.065 * SHARED_UNIFORMS.uHolo.value;
      App.camera.setViewOffset(sw, sh, ox, oy, sw, sh);
    } else if (App.camera.view && App.camera.view.enabled) {
      App.camera.clearViewOffset();
    }

    // Animate Fantasy creatures in place!
    if (App.activeBundle && App.targetStyle === 2 && window.HOLO_FANTASY) {
      App.activeBundle.creatureEntries.forEach((entry) => {
        window.HOLO_FANTASY.animateCreature(entry.mesh, entry.creature, elapsed, entry.basePos);
      });
    }

    App.renderer.render(App.scene, App.camera);
    updateLabels(now);

    // Adaptive Pixel Ratio (every 1.2 s) to keep frame rate silky smooth at 60 fps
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
  // Wire All UI Buttons & Boot
  // ------------------------------------------------------------------------
  async function boot() {
    buildTopNav();
    updateHuntCounter();

    // Load Wikimedia photo credits
    try {
      const resp = await fetch("photos/credits.json");
      if (resp.ok) App.photoCredits = await resp.json();
    } catch (_) {}

    // HUD buttons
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

    // Modal dismiss handlers
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SFX.tap();
        const target = document.getElementById(btn.dataset.closeModal);
        if (target) target.classList.add("hidden");
      });
    });

    // Hologram prompt buttons
    const holoAllow = document.getElementById("holo-allow-cam");
    if (holoAllow) holoAllow.addEventListener("click", () => startHoloMode(true));
    const holoTiltOnly = document.getElementById("holo-tilt-only");
    if (holoTiltOnly) holoTiltOnly.addEventListener("click", () => startHoloMode(false));

    // Clock tick every 15 s
    App.clockTimer = setInterval(() => {
      const v = window.ATLAS_VIEWS.find((x) => x.id === App.currentViewId);
      if (v) updateLocalClock(v);
    }, 15000);

    if (!initRenderer()) return;
    initControls();
    await loadView("mahe", true);
    App.rafId = requestAnimationFrame(animate);
  }

  // Expose minimal debug / test hook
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
