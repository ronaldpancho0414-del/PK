/* 800 Unique Botanical Herbs & Medicinal Dust material catalog with deterministic procedural SVGs,
   regional biome pools, elemental polarities, and full lore history. Zero em-dashes. */
(function () {
    "use strict";

    const HERB_MODIFIERS = [
        "Frost", "Cloud", "Dew", "Moon", "Crimson", "Emerald", "Golden", "Silent",
        "Dawn", "Amber", "Starlit", "Silver", "Deep", "Misty", "Ashen", "Sunlit",
        "Jade", "Spirit", "Gale", "Velvet", "Thorn", "Iron", "Azure", "Shadow",
        "Clear", "Morning", "Elder", "Ancient", "River", "Peak", "Lantern", "Cedar",
        "Hollow", "Whisper", "Vein", "Glacier", "Flame", "Verdant", "Winter", "Imperial",
    ];

    const HERB_BASES = [
        { word: "Lotus", shape: "lotus", desc: "blooms in quiet spirit basins where dew settles before sunrise" },
        { word: "Ginseng", shape: "root", desc: "buries knotted taproots deep inside mineral-rich mountain seams" },
        { word: "Orchid", shape: "blossom", desc: "unfolds slender petals beneath mossy cliffs shielded from harsh noon light" },
        { word: "Lingzhi", shape: "mushroom", desc: "rings aged cedar stumps in velvety shelves saturated with dense qi" },
        { word: "Reed", shape: "fern", desc: "sways along cool water margins where mist clings past mid-morning" },
        { word: "Fern", shape: "fern", desc: "coils emerald fronds underneath damp canopy shadows" },
        { word: "Sage", shape: "leaf", desc: "grows dusty aromatic foliage prized by village apothecaries" },
        { word: "Root", shape: "root", desc: "stores slow earth-path warmth inside tough fibrous skin" },
        { word: "Blossom", shape: "blossom", desc: "opens brief fragrant buds during sudden seasonal shifts" },
        { word: "Clover", shape: "leaf", desc: "carpets quiet clearings with resilient cluster leaves" },
        { word: "Bryophyte", shape: "moss", desc: "creeps softly over cold boulders beside bubbling spirit springs" },
        { word: "Thistle", shape: "blossom", desc: "defends its bright nectar core behind sharp silver needles" },
        { word: "Sprout", shape: "leaf", desc: "shoots tender stems through newly thawed soil every early spring" },
        { word: "Bark", shape: "moss", desc: "peels cleanly from ancient timber veins oozing aromatic resin" },
        { word: "Petals", shape: "lotus", desc: "collect luminous pollen grains across dewy dusk meadows" },
        { word: "Leaf", shape: "leaf", desc: "captures drifting ambient aura across ribbed jade blades" },
        { word: "Bulb", shape: "berry", desc: "nurtures layered juicy pearls beneath thin frost-hardened husks" },
        { word: "Briar", shape: "berry", desc: "ripens tangy clusters along winding windswept ridge trails" },
        { word: "Stalk", shape: "fern", desc: "channels hollow-stem sap straight from deep underground aquifers" },
        { word: "Cap", shape: "mushroom", desc: "gathers cool nocturnal humidity inside quiet stone hollows" },
    ];

    const ELEMENTS = ["Wood", "Fire", "Water", "Metal", "Earth", "Yin", "Yang"];

    const ELEMENT_PALETTES = {
        Wood:  { hue: 132, sat: 58, rim: "#b7f7c4", bg: "#112418", label: "Wood" },
        Fire:  { hue: 16,  sat: 76, rim: "#ffca94", bg: "#29140e", label: "Fire" },
        Water: { hue: 196, sat: 66, rim: "#aee8ff", bg: "#10212e", label: "Water" },
        Metal: { hue: 42,  sat: 52, rim: "#f5e3a4", bg: "#221e14", label: "Metal" },
        Earth: { hue: 30,  sat: 48, rim: "#e3c596", bg: "#211912", label: "Earth" },
        Yin:   { hue: 266, sat: 52, rim: "#dcc7ff", bg: "#1b1429", label: "Yin" },
        Yang:  { hue: 48,  sat: 82, rim: "#fff3ad", bg: "#26200d", label: "Yang" },
    };

    const BIOME_HABITATS = [
        { id: "mortal-village",   name: "Mortal Village",   note: "the rolling wheat ridges and lantern paths around Mortal Village" },
        { id: "jadewood-forest",  name: "Jadewood Forest",  note: "the pine shadows and misty ravines of Jadewood Forest" },
        { id: "emberlands",       name: "Emberlands",       note: "the basalt fissures and heated oasis margins of the Emberlands" },
        { id: "azure-river-city", name: "Azure River City", note: "the damp reed banks and tidewashed delta islets of Azure River City" },
        { id: "frostpeak",        name: "Frostpeak Outpost",note: "the sleet-carved ledges and frost hollows beneath Frostpeak Outpost" },
        { id: "cloudveil-summit", name: "Cloudveil Summit", note: "the wind-swept crags and cloud terraces of Cloudveil Summit" },
        { id: "heavenly-capital", name: "Heavenly Capital", note: "the sacred marble gardens floating around Heavenly Capital" },
    ];

    const TIER_BANDS = [
        { count: 220, tier: "Common",    minPrice: 12,   maxPrice: 34,    maxBiomeIdx: 2 },
        { count: 180, tier: "Uncommon",  minPrice: 40,   maxPrice: 95,    maxBiomeIdx: 3 },
        { count: 150, tier: "Rare",      minPrice: 120,  maxPrice: 320,   maxBiomeIdx: 4 },
        { count: 120, tier: "Epic",      minPrice: 420,  maxPrice: 1150,  maxBiomeIdx: 5 },
        { count: 80,  tier: "Legendary", minPrice: 1600, maxPrice: 4400,  maxBiomeIdx: 6 },
        { count: 50,  tier: "Mythic",    minPrice: 6000, maxPrice: 16500, maxBiomeIdx: 6 },
    ];

    const LORE_USES = [
        "Apothecaries steep dried clippings in clay pots to bind unruly medicinal qi before simmering complex pills.",
        "Alchemists crush the fresh heart into damp poultices or reduce it over bamboo embers to balance cauldron pressure.",
        "Practitioners prize clean harvests picked before noon dew evaporates, preserving gentle meridian harmony inside each drop.",
        "Even small pinches stabilize volatile companion roots inside multi-herb decoctions without clouding clarity.",
    ];

    function mix32(n) {
        let x = (n + 0x9e3779b9) >>> 0;
        x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
        x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
        return (x ^ (x >>> 16)) >>> 0;
    }

    const MEDICINAL_DUST = {
        id: "medicinal-dust",
        name: "Medicinal Dust",
        enemy: "Alchemy Cauldron Residue",
        tier: "Common",
        element: "Neutral",
        sellPrice: 8,
        isDust: true,
        color: "#9aa09a",
        rim: "#d6d9cf",
        bg: "#191f1c",
        shape: "dust",
        history: "Dry grey ash and mild herbal silt left behind when unharmonious ingredients fail to condense into a pill. Though unfit for consumption, peddlers buy tidy pouches as gentle furnace kindling or compost.",
    };

    const HERB_LIST = [];
    const HERB_BY_ID = new Map();
    const HERBS_BY_TIER = {
        Common: [],
        Uncommon: [],
        Rare: [],
        Epic: [],
        Legendary: [],
        Mythic: [],
    };
    const HERBS_BY_BIOME = new Map(BIOME_HABITATS.map(b => [b.id, []]));

    // Distribute tier slots deterministically across 40x20 = 800 combinations without duplicates
    const shuffledIndices = Array.from({ length: 800 }, (_, i) => i);
    // Deterministic Fisher-Yates so every botanical style spans every tier naturally
    for (let i = shuffledIndices.length - 1; i > 0; i--) {
        const j = mix32(i * 7919 + 42) % (i + 1);
        const tmp = shuffledIndices[i];
        shuffledIndices[i] = shuffledIndices[j];
        shuffledIndices[j] = tmp;
    }

    const EXPEDITION_SITE_NAMES = {
        "mortal-village": [
            "Dewy Mill Meadows", "Lantern Ridge Hedgerows", "Old Cedar Spring Bank", "Wild Wheatfield Fallow",
            "Brookside Willow Bank", "West Hillside Briar Path", "Sunset Orchard Furrows", "Quiet Bamboo Copse",
            "Farmer's Sacred Wellhead", "Ancient Village Shrine Mound", "Hearthstone Boundary Verge", "Serene Millpond Shoal", "First-Dawn Hilltop Crest"
        ],
        "jadewood-forest": [
            "Emerald Fern Hollows", "Moss-Draped Pine Clearing", "Resinous Pine Gorge", "Deep Spirit Marsh",
            "Coiling Briar Thicket", "Shaded Lingzhi Glade", "Whispering Cedar Falls", "Ancient Worldroot Trench",
            "Dew-Drenched Jade Grove", "Sunken Wood-Spike Basin", "Moonshadow Spore Cavern", "Verdant Spirit Spring Ledge", "Primordial Timber Heart"
        ],
        "emberlands": [
            "Ashdune Oasis Bushes", "Warm Cinnabar Creekbed", "Sulfur Vent Terraces", "Scorching Caldera Rim",
            "Basalt Needle Crevices", "Obsidian Glass Dunes", "Smoldering Root Caves", "Solar Spark Hollows",
            "Magma-Vein Terrace", "Ashen Phoenix Nest Ledge", "Thermal Spring Grotto", "Blazing Yang Crater Floor", "Eternal Core-Fire Hearth"
        ],
        "azure-river-city": [
            "Delta Tideway Reeds", "Water-Lily Canal Silt", "Rivermist Sandbar", "Sunken Pearl Shallows",
            "Fisherman's Quiet Weir", "Azure Hydro-Creek Verge", "Dragon-Whisker Reed Bed", "Misty Harbor Embankment",
            "Lotus-Lantern Bay", "Submerged Coral Reef Shoal", "Estuary Yin-Tide Marsh", "Flowing Dragonpool Basin", "Sovereign River-Vein Sanctum"
        ],
        "frostpeak": [
            "Sleet-Swept Scree", "Pine-Frost Foothills", "Glacial Crevasse Ledges", "Blue-Ice Caverns",
            "Frozen Wind Ridge", "Permafrost Moss Banks", "Sub-Zero Crystal Gorge", "White-Out Lichen Ledge",
            "Howling Glacier Chasm", "Glacial Marrow Vaults", "Frozen Dragon Peak Gap", "Aurora-Bathed Snowshelf", "Apex Frost-Crown Sanctum"
        ],
        "cloudveil-summit": [
            "Lower Cloud Walkways", "Misty Pine Terrace", "Galewind Shrine Cliffs", "Wind-Carved Stone Arches",
            "Sky-Dew Grass Plateau", "Mountain-Crown Pass", "Cloud-Sea Lookout Point", "Soaring Tempest Verge",
            "Heavenly Eagle Crags", "Upper Vapor Garden", "Lightning-Tolerant Ledge", "Heaven-Brushing Peak", "Grand Cloud-Palace Apex"
        ],
        "heavenly-capital": [
            "Outer Marble Terrace", "Imperial Moat Reeds", "Palace Bell-Tower Garden", "Celestial Botanical Cloister",
            "Starlit Conservatory", "Golden Tile Courtyard Margin", "Dragon-Pillar Orchid Steps", "Emperor's Lingzhi Nursery",
            "Nine-Tripod Altar Verges", "Imperial Alchemical Parterre", "Sovereign Dew Fountain Court", "Celestial Dao-Root Pavilion", "Apex Starlight Sovereign Domain"
        ],
    };

    let cursor = 0;
    TIER_BANDS.forEach((band, bandIdx) => {
        for (let k = 0; k < band.count; k++) {
            const pairIdx = shuffledIndices[cursor++];
            const modIdx = Math.floor(pairIdx / HERB_BASES.length);
            const baseIdx = pairIdx % HERB_BASES.length;
            const modWord = HERB_MODIFIERS[modIdx];
            const baseObj = HERB_BASES[baseIdx];
            const name = `${modWord} ${baseObj.word}`;

            const h = mix32(cursor * 2654435761 + bandIdx * 97);
            const frac = band.count > 1 ? k / (band.count - 1) : 0.5;
            const sellPrice = Math.round(band.minPrice + (band.maxPrice - band.minPrice) * frac);

            const elPoolCount = bandIdx >= 2 ? 7 : 5; // Yin & Yang appear cleanly on Rare+ herbs
            const element = ELEMENTS[h % elPoolCount];

            const minB = Math.max(0, bandIdx - 1);
            const maxB = band.maxBiomeIdx;
            const biome = BIOME_HABITATS[minB + ((h >>> 5) % (maxB - minB + 1))];

            const siteList = EXPEDITION_SITE_NAMES[biome.id] || EXPEDITION_SITE_NAMES["mortal-village"];
            const siteIdx = (cursor * 7 + k) % siteList.length;
            const siteName = siteList[siteIdx];
            const siteId = `${biome.id}-act-${siteIdx + 1}`;

            const hueShift = ((h >>> 9) % 34) - 17;
            const pal = ELEMENT_PALETTES[element];
            const hue = (pal.hue + hueShift + 360) % 360;
            const light = 54 + ((h >>> 15) % 14);
            const color = `hsl(${hue}, ${pal.sat}%, ${light}%)`;
            const accent = `hsl(${(hue + 28) % 360}, ${Math.min(88, pal.sat + 14)}%, ${Math.min(86, light + 18)}%)`;

            const loreUse = LORE_USES[(h >>> 19) % LORE_USES.length];
            const herb = {
                id: `herb-${HERB_LIST.length}`,
                idx: HERB_LIST.length,
                name,
                enemy: `${biome.name} Foraging`,
                tier: band.tier,
                tierRank: bandIdx,
                element,
                biomeId: biome.id,
                biomeName: biome.name,
                location: biome.name,
                siteId,
                siteName,
                activityName: siteName,
                sellPrice,
                shape: baseObj.shape,
                seed: h,
                color,
                accent,
                rim: pal.rim,
                bg: pal.bg,
                isHerb: true,
                history: `Gathered at ${siteName} in ${biome.name} (Activity). This ${band.tier.toLowerCase()} ${element.toLowerCase()}-aligned botanical ${baseObj.desc}. ${loreUse}`,
            };

            HERB_LIST.push(herb);
            HERB_BY_ID.set(herb.id, herb);
            HERBS_BY_TIER[band.tier].push(herb);
            HERBS_BY_BIOME.get(biome.id).push(herb);
        }
    });

    const SVG_CACHE = new Map();

    function buildBotanicalGlyph(herb) {
        const c = herb.color;
        const a = herb.accent;
        const r = herb.rim;
        const v = herb.seed || 0;
        const tilt = ((v % 19) - 9) * 1.4;
        const inner = (() => {
            switch (herb.shape) {
                case "lotus":
                    return `<path d="M32 13 C38 22 42 32 32 45 C22 32 26 22 32 13Z" fill="${c}" stroke="#121a16" stroke-width="1.8"/>`
                        + `<path d="M18 23 C25 26 28 34 27 45 C19 41 16 32 18 23Z" fill="${a}" stroke="#121a16" stroke-width="1.6"/>`
                        + `<path d="M46 23 C39 26 36 34 37 45 C45 41 48 32 46 23Z" fill="${a}" stroke="#121a16" stroke-width="1.6"/>`
                        + `<path d="M22 47 Q32 52 42 47" fill="none" stroke="${r}" stroke-width="2" stroke-linecap="round"/>`;
                case "root":
                    return `<path d="M27 14 L37 14 L39 28 L46 43 L39 40 L35 52 L29 44 L22 50 L25 32 Z" fill="${c}" stroke="#18120e" stroke-width="1.8" stroke-linejoin="round"/>`
                        + `<path d="M26 15 C24 10 30 9 32 14 C34 9 40 10 38 15" fill="${a}" stroke="#121a14" stroke-width="1.4"/>`
                        + `<path d="M31 22 L31 36 M35 26 L38 35" fill="none" stroke="${r}" stroke-width="1.5" stroke-linecap="round"/>`;
                case "mushroom":
                    return `<path d="M14 31 C16 14 48 14 50 31 Z" fill="${c}" stroke="#141418" stroke-width="1.8" stroke-linejoin="round"/>`
                        + `<path d="M27 31 L37 31 L39 50 C34 52 30 52 25 50 Z" fill="${r}" stroke="#141418" stroke-width="1.6"/>`
                        + `<circle cx="25" cy="23" r="2.6" fill="${a}"/><circle cx="38" cy="22" r="2.2" fill="${a}"/><circle cx="32" cy="18" r="1.9" fill="${a}"/>`;
                case "blossom":
                    return `<circle cx="32" cy="21" r="7" fill="${c}" stroke="#141818" stroke-width="1.5"/>`
                        + `<circle cx="42" cy="29" r="7" fill="${a}" stroke="#141818" stroke-width="1.5"/>`
                        + `<circle cx="38" cy="40" r="7" fill="${c}" stroke="#141818" stroke-width="1.5"/>`
                        + `<circle cx="26" cy="40" r="7" fill="${a}" stroke="#141818" stroke-width="1.5"/>`
                        + `<circle cx="22" cy="29" r="7" fill="${c}" stroke="#141818" stroke-width="1.5"/>`
                        + `<circle cx="32" cy="31" r="5" fill="${r}" stroke="#141818" stroke-width="1.4"/>`
                        + `<path d="M32 45 L32 53" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>`;
                case "fern":
                    return `<path d="M24 52 Q26 24 44 13" fill="none" stroke="${r}" stroke-width="2.2" stroke-linecap="round"/>`
                        + `<path d="M27 42 L18 37 M30 34 L20 28 M34 26 L25 19 M30 39 L41 37 M34 30 L45 27 M38 22 L47 19" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`
                        + `<circle cx="44" cy="13" r="3" fill="${a}"/>`;
                case "berry":
                    return `<path d="M22 20 Q32 11 42 20" fill="none" stroke="${a}" stroke-width="2.4" stroke-linecap="round"/>`
                        + `<circle cx="26" cy="32" r="7.5" fill="${c}" stroke="#141216" stroke-width="1.6"/>`
                        + `<circle cx="38" cy="32" r="7.5" fill="${a}" stroke="#141216" stroke-width="1.6"/>`
                        + `<circle cx="32" cy="43" r="8" fill="${c}" stroke="#141216" stroke-width="1.6"/>`
                        + `<circle cx="29" cy="40" r="2.2" fill="#fff" opacity="0.65"/><circle cx="24" cy="29" r="1.8" fill="#fff" opacity="0.65"/>`;
                case "moss":
                    return `<path d="M13 44 C13 33 21 28 28 32 C31 23 41 24 45 31 C50 32 52 38 50 45 Z" fill="${c}" stroke="#101a14" stroke-width="1.8" stroke-linejoin="round"/>`
                        + `<path d="M22 31 L22 21 M32 27 L33 15 M41 30 L44 20" stroke="${r}" stroke-width="1.7" stroke-linecap="round"/>`
                        + `<circle cx="22" cy="20" r="2.3" fill="${a}"/><circle cx="33" cy="14" r="2.6" fill="${a}"/><circle cx="44" cy="19" r="2.2" fill="${a}"/>`;
                default: // leaf
                    return `<path d="M18 47 C16 26 29 14 48 13 C46 33 35 45 18 47Z" fill="${c}" stroke="#101814" stroke-width="1.9" stroke-linejoin="round"/>`
                        + `<path d="M15 51 L41 21 M27 36 L25 27 M33 30 L39 32" fill="none" stroke="${r}" stroke-width="1.8" stroke-linecap="round"/>`
                        + `<circle cx="42" cy="19" r="2.3" fill="${a}"/>`;
            }
        })();
        return `<g transform="rotate(${tilt} 32 32)">${inner}</g>`;
    }

    function getDustIconSvg() {
        if (SVG_CACHE.has("medicinal-dust")) return SVG_CACHE.get("medicinal-dust");
        const svg = `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet" class="custom-material-svg" aria-hidden="true">`
            + `<rect x="2" y="2" width="60" height="60" rx="14" fill="#191f1c" stroke="#c8cbbd" stroke-width="2"/>`
            + `<circle cx="32" cy="34" r="18" fill="#7c827c" opacity="0.22"/>`
            + `<path d="M12 47 C18 33 27 28 32 28 C37 28 46 33 52 47 Z" fill="#8b918b" stroke="#141816" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M19 46 C23 38 28 35 32 35 C36 35 41 38 45 46 Z" fill="#b4bab0" opacity="0.72"/>`
            + `<circle cx="24" cy="24" r="2.2" fill="#d0d6cc"/><circle cx="38" cy="21" r="1.8" fill="#d0d6cc"/><circle cx="31" cy="18" r="1.6" fill="#d0d6cc"/>`
            + `</svg>`;
        SVG_CACHE.set("medicinal-dust", svg);
        return svg;
    }

    function getHerbIconSvg(id) {
        if (id === "medicinal-dust") return getDustIconSvg();
        if (SVG_CACHE.has(id)) return SVG_CACHE.get(id);
        const herb = HERB_BY_ID.get(id);
        if (!herb) return getDustIconSvg();
        const badgeDot = herb.tierRank >= 4
            ? `<circle cx="51" cy="13" r="3.4" fill="${herb.rim}" opacity="0.9"/>`
            : "";
        const svg = `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet" class="custom-material-svg custom-herb-svg" aria-hidden="true">`
            + `<rect x="2" y="2" width="60" height="60" rx="14" fill="${herb.bg}" stroke="${herb.rim}" stroke-width="2"/>`
            + `<circle cx="32" cy="32" r="21" fill="${herb.color}" opacity="0.20"/>`
            + buildBotanicalGlyph(herb)
            + badgeDot
            + `</svg>`;
        SVG_CACHE.set(id, svg);
        return svg;
    }

    function getHerbById(id) {
        if (id === "medicinal-dust") return MEDICINAL_DUST;
        return HERB_BY_ID.get(id) || null;
    }

    function getHerbByIndex(idx) {
        return HERB_LIST[idx] || null;
    }

    // ---- 120 Unique Beyond-Ashen Southern Herbs (indices 800..919, IDs sherb-0..sherb-119) ----
    const SOUTH_BIOME_HABITATS = [
        { id: "crimson-spires", name: "Crimson Spires" },
        { id: "ironcrag",       name: "Ironcrag" },
        { id: "chasm-bridge",   name: "Chasm Bridge" },
        { id: "sunvale",        name: "Sunvale" },
        { id: "khairia",        name: "Khairia" },
        { id: "viema",          name: "Viema" },
        { id: "sea-rings",      name: "Sea Rings" },
    ];
    SOUTH_BIOME_HABITATS.forEach(b => {
        if (!HERBS_BY_BIOME.has(b.id)) HERBS_BY_BIOME.set(b.id, []);
    });

    const SOUTH_EXPEDITION_SITE_NAMES = {
        "crimson-spires": [
            "Crimson Ridge Patrol", "Basalt Brazier Ledge", "Scorched Parapet Verge", "Violet Rift Ravine",
            "Sulfur-Vein Crevasse", "Ashen Sentry Hollow", "Spire-Flame Vent Shelf", "Eclipse Bastion Vaults",
            "Blood-Glass Scree", "Obsidian Fault Overlook", "Ember-Crown Terrace", "Sun-Scorched Spire Crest", "Sovereign Cinder Pinnacle"
        ],
        "ironcrag": [
            "Snow-Line Quarry Path", "Frostbite Tunnel Mouth", "Cold-Iron Seam Drift", "Icicle-Arc Gallery",
            "Frozen Ore Basin", "Alpine Cairn Ridge", "Deep-Steel Cavern", "Frost-Vein Crucible Ledge",
            "Blizzard Shaft Landing", "Blue-Granite Precipice", "Rime-Bound Smelter Ruins", "Ironcrag Summit Vein", "Eternal Permafrost Vault"
        ],
        "chasm-bridge": [
            "West Arch Landing", "Stone-Pier Dew Shelf", "Canyon Draft Walk", "Turquoise Mist Span",
            "Bridge-Keeper's Cistern", "Suspended Moss Arch", "Gorge-Echo Ledge", "Sun-Chasm Mist Dive",
            "Caravan Watch Gallery", "Wind-Sculpted Buttress", "Deep-Rift Overhang", "Center-Arch Cloud Crest", "Sky-Spanning Sovereign Arch"
        ],
        "sunvale": [
            "Emerald Meadow Harvest", "Granary Hedge Furrow", "Sweet-Dew Clover Field", "Millbrook Willow Trail",
            "Southern Orchard Trail", "Golden Barley Verge", "Warm Terrace Garden", "Sun-Kissed Spirit Knoll",
            "Green-Valley Springbank", "Mist-Wreathed Hay Meadow", "Ancient Harvest Shrine", "Verdant Plateau Basin", "Sunvale Primeval Glade"
        ],
        "khairia": [
            "Estuary Tide Foraging", "Sandstone Pier Pilings", "Brackish Reed Flats", "Harbor Bluff Lantern Run",
            "Sea-Gate Breakwater", "Low-Bridge Silt Bank", "Coral-Washed Basin", "Lighthouse Wind Terrace",
            "Salt-Mist Shallows", "Tidal Archway Grotto", "Outer Jetty Reef", "Crimson-Estuary Whirlpool", "Sovereign Harbor Sanctum"
        ],
        "viema": [
            "Striped Mesa Oasis Run", "Red-Clay Dune Edge", "Oasis Palm Shadow", "Mirage Wellhead Margin",
            "Sandstone Canyon Wash", "Desert Twilight Shelf", "Mirage Dune Traverse", "Wind-Carved Hoodoo Ring",
            "Sun-Baked Ochre Basin", "Crystal Salt Flat Verge", "Nomad Lantern Ridge", "Starlit Mesa Amphitheater", "Eternal Solar Oasis"
        ],
        "sea-rings": [
            "Turquoise Atoll Dive", "Shallow Coral Rim", "Pearl-Bed Lagoon Margin", "Driftwood Cove Verge",
            "Warm-Tide Sea Shelf", "Emerald Reef Channel", "Lantern-Kelp Shoal", "Outer Lagoon Horizon",
            "Sunlit Foam Terrace", "Spiral Shell Sandbar", "Deep-Blue Ring Dropoff", "Mist-Veiled Archipelago Crest", "Xiaoyao Horizon Sanctum"
        ],
    };
    Object.assign(EXPEDITION_SITE_NAMES, SOUTH_EXPEDITION_SITE_NAMES);

    const S_MODS = [
        "Obsidian", "Void", "Cinder", "Eclipse", "Skywander", "Aether",
        "Ashen", "Driftcloud", "Soulfire", "Sovereign", "Unbound", "Star-Mist",
    ];
    const S_BASES = [
        { word: "Marrow",     shape: "root",     element: "Cinder", biome: "crimson-spires" },
        { word: "Ashcap",     shape: "mushroom", element: "Void",   biome: "ironcrag" },
        { word: "Pyrelotus",  shape: "lotus",    element: "Cinder", biome: "crimson-spires" },
        { word: "Cinderroot", shape: "root",     element: "Void",   biome: "ironcrag" },
        { word: "Emberspore", shape: "berry",    element: "Cinder", biome: "viema" },
        { word: "Craneleaf",  shape: "leaf",     element: "Mist",   biome: "sunvale" },
        { word: "Jadecloud",  shape: "lotus",    element: "Aether", biome: "chasm-bridge" },
        { word: "Skyorchid",  shape: "blossom",  element: "Aether", biome: "sea-rings" },
        { word: "Galefern",   shape: "fern",     element: "Mist",   biome: "khairia" },
        { word: "Horizondew", shape: "moss",     element: "Aether", biome: "sea-rings" },
    ];
    const S_PALETTES = {
        Cinder: { hue: 14,  sat: 78, rim: "#ff9b5e", bg: "#291410" },
        Void:   { hue: 268, sat: 58, rim: "#c9a6ff", bg: "#1b1326" },
        Mist:   { hue: 176, sat: 54, rim: "#98f0e6", bg: "#0e2426" },
        Aether: { hue: 192, sat: 64, rim: "#f5df93", bg: "#122129" },
    };
    const S_TIERS = ["Rare", "Epic", "Legendary", "Mythic"];
    const S_BIOME_BY_ID = new Map(SOUTH_BIOME_HABITATS.map(b => [b.id, b]));

    S_MODS.forEach((mod, mi) => {
        S_BASES.forEach((base, bi) => {
            const sIdx = mi * S_BASES.length + bi;
            const tierIdx = Math.min(3, Math.floor((mi + (bi % 4)) / 3.4));
            const tier = S_TIERS[tierIdx];
            const pal = S_PALETTES[base.element];
            // Distribute across all 7 southern biomes evenly while keeping primary signature pairing
            const biomeId = (mi % 3 === 0)
                ? SOUTH_BIOME_HABITATS[sIdx % SOUTH_BIOME_HABITATS.length].id
                : base.biome;
            const biomeObj = S_BIOME_BY_ID.get(biomeId) || SOUTH_BIOME_HABITATS[0];
            const siteList = SOUTH_EXPEDITION_SITE_NAMES[biomeObj.id];
            const siteIdx = (sIdx * 5 + tierIdx * 2) % siteList.length;
            const siteName = siteList[siteIdx];
            const siteId = `${biomeObj.id}-act-${siteIdx + 1}`;
            const h = mix32((800 + sIdx) * 2654435761 + 777);
            const hueShift = ((h >>> 9) % 28) - 14;
            const hue = (pal.hue + hueShift + 360) % 360;
            const light = 54 + ((h >>> 15) % 14);
            const color = `hsl(${hue}, ${pal.sat}%, ${light}%)`;
            const accent = `hsl(${(hue + 26) % 360}, ${Math.min(88, pal.sat + 12)}%, ${Math.min(86, light + 18)}%)`;
            const sellPrice = 420 + tierIdx * 1250 + (sIdx % 7) * 90;

            const herb = {
                id: `sherb-${sIdx}`,
                idx: 800 + sIdx,
                name: `${mod} ${base.word}`,
                enemy: `${biomeObj.name} Foraging`,
                tier,
                tierRank: tierIdx + 2, // Rare=2, Epic=3, Legendary=4, Mythic=5
                element: base.element,
                biomeId: biomeObj.id,
                biomeName: biomeObj.name,
                location: biomeObj.name,
                siteId,
                siteName,
                activityName: siteName,
                sellPrice,
                shape: base.shape,
                seed: h,
                color,
                accent,
                rim: pal.rim,
                bg: pal.bg,
                isHerb: true,
                isSouthernHerb: true,
                history: `Gathered at ${siteName} in ${biomeObj.name} (Beyond-Ashen Activity). This ${tier.toLowerCase()} ${base.element.toLowerCase()}-aligned southern botanical thrives past Ashen Dao and unlocks North-South hybrid synergy when combined in the Apothecary cauldron.`,
            };

            HERB_LIST.push(herb);
            HERB_BY_ID.set(herb.id, herb);
            HERBS_BY_TIER[tier].push(herb);
            HERBS_BY_BIOME.get(biomeObj.id).push(herb);
        });
    });

    window.HERB_DATA = HERB_LIST;
    window.MEDICINAL_DUST = MEDICINAL_DUST;
    window.HERBS_BY_TIER = HERBS_BY_TIER;
    window.HERBS_BY_BIOME = HERBS_BY_BIOME;
    window.EXPEDITION_SITE_NAMES = EXPEDITION_SITE_NAMES;
    window.SOUTH_BIOME_IDS = SOUTH_BIOME_HABITATS.map(b => b.id);
    window.getHerbById = getHerbById;
    window.getHerbByIndex = getHerbByIndex;
    window.getHerbIconSvg = getHerbIconSvg;
    window.getDustIconSvg = getDustIconSvg;
})();
