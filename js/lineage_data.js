/* Deterministic 700 Bloodlines + 1,000 Talents (Tier 7 lowest -> Tier 1 highest),
   1,000 unique custom SVG Talent emblems, and Emberlands Shrine Timed Blessings. Zero em-dashes. */
(function () {
    "use strict";

    const LINEAGE_TIERS = {
        7: { tier: 7, name: "Mortal", label: "Tier 7 · Mortal", shortLabel: "Tier 7", weight: 4000, color: "#ffffff", accent: "#e8eef5", border: "rgba(255, 255, 255, 0.45)", bg: "rgba(255, 255, 255, 0.08)", power: 1.0, statCount: 2 },
        6: { tier: 6, name: "Awakening", label: "Tier 6 · Awakening", shortLabel: "Tier 6", weight: 2700, color: "#84e6ae", accent: "#b8f7d3", border: "rgba(132, 230, 174, 0.54)", bg: "rgba(42, 148, 92, 0.16)", power: 1.55, statCount: 2 },
        5: { tier: 5, name: "Spirit", label: "Tier 5 · Spirit", shortLabel: "Tier 5", weight: 1650, color: "#8bc2ff", accent: "#c7e2ff", border: "rgba(139, 194, 255, 0.56)", bg: "rgba(56, 128, 224, 0.18)", power: 2.3, statCount: 3 },
        4: { tier: 4, name: "Earth", label: "Tier 4 · Earth", shortLabel: "Tier 4", weight: 900, color: "#d5a6ff", accent: "#ebd4ff", border: "rgba(213, 166, 255, 0.58)", bg: "rgba(148, 76, 224, 0.2)", power: 3.3, statCount: 3 },
        3: { tier: 3, name: "Heaven", label: "Tier 3 · Heaven", shortLabel: "Tier 3", weight: 460, color: "#ffd47c", accent: "#ffe9b8", border: "rgba(255, 212, 124, 0.62)", bg: "rgba(214, 152, 38, 0.22)", power: 4.7, statCount: 4 },
        2: { tier: 2, name: "Sovereign", label: "Tier 2 · Sovereign", shortLabel: "Tier 2", weight: 210, color: "#ff9b71", accent: "#ffc6ab", border: "rgba(255, 155, 113, 0.68)", bg: "rgba(212, 82, 42, 0.24)", power: 6.6, statCount: 4 },
        1: { tier: 1, name: "Primordial", label: "Tier 1 · Primordial", shortLabel: "Tier 1", weight: 80, color: "#ff7296", accent: "#ffb8cc", border: "rgba(255, 114, 150, 0.76)", bg: "rgba(208, 38, 86, 0.28)", power: 9.4, statCount: 5 },
    };

    const STAT_META = {
        strMult: { key: "strMult", label: "Strength", short: "STR", kind: "pct", base: 0.055 },
        vitMult: { key: "vitMult", label: "Vitality", short: "VIT", kind: "pct", base: 0.055 },
        hpMult: { key: "hpMult", label: "Max HP", short: "HP", kind: "pct", base: 0.065 },
        dodgeAdd: { key: "dodgeAdd", label: "Dodge", short: "DDG", kind: "flatPct", base: 0.008 },
        qiMult: { key: "qiMult", label: "Qi / Day", short: "Qi", kind: "pct", base: 0.06 },
        xpMult: { key: "xpMult", label: "Job & Skill XP", short: "XP", kind: "pct", base: 0.075 },
        epiphanyMult: { key: "epiphanyMult", label: "Epiphany", short: "Epiphany", kind: "pct", base: 0.06 },
        bloodQiMult: { key: "bloodQiMult", label: "Blood Qi Gain", short: "Blood Qi", kind: "pct", base: 0.07 },
        lifespanPct: { key: "lifespanPct", label: "Max Lifespan", short: "Lifespan", kind: "pct", base: 0.04 },
        dropLuck: { key: "dropLuck", label: "Drop Luck", short: "Drops", kind: "pct", base: 0.045 },
        shrineCostCut: { key: "shrineCostCut", label: "Shrine Cost Cut", short: "Shrine Cost", kind: "cut", base: 0.025 },
    };

    const ALL_STAT_KEYS = Object.keys(STAT_META);

    // Tier quotas summing to 700 Bloodlines and 1,000 Talents (Tier 7 = lowest, Tier 1 = highest)
    const BLOODLINE_TIER_COUNTS = [
        [7, 210], [6, 160], [5, 120], [4, 90], [3, 60], [2, 40], [1, 20],
    ];
    const TALENT_TIER_COUNTS = [
        [7, 300], [6, 225], [5, 175], [4, 130], [3, 85], [2, 55], [1, 30],
    ];

    // 7 x 10 x 10 = 700 exact unique non-colliding Bloodline names (Tier-flavored prefixes + distinct cores + lineage nouns)
    const BL_PREFIXES_BY_TIER = {
        7: ["Copper", "Dusk", "Ash", "Hearth", "Flint", "Dust", "Clay", "Pebble", "Reed", "Mist"],
        6: ["Ironwood", "Ember", "Sandstorm", "Silverleaf", "Cinder", "Riverstone", "Frostdew", "Bramble", "Amber", "Spark"],
        5: ["Azure", "Crimson", "Tempest", "Jadevein", "Sunfire", "Moonwash", "Thunder", "Galewing", "Starlight", "Deepwater"],
        4: ["Obsidian", "Earthcore", "Volcanic", "Spiritvine", "Goldcrest", "Stormbreaker", "Cloudstep", "Blazeheart", "Tideborn", "Ironclad"],
        3: ["Heavenly", "Astral", "Solaris", "Draconic", "Qilin", "Phoenix", "Celestial", "Sovereign", "Starfall", "Immortal"],
        2: ["Empyrean", "Imperial", "Abyssal", "Voidcrown", "Ninefold", "Sanctum", "Eternal", "Grand", "Monarch", "Tyrant"],
        1: ["Primordial", "Genesis", "Chaos", "Myriad", "Dao-Origin", "Endless", "Supreme", "Untamed", "Origin", "Worldbone"],
    };

    const BL_BEAST_ROOTS = [
        "Tiger", "Serpent", "Crane", "Tortoise", "Wolf", "Fox", "Wyrm", "Falcon", "Boar", "Stag",
    ];
    const BL_SUFFIXES = [
        "Marrow", "Vein", "Pulse", "Bloodline", "Lineage", "Seed", "Heartblood", "Heritage", "Essence", "Root",
    ];
    // For higher capacity without tier overlap inside mixed buckets, guarantee unique pairing:
    // Every tier uses its own dedicated 10 prefixes, plus 10x10 = 100 unique (root, suffix) combinations, giving
    // 10 * 10 * 10 = 1,000 unique names per tier -> across 7 distinct prefix sets, ZERO collisions ever.

    // 10 x 10 x 10 = 1,000 unique non-colliding Talent titles
    const TL_PREFIXES_BY_TIER = {
        7: ["Quiet", "Steady", "Nimble", "Clear", "Humble", "Keen", "Swift", "Patient", "Warm", "Diligent"],
        6: ["Sharp", "Resolute", "Crisp", "Brisk", "Focus", "Iron", "Bright", "Subtle", "Lively", "Alert"],
        5: ["Spirit", "Flowing", "Silent", "Echoing", "Mystic", "Radiant", "Piercing", "Vigilant", "Serene", "Guiding"],
        4: ["Grand", "Unshaken", "Tectonic", "Luminous", "Tempest", "Profound", "Searing", "Harmonious", "Refined", "Soaring"],
        3: ["Celestial", "Illuminated", "Transcendent", "Sovereign", "Astral", "Heavenborn", "Faultless", "Resonant", "Peerless", "Starlit"],
        2: ["Imperial", "Apex", "Mythbound", "Undying", "Voidcarved", "Overlord", "Empyrean", "Absolute", "Epoch", "Sacred"],
        1: ["Primordial", "Origin", "Boundless", "Innate-Dao", "Genesis", "Nirvanic", "Eternal-One", "All-Seeing", "Worldshaper", "Zenith"],
    };
    const TL_ASPECTS = [
        "Meridian", "Dantian", "Sword", "Flame", "Pulse", "Insight", "Footwork", "Breath", "Aegis", "Fortune",
    ];
    const TL_NOUNS = [
        "Instinct", "Aptitude", "Awakening", "Talent", "Sense", "Affinity", "Perception", "Grasp", "Mastery", "Blessing",
    ];

    const LORE_TEMPLATES_BL = [
        "Ancient ember-soaked marrow awakens within your veins, harmonizing bodily vitality with latent spiritual currents.",
        "Echoes of an ancestral sovereign linger in your pulse, sharpening every strike and drawing fortune toward your path.",
        "Dormant blood seals fracture beneath the Emberlands altar, infusing meridians with resilient furnace vigor.",
        "Your lineage remembers forgotten battles beneath volcanic skies, turning hardship into lasting cultivation momentum.",
    ];

    const LORE_TEMPLATES_TL = [
        "An innate spiritual inclination etched at birth, accelerating comprehension whenever calm intent meets disciplined practice.",
        "Subtle Dao resonance guides your breathing and reflexes, helping rare insights surface during both hunting and meditation.",
        "Shaped beneath desert starlight, this gift aligns physical poise with spiritual clarity across recurring lifetimes.",
        "Forged along the edge of effort and serendipity, your mind locks onto hidden patterns others overlook.",
    ];

    function hashUInt(n) {
        let x = (n >>> 0) ^ 0x9e3779b9;
        x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
        x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
        return (x ^ (x >>> 16)) >>> 0;
    }

    function expandTierArray(quotaList) {
        const out = [];
        for (let q = 0; q < quotaList.length; q++) {
            const [tier, count] = quotaList[q];
            for (let i = 0; i < count; i++) {
                out.push({ tier, localIdx: i });
            }
        }
        return out;
    }

    function buildModifiers(seed, tierNum, primaryGroupBias) {
        const tierInfo = LINEAGE_TIERS[tierNum];
        const count = tierInfo.statCount;
        const picked = [];
        let cursor = hashUInt(seed * 7919 + tierNum * 131 + primaryGroupBias);
        for (let step = 0; step < 30 && picked.length < count; step++) {
            cursor = hashUInt(cursor + step * 997 + 17);
            const idx = cursor % ALL_STAT_KEYS.length;
            const key = ALL_STAT_KEYS[idx];
            if (!picked.includes(key)) {
                picked.push(key);
            }
        }
        const mods = {};
        picked.forEach((key, order) => {
            const meta = STAT_META[key];
            const variance = 0.85 + ((hashUInt(seed + order * 313) % 36) / 100); // 0.85 .. 1.20
            const slotScale = order === 0 ? 1.15 : (order === 1 ? 0.96 : 0.82);
            let raw = meta.base * tierInfo.power * variance * slotScale;
            if (key === "dodgeAdd") {
                raw = Math.min(0.16, Math.round(raw * 1000) / 1000);
            } else if (key === "shrineCostCut") {
                raw = Math.min(0.28, Math.round(raw * 1000) / 1000);
            } else {
                raw = Math.round(raw * 1000) / 1000;
            }
            if (raw > 0) mods[key] = raw;
        });
        return mods;
    }

    const BLOODLINES = expandTierArray(BLOODLINE_TIER_COUNTS).map((entry, id) => {
        const tier = entry.tier;
        const idx = entry.localIdx; // up to 210 in Tier 7
        const prefixes = BL_PREFIXES_BY_TIER[tier];
        const pIdx = idx % prefixes.length;
        const rIdx = Math.floor(idx / prefixes.length) % BL_BEAST_ROOTS.length;
        const sIdx = Math.floor(idx / (prefixes.length * BL_BEAST_ROOTS.length)) % BL_SUFFIXES.length;
        const name = `${prefixes[pIdx]} ${BL_BEAST_ROOTS[rIdx]} ${BL_SUFFIXES[sIdx]}`;
        const modifiers = buildModifiers(id + 101, tier, 1);
        const lore = `${LORE_TEMPLATES_BL[id % LORE_TEMPLATES_BL.length]} (${LINEAGE_TIERS[tier].label})`;
        return {
            id,
            kind: "bloodline",
            tier,
            name,
            lore,
            modifiers,
        };
    });

    const TALENTS = expandTierArray(TALENT_TIER_COUNTS).map((entry, id) => {
        const tier = entry.tier;
        const idx = entry.localIdx; // up to 300 in Tier 7
        const prefixes = TL_PREFIXES_BY_TIER[tier];
        const pIdx = idx % prefixes.length;
        const aIdx = Math.floor(idx / prefixes.length) % TL_ASPECTS.length;
        const nIdx = Math.floor(idx / (prefixes.length * TL_ASPECTS.length)) % TL_NOUNS.length;
        const name = `${prefixes[pIdx]} ${TL_ASPECTS[aIdx]} ${TL_NOUNS[nIdx]}`;
        const modifiers = buildModifiers(id + 50003, tier, 7);
        const lore = `${LORE_TEMPLATES_TL[id % LORE_TEMPLATES_TL.length]} (${LINEAGE_TIERS[tier].label})`;
        return {
            id,
            kind: "talent",
            tier,
            name,
            lore,
            modifiers,
        };
    });

    // Timed Medicinal Dust Shrine Blessings
    const SHRINE_BLESSINGS = [
        {
            id: "ember-qi",
            name: "Cinder Vein Blessing",
            dustCost: 25,
            durationSec: 180,
            summary: "Qi/day +35% · Epiphany +20%",
            description: "Stirs dormant ember qi through your meridians for 3 minutes, speeding daily Qi accumulation and breakthroughs.",
            modifiers: { qiMult: 0.35, epiphanyMult: 0.2 },
            accent: "#84e6ae",
        },
        {
            id: "ash-xp",
            name: "Smoldering Insight",
            dustCost: 25,
            durationSec: 180,
            summary: "Job & Skill XP +40%",
            description: "Refines focus under pale shrine incense, raising all job and cultivation path XP gain for 3 minutes.",
            modifiers: { xpMult: 0.4 },
            accent: "#8bc2ff",
        },
        {
            id: "forge-might",
            name: "Furnace Body Blessing",
            dustCost: 30,
            durationSec: 180,
            summary: "STR +30% · VIT +30% · Max HP +25%",
            description: "Tempers muscle and bone with caldera heat, bolstering hunt power and combat endurance for 3 minutes.",
            modifiers: { strMult: 0.3, vitMult: 0.3, hpMult: 0.25 },
            accent: "#ff9b71",
        },
        {
            id: "gale-evasion",
            name: "Ashen Mirage Step",
            dustCost: 35,
            durationSec: 180,
            summary: "Dodge +8% · Drop Luck +25%",
            description: "Lightens footwork and sharpens treasure instincts across Emberlands and beast hunts for 3 minutes.",
            modifiers: { dodgeAdd: 0.08, dropLuck: 0.25 },
            accent: "#d5a6ff",
        },
        {
            id: "crimson-ash",
            name: "Blood-Ember Communion",
            dustCost: 40,
            durationSec: 240,
            summary: "Blood Qi +45% · Lifespan +15%",
            description: "Draws crimson vitality out of burnt offerings, multiplying Blood Qi gains and extending mortal span for 4 minutes.",
            modifiers: { bloodQiMult: 0.45, lifespanPct: 0.15 },
            accent: "#ff7296",
        },
        {
            id: "shrine-grace",
            name: "Primordial Altar Grace",
            dustCost: 65,
            durationSec: 240,
            summary: "Qi +25% · XP +25% · Drops +20% · Shrine Cost -12%",
            description: "A complete four-flame offering that blesses cultivation, treasure drops, and reduces Shrine awakening costs for 4 minutes.",
            modifiers: { qiMult: 0.25, xpMult: 0.25, dropLuck: 0.2, shrineCostCut: 0.12 },
            accent: "#ffd47c",
        },
    ];

    // 10 outer frames x 25 core motifs x 4 accent overlays = 1,000 exact unique vectors
    const SVG_CACHE = new Map();

    function buildOuterFrame(frameIdx, strokeCol, fillBg, glowCol) {
        switch (frameIdx) {
            case 0: return `<circle cx="32" cy="32" r="27" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2"/><circle cx="32" cy="32" r="23" fill="none" stroke="${glowCol}" stroke-width="0.9" opacity="0.55"/>`;
            case 1: return `<polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>`;
            case 2: return `<polygon points="32,3 61,32 32,61 3,32" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>`;
            case 3: return `<polygon points="32,4 52,12 60,32 52,52 32,60 12,52 4,32 12,12" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>`;
            case 4: return `<rect x="7" y="7" width="50" height="50" rx="12" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2"/>`;
            case 5: return `<path d="M32 5 L55 15 L52 42 L32 59 L12 42 L9 15 Z" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>`;
            case 6: return `<path d="M32 4 C44 10 56 18 58 32 C56 46 44 54 32 60 C20 54 8 46 6 32 C8 18 20 10 32 4 Z" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2"/>`;
            case 7: return `<polygon points="32,4 40,22 60,24 45,38 50,58 32,48 14,58 19,38 4,24 24,22" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            case 8: return `<path d="M12 14 Q32 4 52 14 Q60 32 52 50 Q32 60 12 50 Q4 32 12 14 Z" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2"/>`;
            default: return `<circle cx="32" cy="32" r="26" fill="${fillBg}" stroke="${strokeCol}" stroke-width="2.2" stroke-dasharray="9 3"/><circle cx="32" cy="32" r="20" fill="none" stroke="${glowCol}" stroke-width="1.2"/>`;
        }
    }

    function buildCoreMotif(motifIdx, color, accent) {
        switch (motifIdx) {
            case 0: return `<path d="M32 12 L36 38 L32 46 L28 38 Z" fill="${accent}" stroke="${color}" stroke-width="1.4"/><line x1="22" y1="39" x2="42" y2="39" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/><line x1="32" y1="45" x2="32" y2="52" stroke="${color}" stroke-width="2.4"/>`;
            case 1: return `<path d="M32 13 C38 22 44 28 42 38 C40 45 36 49 32 49 C28 49 24 45 22 38 C20 28 26 22 32 13 Z" fill="${color}" opacity="0.88"/><path d="M32 23 C36 30 37 38 32 44 C27 38 28 30 32 23 Z" fill="${accent}"/>`;
            case 2: return `<path d="M22 24 H42 L44 38 C44 45 39 49 32 49 C25 49 20 45 20 38 Z" fill="${color}" opacity="0.85"/><line x1="25" y1="19" x2="39" y2="19" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/><line x1="24" y1="49" x2="21" y2="53" stroke="${accent}" stroke-width="2.2"/><line x1="40" y1="49" x2="43" y2="53" stroke="${accent}" stroke-width="2.2"/>`;
            case 3: return `<path d="M32 15 L23 30 L29 30 L24 49 L41 29 L34 29 Z" fill="${accent}" stroke="${color}" stroke-width="1.3" stroke-linejoin="round"/>`;
            case 4: return `<path d="M16 32 Q32 18 48 32 Q32 46 16 32 Z" fill="none" stroke="${accent}" stroke-width="2.2"/><circle cx="32" cy="32" r="6.5" fill="${color}"/><circle cx="32" cy="32" r="2.6" fill="#141d1a"/>`;
            case 5: return `<path d="M32 14 C35 24 41 29 41 37 A9 9 0 0 1 23 37 C23 29 29 24 32 14 Z" fill="${color}" opacity="0.9"/><circle cx="30" cy="36" r="3" fill="${accent}"/>`;
            case 6: return `<path d="M32 15 C36 22 44 26 44 35 C44 41 39 46 32 47 C25 46 20 41 20 35 C20 26 28 22 32 15 Z" fill="none" stroke="${color}" stroke-width="2.1"/><path d="M32 22 C35 29 35 39 32 46 C29 39 29 29 32 22 Z" fill="${accent}"/>`;
            case 7: return `<circle cx="32" cy="32" r="12" fill="none" stroke="${color}" stroke-width="2.2"/><polygon points="32,14 35,28 32,32 29,28" fill="${accent}"/><polygon points="32,50 35,36 32,32 29,36" fill="${color}"/>`;
            case 8: return `<path d="M23 19 Q32 14 41 19 L44 42 H20 Z" fill="${color}" opacity="0.86"/><line x1="32" y1="15" x2="32" y2="48" stroke="${accent}" stroke-width="2"/>`;
            case 9: return `<path d="M20 42 C18 28 26 16 39 16 C31 22 31 35 42 41 C34 48 24 48 20 42 Z" fill="${accent}" stroke="${color}" stroke-width="1.4"/>`;
            case 10: return `<polygon points="32,14 46,32 32,50 18,32" fill="${color}" opacity="0.72" stroke="${accent}" stroke-width="1.8"/><polygon points="32,21 40,32 32,43 24,32" fill="${accent}"/>`;
            case 11: return `<path d="M18 44 Q24 22 46 16 Q42 36 22 46 Z" fill="${color}" opacity="0.88"/><line x1="18" y1="47" x2="42" y2="20" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/>`;
            case 12: return `<line x1="32" y1="14" x2="32" y2="50" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/><path d="M22 22 C22 31 27 33 32 33 C37 33 42 31 42 22" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`;
            case 13: return `<path d="M18 39 L22 22 L32 30 L42 22 L46 39 Z" fill="${color}" stroke="${accent}" stroke-width="1.8" stroke-linejoin="round"/><line x1="19" y1="44" x2="45" y2="44" stroke="${accent}" stroke-width="2.3" stroke-linecap="round"/>`;
            case 14: return `<circle cx="32" cy="32" r="11" fill="${color}" opacity="0.78" stroke="${accent}" stroke-width="1.8"/><path d="M32 21 A5.5 5.5 0 0 1 32 32 A5.5 5.5 0 0 0 32 43" fill="none" stroke="${accent}" stroke-width="2.2"/>`;
            case 15: return `<polygon points="32,14 48,25 42,46 22,46 16,25" fill="none" stroke="${color}" stroke-width="2.1"/><polygon points="32,20 40,28 37,40 27,40 24,28" fill="${accent}" opacity="0.9"/>`;
            case 16: return `<path d="M20 42 C24 28 30 22 44 18 C39 30 34 38 22 45 Z" fill="${accent}" opacity="0.9"/><path d="M20 20 C31 24 38 31 44 43" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`;
            case 17: return `<rect x="23" y="18" width="18" height="28" rx="3" fill="${color}" opacity="0.82" stroke="${accent}" stroke-width="1.8"/><line x1="27" y1="26" x2="37" y2="26" stroke="${accent}" stroke-width="1.8"/><line x1="27" y1="33" x2="37" y2="33" stroke="${accent}" stroke-width="1.8"/>`;
            case 18: return `<path d="M20 44 L32 16 L44 44 Z" fill="none" stroke="${color}" stroke-width="2.3" stroke-linejoin="round"/><circle cx="32" cy="34" r="5" fill="${accent}"/>`;
            case 19: return `<path d="M25 22 C25 16 39 16 39 22 C39 27 35 28 35 31 C41 33 43 44 32 48 C21 44 23 33 29 31 C29 28 25 27 25 22 Z" fill="${color}" stroke="${accent}" stroke-width="1.6"/>`;
            case 20: return `<line x1="20" y1="45" x2="44" y2="19" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/><line x1="44" y1="45" x2="20" y2="19" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="32" r="4" fill="${accent}"/>`;
            case 21: return `<path d="M18 35 Q32 22 46 35" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/><path d="M22 42 Q32 30 42 42" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="20" r="4" fill="${accent}"/>`;
            case 22: return `<line x1="26" y1="16" x2="26" y2="48" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><line x1="38" y1="16" x2="38" y2="48" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/><line x1="22" y1="27" x2="42" y2="27" stroke="${accent}" stroke-width="2"/><line x1="22" y1="38" x2="42" y2="38" stroke="${color}" stroke-width="2"/>`;
            case 23: return `<polygon points="32,14 36,27 49,32 36,37 32,50 28,37 15,32 28,27" fill="${accent}" opacity="0.92" stroke="${color}" stroke-width="1.3"/>`;
            default: return `<circle cx="32" cy="32" r="14" fill="none" stroke="${color}" stroke-width="2"/><polygon points="32,18 44,39 20,39" fill="none" stroke="${accent}" stroke-width="2"/><circle cx="32" cy="32" r="3.5" fill="${accent}"/>`;
        }
    }

    function buildAccentOverlay(accentIdx, accentColor, tierColor) {
        switch (accentIdx) {
            case 0: return `<circle cx="32" cy="9" r="1.8" fill="${accentColor}"/><circle cx="32" cy="55" r="1.8" fill="${accentColor}"/>`;
            case 1: return `<circle cx="11" cy="32" r="1.8" fill="${accentColor}"/><circle cx="53" cy="32" r="1.8" fill="${accentColor}"/><circle cx="32" cy="11" r="1.5" fill="${tierColor}"/><circle cx="32" cy="53" r="1.5" fill="${tierColor}"/>`;
            case 2: return `<line x1="11" y1="11" x2="17" y2="17" stroke="${accentColor}" stroke-width="1.6" stroke-linecap="round"/><line x1="53" y1="11" x2="47" y2="17" stroke="${accentColor}" stroke-width="1.6" stroke-linecap="round"/><line x1="11" y1="53" x2="17" y2="47" stroke="${tierColor}" stroke-width="1.6" stroke-linecap="round"/><line x1="53" y1="53" x2="47" y2="47" stroke="${tierColor}" stroke-width="1.6" stroke-linecap="round"/>`;
            default: return `<circle cx="32" cy="32" r="22" fill="none" stroke="${accentColor}" stroke-width="1" stroke-dasharray="3 5" opacity="0.72"/>`;
        }
    }

    function getTalentIconSvg(talentId, className = "talent-emblem-svg") {
        const idNum = Number(talentId);
        if (!Number.isInteger(idNum) || idNum < 0 || idNum >= TALENTS.length) return "";
        const cacheKey = `${idNum}|${className}`;
        if (SVG_CACHE.has(cacheKey)) return SVG_CACHE.get(cacheKey);
        const talent = TALENTS[idNum];
        const tierInfo = LINEAGE_TIERS[talent.tier];
        const motifIdx = idNum % 25;
        const frameIdx = Math.floor(idNum / 25) % 10;
        const accentIdx = Math.floor(idNum / 250) % 4;
        const svg = `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet" class="${className}" data-talent-icon-id="${idNum}" aria-hidden="true">`
            + buildOuterFrame(frameIdx, tierInfo.color, "#101916", tierInfo.accent)
            + buildCoreMotif(motifIdx, tierInfo.color, tierInfo.accent)
            + buildAccentOverlay(accentIdx, tierInfo.accent, tierInfo.color)
            + `</svg>`;
        SVG_CACHE.set(cacheKey, svg);
        return svg;
    }

    function getBloodlineById(id) {
        if (!Number.isInteger(id) || id < 0 || id >= BLOODLINES.length) return null;
        return BLOODLINES[id];
    }

    function getTalentById(id) {
        if (!Number.isInteger(id) || id < 0 || id >= TALENTS.length) return null;
        return TALENTS[id];
    }

    function formatModifierLine(key, val) {
        const meta = STAT_META[key];
        if (!meta || !val) return "";
        if (meta.kind === "cut") {
            return `${meta.label} -${(val * 100).toFixed(1).replace(/\.0$/, "")}%`;
        }
        return `${meta.label} +${(val * 100).toFixed(1).replace(/\.0$/, "")}%`;
    }

    function formatModifierList(modifiers) {
        if (!modifiers || typeof modifiers !== "object") return [];
        return Object.entries(modifiers)
            .filter(([, val]) => Number.isFinite(val) && val > 0)
            .map(([key, val]) => formatModifierLine(key, val))
            .filter(Boolean);
    }

    function rollWeightedTier() {
        const tiers = [7, 6, 5, 4, 3, 2, 1];
        const total = tiers.reduce((sum, t) => sum + LINEAGE_TIERS[t].weight, 0);
        let r = Math.random() * total;
        for (let i = 0; i < tiers.length; i++) {
            const t = tiers[i];
            r -= LINEAGE_TIERS[t].weight;
            if (r <= 0) return t;
        }
        return 7;
    }

    function rollRandomEntry(kind, excludeId = null) {
        const list = kind === "talent" ? TALENTS : BLOODLINES;
        for (let attempt = 0; attempt < 15; attempt++) {
            const pickedTier = rollWeightedTier();
            const pool = list.filter(item => item.tier === pickedTier && item.id !== excludeId);
            if (pool.length) {
                return pool[Math.floor(Math.random() * pool.length)];
            }
        }
        const fallback = list.filter(item => item.id !== excludeId);
        return fallback[Math.floor(Math.random() * fallback.length)] || list[0];
    }

    window.LINEAGE_TIERS = LINEAGE_TIERS;
    window.LINEAGE_STAT_META = STAT_META;
    window.BLOODLINE_CATALOG = BLOODLINES;
    window.TALENT_CATALOG = TALENTS;
    window.SHRINE_BLESSINGS = SHRINE_BLESSINGS;
    window.getBloodlineById = getBloodlineById;
    window.getTalentById = getTalentById;
    window.getTalentIconSvg = getTalentIconSvg;
    window.formatLineageModifierLine = formatModifierLine;
    window.formatLineageModifierList = formatModifierList;
    window.rollRandomLineageEntry = rollRandomEntry;
})();
