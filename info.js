/* ==========================================================================
   Holo Atlas — Regions, Views, Palettes & Landmark Encyclopedia (info.js)
   ========================================================================== */

window.ATLAS_GROUPS = [
  {
    id: "seychelles",
    label: "Seychelles",
    shortLabel: "Seychelles",
    accent: "#00d4aa",
    paperPalette: [
      "#2fc983", // 0: lowland
      "#12b05a", // 1: park / dense jungle
      "#ffd84d", // 2: beach / sand
      "#ff8a73", // 3: town / urban
      "#17a889", // 4: hills
      "#0e8a7a", // 5: highland
      "#7d6bff", // 6: rock / granite
      "#c8a8ff", // 7: summit
    ],
    buildingPalette: {
      walls: ["#fff9ef", "#ffe6cf", "#e5fbff"],
      roofs: ["#ff5d5d", "#ff9f1c", "#00b4d8"],
    },
    waterTheme: {
      shallow: "#1af0d2",
      mid: "#00a6c7",
      deep: "#04254d",
      paperShallow: "#32f2db",
      paperDeep: "#0082b4",
    },
  },
  {
    id: "cape",
    label: "Cape Town & Winelands",
    shortLabel: "Cape Town",
    accent: "#8b5cf6",
    paperPalette: [
      "#a5d63f", // 0: lowland
      "#35c25a", // 1: park / fynbos
      "#ffc94a", // 2: beach / sand
      "#f4845f", // 3: town / urban
      "#f2b134", // 4: hills
      "#e05780", // 5: highland
      "#6c5ce7", // 6: rock / cliffs
      "#fbf7ff", // 7: summit
    ],
    buildingPalette: {
      walls: ["#fff8f0", "#f4ecff", "#ffefd5"],
      roofs: ["#00c2cb", "#ff5e78", "#5f3dc4"],
    },
    waterTheme: {
      shallow: "#18d4cc",
      mid: "#0077b6",
      deep: "#071b40",
      paperShallow: "#2be3d4",
      paperDeep: "#145da0",
    },
  },
  {
    id: "dubai",
    label: "Dubai",
    shortLabel: "Dubai",
    accent: "#f59e0b",
    paperPalette: [
      "#ff9433", // 0: lowland / desert
      "#3ddc84", // 1: park / oasis
      "#ffd166", // 2: beach / golden sand
      "#ff7eb3", // 3: town / urban
      "#ff9248", // 4: hills / dunes
      "#f25c7a", // 5: highland
      "#9b5de5", // 6: rock / ridge
      "#fff6e5", // 7: summit
    ],
    buildingPalette: {
      walls: ["#f0fbff", "#fff7e6", "#eef2ff"],
      roofs: ["#00bbf9", "#f15bb5", "#fee440"],
    },
    waterTheme: {
      shallow: "#24f0d8",
      mid: "#00a8cc",
      deep: "#062c54",
      paperShallow: "#39f5de",
      paperDeep: "#0089ba",
    },
  },
];

