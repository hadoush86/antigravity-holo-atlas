/* ==========================================================================
   Holo Atlas — Film-Grade Fantasy Realm & Organic Creature Engine (fantasy.js)
   • Continuous Seamless Lofted 3D Creature Anatomy (Zero Sphere-Chains!)
   • 2-Joint Phase-Lagged Scalloped Dragon / Ikran / Manta Wing Kinematics
   • Procedural Scale, Subsurface & Avatar Bioluminescence Skin Shader
   • 1,600 Real-Data-Driven Instanced 3D Enchanted Forests (Pandora / LOTR / GoT)
   • Bespoke Painted Matte-Backdrop + Prismatic Foil Collectible Trading Cards
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "holo_atlas_found_creatures_v1";

  // ------------------------------------------------------------------------
  // 9 Original Elements (custom geometric SVG emblems, zero franchise marks)
  // ------------------------------------------------------------------------
  const ELEMENTS = {
    tide: {
      id: "tide",
      label: "Tide",
      color: "#00d4ff",
      glow: "#8cf8ff",
      skyTop: "#04162e",
      skyBot: "#085a78",
      bg: "linear-gradient(135deg, #042238 0%, #006f9c 50%, #00e1ff 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5 0"/><path d="M2 18c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5 0"/><path d="M7 8c1.8-2.4 4.2-3 6.5-1.2 1.2.9 1.6 2.2 1 3.2"/></svg>`,
    },
    abyss: {
      id: "abyss",
      label: "Abyss",
      color: "#6366f1",
      glow: "#c7d2fe",
      skyTop: "#06061c",
      skyBot: "#1e1b68",
      bg: "linear-gradient(135deg, #0b092b 0%, #2e2882 50%, #6366f1 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 12a1.5 1.5 0 1 0 1.5-1.5 3.5 3.5 0 0 0-3.5 3.5 5.5 5.5 0 0 0 5.5 5.5 7.5 7.5 0 0 0 6-3"/><path d="M12 4.5a7.5 7.5 0 0 0-7.5 7.5c0 4.8 4 8.5 9 8.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>`,
    },
    wild: {
      id: "wild",
      label: "Wild",
      color: "#1fe682",
      glow: "#9ef7c4",
      skyTop: "#041c18",
      skyBot: "#0d5940",
      bg: "linear-gradient(135deg, #04291b 0%, #0b7d48 50%, #22e584 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V7"/><path d="M12 7C12 4 15.5 2.5 19 3c-.5 4-2.5 7-7 7"/><path d="M12 11C12 8 8.5 6.5 5 7c.5 4 2.5 7 7 7"/><path d="M12 15c2.8 0 5-1.4 6-4"/></svg>`,
    },
    flame: {
      id: "flame",
      label: "Flame",
      color: "#ff5c33",
      glow: "#ffc299",
      skyTop: "#1c0606",
      skyBot: "#6e1c0a",
      bg: "linear-gradient(135deg, #380904 0%, #b82912 50%, #ff7b33 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 17 10 15 13 19 14 12 22 5 14 9 13 7 10 12 2"/><circle cx="12" cy="14.5" r="2" fill="currentColor"/></svg>`,
    },
    storm: {
      id: "storm",
      label: "Storm",
      color: "#a855f7",
      glow: "#ebd5ff",
      skyTop: "#110524",
      skyBot: "#44167a",
      bg: "linear-gradient(135deg, #1b0636 0%, #6420c4 50%, #c084fc 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>`,
    },
    spirit: {
      id: "spirit",
      label: "Spirit",
      color: "#f472b6",
      glow: "#fce7f3",
      skyTop: "#1c071e",
      skyBot: "#6b1548",
      bg: "linear-gradient(135deg, #360724 0%, #ad1657 50%, #f472b6 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4L20 11l-5.4 2.6L12 19l-2.6-5.4L4 11l5.4-2.6L12 3z"/><circle cx="12" cy="11" r="2.1" fill="currentColor"/></svg>`,
    },
    sky: {
      id: "sky",
      label: "Sky",
      color: "#38bdf8",
      glow: "#e0f2fe",
      skyTop: "#061830",
      skyBot: "#0c568a",
      bg: "linear-gradient(135deg, #071d36 0%, #0369a1 50%, #7dd3fc 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14c4-5 10-7 18-8-3 5-6 9-12 11"/><path d="M5 18c4-2 8-3 14-3"/><path d="M8 9c2.5-2.5 5.5-4 9-5"/></svg>`,
    },
    mirage: {
      id: "mirage",
      label: "Mirage",
      color: "#e879f9",
      glow: "#7efce8",
      skyTop: "#120c32",
      skyBot: "#4f1d75",
      bg: "linear-gradient(135deg, #140e38 0%, #8626d4 45%, #14b8a6 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 21 12 12 22 3 12 12 2"/><polygon points="12 7 16.5 12 12 17 7.5 12 12 7"/></svg>`,
    },
    sand: {
      id: "sand",
      label: "Sand",
      color: "#f59e0b",
      glow: "#fef08a",
      skyTop: "#1f1004",
      skyBot: "#733e08",
      bg: "linear-gradient(135deg, #3b1903 0%, #b45309 50%, #fbbf24 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17c4-6 8-6 12-2s5 3 8 1"/><path d="M4 20h16"/><circle cx="16.5" cy="7.5" r="3"/></svg>`,
    },
  };

  // ------------------------------------------------------------------------
  // 12 Mythic Creatures (4 Seychelles, 4 Cape, 4 Dubai — All 9 Elements)
  // ------------------------------------------------------------------------
  const CREATURES = [
    {
      id: "nautilux",
      name: "Nautilux",
      title: "Abyssal Star-Shell Kraken",
      archetype: "nautilus",
      element: "abyss",
      mode: "swim",
      viewId: "seychelles",
      regionName: "Seychelles",
      lon: 55.61,
      lat: -4.49,
      altOffset: 0.018,
      hp: 150,
      rarity: "Holo Legend",
      weakness: "storm",
      resistance: "tide",
      retreat: 2,
      hint: "Drifts through the deep bioluminescent trench between Mahé and Praslin.",
      lore: "An ancient chambered sea-titan whose ribbed pearlescent shell drinks in starlight above drowned granite shelves.",
      moves: [
        { name: "Pelagic Pulse", cost: ["abyss", "tide"], dmg: "70", text: "Sends a deep indigo shockwave rippling through abyssal trenches." },
        { name: "Maelstrom Spire", cost: ["abyss", "abyss", "tide"], dmg: "130", text: "Unleashes a luminous whirlpool of starlit foam across the archipelago." },
      ],
      colors: { primary: 0x28257a, secondary: 0x1ee3f5, accent: 0xc7d2fe, glow: 0x818cf8 },
    },
    {
      id: "solfond",
      name: "Solfond",
      title: "World-Tree Carapace Titan",
      archetype: "tortoise",
      element: "wild",
      mode: "land",
      viewId: "mahe",
      regionName: "Seychelles · Mahé",
      lon: 55.442,
      lat: -4.648,
      altOffset: 0.016,
      hp: 160,
      rarity: "Mythic",
      weakness: "flame",
      resistance: "tide",
      retreat: 3,
      hint: "Slumbers high on the misty emerald ridge of Morne Seychellois.",
      lore: "Crowned by a living bioluminescent Spirit-Willow rooted in craggy moss-jade stone, scattering drifting cyan spores.",
      moves: [
        { name: "Sanctuary Canopy", cost: ["wild"], dmg: "50", text: "Showers the ridge in glowing willow spores, restoring 30 HP." },
        { name: "Tectonic Bastion", cost: ["wild", "wild", "sand"], dmg: "110", text: "Shakes the mountain spine with the ancient weight of island granite." },
      ],
      colors: { primary: 0x0b2e22, secondary: 0x14b8a6, accent: 0x6ee7b7, glow: 0x34d399 },
    },
    {
      id: "corallume",
      name: "Corallume",
      title: "Luminous Reef Sea-Wing",
      archetype: "manta",
      element: "tide",
      mode: "swim",
      viewId: "praslin",
      regionName: "Seychelles · Praslin",
      lon: 55.706,
      lat: -4.289,
      altOffset: 0.016,
      hp: 120,
      rarity: "Rare",
      weakness: "storm",
      resistance: "flame",
      retreat: 1,
      hint: "Glides smoothly across the glowing turquoise lagoon off Anse Lazio.",
      lore: "Translucent sapphire fins veined with living coral-light ripple like liquid glass above Praslin's shallow reefs.",
      moves: [
        { name: "Lagoon Sweep", cost: ["tide"], dmg: "45", text: "Banks across coral shallows in a dazzling ribbon of cyan light." },
        { name: "Tidal Prism", cost: ["tide", "tide"], dmg: "95", text: "Raises a shimmering turquoise swell that sweeps foes off balance." },
      ],
      colors: { primary: 0x065f82, secondary: 0x00f0ff, accent: 0xf472b6, glow: 0x22d3ee },
    },
    {
      id: "veloceon",
      name: "Veloceon",
      title: "Quad-Winged Cloud Ikran",
      archetype: "ikran",
      element: "sky",
      mode: "fly",
      viewId: "ladigue",
      regionName: "Seychelles · La Digue",
      lon: 55.833,
      lat: -4.365,
      altOffset: 0.14,
      hp: 110,
      rarity: "Radiant",
      weakness: "storm",
      resistance: "wild",
      retreat: 1,
      hint: "Banks on four translucent wings high above La Digue's granite coast.",
      lore: "Rides warm Indian Ocean thermals on four scalloped membrane wings etched with glowing golden-azure bioluminescence.",
      moves: [
        { name: "Gale-Crest Dive", cost: ["sky"], dmg: "55", text: "Drops past granite spires in a razor-bright streak of azure wind." },
        { name: "Zenith Slipstream", cost: ["sky", "sky"], dmg: "105", text: "Whips twin forked tail-vanes to slice the clouds in sonic arcs." },
      ],
      colors: { primary: 0x0b5280, secondary: 0x38bdf8, accent: 0xfde047, glow: 0x7dd3fc },
    },
    {
      id: "nebulion",
      name: "Nebulion",
      title: "Dread Storm-Crown Wyvern",
      archetype: "dragon",
      element: "storm",
      mode: "fly",
      viewId: "citybowl",
      regionName: "Cape Town · City Bowl",
      lon: 18.422,
      lat: -33.962,
      altOffset: 0.16,
      hp: 140,
      rarity: "Holo Legend",
      weakness: "sand",
      resistance: "sky",
      retreat: 2,
      hint: "Soars through the silver cloudbank above Table Mountain's sheer cliffs.",
      lore: "An elder winged storm-drake whose bat-scalloped pinions crackle with amethyst lightning over Table Mountain's citadel.",
      moves: [
        { name: "Tempest Pinion", cost: ["storm", "sky"], dmg: "65", text: "Beats massive scalloped wings to hurl a roaring curtain of thunder-mist." },
        { name: "Sovereign Bolt", cost: ["storm", "storm", "sky"], dmg: "135", text: "Breathes forked violet lightning across the mountain battlements." },
      ],
      colors: { primary: 0x2a144a, secondary: 0xa855f7, accent: 0x7dd3fc, glow: 0xc084fc },
    },
    {
      id: "fynbosyr",
      name: "Fynbosyr",
      title: "Silver-Antler Forest Hart",
      archetype: "stag",
      element: "wild",
      mode: "land",
      viewId: "constantia",
      regionName: "Cape Town · Constantia",
      lon: 18.424,
      lat: -34.002,
      altOffset: 0.014,
      hp: 130,
      rarity: "Rare",
      weakness: "flame",
      resistance: "abyss",
      retreat: 2,
      hint: "Stands watch along the golden forest slopes of Kirstenbosch and Constantia.",
      lore: "An elder woodland hart crowned with sweeping silver-crystal antlers where crimson king-protea embers bloom at dusk.",
      moves: [
        { name: "Starlight Antler", cost: ["wild"], dmg: "50", text: "Charges in a veil of glowing forest pollen and silver sparks." },
        { name: "Elderwood Grace", cost: ["wild", "spirit"], dmg: "100", text: "Summons the ancient roots of the mountain sanctuary in emerald flame." },
      ],
      colors: { primary: 0x134e3a, secondary: 0x34d399, accent: 0xfb7185, glow: 0x6ee7b7 },
    },
    {
      id: "ignisaur",
      name: "Ignisaur",
      title: "Valyrian Obsidian Fire-Drake",
      archetype: "dragon",
      element: "flame",
      mode: "land",
      viewId: "capepoint",
      regionName: "Cape Point",
      lon: 18.486,
      lat: -34.349,
      altOffset: 0.018,
      hp: 135,
      rarity: "Radiant",
      weakness: "tide",
      resistance: "wild",
      retreat: 2,
      hint: "Perches with folded ember-wings atop the sheer sea cliffs of Cape Point.",
      lore: "Forged in dark volcanic basalt with glowing magma throat-plates and swept horns, guarding the storm-lashed cape.",
      moves: [
        { name: "Cinder Roar", cost: ["flame"], dmg: "60", text: "Exhales a searing cone of golden dragonfire that parts the sea fog." },
        { name: "Basalt Cataclysm", cost: ["flame", "flame", "sand"], dmg: "125", text: "Ignites the cliffside in rivers of molten volcanic gold." },
      ],
      colors: { primary: 0x1e1318, secondary: 0xff551a, accent: 0xfacc15, glow: 0xf97316 },
    },
    {
      id: "vintalis",
      name: "Vintalis",
      title: "Moon-Silk Valley Sylph",
      archetype: "ikran",
      element: "spirit",
      mode: "fly",
      viewId: "winelands",
      regionName: "Cape Winelands",
      lon: 18.965,
      lat: -33.912,
      altOffset: 0.14,
      hp: 115,
      rarity: "Mythic",
      weakness: "abyss",
      resistance: "flame",
      retreat: 1,
      hint: "Glides over the starlit valleys between Stellenbosch and Franschhoek.",
      lore: "Draped in four gossamer rose-gold wings and escorted by floating spirit-lanterns, weaving twilight across the passes.",
      moves: [
        { name: "Gossamer Veil", cost: ["spirit"], dmg: "45", text: "Leaves shimmering rose-gold illusions drifting across the mountain pass." },
        { name: "Lantern Astral", cost: ["spirit", "spirit"], dmg: "105", text: "Calls down a radiant cascade of warm twilight starlight." },
      ],
      colors: { primary: 0x4c1036, secondary: 0xf472b6, accent: 0xfde047, glow: 0xf9a8d4 },
    },
    {
      id: "miragynx",
      name: "Miragynx",
      title: "Astral Sovereign Sky-Dragon",
      archetype: "dragon",
      element: "mirage",
      mode: "fly",
      viewId: "downtown",
      regionName: "Dubai · Downtown",
      lon: 55.275,
      lat: 25.198,
      altOffset: 0.18,
      hp: 145,
      rarity: "Holo Legend",
      weakness: "abyss",
      resistance: "sand",
      retreat: 1,
      hint: "Wheels on wide iridescent dragon-wings high above Downtown's oasis.",
      lore: "An imperial astral dragon whose veined amethyst-and-cyan wing membranes refract starlight into dazzling mirages.",
      moves: [
        { name: "Prismatic Wingbeat", cost: ["mirage", "sky"], dmg: "75", text: "Warps the desert air into razor-sharp shards of refracted starlight." },
        { name: "Celestial Breath", cost: ["mirage", "mirage", "sky"], dmg: "140", text: "Unleashes a spiraling beam of iridescent dragonfire across the heavens." },
      ],
      colors: { primary: 0x2d124d, secondary: 0xd946ef, accent: 0x2dd4bf, glow: 0xe879f9 },
    },
    {
      id: "dunewyrm",
      name: "Dunewyrm",
      title: "Gilded Sand-Sea Leviathan",
      archetype: "serpent",
      element: "sand",
      mode: "land",
      viewId: "palm",
      regionName: "Dubai · Palm Jumeirah",
      lon: 55.125,
      lat: 25.134,
      altOffset: 0.018,
      hp: 155,
      rarity: "Mythic",
      weakness: "tide",
      resistance: "storm",
      retreat: 3,
      hint: "Undulates along the golden outer Crescent of Palm Jumeirah.",
      lore: "A colossal horned desert-wyrm clad in burnished bronze-gold plates and sweeping dorsal sails that part the sands.",
      moves: [
        { name: "Sirocco Thrash", cost: ["sand", "sand"], dmg: "70", text: "Whips a blinding golden sandstorm around its armored coils." },
        { name: "Sun-Forge Maw", cost: ["sand", "sand", "flame"], dmg: "130", text: "Ruptures the dunes in a wave of molten desert glass." },
      ],
      colors: { primary: 0x5c3108, secondary: 0xf59e0b, accent: 0xfef08a, glow: 0xfbbf24 },
    },
    {
      id: "oasiray",
      name: "Oasiray",
      title: "Opalescent Sea-Dragon",
      archetype: "serpent",
      element: "tide",
      mode: "swim",
      viewId: "world",
      regionName: "Dubai · The World",
      lon: 55.168,
      lat: 25.224,
      altOffset: 0.015,
      hp: 125,
      rarity: "Rare",
      weakness: "storm",
      resistance: "sand",
      retreat: 1,
      hint: "Weaves gracefully through the starry turquoise lagoons of The World.",
      lore: "Crowned with sweeping fin-crests and a continuous opalescent dorsal veil, gliding silently between moonlit islets.",
      moves: [
        { name: "Pearl Current", cost: ["tide"], dmg: "50", text: "Sends concentric bioluminescent rings gliding across calm bays." },
        { name: "Lagoon Sovereign", cost: ["tide", "mirage"], dmg: "100", text: "Rears from the channel in a curtain of mirror-bright sea spray." },
      ],
      colors: { primary: 0x084c52, secondary: 0x2dd4bf, accent: 0xe0f2fe, glow: 0x5eead4 },
    },
    {
      id: "voltaria",
      name: "Voltaria",
      title: "Storm-Wing Abyssal Ray",
      archetype: "manta",
      element: "storm",
      mode: "swim",
      viewId: "marina",
      regionName: "Dubai · Marina",
      lon: 55.134,
      lat: 25.083,
      altOffset: 0.015,
      hp: 130,
      rarity: "Radiant",
      weakness: "sand",
      resistance: "tide",
      retreat: 1,
      hint: "Cruises the glowing starry channel between Marina and Bluewaters.",
      lore: "Wide hydrofoil wings laced with electric-cyan plasma veins illuminate the dark waters like submerged lightning.",
      moves: [
        { name: "Plasma Glide", cost: ["storm"], dmg: "55", text: "Skims beneath the waves leaving crackling violet lightning arcs." },
        { name: "Tempest Undertow", cost: ["storm", "tide"], dmg: "115", text: "Electrifies the entire bay in a lattice of glowing storm rings." },
      ],
      colors: { primary: 0x231148, secondary: 0x9333ea, accent: 0x22d3ee, glow: 0xa855f7 },
    },
  ];

  // ------------------------------------------------------------------------
  // Custom Iridescent Scale & Avatar Bioluminescent Skin Material
  // ------------------------------------------------------------------------
  function createSkinMaterial(c, opts) {
    const o = opts || {};
    const mat = new THREE.MeshStandardMaterial({
      color: o.color || c.colors.primary,
      roughness: o.roughness != null ? o.roughness : 0.38,
      metalness: o.metalness != null ? o.metalness : 0.25,
      emissive: o.emissive || c.colors.primary,
      emissiveIntensity: o.emissiveIntensity != null ? o.emissiveIntensity : 0.06,
      transparent: !!o.transparent,
      opacity: o.opacity != null ? o.opacity : 1.0,
      side: o.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    });

    const glowVec = new THREE.Color(c.colors.accent);
    const secVec = new THREE.Color(c.colors.secondary);
    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uBioCol = { value: glowVec };
      shader.uniforms.uSecCol = { value: secVec };
      shader.uniforms.uIsWing = { value: o.isWing ? 1.0 : 0.0 };

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec2 vSkinUv;
          varying vec3 vObjPos;
          varying vec3 vWPos;
          varying vec3 vWNorm;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vSkinUv = uv;
          vObjPos = position;
          vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vWNorm = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform vec3 uBioCol;
          uniform vec3 uSecCol;
          uniform float uIsWing;
          varying vec2 vSkinUv;
          varying vec3 vObjPos;
          varying vec3 vWPos;
          varying vec3 vWNorm;`
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          // Procedural organic dragon-scales & subtle counter-shading (rich deep dark-fantasy contrast!)
          float scaleGrid = sin(vSkinUv.y * 95.0) * cos(vSkinUv.x * 40.0 + sin(vSkinUv.y * 95.0) * 0.5);
          float scaleTex = 0.84 + 0.16 * smoothstep(-0.4, 0.7, scaleGrid);
          float dorsal = smoothstep(-0.2, 0.65, cos((vSkinUv.x - 0.5) * 6.28318));
          diffuseColor.rgb = mix(diffuseColor.rgb * 1.08 + uSecCol * 0.08, diffuseColor.rgb * scaleTex, dorsal);
          if (uIsWing > 0.5) {
            float vein = pow(abs(sin(vSkinUv.x * 22.0 + sin(vSkinUv.y * 10.0) * 1.4)), 10.0);
            diffuseColor.rgb = mix(diffuseColor.rgb * 0.75, uSecCol * 0.65, 0.25 + 0.45 * vSkinUv.y);
            diffuseColor.rgb += uBioCol * vein * 0.28;
          }`
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          vec3 vDir = normalize(cameraPosition - vWPos);
          float fres = pow(1.0 - max(dot(normalize(vWNorm), vDir), 0.0), 3.4);
          // Crisp Pandora bioluminescent markings along flanks & wing veins
          float spotRow = smoothstep(0.86, 0.98, sin(vSkinUv.y * 46.0) * cos((vSkinUv.x - 0.28) * 18.0));
          float spotRow2 = smoothstep(0.86, 0.98, sin(vSkinUv.y * 46.0) * cos((vSkinUv.x - 0.72) * 18.0));
          float spots = (spotRow + spotRow2) * smoothstep(0.08, 0.88, vSkinUv.y) * (1.0 - uIsWing);
          totalEmissiveRadiance += uBioCol * spots * 0.65 + uSecCol * fres * 0.26;
          if (uIsWing > 0.5) {
            float wVein = pow(max(0.0, sin(vSkinUv.x * 18.0 - vSkinUv.y * 6.0)), 14.0);
            totalEmissiveRadiance += uBioCol * wVein * 0.48;
          }`
        );
    };
    return mat;
  }

  // ------------------------------------------------------------------------
  // Continuous Seamless Parametric Spine Lofting (Zero Disconnected Spheres!)
  // ------------------------------------------------------------------------
  function buildLoftedSpineGeometry(stations, radialSegs) {
    // stations: Array of { p: Vector3, rx, ry, keel, pinch }
    const N = stations.length;
    const M = radialSegs || 18;
    const pos = [];
    const uvs = [];
    const indices = [];

    // Compute smooth tangents & parallel-transport frames
    let prevUp = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) {
      const pPrev = stations[Math.max(0, i - 1)].p;
      const pNext = stations[Math.min(N - 1, i + 1)].p;
      const T = new THREE.Vector3().subVectors(pNext, pPrev).normalize();
      if (T.lengthSq() < 0.001) T.set(0, 0, -1);
      const right = new THREE.Vector3().crossVectors(prevUp, T).normalize();
      if (right.lengthSq() < 0.001) right.set(1, 0, 0);
      const up = new THREE.Vector3().crossVectors(T, right).normalize();
      prevUp.copy(up);

      const st = stations[i];
      const vCoord = i / (N - 1);

      for (let j = 0; j <= M; j++) {
        const uCoord = j / M;
        const theta = uCoord * Math.PI * 2; // 0 = dorsal top, PI = ventral belly
        const ct = Math.cos(theta);
        const stSin = Math.sin(theta);

        // Anatomical cross-section: sharp dorsal ridge keel, muscular flanks, flatter belly
        let yLocal = ct * st.ry;
        let xLocal = stSin * st.rx;
        if (ct > 0 && st.keel) {
          yLocal += Math.pow(ct, 3.0) * st.ry * st.keel;
          xLocal *= 1.0 - 0.22 * Math.pow(ct, 2.0);
        } else if (ct < 0) {
          yLocal *= 0.78; // sleek flattened ventral chest/underbelly
        }

        const vx = st.p.x + right.x * xLocal + up.x * yLocal;
        const vy = st.p.y + right.y * xLocal + up.y * yLocal;
        const vz = st.p.z + right.z * xLocal + up.z * yLocal;
        pos.push(vx, vy, vz);
        uvs.push(uCoord, vCoord);
      }
    }

    const stride = M + 1;
    for (let i = 0; i < N - 1; i++) {
      for (let j = 0; j < M; j++) {
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        const c = (i + 1) * stride + (j + 1);
        const d = i * stride + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    // Save rest positions for seamless live swimming/tail spine undulation!
    geo.userData.restPos = new Float32Array(pos);
    return geo;
  }

  function sampleCreatureStations(curvePts, profileKeyframes, count) {
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const out = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const p = curve.getPoint(t);
      // Interpolate profile keyframes [t, rx, ry, keel]
      let k0 = profileKeyframes[0], k1 = profileKeyframes[profileKeyframes.length - 1];
      for (let k = 0; k < profileKeyframes.length - 1; k++) {
        if (t >= profileKeyframes[k][0] && t <= profileKeyframes[k + 1][0]) {
          k0 = profileKeyframes[k];
          k1 = profileKeyframes[k + 1];
          break;
        }
      }
      const span = Math.max(0.0001, k1[0] - k0[0]);
      const f = Math.max(0, Math.min(1, (t - k0[0]) / span));
      const s = f * f * (3 - 2 * f); // smoothstep anatomical transitions!
      out.push({
        p,
        rx: k0[1] + (k1[1] - k0[1]) * s,
        ry: k0[2] + (k1[2] - k0[2]) * s,
        keel: k0[3] + (k1[3] - k0[3]) * s,
      });
    }
    return out;
  }

  // ------------------------------------------------------------------------
  // 2-Joint Articulated Scalloped Bat / Dragon / Ikran Wing Builder
  // ------------------------------------------------------------------------
  function buildArticulatedDragonWing(side, span, chord, matBone, matMembrane) {
    const s = side;
    const shoulder = new THREE.Group();

    // Inner wing arm (humerus -> radius/ulna to wrist at 38% span)
    const wristX = s * span * 0.38;
    const wristZ = 0.22 * chord;
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * span * 0.18, 0.07, 0.14 * chord),
      new THREE.Vector3(wristX, 0.11, wristZ),
    ]);
    shoulder.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.038, 7, false), matBone));

    // Inner propatagium & plagiopatagium membrane (shoulder-to-wrist-to-flank)
    const innerPos = [], innerUv = [], innerIdx = [];
    const IU = 8, IV = 8;
    for (let iu = 0; iu <= IU; iu++) {
      const u = iu / IU;
      const lead = armCurve.getPoint(u);
      const trail = new THREE.Vector3(
        s * span * (0.04 + u * 0.32),
        0.02 * Math.sin(u * Math.PI),
        -chord * (0.62 - u * 0.12) + Math.sin(u * Math.PI) * chord * 0.14 // concave scallop!
      );
      for (let iv = 0; iv <= IV; iv++) {
        const v = iv / IV;
        const p = new THREE.Vector3().lerpVectors(lead, trail, v);
        p.y += Math.sin(v * Math.PI) * 0.045; // aerodynamic airfoil camber!
        innerPos.push(p.x, p.y, p.z);
        innerUv.push(u * 0.4, v);
      }
    }
    for (let iu = 0; iu < IU; iu++) {
      for (let iv = 0; iv < IV; iv++) {
        const a = iu * (IV + 1) + iv, b = (iu + 1) * (IV + 1) + iv;
        innerIdx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const innerGeo = new THREE.BufferGeometry();
    innerGeo.setAttribute("position", new THREE.Float32BufferAttribute(innerPos, 3));
    innerGeo.setAttribute("uv", new THREE.Float32BufferAttribute(innerUv, 2));
    innerGeo.setIndex(innerIdx);
    innerGeo.computeVertexNormals();
    shoulder.add(new THREE.Mesh(innerGeo, matMembrane));

    // Outer articulated wrist joint (4 radiating dragon wing fingers + scalloped webbing!)
    const wrist = new THREE.Group();
    wrist.position.set(wristX, 0.11, wristZ);
    shoulder.add(wrist);

    // Wing thumb claw at wrist apex
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.13, 6), matBone);
    claw.rotation.x = Math.PI * 0.42;
    claw.rotation.z = -s * 0.3;
    claw.position.set(s * 0.02, 0.02, 0.07);
    wrist.add(claw);

    const outerSpan = span * 0.64;
    const fingerTips = [
      new THREE.Vector3(s * outerSpan * 1.04, -0.02, -chord * 0.14), // primary leading finger
      new THREE.Vector3(s * outerSpan * 0.86, -0.05, -chord * 0.56), // finger 2
      new THREE.Vector3(s * outerSpan * 0.56, -0.06, -chord * 0.84), // finger 3
      new THREE.Vector3(0, -0.08, -chord * 0.72),                    // inner finger 4 (matches inner membrane trailing edge!)
    ];

    const fingerCurves = fingerTips.map((tip, idx) => {
      const mid = new THREE.Vector3(
        tip.x * 0.54,
        0.055 - idx * 0.015,
        tip.z * 0.36 + 0.05 * chord
      );
      const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), mid, tip]);
      if (idx < 3) {
        wrist.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.024 - idx * 0.004, 6, false), matBone));
      }
      return c;
    });

    // Parametric scalloped bat-wing membrane webbing between each adjacent finger pair!
    const wPos = [], wUv = [], wIdx = [];
    let vertOffset = 0;
    const SegR = 9, SegW = 6;
    for (let f = 0; f < 3; f++) {
      const cA = fingerCurves[f];
      const cB = fingerCurves[f + 1];
      for (let ir = 0; ir <= SegR; ir++) {
        const r = ir / SegR; // 0 at wrist -> 1 at scalloped trailing edge
        const pA = cA.getPoint(r);
        const pB = cB.getPoint(r);
        for (let iw = 0; iw <= SegW; iw++) {
          const w = iw / SegW;
          const p = new THREE.Vector3().lerpVectors(pA, pB, w);
          // Concave bat-wing scallop pull-in at the trailing edge (r -> 1) + billow camber!
          const scallop = Math.sin(w * Math.PI) * Math.pow(r, 1.8);
          p.x -= s * scallop * outerSpan * 0.07;
          p.z += scallop * chord * 0.13;
          p.y += Math.sin(w * Math.PI) * Math.sin(r * Math.PI) * 0.045;
          wPos.push(p.x, p.y, p.z);
          wUv.push(0.4 + (f + w) * 0.2, r);
        }
      }
      for (let ir = 0; ir < SegR; ir++) {
        for (let iw = 0; iw < SegW; iw++) {
          const a = vertOffset + ir * (SegW + 1) + iw;
          const b = vertOffset + (ir + 1) * (SegW + 1) + iw;
          wIdx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      vertOffset += (SegR + 1) * (SegW + 1);
    }
    const outerGeo = new THREE.BufferGeometry();
    outerGeo.setAttribute("position", new THREE.Float32BufferAttribute(wPos, 3));
    outerGeo.setAttribute("uv", new THREE.Float32BufferAttribute(wUv, 2));
    outerGeo.setIndex(wIdx);
    outerGeo.computeVertexNormals();
    wrist.add(new THREE.Mesh(outerGeo, matMembrane));

    return { shoulder, wrist, side };
  }

  // Smooth jointed limb helper for dragons, stags & tortoises
  function buildLoftedLimb(pts, rTop, rBot, mat) {
    const stations = sampleCreatureStations(
      pts,
      [
        [0.0, rTop, rTop * 1.15, 0],
        [0.45, rTop * 0.72, rTop * 0.78, 0],
        [0.85, rBot, rBot, 0],
        [1.0, rBot * 1.25, rBot * 0.85, 0],
      ],
      12
    );
    return new THREE.Mesh(buildLoftedSpineGeometry(stations, 10), mat);
  }

  // ------------------------------------------------------------------------
  // Master Sculpted 3D Creature Constructor (All 6 Distinct Archetypes!)
  // ------------------------------------------------------------------------
  function buildCreatureMesh(c) {
    const root = new THREE.Group();
    root.userData.creatureId = c.id;
    const parts = { wings: [], spineGeo: null, tentacles: [], willowStrands: [] };

    const mBody = createSkinMaterial(c);
    const mHorn = new THREE.MeshStandardMaterial({
      color: c.colors.accent,
      roughness: 0.22,
      metalness: 0.45,
      emissive: c.colors.secondary,
      emissiveIntensity: 0.25,
    });
    const mWing = createSkinMaterial(c, {
      isWing: true,
      doubleSide: true,
      transparent: true,
      opacity: 0.91,
      roughness: 0.26,
      emissiveIntensity: 0.32,
    });
    const mEye = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mEyeGlow = new THREE.MeshBasicMaterial({ color: c.colors.glow });

    function placeSlitEyes(parent, x, y, z, s) {
      [-1, 1].forEach((side) => {
        const eg = new THREE.Mesh(new THREE.SphereGeometry(0.042 * s, 10, 10), mEyeGlow);
        eg.scale.set(0.7, 0.55, 1.35);
        eg.position.set(side * x, y, z);
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.024 * s, 8, 8), mEye);
        core.position.set(side * 0.012 * s, 0, 0.015 * s);
        eg.add(core);
        parent.add(eg);
      });
    }

    if (c.archetype === "dragon") {
      // === ARCHETYPE 1: VALYRIAN / ELDER WYVERN DRAGON (Nebulion, Miragynx, Ignisaur) ===
      const isLandPose = c.mode === "land";
      const spinePts = isLandPose
        ? [
            new THREE.Vector3(0, 0.74, 1.06),  // snout tip
            new THREE.Vector3(0, 0.80, 0.80),  // brow/skull
            new THREE.Vector3(0, 0.62, 0.52),  // arched S-neck
            new THREE.Vector3(0, 0.40, 0.22),  // muscular chest
            new THREE.Vector3(0, 0.32, -0.22), // haunches
            new THREE.Vector3(0, 0.16, -0.78), // mid tail
            new THREE.Vector3(0.18, 0.08, -1.35),
            new THREE.Vector3(-0.12, 0.14, -1.92),
          ]
        : [
            new THREE.Vector3(0, 0.34, 1.12),  // aerodynamic snout tip
            new THREE.Vector3(0, 0.38, 0.84),  // horned skull
            new THREE.Vector3(0, 0.24, 0.48),  // sinuous neck
            new THREE.Vector3(0, 0.14, 0.08),  // deep keeled flight chest
            new THREE.Vector3(0, 0.10, -0.38), // sleek waist
            new THREE.Vector3(0, 0.06, -0.95), // whip tail
            new THREE.Vector3(0, 0.03, -1.55),
            new THREE.Vector3(0, 0.02, -2.15),
          ];

      const stations = sampleCreatureStations(
        spinePts,
        [
          [0.00, 0.035, 0.030, 0.1], // tapered snout
          [0.09, 0.135, 0.115, 0.35], // sculpted skull & jaw
          [0.15, 0.095, 0.105, 0.45], // throat constriction
          [0.29, 0.215, 0.235, 0.55], // powerful dragon chest
          [0.45, 0.155, 0.165, 0.50], // pelvis
          [0.70, 0.072, 0.082, 0.65], // tail
          [1.00, 0.014, 0.018, 0.80], // razor tail tip
        ],
        46
      );
      const bodyGeo = buildLoftedSpineGeometry(stations, 18);
      parts.spineGeo = bodyGeo;
      root.add(new THREE.Mesh(bodyGeo, mBody));

      const skullP = stations[4].p;
      placeSlitEyes(root, 0.105, skullP.y + 0.02, skullP.z + 0.04, 1.0);

      // Swept Valyrian dual horns + jawline Cheek Spines
      [-1, 1].forEach((s) => {
        const hornC = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.08, skullP.y + 0.06, skullP.z - 0.02),
          new THREE.Vector3(s * 0.22, skullP.y + 0.22, skullP.z - 0.28),
          new THREE.Vector3(s * 0.27, skullP.y + 0.32, skullP.z - 0.58),
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(hornC, 12, 0.026, 6, false), mHorn));

        const jawHorn = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.10, skullP.y - 0.02, skullP.z - 0.04),
          new THREE.Vector3(s * 0.20, skullP.y + 0.02, skullP.z - 0.26),
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(jawHorn, 7, 0.015, 5, false), mHorn));
      });

      // Row of sharp curved dorsal ridge spines along neck, back & tail
      for (let i = 6; i < 38; i += 2) {
        const st = stations[i];
        const h = (1 - i / 44) * 0.14 + 0.035;
        const spine = new THREE.Mesh(new THREE.ConeGeometry(h * 0.22, h, 4), mHorn);
        spine.position.set(st.p.x, st.p.y + st.ry * 1.18, st.p.z);
        spine.rotation.x = -0.52;
        root.add(spine);
      }

      // Spade-shaped draconic tail-blade vane
      const tipP = stations[stations.length - 1].p;
      const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), mWing);
      tailBlade.scale.set(1.2, 0.14, 1.0);
      tailBlade.rotation.x = -Math.PI / 2;
      tailBlade.position.copy(tipP);
      root.add(tailBlade);

      // Muscular taloned hind legs
      const hipP = stations[19].p;
      [-1, 1].forEach((s) => {
        const legPts = isLandPose
          ? [
              new THREE.Vector3(s * 0.13, hipP.y, hipP.z),
              new THREE.Vector3(s * 0.25, hipP.y - 0.16, hipP.z + 0.1),
              new THREE.Vector3(s * 0.22, 0.06, hipP.z - 0.08),
              new THREE.Vector3(s * 0.24, 0.0, hipP.z + 0.08),
            ]
          : [
              new THREE.Vector3(s * 0.12, hipP.y - 0.03, hipP.z),
              new THREE.Vector3(s * 0.18, hipP.y - 0.14, hipP.z - 0.18),
              new THREE.Vector3(s * 0.15, hipP.y - 0.18, hipP.z - 0.42),
            ];
        root.add(buildLoftedLimb(legPts, 0.085, 0.032, mBody));
      });
      if (isLandPose) {
        const chP = stations[13].p;
        [-1, 1].forEach((s) => {
          root.add(
            buildLoftedLimb(
              [
                new THREE.Vector3(s * 0.15, chP.y - 0.04, chP.z),
                new THREE.Vector3(s * 0.24, 0.16, chP.z + 0.12),
                new THREE.Vector3(s * 0.22, 0.0, chP.z + 0.22),
              ],
              0.08,
              0.034,
              mBody
            )
          );
        });
      }

      // Massive 2-joint scalloped dragon wings!
      const shP = stations[13].p;
      [-1, 1].forEach((s) => {
        const wing = buildArticulatedDragonWing(s, isLandPose ? 1.55 : 2.05, isLandPose ? 0.95 : 1.18, mBody, mWing);
        wing.shoulder.position.set(s * 0.15, shP.y + 0.09, shP.z + 0.04);
        if (isLandPose) {
          wing.shoulder.rotation.z = s * 0.52;
          wing.shoulder.rotation.y = -s * 0.38;
          wing.wrist.rotation.z = -s * 0.65;
        }
        root.add(wing.shoulder);
        parts.wings.push(wing);
      });
    } else if (c.archetype === "ikran") {
      // === ARCHETYPE 2: FOUR-WINGED PANDORA IKRAN / BANSHEE (Veloceon, Vintalis) ===
      const spinePts = [
        new THREE.Vector3(0, 0.22, 1.15),
        new THREE.Vector3(0, 0.26, 0.82),
        new THREE.Vector3(0, 0.18, 0.44),
        new THREE.Vector3(0, 0.14, 0.05),
        new THREE.Vector3(0, 0.10, -0.45),
        new THREE.Vector3(0, 0.06, -1.15),
        new THREE.Vector3(0, 0.04, -1.85),
      ];
      const stations = sampleCreatureStations(
        spinePts,
        [
          [0.00, 0.025, 0.032, 0.4],
          [0.11, 0.115, 0.105, 0.6],
          [0.22, 0.080, 0.085, 0.3],
          [0.36, 0.175, 0.175, 0.4],
          [0.56, 0.110, 0.105, 0.3],
          [1.00, 0.015, 0.018, 0.5],
        ],
        40
      );
      const bodyGeo = buildLoftedSpineGeometry(stations, 16);
      parts.spineGeo = bodyGeo;
      root.add(new THREE.Mesh(bodyGeo, mBody));
      placeSlitEyes(root, 0.09, 0.27, 0.88, 0.95);

      // Sweeping aerodynamic Ikran head-crest & chin keel
      const crestShape = new THREE.Shape();
      crestShape.moveTo(0, 0);
      crestShape.bezierCurveTo(0.15, 0.22, 0.48, 0.32, 0.68, 0.16);
      crestShape.bezierCurveTo(0.45, 0.08, 0.26, 0.02, 0, -0.04);
      const crestGeo = new THREE.ShapeGeometry(crestShape, 10);
      crestGeo.rotateY(Math.PI / 2);
      const crest = new THREE.Mesh(crestGeo, mWing);
      crest.position.set(0, 0.30, 0.85);
      root.add(crest);

      // Quadruple scalloped membrane wings (large forewings + sleek hindwings!)
      [-1, 1].forEach((s) => {
        const fore = buildArticulatedDragonWing(s, 1.95, 1.02, mBody, mWing);
        fore.shoulder.position.set(s * 0.13, 0.19, 0.14);
        root.add(fore.shoulder);
        parts.wings.push(fore);

        const hind = buildArticulatedDragonWing(s, 1.12, 0.64, mBody, mWing);
        hind.shoulder.position.set(s * 0.10, 0.13, -0.34);
        hind.isHind = true;
        root.add(hind.shoulder);
        parts.wings.push(hind);

        // Twin forked tail streamers
        const vane = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.72), mWing);
        vane.rotation.x = -Math.PI / 2;
        vane.rotation.z = s * 0.26;
        vane.position.set(s * 0.11, 0.04, -1.95);
        root.add(vane);
      });
    } else if (c.archetype === "serpent") {
      // === ARCHETYPE 3: CONTINUOUS SINUOUS SEA-DRAGON / SAND-WYRM (Dunewyrm, Oasiray) ===
      const spinePts = [];
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        spinePts.push(
          new THREE.Vector3(
            Math.sin(t * Math.PI * 2.2) * 0.28,
            0.22 + Math.sin(t * Math.PI * 1.5) * 0.12,
            1.15 - t * 2.55
          )
        );
      }
      const stations = sampleCreatureStations(
        spinePts,
        [
          [0.00, 0.040, 0.036, 0.2],
          [0.07, 0.165, 0.145, 0.4],
          [0.14, 0.125, 0.135, 0.5],
          [0.32, 0.195, 0.205, 0.75],
          [0.72, 0.105, 0.115, 0.75],
          [1.00, 0.016, 0.022, 0.9],
        ],
        56
      );
      const bodyGeo = buildLoftedSpineGeometry(stations, 18);
      parts.spineGeo = bodyGeo;
      parts.isSerpent = true;
      root.add(new THREE.Mesh(bodyGeo, mBody));

      const sk = stations[4].p;
      placeSlitEyes(root, 0.125, sk.y + 0.03, sk.z + 0.06, 1.05);
      [-1, 1].forEach((s) => {
        const hc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sk.x + s * 0.1, sk.y + 0.08, sk.z),
          new THREE.Vector3(sk.x + s * 0.28, sk.y + 0.26, sk.z - 0.28),
          new THREE.Vector3(sk.x + s * 0.34, sk.y + 0.34, sk.z - 0.62),
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(hc, 12, 0.025, 6, false), mHorn));
      });

      // Continuous translucent dorsal sail-fin running along spine
      const sailPos = [], sailUv = [], sailIdx = [];
      for (let i = 5; i < 50; i++) {
        const st = stations[i];
        const u = (i - 5) / 44;
        const h = Math.sin(u * Math.PI) * 0.24 * (0.75 + 0.25 * Math.sin(u * 26));
        sailPos.push(st.p.x, st.p.y + st.ry * 0.95, st.p.z);
        sailPos.push(st.p.x, st.p.y + st.ry * 0.95 + h, st.p.z - 0.06);
        sailUv.push(u, 0, u, 1);
      }
      for (let i = 0; i < 44; i++) {
        const a = i * 2;
        sailIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const sailGeo = new THREE.BufferGeometry();
      sailGeo.setAttribute("position", new THREE.Float32BufferAttribute(sailPos, 3));
      sailGeo.setAttribute("uv", new THREE.Float32BufferAttribute(sailUv, 2));
      sailGeo.setIndex(sailIdx);
      sailGeo.computeVertexNormals();
      root.add(new THREE.Mesh(sailGeo, mWing));
    } else if (c.archetype === "manta") {
      // === ARCHETYPE 4: HYDROFOIL BIOLUMINESCENT SEA-MANTA (Corallume, Voltaria) ===
      const stations = sampleCreatureStations(
        [
          new THREE.Vector3(0, 0.05, 0.85),
          new THREE.Vector3(0, 0.08, 0.35),
          new THREE.Vector3(0, 0.06, -0.25),
          new THREE.Vector3(0, 0.03, -0.85),
          new THREE.Vector3(0, 0.01, -1.85),
        ],
        [
          [0.00, 0.16, 0.045, 0.1],
          [0.24, 0.32, 0.115, 0.3],
          [0.52, 0.14, 0.075, 0.3],
          [1.00, 0.012, 0.014, 0.4],
        ],
        36
      );
      const bodyGeo = buildLoftedSpineGeometry(stations, 16);
      parts.spineGeo = bodyGeo;
      root.add(new THREE.Mesh(bodyGeo, mBody));
      placeSlitEyes(root, 0.22, 0.09, 0.56, 0.95);

      // Cephalic manta horns
      [-1, 1].forEach((s) => {
        const cf = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.16, 0.05, 0.72),
          new THREE.Vector3(s * 0.25, 0.07, 1.02),
          new THREE.Vector3(s * 0.15, 0.05, 1.20),
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(cf, 9, 0.028, 6, false), mBody));

        const wing = buildArticulatedDragonWing(s, 1.65, 1.15, mBody, mWing);
        wing.shoulder.position.set(s * 0.16, 0.07, 0.22);
        root.add(wing.shoulder);
        parts.wings.push(wing);
      });
    } else if (c.archetype === "stag") {
      // === ARCHETYPE 5: NOBLE RIVENDELL FOREST SPIRIT STAG (Fynbosyr) ===
      const stations = sampleCreatureStations(
        [
          new THREE.Vector3(0, 1.24, 0.96), // muzzle
          new THREE.Vector3(0, 1.32, 0.72), // brow
          new THREE.Vector3(0, 1.04, 0.54), // graceful arched neck
          new THREE.Vector3(0, 0.74, 0.36), // deep stag chest
          new THREE.Vector3(0, 0.72, -0.05), // back
          new THREE.Vector3(0, 0.74, -0.44), // croup
          new THREE.Vector3(0, 0.62, -0.62), // tail
        ],
        [
          [0.00, 0.038, 0.042, 0.0],
          [0.14, 0.095, 0.105, 0.1],
          [0.30, 0.092, 0.115, 0.15],
          [0.48, 0.205, 0.245, 0.15],
          [0.72, 0.175, 0.205, 0.1],
          [0.90, 0.165, 0.195, 0.1],
          [1.00, 0.025, 0.030, 0.0],
        ],
        34
      );
      root.add(new THREE.Mesh(buildLoftedSpineGeometry(stations, 16), mBody));
      placeSlitEyes(root, 0.085, 1.31, 0.77, 0.85);

      // 4 Slender Anatomical Cervid Legs
      [-1, 1].forEach((s) => {
        // Forelegs
        root.add(
          buildLoftedLimb(
            [
              new THREE.Vector3(s * 0.14, 0.68, 0.32),
              new THREE.Vector3(s * 0.15, 0.36, 0.30),
              new THREE.Vector3(s * 0.14, 0.0, 0.33),
            ],
            0.072,
            0.026,
            mBody
          )
        );
        // Hindlegs with hock angle
        root.add(
          buildLoftedLimb(
            [
              new THREE.Vector3(s * 0.14, 0.68, -0.38),
              new THREE.Vector3(s * 0.15, 0.36, -0.50),
              new THREE.Vector3(s * 0.14, 0.0, -0.42),
            ],
            0.082,
            0.026,
            mBody
          )
        );
        // Sweeping ears
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 6), mBody);
        ear.position.set(s * 0.12, 1.38, 0.66);
        ear.rotation.z = -s * 0.65;
        ear.rotation.x = -0.3;
        root.add(ear);

        // Majestic 4-Tine Branching Crystal Antlers + Glowing Protea Blossoms!
        const beam = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.06, 1.36, 0.68),
          new THREE.Vector3(s * 0.28, 1.62, 0.52),
          new THREE.Vector3(s * 0.46, 1.94, 0.34),
          new THREE.Vector3(s * 0.38, 2.22, 0.46),
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(beam, 16, 0.024, 6, false), mHorn));
        [
          [0.35, s * 0.24, 1.78, 0.72],
          [0.62, s * 0.56, 2.08, 0.52],
          [0.82, s * 0.52, 2.28, 0.24],
        ].forEach(([f, tx, ty, tz]) => {
          const base = beam.getPoint(f);
          const tineC = new THREE.CatmullRomCurve3([base, new THREE.Vector3(tx, ty, tz)]);
          root.add(new THREE.Mesh(new THREE.TubeGeometry(tineC, 8, 0.015, 5, false), mHorn));
          const bud = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 1), mWing);
          bud.position.set(tx, ty, tz);
          root.add(bud);
        });
      });
    } else if (c.archetype === "tortoise") {
      // === ARCHETYPE 6: ANCIENT CRAG-SHELL TORTOISE WITH SPIRIT WILLOW (Solfond) ===
      // Sculpted craggy geological rock-and-jade carapace dome!
      const shellGeo = new THREE.SphereGeometry(0.74, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55);
      const sp = shellGeo.attributes.position;
      for (let i = 0; i < sp.count; i++) {
        const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i);
        const hexPlate = 1.0 + 0.06 * Math.sin(x * 9.0) * Math.cos(z * 9.0) + 0.03 * Math.cos(y * 14.0);
        sp.setXYZ(i, x * 1.04 * hexPlate, y * 0.78 * hexPlate + 0.18, z * 1.22 * hexPlate);
      }
      shellGeo.computeVertexNormals();
      const mShell = createSkinMaterial(c, { roughness: 0.68, metalness: 0.12, emissiveIntensity: 0.02 });
      root.add(new THREE.Mesh(shellGeo, mShell));

      // Seamless lofted ancient turtle neck, head & tail
      const neckMesh = new THREE.Mesh(
        buildLoftedSpineGeometry(
          sampleCreatureStations(
            [
              new THREE.Vector3(0, 0.42, 1.25),
              new THREE.Vector3(0, 0.45, 1.04),
              new THREE.Vector3(0, 0.32, 0.80),
              new THREE.Vector3(0, 0.24, -0.92),
              new THREE.Vector3(0, 0.16, -1.24),
            ],
            [
              [0.00, 0.065, 0.055, 0.1],
              [0.14, 0.135, 0.120, 0.2],
              [0.30, 0.110, 0.105, 0.1],
              [0.85, 0.095, 0.085, 0.2],
              [1.00, 0.020, 0.020, 0.3],
            ],
            24
          ),
          14
        ),
        mBody
      );
      root.add(neckMesh);
      placeSlitEyes(root, 0.105, 0.46, 1.12, 0.95);

      // 4 Armored Pillar Legs
      [[-0.52, 0.52], [0.52, 0.52], [-0.50, -0.52], [0.50, -0.52]].forEach(([lx, lz]) => {
        root.add(
          buildLoftedLimb(
            [
              new THREE.Vector3(lx * 0.75, 0.32, lz * 0.85),
              new THREE.Vector3(lx, 0.18, lz),
              new THREE.Vector3(lx * 1.04, 0.0, lz * 1.04),
            ],
            0.135,
            0.095,
            mBody
          )
        );
      });

      // Gnarled Bonsai Avatar Tree-of-Souls Spirit Willow growing atop carapace!
      const mBark = new THREE.MeshStandardMaterial({ color: 0x23172e, roughness: 0.75, emissive: 0x14b8a6, emissiveIntensity: 0.18 });
      const mStrand = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.82 });
      for (let b = 0; b < 5; b++) {
        const ang = (b / 5) * Math.PI * 2 + 0.3;
        const bc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.72, -0.05),
          new THREE.Vector3(Math.cos(ang) * 0.12, 1.04, Math.sin(ang) * 0.12 - 0.05),
          new THREE.Vector3(Math.cos(ang) * 0.46, 1.32, Math.sin(ang) * 0.46 - 0.05),
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(bc, 12, 0.042, 6, false), mBark));
        // Cascading bioluminescent fiber-optic willow strands!
        for (let k = 0; k < 4; k++) {
          const tip = bc.getPoint(0.65 + k * 0.11);
          const sc = new THREE.CatmullRomCurve3([
            tip,
            new THREE.Vector3(tip.x * 1.08, tip.y - 0.22, tip.z * 1.08),
            new THREE.Vector3(tip.x * 1.05, tip.y - 0.48, tip.z * 1.05),
          ]);
          const strand = new THREE.Mesh(new THREE.TubeGeometry(sc, 7, 0.009, 4, false), mStrand);
          root.add(strand);
          parts.willowStrands.push(strand);
        }
      }
    } else {
      // === ARCHETYPE 7: CHAMBERED LOGARITHMIC-SPIRAL NAUTILUS KRAKEN (Nautilux) ===
      const spiralStations = [];
      for (let i = 0; i < 42; i++) {
        const t = i / 41;
        const theta = t * Math.PI * 3.2;
        const rad = 0.05 + Math.pow(t, 1.45) * 0.62;
        const tubeR = 0.025 + Math.pow(t, 1.35) * 0.28;
        const rib = 1.0 + 0.08 * Math.sin(i * 2.4);
        spiralStations.push({
          p: new THREE.Vector3(0, Math.sin(theta) * rad + 0.28, Math.cos(theta) * rad - 0.15),
          rx: tubeR * 0.76 * rib,
          ry: tubeR * rib,
          keel: 0.35,
        });
      }
      root.add(new THREE.Mesh(buildLoftedSpineGeometry(spiralStations, 16), mHorn));

      // Hooded cephalopod body emerging from shell aperture
      const mantle = new THREE.Mesh(
        buildLoftedSpineGeometry(
          sampleCreatureStations(
            [
              new THREE.Vector3(0, 0.16, 0.20),
              new THREE.Vector3(0, 0.12, 0.56),
              new THREE.Vector3(0, 0.08, 0.82),
            ],
            [
              [0.0, 0.22, 0.24, 0.1],
              [0.6, 0.20, 0.19, 0.1],
              [1.0, 0.12, 0.11, 0.0],
            ],
            14
          ),
          14
        ),
        mBody
      );
      root.add(mantle);
      placeSlitEyes(root, 0.16, 0.12, 0.66, 1.15);

      // 8 Flowing Curling Bioluminescent Kraken Tentacles
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        const piv = new THREE.Group();
        piv.position.set(Math.cos(a) * 0.11, 0.06 + Math.sin(a) * 0.09, 0.78);
        const tentMesh = buildLoftedLimb(
          [
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(Math.cos(a) * 0.14, Math.sin(a) * 0.12 - 0.06, 0.42),
            new THREE.Vector3(Math.cos(a) * 0.24, Math.sin(a) * 0.18 - 0.14, 0.88),
            new THREE.Vector3(Math.cos(a) * 0.12, Math.sin(a) * 0.08 - 0.05, 1.28),
          ],
          0.045,
          0.008,
          t % 2 ? mWing : mBody
        );
        piv.add(tentMesh);
        root.add(piv);
        parts.tentacles.push({ piv, phase: t * 0.8 });
      }
    }

    root.userData.parts = parts;
    return root;
  }

  // ------------------------------------------------------------------------
  // Fluid Organic Creature Kinematics (2-Joint Wing Phase-Lag + Spine Wave!)
  // ------------------------------------------------------------------------
  function animateCreature(mesh, c, t, basePos, inCardStage) {
    const parts = mesh.userData.parts;
    if (!parts) return;

    if (!inCardStage) {
      if (c.mode === "fly") {
        const ox = Math.sin(t * 0.65) * 0.042;
        const oz = Math.sin(t * 1.3) * 0.024;
        const oy = Math.sin(t * 1.9) * 0.015;
        mesh.position.set(basePos.x + ox, basePos.y + oy, basePos.z + oz);
        mesh.rotation.y = Math.atan2(Math.cos(t * 0.65) * 0.042, Math.cos(t * 1.3) * 0.048);
        mesh.rotation.z = -Math.sin(t * 0.65) * 0.22;
      } else if (c.mode === "swim") {
        const ox = Math.cos(t * 0.55) * 0.034;
        const oz = Math.sin(t * 0.55) * 0.034;
        mesh.position.set(basePos.x + ox, basePos.y + Math.sin(t * 2.0) * 0.006, basePos.z + oz);
        mesh.rotation.y = -t * 0.55;
      } else {
        mesh.position.set(basePos.x, basePos.y + Math.sin(t * 1.8) * 0.004, basePos.z);
        mesh.rotation.y = Math.sin(t * 0.5) * 0.35;
      }
    }

    // 2-Joint phase-lagged dragon/ikran/manta wing kinematics!
    if (parts.wings.length > 0 && c.mode !== "land") {
      const freq = c.mode === "swim" ? 2.8 : 4.6;
      const amp = c.mode === "swim" ? 0.32 : 0.48;
      parts.wings.forEach((w) => {
        const ph = t * freq - (w.isHind ? 0.65 : 0.0);
        w.shoulder.rotation.z = w.side * (0.08 + Math.sin(ph) * amp);
        w.wrist.rotation.z = w.side * Math.sin(ph - 0.92) * (amp * 0.82);
      });
    } else if (parts.wings.length > 0 && c.mode === "land") {
      // Subtle proud breathing wing-mantle flex for perched Ignisaur
      parts.wings.forEach((w) => {
        w.shoulder.rotation.z = w.side * (0.48 + Math.sin(t * 1.8) * 0.07);
      });
    }

    // Seamless vertex-level spine undulation for swimming serpents & flying tails!
    if (parts.spineGeo && parts.spineGeo.userData.restPos && (parts.isSerpent || c.mode !== "land")) {
      const rest = parts.spineGeo.userData.restPos;
      const pos = parts.spineGeo.attributes.position;
      const uv = parts.spineGeo.attributes.uv;
      const amp = parts.isSerpent ? 0.14 : 0.08;
      for (let i = 0; i < pos.count; i++) {
        const v = uv.getY(i); // 0 at head -> 1 at tail tip
        const mask = parts.isSerpent ? Math.pow(v, 0.75) : Math.max(0, (v - 0.42) / 0.58);
        const wave = Math.sin(t * 4.2 - v * 7.5) * amp * mask;
        pos.setX(i, rest[i * 3] + wave);
      }
      pos.needsUpdate = true;
    }

    parts.tentacles.forEach((tn) => {
      tn.piv.rotation.x = Math.sin(t * 3.0 + tn.phase) * 0.18;
      tn.piv.rotation.y = Math.cos(t * 2.4 + tn.phase) * 0.16;
    });
    parts.willowStrands.forEach((st, idx) => {
      st.rotation.z = Math.sin(t * 2.1 + idx) * 0.06;
    });
  }

  // ------------------------------------------------------------------------
  // REAL-DATA-DRIVEN LIVING FANTASY FORESTS & ATMOSPHERE (Zero Cheap Cones!)
  // ------------------------------------------------------------------------
  function buildFantasyWorldProps(bundle) {
    const group = new THREE.Group();
    const region = bundle.viewDef.group; // 'seychelles' | 'cape' | 'dubai'

    // Sample real satellite vegetation/land pixels + DEM to place 1,400 instanced 3D enchanted trees!
    const sw = 128, sh = 128;
    const cnv = document.createElement("canvas");
    cnv.width = sw; cnv.height = sh;
    const sctx = cnv.getContext("2d");
    if (bundle.satImg && bundle.satImg.naturalWidth > 0) {
      sctx.drawImage(bundle.satImg, 0, 0, sw, sh);
    }
    const imgData = sctx.getImageData(0, 0, sw, sh).data;
    const demW = bundle.meta.demW, demH = bundle.meta.demH;
    const [lonMin, latMin, lonMax, latMax] = bundle.meta.bounds;

    const treeCoords = [];
    // Sample strictly real vegetated groves at delicate miniature scale so terrain relief shines!
    for (let i = 0; i < 4500 && treeCoords.length < 950; i++) {
      const u = ((i * 0.61803398875) % 1 + 1) % 1;
      const v = i / 4500;
      if (u < 0.03 || u > 0.97 || v < 0.03 || v > 0.97) continue;

      const dc = Math.round(u * (demW - 1));
      const dr = Math.round(v * (demH - 1));
      const dm = bundle.demDm[dr * demW + dc];
      if (dm <= 16) continue;

      const px = Math.min(sw - 1, Math.floor(u * sw));
      const py = Math.min(sh - 1, Math.floor(v * sh));
      const pi = (py * sw + px) * 4;
      const r = imgData[pi], g = imgData[pi + 1], b = imgData[pi + 2];

      let keep = false;
      if (region === "seychelles") {
        keep = g > r * 1.06 && g > b * 1.08 && g > 32 && dm < 5200;
      } else if (region === "cape") {
        keep = g > r * 1.04 && g > b * 1.06 && g > 30 && dm < 4200;
      } else {
        // Dubai: strictly real green oasis parks & palm gardens only!
        keep = g > r * 1.05 && g > b * 1.08 && g > 38;
      }
      if (!keep) continue;

      const lon = lonMin + u * (lonMax - lonMin);
      const lat = latMax - v * (latMax - latMin);
      const wp = bundle.geoToWorld(lon, lat, 0);
      const scale = 0.55 + ((i * 73) % 100) / 140;
      treeCoords.push({ wp, scale, seed: (i % 100) / 100 });
    }

    if (treeCoords.length > 0) {
      let crownGeo;
      if (region === "cape") {
        crownGeo = new THREE.ConeGeometry(0.0026, 0.009, 5);
        crownGeo.translate(0, 0.0045, 0);
      } else {
        // Organic low rainforest / oasis canopy cluster (never spiky cones on tropical islands or desert!)
        crownGeo = new THREE.DodecahedronGeometry(0.0034, 0);
        crownGeo.scale(1.15, 0.62, 1.15);
        crownGeo.translate(0, 0.002, 0);
      }

      const crownMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.04,
        emissive: region === "seychelles" ? 0x032220 : region === "cape" ? 0x16220e : 0x041e1d,
        emissiveIntensity: 0.16,
      });

      const instMesh = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
      const dummy = new THREE.Object3D();
      const col = new THREE.Color();

      treeCoords.forEach((tc, idx) => {
        dummy.position.set(tc.wp.x, tc.wp.y, tc.wp.z);
        const s = region === "dubai" ? tc.scale * 0.72 : tc.scale;
        dummy.scale.set(s, s * (0.85 + tc.seed * 0.5), s);
        dummy.rotation.y = tc.seed * Math.PI * 2;
        dummy.updateMatrix();
        instMesh.setMatrixAt(idx, dummy.matrix);

        if (region === "seychelles") {
          col.setHSL(0.44 + tc.seed * 0.10, 0.75, 0.08 + tc.seed * 0.07);
        } else if (region === "cape") {
          col.setHSL(tc.seed > 0.72 ? 0.10 : 0.35, 0.72, 0.13 + tc.seed * 0.09);
        } else {
          col.setHSL(0.46, 0.68, 0.09 + tc.seed * 0.06);
        }
        instMesh.setColorAt(idx, col);
      });
      instMesh.instanceMatrix.needsUpdate = true;
      if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
      group.add(instMesh);
    }

    // 480 Delicate Pinpoint Fireflies / Golden Embers / Woodsprite Sparks (subtle, razor-crisp!)
    const count = 480;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const pal =
      region === "seychelles"
        ? [new THREE.Color(0x22f5d8), new THREE.Color(0xa855f7), new THREE.Color(0x67e8f9)]
        : region === "cape"
        ? [new THREE.Color(0xfde047), new THREE.Color(0xfbbf24), new THREE.Color(0x86efac)]
        : [new THREE.Color(0xf59e0b), new THREE.Color(0x2dd4bf), new THREE.Color(0xe879f9)];

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 1.36;
      positions[i * 3 + 1] = 0.01 + Math.random() * 0.30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.36;
      const c = pal[i % pal.length];
      colors[i * 3 + 0] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const sporeGeo = new THREE.BufferGeometry();
    sporeGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    sporeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    sporeGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const sporeUniforms = { uTime: { value: 0 }, uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) } };
    const sporeMat = new THREE.ShaderMaterial({
      uniforms: sporeUniforms,
      vertexShader: `
        attribute float aPhase;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform float uDpr;
        void main() {
          vColor = color;
          vec3 p = position;
          p.y = mod(p.y + uTime * 0.018 + aPhase * 0.04, 0.32) + 0.012;
          p.x += sin(uTime * 0.55 + aPhase * 3.0) * 0.018;
          p.z += cos(uTime * 0.48 + aPhase * 2.5) * 0.018;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 2.8 + aPhase * 6.0), 2.0);
          vAlpha = tw * smoothstep(0.012, 0.05, p.y) * smoothstep(0.33, 0.22, p.y);
          gl_PointSize = clamp((6.5 * uDpr) / max(0.35, -mv.z), 1.5, 7.5);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          if (d > 0.5) discard;
          float core = exp(-d * d * 22.0);
          gl_FragColor = vec4(vColor * (1.3 + core), core * vAlpha * 0.88);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });
    group.add(new THREE.Points(sporeGeo, sporeMat));

    return {
      group,
      update(t) {
        sporeUniforms.uTime.value = t;
      },
    };
  }

  // ------------------------------------------------------------------------
  // Bespoke Illustrated Fantasy Matte-Painting Portrait Generator (2D Canvas)
  // ------------------------------------------------------------------------
  function paintCreatureBackdrop(canvas, creature) {
    if (!canvas) return;
    const el = ELEMENTS[creature.element];
    const w = (canvas.width = 560);
    const h = (canvas.height = 340);
    const ctx = canvas.getContext("2d");

    // Atmospheric twilight sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, el.skyTop);
    sky.addColorStop(0.65, el.skyBot);
    sky.addColorStop(1, "#050814");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Glowing celestial moon / astral sun halo
    const mx = w * 0.76, my = h * 0.28;
    const moonGlow = ctx.createRadialGradient(mx, my, 6, mx, my, 120);
    moonGlow.addColorStop(0, "rgba(255,255,255,0.92)");
    moonGlow.addColorStop(0.22, el.color + "88");
    moonGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, w, h);

    // Pinpoint stars
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 45; i++) {
      const sx = ((i * 137.5) % w);
      const sy = ((i * 79.3) % (h * 0.58));
      ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1.2, (i % 3 === 0) ? 2 : 1.2);
    }

    // Layered misty mountain / cliff / dune / reef silhouettes
    const layers = [
      { yBase: h * 0.62, amp: 42, freq: 0.011, alpha: "44", col: el.color },
      { yBase: h * 0.74, amp: 28, freq: 0.017, alpha: "aa", col: "#0b132b" },
      { yBase: h * 0.86, amp: 16, freq: 0.025, alpha: "ff", col: "#040712" },
    ];
    const seed = creature.id.charCodeAt(0) * 0.7;
    layers.forEach((L, li) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const y =
          L.yBase -
          Math.abs(Math.sin(x * L.freq + seed + li)) * L.amp -
          Math.sin(x * L.freq * 2.3 - seed) * (L.amp * 0.35);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = L.col.length === 7 ? L.col + (L.alpha === "ff" ? "" : L.alpha) : L.col;
      ctx.fill();
    });
  }

  // ------------------------------------------------------------------------
  // Creature Hunt Persistence (localStorage)
  // ------------------------------------------------------------------------
  function loadFoundSet() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return new Set(JSON.parse(raw));
    } catch (_) {}
    return new Set();
  }
  function saveFoundSet(set) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set))); } catch (_) {}
  }
  const foundSet = loadFoundSet();
  function markFound(id) {
    const isNew = !foundSet.has(id);
    if (isNew) { foundSet.add(id); saveFoundSet(foundSet); }
    return isNew;
  }

  // ------------------------------------------------------------------------
  // Trading Card 3D Preview Stage (ONE reused WebGLRenderer, disposed on close)
  // ------------------------------------------------------------------------
  let cardRenderer = null;
  let cardScene = null;
  let cardCamera = null;
  let cardMesh = null;
  let cardAnimId = 0;
  let cardUserRotY = 0.58;
  let cardDragging = false;
  let cardDragX = 0;

  function disposeObject3D(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    });
  }

  function destroyCardPreview() {
    if (cardAnimId) { cancelAnimationFrame(cardAnimId); cardAnimId = 0; }
    if (cardMesh && cardScene) {
      cardScene.remove(cardMesh);
      disposeObject3D(cardMesh);
      cardMesh = null;
    }
    if (cardRenderer) {
      try {
        cardRenderer.dispose();
        if (typeof cardRenderer.forceContextLoss === "function") cardRenderer.forceContextLoss();
      } catch (_) {}
      if (cardRenderer.domElement && cardRenderer.domElement.parentNode) {
        cardRenderer.domElement.parentNode.removeChild(cardRenderer.domElement);
      }
      cardRenderer = null;
    }
    cardScene = null;
    cardCamera = null;
  }

  function mountCardPreview(container, creature) {
    // Paint bespoke illustrated portrait backdrop first!
    const bgCanvas = document.getElementById("tc-portrait-canvas");
    if (bgCanvas) paintCreatureBackdrop(bgCanvas, creature);

    if (cardMesh && cardScene) {
      cardScene.remove(cardMesh);
      disposeObject3D(cardMesh);
      cardMesh = null;
    }
    cardUserRotY = 0.62;

    if (!window.THREE) return;
    if (!cardRenderer) {
      try {
        cardRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
        cardRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        cardRenderer.outputEncoding = THREE.sRGBEncoding;
        cardRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        cardRenderer.toneMappingExposure = 1.22;
      } catch (_) {
        return;
      }
      cardScene = new THREE.Scene();
      cardCamera = new THREE.PerspectiveCamera(34, 1.55, 0.1, 30);
      cardCamera.position.set(0.35, 1.35, 4.15);
      cardCamera.lookAt(0, 0.25, 0);

      cardScene.add(new THREE.HemisphereLight(0xe6f6ff, 0x12092a, 0.9));
      const key = new THREE.DirectionalLight(0xfff3d6, 1.85);
      key.position.set(3.8, 5.5, 4.5);
      cardScene.add(key);
      const rimCyan = new THREE.DirectionalLight(0x22f5d8, 1.45);
      rimCyan.position.set(-4.5, 2.4, -3.5);
      cardScene.add(rimCyan);
      const rimMag = new THREE.DirectionalLight(0xe879f9, 1.05);
      rimMag.position.set(3.5, -1.5, -3.8);
      cardScene.add(rimMag);
    }

    container.innerHTML = "";
    const w = Math.max(220, container.clientWidth || 280);
    const h = Math.max(150, container.clientHeight || 180);
    cardRenderer.setSize(w, h, false);
    cardRenderer.domElement.style.width = "100%";
    cardRenderer.domElement.style.height = "100%";
    cardRenderer.domElement.style.display = "block";
    cardCamera.aspect = w / h;
    cardCamera.updateProjectionMatrix();
    container.appendChild(cardRenderer.domElement);

    cardMesh = buildCreatureMesh(creature);
    const sc = creature.archetype === "stag" ? 0.72 : creature.archetype === "tortoise" ? 0.85 : 0.78;
    cardMesh.scale.setScalar(sc);
    cardScene.add(cardMesh);

    const basePos = new THREE.Vector3(0, 0, 0);
    const t0 = performance.now();

    function loop(now) {
      if (!cardRenderer || !cardMesh) return;
      cardAnimId = requestAnimationFrame(loop);
      if (document.hidden) return;
      const t = (now - t0) * 0.001;
      animateCreature(cardMesh, creature, t, basePos, true);
      if (!cardDragging) cardUserRotY += 0.009;
      cardMesh.rotation.y = cardUserRotY;
      const yBase = creature.archetype === "stag" ? -0.45 : creature.archetype === "tortoise" ? -0.25 : 0.1;
      cardMesh.position.set(0, yBase + Math.sin(t * 2.0) * 0.06, 0);
      cardRenderer.render(cardScene, cardCamera);
    }
    if (cardAnimId) cancelAnimationFrame(cardAnimId);
    cardAnimId = requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------------
  // Interactive Foil Tilt & Shine
  // ------------------------------------------------------------------------
  let tiltCleanup = null;

  function attachFoilTilt(cardEl, stageEl) {
    if (tiltCleanup) tiltCleanup();
    function setTilt(nx, ny) {
      cardEl.style.setProperty("--rx", (-ny * 11).toFixed(2) + "deg");
      cardEl.style.setProperty("--ry", (nx * 13).toFixed(2) + "deg");
      cardEl.style.setProperty("--gx", (50 + nx * 42).toFixed(1) + "%");
      cardEl.style.setProperty("--gy", (50 + ny * 42).toFixed(1) + "%");
      cardEl.style.setProperty("--foil-ang", (125 + nx * 55).toFixed(1) + "deg");
    }
    function onPointerMove(e) {
      if (cardDragging) {
        cardUserRotY += (e.clientX - cardDragX) * 0.016;
        cardDragX = e.clientX;
      }
      const rect = cardEl.getBoundingClientRect();
      setTilt(
        Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1)),
        Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1))
      );
    }
    function onPointerLeave() { cardDragging = false; setTilt(0, 0); }
    function onStageDown(e) { cardDragging = true; cardDragX = e.clientX; }
    function onUp() { cardDragging = false; }
    function onOrient(e) {
      if (e.gamma == null || e.beta == null) return;
      setTilt(Math.max(-1, Math.min(1, e.gamma / 26)), Math.max(-1, Math.min(1, (e.beta - 45) / 26)));
    }
    cardEl.addEventListener("pointermove", onPointerMove);
    cardEl.addEventListener("pointerleave", onPointerLeave);
    if (stageEl) stageEl.addEventListener("pointerdown", onStageDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("deviceorientation", onOrient);
    tiltCleanup = function () {
      cardEl.removeEventListener("pointermove", onPointerMove);
      cardEl.removeEventListener("pointerleave", onPointerLeave);
      if (stageEl) stageEl.removeEventListener("pointerdown", onStageDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("deviceorientation", onOrient);
    };
  }

  function renderElementPip(elId, size) {
    const el = ELEMENTS[elId] || ELEMENTS.tide;
    const px = size || 20;
    return `<span class="el-pip" style="width:${px}px;height:${px}px;background:${el.color};box-shadow:0 0 10px ${el.color}99;" title="${el.label}">${el.icon}</span>`;
  }

  function renderTradingCard(creature) {
    const el = ELEMENTS[creature.element];
    const weak = ELEMENTS[creature.weakness];
    const res = ELEMENTS[creature.resistance];
    const retreatPips = Array.from({ length: creature.retreat }, () => `<span class="retreat-dot" aria-label="Retreat energy"></span>`).join("");

    const movesHtml = creature.moves
      .map((m) => {
        const pips = m.cost.map((cid) => renderElementPip(cid, 19)).join("");
        return `
          <div class="tc-move">
            <div class="tc-move-top">
              <div class="tc-move-cost">${pips}</div>
              <div class="tc-move-name">${m.name}</div>
              <div class="tc-move-dmg">${m.dmg}</div>
            </div>
            <div class="tc-move-text">${m.text}</div>
          </div>`;
      })
      .join("");

    return `
      <div class="tc-shell" data-element="${el.id}" style="--el-color:${el.color};--el-glow:${el.glow};--el-bg:${el.bg};">
        <div class="tc-foil-sheen"></div>
        <div class="tc-inner">
          <div class="tc-header">
            <div class="tc-title-wrap">
              <span class="tc-rarity">${creature.rarity}</span>
              <h3 class="tc-name">${creature.name}</h3>
            </div>
            <div class="tc-hp-wrap">
              <span class="tc-hp-label">HP</span>
              <span class="tc-hp-val">${creature.hp}</span>
              ${renderElementPip(el.id, 27)}
            </div>
          </div>

          <div class="tc-stage-frame">
            <canvas id="tc-portrait-canvas" class="tc-portrait-canvas" aria-hidden="true"></canvas>
            <div class="tc-stage-canvas" id="tc-3d-stage" title="Drag to spin 3D figure"></div>
            <div class="tc-stage-badge">${creature.title}</div>
            <div class="tc-stage-spin-hint">3D · Drag</div>
          </div>

          <div class="tc-lore">${creature.lore}</div>
          <div class="tc-moves">${movesHtml}</div>

          <div class="tc-stats-row">
            <div class="tc-stat">
              <span>Weakness</span>
              <strong>${renderElementPip(weak.id, 16)} ${weak.label} ×2</strong>
            </div>
            <div class="tc-stat">
              <span>Resistance</span>
              <strong>${renderElementPip(res.id, 16)} −30</strong>
            </div>
            <div class="tc-stat">
              <span>Retreat</span>
              <strong class="tc-retreat">${retreatPips}</strong>
            </div>
          </div>

          <div class="tc-footer">
            <span>${creature.regionName}</span>
            <span>Holo Atlas · ${el.label}</span>
          </div>
        </div>
      </div>`;
  }

  window.HOLO_FANTASY = {
    ELEMENTS,
    CREATURES,
    buildCreatureMesh,
    animateCreature,
    buildFantasyWorldProps,
    getCreaturesForView: (viewId) => CREATURES.filter((c) => c.viewId === viewId),
    getCreatureById: (id) => CREATURES.find((c) => c.id === id),
    getFoundSet: () => foundSet,
    isFound: (id) => foundSet.has(id),
    markFound,
    getFoundCount: () => foundSet.size,
    getTotalCount: () => CREATURES.length,
    renderElementPip,
    renderTradingCard,
    mountCardPreview,
    destroyCardPreview,
    attachFoilTilt,
    detachFoilTilt() { if (tiltCleanup) tiltCleanup(); },
  };
})();
