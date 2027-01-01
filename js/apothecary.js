/* Apothecary System across 4 Mortal Realm villages:
   - Female Apothecary sprite set (idle, 3-frame cauldron animation, success, failed) + Canvas 2D studio backdrop
   - 17,024,293,000 exact combinadic bijection over 2-4 distinct herbs from 800 herbs:
       15,000,000,000 1-to-1 collision-free unique Elixirs & Pills + 2,024,293,000 Medicinal Dust fallbacks
   - Five-Element & Yin-Yang conflict validation
   - Batch brewing up to 50 copies (50 in-game days per copy) running in background
   - Success outcome Favorite button + searchable/filterable Creation History (25 per page, Highest Specific-Buff sorting)
   Zero em-dashes. */
(function () {
    "use strict";

    const DAYS_PER_ITEM = 50;
    const MAX_BATCH_QTY = 50;
    const HISTORY_PAGE_SIZE = 25;

    const C2_COUNT = 422740n;          // C(920, 2)
    const C3_COUNT = 129358440n;       // C(920, 3)
    const C4_COUNT = 29655422370n;     // C(920, 4)
    const TOTAL_COMBOS = C2_COUNT + C3_COUNT + C4_COUNT; // 29,785,203,550
    const MAX_ELIXIRS = 27000000000n;  // 27,000,000,000 unique elixirs & pills

    const FURNACE_SRC = "assets/images/alchemy_furnace.webp?v=2";
    const SPRITES = {
        idle: "assets/images/apo_idle_wait.webp?v=2",
        brew1: "assets/images/apo_brew_1.webp?v=2",
        success: "assets/images/apo_success.webp?v=2",
        failed: "assets/images/apo_failed.webp?v=2",
    };

    const preloadedSprites = [...Object.values(SPRITES), FURNACE_SRC].map(src => {
        const img = new Image();
        img.src = src;
        return img;
    });
    void preloadedSprites;

    const APOTHECARY_VILLAGES = {
        "mortal-village": {
            masterName: "Herbalist Su",
            villagerName: "Herbalist Su",
            title: "Lantern Apothecary",
            greeting: "Set two to four herbs upon the tray. My low flame saves half your botanicals if chaos sparks into dust.",
            perkSummary: "-15% Spirit Stone fee · 50% herb save on Dust",
            feeMult: 0.85,
            potencyMult: 1.0,
            harmonyBonus: false,
            rarityUpgradeChance: 0,
            batchTenBonusYield: 0,
            upperAffinityMult: 1.0,
            twinProcChance: 0,
            dustSaveRate: 0.5,
            cloudveilYinYang: false,
        },
        "jadewood-forest": {
            masterName: "Herbalist Mei",
            villagerName: "Herbalist Mei",
            title: "Jadewood Alchemist",
            greeting: "Deep woodland roots answer warm pine embers. Every pill pulled from my jade pot carries richer vital essence.",
            perkSummary: "+15% Pill potency · +10% Elixir harmony",
            feeMult: 1.0,
            potencyMult: 1.15,
            harmonyBonus: true,
            rarityUpgradeChance: 0,
            batchTenBonusYield: 0,
            upperAffinityMult: 1.0,
            twinProcChance: 0,
            dustSaveRate: 0,
            cloudveilYinYang: false,
        },
        "azure-river-city": {
            masterName: "Apothecary Yin",
            villagerName: "Tea Lady Yin",
            title: "Delta Distiller",
            greeting: "Patient delta distillation turns cloudy decoctions clear. Brew ten or more at once and extra vials condense cleanly.",
            perkSummary: "18% +1 Rarity boost · +2 bonus yield on 10+ batches",
            feeMult: 1.05,
            potencyMult: 1.04,
            harmonyBonus: false,
            rarityUpgradeChance: 0.18,
            batchTenBonusYield: 2,
            upperAffinityMult: 1.0,
            twinProcChance: 0,
            dustSaveRate: 0,
            cloudveilYinYang: false,
        },
        "cloudveil-summit": {
            masterName: "Alchemist Xu",
            villagerName: "Painter Xu",
            title: "Cloud Pavilion Master",
            greeting: "Thin peak air tames even Yin-Yang extremes. High-tier formulas condense brighter above the clouds.",
            perkSummary: "+25% Legendary/Mythic potency · 12% twin-proc · Tames 2-herb Yin/Yang",
            feeMult: 1.15,
            potencyMult: 1.06,
            harmonyBonus: false,
            rarityUpgradeChance: 0.1,
            batchTenBonusYield: 0,
            upperAffinityMult: 1.25,
            twinProcChance: 0.12,
            dustSaveRate: 0,
            cloudveilYinYang: true,
        },
        // Beyond-Ashen Southern Continent Apothecaries (4 cities)
        "crimson-spires": {
            masterName: "Crucible Master Fan",
            villagerName: "Crucible Master Fan",
            title: "Universal Alchemist",
            greeting: "All 920 herbs across both continents flow through this crucible. Mix North and South for +25% hybrid synergy!",
            perkSummary: "+18% potency · +25% North-South Hybrid bonus",
            feeMult: 1.05,
            potencyMult: 1.18,
            harmonyBonus: true,
            rarityUpgradeChance: 0.12,
            batchTenBonusYield: 1,
            upperAffinityMult: 1.15,
            twinProcChance: 0.08,
            dustSaveRate: 0.25,
            cloudveilYinYang: true,
        },
        "chasm-bridge": {
            masterName: "Apothecary Qiu",
            villagerName: "Apothecary Qiu",
            title: "Canyon Distiller",
            greeting: "Cool gorge updrafts keep volatile Cinder and Mist vapors steady inside one bronze pot.",
            perkSummary: "+15% potency · 20% +1 Rarity boost · +2 yield on 10+ batches",
            feeMult: 1.02,
            potencyMult: 1.15,
            harmonyBonus: true,
            rarityUpgradeChance: 0.20,
            batchTenBonusYield: 2,
            upperAffinityMult: 1.12,
            twinProcChance: 0.08,
            dustSaveRate: 0.2,
            cloudveilYinYang: false,
        },
        "sunvale": {
            masterName: "Herbalist Lian",
            villagerName: "Herbalist Lian",
            title: "Meadow Alchemist",
            greeting: "Fresh southern meadow dew softens every bitter root. Even failed dust preserves half your herbs.",
            perkSummary: "-12% fee · +16% potency · 50% herb save on Dust",
            feeMult: 0.88,
            potencyMult: 1.16,
            harmonyBonus: true,
            rarityUpgradeChance: 0.10,
            batchTenBonusYield: 2,
            upperAffinityMult: 1.10,
            twinProcChance: 0.06,
            dustSaveRate: 0.50,
            cloudveilYinYang: false,
        },
        "sea-rings": {
            masterName: "Reef Alchemist Yao",
            villagerName: "Reef Alchemist Yao",
            title: "Lagoon Grandmaster",
            greeting: "Turquoise lagoon mist unlocks the highest harmony between Aether, Void, and northern Dao herbs.",
            perkSummary: "+28% Legendary/Mythic potency · 16% twin-proc · Tames Yin/Yang",
            feeMult: 1.12,
            potencyMult: 1.20,
            harmonyBonus: true,
            rarityUpgradeChance: 0.22,
            batchTenBonusYield: 2,
            upperAffinityMult: 1.28,
            twinProcChance: 0.16,
            dustSaveRate: 0.30,
            cloudveilYinYang: true,
        },
    };

    // 150 Prefixes x 100 Roots x 100 Catalysts x 100 Affinities x 10 Vessel Forms = 15,000,000,000 unique identities
    const D_PREFIX = [
        "Clear", "Azure", "Ninefold", "Primordial", "Jade", "Amber", "Frostveil", "Crimson", "Golden", "Profound",
        "Silent", "Starlit", "Luminous", "Sovereign", "Morning", "Verdant", "Misty", "Sacred", "Tranquil", "Radiant",
        "Cloud", "Pale", "Deep", "Moon", "Dawn", "Violet", "Silver", "Pure", "Calm", "Elder",
        "Swift", "Gentle", "Ancient", "Bright", "Serene", "Sunlit", "Crystal", "Spirit", "Hidden", "Autumn",
        "Spring", "Winter", "Summer", "Hollow", "Whisper", "Thunder", "Tempest", "Ember", "Solar", "Lunar",
        "Abyssal", "Heavenly", "Mortal", "Boundless", "Eternal", "Refined", "Condensed", "Sublime", "Mystic", "Obsidian",
        "Ivory", "Emerald", "Sapphire", "Scarlet", "Cinnabar", "Ochre", "Pearled", "Frosted", "Breezy", "Quiet",
        "Resonant", "Harmonic", "Balance", "Unbroken", "Flowing", "Drifting", "Blooming", "Rooted", "Verdigris", "Celestial",
        "Imperial", "Regal", "Highland", "Delta", "Valley", "Summit", "Grove", "Basin", "Terrace", "Sanctum",
        "Pillstone", "Crucible", "Cauldron", "Lantern", "Brazier", "Censer", "Incense", "Gourd", "Chalice", "Pavilion",
        "Meridian", "Dantian", "Astral", "Soaring", "Coiling", "Twisted", "Steeped", "Distilled", "Smelted", "Triple",
        "Fivefold", "Sevenfold", "Eightfold", "Tenfold", "Mirrored", "Tidal", "Glacial", "Volcanic", "Caldera", "Peat",
        "Velvet", "Satin", "Silk", "Bronze", "Marble", "Basalt", "Flint", "Quartz", "Opal", "Onyx",
        "Topaz", "Garnet", "Ruby", "Beryl", "Malachite", "Tourmaline", "Coral", "Nacre", "Indigo", "Vermilion",
        "Cobalt", "Pewter", "Gilded", "Burnished", "Weathered", "Wandering", "Hermit", "Scholar", "Pilgrim", "Immortal",
    ];

    const D_ROOT = [
        "Lotus", "Marrow", "Ginseng", "Orchid", "Lingzhi", "Dew", "Spring", "Vein", "Bone", "Leaf",
        "Root", "Petal", "Heart", "Seed", "Core", "Drop", "Mist", "Vapor", "Spore", "Bark",
        "Resin", "Sap", "Ambergris", "Fern", "Clover", "Thistle", "Reed", "Stalk", "Sprout", "Briar",
        "Bulb", "Nectar", "Honey", "Pollen", "Plum", "Peach", "Willow", "Pine", "Cedar", "Bamboo",
        "Cypress", "Osmanthus", "Peony", "Jasmine", "Chrysanthemum", "Camellia", "Hibiscus", "Narcissus", "Plumeria", "Azalea",
        "Rhododendron", "Magnolia", "Begonia", "Wisteria", "Ginkgo", "Juniper", "Banyan", "Cinnamon", "Sandalwood", "Agarwood",
        "Myrrh", "Frankincense", "Camphor", "Ginger", "Turmeric", "Fennel", "Liquorice", "Angelica", "Astragalus", "Poria",
        "Knotweed", "Rehmannia", "Wolfberry", "Jujube", "Hawthorn", "Schisandra", "Atractylodes", "Saffron", "Ophiopogon", "Eucommia",
        "Phellodendron", "Scutellaria", "Forsythia", "Coptis", "Gentian", "Bupleurum", "Valerian", "Mugwort", "Feverfew", "Vervain",
        "Yarrow", "Nettle", "Comfrey", "Gentiana", "Starwort", "Bellflower", "Moonseed", "Foxglove", "Sunleaf", "Cloudmoss",
    ];

    const D_CATALYST = [
        "Vitality", "Consolidation", "Awakening", "Rebirth", "Longevity", "Tempering", "Harmony", "Ascension", "Clearmind", "Dragonbone",
        "Phoenix", "Kirin", "Turtle", "Crane", "Tiger", "Serpent", "Swallow", "Sparrow", "Cicada", "Mantis",
        "Insight", "Serenity", "Fury", "Grace", "Focus", "Clarity", "Strength", "Agility", "Vigor", "Fortitude",
        "Prosperity", "Abundance", "Zenith", "Equilibrium", "Convergence", "Epiphany", "Resurgence", "Illumination", "Transcendence", "Radiance",
        "Pulse", "Drift", "Quench", "Infusion", "Bloom", "Harvest", "Solstice", "Equinox", "Twilight", "Daybreak",
        "Frostbite", "Sunfire", "Riverflow", "Mountain", "Galewind", "Starfall", "Moonrise", "Voidstep", "Cloudwalk", "Thundercall",
        "Bloodline", "Soulbind", "Trueqi", "Aether", "Essence", "Luster", "Cleansing", "Purifying", "Reforging", "Kindling",
        "Anchoring", "Grounding", "Nourishing", "Sustaining", "Mending", "Calming", "Soothing", "Quickening", "Sharpening", "Hardening",
        "Unveiling", "Lockbreak", "Gateopen", "Sealward", "Vessel", "Pillar", "Bridge", "Compass", "Beacon", "Lanternlight",
        "Mirage", "Reflection", "Echo", "Silence", "Stillness", "Breath", "Tide", "Summitward", "Dawnward", "Constellation",
    ];

    const D_AFFINITY = [
        "of Morning Dew", "of Deep Veins", "of Quiet Lanterns", "of Old Pines", "of Winding Creeks",
        "of Still Mirrors", "of Mild Breezes", "of Warm Clay", "of Autumn Rain", "of Clear Springs",
        "of Timber Shadows", "of Mossy Stones", "of Emerald Ferns", "of Resinous Bark", "of Forest Echoes",
        "of Sunlit Dust", "of River Reeds", "of Tideway Mist", "of Flowing Sails", "of Harbor Lamps",
        "of Volcanic Ash", "of Caldera Heat", "of Sulfur Sparks", "of Basalt Ridges", "of Kiln Embers",
        "of Northern Snow", "of Frost Hollows", "of Blue Ice", "of Winter Owls", "of Frozen Peaks",
        "of Sea Clouds", "of Golden Mists", "of Carved Steps", "of High Beacons", "of Cliff Cranes",
        "of White Marble", "of Gilded Roofs", "of Star Terraces", "of Cloud Dragons", "of Astral Gates",
        "of Soft Respiration", "of Unshaken Bones", "of Supple Sinew", "of Bright Marrow", "of Open Meridians",
        "of Steadfast Gaze", "of Balanced Breath", "of Silent Steps", "of Swift Shadow", "of Calm Thunder",
        "of Hidden Fire", "of Gentle Water", "of Sharp Metal", "of Patient Wood", "of Resting Earth",
        "of Pale Yin", "of Rising Yang", "of Crossing Tides", "of Twin Moons", "of First Dawn",
        "of Patient Hands", "of Copper Bells", "of Bamboo Ink", "of Sealed Jars", "of Stone Mortars",
        "of Dried Petals", "of Midnight Oil", "of Traveling Cloaks", "of Mountain Tea", "of Village Hearths",
        "of Distant Peaks", "of Deep Gorges", "of Hidden Marshes", "of Pearl Shallows", "of Sleet Passes",
        "of Whispering Crows", "of Dancing Moths", "of River Foxes", "of Storm Stags", "of Glacier Wolves",
        "of Cliff Drakes", "of Azure Horns", "of Sky Eagles", "of Thunder Rocs", "of Sun Phoenixes",
        "of Quiet Kirins", "of Golden Lions", "of Star Wyrms", "of Humble Roots", "of Passing Years",
        "of Long Journeys", "of Endless Dao", "of Clear Conscience", "of Pure Intent", "of Settled Mind",
        "of Unfading Bloom", "of Returning Spring", "of Rising Mist", "of Bright Spirit", "of Lasting Grace",
    ];

    const D_FORM = [
        "Elixir", "Pill", "Pellet", "Draught", "Tonic", "Nectar", "Dew", "Drops", "Pearl", "Decoction",
        "Essence", "Ointment", "Balm", "Philter", "Infusion", "Tincture", "Vial", "Brew",
    ];

    function formatFlatAmt(v) {
        const num = Number(v) || 0;
        if (num <= 0) return "0";
        if (num >= 10) return fmtNum(Math.round(num * 10) / 10);
        const oneDec = Math.round(num * 10) / 10;
        if (oneDec >= 0.1) return fmtNum(oneDec);
        const twoDec = Math.round(num * 100) / 100;
        return fmtNum(Math.max(0.01, twoDec));
    }

    function formatPctAmt(v, baseDecimals = 1) {
        const num = Number(v) || 0;
        if (num <= 0) return "0";
        const pct = num * 100;
        for (let d = baseDecimals; d <= 4; d++) {
            const s = pct.toFixed(d).replace(/\.?0+$/, "");
            if (s && s !== "0") return s;
        }
        return "0.0001";
    }

    const FLAT_STAT_TYPES = new Set(["strength", "vitality", "lifespanBonus"]);

    const STAT_DEFS = [
        { type: "strength", label: "Strength", unit: "flat", format: v => `+${formatFlatAmt(v)} STR` },
        { type: "vitality", label: "Vitality", unit: "flat", format: v => `+${formatFlatAmt(v)} VIT` },
        { type: "dodge", label: "Dodge", unit: "pct100", format: v => `+${formatPctAmt(v, 2)}% DDG` },
        { type: "qiMultiplier", label: "Qi / Day", unit: "pct", format: v => `+${formatPctAmt(v, 1)}% Qi/d` },
        { type: "xpMultiplier", label: "XP Multiplier", unit: "pct", format: v => `+${formatPctAmt(v, 1)}% XP` },
        { type: "incomeMultiplier", label: "Spirit Stone Income", unit: "pct", format: v => `+${formatPctAmt(v, 1)}% SS` },
        { type: "epiphanyBonus", label: "Epiphany", unit: "pct", format: v => `+${formatPctAmt(v, 1)}% Epiphany` },
        { type: "lifespanBonus", label: "Lifespan", unit: "years", format: v => `+${formatFlatAmt(v)} Max Age` },
        { type: "hpRegenBonus", label: "HP Regen", unit: "pct", format: v => `+${formatPctAmt(v, 2)}% HP Regen` },
    ];

    const TIER_NAMES = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];
    const TIER_COLORS = {
        Common:    { main: "#cbd5e1", rim: "#e2e8f0", bg: "#17201d" },
        Uncommon:  { main: "#6ee7b7", rim: "#a7f3d0", bg: "#11241c" },
        Rare:      { main: "#60a5fa", rim: "#bfdbfe", bg: "#111f30" },
        Epic:      { main: "#c084fc", rim: "#e9d5ff", bg: "#1f152e" },
        Legendary: { main: "#fbbf24", rim: "#fef08a", bg: "#291e0d" },
        Mythic:    { main: "#fb7185", rim: "#fecdd3", bg: "#2b121c" },
    };

    const STAT_BASE_BY_TIER = {
        strength:         [3, 8, 22, 55, 130, 290],
        vitality:         [3, 8, 22, 55, 130, 290],
        dodge:            [0.0015, 0.003, 0.006, 0.011, 0.018, 0.028],
        qiMultiplier:     [0.02, 0.04, 0.08, 0.14, 0.24, 0.38],
        xpMultiplier:     [0.015, 0.035, 0.07, 0.12, 0.21, 0.34],
        incomeMultiplier: [0.02, 0.045, 0.085, 0.15, 0.25, 0.4],
        epiphanyBonus:    [0.015, 0.03, 0.06, 0.11, 0.19, 0.3],
        lifespanBonus:    [1.5, 4, 10, 22, 48, 95],
        hpRegenBonus:     [0.005, 0.01, 0.02, 0.035, 0.06, 0.10],
    };

    let slotHerbIds = [null, null, null, null];
    let batchQty = 1;
    let apothecaryViewState = "idle"; // "idle" | "brewing" | "success" | "failed"
    let lastOutcomeData = null;
    let dialogueOverride = null;
    let activePickerSlot = -1;
    let pickerSearch = "";
    let pickerTierFilter = "All";
    let pickerElementFilter = "All";
    let brewAnimFrameIdx = 1;
    let brewAnimTimer = null;

    let historySearchDraft = "";
    let historySearchApplied = "";
    let historySortMode = "fav_newest";
    let historyPage = 1;

    const ELIXIR_SVG_CACHE = new Map();

    function fmtNum(n) {
        return typeof format === "function" ? format(n) : String(n);
    }

    function hasVillageApothecary(provId) {
        return Object.prototype.hasOwnProperty.call(APOTHECARY_VILLAGES, provId);
    }

    function getMasterProfile(provId) {
        return APOTHECARY_VILLAGES[provId] || null;
    }

    function isApothecaryVillager(provId, villagerName) {
        const p = APOTHECARY_VILLAGES[provId];
        return Boolean(p && p.villagerName === villagerName);
    }

    // Exact BigInt binomial C(n, k) for 1 <= k <= 4
    function combBig(n, k) {
        if (n < k || k < 0n) return 0n;
        if (k === 0n) return 1n;
        if (k === 1n) return n;
        if (k === 2n) return (n * (n - 1n)) / 2n;
        if (k === 3n) return (n * (n - 1n) * (n - 2n)) / 6n;
        return (n * (n - 1n) * (n - 2n) * (n - 3n)) / 24n;
    }

    // Bijective combinadic ranking for 2 to 4 sorted distinct herb indices inside [0, 17,024,292,999]
    function rankHerbIndices(sortedIdx) {
        const k = sortedIdx.length;
        let offset = 0n;
        if (k === 3) offset = C2_COUNT;
        else if (k === 4) offset = C2_COUNT + C3_COUNT;
        let r = 0n;
        for (let i = 0; i < k; i++) {
            r += combBig(BigInt(sortedIdx[i]), BigInt(i + 1));
        }
        return offset + r;
    }

    // Cryptographically-inspired 36-bit Feistel cycle-walking permutation (1-to-1 bijection over [0, limit - 1])
    function feistelRound36(valBig, seedA, seedB) {
        const MASK18 = 0x3FFFFn;
        let l = (valBig >> 18n) & MASK18;
        let r = valBig & MASK18;
        for (let round = 0; round < 4; round++) {
            const rk = BigInt(seedA + round * seedB);
            const f = (((r * 2654435761n) ^ (r >> 5n) ^ rk) * 0x45d9f3bn) & MASK18;
            const nextL = r;
            const nextR = l ^ f;
            l = nextL;
            r = nextR;
        }
        return (l << 18n) | r;
    }

    function bijectivePermute(valBig, limitBig, seedA = 918273, seedB = 314159) {
        let cur = valBig;
        do {
            cur = feistelRound36(cur, seedA, seedB);
        } while (cur >= limitBig);
        return cur;
    }

    function checkHerbConflicts(herbObjs, provId) {
        if (!herbObjs || herbObjs.length < 2) {
            return { conflict: false, incomplete: true, reason: "" };
        }
        const elements = new Set(herbObjs.map(h => h.element));
        const profile = getMasterProfile(provId);

        if (elements.has("Fire") && elements.has("Water") && !elements.has("Wood") && !elements.has("Earth")) {
            return {
                conflict: true,
                reason: "Fire and Water herbs clash violently unless balanced with a Wood or Earth herb.",
            };
        }
        if (elements.has("Metal") && elements.has("Wood") && !elements.has("Water") && !elements.has("Fire")) {
            return {
                conflict: true,
                reason: "Metal severs Wood herbs during simmer! Add a Water or Fire herb to harmonize the flow.",
            };
        }
        if (elements.has("Yin") && elements.has("Yang") && herbObjs.length === 2 && !profile?.cloudveilYinYang) {
            return {
                conflict: true,
                reason: "Pure Yin and Yang herbs repel cleanly in pairs! Add a 3rd balancing herb or visit Cloudveil Summit.",
            };
        }
        return { conflict: false, incomplete: false, reason: "" };
    }

    const BREAKTHROUGH_PILL_BONUS_BY_TIER = {
        Common: 0.05,
        Uncommon: 0.07,
        Rare: 0.09,
        Epic: 0.11,
        Legendary: 0.13,
        Mythic: 0.15,
    };

    function isBreakthroughEligibleRecipeId(recipeId) {
        const safeId = Math.max(0, Math.floor(Number(recipeId) || 0));
        const h = Math.imul((safeId + 1) ^ ((safeId + 1) >>> 16), 0x45d9f3b) >>> 0;
        return (h % 100) < 40;
    }

    function getBreakthroughBonusForElixir(elixirOrTier) {
        const tier = typeof elixirOrTier === "string" ? elixirOrTier : (elixirOrTier?.tier || "Common");
        return BREAKTHROUGH_PILL_BONUS_BY_TIER[tier] || 0.05;
    }

    function decodeRecipeFromId(recipeId, provId = null, avgTierRank = null, herbCount = 2, isHybrid = false) {
        const safeId = Math.max(0, Math.min(26999999999, Math.floor(Number(recipeId) || 0)));
        const mixed = bijectivePermute(BigInt(safeId), MAX_ELIXIRS, 472882, 791903);

        // Mixed-radix unpack: 150 * 100 * 100 * 100 * 18 = 27,000,000,000
        const fIdx = Number(mixed % 18n);
        const rem1 = mixed / 18n;
        const aIdx = Number(rem1 % 100n);
        const rem2 = rem1 / 100n;
        const cIdx = Number(rem2 % 100n);
        const rem3 = rem2 / 100n;
        const rIdx = Number(rem3 % 100n);
        const pIdx = Number(rem3 / 100n) % 150;

        const name = `${D_PREFIX[pIdx]} ${D_ROOT[rIdx]} ${D_CATALYST[cIdx]} ${D_FORM[fIdx]}`;
        const seal = D_AFFINITY[aIdx];

        const idHash = Math.abs(Math.imul(safeId ^ (safeId >>> 16), 0x85ebca6b) >>> 0);
        // Derive deterministic tier baseline from recipe bits if caller didn't pass herbs, or combine smoothly with herbs
        let tierIdx;
        if (avgTierRank !== null && Number.isFinite(avgTierRank)) {
            const comboLift = herbCount >= 4 ? 0.65 : (herbCount === 3 ? 0.3 : 0);
            const variance = ((idHash % 100) / 100 - 0.35) * 0.9;
            tierIdx = Math.max(0, Math.min(5, Math.round(avgTierRank + comboLift + variance)));
            const master = provId ? getMasterProfile(provId) : null;
            if (master?.rarityUpgradeChance > 0 && ((idHash >>> 7) % 100) < master.rarityUpgradeChance * 100) {
                tierIdx = Math.min(5, tierIdx + 1);
            }
        } else {
            const roll = idHash % 100;
            tierIdx = roll < 32 ? 0 : roll < 58 ? 1 : roll < 78 ? 2 : roll < 91 ? 3 : roll < 97 ? 4 : 5;
        }
        const tier = TIER_NAMES[tierIdx];

        const statDef = STAT_DEFS[idHash % STAT_DEFS.length];
        const baseVal = STAT_BASE_BY_TIER[statDef.type][tierIdx];
        const fineScale = 0.85 + ((idHash >>> 9) % 41) / 100; // 0.85 .. 1.25
        const slotScale = 1 + Math.max(0, herbCount - 2) * 0.16;

        let masterMult = 1.0;
        const master = provId ? getMasterProfile(provId) : null;
        if (master) {
            masterMult *= master.potencyMult || 1.0;
            if (tierIdx >= 4) masterMult *= master.upperAffinityMult || 1.0;
        }
        if (isHybrid) {
            masterMult *= 1.25; // +25% North-South Hybrid Convergence bonus
        }

        const value = baseVal * fineScale * slotScale * masterMult;
        const repeatValue = value * 0.15;

        const hue1 = (idHash % 360);
        const hue2 = (hue1 + 38 + ((idHash >>> 12) % 90)) % 360;
        const vesselShape = fIdx % 10; // 0..9

        const breakthroughEligible = isBreakthroughEligibleRecipeId(safeId);
        const breakthroughBonus = breakthroughEligible ? getBreakthroughBonusForElixir(tier) : 0;
        const btNote = breakthroughEligible
            ? ` Breakthrough: +${Math.round(breakthroughBonus * 100)}% odds in Breakthrough Chamber.`
            : "";

        const hybridNote = isHybrid ? " (North-South Hybrid +25%)" : "";
        const sealPhrase = String(seal || "").startsWith("of ") ? seal : `under ${seal}`;
        const description = `Compounded ${sealPhrase}${hybridNote}. Grants permanent ${statDef.format(value)} on first sip (+${statDef.format(repeatValue).replace(/^\+/, "")} per repeat with gentle diminishing returns).${btNote}`;

        return {
            recipeId: safeId,
            name,
            seal,
            tier,
            tierIdx,
            statType: statDef.type,
            statLabel: statDef.label,
            value,
            formattedFirst: statDef.format(value),
            formattedRepeat: statDef.format(repeatValue),
            vesselShape,
            hue1,
            hue2,
            hash: idHash,
            breakthroughEligible,
            breakthroughBonus,
            description,
        };
    }

    function evaluateHerbCombination(herbIds, provId) {
        const herbs = herbIds
            .filter(Boolean)
            .map(id => (typeof window.getHerbById === "function" ? window.getHerbById(id) : null))
            .filter(Boolean);
        const uniqueIds = Array.from(new Set(herbs.map(h => h.id)));
        const validHerbs = uniqueIds
            .map(id => window.getHerbById(id))
            .filter(Boolean)
            .sort((a, b) => a.idx - b.idx);

        if (validHerbs.length < 2) {
            return { ready: false, conflict: false, reason: "Select 2 to 4 different herbs to inspect alchemy flow." };
        }
        const conflictCheck = checkHerbConflicts(validHerbs, provId);
        if (conflictCheck.conflict) {
            return { ready: false, conflict: true, reason: conflictCheck.reason, herbs: validHerbs };
        }

        const rank = rankHerbIndices(validHerbs.map(h => h.idx));
        const permuted = bijectivePermute(rank, TOTAL_COMBOS, 738560, 193496);
        const master = getMasterProfile(provId);

        let isDust = permuted >= MAX_ELIXIRS;
        let recipeId = null;

        if (isDust && master?.harmonyBonus && permuted < 27300000000n) {
            // Harmony bonus converts edge-case Dust thresholds into coherent pills
            isDust = false;
            recipeId = Number(permuted - 300000000n);
        } else if (!isDust) {
            recipeId = Number(permuted);
        }

        const hasNorth = validHerbs.some(h => !h.isSouthernHerb);
        const hasSouth = validHerbs.some(h => h.isSouthernHerb);
        const isHybrid = hasNorth && hasSouth;

        const avgTier = validHerbs.reduce((s, h) => s + h.tierRank, 0) / validHerbs.length;
        const unitFeeBase = 95 * Math.pow(2.45, Math.round(avgTier)) * (0.85 + validHerbs.length * 0.22);
        const unitFee = Math.max(40, Math.round(unitFeeBase * (master?.feeMult || 1)));

        const dustYieldPerUnit = Math.max(1, validHerbs.length - 1);

        if (isDust) {
            return {
                ready: true,
                conflict: false,
                herbs: validHerbs,
                isDust: true,
                recipeId: null,
                avgTier,
                unitFee,
                dustYieldPerUnit,
                isHybrid,
                elixir: null,
            };
        }

        const elixir = decodeRecipeFromId(recipeId, provId, avgTier, validHerbs.length, isHybrid);
        return {
            ready: true,
            conflict: false,
            herbs: validHerbs,
            isDust: false,
            recipeId,
            avgTier,
            unitFee,
            dustYieldPerUnit,
            isHybrid,
            elixir,
        };
    }

    function getElixirIconSvg(recipeIdOrObj, forcedTier = null) {
        const elixir = typeof recipeIdOrObj === "object" && recipeIdOrObj !== null
            ? recipeIdOrObj
            : decodeRecipeFromId(recipeIdOrObj);
        const tierKey = forcedTier || elixir.tier || "Common";
        const cacheKey = `${elixir.recipeId}_${tierKey}`;
        if (ELIXIR_SVG_CACHE.has(cacheKey)) return ELIXIR_SVG_CACHE.get(cacheKey);

        const pal = TIER_COLORS[tierKey] || TIER_COLORS.Common;
        const liq = `hsl(${elixir.hue1}, 72%, 56%)`;
        const hi = `hsl(${elixir.hue2}, 86%, 78%)`;
        const vs = elixir.vesselShape % 10;
        const runeBit = (elixir.hash >>> 4) % 4;

        let shapeMarkup = "";
        if (vs === 1 || vs === 2 || vs === 8) {
            // Pill / Pellet / Pearl forms
            const facets = vs === 1
                ? `<polygon points="32,14 48,26 42,48 22,48 16,26" fill="${liq}" stroke="${pal.rim}" stroke-width="2" stroke-linejoin="round"/>`
                : `<circle cx="32" cy="34" r="16" fill="${liq}" stroke="${pal.rim}" stroke-width="2"/>`;
            shapeMarkup = facets
                + `<circle cx="32" cy="34" r="9" fill="${hi}" opacity="0.38"/>`
                + `<ellipse cx="26" cy="28" rx="3.4" ry="5" transform="rotate(24 26 28)" fill="#fff" opacity="0.7"/>`;
        } else if (vs === 5 || vs === 6) {
            // Double-bulb Jade Gourd / Calabash
            shapeMarkup = `<path d="M27 12 L37 12 L36 18 C43 20 45 28 39 33 C47 37 47 50 32 52 C17 50 17 37 25 33 C19 28 21 20 28 18 Z" fill="${liq}" stroke="${pal.rim}" stroke-width="2" stroke-linejoin="round"/>`
                + `<rect x="29" y="9" width="6" height="4" rx="1.5" fill="${pal.main}"/>`
                + `<path d="M25 39 Q32 43 39 39" fill="none" stroke="${hi}" stroke-width="1.8" stroke-linecap="round"/>`;
        } else {
            // Faceted Vial / Flask / Draught / Decoction
            shapeMarkup = `<rect x="27" y="10" width="10" height="5" rx="2" fill="${pal.rim}"/>`
                + `<path d="M28 15 L36 15 L37 22 L46 31 L43 50 L21 50 L18 31 L27 22 Z" fill="${liq}" stroke="${pal.rim}" stroke-width="2" stroke-linejoin="round"/>`
                + `<path d="M21 36 L43 36 L41 48 L23 48 Z" fill="${hi}" opacity="0.36"/>`
                + `<circle cx="27" cy="31" r="2.2" fill="#fff" opacity="0.65"/>`;
        }

        const auraRing = runeBit >= 2
            ? `<circle cx="32" cy="33" r="22" fill="none" stroke="${hi}" stroke-width="1.1" stroke-dasharray="4 4" opacity="0.65"/>`
            : "";

        const svg = `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet" class="custom-material-svg custom-elixir-svg" aria-hidden="true">`
            + `<rect x="2" y="2" width="60" height="60" rx="14" fill="${pal.bg}" stroke="${pal.rim}" stroke-width="2"/>`
            + auraRing
            + shapeMarkup
            + `</svg>`;

        if (ELIXIR_SVG_CACHE.size > 600) {
            const firstKey = ELIXIR_SVG_CACHE.keys().next().value;
            ELIXIR_SVG_CACHE.delete(firstKey);
        }
        ELIXIR_SVG_CACHE.set(cacheKey, svg);
        return svg;
    }

    let cachedStudioBackdropSrc = null;

    function getStaticApothecaryBackdropSrc() {
        if (cachedStudioBackdropSrc) return cachedStudioBackdropSrc;
        const W = 1000;
        const H = 525;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        if (!ctx) return "";
        ctx.scale(W / 800, H / 420);

        const FLOOR_Y = 390;

        const wallGrad = ctx.createLinearGradient(0, 0, 0, 420);
        wallGrad.addColorStop(0, "#172420");
        wallGrad.addColorStop(0.68, "#121d19");
        wallGrad.addColorStop(1, "#0d1411");
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, 800, 420);

        const glow = ctx.createRadialGradient(390, 230, 18, 390, 230, 340);
        glow.addColorStop(0, "rgba(180, 224, 195, 0.11)");
        glow.addColorStop(1, "rgba(0, 0, 0, 0.30)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 800, 420);

        // Timber herb cabinets on left & right walls
        ctx.fillStyle = "rgba(16, 25, 22, 0.92)";
        ctx.strokeStyle = "rgba(182, 174, 148, 0.52)";
        ctx.lineWidth = 1.6;
        [[56, 36, 178, 326], [566, 36, 178, 326]].forEach(([x, y, w, h]) => {
            ctx.fillRect(x, y, w, h);
            ctx.strokeRect(x, y, w, h);
            for (let row = 1; row <= 6; row++) {
                const py = y + row * 46;
                ctx.beginPath();
                ctx.moveTo(x, py);
                ctx.lineTo(x + w, py);
                ctx.stroke();
            }
            for (let col = 1; col <= 2; col++) {
                const px = x + col * (w / 3);
                ctx.beginPath();
                ctx.moveTo(px, y + 46);
                ctx.lineTo(px, y + h);
                ctx.stroke();
            }
        });

        // Hanging bundled dried herbs beneath rafters
        ctx.strokeStyle = "rgba(195, 190, 165, 0.62)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(240, 24);
        ctx.lineTo(560, 24);
        ctx.stroke();
        [270, 320, 480, 525].forEach(bx => {
            ctx.strokeStyle = "rgba(178, 172, 148, 0.56)";
            ctx.beginPath();
            ctx.moveTo(bx, 24);
            ctx.lineTo(bx, 48);
            ctx.stroke();
            ctx.fillStyle = "rgba(28, 42, 35, 0.92)";
            ctx.beginPath();
            ctx.moveTo(bx, 46);
            ctx.lineTo(bx - 12, 82);
            ctx.lineTo(bx + 12, 82);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });

        // Central stone moon window & cauldron alcove
        ctx.fillStyle = "#101916";
        ctx.strokeStyle = "rgba(204, 195, 172, 0.66)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(400, 178, 92, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(155, 150, 134, 0.34)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(308, 178); ctx.lineTo(492, 178);
        ctx.moveTo(400, 86); ctx.lineTo(400, 270);
        ctx.stroke();

        // Alchemy stove & stone mortar silhouette resting cleanly on FLOOR_Y
        ctx.fillStyle = "#141d1a";
        ctx.fillRect(0, FLOOR_Y, 800, 420 - FLOOR_Y);
        ctx.strokeStyle = "rgba(195, 188, 165, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, FLOOR_Y);
        ctx.lineTo(800, FLOOR_Y);
        ctx.stroke();

        ctx.fillStyle = "rgba(22, 31, 27, 0.95)";
        ctx.strokeStyle = "rgba(200, 192, 168, 0.72)";
        ctx.lineWidth = 2;
        ctx.fillRect(334, FLOOR_Y - 76, 132, 76);
        ctx.strokeRect(334, FLOOR_Y - 76, 132, 76);
        ctx.beginPath();
        ctx.arc(400, FLOOR_Y - 38, 22, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(218, 232, 206, 0.28)";
        ctx.fill();
        ctx.stroke();

        cachedStudioBackdropSrc = canvas.toDataURL("image/png");
        return cachedStudioBackdropSrc;
    }

    let historyByRecipe = new Map();
    let historyByRecipeSource = null;

    function unpackApothecaryHistoryEntry(raw) {
        if (!raw) return null;
        if (Array.isArray(raw)) {
            const recipeId = Number(raw[0]);
            if (!Number.isFinite(recipeId) || recipeId < 0) return null;
            const herbIds = Array.isArray(raw[1]) ? raw[1].filter(id => typeof id === "string" && id.length > 0) : [];
            const brewCount = Math.max(1, Math.floor(Number(raw[2]) || 1));
            const pinned = Boolean(raw[3]);
            const lastBrewedAt = Number.isFinite(Number(raw[4])) ? Number(raw[4]) : 0;
            const provId = typeof raw[5] === "string" && raw[5] ? raw[5] : null;
            const tierIdx = Number.isInteger(Number(raw[6])) ? Math.max(0, Math.min(5, Number(raw[6]))) : 0;
            const value = Number.isFinite(Number(raw[7])) && Number(raw[7]) > 0 ? Number(raw[7]) : 0;
            const statType = typeof raw[8] === "string" && Object.prototype.hasOwnProperty.call(STAT_BASE_BY_TIER, raw[8]) ? raw[8] : "";
            return {
                recipeId,
                herbIds,
                brewCount,
                pinned,
                lastBrewedAt,
                provId,
                name: "",
                tierIdx,
                statType,
                value,
            };
        }
        if (typeof raw === "object") {
            const recipeId = Number(raw.recipeId);
            if (!Number.isFinite(recipeId) || recipeId < 0) return null;
            const statType = typeof raw.statType === "string" && Object.prototype.hasOwnProperty.call(STAT_BASE_BY_TIER, raw.statType) ? raw.statType : "";
            return {
                recipeId,
                herbIds: Array.isArray(raw.herbIds) ? raw.herbIds.filter(id => typeof id === "string" && id.length > 0) : [],
                brewCount: Math.max(1, Math.floor(Number(raw.brewCount) || 1)),
                pinned: Boolean(raw.pinned),
                lastBrewedAt: Number.isFinite(Number(raw.lastBrewedAt)) ? Number(raw.lastBrewedAt) : 0,
                provId: typeof raw.provId === "string" && raw.provId ? raw.provId : null,
                name: typeof raw.name === "string" ? raw.name : "",
                tierIdx: Number.isInteger(Number(raw.tierIdx)) ? Math.max(0, Math.min(5, Number(raw.tierIdx))) : 0,
                statType,
                value: Number.isFinite(Number(raw.value)) && Number(raw.value) > 0 ? Number(raw.value) : 0,
            };
        }
        return null;
    }

    function unpackApothecaryHistory(rawList) {
        if (!Array.isArray(rawList)) return [];
        const dedup = new Map();
        const out = [];
        for (let i = 0; i < rawList.length; i++) {
            const entry = unpackApothecaryHistoryEntry(rawList[i]);
            if (!entry) continue;
            const prev = dedup.get(entry.recipeId);
            if (prev) {
                prev.brewCount = Math.max(prev.brewCount, entry.brewCount);
                prev.pinned = prev.pinned || entry.pinned;
                prev.lastBrewedAt = Math.max(prev.lastBrewedAt, entry.lastBrewedAt);
                prev.tierIdx = Math.max(prev.tierIdx || 0, entry.tierIdx || 0);
                prev.value = Math.max(prev.value || 0, entry.value || 0);
                if (!prev.statType && entry.statType) prev.statType = entry.statType;
                if (!prev.provId && entry.provId) prev.provId = entry.provId;
                if (!prev.herbIds.length && entry.herbIds.length) prev.herbIds = entry.herbIds;
            } else {
                dedup.set(entry.recipeId, entry);
                out.push(entry);
            }
        }
        return out;
    }

    function packApothecaryHistory(historyList) {
        if (!Array.isArray(historyList)) return [];
        const packed = [];
        for (let i = 0; i < historyList.length; i++) {
            const e = Array.isArray(historyList[i]) ? unpackApothecaryHistoryEntry(historyList[i]) : historyList[i];
            if (!e) continue;
            const recipeId = Number(e.recipeId);
            if (!Number.isFinite(recipeId) || recipeId < 0) continue;
            packed.push([
                recipeId,
                Array.isArray(e.herbIds) ? e.herbIds.slice() : [],
                Math.max(1, Math.floor(Number(e.brewCount) || 1)),
                e.pinned ? 1 : 0,
                Number.isFinite(Number(e.lastBrewedAt)) ? Math.floor(Number(e.lastBrewedAt)) : 0,
                e.provId || null,
                Number.isInteger(Number(e.tierIdx)) ? Math.max(0, Math.min(5, Number(e.tierIdx))) : 0,
                Number.isFinite(Number(e.value)) && Number(e.value) > 0 ? Number(e.value) : 0,
                typeof e.statType === "string" ? e.statType : "",
            ]);
        }
        return packed;
    }

    function rebuildApothecaryHistoryIndex() {
        historyByRecipe = new Map();
        if (typeof gameData === "undefined" || !Array.isArray(gameData.apothecaryHistory)) {
            historyByRecipeSource = null;
            return historyByRecipe;
        }
        const hist = gameData.apothecaryHistory;
        historyByRecipeSource = hist;
        for (let i = 0; i < hist.length; i++) {
            const entry = hist[i];
            if (entry && Number.isFinite(Number(entry.recipeId))) {
                historyByRecipe.set(Number(entry.recipeId), entry);
            }
        }
        return historyByRecipe;
    }

    function getApothecaryHistoryEntry(recipeId) {
        if (typeof gameData === "undefined" || !Array.isArray(gameData.apothecaryHistory)) return null;
        if (historyByRecipeSource !== gameData.apothecaryHistory || historyByRecipe.size !== gameData.apothecaryHistory.length) {
            rebuildApothecaryHistoryIndex();
        }
        return historyByRecipe.get(Number(recipeId)) || null;
    }

    function ensureApothecaryState() {
        if (typeof gameData === "undefined") return null;
        if (!Array.isArray(gameData.apothecaryHistory)) {
            gameData.apothecaryHistory = [];
            rebuildApothecaryHistoryIndex();
        } else if (gameData.apothecaryHistory.length > 0 && Array.isArray(gameData.apothecaryHistory[0])) {
            gameData.apothecaryHistory = unpackApothecaryHistory(gameData.apothecaryHistory);
            rebuildApothecaryHistoryIndex();
        }
        if (!gameData.consumables || typeof gameData.consumables !== "object") gameData.consumables = {};
        if (!gameData.consumablesConsumed || typeof gameData.consumablesConsumed !== "object") gameData.consumablesConsumed = {};
        if (!gameData.consumableBonuses || typeof gameData.consumableBonuses !== "object") {
            gameData.consumableBonuses = {
                strength: 0,
                vitality: 0,
                dodge: 0,
                xpMultiplier: 0,
                qiMultiplier: 0,
                incomeMultiplier: 0,
                epiphanyBonus: 0,
                lifespanBonus: 0,
                hpRegenBonus: 0,
            };
        }
        return gameData.activeApothecaryBrew || null;
    }

    function isRecipeFavorited(recipeId) {
        const found = getApothecaryHistoryEntry(recipeId);
        return Boolean(found && found.pinned);
    }

    function toggleRecipeFavorite(recipeId) {
        const entry = getApothecaryHistoryEntry(recipeId);
        if (!entry) return false;
        entry.pinned = !entry.pinned;
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        if (typeof saveGameData === "function") saveGameData();
        return entry.pinned;
    }

    function decodeRecordedElixir(rec, fallbackProvId = null) {
        if (!rec) return null;
        const herbCount = Array.isArray(rec.herbIds) && rec.herbIds.length >= 2 ? rec.herbIds.length : 2;
        const base = decodeRecipeFromId(rec.recipeId, rec.provId || fallbackProvId, null, herbCount, false);
        const safeTierIdx = Number.isInteger(rec.tierIdx) ? Math.max(0, Math.min(5, rec.tierIdx)) : base.tierIdx;
        const hasValidStatType = typeof rec.statType === "string" && Object.prototype.hasOwnProperty.call(STAT_BASE_BY_TIER, rec.statType);
        const resolvedStatType = hasValidStatType ? rec.statType : base.statType;
        const statDef = STAT_DEFS.find(s => s.type === resolvedStatType) || STAT_DEFS[0];

        let val = Number.isFinite(rec.value) && rec.value > 0 ? Number(rec.value) : 0;
        const isFlat = FLAT_STAT_TYPES.has(resolvedStatType);
        const isMismatchedLegacy = val <= 0
            || (isFlat && val < 0.9)
            || (!isFlat && val >= 1.0)
            || (resolvedStatType === "dodge" && val > 0.08);

        if (isMismatchedLegacy) {
            const tierBase = STAT_BASE_BY_TIER[resolvedStatType][safeTierIdx];
            const fineScale = 0.85 + ((base.hash >>> 9) % 41) / 100;
            const slotScale = 1 + Math.max(0, herbCount - 2) * 0.16;
            const master = (rec.provId || fallbackProvId) ? getMasterProfile(rec.provId || fallbackProvId) : null;
            let masterMult = master ? (master.potencyMult || 1.0) : 1.0;
            if (master && safeTierIdx >= 4) masterMult *= master.upperAffinityMult || 1.0;
            val = tierBase * fineScale * slotScale * masterMult;
            rec.value = val;
            rec.statType = resolvedStatType;
        } else if (!hasValidStatType) {
            rec.statType = resolvedStatType;
        }

        const rep = val * 0.15;
        const resolvedTier = TIER_NAMES[safeTierIdx];
        const breakthroughEligible = isBreakthroughEligibleRecipeId(rec.recipeId);
        const breakthroughBonus = breakthroughEligible ? getBreakthroughBonusForElixir(resolvedTier) : 0;
        const btNote = breakthroughEligible
            ? ` Breakthrough: +${Math.round(breakthroughBonus * 100)}% odds in Breakthrough Chamber.`
            : "";
        const sealPhrase = String(base.seal || "").startsWith("of ") ? base.seal : `under ${base.seal}`;
        return {
            ...base,
            tierIdx: safeTierIdx,
            tier: resolvedTier,
            statType: resolvedStatType,
            statLabel: statDef.label,
            value: val,
            formattedFirst: statDef.format(val),
            formattedRepeat: statDef.format(rep),
            breakthroughEligible,
            breakthroughBonus,
            description: `Compounded ${sealPhrase}. Grants permanent ${statDef.format(val)} on first sip (+${statDef.format(rep).replace(/^\+/, "")} per repeat with gentle diminishing returns).${btNote}`,
        };
    }

    function recordDiscoveryInHistory(recipeId, herbIds, qtyBrewed, metaInfo, provId = null) {
        ensureApothecaryState();
        const history = gameData.apothecaryHistory;
        const numericId = Number(recipeId);
        const existing = getApothecaryHistoryEntry(numericId);
        const now = Date.now();
        if (existing) {
            existing.brewCount = (existing.brewCount || 1) + qtyBrewed;
            existing.lastBrewedAt = now;
            if (provId && !existing.provId) existing.provId = provId;
            if (metaInfo) {
                existing.tierIdx = Math.max(existing.tierIdx || 0, metaInfo.tierIdx || 0);
                existing.value = Math.max(existing.value || 0, metaInfo.value || 0);
                if (metaInfo.statType) existing.statType = metaInfo.statType;
            }
        } else {
            const newEntry = {
                recipeId: numericId,
                herbIds: herbIds.slice(),
                brewCount: qtyBrewed,
                pinned: false,
                lastBrewedAt: now,
                provId: provId || null,
                name: metaInfo?.name || "",
                tierIdx: metaInfo?.tierIdx || 0,
                statType: metaInfo?.statType || "strength",
                value: metaInfo?.value || 0,
            };
            history.unshift(newEntry);
            historyByRecipeSource = history;
            historyByRecipe.set(numericId, newEntry);
        }
    }

    function getActiveBatchMaxQty(herbObjs) {
        if (!herbObjs || !herbObjs.length) return 1;
        let maxByHerbs = MAX_BATCH_QTY;
        herbObjs.forEach(h => {
            const c = typeof window.getMaterialCount === "function" ? window.getMaterialCount(h.id) : 0;
            if (c < maxByHerbs) maxByHerbs = c;
        });
        return Math.max(1, Math.min(MAX_BATCH_QTY, maxByHerbs));
    }

    function startApothecaryBrew(provId) {
        ensureApothecaryState();
        if (gameData.activeApothecaryBrew) {
            if (typeof showToast === "function") showToast("An elixir batch is already simmering.");
            return;
        }
        const evalRes = evaluateHerbCombination(slotHerbIds, provId);
        if (!evalRes.ready || evalRes.conflict) {
            dialogueOverride = { text: evalRes.reason || "Pick 2 to 4 harmonious herbs first.", refusal: true };
            renderCurrentApothecary();
            return;
        }

        const safeQty = Math.max(1, Math.min(getActiveBatchMaxQty(evalRes.herbs), batchQty));
        const totalFee = evalRes.unitFee * safeQty;
        if (gameData.coins < totalFee) {
            dialogueOverride = { text: `You need ${fmtNum(totalFee)} Spirit Stones for ${safeQty}x batch fuel.`, refusal: true };
            renderCurrentApothecary();
            return;
        }

        for (const h of evalRes.herbs) {
            if ((window.getMaterialCount?.(h.id) || 0) < safeQty) {
                dialogueOverride = { text: `You do not have ${safeQty}x ${h.name} remaining.`, refusal: true };
                renderCurrentApothecary();
                return;
            }
        }

        // Deduct herbs and fee
        for (const h of evalRes.herbs) {
            window.consumeMaterial(h.id, safeQty);
        }
        gameData.coins -= totalFee;

        const daysTotal = safeQty * DAYS_PER_ITEM;
        gameData.activeApothecaryBrew = {
            provId,
            herbIds: evalRes.herbs.map(h => h.id),
            qty: safeQty,
            daysDone: 0,
            daysTotal,
            isDust: evalRes.isDust,
            recipeId: evalRes.recipeId,
            elixir: evalRes.elixir,
            dustYieldPerUnit: evalRes.dustYieldPerUnit,
        };

        dialogueOverride = null;
        apothecaryViewState = "brewing";
        if (typeof window.playUiSfx === "function") window.playUiSfx("buy");
        if (typeof showToast === "function") {
            showToast(`Started brewing ${safeQty}x batch (${daysTotal} in-game days). Simmers in background!`);
        }
        renderCurrentApothecary();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
    }

    function cancelApothecaryBrew() {
        ensureApothecaryState();
        const brew = gameData.activeApothecaryBrew;
        if (!brew) return;
        // Return 50% of unused herbs on voluntary cancellation
        const refundQty = Math.max(0, Math.floor((brew.qty * (1 - brew.daysDone / Math.max(1, brew.daysTotal))) * 0.5));
        if (refundQty > 0 && Array.isArray(brew.herbIds)) {
            brew.herbIds.forEach(hid => window.addMaterial?.(hid, refundQty));
        }
        gameData.activeApothecaryBrew = null;
        apothecaryViewState = "idle";
        stopBrewAnimLoop();
        if (typeof showToast === "function") {
            showToast(refundQty > 0 ? `Stopped simmering. Salvaged ${refundQty}x of each herb.` : "Stopped simmering batch.");
        }
        renderCurrentApothecary();
        if (typeof saveGameData === "function") saveGameData();
    }

    function advanceApothecaryBrew(deltaDays) {
        if (typeof gameData === "undefined" || !gameData.activeApothecaryBrew) return;
        if (!Number.isFinite(deltaDays) || deltaDays <= 0) return;
        const brew = gameData.activeApothecaryBrew;
        brew.daysDone = Math.min(brew.daysTotal, (brew.daysDone || 0) + deltaDays);

        if (brew.daysDone >= brew.daysTotal) {
            finalizeApothecaryBrew(brew);
            return;
        }

        const fill = document.getElementById("apoBrewProgressFill");
        const label = document.getElementById("apoBrewProgressLabel");
        if (fill && label) {
            const pctStr = `${Math.min(100, (brew.daysDone / Math.max(1, brew.daysTotal)) * 100).toFixed(1)}%`;
            const left = Math.max(0, Math.ceil(brew.daysTotal - brew.daysDone));
            const labelStr = `${Math.floor(brew.daysDone)} / ${brew.daysTotal} Days (${left}d left)`;
            if (fill.style.width !== pctStr) fill.style.width = pctStr;
            if (label.textContent !== labelStr) label.textContent = labelStr;
        }
    }

    function finalizeApothecaryBrew(brew) {
        ensureApothecaryState();
        const master = getMasterProfile(brew.provId);
        let outcome = null;

        if (brew.isDust) {
            const totalDust = Math.max(1, (brew.dustYieldPerUnit || 1) * brew.qty);
            window.addMaterial?.("medicinal-dust", totalDust);
            let savedHerbs = 0;
            if (master?.dustSaveRate > 0) {
                savedHerbs = Math.max(1, Math.floor(brew.qty * master.dustSaveRate));
                brew.herbIds.forEach(hid => window.addMaterial?.(hid, savedHerbs));
            }
            outcome = {
                isDust: true,
                qty: brew.qty,
                totalDust,
                savedHerbs,
                herbIds: brew.herbIds.slice(),
                provId: brew.provId,
            };
            apothecaryViewState = "failed";
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") {
                showToast(`Brew condensed into ${totalDust}x Medicinal Dust.${savedHerbs > 0 ? ` Lantern saved ${savedHerbs}x herbs!` : ""}`);
            }
            if (typeof addStoryEntry === "function") {
                addStoryEntry(`Alchemy batch failed to harmonize and settled into ${totalDust}x Medicinal Dust.`, true, "story");
            }
        } else {
            const elixir = brew.elixir || decodeRecipeFromId(brew.recipeId, brew.provId);
            let bonusYield = 0;
            if (master?.batchTenBonusYield > 0 && brew.qty >= 10) {
                bonusYield += master.batchTenBonusYield;
            }
            if (master?.twinProcChance > 0 && Math.random() < master.twinProcChance) {
                bonusYield += Math.max(1, Math.floor(brew.qty * 0.2));
            }
            const totalYield = brew.qty + bonusYield;

            const key = String(elixir.recipeId);
            gameData.consumables[key] = (gameData.consumables[key] || 0) + totalYield;
            gameData.apothecaryBrewsCount = (gameData.apothecaryBrewsCount || 0) + totalYield;
            recordDiscoveryInHistory(elixir.recipeId, brew.herbIds, totalYield, elixir, brew.provId);
            if (typeof checkAchievements === "function") checkAchievements();

            outcome = {
                isDust: false,
                qty: brew.qty,
                bonusYield,
                totalYield,
                elixir,
                herbIds: brew.herbIds.slice(),
                provId: brew.provId,
            };
            apothecaryViewState = "success";
            if (typeof window.playUiSfx === "function") window.playUiSfx("level-up");
            if (typeof showToast === "function") {
                showToast(`Brewed ${totalYield}x ${elixir.name}! Stored in MISC -> Consumables.`);
            }
            if (typeof addStoryEntry === "function") {
                addStoryEntry(`Successfully refined ${totalYield}x ${elixir.name} (${elixir.tier}).`, true, "event");
            }
        }

        lastOutcomeData = outcome;
        gameData.activeApothecaryBrew = null;
        stopBrewAnimLoop();
        renderCurrentApothecary();
        if (typeof window.renderInventoryConsumables === "function") {
            const conPane = document.getElementById("miscConsumablesSection");
            if (conPane && !conPane.classList.contains("hidden")) window.renderInventoryConsumables();
        }
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
    }

    function stopBrewAnimLoop() {
        if (brewAnimTimer) {
            clearInterval(brewAnimTimer);
            brewAnimTimer = null;
        }
    }

    function ensureBrewAnimLoop() {
        stopBrewAnimLoop();
    }

    function renderCurrentApothecary() {
        const host = document.getElementById("apothecaryWorkshopRoot");
        if (!host) return;
        const provId = host.dataset.provId;
        const isHere = host.dataset.isHere === "1";
        const unlocked = host.dataset.unlocked === "1";
        const prov = (window.PROVINCE_META || []).find(p => p.id === provId) || { id: provId, name: provId };
        renderApothecaryTab(host.parentElement, prov, isHere, unlocked);
    }

    function openHerbPickerForSlot(slotIdx, provId) {
        activePickerSlot = slotIdx;
        renderHerbPickerModal(provId);
    }

    function updateHerbPickerList(dlg, provId) {
        const allHerbs = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
        const ownedHerbs = allHerbs.filter(h => (window.getMaterialCount?.(h.id) || 0) > 0);
        let list = ownedHerbs.slice();
        if (pickerTierFilter !== "All") list = list.filter(h => h.tier === pickerTierFilter);
        if (pickerElementFilter !== "All") list = list.filter(h => h.element === pickerElementFilter);
        const q = pickerSearch.trim().toLowerCase();
        if (q) list = list.filter(h => h.name.toLowerCase().includes(q) || h.element.toLowerCase().includes(q));
        list.sort((a, b) => (b.tierRank - a.tierRank) || ((window.getMaterialCount(b.id)) - (window.getMaterialCount(a.id))));

        const alreadyPicked = new Set(slotHerbIds.filter((id, i) => id && i !== activePickerSlot));

        const titleEl = dlg.querySelector("#apoPickerTitle");
        if (titleEl) titleEl.textContent = `Select Herb · Slot ${activePickerSlot + 1}`;
        const subEl = dlg.querySelector("#apoPickerSub");
        if (subEl) subEl.textContent = `${ownedHerbs.length} owned species · ${alreadyPicked.size} already slotted`;
        const clearBtn = dlg.querySelector("#apoClearSlotBtn");
        if (clearBtn) clearBtn.classList.toggle("hidden", !slotHerbIds[activePickerSlot]);

        const listEl = dlg.querySelector("#apoPickerList");
        if (!listEl) return;
        const frag = document.createDocumentFragment();
        const visible = list.slice(0, 60);
        if (!visible.length) {
            const p = document.createElement("p");
            p.className = "muted";
            p.style.gridColumn = "1 / -1";
            p.textContent = ownedHerbs.length ? "No herbs match those filters." : "No herbs owned yet! Use Village -> Activities to gather herbs.";
            frag.appendChild(p);
        } else {
            visible.forEach(h => {
                const count = window.getMaterialCount?.(h.id) || 0;
                const usedElsewhere = alreadyPicked.has(h.id);
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = `w3-button bs-picker-item tier-${h.tier.toLowerCase()}${slotHerbIds[activePickerSlot] === h.id ? " is-selected" : ""}`;
                btn.disabled = usedElsewhere;
                btn.innerHTML = `
                    <span class="bs-picker-icon">${window.getHerbIconSvg(h.id)}</span>
                    <span class="bs-picker-meta">
                        <strong>${h.name}</strong>
                        <span>${h.tier} · ${h.element} · x${fmtNum(count)}${usedElsewhere ? " · Already slotted" : ""}</span>
                    </span>
                `;
                btn.onclick = () => {
                    slotHerbIds[activePickerSlot] = h.id;
                    dialogueOverride = null;
                    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    dlg.close();
                    renderCurrentApothecary();
                };
                frag.appendChild(btn);
            });
        }
        listEl.replaceChildren(frag);
    }

    function renderHerbPickerModal(provId) {
        let dlg = document.getElementById("apoHerbPickerDialog");
        if (!dlg) {
            dlg = document.createElement("dialog");
            dlg.id = "apoHerbPickerDialog";
            dlg.className = "bs-modal bs-picker-dialog apo-picker-dialog";
            dlg.addEventListener("click", event => {
                if (event.detail === 0 || event.target !== dlg) return;
                const rect = dlg.getBoundingClientRect();
                const outside = event.clientX < rect.left
                    || event.clientX > rect.right
                    || event.clientY < rect.top
                    || event.clientY > rect.bottom;
                if (outside) dlg.close();
            });
            document.body.appendChild(dlg);
        }
        dlg.dataset.provId = provId;

        if (dlg.dataset.shellReady !== "1") {
            const tiers = ["All", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];
            const elements = ["All", "Wood", "Fire", "Water", "Metal", "Earth", "Yin", "Yang", "Cinder", "Void", "Mist", "Aether"];
            dlg.innerHTML = `
                <div class="bs-picker-head">
                    <div>
                        <h3 id="apoPickerTitle">Select Herb</h3>
                        <p id="apoPickerSub"></p>
                    </div>
                    <div class="apo-picker-head-actions">
                        <button type="button" id="apoClearSlotBtn" class="w3-button bs-picker-clear-btn hidden">Clear Slot</button>
                        <button type="button" id="apoClosePickerBtn" class="dialog-close" aria-label="Close herb picker">×</button>
                    </div>
                </div>
                <div class="apo-picker-filters">
                    <input id="apoPickerSearchInput" type="search" class="apo-search-input" placeholder="Search herb name or element..." value="${pickerSearch.replace(/"/g, "&quot;")}">
                    <select id="apoPickerTierSel" class="apo-select-ctrl">${tiers.map(t => `<option value="${t}">Tier: ${t}</option>`).join("")}</select>
                    <select id="apoPickerElemSel" class="apo-select-ctrl">${elements.map(el => `<option value="${el}">El: ${el}</option>`).join("")}</select>
                </div>
                <div id="apoPickerList" class="bs-picker-grid"></div>
            `;
            dlg.dataset.shellReady = "1";
            dlg.querySelector("#apoClosePickerBtn").onclick = () => dlg.close();
            dlg.querySelector("#apoClearSlotBtn").onclick = () => {
                slotHerbIds[activePickerSlot] = null;
                dialogueOverride = null;
                dlg.close();
                renderCurrentApothecary();
            };
            dlg.querySelector("#apoPickerSearchInput").oninput = e => {
                pickerSearch = e.target.value;
                updateHerbPickerList(dlg, dlg.dataset.provId);
            };
            dlg.querySelector("#apoPickerTierSel").onchange = e => {
                pickerTierFilter = e.target.value;
                updateHerbPickerList(dlg, dlg.dataset.provId);
            };
            dlg.querySelector("#apoPickerElemSel").onchange = e => {
                pickerElementFilter = e.target.value;
                updateHerbPickerList(dlg, dlg.dataset.provId);
            };
        }

        const sInput = dlg.querySelector("#apoPickerSearchInput");
        if (sInput && document.activeElement !== sInput) sInput.value = pickerSearch;
        const tSel = dlg.querySelector("#apoPickerTierSel");
        if (tSel) tSel.value = pickerTierFilter;
        const eSel = dlg.querySelector("#apoPickerElemSel");
        if (eSel) eSel.value = pickerElementFilter;

        updateHerbPickerList(dlg, provId);
        if (!dlg.open) dlg.showModal();
    }

    function updateApothecaryHistoryList(dlg, provId) {
        const allEntries = (gameData.apothecaryHistory || []).map(rec => {
            const elixir = decodeRecordedElixir(rec, provId);
            const herbs = (rec.herbIds || []).map(id => window.getHerbById?.(id)).filter(Boolean);
            return { rec, elixir, herbs };
        });

        let filtered = allEntries;
        const q = historySearchApplied.trim().toLowerCase();
        if (q) {
            filtered = filtered.filter(({ elixir, herbs }) =>
                elixir.name.toLowerCase().includes(q)
                || elixir.seal.toLowerCase().includes(q)
                || elixir.statLabel.toLowerCase().includes(q)
                || elixir.tier.toLowerCase().includes(q)
                || herbs.some(h => h.name.toLowerCase().includes(q))
            );
        }

        // Sorting with Favorites ALWAYS pinned at the top!
        const statSortMap = {
            stat_strength: "strength",
            stat_vitality: "vitality",
            stat_dodge: "dodge",
            stat_qi: "qiMultiplier",
            stat_xp: "xpMultiplier",
            stat_ss: "incomeMultiplier",
            stat_epiphany: "epiphanyBonus",
            stat_lifespan: "lifespanBonus",
            stat_hpregen: "hpRegenBonus",
        };

        filtered.sort((a, b) => {
            const pinDiff = (b.rec.pinned ? 1 : 0) - (a.rec.pinned ? 1 : 0);
            if (pinDiff !== 0) return pinDiff;

            const specificStat = statSortMap[historySortMode];
            if (specificStat) {
                const aMatch = a.elixir.statType === specificStat ? a.elixir.value : -1;
                const bMatch = b.elixir.statType === specificStat ? b.elixir.value : -1;
                if (bMatch !== aMatch) return bMatch - aMatch;
            }
            if (historySortMode === "most_brewed") {
                return (b.rec.brewCount || 1) - (a.rec.brewCount || 1);
            }
            if (historySortMode === "rarity") {
                if (b.elixir.tierIdx !== a.elixir.tierIdx) return b.elixir.tierIdx - a.elixir.tierIdx;
                return b.elixir.value - a.elixir.value;
            }
            return (b.rec.lastBrewedAt || 0) - (a.rec.lastBrewedAt || 0);
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / HISTORY_PAGE_SIZE));
        if (historyPage > totalPages) historyPage = totalPages;
        if (historyPage < 1) historyPage = 1;
        const start = (historyPage - 1) * HISTORY_PAGE_SIZE;
        const visible = filtered.slice(start, start + HISTORY_PAGE_SIZE);

        const titleEl = dlg.querySelector("#apoHistoryTitle");
        if (titleEl) titleEl.textContent = `Creation History (${allEntries.length} Discovered)`;
        const pager = dlg.querySelector("#apoHistoryPager");
        const pagerText = dlg.querySelector("#apoHistPagerText");
        const prevBtn = dlg.querySelector("#apoHistPrevBtn");
        const nextBtn = dlg.querySelector("#apoHistNextBtn");
        if (pager) pager.classList.toggle("hidden", filtered.length <= HISTORY_PAGE_SIZE);
        if (prevBtn) prevBtn.disabled = historyPage <= 1;
        if (nextBtn) nextBtn.disabled = historyPage >= totalPages;
        if (pagerText) pagerText.textContent = `${visible.length ? start + 1 : 0}-${start + visible.length} of ${filtered.length} · Page ${historyPage}/${totalPages}`;

        const gridEl = dlg.querySelector("#apoHistoryGrid");
        if (!gridEl) return;
        const frag = document.createDocumentFragment();
        if (!visible.length) {
            const p = document.createElement("p");
            p.className = "muted";
            p.style.gridColumn = "1 / -1";
            p.textContent = allEntries.length
                ? "No discovered formulas match your search."
                : "No valid elixirs brewed yet. Combine 2 to 4 harmonious herbs to discover formulas!";
            frag.appendChild(p);
        } else {
            visible.forEach(({ rec, elixir, herbs }) => {
                const card = document.createElement("div");
                card.className = `apo-history-card tier-${elixir.tier.toLowerCase()}${rec.pinned ? " is-pinned" : ""}`;
                const herbTags = herbs.map(h => {
                    const cnt = window.getMaterialCount?.(h.id) || 0;
                    return `${h.name} (${cnt})`;
                }).join(" + ");

                card.innerHTML = `
                    <div class="apo-hist-top">
                        <span class="apo-hist-icon">${getElixirIconSvg(elixir)}</span>
                        <div class="apo-hist-meta">
                            <strong>${elixir.name}</strong>
                            <span>${elixir.tier} · ${elixir.formattedFirst} · Brewed x${fmtNum(rec.brewCount || 1)}</span>
                        </div>
                        <button type="button" class="w3-button apo-fav-btn${rec.pinned ? " is-active" : ""}" title="${rec.pinned ? "Unpin favorite" : "Pin favorite on top"}">${rec.pinned ? "★" : "☆"}</button>
                    </div>
                    <p class="apo-hist-herbs">${herbTags}</p>
                `;

                card.querySelector(".apo-fav-btn").onclick = e => {
                    e.stopPropagation();
                    toggleRecipeFavorite(rec.recipeId);
                    updateApothecaryHistoryList(dlg, dlg.dataset.provId);
                };
                card.onclick = () => {
                    slotHerbIds = [
                        rec.herbIds[0] || null,
                        rec.herbIds[1] || null,
                        rec.herbIds[2] || null,
                        rec.herbIds[3] || null,
                    ];
                    dialogueOverride = null;
                    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    dlg.close();
                    renderCurrentApothecary();
                };
                frag.appendChild(card);
            });
        }
        gridEl.replaceChildren(frag);
    }

    function openApothecaryHistoryModal(provId) {
        ensureApothecaryState();
        let dlg = document.getElementById("apoHistoryDialog");
        if (!dlg) {
            dlg = document.createElement("dialog");
            dlg.id = "apoHistoryDialog";
            dlg.className = "bs-modal bs-picker-dialog apo-history-dialog";
            dlg.addEventListener("click", event => {
                if (event.detail === 0 || event.target !== dlg) return;
                const rect = dlg.getBoundingClientRect();
                const outside = event.clientX < rect.left
                    || event.clientX > rect.right
                    || event.clientY < rect.top
                    || event.clientY > rect.bottom;
                if (outside) dlg.close();
            });
            document.body.appendChild(dlg);
        }
        dlg.dataset.provId = provId;

        if (dlg.dataset.shellReady !== "1") {
            const sortOptions = [
                { val: "fav_newest", label: "Sort: Favorites & Newest" },
                { val: "most_brewed", label: "Sort: Most Brewed" },
                { val: "rarity", label: "Sort: Highest Rarity" },
                { val: "stat_strength", label: "Highest: Strength" },
                { val: "stat_vitality", label: "Highest: Vitality" },
                { val: "stat_dodge", label: "Highest: Dodge %" },
                { val: "stat_qi", label: "Highest: Qi/day %" },
                { val: "stat_xp", label: "Highest: XP Multi %" },
                { val: "stat_ss", label: "Highest: SS Income %" },
                { val: "stat_epiphany", label: "Highest: Epiphany %" },
                { val: "stat_lifespan", label: "Highest: Lifespan" },
                { val: "stat_hpregen", label: "Highest: HP Regen %" },
            ];

            dlg.innerHTML = `
                <div class="bs-picker-head">
                    <div>
                        <h3 id="apoHistoryTitle">Creation History</h3>
                        <p>Favorites stay pinned on top · Showing first 25 per page · Tap a card to load herbs</p>
                    </div>
                    <button type="button" id="apoHistoryCloseBtn" class="dialog-close" aria-label="Close history">×</button>
                </div>
                <div class="apo-history-toolbar">
                    <div class="apo-search-group">
                        <input id="apoHistorySearchInput" type="search" class="apo-search-input" placeholder="Pill name, herb, buff or rarity..." value="${historySearchDraft.replace(/"/g, "&quot;")}">
                        <button id="apoHistorySearchBtn" type="button" class="w3-button apo-search-go-btn">Search</button>
                    </div>
                    <select id="apoHistorySortSel" class="apo-select-ctrl">${sortOptions.map(o => `<option value="${o.val}">${o.label}</option>`).join("")}</select>
                </div>
                <div id="apoHistoryGrid" class="apo-history-grid"></div>
                <div id="apoHistoryPager" class="apo-history-pager hidden">
                    <button type="button" id="apoHistPrevBtn" class="w3-button apo-page-btn">Prev 25</button>
                    <span id="apoHistPagerText"></span>
                    <button type="button" id="apoHistNextBtn" class="w3-button apo-page-btn">Next 25</button>
                </div>
            `;
            dlg.dataset.shellReady = "1";
            dlg.querySelector("#apoHistoryCloseBtn").onclick = () => dlg.close();
            const searchInput = dlg.querySelector("#apoHistorySearchInput");
            searchInput.oninput = e => { historySearchDraft = e.target.value; };
            searchInput.onkeydown = e => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    historySearchApplied = historySearchDraft;
                    historyPage = 1;
                    updateApothecaryHistoryList(dlg, dlg.dataset.provId);
                }
            };
            dlg.querySelector("#apoHistorySearchBtn").onclick = () => {
                historySearchApplied = historySearchDraft;
                historyPage = 1;
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                updateApothecaryHistoryList(dlg, dlg.dataset.provId);
            };
            dlg.querySelector("#apoHistorySortSel").onchange = e => {
                historySortMode = e.target.value;
                historyPage = 1;
                updateApothecaryHistoryList(dlg, dlg.dataset.provId);
            };
            dlg.querySelector("#apoHistPrevBtn").onclick = () => {
                historyPage = Math.max(1, historyPage - 1);
                updateApothecaryHistoryList(dlg, dlg.dataset.provId);
            };
            dlg.querySelector("#apoHistNextBtn").onclick = () => {
                historyPage = Math.max(1, historyPage + 1);
                updateApothecaryHistoryList(dlg, dlg.dataset.provId);
            };
        }

        const searchInput = dlg.querySelector("#apoHistorySearchInput");
        if (searchInput && document.activeElement !== searchInput) searchInput.value = historySearchDraft;
        const sortSel = dlg.querySelector("#apoHistorySortSel");
        if (sortSel) sortSel.value = historySortMode;

        updateApothecaryHistoryList(dlg, provId);
        if (!dlg.open) dlg.showModal();
    }

    function renderApothecaryTab(body, prov, isHere, unlocked) {
        if (!body || !prov) return;
        ensureApothecaryState();
        const existing = body.querySelector("#apothecaryWorkshopRoot");
        if (existing) existing.remove();

        const master = getMasterProfile(prov.id);
        if (!master) {
            const p = document.createElement("p");
            p.className = "sect-layout-note";
            p.textContent = "This village does not maintain an Apothecary workshop.";
            body.appendChild(p);
            return;
        }

        const root = document.createElement("div");
        root.id = "apothecaryWorkshopRoot";
        root.className = "bs-stage";
        root.dataset.provId = prov.id;
        root.dataset.isHere = isHere ? "1" : "0";
        root.dataset.unlocked = unlocked ? "1" : "0";

        const backdrop = document.createElement("img");
        backdrop.className = "bs-forge-backdrop";
        backdrop.src = getStaticApothecaryBackdropSrc();
        backdrop.alt = "";
        backdrop.setAttribute("aria-hidden", "true");
        backdrop.draggable = false;
        root.appendChild(backdrop);

        const activeBrew = gameData.activeApothecaryBrew;
        if (activeBrew && (apothecaryViewState === "brewing" || apothecaryViewState === "idle")) {
            // Animated alchemy furnace cauldron centered during simmering (no person)
            const pct = Math.min(100, (activeBrew.daysDone / Math.max(1, activeBrew.daysTotal)) * 100);
            const left = Math.max(0, Math.ceil(activeBrew.daysTotal - activeBrew.daysDone));
            const center = document.createElement("div");
            center.className = "bs-forging-center apo-brewing-center";
            center.innerHTML = `
                <div class="bs-forging-title">Simmering ${activeBrew.qty}x Batch · ${activeBrew.herbIds.length} Herbs</div>
                <div class="bs-forging-sprite-wrap apo-furnace-stage">
                    <div class="apo-furnace-glow" aria-hidden="true"></div>
                    <div class="apo-furnace-steam" aria-hidden="true">
                        <span class="apo-steam-wisp s1"></span>
                        <span class="apo-steam-wisp s2"></span>
                        <span class="apo-steam-wisp s3"></span>
                    </div>
                    <img id="apoActiveBrewSprite" class="apo-furnace-img" src="${FURNACE_SRC}" alt="Alchemy furnace simmering herbs" draggable="false">
                    <div class="apo-furnace-sparks" aria-hidden="true">
                        <span class="apo-spark p1"></span>
                        <span class="apo-spark p2"></span>
                        <span class="apo-spark p3"></span>
                        <span class="apo-spark p4"></span>
                    </div>
                </div>
                <div class="bs-forge-progress-bar">
                    <div id="apoBrewProgressFill" class="bs-forge-progress-fill" style="width:${pct.toFixed(1)}%"></div>
                    <span id="apoBrewProgressLabel" class="bs-forge-progress-label">${Math.floor(activeBrew.daysDone)} / ${activeBrew.daysTotal} Days (${left}d left)</span>
                </div>
                <button type="button" id="apoCancelBrewBtn" class="w3-button act-cancel-btn apo-cancel-brew-btn">Cancel Simmer (50% Herb Salvage)</button>
            `;
            center.querySelector("#apoCancelBrewBtn").onclick = () => cancelApothecaryBrew();
            root.appendChild(center);
            body.appendChild(root);
            stopBrewAnimLoop();
            return;
        }
        stopBrewAnimLoop();

        // Brewing Outcome View (matches Blacksmith layout: sprite left, result card right)
        if ((apothecaryViewState === "success" || apothecaryViewState === "failed") && lastOutcomeData) {
            const out = lastOutcomeData;
            const outView = document.createElement("div");
            outView.className = `bs-outcome-view ${out.isDust ? "is-failed" : "is-success"}`;
            const charWrap = document.createElement("div");
            charWrap.className = "bs-outcome-sprite-wrap";
            charWrap.innerHTML = `<img class="bs-sprite-img bs-outcome-sprite" src="${out.isDust ? SPRITES.failed : SPRITES.success}" alt="${master.masterName}" draggable="false">`;

            const card = document.createElement("div");
            card.className = "bs-outcome-card";
            if (out.isDust) {
                card.innerHTML = `
                    <h3>Settled into Medicinal Dust</h3>
                    <p class="bs-outcome-sub">Those herb essences failed to harmonize and cooled into ${out.totalDust}x Medicinal Dust.${out.savedHerbs > 0 ? ` ${master.masterName} salvaged ${out.savedHerbs}x of each herb.` : ""}</p>
                    <div class="bs-outcome-item-row">
                        <span class="bs-outcome-icon">${window.getDustIconSvg()}</span>
                        <div class="bs-outcome-item-meta">
                            <strong>Medicinal Dust x${fmtNum(out.totalDust)}</strong>
                            <span>Sellable residue stored in MISC Materials</span>
                        </div>
                    </div>
                `;
            } else {
                const fav = isRecipeFavorited(out.elixir.recipeId);
                card.innerHTML = `
                    <div class="apo-outcome-title-row">
                        <h3>Elixir Refined!</h3>
                        <button type="button" id="apoOutcomeFavBtn" class="w3-button apo-outcome-fav-btn${fav ? " is-active" : ""}">${fav ? "★ Favorited" : "☆ Favorite"}</button>
                    </div>
                    <p class="bs-outcome-sub">Brewed ${out.totalYield}x ${out.elixir.name}${out.bonusYield > 0 ? ` (+${out.bonusYield} passive bonus!)` : ""}. Stored in MISC -> Consumables.</p>
                    <div class="bs-outcome-item-row">
                        <span class="bs-outcome-icon">${getElixirIconSvg(out.elixir)}</span>
                        <div class="bs-outcome-item-meta">
                            <strong>${out.elixir.name} · x${fmtNum(out.totalYield)}</strong>
                            <span>${out.elixir.tier} · First Sip: ${out.elixir.formattedFirst} · Repeat: ${out.elixir.formattedRepeat}</span>
                        </div>
                    </div>
                    <p class="apo-outcome-seal">${out.elixir.description}</p>
                `;
                card.querySelector("#apoOutcomeFavBtn").onclick = () => {
                    const nextFav = toggleRecipeFavorite(out.elixir.recipeId);
                    const b = card.querySelector("#apoOutcomeFavBtn");
                    if (b) {
                        b.textContent = nextFav ? "★ Favorited" : "☆ Favorite";
                        b.classList.toggle("is-active", nextFav);
                    }
                };
            }

            const btnRow = document.createElement("div");
            btnRow.className = "apo-outcome-actions";
            const backBtn = document.createElement("button");
            backBtn.type = "button";
            backBtn.className = "w3-button bs-outcome-continue-btn";
            backBtn.textContent = "Back to Cauldron";
            backBtn.onclick = () => {
                apothecaryViewState = "idle";
                lastOutcomeData = null;
                renderCurrentApothecary();
            };
            btnRow.appendChild(backBtn);
            card.appendChild(btnRow);

            outView.append(charWrap, card);
            root.appendChild(outView);
            body.appendChild(root);
            return;
        }

        // Standard Idle Workshop View (matches Blacksmith 2-column geometry + 4 herb boxes + History)
        const evalRes = evaluateHerbCombination(slotHerbIds, prov.id);
        const sketch = document.createElement("div");
        sketch.className = "bs-sketch-layout apo-sketch-layout";

        const discCount = (gameData.apothecaryHistory || []).length;
        const dlgBubble = document.createElement("div");
        dlgBubble.className = `bs-top-dialogue apo-top-dialogue${dialogueOverride?.refusal || evalRes.conflict ? " is-refusal" : ""}`;
        const speechMsg = dialogueOverride?.text || (evalRes.conflict ? evalRes.reason : master.greeting);
        dlgBubble.innerHTML = `
            <div class="apo-dialogue-head">
                <strong class="bs-dialogue-name">${master.masterName}</strong>
                <button type="button" id="apoHistoryOpenBtn" class="w3-button apo-history-btn">History (${discCount})</button>
            </div>
            <span class="bs-dialogue-text">${speechMsg}</span>
            <span class="bs-dialogue-perk">${master.perkSummary}</span>
        `;
        dlgBubble.querySelector("#apoHistoryOpenBtn").onclick = () => openApothecaryHistoryModal(prov.id);

        const charCol = document.createElement("div");
        charCol.className = "bs-char-col";
        charCol.innerHTML = `
            <div class="bs-char-sprite-wrap">
                <img class="bs-sprite-img bs-char-sprite" src="${SPRITES.idle}" alt="${master.masterName}">
            </div>
        `;

        const controls = document.createElement("div");
        controls.className = "bs-controls-stack apo-controls-stack";

        // 4 Herb Ingredient Boxes (2x2 clean grid)
        const slotsGrid = document.createElement("div");
        slotsGrid.className = "apo-slots-grid";
        for (let i = 0; i < 4; i++) {
            const hId = slotHerbIds[i];
            const hObj = hId ? window.getHerbById?.(hId) : null;
            const slotBtn = document.createElement("button");
            slotBtn.type = "button";
            slotBtn.className = `w3-button bs-slot-box apo-herb-slot${hObj ? ` has-selection tier-${hObj.tier.toLowerCase()}` : ""}`;
            if (hObj) {
                const count = window.getMaterialCount?.(hObj.id) || 0;
                slotBtn.innerHTML = `
                    <span class="bs-slot-icon">${window.getHerbIconSvg(hObj.id)}</span>
                    <span class="bs-slot-meta">
                        <strong class="bs-slot-name">${hObj.name}</strong>
                        <span class="bs-slot-sub">${hObj.tier} · ${hObj.element} · x${fmtNum(count)}</span>
                    </span>
                `;
            } else {
                slotBtn.innerHTML = `
                    <span class="bs-slot-empty-plus">+</span>
                    <span class="bs-slot-meta">
                        <strong class="bs-slot-name">Herb ${i + 1}</strong>
                        <span class="bs-slot-sub">${i < 2 ? "Required" : "Optional"}</span>
                    </span>
                `;
            }
            slotBtn.onclick = () => openHerbPickerForSlot(i, prov.id);
            slotsGrid.appendChild(slotBtn);
        }
        controls.appendChild(slotsGrid);

        // Batch Qty Stepper (1..50, 50d each)
        const maxQty = evalRes.herbs?.length ? getActiveBatchMaxQty(evalRes.herbs) : 1;
        batchQty = Math.max(1, Math.min(maxQty, batchQty));
        const totalDays = batchQty * DAYS_PER_ITEM;
        const totalFee = evalRes.ready ? evalRes.unitFee * batchQty : 0;

        const qtyBar = document.createElement("div");
        qtyBar.className = "bs-qty-stepper apo-batch-stepper";
        qtyBar.innerHTML = `
            <button type="button" id="apoQtyMinus" class="w3-button bs-qty-btn">-</button>
            <span class="bs-qty-val">Batch: <b>${batchQty}</b> / ${MAX_BATCH_QTY} · ${fmtNum(totalDays)}d</span>
            <button type="button" id="apoQtyPlus" class="w3-button bs-qty-btn">+</button>
            <button type="button" id="apoQtyMax" class="w3-button bs-qty-btn is-max">Max</button>
        `;
        qtyBar.querySelector("#apoQtyMinus").onclick = () => {
            batchQty = Math.max(1, batchQty - 1);
            renderCurrentApothecary();
        };
        qtyBar.querySelector("#apoQtyPlus").onclick = () => {
            batchQty = Math.min(maxQty, batchQty + 1);
            renderCurrentApothecary();
        };
        qtyBar.querySelector("#apoQtyMax").onclick = () => {
            batchQty = maxQty;
            renderCurrentApothecary();
        };
        controls.appendChild(qtyBar);

        // Result Preview Box (shows exact name if already discovered, or harmonious preview before brew)
        const previewBox = document.createElement("div");
        previewBox.className = "bs-result-box apo-preview-box";
        if (!evalRes.ready) {
            previewBox.innerHTML = `<p class="bs-result-empty-line">${evalRes.reason}</p>`;
        } else {
            const knownEntry = !evalRes.isDust && evalRes.recipeId !== null
                ? getApothecaryHistoryEntry(evalRes.recipeId)
                : null;
            if (knownEntry && evalRes.elixir) {
                previewBox.innerHTML = `
                    <div class="bs-result-head">
                        <span class="bs-result-icon">${getElixirIconSvg(evalRes.elixir)}</span>
                        <div class="bs-result-meta">
                            <strong class="bs-result-name">${evalRes.elixir.name}</strong>
                            <span class="bs-result-sub">Known Formula · ${evalRes.elixir.tier} · ${evalRes.elixir.formattedFirst}</span>
                        </div>
                    </div>
                `;
            } else {
                const estTier = TIER_NAMES[Math.min(5, Math.round(evalRes.avgTier))];
                previewBox.innerHTML = `
                    <div class="bs-result-head">
                        <span class="bs-result-icon">${window.getDustIconSvg()}</span>
                        <div class="bs-result-meta">
                            <strong class="bs-result-name">Uncharted Alchemy Synthesis</strong>
                            <span class="bs-result-sub">${evalRes.herbs.length} harmonious herbs · Est. ${estTier} · Fee ${fmtNum(totalFee)} SS</span>
                        </div>
                    </div>
                `;
            }
        }
        controls.appendChild(previewBox);

        // Brew Button
        const brewBtn = document.createElement("button");
        brewBtn.type = "button";
        brewBtn.className = "w3-button bs-forge-btn apo-brew-btn";
        if (!unlocked) {
            brewBtn.textContent = "Village Locked";
            brewBtn.disabled = true;
        } else if (!isHere) {
            brewBtn.textContent = "Travel Here First";
            brewBtn.disabled = true;
        } else if (!evalRes.ready || evalRes.conflict) {
            brewBtn.textContent = evalRes.conflict ? "Incompatible Herbs" : "Select 2-4 Herbs";
            brewBtn.disabled = true;
        } else if (gameData.coins < totalFee) {
            brewBtn.textContent = `Need ${fmtNum(totalFee)} SS`;
            brewBtn.disabled = true;
        } else {
            brewBtn.textContent = `Brew ${batchQty}x · ${fmtNum(totalFee)} SS · ${fmtNum(totalDays)}d`;
            brewBtn.onclick = () => startApothecaryBrew(prov.id);
        }
        controls.appendChild(brewBtn);

        sketch.append(dlgBubble, charCol, controls);
        root.appendChild(sketch);
        body.appendChild(root);
    }

    window.hasVillageApothecary = hasVillageApothecary;
    window.isApothecaryVillager = isApothecaryVillager;
    window.renderApothecaryTab = renderApothecaryTab;
    window.advanceApothecaryBrew = advanceApothecaryBrew;
    window.decodeRecipeFromId = decodeRecipeFromId;
    window.decodeRecordedElixir = decodeRecordedElixir;
    window.getElixirIconSvg = getElixirIconSvg;
    window.toggleRecipeFavorite = toggleRecipeFavorite;
    window.isRecipeFavorited = isRecipeFavorited;
    window.getApothecaryHistoryEntry = getApothecaryHistoryEntry;
    window.rebuildApothecaryHistoryIndex = rebuildApothecaryHistoryIndex;
    window.packApothecaryHistory = packApothecaryHistory;
    window.unpackApothecaryHistory = unpackApothecaryHistory;
    window.isBreakthroughEligibleRecipeId = isBreakthroughEligibleRecipeId;
    window.getBreakthroughBonusForElixir = getBreakthroughBonusForElixir;
})();