window.ATLAS_VIEWS = [
  // ---- SEYCHELLES ----
  {
    id: "seychelles",
    group: "seychelles",
    nav: "Islands",
    name: "Seychelles",
    subtitle: "Granitic Inner Islands Archipelago",
    tz: "Indian/Mahe",
    accent: "#00d4aa",
    cover: "#073b4c",
    az: -24,
    el: 44,
    dist: 1.32,
  },
  {
    id: "mahe",
    group: "seychelles",
    nav: "Mahé",
    name: "Mahé",
    subtitle: "Victoria, Beau Vallon & Morne Seychellois",
    tz: "Indian/Mahe",
    accent: "#16d690",
    cover: "#0b4a3e",
    az: -32,
    el: 38,
    dist: 1.24,
  },
  {
    id: "victoria",
    group: "seychelles",
    nav: "Victoria",
    name: "Victoria",
    subtitle: "Capital Harbour, Clocktower & Eden Island",
    tz: "Indian/Mahe",
    accent: "#22d3ee",
    cover: "#0c4a6e",
    az: -28,
    el: 36,
    dist: 1.15,
    detail: true,
    parent: "mahe",
  },
  {
    id: "praslin",
    group: "seychelles",
    nav: "Praslin",
    name: "Praslin",
    subtitle: "Vallée de Mai & Anse Lazio",
    tz: "Indian/Mahe",
    accent: "#06b6d4",
    cover: "#083344",
    az: -18,
    el: 40,
    dist: 1.22,
  },
  {
    id: "ladigue",
    group: "seychelles",
    nav: "La Digue",
    name: "La Digue",
    subtitle: "Granite Boulders & Turquoise Coves",
    tz: "Indian/Mahe",
    accent: "#f59e0b",
    cover: "#422006",
    az: -42,
    el: 40,
    dist: 1.18,
  },

  // ---- CAPE TOWN & WINELANDS ----
  {
    id: "citybowl",
    group: "cape",
    nav: "City Bowl",
    name: "City Bowl & Table Mountain",
    subtitle: "Iconic Flat Summit & Atlantic Seaboard",
    tz: "Africa/Johannesburg",
    accent: "#8b5cf6",
    cover: "#2e1065",
    az: 24,
    el: 35,
    dist: 1.2,
  },
  {
    id: "constantia",
    group: "cape",
    nav: "Constantia",
    name: "Constantia",
    subtitle: "Historic Wine Valley & Kirstenbosch",
    tz: "Africa/Johannesburg",
    accent: "#ec4899",
    cover: "#500724",
    az: 36,
    el: 38,
    dist: 1.22,
  },
  {
    id: "peninsula",
    group: "cape",
    nav: "Peninsula",
    name: "Cape Peninsula",
    subtitle: "Chapman's Peak to Boulders Beach",
    tz: "Africa/Johannesburg",
    accent: "#3b82f6",
    cover: "#172554",
    az: 44,
    el: 38,
    dist: 1.26,
  },
  {
    id: "capepoint",
    group: "cape",
    nav: "Cape Point",
    name: "Cape Point",
    subtitle: "Cape of Good Hope & Dramatic Sea Cliffs",
    tz: "Africa/Johannesburg",
    accent: "#f97316",
    cover: "#431407",
    az: -34,
    el: 36,
    dist: 1.2,
  },
  {
    id: "winelands",
    group: "cape",
    nav: "Winelands",
    name: "Cape Winelands",
    subtitle: "Stellenbosch & Franschhoek Valleys",
    tz: "Africa/Johannesburg",
    accent: "#a855f7",
    cover: "#3b0764",
    az: -28,
    el: 40,
    dist: 1.26,
  },

  // ---- DUBAI ----
  {
    id: "downtown",
    group: "dubai",
    nav: "Downtown",
    name: "Downtown Dubai",
    subtitle: "Burj Khalifa, Dubai Mall & Canal",
    tz: "Asia/Dubai",
    accent: "#f59e0b",
    cover: "#451a03",
    az: -36,
    el: 34,
    dist: 1.15,
  },
  {
    id: "palm",
    group: "dubai",
    nav: "Palm Jumeirah",
    name: "Palm Jumeirah",
    subtitle: "Iconic Fronds & Crescent Island",
    tz: "Asia/Dubai",
    accent: "#fb7185",
    cover: "#4c0519",
    az: -24,
    el: 43,
    dist: 1.22,
  },
  {
    id: "world",
    group: "dubai",
    nav: "The World",
    name: "The World Islands",
    subtitle: "Archipelago Sculpted From the Gulf",
    tz: "Asia/Dubai",
    accent: "#14b8a6",
    cover: "#042f2e",
    az: -20,
    el: 46,
    dist: 1.24,
  },
  {
    id: "marina",
    group: "dubai",
    nav: "Marina",
    name: "Dubai Marina",
    subtitle: "Skyscraper Canyon & Bluewaters",
    tz: "Asia/Dubai",
    accent: "#a855f7",
    cover: "#2e1065",
    az: -40,
    el: 35,
    dist: 1.16,
  },
  {
    id: "olddubai",
    group: "dubai",
    nav: "Old Dubai",
    name: "Old Dubai & The Creek",
    subtitle: "Al Fahidi Wind Towers & Heritage Souks",
    tz: "Asia/Dubai",
    accent: "#f97316",
    cover: "#431407",
    az: -30,
    el: 38,
    dist: 1.18,
  },
];

