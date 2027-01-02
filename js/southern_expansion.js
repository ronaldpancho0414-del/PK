/* Beyond-Ashen Southern Continent Expansion v2
   - Permanently unlocked after Breakseal Rebirth (persists across all rebirths)
   - 3 Southern Cities: crimson-spires (1st playable + partial access gate), chasm-bridge (2nd), sea-rings (3rd)
   - 120 unique Southern herbs (Cinder, Void, Mist, Aether) + deterministic SVGs
   - Universal 2-4 Herb Cauldron Combinator across ALL 920 herbs (800 Northern + 120 Southern = 29.77B combinations!)
   - Major Hunting Quest: Sun Wisp (standalone map boss location `sun-wisp-lair`, hidden until quest accepted,
     requires traveling there, 15-min rematch cooldown, Ashen-style Dossier preview, animated 5-sprite battle,
     Spirit Stones + 4 unique Blacksmith-usable materials [NO herbs] + random equipment drop!) */
(function () {
    "use strict";

    const SOUTH_CITY_IDS = new Set(["crimson-spires", "ironcrag", "chasm-bridge", "sunvale", "khairia", "viema", "sea-rings"]);
    const SUN_WISP_COOLDOWN_MS = 15 * 60 * 1000;
    const SUN_WISP_LOCATION_ID = "sun-wisp-lair";
    const SUN_WISP_MAX_HP = 157250;
    const SUN_WISP_BASE_ATK = 4200;
    const SUN_WISP_BASE_DEFENSE = 0.10;
    const SW_BATTLE_SPEEDS = [1, 2, 4, 8];

    const SUN_WISP_SPRITES = {
        idle: "assets/images/sun_wisp_idle.webp?v=1",
        solarFlare: "assets/images/sun_wisp_solar_flare.webp?v=2",
        galeSlash: "assets/images/sun_wisp_gale_slash.webp?v=2",
        emberStorm: "assets/images/sun_wisp_ember_storm.webp?v=2",
        zenithBeam: "assets/images/sun_wisp_zenith_beam.webp?v=2",
    };

    const SUN_WISP_MOVES = [
        {
            id: "solar-flare",
            name: "Solar Flare",
            tag: "Radial Radiance",
            poseSrc: SUN_WISP_SPRITES.solarFlare,
            anim: "anim-enemy-orbit-spin",
            fx: "fx-orbit-tempest",
            multiplier: 1.0,
            desc: "A blinding radial flare scorches the mountain hollow (1.00x).",
        },
        {
            id: "gale-slash",
            name: "Gale Slash",
            tag: "Twin Razor Wind",
            poseSrc: SUN_WISP_SPRITES.galeSlash,
            anim: "anim-enemy-sleeve-sweep",
            fx: "fx-sleeve-wave",
            hits: 2,
            multiplier: 0.60,
            desc: "Razor golden wind arcs slice twice across the ridge (0.60x each).",
        },
        {
            id: "ember-storm",
            name: "Ember Storm",
            tag: "Cinder Cyclone",
            poseSrc: SUN_WISP_SPRITES.emberStorm,
            anim: "anim-enemy-afterimage",
            fx: "fx-cyclone-lines",
            multiplier: 1.22,
            empowerNext: true,
            desc: "Spiraling vortex of sunlit cinders empowering its next strike +25% (1.22x).",
        },
        {
            id: "zenith-beam",
            name: "Zenith Beam",
            tag: "Midday Ultimate",
            poseSrc: SUN_WISP_SPRITES.zenithBeam,
            anim: "anim-enemy-ult-brush",
            vfx: "vfx-burst-gold",
            fx: "fx-ult-monolith",
            multiplier: 1.65,
            pierce: true,
            ultimate: true,
            desc: "A roaring defense-piercing pillar of midday solar fire crashes down (1.65x).",
        },
    ];

    const SUN_WISP_MAT_IDS = [
        "sun-wisp-core",
        "golden-gale-essence",
        "sun-scorched-silk",
        "radiant-vortex-shard",
    ];

    // Preload Sun Wisp sprites smoothly
    Object.values(SUN_WISP_SPRITES).forEach(src => {
        const img = new Image();
        img.src = src;
    });

    // 120 Unique Southern Herbs: 12 modifiers x 10 bases
    const S_MODS = [
        "Obsidian", "Void", "Cinder", "Eclipse", "Skywander", "Aether",
        "Ashen", "Driftcloud", "Soulfire", "Sovereign", "Unbound", "Star-Mist"
    ];
    const S_BASES = [
        { word: "Marrow", shape: "root", element: "Cinder", biome: "crimson-spires" },
        { word: "Ashcap", shape: "mushroom", element: "Void", biome: "crimson-spires" },
        { word: "Pyrelotus", shape: "lotus", element: "Cinder", biome: "crimson-spires" },
        { word: "Cinderroot", shape: "root", element: "Void", biome: "crimson-spires" },
        { word: "Emberspore", shape: "berry", element: "Cinder", biome: "crimson-spires" },
        { word: "Craneleaf", shape: "leaf", element: "Mist", biome: "chasm-bridge" },
        { word: "Jadecloud", shape: "lotus", element: "Aether", biome: "chasm-bridge" },
        { word: "Skyorchid", shape: "blossom", element: "Aether", biome: "sea-rings" },
        { word: "Galefern", shape: "fern", element: "Mist", biome: "sea-rings" },
        { word: "Horizondew", shape: "moss", element: "Aether", biome: "sea-rings" },
    ];

    const S_PALETTES = {
        Cinder: { bg: "#291410", rim: "#ff9b5e", color: "#e85c35", accent: "#ffd28a" },
        Void:   { bg: "#1b1326", rim: "#c9a6ff", color: "#7f54ba", accent: "#e8d8ff" },
        Mist:   { bg: "#0e2426", rim: "#98f0e6", color: "#3cb0aa", accent: "#d9fffb" },
        Aether: { bg: "#122129", rim: "#f5df93", color: "#5cb8c7", accent: "#fff3c2" },
    };

    const S_HERBS = [];
    const S_HERB_MAP = new Map();
    const S_TIERS = ["Rare", "Epic", "Legendary", "Mythic"];

    S_MODS.forEach((mod, mi) => {
        S_BASES.forEach((base, bi) => {
            const idx = mi * S_BASES.length + bi;
            const tierIdx = Math.min(3, Math.floor((mi + (bi % 4)) / 3.4));
            const tier = S_TIERS[tierIdx];
            const pal = S_PALETTES[base.element];
            const id = `sherb-${idx}`;
            const sellPrice = 420 + tierIdx * 1250 + (idx % 7) * 90;
            const biomeLabel = base.biome === "crimson-spires"
                ? "Crimson Spires"
                : (base.biome === "chasm-bridge" ? "Chasm Bridge" : "Sea Rings");
            const herb = {
                id,
                idx: 800 + idx,
                name: `${mod} ${base.word}`,
                tier,
                tierRank: tierIdx + 2,
                element: base.element,
                biomeId: base.biome,
                biomeName: biomeLabel,
                sellPrice,
                shape: base.shape,
                color: pal.color,
                accent: pal.accent,
                rim: pal.rim,
                bg: pal.bg,
                isHerb: true,
                isSouthernHerb: true,
                history: `Exclusive Beyond-Ashen botanical found around ${biomeLabel}. Carries pure ${base.element} essence ideal for universal multi-herb alchemy.`,
            };
            S_HERBS.push(herb);
            S_HERB_MAP.set(id, herb);
        });
    });

    // Exclusive Southern Foraging Expeditions (plus normal hunts in Crimson Spires)
    const S_EXPEDITIONS = {
        "crimson-spires": [
            { id: "sh-cs-1", name: "Crimson Ridge Patrol", days: 40, fee: 8000, desc: "Mine glowing spire vents for Cinder Marrow and Ashcap clusters.", pool: "Cinder", minDrop: 4, maxDrop: 7, relicChance: 0.14 },
            { id: "sh-cs-2", name: "Violet Rift Ravine", days: 48, fee: 16000, desc: "Cross narrow basalt ledges for rare Void roots and shadowed spores.", pool: "Void", minDrop: 5, maxDrop: 9, relicChance: 0.18 },
            { id: "sh-cs-3", name: "Spire-Flame Brazier Run", days: 56, fee: 28000, desc: "Harvest flickering Emberspores rising from ruined citadel braziers.", pool: "Cinder", minDrop: 6, maxDrop: 10, relicChance: 0.22 },
            { id: "sh-cs-4", name: "Eclipse Bastion Vaults", days: 64, fee: 45000, desc: "Gather eclipsed botanicals growing beneath ancient crimson arches.", pool: "Void", minDrop: 7, maxDrop: 12, relicChance: 0.26 },
            { id: "sh-cs-5", name: "Sun-Scorched Spire Crest", days: 72, fee: 72000, desc: "Climb the highest jagged spire for Legendary Pyrelotus blooms.", pool: "all-cs", minDrop: 8, maxDrop: 14, relicChance: 0.32 },
        ],
        "ironcrag": [
            { id: "sh-ic-1", name: "Frostbite Tunnel Sweep", days: 42, fee: 12000, desc: "Gather frost-hardened Void roots beneath Ironcrag's snow-bound mine arches.", pool: "Void", minDrop: 5, maxDrop: 8, relicChance: 0.16 },
            { id: "sh-ic-2", name: "Alpine Vein Ascent", days: 54, fee: 26000, desc: "Climb icy granite shelves where warm Cinder vents split the snowpack.", pool: "Cinder", minDrop: 6, maxDrop: 10, relicChance: 0.22 },
        ],
        "chasm-bridge": [
            { id: "sh-cb-1", name: "Stone Arch Crossing", days: 44, fee: 14000, desc: "Skim rising canyon dew for Craneleaf and Jadecloud buds.", pool: "all-cb", minDrop: 5, maxDrop: 9, relicChance: 0.18 },
            { id: "sh-cb-2", name: "Sun-Chasm Mist Dive", days: 58, fee: 32000, desc: "Gather Aether blossoms clinging to ancient bridge piers.", pool: "Aether", minDrop: 7, maxDrop: 12, relicChance: 0.25 },
        ],
        "sunvale": [
            { id: "sh-sv-1", name: "Emerald Meadow Harvest", days: 42, fee: 15000, desc: "Sweep sunlit grain fields for crisp Mist and Aether sprouts.", pool: "Mist", minDrop: 5, maxDrop: 9, relicChance: 0.18 },
            { id: "sh-sv-2", name: "Southern Orchard Trail", days: 56, fee: 30000, desc: "Walk shaded hillside groves carrying vibrant Jadecloud blooms.", pool: "Aether", minDrop: 6, maxDrop: 11, relicChance: 0.24 },
        ],
        "khairia": [
            { id: "sh-kh-1", name: "Estuary Tide Foraging", days: 46, fee: 18000, desc: "Gather salt-kissed Mist herbs exposed along Khairia's stone piers.", pool: "Mist", minDrop: 6, maxDrop: 10, relicChance: 0.20 },
            { id: "sh-kh-2", name: "Harbor Bluff Lantern Run", days: 60, fee: 38000, desc: "Search watchtower cliffs above the turquoise river mouth.", pool: "all-sr", minDrop: 7, maxDrop: 12, relicChance: 0.26 },
        ],
        "viema": [
            { id: "sh-vm-1", name: "Striped Mesa Oasis Run", days: 48, fee: 20000, desc: "Harvest radiant Aether and Cinder blossoms circling the twin mesa pool.", pool: "Cinder", minDrop: 6, maxDrop: 11, relicChance: 0.22 },
            { id: "sh-vm-2", name: "Mirage Dune Traverse", days: 62, fee: 44000, desc: "Follow twilight winds across the golden dunes for Mythic petals.", pool: "Aether", minDrop: 8, maxDrop: 13, relicChance: 0.28 },
        ],
        "sea-rings": [
            { id: "sh-sr-1", name: "Turquoise Atoll Dive", days: 48, fee: 22000, desc: "Collect luminous Mist ferns swaying beneath shallow coral rings.", pool: "Mist", minDrop: 6, maxDrop: 11, relicChance: 0.20 },
            { id: "sh-sr-2", name: "Outer Lagoon Horizon", days: 64, fee: 54000, desc: "Gather Mythic Skyorchids blooming above salt-mist reefs.", pool: "all-sr", minDrop: 8, maxDrop: 15, relicChance: 0.30 },
        ],
    };

    // Normal hunting encounters in Crimson Spires (used to unlock Chasm Bridge & Sea Rings!)
    const S_NORMAL_HUNTS = [
        { id: "hunt-spire-hound", name: "Spire-Ridge Hound", days: 22, hpReq: 12000, strReq: 260, rewardSS: 18000, matId: "cinder-tail", desc: "Fast pack beasts roaming the purple foothills outside Crimson Spires." },
        { id: "hunt-basalt-wing", name: "Basalt-Wing Hawk", days: 28, hpReq: 24000, strReq: 420, rewardSS: 32000, matId: "ember-plume", desc: "Territorial sky raptors circling the upper citadel parapets." },
        { id: "hunt-chasm-stalker", name: "Chasm-Edge Wyvern", days: 36, hpReq: 42000, strReq: 680, rewardSS: 58000, matId: "crimson-plate", desc: "Armored cliff drakes guarding the approach to Chasm Bridge." },
    ];

    // 16 Exclusive Southern Continent Items & Relics
    const S_ITEMS = [
        { name: "Ashen Karma Bead", slot: "Treasure", tier: "Epic", city: "crimson-spires", price: 24000, stats: { strength: 280, flatQiPerSec: 18 }, desc: "A warm obsidian prayer bead carved along Crimson Spires." },
        { name: "Obsidian Seal Blade", slot: "Weapon", tier: "Legendary", city: "crimson-spires", price: 58000, stats: { strength: 780, xpMultiplier: 0.15 }, desc: "Volcanic glass blade etched with glowing ember runes." },
        { name: "Crimson-Spire Mantle", slot: "Robe", tier: "Epic", city: "crimson-spires", price: 28000, stats: { vitality: 340, strength: 160 }, desc: "Fireproof mantle stitched with scorched spire silk." },
        { name: "Ember-Heart Lantern", slot: "Treasure", tier: "Legendary", city: "crimson-spires", price: 62000, stats: { flatQiPerSec: 32, maxAge: 25 }, desc: "Lantern whose silent crimson spark refuses every northern blizzard." },
        { name: "Void-Ink Brush", slot: "Weapon", tier: "Mythic", city: "crimson-spires", price: 145000, stats: { strength: 1450, vitality: 620, xpMultiplier: 0.28 }, desc: "Brush dipped in Ashen Dao ink that fractures spirit barriers." },
        { name: "Basalt Sovereign Signet", slot: "Ring", tier: "Epic", city: "crimson-spires", price: 32000, stats: { strength: 260, vitality: 260 }, desc: "Heavy dark iron seal worn by wardens of the Crimson Range." },
        { name: "Soulfire Choker", slot: "Treasure", tier: "Legendary", city: "crimson-spires", price: 68000, stats: { strength: 520, flatQiPerSec: 28 }, desc: "Hums softly when blood qi surges near volcanic fissures." },
        { name: "Caldera War-Boots", slot: "Boots", tier: "Rare", city: "crimson-spires", price: 14000, stats: { dodge: 0.03, vitality: 180 }, desc: "Heat-hardened basalt greaves built for sulfur ridges." },

        { name: "Xiaoyao Drifting Fan", slot: "Weapon", tier: "Legendary", city: "sea-rings", price: 58000, stats: { dodge: 0.06, xpMultiplier: 0.30, flatQiPerSec: 18 }, desc: "Jade-ribbed folding fan that summons carefree lagoon gales." },
        { name: "Coral-Mist Hairpin", slot: "Treasure", tier: "Epic", city: "sea-rings", price: 24000, stats: { flatQiPerSec: 22, epiphany: 0.16 }, desc: "Weightless sea-jade plume blessed by outer ring tides." },
        { name: "Turquoise Cloud Boots", slot: "Boots", tier: "Epic", city: "sea-rings", price: 28000, stats: { dodge: 0.055, vitality: 220 }, desc: "Silken boots allowing effortless strides over reef fog." },
        { name: "Unbound Dao Pendant", slot: "Treasure", tier: "Mythic", city: "sea-rings", price: 145000, stats: { flatQiPerSec: 48, xpMultiplier: 0.36, maxAge: 60 }, desc: "Translucent jade disc vibrating with serene Xiaoyao freedom." },
        { name: "Chasm-Bridge Compass", slot: "Ring", tier: "Rare", city: "chasm-bridge", price: 18000, stats: { xpMultiplier: 0.18, flatQiPerSec: 12 }, desc: "Brass stone-bridge compass aligned to the southern canyon winds." },
        { name: "Horizon Mirror Charm", slot: "Ring", tier: "Legendary", city: "sea-rings", price: 66000, stats: { dodge: 0.05, maxAge: 40, vitality: 380 }, desc: "Miniature golden mirror reflecting distant coral archipelagos." },
        { name: "Sky-Stride Silk Sash", slot: "Robe", tier: "Epic", city: "chasm-bridge", price: 32000, stats: { vitality: 320, dodge: 0.035 }, desc: "Flowing turquoise robe sash woven with drifting Aether thread." },
        { name: "Mist-Cascade Tea Bowl", slot: "Treasure", tier: "Legendary", city: "chasm-bridge", price: 62000, stats: { flatQiPerSec: 34, maxAge: 35 }, desc: "Celadon bowl that refills itself with cool clarity dew at dawn." },
        { name: "Frostbite Ore Hammer", slot: "Weapon", tier: "Epic", city: "ironcrag", price: 34000, stats: { strength: 420, vitality: 240 }, desc: "Heavy alpine cold-iron mallet tempered inside Ironcrag tunnels." },
        { name: "Meadow-Wind Harvester", slot: "Treasure", tier: "Epic", city: "sunvale", price: 29000, stats: { flatQiPerSec: 26, xpMultiplier: 0.16 }, desc: "Spirit-woven sickle charm blessed by Sunvale's golden fields." },
        { name: "Tide-Gate Sextant", slot: "Ring", tier: "Legendary", city: "khairia", price: 54000, stats: { dodge: 0.045, flatQiPerSec: 28 }, desc: "Brass estuary compass used by captains docking at Khairia." },
        { name: "Mirage-Mesa Lantern", slot: "Treasure", tier: "Legendary", city: "viema", price: 64000, stats: { strength: 480, epiphany: 0.20, maxAge: 30 }, desc: "Warm sandstone lantern burning softly through desert oasis nights." },
    ];

    const SUN_WISP_RANDOM_EQUIP = [
        { name: "Solar-Gale Saber", slot: "Weapon", tier: "Legendary", price: 82000, stats: { strength: 980, xpMultiplier: 0.22 }, desc: "Forged in the vortex of a fallen Sun Wisp." },
        { name: "Sun-Crest Robe", slot: "Robe", tier: "Epic", price: 48000, stats: { vitality: 560, dodge: 0.04 }, desc: "Woven with sun-scorched wind silk that shrugs off heat." },
        { name: "Zenith Ring", slot: "Ring", tier: "Mythic", price: 138000, stats: { strength: 740, vitality: 680, flatQiPerSec: 36 }, desc: "Rings with a pure noon chord whenever qi peaks." },
        { name: "Vortex-Stride Boots", slot: "Boots", tier: "Legendary", price: 76000, stats: { dodge: 0.065, vitality: 410 }, desc: "Leaves faint golden wind-ripples with every stride." },
    ];

    // Combinator UI state (ephemeral)
    let combSelected = []; // array of herb IDs (2-4)
    let combSearch = "";
    let combScope = "all"; // all | north | south
    let swDossierOpen = false;
    let swDossierTicker = null;
    let swBattleState = null;
    let swBattleTimer = null;
    let swBattleSpeed = 1;
    let swActiveSubpanel = null;
    const swPoseTimeouts = new Map();

    function esc(s) {
        return String(s ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function fmtNum(n) {
        return typeof format === "function" ? format(n) : Math.round(n).toLocaleString();
    }

    function ensureState() {
        if (typeof gameData === "undefined" || !gameData) return;
        if (!gameData.southernHerbs || typeof gameData.southernHerbs !== "object") gameData.southernHerbs = {};
        if (!gameData.southernPills || typeof gameData.southernPills !== "object") gameData.southernPills = {};
        if (!Array.isArray(gameData.southernOwnedItems)) gameData.southernOwnedItems = [];
        if (typeof gameData.sunWispQuestAccepted !== "boolean") gameData.sunWispQuestAccepted = false;
        if (typeof gameData.sunWispDefeated !== "boolean") gameData.sunWispDefeated = false;
        if (!Number.isFinite(gameData.sunWispCooldownUntil)) gameData.sunWispCooldownUntil = 0;
        if (!Number.isFinite(gameData.southernHuntWins)) gameData.southernHuntWins = 0;
        if (!gameData.discoveredCombinations || typeof gameData.discoveredCombinations !== "object") {
            gameData.discoveredCombinations = {};
        }
    }

    function isSouthernUnlocked() {
        return (typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked())
            || (typeof gameData !== "undefined" && gameData?.bossDefeated === true);
    }

    function isSouthernCity(provId) {
        return SOUTH_CITY_IDS.has(provId);
    }

    function isSunWispVisibleOnMap() {
        ensureState();
        return isSouthernUnlocked();
    }

    const CITY_HUNT_REQS = {
        "crimson-spires": 0,
        "ironcrag": 2,
        "chasm-bridge": 3,
        "sunvale": 4,
        "khairia": 5,
        "viema": 6,
        "sea-rings": 6,
    };

    function isCityFullAccess(cityId) {
        ensureState();
        if (!isSouthernUnlocked()) return false;
        if (!(cityId in CITY_HUNT_REQS)) return false;
        return gameData.malacorDefeated === true && (gameData.southernHuntWins || 0) >= CITY_HUNT_REQS[cityId];
    }

    function getSouthernHerbIconSvg(id) {
        const herb = S_HERB_MAP.get(id);
        if (!herb) return "";
        return `<svg viewBox="0 0 64 64" class="custom-material-svg" aria-hidden="true">`
            + `<rect x="2" y="2" width="60" height="60" rx="14" fill="${herb.bg}" stroke="${herb.rim}" stroke-width="2"/>`
            + `<circle cx="32" cy="32" r="20" fill="${herb.color}" opacity="0.24"/>`
            + `<path d="M32 13 C41 23 44 35 32 49 C20 35 23 23 32 13 Z" fill="${herb.color}" stroke="#101314" stroke-width="1.8"/>`
            + `<path d="M32 18 L32 46" stroke="${herb.accent}" stroke-width="2" stroke-linecap="round"/>`
            + `<circle cx="32" cy="28" r="3.5" fill="${herb.accent}" opacity="0.9"/>`
            + `</svg>`;
    }

    // ---- Universal 920-Herb Catalog Access ----
    function getAllHerbs() {
        const all = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
        if (all.some(h => h && h.isSouthernHerb)) return all;
        return [...all, ...S_HERBS];
    }

    function getHerbOwned(herb) {
        if (!herb) return 0;
        ensureState();
        if (typeof window.getMaterialCount === "function") return window.getMaterialCount(herb.id);
        if (herb.isSouthernHerb) return Math.max(0, Math.floor(gameData.southernHerbs?.[herb.id] || 0));
        return Math.max(0, Math.floor(gameData.materials?.[herb.id] || 0));
    }

    function consumeHerb(herb, qty = 1) {
        ensureState();
        if (!herb) return false;
        if (herb.isSouthernHerb) {
            const have = gameData.southernHerbs[herb.id] || 0;
            if (have < qty) return false;
            gameData.southernHerbs[herb.id] = have - qty;
            if (gameData.southernHerbs[herb.id] <= 0) delete gameData.southernHerbs[herb.id];
            return true;
        }
        if (typeof window.consumeMaterial === "function") return window.consumeMaterial(herb.id, qty);
        return false;
    }

    function getHerbIcon(herb) {
        if (!herb) return "";
        if (herb.isSouthernHerb) return getSouthernHerbIconSvg(herb.id);
        if (typeof window.getHerbIconSvg === "function") return window.getHerbIconSvg(herb.id);
        return "";
    }

    // Deterministic hash over sorted herb IDs (collision-free key across 29.77B combinations)
    function hashStr(str) {
        let h = 2166136261 >>> 0;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
    }

    const COMBO_PREFIXES = [
        "Dawn", "Astral", "Cinder", "Jade", "Void", "Sovereign", "Eclipse", "Cloud", "Golden", "Crimson",
        "Mist", "Starlit", "Aether", "Soulfire", "Horizon", "Obsidian", "Silver", "Verdant", "Lotus", "Ember",
        "Unbound", "Drifting", "Thunder", "Glacial", "Amber", "Radiant", "Lantern", "Nine-Fold", "Mirrored", "Primal",
    ];
    const COMBO_CORES = [
        "Marrow", "Meridian", "Spirit", "Harmony", "Crucible", "Origin", "Zenith", "Vessel", "Core", "Heart",
        "Clarity", "Breath", "Pulse", "Dawnfire", "Tide", "Gale", "Shadow", "Karma", "Bone", "Radiance",
    ];
    const COMBO_FORMS_2 = ["Draught", "Decoction", "Tonic", "Infusion"];
    const COMBO_FORMS_3 = ["Elixir", "Essence", "Vial", "Dew"];
    const COMBO_FORMS_4 = ["Sovereign Pill", "Immortal Pill", "Apex Pill", "Dao Pill"];

    const TIER_RANK_MAP = { Common: 1, Uncommon: 2, Rare: 3, Epic: 4, Legendary: 5, Mythic: 6 };
    const RANK_TO_TIER = ["Common", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

    function synthesizeCombination(herbIds) {
        const all = getAllHerbs();
        const byId = new Map(all.map(h => [h.id, h]));
        const herbs = herbIds.map(id => byId.get(id)).filter(Boolean);
        if (herbs.length < 2 || herbs.length > 4) return null;

        const sortedIds = herbs.map(h => h.id).sort();
        const key = sortedIds.join("+");
        const h1 = hashStr(key);
        const h2 = hashStr(`b:${key}`);

        const avgTier = herbs.reduce((s, h) => s + (TIER_RANK_MAP[h.tier] || 2), 0) / herbs.length;
        const distinctElements = new Set(herbs.map(h => h.element || "Wood")).size;
        const southCount = herbs.filter(h => h.isSouthernHerb).length;
        const northCount = herbs.length - southCount;
        const isHybrid = southCount > 0 && northCount > 0;

        let rankBoost = 0;
        if (herbs.length === 4) rankBoost += 0.9;
        else if (herbs.length === 3) rankBoost += 0.45;
        if (isHybrid) rankBoost += 0.6;
        if (distinctElements >= 3) rankBoost += 0.4;

        const finalRank = Math.max(2, Math.min(6, Math.round(avgTier + rankBoost)));
        const tier = RANK_TO_TIER[finalRank];

        const forms = herbs.length === 2 ? COMBO_FORMS_2 : (herbs.length === 3 ? COMBO_FORMS_3 : COMBO_FORMS_4);
        const name = `${COMBO_PREFIXES[h1 % COMBO_PREFIXES.length]}-${COMBO_CORES[h2 % COMBO_CORES.length]} ${forms[(h1 >>> 5) % forms.length]}`;

        // Elemental synergy label & multiplier
        let synergy = "Balanced";
        let synergyMult = 1.0;
        if (isHybrid) {
            synergy = "North-South Convergence (+45%)";
            synergyMult = 1.45;
        } else if (distinctElements === 1) {
            synergy = `Pure ${herbs[0].element} Resonance (+30%)`;
            synergyMult = 1.3;
        } else if (distinctElements === herbs.length) {
            synergy = `Multi-Elemental Harmony (+35%)`;
            synergyMult = 1.35;
        }

        const scale = Math.pow(1.85, finalRank - 1) * (herbs.length === 4 ? 2.1 : (herbs.length === 3 ? 1.4 : 1.0)) * synergyMult;
        const els = new Set(herbs.map(h => h.element));
        const stats = {};
        if (els.has("Cinder") || els.has("Fire") || (h1 % 3 === 0)) stats.strength = Math.round(45 * scale);
        if (els.has("Void") || els.has("Earth") || els.has("Wood") || (h2 % 3 === 0)) stats.vitality = Math.round(48 * scale);
        if (els.has("Mist") || els.has("Water")) stats.dodge = Math.min(0.08, Number((0.004 * finalRank * synergyMult).toFixed(3)));
        if (els.has("Aether") || els.has("Yang") || els.has("Yin")) stats.qiMultiplier = Number((0.03 * finalRank * (herbs.length / 2) * synergyMult).toFixed(2));
        if (els.has("Metal") || els.has("Aether")) stats.xpMultiplier = Number((0.035 * finalRank * (herbs.length / 2)).toFixed(2));
        if (!Object.keys(stats).length) {
            stats.strength = Math.round(40 * scale);
            stats.vitality = Math.round(40 * scale);
        }

        const statParts = [];
        if (stats.strength) statParts.push(`+${fmtNum(stats.strength)} STR`);
        if (stats.vitality) statParts.push(`+${fmtNum(stats.vitality)} VIT`);
        if (stats.dodge) statParts.push(`+${(stats.dodge * 100).toFixed(1)}% DDG`);
        if (stats.qiMultiplier) statParts.push(`+${Math.round(stats.qiMultiplier * 100)}% Qi`);
        if (stats.xpMultiplier) statParts.push(`+${Math.round(stats.xpMultiplier * 100)}% XP`);

        const fee = Math.round(1200 * Math.pow(2.0, finalRank - 1) * (herbs.length / 2));

        return {
            key,
            name,
            tier,
            count: herbs.length,
            herbIds: sortedIds,
            herbNames: herbs.map(h => h.name),
            synergy,
            stats,
            bonusLabel: statParts.join(" · "),
            fee,
            isHybrid,
        };
    }

    function grantItemDef(itemDef, originLabel = "Beyond-Ashen Continent") {
        ensureState();
        if (!itemDef || !Array.isArray(gameData.inventory)) return false;
        const already = gameData.inventory.some(it => it && it.name === itemDef.name);
        if (already) return false;
        gameData.inventory.push({
            id: `south-${itemDef.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
            name: itemDef.name,
            slot: itemDef.slot,
            tier: itemDef.tier,
            rarity: itemDef.tier,
            sellPrice: Math.round((itemDef.price || 12000) * 0.45),
            equipped: false,
            stats: { ...itemDef.stats },
            description: `${itemDef.desc} (${originLabel})`,
            origin: originLabel,
        });
        if (!gameData.southernOwnedItems.includes(itemDef.name)) {
            gameData.southernOwnedItems.push(itemDef.name);
        }
        if (typeof renderInventory === "function") renderInventory();
        return true;
    }

    function resolveItem(refOrName) {
        if (!refOrName) return null;
        const def = [...S_ITEMS, ...SUN_WISP_RANDOM_EQUIP].find(it => it.name === refOrName);
        if (!def) return null;
        return {
            name: def.name,
            slot: def.slot,
            tier: def.tier,
            sellPrice: Math.round((def.price || 12000) * 0.45),
            description: `${def.desc} (Beyond-Ashen Exclusive)`,
            dodge: def.stats.dodge || 0,
            xpMultiplier: def.stats.xpMultiplier || 0,
            epiphany: def.stats.epiphany || 0,
            hpRegen: def.stats.hpRegen || 0,
        };
    }

    // ---- Southern Expeditions & Normal Hunts ----
    function runSouthernExpedition(exp, cityId) {
        ensureState();
        if (!isSouthernUnlocked()) {
            if (typeof showToast === "function") showToast("Complete Breakseal Rebirth first.", true);
            return;
        }
        if (!isCityFullAccess(cityId)) {
            if (typeof showToast === "function") showToast("Defeat Malacor to unlock full access here.", true);
            return;
        }
        if (gameData.coins < exp.fee) {
            if (typeof showToast === "function") showToast(`Need ${fmtNum(exp.fee)} Spirit Stones.`, true);
            return;
        }
        gameData.coins -= exp.fee;
        gameData.days = (gameData.days || 0) + exp.days;
        gameData.lifetimeDays = (gameData.lifetimeDays || 0) + exp.days;

        const pool = S_HERBS.filter(h => {
            if (exp.pool === "all-cs") return h.biomeId === "crimson-spires";
            if (exp.pool === "all-cb") return h.biomeId === "chasm-bridge";
            if (exp.pool === "all-sr") return h.biomeId === "sea-rings";
            return h.element === exp.pool;
        });
        const usePool = pool.length ? pool : S_HERBS;
        const totalQty = exp.minDrop + Math.floor(Math.random() * (exp.maxDrop - exp.minDrop + 1));
        for (let i = 0; i < totalQty; i++) {
            const pick = usePool[Math.floor(Math.random() * usePool.length)];
            gameData.southernHerbs[pick.id] = (gameData.southernHerbs[pick.id] || 0) + 1;
        }

        let relicNote = "";
        if (Math.random() < exp.relicChance) {
            const cityItems = S_ITEMS.filter(it => it.city === cityId);
            const unowned = cityItems.filter(it => !gameData.inventory.some(inv => inv && inv.name === it.name));
            if (unowned.length > 0) {
                const picked = unowned[Math.floor(Math.random() * unowned.length)];
                if (grantItemDef(picked)) relicNote = ` Found relic: ${picked.name}!`;
            }
        }

        if (typeof window.playUiSfx === "function") window.playUiSfx("broker-crate-reveal");
        if (typeof showToast === "function") showToast(`Gathered ${totalQty} Southern herbs at ${exp.name}!${relicNote}`);
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
    }

    function runNormalHunt(hunt) {
        ensureState();
        const attrs = typeof getAttributes === "function" ? getAttributes() : { maxHealth: 1000, strength: 100 };
        if (attrs.strength < hunt.strReq) {
            if (typeof showToast === "function") showToast(`Need ${fmtNum(hunt.strReq)} STR to hunt ${hunt.name}.`, true);
            return;
        }
        gameData.days = (gameData.days || 0) + hunt.days;
        gameData.lifetimeDays = (gameData.lifetimeDays || 0) + hunt.days;
        gameData.coins += hunt.rewardSS;
        gameData.southernHuntWins = (gameData.southernHuntWins || 0) + 1;
        if (typeof window.addMaterial === "function" && hunt.matId) {
            window.addMaterial(hunt.matId, 1);
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("bsSuccess");
        let unlockMsg = "";
        if (gameData.malacorDefeated) {
            if (gameData.southernHuntWins === 2) unlockMsg = " Ironcrag is now open!";
            else if (gameData.southernHuntWins === 3) unlockMsg = " Chasm Bridge is now open!";
            else if (gameData.southernHuntWins === 4) unlockMsg = " Sunvale is now open!";
            else if (gameData.southernHuntWins === 5) unlockMsg = " Khairia is now open!";
            else if (gameData.southernHuntWins === 6) unlockMsg = " Viema & Sea Rings are now open!";
        }
        if (typeof showToast === "function") showToast(`Defeated ${hunt.name}! +${fmtNum(hunt.rewardSS)} SS (${gameData.southernHuntWins} Southern hunts).${unlockMsg}`);
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.renderProvincePins === "function") window.renderProvincePins();
        if (typeof window.populateSectDropdown === "function") window.populateSectDropdown();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
    }

    // ---- Sun Wisp Quest, Dossier Preview & Animated 5-Sprite Battle ----
    function acceptSunWispQuest() {
        ensureState();
        if (!isSouthernUnlocked()) {
            if (typeof showToast === "function") showToast("Complete Breakseal Rebirth first.", true);
            return;
        }
        gameData.sunWispQuestAccepted = true;
        if (typeof window.playUiSfx === "function") window.playUiSfx("equip");
        if (typeof showToast === "function") {
            showToast("Major Hunt accepted! Sun Wisp Hollow has appeared near Crimson Spires on the World Map.");
        }
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
    }

    function getSunWispCooldownMs() {
        ensureState();
        return Math.max(0, (gameData.sunWispCooldownUntil || 0) - Date.now());
    }

    function formatCd(ms) {
        const s = Math.ceil(ms / 1000);
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m}m ${String(r).padStart(2, "0")}s`;
    }

    function isPlayerAtSunWispLair() {
        return !gameData.travelDestination && gameData.currentProvinceId === SUN_WISP_LOCATION_ID;
    }

    function travelToSunWispLair() {
        if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) {
            if (typeof showToast === "function") showToast("Finish escorting the Supply Caravan before traveling!", true);
            return;
        }
        ensureState();
        if (!isSunWispVisibleOnMap()) return;
        if (typeof window.isImmortalRealm === "function" && window.isImmortalRealm() && typeof window.startImmortalTeleport === "function") {
            closeSunWispDossier();
            window.startImmortalTeleport(SUN_WISP_LOCATION_ID, "Sun Wisp Hollow");
            return;
        }
        if (gameData.travelDestination) {
            if (typeof showToast === "function") showToast("Already traveling on the road.", true);
            return;
        }
        const originId = gameData.currentProvinceId || gameData.currentCity || "mortal-village";
        const travelDays = typeof window.getDynamicTravelDays === "function"
            ? window.getDynamicTravelDays(originId, SUN_WISP_LOCATION_ID)
            : 45;
        const mqPos = typeof window.MAIN_QUEST?.getPlayerCoordsOverride === "function"
            ? window.MAIN_QUEST.getPlayerCoordsOverride()
            : null;
        gameData.selectedEnemy = null;
        gameData.travelOriginId = originId;
        gameData.travelOriginX = (mqPos && Number.isFinite(mqPos.x)) ? mqPos.x : null;
        gameData.travelOriginY = (mqPos && Number.isFinite(mqPos.y)) ? mqPos.y : null;
        gameData.travelDestination = SUN_WISP_LOCATION_ID;
        gameData.travelDaysTotal = travelDays;
        gameData.travelDaysRemaining = travelDays;
        if (typeof window.MAIN_QUEST?.ensureState === "function") {
            const mq = window.MAIN_QUEST.ensureState();
            mq.travel = null;
            mq.atQuestPin = false;
            mq.playerProvinceId = null;
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("travel");
        if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(true);
        if (typeof showToast === "function") showToast(`Traveling to Sun Wisp Hollow (${travelDays}d)...`);
        closeSunWispDossier();
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true);
    }

    function isSwMobileViewport() {
        if (typeof window.isMobileViewport === "function") return window.isMobileViewport();
        return window.innerWidth <= 760 || (window.innerHeight <= 500 && window.innerWidth <= 1100);
    }

    function getSwPlayerArts() {
        if (Array.isArray(window.MONK_BATTLE_ARTS) && window.MONK_BATTLE_ARTS.length) {
            return window.MONK_BATTLE_ARTS;
        }
        return [
            {
                id: "mountain-palm",
                name: "Quiet Mountain Palm",
                tag: "Foundation Strike",
                description: "Body-hardened palm thrust granting 25% Qi Guard for the next blow.",
                poseSrc: "assets/images/monk_player_mountain_palm.webp?v=1",
                anim: "anim-player-palm",
                fx: "fx-palm-ring",
                multiplier: 1.0,
                guardBonus: 0.25,
            },
            {
                id: "nine-bead-severance",
                name: "Nine-Bead Dao Severance",
                tag: "100% Momentum Ultimate",
                description: "Channels full Dao Momentum into a guaranteed-crit ink slash (2.40x).",
                poseSrc: "assets/images/monk_player_severance.webp?v=1",
                anim: "anim-player-ult-severance",
                vfx: "vfx-burst-ink-ult",
                fx: "fx-ult-severance",
                multiplier: 2.40,
                pierce: true,
                guaranteedCrit: true,
                ultimate: true,
            },
        ];
    }

    function ensureSunWispContainers() {
        let desktopPanel = document.getElementById("swDossierPanel");
        if (!desktopPanel) {
            const cityRoute = document.getElementById("cityRoute");
            if (cityRoute) {
                desktopPanel = document.createElement("aside");
                desktopPanel.id = "swDossierPanel";
                desktopPanel.className = "boss-dossier-panel hidden";
                desktopPanel.setAttribute("aria-label", "Sun Wisp boss details");
                cityRoute.appendChild(desktopPanel);
            }
        }
        let mobileDialog = document.getElementById("swDossierDialog");
        if (!mobileDialog) {
            mobileDialog = document.createElement("dialog");
            mobileDialog.id = "swDossierDialog";
            mobileDialog.className = "ascension-dialog boss-dossier-dialog";
            mobileDialog.setAttribute("aria-label", "Sun Wisp dossier");
            document.body.appendChild(mobileDialog);
        }
        let content = document.getElementById("swDossierContent");
        if (!content) {
            content = document.createElement("div");
            content.id = "swDossierContent";
            content.className = "boss-dossier-content";
        }
        let arenaDialog = document.getElementById("swBattleDialog");
        if (!arenaDialog) {
            arenaDialog = document.createElement("dialog");
            arenaDialog.id = "swBattleDialog";
            arenaDialog.className = "ascension-dialog boss-battle-dialog wb-battle-dialog mq-battle-dialog";
            arenaDialog.setAttribute("aria-label", "Sun Wisp mountain duel arena");
            document.body.appendChild(arenaDialog);
        }
        return { desktopPanel, mobileDialog, content, arenaDialog };
    }

    function syncSunWispDossierContainer() {
        const { desktopPanel, mobileDialog, content } = ensureSunWispContainers();
        if (!content) return;
        if (isSwMobileViewport()) {
            if (content.parentNode !== mobileDialog) mobileDialog.appendChild(content);
            if (desktopPanel) desktopPanel.classList.add("hidden");
        } else {
            if (desktopPanel && content.parentNode !== desktopPanel) desktopPanel.appendChild(content);
            if (mobileDialog?.open) mobileDialog.close();
            if (desktopPanel) desktopPanel.classList.toggle("hidden", !swDossierOpen);
        }
    }

    function getSunWispChallengeRequirements() {
        ensureState();
        const cd = getSunWispCooldownMs();
        const atLair = isPlayerAtSunWispLair();
        const isSouthOpen = isSouthernUnlocked();
        const questAccepted = isSunWispVisibleOnMap();
        return [
            {
                label: isSouthOpen
                    ? "Breakseal Rebirth completed"
                    : "Complete Breakseal Rebirth (Locked)",
                met: isSouthOpen,
            },
            {
                label: questAccepted
                    ? "Khairia horizon revealed"
                    : "Unlock Southern Continent",
                met: questAccepted,
            },
            {
                label: atLair
                    ? "Arrived at Sun Wisp Hollow"
                    : "Travel to Sun Wisp Hollow near Khairia",
                met: atLair,
            },
            {
                label: cd > 0
                    ? `Sun Wisp cooldown (${formatCd(cd)} remaining)`
                    : "Sun Wisp duel ready (no cooldown)",
                met: cd <= 0,
            },
        ];
    }

    function populateSunWispDossier() {
        ensureState();
        const { content } = ensureSunWispContainers();
        if (!content) return;
        const atLair = isPlayerAtSunWispLair();
        const cd = getSunWispCooldownMs();
        const attrs = typeof getAttributes === "function" ? getAttributes() : { maxHealth: 10000 };
        const effectiveHp = Math.max(1000, attrs.maxHealth || 10000);
        const displayAtk = Math.max(SUN_WISP_BASE_ATK, Math.round(effectiveHp * 0.12));
        const mats = (Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : []).filter(m => SUN_WISP_MAT_IDS.includes(m.id));
        const originId = gameData.currentProvinceId || gameData.currentCity || "mortal-village";
        const travelDays = typeof window.getDynamicTravelDays === "function"
            ? window.getDynamicTravelDays(originId, SUN_WISP_LOCATION_ID)
            : 45;
        const reqs = getSunWispChallengeRequirements();

        let actionLabel = "";
        let actionDisabled = false;
        if (!atLair) {
            const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
            const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
            const travelingHere = gameData.travelDestination === SUN_WISP_LOCATION_ID;
            const tpHere = tpState?.destId === SUN_WISP_LOCATION_ID;
            actionDisabled = Boolean(gameData.travelDestination || tpState);
            actionLabel = tpHere
                ? `Teleporting (${Math.max(0.1, tpState.remainingSec).toFixed(1)}s)`
                : (tpState
                    ? "Teleporting..."
                    : (travelingHere
                        ? `Traveling (${Math.ceil(gameData.travelDaysRemaining || 0)}d)`
                        : (gameData.travelDestination ? "Already Traveling" : (tpNow ? "Teleport Here (0d)" : `Travel Here (${travelDays}d)`))));
        } else {
            actionDisabled = cd > 0;
            actionLabel = cd > 0
                ? `Wait ${formatCd(cd)}`
                : (gameData.sunWispDefeated ? "Rematch Sun Wisp" : "Challenge Sun Wisp");
        }

        content.innerHTML = `
            <div class="boss-dossier-header">
                <img class="boss-dossier-portrait" src="${SUN_WISP_SPRITES.idle}" alt="Sun Wisp portrait">
                <div class="boss-dossier-title-group">
                    <span class="boss-dossier-kicker">KHAIRIA ESTUARY WORLD BOSS</span>
                    <h3>Sun Wisp · Canyon Sovereign</h3>
                    <p class="boss-dossier-lore">Golden gale spirit drifting above the dunes near Khairia; vanquish it for powerful Blacksmithing boss materials &amp; exclusive drops.</p>
                </div>
                <button id="swDossierClose" class="w3-button boss-dossier-close" type="button" aria-label="Close Sun Wisp dossier">×</button>
            </div>
            <div class="boss-dossier-stats">
                <div><span>Health: </span><b>${fmtNum(SUN_WISP_MAX_HP)}</b></div>
                <div><span>Strike Power: </span><b>${fmtNum(displayAtk)}</b></div>
                <div><span>Guard / Defense: </span><b>${Math.round(SUN_WISP_BASE_DEFENSE * 100)}%</b></div>
                <div><span>Status: </span><b>${gameData.sunWispDefeated ? "Conquered" : "Untamed"}</b></div>
            </div>
            <div class="boss-dossier-section">
                <h4>Challenge Requirements</h4>
                <ul class="city-req-list sw-req-list">
                    ${reqs.map(r => `
                        <li class="${r.met ? "req-met" : "req-unmet"}">
                            <span class="city-req-status">${r.met ? "✓" : "✗"}</span>
                            <span>${esc(r.label)}</span>
                        </li>
                    `).join("")}
                </ul>
            </div>
            <div class="boss-dossier-section">
                <div class="boss-moves-toggle-row">
                    <h4>Sun Wisp Cultivation Arts (${SUN_WISP_MOVES.length})</h4>
                </div>
                <ul class="boss-moves-preview-list">
                    ${SUN_WISP_MOVES.map(m => `<li><b>${esc(m.name)}</b><span>${esc(m.tag)}</span></li>`).join("")}
                </ul>
            </div>
            <div class="boss-dossier-section">
                <h4>Drops &amp; Blacksmith Materials (No Herbs)</h4>
                <div class="boss-dossier-loot-list">
                    <span class="boss-dossier-loot-pill">125k Spirit Stones</span>
                    <span class="boss-dossier-loot-pill">Random Sun Equipment</span>
                    ${mats.map(m => `<span class="boss-dossier-loot-pill">${esc(m.name)} (${Math.round((m.dropChance || 0.5) * 100)}%)</span>`).join("")}
                </div>
            </div>
            ${cd > 0 ? `<p class="boss-cooldown-banner">Defeat cooldown active: ${formatCd(cd)} remaining before you may challenge the Sun Wisp again.</p>` : ""}
            <div class="boss-dossier-actions">
                <button id="swDossierActionBtn" class="w3-button boss-challenge-btn" type="button" ${actionDisabled ? "disabled" : ""}>${esc(actionLabel)}</button>
            </div>
        `;

        content.querySelector("#swDossierClose")?.addEventListener("click", closeSunWispDossier);
        content.querySelector("#swDossierActionBtn")?.addEventListener("click", () => {
            if (!isPlayerAtSunWispLair()) {
                travelToSunWispLair();
            } else {
                startSunWispBattle();
            }
        });
    }

    function openSunWispDossier() {
        ensureState();
        if (!isSunWispVisibleOnMap()) {
            if (typeof showToast === "function") showToast("Accept the Major Hunt quest in Crimson Spires first.", true);
            return;
        }
        if (typeof window.closeBossDossier === "function") window.closeBossDossier();
        const cityActions = document.getElementById("cityActions");
        if (cityActions) cityActions.open = false;

        swDossierOpen = true;
        const { mobileDialog } = ensureSunWispContainers();
        syncSunWispDossierContainer();
        populateSunWispDossier();

        if (swDossierTicker) clearInterval(swDossierTicker);
        swDossierTicker = setInterval(() => {
            if (!swDossierOpen) {
                clearInterval(swDossierTicker);
                swDossierTicker = null;
                return;
            }
            syncSunWispDossierContainer();
            const desktopVisible = !isSwMobileViewport();
            const mobileVisible = Boolean(document.getElementById("swDossierDialog")?.open);
            if (!desktopVisible && !mobileVisible) {
                clearInterval(swDossierTicker);
                swDossierTicker = null;
                return;
            }
            populateSunWispDossier();
        }, 1000);

        if (isSwMobileViewport() && mobileDialog) {
            mobileDialog.onclose = () => {
                if (isSwMobileViewport()) swDossierOpen = false;
            };
            if (!mobileDialog.open) mobileDialog.showModal();
        }
    }

    function closeSunWispDossier() {
        swDossierOpen = false;
        if (swDossierTicker) {
            clearInterval(swDossierTicker);
            swDossierTicker = null;
        }
        const desktopPanel = document.getElementById("swDossierPanel");
        if (desktopPanel) desktopPanel.classList.add("hidden");
        const mobileDialog = document.getElementById("swDossierDialog");
        if (mobileDialog?.open) mobileDialog.close();
    }

    function buildSwBattleMarkup() {
        const readyMonk = window.MONK_READY_IMG || "assets/images/monk_player_ready.webp?v=2";
        return `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="boss-battle-shell">
                <div class="boss-battle-topbar">
                    <span class="boss-battle-stage-title">Sun Wisp Hollow · Canyon Sovereign Duel</span>
                    <span id="swBattleTurnBadge" class="boss-battle-turn-badge">Turn 1</span>
                </div>
                <div id="swBattleArena" class="boss-battle-arena is-mountain-arena">
                    <div id="swBattleEnemyPlate" class="battle-hud-plate battle-hud-enemy">
                        <div class="battle-hud-row">
                            <strong class="battle-hud-name">Sun Wisp</strong>
                            <span id="swBossPhaseTag" class="battle-hud-phase">Phase I</span>
                        </div>
                        <div class="battle-hp-track">
                            <span id="swBossHpFill" class="battle-hp-fill battle-hp-boss"></span>
                        </div>
                        <div class="battle-hud-subrow">
                            <span id="swBossHpText" class="battle-hp-text">HP 0 / 0</span>
                            <span id="swBossStatusTag" class="battle-status-tag">Ready</span>
                        </div>
                    </div>

                    <div id="swBossSpriteStage" class="battle-sprite-stage battle-stage-enemy">
                        <div class="battle-platform"></div>
                        <img id="swBossBattleSprite" class="battle-sprite-img" src="${SUN_WISP_SPRITES.idle}" alt="Sun Wisp sovereign spirit" draggable="false" referrerPolicy="no-referrer">
                        <img id="swBossVfxOverlay" class="battle-vfx-img" src="assets/images/ink_slash_fx.webp?v=2" alt="" aria-hidden="true" referrerPolicy="no-referrer">
                        <div id="swBossVfxFx" class="battle-fx-layer" aria-hidden="true"></div>
                        <div id="swBossDamagePopup" class="battle-damage-popup" aria-live="off"></div>
                    </div>

                    <div id="swPlayerSpriteStage" class="battle-sprite-stage battle-stage-player">
                        <div class="battle-platform"></div>
                        <img id="swPlayerBattleSprite" class="battle-sprite-img" src="${readyMonk}" alt="Player cultivation monk" draggable="false" referrerPolicy="no-referrer">
                        <img id="swPlayerVfxOverlay" class="battle-vfx-img" src="assets/images/ink_slash_fx.webp?v=2" alt="" aria-hidden="true" referrerPolicy="no-referrer">
                        <div id="swPlayerVfxFx" class="battle-fx-layer" aria-hidden="true"></div>
                        <div id="swPlayerDamagePopup" class="battle-damage-popup" aria-live="off"></div>
                    </div>

                    <div id="swBattlePlayerPlate" class="battle-hud-plate battle-hud-player">
                        <div class="battle-hud-row">
                            <strong class="battle-hud-name">Disciple Monk</strong>
                            <span id="swPlayerRealmTag" class="battle-hud-phase">Cultivator</span>
                        </div>
                        <div class="battle-hp-track">
                            <span id="swPlayerHpFill" class="battle-hp-fill battle-hp-player"></span>
                        </div>
                        <div class="battle-hud-subrow">
                            <span id="swPlayerHpText" class="battle-hp-text">HP 0 / 0</span>
                            <span id="swPlayerStatusTag" class="battle-status-tag">Ready</span>
                        </div>
                        <div class="battle-momentum-row">
                            <span class="battle-momentum-label">Dao Momentum</span>
                            <div class="battle-momentum-track"><span id="swPlayerMomentumFill" class="battle-momentum-fill"></span></div>
                            <span id="swPlayerMomentumText" class="battle-momentum-pct">0%</span>
                        </div>
                    </div>
                </div>
                <div class="boss-battle-console">
                    <div class="boss-battle-dialogue">
                        <p id="swBattleLogText" class="boss-battle-log-main"></p>
                        <p id="swBattleNextText" class="boss-battle-log-next"></p>
                        <div id="swBattleSubPanel" class="boss-battle-subpanel hidden"></div>
                    </div>
                    <div class="boss-battle-menu" role="group" aria-label="Sun Wisp battle controls">
                        <button id="swBattleSpeedBtn" class="w3-button battle-menu-btn battle-btn-speed" type="button">Speed: ${swBattleSpeed}x</button>
                        <button id="swBattleArtsBtn" class="w3-button battle-menu-btn battle-btn-arts" type="button">Arts</button>
                        <button id="swBattleStatsBtn" class="w3-button battle-menu-btn battle-btn-stats" type="button">Stats</button>
                        <button id="swBattleRetreatBtn" class="w3-button battle-menu-btn battle-btn-retreat" type="button">Retreat</button>
                    </div>
                </div>
            </div>
        `;
    }

    function cleanupSunWispBattleLoop() {
        if (swBattleTimer) {
            clearTimeout(swBattleTimer);
            swBattleTimer = null;
        }
        swPoseTimeouts.forEach(t => clearTimeout(t));
        swPoseTimeouts.clear();
        swBattleState = null;
        swActiveSubpanel = null;
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient");
    }

    function resetSwBattleVisuals() {
        swPoseTimeouts.forEach(t => clearTimeout(t));
        swPoseTimeouts.clear();
        const readyMonk = window.MONK_READY_IMG || "assets/images/monk_player_ready.webp?v=2";
        const pSprite = document.getElementById("swPlayerBattleSprite");
        const bSprite = document.getElementById("swBossBattleSprite");
        if (pSprite) {
            pSprite.src = readyMonk;
            pSprite.className = "battle-sprite-img";
        }
        if (bSprite) {
            bSprite.src = SUN_WISP_SPRITES.idle;
            bSprite.className = "battle-sprite-img";
        }
        ["swPlayerVfxOverlay", "swBossVfxOverlay"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.className = "battle-vfx-img";
        });
        ["swPlayerVfxFx", "swBossVfxFx"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.className = "battle-fx-layer";
        });
    }

    function triggerSwBattleAnimation(spriteId, animClass, strikeSrc = null, readySrc = null) {
        const el = document.getElementById(spriteId);
        if (!el) return;
        if (swPoseTimeouts.has(spriteId)) {
            clearTimeout(swPoseTimeouts.get(spriteId));
            swPoseTimeouts.delete(spriteId);
        }
        if (strikeSrc) el.src = strikeSrc;
        el.className = "battle-sprite-img";
        void el.offsetWidth;
        el.classList.add(animClass);
        if (readySrc) {
            const poseMs = Math.max(110, Math.round(880 / swBattleSpeed));
            const tid = setTimeout(() => {
                swPoseTimeouts.delete(spriteId);
                if (el) el.src = readySrc;
            }, poseMs);
            swPoseTimeouts.set(spriteId, tid);
        }
    }

    function triggerSwBattleVfx(vfxId, fxId, art) {
        const vfxEl = document.getElementById(vfxId);
        if (vfxEl) {
            vfxEl.className = "battle-vfx-img";
            if (art?.vfx) {
                void vfxEl.offsetWidth;
                vfxEl.classList.add(art.vfx);
            }
        }
        const fxEl = document.getElementById(fxId);
        if (fxEl) {
            fxEl.className = "battle-fx-layer";
            if (art?.fx) {
                void fxEl.offsetWidth;
                fxEl.classList.add(art.fx);
            }
        }
    }

    function showSwBattlePopup(popupId, text, variant = "") {
        const el = document.getElementById(popupId);
        if (!el) return;
        el.textContent = text;
        el.className = `battle-damage-popup${variant ? ` ${variant}` : ""}`;
        void el.offsetWidth;
        el.classList.add("show-dmg");
    }

    function getSwNextPlayerArt(s) {
        const arts = getSwPlayerArts();
        if (s.playerMomentum >= 100) {
            return arts.find(a => a.ultimate) || arts[arts.length - 1];
        }
        const rot = arts.filter(a => !a.ultimate);
        return rot[s.playerCycleIndex % rot.length];
    }

    function getSwNextEnemyMove(s) {
        return SUN_WISP_MOVES[s.bossCycleIndex % SUN_WISP_MOVES.length];
    }

    function renderSwBattleHud() {
        const s = swBattleState;
        if (!s) return;
        const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
        const setW = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`; };

        setTxt("swBattleTurnBadge", `Turn ${s.turn}`);
        const phaseTwo = s.bossHp <= s.bossMaxHp * 0.55;
        setTxt("swBossPhaseTag", phaseTwo ? "Phase II · Solar Gale" : "Phase I");
        setW("swBossHpFill", (s.bossHp / s.bossMaxHp) * 100);
        setTxt("swBossHpText", `HP ${fmtNum(s.bossHp)} / ${fmtNum(s.bossMaxHp)}`);
        setTxt("swBossStatusTag", s.bossShatterTurns > 0 ? "Guard Shattered" : (s.bossEmpowered ? "Solar Surge" : "Ready"));

        setTxt("swPlayerRealmTag", s.realmName);
        setW("swPlayerHpFill", (s.playerHp / s.playerMaxHp) * 100);
        setTxt("swPlayerHpText", `HP ${fmtNum(s.playerHp)} / ${fmtNum(s.playerMaxHp)}`);
        setTxt("swPlayerStatusTag", s.playerGuard > 0 ? "Qi Guard" : "Focused");
        setW("swPlayerMomentumFill", s.playerMomentum);
        setTxt("swPlayerMomentumText", `${s.playerMomentum}%`);

        setTxt("swBattleLogText", s.lastLog);
        const nextArt = s.actor === "player" ? getSwNextPlayerArt(s) : getSwNextEnemyMove(s);
        setTxt("swBattleNextText", s.actor === "player"
            ? `Next Monk Art: ${nextArt.name}`
            : `Incoming Sun Wisp Art: ${nextArt.name}`);
    }

    function scheduleNextSwTurn(delayMs = null) {
        if (swBattleTimer) clearTimeout(swBattleTimer);
        if (!swBattleState || swBattleState.finished) return;
        const speedDelay = swBattleSpeed === 8 ? 175 : (swBattleSpeed === 4 ? 340 : (swBattleSpeed === 2 ? 680 : 1350));
        swBattleTimer = setTimeout(stepSunWispTurn, delayMs ?? speedDelay);
    }

    function toggleSwBattleSpeed() {
        const idx = SW_BATTLE_SPEEDS.indexOf(swBattleSpeed);
        swBattleSpeed = SW_BATTLE_SPEEDS[(idx + 1) % SW_BATTLE_SPEEDS.length];
        const btn = document.getElementById("swBattleSpeedBtn");
        if (btn) btn.textContent = `Speed: ${swBattleSpeed}x`;
    }

    function toggleSwBattleSubpanel(mode) {
        const panel = document.getElementById("swBattleSubPanel");
        if (!panel) return;
        if (swActiveSubpanel === mode && !panel.classList.contains("hidden")) {
            swActiveSubpanel = null;
            panel.classList.add("hidden");
            return;
        }
        swActiveSubpanel = mode;
        panel.replaceChildren();
        if (mode === "arts") {
            const heading = document.createElement("div");
            heading.innerHTML = "<strong>Monk Cultivation Arts:</strong>";
            panel.appendChild(heading);
            getSwPlayerArts().forEach(art => {
                const line = document.createElement("div");
                line.textContent = `• ${art.name} (${art.tag}): ${art.description}`;
                panel.appendChild(line);
            });
        } else if (swBattleState) {
            const s = swBattleState;
            const lines = [
                `Monk Strength: ${fmtNum(s.playerStrength)} · Dodge: ${Math.round(s.playerDodge * 100)}%`,
                `Monk Guard: ${Math.round(s.playerGuard * 100)}% · Dao Momentum: ${s.playerMomentum}%`,
                `Sun Wisp Defense: ${Math.round(Math.max(0, s.bossDefense - (s.bossShatterTurns > 0 ? 0.08 : 0)) * 100)}%`,
            ];
            lines.forEach(text => {
                const line = document.createElement("div");
                line.textContent = text;
                panel.appendChild(line);
            });
        }
        panel.classList.remove("hidden");
    }

    function retreatFromSunWispBattle() {
        cleanupSunWispBattleLoop();
        const dialog = document.getElementById("swBattleDialog");
        if (dialog?.open) dialog.close();
        if (typeof showToast === "function") showToast("Retreated cleanly from Sun Wisp Hollow.");
    }

    function handleSunWispDefeat() {
        const s = swBattleState;
        const turns = s?.turn || 0;
        const bossHp = s?.bossHp || 0;
        const bossMaxHp = s?.bossMaxHp || 50000;
        cleanupSunWispBattleLoop();
        const dialog = document.getElementById("swBattleDialog");
        if (dialog?.open) dialog.close();
        ensureState();
        gameData.sunWispCooldownUntil = Date.now() + SUN_WISP_COOLDOWN_MS;
        if (typeof window.addBattleEntry === "function") {
            window.addBattleEntry({
                result: "defeat",
                year: typeof window.daysToYears === "function" ? window.daysToYears(gameData.days) : 0,
                enemy: "Sun Wisp",
                message: "Defeated by the Sun Wisp. Train stronger or refine Universal pills, then rematch after 15 minutes.",
                item: null,
            });
        }
        if (typeof showToast === "function") showToast("Defeated by the Sun Wisp · 15:00 cooldown before rematch.", true);
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();

        if (typeof window.showBossDefeatModal === "function") {
            window.showBossDefeatModal({
                bossName: "Sun Wisp",
                kicker: "MAJOR HUNT DEFEAT",
                title: "Overwhelmed by the Sun Wisp",
                portraitSrc: SUN_WISP_SPRITES?.idle || "assets/images/sun_wisp_solar_flare.webp",
                lead: "Your mortal guard was scorched by the blazing solar elemental. Recover your spiritual qi and challenge the Sun Wisp again after 15 minutes.",
                stats: [
                    ["Turns Survived", `${turns} Turns`],
                    ["Sun Wisp Remaining", `${typeof fmtNum === "function" ? fmtNum(bossHp) : bossHp} / ${typeof fmtNum === "function" ? fmtNum(bossMaxHp) : bossMaxHp} HP`],
                    ["Rematch Cooldown", "15:00 Minutes"],
                ],
                tip: "Tip: Refine tier 2 or 3 element-defending pills and upgrade your defensive physique before challenging Sun Wisp Hollow again.",
                onInspect: openSunWispDossier
            });
        }
    }

    function finishSunWispVictory() {
        cleanupSunWispBattleLoop();
        const dialog = document.getElementById("swBattleDialog");
        if (dialog?.open) dialog.close();
        ensureState();
        const firstKill = !gameData.sunWispDefeated;
        gameData.sunWispDefeated = true;
        gameData.sunWispQuestAccepted = true;
        gameData.sunWispCooldownUntil = Date.now() + SUN_WISP_COOLDOWN_MS;

        const ssGain = 125000;
        gameData.coins = (gameData.coins || 0) + ssGain;
        const droppedMats = [];
        SUN_WISP_MAT_IDS.forEach(matId => {
            const def = (window.MATERIAL_DATA || []).find(m => m.id === matId);
            if (!def) return;
            if (Math.random() < (def.dropChance || 0.5) || (firstKill && matId === "sun-wisp-core")) {
                if (typeof window.addMaterial === "function") window.addMaterial(matId, 1);
                droppedMats.push(def.name);
            }
        });

        let equipDrop = "";
        if (Math.random() < (firstKill ? 0.85 : 0.42)) {
            const pool = SUN_WISP_RANDOM_EQUIP.filter(it => !gameData.inventory.some(inv => inv && inv.name === it.name));
            const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
            if (pick && grantItemDef(pick, "Sun Wisp Drop")) {
                equipDrop = ` + ${pick.name}`;
            }
        }

        const matSummary = droppedMats.length ? droppedMats.join(", ") : "Solar Wisp Core";
        if (typeof window.addBattleEntry === "function") {
            window.addBattleEntry({
                result: "victory",
                year: typeof window.daysToYears === "function" ? window.daysToYears(gameData.days) : 0,
                enemy: "Sun Wisp",
                message: `Vanquished the Sun Wisp! +${fmtNum(ssGain)} SS · ${matSummary}${equipDrop}.`,
                item: equipDrop ? equipDrop.replace(/^ \+ /, "") : null,
            });
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("broker-crate-jackpot");
        if (typeof showToast === "function") showToast(`Sun Wisp defeated! +${fmtNum(ssGain)} SS & ${matSummary}${equipDrop}`);
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.renderProvincePins === "function") window.renderProvincePins();
        if (typeof window.populateSectDropdown === "function") window.populateSectDropdown();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
    }

    function stepSunWispTurn() {
        const s = swBattleState;
        if (!s || s.finished) return;
        const readyMonk = window.MONK_READY_IMG || "assets/images/monk_player_ready.webp?v=2";

        if (s.actor === "player") {
            const art = getSwNextPlayerArt(s);
            if (art.ultimate) {
                s.playerMomentum = 0;
            } else {
                s.playerCycleIndex += 1;
                s.playerMomentum = Math.min(100, s.playerMomentum + 25 + (art.bonusMomentum || 0));
            }

            const basePower = s.playerStrength * 8.4;
            const enemyGuardMult = Math.max(0, 1 - (art.pierce ? 0 : Math.max(0, s.bossDefense - (s.bossShatterTurns > 0 ? 0.08 : 0))));
            const hits = art.hits || 1;
            let totalDamage = 0;
            let critOccurred = false;
            const medLv = gameData.taskData?.["Meditation"]?.level || 0;
            const critChance = art.guaranteedCrit ? 1 : Math.min(0.65, 0.14 + (art.bonusCrit || 0) + medLv * 0.001);

            for (let i = 0; i < hits; i += 1) {
                const variance = 0.92 + Math.random() * 0.16;
                const isCrit = Math.random() < critChance;
                if (isCrit) critOccurred = true;
                totalDamage += Math.round(basePower * art.multiplier * variance * enemyGuardMult * (isCrit ? 1.45 : 1));
            }

            s.bossHp = Math.max(0, s.bossHp - totalDamage);
            let extraNote = "";
            if (art.guardBonus) {
                s.playerGuard = art.guardBonus;
                extraNote = " Qi Guard raised!";
            }
            if (art.healPct) {
                const heal = Math.round(s.playerMaxHp * art.healPct);
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal);
                showSwBattlePopup("swPlayerDamagePopup", `+${fmtNum(heal)} HP`, "dmg-heal");
                extraNote = ` Restored ${fmtNum(heal)} HP!`;
            } else if (art.lifesteal && totalDamage > 0) {
                const heal = Math.round(totalDamage * art.lifesteal);
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal);
                showSwBattlePopup("swPlayerDamagePopup", `+${fmtNum(heal)} HP`, "dmg-heal");
                extraNote = ` Absorbed ${fmtNum(heal)} HP!`;
            }
            if (art.shatterTurns) {
                s.bossShatterTurns = art.shatterTurns;
                extraNote = " Sun Wisp guard shattered!";
            }

            triggerSwBattleAnimation(
                "swPlayerBattleSprite",
                art.anim || (art.healPct ? "anim-guard-pulse" : "anim-player-lunge"),
                art.poseSrc || readyMonk,
                readyMonk
            );
            triggerSwBattleAnimation("swBossBattleSprite", "anim-hit-shake");
            triggerSwBattleVfx("swBossVfxOverlay", "swBossVfxFx", art);
            showSwBattlePopup("swBossDamagePopup", `-${fmtNum(totalDamage)}${critOccurred ? "!" : ""}`, critOccurred ? "dmg-crit" : "");
            s.lastLog = `Turn ${s.turn} · You cast ${art.name}! Dealt ${fmtNum(totalDamage)} damage.${extraNote}`;

            if (s.bossHp <= 0) {
                s.finished = true;
                renderSwBattleHud();
                setTimeout(finishSunWispVictory, Math.max(180, Math.round(800 / swBattleSpeed)));
                return;
            }
            s.actor = "boss";
            renderSwBattleHud();
            scheduleNextSwTurn();
            return;
        }

        // Sun Wisp automatic turn (transparent attack sprite swapped directly on enemy stage)
        const move = getSwNextEnemyMove(s);
        s.bossCycleIndex += 1;

        const empowerMult = s.bossEmpowered ? 1.25 : 1;
        s.bossEmpowered = Boolean(move.empowerNext);
        const guardMult = Math.max(0.45, 1 - (move.pierce ? s.playerGuard * 0.4 : s.playerGuard));
        s.playerGuard = 0;
        if (s.bossShatterTurns > 0) s.bossShatterTurns -= 1;

        const hits = move.hits || 1;
        let landedHits = 0;
        let dodgedHits = 0;
        let totalDamage = 0;

        for (let i = 0; i < hits; i += 1) {
            if (Math.random() < s.playerDodge) {
                dodgedHits += 1;
            } else {
                landedHits += 1;
                const variance = 0.9 + Math.random() * 0.2;
                totalDamage += Math.round(s.bossAttack * move.multiplier * empowerMult * guardMult * variance);
            }
        }

        s.playerHp = Math.max(0, s.playerHp - totalDamage);

        triggerSwBattleAnimation(
            "swBossBattleSprite",
            move.anim || "anim-enemy-lunge",
            move.poseSrc,
            SUN_WISP_SPRITES.idle
        );
        if (landedHits > 0) {
            triggerSwBattleAnimation("swPlayerBattleSprite", "anim-hit-shake");
            triggerSwBattleVfx("swPlayerVfxOverlay", "swPlayerVfxFx", move);
            showSwBattlePopup("swPlayerDamagePopup", `-${fmtNum(totalDamage)}`, move.ultimate ? "dmg-crit" : "");
        } else {
            showSwBattlePopup("swPlayerDamagePopup", "Dodged!", "dmg-dodge");
        }

        if (landedHits === 0) {
            s.lastLog = `Turn ${s.turn} · Sun Wisp unleashes ${move.name}, yet you evaded cleanly!`;
        } else {
            const evadePart = dodgedHits > 0 ? ` (${dodgedHits} evaded)` : "";
            s.lastLog = `Turn ${s.turn} · Sun Wisp casts ${move.name}! Took ${fmtNum(totalDamage)} damage${evadePart}.`;
        }

        if (s.playerHp <= 0) {
            s.finished = true;
            renderSwBattleHud();
            setTimeout(handleSunWispDefeat, Math.max(180, Math.round(850 / swBattleSpeed)));
            return;
        }

        s.actor = "player";
        s.turn += 1;
        renderSwBattleHud();
        scheduleNextSwTurn();
    }

    function startSunWispBattle() {
        if (!isPlayerAtSunWispLair()) {
            if (typeof showToast === "function") showToast("Travel to Sun Wisp Hollow first.", true);
            return;
        }
        if (getSunWispCooldownMs() > 0) {
            if (typeof showToast === "function") showToast("Sun Wisp is still recovering on cooldown.", true);
            return;
        }
        closeSunWispDossier();
        const attrs = typeof getAttributes === "function" ? getAttributes() : { maxHealth: 10000, strength: 1000, dodge: 0.05 };
        const playerMaxHp = Math.max(2000, Math.round(attrs.maxHealth || 10000));
        const realmName = (Array.isArray(window.cultivationRealms) && window.cultivationRealms[gameData.realmIndex]?.name) || "Cultivator";
        const bossAttack = Math.max(SUN_WISP_BASE_ATK, Math.round(playerMaxHp * 0.12));

        swBattleState = {
            turn: 1,
            actor: "player",
            finished: false,
            playerHp: playerMaxHp,
            playerMaxHp,
            playerStrength: Math.max(200, Math.round(attrs.strength || 1000)),
            playerDodge: Math.min(0.40, Number(attrs.dodge || 0.05) * 0.7),
            playerGuard: 0,
            playerMomentum: 0,
            playerCycleIndex: 0,
            bossHp: SUN_WISP_MAX_HP,
            bossMaxHp: SUN_WISP_MAX_HP,
            bossAttack,
            bossDefense: SUN_WISP_BASE_DEFENSE,
            bossShatterTurns: 0,
            bossEmpowered: false,
            bossCycleIndex: 0,
            realmName,
            lastLog: "The Sun Wisp spirals over the canyon cliff, igniting golden winds across the peaks!",
        };
        swActiveSubpanel = null;
        const { arenaDialog } = ensureSunWispContainers();
        arenaDialog.innerHTML = buildSwBattleMarkup();
        arenaDialog.querySelector("#swBattleSpeedBtn")?.addEventListener("click", toggleSwBattleSpeed);
        arenaDialog.querySelector("#swBattleArtsBtn")?.addEventListener("click", () => toggleSwBattleSubpanel("arts"));
        arenaDialog.querySelector("#swBattleStatsBtn")?.addEventListener("click", () => toggleSwBattleSubpanel("stats"));
        arenaDialog.querySelector("#swBattleRetreatBtn")?.addEventListener("click", retreatFromSunWispBattle);
        arenaDialog.onclose = () => cleanupSunWispBattleLoop();

        resetSwBattleVisuals();
        renderSwBattleHud();
        if (!arenaDialog.open) arenaDialog.showModal();
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("battle");
        scheduleNextSwTurn(900);
    }

    // ---- Rendering Activities Tab ----
    function renderSouthernActivitiesTab(container, prov, isHere, unlocked) {
        ensureState();
        const wrap = document.createElement("div");
        wrap.className = "south-exp-wrap";

        if (!unlocked) {
            wrap.innerHTML = `<div class="south-gate-banner">Complete <strong>Breakseal Rebirth</strong> to permanently unlock the Beyond-Ashen Southern Continent.</div>`;
            container.replaceChildren(wrap);
            return;
        }

        const fullAccess = isCityFullAccess(prov.id);

        // Major Hunting Quest Banner inside Crimson Spires
        if (prov.id === "crimson-spires") {
            const cd = getSunWispCooldownMs();
            const major = document.createElement("div");
            major.className = "south-exp-card is-major-quest";
            major.innerHTML = `
                <div class="south-exp-title">
                    <span>Major Hunting Quest: Slay the Sun Wisp</span>
                    <small>${gameData.sunWispDefeated ? "Cleared" : (gameData.sunWispQuestAccepted ? "Active on Map" : "Required for Full Access")}</small>
                </div>
                <p>Accept this hunt to reveal <strong>Sun Wisp Hollow</strong> on the World Map near Crimson Spires. Travel there to inspect its stats &amp; loot preview and battle it for Spirit Stones, random equipment, and unique Blacksmithing materials (no herbs).</p>
                <div class="south-exp-foot">
                    <span>${gameData.sunWispDefeated ? (cd > 0 ? `Rematch in ${formatCd(cd)}` : "Rematch ready at Sun Wisp Hollow") : (gameData.sunWispQuestAccepted ? "Travel to Sun Wisp Hollow on the map!" : "Unlocks full Crimson Spires access")}</span>
                </div>
            `;
            const foot = major.querySelector(".south-exp-foot");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "w3-button sect-action-btn is-primary";
            if (!gameData.sunWispQuestAccepted && !gameData.sunWispDefeated) {
                btn.textContent = "Accept Hunt Quest";
                btn.onclick = acceptSunWispQuest;
            } else {
                btn.textContent = "Open Boss Preview";
                btn.onclick = openSunWispDossier;
            }
            foot.appendChild(btn);
            wrap.appendChild(major);

            // Normal Hunts (unlock deeper Southern cities)
            const huntHead = document.createElement("h4");
            huntHead.className = "south-subhead";
            huntHead.textContent = `Local Hunts (${gameData.southernHuntWins || 0} wins · 2 Ironcrag · 3 Chasm Bridge · 4 Sunvale · 5 Khairia · 6 Viema & Sea Rings)`;
            wrap.appendChild(huntHead);

            const huntGrid = document.createElement("div");
            huntGrid.className = "south-exp-grid";
            S_NORMAL_HUNTS.forEach(h => {
                const card = document.createElement("div");
                card.className = "south-exp-card";
                card.innerHTML = `
                    <div class="south-exp-title"><span>${h.name}</span><small>${h.days}d · ${fmtNum(h.rewardSS)} SS</small></div>
                    <p>${h.desc}</p>
                    <div class="south-exp-foot"><span>Req: ${fmtNum(h.strReq)} STR</span></div>
                `;
                const hb = document.createElement("button");
                hb.type = "button";
                hb.className = "w3-button sect-action-btn";
                hb.textContent = isHere ? "Hunt" : "Travel Here";
                hb.disabled = !isHere;
                hb.onclick = () => runNormalHunt(h);
                card.querySelector(".south-exp-foot").appendChild(hb);
                huntGrid.appendChild(card);
            });
            wrap.appendChild(huntGrid);
        }

        if (!fullAccess) {
            const gate = document.createElement("div");
            gate.className = "south-gate-banner";
            if (prov.id === "crimson-spires") {
                gate.innerHTML = `<strong>Partial Access:</strong> You may travel and hunt outside Crimson Spires, but Expeditions, Alchemy, and Relic Armory require defeating <strong>Malacor</strong>.`;
            } else {
                const reqWins = CITY_HUNT_REQS[prov.id] ?? 3;
                const need = `Malacor + ${reqWins} Southern Hunts`;
                gate.innerHTML = `<strong>City Sealed:</strong> Complete <strong>${need}</strong> to unlock full access to ${esc(prov.name)} (more monsters coming in a future update).`;
            }
            wrap.appendChild(gate);
            container.replaceChildren(wrap);
            return;
        }

        const exps = S_EXPEDITIONS[prov.id] || [];
        const expHead = document.createElement("h4");
        expHead.className = "south-subhead";
        expHead.textContent = `${prov.name} Botanical Expeditions`;
        wrap.appendChild(expHead);

        const grid = document.createElement("div");
        grid.className = "south-exp-grid";
        exps.forEach(exp => {
            const card = document.createElement("div");
            card.className = "south-exp-card";
            card.innerHTML = `
                <div class="south-exp-title"><span>${exp.name}</span><small>${exp.days}d · ${fmtNum(exp.fee)} SS</small></div>
                <p>${exp.desc}</p>
                <div class="south-exp-foot"><span>${exp.minDrop}-${exp.maxDrop} herbs · ${Math.round(exp.relicChance * 100)}% Relic</span></div>
            `;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "w3-button sect-action-btn";
            btn.textContent = isHere ? "Forage Now" : "Travel Here";
            btn.disabled = !isHere;
            btn.onclick = () => runSouthernExpedition(exp, prov.id);
            card.querySelector(".south-exp-foot").appendChild(btn);
            grid.appendChild(card);
        });
        wrap.appendChild(grid);

        const armTitle = document.createElement("h4");
        armTitle.className = "south-subhead";
        armTitle.textContent = "Continent-Exclusive Relics & Gear";
        wrap.appendChild(armTitle);

        const itemGrid = document.createElement("div");
        itemGrid.className = "south-exp-grid";
        S_ITEMS.filter(it => it.city === prov.id).forEach(it => {
            const owned = gameData.inventory.some(inv => inv && inv.name === it.name);
            const statText = Object.entries(it.stats).map(([k, v]) => {
                if (k === "dodge") return `+${(v * 100).toFixed(1)}% DDG`;
                if (k === "xpMultiplier") return `+${Math.round(v * 100)}% XP`;
                if (k === "flatQiPerSec") return `+${v} Qi/s`;
                if (k === "epiphany") return `+${Math.round(v * 100)}% Epiphany`;
                if (k === "maxAge") return `+${v}y Age`;
                return `+${v} ${k.slice(0, 3).toUpperCase()}`;
            }).join(" · ");
            const card = document.createElement("div");
            card.className = "south-exp-card";
            card.innerHTML = `
                <div class="south-exp-title"><span>${esc(it.name)}</span><small>${it.tier} · ${it.slot}</small></div>
                <p>${esc(it.desc)}</p>
                <div class="south-exp-foot"><span>${statText}</span></div>
            `;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "w3-button sect-action-btn";
            if (owned) {
                btn.textContent = "Owned";
                btn.disabled = true;
            } else if (!isHere) {
                btn.textContent = "Travel Here";
                btn.disabled = true;
            } else {
                btn.textContent = `Buy · ${fmtNum(it.price)} SS`;
                btn.onclick = () => {
                    if (gameData.coins < it.price) {
                        if (typeof showToast === "function") showToast(`Need ${fmtNum(it.price)} SS.`, true);
                        return;
                    }
                    gameData.coins -= it.price;
                    grantItemDef(it);
                    if (typeof window.playUiSfx === "function") window.playUiSfx("broker-crate-jackpot");
                    if (typeof showToast === "function") showToast(`Acquired ${it.name}!`);
                    if (typeof updateUI === "function") updateUI();
                    if (typeof saveGameData === "function") saveGameData();
                    if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
                };
            }
            card.querySelector(".south-exp-foot").appendChild(btn);
            itemGrid.appendChild(card);
        });
        wrap.appendChild(itemGrid);

        container.replaceChildren(wrap);
    }

    // ---- Rendering Universal 2-4 Herb Combinator (920 Herbs -> 29.77B Combinations!) ----
    function renderSouthernApothecaryTab(container, prov, isHere, unlocked) {
        ensureState();
        const wrap = document.createElement("div");
        wrap.className = "south-exp-wrap";

        if (!unlocked || !isCityFullAccess(prov.id)) {
            wrap.innerHTML = `<div class="south-gate-banner">Defeat <strong>Malacor</strong> (near Crimson Spires) to unlock the Universal 920-Herb Cauldron.</div>`;
            container.replaceChildren(wrap);
            return;
        }

        const allHerbs = getAllHerbs();
        const byId = new Map(allHerbs.map(h => [h.id, h]));
        const ownedHerbs = allHerbs.filter(h => getHerbOwned(h) > 0);
        const discCount = Object.keys(gameData.discoveredCombinations || {}).length;

        const head = document.createElement("div");
        head.className = "south-exp-head";
        head.innerHTML = `<strong>Universal Cauldron (920 Herbs · 29,785,203,550 Combinations)</strong>
            <span>Owned Herbs: ${ownedHerbs.length} · Discovered: ${discCount}</span>`;
        wrap.appendChild(head);

        // 4 herb slots
        const slots = document.createElement("div");
        slots.className = "univ-comb-slots";
        for (let i = 0; i < 4; i++) {
            const id = combSelected[i];
            const herb = id ? byId.get(id) : null;
            const slot = document.createElement("button");
            slot.type = "button";
            slot.className = `univ-comb-slot${herb ? " is-filled" : ""}`;
            if (herb) {
                slot.innerHTML = `<div class="univ-slot-icon">${getHerbIcon(herb)}</div><span>${esc(herb.name)}</span><small>${herb.element} · Tap to remove</small>`;
                slot.onclick = () => {
                    combSelected = combSelected.filter(x => x !== id);
                    renderSouthernApothecaryTab(container, prov, isHere, unlocked);
                };
            } else {
                slot.innerHTML = `<strong>+ Slot ${i + 1}</strong><small>${i < 2 ? "Required" : "Optional"}</small>`;
            }
            slots.appendChild(slot);
        }
        wrap.appendChild(slots);

        // Live preview & Brew button
        const combo = combSelected.length >= 2 ? synthesizeCombination(combSelected) : null;
        const preview = document.createElement("div");
        preview.className = "univ-comb-preview";
        if (combo) {
            const canAfford = isHere && gameData.coins >= combo.fee && combo.herbIds.every(id => getHerbOwned(byId.get(id)) >= 1);
            preview.innerHTML = `
                <div class="univ-comb-preview-top">
                    <strong>${esc(combo.name)}</strong>
                    <span class="univ-comb-synergy">${esc(combo.tier)} · ${esc(combo.synergy)}</span>
                </div>
                <div style="font-size:12px;color:#dbe9e1;"><strong>Effect:</strong> ${esc(combo.bonusLabel)} · <strong>Cost:</strong> ${fmtNum(combo.fee)} SS</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                    <button type="button" class="w3-button sect-action-btn is-primary" id="univBrewBtn" ${canAfford ? "" : "disabled"}>${isHere ? "Brew & Refine" : "Travel Here"}</button>
                    <button type="button" class="w3-button sect-action-btn" id="univClearBtn">Clear Slots</button>
                </div>
            `;
            preview.querySelector("#univBrewBtn")?.addEventListener("click", () => {
                if (!canAfford) return;
                gameData.coins -= combo.fee;
                combo.herbIds.forEach(id => consumeHerb(byId.get(id), 1));
                gameData.southernPills[combo.key] = (gameData.southernPills[combo.key] || 0) + 1;
                gameData.discoveredCombinations[combo.key] = {
                    name: combo.name,
                    tier: combo.tier,
                    bonusLabel: combo.bonusLabel,
                    stats: combo.stats,
                    synergy: combo.synergy,
                    brewed: (gameData.discoveredCombinations[combo.key]?.brewed || 0) + 1,
                };
                if (typeof window.playUiSfx === "function") window.playUiSfx("bsSuccess");
                if (typeof showToast === "function") showToast(`Brewed ${combo.name}! (${combo.bonusLabel})`);
                if (typeof updateUI === "function") updateUI();
                if (typeof saveGameData === "function") saveGameData();
                renderSouthernApothecaryTab(container, prov, isHere, unlocked);
            });
            preview.querySelector("#univClearBtn")?.addEventListener("click", () => {
                combSelected = [];
                renderSouthernApothecaryTab(container, prov, isHere, unlocked);
            });
        } else {
            preview.innerHTML = `<div style="font-size:12px;color:#b8cabf;">Pick <strong>2 to 4 distinct herbs</strong> from either the 800 Northern herbs or 120 Southern herbs below to synthesize a unique Draught, Elixir, or Sovereign Pill. Mixing North + South grants a <strong>+45% Convergence bonus</strong>!</div>`;
        }
        wrap.appendChild(preview);

        // Search & Filter
        const controls = document.createElement("div");
        controls.className = "univ-comb-controls";
        const search = document.createElement("input");
        search.type = "search";
        search.className = "univ-comb-search";
        search.placeholder = "Search owned herbs (name, element, tier)...";
        search.value = combSearch;
        search.oninput = () => {
            combSearch = search.value;
            renderPicker();
        };
        controls.appendChild(search);

        [["all", "All"], ["north", "North (800)"], ["south", "South (120)"]].forEach(([val, lbl]) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = `w3-button sect-action-btn${combScope === val ? " is-primary" : ""}`;
            b.textContent = lbl;
            b.onclick = () => {
                combScope = val;
                renderSouthernApothecaryTab(container, prov, isHere, unlocked);
            };
            controls.appendChild(b);
        });
        wrap.appendChild(controls);

        const picker = document.createElement("div");
        picker.className = "univ-herb-picker";
        wrap.appendChild(picker);

        function renderPicker() {
            picker.replaceChildren();
            const q = combSearch.trim().toLowerCase();
            let list = ownedHerbs;
            if (combScope === "north") list = list.filter(h => !h.isSouthernHerb);
            if (combScope === "south") list = list.filter(h => h.isSouthernHerb);
            if (q) {
                list = list.filter(h =>
                    h.name.toLowerCase().includes(q)
                    || String(h.element || "").toLowerCase().includes(q)
                    || String(h.tier || "").toLowerCase().includes(q)
                );
            }
            if (!list.length) {
                picker.innerHTML = `<div style="grid-column:1/-1;font-size:11.5px;color:#9eb3a8;padding:8px;">No matching owned herbs yet. Forage in Crimson Spires or Northern provinces!</div>`;
                return;
            }
            list.slice(0, 80).forEach(h => {
                const picked = combSelected.includes(h.id);
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = `univ-herb-btn${picked ? " is-picked" : ""}`;
                btn.innerHTML = `${getHerbIcon(h)}<div class="univ-herb-meta"><span>${esc(h.name)}</span><small>${esc(h.element)} · x${getHerbOwned(h)}</small></div>`;
                btn.onclick = () => {
                    if (picked) {
                        combSelected = combSelected.filter(id => id !== h.id);
                    } else if (combSelected.length < 4) {
                        combSelected.push(h.id);
                    } else {
                        if (typeof showToast === "function") showToast("Maximum 4 herbs per brew.");
                        return;
                    }
                    renderSouthernApothecaryTab(container, prov, isHere, unlocked);
                };
                picker.appendChild(btn);
            });
        }
        renderPicker();

        // Discovered Formula Compendium & Consume Pouch
        const discEntries = Object.entries(gameData.discoveredCombinations || {});
        if (discEntries.length > 0) {
            const compHead = document.createElement("h4");
            compHead.className = "south-subhead";
            compHead.textContent = `Discovered Formulas & Pouch (${discEntries.length})`;
            wrap.appendChild(compHead);

            const compGrid = document.createElement("div");
            compGrid.className = "south-exp-grid";
            discEntries.slice(0, 24).forEach(([key, rec]) => {
                const inPouch = gameData.southernPills[key] || 0;
                const card = document.createElement("div");
                card.className = "south-exp-card";
                card.innerHTML = `
                    <div class="south-exp-title"><span>${esc(rec.name)}</span><small>${esc(rec.tier)}</small></div>
                    <p>${esc(rec.bonusLabel)}<br/><small style="color:#8cb8a8;">${esc(rec.synergy || "")}</small></p>
                    <div class="south-exp-foot"><span>In pouch: ${inPouch} · Brewed: ${rec.brewed || 1}</span></div>
                `;
                if (inPouch > 0) {
                    const useBtn = document.createElement("button");
                    useBtn.type = "button";
                    useBtn.className = "w3-button sect-action-btn is-primary";
                    useBtn.textContent = `Consume (${inPouch})`;
                    useBtn.onclick = () => {
                        gameData.southernPills[key] -= 1;
                        if (gameData.southernPills[key] <= 0) delete gameData.southernPills[key];
                        if (!gameData.consumableBonuses || typeof gameData.consumableBonuses !== "object") {
                            gameData.consumableBonuses = {};
                        }
                        for (const [k, v] of Object.entries(rec.stats || {})) {
                            gameData.consumableBonuses[k] = (gameData.consumableBonuses[k] || 0) + v;
                        }
                        if (typeof invalidateStatCache === "function") invalidateStatCache();
                        if (typeof window.playUiSfx === "function") window.playUiSfx("equip");
                        if (typeof showToast === "function") showToast(`Consumed ${rec.name}: ${rec.bonusLabel}!`);
                        if (typeof updateUI === "function") updateUI();
                        if (typeof saveGameData === "function") saveGameData();
                        renderSouthernApothecaryTab(container, prov, isHere, unlocked);
                    };
                    card.querySelector(".south-exp-foot").appendChild(useBtn);
                }
                compGrid.appendChild(card);
            });
            wrap.appendChild(compGrid);
        }

        container.replaceChildren(wrap);
    }

    function buildSunWispNoticeEl(prov) {
        ensureState();
        if (!prov || prov.id !== "crimson-spires") return null;
        // Hide notice completely once Malacor has been defeated
        if (gameData.malacorDefeated === true) return null;
        const card = document.createElement("div");
        card.className = "south-boss-card";
        card.style.marginBottom = "12px";
        const body = document.createElement("div");
        body.innerHTML = `
            <strong style="color:#ffd885;font-size:0.96rem;">Gatekeeper Boss: Malacor</strong>
            <p style="margin:4px 0 0;font-size:0.82rem;color:#d6e2d8;line-height:1.4;">
                Malacor stands sentinel just southwest of Crimson Spires on the World Map. Travel there and defeat Malacor to unseal the rest of the Beyond-Ashen Continent.
            </p>
        `;
        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "8px";
        actions.style.flexWrap = "wrap";
        actions.style.alignItems = "center";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "w3-button sect-action-btn is-primary";
        btn.textContent = "Inspect Malacor";
        btn.onclick = () => {
            if (typeof window.WORLD_BOSSES?.openBossDossier === "function") {
                window.WORLD_BOSSES.openBossDossier("malacor");
            }
        };
        actions.appendChild(btn);
        card.append(body, actions);
        return card;
    }

    window.SOUTHERN_EXPANSION = {
        isSouthernCity,
        isSouthernUnlocked,
        isSunWispVisibleOnMap,
        isCityFullAccess,
        acceptSunWispQuest,
        openSunWispDossier,
        closeSunWispDossier,
        startSunWispBattle,
        synthesizeCombination,
        buildSunWispNoticeEl,
        HERBS: S_HERBS,
        ITEMS: S_ITEMS,
        resolveItem,
        getHerbIconSvg: getSouthernHerbIconSvg,
        renderActivitiesTab: renderSouthernActivitiesTab,
        renderApothecaryTab: renderSouthernApothecaryTab,
    };
    window.SOUTHERN_HERB_DATA = S_HERBS;
})();
