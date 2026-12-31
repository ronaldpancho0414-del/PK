/* Village Blacksmith Forging System across all 7 Mortal Realm villages.
   Supports 6 shared monochrome sumi-e sprites, low-opacity animated monochrome SVG forge backdrop,
   village-specific perks and item-type refusals, 38 material-bound item variants (+1 to +10),
   diminishing odds capped at 95%, single-item stack separation, 15s animated forging loop,
   and permanent destruction on failure. Zero em-dashes. */
(function () {
    "use strict";

    const FORGE_DURATION_MS = 15000;
    const MAX_FORGE_LEVEL = 10;
    const MAX_CHANCE_PCT = 95;
    const MIN_CHANCE_PCT = 5;

    const SPRITES = {
        idle: "assets/images/bs_idle_wait.webp?v=2",
        hammer1: "assets/images/bs_hammer_1.webp?v=3",
        hammer2: "assets/images/bs_hammer_2.webp?v=3",
        hammer3: "assets/images/bs_hammer_3.webp?v=3",
        success: "assets/images/bs_success.webp?v=2",
        failed: "assets/images/bs_failed.webp?v=2",
    };

    // Preload all 6 sprites once so hammering frame swaps never flicker
    const preloadedSprites = Object.values(SPRITES).map(src => {
        const img = new Image();
        img.src = src;
        return img;
    });
    void preloadedSprites;

    const BASE_CHANCE_BY_LEVEL = [0, 80, 72, 63, 54, 46, 38, 30, 23, 17, 12];
    const RARITY_MULT = {
        common: 1,
        uncommon: 1.8,
        rare: 3.2,
        epic: 6,
        legendary: 11,
        mythical: 20,
        mythic: 20,
    };

    // Archetype groups for blacksmith refusals
    const REFUSAL_GROUPS = {
        rings: {
            label: "rings & jewelry",
            match: arch => ["ring", "pendant", "necklace", "rosary", "hairpin"].includes(arch),
        },
        blades: {
            label: "heavy swords & blades",
            match: arch => ["sword", "blade", "sabre", "spear", "halberd", "glaive", "scythe"].includes(arch),
        },
        delicate: {
            label: "fans & silk robes",
            match: arch => ["fan", "warfan", "umbrella", "robe", "cloak", "mantle", "silk", "blindfold"].includes(arch),
        },
        vessels: {
            label: "vials & spirit gourds",
            match: arch => ["vial", "gourd", "chalice", "lantern", "candle", "mirror", "hourglass"].includes(arch),
        },
        headgear: {
            label: "crowns & helmets",
            match: arch => ["crown", "helmet", "mask"].includes(arch),
        },
        heavy: {
            label: "axes & hammers",
            match: arch => ["axe", "hammer", "stele", "pagoda", "cauldron"].includes(arch),
        },
    };

    // 7 village blacksmith profiles with unique perks and candid refusals
    const VILLAGE_SMITHS = {
        "mortal-village": {
            smithName: "Blacksmith Wu",
            villagerName: "Blacksmith Wu",
            greeting: "Step up to the anvil. Simple village iron, honest prices, and zero wasted coins.",
            perkSummary: "-15% Spirit Stone fee",
            feeMult: 0.85,
            oddBonusEarly: 0,
            oddBonusLate: 0,
            oddBonusAll: 0,
            statMult: 1.0,
            matStepMult: 1.0,
            refusedGroups: ["rings"],
            refusalQuotes: {
                rings: [
                    "Ugh... I haven't practiced my ring forging again. Try another smith for delicate bands.",
                    "My thumbs are built for plowshares and blades, not tiny rings! Bring that to Jadewood or Heavenly Capital.",
                ],
            },
        },
        "jadewood-forest": {
            smithName: "Woodcraft Bo",
            villagerName: "Woodcutter Bo",
            greeting: "My kiln breathes gentle timber heat. Bring charms, armor, or rings and watch them take root.",
            perkSummary: "+6% odds on +1 to +4 · +10% VIT/Age growth",
            feeMult: 1.0,
            oddBonusEarly: 6,
            oddBonusLate: 0,
            oddBonusAll: 0,
            statMult: 1.0,
            vitAgeBonus: 1.1,
            matStepMult: 1.05,
            refusedGroups: ["blades"],
            refusalQuotes: {
                blades: [
                    "My hearth runs too gentle for heavy steel blades. Take big swords to Emberlands or Mortal Village.",
                    "Try folding a glaive over pine embers and it just sulks. Better leave heavy blades to furnace smiths.",
                ],
            },
        },
        "frostpeak": {
            smithName: "Mason Pei",
            villagerName: "Mason Pei",
            greeting: "Cold air hardens steel past its breaking point. Bring me your high-tier gear when nerves wear thin.",
            perkSummary: "+8% success rate on +5 to +10",
            feeMult: 1.05,
            oddBonusEarly: 0,
            oddBonusLate: 8,
            oddBonusAll: 0,
            statMult: 1.02,
            matStepMult: 1.0,
            refusedGroups: ["delicate"],
            refusalQuotes: {
                delicate: [
                    "Glacial wind shreds fans and silk robes before I can lift the tongs.",
                    "You want me to temper fine silk in a blizzard? Bring something sturdy that survives frost.",
                ],
            },
        },
        "emberlands": {
            smithName: "Smith Huan",
            villagerName: "Smith Huan",
            greeting: "Caldera magma does not tolerate timid hands. Everything leaving my anvil hits harder.",
            perkSummary: "+12% forged stat power (Master Forge)",
            feeMult: 1.1,
            oddBonusEarly: 0,
            oddBonusLate: 0,
            oddBonusAll: 0,
            statMult: 1.12,
            matStepMult: 1.05,
            refusedGroups: ["vessels", "delicate"],
            refusalQuotes: {
                vessels: [
                    "My magma kiln cracks fragile glass vials and gourds in two seconds flat.",
                    "Spirit vessels pop like bubbles near lava drafts. Take flasks to a cooler village forge.",
                ],
                delicate: [
                    "One stray spark off this furnace and a silk fan turns to ash before we start.",
                ],
            },
        },
        "crimson-spires": {
            smithName: "Smith Rao",
            villagerName: "Smith Rao",
            greeting: "Volcanic basalt heats hotter than northern coal. Bring me spire fangs and I will hammer them into legend.",
            perkSummary: "+10% forged power · +4% odds on +1 to +6",
            feeMult: 1.08,
            oddBonusEarly: 4,
            oddBonusLate: 0,
            oddBonusAll: 0,
            statMult: 1.10,
            matStepMult: 1.06,
            refusedGroups: ["delicate"],
            refusalQuotes: {
                delicate: [
                    "Spire embers scorch silk robes and paper fans in a heartbeat. Bring forged steel or relics.",
                ],
            },
        },
        "ironcrag": {
            smithName: "Forgemaster Tie",
            villagerName: "Forgemaster Tie",
            greeting: "Alpine cold-iron rings truer than any steel north of the chasm. High-tier temperings thrive in this wind.",
            perkSummary: "+9% odds on +5 to +10 · -5% Spirit Stone fee",
            feeMult: 0.95,
            oddBonusEarly: 0,
            oddBonusLate: 9,
            oddBonusAll: 2,
            statMult: 1.06,
            matStepMult: 1.05,
            refusedGroups: ["vessels"],
            refusalQuotes: {
                vessels: [
                    "Frost-cold anvils shatter glass flasks before the first strike finishes.",
                ],
            },
        },
        "khairia": {
            smithName: "Harborsmith Jin",
            villagerName: "Harborsmith Jin",
            greeting: "Salt-mist iron resists rust and storm alike. Lay down your estuary scales and harbor steel.",
            perkSummary: "-10% Spirit Stone fee · +6% odds on all tiers",
            feeMult: 0.90,
            oddBonusEarly: 0,
            oddBonusLate: 0,
            oddBonusAll: 6,
            statMult: 1.05,
            matStepMult: 1.04,
            refusedGroups: ["headgear"],
            refusalQuotes: {
                headgear: [
                    "I forge anchors, keels, and blades, not ceremonial crowns or masks.",
                ],
            },
        },
        "azure-river-city": {
            smithName: "Shipwright Lian",
            villagerName: "Shipwright Lian",
            greeting: "Good delta work stretches every scrap of beast hide. Fewer materials wasted under my hammer.",
            perkSummary: "+20% material odd efficiency",
            feeMult: 0.96,
            oddBonusEarly: 0,
            oddBonusLate: 0,
            oddBonusAll: 0,
            statMult: 1.0,
            matStepMult: 1.2,
            refusedGroups: ["headgear"],
            refusalQuotes: {
                headgear: [
                    "I shape keels and harpoons, not noble crowns and ceremonial helmets.",
                    "Never could measure headpieces right. Take crowns somewhere with finer calipers.",
                ],
            },
        },
        "cloudveil-summit": {
            smithName: "Bellsmith He",
            villagerName: "Bellringer He",
            greeting: "Pure summit winds calm noisy metal. Fine tuning for Qi relics and early upgrades.",
            perkSummary: "+10% odds on +1 to +4 · +8% Qi/Epiphany growth",
            feeMult: 1.02,
            oddBonusEarly: 10,
            oddBonusLate: 0,
            oddBonusAll: 0,
            statMult: 1.0,
            qiEpiphanyBonus: 1.08,
            matStepMult: 1.05,
            refusedGroups: ["heavy"],
            refusalQuotes: {
                heavy: [
                    "Far too noisy for the summit bell shrine! Take heavy axes and hammers down the ridge.",
                    "Swing a warhammer up here and the monks will throw us both into the clouds.",
                ],
            },
        },
        "heavenly-capital": {
            smithName: "Royal Artisan Qin",
            villagerName: "Artisan Qin",
            greeting: "Imperial craft refuses nothing. Present your relic, pay the tribute, and watch steel answer heaven.",
            perkSummary: "+5% odds on all tiers · -10% SS fee · No refusals",
            feeMult: 0.9,
            oddBonusEarly: 0,
            oddBonusLate: 0,
            oddBonusAll: 5,
            statMult: 1.06,
            matStepMult: 1.12,
            refusedGroups: [],
            refusalQuotes: {},
        },
    };

    // Short epithet prefixes + stat focus weights for all 38 beast materials
    const MATERIAL_INFUSIONS = {
        "duskfang-tuft": { prefix: "Duskfang", weights: { dodge: 0.008, vitality: 2 } },
        "cinder-tail": { prefix: "Cinder", weights: { strength: 3, flatQiPerSec: 2 } },
        "iron-tusk": { prefix: "Ironback", weights: { strength: 4, vitality: 3 } },
        "crow-quill": { prefix: "Whispering", weights: { dodge: 0.009, epiphany: 0.015 } },
        "moss-antler": { prefix: "Mossback", weights: { vitality: 4, maxAge: 1, hpRegen: 0.004 } },
        "storm-shard": { prefix: "Stormhorn", weights: { strength: 5, xpMultiplier: 0.018 } },
        "marsh-scale": { prefix: "Marshscale", weights: { vitality: 6, dodge: 0.01 } },
        "verdant-fang": { prefix: "Verdant", weights: { vitality: 5, flatQiPerSec: 4, maxAge: 1, hpRegen: 0.005 } },
        "mist-orb": { prefix: "Rivermist", weights: { epiphany: 0.022, flatQiPerSec: 5, hpRegen: 0.005 } },
        "current-shell": { prefix: "Tideshell", weights: { vitality: 9, maxAge: 2, hpRegen: 0.007 } },
        "crimson-plate": { prefix: "Crimson Drake", weights: { strength: 9, flatQiPerSec: 6 } },
        "azure-horn": { prefix: "Azure Drake", weights: { strength: 8, epiphany: 0.025, flatQiPerSec: 7 } },
        "cloud-plume": { prefix: "Cloudpiercer", weights: { dodge: 0.014, xpMultiplier: 0.022 } },
        "frost-silk": { prefix: "Frostveil", weights: { dodge: 0.015, epiphany: 0.03 } },
        "yeti-core": { prefix: "Snowcrest", weights: { vitality: 13, strength: 8, maxAge: 2, hpRegen: 0.008 } },
        "thunder-quill": { prefix: "Thunder Roc", weights: { strength: 12, xpMultiplier: 0.028, flatQiPerSec: 9 } },
        "solar-ember": { prefix: "Sunflare", weights: { strength: 16, flatQiPerSec: 13, epiphany: 0.032 } },
        "kirin-mane": { prefix: "Kirin", weights: { strength: 15, vitality: 15, xpMultiplier: 0.032, flatQiPerSec: 14 } },
        "lion-crest": { prefix: "Celestial", weights: { strength: 18, vitality: 16, maxAge: 3, epiphany: 0.035 } },
        "wyrm-heart": { prefix: "World-Eater", weights: { strength: 22, vitality: 22, dodge: 0.016, maxAge: 4, flatQiPerSec: 20, epiphany: 0.04, xpMultiplier: 0.038, hpRegen: 0.012 } },
        "lantern-shell": { prefix: "Lantern", weights: { flatQiPerSec: 2, epiphany: 0.01 } },
        "meadow-venom": { prefix: "Viper", weights: { strength: 3, dodge: 0.008 } },
        "bark-fang": { prefix: "Hollowbark", weights: { vitality: 4, strength: 3 } },
        "mist-wing": { prefix: "Mistwing", weights: { epiphany: 0.018, dodge: 0.01 } },
        "ashdune-stinger": { prefix: "Ashdune", weights: { strength: 4, flatQiPerSec: 2 } },
        "molten-fang": { prefix: "Molten", weights: { strength: 5, flatQiPerSec: 4 } },
        "ember-plume": { prefix: "Emberhawk", weights: { strength: 5, dodge: 0.01, flatQiPerSec: 4 } },
        "obsidian-heart": { prefix: "Obsidian", weights: { vitality: 10, strength: 7 } },
        "tide-pincer": { prefix: "Tideclaw", weights: { vitality: 7, strength: 4, hpRegen: 0.005 } },
        "wyvern-fin": { prefix: "Wyvern", weights: { dodge: 0.012, flatQiPerSec: 6, vitality: 6 } },
        "glacier-pelt": { prefix: "Glacier", weights: { vitality: 7, maxAge: 1 } },
        "rime-feather": { prefix: "Rimewing", weights: { dodge: 0.013, epiphany: 0.024 } },
        "icicle-core": { prefix: "Icicle", weights: { flatQiPerSec: 8, epiphany: 0.026, vitality: 7 } },
        "permafrost-horn": { prefix: "Permafrost", weights: { vitality: 12, maxAge: 2, epiphany: 0.028, hpRegen: 0.008 } },
        "gale-horn": { prefix: "Galehorn", weights: { strength: 9, dodge: 0.014, xpMultiplier: 0.02 } },
        "crane-jade": { prefix: "Skyveil", weights: { epiphany: 0.032, maxAge: 3, flatQiPerSec: 9, hpRegen: 0.009 } },
        "jade-dragon-scale": { prefix: "Jade Dragon", weights: { vitality: 18, strength: 13, maxAge: 3, flatQiPerSec: 15, hpRegen: 0.012 } },
        "astral-sigil": { prefix: "Astral", weights: { xpMultiplier: 0.036, epiphany: 0.038, flatQiPerSec: 18, strength: 14 } },
        // World Boss Materials (Sun Wisp, Malacor, Orochi, Star-Map Manta Ray, Demonic Lions)
        "sun-scorched-silk": { prefix: "Sun-Silk", weights: { dodge: 0.022, epiphany: 0.042, flatQiPerSec: 18, hpRegen: 0.014 } },
        "sun-wisp-core": { prefix: "Solar Wisp", weights: { strength: 28, flatQiPerSec: 26, epiphany: 0.048, xpMultiplier: 0.042 } },
        "golden-gale-essence": { prefix: "Golden Gale", weights: { strength: 34, dodge: 0.026, xpMultiplier: 0.05, flatQiPerSec: 32 } },
        "radiant-vortex-shard": { prefix: "Zenith Solar", weights: { strength: 48, vitality: 38, dodge: 0.028, flatQiPerSec: 42, epiphany: 0.06, xpMultiplier: 0.058, maxAge: 5, hpRegen: 0.018 } },
        "malacor-citadel-slate": { prefix: "Citadel-Back", weights: { vitality: 46, strength: 32, maxAge: 5, hpRegen: 0.02 } },
        "malacor-spire-heart": { prefix: "Malacor", weights: { vitality: 68, strength: 52, maxAge: 8, flatQiPerSec: 38, hpRegen: 0.026, epiphany: 0.05 } },
        "orochi-wreck-plate": { prefix: "Wreck-Iron", weights: { vitality: 58, strength: 40, dodge: 0.02, hpRegen: 0.024, maxAge: 6 } },
        "orochi-abyssal-ink": { prefix: "Orochi", weights: { vitality: 74, strength: 56, flatQiPerSec: 48, epiphany: 0.065, xpMultiplier: 0.062, maxAge: 8, hpRegen: 0.028 } },
        "manta-star-fin": { prefix: "Star-Fin", weights: { dodge: 0.032, epiphany: 0.062, xpMultiplier: 0.064, flatQiPerSec: 44 } },
        "manta-constellation-core": { prefix: "Astral-Sea", weights: { dodge: 0.038, epiphany: 0.085, xpMultiplier: 0.08, flatQiPerSec: 64, strength: 44, vitality: 44, maxAge: 9 } },
        "bloodfang-lion-mane": { prefix: "Bloodfang", weights: { strength: 58, vitality: 36, flatQiPerSec: 32, xpMultiplier: 0.048 } },
        "demonic-lion-heart": { prefix: "Dread Lion", weights: { strength: 82, vitality: 56, dodge: 0.026, flatQiPerSec: 52, epiphany: 0.058, hpRegen: 0.024 } },
        "ashen-lion-fang": { prefix: "Ashen-Fang", weights: { strength: 66, vitality: 42, flatQiPerSec: 40, xpMultiplier: 0.055 } },
        "ashen-sovereign-marrow": { prefix: "Ashen Sovereign", weights: { strength: 96, vitality: 68, dodge: 0.03, flatQiPerSec: 62, epiphany: 0.072, xpMultiplier: 0.075, maxAge: 10, hpRegen: 0.03 } },
    };

    const MAT_TIER_STEP_BASE = {
        common: 5.2,
        uncommon: 6.2,
        rare: 7.4,
        epic: 8.8,
        legendary: 10.4,
        mythic: 12.2,
        mythical: 12.2,
    };

    // UI selection state (per village/session)
    let selectedItemId = null;
    let selectedMaterialId = null;
    let selectedMatQty = 1;
    let currentDialogueOverride = "";
    let forgeAnimRaf = null;
    let lastHammerFrame = -1;
    let hammerImpactTimer = 0;

    function fmtNum(n) {
        if (typeof format === "function") return format(n);
        return String(Math.round(Number(n) || 0));
    }

    function getSmithProfile(provId) {
        return VILLAGE_SMITHS[provId] || VILLAGE_SMITHS["mortal-village"];
    }

    function getVillagerSmithName(provId) {
        return getSmithProfile(provId).villagerName;
    }

    function getMaterialInfusion(materialId) {
        const mat = typeof window.getMaterialById === "function" ? window.getMaterialById(materialId) : null;
        const entry = MATERIAL_INFUSIONS[materialId];
        if (entry) return entry;
        const shortName = mat ? mat.name.split(" ")[0] : "Forged";
        return { prefix: shortName, weights: { strength: 3, vitality: 3 } };
    }

    function getItemArchetype(item) {
        const baseName = item?.forged?.baseName || item?.name || "";
        if (typeof window.detectItemArchetype === "function") {
            return window.detectItemArchetype(baseName);
        }
        return "relic";
    }

    function getRefusalInfo(provId, item) {
        if (!item) return null;
        const smith = getSmithProfile(provId);
        if (!smith.refusedGroups || !smith.refusedGroups.length) return null;
        const arch = getItemArchetype(item);
        for (const groupKey of smith.refusedGroups) {
            const grp = REFUSAL_GROUPS[groupKey];
            if (grp && grp.match(arch)) {
                const quotes = smith.refusalQuotes[groupKey] || [`I do not work on ${grp.label}.`];
                const seed = Math.abs(String(item.name || "").length + String(provId).length);
                const quote = quotes[seed % quotes.length];
                return { groupKey, groupLabel: grp.label, quote };
            }
        }
        return null;
    }

    function getSelectedInventoryItem() {
        if (!selectedItemId || typeof gameData === "undefined") return null;
        return (gameData.inventory || []).find(i => i.id === selectedItemId) || null;
    }

    function getItemBaseStats(item) {
        if (item?.forged?.baseStats && typeof item.forged.baseStats === "object") {
            return { ...item.forged.baseStats };
        }
        return { ...(item?.stats || {}) };
    }

    function getItemBaseName(item) {
        return item?.forged?.baseName || item?.name || "Relic";
    }

    function getForgeLevel(item) {
        const lvl = Number(item?.forged?.level || 0);
        return Number.isFinite(lvl) ? Math.max(0, Math.min(MAX_FORGE_LEVEL, Math.floor(lvl))) : 0;
    }

    function getForgeIconOpts(item, overrideOpts = null) {
        const baseName = getItemBaseName(item);
        const tier = item?.tier || "Common";
        const fOpts = overrideOpts || (item?.forged ? (() => {
            const mat = typeof window.getMaterialById === "function" ? window.getMaterialById(item.forged.materialId) : null;
            return {
                materialId: item.forged.materialId,
                color: mat?.color,
                rim: mat?.rim,
                bg: mat?.bg,
                level: item.forged.level,
                baseName,
            };
        })() : null);
        return { baseName, tier, fOpts };
    }

    function getForgeIconHtml(item, overrideOpts = null) {
        const { baseName, tier, fOpts } = getForgeIconOpts(item, overrideOpts);
        if (typeof window.getUniqueItemIconSvg === "function") {
            return window.getUniqueItemIconSvg(baseName, tier, fOpts);
        }
        return "";
    }

    function getForgeIconElement(item, overrideOpts = null) {
        const { baseName, tier, fOpts } = getForgeIconOpts(item, overrideOpts);
        if (typeof window.createUniqueItemIconElement === "function") {
            return window.createUniqueItemIconElement(baseName, tier, fOpts);
        }
        return null;
    }

    function buildProjectedForgedItem(item, materialId, provId) {
        if (!item || !materialId) return null;
        const curLevel = getForgeLevel(item);
        if (curLevel >= MAX_FORGE_LEVEL) return null;
        const targetLevel = curLevel + 1;
        const mat = typeof window.getMaterialById === "function" ? window.getMaterialById(materialId) : null;
        if (!mat) return null;
        const smith = getSmithProfile(provId);
        const infusion = getMaterialInfusion(materialId);
        const baseName = getItemBaseName(item);
        const baseStats = getItemBaseStats(item);
        const statScale = 1 + targetLevel * 0.14 * (smith.statMult || 1);
        const prevBonus = (item.forged && item.forged.materialBonusStats) ? item.forged.materialBonusStats : {};
        const weights = infusion.weights || {};

        const newBonus = { ...prevBonus };
        const tierStep = targetLevel === 1 ? 1.0 : 0.62;
        const vitAgeMult = smith.vitAgeBonus || 1;
        const qiEpiMult = smith.qiEpiphanyBonus || 1;
        const smithStatMult = smith.statMult || 1;
        const bossCatalystMult = mat.isBossMaterial ? 1.6 : 1.0;

        Object.entries(weights).forEach(([k, val]) => {
            let mult = smithStatMult * tierStep * bossCatalystMult;
            if (k === "vitality" || k === "maxAge") mult *= vitAgeMult;
            if (k === "flatQiPerSec" || k === "epiphany") mult *= qiEpiMult;
            const add = val * mult;
            newBonus[k] = Number(((newBonus[k] || 0) + add).toFixed(k === "dodge" || k === "epiphany" || k === "xpMultiplier" || k === "hpRegen" ? 4 : 2));
        });

        const nextStats = {
            strength: Math.round(((baseStats.strength || 0) * statScale) + (newBonus.strength || 0)),
            vitality: Math.round(((baseStats.vitality || 0) * statScale) + (newBonus.vitality || 0)),
            dodge: Math.min(0.28, Number((((baseStats.dodge || 0) * (1 + targetLevel * 0.06)) + (newBonus.dodge || 0)).toFixed(4))),
            maxAge: Math.round(((baseStats.maxAge || 0) * (1 + targetLevel * 0.08)) + (newBonus.maxAge || 0)),
            xpMultiplier: Number((((baseStats.xpMultiplier || 0) * (1 + targetLevel * 0.08)) + (newBonus.xpMultiplier || 0)).toFixed(4)),
            epiphany: Number((((baseStats.epiphany || 0) * (1 + targetLevel * 0.09)) + (newBonus.epiphany || 0)).toFixed(4)),
            flatQiPerSec: Math.round(((baseStats.flatQiPerSec || 0) * statScale) + (newBonus.flatQiPerSec || 0)),
            flatQiPerSecPerAge: Number(((baseStats.flatQiPerSecPerAge || 0) * (1 + targetLevel * 0.06)).toFixed(2)),
            hpRegen: Number((((baseStats.hpRegen || 0) * (1 + targetLevel * 0.08)) + (newBonus.hpRegen || 0)).toFixed(4)),
        };

        const extendedName = `${infusion.prefix} ${baseName} +${targetLevel}`;
        const baseSell = item.forged?.baseSellPrice || item.sellPrice || 10;
        const nextSell = Math.max(baseSell + 1, Math.round(baseSell * (1 + targetLevel * 0.45) + (mat.sellPrice || 10) * 0.35 * targetLevel));

        return {
            ...item,
            name: extendedName,
            sellPrice: nextSell,
            stats: nextStats,
            forged: {
                level: targetLevel,
                materialId: mat.id,
                materialName: mat.name,
                materialPrefix: infusion.prefix,
                baseName,
                baseStats,
                baseSellPrice: baseSell,
                materialBonusStats: newBonus,
                villageId: provId,
            },
        };
    }

    function computeForgeOdds(item, materialId, qty, provId) {
        if (!item || !materialId) return 0;
        const targetLevel = getForgeLevel(item) + 1;
        if (targetLevel > MAX_FORGE_LEVEL) return 0;
        const mat = typeof window.getMaterialById === "function" ? window.getMaterialById(materialId) : null;
        if (!mat) return 0;
        const smith = getSmithProfile(provId);
        const baseChance = BASE_CHANCE_BY_LEVEL[targetLevel] || 12;
        const tierKey = String(mat.tier || "common").toLowerCase();
        const stepBase = (MAT_TIER_STEP_BASE[tierKey] || 5.2) * (smith.matStepMult || 1);
        const levelDecay = Math.pow(0.86, targetLevel - 1);

        let extraGain = 0;
        const safeQty = Math.max(1, Math.floor(qty || 1));
        for (let k = 2; k <= safeQty; k++) {
            // Diminishing returns per extra copy of the same material
            extraGain += (stepBase * levelDecay) / (1 + (k - 2) * 0.35);
        }

        let villageBonus = smith.oddBonusAll || 0;
        if (targetLevel <= 4) villageBonus += smith.oddBonusEarly || 0;
        if (targetLevel >= 5) villageBonus += smith.oddBonusLate || 0;
        const bossOddsBonus = mat.isBossMaterial ? 6 : 0;

        const raw = baseChance + extraGain + villageBonus + bossOddsBonus;
        return Math.round(Math.max(MIN_CHANCE_PCT, Math.min(MAX_CHANCE_PCT, raw)) * 10) / 10;
    }

    function computeMaxSafeQty(item, materialId, provId) {
        const owned = typeof window.getMaterialCount === "function" ? window.getMaterialCount(materialId) : 0;
        if (owned <= 1) return Math.max(1, owned);
        const cap = Math.min(owned, 60);
        for (let q = 1; q <= cap; q++) {
            if (computeForgeOdds(item, materialId, q, provId) >= MAX_CHANCE_PCT) return q;
        }
        return cap;
    }

    function computeForgeFee(item, provId, targetLevel) {
        if (!item) return 0;
        const smith = getSmithProfile(provId);
        const rMult = RARITY_MULT[String(item.tier || "common").toLowerCase()] || 1;
        const base = 180 * rMult * targetLevel * targetLevel;
        return Math.max(50, Math.round(base * (smith.feeMult || 1)));
    }

    let cachedForgeBackdropSrc = null;

    function getStaticForgeBackdropSrc() {
        if (cachedForgeBackdropSrc) return cachedForgeBackdropSrc;
        const W = 1000;
        const H = 525;
        const sx = W / 800;
        const sy = H / 420;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        if (!ctx) return "";
        ctx.scale(sx, sy);

        const FLOOR_Y = 390;

        // Full-bleed wall background gradient from top edge (y=0) to floor (y=FLOOR_Y)
        const wallGrad = ctx.createLinearGradient(0, 0, 0, 420);
        wallGrad.addColorStop(0, "#1d2722");
        wallGrad.addColorStop(0.68, "#17201c");
        wallGrad.addColorStop(1, "#101714");
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, 800, 420);

        const haze = ctx.createRadialGradient(400, 215, 14, 400, 215, 340);
        haze.addColorStop(0, "rgba(217, 209, 191, 0.12)");
        haze.addColorStop(1, "rgba(0, 0, 0, 0.28)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, 800, 420);

        // Full-bleed stone floor (y=390..420) with flagstone joints & hearth floor reflection
        ctx.fillStyle = "#121a17";
        ctx.fillRect(0, FLOOR_Y, 800, 420 - FLOOR_Y);

        const floorGlow = ctx.createRadialGradient(400, FLOOR_Y + 4, 12, 400, FLOOR_Y + 8, 220);
        floorGlow.addColorStop(0, "rgba(232, 216, 182, 0.16)");
        floorGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = floorGlow;
        ctx.fillRect(140, FLOOR_Y, 520, 420 - FLOOR_Y);

        ctx.strokeStyle = "rgba(200, 191, 169, 0.56)";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, FLOOR_Y);
        ctx.lineTo(800, FLOOR_Y);
        ctx.stroke();

        ctx.strokeStyle = "rgba(155, 148, 132, 0.28)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, FLOOR_Y + 15);
        ctx.lineTo(800, FLOOR_Y + 15);
        [75, 165, 260, 355, 445, 540, 635, 725].forEach(x => {
            const dx = (x - 400) * 0.16;
            ctx.moveTo(x, FLOOR_Y);
            ctx.lineTo(x + dx, 420);
        });
        ctx.stroke();

        // Top timber eave trim hugging y=0 cleanly without leaving an empty band below it
        ctx.fillStyle = "rgba(18, 25, 22, 0.92)";
        ctx.fillRect(0, 0, 800, 7);
        ctx.strokeStyle = "rgba(170, 162, 142, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.lineTo(800, 7);
        ctx.stroke();

        // Side timber pillars spanning full wall height (y=0..FLOOR_Y)
        ctx.fillStyle = "rgba(19, 27, 23, 0.88)";
        ctx.strokeStyle = "rgba(148, 140, 123, 0.82)";
        ctx.lineWidth = 1.4;
        ctx.fillRect(40, 0, 22, FLOOR_Y);
        ctx.strokeRect(40, -1, 22, FLOOR_Y + 1);
        ctx.fillRect(738, 0, 22, FLOOR_Y);
        ctx.strokeRect(738, -1, 22, FLOOR_Y + 1);

        // Stone brick masonry courses filling upper & mid walls (y=36..352)
        ctx.strokeStyle = "rgba(155, 148, 132, 0.30)";
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        [[64,40,290],[64,74,274],[64,108,260],[64,142,250],[64,176,242],[64,210,236],[64,244,230],[64,278,226],[64,312,226],[64,346,226],
         [510,40,736],[526,74,736],[540,108,736],[550,142,736],[558,176,736],[564,210,736],[570,244,736],[574,278,736],[574,312,736],[574,346,736]].forEach(([x1,y,x2]) => {
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
        });
        [[115,6],[205,6],[95,40],[170,40],[245,40],[120,74],[190,74],[145,108],[215,108],[100,142],[172,142],[132,176],[200,176],[96,210],[168,210],[124,244],[194,244],[110,278],[184,278],[144,312],[204,312],
         [595,6],[685,6],[555,40],[630,40],[705,40],[610,74],[680,74],[585,108],[655,108],[628,142],[700,142],[600,176],[668,176],[632,210],[704,210],[606,244],[676,244],[616,278],[690,278],[596,312],[656,312]].forEach(([x,y]) => {
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 34);
        });
        ctx.stroke();

        // Twin recessed stone arches reaching down to FLOOR_Y
        function drawArch(x0, x1) {
            ctx.fillStyle = "rgba(18, 25, 22, 0.92)";
            ctx.strokeStyle = "rgba(185, 176, 154, 0.62)";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(x0, FLOOR_Y);
            ctx.lineTo(x0, 128);
            ctx.bezierCurveTo(x0, 56, x1, 56, x1, 128);
            ctx.lineTo(x1, FLOOR_Y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = "rgba(133, 127, 113, 0.42)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x0 + 16, FLOOR_Y);
            ctx.lineTo(x0 + 16, 134);
            ctx.bezierCurveTo(x0 + 16, 78, x1 - 16, 78, x1 - 16, 134);
            ctx.lineTo(x1 - 16, FLOOR_Y);
            ctx.stroke();
        }
        drawArch(86, 222);
        drawArch(578, 714);

        // Hanging blacksmith tools inside left & right arches
        ctx.strokeStyle = "rgba(210, 200, 177, 0.68)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(96, 122); ctx.lineTo(212, 122);
        ctx.moveTo(120, 122); ctx.lineTo(120, 174);
        ctx.moveTo(156, 122); ctx.lineTo(156, 198);
        ctx.moveTo(146, 184); ctx.lineTo(166, 184);
        ctx.moveTo(188, 122); ctx.lineTo(188, 140);
        ctx.moveTo(588, 122); ctx.lineTo(704, 122);
        ctx.moveTo(614, 122); ctx.lineTo(614, 158);
        ctx.moveTo(604, 158); ctx.lineTo(624, 200);
        ctx.moveTo(624, 158); ctx.lineTo(604, 200);
        ctx.moveTo(652, 122); ctx.lineTo(652, 212);
        ctx.stroke();

        ctx.fillStyle = "#1a241f";
        ctx.fillRect(108, 174, 24, 18);
        ctx.strokeRect(108, 174, 24, 18);

        ctx.fillStyle = "#232e28";
        ctx.beginPath();
        ctx.moveTo(152, 198); ctx.lineTo(156, 228); ctx.lineTo(160, 198); ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(188, 140); ctx.bezierCurveTo(180, 140, 178, 162, 188, 168);
        ctx.moveTo(188, 140); ctx.bezierCurveTo(196, 140, 198, 162, 188, 168);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(652, 148); ctx.bezierCurveTo(668, 144, 672, 170, 652, 178); ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#1a241f";
        ctx.beginPath(); ctx.arc(684, 182, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(684, 182, 5, 0, Math.PI * 2); ctx.stroke();

        // Central chimney hood rising straight into top edge (y=0) & brick furnace grounded on FLOOR_Y
        ctx.fillStyle = "#151d1a";
        ctx.strokeStyle = "rgba(200, 191, 169, 0.72)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(272, 140); ctx.lineTo(324, 0); ctx.lineTo(476, 0); ctx.lineTo(528, 140); ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.strokeStyle = "rgba(137, 130, 115, 0.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(298, 128); ctx.lineTo(344, 0);
        ctx.moveTo(502, 128); ctx.lineTo(456, 0);
        ctx.stroke();

        ctx.fillStyle = "rgba(20, 28, 24, 0.92)";
        ctx.strokeStyle = "rgba(200, 191, 169, 0.78)";
        ctx.lineWidth = 2.4;
        ctx.fillRect(266, 140, 268, FLOOR_Y - 140);
        ctx.strokeRect(266, 140, 268, FLOOR_Y - 140);

        // Soft monochrome hearth radial glow
        const hGlow = ctx.createRadialGradient(400, 314, 10, 400, 314, 148);
        hGlow.addColorStop(0, "rgba(242, 230, 203, 0.48)");
        hGlow.addColorStop(0.45, "rgba(180, 171, 151, 0.22)");
        hGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = hGlow;
        ctx.beginPath();
        ctx.arc(400, 314, 148, 0, Math.PI * 2);
        ctx.fill();

        // Arched hearth opening anchored cleanly on FLOOR_Y (y=390)
        ctx.fillStyle = "#0d1210";
        ctx.strokeStyle = "rgba(226, 215, 189, 0.88)";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(310, FLOOR_Y);
        ctx.lineTo(310, 250);
        ctx.bezierCurveTo(310, 182, 490, 182, 490, 250);
        ctx.lineTo(490, FLOOR_Y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(155, 146, 127, 0.52)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(324, FLOOR_Y);
        ctx.lineTo(324, 256);
        ctx.bezierCurveTo(324, 200, 476, 200, 476, 256);
        ctx.lineTo(476, FLOOR_Y);
        ctx.stroke();

        // Coal bed at bottom of hearth
        ctx.fillStyle = "rgba(43, 45, 42, 0.94)";
        ctx.strokeStyle = "rgba(199, 190, 168, 0.86)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(324, FLOOR_Y);
        ctx.quadraticCurveTo(356, FLOOR_Y - 26, 388, FLOOR_Y - 12);
        ctx.quadraticCurveTo(414, FLOOR_Y - 30, 446, FLOOR_Y - 14);
        ctx.quadraticCurveTo(462, FLOOR_Y - 20, 476, FLOOR_Y);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Monochrome flame silhouettes
        const flames = [
            { fill: "rgba(207, 198, 176, 0.56)", pts: [[356,FLOOR_Y-8],[342,FLOOR_Y-48,370,FLOOR_Y-64,362,FLOOR_Y-100],[378,FLOOR_Y-78,386,FLOOR_Y-56,374,FLOOR_Y-8]] },
            { fill: "rgba(239, 230, 208, 0.70)", pts: [[382,FLOOR_Y-8],[372,FLOOR_Y-58,408,FLOOR_Y-86,398,FLOOR_Y-132],[420,FLOOR_Y-98,424,FLOOR_Y-58,416,FLOOR_Y-8]] },
            { fill: "rgba(207, 198, 176, 0.54)", pts: [[416,FLOOR_Y-8],[408,FLOOR_Y-44,434,FLOOR_Y-64,428,FLOOR_Y-104],[446,FLOOR_Y-80,448,FLOOR_Y-46,442,FLOOR_Y-8]] },
            { fill: "rgba(255, 255, 255, 0.62)", pts: [[390,FLOOR_Y-8],[384,FLOOR_Y-42,406,FLOOR_Y-60,400,FLOOR_Y-88],[412,FLOOR_Y-64,414,FLOOR_Y-42,410,FLOOR_Y-8]] },
        ];
        flames.forEach(f => {
            ctx.fillStyle = f.fill;
            ctx.beginPath();
            ctx.moveTo(f.pts[0][0], f.pts[0][1]);
            ctx.bezierCurveTo(...f.pts[1]);
            ctx.bezierCurveTo(...f.pts[2]);
            ctx.closePath();
            ctx.fill();
        });

        // Hearth iron grate bars
        ctx.strokeStyle = "rgba(42, 51, 46, 0.85)";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        [[352,FLOOR_Y-54],[384,FLOOR_Y-60],[416,FLOOR_Y-60],[448,FLOOR_Y-54]].forEach(([x,y]) => {
            ctx.moveTo(x, y); ctx.lineTo(x, FLOOR_Y);
        });
        ctx.stroke();

        // Quench barrel & ingots seated directly on FLOOR_Y (y=390)
        ctx.fillStyle = "rgba(23, 32, 28, 0.86)";
        ctx.strokeStyle = "rgba(184, 175, 153, 0.72)";
        ctx.lineWidth = 1.8;
        ctx.fillRect(114, FLOOR_Y - 64, 68, 64);
        ctx.strokeRect(114, FLOOR_Y - 64, 68, 64);
        ctx.fillStyle = "#23302b";
        ctx.beginPath(); ctx.ellipse(148, FLOOR_Y - 64, 34, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(114, FLOOR_Y - 42); ctx.lineTo(182, FLOOR_Y - 42);
        ctx.moveTo(114, FLOOR_Y - 20); ctx.lineTo(182, FLOOR_Y - 20);
        ctx.stroke();

        [[602,FLOOR_Y,648,FLOOR_Y,640,FLOOR_Y-16,610,FLOOR_Y-16,"#222b27"],
         [648,FLOOR_Y,694,FLOOR_Y,686,FLOOR_Y-16,656,FLOOR_Y-16,"#222b27"],
         [625,FLOOR_Y-16,671,FLOOR_Y-16,663,FLOOR_Y-32,633,FLOOR_Y-32,"#2a3530"]].forEach(([a,b,c,d,e,f,g,h,col]) => {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(a,b); ctx.lineTo(c,d); ctx.lineTo(e,f); ctx.lineTo(g,h); ctx.closePath();
            ctx.fill(); ctx.stroke();
        });

        // Static smoke wisps & subtle ember specks
        ctx.strokeStyle = "rgba(228, 220, 200, 0.22)";
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(386, 250); ctx.bezierCurveTo(366, 205, 408, 174, 386, 122);
        ctx.moveTo(418, 252); ctx.bezierCurveTo(438, 202, 396, 170, 422, 118);
        ctx.moveTo(148, FLOOR_Y - 72); ctx.bezierCurveTo(134, FLOOR_Y - 100, 162, FLOOR_Y - 122, 146, FLOOR_Y - 154);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 242, 210, 0.72)";
        [[362,FLOOR_Y-76,2.1],[408,FLOOR_Y-100,1.8],[432,FLOOR_Y-72,2.0],[392,FLOOR_Y-56,1.6],[446,FLOOR_Y-86,1.6]].forEach(([x,y,r]) => {
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        });

        cachedForgeBackdropSrc = canvas.toDataURL("image/png");
        return cachedForgeBackdropSrc;
    }

    function buildAnimatedForgeBackdropSvg() {
        return `<img class="bs-forge-backdrop" src="${getStaticForgeBackdropSrc()}" alt="" aria-hidden="true" draggable="false">`;
    }

    function fmtPctForge(v) {
        const pct = (Number(v) || 0) * 100;
        if (pct <= 0) return "0%";
        for (let d = 1; d <= 3; d++) {
            const s = pct.toFixed(d).replace(/\.?0+$/, "");
            if (s && s !== "0") return `${s}%`;
        }
        return "0.01%";
    }

    function getForgeStatDiffRows(curItem, nextItem) {
        const cur = curItem?.stats || {};
        const nxt = nextItem?.stats || {};
        const rows = [];
        const pushRow = (label, a, b, fmtFn) => {
            if (!a && !b) return;
            const diff = b - a;
            const diffFormatted = diff > 0 ? fmtFn(diff) : (diff < 0 ? fmtFn(Math.abs(diff)) : "");
            const zeroDiff = !diffFormatted || diffFormatted === "0" || diffFormatted === "0%" || diffFormatted === "0 yr" || diffFormatted === "0/d";
            rows.push({
                label,
                curText: fmtFn(a),
                nextText: fmtFn(b),
                diffText: !zeroDiff ? (diff > 0 ? `+${diffFormatted}` : `-${diffFormatted}`) : "",
            });
        };
        pushRow("Strength", cur.strength || 0, nxt.strength || 0, v => fmtNum(Math.round(v)));
        pushRow("Vitality", cur.vitality || 0, nxt.vitality || 0, v => fmtNum(Math.round(v)));
        pushRow("Dodge", cur.dodge || 0, nxt.dodge || 0, fmtPctForge);
        pushRow("Max Age", cur.maxAge || 0, nxt.maxAge || 0, v => `${fmtNum(Math.round(v))} yr`);
        pushRow("XP Multi", cur.xpMultiplier || 0, nxt.xpMultiplier || 0, fmtPctForge);
        pushRow("Epiphany", cur.epiphany || 0, nxt.epiphany || 0, fmtPctForge);
        pushRow("Flat Qi/day", cur.flatQiPerSec || 0, nxt.flatQiPerSec || 0, v => `${fmtNum(Math.round(v))}/d`);
        pushRow("Age Qi/day", cur.flatQiPerSecPerAge || 0, nxt.flatQiPerSecPerAge || 0, v => `${Number(v.toFixed(2))}/d/age`);
        pushRow("HP Regen", cur.hpRegen || 0, nxt.hpRegen || 0, v => `${Number((v * 100).toFixed(2))}%`);
        return rows;
    }

    function ensureForgeDialog(id, cls) {
        let dialog = document.getElementById(id);
        if (!dialog) {
            dialog = document.createElement("dialog");
            dialog.id = id;
            dialog.className = `bs-modal ${cls || ""}`;
            dialog.addEventListener("click", e => {
                if (e.target === dialog) dialog.close();
            });
            document.body.appendChild(dialog);
        } else {
            dialog.className = `bs-modal ${cls || ""}`;
        }
        return dialog;
    }

    function openItemPickerModal(prov) {
        const dialog = ensureForgeDialog("bsItemPickerDialog", "bs-picker-dialog");
        const smith = getSmithProfile(prov.id);
        const items = [...(gameData.inventory || [])].sort((a, b) => {
            const fa = getForgeLevel(a);
            const fb = getForgeLevel(b);
            if (fa !== fb) return fb - fa;
            const ra = (typeof rarityRankMap !== "undefined" ? rarityRankMap[a.tier] : 0) ?? 0;
            const rb = (typeof rarityRankMap !== "undefined" ? rarityRankMap[b.tier] : 0) ?? 0;
            if (ra !== rb) return rb - ra;
            return String(a.name).localeCompare(String(b.name));
        });

        // Show unique entries (forged items are always individual; base stacks let player pick 1 copy)
        const groups = new Map();
        items.forEach(it => {
            const key = it.forged ? `forged:${it.id}` : `base:${it.name}`;
            if (!groups.has(key)) groups.set(key, { lead: it, count: 1 });
            else groups.get(key).count += 1;
        });

        dialog.innerHTML = `
            <div class="bs-modal-head">
                <div>
                    <h3>Select Equipment (1 Copy)</h3>
                    <p class="bs-modal-sub">${smith.smithName} · ${smith.perkSummary}</p>
                </div>
                <button type="button" class="dialog-close" aria-label="Close equipment picker">×</button>
            </div>
            <div class="bs-picker-grid"></div>
        `;
        dialog.querySelector(".dialog-close").onclick = () => dialog.close();
        const grid = dialog.querySelector(".bs-picker-grid");

        if (!groups.size) {
            const empty = document.createElement("p");
            empty.className = "muted bs-picker-empty";
            empty.textContent = "No equipment in your inventory yet. Hunt beasts or visit the Market first.";
            grid.appendChild(empty);
        } else {
            groups.forEach(({ lead, count }) => {
                const lvl = getForgeLevel(lead);
                const maxed = lvl >= MAX_FORGE_LEVEL;
                const refusal = getRefusalInfo(prov.id, lead);
                const tierSlug = String(lead.tier || "common").toLowerCase();
                const card = document.createElement("button");
                card.type = "button";
                card.className = `bs-picker-card tier-${tierSlug}${lead.id === selectedItemId ? " is-selected" : ""}${refusal ? " is-refused" : ""}${maxed ? " is-maxed" : ""}`;
                const statusText = maxed
                    ? "MAX +10"
                    : (refusal ? "Refused Here" : (count > 1 ? `x${fmtNum(count)} (splits 1)` : (lead.equipped ? "Equipped" : (lvl > 0 ? `Forged +${lvl}` : "Ready"))));
                card.innerHTML = `
                    <span class="bs-picker-icon">${getForgeIconHtml(lead)}</span>
                    <span class="bs-picker-meta">
                        <strong class="bs-picker-title">${lead.name}</strong>
                        <span class="bs-picker-line">${lead.tier || "Common"} · ${statusText}</span>
                    </span>
                `;
                card.onclick = () => {
                    selectedItemId = lead.id;
                    if (lead.forged?.materialId) {
                        selectedMaterialId = lead.forged.materialId;
                        const owned = typeof window.getMaterialCount === "function" ? window.getMaterialCount(selectedMaterialId) : 0;
                        selectedMatQty = Math.max(1, Math.min(owned || 1, selectedMatQty));
                    } else if (selectedMaterialId) {
                        const owned = typeof window.getMaterialCount === "function" ? window.getMaterialCount(selectedMaterialId) : 0;
                        if (owned <= 0) selectedMaterialId = null;
                    }
                    if (refusal) {
                        currentDialogueOverride = refusal.quote;
                        if (typeof window.playUiSfx === "function") window.playUiSfx("error");
                    } else if (maxed) {
                        currentDialogueOverride = `That ${getItemBaseName(lead)} is already perfected at +10. Nothing more my hammer can teach it.`;
                    } else if (lead.forged?.materialId) {
                        currentDialogueOverride = `Bound to ${lead.forged.materialName}. Bring more of the exact same material to push toward +${lvl + 1}.`;
                        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    } else {
                        currentDialogueOverride = `Good piece. Pick any beast material to infuse it into ${getItemBaseName(lead)} +1.`;
                        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    }
                    dialog.close();
                    if (typeof window.renderProvinceRightBodyPublic === "function") window.renderProvinceRightBodyPublic();
                    else if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
                };
                grid.appendChild(card);
            });
        }
        if (typeof dialog.showModal === "function") dialog.showModal();
    }

    function openMaterialPickerModal(prov) {
        const dialog = ensureForgeDialog("bsMaterialPickerDialog", "bs-picker-dialog");
        const item = getSelectedInventoryItem();
        const lockedMatId = item?.forged?.materialId || null;
        const mats = Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : [];
        const ownedMats = mats.filter(m => {
            const c = typeof window.getMaterialCount === "function" ? window.getMaterialCount(m.id) : 0;
            return c > 0 || m.id === lockedMatId;
        });

        dialog.innerHTML = `
            <div class="bs-modal-head">
                <div>
                    <h3>Select Forging Material</h3>
                    <p class="bs-modal-sub">${lockedMatId ? `Locked to ${item.forged.materialName} for further upgrades.` : "Infuses color, name, and themed stats. Extra copies raise odds up to 95%."}</p>
                </div>
                <button type="button" class="dialog-close" aria-label="Close material picker">×</button>
            </div>
            <div class="bs-picker-grid"></div>
        `;
        dialog.querySelector(".dialog-close").onclick = () => dialog.close();
        const grid = dialog.querySelector(".bs-picker-grid");

        if (!ownedMats.length) {
            const empty = document.createElement("p");
            empty.className = "muted bs-picker-empty";
            empty.textContent = "You have no beast materials yet. Hunt monsters on the World map to gather materials.";
            grid.appendChild(empty);
        } else {
            ownedMats.forEach(mat => {
                const count = typeof window.getMaterialCount === "function" ? window.getMaterialCount(mat.id) : 0;
                const lockedOut = lockedMatId && mat.id !== lockedMatId;
                const infusion = getMaterialInfusion(mat.id);
                const topStats = Object.entries(infusion.weights || {})
                    .slice(0, 2)
                    .map(([k]) => k === "flatQiPerSec" ? "Qi/d" : (k === "xpMultiplier" ? "XP" : (k === "maxAge" ? "Age" : (k === "hpRegen" ? "Regen" : k.slice(0, 3).toUpperCase()))))
                    .join(" · ");
                const card = document.createElement("button");
                card.type = "button";
                card.disabled = Boolean(lockedOut) || count <= 0;
                card.className = `bs-picker-card tier-${String(mat.tier || "common").toLowerCase()}${mat.id === selectedMaterialId ? " is-selected" : ""}${lockedOut ? " is-refused" : ""}`;
                card.innerHTML = `
                    <span class="bs-picker-icon">${typeof window.getMaterialIconSvg === "function" ? window.getMaterialIconSvg(mat.id) : ""}</span>
                    <span class="bs-picker-meta">
                        <strong class="bs-picker-title">${mat.name}</strong>
                        <span class="bs-picker-line">${mat.tier} · x${fmtNum(count)} · ${lockedOut ? "Locked" : topStats}</span>
                    </span>
                `;
                card.onclick = () => {
                    selectedMaterialId = mat.id;
                    selectedMatQty = Math.max(1, Math.min(count, selectedMatQty || 1));
                    currentDialogueOverride = `${mat.name} pairs well here. Add extra copies to raise odds up to 95%, then strike when ready.`;
                    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    dialog.close();
                    if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
                };
                grid.appendChild(card);
            });
        }
        if (typeof dialog.showModal === "function") dialog.showModal();
    }

    function openForgePreviewDialog(curItem, nextItem, titleOverride = null) {
        if (!nextItem) return;
        const dialog = ensureForgeDialog("bsPreviewDialog", "bs-preview-dialog");
        const mat = typeof window.getMaterialById === "function" ? window.getMaterialById(nextItem.forged?.materialId) : null;
        const rows = getForgeStatDiffRows(curItem || { stats: {} }, nextItem);
        const rowsHtml = rows.map(r => `
            <li class="bs-stat-compare-row">
                <span class="bs-stat-name">${r.label}</span>
                <span class="bs-stat-vals">
                    ${curItem ? `<span class="bs-stat-old">${r.curText}</span><span class="bs-stat-arrow">to</span>` : ""}
                    <strong class="bs-stat-new">${r.nextText}</strong>
                    ${r.diffText && curItem ? `<span class="bs-stat-diff">${r.diffText}</span>` : ""}
                </span>
            </li>
        `).join("");

        dialog.innerHTML = `
            <div class="bs-modal-head">
                <div class="bs-preview-head-left">
                    <span class="bs-preview-icon">${getForgeIconHtml(nextItem)}</span>
                    <div>
                        <h3>${titleOverride || nextItem.name}</h3>
                        <p class="bs-modal-sub">${nextItem.tier || "Common"} · Forged +${nextItem.forged?.level || 1} · ${mat ? mat.name : "Infused"}</p>
                    </div>
                </div>
                <button type="button" class="dialog-close" aria-label="Close item preview">×</button>
            </div>
            <p class="bs-preview-desc">${nextItem.description || ""} Infused with ${mat ? mat.name : "beast essence"}. Material binding locks further upgrades to this material.</p>
            <ul class="city-req-list inventory-item-stats-list bs-stat-compare-list">${rowsHtml}</ul>
            <div class="bs-preview-foot">
                <span>Sell Value: <strong>${fmtNum(nextItem.sellPrice)} SS</strong></span>
                <button type="button" class="w3-button sect-mini-btn bs-close-action">Close</button>
            </div>
        `;
        dialog.querySelector(".dialog-close").onclick = () => dialog.close();
        dialog.querySelector(".bs-close-action").onclick = () => dialog.close();
        if (typeof dialog.showModal === "function") dialog.showModal();
    }

    function openForgeConfirmDialog(prov, item, mat, qty, chancePct, feeCoins, projected) {
        const dialog = ensureForgeDialog("bsConfirmDialog", "bs-confirm-dialog");
        const targetLvl = getForgeLevel(item) + 1;
        const willSplit = !item.forged && (gameData.inventory || []).filter(i => !i.forged && i.name === item.name).length > 1;
        dialog.innerHTML = `
            <div class="sect-confirm-head">
                <span class="sect-confirm-warn-icon" aria-hidden="true">!</span>
                <h3>Confirm Forging (+${targetLvl})</h3>
            </div>
            <p class="sect-confirm-body">
                Attempt to forge <strong>${item.name}</strong> into <strong>${projected.name}</strong> at <strong>${prov.name}</strong>?
                ${willSplit ? "<br>Only <strong>1 copy</strong> will split from your stack." : ""}
            </p>
            <div class="bs-confirm-stats">
                <div><span>Success Chance</span><strong>${chancePct}%</strong></div>
                <div><span>Materials</span><strong>${fmtNum(qty)}× ${mat.name}</strong></div>
                <div><span>Spirit Stones</span><strong>${fmtNum(feeCoins)} SS</strong></div>
            </div>
            <p class="bs-destroy-warn">Failure destroys this item permanently. Consumed materials and Spirit Stones are not refunded.</p>
            <div class="sect-confirm-actions">
                <button type="button" class="w3-button sect-confirm-cancel-btn bs-cancel-btn">Cancel</button>
                <button type="button" class="w3-button sect-confirm-ok-btn is-forge bs-ok-btn">Begin Forging (15s)</button>
            </div>
        `;
        dialog.querySelector(".bs-cancel-btn").onclick = () => dialog.close();
        dialog.querySelector(".bs-ok-btn").onclick = () => {
            dialog.close();
            startForgeAttempt(prov.id, item.id, mat.id, qty, chancePct, feeCoins);
        };
        if (typeof dialog.showModal === "function") dialog.showModal();
    }

    function startForgeAttempt(provId, itemId, materialId, qty, chancePct, feeCoins) {
        const item = (gameData.inventory || []).find(i => i.id === itemId);
        const matCount = typeof window.getMaterialCount === "function" ? window.getMaterialCount(materialId) : 0;
        if (!item || matCount < qty || (gameData.coins || 0) < feeCoins) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast("Insufficient materials or Spirit Stones.");
            return;
        }
        const refusal = getRefusalInfo(provId, item);
        if (refusal) {
            currentDialogueOverride = refusal.quote;
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            return;
        }
        const projected = buildProjectedForgedItem(item, materialId, provId);
        if (!projected) return;

        // Deduct fees & materials upfront
        gameData.coins -= feeCoins;
        if (typeof window.consumeMaterial === "function") window.consumeMaterial(materialId, qty);

        const now = Date.now();
        gameData.activeForge = {
            villageId: provId,
            itemId: item.id,
            itemSnapshot: JSON.parse(JSON.stringify(item)),
            projectedSnapshot: JSON.parse(JSON.stringify(projected)),
            materialId,
            materialCount: qty,
            targetLevel: projected.forged.level,
            chancePct,
            feeCoins,
            startedAtMs: now,
            durationMs: FORGE_DURATION_MS,
            status: "forging",
            resultItemSnapshot: null,
        };
        lastHammerFrame = 1;
        hammerImpactTimer = 0;
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.updateUI === "function") window.updateUI(true);
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        startForgeAnimLoop();
    }

    function resolveActiveForge() {
        const af = gameData.activeForge;
        if (!af || af.status !== "forging") return;
        const roll = Math.random() * 100;
        const success = roll < af.chancePct;
        const inv = gameData.inventory || [];
        const idx = inv.findIndex(i => i.id === af.itemId);

        if (success) {
            const forgedItem = JSON.parse(JSON.stringify(af.projectedSnapshot));
            if (idx >= 0) {
                forgedItem.equipped = inv[idx].equipped === true;
                forgedItem.id = inv[idx].id;
                inv[idx] = forgedItem;
            } else {
                forgedItem.equipped = false;
                inv.push(forgedItem);
            }
            af.status = "success";
            af.resultItemSnapshot = forgedItem;
            gameData.blacksmithForges = (gameData.blacksmithForges || 0) + 1;
            if (typeof checkAchievements === "function") checkAchievements();
            if (typeof window.playUiSfx === "function") window.playUiSfx("bsSuccess");
            if (typeof addStoryEntry === "function") {
                addStoryEntry(`Forged ${forgedItem.name} (${af.chancePct}% odds) at ${getSmithProfile(af.villageId).smithName}'s anvil.`);
            }
        } else {
            if (idx >= 0) {
                const wasEquipped = inv[idx].equipped === true;
                inv.splice(idx, 1);
                if (wasEquipped && typeof getAttributes === "function") {
                    const maxHp = getAttributes().maxHealth;
                    if (gameData.playerHp > maxHp) gameData.playerHp = maxHp;
                }
            }
            af.status = "failed";
            af.resultItemSnapshot = af.itemSnapshot;
            if (selectedItemId === af.itemId) selectedItemId = null;
            if (typeof window.playUiSfx === "function") window.playUiSfx("bsFail");
            if (typeof addStoryEntry === "function") {
                addStoryEntry(`Forging failed (${af.chancePct}% odds): ${af.itemSnapshot?.name || "Item"} shattered forever.`);
            }
        }

        if (typeof renderInventory === "function") renderInventory();
        if (typeof updateUI === "function") updateUI(true);
        if (typeof saveGameData === "function") saveGameData();
        stopForgeAnimLoop();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
    }

    function stopForgeAnimLoop() {
        if (forgeAnimRaf) {
            cancelAnimationFrame(forgeAnimRaf);
            forgeAnimRaf = null;
        }
    }

    function startForgeAnimLoop() {
        stopForgeAnimLoop();
        const tick = () => {
            const af = gameData.activeForge;
            if (!af || af.status !== "forging") {
                forgeAnimRaf = null;
                return;
            }
            const elapsed = Math.max(0, Date.now() - af.startedAtMs);
            if (elapsed >= af.durationMs) {
                resolveActiveForge();
                return;
            }
            // Update progress bar & 3-frame hammering animation if currently viewing Blacksmith tab
            const bar = document.getElementById("bsForgeProgressFill");
            const lbl = document.getElementById("bsForgeProgressLabel");
            const sprite = document.getElementById("bsForgeHammerSprite");
            const pct = Math.min(100, (elapsed / af.durationMs) * 100);
            const remSec = Math.max(0, (af.durationMs - elapsed) / 1000).toFixed(1);
            if (bar) bar.style.width = `${pct.toFixed(2)}%`;
            if (lbl) lbl.textContent = `Forging... ${remSec}s`;

            // 1.0s per hammer strike cycle: 0..340ms frame 1 (wind-up), 340..560ms frame 2 (swing), 560..1000ms frame 3 (strike)
            const cyclePos = elapsed % 1000;
            const frame = cyclePos < 340 ? 1 : (cyclePos < 560 ? 2 : 3);
            if (frame !== lastHammerFrame) {
                lastHammerFrame = frame;
                if (sprite) {
                    const nextSrc = frame === 1 ? SPRITES.hammer1 : (frame === 2 ? SPRITES.hammer2 : SPRITES.hammer3);
                    if (sprite.getAttribute("src") !== nextSrc) sprite.src = nextSrc;
                }
                if (frame === 3 && !document.hidden) {
                    hammerImpactTimer += 1;
                    // Play crisp metallic anvil clang on EVERY single hammer strike
                    if (typeof window.playUiSfx === "function") {
                        window.playUiSfx("bsHammer");
                    }
                }
            }
            forgeAnimRaf = requestAnimationFrame(tick);
        };
        forgeAnimRaf = requestAnimationFrame(tick);
    }

    function clearForgeOutcome() {
        const af = gameData.activeForge;
        if (af && af.status === "success" && af.resultItemSnapshot?.id) {
            selectedItemId = af.resultItemSnapshot.id;
            selectedMaterialId = af.resultItemSnapshot.forged?.materialId || null;
            const owned = selectedMaterialId && typeof window.getMaterialCount === "function" ? window.getMaterialCount(selectedMaterialId) : 0;
            selectedMatQty = Math.max(1, Math.min(owned || 1, 1));
        }
        gameData.activeForge = null;
        currentDialogueOverride = "";
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
    }

    function renderBlacksmithTab(container, prov, isHere, isUnlocked) {
        if (!container || !prov) return;
        const smith = getSmithProfile(prov.id);
        const af = gameData.activeForge;

        // Resume active forge loop if reloading mid-forge
        if (af && af.status === "forging") {
            const elapsed = Date.now() - af.startedAtMs;
            if (elapsed >= af.durationMs) {
                resolveActiveForge();
                return;
            }
            startForgeAnimLoop();
        }

        const stage = document.createElement("div");
        stage.className = "bs-stage";
        stage.innerHTML = buildAnimatedForgeBackdropSvg();

        // 1. Active Forging View (ONLY centered 3-frame hammering sprite + 15s progress bar)
        if (af && af.status === "forging") {
            const elapsed = Math.max(0, Date.now() - af.startedAtMs);
            const pct = Math.min(100, (elapsed / af.durationMs) * 100);
            const remSec = Math.max(0, (af.durationMs - elapsed) / 1000).toFixed(1);
            const wrap = document.createElement("div");
            wrap.className = "bs-forging-center";
            wrap.innerHTML = `
                <div class="bs-forging-sprite-wrap">
                    <img id="bsForgeHammerSprite" class="bs-sprite-img bs-forging-sprite" src="${SPRITES.hammer1}" alt="Blacksmith hammering hot metal">
                </div>
                <p class="bs-forging-title">${af.projectedSnapshot?.name || "Forging Relic"}</p>
                <div class="progress-bar bs-forge-progress-bar">
                    <div id="bsForgeProgressFill" class="progress-fill current bs-forge-progress-fill" style="width:${pct.toFixed(2)}%"></div>
                    <span id="bsForgeProgressLabel" class="progress-text bs-forge-progress-label">Forging... ${remSec}s</span>
                </div>
            `;
            stage.appendChild(wrap);
            container.appendChild(stage);
            return;
        }

        // 2. Outcome View (Success or Failed sprite)
        if (af && (af.status === "success" || af.status === "failed")) {
            const isWin = af.status === "success";
            const itemData = af.resultItemSnapshot || af.itemSnapshot;
            const wrap = document.createElement("div");
            wrap.className = `bs-outcome-view ${isWin ? "is-success" : "is-failed"}`;
            wrap.innerHTML = `
                <div class="bs-outcome-sprite-wrap">
                    <img class="bs-sprite-img bs-outcome-sprite" src="${isWin ? SPRITES.success : SPRITES.failed}" alt="${isWin ? "Forging succeeded" : "Forging failed"}">
                </div>
                <div class="bs-outcome-card">
                    <h3>${isWin ? "Forge Complete!" : "Forging Failed"}</h3>
                    <p class="bs-outcome-sub">${isWin
                        ? `Successfully forged at ${af.chancePct}% odds. Item is now separated in your inventory.`
                        : `At ${af.chancePct}% odds, <strong>${itemData?.name || "your item"}</strong> shattered and was destroyed forever.`}</p>
                    <div class="bs-outcome-item-row">
                        <span class="bs-outcome-icon">${getForgeIconHtml(itemData)}</span>
                        <span class="bs-outcome-item-meta">
                            <strong>${itemData?.name || "Equipment"}</strong>
                            <span>${isWin ? `${itemData?.tier || "Common"} · Forged +${itemData?.forged?.level || 1}` : "Permanently Destroyed"}</span>
                        </span>
                        ${isWin ? `<button type="button" class="bs-info-btn bs-outcome-info-btn" aria-label="Inspect forged item"><span class="bs-info-short">!</span><span class="bs-info-label">Info</span></button>` : ""}
                    </div>
                    <button type="button" class="w3-button sect-travel-btn bs-outcome-continue-btn">${isWin ? "Forge Again" : "Back to Forge"}</button>
                </div>
            `;
            if (isWin) {
                wrap.querySelector(".bs-outcome-info-btn").onclick = () => {
                    openForgePreviewDialog(af.itemSnapshot, itemData, itemData.name);
                };
            }
            wrap.querySelector(".bs-outcome-continue-btn").onclick = clearForgeOutcome;
            stage.appendChild(wrap);
            container.appendChild(stage);
            return;
        }

        // 3. Idle / Setup View (compact Picsart sketch layout: zero scrolling)
        const item = getSelectedInventoryItem();
        if (selectedItemId && !item) {
            selectedItemId = null;
        }
        const lockedMatId = item?.forged?.materialId || null;
        if (lockedMatId) selectedMaterialId = lockedMatId;
        const mat = selectedMaterialId && typeof window.getMaterialById === "function"
            ? window.getMaterialById(selectedMaterialId)
            : null;
        const ownedMatQty = mat && typeof window.getMaterialCount === "function"
            ? window.getMaterialCount(mat.id)
            : 0;
        if (mat && ownedMatQty > 0) {
            selectedMatQty = Math.max(1, Math.min(ownedMatQty, selectedMatQty || 1));
        } else {
            selectedMatQty = 1;
        }

        const refusal = item ? getRefusalInfo(prov.id, item) : null;
        const curLvl = item ? getForgeLevel(item) : 0;
        const maxed = item && curLvl >= MAX_FORGE_LEVEL;
        const canBuild = item && mat && !refusal && !maxed;
        const projected = canBuild ? buildProjectedForgedItem(item, mat.id, prov.id) : null;
        const chancePct = canBuild ? computeForgeOdds(item, mat.id, selectedMatQty, prov.id) : 0;
        const feeCoins = canBuild ? computeForgeFee(item, prov.id, curLvl + 1) : 0;
        const canAfford = canBuild && ownedMatQty >= selectedMatQty && (gameData.coins || 0) >= feeCoins;
        const canForge = isUnlocked && isHere && canAfford;

        let bubbleText = currentDialogueOverride || smith.greeting;
        if (!isUnlocked) {
            bubbleText = "This forge is sealed until you unlock this village.";
        } else if (!isHere) {
            bubbleText = `${smith.greeting} Travel here first to light the kiln.`;
        } else if (refusal && !currentDialogueOverride) {
            bubbleText = refusal.quote;
        }

        // Sketch layout: grid areas arrange dialogue above head on desktop and beside sprite on compact mobile
        const layout = document.createElement("div");
        layout.className = "bs-sketch-layout";

        const charCol = document.createElement("div");
        charCol.className = "bs-char-col";
        charCol.innerHTML = `
            <div class="bs-char-sprite-wrap">
                <img class="bs-sprite-img bs-char-sprite" src="${SPRITES.idle}" alt="${smith.smithName}">
            </div>
        `;

        const refusalLabel = smith.refusedGroups.length
            ? `Refuses: ${smith.refusedGroups.map(g => REFUSAL_GROUPS[g].label).join(", ")}`
            : "Accepts all items";
        const trimmedDialogue = String(bubbleText || "").trim();
        const safeDialogue = /[.!?]$/.test(trimmedDialogue) ? trimmedDialogue : `${trimmedDialogue}.`;

        const dialogueBubble = document.createElement("div");
        dialogueBubble.className = `bs-top-dialogue${refusal ? " is-refusal" : ""}`;
        dialogueBubble.innerHTML = `
            <strong class="bs-dialogue-name">${smith.smithName}</strong>
            <span class="bs-dialogue-text">${safeDialogue}</span>
            <span class="bs-dialogue-perk">${smith.perkSummary} · ${refusalLabel}.</span>
        `;

        const controlsStack = document.createElement("div");
        controlsStack.className = "bs-controls-stack";

        const inputsRow = document.createElement("div");
        inputsRow.className = "bs-inputs-row";

        // Left slot: Equipment picker
        const itemSlot = document.createElement("button");
        itemSlot.type = "button";
        itemSlot.className = `bs-slot-box${item ? " is-filled" : ""}${refusal ? " is-refused" : ""}`;
        itemSlot.innerHTML = item ? `
            <span class="bs-slot-icon">${getForgeIconHtml(item)}</span>
            <span class="bs-slot-info">
                <strong class="bs-slot-name">${item.name}</strong>
                <span class="bs-slot-sub">${refusal ? "Refused" : (maxed ? "Max +10" : `+${curLvl} to +${curLvl + 1}`)}</span>
            </span>
        ` : `
            <span class="bs-slot-empty-plus">+</span>
            <span class="bs-slot-info">
                <strong class="bs-slot-name">Item</strong>
                <span class="bs-slot-sub">Pick 1 copy</span>
            </span>
        `;
        itemSlot.onclick = () => openItemPickerModal(prov);

        // Right slot: Material picker + compact qty stepper
        const matBox = document.createElement("div");
        matBox.className = `bs-slot-box bs-mat-slot${mat ? " is-filled" : ""}`;
        const matBtn = document.createElement("button");
        matBtn.type = "button";
        matBtn.className = "bs-mat-pick-btn";
        matBtn.innerHTML = mat ? `
            <span class="bs-slot-icon">${typeof window.getMaterialIconSvg === "function" ? window.getMaterialIconSvg(mat.id) : ""}</span>
            <span class="bs-slot-info">
                <strong class="bs-slot-name">${mat.name}</strong>
                <span class="bs-slot-sub">Have: x${fmtNum(ownedMatQty)}</span>
            </span>
        ` : `
            <span class="bs-slot-empty-plus">+</span>
            <span class="bs-slot-info">
                <strong class="bs-slot-name">Material</strong>
                <span class="bs-slot-sub">38 drops</span>
            </span>
        `;
        matBtn.onclick = () => openMaterialPickerModal(prov);
        matBox.appendChild(matBtn);

        if (mat && ownedMatQty > 0) {
            const stepper = document.createElement("div");
            stepper.className = "bs-qty-stepper";
            const minusBtn = document.createElement("button");
            minusBtn.type = "button";
            minusBtn.className = "bs-qty-btn";
            minusBtn.textContent = "-";
            minusBtn.disabled = selectedMatQty <= 1;
            minusBtn.onclick = e => {
                e.stopPropagation();
                selectedMatQty = Math.max(1, selectedMatQty - 1);
                if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
            };
            const qtyVal = document.createElement("span");
            qtyVal.className = "bs-qty-val";
            qtyVal.textContent = `x${fmtNum(selectedMatQty)}`;
            const plusBtn = document.createElement("button");
            plusBtn.type = "button";
            plusBtn.className = "bs-qty-btn";
            plusBtn.textContent = "+";
            plusBtn.disabled = selectedMatQty >= ownedMatQty || (canBuild && chancePct >= MAX_CHANCE_PCT);
            plusBtn.onclick = e => {
                e.stopPropagation();
                selectedMatQty = Math.min(ownedMatQty, selectedMatQty + 1);
                if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
            };
            const maxBtn = document.createElement("button");
            maxBtn.type = "button";
            maxBtn.className = "bs-qty-btn is-max";
            maxBtn.textContent = "Max";
            maxBtn.onclick = e => {
                e.stopPropagation();
                selectedMatQty = item ? Math.max(1, Math.min(ownedMatQty, computeMaxSafeQty(item, mat.id, prov.id))) : ownedMatQty;
                if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
            };
            stepper.append(minusBtn, qtyVal, plusBtn, maxBtn);
            matBox.appendChild(stepper);
        }

        inputsRow.append(itemSlot, matBox);

        const connector = document.createElement("div");
        connector.className = "bs-connectors";
        connector.setAttribute("aria-hidden", "true");
        connector.innerHTML = `<span class="bs-conn-fork"></span><span class="bs-conn-stem"></span>`;

        // Dark Result Preview box
        const resultBox = document.createElement("div");
        resultBox.className = `bs-result-box${projected ? " is-ready" : ""}`;
        if (projected) {
            resultBox.innerHTML = `
                <div class="bs-result-head">
                    <span class="bs-result-icon">${getForgeIconHtml(projected)}</span>
                    <div class="bs-result-meta">
                        <strong class="bs-result-name">${projected.name}</strong>
                        <span class="bs-result-sub">${projected.tier || "Common"} · +${projected.forged.level} · <b class="${chancePct >= 75 ? "is-good" : (chancePct >= 45 ? "is-mid" : "is-risk")}">${chancePct}%</b> · ${fmtNum(feeCoins)} SS · x${fmtNum(selectedMatQty)}</span>
                    </div>
                    <button type="button" class="bs-info-btn bs-result-info-btn" aria-label="Preview forged item stats"><span class="bs-info-short">!</span><span class="bs-info-label">Info</span></button>
                </div>
            `;
            resultBox.querySelector(".bs-result-info-btn").onclick = () => openForgePreviewDialog(item, projected);
        } else {
            const msg = refusal
                ? `Refused: ${refusal.groupLabel}. Pick another item.`
                : (maxed
                    ? "Item already at max +10 forge tier."
                    : "Select an item & material above to preview result.");
            resultBox.innerHTML = `<p class="bs-result-empty-line">${msg}</p>`;
        }

        // Dark Forge button directly below
        const forgeBtn = document.createElement("button");
        forgeBtn.type = "button";
        forgeBtn.className = "w3-button sect-travel-btn bs-forge-btn";
        forgeBtn.disabled = !canForge;
        forgeBtn.textContent = !projected
            ? "Forge"
            : (!isUnlocked ? "Village Locked" : (!isHere ? "Travel Here to Forge" : (!canAfford ? (ownedMatQty < selectedMatQty ? "Need Material" : "Need Spirit Stones") : `Forge (+${projected.forged.level}) · 15s`)));
        forgeBtn.onclick = () => {
            if (!canForge || !projected) return;
            openForgeConfirmDialog(prov, item, mat, selectedMatQty, chancePct, feeCoins, projected);
        };

        const riskLine = document.createElement("p");
        riskLine.className = "bs-result-warn";
        riskLine.textContent = projected ? "Max 95% odds · Failure destroys item forever" : "15s forge · Failure destroys item forever";

        controlsStack.append(inputsRow, connector, resultBox, forgeBtn, riskLine);
        layout.append(dialogueBubble, charCol, controlsStack);
        stage.appendChild(layout);
        container.appendChild(stage);
    }

    function isBlacksmithVillager(provId, villagerName) {
        if (!villagerName) return false;
        if (!hasVillageBlacksmith(provId)) return false;
        const target = getVillagerSmithName(provId);
        return villagerName === target || /smith|forge|armorer|artisan|shipwright|bellringer|mason/i.test(villagerName);
    }

    // Resume any saved active forge on load
    function initBlacksmithState() {
        if (typeof gameData === "undefined") return;
        if (gameData.activeForge && gameData.activeForge.status === "forging") {
            const elapsed = Date.now() - (gameData.activeForge.startedAtMs || 0);
            if (elapsed >= (gameData.activeForge.durationMs || FORGE_DURATION_MS)) {
                resolveActiveForge();
            } else {
                startForgeAnimLoop();
            }
        }
    }

    function hasVillageBlacksmith(provId) {
        return Object.prototype.hasOwnProperty.call(VILLAGE_SMITHS, provId);
    }

    window.VILLAGE_SMITHS = VILLAGE_SMITHS;
    window.hasVillageBlacksmith = hasVillageBlacksmith;
    window.renderBlacksmithTab = renderBlacksmithTab;
    window.isBlacksmithVillager = isBlacksmithVillager;
    window.getForgeIconHtml = getForgeIconHtml;
    window.getForgeIconElement = getForgeIconElement;
    window.openForgePreviewDialog = openForgePreviewDialog;
    window.initBlacksmithState = initBlacksmithState;
    window.resolveActiveForge = resolveActiveForge;
    window.getForgeLevel = getForgeLevel;
})();