window.LANDMARK_INFO = {
  // ---- SEYCHELLES ----
  mahe: {
    desc: "Mahé is the largest island of the Seychelles archipelago, home to the capital city Victoria, cloud-forest granite peaks, and more than 65 crescent beaches wrapped in coral reefs.",
  },
  praslin: {
    desc: "Praslin is the second-largest granitic island of Seychelles, celebrated for the ancient coco de mer palm forest of Vallée de Mai and the powdery white sands of Anse Lazio.",
  },
  ladigue: {
    desc: "La Digue is a tranquil bicycle-friendly island renowned for its sculpted pink-grey granite boulders, shallow turquoise lagoons, and timeless island villages.",
  },
  sainte_anne: {
    desc: "Sainte Anne Marine National Park protects six lush islands off the east coast of Mahé, sheltering vibrant coral gardens, seagrass beds, and hawksbill sea turtles.",
  },
  curieuse: {
    desc: "Curieuse Island is a protected granite sanctuary just north of Praslin, famous for its red earth, mangrove boardwalks, and a thriving colony of free-roaming Aldabra giant tortoises.",
  },
  victoria: {
    desc: "Victoria is one of the world's smallest national capitals, nestled on Mahé's northeastern coast beneath rugged granite cliffs and facing a deep natural harbour. Tap Open View to explore Victoria up close.",
  },
  morne_seychellois: {
    desc: "Rising to 905 m, Morne Seychellois is the highest peak in the Seychelles. Its misty granite ridge anchors a national park of rare pitcher plants, cinnamon trees, and sweeping ocean vistas.",
  },
  beau_vallon: {
    desc: "Beau Vallon is Mahé's most famous sweeping bay on the northwest coast, prized for calm reef-free turquoise waters, vibrant sunset markets, and views toward Silhouette Island.",
  },
  anse_intendance: {
    desc: "Set along Mahé's wild southern shore, Anse Intendance is a dramatic arc of dazzling white sand framed by takamaka trees, granite headlands, and rolling Indian Ocean surf.",
  },
  port_launay: {
    desc: "Port Launay is a sheltered marine national park on Mahé's western bay where emerald mangroves meet twin horseshoe beaches and seasonal whale sharks glide through clear shallows.",
  },
  eden_island: {
    desc: "Eden Island is a reclaimed residential marina island linked to Mahé by a bridge just south of Victoria, dotted with pastel Creole-style villas and deep-water yacht basins.",
  },
  clocktower: {
    desc: "Erected in 1903 as a silver-painted miniature replica of London's Little Ben, the Victoria Clocktower stands at the historic crossroads of Seychelles' capital.",
  },
  sir_selwyn_market: {
    desc: "Built in 1840 and renovated in lively Creole colours, Sir Selwyn Selwyn-Clarke Market is the bustling heart of Victoria, overflowing with tropical fruit, fresh red snapper, and vanilla spices.",
  },
  botanical_gardens: {
    desc: "Founded over a century ago on Mont Fleuri's slopes, the Seychelles National Botanical Gardens showcases towering coco de mer palms, spice groves, orchids, and centenarian giant tortoises.",
  },
  port_victoria: {
    desc: "Port Victoria is the maritime lifeline of the Seychelles, handling inter-island ferries to Praslin and La Digue, tuna fleets, and visiting ocean liners.",
  },
  eden_island_vic: {
    desc: "Eden Island Marina curves along the reclaimed eastern waterfront of Victoria, lined with superyacht berths, boardwalk cafés, and views up to Morne Seychellois.",
  },
  vallee_de_mai: {
    desc: "A UNESCO World Heritage prehistoric palm forest in the heart of Praslin, Vallée de Mai is the legendary native home of the giant double-lobed coco de mer nut and the rare Seychelles black parrot.",
  },
  anse_lazio: {
    desc: "Regularly ranked among the world's finest beaches, Anse Lazio curves along Praslin's northwest tip with crystalline turquoise water, silky coral sand, and massive granite outcrops.",
  },
  anse_georgette: {
    desc: "Tucked into a secluded cove on Praslin's northwest coast, Anse Georgette dazzles with translucent cyan water and steep palm-fringed hills.",
  },
  cote_dor: {
    desc: "Stretching along Praslin's northeastern shore at Anse Volbert, Côte d'Or is a gentle ribbon of calm shallow water overlooking Chauve Souris and Saint Pierre islets.",
  },
  fond_azore: {
    desc: "Fond Azore is the highest summit on Praslin, rising above dense palm-clad ridges with panoramic views across the surrounding inner islands.",
  },
  baie_sainte_anne: {
    desc: "Baie Sainte Anne is Praslin's picturesque main village and ferry harbour, nestled in a sheltered deep-green bay facing La Digue across the channel.",
  },
  anse_source_dargent: {
    desc: "Framed by towering wave-sculpted granite monoliths and a protective coral reef, Anse Source d'Argent on La Digue is one of the most photographed beaches on Earth.",
  },
  nid_daigle: {
    desc: "Nid d'Aigle ('Eagle's Nest') crowns the centre of La Digue at 333 m, rewarding hikers with 360-degree views of Félicité, Praslin, and the turquoise reef shelf.",
  },
  la_passe: {
    desc: "La Passe is La Digue's charming harbourfront settlement where wooden schooners and ferries dock beside bicycle lanes, colourful cafés, and old vanilla plantations.",
  },
  grand_anse: {
    desc: "On La Digue's wild southeastern coast, Grand Anse unfolds as a broad sweep of blinding-white sand backed by dramatic granite cliffs and turquoise breakers.",
  },
  anse_severe: {
    desc: "Just north of La Passe, Anse Sévère offers a calm, shallow coral-reef lagoon facing Praslin, famed for glowing sunsets and occasional wandering giant tortoises.",
  },

  // ---- CAPE TOWN & WINELANDS ----
  table_mountain: {
    desc: "Towering 1,085 m above Cape Town, Table Mountain's iconic flat sandstone plateau (culminating at Maclear's Beacon) hosts extraordinarily biodiverse Cape Floristic fynbos and its famed 'tablecloth' cloud.",
  },
  devils_peak: {
    desc: "Flanking the eastern edge of Table Mountain at 1,000 m, Devil's Peak forms the dramatic triangular silhouette overlooking the City Bowl and Table Bay.",
  },
  lions_head: {
    desc: "Rising 669 m between Table Mountain and Signal Hill, Lion's Head is a beloved spiral-trail peak offering breathtaking 360-degree views over Camps Bay, Robben Island, and the city.",
  },
  signal_hill: {
    desc: "Forming the lion's rump above the Atlantic Seaboard, Signal Hill is home to Cape Town's historic Noon Gun and panoramic sunset lawns overlooking the ocean.",
  },
  va_waterfront: {
    desc: "Set around Cape Town's historic working harbour basins, the Victoria & Alfred Waterfront pairs 19th-century stone warehouses with marinas, galleries, and dramatic views of Table Mountain.",
  },
  bo_kaap: {
    desc: "Perched on the slopes of Signal Hill, Bo-Kaap is Cape Town's vibrant heritage quarter celebrated for its brightly painted Cape Malay terraced houses, cobbled streets, and aromatic spice kitchens.",
  },
  camps_bay: {
    desc: "Backed by the serrated cliffs of the Twelve Apostles, Camps Bay is an iconic palm-lined crescent of white sand and tidal rock pools along the Atlantic Seaboard.",
  },
  kirstenbosch: {
    desc: "Nestled against the lush eastern slopes of Table Mountain, Kirstenbosch National Botanical Garden is a world-renowned sanctuary of indigenous South African fynbos, cycads, and a treetop canopy walkway.",
  },
  groot_constantia: {
    desc: "Founded in 1685, Groot Constantia is South Africa's oldest wine-producing estate, crowned by a graceful Cape Dutch gabled manor house surrounded by centuries-old oak avenues and vineyards.",
  },
  constantiaberg: {
    desc: "Rising above the Constantia Valley and Hout Bay, Constantiaberg is a rugged sandstone peak of the Table Mountain chain offering sweeping vistas across both False Bay and the Atlantic.",
  },
  hout_bay: {
    desc: "Cradled between Sentinel Peak and Chapman's Peak, Hout Bay is a lively coastal harbour town known for its fishing boats, Duiker Island seal colony, and broad sandy beach.",
  },
  klein_constantia: {
    desc: "Set high on the cool foothills of Constantiaberg, Klein Constantia produces the legendary sweet Vin de Constance, once prized by European monarchs and literary figures.",
  },
  chapmans_peak: {
    desc: "Towering sheer above the Atlantic Ocean, Chapman's Peak anchors one of the world's most dramatic coastal cliffside drives winding between Hout Bay and Noordhoek.",
  },
  noordhoek_beach: {
    desc: "Noordhoek's Long Beach stretches for eight untouched kilometres of gleaming white sand beneath Chapman's Peak, beloved by horseback riders, surfers, and ocean walkers.",
  },
  boulders_beach: {
    desc: "Sheltered among ancient granite boulders on False Bay near Simon's Town, Boulders Beach is famous for its charismatic, protected colony of wild African penguins.",
  },
  simons_town: {
    desc: "Simon's Town is a historic naval harbour town on the shores of False Bay, lined with Victorian buildings, yacht moorings, and coastal trails leading toward Cape Point.",
  },
  muizenberg: {
    desc: "Famous for its cheerful row of brightly painted Victorian bathing boxes, Muizenberg's gentle rolling waves make it the historic birthplace of South African surfing.",
  },
  kalk_bay: {
    desc: "A bohemian fishing harbour tucked between mountain cliffs and False Bay, Kalk Bay charms visitors with brightly painted trawlers, tidal rock pools, and vintage bookshops.",
  },
  cape_point_lighthouse: {
    desc: "Perched high on the razor-sharp cliffs at the southeastern tip of the Cape Peninsula, the historic Cape Point Lighthouse watches over turbulent ocean swells and soaring seabirds.",
  },
  cape_of_good_hope: {
    desc: "The iconic rocky promontory marking the southwestern corner of the African continent, rounded by Bartolomeu Dias in 1488 and rich with coastal fynbos, ostriches, and baboons.",
  },
  dias_beach: {
    desc: "Hidden in a dramatic amphitheatre of sheer cliffs between Cape Point and the Cape of Good Hope, Dias Beach is a pristine crescent of blindingly white sand and crashing emerald surf.",
  },
  vasco_da_gama_peak: {
    desc: "Rising sharply above the confluence of cliffs at Cape Point, Vasco da Gama Peak offers sweeping aerial views down onto Dias Beach and the endless Southern Ocean.",
  },
  buffels_bay: {
    desc: "A sheltered cove on the False Bay side of Cape Point Nature Reserve, Buffels Bay features calm turquoise tidal pools, grassy picnic dunes, and views across to the Hottentots Holland mountains.",
  },
  stellenbosch: {
    desc: "Founded in 1679 beneath the Jonkershoek peaks, Stellenbosch is South Africa's historic university and wine capital, famed for oak-lined avenues and whitewashed Cape Dutch architecture.",
  },
  franschhoek: {
    desc: "Cradled in a dramatic mountain amphitheatre, Franschhoek ('French Corner') was settled by Huguenot refugees in 1688 and is celebrated for fine dining, boutique cellars, and scenic passes.",
  },
  simonsberg: {
    desc: "A striking 1,390 m freestanding granite-and-sandstone massif dividing Stellenbosch, Paarl, and Franschhoek, nourishing some of the Cape Winelands' finest terroir on its slopes.",
  },
  jonkershoek: {
    desc: "The jagged Jonkershoek Mountains tower above Stellenbosch, shielding pristine waterfalls, crystal mountain streams, and lush indigenous fynbos valleys.",
  },
  boschendal: {
    desc: "One of the Cape's oldest and grandest wine estates, Boschendal nestles beneath the dramatic Groot Drakenstein cliffs between Stellenbosch and Franschhoek.",
  },
  huguenot_monument: {
    desc: "Standing at the head of Franschhoek's main avenue against towering mountain peaks, the three graceful arches of the Huguenot Monument honour the valley's 17th-century French settlers.",
  },

  // ---- DUBAI ----
  burj_khalifa: {
    desc: "Soaring to 828 metres, Burj Khalifa is the world's tallest building. Inspired by the desert Hymenocallis flower, its Y-shaped silver-glass tiers anchor the glowing heart of Downtown Dubai.",
  },
  dubai_mall: {
    desc: "Adjacent to Burj Khalifa, Dubai Mall is one of the largest shopping and entertainment destinations on Earth, housing a towering indoor aquarium, ice rink, and waterfront promenades.",
  },
  dubai_fountain: {
    desc: "Set on the 12-hectare turquoise Burj Khalifa Lake, The Dubai Fountain choreographs soaring water jets up to 150 metres high synchronized to music and thousands of lights.",
  },
  museum_of_the_future: {
    desc: "A shimmering stainless-steel torus inscribed with Arabic calligraphy along Sheikh Zayed Road, the Museum of the Future explores space, ecology, and tomorrow's technologies.",
  },
  business_bay: {
    desc: "Rising along the curving turquoise waters of the Dubai Water Canal just south of Downtown, Business Bay is a gleaming skyline district of sculptural towers and waterfront walkways.",
  },
  difc: {
    desc: "Dubai International Financial Centre centres around the monumental Gate Building and pedestrian Gate Village, blending cutting-edge glass towers with contemporary art galleries.",
  },
  atlantis: {
    desc: "Crowning the apex of Palm Jumeirah's outer crescent, Atlantis, The Palm is an iconic coral-pink resort arch flanked by sweeping turquoise lagoons and waterparks.",
  },
  atlantis_royal: {
    desc: "A bold cantilevered architectural landmark on the eastern crescent of Palm Jumeirah, stacked with sky-gardens, terraced pools, and panoramic Arabian Gulf views.",
  },
  the_pointe: {
    desc: "Situated at the tip of Palm Jumeirah's trunk directly across the lagoon from Atlantis, The Pointe frames a classic waterfront promenade overlooking the crescent.",
  },
  nakheel_mall: {
    desc: "Located at the centre of Palm Jumeirah's trunk, Nakheel Mall is crowned by The View at The Palm—an observation deck 240 m high revealing the full geometry of the palm fronds.",
  },
  palm_west_beach: {
    desc: "Stretching 1.6 km along the western flank of Palm Jumeirah's trunk, Palm West Beach offers golden sands, calm turquoise water, and front-row sunset views of the Dubai Marina skyline.",
  },
  heart_of_europe: {
    desc: "Set in the northwestern cluster of The World archipelago, The Heart of Europe spans six themed islands featuring floating Seahorse villas, coral nurseries, and coastal promenades.",
  },
  lebanon_island: {
    desc: "One of the first accessible islands in Dubai's World archipelago, Lebanon Island offers secluded golden beaches and panoramic views back toward the Downtown and Burj Khalifa skyline.",
  },
  anantara_world: {
    desc: "Occupying a lush tropical island in the South America cluster of The World, this resort oasis lies just four kilometres offshore in translucent turquoise Gulf waters.",
  },
  northern_breakwater: {
    desc: "A sweeping 27-kilometre oval rock breakwater shields the 300 sculpted islands of The World archipelago from Arabian Gulf swells while fostering thriving artificial reef habitats.",
  },
  dubai_marina_walk: {
    desc: "Winding seven kilometres along a dazzling artificial canal carved from the desert coast, Dubai Marina Walk is lined with palms, yachts, and one of the world's densest skyscraper canyons.",
  },
  ain_dubai: {
    desc: "Standing 250 metres tall on reclaimed Bluewaters Island just off JBR, Ain Dubai is the world's largest observation wheel, gazing across the Marina skyline and Palm Jumeirah.",
  },
  jbr_beach: {
    desc: "Jumeirah Beach Residence (JBR) pairs a lively golden beachfront and crystal Gulf waters with The Walk's open-air promenades facing Bluewaters Island.",
  },
  cayan_tower: {
    desc: "Famous for its dramatic 90-degree helical twist from base to crown, the 306-metre Cayan Tower creates a signature sculptural spiral at the northern mouth of Dubai Marina.",
  },
  dubai_harbour: {
    desc: "Extending between Bluewaters Island and Palm Jumeirah, Dubai Harbour is the Middle East's largest yacht marina and cruise terminal, framed by twin seafront towers.",
  },
  al_fahidi: {
    desc: "One of Dubai's oldest heritage quarters, Al Fahidi Historical Neighbourhood preserves sand-coloured coral-and-gypsum courtyard houses topped with traditional barjeel wind towers.",
  },
  gold_souk: {
    desc: "Tucked inside historic Deira on the northern bank of Dubai Creek, the covered lanes of the Gold Souk glitter with hundreds of traditional jewellery merchants.",
  },
  spice_souk: {
    desc: "Steps from the abra wooden ferry docks in Deira, the aromatic Spice Souk brims with saffron, frankincense, dried limes, cardamom, and vibrant textiles.",
  },
  dubai_creek: {
    desc: "A natural saltwater inlet dividing historic Bur Dubai and Deira, Dubai Creek was the city's ancient pearling and trading lifeblood and remains alive with traditional wooden dhows and abras.",
  },
  dubai_frame: {
    desc: "Rising 150 metres in Zabeel Park as a gleaming gold-clad picture frame, Dubai Frame looks north toward Old Dubai and the Creek, and south toward the futuristic Downtown skyline.",
  },
  al_seef: {
    desc: "Stretching along the southern bank of Dubai Creek beside Al Fahidi, Al Seef blends recreated heritage sandstone alleys, wind towers, and lively waterfront promenades.",
  },
};
