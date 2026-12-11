/* ==========================================================================
   Holo Atlas — Fantasy Mode: 12 Original 3D Creatures, 9 Elements,
   Collectible Foil Trading Cards & Creature Hunt (fantasy.js)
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
      glow: "#67f3ff",
      bg: "linear-gradient(135deg, #063b5c 0%, #0088b8 55%, #00d2ff 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5 0"/><path d="M2 18c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5 0"/><path d="M7 8c1.8-2.4 4.2-3 6.5-1.2 1.2.9 1.6 2.2 1 3.2"/></svg>`,
    },
    abyss: {
      id: "abyss",
      label: "Abyss",
      color: "#6366f1",
      glow: "#a5b4fc",
      bg: "linear-gradient(135deg, #131144 0%, #3730a3 55%, #6366f1 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 12a1.5 1.5 0 1 0 1.5-1.5 3.5 3.5 0 0 0-3.5 3.5 5.5 5.5 0 0 0 5.5 5.5 7.5 7.5 0 0 0 6-3"/><path d="M12 4.5a7.5 7.5 0 0 0-7.5 7.5c0 4.8 4 8.5 9 8.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>`,
    },
    wild: {
      id: "wild",
      label: "Wild",
      color: "#22e584",
      glow: "#86efac",
      bg: "linear-gradient(135deg, #06402b 0%, #0f9d58 55%, #22e584 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V7"/><path d="M12 7C12 4 15.5 2.5 19 3c-.5 4-2.5 7-7 7"/><path d="M12 11C12 8 8.5 6.5 5 7c.5 4 2.5 7 7 7"/><path d="M12 15c2.8 0 5-1.4 6-4"/></svg>`,
    },
    flame: {
      id: "flame",
      label: "Flame",
      color: "#ff5733",
      glow: "#fda4af",
      bg: "linear-gradient(135deg, #5c1208 0%, #d9381e 55%, #ff7a33 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 17 10 15 13 19 14 12 22 5 14 9 13 7 10 12 2"/><circle cx="12" cy="14.5" r="2" fill="currentColor"/></svg>`,
    },
    storm: {
      id: "storm",
      label: "Storm",
      color: "#a855f7",
      glow: "#e9d5ff",
      bg: "linear-gradient(135deg, #2b0a4d 0%, #7e22ce 55%, #c084fc 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>`,
    },
    spirit: {
      id: "spirit",
      label: "Spirit",
      color: "#f472b6",
      glow: "#fbcfe8",
      bg: "linear-gradient(135deg, #4c0b34 0%, #be185d 55%, #f472b6 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4L20 11l-5.4 2.6L12 19l-2.6-5.4L4 11l5.4-2.6L12 3z"/><circle cx="12" cy="11" r="2.1" fill="currentColor"/></svg>`,
    },
    sky: {
      id: "sky",
      label: "Sky",
      color: "#38bdf8",
      glow: "#bae6fd",
      bg: "linear-gradient(135deg, #0b2d52 0%, #0284c7 55%, #7dd3fc 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14c4-5 10-7 18-8-3 5-6 9-12 11"/><path d="M5 18c4-2 8-3 14-3"/><path d="M8 9c2.5-2.5 5.5-4 9-5"/></svg>`,
    },
    mirage: {
      id: "mirage",
      label: "Mirage",
      color: "#e879f9",
      glow: "#5eead4",
      bg: "linear-gradient(135deg, #1b1748 0%, #9333ea 45%, #14b8a6 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 21 12 12 22 3 12 12 2"/><polygon points="12 7 16.5 12 12 17 7.5 12 12 7"/></svg>`,
    },
    sand: {
      id: "sand",
      label: "Sand",
      color: "#f59e0b",
      glow: "#fde68a",
      bg: "linear-gradient(135deg, #542805 0%, #d97706 55%, #fbbf24 100%)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17c4-6 8-6 12-2s5 3 8 1"/><path d="M4 20h16"/><circle cx="16.5" cy="7.5" r="3"/></svg>`,
    },
  };

  // ------------------------------------------------------------------------
  // 12 Original Fantasy Creatures (4 Seychelles, 4 Cape, 4 Dubai)
  // 4 Swimming, 4 Flying, 4 Land — covering all 9 elements!
  // ------------------------------------------------------------------------
  const CREATURES = [
    // --- SEYCHELLES (4) ---
    {
      id: "nautilux",
      name: "Nautilux",
      title: "Starlight Chambered Leviathan",
      element: "abyss",
      mode: "swim",
      viewId: "seychelles",
      regionName: "Seychelles",
      lon: 55.61,
      lat: -4.49,
      altOffset: 0.014,
      hp: 150,
      rarity: "Holo Legend",
      weakness: "storm",
      resistance: "tide",
      retreat: 2,
      hint: "Drifts in the deep turquoise channel between Mahé and Praslin.",
      lore: "Its crystalline spiral shell stores centuries of Indian Ocean starlight, glowing brightest above submerged granite shelves.",
      moves: [
        { name: "Pelagic Pulse", cost: ["abyss", "tide"], dmg: "70", text: "Sends an indigo shockwave through deep channels, dimming nearby lanterns." },
        { name: "Star-Shell Vortex", cost: ["abyss", "abyss", "tide"], dmg: "130", text: "Spins a luminous whirlpool of coral sparks across the entire lagoon." },
      ],
      colors: { primary: 0x4f46e5, secondary: 0x22d3ee, accent: 0xe0e7ff, glow: 0x818cf8 },
    },
    {
      id: "solfond",
      name: "Solfond",
      title: "Canopy Crystal Tortoise",
      element: "wild",
      mode: "land",
      viewId: "mahe",
      regionName: "Seychelles · Mahé",
      lon: 55.442,
      lat: -4.648,
      altOffset: 0.012,
      hp: 160,
      rarity: "Mythic",
      weakness: "flame",
      resistance: "tide",
      retreat: 3,
      hint: "Rests high in the misty rainforest slopes of Mahé's tallest peak.",
      lore: "Carries a living terrarium of glowing coco-de-mer fronds and quartz moss upon its ancient granite-plated carapace.",
      moves: [
        { name: "Emerald Bloom", cost: ["wild"], dmg: "50", text: "Sprouts luminescent ferns that heal 30 HP at the end of its turn." },
        { name: "Granite Bastion", cost: ["wild", "wild", "sand"], dmg: "110", text: "Shakes the rainforest ridge with the weight of ancient island stone." },
      ],
      colors: { primary: 0x10b981, secondary: 0xfbbf24, accent: 0x6ee7b7, glow: 0x34d399 },
    },
    {
      id: "corallume",
      name: "Corallume",
      title: "Reef-Ribbon Manta",
      element: "tide",
      mode: "swim",
      viewId: "praslin",
      regionName: "Seychelles · Praslin",
      lon: 55.706,
      lat: -4.289,
      altOffset: 0.012,
      hp: 120,
      rarity: "Rare",
      weakness: "storm",
      resistance: "flame",
      retreat: 1,
      hint: "Glides through the dazzling turquoise waters just off Praslin's Anse Lazio.",
      lore: "Woven from living sea-glass and coral fronds, Corallume leaves trails of sparkling cyan caustics wherever it banks.",
      moves: [
        { name: "Lagoon Ribbon", cost: ["tide"], dmg: "45", text: "Sweeps translucent fins across shallow reefs in a dazzling arc." },
        { name: "Prism Undertow", cost: ["tide", "tide"], dmg: "95", text: "Summons a shimmering turquoise swell that sweeps targets off balance." },
      ],
      colors: { primary: 0x06b6d4, secondary: 0xf472b6, accent: 0xa5f3fc, glow: 0x22d3ee },
    },
    {
      id: "veloceon",
      name: "Veloceon",
      title: "Tropicbird Prism Wing",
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
      hint: "Soars high above La Digue's sculpted granite coast and turquoise shallows.",
      lore: "Streams twin ribbons of golden cloudlight behind its wings, riding warm trade winds above La Digue's peaks.",
      moves: [
        { name: "Tradewind Slice", cost: ["sky"], dmg: "55", text: "Dives past granite spires in a supersonic streak of cyan feathers." },
        { name: "Zenith Aurora", cost: ["sky", "sky"], dmg: "105", text: "Unfurls prism tail-streamers that refract sunlight into blinding arcs." },
      ],
      colors: { primary: 0x38bdf8, secondary: 0xfde047, accent: 0xffffff, glow: 0x7dd3fc },
    },

    // --- CAPE TOWN & WINELANDS (4) ---
    {
      id: "nebulion",
      name: "Nebulion",
      title: "Tablecloth Thunder Gryphon",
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
      hint: "Circles in the silver cloudbank right above Table Mountain's flat summit.",
      lore: "Born where the southeaster spills white cloud over Table Mountain's rim, Nebulion crackles with violet sandstone lightning.",
      moves: [
        { name: "Southeaster Gale", cost: ["storm", "sky"], dmg: "65", text: "Cascades down sheer cliffs in a roaring curtain of ionized mist." },
        { name: "Plateau Volt", cost: ["storm", "storm", "sky"], dmg: "135", text: "Strikes from the cloudbank with forked amethyst thunderbolts." },
      ],
      colors: { primary: 0x9333ea, secondary: 0xfef08a, accent: 0xe9d5ff, glow: 0xc084fc },
    },
    {
      id: "fynbosyr",
      name: "Fynbosyr",
      title: "Protea Antler Stag",
      element: "wild",
      mode: "land",
      viewId: "constantia",
      regionName: "Cape Town · Constantia",
      lon: 18.424,
      lat: -34.002,
      altOffset: 0.012,
      hp: 130,
      rarity: "Rare",
      weakness: "flame",
      resistance: "abyss",
      retreat: 2,
      hint: "Wanders the flowering slopes between Kirstenbosch and Constantia's vineyards.",
      lore: "Its crown of luminous king-protea petals blooms in unison each spring, scattering golden pollen across the valley.",
      moves: [
        { name: "Petal Crown", cost: ["wild"], dmg: "50", text: "Releases a fragrant storm of razor-bright fynbos blossoms." },
        { name: "Kirstenbosch Chorus", cost: ["wild", "spirit"], dmg: "100", text: "Awakens ancient forest roots in a chorus of emerald light." },
      ],
      colors: { primary: 0x22c55e, secondary: 0xf43f5e, accent: 0xfde68a, glow: 0x4ade80 },
    },
    {
      id: "ignisaur",
      name: "Ignisaur",
      title: "Beacon Cliff Salamander",
      element: "flame",
      mode: "land",
      viewId: "capepoint",
      regionName: "Cape Point",
      lon: 18.486,
      lat: -34.349,
      altOffset: 0.014,
      hp: 135,
      rarity: "Radiant",
      weakness: "tide",
      resistance: "wild",
      retreat: 2,
      hint: "Basks on the dramatic ocean headlands overlooking Cape Point Lighthouse.",
      lore: "Sailors once mistook Ignisaur's blazing crest for a second lighthouse guiding ships safely past the roaring Cape cliffs.",
      moves: [
        { name: "Beacon Flare", cost: ["flame"], dmg: "60", text: "Ignites its dorsal crest to pierce the thickest Atlantic sea fog." },
        { name: "Magma Promontory", cost: ["flame", "flame", "sand"], dmg: "125", text: "Sends glowing amber sparks cascading down the sheer sea cliffs." },
      ],
      colors: { primary: 0xf97316, secondary: 0xfacc15, accent: 0xffedd5, glow: 0xfb923c },
    },
    {
      id: "vintalis",
      name: "Vintalis",
      title: "Lantern Valley Moth-Fox",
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
      hint: "Floats between Stellenbosch and Franschhoek beneath Simonsberg's peaks.",
      lore: "Carries twin floating amber orbs over sunlit vineyards at dusk, whispering autumn warmth into the valley breezes.",
      moves: [
        { name: "Velvet Dusk", cost: ["spirit"], dmg: "45", text: "Dances in silent magenta arcs, confusing foes with twin afterimages." },
        { name: "Harvest Lantern", cost: ["spirit", "spirit"], dmg: "105", text: "Detonates its glowing dusk orbs in a shower of rose-gold starlight." },
      ],
      colors: { primary: 0xec4899, secondary: 0xf59e0b, accent: 0xfce7f3, glow: 0xf472b6 },
    },

    // --- DUBAI (4) ---
    {
      id: "miragynx",
      name: "Miragynx",
      title: "Spire Prism Falcon",
      element: "mirage",
      mode: "fly",
      viewId: "downtown",
      regionName: "Dubai · Downtown",
      lon: 55.275,
      lat: 25.198,
      altOffset: 0.21,
      hp: 145,
      rarity: "Holo Legend",
      weakness: "abyss",
      resistance: "sand",
      retreat: 1,
      hint: "Wheels high through the shimmering air right above Burj Khalifa's spire.",
      lore: "Sculpted from desert heat-shimmer and refracted skyscraper light, Miragynx splits into three prismatic silhouettes in mid-flight.",
      moves: [
        { name: "Refraction Dive", cost: ["mirage", "sky"], dmg: "75", text: "Strikes from a dazzling blind spot bent by desert mirage light." },
        { name: "Kaleidoscope Spire", cost: ["mirage", "mirage", "sky"], dmg: "140", text: "Rings the skyline in iridescent beams that shimmer across the clouds." },
      ],
      colors: { primary: 0xd946ef, secondary: 0x2dd4bf, accent: 0xfef9c3, glow: 0xe879f9 },
    },
    {
      id: "dunewyrm",
      name: "Dunewyrm",
      title: "Golden Crescent Drake",
      element: "sand",
      mode: "land",
      viewId: "palm",
      regionName: "Dubai · Palm Jumeirah",
      lon: 55.125,
      lat: 25.134,
      altOffset: 0.015,
      hp: 155,
      rarity: "Mythic",
      weakness: "tide",
      resistance: "storm",
      retreat: 3,
      hint: "Coils along the sunlit golden sands of Palm Jumeirah's outer crescent.",
      lore: "Armoured in sun-baked Arabian quartz plates and pearl ridges, Dunewyrm sculpts miniature dunes that sparkle like spun gold.",
      moves: [
        { name: "Sirocco Coil", cost: ["sand", "sand"], dmg: "70", text: "Whips shimmering golden sand into a protective whirlwind barrier." },
        { name: "Crescent Quake", cost: ["sand", "sand", "flame"], dmg: "130", text: "Sends a resonant golden wave sweeping across every frond and cove." },
      ],
      colors: { primary: 0xf59e0b, secondary: 0xfef08a, accent: 0xfffbeb, glow: 0xfbbf24 },
    },
    {
      id: "oasiray",
      name: "Oasiray",
      title: "Archipelago Pearl Serpent",
      element: "tide",
      mode: "swim",
      viewId: "world",
      regionName: "Dubai · The World",
      lon: 55.168,
      lat: 25.224,
      altOffset: 0.012,
      hp: 125,
      rarity: "Rare",
      weakness: "storm",
      resistance: "sand",
      retreat: 1,
      hint: "Weaves gracefully between the sandy islets of The World archipelago.",
      lore: "Threads through the calm turquoise lagoons inside the breakwater, gathering luminous Gulf pearls along its dorsal fins.",
      moves: [
        { name: "Pearl Ripple", cost: ["tide"], dmg: "50", text: "Sends concentric opalescent rings rippling across calm shallow bays." },
        { name: "Archipelago Surge", cost: ["tide", "mirage"], dmg: "100", text: "Summons mirror-bright waves that reflect the horizon from every angle." },
      ],
      colors: { primary: 0x14b8a6, secondary: 0x38bdf8, accent: 0xccfbf1, glow: 0x2dd4bf },
    },
    {
      id: "voltaria",
      name: "Voltaria",
      title: "Neon Channel Sea-Ray",
      element: "storm",
      mode: "swim",
      viewId: "marina",
      regionName: "Dubai · Marina",
      lon: 55.134,
      lat: 25.083,
      altOffset: 0.012,
      hp: 130,
      rarity: "Radiant",
      weakness: "sand",
      resistance: "tide",
      retreat: 1,
      hint: "Cruises the glowing canal channel between Dubai Marina and Bluewaters.",
      lore: "Absorbs the electric shimmer of Marina's towers at night, pulsing with violet and cyan arcs beneath the yachts.",
      moves: [
        { name: "Neon Glide", cost: ["storm"], dmg: "55", text: "Skims the canal surface leaving crackling violet trails behind." },
        { name: "Harbour Arc", cost: ["storm", "tide"], dmg: "115", text: "Discharges a luminous lattice of electric rings across the water." },
      ],
      colors: { primary: 0x8b5cf6, secondary: 0x22d3ee, accent: 0xf5d0fe, glow: 0xa855f7 },
    },
  ];

  // ------------------------------------------------------------------------
  // Procedural 3D Sculpted Creature Builder (Three.js r147)
  // ------------------------------------------------------------------------
  function makeMat(hex, opts) {
    return new THREE.MeshStandardMaterial(
      Object.assign(
        {
          color: hex,
          roughness: 0.28,
          metalness: 0.22,
          emissive: hex,
          emissiveIntensity: 0.24,
        },
        opts || {}
      )
    );
  }

  function addEyes(parent, x, y, z, scale) {
    const s = scale || 1;
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0b1022 });
    [-1, 1].forEach((side) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 10, 10), eyeMat);
      e.position.set(side * x, y, z);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 8, 8), pupilMat);
      p.position.set(0, 0, 0.08 * s);
      e.add(p);
      parent.add(e);
    });
  }

  function buildCreatureMesh(c) {
    const root = new THREE.Group();
    root.userData.creatureId = c.id;
    const parts = { wings: [], fins: [], tail: [], orbs: [], crest: null, body: null };

    const mPrimary = makeMat(c.colors.primary, { emissiveIntensity: 0.28 });
    const mSecondary = makeMat(c.colors.secondary, { emissiveIntensity: 0.42, roughness: 0.2 });
    const mAccent = makeMat(c.colors.accent, { emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.1 });
    const mGlow = new THREE.MeshBasicMaterial({ color: c.colors.glow, transparent: true, opacity: 0.78 });

    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);
    parts.body = bodyGroup;

    if (c.id === "nautilux") {
      // Spiral chambered crystal nautilus with glowing tentacles
      const shellGroup = new THREE.Group();
      for (let i = 0; i < 11; i++) {
        const ang = i * 0.56;
        const rad = 0.14 + i * 0.055;
        const dist = 0.08 + i * 0.052;
        const seg = new THREE.Mesh(new THREE.OctahedronGeometry(rad, 1), i % 2 === 0 ? mPrimary : mSecondary);
        seg.position.set(0, Math.sin(ang) * dist + 0.15, Math.cos(ang) * dist - 0.15);
        shellGroup.add(seg);
      }
      bodyGroup.add(shellGroup);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), mSecondary);
      head.position.set(0, -0.05, 0.45);
      bodyGroup.add(head);
      addEyes(head, 0.2, 0.08, 0.26, 0.9);
      for (let t = 0; t < 6; t++) {
        const a = (t / 6) * Math.PI * 2;
        const tent = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.72, 7), mAccent);
        tent.rotation.x = Math.PI * 0.58;
        tent.position.set(Math.cos(a) * 0.2, -0.15 + Math.sin(a) * 0.16, 0.85);
        bodyGroup.add(tent);
        parts.tail.push(tent);
      }
    } else if (c.id === "solfond") {
      // Crystal Rainforest Tortoise with fern spires on its dome
      const shell = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7, 1), mPrimary);
      shell.scale.set(1.05, 0.72, 1.2);
      shell.position.y = 0.36;
      bodyGroup.add(shell);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 8, 18), mSecondary);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.04, 1.16, 1);
      rim.position.y = 0.16;
      bodyGroup.add(rim);
      // Glowing crystal ferns on shell
      for (let i = 0; i < 5; i++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.65, 5), i === 0 ? mAccent : mSecondary);
        const a = (i / 5) * Math.PI * 2;
        frond.position.set(Math.cos(a) * 0.24, 0.85, Math.sin(a) * 0.28);
        frond.rotation.z = Math.cos(a) * 0.35;
        frond.rotation.x = Math.sin(a) * 0.35;
        bodyGroup.add(frond);
        parts.orbs.push(frond);
      }
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mAccent);
      head.position.set(0, 0.28, 0.88);
      bodyGroup.add(head);
      addEyes(head, 0.15, 0.06, 0.2, 0.85);
      // 4 sturdy legs
      [[-0.48, 0.45], [0.48, 0.45], [-0.46, -0.45], [0.46, -0.45]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.34, 8), mPrimary);
        leg.position.set(lx, 0.02, lz);
        bodyGroup.add(leg);
      });
    } else if (c.id === "corallume" || c.id === "voltaria") {
      // Sculpted luminous manta / electric sea-ray with sweeping wings
      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 1), mPrimary);
      torso.scale.set(1.1, 0.38, 1.55);
      bodyGroup.add(torso);
      addEyes(torso, 0.24, 0.08, 0.45, 0.8);
      [-1, 1].forEach((side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.32, 0, 0.05);
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 4), mSecondary);
        wing.rotation.z = -side * (Math.PI / 2);
        wing.scale.set(0.22, 1.0, 1.25);
        wing.position.set(side * 0.52, 0, -0.05);
        pivot.add(wing);
        const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mAccent);
        tip.position.set(side * 1.05, 0.02, -0.1);
        pivot.add(tip);
        bodyGroup.add(pivot);
        parts.wings.push({ pivot, side });
      });
      // Ribbon tail segments
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 - i * 0.022, 0), i % 2 ? mAccent : mSecondary);
        seg.position.set(0, 0, -0.68 - i * 0.28);
        bodyGroup.add(seg);
        parts.tail.push(seg);
      }
    } else if (c.id === "veloceon" || c.id === "nebulion" || c.id === "miragynx") {
      // Majestic winged sky/storm/mirage creature (tropicbird / thunder gryphon / prism falcon)
      const chest = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), mPrimary);
      chest.scale.set(0.88, 0.85, 1.45);
      bodyGroup.add(chest);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.27, 0), mAccent);
      head.position.set(0, 0.24, 0.62);
      bodyGroup.add(head);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 5), mSecondary);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.2, 0.94);
      bodyGroup.add(beak);
      addEyes(head, 0.16, 0.04, 0.16, 0.78);
      // Crest crown
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 5), mSecondary);
      crest.position.set(0, 0.54, 0.52);
      crest.rotation.x = -0.45;
      bodyGroup.add(crest);
      parts.crest = crest;

      // Articulated layered wings
      [-1, 1].forEach((side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.28, 0.12, 0.08);
        const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.46), mPrimary);
        w1.position.set(side * 0.48, 0, -0.05);
        pivot.add(w1);
        const w2 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 4), mSecondary);
        w2.rotation.z = -side * Math.PI / 2;
        w2.scale.set(0.25, 1, 1.15);
        w2.position.set(side * 1.15, 0.02, -0.14);
        pivot.add(w2);
        const feather = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mAccent);
        feather.position.set(side * 0.88, 0.06, -0.26);
        pivot.add(feather);
        bodyGroup.add(pivot);
        parts.wings.push({ pivot, side });
      });

      // Flowing ribbon tail feathers
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.15 - i * 0.02, 0), i % 2 === 0 ? mSecondary : mAccent);
        f.scale.set(0.7, 0.35, 1.8);
        f.position.set(0, -0.02 - i * 0.03, -0.68 - i * 0.32);
        bodyGroup.add(f);
        parts.tail.push(f);
      }
    } else if (c.id === "fynbosyr") {
      // Protea Antler Stag
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 1.05), mPrimary);
      torso.position.y = 0.42;
      bodyGroup.add(torso);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.56, 8), mPrimary);
      neck.position.set(0, 0.78, 0.44);
      neck.rotation.x = 0.28;
      bodyGroup.add(neck);
      const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 1), mAccent);
      head.scale.set(0.85, 0.85, 1.25);
      head.position.set(0, 1.04, 0.62);
      bodyGroup.add(head);
      addEyes(head, 0.14, 0.05, 0.18, 0.72);
      // Flowering Protea crystal antlers
      [-1, 1].forEach((side) => {
        const ant = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.65, 5), mSecondary);
        ant.position.set(side * 0.22, 1.38, 0.55);
        ant.rotation.z = -side * 0.45;
        bodyGroup.add(ant);
        const blossom = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mSecondary);
        blossom.position.set(side * 0.38, 1.62, 0.54);
        bodyGroup.add(blossom);
        parts.orbs.push(blossom);
      });
      [[-0.2, 0.36], [0.2, 0.36], [-0.2, -0.36], [0.2, -0.36]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.58, 7), mPrimary);
        leg.position.set(lx, 0.04, lz);
        bodyGroup.add(leg);
      });
    } else if (c.id === "ignisaur") {
      // Volcanic Beacon Salamander-Drake
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), mPrimary);
      torso.scale.set(0.95, 0.72, 1.55);
      torso.position.y = 0.28;
      bodyGroup.add(torso);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), mPrimary);
      head.position.set(0, 0.46, 0.74);
      bodyGroup.add(head);
      addEyes(head, 0.16, 0.06, 0.2, 0.82);
      // Blazing lighthouse crest spines
      for (let i = 0; i < 5; i++) {
        const spine = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.38 + (i === 1 ? 0.2 : 0), 5), mSecondary);
        spine.position.set(0, 0.66 - i * 0.06, 0.52 - i * 0.34);
        spine.rotation.x = -0.3;
        bodyGroup.add(spine);
        parts.orbs.push(spine);
      }
      for (let i = 0; i < 4; i++) {
        const tseg = new THREE.Mesh(new THREE.OctahedronGeometry(0.18 - i * 0.03, 0), i % 2 ? mSecondary : mPrimary);
        tseg.position.set(0, 0.2, -0.68 - i * 0.26);
        bodyGroup.add(tseg);
        parts.tail.push(tseg);
      }
    } else if (c.id === "vintalis") {
      // Lantern Valley Moth-Fox with twin glowing orbs
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), mPrimary);
      torso.scale.set(0.9, 0.85, 1.3);
      bodyGroup.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mAccent);
      head.position.set(0, 0.22, 0.48);
      bodyGroup.add(head);
      addEyes(head, 0.14, 0.04, 0.2, 0.78);
      [-1, 1].forEach((side) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.35, 5), mPrimary);
        ear.position.set(side * 0.17, 0.52, 0.44);
        ear.rotation.z = -side * 0.3;
        bodyGroup.add(ear);
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.25, 0.1, 0);
        const w = new THREE.Mesh(new THREE.CircleGeometry(0.55, 6), makeMat(c.colors.primary, { side: THREE.DoubleSide, emissiveIntensity: 0.45 }));
        w.rotation.x = -Math.PI / 2;
        w.position.set(side * 0.48, 0, -0.06);
        pivot.add(w);
        bodyGroup.add(pivot);
        parts.wings.push({ pivot, side });
      });
      // Floating twin amber lanterns
      [-1, 1].forEach((side) => {
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), mSecondary);
        orb.position.set(side * 0.78, 0.42, 0.25);
        bodyGroup.add(orb);
        parts.orbs.push(orb);
      });
    } else {
      // Dunewyrm & Oasiray: Undulating golden dune drake / turquoise pearl sea-serpent
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), mPrimary);
      head.position.set(0, 0.32, 0.78);
      bodyGroup.add(head);
      addEyes(head, 0.18, 0.08, 0.22, 0.85);
      // Horns / pearl crest
      [-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.44, 5), mSecondary);
        horn.position.set(side * 0.2, 0.62, 0.64);
        horn.rotation.x = -0.5;
        horn.rotation.z = -side * 0.3;
        bodyGroup.add(horn);
      });
      for (let i = 0; i < 6; i++) {
        const rad = 0.32 - i * 0.036;
        const seg = new THREE.Mesh(new THREE.OctahedronGeometry(rad, 1), i % 2 === 0 ? mPrimary : mSecondary);
        seg.position.set(Math.sin(i * 0.85) * 0.24, 0.25 + Math.cos(i * 0.9) * 0.08, 0.35 - i * 0.33);
        bodyGroup.add(seg);
        parts.tail.push(seg);
      }
    }

    // Floating halo ring beneath / around creature for enchanted visibility
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.025, 6, 28), mGlow);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.25;
    root.add(ring);
    parts.ring = ring;

    root.userData.parts = parts;
    return root;
  }

  function animateCreature(mesh, c, t, basePos) {
    const parts = mesh.userData.parts;
    if (!parts) return;

    if (c.mode === "fly") {
      // Gentle figure-8 soaring orbit so flying creatures look alive yet stay framed!
      const ox = Math.sin(t * 0.75) * 0.035;
      const oz = Math.sin(t * 1.5) * 0.02;
      const oy = Math.sin(t * 2.1) * 0.015;
      mesh.position.set(basePos.x + ox, basePos.y + oy, basePos.z + oz);
      mesh.rotation.y = Math.atan2(Math.cos(t * 0.75) * 0.035, Math.cos(t * 1.5) * 0.04);
      mesh.rotation.z = -Math.sin(t * 0.75) * 0.16;
      parts.wings.forEach((w) => {
        w.pivot.rotation.z = w.side * (0.2 + Math.sin(t * 7.5) * 0.62);
      });
    } else if (c.mode === "swim") {
      const ox = Math.cos(t * 0.65) * 0.028;
      const oz = Math.sin(t * 0.65) * 0.028;
      const oy = Math.sin(t * 2.4) * 0.006;
      mesh.position.set(basePos.x + ox, basePos.y + oy, basePos.z + oz);
      mesh.rotation.y = -t * 0.65;
      parts.wings.forEach((w) => {
        w.pivot.rotation.z = w.side * Math.sin(t * 3.8) * 0.36;
      });
    } else {
      // Land creature: breathing bob + proud look-around
      mesh.position.set(basePos.x, basePos.y + Math.abs(Math.sin(t * 2.2)) * 0.008, basePos.z);
      mesh.rotation.y = Math.sin(t * 0.7) * 0.45;
    }

    // Tail undulation
    parts.tail.forEach((seg, idx) => {
      seg.position.x = Math.sin(t * 4.2 - idx * 0.75) * (0.06 + idx * 0.035);
    });

    // Floating orbs / crystal spines pulse
    parts.orbs.forEach((orb, idx) => {
      orb.rotation.y = t * 1.8 + idx;
      const s = 0.92 + Math.sin(t * 3.5 + idx) * 0.12;
      orb.scale.setScalar(s);
    });

    if (parts.ring) {
      parts.ring.rotation.z = t * 0.9;
      const rs = 0.92 + Math.sin(t * 2.6) * 0.1;
      parts.ring.scale.set(rs, rs, 1);
    }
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
  let cardCreature = null;
  let cardAnimId = 0;
  let cardUserRotY = 0.35;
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
    cardCreature = null;
  }

  function mountCardPreview(container, creature) {
    // Reuse or cleanly recreate single WebGL renderer (disposed on close)
    if (cardMesh && cardScene) {
      cardScene.remove(cardMesh);
      disposeObject3D(cardMesh);
      cardMesh = null;
    }
    cardCreature = creature;
    cardUserRotY = 0.35;

    if (!window.THREE) return;
    if (!cardRenderer) {
      try {
        cardRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
        cardRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        cardRenderer.outputEncoding = THREE.sRGBEncoding;
      } catch (_) {
        return;
      }
      cardScene = new THREE.Scene();
      cardCamera = new THREE.PerspectiveCamera(36, 1.55, 0.1, 30);
      cardCamera.position.set(0, 1.05, 3.35);
      cardCamera.lookAt(0, 0.25, 0);

      const amb = new THREE.AmbientLight(0xffffff, 0.85);
      cardScene.add(amb);
      const key = new THREE.DirectionalLight(0xfff5dc, 1.25);
      key.position.set(3, 5, 4);
      cardScene.add(key);
      const rim = new THREE.DirectionalLight(0x38bdf8, 0.9);
      rim.position.set(-4, 2, -3);
      cardScene.add(rim);
    }

    container.innerHTML = "";
    const w = Math.max(220, container.clientWidth || 280);
    const h = Math.max(140, container.clientHeight || 168);
    cardRenderer.setSize(w, h, false);
    cardRenderer.domElement.style.width = "100%";
    cardRenderer.domElement.style.height = "100%";
    cardRenderer.domElement.style.display = "block";
    cardCamera.aspect = w / h;
    cardCamera.updateProjectionMatrix();
    container.appendChild(cardRenderer.domElement);

    cardMesh = buildCreatureMesh(creature);
    cardMesh.scale.setScalar(0.92);
    cardScene.add(cardMesh);

    const basePos = new THREE.Vector3(0, 0.1, 0);
    const t0 = performance.now();

    function loop(now) {
      if (!cardRenderer || !cardMesh) return;
      cardAnimId = requestAnimationFrame(loop);
      if (document.hidden) return;
      const t = (now - t0) * 0.001;
      animateCreature(cardMesh, creature, t, basePos);
      if (!cardDragging) cardUserRotY += 0.011;
      cardMesh.rotation.y = cardUserRotY;
      cardMesh.position.set(0, 0.12 + Math.sin(t * 2.2) * 0.07, 0);
      cardRenderer.render(cardScene, cardCamera);
    }
    if (cardAnimId) cancelAnimationFrame(cardAnimId);
    cardAnimId = requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------------
  // Foil Tilt & Shine Controller (pointer + device orientation)
  // ------------------------------------------------------------------------
  let activeFoilEl = null;
  let tiltCleanup = null;

  function attachFoilTilt(cardEl, stageEl) {
    if (tiltCleanup) tiltCleanup();
    activeFoilEl = cardEl;

    function setTilt(nx, ny) {
      // nx, ny in [-1, 1]
      const rx = (-ny * 11).toFixed(2);
      const ry = (nx * 13).toFixed(2);
      const gx = (50 + nx * 38).toFixed(1);
      const gy = (50 + ny * 38).toFixed(1);
      cardEl.style.setProperty("--rx", rx + "deg");
      cardEl.style.setProperty("--ry", ry + "deg");
      cardEl.style.setProperty("--gx", gx + "%");
      cardEl.style.setProperty("--gy", gy + "%");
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

    function onStageDown(e) {
      cardDragging = true;
      cardDragX = e.clientX;
    }

    function onUp() {
      cardDragging = false;
    }

    function onOrient(e) {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 28));
      const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 28));
      setTilt(nx, ny);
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
      activeFoilEl = null;
    };
  }

  // ------------------------------------------------------------------------
  // Render Trading Card HTML
  // ------------------------------------------------------------------------
  function renderElementPip(elId, size) {
    const el = ELEMENTS[elId] || ELEMENTS.tide;
    const px = size || 20;
    return `<span class="el-pip" style="width:${px}px;height:${px}px;background:${el.color};box-shadow:0 0 8px ${el.color}88;" title="${el.label}">${el.icon}</span>`;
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
              ${renderElementPip(el.id, 26)}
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

  // Export clean API
  window.HOLO_FANTASY = {
    ELEMENTS,
    CREATURES,
    buildCreatureMesh,
    animateCreature,
    getCreaturesForView(viewId) {
      return CREATURES.filter((c) => c.viewId === viewId);
    },
    getCreatureById(id) {
      return CREATURES.find((c) => c.id === id);
    },
    getFoundSet() {
      return foundSet;
    },
    isFound(id) {
      return foundSet.has(id);
    },
    markFound,
    getFoundCount() {
      return foundSet.size;
    },
    getTotalCount() {
      return CREATURES.length;
    },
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
