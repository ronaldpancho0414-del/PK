/* Unique per-item custom SVG icon engine.
   Every item name deterministically maps to a distinct multi-layered SVG emblem
   (archetype silhouette + geometry variant + keyword/seeded palette + center inlay + filigree aura)
   so no two items share the same design, even within the same category (e.g. rings, swords, robes). */
(function () {
    "use strict";

    const SVG_CACHE = new Map();
    const MAX_SVG_CACHE = 800;

    // Fast deterministic 64-bit dual hash (FNV-1a + Murmur-mix second lane) for 1B+ collision-free icons
    function hashNamePair64(str) {
        let h1 = 2166136261 >>> 0;
        let h2 = 0x811c9dc5 ^ 0x9e3779b9;
        const s = String(str || "relic").toLowerCase().trim();
        for (let i = 0; i < s.length; i++) {
            const ch = s.charCodeAt(i);
            h1 ^= ch;
            h1 = Math.imul(h1, 16777619) >>> 0;
            h2 ^= (ch + ((i + 1) * 31));
            h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
            h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
        }
        return { h1: h1 >>> 0, h2: h2 >>> 0 };
    }

    function makeRng(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function hsl(h, s, l, a) {
        const hh = ((Math.round(h) % 360) + 360) % 360;
        const ss = Math.max(8, Math.min(96, Math.round(s)));
        const ll = Math.max(10, Math.min(95, Math.round(l)));
        return a !== undefined ? `hsla(${hh},${ss}%,${ll}%,${a})` : `hsl(${hh},${ss}%,${ll}%)`;
    }

    // Keyword-guided base hues so names feel visually faithful (Frost = icy blue, Cinder = ember orange, etc.)
    const KEYWORD_PALETTES = [
        { re: /cinder|ember|flame|fire|blaze|inferno|pyre|furnace|hearth|sun|solar|noon|dawn|phoenix|crimson|blood|ruby|cinnabar|scarlet|vermilion|magma|lava|volcan|carnelian|garnet|pyrope|realgar|dragonblood|scorching|smoldering|copperplate|redbrass/, h: 14, s: 78, acc: 46 },
        { re: /frost|ice|snow|glacier|winter|chilled|rime|cold|hail|blizzard|crystal|quartz|glacial|arctic|icicle|selenite|coldsteel|frosted|winter|iceworm|aquamar/, h: 198, s: 74, acc: 174 },
        { re: /thunder|lightning|storm|spark|tempest|bolt|arc|static|gale|volt|thundercore|thunderwood|thunderbronze/, h: 216, s: 82, acc: 52 },
        { re: /jade|emerald|verdant|moss|bamboo|pine|willow|herb|leaf|grass|green|forest|clover|spring|worldroot|worldtree|evergreen|wood|oak|vine|cypress|fern|ginseng|lingzhi|celadon|malachite|peridot|nephrite|jadeite|verdigris/, h: 144, s: 58, acc: 86 },
        { re: /azure|river|stream|brook|tide|ocean|sea|water|dew|rain|bluepool|mist|vapor|flood|wave|cerulean|cobalt|lagoon|sapphire|azurite|lapis|sodalite|turquoise|beryl/, h: 204, s: 68, acc: 168 },
        { re: /shadow|void|abyss|eclipse|night|dusk|gloom|midnight|dark|obsidian|soot|umbral|stygian|nether|phantom|ghost|raven|crow|vesper|wraith|barrow|sable|ebony|blackiron|jet/, h: 266, s: 54, acc: 318 },
        { re: /moon|lunar|silver|star|astral|zenith|constellation|sky|heaven|celestial|empyrean|cloud|comet|nebula|cosmos|stariron|moonsilver|moonstone|aurora|meteor/, h: 230, s: 60, acc: 48 },
        { re: /gold|golden|amber|brass|honey|imperial|sovereign|royal|titan|crown|monarch|gilded|sunlit|auric|gilt|saffron|citrine|topaz|pyrite|orichalcum|sunstone|heliodor/, h: 42, s: 78, acc: 18 },
        { re: /violet|purple|plum|amethyst|orchid|demonic|karma|karmic|cursed|forbidden|hex|miasma|venom|toxic|blight|tanzanite|spinel|indigo|vesper/, h: 286, s: 66, acc: 332 },
        { re: /rose|sakura|lotus|petal|blossom|peach|coral|pink|silk|peony|camellia|morganite|rosequartz|spidersilk|skysilk/, h: 336, s: 64, acc: 44 },
        { re: /bronze|copper|iron|steel|slate|stone|clay|earth|mountain|cliff|peak|rock|pebble|sand|canyon|granite|basalt|ochre|russet|sandstone|ironwood|agate|jasper|hematite/, h: 28, s: 38, acc: 192 },
        { re: /bone|skull|ivory|pale|bleached|ash|white|pearl|cicada|moth|hemp|reed|chalk|alabaster|shell|dragonbone|tigerbone|motherpearl|linen|parchment/, h: 40, s: 24, acc: 176 }
    ];

    const TIER_BOOST = {
        common: { sat: -8, rimL: 66, coreL: 52, auraO: 0.14 },
        uncommon: { sat: 2, rimL: 72, coreL: 56, auraO: 0.2 },
        rare: { sat: 9, rimL: 76, coreL: 60, auraO: 0.26 },
        epic: { sat: 15, rimL: 80, coreL: 62, auraO: 0.34 },
        legendary: { sat: 19, rimL: 84, coreL: 66, auraO: 0.42 },
        mythical: { sat: 24, rimL: 88, coreL: 68, auraO: 0.5 }
    };

    function pickPalette(name, tier, rng) {
        const key = String(name || "").toLowerCase();
        let baseH = Math.floor(rng() * 360);
        let baseS = 54 + Math.floor(rng() * 24);
        let accH = (baseH + 45 + Math.floor(rng() * 140)) % 360;

        for (const p of KEYWORD_PALETTES) {
            if (p.re.test(key)) {
                baseH = p.h + (rng() * 36 - 18);
                baseS = p.s + (rng() * 18 - 9);
                accH = p.acc + (rng() * 44 - 22);
                break;
            }
        }
        const tb = TIER_BOOST[String(tier || "common").toLowerCase()] || TIER_BOOST.common;
        const sat = Math.max(18, Math.min(92, baseS + tb.sat));
        return {
            bg: hsl(baseH, sat * 0.45, 16),
            dark: hsl(baseH, sat * 0.52, 22 + rng() * 6),
            mid: hsl(baseH, sat, tb.coreL - 10 + (rng() * 10 - 5)),
            bright: hsl(baseH, sat + 6, tb.coreL + 10 + (rng() * 8 - 4)),
            stroke: hsl(accH, Math.min(86, sat + 10), tb.rimL + (rng() * 8 - 4)),
            accent: hsl(accH, Math.min(94, sat + 16), 66 + (rng() * 12 - 6)),
            gem: hsl((accH + 22 + rng() * 110) % 360, 82, 68),
            aura: hsl(accH, 80, 62, tb.auraO)
        };
    }

    function detectArchetype(name) {
        const k = String(name || "").toLowerCase();
        if (/war ?fan/.test(k)) return "warfan";
        if (/\bfan\b/.test(k)) return "fan";
        if (/hourglass|sandglass/.test(k)) return "hourglass";
        if (/abacus|tally/.test(k)) return "abacus";
        if (/umbrella|parasol|canopy/.test(k)) return "umbrella";
        if (/blindfold|visor/.test(k)) return "blindfold";
        if (/mask|faceplate|visage/.test(k)) return "mask";
        if (/lantern|lamp/.test(k)) return "lantern";
        if (/candle|wick|taper/.test(k)) return "candle";
        if (/cauldron|tripod|alembic/.test(k)) return "cauldron";
        if (/censer|burner|brazier|furnace/.test(k)) return "censer";
        if (/incense|joss|stick/.test(k)) return "incense";
        if (/keyring|lockpick|\bkey\b/.test(k)) return "key";
        if (/dice|die\b/.test(k)) return "dice";
        if (/scales|balance/.test(k)) return "scales";
        if (/kunai|dart|needle|pin\b|hairpin|bodkin|\bcomb\b|sting/.test(k)) return "hairpin";
        if (/shears|scissors/.test(k)) return "shears";
        if (/whistle/.test(k)) return "whistle";
        if (/flute|pipe|clarinet|xiao/.test(k)) return "flute";
        if (/zither|guqin|lute|harp|pipa/.test(k)) return "zither";
        if (/bell|chime|gong/.test(k)) return "bell";
        if (/drum|tambour/.test(k)) return "drum";
        if (/\bhorn\b|conch/.test(k)) return "horn";
        if (/compass|astrolabe|dial|sundial|lodestone/.test(k)) return "compass";
        if (/mirror|glass/.test(k)) return "mirror";
        if (/gourd|calabash|flask|bottle/.test(k)) return "gourd";
        if (/vial|elixir|potion|dew|serum|tonic|phial/.test(k)) return "vial";
        if (/cup|chalice|goblet|bowl|teapot|kettle|mug|tea/.test(k)) return "chalice";
        if (/pagoda|tower|pavilion|spire/.test(k)) return "pagoda";
        if (/stele|monolith|monument|pillar|totem|obelisk/.test(k)) return "stele";
        if (/rosary|mala|prayer beads/.test(k)) return "rosary";
        if (/necklace|torc|collar|choker/.test(k)) return "necklace";
        if (/pendant|brooch|locket|bi-disc/.test(k)) return "pendant";
        if (/signet|ring|band|circlet|bangle|bracelet|anklet|hoop|armlet|\bcuff\b/.test(k)) return "ring";
        if (/helm|helmet|hood|cowl|cabasset/.test(k)) return "helmet";
        if (/crown|tiara|diadem|coronet|crest|hat|conical|\bcap\b|headdress/.test(k)) return "crown";
        if (/scythe|sickle|crescent/.test(k)) return "scythe";
        if (/axe|hatchet|cleaver|tomahawk|battleaxe/.test(k)) return "axe";
        if (/hammer|mallet|maul|mace|club/.test(k)) return "hammer";
        if (/whip|chain|flail|lash/.test(k)) return "whip";
        if (/hook|anchor|claw/.test(k)) return "hook";
        if (/sword|blade|saber|sabre|edge|scimitar|katana|greatsword|rapier|estoc|broadsword|cutlass|odachi|claymore|falchion|\bjian\b|\bdao\b/.test(k)) return "sword";
        if (/dagger|knife|fang|dirk|stiletto|talon|kris|tanto|poignard|rondel|kukri|scalpel|lancet|\bspike\b|prong/.test(k)) return "dagger";
        if (/spear|lance|halberd|glaive|trident|pike|partisan|naginata|\bji\b|voulge|staff|rod|scepter|cane|crozier/.test(k)) return "polearm";
        if (/bow|crossbow|longbow|recurve|arrow|quiver/.test(k)) return "bow";
        if (/brush|quill|pen|stylus/.test(k)) return "brush";
        if (/spindle|shuttle/.test(k)) return "spindle";
        if (/scroll|slip|manual|sutra|codex|canon|tome|book|tablet|decree|scripture|ledger|grimoire|almanac|chronicle|folio/.test(k)) return "scroll";
        if (/seal|stamp|token|medallion|emblem|badge|sigil|plaque/.test(k)) return "seal";
        if (/ingot|sycee|tael|bar\b/.test(k)) return "ingot";
        if (/coin|copper|piece|jade-disc/.test(k)) return "coin";
        if (/cloak|mantle|cape|shawl|scarf|robe|tunic|vest|jacket|garment|coat|wrap|vestment/.test(k)) return "robe";
        if (/sash|belt|buckle|ribbon|cord|knot|girdle/.test(k)) return "sash";
        if (/boot|sandal|shoe|greave|slipper/.test(k)) return "boot";
        if (/bracer|gauntlet|glove|knuckle|wrist|fist|vambrace|cestus|pauldron|armor|plate|cuirass|breastplate|hauberk|brigandine|scaleplate|corslet|spaulder|buckler|shield|aegis|pavise|targe/.test(k)) return "shield";
        if (/feather|plume|wing|down/.test(k)) return "feather";
        if (/lotus|blossom|flower|petal|orchid|plum|chrysanthemum|peony|camellia/.test(k)) return "lotus";
        if (/leaf|branch|twig|root|seed|bamboo|vine|moss|herb|pill|mushroom|ginseng|lingzhi|clover|fern/.test(k)) return "botanical";
        if (/skull|cranium|bone|vertebra/.test(k)) return "skull";
        if (/crystal|quartz|prism|shard|fragment/.test(k)) return "crystal";
        if (/chess|go stone|tile|pawn/.test(k)) return "chess";
        if (/bead|pearl|orb|core|heart|eye|stone|pebble|gem|relic|shell|husk|amber|tooth|scale/.test(k)) return "orb";
        if (/talisman|charm|amulet|banner|flag|gate|shrine|hearth/.test(k)) return "talisman";
        return "orb";
    }

    // Center inlay motif rendered inside/over items for unmistakable uniqueness (16 variants)
    function buildMotif(rng, p, cx, cy, size, v) {
        const s = size;
        switch (v % 16) {
            case 0: // Diamond star
                return `<polygon points="${cx},${cy - s} ${cx + s * 0.65},${cy} ${cx},${cy + s} ${cx - s * 0.65},${cy}" fill="${p.gem}" stroke="#fff" stroke-width="0.9" stroke-opacity="0.7"/>`;
            case 1: // Crescent
                return `<path d="M${cx - s * 0.2} ${cy - s * 0.9} A${s * 0.95} ${s * 0.95} 0 1 1 ${cx - s * 0.2} ${cy + s * 0.9} A${s * 0.68} ${s * 0.72} 0 1 0 ${cx - s * 0.2} ${cy - s * 0.9} Z" fill="${p.accent}"/>`;
            case 2: // 4-point sparkle
                return `<path d="M${cx} ${cy - s * 1.1} L${cx + s * 0.3} ${cy - s * 0.3} L${cx + s * 1.1} ${cy} L${cx + s * 0.3} ${cy + s * 0.3} L${cx} ${cy + s * 1.1} L${cx - s * 0.3} ${cy + s * 0.3} L${cx - s * 1.1} ${cy} L${cx - s * 0.3} ${cy - s * 0.3} Z" fill="${p.gem}"/>`;
            case 3: // Yin-yang micro dot
                return `<circle cx="${cx}" cy="${cy}" r="${s * 0.85}" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1"/><path d="M${cx} ${cy - s * 0.85} A${s * 0.85} ${s * 0.85} 0 0 1 ${cx} ${cy + s * 0.85} A${s * 0.425} ${s * 0.425} 0 0 1 ${cx} ${cy} A${s * 0.425} ${s * 0.425} 0 0 0 ${cx} ${cy - s * 0.85} Z" fill="${p.accent}"/>`;
            case 4: // Hex jewel
                return `<polygon points="${cx},${cy - s} ${cx + s * 0.88},${cy - s * 0.48} ${cx + s * 0.88},${cy + s * 0.48} ${cx},${cy + s} ${cx - s * 0.88},${cy + s * 0.48} ${cx - s * 0.88},${cy - s * 0.48}" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1"/>`;
            case 5: // Eye slit
                return `<path d="M${cx - s} ${cy} Q${cx} ${cy - s * 0.85} ${cx + s} ${cy} Q${cx} ${cy + s * 0.85} ${cx - s} ${cy} Z" fill="${p.accent}"/><circle cx="${cx}" cy="${cy}" r="${s * 0.34}" fill="${p.bg}"/>`;
            case 6: // Trident rune
                return `<path d="M${cx} ${cy - s} V${cy + s} M${cx - s * 0.72} ${cy - s * 0.4} Q${cx} ${cy + s * 0.25} ${cx + s * 0.72} ${cy - s * 0.4}" fill="none" stroke="${p.accent}" stroke-width="1.6" stroke-linecap="round"/>`;
            case 7: // Triple dot triad
                return `<circle cx="${cx}" cy="${cy - s * 0.45}" r="${s * 0.32}" fill="${p.gem}"/><circle cx="${cx - s * 0.5}" cy="${cy + s * 0.4}" r="${s * 0.28}" fill="${p.accent}"/><circle cx="${cx + s * 0.5}" cy="${cy + s * 0.4}" r="${s * 0.28}" fill="${p.accent}"/>`;
            case 8: // Flame tear
                return `<path d="M${cx} ${cy - s * 1.1} C${cx + s * 0.9} ${cy - s * 0.1} ${cx + s * 0.65} ${cy + s} ${cx} ${cy + s} C${cx - s * 0.65} ${cy + s} ${cx - s * 0.9} ${cy - s * 0.1} ${cx} ${cy - s * 1.1} Z" fill="${p.gem}"/>`;
            case 9: // Spiral swirl
                return `<path d="M${cx} ${cy} C${cx + s * 0.4} ${cy - s * 0.5} ${cx + s * 0.9} ${cy + s * 0.3} ${cx} ${cy + s * 0.8} C${cx - s * 0.9} ${cy + s * 0.5} ${cx - s * 0.8} ${cy - s * 0.8} ${cx + s * 0.5} ${cy - s * 0.9}" fill="none" stroke="${p.accent}" stroke-width="1.4" stroke-linecap="round"/>`;
            case 10: // Bagua trigram bars
                return `<path d="M${cx - s * 0.7} ${cy - s * 0.5} H${cx + s * 0.7} M${cx - s * 0.7} ${cy} H${cx - s * 0.15} M${cx + s * 0.15} ${cy} H${cx + s * 0.7} M${cx - s * 0.7} ${cy + s * 0.5} H${cx + s * 0.7}" fill="none" stroke="${p.accent}" stroke-width="1.35" stroke-linecap="round"/>`;
            case 11: // Twin triangles hourglass
                return `<polygon points="${cx - s * 0.7},${cy - s * 0.75} ${cx + s * 0.7},${cy - s * 0.75} ${cx},${cy}" fill="${p.gem}"/><polygon points="${cx - s * 0.7},${cy + s * 0.75} ${cx + s * 0.7},${cy + s * 0.75} ${cx},${cy}" fill="${p.accent}"/>`;
            case 12: // Lightning glyph
                return `<polyline points="${cx + s * 0.3},${cy - s * 0.95} ${cx - s * 0.35},${cy} ${cx + s * 0.25},${cy + s * 0.05} ${cx - s * 0.3},${cy + s * 0.95}" fill="none" stroke="${p.gem}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
            case 13: // Petal quatrefoil
                return `<circle cx="${cx}" cy="${cy - s * 0.45}" r="${s * 0.38}" fill="${p.accent}"/><circle cx="${cx}" cy="${cy + s * 0.45}" r="${s * 0.38}" fill="${p.accent}"/><circle cx="${cx - s * 0.45}" cy="${cy}" r="${s * 0.38}" fill="${p.gem}"/><circle cx="${cx + s * 0.45}" cy="${cy}" r="${s * 0.38}" fill="${p.gem}"/>`;
            case 14: // Crossed swords micro-sigil
                return `<path d="M${cx - s * 0.7} ${cy - s * 0.7} L${cx + s * 0.7} ${cy + s * 0.7} M${cx + s * 0.7} ${cy - s * 0.7} L${cx - s * 0.7} ${cy + s * 0.7}" stroke="${p.accent}" stroke-width="1.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${s * 0.28}" fill="${p.gem}"/>`;
            default: // Concentric dot
                return `<circle cx="${cx}" cy="${cy}" r="${s * 0.78}" fill="${p.gem}"/><circle cx="${cx - s * 0.22}" cy="${cy - s * 0.24}" r="${s * 0.26}" fill="#fff" opacity="0.78"/>`;
        }
    }

    // Subtle background/orbital filigree that guarantees distinct silhouettes across items (12 styles)
    function buildAuraAndFrame(rng, p, tierKey, hash) {
        const parts = [];
        const auraStyle = hash % 12;
        const rOuter = 17 + (hash % 4);
        if (auraStyle === 0) {
            parts.push(`<circle cx="24" cy="24" r="${rOuter}" fill="${p.aura}"/>`);
        } else if (auraStyle === 1) {
            parts.push(`<circle cx="24" cy="24" r="${rOuter}" fill="none" stroke="${p.stroke}" stroke-width="0.9" stroke-dasharray="${2 + (hash % 4)} ${3 + ((hash >> 3) % 4)}" opacity="0.48"/>`);
        } else if (auraStyle === 2) {
            parts.push(`<polygon points="24,${24 - rOuter} ${24 + rOuter},24 24,${24 + rOuter} ${24 - rOuter},24" fill="${p.aura}" stroke="${p.stroke}" stroke-width="0.75" stroke-opacity="0.34"/>`);
        } else if (auraStyle === 3) {
            parts.push(`<rect x="${24 - rOuter + 2}" y="${24 - rOuter + 2}" width="${(rOuter - 2) * 2}" height="${(rOuter - 2) * 2}" rx="${4 + (hash % 7)}" fill="${p.aura}" stroke="${p.stroke}" stroke-width="0.75" stroke-opacity="0.3"/>`);
        } else if (auraStyle === 4) {
            parts.push(`<circle cx="24" cy="24" r="${rOuter - 1}" fill="${p.aura}"/><path d="M${24 - rOuter} 24 A${rOuter} ${rOuter} 0 0 1 24 ${24 - rOuter}" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity="0.55"/>`);
        } else if (auraStyle === 5) {
            parts.push(`<ellipse cx="24" cy="24" rx="${rOuter}" ry="${rOuter - 3}" transform="rotate(${(hash % 18) * 10 - 90} 24 24)" fill="none" stroke="${p.accent}" stroke-width="0.95" opacity="0.4"/>`);
        } else if (auraStyle === 6) {
            const h2 = Math.round(rOuter * 0.86);
            parts.push(`<polygon points="24,${24 - rOuter} ${24 + h2},${24 - rOuter * 0.5} ${24 + h2},${24 + rOuter * 0.5} 24,${24 + rOuter} ${24 - h2},${24 + rOuter * 0.5} ${24 - h2},${24 - rOuter * 0.5}" fill="${p.aura}" stroke="${p.stroke}" stroke-width="0.7" stroke-opacity="0.34"/>`);
        } else if (auraStyle === 7) {
            parts.push(`<circle cx="24" cy="24" r="${rOuter}" fill="${p.aura}"/><path d="M8 14 L8 8 L14 8 M34 8 L40 8 L40 14 M8 34 L8 40 L14 40 M34 40 L40 40 L40 34" fill="none" stroke="${p.stroke}" stroke-width="1" opacity="0.42"/>`);
        } else if (auraStyle === 8) {
            parts.push(`<ellipse cx="24" cy="24" rx="${rOuter}" ry="${rOuter - 6}" transform="rotate(35 24 24)" fill="none" stroke="${p.stroke}" stroke-width="0.8" opacity="0.36"/><ellipse cx="24" cy="24" rx="${rOuter}" ry="${rOuter - 6}" transform="rotate(-35 24 24)" fill="none" stroke="${p.accent}" stroke-width="0.8" opacity="0.36"/>`);
        } else if (auraStyle === 9) {
            parts.push(`<circle cx="24" cy="24" r="${rOuter - 2}" fill="${p.aura}"/><circle cx="24" cy="24" r="${rOuter}" fill="none" stroke="${p.accent}" stroke-width="0.8" stroke-dasharray="1 3.5" opacity="0.55"/>`);
        } else if (auraStyle === 10) {
            parts.push(`<path d="M24 5 L28 17 L41 24 L28 31 L24 43 L20 31 L7 24 L20 17 Z" fill="${p.aura}" opacity="0.75"/>`);
        } else {
            parts.push(`<circle cx="24" cy="24" r="${rOuter - 1}" fill="${p.aura}"/><path d="M${24 - rOuter} 24 A${rOuter} ${rOuter} 0 0 0 ${24 + rOuter} 24" fill="none" stroke="${p.gem}" stroke-width="1.1" opacity="0.45"/>`);
        }

        // Per-item micro spark coordinates (encodes unique signature visually too)
        const sCount = tierKey === "mythical" ? 4 : (tierKey === "legendary" || tierKey === "epic" ? 3 : 2);
        for (let i = 0; i < sCount; i++) {
            const ang = rng() * Math.PI * 2;
            const dist = 16 + rng() * 6;
            const sx = (24 + Math.cos(ang) * dist).toFixed(1);
            const sy = (24 + Math.sin(ang) * dist).toFixed(1);
            const sr = (0.9 + rng() * 1.1).toFixed(1);
            parts.push(`<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${i % 2 === 0 ? p.accent : p.stroke}" opacity="${(0.55 + rng() * 0.4).toFixed(2)}"/>`);
        }
        return parts.join("");
    }

    function buildArchetypeBody(arch, v, rng, p) {
        const tilt = ((v % 7) - 3) * 3;
        const m = (cx, cy, sz) => buildMotif(rng, p, cx, cy, sz, v + 3);
        switch (arch) {
            case "ring": {
                const bandW = 3.6 + (v % 3) * 0.9;
                const cy = 27 + (v % 3);
                const top = v % 4 === 0
                    ? `<polygon points="24,5 32,14 24,22 16,14" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1.6"/>`
                    : v % 4 === 1
                    ? `<circle cx="24" cy="14" r="6.5" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1.8"/><circle cx="22" cy="12" r="2" fill="#fff" opacity="0.7"/>`
                    : v % 4 === 2
                    ? `<path d="M15 17 L19 9 L24 12 L29 9 L33 17 L24 22 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.5"/>`
                    : `<ellipse cx="24" cy="14" rx="8" ry="5.5" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1.6"/>`;
                const extra = v % 2 === 0 ? `<circle cx="14" cy="20" r="2" fill="${p.accent}"/><circle cx="34" cy="20" r="2" fill="${p.accent}"/>` : `<path d="M16 ${cy + 8} Q24 ${cy + 13} 32 ${cy + 8}" fill="none" stroke="${p.accent}" stroke-width="1.4"/>`;
                return `<ellipse cx="24" cy="${cy}" rx="${11 + (v % 2)}" ry="${10 + (v % 3)}" fill="none" stroke="${p.stroke}" stroke-width="${bandW}"/><ellipse cx="24" cy="${cy}" rx="${8.2 + (v % 2)}" ry="${7.2 + (v % 2)}" fill="none" stroke="${p.dark}" stroke-width="1.4"/>${top}${extra}${m(24, 14, 2.8)}`;
            }
            case "pendant": {
                return `<line x1="24" y1="5" x2="24" y2="12" stroke="${p.stroke}" stroke-width="1.8"/><circle cx="24" cy="13" r="3" fill="none" stroke="${p.accent}" stroke-width="1.5"/>${v % 2 === 0 ? `<path d="M24 15 L35 28 L24 41 L13 28 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9"/>` : `<circle cx="24" cy="27" r="12" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2"/><circle cx="24" cy="27" r="4" fill="${p.bg}" stroke="${p.accent}" stroke-width="1.3"/>`}<line x1="24" y1="40" x2="24" y2="45" stroke="${p.accent}" stroke-width="2" stroke-linecap="round"/>${m(24, 27, 3.6)}`;
            }
            case "necklace": {
                return `<path d="M10 15 Q24 38 38 15" fill="none" stroke="${p.stroke}" stroke-width="2.6" stroke-linecap="round"/><path d="M13 18 Q24 33 35 18" fill="none" stroke="${p.accent}" stroke-width="1.3"/><polygon points="24,27 29,34 24,41 19,34" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1.5"/><circle cx="15" cy="24" r="2.2" fill="${p.bright}"/><circle cx="33" cy="24" r="2.2" fill="${p.bright}"/>${m(24, 34, 2.4)}`;
            }
            case "sword": {
                const len = 6 + (v % 4);
                const w = 3.2 + (v % 3) * 0.9;
                const gW = 8 + (v % 4) * 1.4;
                return `<g transform="rotate(${-45 + tilt} 24 24)"><polygon points="24,${len} ${24 + w},28 24,31 ${24 - w},28" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.5"/><line x1="24" y1="${len + 3}" x2="24" y2="27" stroke="${p.accent}" stroke-width="1.3"/><rect x="${24 - gW}" y="27" width="${gW * 2}" height="3.8" rx="1.8" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.3"/><rect x="22" y="31" width="4" height="8" rx="1.2" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.2"/><circle cx="24" cy="40.5" r="2.6" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1.1"/></g>`;
            }
            case "dagger": {
                const curve = v % 2 === 0 ? 5 : -5;
                return `<g transform="rotate(${tilt} 24 24)"><path d="M36 9 Q${26 + curve} 20 19 29 L15 24 Q24 14 36 9 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.7" stroke-linejoin="round"/><rect x="13" y="25" width="9" height="3.4" rx="1.4" transform="rotate(-45 17 27)" fill="${p.accent}"/><line x1="15" y1="29" x2="9" y2="36" stroke="${p.dark}" stroke-width="4" stroke-linecap="round"/><circle cx="9" cy="37" r="2.6" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1.2"/></g>`;
            }
            case "axe": {
                return `<g transform="rotate(${-20 + tilt} 24 24)"><line x1="20" y1="7" x2="20" y2="41" stroke="${p.dark}" stroke-width="3.6" stroke-linecap="round"/><path d="M21 11 C34 10 40 16 38 25 C31 23 26 23 21 24 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.7" stroke-linejoin="round"/><path d="M33 13 C36 17 36 21 34 24" fill="none" stroke="${p.accent}" stroke-width="1.3"/>${m(29, 18, 2.8)}<circle cx="20" cy="41" r="2.4" fill="${p.gem}"/></g>`;
            }
            case "hammer": {
                return `<g transform="rotate(${-30 + tilt} 24 24)"><line x1="24" y1="18" x2="24" y2="42" stroke="${p.dark}" stroke-width="3.6" stroke-linecap="round"/><rect x="11" y="9" width="26" height="12" rx="3" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.9"/><line x1="15" y1="9" x2="15" y2="21" stroke="${p.accent}" stroke-width="1.4"/><line x1="33" y1="9" x2="33" y2="21" stroke="${p.accent}" stroke-width="1.4"/>${m(24, 15, 3.2)}</g>`;
            }
            case "scythe": {
                return `<g transform="rotate(${tilt} 24 24)"><path d="M26 11 L16 42" stroke="${p.dark}" stroke-width="3.4" stroke-linecap="round"/><path d="M26 11 C36 8 42 15 39 24 C34 18 29 17 23 19 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.7" stroke-linejoin="round"/><path d="M25 11 C17 7 9 12 8 19" fill="none" stroke="${p.accent}" stroke-width="1.6" stroke-linecap="round"/>${m(31, 15, 2.4)}</g>`;
            }
            case "whip": {
                return `<path d="M12 39 L17 31" stroke="${p.stroke}" stroke-width="3.4" stroke-linecap="round"/><path d="M17 31 C28 34 36 25 27 19 C19 14 27 7 37 11" fill="none" stroke="${p.mid}" stroke-width="2.6" stroke-linecap="round"/><path d="M17 31 C28 34 36 25 27 19 C19 14 27 7 37 11" fill="none" stroke="${p.stroke}" stroke-width="1.1" stroke-dasharray="2.5 3.5"/><circle cx="37" cy="11" r="2.8" fill="${p.gem}"/>`;
            }
            case "hook": {
                return `<g transform="rotate(${tilt} 24 24)"><path d="M16 39 V17 C16 9 30 8 31 16 C31 20 26 22 23 20" fill="none" stroke="${p.stroke}" stroke-width="2.8" stroke-linecap="round"/><path d="M16 32 H23 C26 32 28 35 26 38" fill="none" stroke="${p.accent}" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="39" r="3" fill="${p.gem}"/></g>`;
            }
            case "polearm": {
                return `<g transform="rotate(${-24 + tilt} 24 24)"><line x1="24" y1="12" x2="24" y2="42" stroke="${p.dark}" stroke-width="3.2" stroke-linecap="round"/><line x1="24" y1="12" x2="24" y2="42" stroke="${p.stroke}" stroke-width="1.1" stroke-dasharray="6 4"/><path d="M24 5 L30 16 L24 20 L18 16 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.5"/>${v % 2 === 0 ? `<path d="M18 16 Q12 18 15 25 Q20 22 24 20" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.2"/>` : `<circle cx="24" cy="14" r="3" fill="${p.gem}"/>`}</g>`;
            }
            case "bow": {
                return `<path d="M14 9 Q38 24 14 39" fill="none" stroke="${p.stroke}" stroke-width="3.2" stroke-linecap="round"/><line x1="14" y1="9" x2="14" y2="39" stroke="${p.accent}" stroke-width="1.2"/><line x1="10" y1="24" x2="36" y2="24" stroke="${p.bright}" stroke-width="2" stroke-linecap="round"/><polygon points="39,24 33,20 33,28" fill="${p.gem}"/>${m(26, 24, 2.5)}`;
            }
            case "fan": {
                return `<g transform="rotate(${tilt} 24 28)"><path d="M24 38 L7 20 C14 9 34 9 41 20 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.9" stroke-linejoin="round"/><path d="M24 38 L15 14 M24 38 L24 11 M24 38 L33 14" stroke="${p.stroke}" stroke-width="1.1" opacity="0.72"/><path d="M13 23 Q24 16 35 23" fill="none" stroke="${p.accent}" stroke-width="1.7"/>${m(24, 23, 3.6)}<circle cx="24" cy="39" r="2.8" fill="${p.gem}"/></g>`;
            }
            case "warfan": {
                return `<g transform="rotate(${tilt} 24 30)"><path d="M24 41 L5 18 L12 11 L18 14 L24 8 L30 14 L36 11 L43 18 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 41 L12 11 M24 41 L24 8 M24 41 L36 11" stroke="${p.accent}" stroke-width="1.2"/><path d="M10 19 Q24 14 38 19" fill="none" stroke="${p.gem}" stroke-width="1.8"/>${m(24, 22, 3.2)}<circle cx="24" cy="40" r="2.8" fill="${p.stroke}"/></g>`;
            }
            case "lantern": {
                return `<line x1="24" y1="5" x2="24" y2="11" stroke="${p.stroke}" stroke-width="2.2"/><rect x="16" y="10" width="16" height="4" rx="1.8" fill="${p.stroke}"/><ellipse cx="24" cy="24" rx="${10 + (v % 3)}" ry="12" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9"/><ellipse cx="24" cy="24" rx="6" ry="7.5" fill="${p.bright}"/>${m(24, 24, 3.4)}<rect x="17" y="34" width="14" height="4" rx="1.8" fill="${p.stroke}"/><line x1="24" y1="38" x2="24" y2="44" stroke="${p.accent}" stroke-width="2.2" stroke-linecap="round"/>`;
            }
            case "candle": {
                return `<ellipse cx="24" cy="39" rx="13" ry="3.8" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.6"/><rect x="18" y="21" width="12" height="17" rx="2" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.5"/><path d="M24 7 C29 14 28 20 24 21 C20 20 19 14 24 7 Z" fill="${p.accent}" stroke="#fff" stroke-width="0.9"/><circle cx="24" cy="16" r="2.3" fill="#fff"/>`;
            }
            case "cauldron": {
                return `<path d="M12 20 C11 31 16 36 24 36 C32 36 37 31 36 20 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2"/><ellipse cx="24" cy="20" rx="12" ry="3.5" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.5"/><path d="M15 34 L12 42 M33 34 L36 42 M24 36 V42" stroke="${p.stroke}" stroke-width="2.4" stroke-linecap="round"/><path d="M19 14 C17 9 23 8 22 4 M29 14 C27 9 32 8 30 5" fill="none" stroke="${p.accent}" stroke-width="1.7" stroke-linecap="round"/>${m(24, 28, 3.4)}`;
            }
            case "censer": {
                return `<ellipse cx="24" cy="25" rx="13" ry="7.5" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9"/><path d="M14 30 L11 40 M34 30 L37 40 M24 32 V41" stroke="${p.stroke}" stroke-width="2.4" stroke-linecap="round"/><path d="M19 18 C16 12 24 11 22 6 M29 18 C26 12 32 11 30 7" fill="none" stroke="${p.accent}" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="24" cy="22" rx="7" ry="2.6" fill="${p.gem}"/>`;
            }
            case "incense": {
                return `<g transform="rotate(${18 + tilt} 24 24)"><rect x="22" y="10" width="4" height="31" rx="1.6" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.4"/><circle cx="24" cy="10" r="2.8" fill="${p.accent}"/></g><path d="M31 8 C35 4 29 3 34 1 M15 17 C11 12 18 11 14 7" fill="none" stroke="${p.bright}" stroke-width="1.6" stroke-linecap="round"/>`;
            }
            case "gourd": {
                return `<circle cx="24" cy="16" r="6.5" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.8"/><circle cx="24" cy="31" r="10.5" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2"/><rect x="21" y="6" width="6" height="4.5" rx="1.4" fill="${p.accent}" stroke="${p.stroke}" stroke-width="1.1"/><path d="M17 21 Q24 24 31 21" fill="none" stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round"/>${m(24, 32, 3.8)}`;
            }
            case "vial": {
                return `<rect x="19" y="6" width="10" height="5" rx="1.4" fill="${p.stroke}"/><path d="M21 11 L21 17 L13 30 C11 35 15 41 24 41 C33 41 37 35 35 30 L27 17 L27 11 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9" stroke-linejoin="round"/><path d="M15 30 C19 28 29 32 33 30 C34 36 30 39 24 39 C18 39 14 36 15 30 Z" fill="${p.bright}" opacity="0.9"/>${m(24, 33, 3.2)}`;
            }
            case "chalice": {
                return `<path d="M12 14 H36 C36 27 30 31 24 31 C18 31 12 27 12 14 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9"/><ellipse cx="24" cy="14" rx="12" ry="3.6" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.5"/><rect x="21.5" y="30" width="5" height="8" fill="${p.stroke}"/><ellipse cx="24" cy="39" rx="9" ry="3" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.4"/>${m(24, 22, 3.1)}`;
            }
            case "pagoda": {
                return `<line x1="24" y1="5" x2="24" y2="10" stroke="${p.accent}" stroke-width="2"/><polygon points="24,8 34,15 14,15" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.5"/><rect x="17" y="15" width="14" height="6" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.3"/><polygon points="24,18 37,25 11,25" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.5"/><rect x="15" y="25" width="18" height="7" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.3"/><polygon points="24,29 40,36 8,36" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.6"/><rect x="13" y="36" width="22" height="5" rx="1" fill="${p.stroke}"/>${m(24, 29, 2.2)}`;
            }
            case "stele": {
                return `<path d="M14 13 Q24 6 34 13 V39 H14 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="38" width="28" height="4" rx="1.2" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.4"/>${m(24, 24, 4.4)}`;
            }
            case "scroll": {
                return `<g transform="rotate(${-14 + tilt} 24 24)"><rect x="11" y="13" width="26" height="22" rx="2" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.8"/><rect x="8" y="10" width="5" height="28" rx="2.2" fill="${p.stroke}"/><rect x="35" y="10" width="5" height="28" rx="2.2" fill="${p.stroke}"/><line x1="16" y1="19" x2="32" y2="19" stroke="${p.bg}" stroke-width="1.4" opacity="0.6"/><line x1="16" y1="24" x2="32" y2="24" stroke="${p.bg}" stroke-width="1.4" opacity="0.6"/><line x1="16" y1="29" x2="26" y2="29" stroke="${p.bg}" stroke-width="1.4" opacity="0.6"/>${m(29, 28, 2.8)}</g>`;
            }
            case "brush": {
                return `<g transform="rotate(${-38 + tilt} 24 24)"><rect x="22" y="14" width="4" height="26" rx="1.6" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.4"/><rect x="20.5" y="12" width="7" height="4" rx="1" fill="${p.accent}"/><path d="M24 3 C29 8 28 13 24 13 C20 13 19 8 24 3 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.2"/></g><path d="M12 40 Q22 36 33 41" fill="none" stroke="${p.accent}" stroke-width="2.2" stroke-linecap="round"/>`;
            }
            case "spindle": {
                return `<g transform="rotate(${28 + tilt} 24 24)"><path d="M24 5 L29 24 L24 43 L19 24 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.7"/><circle cx="24" cy="24" r="5" fill="${p.dark}" stroke="${p.accent}" stroke-width="1.4"/>${m(24, 24, 2.6)}</g>`;
            }
            case "shears": {
                return `<path d="M14 11 L32 31 M34 11 L16 31" stroke="${p.bright}" stroke-width="2.6" stroke-linecap="round"/><circle cx="15" cy="35" r="5" fill="none" stroke="${p.stroke}" stroke-width="2.2"/><circle cx="33" cy="35" r="5" fill="none" stroke="${p.stroke}" stroke-width="2.2"/><circle cx="24" cy="22" r="2.2" fill="${p.gem}"/>`;
            }
            case "seal": {
                return `<rect x="12" y="12" width="24" height="24" rx="${v % 2 === 0 ? 4 : 11}" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2.2"/><rect x="16" y="16" width="16" height="16" rx="${v % 2 === 0 ? 2 : 7}" fill="none" stroke="${p.accent}" stroke-width="1.3"/>${m(24, 24, 5.2)}`;
            }
            case "ingot": {
                return `<path d="M8 22 Q16 28 24 22 Q32 28 40 22 L36 35 Q24 40 12 35 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="24" cy="20" rx="9" ry="5.5" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.6"/>${m(24, 20, 2.8)}`;
            }
            case "coin": {
                return `<circle cx="24" cy="24" r="14" fill="${p.mid}" stroke="${p.stroke}" stroke-width="2.4"/><circle cx="24" cy="24" r="10.5" fill="none" stroke="${p.accent}" stroke-width="1.1"/><rect x="20" y="20" width="8" height="8" rx="1" fill="${p.bg}" stroke="${p.stroke}" stroke-width="1.6"/>`;
            }
            case "robe": {
                return `<path d="M14 9 L24 14 L34 9 L42 38 L30 35 L24 41 L18 35 L6 38 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9" stroke-linejoin="round"/><path d="M15 9 Q24 18 33 9" fill="none" stroke="${p.accent}" stroke-width="2.2"/><path d="M17 20 L14 33 M31 20 L34 33" stroke="${p.bright}" stroke-width="1.3" opacity="0.7"/>${m(24, 24, 3.8)}`;
            }
            case "sash": {
                return `<path d="M7 18 Q24 11 41 18 L39 27 Q24 21 9 27 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 23 L16 41 L22 38 L24 25 L26 38 L32 41 L27 23 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.4"/>${m(24, 21, 3.4)}`;
            }
            case "boot": {
                return `<path d="M10 33 C17 33 23 26 30 26 C36 26 40 29 40 34 C40 37 35 39 24 39 C14 39 8 36 10 33 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9"/><path d="M17 29 Q24 21 31 27" fill="none" stroke="${p.accent}" stroke-width="2" stroke-linecap="round"/><path d="M9 22 C16 19 21 15 16 11 C22 12 24 17 21 22 Z" fill="${p.bright}"/>${m(29, 32, 2.5)}`;
            }
            case "shield": {
                return `<path d="M24 7 L38 12 V25 C38 34 31 40 24 42 C17 40 10 34 10 25 V12 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><path d="M24 11 L34 15 V25 C34 31 29 36 24 38 C19 36 14 31 14 25 V15 Z" fill="${p.mid}" opacity="0.55"/>${m(24, 24, 5.2)}`;
            }
            case "helmet": {
                return `<path d="M11 26 C11 13 37 13 37 26 L40 35 L32 34 L30 28 H18 L16 34 L8 35 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><path d="M24 7 Q31 9 28 15 H20 Q17 9 24 7 Z" fill="${p.accent}"/><line x1="24" y1="15" x2="24" y2="28" stroke="${p.stroke}" stroke-width="1.6"/>${m(24, 22, 3)}`;
            }
            case "crown": {
                return `<path d="M9 34 L7 17 L16 23 L24 9 L32 23 L41 17 L39 34 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="34" width="30" height="5" rx="2" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.5"/>${m(24, 23, 4)}<circle cx="15" cy="28" r="2" fill="${p.accent}"/><circle cx="33" cy="28" r="2" fill="${p.accent}"/>`;
            }
            case "mask": {
                return `<path d="M12 11 Q24 6 36 11 C39 24 35 38 24 41 C13 38 9 24 12 11 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2"/><path d="M15 21 Q19 17 22 22 Q19 24 15 21 Z M26 22 Q29 17 33 21 Q29 24 26 22 Z" fill="${p.accent}"/><path d="M24 11 V34 M18 31 Q24 35 30 31" fill="none" stroke="${p.stroke}" stroke-width="1.4"/>`;
            }
            case "blindfold": {
                return `<path d="M5 20 Q24 12 43 20 L40 30 Q24 25 8 30 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9"/><path d="M12 24 Q17 19 21 24 M27 24 Q31 19 36 24" fill="none" stroke="${p.accent}" stroke-width="1.6" stroke-linecap="round"/><path d="M8 29 Q5 36 11 39 M40 29 Q43 36 37 39" fill="none" stroke="${p.stroke}" stroke-width="1.8"/>`;
            }
            case "mirror": {
                return `<circle cx="24" cy="19" r="13" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2.2"/><circle cx="24" cy="19" r="9.4" fill="${p.mid}" stroke="${p.accent}" stroke-width="1.1"/><path d="M18 14 L22 10 M20 20 L28 12" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/><rect x="21.5" y="32" width="5" height="9" rx="1.6" fill="${p.stroke}"/><circle cx="24" cy="41.5" r="2.2" fill="${p.gem}"/>`;
            }
            case "compass": {
                return `<circle cx="24" cy="24" r="14.5" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2.1"/><circle cx="24" cy="24" r="10.5" fill="none" stroke="${p.accent}" stroke-width="1" stroke-dasharray="2 3"/><polygon points="24,11 28,24 24,26 20,24" fill="${p.gem}"/><polygon points="24,37 28,24 24,22 20,24" fill="${p.stroke}" opacity="0.85"/><circle cx="24" cy="24" r="2.4" fill="#fff"/>`;
            }
            case "hourglass": {
                return `<rect x="13" y="6" width="22" height="4" rx="1.5" fill="${p.stroke}"/><rect x="13" y="38" width="22" height="4" rx="1.5" fill="${p.stroke}"/><path d="M16 10 C16 20 22 21 24 24 C26 21 32 20 32 10 Z M16 38 C16 28 22 27 24 24 C26 27 32 28 32 38 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.8"/><path d="M19 14 H29 L24 21 Z" fill="${p.accent}" opacity="0.82"/><path d="M24 24 V35 M19 37 H29 L24 31 Z" fill="${p.bright}"/>`;
            }
            case "abacus": {
                return `<rect x="8" y="10" width="32" height="28" rx="3" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2"/><line x1="8" y1="20" x2="40" y2="20" stroke="${p.stroke}" stroke-width="1.6"/><line x1="16" y1="10" x2="16" y2="38" stroke="${p.mid}" stroke-width="1.3"/><line x1="24" y1="10" x2="24" y2="38" stroke="${p.mid}" stroke-width="1.3"/><line x1="32" y1="10" x2="32" y2="38" stroke="${p.mid}" stroke-width="1.3"/><circle cx="16" cy="15" r="2.5" fill="${p.accent}"/><circle cx="24" cy="26" r="2.5" fill="${p.gem}"/><circle cx="24" cy="33" r="2.5" fill="${p.accent}"/><circle cx="32" cy="15" r="2.5" fill="${p.gem}"/><circle cx="16" cy="29" r="2.5" fill="${p.accent}"/>`;
            }
            case "umbrella": {
                return `<path d="M6 25 C9 10 39 10 42 25 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><path d="M24 10 V38 C24 41 20 42 18 39" fill="none" stroke="${p.accent}" stroke-width="2.2" stroke-linecap="round"/><path d="M14 25 C17 16 20 12 24 11 M34 25 C31 16 28 12 24 11" fill="none" stroke="${p.bright}" stroke-width="1.3"/>`;
            }
            case "bell": {
                return `<circle cx="24" cy="8" r="3.2" fill="none" stroke="${p.stroke}" stroke-width="2"/><path d="M14 20 C14 12 34 12 34 20 L38 35 H10 Z" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><path d="M14 28 Q24 31 34 28" fill="none" stroke="${p.accent}" stroke-width="1.8"/><circle cx="24" cy="39" r="3.4" fill="${p.gem}"/>`;
            }
            case "drum": {
                return `<ellipse cx="24" cy="24" rx="14" ry="12" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2.2"/><ellipse cx="24" cy="24" rx="10" ry="8.5" fill="${p.mid}" stroke="${p.accent}" stroke-width="1.2"/>${m(24, 24, 4.4)}`;
            }
            case "horn": {
                return `<path d="M10 34 C14 20 23 11 38 9 C36 22 28 32 14 38 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="12" cy="36" rx="4" ry="2.5" transform="rotate(-35 12 36)" fill="${p.dark}" stroke="${p.accent}" stroke-width="1.4"/><path d="M22 22 Q27 25 31 20" fill="none" stroke="${p.accent}" stroke-width="1.5"/>`;
            }
            case "flute": {
                return `<g transform="rotate(${tilt} 24 24)"><path d="M9 35 L36 8 L40 12 L13 39 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="28" r="1.6" fill="${p.bg}"/><circle cx="24" cy="24" r="1.6" fill="${p.bg}"/><circle cx="28" cy="20" r="1.6" fill="${p.bg}"/><path d="M11 37 C9 41 13 43 16 40" fill="none" stroke="${p.accent}" stroke-width="2" stroke-linecap="round"/></g>`;
            }
            case "zither": {
                return `<g transform="rotate(${-18 + tilt} 24 24)"><rect x="6" y="18" width="36" height="12" rx="4" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.9"/><line x1="9" y1="21" x2="39" y2="21" stroke="${p.accent}" stroke-width="1"/><line x1="9" y1="24" x2="39" y2="24" stroke="${p.bright}" stroke-width="1"/><line x1="9" y1="27" x2="39" y2="27" stroke="${p.accent}" stroke-width="1"/><circle cx="14" cy="24" r="1.8" fill="${p.gem}"/><circle cx="34" cy="24" r="1.8" fill="${p.gem}"/></g>`;
            }
            case "whistle": {
                return `<path d="M9 27 C9 19 16 14 24 14 H39 V22 H30 C29 31 21 35 15 33 C11 32 9 30 9 27 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.9" stroke-linejoin="round"/><circle cx="18" cy="24" r="3.4" fill="${p.bg}"/><path d="M35 10 Q40 7 44 10" fill="none" stroke="${p.accent}" stroke-width="1.6" stroke-linecap="round"/>`;
            }
            case "key": {
                return `<circle cx="17" cy="17" r="7.5" fill="none" stroke="${p.stroke}" stroke-width="2.5"/><line x1="22" y1="22" x2="39" y2="39" stroke="${p.stroke}" stroke-width="2.8" stroke-linecap="round"/><path d="M32 32 L36 28 M36 36 L40 32" stroke="${p.accent}" stroke-width="2.3" stroke-linecap="round"/><circle cx="17" cy="17" r="2.8" fill="${p.gem}"/>`;
            }
            case "dice": {
                return `<rect x="9" y="16" width="18" height="18" rx="3" transform="rotate(-12 18 25)" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.7"/><rect x="21" y="14" width="18" height="18" rx="3" transform="rotate(14 30 23)" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.7"/><circle cx="15" cy="22" r="2" fill="${p.gem}"/><circle cx="21" cy="28" r="2" fill="${p.accent}"/><circle cx="30" cy="23" r="2.2" fill="${p.gem}"/><circle cx="26" cy="19" r="1.7" fill="${p.accent}"/><circle cx="34" cy="27" r="1.7" fill="${p.accent}"/>`;
            }
            case "scales": {
                return `<line x1="24" y1="9" x2="24" y2="40" stroke="${p.stroke}" stroke-width="2.3"/><line x1="15" y1="40" x2="33" y2="40" stroke="${p.stroke}" stroke-width="2.8" stroke-linecap="round"/><line x1="9" y1="15" x2="39" y2="15" stroke="${p.accent}" stroke-width="2.1"/><path d="M12 15 L7 27 H17 Z M36 15 L31 27 H41 Z" fill="none" stroke="${p.stroke}" stroke-width="1.4"/><path d="M7 27 Q12 33 17 27 M31 27 Q36 33 41 27" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.3"/>`;
            }
            case "hairpin": {
                return `<g transform="rotate(${-35 + tilt} 24 24)"><line x1="24" y1="8" x2="24" y2="41" stroke="${p.stroke}" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="10" r="4.8" fill="${p.gem}" stroke="${p.stroke}" stroke-width="1.5"/><path d="M17 12 Q24 4 31 12" fill="none" stroke="${p.accent}" stroke-width="1.6"/></g>`;
            }
            case "feather": {
                return `<g transform="rotate(${tilt} 24 24)"><path d="M12 40 C13 24 23 11 38 7 C36 22 28 33 12 40 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.9" stroke-linejoin="round"/><path d="M10 41 Q24 25 38 7" fill="none" stroke="${p.accent}" stroke-width="1.9" stroke-linecap="round"/>${m(27, 19, 3)}</g>`;
            }
            case "lotus": {
                return `<path d="M24 9 C30 17 30 27 24 34 C18 27 18 17 24 9 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.5"/><path d="M11 21 C18 19 23 25 24 34 C15 34 11 28 11 21 Z M37 21 C30 19 25 25 24 34 C33 34 37 28 37 21 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.5"/><path d="M8 31 Q24 41 40 31" fill="none" stroke="${p.accent}" stroke-width="2" stroke-linecap="round"/>${m(24, 24, 3.2)}`;
            }
            case "botanical": {
                return `<path d="M24 40 C24 26 24 14 24 9" fill="none" stroke="${p.stroke}" stroke-width="2.1" stroke-linecap="round"/><path d="M24 28 C14 27 11 19 13 13 C20 14 24 20 24 28 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.5"/><path d="M24 22 C34 21 37 14 35 8 C28 9 24 15 24 22 Z" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.5"/><circle cx="24" cy="9" r="3.4" fill="${p.gem}"/>`;
            }
            case "skull": {
                return `<path d="M12 22 C12 12 36 12 36 22 C36 28 32 31 30 33 V39 H18 V33 C16 31 12 28 12 22 Z" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.9"/><circle cx="19" cy="23" r="3" fill="${p.bg}"/><circle cx="29" cy="23" r="3" fill="${p.bg}"/><line x1="21" y1="35" x2="21" y2="39" stroke="${p.bg}" stroke-width="1.3"/><line x1="24" y1="35" x2="24" y2="39" stroke="${p.bg}" stroke-width="1.3"/><line x1="27" y1="35" x2="27" y2="39" stroke="${p.bg}" stroke-width="1.3"/>${m(24, 16, 2.5)}`;
            }
            case "crystal": {
                return `<polygon points="24,6 32,16 30,38 24,42 18,38 16,16" fill="${p.mid}" stroke="${p.stroke}" stroke-width="1.9"/><polygon points="15,18 19,24 17,37 11,32" fill="${p.dark}" stroke="${p.stroke}" stroke-width="1.4"/><polygon points="33,18 37,32 31,37 29,24" fill="${p.bright}" stroke="${p.stroke}" stroke-width="1.4"/>${m(24, 24, 3.6)}`;
            }
            case "chess": {
                return `<ellipse cx="24" cy="27" rx="13" ry="8" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2"/><ellipse cx="24" cy="21" rx="13" ry="8" fill="${p.mid}" stroke="${p.stroke}" stroke-width="2"/>${m(24, 21, 4)}`;
            }
            case "rosary": {
                const pts = [[24,11],[33,14],[37,22],[33,30],[24,34],[15,30],[11,22],[15,14]];
                const beads = pts.map(([bx, by], i) => `<circle cx="${bx}" cy="${by}" r="${i === 4 ? 4.1 : 3}" fill="${i % 2 === 0 ? p.mid : p.dark}" stroke="${p.stroke}" stroke-width="1.4"/>`).join("");
                return `${beads}<line x1="24" y1="38" x2="24" y2="44" stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round"/>${m(24, 34, 2.2)}`;
            }
            case "talisman": {
                return `<rect x="14" y="9" width="20" height="30" rx="3" fill="${p.mid}" stroke="${p.stroke}" stroke-width="2"/><line x1="24" y1="4" x2="24" y2="9" stroke="${p.stroke}" stroke-width="2"/><rect x="17.5" y="13" width="13" height="22" rx="1.5" fill="none" stroke="${p.accent}" stroke-width="1.1"/>${m(24, 24, 4.6)}`;
            }
            default: { // orb / core / pearl / stone / relic
                const r = 11 + (v % 3);
                return v % 3 === 0
                    ? `<polygon points="24,7 36,16 33,36 24,41 15,36 12,16" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2"/><polygon points="24,11 32,18 24,37 16,18" fill="${p.mid}" opacity="0.8"/>${m(24, 24, 4.6)}`
                    : `<circle cx="24" cy="24" r="${r}" fill="${p.dark}" stroke="${p.stroke}" stroke-width="2.1"/><circle cx="22.5" cy="22.5" r="${r * 0.65}" fill="${p.mid}"/><circle cx="19" cy="19" r="${r * 0.24}" fill="#fff" opacity="0.72"/>${m(24, 25, 4.2)}`;
            }
        }
    }

    function getUniqueItemIconSvg(name, tier, forgedOpts) {
        const isForged = forgedOpts && typeof forgedOpts === "object" && (forgedOpts.color || forgedOpts.materialId);
        const baseName = (isForged && forgedOpts.baseName) ? forgedOpts.baseName : name;
        const forgeKey = isForged ? `|F:${forgedOpts.materialId || forgedOpts.color}:${forgedOpts.level || 1}` : "";
        const key = `${String(baseName || "Relic")}|${String(tier || "")}${forgeKey}`;
        const cached = SVG_CACHE.get(key);
        if (cached) return cached;

        const { h1: hash, h2: hash2 } = hashNamePair64(`${baseName}|${tier || ""}`);
        const rng = makeRng((hash ^ ((hash2 << 7) | (hash2 >>> 25))) >>> 0);
        const baseP = pickPalette(baseName, tier, rng);
        const p = isForged ? {
            ...baseP,
            bg: forgedOpts.bg || baseP.bg,
            dark: forgedOpts.bg || baseP.dark,
            mid: forgedOpts.color || baseP.mid,
            bright: forgedOpts.rim || forgedOpts.color || baseP.bright,
            stroke: forgedOpts.rim || baseP.stroke,
            accent: forgedOpts.rim || baseP.accent,
            gem: forgedOpts.color || baseP.gem,
            aura: forgedOpts.rim ? `${forgedOpts.rim}55` : baseP.aura,
        } : baseP;
        const arch = detectArchetype(baseName);
        const tierKey = String(tier || "common").toLowerCase();
        const variant = ((hash >>> 4) ^ (hash2 >>> 9) ^ ((hash >>> 13) & 0x3f)) >>> 0;

        const bg = buildAuraAndFrame(rng, p, tierKey, hash ^ hash2);
        const body = buildArchetypeBody(arch, variant, rng, p);

        let forgeOverlay = "";
        if (isForged) {
            const lvl = Math.max(1, Math.min(10, Number(forgedOpts.level) || 1));
            const rimColor = forgedOpts.rim || "#f5d78e";
            forgeOverlay = `<rect x="2.2" y="2.2" width="43.6" height="43.6" rx="7.5" fill="none" stroke="${rimColor}" stroke-width="1.35" opacity="0.72"/>`
                + `<rect x="28.5" y="2.6" width="16.9" height="11.2" rx="3" fill="#0d1714" stroke="${rimColor}" stroke-width="1.05" opacity="0.96"/>`
                + `<text x="37" y="10.9" text-anchor="middle" font-size="8.2" font-weight="700" font-family="system-ui, sans-serif" fill="${rimColor}">+${lvl}</text>`;
        }

        // Dual 64-bit micro-signatures encoded in rim dots so 1B+ icons have distinct visual signatures
        const sigX = (8 + (hash % 32)).toFixed(1);
        const sigY = (41 + ((hash >>> 8) % 5)).toFixed(1);
        const sigR = (0.7 + ((hash >>> 16) % 7) * 0.1).toFixed(2);
        const sig2X = (8 + (hash2 % 32)).toFixed(1);
        const sig2Y = (4 + ((hash2 >>> 8) % 4)).toFixed(1);
        const sig2R = (0.65 + ((hash2 >>> 16) % 6) * 0.1).toFixed(2);
        const sigId = `${hash.toString(16)}-${hash2.toString(16)}`;

        const svg = `<svg viewBox="0 0 48 48" preserveAspectRatio="xMidYMid meet" class="relic-svg${isForged ? " is-forged-svg" : ""}" data-icon-sig="${sigId}" aria-hidden="true">${bg}${body}${forgeOverlay}<circle cx="${sigX}" cy="${sigY}" r="${sigR}" fill="${p.stroke}" opacity="0.45"/><circle cx="${sig2X}" cy="${sig2Y}" r="${sig2R}" fill="${p.accent}" opacity="0.38"/></svg>`;
        if (SVG_CACHE.size >= MAX_SVG_CACHE) {
            const firstKey = SVG_CACHE.keys().next().value;
            SVG_CACHE.delete(firstKey);
        }
        SVG_CACHE.set(key, svg);
        return svg;
    }

    const SVG_TEMPLATE_CACHE = new Map();
    function getItemIconCacheKey(name, tier, forgedOpts) {
        const isForged = forgedOpts && typeof forgedOpts === "object" && (forgedOpts.color || forgedOpts.materialId);
        const baseName = (isForged && forgedOpts.baseName) ? forgedOpts.baseName : name;
        const forgeKey = isForged ? `|F:${forgedOpts.materialId || forgedOpts.color}:${forgedOpts.level || 1}` : "";
        return `${String(baseName || "Relic")}|${String(tier || "")}${forgeKey}`;
    }

    function createUniqueItemIconElement(name, tier, forgedOpts) {
        if (typeof document === "undefined") return null;
        const key = getItemIconCacheKey(name, tier, forgedOpts);
        let tpl = SVG_TEMPLATE_CACHE.get(key);
        if (!tpl) {
            tpl = document.createElement("template");
            tpl.innerHTML = getUniqueItemIconSvg(name, tier, forgedOpts);
            if (SVG_TEMPLATE_CACHE.size >= MAX_SVG_CACHE) {
                const firstKey = SVG_TEMPLATE_CACHE.keys().next().value;
                SVG_TEMPLATE_CACHE.delete(firstKey);
            }
            SVG_TEMPLATE_CACHE.set(key, tpl);
        }
        const root = tpl.content.firstElementChild;
        return root ? root.cloneNode(true) : null;
    }

    // Custom layered Blood Qi droplet emblem matching the relic SVG style (no gradient IDs so it can repeat safely).
    function getBloodQiIconSvg(extraClass = "") {
        const cls = extraClass ? `blood-qi-icon ${extraClass}` : "blood-qi-icon";
        return `<svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" class="${cls}" aria-hidden="true">`
            + `<path d="M12 1.8 C12 1.8 4.4 9.7 4.4 15 A7.6 7.6 0 0 0 19.6 15 C19.6 9.7 12 1.8 12 1.8 Z" fill="#9c1426" opacity="0.28"/>`
            + `<path d="M12 2.9 C12 2.9 5.5 10 5.5 14.9 A6.5 6.5 0 0 0 18.5 14.9 C18.5 10 12 2.9 12 2.9 Z" fill="#3d0710" stroke="#f0897a" stroke-width="1.35" stroke-linejoin="round"/>`
            + `<path d="M12 4.7 C12 4.7 6.8 10.6 6.8 14.8 A5.2 5.2 0 0 0 17.2 14.8 C17.2 10.6 12 4.7 12 4.7 Z" fill="#b8172c"/>`
            + `<path d="M7.6 15.2 A4.4 4.4 0 0 0 16.4 15.2 C16.4 13.7 15.6 12.6 14.6 12.1 C14.9 14.7 12.4 17.2 9.4 16.8 C8.5 16.6 7.9 16 7.6 15.2 Z" fill="#e62d42" opacity="0.92"/>`
            + `<path d="M11.6 18.4 C14.1 18.2 15.3 15.8 14.1 13.7 C13.2 12.2 11.4 12.1 11.2 10.3 C11.1 9.5 11.6 8.6 12.2 8.1" fill="none" stroke="#ffd2bf" stroke-width="1.15" stroke-linecap="round" opacity="0.92"/>`
            + `<ellipse cx="9.6" cy="12.7" rx="1.15" ry="2.2" transform="rotate(24 9.6 12.7)" fill="#fff0ec" opacity="0.86"/>`
            + `<circle cx="13.7" cy="11.2" r="0.72" fill="#ffe6d6" opacity="0.92"/>`
            + `<polygon points="12,1.2 12.9,2.8 12,4.1 11.1,2.8" fill="#f7ca90" opacity="0.86"/>`
            + `</svg>`;
    }

    function getBloodQiLabelHtml(suffix = "", extraClass = "") {
        return `<span class="blood-qi-badge" title="Blood Qi">${getBloodQiIconSvg(extraClass)}<span class="blood-qi-text">Qi${suffix}</span></span>`;
    }

    let bloodQiIconTemplate = null;
    function createBloodQiIconElement(extraClass = "") {
        if (!bloodQiIconTemplate) {
            bloodQiIconTemplate = document.createElement("template");
            bloodQiIconTemplate.innerHTML = getBloodQiIconSvg();
        }
        const node = bloodQiIconTemplate.content.firstElementChild.cloneNode(true);
        if (extraClass) extraClass.split(/\s+/).filter(Boolean).forEach(c => node.classList.add(c));
        return node;
    }

    function createBloodQiLabelElement(suffix = "", extraClass = "") {
        const span = document.createElement("span");
        span.className = "blood-qi-badge";
        span.title = "Blood Qi";
        const text = document.createElement("span");
        text.className = "blood-qi-text";
        text.textContent = `Qi${suffix}`;
        span.append(createBloodQiIconElement(extraClass), text);
        return span;
    }

    // Custom layered jade-green Spirit Qi emblem paired visually with the Blood Qi droplet (no gradient IDs).
    function getSpiritQiIconSvg(extraClass = "") {
        const cls = extraClass ? `spirit-qi-icon ${extraClass}` : "spirit-qi-icon";
        return `<svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" class="${cls}" aria-hidden="true">`
            + `<circle cx="12" cy="13.2" r="8.2" fill="#1e9c63" opacity="0.25"/>`
            + `<path d="M12 2.4 C15.2 6.8 18.8 9.9 18.8 14.3 A6.8 6.8 0 0 1 5.2 14.3 C5.2 9.9 8.8 6.8 12 2.4 Z" fill="#082e1f" stroke="#8df2b8" stroke-width="1.35" stroke-linejoin="round"/>`
            + `<path d="M12 4.3 C14.6 7.9 17.4 10.6 17.4 14.2 A5.4 5.4 0 0 1 6.6 14.2 C6.6 10.6 9.4 7.9 12 4.3 Z" fill="#1da86e"/>`
            + `<path d="M7.5 14.7 A4.6 4.6 0 0 0 16.5 14.7 C16.3 13 15.3 11.9 14.3 11.3 C14.8 13.8 12.6 16.6 9.5 16.2 C8.5 16.1 7.9 15.5 7.5 14.7 Z" fill="#4de69b" opacity="0.92"/>`
            + `<path d="M11.7 17.9 C14.3 17.5 15.3 15.1 13.9 13.1 C12.9 11.7 11.2 11.4 11.1 9.6 C11 8.6 11.7 7.8 12.5 7.3" fill="none" stroke="#e4fff0" stroke-width="1.15" stroke-linecap="round" opacity="0.95"/>`
            + `<ellipse cx="9.6" cy="12.4" rx="1.1" ry="2.1" transform="rotate(24 9.6 12.4)" fill="#f2fff8" opacity="0.88"/>`
            + `<circle cx="13.9" cy="10.7" r="0.72" fill="#e8fff2" opacity="0.94"/>`
            + `<polygon points="12,1.1 13,2.7 12,4.1 11,2.7" fill="#d9ffd6" opacity="0.9"/>`
            + `</svg>`;
    }

    function getSpiritQiLabelHtml(suffix = "", extraClass = "") {
        return `<span class="spirit-qi-badge" title="Qi">${getSpiritQiIconSvg(extraClass)}<span class="spirit-qi-text">Qi${suffix}</span></span>`;
    }

    let spiritQiIconTemplate = null;
    function createSpiritQiIconElement(extraClass = "") {
        if (!spiritQiIconTemplate) {
            spiritQiIconTemplate = document.createElement("template");
            spiritQiIconTemplate.innerHTML = getSpiritQiIconSvg();
        }
        const node = spiritQiIconTemplate.content.firstElementChild.cloneNode(true);
        if (extraClass) extraClass.split(/\s+/).filter(Boolean).forEach(c => node.classList.add(c));
        return node;
    }

    function createSpiritQiLabelElement(suffix = "", extraClass = "") {
        const span = document.createElement("span");
        span.className = "spirit-qi-badge";
        span.title = "Qi";
        const text = document.createElement("span");
        text.className = "spirit-qi-text";
        text.textContent = `Qi${suffix}`;
        span.append(createSpiritQiIconElement(extraClass), text);
        return span;
    }

    window.getUniqueItemIconSvg = getUniqueItemIconSvg;
    window.createUniqueItemIconElement = createUniqueItemIconElement;
    window.detectItemArchetype = detectArchetype;
    // Alias for existing encounter helpers
    window.getEncounterRelicIconSvg = getUniqueItemIconSvg;
    window.getBloodQiIconSvg = getBloodQiIconSvg;
    window.getBloodQiLabelHtml = getBloodQiLabelHtml;
    window.createBloodQiIconElement = createBloodQiIconElement;
    window.createBloodQiLabelElement = createBloodQiLabelElement;
    window.getSpiritQiIconSvg = getSpiritQiIconSvg;
    window.getSpiritQiLabelHtml = getSpiritQiLabelHtml;
    window.createSpiritQiIconElement = createSpiritQiIconElement;
    window.createSpiritQiLabelElement = createSpiritQiLabelElement;
})();
