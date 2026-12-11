/* ==========================================================================
   Holo Atlas — Tier-1 Fantasy World Engine:
   12 Sculpted Organic 3D Creatures (GoT / LOTR / Avatar Inspired),
   Floating Hallelujah Islands, Ancient Summit Beacons, 600+ Pandora Spores,
   9 Elements, Prismatic Foil Trading Cards & Creature Hunt (fantasy.js)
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
      color: "#00d2ff",
      glow: "#7ef6ff",
      bg: "linear-gradient(135deg, #052e4a 0%, #007ea8 52%, #00e5ff 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5 0"/><path d="M2 18c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5 0"/><path d="M7 8c1.8-2.4 4.2-3 6.5-1.2 1.2.9 1.6 2.2 1 3.2"/></svg>`,
    },
    abyss: {
      id: "abyss",
      label: "Abyss",
      color: "#6366f1",
      glow: "#a5b4fc",
      bg: "linear-gradient(135deg, #100d38 0%, #312e81 52%, #6366f1 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 12a1.5 1.5 0 1 0 1.5-1.5 3.5 3.5 0 0 0-3.5 3.5 5.5 5.5 0 0 0 5.5 5.5 7.5 7.5 0 0 0 6-3"/><path d="M12 4.5a7.5 7.5 0 0 0-7.5 7.5c0 4.8 4 8.5 9 8.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>`,
    },
    wild: {
      id: "wild",
      label: "Wild",
      color: "#1fe682",
      glow: "#86efac",
      bg: "linear-gradient(135deg, #053322 0%, #0d8a50 52%, #22e584 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V7"/><path d="M12 7C12 4 15.5 2.5 19 3c-.5 4-2.5 7-7 7"/><path d="M12 11C12 8 8.5 6.5 5 7c.5 4 2.5 7 7 7"/><path d="M12 15c2.8 0 5-1.4 6-4"/></svg>`,
    },
    flame: {
      id: "flame",
      label: "Flame",
      color: "#ff5c33",
      glow: "#ffb088",
      bg: "linear-gradient(135deg, #4a0e06 0%, #c83214 52%, #ff7b33 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 17 10 15 13 19 14 12 22 5 14 9 13 7 10 12 2"/><circle cx="12" cy="14.5" r="2" fill="currentColor"/></svg>`,
    },
    storm: {
      id: "storm",
      label: "Storm",
      color: "#a855f7",
      glow: "#e9d5ff",
      bg: "linear-gradient(135deg, #240842 0%, #6d28d9 52%, #c084fc 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>`,
    },
    spirit: {
      id: "spirit",
      label: "Spirit",
      color: "#f472b6",
      glow: "#fbcfe8",
      bg: "linear-gradient(135deg, #42092e 0%, #be185d 52%, #f472b6 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4L20 11l-5.4 2.6L12 19l-2.6-5.4L4 11l5.4-2.6L12 3z"/><circle cx="12" cy="11" r="2.1" fill="currentColor"/></svg>`,
    },
    sky: {
      id: "sky",
      label: "Sky",
      color: "#38bdf8",
      glow: "#bae6fd",
      bg: "linear-gradient(135deg, #082342 0%, #0284c7 52%, #7dd3fc 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14c4-5 10-7 18-8-3 5-6 9-12 11"/><path d="M5 18c4-2 8-3 14-3"/><path d="M8 9c2.5-2.5 5.5-4 9-5"/></svg>`,
    },
    mirage: {
      id: "mirage",
      label: "Mirage",
      color: "#e879f9",
      glow: "#5eead4",
      bg: "linear-gradient(135deg, #171240 0%, #9333ea 45%, #14b8a6 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 21 12 12 22 3 12 12 2"/><polygon points="12 7 16.5 12 12 17 7.5 12 12 7"/></svg>`,
    },
    sand: {
      id: "sand",
      label: "Sand",
      color: "#f59e0b",
      glow: "#fde68a",
      bg: "linear-gradient(135deg, #472004 0%, #c26a04 52%, #fbbf24 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17c4-6 8-6 12-2s5 3 8 1"/><path d="M4 20h16"/><circle cx="16.5" cy="7.5" r="3"/></svg>`,
    },
  };

  // ------------------------------------------------------------------------
  // 12 Mythic Fantasy Creatures (4 Seychelles, 4 Cape, 4 Dubai)
  // ------------------------------------------------------------------------
  const CREATURES = [
    // --- SEYCHELLES (4) ---
    {
      id: "nautilux",
      name: "Nautilux",
      title: "Starlight Abyssal Leviathan",
      element: "abyss",
      mode: "swim",
      viewId: "seychelles",
      regionName: "Seychelles",
      lon: 55.61,
      lat: -4.49,
      altOffset: 0.016,
      hp: 150,
      rarity: "Holo Legend",
      weakness: "storm",
      resistance: "tide",
      retreat: 2,
      hint: "Drifts through the deep bioluminescent trench between Mahé and Praslin.",
      lore: "Its pearlescent logarithmic shell channels starlight across drowned granite shelves, trailing eight luminous sea-tendrils.",
      moves: [
        { name: "Pelagic Pulse", cost: ["abyss", "tide"], dmg: "70", text: "Sends an indigo shockwave through deep channels, dimming rival auras." },
        { name: "Star-Shell Vortex", cost: ["abyss", "abyss", "tide"], dmg: "130", text: "Spins a luminous whirlpool of abyssal sparks across the entire archipelago." },
      ],
      colors: { primary: 0x3b38c9, secondary: 0x1ee3f5, accent: 0xe0e7ff, glow: 0x818cf8 },
    },
    {
      id: "solfond",
      name: "Solfond",
      title: "Spirit-Tree World Tortoise",
      element: "wild",
      mode: "land",
      viewId: "mahe",
      regionName: "Seychelles · Mahé",
      lon: 55.442,
      lat: -4.648,
      altOffset: 0.014,
      hp: 160,
      rarity: "Mythic",
      weakness: "flame",
      resistance: "tide",
      retreat: 3,
      hint: "Slumbers atop the misty emerald slopes of Morne Seychellois.",
      lore: "Bears a miniature luminous Spirit-Willow upon its carved jade carapace, showering the mountain canopy in drifting cyan tendrils.",
      moves: [
        { name: "Eywa Canopy", cost: ["wild"], dmg: "50", text: "Unfurls glowing willow tendrils that restore 30 HP at the end of its turn." },
        { name: "Granite Bastion", cost: ["wild", "wild", "sand"], dmg: "110", text: "Shakes the rainforest ridge with the ancient weight of living island stone." },
      ],
      colors: { primary: 0x0d7a5c, secondary: 0x22f5d8, accent: 0xfde047, glow: 0x34d399 },
    },
    {
      id: "corallume",
      name: "Corallume",
      title: "Bioluminescent Reef-Wing Manta",
      element: "tide",
      mode: "swim",
      viewId: "praslin",
      regionName: "Seychelles · Praslin",
      lon: 55.706,
      lat: -4.289,
      altOffset: 0.014,
      hp: 120,
      rarity: "Rare",
      weakness: "storm",
      resistance: "flame",
      retreat: 1,
      hint: "Glides smoothly across the glowing turquoise lagoon off Anse Lazio.",
      lore: "Sculpted from living sea-glass and luminous reef veins, Corallume leaves swirling cyan aurora trails in shallow bays.",
      moves: [
        { name: "Lagoon Ribbon", cost: ["tide"], dmg: "45", text: "Sweeps translucent veined wings across coral shallows in a blinding arc." },
        { name: "Prism Undertow", cost: ["tide", "tide"], dmg: "95", text: "Summons a shimmering turquoise swell that sweeps targets off balance." },
      ],
      colors: { primary: 0x0487b0, secondary: 0xf472b6, accent: 0x67f8ff, glow: 0x22d3ee },
    },
    {
      id: "veloceon",
      name: "Veloceon",
      title: "Four-Winged Sky Banshee",
      element: "sky",
      mode: "fly",
      viewId: "ladigue",
      regionName: "Seychelles · La Digue",
      lon: 55.833,
      lat: -4.365,
      altOffset: 0.145,
      hp: 110,
      rarity: "Radiant",
      weakness: "storm",
      resistance: "wild",
      retreat: 1,
      hint: "Wheels effortlessly above La Digue's sculpted granite coast and floating spires.",
      lore: "With quadruple iridescent swept wings and twin ribbon streamers, Veloceon rides trade-wind thermals between floating island peaks.",
      moves: [
        { name: "Tradewind Dive", cost: ["sky"], dmg: "55", text: "Drops past granite monoliths in a supersonic streak of cyan starlight." },
        { name: "Zenith Aurora", cost: ["sky", "sky"], dmg: "105", text: "Unfurls prism tail-ribbons that refract moonlight into dazzling arcs." },
      ],
      colors: { primary: 0x0ea5e9, secondary: 0xfacc15, accent: 0xe0f2fe, glow: 0x38bdf8 },
    },

    // --- CAPE TOWN & WINELANDS (4) ---
    {
      id: "nebulion",
      name: "Nebulion",
      title: "Storm-Crown Elder Wyvern",
      element: "storm",
      mode: "fly",
      viewId: "citybowl",
      regionName: "Cape Town · City Bowl",
      lon: 18.422,
      lat: -33.962,
      altOffset: 0.165,
      hp: 140,
      rarity: "Holo Legend",
      weakness: "sand",
      resistance: "sky",
      retreat: 2,
      hint: "Patrols the silver stormcloud rim above Table Mountain's ancient plateau.",
      lore: "An elder winged storm-dragon forged where southeaster clouds spill over Table Mountain's battlements in crackling amethyst thunder.",
      moves: [
        { name: "Southeaster Gale", cost: ["storm", "sky"], dmg: "65", text: "Sweeps down sheer sandstone cliffs in a roaring curtain of ionized mist." },
        { name: "Citadel Volt", cost: ["storm", "storm", "sky"], dmg: "135", text: "Unleashes forked violet lightning from the glowing cloudbank." },
      ],
      colors: { primary: 0x6d28d9, secondary: 0xfef08a, accent: 0x38bdf8, glow: 0xc084fc },
    },
    {
      id: "fynbosyr",
      name: "Fynbosyr",
      title: "Rivendell Protea Spirit-Stag",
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
      hint: "Walks the glowing forest ridge between Kirstenbosch and Constantia.",
      lore: "A noble spectral forest stag crowned with branching crystal antlers where luminous king-protea blossoms ignite in the twilight.",
      moves: [
        { name: "Crown of Thorns", cost: ["wild"], dmg: "50", text: "Scatters radiant crystalline fynbos petals across the enchanted valley." },
        { name: "Kirstenbosch Chorus", cost: ["wild", "spirit"], dmg: "100", text: "Awakens ancient mountain roots in a surge of emerald bioluminescence." },
      ],
      colors: { primary: 0x0f9d68, secondary: 0xf43f5e, accent: 0xfef08a, glow: 0x4ade80 },
    },
    {
      id: "ignisaur",
      name: "Ignisaur",
      title: "Obsidian Beacon Fire-Drake",
      element: "flame",
      mode: "land",
      viewId: "capepoint",
      regionName: "Cape Point",
      lon: 18.486,
      lat: -34.349,
      altOffset: 0.016,
      hp: 135,
      rarity: "Radiant",
      weakness: "tide",
      resistance: "wild",
      retreat: 2,
      hint: "Guards the dramatic sheer cliffs overlooking Cape Point Lighthouse.",
      lore: "Clad in volcanic obsidian scales veined with molten gold, Ignisaur's blazing dorsal crest once guided ancient galleons past the Cape.",
      moves: [
        { name: "Beacon Flame", cost: ["flame"], dmg: "60", text: "Ignites its molten ridge spines to cleave through the thickest sea fog." },
        { name: "Dragonstone Fury", cost: ["flame", "flame", "sand"], dmg: "125", text: "Sends glowing ember torrents cascading down the jagged Atlantic cliffs." },
      ],
      colors: { primary: 0x261a24, secondary: 0xff5a1f, accent: 0xfacc15, glow: 0xfb923c },
    },
    {
      id: "vintalis",
      name: "Vintalis",
      title: "Lantern-Wing Dusk Spirit",
      element: "spirit",
      mode: "fly",
      viewId: "winelands",
      regionName: "Cape Winelands",
      lon: 18.965,
      lat: -33.912,
      altOffset: 0.145,
      hp: 115,
      rarity: "Mythic",
      weakness: "abyss",
      resistance: "flame",
      retreat: 1,
      hint: "Drifts with twin golden spirit-orbs between Stellenbosch and Franschhoek.",
      lore: "An ethereal silk-winged valley guardian whose twin floating amber lanterns weave rose-gold starlight above the mountain passes.",
      moves: [
        { name: "Velvet Dusk", cost: ["spirit"], dmg: "45", text: "Dances in silent magenta ribbons, shrouding the pass in twin mirages." },
        { name: "Harvest Supernova", cost: ["spirit", "spirit"], dmg: "105", text: "Detonates its orbiting spirit lanterns in a shower of warm starlight." },
      ],
      colors: { primary: 0xdb2777, secondary: 0xf59e0b, accent: 0xfce7f3, glow: 0xf472b6 },
    },

    // --- DUBAI (4) ---
    {
      id: "miragynx",
      name: "Miragynx",
      title: "Astral Prism Sky-Dragon",
      element: "mirage",
      mode: "fly",
      viewId: "downtown",
      regionName: "Dubai · Downtown",
      lon: 55.275,
      lat: 25.198,
      altOffset: 0.2,
      hp: 145,
      rarity: "Holo Legend",
      weakness: "abyss",
      resistance: "sand",
      retreat: 1,
      hint: "Soars in luminous prism arcs above Downtown's enchanted desert valley.",
      lore: "Born from refracted desert starlight and soaring crystalline spires, Miragynx banks on translucent violet-teal wings that bend the horizon.",
      moves: [
        { name: "Refraction Dive", cost: ["mirage", "sky"], dmg: "75", text: "Strikes from a dazzling blind spot warped by prismatic desert light." },
        { name: "Astral Spire", cost: ["mirage", "mirage", "sky"], dmg: "140", text: "Rings the clouds in kaleidoscopic beams that shimmer across the sky." },
      ],
      colors: { primary: 0xa21caf, secondary: 0x14b8a6, accent: 0xfef08a, glow: 0xe879f9 },
    },
    {
      id: "dunewyrm",
      name: "Dunewyrm",
      title: "Sovereign Golden Sand-Dragon",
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
      hint: "Coils gracefully along the sunlit golden Crescent of Palm Jumeirah.",
      lore: "An ancient sinuous desert dragon armored in burnished Arabian gold scales and glowing topaz dorsal fins.",
      moves: [
        { name: "Sirocco Coil", cost: ["sand", "sand"], dmg: "70", text: "Whips shimmering golden quartz dust into a radiant protective cyclone." },
        { name: "Crescent Cataclysm", cost: ["sand", "sand", "flame"], dmg: "130", text: "Sends a resonant golden shockwave rippling across every island frond." },
      ],
      colors: { primary: 0xd97706, secondary: 0xfef08a, accent: 0x38bdf8, glow: 0xfbbf24 },
    },
    {
      id: "oasiray",
      name: "Oasiray",
      title: "Archipelago Pearl Sea-Serpent",
      element: "tide",
      mode: "swim",
      viewId: "world",
      regionName: "Dubai · The World",
      lon: 55.168,
      lat: 25.224,
      altOffset: 0.014,
      hp: 125,
      rarity: "Rare",
      weakness: "storm",
      resistance: "sand",
      retreat: 1,
      hint: "Threads effortlessly through the starry turquoise channels of The World.",
      lore: "A graceful aquatic dragon-serpent draped in a glowing opalescent dorsal veil, gathering luminous pearls between sculpted islands.",
      moves: [
        { name: "Pearl Ripple", cost: ["tide"], dmg: "50", text: "Sends concentric bioluminescent rings gliding through calm channels." },
        { name: "Archipelago Surge", cost: ["tide", "mirage"], dmg: "100", text: "Summons mirror-bright waves that reflect the aurora from every angle." },
      ],
      colors: { primary: 0x0d9488, secondary: 0x38bdf8, accent: 0xfef9c3, glow: 0x2dd4bf },
    },
    {
      id: "voltaria",
      name: "Voltaria",
      title: "Tempest-Vein Harbour Leviathan",
      element: "storm",
      mode: "swim",
      viewId: "marina",
      regionName: "Dubai · Marina",
      lon: 55.134,
      lat: 25.083,
      altOffset: 0.014,
      hp: 130,
      rarity: "Radiant",
      weakness: "sand",
      resistance: "tide",
      retreat: 1,
      hint: "Cruises the glowing starry waters between Dubai Marina and Bluewaters.",
      lore: "Channels tempest lightning through wide veined wings, turning the dark harbour canal into a lattice of electric violet arcs.",
      moves: [
        { name: "Tempest Glide", cost: ["storm"], dmg: "55", text: "Skims beneath the surface leaving crackling violet plasma trails." },
        { name: "Harbour Arc", cost: ["storm", "tide"], dmg: "115", text: "Discharges a shimmering lattice of thunder rings across the entire bay." },
      ],
      colors: { primary: 0x6d28d9, secondary: 0x22d3ee, accent: 0xf5d0fe, glow: 0xa855f7 },
    },
  ];

  // ------------------------------------------------------------------------
  // Organic Sculpting Helpers (Swept Bezier Wings, Curved Spines, Spirit Trees)
  // ------------------------------------------------------------------------
  function makeMat(hex, opts) {
    return new THREE.MeshStandardMaterial(
      Object.assign(
        {
          color: hex,
          roughness: 0.25,
          metalness: 0.35,
          emissive: hex,
          emissiveIntensity: 0.26,
        },
        opts || {}
      )
    );
  }

  function makeGlowMat(hex, opacity) {
    return new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: opacity == null ? 0.85 : opacity,
      side: THREE.DoubleSide,
    });
  }

  function addGlowingEyes(parent, x, y, z, col, scale) {
    const s = scale || 1;
    const mat = new THREE.MeshBasicMaterial({ color: col || 0xffffff });
    [-1, 1].forEach((side) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 10, 10), mat);
      e.scale.set(0.8, 0.65, 1.2);
      e.position.set(side * x, y, z);
      parent.add(e);
    });
  }

  function buildSweptWing(side, span, chord, matMembrane, matBone, matVein) {
    // Organic Banshee / Dragon swept membrane wing using cubic Bezier Shape!
    const pivot = new THREE.Group();
    const s = side;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.14 * chord);
    shape.bezierCurveTo(
      s * span * 0.35, 0.48 * chord,
      s * span * 0.72, 0.36 * chord,
      s * span * 1.05, 0.05 * chord
    );
    shape.bezierCurveTo(
      s * span * 0.85, -0.35 * chord,
      s * span * 0.56, -0.22 * chord,
      s * span * 0.44, -0.44 * chord
    );
    shape.bezierCurveTo(
      s * span * 0.24, -0.24 * chord,
      s * span * 0.12, -0.36 * chord,
      0, -0.22 * chord
    );
    shape.closePath();

    const geo = new THREE.ShapeGeometry(shape, 14);
    geo.rotateX(-Math.PI / 2);
    // Subtle aerodynamic camber arch along span
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = Math.abs(pos.getX(i));
      const z = pos.getZ(i);
      const t = x / Math.max(0.01, span);
      pos.setY(i, Math.sin(t * Math.PI * 0.85) * 0.16 - z * 0.08);
    }
    geo.computeVertexNormals();
    const mem = new THREE.Mesh(geo, matMembrane);
    pivot.add(mem);

    // Leading-edge curved wing bone
    const boneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, -0.12 * chord),
      new THREE.Vector3(s * span * 0.36, 0.14, -0.36 * chord),
      new THREE.Vector3(s * span * 0.74, 0.12, -0.26 * chord),
      new THREE.Vector3(s * span * 1.04, 0.03, -0.04 * chord),
    ]);
    pivot.add(new THREE.Mesh(new THREE.TubeGeometry(boneCurve, 14, 0.036, 6, false), matBone));

    // Two luminous bioluminescent wing veins
    [0.42, 0.72].forEach((f) => {
      const vc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * span * (f * 0.5), 0.11, -0.22 * chord),
        new THREE.Vector3(s * span * f, 0.08, 0.05 * chord),
        new THREE.Vector3(s * span * (f * 0.92), 0.01, 0.34 * chord),
      ]);
      pivot.add(new THREE.Mesh(new THREE.TubeGeometry(vc, 8, 0.016, 5, false), matVein));
    });

    return pivot;
  }

  function buildDragonHead(mScale, mHorn, eyeCol) {
    const g = new THREE.Group();
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mScale);
    skull.scale.set(0.88, 0.78, 1.38);
    g.add(skull);

    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 8), mScale);
    snout.rotation.x = Math.PI * 0.52;
    snout.position.set(0, -0.02, 0.36);
    g.add(snout);

    // Swept Valyrian curved horns
    [-1, 1].forEach((s) => {
      const hc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.12, 0.11, 0.02),
        new THREE.Vector3(s * 0.24, 0.26, -0.22),
        new THREE.Vector3(s * 0.28, 0.34, -0.52),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(hc, 10, 0.034, 6, false), mHorn));
    });

    addGlowingEyes(g, 0.14, 0.05, 0.2, eyeCol, 1.0);
    return g;
  }

  // ------------------------------------------------------------------------
  // Sculpted 3D Builder for ALL 12 Creatures
  // ------------------------------------------------------------------------
  function buildCreatureMesh(c) {
    const root = new THREE.Group();
    root.userData.creatureId = c.id;
    const parts = { wings: [], tail: [], orbs: [], ring: null, body: null };

    const mPrimary = makeMat(c.colors.primary, { metalness: 0.42, roughness: 0.22, emissiveIntensity: 0.26 });
    const mSecondary = makeMat(c.colors.secondary, { metalness: 0.28, roughness: 0.18, emissiveIntensity: 0.55 });
    const mAccent = makeMat(c.colors.accent, { metalness: 0.18, roughness: 0.14, emissiveIntensity: 0.72 });
    const mMembrane = new THREE.MeshStandardMaterial({
      color: c.colors.primary,
      emissive: c.colors.secondary,
      emissiveIntensity: 0.48,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const mVein = makeGlowMat(c.colors.accent, 0.92);

    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);
    parts.body = bodyGroup;

    if (c.id === "miragynx" || c.id === "nebulion" || c.id === "veloceon") {
      // Majestic Swept-Wing Sky Dragon / Storm Wyvern / Pandora Banshee!
      const torsoCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.0, -0.55),
        new THREE.Vector3(0, 0.08, 0.0),
        new THREE.Vector3(0, 0.22, 0.48),
        new THREE.Vector3(0, 0.34, 0.78),
      ]);
      const spine = new THREE.Mesh(new THREE.TubeGeometry(torsoCurve, 18, 0.18, 10, false), mPrimary);
      bodyGroup.add(spine);

      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mPrimary);
      chest.scale.set(0.92, 0.88, 1.38);
      chest.position.set(0, 0.08, 0.12);
      bodyGroup.add(chest);

      const head = buildDragonHead(mPrimary, mAccent, c.colors.accent);
      head.position.set(0, 0.36, 0.84);
      head.scale.setScalar(0.88);
      bodyGroup.add(head);

      // Swept primary dragon/banshee wings with majestic dihedral sweep
      [-1, 1].forEach((side) => {
        const pivot = buildSweptWing(side, 1.78, 1.22, mMembrane, mPrimary, mVein);
        pivot.position.set(side * 0.16, 0.18, 0.12);
        pivot.rotation.z = side * 0.34;
        pivot.rotation.x = 0.14;
        bodyGroup.add(pivot);
        parts.wings.push({ pivot, side, phase: 0 });

        // Veloceon gets iconic Pandora 4-wing Banshee secondary hind wings!
        if (c.id === "veloceon") {
          const hind = buildSweptWing(side, 1.05, 0.72, mMembrane, mSecondary, mVein);
          hind.position.set(side * 0.12, 0.08, -0.28);
          hind.rotation.z = side * 0.28;
          bodyGroup.add(hind);
          parts.wings.push({ pivot: hind, side, phase: 0.7 });
        }
      });

      // Flowing articulated whip tail with glowing leaf/prism fin at tip
      for (let i = 0; i < 6; i++) {
        const r = Math.max(0.035, 0.13 - i * 0.017);
        const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), i % 2 === 0 ? mPrimary : mSecondary);
        seg.scale.set(0.85, 0.75, 1.9);
        seg.position.set(0, 0.02 - i * 0.02, -0.62 - i * 0.25);
        bodyGroup.add(seg);
        parts.tail.push(seg);
      }
      const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mAccent);
      fin.scale.set(1.2, 0.15, 2.2);
      fin.position.set(0, -0.1, -2.15);
      bodyGroup.add(fin);
      parts.tail.push(fin);
    } else if (c.id === "dunewyrm" || c.id === "oasiray" || c.id === "ignisaur") {
      // Sinuous Armored Eastern / Valyrian Dragon & Pearl Sea-Serpent!
      const head = buildDragonHead(mPrimary, mSecondary, c.colors.accent);
      head.position.set(0, 0.36, 0.86);
      bodyGroup.add(head);

      // Glowing whiskers / mane fins behind head
      [-1, 1].forEach((s) => {
        const wc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.14, 0.3, 0.96),
          new THREE.Vector3(s * 0.42, 0.34, 0.72),
          new THREE.Vector3(s * 0.58, 0.24, 0.38),
        ]);
        bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wc, 10, 0.018, 5, false), mVein));
      });

      // 11-segment sinuous articulated dragon spine with sweeping dorsal blades
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        const rad = 0.24 * (1 - t * 0.72);
        const segGroup = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 10), i % 2 === 0 ? mPrimary : mSecondary);
        body.scale.set(0.95, 0.86, 1.45);
        segGroup.add(body);
        // Sculpted glowing dorsal fin-spine on every segment
        const blade = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.36, rad * 1.9, 4), i % 2 === 0 ? mSecondary : mAccent);
        blade.position.y = rad * 1.15;
        blade.rotation.x = -0.38;
        segGroup.add(blade);
        segGroup.position.set(Math.sin(i * 0.6) * 0.2, 0.24 + Math.cos(i * 0.5) * 0.08, 0.56 - i * 0.25);
        bodyGroup.add(segGroup);
        parts.tail.push(segGroup);
      }

      // Ignisaur & Dunewyrm get compact volcanic/sand fin-wings
      if (c.id === "ignisaur") {
        [-1, 1].forEach((side) => {
          const w = buildSweptWing(side, 0.82, 0.55, mMembrane, mPrimary, mVein);
          w.position.set(side * 0.18, 0.32, 0.28);
          bodyGroup.add(w);
          parts.wings.push({ pivot: w, side, phase: 0 });
        });
      }
    } else if (c.id === "corallume" || c.id === "voltaria") {
      // Fluid Organic Pandora Bioluminescent Manta / Tempest Leviathan
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), mPrimary);
      core.scale.set(1.05, 0.34, 1.75);
      bodyGroup.add(core);
      addGlowingEyes(core, 0.22, 0.1, 0.42, c.colors.accent, 0.9);

      // Cephalic horn-fins at front
      [-1, 1].forEach((s) => {
        const cf = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.18, 0.0, 0.45),
          new THREE.Vector3(s * 0.26, 0.03, 0.76),
          new THREE.Vector3(s * 0.16, 0.02, 0.95),
        ]);
        bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cf, 8, 0.032, 6, false), mSecondary));
      });

      [-1, 1].forEach((side) => {
        const pivot = buildSweptWing(side, 1.38, 1.05, mMembrane, mSecondary, mVein);
        pivot.position.set(side * 0.18, 0.02, 0.06);
        bodyGroup.add(pivot);
        parts.wings.push({ pivot, side, phase: 0 });
      });

      // Twin luminous flowing ribbon tails
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.08 - i * 0.009, 8, 8), i % 2 ? mAccent : mSecondary);
        seg.scale.set(0.6, 0.45, 2.2);
        seg.position.set(0, 0, -0.58 - i * 0.24);
        bodyGroup.add(seg);
        parts.tail.push(seg);
      }
    } else if (c.id === "solfond") {
      // Ancient Island World-Tortoise carrying an Avatar Tree-of-Souls Spirit Willow!
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), mPrimary);
      shell.scale.set(1.05, 0.82, 1.18);
      shell.position.y = 0.16;
      bodyGroup.add(shell);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 10, 28), mSecondary);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.05, 1.18, 1);
      rim.position.y = 0.16;
      bodyGroup.add(rim);

      // Sculpted glowing Spirit Willow Tree growing out of its carapace!
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.62, 0),
        new THREE.Vector3(0.06, 0.92, -0.04),
        new THREE.Vector3(0, 1.18, 0.02),
      ]);
      bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.085, 7, false), makeMat(0x2b1d38, { emissive: 0x38bdf8, emissiveIntensity: 0.2 })));
      // Cascading glowing willow tendrils
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 1.16, 0),
          new THREE.Vector3(Math.cos(a) * 0.42, 1.24, Math.sin(a) * 0.42),
          new THREE.Vector3(Math.cos(a) * 0.62, 0.86, Math.sin(a) * 0.62),
          new THREE.Vector3(Math.cos(a) * 0.56, 0.52, Math.sin(a) * 0.56),
        ]);
        const tendril = new THREE.Mesh(new THREE.TubeGeometry(tc, 12, 0.022, 5, false), i % 2 === 0 ? mVein : makeGlowMat(0x22f5d8, 0.85));
        bodyGroup.add(tendril);
        parts.orbs.push(tendril);
      }

      const head = buildDragonHead(mPrimary, mSecondary, 0x22f5d8);
      head.scale.setScalar(0.75);
      head.position.set(0, 0.26, 0.86);
      bodyGroup.add(head);

      [[-0.45, 0.44], [0.45, 0.44], [-0.44, -0.44], [0.44, -0.44]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.34, 10), mPrimary);
        leg.position.set(lx, 0.02, lz);
        bodyGroup.add(leg);
      });
    } else if (c.id === "fynbosyr") {
      // Ethereal Rivendell / Princess-Mononoke Forest Spirit Stag with Branching Crystal Antlers!
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), mPrimary);
      torso.scale.set(0.82, 0.84, 1.65);
      torso.position.y = 0.5;
      bodyGroup.add(torso);

      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.56, 0.36),
        new THREE.Vector3(0, 0.86, 0.52),
        new THREE.Vector3(0, 1.12, 0.62),
      ]);
      bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 10, 0.12, 8, false), mPrimary));

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mAccent);
      head.scale.set(0.76, 0.78, 1.45);
      head.position.set(0, 1.14, 0.74);
      bodyGroup.add(head);
      addGlowingEyes(head, 0.11, 0.04, 0.14, 0xffffff, 0.85);

      // Graceful curved branching crystalline antlers + blooming glowing protea buds
      [-1, 1].forEach((s) => {
        const mainAnt = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.08, 1.24, 0.66),
          new THREE.Vector3(s * 0.34, 1.52, 0.54),
          new THREE.Vector3(s * 0.52, 1.84, 0.38),
        ]);
        bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mainAnt, 12, 0.028, 6, false), mAccent));
        const tine = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * 0.28, 1.46, 0.56),
          new THREE.Vector3(s * 0.38, 1.72, 0.74),
        ]);
        bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tine, 8, 0.02, 5, false), mAccent));
        const blossom = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 1), mSecondary);
        blossom.position.set(s * 0.52, 1.88, 0.38);
        bodyGroup.add(blossom);
        parts.orbs.push(blossom);
      });

      [[-0.17, 0.36], [0.17, 0.36], [-0.17, -0.36], [0.17, -0.36]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.038, 0.62, 8), mPrimary);
        leg.position.set(lx, 0.12, lz);
        bodyGroup.add(leg);
      });
    } else if (c.id === "nautilux") {
      // Pearlescent Logarithmic-Spiral Abyssal Leviathan with 8 Flowing Tentacles!
      const spiralPts = [];
      for (let i = 0; i < 24; i++) {
        const t = i / 23;
        const ang = t * Math.PI * 3.1;
        const r = 0.06 + t * 0.52;
        spiralPts.push(new THREE.Vector3(0, Math.sin(ang) * r + 0.18, Math.cos(ang) * r - 0.16));
      }
      const shellCurve = new THREE.CatmullRomCurve3(spiralPts);
      bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(shellCurve, 44, 0.17, 10, false), mPrimary));
      bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(shellCurve, 44, 0.06, 6, false), mVein));

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mSecondary);
      head.position.set(0, -0.02, 0.44);
      bodyGroup.add(head);
      addGlowingEyes(head, 0.18, 0.06, 0.22, 0xffffff, 0.95);

      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2;
        const tc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * 0.14, -0.06 + Math.sin(a) * 0.12, 0.54),
          new THREE.Vector3(Math.cos(a) * 0.28, -0.14 + Math.sin(a) * 0.2, 0.92),
          new THREE.Vector3(Math.cos(a) * 0.18, -0.22 + Math.sin(a) * 0.14, 1.32),
        ]);
        const tent = new THREE.Mesh(new THREE.TubeGeometry(tc, 10, 0.028, 5, false), t % 2 ? mVein : mSecondary);
        bodyGroup.add(tent);
        parts.tail.push(tent);
      }
    } else {
      // Vintalis: Silk-Winged Lantern Valley Spirit Fox with Twin Orbiting Star-Orbs
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), mPrimary);
      torso.scale.set(0.85, 0.8, 1.45);
      bodyGroup.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), mAccent);
      head.position.set(0, 0.2, 0.42);
      bodyGroup.add(head);
      addGlowingEyes(head, 0.12, 0.04, 0.17, 0xfef08a, 0.9);
      [-1, 1].forEach((side) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 6), mPrimary);
        ear.position.set(side * 0.14, 0.46, 0.36);
        ear.rotation.z = -side * 0.26;
        bodyGroup.add(ear);
        const w = buildSweptWing(side, 1.15, 0.82, mMembrane, mSecondary, mVein);
        w.position.set(side * 0.16, 0.1, 0.02);
        bodyGroup.add(w);
        parts.wings.push({ pivot: w, side, phase: 0 });
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), mSecondary);
        orb.position.set(side * 0.85, 0.45, 0.28);
        bodyGroup.add(orb);
        parts.orbs.push(orb);
      });
      for (let i = 0; i < 4; i++) {
        const tseg = new THREE.Mesh(new THREE.SphereGeometry(0.12 - i * 0.018, 8, 8), i % 2 ? mAccent : mPrimary);
        tseg.scale.set(0.9, 0.6, 1.8);
        tseg.position.set(0, 0.04, -0.45 - i * 0.22);
        bodyGroup.add(tseg);
        parts.tail.push(tseg);
      }
    }

    // Ethereal glowing rune halo beneath creature
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.018, 8, 40),
      makeGlowMat(c.colors.glow, 0.65)
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.26;
    root.add(ring);
    parts.ring = ring;

    root.userData.parts = parts;
    return root;
  }

  function animateCreature(mesh, c, t, basePos) {
    const parts = mesh.userData.parts;
    if (!parts) return;

    if (c.mode === "fly") {
      const ox = Math.sin(t * 0.72) * 0.036;
      const oz = Math.sin(t * 1.44) * 0.02;
      const oy = Math.sin(t * 2.0) * 0.016;
      mesh.position.set(basePos.x + ox, basePos.y + oy, basePos.z + oz);
      mesh.rotation.y = Math.atan2(Math.cos(t * 0.72) * 0.036, Math.cos(t * 1.44) * 0.04);
      mesh.rotation.z = -Math.sin(t * 0.72) * 0.2;
      parts.wings.forEach((w) => {
        w.pivot.rotation.z = w.side * (0.14 + Math.sin(t * 6.4 - (w.phase || 0)) * 0.56);
      });
    } else if (c.mode === "swim") {
      const ox = Math.cos(t * 0.6) * 0.03;
      const oz = Math.sin(t * 0.6) * 0.03;
      const oy = Math.sin(t * 2.2) * 0.006;
      mesh.position.set(basePos.x + ox, basePos.y + oy, basePos.z + oz);
      mesh.rotation.y = -t * 0.6;
      parts.wings.forEach((w) => {
        w.pivot.rotation.z = w.side * Math.sin(t * 3.4) * 0.34;
      });
    } else {
      mesh.position.set(basePos.x, basePos.y + Math.abs(Math.sin(t * 2.0)) * 0.008, basePos.z);
      mesh.rotation.y = Math.sin(t * 0.65) * 0.42;
      parts.wings.forEach((w) => {
        w.pivot.rotation.z = w.side * (0.28 + Math.sin(t * 3.6) * 0.16);
      });
    }

    parts.tail.forEach((seg, idx) => {
      seg.position.x = Math.sin(t * 3.8 - idx * 0.65) * (0.045 + idx * 0.028);
    });
    parts.orbs.forEach((orb, idx) => {
      const s = 0.94 + Math.sin(t * 3.0 + idx) * 0.1;
      orb.scale.setScalar(s);
    });
    if (parts.ring) {
      parts.ring.rotation.z = t * 0.75;
    }
  }

  // ------------------------------------------------------------------------
  // EPIC FANTASY WORLD PROPS (Avatar Floating Islands, LOTR Beacons, 600+ Spores)
  // ------------------------------------------------------------------------
  function buildFantasyWorldProps(bundle) {
    const group = new THREE.Group();
    const floaters = [];
    const beacons = [];

    const mRock = new THREE.MeshStandardMaterial({
      color: 0x1a2238,
      roughness: 0.85,
      metalness: 0.15,
      emissive: 0x0b1a36,
      emissiveIntensity: 0.35,
    });
    const mMoss = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.55,
      emissive: 0x1af0c8,
      emissiveIntensity: 0.55,
    });
    const mWaterfall = new THREE.MeshBasicMaterial({
      color: 0x67f8ff,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
    });
    const mCrystal = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0xa855f7,
      emissiveIntensity: 0.95,
      roughness: 0.15,
    });

    // 1. Sculpted Jagged Floating Hallelujah Mountain Spires (Avatar-inspired, refined scale)
    function makeCraggyRock(rad, height, seed) {
      const geo = new THREE.CylinderGeometry(rad * 0.95, rad * 0.08, height, 11, 5);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const ang = Math.atan2(z, x);
        const n = 1.0 + 0.26 * Math.sin(ang * 3.0 + seed + y * 45.0) + 0.16 * Math.cos(ang * 5.0 - seed * 2.0);
        pos.setX(i, x * n);
        pos.setZ(i, z * n);
      }
      geo.computeVertexNormals();
      return geo;
    }

    const marks = bundle.meta.marks || [];
    const anchorMarks = marks.slice(0, Math.min(3, marks.length));
    anchorMarks.forEach((m, idx) => {
      const p = bundle.pinPositions.get(m.id);
      if (!p) return;
      const island = new THREE.Group();
      const s = 0.019 + (idx % 2) * 0.008;

      // Craggy multi-tier floating Avatar rock monolith (organic displaced cliff strata!)
      const mainCrag = new THREE.Mesh(makeCraggyRock(s * 1.15, s * 2.8, idx * 3.7), mRock);
      mainCrag.position.y = -s * 1.3;
      island.add(mainCrag);

      const sideCrag = new THREE.Mesh(makeCraggyRock(s * 0.62, s * 1.8, idx * 5.1 + 1.2), mRock);
      sideCrag.position.set(s * 0.72, -s * 0.9, s * 0.35);
      island.add(sideCrag);

      // Organic mossy crown & miniature glowing spirit-tree tuft
      const mossGeo = new THREE.DodecahedronGeometry(s * 1.05, 1);
      mossGeo.scale(1.15, 0.36, 1.05);
      const cap = new THREE.Mesh(mossGeo, mMoss);
      cap.position.y = s * 0.1;
      island.add(cap);

      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(s * 0.34, 0), mCrystal);
      crystal.scale.set(0.55, 1.85, 0.55);
      crystal.position.set(s * 0.18, s * 0.68, -s * 0.1);
      island.add(crystal);

      // Delicate glowing mist-waterfall thread + hanging Pandora vine roots
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.16, s * 4.2), mWaterfall);
      fall.position.set(-s * 0.5, -s * 2.0, s * 0.18);
      island.add(fall);

      // Place around outer rim of landmark so floating peaks frame creatures cinematically without blocking them
      const angle = idx * 2.15 + 0.9;
      const basePos = new THREE.Vector3(
        p.x + Math.cos(angle) * 0.2,
        Math.max(p.y, 0.04) + 0.16 + (idx % 3) * 0.04,
        p.z + Math.sin(angle) * 0.2
      );
      island.position.copy(basePos);
      group.add(island);
      floaters.push({ mesh: island, basePos, phase: idx * 1.7 });
    });

    // 2. Ancient Gondor / Eywa Summit Beacons (translucent aurora pillars on peaks/landmarks)
    marks
      .filter((m) => m.type === "peak" || m.type === "landmark")
      .slice(0, 3)
      .forEach((m, idx) => {
        const p = bundle.pinPositions.get(m.id);
        if (!p) return;
        const beamMat = new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0x22f5d8 : 0xf59e0b,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.011, 0.26, 8, 1, true), beamMat);
        beam.position.set(p.x, p.y + 0.13, p.z);
        group.add(beam);
        beacons.push({ mesh: beam, mat: beamMat, phase: idx * 2.1 });
      });

    // 3. 600+ GPU-Animated Pandora Woodsprite Spores & Golden Fireflies!
    const count = 600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const palette = [
      new THREE.Color(0x22f5d8),
      new THREE.Color(0xfde047),
      new THREE.Color(0xe879f9),
      new THREE.Color(0x7dd3fc),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 1.42;
      positions[i * 3 + 1] = 0.02 + Math.random() * 0.42;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.42;
      const col = palette[i % palette.length];
      colors[i * 3 + 0] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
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
          p.y = mod(p.y + uTime * 0.028 + aPhase * 0.05, 0.46) + 0.015;
          p.x += sin(uTime * 0.7 + aPhase * 3.0) * 0.025;
          p.z += cos(uTime * 0.6 + aPhase * 2.5) * 0.025;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float twinkle = 0.45 + 0.55 * sin(uTime * 3.2 + aPhase * 5.0);
          vAlpha = twinkle * smoothstep(0.015, 0.07, p.y) * smoothstep(0.47, 0.36, p.y);
          gl_PointSize = clamp((13.0 * uDpr) / max(0.35, -mv.z), 2.5, 18.0);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          if (d > 0.5) discard;
          float core = exp(-d * d * 16.0);
          gl_FragColor = vec4(vColor * (1.2 + core), core * vAlpha * 0.92);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const spores = new THREE.Points(sporeGeo, sporeMat);
    group.add(spores);

    return {
      group,
      update(t) {
        sporeUniforms.uTime.value = t;
        floaters.forEach((f) => {
          f.mesh.position.y = f.basePos.y + Math.sin(t * 0.9 + f.phase) * 0.014;
          f.mesh.rotation.y = t * 0.14 + f.phase;
        });
        beacons.forEach((b) => {
          b.mat.opacity = 0.14 + 0.14 * (0.5 + 0.5 * Math.sin(t * 2.4 + b.phase));
        });
      },
    };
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  const foundSet = loadFoundSet();

  function markFound(id) {
    const isNew = !foundSet.has(id);
    if (isNew) {
      foundSet.add(id);
      saveFoundSet(foundSet);
    }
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
  let cardUserRotY = 0.42;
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
    if (cardAnimId) {
      cancelAnimationFrame(cardAnimId);
      cardAnimId = 0;
    }
    if (cardMesh && cardScene) {
      cardScene.remove(cardMesh);
      disposeObject3D(cardMesh);
      cardMesh = null;
    }
    if (cardRenderer) {
      try {
        cardRenderer.dispose();
        if (typeof cardRenderer.forceContextLoss === "function") {
          cardRenderer.forceContextLoss();
        }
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
    if (cardMesh && cardScene) {
      cardScene.remove(cardMesh);
      disposeObject3D(cardMesh);
      cardMesh = null;
    }
    cardUserRotY = 0.42;

    if (!window.THREE) return;
    if (!cardRenderer) {
      try {
        cardRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
        cardRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        cardRenderer.outputEncoding = THREE.sRGBEncoding;
        cardRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        cardRenderer.toneMappingExposure = 1.15;
      } catch (_) {
        return;
      }
      cardScene = new THREE.Scene();
      cardCamera = new THREE.PerspectiveCamera(35, 1.55, 0.1, 30);
      cardCamera.position.set(0.45, 1.48, 3.65);
      cardCamera.lookAt(0, 0.18, 0);

      // Dramatic Apple-studio key + magenta/cyan rim lighting
      cardScene.add(new THREE.HemisphereLight(0xdff6ff, 0x120a2e, 0.95));
      const key = new THREE.DirectionalLight(0xfff4d6, 1.65);
      key.position.set(3.5, 5.2, 4.5);
      cardScene.add(key);
      const rimCyan = new THREE.DirectionalLight(0x22f5d8, 1.25);
      rimCyan.position.set(-4.2, 2.2, -3.2);
      cardScene.add(rimCyan);
      const rimMag = new THREE.DirectionalLight(0xe879f9, 0.85);
      rimMag.position.set(3.2, -1.5, -3.6);
      cardScene.add(rimMag);
    }

    container.innerHTML = "";
    const w = Math.max(220, container.clientWidth || 280);
    const h = Math.max(150, container.clientHeight || 176);
    cardRenderer.setSize(w, h, false);
    cardRenderer.domElement.style.width = "100%";
    cardRenderer.domElement.style.height = "100%";
    cardRenderer.domElement.style.display = "block";
    cardCamera.aspect = w / h;
    cardCamera.updateProjectionMatrix();
    container.appendChild(cardRenderer.domElement);

    cardMesh = buildCreatureMesh(creature);
    cardMesh.scale.setScalar(0.86);
    cardScene.add(cardMesh);

    const basePos = new THREE.Vector3(0, 0.08, 0);
    const t0 = performance.now();

    function loop(now) {
      if (!cardRenderer || !cardMesh) return;
      cardAnimId = requestAnimationFrame(loop);
      if (document.hidden) return;
      const t = (now - t0) * 0.001;
      animateCreature(cardMesh, creature, t, basePos);
      if (!cardDragging) cardUserRotY += 0.01;
      cardMesh.rotation.y = cardUserRotY;
      cardMesh.position.set(0, 0.08 + Math.sin(t * 2.1) * 0.065, 0);
      cardRenderer.render(cardScene, cardCamera);
    }
    if (cardAnimId) cancelAnimationFrame(cardAnimId);
    cardAnimId = requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------------
  // Interactive Prismatic Foil Tilt (Pointer + DeviceOrientation)
  // ------------------------------------------------------------------------
  let tiltCleanup = null;

  function attachFoilTilt(cardEl, stageEl) {
    if (tiltCleanup) tiltCleanup();

    function setTilt(nx, ny) {
      cardEl.style.setProperty("--rx", (-ny * 12).toFixed(2) + "deg");
      cardEl.style.setProperty("--ry", (nx * 14).toFixed(2) + "deg");
      cardEl.style.setProperty("--gx", (50 + nx * 42).toFixed(1) + "%");
      cardEl.style.setProperty("--gy", (50 + ny * 42).toFixed(1) + "%");
      cardEl.style.setProperty("--foil-ang", (125 + nx * 55).toFixed(1) + "deg");
    }

    function onPointerMove(e) {
      if (cardDragging) {
        const dx = e.clientX - cardDragX;
        cardDragX = e.clientX;
        cardUserRotY += dx * 0.016;
      }
      const rect = cardEl.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      setTilt(nx, ny);
    }

    function onPointerLeave() {
      cardDragging = false;
      setTilt(0, 0);
    }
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
            <div class="tc-portrait-bg"></div>
            <div class="tc-stage-canvas" id="tc-3d-stage" title="Drag to spin"></div>
            <div class="tc-stage-badge">${creature.title}</div>
            <div class="tc-stage-spin-hint">Drag 3D</div>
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
    getCreaturesForView(viewId) {
      return CREATURES.filter((c) => c.viewId === viewId);
    },
    getCreatureById(id) {
      return CREATURES.find((c) => c.id === id);
    },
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
    detachFoilTilt() {
      if (tiltCleanup) tiltCleanup();
    },
  };
})();
