/* Five-Tier Cultivation Main Quest Saga (286 Quests across 14 Connected Arcs)
   - Tier 1 (Qi Gathering Realm, Act I): 8 Arcs, 70 Quests (M1 to M70)
     Arc 1: Lantern in the Mist (M1 to M9)
     Arc 2: Ash-Tide Stampede [Major Crisis Event] (M10 to M18 -> Unlocks Emberlands at M18)
     Arc 3: Kilns of Ember Gate (M19 to M27)
     Arc 4: Cinder Pit Awakening (M28 to M36 -> First Guardian Pixiu & Unlocks Jadewood Forest at M36)
     Arc 5: Jadewood Canopy (M37 to M45)
     Arc 6: Trail of Iron Needles (M46 to M53)
     Arc 7: Willow Bank Revelation (M54 to M61 -> Elder Han & Ashen Dao reveal at M58)
     Arc 8: Timber Bridge & Ash Gate (M62 to M70 -> Tier 1 Finale)
   - Tier 2 (Foundation Establishment Realm, Act II): 2 Arcs, 66 Quests (M71-M78, M96-M136, M154-M170)
     Arc 9: Ashen Border Counter-Strike (M71 to M78 -> Mortal Village only, unlocks Frostpeak Outpost at M78)
     Arc 10: Glacial Seal (58 Frostpeak-only quests -> Unlocks Azure River City at M170)
   - Tier 3 (Core Formation Realm, Act III): 2 Arcs, 70 Quests (M171 to M240)
     Arc 11: Tides of Xuanwu (M171 to M205 -> Second Guardian Xuanwu & Unlocks Cloudveil Summit at M205)
     Arc 12: Summit of Zhuque (M206 to M240 -> Third Guardian Zhuque, Tier 3 Finale & Unlocks Heavenly Capital at M240)
   - Tier 4 (Spirit Severing Realm, Act IV): 1 Arc, 67 Quests (Heavenly Capital only)
     Arc 13: Heavenly Dragon & Convergence (Fourth Guardian Dragon, Convergence Crisis, Tier 4 Finale)
   - Tier 5 (Immortal Ascension Realm, Act V): 1 Final Arc, 15 Quests (M361 to M375)
     Arc 14: Ashen Sanctum Reckoning (M361 to M375 -> Final Quest M375 defeats Ashen Dao Patriarch!)
   - Zero em-dashes, zero ASCII arrows. Elder Zhou stays strictly in his green robe. */
(function () {
    "use strict";

    const MQ = "assets/images/Main-Quest";
    const IMG = "assets/images";
    const ZHOU = `${MQ}/elder_zhou_green.webp`;
    const MV_NPC = `${MQ}/monk12.webp`;
    const EMB_ELDER = `${MQ}/monk10.webp`;
    const EMB_NPC = `${MQ}/monk15.webp`;
    const JW_ELDER = `${MQ}/monk17.webp`;
    const JW_NPC = `${MQ}/monk2.webp`;
    const FP_ELDER = `${MQ}/monk19.webp`;
    const FP_NPC = `${MQ}/monk3.webp`;
    const AZ_ELDER = `${MQ}/monk22.webp`;
    const AZ_NPC = `${MQ}/monk2.webp`;
    const CV_ELDER = `${MQ}/monk23.webp`;
    const CV_NPC = `${MQ}/monk8.webp`;
    const HC_ELDER = `${MQ}/monk26.webp`;
    const HC_NPC = `${MQ}/monk18.webp`;
    const PLAYER = `${IMG}/monk_player_bust.jpg?v=1`;
    const SHEN = `${MQ}/monk.webp`;
    const PATRIARCH = `${IMG}/boss_patriarch_ready.webp?v=2`;

    const VALID_MONK_IDX = [1, 2, 3, 4, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26];

    function getMonkSpriteUrl(idx) {
        const n = Number(idx) || 1;
        const safe = VALID_MONK_IDX.includes(n)
            ? n
            : VALID_MONK_IDX[Math.abs(n) % VALID_MONK_IDX.length];
        return safe <= 1 ? `${MQ}/monk.webp` : `${MQ}/monk${safe}.webp`;
    }

    const BEASTS = {
        hare: `${MQ}/beast_hare.webp?v=2`,
        fox: `${MQ}/beast_fox.webp?v=2`,
        boar: `${MQ}/beast_boar.webp?v=1`,
        wolf: `${MQ}/beast_wolf.webp?v=1`,
        viper: `${MQ}/beast_viper.webp?v=1`,
        crow: `${MQ}/beast_crow.webp?v=1`,
        moth: `${MQ}/beast_moth.webp?v=1`,
        ram: `${MQ}/beast_ram.webp?v=1`,
        owl: `${MQ}/beast_owl.webp?v=1`,
        beetle: `${MQ}/beast_beetle.webp?v=1`,
        hawk: `${MQ}/beast_hawk.webp?v=1`,
        crane: `${MQ}/beast_crane.webp?v=1`,
        lynx: `${MQ}/beast_lynx.webp?v=1`,
        bull: `${MQ}/beast_bull.webp?v=1`,
        jackal: `${MQ}/beast_jackal.webp?v=1`,
        mole: `${MQ}/beast_mole.webp?v=1`,
        eagle: `${MQ}/beast_eagle.webp?v=1`,
        locust: `${MQ}/beast_locust.webp?v=1`,
        jelly: `${MQ}/beast_jelly.webp?v=1`,
        ray: `${MQ}/beast_ray.webp?v=1`,
        basilisk: `${MQ}/beast_basilisk.webp?v=1`,
        harpy: `${MQ}/beast_harpy.webp?v=1`,
        chimera: `${MQ}/beast_chimera.webp?v=1`,
        sphinx: `${MQ}/beast_sphinx.webp?v=1`,
        scorpion: `${MQ}/beast_scorpion.webp?v=1`,
        hound: `${MQ}/beast_hound.webp?v=1`,
        golem: `${MQ}/beast_golem.webp?v=1`,
        serpent: `${MQ}/beast_serpent.webp?v=1`,
        turtle: `${MQ}/beast_turtle.webp?v=1`,
        stag: `${MQ}/beast_stag.webp?v=1`,
        roc: `${MQ}/beast_roc.webp?v=1`,
        drake: `${MQ}/beast_drake.webp?v=1`,
        crab: `${MQ}/beast_crab.webp?v=1`,
        spider: `${MQ}/beast_spider.webp?v=1`,
        phoenix: `${MQ}/beast_phoenix.webp?v=1`,
        yeti: `${MQ}/beast_yeti.webp?v=1`,
        siren: `${MQ}/beast_siren.webp?v=1`,
        leviathan: `${MQ}/beast_leviathan.webp?v=1`,
        wyrm: `${MQ}/beast_wyrm.webp?v=1`,
        kirin: `${MQ}/beast_kirin.webp?v=1`,
        lion: `${MQ}/beast_lion.webp?v=1`,
        osprey: `${MQ}/beast_osprey.webp?v=1`,
        elk: `${MQ}/beast_elk.webp?v=1`,
        wyvern: `${MQ}/beast_wyvern.webp?v=1`,
        sentinel: `${MQ}/beast_sentinel.webp?v=1`,
        craghorn: `${MQ}/beast_craghorn.webp?v=1`,
        stalker: `${MQ}/beast_stalker.webp?v=1`,
        tidal_dragon: `${MQ}/beast_tidal_dragon.webp?v=1`,
        horizon_sovereign: `${MQ}/beast_horizon_sovereign.webp?v=1`,
        sandstone_viper: `${MQ}/beast_sandstone_viper.webp?v=1`,
        coral_leviathan: `${MQ}/beast_coral_leviathan.webp?v=1`,
        solar_sphinx: `${MQ}/beast_solar_sphinx.webp?v=1`,
        red_chimera: `${MQ}/beast_red_chimera.webp?v=1`,
        cinderhorn_ram: `${MQ}/beast_cinderhorn_ram.webp?v=1`,
        jade_cloud_dragon: `${MQ}/beast_jade_cloud_dragon.webp?v=1`,
        icicle_golem: `${MQ}/beast_icicle_golem.webp?v=1`,
        sapphire_wyrm: `${MQ}/beast_sapphire_wyrm.webp?v=1`,
        harvest_kirin: `${MQ}/beast_harvest_kirin.webp?v=1`,
        winged_jackal: `${MQ}/beast_winged_jackal.webp?v=1`,
        rime_wyvern: `${MQ}/beast_rime_wyvern.webp?v=1`,
        sunflare_phoenix: `${MQ}/beast_sunflare_phoenix.webp?v=1`,
        thunder_roc: `${MQ}/beast_thunder_roc.webp?v=1`,
        glacier_wolf: `${MQ}/beast_glacier_wolf.webp?v=1`,
        obsidian_golem: `${MQ}/beast_obsidian_golem.webp?v=1`,
        world_eater_wyrm: `${MQ}/beast_world_eater_wyrm.webp?v=1`,
        abyssal_kirin: `${MQ}/beast_abyssal_kirin.webp?v=1`,
        rivermist_fox: `${MQ}/beast_rivermist_fox.webp?v=1`,
        azure_drake: `${MQ}/beast_azure_drake.webp?v=1`,
        frostveil_spider: `${MQ}/beast_frostveil_spider.webp?v=1`,
        snowcrest_yeti: `${MQ}/beast_snowcrest_yeti.webp?v=1`,
        celestial_lion: `${MQ}/beast_celestial_lion.webp?v=1`,
        ashdune_scorpion: `${MQ}/beast_ashdune_scorpion.webp?v=1`,
        pixiu: `${MQ}/beast_pixiu.webp?v=2`,
        xuanwu: `${MQ}/beast_xuanwu.webp`,
        zhuque: `${MQ}/beast_zhuque.webp`,
        dragon: `${MQ}/beast_jade_dragon.webp`
    };

    const TIER_META = {
        1: { title: "Act I : Qi Gathering", realm: "Qi Gathering", subtitle: "Lanterns & Ash-Tide", count: 70, arcs: [1, 8] },
        2: { title: "Act II : Foundation", realm: "Foundation Establishment", subtitle: "Shadows & Glacial Seal", count: 66, arcs: [9, 10] },
        3: { title: "Act III : Core Formation", realm: "Core Formation", subtitle: "Tides & Vermilion Summit", count: 70, arcs: [11, 12] },
        4: { title: "Act IV : Spirit Severing", realm: "Spirit Severing", subtitle: "Heavenly Dragon & Convergence", count: 65, arcs: [13, 13] },
        5: { title: "Act V : Ashen Sanctum", realm: "Immortal Ascension", subtitle: "Reckoning of the Patriarch", count: 15, arcs: [14, 14] }
    };

    const ARC_META = {
        1: { tier: 1, title: "Lantern in the Mist", locId: "mortal-village" },
        2: { tier: 1, title: "Ash-Tide Stampede", locId: "mortal-village" },
        3: { tier: 1, title: "Kilns of Ember Gate", locId: "emberlands" },
        4: { tier: 1, title: "Cinder Pit Awakening", locId: "emberlands" },
        5: { tier: 1, title: "Jadewood Canopy", locId: "jadewood-forest" },
        6: { tier: 1, title: "Trail of Iron Needles", locId: "jadewood-forest" },
        7: { tier: 1, title: "Willow Bank Revelation", locId: "jadewood-forest" },
        8: { tier: 1, title: "Timber Bridge & Ash Gate", locId: "jadewood-forest" },
        9: { tier: 2, title: "Ashen Border Counter-Strike", locId: "mortal-village" },
        10: { tier: 2, title: "Glacial Seal", locId: "frostpeak" },
        11: { tier: 3, title: "Tides of Xuanwu", locId: "azure-river-city" },
        12: { tier: 3, title: "Summit of Zhuque", locId: "cloudveil-summit" },
        13: { tier: 4, title: "Heavenly Dragon & Convergence", locId: "heavenly-capital" },
        14: { tier: 5, title: "Ashen Sanctum Reckoning", locId: "ashen-sanctum" }
    };

    function b(name, title, portrait, element, maxHp, baseAtk, defense, m1, m2) {
        return {
            name, title, portrait, element, maxHp: Math.round(maxHp * 2.5), baseAtk: Math.round(baseAtk * 2.5), defense,
            moves: [
                { name: m1[0], tag: m1[1], fx: m1[2], multiplier: m1[3], hits: m1[4] || 1 },
                { name: m2[0], tag: m2[1], fx: m2[2], multiplier: m2[3], hits: m2[4] || 1, pierce: Boolean(m2[5]), empowerNext: Boolean(m2[6]) }
            ]
        };
    }

    function mk(name, title, monkIdx, element, maxHp, baseAtk, defense, m1, m2, surgeIdx) {
        const enemy = {
            name, title, portrait: getMonkSpriteUrl(monkIdx), element, maxHp: Math.round(maxHp * 2.5), baseAtk: Math.round(baseAtk * 2.5), defense,
            moves: [
                { name: m1[0], tag: m1[1], fx: m1[2], multiplier: m1[3], hits: m1[4] || 1 },
                { name: m2[0], tag: m2[1], fx: m2[2], multiplier: m2[3], hits: m2[4] || 1, pierce: Boolean(m2[5]), empowerNext: Boolean(m2[6]) }
            ]
        };
        if (surgeIdx) {
            enemy.surgePortrait = getMonkSpriteUrl(surgeIdx);
            enemy.surgeLabel = "Awakened Ashen Aura";
        }
        return enemy;
    }

    function scaleStats(num) {
        // Smooth power curve across Q1..Q375 mapped cleanly to Qi Gathering -> Immortal Ascension
        let hp, atk, def, stones, qi, de;
        if (num <= 18) {
            const t = (num - 1) / 17;
            hp = Math.round((62 + t * 540) * 2.5);
            atk = Math.round((9 + t * 38) * 2.5);
            def = +(0.03 + t * 0.05).toFixed(2);
            stones = Math.round(32 + num * 24);
            qi = Math.round(28 + num * 22);
            de = num === 18 ? 1 : 0;
        } else if (num <= 70) {
            const t = (num - 19) / 51;
            hp = Math.round((640 + t * 5800) * 2.5);
            atk = Math.round((48 + t * 185) * 2.5);
            def = +(0.08 + t * 0.07).toFixed(2);
            stones = Math.round(260 + t * 4800);
            qi = Math.round(220 + t * 3900);
            de = num % 9 === 0 || num === 36 || num === 70 ? 1 : 0;
        } else if (num <= 170) {
            const t = (num - 71) / 99;
            hp = Math.round((5200 + t * 23000) * 2.5);
            atk = Math.round((220 + t * 660) * 2.5);
            def = +(0.14 + t * 0.05).toFixed(2);
            stones = Math.round(4200 + t * 42000);
            qi = Math.round(3500 + t * 36000);
            de = num % 10 === 0 ? 1 : 0;
        } else if (num <= 240) {
            const t = (num - 171) / 69;
            hp = Math.round((27500 + t * 54000) * 2.5);
            atk = Math.round((860 + t * 1550) * 2.5);
            def = +(0.18 + t * 0.04).toFixed(2);
            stones = Math.round(38000 + t * 120000);
            qi = Math.round(30000 + t * 98000);
            de = num % 7 === 0 ? 2 : 0;
        } else if (num <= 360) {
            const t = (num - 241) / 119;
            hp = Math.round((78000 + t * 185000) * 2.5);
            atk = Math.round((2350 + t * 3600) * 2.5);
            def = +(0.21 + t * 0.04).toFixed(2);
            stones = Math.round(135000 + t * 340000);
            qi = Math.round(110000 + t * 280000);
            de = num % 12 === 0 ? 2 : 0;
        } else {
            const t = (num - 361) / 14;
            hp = Math.round((260000 + t * 390000) * 2.5);
            atk = Math.round((5900 + t * 6200) * 2.5);
            def = +(0.23 + t * 0.04).toFixed(2);
            stones = Math.round(450000 + t * 550000);
            qi = Math.round(380000 + t * 480000);
            de = num === 375 ? 10 : (num % 3 === 0 ? 3 : 1);
        }
        const recStr = Math.max(10, Math.round(hp / 46));
        const recHp = Math.max(240, Math.round(atk * 22));
        return { hp, atk, def, recStr, recHp, stones, qi, de };
    }

    const QUEST_ELEMENT_MOVES = {
        earth: [["Rockfang Pounce", "Strike", "earth-quake", 1.1], ["Earthen Tremor", "Crush", "earth-quake", 1.28]],
        flame: [["Cinder Lash", "Burn", "flame-lash", 1.12], ["Caldera Burst", "Blast", "flame-lash", 1.3]],
        jade: [["Canopy Slash", "Rend", "jade-slash", 1.12], ["Vine Gale", "Sweep", "jade-slash", 1.3]],
        tide: [["Surge Fang", "Crash", "tide-surge", 1.12], ["Abyssal Breaker", "Pierce", "tide-surge", 1.32, 1, true]],
        thunder: [["Tempest Talon", "Zap", "thunder-arc", 1.14], ["Sky-Split Bolt", "Pierce", "thunder-arc", 1.35, 1, true]],
        void: [["Ash-Veil Strike", "Ambush", "void-rift", 1.14], ["Rift Cleave", "Pierce", "void-rift", 1.36, 1, true]],
        crimson: [["Blood-Censer Slash", "Rend", "crimson-slash", 1.16], ["Ashen Execution", "Pierce", "crimson-slash", 1.38, 1, true]],
        star: [["Astral Flare", "Radiant", "star-burst", 1.15], ["Starfall Seal", "Pierce", "star-ring", 1.4, 1, true]]
    };

    const ZONE_PRESETS = {
        "mortal-village": {
            elder: ZHOU, elderName: "Elder Zhou", elderRole: "Village Elder",
            npc: MV_NPC, npcNames: ["Blacksmith Wu", "Herbalist Su", "Scout Fen", "Baker Ming", "Peddler Qiao"],
            pins: [
                { name: "South Meadow Fence", x: 16.2, y: 26.8 },
                { name: "East Mill Brook", x: 19.6, y: 23.0 },
                { name: "West Hedgerow Gate", x: 14.8, y: 21.6 },
                { name: "Mortal Riverbend", x: 19.4, y: 18.4 },
                { name: "Basalt Quarry Foothills", x: 20.4, y: 25.4 },
                { name: "Pilgrim Crossroad", x: 11.4, y: 22.8 },
                { name: "West Hearthlands Lane", x: 15.2, y: 23.4 },
                { name: "North Orchard Ditch", x: 18.0, y: 18.4 },
                { name: "Dusk Orchard Ridge", x: 15.2, y: 24.0 },
                { name: "Stone Ford Crossing", x: 19.6, y: 24.4 },
                { name: "Millbrook Riverbed", x: 19.2, y: 20.6 },
                { name: "West Hedgerow Cairn", x: 14.9, y: 20.4 },
                { name: "Clover Pasture Stiles", x: 14.4, y: 23.0 },
                { name: "Old Granary Well", x: 17.4, y: 21.2 },
                { name: "Turnip Furrow Path", x: 13.8, y: 19.5 },
                { name: "Dusk Hill Watchpost", x: 15.8, y: 24.4 },
                { name: "Mossy Sluice Gate", x: 18.8, y: 21.8 },
                { name: "Lower Quarry Creek", x: 21.2, y: 23.8 },
                { name: "Plum Grove Corner", x: 15.8, y: 19.2 },
                { name: "Basalt Pass Gate", x: 20.4, y: 26.2 }
            ],
            beasts: [
                ["Duskfang Hare", BEASTS.hare, "earth"],
                ["Cinderstep Fox", BEASTS.fox, "flame"],
                ["Lantern Beetle", BEASTS.beetle, "earth"],
                ["Ironback Boar", BEASTS.boar, "earth"],
                ["Meadow Viper", BEASTS.viper, "jade"],
                ["Whispering Crow", BEASTS.crow, "void"],
                ["Ash-Tusk Lynx", BEASTS.lynx, "crimson"]
            ]
        },
        "emberlands": {
            elder: EMB_ELDER, elderName: "Smith Huan", elderRole: "Furnace Master",
            npc: EMB_NPC, npcNames: ["Ash Keeper Lu", "Caravaner Di", "Fletcher Rao", "Kennelmaster Jin", "Water-Bearer An"],
            pins: [
                { name: "Dunes Outpost Tent", x: 24.5, y: 31.8 },
                { name: "Scorched Ash-Dune", x: 19.2, y: 36.6 },
                { name: "Cinder Pit Caldera", x: 26.4, y: 35.8 },
                { name: "Sulfur Fissure Ridge", x: 18.4, y: 33.4 },
                { name: "Timber Pass Head", x: 29.8, y: 25.4 },
                { name: "Ash-Smoke Chimney", x: 25.4, y: 33.4 },
                { name: "Sulfur Cart Ridge", x: 27.6, y: 35.8 },
                { name: "Red-Sand Caravan Track", x: 20.6, y: 31.2 },
                { name: "Obsidian Core Slag", x: 24.6, y: 36.2 },
                { name: "Basalt Watchtower", x: 21.4, y: 29.6 },
                { name: "Thermal Gorge Trail", x: 27.0, y: 30.8 },
                { name: "Soot Smelter Hollow", x: 25.8, y: 34.8 },
                { name: "Dry Cistern Basin", x: 20.2, y: 34.8 },
                { name: "Cracked Flue Terrace", x: 23.6, y: 36.4 },
                { name: "Copper Wind Arch", x: 17.6, y: 35.0 },
                { name: "Quarry Crucible Rim", x: 28.2, y: 33.2 },
                { name: "Hot Spring Vent", x: 23.0, y: 31.0 },
                { name: "Bellows Yard Gate", x: 21.8, y: 33.6 },
                { name: "Caldera Shade Canopy", x: 24.2, y: 33.0 },
                { name: "Timber Slope Cairn", x: 29.2, y: 27.2 }
            ],
            beasts: [
                ["Ashdune Scorpion", BEASTS.ashdune_scorpion, "flame"],
                ["Molten Hound", BEASTS.hound, "flame"],
                ["Emberfeather Hawk", BEASTS.hawk, "flame"],
                ["Obsidian Golem", BEASTS.obsidian_golem, "earth"],
                ["Crimson Cliff Drake", BEASTS.drake, "crimson"],
                ["Cinderhorn Ram", BEASTS.cinderhorn_ram, "flame"],
                ["Red-Ash Chimera", BEASTS.red_chimera, "crimson"]
            ]
        },
        "jadewood-forest": {
            elder: JW_ELDER, elderName: "Warden Lin", elderRole: "Forest Captain",
            npc: JW_NPC, npcNames: ["Herbalist Mei", "Woodcutter Bo", "Tracker Lan", "Scribe Yan", "Weaver Qiu"],
            pins: [
                { name: "Northern Pine Ridge", x: 36.4, y: 7.4 },
                { name: "Mirror Basin Springs", x: 39.8, y: 12.6 },
                { name: "Willow Bank Clearing", x: 33.6, y: 11.4 },
                { name: "Deep Marsh Hollow", x: 42.6, y: 13.8 },
                { name: "Timber Gorge Bridge", x: 46.8, y: 8.6 },
                { name: "Old Cedar Canopy", x: 35.8, y: 9.2 },
                { name: "Fern-Choked Shrine", x: 38.4, y: 10.8 },
                { name: "Jade Ravine Bend", x: 41.2, y: 8.4 },
                { name: "Sap-Bleed Lantern Post", x: 34.6, y: 13.0 },
                { name: "Bronze Bell Glade", x: 40.4, y: 10.2 },
                { name: "East Timber Wells", x: 43.4, y: 11.0 },
                { name: "Pine Crossing Ford", x: 44.8, y: 12.4 },
                { name: "Boundary Cedar Row", x: 41.2, y: 11.4 },
                { name: "Jade Cliff Footpath", x: 36.8, y: 13.6 },
                { name: "Silver Seal Bend", x: 39.0, y: 8.8 },
                { name: "Willow Bank Mill", x: 33.8, y: 11.4 },
                { name: "Twin Pine Bastion", x: 45.6, y: 9.8 },
                { name: "Timber Pass Watch", x: 47.4, y: 10.6 },
                { name: "Cedar Altar Clearing", x: 37.2, y: 12.0 },
                { name: "Ash-Gate Timber Bastion", x: 46.8, y: 8.8 }
            ],
            beasts: [
                ["Mossback Elk", BEASTS.elk, "jade"],
                ["Hollowbark Wolf", BEASTS.wolf, "jade"],
                ["Stormhorn Stag", BEASTS.stag, "thunder"],
                ["Mistwing Moth", BEASTS.moth, "void"],
                ["Verdant Coil Serpent", BEASTS.serpent, "jade"],
                ["Jade Marsh Serpent", BEASTS.sandstone_viper, "jade"],
                ["Ash-Root Basilisk", BEASTS.basilisk, "void"],
                ["Spire Stalker", BEASTS.stalker, "crimson"]
            ]
        },
        "frostpeak": {
            elder: FP_ELDER, elderName: "Prior Kang", elderRole: "Ice Monk",
            npc: FP_NPC, npcNames: ["Scout Nuo", "Furrier Han", "Mason Pei", "Observer Wen", "Novice Ru"],
            pins: [
                { name: "Eastern Glacier Ledge", x: 80.2, y: 7.6 },
                { name: "Hollow Signal Tower", x: 77.6, y: 4.9 },
                { name: "Snowcrest High Cavern", x: 71.2, y: 4.8 },
                { name: "Frozen Relay Pass", x: 81.8, y: 8.8 },
                { name: "Frost Altar Stairs", x: 74.0, y: 6.4 },
                { name: "Rimewing Roost Shelf", x: 73.2, y: 4.2 },
                { name: "Icicle Hall Crevasse", x: 78.8, y: 6.8 },
                { name: "White-Out Watchpost", x: 75.0, y: 4.4 },
                { name: "Cold Stone Stairway", x: 74.6, y: 8.0 },
                { name: "Shattered Lantern Ridge", x: 79.4, y: 5.4 },
                { name: "Frozen Vein Spur", x: 72.4, y: 6.8 },
                { name: "Permafrost Valley Floor", x: 76.8, y: 8.4 },
                { name: "Blue Ice Siphon Shelf", x: 80.6, y: 4.6 },
                { name: "Winter Gorge Crossing", x: 70.6, y: 6.2 },
                { name: "Ice-Mirror Shrine", x: 75.4, y: 7.2 },
                { name: "Northern Frost Barricade", x: 78.2, y: 3.8 },
                { name: "Glacial Bridge Arch", x: 82.4, y: 6.6 },
                { name: "Howling Gap Overlook", x: 72.0, y: 8.4 },
                { name: "Cold-Iron Beacon Cairn", x: 77.0, y: 3.6 },
                { name: "Seal-Altar Outer Ring", x: 76.2, y: 6.6 }
            ],
            beasts: [
                ["Glacier Wolf", BEASTS.glacier_wolf, "tide"],
                ["Rimewing Owl", BEASTS.owl, "void"],
                ["Icicle Golem", BEASTS.icicle_golem, "tide"],
                ["Permafrost Stag", BEASTS.stag, "thunder"],
                ["Frostveil Spider", BEASTS.frostveil_spider, "void"],
                ["Snowcrest Yeti", BEASTS.snowcrest_yeti, "earth"],
                ["Rime-Scale Wyvern", BEASTS.rime_wyvern, "tide"],
                ["Ironcrag Craghorn", BEASTS.craghorn, "earth"]
            ]
        },
        "azure-river-city": {
            elder: AZ_ELDER, elderName: "Magistrate Shen", elderRole: "Port Governor",
            npc: AZ_NPC, npcNames: ["Captain Tao", "Dockhand Gu", "Shipwright Lian", "Broker Song", "Tea Lady Yin"],
            pins: [
                { name: "East Lantern Wharf", x: 81.4, y: 21.8 },
                { name: "Mist-Reed Shoals", x: 83.2, y: 18.6 },
                { name: "Moon-Tide Island", x: 84.4, y: 23.4 },
                { name: "Black Tortoise Altar", x: 82.0, y: 16.4 },
                { name: "Harbor Stone Causeway", x: 76.2, y: 23.8 },
                { name: "Salt-Barge Drydock", x: 78.0, y: 21.0 },
                { name: "Delta Sandbar Spit", x: 82.6, y: 20.4 },
                { name: "Pearl Quay Customs", x: 79.8, y: 24.0 },
                { name: "South Floodgate Lock", x: 75.4, y: 22.2 },
                { name: "Osprey Cliff Pier", x: 84.8, y: 19.6 },
                { name: "Coral Strait Breakwater", x: 85.2, y: 21.8 },
                { name: "River-Gate Boom Chain", x: 77.2, y: 19.4 },
                { name: "Sunken Hull Lagoon", x: 81.0, y: 18.0 },
                { name: "West Dock Granary", x: 76.8, y: 24.6 },
                { name: "Sapphire Trench Eddy", x: 83.6, y: 24.8 },
                { name: "Blue Bay Beacon", x: 80.4, y: 25.2 },
                { name: "Reed-Bed Anchorage", x: 78.4, y: 17.6 },
                { name: "Estuary Ferry Slip", x: 75.8, y: 20.4 },
                { name: "Harbor Bell Pavilion", x: 79.0, y: 23.2 },
                { name: "Cloud-Step Dock Pass", x: 74.2, y: 23.6 }
            ],
            beasts: [
                ["Rivermist Fox", BEASTS.rivermist_fox, "tide"],
                ["Tideclaw Crab", BEASTS.crab, "tide"],
                ["Spirit-current Turtle", BEASTS.turtle, "tide"],
                ["Riverbank Wyvern", BEASTS.wyvern, "tide"],
                ["Azure Drake", BEASTS.azure_drake, "tide"],
                ["Sapphire Trench Wyrm", BEASTS.sapphire_wyrm, "tide"],
                ["Coral-Fang Leviathan", BEASTS.coral_leviathan, "tide"],
                ["Lagoon Spine Ray", BEASTS.ray, "tide"],
                ["Atoll-Pearl Jelly", BEASTS.jelly, "void"],
                ["Reef-Mist Siren", BEASTS.siren, "tide"],
                ["Salt-Mist Osprey", BEASTS.osprey, "thunder"]
            ]
        },
        "cloudveil-summit": {
            elder: CV_ELDER, elderName: "Keeper Bai", elderRole: "Shrine Steward",
            npc: CV_NPC, npcNames: ["Guide Chen", "Bellringer He", "Painter Xu", "Disciple Tang", "Mason Wei"],
            pins: [
                { name: "South Cloud Stairs", x: 52.8, y: 25.4 },
                { name: "West Wind Bell Tower", x: 52.2, y: 19.6 },
                { name: "East Jade Bell Tower", x: 58.6, y: 21.0 },
                { name: "Sky-Gate Terrace", x: 55.2, y: 21.4 },
                { name: "Peak Cloud Overlook", x: 57.8, y: 24.4 },
                { name: "Thundercloud Landing", x: 53.6, y: 20.8 },
                { name: "Silver Bell Courtyard", x: 55.8, y: 23.2 },
                { name: "Galehorn Stone Span", x: 51.4, y: 22.4 },
                { name: "Mist-Gorge Suspended Walk", x: 56.8, y: 20.0 },
                { name: "White Step Precipice", x: 53.0, y: 24.0 },
                { name: "Sun-Crest Spur", x: 57.4, y: 19.2 },
                { name: "Pine-Cloud Shelf", x: 51.8, y: 24.2 },
                { name: "Upper Shrine Lanterns", x: 54.8, y: 22.4 },
                { name: "Cloudsea Watch Platform", x: 58.2, y: 22.8 },
                { name: "Crane Feather Roost", x: 53.4, y: 18.8 },
                { name: "Fire-Vein Altar", x: 56.0, y: 24.6 },
                { name: "Storm-Beacon Arch", x: 54.2, y: 20.0 },
                { name: "Horizon Stone Rail", x: 52.4, y: 21.0 },
                { name: "Zhuque Sky Perch", x: 56.2, y: 19.2 },
                { name: "Cloudveil Imperial Pass", x: 59.0, y: 24.8 }
            ],
            beasts: [
                ["Cloudpiercer Eagle", BEASTS.eagle, "thunder"],
                ["Galehorn Ram", BEASTS.ram, "earth"],
                ["Skyveil Crane", BEASTS.crane, "jade"],
                ["Thunder Roc", BEASTS.thunder_roc, "thunder"],
                ["Arch-Span Harpy", BEASTS.harpy, "thunder"],
                ["Stormhorn Cloud-Bull", BEASTS.bull, "thunder"],
                ["Ridge Crystal Golem", BEASTS.golem, "earth"]
            ]
        },
        "heavenly-capital": {
            elder: HC_ELDER, elderName: "Chancellor Yu", elderRole: "Court Scribe",
            npc: HC_NPC, npcNames: ["Guard Captain Zhao", "Archivist Mo", "Artisan Qin", "Astrologer Ling", "Gate Captain Sun"],
            pins: [
                { name: "Imperial South Terrace", x: 84.5, y: 34.1 },
                { name: "Astral Star Courtyard", x: 82.8, y: 32.6 },
                { name: "Jade Seal Archway", x: 86.0, y: 32.8 },
                { name: "Golden Lantern Bridge", x: 81.2, y: 35.2 },
                { name: "Dragon Cloud Overlook", x: 85.4, y: 35.8 },
                { name: "Imperial Canal Walk", x: 80.2, y: 33.4 },
                { name: "Star-Map Conclave Hall", x: 83.8, y: 31.4 },
                { name: "West Marble Cloister", x: 81.4, y: 31.8 },
                { name: "East Pillar Promenade", x: 86.6, y: 34.4 },
                { name: "Palace Belfry Pavilion", x: 84.2, y: 36.4 },
                { name: "Outer Marble Gatehouse", x: 79.8, y: 34.6 },
                { name: "Sunflare Avian Perch", x: 86.8, y: 31.6 },
                { name: "Broken Seal Library", x: 82.2, y: 34.0 },
                { name: "Capital River Crossing", x: 80.6, y: 36.2 },
                { name: "Upper Cloud Terrace", x: 85.0, y: 30.8 },
                { name: "Crown Courtyard Steps", x: 83.4, y: 34.8 },
                { name: "Jade Spire Forecourt", x: 87.2, y: 33.2 },
                { name: "Forbidden Decree Wing", x: 81.8, y: 30.8 },
                { name: "Dragon Cloud Terrace", x: 85.4, y: 35.8 },
                { name: "Ashen Causeway Gate", x: 79.0, y: 36.6 }
            ],
            beasts: [
                ["Sunflare Phoenix", BEASTS.sunflare_phoenix, "flame"],
                ["Jade Cloud Dragon", BEASTS.jade_cloud_dragon, "jade"],
                ["Abyssal Kirin", BEASTS.abyssal_kirin, "void"],
                ["Celestial Lion", BEASTS.celestial_lion, "star"],
                ["Astral Sentinel", BEASTS.sentinel, "star"],
                ["World-Eater Wyrm", BEASTS.world_eater_wyrm, "void"],
                ["Solar Sphinx", BEASTS.solar_sphinx, "star"],
                ["Harvest Kirin", BEASTS.harvest_kirin, "jade"],
                ["Horizon Reef Sovereign", BEASTS.horizon_sovereign, "tide"],
                ["Winged Mirage Jackal", BEASTS.winged_jackal, "flame"],
                ["Dune Mirage Locust", BEASTS.locust, "earth"],
                ["Sandstone Viper", BEASTS.sandstone_viper, "earth"],
                ["Oasis Jackal", BEASTS.jackal, "flame"],
                ["Red Chimera", BEASTS.chimera, "crimson"],
                ["Frostbite Tunnel Mole", BEASTS.mole, "earth"],
                ["Gilded Sphinx", BEASTS.sphinx, "star"],
                ["Horizon Leviathan", BEASTS.leviathan, "tide"],
                ["Ancient Roc", BEASTS.roc, "thunder"],
                ["Ashfang Wyrm", BEASTS.wyrm, "crimson"],
                ["Imperial Kirin", BEASTS.kirin, "star"],
                ["Solar Phoenix", BEASTS.phoenix, "flame"]
            ]
        },
        "ashen-sanctum": {
            elder: SHEN, elderName: "Sect Watcher Shi", elderRole: "Sanctum Scout",
            npc: HC_NPC, npcNames: ["Penitent Scribe", "Seal Watcher", "Broken-Chain Monk"],
            pins: [
                { name: "Causeway of Cinders", x: 61.8, y: 40.6 },
                { name: "First Ash-Brazier Arch", x: 62.6, y: 41.0 },
                { name: "Broken Tablet Gate", x: 63.2, y: 40.2 },
                { name: "Ash-Iron Gatehouse", x: 63.6, y: 41.2 },
                { name: "Chain-Bound Terrace", x: 64.2, y: 40.8 },
                { name: "Pale Chain Walk", x: 64.8, y: 41.4 },
                { name: "Shattered Seal Bridge", x: 65.4, y: 40.4 },
                { name: "Sanctum Rune Pillar", x: 64.2, y: 42.0 },
                { name: "Hall of Ash-Iron Shields", x: 65.8, y: 41.0 },
                { name: "Fallen Brazier Alcove", x: 66.2, y: 40.6 },
                { name: "Patriarch's Courtyards", x: 66.6, y: 41.8 },
                { name: "Inner Threshold Watch", x: 65.2, y: 42.2 },
                { name: "Twin Warden Stairs", x: 64.0, y: 41.6 },
                { name: "Threshold of the Patriarch", x: 64.5, y: 41.5 },
                { name: "Ashen Throne Dais", x: 64.5, y: 41.5 }
            ],
            beasts: [
                ["Abyssal Kirin", BEASTS.abyssal_kirin, "void"],
                ["World-Eater Wyrm", BEASTS.world_eater_wyrm, "void"],
                ["Obsidian Golem", BEASTS.obsidian_golem, "crimson"],
                ["Astral Sentinel", BEASTS.sentinel, "star"],
                ["Sunflare Phoenix", BEASTS.sunflare_phoenix, "flame"],
                ["Horizon Reef Sovereign", BEASTS.horizon_sovereign, "tide"]
            ]
        }
    };

    const TITLES_BY_ARC = {
        1: [
            "Lantern in the Mist",
            "South Meadow Pest Purge",
            "Spirit Charcoal for the Apothecary",
            "East Mill Viper Ambush",
            "Hedgerow Ash Footprints",
            "Beggar Shen's Gate Warning",
            "Unfamiliar Faces in the Lane",
            "Missing Baker of Hearthlands",
            "Ambush at Baker Ming's Cart"
        ],
        2: [
            "Censers Beneath the Riverbed",
            "Ash-Tide Stampede: Four-Front Defense",
            "Purging the Millbrook Pack",
            "Pilgrim Supply Caravan Escort",
            "Frenzied Boars of Western Downs",
            "Beacon Relays Along Dusk Hill",
            "Forged Tallies at Mortal Gate",
            "Smoke Beneath Quarry Ridge",
            "Opening Basalt Pass"
        ],
        3: [
            "Water Skins for Smith Huan",
            "Scorched Perimeter Patrol",
            "The Stamped Censer Trail",
            "Ashwind Dunes Rescue",
            "Sulfur Vent Pack Purge",
            "Red-Sand Caravan Escort",
            "Quarry Furnace Intrusion",
            "Obsidian Core Smelters",
            "Foundry Gate Vanguard"
        ],
        4: [
            "Emberlands Supply Caravan",
            "Ashen Crucible Sabotage",
            "Obsidian Kiln Bastion",
            "Scourge of the Cinderhorn Packs",
            "Thermal Gorge Courier Hunt",
            "Obsidian Tunnel Wardens",
            "Horned Pixiu of the Cinder Pit",
            "Soot Couriers on Timber Slope",
            "Timber Road Blockade"
        ],
        5: [
            "Canopy Patrol Rescue",
            "Three Hermits of Mirror Basin",
            "Mossback Elk Stampede",
            "Cedar Resin for Weaver Qiu",
            "Clearing the Fern-Choked Shrine",
            "Three Canopy Trail Decoys",
            "Silent Scouts of Jade Ravine",
            "Sap-Bleed Lantern Restoration",
            "Stinging Sap & Creek Logs"
        ],
        6: [
            "Poisoned Wells of East Timber",
            "Trail of the Iron Needles",
            "Venom of the Deep Marsh",
            "Missing Forager of Jadewood",
            "Jadewood Supply Caravan",
            "Sap-Gate Timber Palisade",
            "Bark Notches Toward Willow Bank",
            "Unmasking the Silver Seal"
        ],
        7: [
            "Lanterns of Willow Bank",
            "Whispering Loom Ambush",
            "Silent Blades Outside the Mill",
            "Warden Lin's Counter-Raid",
            "Elder Han & The Ashen Dao",
            "Securing the Broken Needle Ledger",
            "Courier Warning to West Hearthlands",
            "Standing Watch at Jadewood Gate"
        ],
        8: [
            "Soot Raiders at Timber Bridge",
            "Flaming Arrows Above the Gorge",
            "Siege of the Twin Pine Bastion",
            "Ash-Fed Beasts of Timber Pass",
            "Breaking the Red-Sash Phalanx",
            "Hold the Bridgehead Lanterns",
            "First Seal Pact at Cedar Altar",
            "Rallying the Hearthland Militia",
            "Gate of the Ash Vanguard"
        ]
    };

    const EXTRA_CONCEPT_PREFIXES = {
        9: [
            "Lantern Watch at Clover Stiles", "Soot Beneath the Old Granary", "Dusk Hill Signal Relay", "Plum Grove Night Runners",
            "Lower Quarry Pack Hunt", "Red-Thread Ledger Seizure", "Turnip Road Convoy Escort", "Frostpeak Dispatch at the Sluice"
        ],
        10: [
            "Brazier Oil for Frostpeak", "The Hollow Signal Tower", "Blizzard Ridge Rescue", "Glacial Pass Seal Breakers", "Eastern Ice Ledge Pack",
            "Rimewing Perch Sweep", "Icicle Hall Ambush", "Frostveil Web Clearing", "Lampwright & Sled Driver", "White-Out Watchpost",
            "Frost-Wall Beacon Bastion", "Shattered Lantern Ridge", "Prior's Brazier Escort", "Missing Tailor of Frostpeak", "Frostpeak Supply Caravan",
            "Permafrost Herd Purge", "Snowcrest Cavern Clear", "Blue Ice Siphon Break", "Glacial Fissure Clue", "Rime-Scale Cliff Duel",
            "Winter Gorge Patrol", "Ice-Mirror Shrine", "Northern Frost Barricade", "Crystal Prism Recovery", "Blizzard Beast Pack",
            "Heated Prism Lenses", "Glacial Bridge Skirmish", "Howling Gap Defense", "Frozen Banner Raid", "Northern Frost Bastion",
            "Snowdrift Hermit Relief", "Frost-Chain Breakers", "Novice Bo's Cipher", "Icicle Hall Assault", "Pale Scribe Cell",
            "Cold-Iron Beacon Hold", "White Cliff Beasts", "Tundra Ridge Push", "Shattered Glacier Gate", "Winter-Seal Recon",
            "Whiteout Snare on the Ledge", "Mortal Village Relief", "East Mill Soot Sweep", "Quarried Iron Recovery", "Lantern Gate Vigil",
            "Smith Huan's Ember Aid", "Red-Sand Caravan Watch", "Sulfur Vent Blockade", "Dune Siphon Dismantle", "Cinder Pit Aftershock",
            "Hearthland Grain Escort", "Millbrook Ash Scouring", "Western Downs Patrol", "Caldera Forge Relief", "Obsidian Gate Repair",
            "Shattered Cistern Guard", "Lower Quarry Warning", "Dunes Outpost Alert", "Ash-Vein Extraction", "Frozen Bell Resonance",
            "Avalanche Pass Clear", "High Peak Gauntlet", "Ice Monk Vanguard", "Frost-Line Perimeter Raid", "Glacier Approach Push",
            "Seal-Altar Outer Ring", "Glacial Throne Ascent", "Xuanwu Echo Awakening", "Northern Frost Shatter", "Snowcrest Border Pact",
            "Ice-Mirror Citadel Bastion", "Cold-Vein Reclamation", "Hierophant Outer Watch", "Frostpeak Gate Defense", "Frostpeak Citadel Purge"
        ],
        11: [
            "Harbor Ledger Dispatch", "Crimson Sails in Mist-Reed", "East Pier Smuggler Sweep", "Reef Lantern Skirmish", "Tideclaw Shoal Clear",
            "Spirit Turtle Defense", "Estuary Barge Guard", "Lower Docks Smuggler Trio", "Moon-Tide Conclave Duel", "Sapphire Trench Sweep",
            "Azure Wave Skirmish", "Stolen from Moon-Tide Piers", "Azure River Supply Caravan", "Harbor Teahouse Whispers", "Port Warehouse Clash",
            "Ashen Salt-Barge Sink", "Coral Strait Vanguard", "River Delta Buoy Search", "Floodgate Siphon Break", "Delta Fog Ambush",
            "River-Gate Boom Bastion", "Mist-Reed Shoals Trap", "West Dock Barge Rescue", "Osprey Cliff Sweep", "Tide-Chain Assault",
            "Night Ferryman of East Quay", "Estuary Rift Skirmish", "Crimson Junk Boarding", "Sea-Mist Patrol", "Black Tortoise Xuanwu Trial",
            "Blue Bay Beast Purge", "Shattered Anchor Clash", "Delta Seal Bastion", "Tide-Line Conqueror", "Cloud-Step Dock Pass"
        ],
        12: [
            "Summit Stair Rescue", "Echoes of the Silver Bell", "Galehorn Bridge Defense", "Cloudpiercer Nest Sweep", "Thundercloud Watch",
            "High Wind Bastion", "Belfry Ropes & Bitter Oil", "Lightning Ridge Assault", "Mist-Gorge Siphon Break", "Twin Bell Tower Defense",
            "Cloudveil Sentinel Gauntlet", "White Step Skirmish", "Artist Vanished Above the Mist", "Tempest Wing Purge", "Shrine Lantern Brushstrokes",
            "Storm-Beacon Rekindling", "Three Mist-Peak Prayer Shrines", "Cloudsea Platform Duel", "Cloudveil Supply Caravan", "Thunder Roc Roost",
            "Silver-Mist Beast Pack", "Eastern Wind Watchtower", "Western Peak Skirmish", "Bitter Incense at the Shrine", "Sun-Crest Spur Clear",
            "Ash-Inquisitor Strike", "Cloud Overlook Ambush", "Horizon Wind Bastion", "Vermilion Feather Hunt", "Vermilion Bird Zhuque Awakening",
            "Fire-Vein Sanctum Sweep", "Cloudgate Siphon Shatter", "Ashen Summit Captain", "Seal of Flame Resonance", "Cloudveil Imperial Pass"
        ],
        13: [
            "Imperial Courtyard Briefing", "Blood Skull Heretics", "Golden Gate Security Sweep", "Marble Terrace Clash", "Astral Star Courtyard",
            "Hearthland Frontier Watch", "Solar Courtyard Defense", "Azure Dragon Leyline Check", "Siphon Probe at Emberlands", "Jadewood Root Purge",
            "Frostpeak Remnant Hunt", "Imperial Sleeper Cell Trio", "Cloudveil Beacon Check", "Harbor Seal Stabilize", "Crimson Envoy Interception",
            "Court Archive Break-In", "Sunflare Perch Sweep", "Jade Cloud Vigil", "Abyssal Kirin Stampede", "Elder Zhou's Lantern Dispatch",
            "Astral Sentinel Gauntlet", "Plum Grove Night Siphon", "Cedar Seal Leyline Check", "Thermal Gorge Remnant Hunt", "Suburban Archive Decoys",
            "Basalt Quarry Boundary Raid", "Heavenly Gate Barricade", "Heavenly Gate Bastion", "Salt-Barge Siphon Watch", "Mist-Gorge Bell Defense",
            "Red-Sandstone Ambush", "Horizon Reef Siphon", "Mirage Jackal Raid", "Cinderhorn Border Clash", "Missing Astrologer of Cloud Terrace",
            "Red Chimera Den", "Sapphire Trench Surge", "Harvest Kirin Stampede", "Rime-Scale Aerial Hunt", "The Ashen Convergence: Seal Siphons",
            "West Hearthlands Grain Guard", "Three Pillars of the Sanctuary", "Deep Marsh Remnant Hunt", "Thundercloud Stair Sweep", "Jade Dragon Spire",
            "Estuary Corsair Cleanse", "Kirin Gate Blockade", "Cinder Pit Seal Pillar", "Snowcrest Barrier Patrol", "Millbrook Siphon Investigation",
            "Heavenly Capital Supply Caravan", "Star-Crown Barrier", "Demonic Heretic Vanguard", "Crimson Censer Burn", "Betrayal in Star Courtyard",
            "High Archon Skirmish", "Phoenix Nest Purification", "Thunder Roc Ambush", "Glacier Remnant Raid", "Basalt-Gorge Sweep",
            "River-Mouth Purge", "Mist-Canopy Sweep", "Capital Suburb Watch", "Outer Marble Gatehouse", "Caldera Crucible Vanguard",
            "Ash-Vein Breaker", "Seal Pillar One: Earth", "Lantern Painter of the Palace", "Seal Pillar Four: Sky", "Seal Pillar Two: Water",
            "Seal Pillar Three: Flame", "Phantom Scribe Duel", "Crimson Chariot Clash", "Golden Lion Guard Test", "Star Stone Fragment",
            "World-Eater Shadow Hunt", "Elder Zhou's Summons", "Broken Seal Archives", "Willow Bank Tribute Run", "White-Out Beacon Relay",
            "Ash-Tide Remnant War", "East Quay Siphon Smash", "Sunflare Crucible Duel", "Skyveil Shrine Vigil", "Kirin Hearth Clash",
            "Sentinel Phalanx Break", "World-Eater Vanguard", "Star-Terrace Bastion", "Dune Mirage Siphon Hunt", "Crimson Fleet Remnant Raid",
            "Heretic Master Hunt", "Sulfur Ridge Seal Watch", "Hearthland Militia Rally", "Frostgate Border Shield", "Galehorn Crest Defense",
            "Black Tortoise Shrine Vigil", "Elder Han's Clue Verification", "High Spire Storm Sweep", "Imperial Oath of Blades", "Seal Key Forging",
            "Four Guardians Resonance", "Hearthland Oath of Blades", "Sovereign Vanguard Push", "Heavenly Mandate Duel", "Delta Tide Unity",
            "Shattered Halo Skirmish", "Patriarch's Warning Seal", "Zhuque Flame Resonance", "Twilight Spire Push", "Imperial Guard Escalation",
            "Ash-Tide Sovereign Pack", "Northern Leyline Unity", "Break the Blood-Seal", "Final Capital Cleanse", "Azure Dragon Awakening",
            "Mist-Border Skirmish", "Ash-Gate Sentinel Clash", "Court Constellation Pact", "Threshold of Ash Gate", "Unsealing the Ashen Causeway"
        ],
        14: [
            "Causeway of Cinders", "First Ash-Brazier Sweep", "Gate of Broken Tablets", "Five Cinder Sentinels", "Chain-Bound Terrace",
            "Ashen Sanctum Supply Caravan", "Hall of Ash-Iron Shields", "Three Sanctum Rune Pillars", "Pale Archon of Tide", "Pale Archon of Flame",
            "The Fallen Brazier Journal", "Inner Threshold Watchers", "Twin Shadow Wardens", "Patriarch's Volcanic Grotto",
            "Sanctum Finale: The Ashen Dao Patriarch"
        ]
    };

    function getTierForArc(arc) {
        return ARC_META[arc]?.tier || 1;
    }

    function pickNpc(preset, num) {
        const useElder = num % 5 === 1;
        const idx = (num * 3 + Math.floor(num / 5)) % preset.npcNames.length;
        return {
            name: useElder ? preset.elderName : preset.npcNames[idx],
            role: useElder ? preset.elderRole : "Local Contact",
            portrait: useElder ? preset.elder : preset.npc
        };
    }

    function pickPinForQuest(preset, title, num) {
        const pins = preset.pins || [];
        if (!pins.length) return { name: "Outskirts", x: 20, y: 20 };
        const cleanTitle = String(title || "").toLowerCase();
        const words = cleanTitle.split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !/^(with|from|into|near|over|past|under|beyond|before|below|above|between|through|across|for|the|and|three|missing|ambush|raid|sweep|purge|clash|hunt|trail|guard|watch|break|shatter|push|clear|hold)$/.test(w));
        let bestPin = null;
        let bestScore = 0;
        for (const pin of pins) {
            const pLower = pin.name.toLowerCase();
            let score = 0;
            for (const w of words) {
                if (pLower.includes(w)) score += 1;
            }
            if (score > bestScore) {
                bestScore = score;
                bestPin = pin;
            }
        }
        if (bestPin && bestScore > 0) return bestPin;
        return pins[(num * 7 + Math.floor(num / 3)) % pins.length];
    }

    function buildWaveList(num, locId, count, isCultheavy) {
        const preset = ZONE_PRESETS[locId] || ZONE_PRESETS["mortal-village"];
        const stats = scaleStats(num);
        const out = [];
        for (let i = 0; i < count; i += 1) {
            const waveHp = Math.round(stats.hp * (0.85 + i * 0.22));
            const waveAtk = Math.round(stats.atk * (0.92 + i * 0.1));
            const useMonk = isCultheavy && (i === count - 1 || (num + i) % 2 === 0);
            if (useMonk) {
                const mIdx = VALID_MONK_IDX[(num * 3 + i * 5) % VALID_MONK_IDX.length];
                const surgeIdx = (num >= 71 && i === count - 1)
                    ? VALID_MONK_IDX[(mIdx + 7) % VALID_MONK_IDX.length]
                    : null;
                const elem = num >= 241 ? (i % 2 === 0 ? "void" : "crimson") : (locId === "frostpeak" ? "tide" : "crimson");
                const roles = ["Ashen Scout", "Red-Sash Enforcer", "Ink-Seal Acolyte", "Ashen Dao Warden", "Heretic Captain"];
                const eTitle = `${roles[(num + i) % roles.length]} (${i + 1}/${count})`;
                const eName = num >= 361 ? "Sanctum Blood-Warden" : (num >= 241 ? "Ashen Dao Inquisitor" : (num >= 121 ? "Frost-Ash Zealot" : "Ashen Cultist"));
                const moves = QUEST_ELEMENT_MOVES[elem] || QUEST_ELEMENT_MOVES.crimson;
                out.push(mk(eName, eTitle, mIdx, elem, waveHp, waveAtk, stats.def, moves[0], moves[1], surgeIdx));
            } else {
                const spec = preset.beasts[(num + i * 2) % preset.beasts.length];
                const elem = spec[2] || "earth";
                const moves = QUEST_ELEMENT_MOVES[elem] || QUEST_ELEMENT_MOVES.earth;
                out.push(b(spec[0], `Wave (${i + 1}/${count})`, spec[1], elem, waveHp, waveAtk, stats.def, moves[0], moves[1]));
            }
        }
        return out;
    }

    const ZONE_LORE = {
        "mortal-village": {
            leader: "Elder Zhou",
            scents: ["hearth-smoke and wet clover", "drying medicinal mugwort", "freshly turned turnip soil", "rain on low clay eaves"],
            details: ["mud-lane lantern posts", "granary latch timber", "stone sluice beside the mill", "hedgerow stake line"],
            stakes: ["the farmers' granary", "the south pasture fences", "the village wellhead", "the evening tea stalls"],
            rumors: ["pale soot keeps dusting the northern fence after midnight", "crows have been circling the granary without cawing", "odd footprints stopped just shy of the sluice boards"],
            greetings: ["Keep your cloak dry", "Step inside out of the drizzle", "Good timing before sunset", "Glad you caught me at the gate"],
            customs: ["before the third watch bell", "while evening mist stays low", "before dusk lanterns blink out"]
        },
        "emberlands": {
            leader: "Smith Huan",
            scents: ["sulfur steam and hot bronze", "quenched iron and dry dune grit", "charred basalt dust", "copper smoke off the kiln vents"],
            details: ["cracked basalt furnace flues", "ash-stained quenching troughs", "the sandstone boundary cairns", "the caldera awning ropes"],
            stakes: ["the oasis water cisterns", "the smithy crucibles", "our southbound caravan loads", "the shade tents"],
            rumors: ["unmarked bellows kept groaning inside the caldera after curfew", "slag carts rolled out before first light with covered wheels", "ash-scorpions gathered right around cool cistern stones"],
            greetings: ["Mind the cinder wind", "Stay clear of the hot vents", "Catch your breath under the shade cloth", "Don't linger near open slag"],
            customs: ["before the iron cools black", "before noon glare hits the sand", "while the kiln drafts reverse"]
        },
        "jadewood-forest": {
            leader: "Warden Lin",
            scents: ["damp cedar sap and moss", "pine resin after rain", "crushed mountain mint", "cool spray off the rock basins"],
            details: ["hollow cedar boundary markers", "the canopy warning ropes", "lichen-covered milestone rocks", "the timber drying racks"],
            stakes: ["the canopy walkways", "our herb drying sheds", "the river crossing planks", "the forest lookouts"],
            rumors: ["iron needles keep turning up wedged beneath boundary bark", "marsh mist stayed green long after sunrise", "unknown oarsmen drifted past the log boom without hailing"],
            greetings: ["Watch your footing on wet roots", "Keep your hood low beneath the pines", "Good thing a steady blade arrived", "Quiet down near the hollow trunks"],
            customs: ["while mist still pools in the gullies", "before the evening canopy wind rises", "until the ranger whistle sounds twice"]
        },
        "frostpeak": {
            leader: "Prior Kang",
            scents: ["cold pine oil and sharp sleet", "glacier melt and temple incense", "crisp frost off stone stairs", "iron lamp smoke in thin air"],
            details: ["ice-rimmed watchtower braziers", "rope anchors along the ledge", "frost-etched prayer tablets", "snow-packed relay shutters"],
            stakes: ["the glacier stairways", "the mountain beacon mirrors", "our winter grain cellars", "the monastery threshold"],
            rumors: ["blue frost along the outer ledge cracked inward overnight", "sled tracks bypassed the main toll gate without ringing", "owl couriers refused to land on the east spire"],
            greetings: ["Warm your knuckles at the brazier", "Mind the slick step outside", "Keep your hood pulled tight against sleet", "Steady your breathing in thin air"],
            customs: ["before whiteout closes the ledge", "before sleet freezes the shutter hinges", "while the north wind holds steady"]
        },
        "azure-river-city": {
            leader: "Magistrate Shen",
            scents: ["river brine and oiled hemp rope", "plum tea and wet cedar decks", "reed mud at slack water", "salted fish beside customs piers"],
            details: ["creaking wharf pilings", "painted Customs house lanterns", "the iron floodgate chains", "reed-bed marker buoys"],
            stakes: ["the salt barges", "the harbor signal beacons", "the drydock timber yards", "the river delta locks"],
            rumors: ["unlogged junks drifted past the sandbars with covered lamps", "tallow candles blinked twice toward outer reefs at midnight", "customs weights turned up filed light on the east slip"],
            greetings: ["Watch the slick boards by the tide", "Step clear of the cargo winches", "You timed the tide cleanly", "Keep dry above the wash"],
            customs: ["before the flood crest turns", "while the harbor fog hangs low", "before the night ferry slips out"]
        },
        "cloudveil-summit": {
            leader: "Keeper Bai",
            scents: ["thin snow air and sandalwood", "wet granite above the cloud sea", "old bronze and mountain tea", "cedar smoke from courtyard braziers"],
            details: ["bronze wind-bell lanyards", "carved cloud-rail balustrades", "steep pilgrim stone steps", "the summit mirror stands"],
            stakes: ["the twin bell towers", "the pilgrim stone stairs", "the Zhuque overlook shrine", "the high beacon braziers"],
            rumors: ["the west wind bell hummed once when nobody touched the cord", "red-tipped feathers drifted down past the east rail", "pilgrims found chalk arrows scratched under lamp pedestals"],
            greetings: ["Steady your breath on the high stair", "Mind the crosswind near the parapet", "Rest by the courtyard lamp", "Step lightly on loose cloud-slate"],
            customs: ["before the cloud sea swallows the ridge", "while wind carries clear across the gorge", "before evening mist hides the steps"]
        },
        "heavenly-capital": {
            leader: "Chancellor Yu",
            scents: ["aged scroll ink and white cedar", "imperial wax and courtyard jasmine", "polishing oil on white marble", "sandalwood inside archive halls"],
            details: ["gilded marble balustrade lanterns", "bronze terrace astrolabes", "imperial seal-wax chests", "white jade bridge arches"],
            stakes: ["the imperial scripture archives", "the celestial terrace arrays", "the golden gate watches", "the palace seal registries"],
            rumors: ["forged wax stamps crossed the outer courtyard before dawn", "courtyard lamps cast jagged shadows angled toward the sanctum", "several outer brass hinges were oiled without court orders"],
            greetings: ["Lower your voice beside the court pillars", "Watch the guards changing shift at the arch", "Good that an honest eye arrived in court", "Step quietly across the terrace marble"],
            customs: ["before the noon bell rings the terrace", "before tonight's court seal inspection", "while archive clerks change watch"]
        },
        "ashen-sanctum": {
            leader: "Sect Watcher Shi",
            scents: ["charred bone ash and cold iron", "sulfur haze over cracked basalt", "hot slag beneath chain bridges", "stale soot inside sealed halls"],
            details: ["chain-bound basalt braziers", "scarred tablet pillars", "black iron shield racks", "ash-choked dais steps"],
            stakes: ["the final seal causeway", "the chain bridgehead", "the broken tablet threshold", "the inner sanctum stairs"],
            rumors: ["every step near the throne drains warmth from outer meridians", "pale chains hum louder whenever thunder rolls", "wardens shifted double watches along the inner arch"],
            greetings: ["Guard your dantian here", "Keep your stance low behind the pillars", "Watch the basalt floor for hot vents", "Stay ready at every turn"],
            customs: ["before ash gales blind the bridge", "before the brazier array pulses again", "while the inner gate watch rotates"]
        }
    };

    function pickMissionType(num, arc, title, overrides) {
        if (overrides.type) return overrides.type;
        if (overrides.infiltrator || (Array.isArray(overrides.infiltrators) && overrides.infiltrators.length)) return "infiltration";
        const t = String(title || "").toLowerCase();
        if (/(charcoal|water skin|oil for|ledger dispatch|parcel|letter|decree|salve|incense|tribute|ration|resin|lenses)/.test(t)) return "delivery";
        if (/(escort|caravan|barge guard|courier|relay|supply run|convoy)/.test(t)) return "escort";
        if (/(rescue|save|relief|hermit|scholar|bellows|survivor|prisoner|missing|vanished|stolen)/.test(t)) return "rescue";
        if (/(ambush|snare|trap)/.test(t)) return "hunt";
        if (/(sabotage|censer|siphon|furnace|kiln|needle|archive|cipher|tally|clue|inquiry|recon|ledger|journal|confession|probe|bell|crack|check|forgery|notches|markings)/.test(t)) return "investigation";
        if (/(oath|summons|briefing|pact|rallying|warning|awakening|resonance|riddle|inscription|concord)/.test(t)) return "diplomacy";
        if (/(break|shatter|blockade|siege|defense|hold|phalanx|barricade|bastion|assault|push|repulse|rampart|gate|finale|vanguard|citadel)/.test(t)) return "conquest";
        if (/(sweep|purge|clear|cleanse|hunt|den|roost|pack|stampede|clash|skirmish|duel|raid|watch|patrol)/.test(t)) return "hunt";
        const rotation = ["investigation", "sabotage", "escort", "rescue", "diplomacy", "hunt", "conquest", "delivery"];
        return rotation[(num * 5 + arc * 3) % rotation.length];
    }

    function hashSeed(num, str) {
        let h = num * 37 + 17;
        const s = String(str || "");
        for (let i = 0; i < s.length; i += 1) {
            h = (h * 41 + s.charCodeAt(i) + i * 7) % 1000003;
        }
        return Math.abs(h);
    }

    function buildDialogueStory(num, arc, title, locId, npc, waveNames, pinName, missionType) {
        const z = ZONE_LORE[locId] || ZONE_LORE["mortal-village"];
        const h = hashSeed(num, `${title}|${pinName}|${npc.name}`);
        const tier = getTierForArc(arc);

        const greeting = z.greetings[(h + num) % z.greetings.length];
        const scent = z.scents[(h + num * 3) % z.scents.length];
        const detail = z.details[(h + num * 5) % z.details.length];
        const stake = z.stakes[(h + num * 2) % z.stakes.length];
        const rumor = z.rumors[(h + num * 7) % z.rumors.length];
        const custom = z.customs[(h + num * 4) % z.customs.length];

        const isLeader = npc.name === z.leader;
        const leaderAction = isLeader ? "I signed" : `${z.leader} signed`;
        const leaderPoss = isLeader ? "my" : `${z.leader}'s`;
        const reportTarget = isLeader ? "me" : z.leader;
        const leaderTitleRef = isLeader ? "the post here" : z.leader;

        function withArticle(name) {
            if (!name) return "a raider";
            return /^[aeiou]/i.test(name) ? `an ${name}` : `a ${name}`;
        }
        const uniqueFoes = [];
        for (const w of waveNames) {
            if (w && !uniqueFoes.includes(w)) uniqueFoes.push(w);
        }
        const leadFoe = uniqueFoes[0] || "armed raiders";
        const secondFoe = uniqueFoes[1] || "";
        const foeGroup = secondFoe
            ? `both ${leadFoe} and ${secondFoe}`
            : (waveNames.length > 1 ? `several ${leadFoe}s` : (leadFoe === "armed raiders" ? "armed raiders" : withArticle(leadFoe)));
        const foePluralRef = waveNames.length > 1 ? "those hostiles" : (leadFoe === "armed raiders" ? "those raiders" : `that ${leadFoe}`);
        const subjectNoun = title.replace(/^(Tier \d+ \([^)]+\)\s*:\s*)/i, "").trim();

        const scripts = {
            delivery: [
                [
                    `${greeting}. Take these oil-wrapped satchels bound for ${pinName} and keep them clear of ${detail}.`,
                    `Why bypass the main road today? Usually porters run right past ${stake} without an escort.`,
                    `Two hired boys returned empty-handed ${custom} claiming ${rumor}. Someone wants this dispatch intercepted before it seals.`,
                    `Say no more. I will keep the twine intact, skirt the ridge cover, and see it past ${pinName}.`,
                    `Not a single corner creased or damp from the mist. You slipped right past their watchers cleanly.`,
                    `Keep the lantern tally updated along this lane. I have another watch shift waiting shortly.`
                ],
                [
                    `Keep your voice low near ${stake}. These sealed ledger rolls have to reach ${pinName} before the next bell.`,
                    `Who checked the inner wax before you tied the cord? Looks thicker than ordinary supply slips.`,
                    `${leaderAction} those sheets personally inside the watch room. Even the smell of ${scent} around here cannot hide how urgent this dispatch has become.`,
                    `Leave the carry to me. No shadow loitering near ${pinName} will peel this wax open.`,
                    `Dry paper and unbroken wax! Seeing that parcel reach ${pinName} takes a heavy stone off ${leaderPoss} shoulders.`,
                    `Catch a warm breath first. The longer road ahead won't stay gentle for long.`
                ],
                [
                    `Good thing a fast pair of boots stopped by. The watch out at ${pinName} sent word ${custom} asking for fresh supplies right away.`,
                    `Did storm rain soak their pack mules, or did trouble cut off the lower bridge?`,
                    `A bit of both, though neighbors also muttered that ${rumor}. Carry this bundle directly through ${pinName} without halting for strangers.`,
                    `Understood. Straight to the checkpoint, zero detours until the drop is confirmed.`,
                    `Every pouch accounted for! Word from ${pinName} says the watchmen put your drop to work immediately.`,
                    `Glad to help keep the road open. Signal if another courier fails to check in.`
                ],
                [
                    `Wait before heading back toward ${detail}. Could you carry a cold-seal case over to ${pinName} for ${leaderTitleRef}?`,
                    `Cold-seal cases usually travel under guard. Why send a lone cultivator instead?`,
                    `Smaller shadows draw fewer knives. Walk easy through ${scent}, keep off high stone, and hand it cleanly at ${pinName}.`,
                    `Fair point. Traveling light beats advertising brass escort bells across half the slope.`,
                    `Finished cleanly without raising a single alarm along ${pinName}. Even ${reportTarget} seemed impressed.`,
                    `Steady hands save twice as many lives as loud blades out here.`
                ],
                [
                    `Hold on a breath. That crate beside ${stake} holds salted medicine meant for the post near ${pinName}.`,
                    `Why hasn't the morning runner claimed it yet? Sun is already clearing the ridge.`,
                    `Morning runner sent a boy back limping after spotting shapes near ${detail}. You have steadier footwork than any mule driver here.`,
                    `Strap it tight and point me down the lane. No stray prowler keeps medicine off the post.`,
                    `Arrived with every jar uncracked! The post watch already hung out the blue lantern to mark the safe drop.`,
                    `Take these spirit stones for your trouble and keep sharp near dusk.`
                ],
                [
                    `Psst, step behind the wall for a second. ${leaderAction} an emergency slip concerning ${pinName}, and the usual clerk vanished.`,
                    `Vanished, or went out checking those rumors about how ${rumor}?`,
                    `Whichever happened, ${pinName} needs these stamped orders ${custom}. Keep your coat buttoned tight over the badge.`,
                    `Consider it carried. If anyone blocks the path near ${detail}, they'll answer to me.`,
                    `Stamped orders reached ${pinName} ahead of schedule! Half the watch loosened their shoulders when they saw you walk up.`,
                    `Just doing what the border needs. Keep both eyes on whoever replaces that missing clerk.`
                ]
            ],
            investigation: [
                [
                    `${greeting}. Take a close look at the ash marks etched along ${detail} before heading out to ${pinName}.`,
                    `Those grooves look carved with a steel needle rather than worn down by weather. How fresh are they?`,
                    `Fresh enough that ${foeGroup} still lingered near ${pinName} ${custom}. Someone has been feeding false tallies while ${rumor}.`,
                    `Let me walk ${pinName} myself and pry out whoever left those marks behind.`,
                    `That explains the forged tallies cleanly! Every chipped stone you found near ${pinName} matches earlier border warnings.`,
                    `Keep those findings logged with ${reportTarget}. Whoever planted those signs won't stop at one trick.`
                ],
                [
                    `Something about ${pinName} stopped making sense last night. Three separate patrols smelled bitter fumes drifting straight through ${scent}.`,
                    `Did anyone actually see fire or smoke, or just that sharp trace hanging near ground level?`,
                    `Neither hearth smoke nor brush fire burns cold green like that. Go sweep ${pinName} and drive off ${foeGroup} if they guard the source.`,
                    `Cold green fumes mean a hidden burner or tainted reagent. I am checking ${pinName} right now.`,
                    `You tore the lid clean off their little smoke trick! The air around ${stake} already feels sweeter.`,
                    `One mystery solved, yet notice how their gear keeps pointing higher up the mountain.`
                ],
                [
                    `Hold your lamp low and compare these two slate rubbings. Somebody scraped out half the patrol notes covering ${pinName}.`,
                    `Scraped right off ${leaderPoss} own desk, or swapped before the boy brought them inside?`,
                    `Likely swapped right beside ${detail}. Head over to ${pinName}, inspect the boundary notches, and question whatever ${leadFoe} lurks there.`,
                    `If someone falsified the border tallies, they left boot prints somewhere around ${pinName}. I will trace them down.`,
                    `Good instincts. Those broken tags you dragged back from ${pinName} prove somebody was guiding patrols into blind bends.`,
                    `Now our scouts know which bend to watch twice before stepping out after dusk.`
                ],
                [
                    `Wait a moment before mounting up on ${subjectNoun}. Locals heard strange metallic tapping echoing beneath ${pinName} ${custom}.`,
                    `Tapping beneath stone or wood usually means digging, or someone driving iron stakes.`,
                    `Exactly what worried ${leaderTitleRef}. Scout the ground around ${pinName} and make sure ${foeGroup} haven't buried a relay needle under the stones.`,
                    `I will tap every loose slab at ${pinName} until we know what hides underneath.`,
                    `An iron chime peg driven three palms deep! Without your eye around ${pinName}, nobody would have spotted it under the moss.`,
                    `Take these spirit stones and keep your ears tuned whenever ground stones ring hollow.`
                ],
                [
                    `Nobody wants to say it out loud near ${stake}, yet the birds went stone silent around ${pinName} since yesterday noon.`,
                    `Beasts always smell tainted Qi before humans do. Any unusual tracks crossing ${detail}?`,
                    `Only heavy boot drags mixed with claw prints from ${foeGroup}. Walk out to ${pinName} and bring back solid proof of what spooked the ridge.`,
                    `Birds will sing again once whatever squats at ${pinName} gets dragged into open light.`,
                    `That explains the sudden quiet! Seeing ${foePluralRef} cleared out brought the sparrows right back onto the eaves.`,
                    `Log the sighting and save your strength; strange footprints never stay isolated for long.`
                ],
                [
                    `Keep this strictly between us. Half the watch insists the odd stains near ${pinName} are harmless tree sap, yet my cloth turned black on contact.`,
                    `Tree sap washes off with warm water. Black oil stains mean sulfur or ash residue.`,
                    `My thought exactly. Go verify the ground around ${pinName} and scatter ${foeGroup} before they wash away the trail.`,
                    `Stay clear of the main track while I test the residue at ${pinName} directly.`,
                    `Solid proof at last! Nobody can shrug off scorched brass rings left right beside ${pinName}.`,
                    `Bring a rag for your boots and report back once you have caught your breath.`
                ]
            ],
            diplomacy: [
                [
                    `${greeting}. Disputes near ${pinName} over ${subjectNoun} call for steady words rather than drawn steel today.`,
                    `Why are the elders arguing? Isn't everyone worried about the same threat around ${stake}?`,
                    `Fear makes neighbors point fingers whenever ${scent} carries rumors about how ${rumor}. Stand with ${leaderTitleRef} and hear them out.`,
                    `I will listen to every stallholder near ${pinName} and give them my plain word.`,
                    `Having you speak calmly beside ${pinName} settled half the shouting before dusk bells even rang.`,
                    `Allies who trust one another hold stronger walls than any stone rampart.`
                ],
                [
                    `Have a seat for two breaths. Before rushing deeper inland, you ought to hear the old boundary account concerning ${pinName}.`,
                    `Why does an old boundary pact matter right now when raiders are testing ${detail}?`,
                    `Because whoever chipped those markers knew the pact still protects ${stake}. Meet the witnesses at ${pinName} and steady their nerve.`,
                    `Fair enough. If calming the witnesses keeps watches manned through tonight, I am going now.`,
                    `You untangled weeks of bitter whispering in a single afternoon beside ${pinName}.`,
                    `Carry that same steadiness forward. Higher realms test judgment just as hard as fists.`
                ],
                [
                    `Everyone keeps clashing over guard rotations near ${pinName}, and the watchmen are exhausted from false alarms.`,
                    `Are two crews overlapping on the same bend, or refusing to share lantern oil?`,
                    `Both, plus word spread ${custom} that outsiders tried to bribe a junior watchman. Walk over to ${pinName} and settle the dispute fairly.`,
                    `I will talk both captains down and set an even watch schedule before sunset.`,
                    `Not a single raised voice left at ${pinName}! Both crews shook hands and lit the double lanterns together.`,
                    `Watchmen stand ten feet taller when someone listens fairly instead of barking orders.`
                ],
                [
                    `Wait before leaving the lane. Neighbors near ${pinName} threatened to pack their carts and abandon ${stake} before morning.`,
                    `Did a direct raid scare them, or just creeping rumors down from the pass?`,
                    `Half fear, half bad rumors saying ${leaderTitleRef} plans to lock the gate early. Speak plainly at ${pinName} so panic doesn't empty our benches.`,
                    `Nobody gets left behind here. Let me walk out to ${pinName} and reassure them face to face.`,
                    `Their carts stayed unpacked, and the hearth fires are burning warm again behind ${pinName}.`,
                    `Take this bounty with gratitude. A calm village never breaks easily.`
                ],
                [
                    `Quiet voices are harder to soothe than drawn spears right now. Elders gathered near ${pinName} over missing toll receipts concerning ${subjectNoun}.`,
                    `Did someone tamper with their tally tablets, or accuse another guild of pocketing salt silver?`,
                    `Two couriers swore opposite stories ${custom}. Hear both accounts calmly beside ${pinName} and keep ${stake} working together.`,
                    `I will sit down with both parties and sort truth from panic before night watch begins.`,
                    `Fair arbitration works faster than cold iron. Both crews already shared warm tea above ${pinName}.`,
                    `Peace inside the gates lets watchmen keep both eyes firmly on the ridge.`
                ],
                [
                    `Walk slowly toward ${pinName} without flashing a drawn blade. Two mountain scouts refused to pass word until a neutral witness hears ${subjectNoun}.`,
                    `Why mistrust the regular post watch when ${scent} fills every hollow anyway?`,
                    `They caught odd whispers ${custom} saying ${rumor}. Stand with ${leaderTitleRef} at ${pinName} and steady their oath.`,
                    `Count on me. Quiet diplomacy settles half the battle before steel ever rings.`,
                    `Those scouts left twice as steady as they arrived! Every border beacon near ${pinName} stays manned.`,
                    `Keep those calm nerves ready. Harder tests await once fog clears higher up.`
                ]
            ],
            sabotage: [
                [
                    `Keep your tone low. Our scouts spotted ${foeGroup} setting up a hidden rig behind ${pinName}, venting sour fumes past ${detail}.`,
                    `How tightly do they guard the site? Better to strike quick before they light the core.`,
                    `Two sentries swap shifts ${custom}. Slip past the upwind slope at ${pinName}, shatter their frame, and burn every scrap.`,
                    `One sharp blow ruins days of sneaking. Point me toward ${pinName} and stand clear.`,
                    `We heard that bronze housing crack all the way across the valley! Air around ${detail} smells clean again.`,
                    `Their runners won't set up another trap near ${stake} anytime soon.`
                ],
                [
                    `We only get one quiet window ${custom}. Whoever built the array near ${pinName} hasn't reinforced their watch yet.`,
                    `Should I smash the main core first, or knock out the relay stakes around ${pinName}?`,
                    `Cut the copper pins around the perimeter first, then drive ${foePluralRef} away from the center anvil before they blow an alarm horn.`,
                    `Clean demolition, zero parts left standing. Let me clear ${pinName} right now.`,
                    `Not a single usable gear survived! Even ${reportTarget} cracked a rare smile watching their smoke die down.`,
                    `Take these spirit stones while our watchmen haul away the twisted bronze scrap.`
                ],
                [
                    `${greeting}. We can't march an entire militia column straight toward ${pinName} without chasing them into cover.`,
                    `So you need one cultivator to slip in fast, wreck the supply rig, and scatter ${foePluralRef}?`,
                    `Exactly right. Strike their blind flank below ${pinName}, ruin their stores, and leave zero working lanterns behind.`,
                    `Consider their camp turned to kindling. Stay back near ${stake} until dusk.`,
                    `Half the forest heard their powder box pop! Whatever they hauled to ${pinName} is charcoal now.`,
                    `Breathing room earned cleanly. Rest your Qi before their reinforcements look for answers.`
                ],
                [
                    `Look across the ridge past ${scent}. That faint red glint beside ${pinName} isn't a camp cooking fire.`,
                    `An ash-brazier warming poisoned darts, or another siphon stake tapped into the ground?`,
                    `An oil-fed siphon rig guarded by ${foeGroup}. Smash it flat before it bleeds ${stake} dry.`,
                    `No siphon lasts long once a cultivator steps within arm's reach. Watch my back.`,
                    `Shattered flat into gravel! The ground Qi around ${pinName} already hums calm again.`,
                    `Steady work. Keep those broken iron rings as proof of what we stopped today.`
                ],
                [
                    `Somebody hauled masked pitch kegs toward ${pinName} under cover of ${scent} tied directly to ${subjectNoun}.`,
                    `Trying to burn down ${stake}, or seal off our patrol route before dawn?`,
                    `Trying to block both! Punch straight through ${foeGroup} beside ${pinName} and dump every dry fuse into wet stone.`,
                    `Fuses won't spark once I soak their staging crates. Wait for the signal bell.`,
                    `Zero flames reached the timberline! Every pitch keg at ${pinName} was cracked wide open.`,
                    `Our patrol paths stay completely open thanks to your swift timing.`
                ],
                [
                    `Check the wind shifting over ${detail}. Bitter smoke means hostile artificers finished stringing trip-cables around ${pinName}.`,
                    `Can you pinpoint where their central relay box sits hidden?`,
                    `Right beneath the windbreak beside ${pinName}, guarded by ${foeGroup}. Tear out their brass core ${custom}!`,
                    `Hold the gatewatch ready while I wreck their setup from the inside.`,
                    `Their trip-cables fell dead slack! The whole camp near ${stake} felt the ground clear.`,
                    `Clean work tearing out another hidden snare before anyone stepped into it.`
                ]
            ],
            rescue: [
                [
                    `Thank goodness you walked in! A work crew heading past ${pinName} never answered the horn, and someone spotted ${foeGroup} circling their lamps.`,
                    `How many locals went out with them, and which cover near ${pinName} could they hold?`,
                    `Three hands and an apprentice were hauling timber when ${foePluralRef} cut off the bend ${custom}. Break the outer ring fast!`,
                    `Keep hot broth waiting by the gate. I am tearing straight into ${pinName} to bring every last soul out!`,
                    `Every last worker stumbled back safe and unharmed! Even the apprentice kept asking how you struck so fast.`,
                    `Take this rescue purse with gratitude. Our healers are already tending the scrapes.`
                ],
                [
                    `${greeting}, drop everything else! Woodcutters trapped behind overturned carts at ${pinName} are running out of lamp oil.`,
                    `Did ${leadFoe} box them in along the main path, or drop down from the upper ridge?`,
                    `Both sides narrowed when fog thickened around ${detail}. Scatter ${foeGroup} before night drops clean across ${pinName}!`,
                    `No villager dies behind overturned timber on my watch. Clear the gate lane for our return.`,
                    `Every last lantern came home lit! You scattered ${foePluralRef} before they could tighten the ring.`,
                    `Word of this rescue will travel across every stall before dawn.`
                ],
                [
                    `Someone heard shouted whistles cutting straight through ${scent} near ${pinName}. Scouts think a foraging team is pinned beneath the rocks.`,
                    `Hold steady and grab bandages. Who leads the hostiles guarding ${pinName}?`,
                    `Lookouts spotted ${foeGroup} prowling right beside the narrow ledge. ${leaderTitleRef} needs them pulled out alive before the path seals.`,
                    `Stay near ${stake} with fresh water. I am going straight up to ${pinName} right now.`,
                    `All three foragers walked down under their own boots! Only bruised knees and torn coats to mend.`,
                    `Let your Qi settle beside the hearth before taking another step tonight.`
                ],
                [
                    `Urgent trouble down past ${detail}! A stray courier twisted an ankle near ${pinName} while ${foeGroup} closed in from the brush.`,
                    `Can they hold out behind the milestone rocks for a quarter watch?`,
                    `Not without backup! Their signal whistle blew twice ${custom} and stopped. Run straight to ${pinName} and clear that pack away!`,
                    `Running light and fast. Have a splint ready at the lane entrance.`,
                    `Caught the courier right as their last flare hissed out! Cleanest pull of the month.`,
                    `Neighbors won't soon forget how fast you answered that whistle.`
                ],
                [
                    `No time to waste near ${stake}! Two lantern menders slipped behind rubble near ${pinName} when ${foeGroup} lunged out of the mist.`,
                    `Where did they take shelter so I don't strike anywhere near them?`,
                    `Under the northern stone overhang just past ${pinName}. Scatter ${foePluralRef} ${custom} before boulders collapse!`,
                    `I will pull the fight wide onto open ground and bring both menders back.`,
                    `Both lantern menders walked through the gate without a scratch! They already rekindled the corner lamp.`,
                    `Fast hands and steady judgment saved two skilled lives today.`
                ],
                [
                    `Smoke flares rose over ${pinName} tied to ${subjectNoun}! A grain porter got cornered beside ${detail} with zero backup.`,
                    `Are they boxed into the blind hollow or holding atop the ridge rocks?`,
                    `Pinned against the hollow trunk while ${foeGroup} circle close. Tear open an exit lane through ${pinName}!`,
                    `Heading straight to their flare smoke now. Keep warm salted tea boiling.`,
                    `Porter stepped back inside safe with every ledger page still clutched tight!`,
                    `That kind of speed gives every traveler along this pass real courage.`
                ]
            ],
            escort: [
                [
                    `${greeting}. Our supply wagons bound past ${pinName} have to roll ${custom}, and drivers swear ${foeGroup} lurked along every wheel track.`,
                    `What cargo draws them out along ${pinName} in plain daylight?`,
                    `Dry oil, bandages, and sealed rations for ${stake}. Lose one cart and the whole post goes cold. Guard the flank until the gate!`,
                    `Tell the drivers to hold a steady trot and leave both ditches to me.`,
                    `Every wheel rolled past the gate without a single cracked spoke! Drivers say that was the smoothest crossing all season.`,
                    `They already pooled bounty stones for your escort. Catch a cup of warm tea before setting out again.`
                ],
                [
                    `Walk beside the lead axle past ${pinName}. Keep one palm ready, because the mist gets thick enough around ${detail} to hide an ambush.`,
                    `Do the wagon hands know to halt cleanly if brush moves ahead?`,
                    `Lead carter rings a brass bell once at the first rustle. Step forward the moment ${foeGroup} show teeth near ${pinName}!`,
                    `Roll the carts out. Nothing at ${pinName} lays a claw on those crates.`,
                    `Every crate counted, every lamp still lit! ${reportTarget} stepped out personally to inspect the unbroken locks.`,
                    `Safe supply lanes keep ${stake} standing firm week after week.`
                ],
                [
                    `Two grain mules spooked twice near ${pinName} after catching a whiff of ${scent}. We can't send those wagons across without a cultivator walking point.`,
                    `Spooked by ordinary beasts, or driven wild by something stalking ${pinName}?`,
                    `Watchers spotted ${foeGroup} testing the stone bends just ahead. Clear our escort route cleanly from end to end.`,
                    `Stay ten paces behind my footsteps and keep the lantern covered until we clear the gorge.`,
                    `Even the mules calmed down once ${foePluralRef} fled up the ridge! Clean crossing all the way home.`,
                    `Take these spirit stones and rest your legs before dusk patrol.`
                ],
                [
                    `Need a steady blade for ${subjectNoun} along the bend toward ${pinName}. An envoy refused to cross after hearing ${rumor}.`,
                    `Where does the track tighten up tightest around ${pinName}?`,
                    `Right past the low stone bend where ${detail} catches the crosswind. Walk them safely through before ${foeGroup} block the ford.`,
                    `I will walk ten paces ahead and sweep every blind corner clean.`,
                    `Envoy reached the courtyard with spotless boots and dry ink!`,
                    `Clean road, calm nerves. You earned every stone in that purse.`
                ],
                [
                    `Pack wagons carrying fresh timber bolts for ${subjectNoun} stalled just shy of ${pinName} with broken trace-straps.`,
                    `Did bandits cut the leather harnesses, or did raiders chase the drivers off?`,
                    `Drivers fled behind ${detail} when ${foeGroup} circled close ${custom}. Escort the repaired carts cleanly past ${pinName}.`,
                    `Signal the drivers back to their benches. Nobody touches a bolt while I walk beside them.`,
                    `Every bolt arrived dry and counted right to the nail! The carpenters started hammering before the dust cooled.`,
                    `Steady escorts win half the supply battle before arrows ever fly.`
                ],
                [
                    `A wounded healer caravan needs clean passage through ${pinName} before mist closes over ${scent}.`,
                    `How fast can the litter-bearers travel along that narrow cut?`,
                    `Steady walking speed at best, so keep ${foeGroup} off their rear wheel until every torch clears ${pinName}.`,
                    `Keep the lamps hooded and walk directly behind my heelprints.`,
                    `Wounded caravan rolled safely behind stone walls without spilling a drop of tonic!`,
                    `Every soul on that litter owes you a smooth passage tonight.`
                ]
            ],
            conquest: [
                [
                    `Look across toward ${pinName}: hostiles stacked timber spikes and swore none of ${leaderPoss} patrols would cross before dawn.`,
                    `How thick is their front line at ${pinName}? Just bluster, or dug-in iron shields?`,
                    `Backed by ${foeGroup}, daring anyone to test their vanguard line. Shatter them now while their flanks haven't linked up.`,
                    `Then I will step straight into their front rank and knock that banner into the dirt.`,
                    `The whole ridge fell dead quiet the instant their banner dropped! ${pinName} belongs to our patrols again.`,
                    `Every step past ${detail} stands twice as safe thanks to your stand today.`
                ],
                [
                    `No creeping around edges this time. ${foeGroup} staked an open blockade across ${pinName} to choke off ${stake}.`,
                    `Did they bring siege drums from up north, or try holding the narrow pass out of sheer spite?`,
                    `Reinforcements march behind them ${custom}. Break their hold over ${pinName} today before they dig stone trenches across the road.`,
                    `Tell ${reportTarget} to muster the relief watch: the pass opens the moment I come back.`,
                    `You broke right through ${foePluralRef} without yielding half a pace! Not a single hostile banner left standing above the stones.`,
                    `${leaderAction} extra bounty stones for anyone who cracks a blockade that cleanly.`
                ],
                [
                    `${greeting}, steel your stance. Tonight decides who holds ${pinName} once fog lifts off ${scent}.`,
                    `Are they fortifying the high rocks, or massing right across the bridgehead?`,
                    `They wedged ${foeGroup} right across the throat of ${pinName}. Crack their nerve and the rest will scatter toward outer ridges.`,
                    `Let them test their barricade against steady Qi. I am moving up to ${pinName} right now.`,
                    `Line broken and pass wide open! Our scouts already planted fresh green lanterns all along ${pinName}.`,
                    `Catch your breath and check your gear; the next push further inland won't wait long.`
                ],
                [
                    `Red banners went up over ${pinName} before morning bell, right where our woodcutters usually stack dry timber.`,
                    `Bold move planting banners so close to ${detail}. How many fronts are they holding?`,
                    `One main knot centered at ${pinName} around ${foeGroup}. Smash through the middle and force them clear out of our border.`,
                    `Bold banners burn faster than humble timber. Watch ${pinName} clear out before dusk.`,
                    `Not a rag left flying above ${pinName}! Locals already cheered watching the last raider bolt into the mist.`,
                    `Rest your meridians well. Every cleared pass brings the whole province peace.`
                ],
                [
                    `War horns echoed from ${pinName} twice since noon regarding ${subjectNoun}. Enemies locked iron bars straight across our northern stair.`,
                    `Are they expecting a cautious probe, or bracing for an all-out assault?`,
                    `They staked ${foeGroup} right behind those iron bars ${custom}. Smash their gate line before word reaches their main column.`,
                    `I am stepping up the stone stair right now. Watch those iron bars drop.`,
                    `Iron bars twisted flat and the whole column bolted without looking back!`,
                    `${leaderAction} warm tea and battle rations waiting back inside our hall.`
                ],
                [
                    `Hostile outriders fortified the old stone watch at ${pinName} and fired warning arrows across ${detail}.`,
                    `How deep did they dig their spikes around ${pinName}?`,
                    `Shallow gravel ditches held by ${foeGroup}. Scatter their formation ${custom} and reclaim the watchtower terrace.`,
                    `Leave their spikes to break under my boots. Keep the relief watch ready.`,
                    `Watchtower terrace reclaimed without losing a single lantern pole!`,
                    `Every pass you open takes another weapon clean out of their hands.`
                ]
            ],
            hunt: [
                [
                    `Notice how hushed the air feels around ${pinName}? ${foeGroup} pushed off their deep ridge right after ${rumor}.`,
                    `Something must have stirred them out of their lairs. How fresh are the prints near ${detail}?`,
                    `Prints skirted the ditch barely an hour ago, eyes dull red through ${scent}. Drive them out of ${pinName} before ${stake} take a real loss.`,
                    `Good thing you marked the trail early. Stay behind ${detail} while I sweep ${pinName}.`,
                    `Birds returned to ${pinName} almost the moment the dust settled! Well struck.`,
                    `Now travelers can walk ${pinName} without checking behind every boulder.`
                ],
                [
                    `${greeting}. Fresh claw scars tore up the markers around ${pinName} since dawn, and locals blame ${foeGroup}.`,
                    `How close to ${stake} did ${foePluralRef} creep before turning back into cover?`,
                    `Twice around the fence before noon, testing weak gaps. One decisive clash at ${pinName} will scatter the brood cleanly.`,
                    `If they hunt this close to honest roofs, I will drive ${foePluralRef} down right now.`,
                    `Clean finish! Tonight nobody along ${pinName} has to bar the shutters before dusk.`,
                    `Take these war-chest stones from ${reportTarget} and keep your blade oiled.`
                ],
                [
                    `I watched ${foeGroup} scatter flocks clear off ${pinName} twice since sunrise. Locals swear they stalk the ditch waiting for stray livestock.`,
                    `Hungry pack wandering off-season, or driven forward by ash scent from the cliffs?`,
                    `No ordinary hunger makes beasts ignore torchlight ${custom}. Sweep ${pinName} clean and check their coats for soot.`,
                    `Let me test my stance against them and bring back quiet skies above ${pinName}.`,
                    `Swept clean! Just as suspected, black ash dusted half their pelts from farther up the ridge.`,
                    `Keep checking in whenever fresh smoke or stray packs hug the lower ridge.`
                ],
                [
                    `Watch the blind turn past ${pinName}. Hunters spotted ${foeGroup} circling old cairns right beside ${detail}.`,
                    `Any sign of travelers or woodcutters trapped along the narrow bend?`,
                    `Everyone pulled back behind walls in time, thank goodness, yet nobody dares harvest herbs past ${pinName} until you thin them out.`,
                    `Give me a quarter watch and that bend will be safe for baskets again.`,
                    `Herbalists are already heading back out with baskets along ${pinName}!`,
                    `Take these spirit stones and guard your breathing on steeper trails ahead.`
                ],
                [
                    `Deep howls rattled the shutters near ${stake} ${custom}. Patrols traced tracks tied to ${subjectNoun} straight out to ${pinName}.`,
                    `Was it a lone prowler drifting south, or an entire pack drawn by smoke?`,
                    `A restless knot of ${foeGroup} settled inside the hollow beside ${pinName}. Flush them clear before nightfall.`,
                    `Wait behind the corner wall. I will clear that hollow inside a quarter watch.`,
                    `Silence holds clean over ${pinName} again! Not even a paw print left facing our gate.`,
                    `Keep your cloak warm; strange scents along outer ridges rarely appear alone.`
                ],
                [
                    `Hunters dropped half a quarry sled near ${pinName} when ${foeGroup} ambushed them through ${scent}.`,
                    `Were any trackers injured retreating back toward ${detail}?`,
                    `Only bruised ankles, thank heaven, though ${foePluralRef} claimed the hollow path for good unless we push them out now.`,
                    `I will drive them back off the path and bring up the sled planks safely.`,
                    `Path cleared and quarry sled hauled right back past the watch gate!`,
                    `Steady blade work keeps every hunter's trail open through tough weather.`
                ]
            ]
        };

        const pool = scripts[missionType] || scripts.hunt;
        const picked = pool[(h + num) % pool.length];
        let [line1, reply1, line3, reply2, post1, post2] = picked;
        let line5 = "";

        if (tier >= 4 && num % 5 === 0) {
            line5 = "Even the stars overhead have felt tighter ever since all four Guardian Seals began humming at once.";
        } else if (tier === 3 && num % 5 === 0) {
            line5 = "Old sailors still whisper that Elder Zhou walked these coasts decades before our watch ever started.";
        } else if (tier === 2 && num % 5 === 0) {
            line5 = "Ever since Willow Bank, every strange soot trace across the border feels linked to one hidden hand.";
        } else if (arc === 6 && num % 3 === 0) {
            line5 = "Watch for thin iron needles wedged under loose bark along that trail; they always point somewhere deliberate.";
        } else if (arc === 8 && num % 3 === 0) {
            line5 = "Keep one ear tuned for bronze signal horns; Warden Lin wants Jadewood Gate held until every convoy clears.";
        }

        const dialogue = [
            { speaker: npc.name, role: npc.role, portrait: npc.portrait, text: line1 },
            { speaker: "You", role: "Cultivator", portrait: PLAYER, text: reply1 },
            { speaker: npc.name, role: npc.role, portrait: npc.portrait, text: line3 },
            { speaker: "You", role: "Cultivator", portrait: PLAYER, text: reply2 }
        ];
        if (line5) {
            dialogue.push({ speaker: npc.name, role: npc.role, portrait: npc.portrait, text: line5 });
        }
        return {
            dialogue,
            postDialogue: [
                { speaker: npc.name, role: npc.role, portrait: npc.portrait, text: post1 },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: post2 }
            ]
        };
    }

    function buildObjectiveText(missionType, title, pinName, locId, waveNames, infiltrator, kidnapped, infiltrators) {
        const z = ZONE_LORE[locId] || ZONE_LORE["mortal-village"];
        const infList = Array.isArray(infiltrators) && infiltrators.length ? infiltrators : (infiltrator ? [infiltrator] : []);
        const uniqueWaves = [...new Set((waveNames || []).filter(Boolean))];
        const waveLabel = uniqueWaves.join(" and ");
        if (missionType === "infiltration" && infList.length) {
            const names = infList.map(i => `"${i.name}"`).join(", ");
            return `Infiltration: Visit the Villagers tab in ${infList[0].provinceName}, spot ${infList.length > 1 ? `the ${infList.length} new faces (${names})` : `the new face ${names}`}, interrogate them about ${z.leader}, and expose every spy in combat.`;
        }
        if (missionType === "kidnapping" && kidnapped) {
            return `Kidnapping Rescue: ${kidnapped.villagerName} vanished from ${kidnapped.provinceName}! Speak with ${kidnapped.leader} to learn where they were taken, then rescue them at ${kidnapped.rescuePinName}.`;
        }
        if (missionType === "ambush") {
            return `Mid-Dialogue Ambush: Speak with the local contact at ${pinName} and survive the sudden ambush when your conversation is cut off.`;
        }
        if (missionType === "delivery") {
            return `Deliver the sealed bundle for ${title} around ${pinName} without drawing attention.`;
        }
        if (missionType === "diplomacy") {
            return `Hear out local witnesses around ${pinName} and settle ${title} with ${z.leader}'s council.`;
        }
        if (missionType === "investigation") {
            return `Investigate ${title} near ${pinName}${waveLabel ? ` and confront ${waveLabel}` : ""}.`;
        }
        if (missionType === "sabotage") {
            return `Break the hidden rig tied to ${title} at ${pinName} and neutralize ${waveLabel}.`;
        }
        if (missionType === "rescue") {
            return `Reach ${pinName} quickly and clear ${waveLabel} to bring the trapped villagers home.`;
        }
        if (missionType === "escort") {
            return `Guard the supply run through ${pinName} and fend off ${waveLabel}.`;
        }
        if (missionType === "conquest") {
            return `Break the stronghold line for ${title} at ${pinName} (${waveLabel}).`;
        }
        return `Resolve ${title} near ${pinName}${waveLabel ? ` by subduing ${waveLabel}` : ""}.`;
    }

    function makeCampaignQuest(num, arc, rawTitle, overrides = {}) {
        const title = overrides.title || rawTitle;
        const meta = ARC_META[arc];
        const tier = meta.tier;
        const locId = overrides.locId || meta.locId;
        const preset = ZONE_PRESETS[locId] || ZONE_PRESETS["mortal-village"];
        const pin = pickPinForQuest(preset, title, num);
        const npc = overrides.npc || pickNpc(preset, num);
        const stats = scaleStats(num);
        const missionType = pickMissionType(num, arc, title, overrides);

        const hasInf = Boolean(overrides.infiltrator || (Array.isArray(overrides.infiltrators) && overrides.infiltrators.length));
        const autoNonCombat = !overrides.enemies && !hasInf && !overrides.kidnapped && !overrides.stages && !overrides.nodes && (
            (missionType === "diplomacy" && num % 4 === 0)
            || (missionType === "delivery" && num % 3 === 0)
        );
        const waveCount = overrides.waveCount || (num <= 9 ? 1 : (missionType === "investigation" || missionType === "sabotage" ? 1 : (num % 4 === 0 ? 3 : 2)));
        const isCultHeavy = overrides.cult ?? (missionType === "sabotage" || missionType === "investigation" || (num >= 19 && (num % 3 === 0 || num >= 241)));
        const enemies = hasInf
            ? (overrides.enemies || [])
            : (autoNonCombat ? [] : (overrides.enemies || buildWaveList(num, locId, waveCount, isCultHeavy)));
        const waveNames = enemies.map(e => e.name);
        const effectivePinName = overrides.pinName || pin.name;
        const { dialogue, postDialogue } = buildDialogueStory(num, arc, title, locId, npc, waveNames, effectivePinName, missionType);
        const initialDialogue = overrides.dialogue || (overrides.stages && overrides.stages[0]?.dialogue) || dialogue;

        return {
            num,
            id: `t${tier}-q${num}`,
            tier,
            tierTitle: TIER_META[tier].title,
            arc,
            arcTitle: meta.title,
            title,
            type: missionType,
            locId,
            pinName: effectivePinName,
            pinX: overrides.pinX ?? pin.x,
            pinY: overrides.pinY ?? pin.y,
            insideVillage: Boolean(overrides.insideVillage || hasInf),
            giverName: npc.name,
            giverPortrait: npc.portrait,
            recStr: overrides.recStr ?? stats.recStr,
            recHp: overrides.recHp ?? stats.recHp,
            objective: overrides.objective || buildObjectiveText(missionType, title, effectivePinName, locId, waveNames, overrides.infiltrator, overrides.kidnapped, overrides.infiltrators),
            dialogue: initialDialogue,
            enemies,
            postDialogue: overrides.postDialogue || postDialogue,
            deliveryTo: overrides.deliveryTo || undefined,
            stages: overrides.stages || undefined,
            nodes: overrides.nodes || undefined,
            finalReport: overrides.finalReport || undefined,
            infiltrator: overrides.infiltrator || undefined,
            infiltrators: overrides.infiltrators || undefined,
            kidnapped: overrides.kidnapped || undefined,
            sabotageBase: overrides.sabotageBase || undefined,
            caravanEscort: overrides.caravanEscort || undefined,
            revealsMortalVillage: Boolean(overrides.revealsMortalVillage),
            revealsAshenDao: Boolean(overrides.revealsAshenDao),
            isPatriarchFinale: Boolean(overrides.isPatriarchFinale),
            timeLimitMinutes: overrides.timeLimitMinutes || undefined,
            decoys: overrides.decoys || undefined,
            rewards: overrides.rewards || {
                stones: stats.stones,
                qi: stats.qi,
                daoEssence: stats.de
            }
        };
    }

    function makeInfiltratorMission(num, opts) {
        const stats = scaleStats(num);
        const rawSpies = Array.isArray(opts.spies) && opts.spies.length ? opts.spies : [opts];
        const infiltrators = rawSpies.map((sp, i) => {
            const elem = sp.element || opts.element || "void";
            const moves = QUEST_ELEMENT_MOVES[elem] || QUEST_ELEMENT_MOVES.void;
            const mIdx = sp.monkIdx || opts.monkIdx || 11;
            const hp = Math.round(stats.hp * (1.28 + i * 0.14));
            const atk = Math.round(stats.atk * (1.12 + i * 0.06));
            const enemy = mk(
                sp.enemyName || sp.name,
                sp.enemyTitle || "Ashen Infiltrator",
                mIdx,
                elem,
                hp,
                atk,
                Math.min(0.28, stats.def + 0.02),
                moves[0],
                moves[1],
                sp.surgeIdx || opts.surgeIdx || null
            );
            const portrait = getMonkSpriteUrl(mIdx);
            return {
                id: sp.id,
                provId: opts.provId,
                provinceName: opts.provinceName,
                leader: opts.leader,
                name: sp.name,
                role: sp.role,
                monkIdx: mIdx,
                portrait,
                greeting: sp.greeting,
                alibiReply: sp.alibiReply,
                leaderReply: sp.leaderReply,
                revealLine: sp.revealLine,
                confession: sp.confession,
                enemy
            };
        });
        const primary = infiltrators[0];
        const namesLabel = infiltrators.map(i => i.name).join(" and ");
        const countLabel = infiltrators.length > 1 ? `${infiltrators.length} unfamiliar faces (${namesLabel})` : `the new face "${primary.name}"`;
        return {
            title: opts.title,
            type: "infiltration",
            locId: opts.provId,
            pinName: opts.provinceName,
            pinX: opts.pinX,
            pinY: opts.pinY,
            insideVillage: true,
            npc: opts.briefNpc,
            enemies: [],
            objective: `Infiltration: Enter ${opts.provinceName}, open the Villagers tab, spot ${countLabel}, question each one about ${opts.leader}, and expose every spy in combat.`,
            dialogue: [
                { speaker: opts.briefNpc.name, role: opts.briefNpc.role, portrait: opts.briefNpc.portrait, text: opts.briefLine },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `Were there witnesses around ${opts.provinceName} when ${namesLabel} first walked in?` },
                { speaker: opts.briefNpc.name, role: opts.briefNpc.role, portrait: opts.briefNpc.portrait, text: `Neighbors noticed ${infiltrators.length > 1 ? "those strangers whispering near the stalls" : "a strange arrival"} and muttering odd remarks whenever ${opts.leader}'s name came up.` },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `I will inspect our Villagers list in ${opts.provinceName}, press their stories one by one, and expel every spy.` }
            ],
            postDialogue: [
                { speaker: infiltrators[infiltrators.length - 1].name, role: "Exposed Infiltrator", portrait: infiltrators[infiltrators.length - 1].portrait, text: infiltrators[infiltrators.length - 1].confession },
                { speaker: opts.briefNpc.name, role: opts.briefNpc.role, portrait: opts.briefNpc.portrait, text: opts.afterLine },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `Every spy inside ${opts.provinceName} has been purged from the roster. Keep watch over the gates.` }
            ],
            infiltrator: primary,
            infiltrators,
            rewards: {
                stones: Math.round(stats.stones * (1.35 + (infiltrators.length - 1) * 0.25)),
                qi: Math.round(stats.qi * (1.3 + (infiltrators.length - 1) * 0.25)),
                daoEssence: stats.de + (num >= 120 ? 1 : 0)
            }
        };
    }

    function makeAmbushMission(num, opts) {
        const stats = scaleStats(num);
        const moves = QUEST_ELEMENT_MOVES[opts.element] || QUEST_ELEMENT_MOVES.crimson;
        const hp = Math.round(stats.hp * 1.25);
        const atk = Math.round(stats.atk * 1.12);
        const ambusher = mk(
            opts.ambusherName,
            opts.ambusherRole || "Hidden Assassin",
            opts.monkIdx,
            opts.element,
            hp,
            atk,
            Math.min(0.28, stats.def + 0.02),
            moves[0],
            moves[1],
            opts.surgeIdx || null
        );
        const enemies = opts.backupBeast
            ? [ambusher, b(opts.backupBeast[0], "Ambush Companion", opts.backupBeast[1], opts.backupBeast[2], Math.round(stats.hp * 0.9), Math.round(stats.atk * 0.95), stats.def, moves[0], moves[1])]
            : [ambusher];
        const ambusherPortrait = getMonkSpriteUrl(opts.monkIdx);
        return {
            title: opts.title,
            type: "ambush",
            locId: opts.locId,
            pinName: opts.pinName,
            pinX: opts.pinX,
            pinY: opts.pinY,
            insideVillage: false,
            npc: opts.npc,
            enemies,
            objective: `Mid-Dialogue Ambush: Speak with ${opts.npc.name} at ${opts.pinName} and repel ${opts.ambusherName} when the talk is ambushed!`,
            dialogue: [
                { speaker: opts.npc.name, role: opts.npc.role, portrait: opts.npc.portrait, text: opts.line1 },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: opts.reply1 },
                { speaker: opts.npc.name, role: opts.npc.role, portrait: opts.npc.portrait, text: opts.cutoffLine, isCutOff: true },
                { speaker: opts.ambusherName, role: opts.ambusherRole || "Hidden Ambusher", portrait: ambusherPortrait, text: opts.interruptLine, isAmbushInterrupt: true },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: opts.defianceLine, isAmbushInterrupt: true }
            ],
            postDialogue: [
                { speaker: opts.npc.name, role: opts.npc.role, portrait: opts.npc.portrait, text: opts.afterLine1 },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: opts.afterReply },
                { speaker: opts.npc.name, role: opts.npc.role, portrait: opts.npc.portrait, text: opts.afterLine2 }
            ],
            rewards: {
                stones: Math.round(stats.stones * 1.25),
                qi: Math.round(stats.qi * 1.25),
                daoEssence: stats.de + (num >= 100 ? 1 : 0)
            }
        };
    }

    function makeKidnapMission(num, opts) {
        const stats = scaleStats(num);
        const moves = QUEST_ELEMENT_MOVES[opts.element] || QUEST_ELEMENT_MOVES.crimson;
        const hp = Math.round(stats.hp * 1.3);
        const atk = Math.round(stats.atk * 1.12);
        const kidnapper = mk(
            opts.captorName,
            opts.captorRole || "Abductor Lead",
            opts.monkIdx,
            opts.element,
            hp,
            atk,
            Math.min(0.28, stats.def + 0.02),
            moves[0],
            moves[1],
            opts.surgeIdx || null
        );
        const enemies = opts.beastGuard
            ? [
                b(opts.beastGuard[0], "Lookout Beast (1/2)", opts.beastGuard[1], opts.beastGuard[2], Math.round(stats.hp * 0.92), Math.round(stats.atk * 0.96), stats.def, moves[0], moves[1]),
                kidnapper
            ]
            : [kidnapper];
        return {
            title: opts.title,
            type: "kidnapping",
            locId: opts.provId,
            pinName: opts.provinceName,
            pinX: opts.villageX,
            pinY: opts.villageY,
            insideVillage: true,
            npc: opts.leaderObj,
            enemies: [],
            kidnapped: {
                id: opts.id,
                provId: opts.provId,
                provinceName: opts.provinceName,
                villagerName: opts.villagerName,
                villagerRole: opts.villagerRole,
                leader: opts.leaderObj.name,
                rescuePinName: opts.rescuePinName
            },
            objective: `Kidnapping Rescue: ${opts.villagerName} vanished from ${opts.provinceName}. Speak with ${opts.leaderObj.name} to trace them, then defeat the captors at ${opts.rescuePinName}.`,
            stages: [
                {
                    locId: opts.provId,
                    pinName: opts.provinceName,
                    pinX: opts.villageX,
                    pinY: opts.villageY,
                    insideVillage: true,
                    npc: opts.leaderObj.name,
                    portrait: opts.leaderObj.portrait,
                    dialogue: [
                        { speaker: opts.leaderObj.name, role: opts.leaderObj.role, portrait: opts.leaderObj.portrait, text: opts.leaderOpen },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `Wait, ${opts.villagerName}'s stall is empty and nobody answered on the roster. What happened?` },
                        { speaker: opts.leaderObj.name, role: opts.leaderObj.role, portrait: opts.leaderObj.portrait, text: opts.leaderExplain },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `Point me toward ${opts.rescuePinName}. I will tear through whoever grabbed ${opts.villagerName} and bring them back alive.` },
                        { speaker: opts.leaderObj.name, role: opts.leaderObj.role, portrait: opts.leaderObj.portrait, text: opts.leaderClosing }
                    ],
                    enemies: [],
                    postDialogue: []
                },
                {
                    locId: opts.provId,
                    pinName: opts.rescuePinName,
                    pinX: opts.rescueX,
                    pinY: opts.rescueY,
                    insideVillage: false,
                    rescueKidnapId: opts.id,
                    npc: opts.villagerName,
                    portrait: opts.villagerPortrait,
                    dialogue: [
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `Hold on! Look beside the rocks at ${opts.rescuePinName}: ${opts.villagerName} is bound right beside the hearth smoke.` },
                        { speaker: opts.villagerName, role: opts.villagerRole, portrait: opts.villagerPortrait, text: opts.captiveCry },
                        { speaker: opts.captorName, role: opts.captorRole || "Abductor Lead", portrait: getMonkSpriteUrl(opts.monkIdx), text: opts.captorTaunt },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `Untie ${opts.villagerName} right now, or hit the dirt.` }
                    ],
                    enemies,
                    postDialogue: [
                        { speaker: opts.villagerName, role: opts.villagerRole, portrait: opts.villagerPortrait, text: opts.rescuedThanks },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: `Let us head back cleanly. Did you catch why they singled you out from ${opts.provinceName}?` },
                        { speaker: opts.villagerName, role: opts.villagerRole, portrait: opts.villagerPortrait, text: opts.rescuedClue }
                    ]
                }
            ],
            rewards: {
                stones: Math.round(stats.stones * 1.45),
                qi: Math.round(stats.qi * 1.4),
                daoEssence: stats.de + (num >= 100 ? 1 : 0)
            }
        };
    }

    function makeCaravanRaiders(count, opts) {
        const prefixes = opts.prefixes || ["Ashen", "Iron", "Red-Sash", "Cinder", "Hollow", "Black"];
        const roles = opts.roles || ["Scout", "Cutthroat", "Spearman", "Breaker", "Ambusher", "Raider"];
        const surnames = opts.surnames || ["Wei", "Jin", "Tang", "Huo", "Mo", "Cao", "Yan", "Bai", "Duan", "Shen", "Feng", "Rong"];
        const elements = opts.elements || ["crimson", "flame", "earth", "void"];
        const taunts = opts.taunts || [
            "Drop the reins and hand over every crate on that axle!",
            "Nobody hauls supplies past our stretch of road intact!",
            "Break the wheels first, then take the relics!",
            "Step off the trail, cultivator, or join the wagon dust!",
            "Our horns already closed both ends of this road!",
            "You walked too far from your gate to guard every flank!",
            "That cargo burns before it ever sees the walls!",
            "Fast boots and sharp steel take the front axle today!"
        ];
        const replies = opts.replies || [
            "Touch one spoke and your road ends right here.",
            "This caravan rolls straight through you to the gate.",
            "Step up and test your blade against my pace.",
            "Nobody gets a hand on those crates while I stand.",
            "Sound all the horns you want. I am right in front of you.",
            "Your ambush breaks before the first wheel stops.",
            "Try running past me and see how far you get.",
            "Save the bragging for the dirt beneath my boots."
        ];
        const out = [];
        for (let i = 0; i < count; i++) {
            const isBoss = i === count - 1;
            const prog = count > 1 ? i / (count - 1) : 1;
            const batch = Math.floor(i / 5) + 1;
            const el = elements[i % elements.length];
            const moves = QUEST_ELEMENT_MOVES[el] || QUEST_ELEMENT_MOVES.crimson;
            const monkIdx = VALID_MONK_IDX[(opts.seed + i * 3 + Math.floor(i / 5)) % VALID_MONK_IDX.length];
            const name = isBoss
                ? opts.bossName
                : `${prefixes[i % prefixes.length]} ${roles[Math.floor(i / prefixes.length) % roles.length]} ${surnames[(i * 5 + opts.seed) % surnames.length]}`;
            const title = isBoss
                ? `Wave ${batch} Boss (${i + 1}/${count})`
                : `Wave ${batch} Raider (${i + 1}/${count})`;
            const hpScale = isBoss ? 1.08 : (0.56 + prog * 0.28);
            const atkScale = isBoss ? 0.92 : (0.54 + prog * 0.24);
            const defVal = Math.min(0.28, opts.def + (isBoss ? 0.02 : prog * 0.015));
            const dmg = Math.round(opts.caravanDmgBase * (isBoss ? 1.48 : (0.94 + prog * 0.36)));
            const m1 = moves[0];
            const m2 = isBoss ? [moves[1][0], moves[1][1], moves[1][2], Math.max(1.48, moves[1][3]), 1, true] : moves[1];
            out.push({
                id: `r${i + 1}`,
                caravanDmg: dmg,
                taunt: isBoss ? opts.bossTaunt : taunts[(i + opts.seed) % taunts.length],
                reply: isBoss ? opts.bossReply : replies[(i + opts.seed * 2) % replies.length],
                enemy: mk(name, title, monkIdx, el, Math.round(opts.rawHp * hpScale), Math.round(opts.rawAtk * atkScale), defVal, m1, m2, isBoss ? (monkIdx % 26) : null)
            });
        }
        return out;
    }

    // Marquee handcrafted missions keyed by absolute quest number (1..375)
    const SPECIALS = {
        1: {
            type: "opening",
            insideVillage: false,
            pinName: "Pilgrim Crossroad",
            pinX: 11.4,
            pinY: 22.8,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            enemies: [],
            revealsMortalVillage: true,
            objective: "Speak with Elder Zhou at Pilgrim Crossroad to unveil Mortal Village.",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Hold a moment, young wanderer. Smoke curls behind that ridge: that is Mortal Village, where travelers rest and refine early Qi." },
                { speaker: "You", role: "Mortal Wanderer", portrait: PLAYER, text: "Mortal Village? I heard merchants whisper that black ash has been drifting down from the mountain kilns." },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Sharp ears. Centuries ago, I stood beside a brother-disciple before Heaven's Wall divided our paths. Walk steadily, aid the village, and uncover what wakes these beasts." }
            ],
            postDialogue: [],
            rewards: { stones: 60, qi: 55, daoEssence: 0 }
        },
        2: {
            type: "delivery",
            pinName: "West Hearthlands Lane",
            pinX: 15.2, pinY: 23.4, insideVillage: false,
            npc: { name: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC },
            enemies: [],
            objective: "Deliver dry lantern wicks to Baker Ming's stall before dusk.",
            dialogue: [
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Wind off the plains blew out half the street lamps last night. Carry these pine-wax wicks straight to Baker Ming before fog rolls over the ditch." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Has the lamp oil run short, or did something knock down the gate lanterns?" },
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Someone scraped soot across the lower chimney stones. Keeps the sparks dying out early unless Baker Ming trims fresh pine-wax wicks." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Easy enough. I will keep the wicks dry and hand them directly to Baker Ming." }
            ],
            deliveryTo: {
                locId: "mortal-village", pinName: "Mortal Village", pinX: 16.5, pinY: 22.0, insideVillage: true,
                npc: "Baker Ming", portrait: MV_NPC,
                dialogue: [
                    { speaker: "Baker Ming", role: "Tea & Buns Stall", portrait: MV_NPC, text: "Dry pine-wax! Take a warm sesame bun for your road. My oven fire has been spitting green sparks all morning." },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Green sparks? Did any unfamiliar traveler stop by your stall before dawn?" },
                    { speaker: "Baker Ming", role: "Tea & Buns Stall", portrait: MV_NPC, text: "Funny you ask: I smelled sharp ash-oil on a hooded customer who kept asking when Elder Zhou goes to sleep." }
                ]
            }
        },
        7: makeInfiltratorMission(7, {
            title: "Unfamiliar Faces in the Lane",
            provId: "mortal-village",
            provinceName: "Mortal Village",
            pinX: 16.5, pinY: 22.0,
            leader: "Elder Zhou",
            briefNpc: { name: "Elder Zhou", role: "Village Chief", portrait: ZHOU },
            briefLine: "Two unfamiliar outsiders slipped past the dusk lanterns claiming to audit village grain and tea tallies. Open the Villagers tab, speak with both new faces, and expose whoever answers crookedly.",
            afterLine: "Both Night Clerk Mo and Grain Measurer Han have been scrubbed from our street ledger. Well caught before they leaked our patrol watches.",
            spies: [
                {
                    id: "inf-mv-mo",
                    name: "Night Clerk Mo",
                    role: "Tea Taster",
                    monkIdx: 11,
                    element: "crimson",
                    greeting: "Warm night, traveler. Funny how quiet this muddy little village stays when Elder Zhou forgets to bar his southern window.",
                    alibiReply: "Oh, I only taste dry leaves for border caravans. Never mind the red ink staining my cuffs, that is just plum juice.",
                    leaderReply: "Elder Zhou? A stubborn old green-robed relic. Once he leaves his hearth unguarded to count lanterns, the granary changes hands by dawn.",
                    revealLine: "Wait... why are you stepping closer with your palm lit?",
                    confession: "Enough! You spotted both me and my partner! Take my slate and stay out of the granary lane!"
                },
                {
                    id: "inf-mv-han",
                    name: "Grain Measurer Han",
                    role: "Bin Tallyman",
                    monkIdx: 14,
                    element: "earth",
                    greeting: "Mind the flour barrels. Strange how nobody weighs the east sacks once dusk bells start ringing.",
                    alibiReply: "Just tallying grain weights for winter store. That grey wax stamp clipped inside my collar? Standard county marker, nothing else.",
                    leaderReply: "Elder Zhou talks peace while leaving an old man's lantern key hanging by the mill door. Almost makes our job insulting.",
                    revealLine: "So Mo wasn't the only clerk you questioned? Too bad you walk out alone!",
                    confession: "We marked the bakers' sheds for our northern scouts! Remove me from your roster if you like, another raid is already creeping up Stone Ford!"
                }
            ]
        }),
        8: makeKidnapMission(8, {
            id: "kid-mv-ming",
            title: "Missing Baker of Hearthlands",
            provId: "mortal-village",
            provinceName: "Mortal Village",
            villageX: 16.5, villageY: 22.0,
            leaderObj: { name: "Elder Zhou", role: "Village Chief", portrait: ZHOU },
            villagerName: "Baker Ming",
            villagerRole: "Tea & Buns Stall",
            villagerPortrait: MV_NPC,
            rescuePinName: "Dusk Orchard Ridge",
            rescueX: 15.2, rescueY: 24.0,
            monkIdx: 4,
            element: "crimson",
            captorName: "Black-Sash Abductor",
            captorRole: "Lane Snatcher",
            beastGuard: ["Cinderstep Fox", BEASTS.fox, "flame"],
            leaderOpen: "Thank goodness you returned to the courtyard! Have you seen Baker Ming's spot in the Villagers list? His tea kettle went cold before sunrise.",
            leaderExplain: "Those two spies must have tipped off their road snatchers before you removed them. Scout Fen found dragged wheel ruts heading southwest toward Dusk Orchard Ridge.",
            leaderClosing: "Look at our Villagers roster if you want proof: Baker Ming stands grayed and missing. Hurry to Dusk Orchard Ridge and pull him safely out of their hands!",
            captiveCry: "Over beside the cider press! Watch your footing, their captor turned a snarling Cinderstep Fox loose around my rope!",
            captorTaunt: "A village novice chasing all the way out to Dusk Orchard Ridge? We only needed Baker Ming long enough to learn your grain delivery routes!",
            rescuedThanks: "Lanterns preserve you, young cultivator! Those hoods jumped me before I even unloaded morning flour for the stalls!",
            rescuedClue: "Look sharp along Stone Ford Crossing when I hitch my spare cart: those snatchers bragged a cutthroat is waiting downstream to stop any grain wagon heading east."
        }),
        14: {
            type: "investigation",
            pinName: "North Orchard Ditch",
            pinX: 18.0, pinY: 18.4, insideVillage: false,
            npc: { name: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC },
            enemies: [],
            objective: "Examine the black soot rings left along the orchard irrigation trench.",
            dialogue: [
                { speaker: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC, text: "Touch this dry leaf beside the sluice. Regular wood smoke never leaves cold oily ash like this." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "There is a faint notch carved on the wooden gate too, pointing straight toward the market lane." },
                { speaker: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC, text: "Someone inside our own fence has been signaling outside scouts! Tell Elder Zhou right away." }
            ],
            postDialogue: []
        },
        16: makeInfiltratorMission(16, {
            id: "inf-mv-wei",
            title: "Forged Tallies at Mortal Gate",
            provId: "mortal-village",
            provinceName: "Mortal Village",
            pinX: 16.5, pinY: 22.0,
            leader: "Elder Zhou",
            name: "Tallyman Wei",
            role: "Gate Clerk",
            monkIdx: 14,
            element: "void",
            briefNpc: { name: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC },
            briefLine: "Someone forged tally marks on our east gate register! Check the Villagers tab in Mortal Village: a new clerk named Tallyman Wei just set up a stool by the rail.",
            greeting: "Step carefully, cultivator. Gate logs are dull reading, though it amazes me how loosely Elder Zhou seals his personal correspondence.",
            alibiReply: "I tallied every cart out of West Hearthlands. Just ignore the blank wax seals tucked inside my sleeve: standard bookkeeping.",
            leaderReply: "Elder Zhou keeps talking about patience and gentle Dao, yet he does not even notice his gate schedules reaching Basalt Pass before sunrise.",
            revealLine: "You read my cipher backwards?! Fine, no sense playing clerk anymore!",
            confession: "We counted every lantern and every watchman! Even if you remove me from this village, Emberlands already swarms with our kind!",
            afterLine: "Tallyman Wei is gone from the village roster. With his ledger seized, our gate road toward Basalt Pass stands safe at last."
        }),
        3: {
            type: "delivery",
            pinName: "Mortal Village",
            pinX: 16.5, pinY: 22.0, insideVillage: true,
            npc: { name: "Blacksmith Wu", role: "Armorer", portrait: MV_NPC },
            enemies: [],
            objective: "Carry Spirit Charcoal from Blacksmith Wu to Herbalist Su inside Mortal Village.",
            dialogue: [
                { speaker: "Blacksmith Wu", role: "Armorer", portrait: MV_NPC, text: "Here, take this wrapped bundle of spirit charcoal to Herbalist Su at the apothecary rail. Ordinary wood burns too smokey for her herbs." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Are hunters bringing in more bruised limbs than usual this week?" },
                { speaker: "Blacksmith Wu", role: "Armorer", portrait: MV_NPC, text: "Aye. Even Ironback Boars have been rushing the hedgerows since dawn, forcing watchmen to mend bruises round the clock." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I will deliver the charcoal cleanly while it is still dry." }
            ],
            deliveryTo: {
                locId: "mortal-village", pinName: "Mortal Village", pinX: 16.5, pinY: 22.0, insideVillage: true,
                npc: "Herbalist Su", portrait: MV_NPC,
                dialogue: [
                    { speaker: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC, text: "Warm spirit charcoal! Just what my simmering broth needed. Now the bruised patrolmen can heal before nightfall." },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Glad it helped. Call me if the meadows grow too restless for foraging." }
                ]
            }
        },
        4: {
            type: "rescue",
            pinName: "East Mill Brook",
            pinX: 19.6, pinY: 23.0,
            npc: { name: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC },
            enemies: [
                b("Meadow Viper", "Ambush (1/2)", BEASTS.viper, "jade", 110, 14, 0.04, ["Venomous Spit", "Spit", "jade-slash", 1.0], ["Coil Strike", "Strike", "jade-slash", 1.18]),
                b("Meadow Viper", "Mate (2/2)", BEASTS.viper, "jade", 130, 16, 0.05, ["Fang Snap", "Bite", "jade-slash", 1.05], ["Marsh Venom", "Burst", "jade-slash", 1.24])
            ],
            objective: "Save Baker Ming from the Meadow Vipers at East Mill Brook.",
            dialogue: [
                { speaker: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC, text: "Baker Ming dropped his flour basket near East Mill Brook! Two Meadow Vipers cornered him beside the reeds." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Meadow Vipers usually stay deep in the marsh grasses. Why did they crawl up the stone bank?" },
                { speaker: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC, text: "Their eyes looked fever-red after black ash dusted the water! Hurry before one strikes his ankle!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep your satchel ready with antidote salve. I will drive those vipers out right now!" }
            ],
            postDialogue: [
                { speaker: "Baker Ming", role: "Tea & Buns Stall", portrait: MV_NPC, text: "Thank the lanterns you arrived! I thought my bread basket was going to be my last shield." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Take it slow walking back to the village. Something upstream is irritating every beast near the water." }
            ]
        },
        5: {
            type: "hunt",
            pinName: "Forest Thicket Clue",
            pinX: 18.2, pinY: 26.5,
            npc: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            objective: "Misdirection Search: Three identical clue markers appeared in West Hearthlands. Investigate the trails and uncover the real Ashen bandit footprint!",
            dialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Scouts spotted boot prints skirted into three separate clearings south of our fence. Whoever left them knew how to lay false trails." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Are ordinary bandits clever enough to split tracks across multiple thickets?" },
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "That is why it troubles me. Three markers lie ahead with matching prints: inspect each one carefully and find the authentic trail!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I will check every clearing until I uncover which direction they actually fled." }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Excellent perception! You saw straight through their deception and uncovered the authentic footprint." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Even the hares near that marker were skittish. Someone dressed in red cloth definitely passed toward the gate." }
            ],
            enemies: [
                b("Duskfang Hare", "Ambush Hare", BEASTS.hare, "earth", 140, 16, 0.05, ["Darting Bite", "Bite", "earth-quake", 1.0], ["Quick Leap", "Strike", "star-burst", 1.15])
            ],
            decoys: [
                { id: "m5-d1", pinName: "Forest Thicket Clue", pinX: 14.8, pinY: 28.2, locId: "mortal-village", npc: "Disturbed Ferns", text: "You push through the damp ferns and mossy roots... Just wild rabbit burrows and dry leaves. Nothing of interest here! Check another marker." },
                { id: "m5-d2", pinName: "Forest Thicket Clue", pinX: 21.0, pinY: 24.5, locId: "mortal-village", npc: "Hollow Willow", text: "You inspect the hollow trunk... Completely empty. No bandit traces here. Try the other marker!" }
            ]
        },
        6: {
            type: "conquest",
            pinName: "Mortal Village Gate",
            pinX: 16.5, pinY: 22.0, insideVillage: true,
            npc: { name: "Beggar Shen", role: "Wandering Informant", portrait: SHEN },
            enemies: [
                mk("Red-Sash Bandit", "Scout (1/2)", 2, "crimson", 160, 18, 0.06, ["Rust Blade", "Slash", "crimson-slash", 1.05], ["Ash Throw", "Strike", "flame-lash", 1.22]),
                mk("Red-Sash Lookout", "Leader (2/2)", 3, "crimson", 195, 21, 0.06, ["Iron Hook", "Sweep", "crimson-slash", 1.08], ["Bandit Feint", "Pierce", "crimson-slash", 1.26, 1, true])
            ],
            objective: "Question Beggar Shen and expel the Red-Sash scouts outside Mortal Village Gate.",
            dialogue: [
                { speaker: "Beggar Shen", role: "Wandering Informant", portrait: SHEN, text: "Keep your voice low! Two Red-Sash scouts carrying stamped bronze ash boxes just slipped past the western fence." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stolen village supplies, or something they carried down from the mountains?" },
                { speaker: "Beggar Shen", role: "Wandering Informant", portrait: SHEN, text: "Cold bronze smelted far outside these plains, humming faintly whenever wind hits it. Stop them before they drop one beside our spring!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stay behind the gatepost. I will intercept them before they reach the water." }
            ],
            postDialogue: [
                { speaker: "Beggar Shen", role: "Wandering Informant", portrait: SHEN, text: "Take this bronze splinter they dropped. That furnace seal comes from Emberlands kilns, yet no honest smith struck it." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "An outlawed stamp from Emberlands? Elder Zhou needs to inspect this right away." }
            ]
        },
        9: makeAmbushMission(9, {
            title: "Ambush at Baker Ming's Cart",
            locId: "mortal-village",
            pinName: "Stone Ford Crossing",
            pinX: 19.6, pinY: 24.4,
            npc: { name: "Baker Ming", role: "Tea & Buns Stall", portrait: MV_NPC },
            monkIdx: 6,
            element: "crimson",
            ambusherName: "Red-Sash Stalker",
            ambusherRole: "Road Cutthroat",
            line1: "Thank goodness you caught up before I crossed Stone Ford! Three flour sacks tore open when my axle hit a hidden wooden spike.",
            reply1: "Wooden spikes buried along the ford? Did you see who placed them there before sunrise?",
            cutoffLine: "Wait, yes! Two men in dusty boots were kneeling near the reed bank with a stamped bronze tube, and just before they bolted one of them whispered that...",
            interruptLine: "Shut that loose tongue, baker! Nobody crosses Stone Ford carrying Elder Zhou's grain tally!",
            defianceLine: "Stay behind the cart, Ming! You deal with me before touching a single villager!",
            afterLine1: "Heavens above, that cutthroat dropped straight out of the reeds before I could even finish speaking!",
            afterReply: "You are safe now. What were you about to say about what he whispered at the reed bank?",
            afterLine2: "He whispered that more black censers were already sunk upstream beneath Millbrook Riverbed! Tell Scout Fen and Elder Zhou right away!"
        }),
        10: {
            type: "conquest",
            pinName: "Millbrook Riverbed",
            pinX: 19.2, pinY: 20.6,
            npc: { name: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC },
            stages: [
                {
                    locId: "mortal-village", pinName: "Millbrook Riverbed", pinX: 19.2, pinY: 20.6,
                    npc: "Scout Fen", portrait: MV_NPC,
                    dialogue: [
                        { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Look under the sluice timber: a cold black bronze censer humming with sour Qi, right where Baker Ming warned us!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Even the brook trout have vanished. Is that smoke curling out of the bronze lid?" },
                        { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Two Ash-Tainted Vipers coiled right around the chain anchor. Clear them so I can smash the lid!" }
                    ],
                    enemies: [
                        b("Ash-Tainted Viper", "Censer Guard", BEASTS.viper, "crimson", 260, 26, 0.07, ["Ash Fang", "Bite", "crimson-slash", 1.08], ["Soot Coil", "Bind", "void-rift", 1.24])
                    ],
                    postDialogue: [
                        { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "One censer shattered! Two more footprints lead up toward West Hedgerow and Basalt Pass." },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Elder Zhou is already waiting near the cairn. Let us move before they trigger the second vessel." }
                    ]
                },
                {
                    locId: "mortal-village", pinName: "West Hedgerow Cairn", pinX: 14.9, pinY: 20.4,
                    npc: "Elder Zhou", portrait: ZHOU,
                    dialogue: [
                        { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "This second censer mirrors an ancient northern seal-siphon array! Look at the runes etched beneath its feet." },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "An ancient seal array? That explains why every beast in West Hearthlands is losing its mind." },
                        { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Crush the bandit tending its lid before he blows the alarm horn!" }
                    ],
                    enemies: [
                        mk("Censer Tender", "Ash Runner", 4, "crimson", 310, 28, 0.08, ["Censer Hook", "Strike", "crimson-slash", 1.1], ["Soot Burst", "Burn", "flame-lash", 1.28])
                    ],
                    postDialogue: [
                        { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Good! The river water is already clearing. Still, too many herds were frightened before we broke the lid." },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If the beasts rush the village gates next, I will help hold every fence." }
                    ]
                }
            ]
        },
        13: {
            type: "escort",
            title: "Pilgrim Supply Caravan Escort",
            locId: "mortal-village",
            pinName: "Ten-Thousand Roadhead",
            pinX: 46.2, pinY: 19.4, insideVillage: false,
            npc: { name: "Caravan Master Tang", role: "Grain Hauler", portrait: MV_NPC },
            recStr: 19, recHp: 490,
            enemies: [],
            objective: "Supply Caravan Escort: Protect the grain wagon from Ten-Thousand Roadhead all the way west to Mortal Village Gate, intercepting 15 raiders on foot!",
            dialogue: [
                { speaker: "Caravan Master Tang", role: "Grain Hauler", portrait: MV_NPC, text: "Hold up, cultivator! We hauled our grain wagons all the way from Ten-Thousand Roadhead east of Jadewood, and Red-Sash scouts closed in across every bend back to Mortal Village!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "All the way from the eastern foothills? That long plains road runs straight past river bends and open grasslands back to Elder Zhou's gate." },
                { speaker: "Caravan Master Tang", role: "Grain Hauler", portrait: MV_NPC, text: "Fifteen winter crates depend on this run! Fifteen highway raiders lie waiting in ambush packs of five along our long trek home." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Roll your wheels west along the plains road toward Mortal Village Gate. I will walk beside you and intercept every raider on foot before they crack a spoke." }
            ],
            postDialogue: [
                { speaker: "Caravan Master Tang", role: "Grain Hauler", portrait: MV_NPC, text: "Every single axle and grain sack crossed the entire eastern plains road into Mortal Village Gate intact!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Fifteen Red-Sash highwaymen scattered along the trail, and Elder Zhou's lanterns are waiting inside the courtyard." },
                { speaker: "Caravan Master Tang", role: "Grain Hauler", portrait: MV_NPC, text: "Open that cedar chest strapped beneath my driver seat! Elder Zhou packed a tempered relic for whoever brought this long haul home safely." }
            ],
            caravanEscort: {
                caravanName: "Supply Caravan",
                destName: "Mortal Village Gate",
                startX: 46.2, startY: 19.4,
                destX: 16.5, destY: 22.0,
                waypoints: [
                    { x: 46.2, y: 19.4 },
                    { x: 43.2, y: 20.6 },
                    { x: 39.8, y: 22.0 },
                    { x: 36.5, y: 22.8 },
                    { x: 31.0, y: 23.5 },
                    { x: 24.5, y: 23.3 },
                    { x: 19.8, y: 22.8 },
                    { x: 16.5, y: 22.0 }
                ],
                caravanHp: 1000,
                arenaClass: "is-sabotage-quarry-arena",
                raiders: [
                    { id: "r1", caravanDmg: 95, taunt: "Unhitch the oxen and dump those bags into the weeds!", reply: "Take a step closer to those wheels and drop right where you stand.", enemy: mk("Ash-Road Footpad", "Wave 1 Raider (1/15)", 2, "crimson", 220, 21, 0.06, ["Rust Blade", "Slash", "crimson-slash", 1.08], ["Dust Kick", "Strike", "earth-quake", 1.24]) },
                    { id: "r2", caravanDmg: 95, taunt: "One wagon against five blades? Empty your spirit pouch now!", reply: "You only see one cultivator because that is all it takes.", enemy: mk("Soot-Face Prowler", "Wave 1 Raider (2/15)", 3, "flame", 230, 22, 0.06, ["Short Knife", "Pierce", "crimson-slash", 1.08], ["Torch Toss", "Burn", "flame-lash", 1.24]) },
                    { id: "r3", caravanDmg: 100, taunt: "Elder Zhou can burn tallow lamps in hell if this oil spills!", reply: "Keep Mortal Village out of your mouth, brigand!", enemy: mk("Pilgrim Ditch Thief", "Wave 1 Raider (3/15)", 4, "earth", 240, 22, 0.07, ["Iron Cudgel", "Smash", "earth-quake", 1.1], ["Gravel Swing", "Crush", "earth-quake", 1.26]) },
                    { id: "r4", caravanDmg: 100, taunt: "Stop staring at the road and chase me off the trail first!", reply: "I walk faster than you run. Turn around and guard!", enemy: mk("Red-Cloth Scout", "Wave 1 Raider (4/15)", 5, "void", 235, 23, 0.06, ["Hooked sickle", "Slash", "void-rift", 1.1], ["Shade Step", "Strike", "void-rift", 1.26]) },
                    { id: "r5", caravanDmg: 110, taunt: "Break the rear spoke while the guard runs south!", reply: "That rear spoke belongs to Elder Zhou. Taste iron first!", enemy: mk("Straw-Hat Brigand", "Wave 1 Lead (5/15)", 6, "crimson", 255, 24, 0.07, ["Bandit Sabre", "Slash", "crimson-slash", 1.12], ["Axle Cleave", "Pierce", "crimson-slash", 1.28]) },
                    { id: "r6", caravanDmg: 110, taunt: "A second pack just crested West Ditch! That cart is ours!", reply: "Ten more won't save you. Step into open grass!", enemy: mk("Hedgerow Cutthroat", "Wave 2 Raider (6/15)", 7, "void", 260, 24, 0.07, ["Viper Dagger", "Pierce", "void-rift", 1.12], ["Hedge Ambush", "Slash", "void-rift", 1.3]) },
                    { id: "r7", caravanDmg: 115, taunt: "Hold those grain sacks steady for a spark!", reply: "Put that firebrand down or eat steel right now!", enemy: mk("Tallow-Pot Burner", "Wave 2 Raider (7/15)", 8, "flame", 265, 25, 0.07, ["Ember Stick", "Strike", "flame-lash", 1.12], ["Oil Splash", "Burn", "flame-lash", 1.32]) },
                    { id: "r8", caravanDmg: 115, taunt: "Too busy checking your oxen to block a heavy axe?", reply: "Heavy axes swing slow. You should have packed wings!", enemy: mk("Quarry Axe-Hand", "Wave 2 Raider (8/15)", 9, "earth", 280, 25, 0.08, ["Broad Hatchet", "Cleave", "earth-quake", 1.14], ["Skull Split", "Smash", "earth-quake", 1.32]) },
                    { id: "r9", caravanDmg: 120, taunt: "Step away from the caravan master and nobody gets scorched!", reply: "Master Tang drives while I clear every snake off his road.", enemy: mk("Lantern Snatcher", "Wave 2 Raider (9/15)", 11, "crimson", 275, 26, 0.08, ["Chain Sickle", "Pull", "crimson-slash", 1.14], ["Red Arc", "Slash", "crimson-slash", 1.34]) },
                    { id: "r10", caravanDmg: 125, taunt: "Halfway across the plains and your breath is thinning already!", reply: "My Qi hasn't even warmed up yet. Come forward!", enemy: mk("Red-Sash Stalker", "Wave 2 Lead (10/15)", 12, "crimson", 295, 26, 0.08, ["Crimson Pike", "Thrust", "crimson-slash", 1.16], ["Highway Thrust", "Pierce", "crimson-slash", 1.36, 1, true]) },
                    { id: "r11", caravanDmg: 125, taunt: "Final pack closing from the north ridge! Swarm that wagon!", reply: "Swarm all you please. None of you reach those wheels alive!", enemy: mk("Iron-Toed Runner", "Wave 3 Raider (11/15)", 13, "earth", 300, 27, 0.08, ["Boot Stomp", "Crush", "earth-quake", 1.16], ["Dirt Burst", "Smash", "earth-quake", 1.36]) },
                    { id: "r12", caravanDmg: 130, taunt: "Cut the yoke ropes before they spot Mortal Village flags!", reply: "You are miles too late to touch those ropes!", enemy: mk("Cinder-Brand Rogue", "Wave 3 Raider (12/15)", 14, "flame", 305, 27, 0.08, ["Scorched Blade", "Slash", "flame-lash", 1.16], ["Ash Whip", "Burn", "flame-lash", 1.38]) },
                    { id: "r13", caravanDmg: 130, taunt: "Even a Mortal Village disciple bleeds when outnumbered!", reply: "Numbers mean nothing when your stance leaks Qi on every step.", enemy: mk("Night-Veil Sentry", "Wave 3 Raider (13/15)", 15, "void", 315, 28, 0.09, ["Shadow Needles", "Throw", "void-rift", 1.18], ["Gloom Dart", "Pierce", "void-rift", 1.38]) },
                    { id: "r14", caravanDmg: 135, taunt: "Drop the jade token and let this grain roast in open fields!", reply: "Try igniting my robes instead, brigand!", enemy: mk("Red-Mask Striker", "Wave 3 Raider (14/15)", 16, "crimson", 325, 28, 0.09, ["Red Twin Hooks", "Rend", "crimson-slash", 1.18], ["Twin Cross Cut", "Pierce", "crimson-slash", 1.4]) },
                    { id: "r15", caravanDmg: 145, taunt: "Every band along Pilgrim Road answers to my iron horn! That wagon burns at the gate!", reply: "Blow your horn in defeat, Commander! This caravan enters Mortal Village now!", enemy: mk("Highway Raid Boss Wei", "Wave 3 Boss (15/15)", 18, "crimson", 360, 30, 0.1, ["Executioner Halberd", "Slash", "crimson-slash", 1.22], ["Crimson Roadbreaker", "Pierce", "flame-lash", 1.44, 1, true]) }
                ]
            },
            rewards: { stones: 340, qi: 290, daoEssence: 0, randomEquip: true }
        },
        12: makeKidnapMission(12, {
            id: "kid-mv-su",
            title: "Missing Herbalist of Mortal Village",
            provId: "mortal-village",
            provinceName: "Mortal Village",
            villageX: 16.5, villageY: 22.0,
            leaderObj: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            villagerName: "Herbalist Su",
            villagerRole: "Lantern Apothecary",
            villagerPortrait: MV_NPC,
            rescuePinName: "Basalt Quarry Foothills",
            rescueX: 20.4, rescueY: 25.4,
            monkIdx: 8,
            element: "crimson",
            captorName: "Ash-Brand Kidnapper",
            captorRole: "Quarry Abductor",
            beastGuard: ["Cinderstep Fox", BEASTS.fox, "flame"],
            leaderOpen: "Disciple! Have you glanced at the Villagers list? Herbalist Su's apothecary stall sits stone cold, and neighbors say she never returned from gathering morning moss.",
            leaderExplain: "Blacksmith Wu found her wicker basket overturned by the fence along with heavy boot prints dragged southeast toward Basalt Quarry Foothills. Whoever grabbed her wants our antidote brews.",
            leaderClosing: "Run straight to Basalt Quarry Foothills and bring Herbalist Su back to Mortal Village safely!",
            captiveCry: "Over here! Keep your guard up, their runner loosened a tamed Cinderstep Fox beside the ridge boulders!",
            captorTaunt: "Elder Zhou's healer brews clean salves fast. Too bad she'll be brewing soot poultices for our wounded raiders instead!",
            rescuedThanks: "Lanterns bless your speed! That ash-brand thug dragged me halfway up the quarry trail before anyone heard me shout.",
            rescuedClue: "While they argued over ropes, I heard them mutter that a caravaner in Emberlands knows which kilns forged their shackles. Walk safely back to Elder Zhou!"
        }),
        11: {
            type: "conquest",
            pinName: "West Hearthlands Crisis",
            pinX: 16.5, pinY: 22.0,
            npc: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            timeLimitMinutes: 15,
            objective: "Major Act I Event: Repel the 4-front Ash-Tide Stampede across West Hearthlands within 15 minutes and report to Elder Zhou!",
            nodes: [
                {
                    id: "m11-n1", locId: "mortal-village", pinName: "South Meadow Defense", pinX: 16.0, pinY: 26.8,
                    npc: "Blacksmith Wu", portrait: MV_NPC, recStr: 18, recHp: 460,
                    dialogue: [
                        { speaker: "Blacksmith Wu", role: "Armorer", portrait: MV_NPC, text: "A pack of Ironback Boars bolted down from the smoke! Hold the south fence!" }
                    ],
                    enemies: [
                        b("Frenzied Ironback", "South Front", BEASTS.boar, "earth", 320, 28, 0.08, ["Tusk Charge", "Smash", "earth-quake", 1.1], ["Quake Stomp", "Crush", "earth-quake", 1.28])
                    ],
                    postDialogue: [
                        { speaker: "Blacksmith Wu", role: "Armorer", portrait: MV_NPC, text: "South fence held! Hurry to the West Hedgerow next!" }
                    ]
                },
                {
                    id: "m11-n2", locId: "mortal-village", pinName: "West Hedgerow Front", pinX: 14.5, pinY: 21.8,
                    npc: "Scout Fen", portrait: MV_NPC, recStr: 19, recHp: 480,
                    dialogue: [
                        { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Whispering Crows and Cinderstep Foxes are cornering our woodcutters!" }
                    ],
                    enemies: [
                        b("Ash-Plume Crow", "West Front", BEASTS.crow, "void", 340, 30, 0.08, ["Shadow Swoop", "Strike", "void-rift", 1.12], ["Shriek Gale", "Pierce", "void-rift", 1.28, 1, true])
                    ],
                    postDialogue: [
                        { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "West road clear! Two more fronts remain." }
                    ]
                },
                {
                    id: "m11-n3", locId: "mortal-village", pinName: "Millbrook Crossing", pinX: 19.6, pinY: 22.8,
                    npc: "Herbalist Su", portrait: MV_NPC, recStr: 20, recHp: 510,
                    dialogue: [
                        { speaker: "Herbalist Su", role: "Apothecary", portrait: MV_NPC, text: "Lantern Beetles drawn by ash heat are blocking the brook bridge!" }
                    ],
                    enemies: [
                        b("Scorch Beetle", "East Front", BEASTS.beetle, "flame", 360, 31, 0.09, ["Shell Bash", "Smash", "flame-lash", 1.12], ["Ember Flare", "Burn", "flame-lash", 1.3])
                    ],
                    postDialogue: []
                },
                {
                    id: "m11-n4", locId: "mortal-village", pinName: "North Orchard Ridge", pinX: 18.0, pinY: 18.4,
                    npc: "Beggar Shen", portrait: SHEN, recStr: 22, recHp: 540,
                    dialogue: [
                        { speaker: "Beggar Shen", role: "Informant", portrait: SHEN, text: "Here is the last cult instigator blowing a red ash horn above the orchard!" }
                    ],
                    enemies: [
                        mk("Horned Ash-Runner", "Stampede Driver", 6, "crimson", 400, 33, 0.09, ["Ash Horn", "Stun", "crimson-slash", 1.14], ["Red Blade", "Pierce", "crimson-slash", 1.34, 1, true])
                    ],
                    postDialogue: []
                }
            ],
            finalReport: {
                locId: "mortal-village", pinName: "Mortal Village", pinX: 16.5, pinY: 22.0, insideVillage: true,
                npc: "Elder Zhou", portrait: ZHOU,
                dialogue: [
                    { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "All four fronts held without a single villager lost! Push toward Basalt Pass next so we can warn Emberlands." }
                ]
            }
        },
        17: {
            type: "sabotage",
            title: "Smoke Beneath Quarry Ridge",
            pinName: "Quarry Ash Watchtower",
            pinX: 19.8, pinY: 25.2, insideVillage: false,
            npc: { name: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC },
            recStr: 24, recHp: 580,
            enemies: [],
            objective: "Sabotage & Destruction: Assault Quarry Ash Watchtower, defeat defending Red-Sash monks whenever they rush the flanks, and burn the outpost to ruins!",
            dialogue: [
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Keep low behind these basalt boulders. Up above the trench stands the Red-Sash Quarry Watchtower pumping soot signals across the whole pass." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "That timber scaffold wasn't built last month. How many Red-Sash monks are holding the watchtower?" },
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "At least a half-dozen shifting watch! The moment you start hammering its foundation stones, armed monks will rush out from both flanks to stop you." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Good. I will strike the timber frame until it burns to rubble and scatter every guard who steps out." }
            ],
            postDialogue: [
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Look at those blackened beams drop into ash! Not a single smoke horn or red banner remains standing above Quarry Ridge!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Once the watchtower collapsed, their reserve scouts bolted straight back toward Basalt Pass." },
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "With their forward eyes blinded, only the pass gate itself stands between us and Emberlands. Ready yourself to force open Basalt Pass!" }
            ],
            sabotageBase: {
                id: "base1-quarry-watchtower",
                name: "Quarry Ash Watchtower",
                subtitle: "Act I · Base 1 · Red-Sash Outpost",
                maxHp: 1600,
                defenderLabel: "Red-Sash guards",
                burnLine: "Quarry Ash Watchtower catches fire! Red embers crack the timber frame!",
                arenaBg: `${MQ}/sabotage_quarry_arena_bg.webp?v=2`,
                arenaClass: "is-sabotage-quarry-arena",
                intactImg: `${MQ}/sabotage_base1_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base1_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base1_ruined.webp?v=1`,
                defenderPool: [
                    mk("Watchtower Sentry", "Flank Guard", 2, "crimson", 360, 32, 0.07, ["Iron Pike", "Strike", "crimson-slash", 1.08], ["Ash Powder", "Burn", "flame-lash", 1.24]),
                    mk("Censer Lookout", "Sash Monk", 3, "flame", 390, 34, 0.07, ["Cinder Palm", "Palm", "flame-lash", 1.1], ["Soot Flare", "Burst", "flame-lash", 1.26]),
                    mk("Quarry Marauder", "Timber Striker", 6, "earth", 420, 35, 0.08, ["Crag Cleave", "Slash", "earth-quake", 1.12], ["Quake Stomp", "Crush", "earth-quake", 1.28]),
                    mk("Ash-Horn Scout", "Watch Runner", 11, "void", 435, 36, 0.08, ["Night Blade", "Slash", "void-rift", 1.12], ["Rift Cleave", "Pierce", "void-rift", 1.3, 1, true]),
                    mk("Red-Sash Enforcer", "Tower Captain", 8, "crimson", 465, 38, 0.09, ["Blood Hook", "Rend", "crimson-slash", 1.14], ["Ashen Execution", "Pierce", "crimson-slash", 1.34, 1, true], 14)
                ]
            },
            rewards: { stones: 460, qi: 400, daoEssence: 0 }
        },
        18: {
            type: "hunt",
            pinName: "Basalt Pass Gate",
            pinX: 20.4, pinY: 26.2,
            npc: { name: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC },
            enemies: [
                b("Basalt Pass Lynx", "Gate Stalker (1/2)", BEASTS.lynx, "earth", 540, 42, 0.08, ["Crag Claw", "Rend", "earth-quake", 1.14], ["Rock Pounce", "Strike", "earth-quake", 1.32]),
                b("Obsidian Gate Boar", "Pass Alpha (2/2)", BEASTS.boar, "flame", 640, 46, 0.09, ["Iron Tusk", "Smash", "flame-lash", 1.18], ["Basalt Ram", "Pierce", "earth-quake", 1.38, 1, true])
            ],
            objective: "Clear the beast pack sealing Basalt Pass to open the mountain road into Emberlands.",
            dialogue: [
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Beyond those jagged basalt teeth lies the volcanic desert of Emberlands! Not a single merchant cart made it south all week." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Did bandits barricade the pass with boulders, or did something wild move into the gorge?" },
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Worse: a Basalt Pass Lynx and an Obsidian Gate Boar staked out the narrowest bend. Break through them so our warning reaches Smith Huan!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stand ready with the gate bell. I will force the pass open right now." }
            ],
            postDialogue: [
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Basalt Pass stands open! Once you reach Qi Gathering Stage 5 after Mortal Village, Emberlands welcomes you." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I can feel the dry desert heat drifting north already. Time to trace those stamped bronze kilns." }
            ],
            rewards: { stones: 520, qi: 450, daoEssence: 1 }
        },
        19: {
            type: "delivery",
            locId: "emberlands", pinName: "Emberlands", pinX: 22.0, pinY: 34.4, insideVillage: true,
            npc: { name: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC },
            enemies: [],
            objective: "Deliver fresh Water Skins from Water-Bearer An to Smith Huan at the Emberlands Furnace.",
            dialogue: [
                { speaker: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC, text: "Welcome across Basalt Pass, traveler! You made good time through the heat." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I carry a bronze splinter recovered near Mortal Village. Someone told me Smith Huan knows every forge stamp in Emberlands." },
                { speaker: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC, text: "Then bring these cool water skins straight to Smith Huan at the anvil. Our furnaces burn extra fierce today, and he listens sharper once his throat isn't parched." }
            ],
            deliveryTo: {
                locId: "emberlands", pinName: "Emberlands", pinX: 22.0, pinY: 34.4, insideVillage: true,
                npc: "Smith Huan", portrait: EMB_ELDER,
                dialogue: [
                    { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Cold water beats gold out here! Hand me that bronze splinter you brought from the north." },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Look along the beveled rim. Does any anvil inside Emberlands use that die?" },
                    { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Never honest steel! Outlawed ash kilns were dug east of the Cinder Pit last month, pumping black slag while we slept!" }
                ]
            }
        },
        21: {
            type: "conquest",
            pinName: "Buried Kiln Cavern",
            pinX: 25.4, pinY: 33.4,
            npc: { name: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER },
            stages: [
                {
                    locId: "emberlands", pinName: "Ash-Smoke Chimney", pinX: 25.4, pinY: 33.4,
                    npc: "Ash Keeper Lu", portrait: EMB_NPC,
                    dialogue: [
                        { speaker: "Ash Keeper Lu", role: "Caldera Watch", portrait: EMB_NPC, text: "That black chimney down in the crater bears the exact stamp as the Mortal Village censers." },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Can you tell what fuel they burn inside? Even the wind around this pit tastes bitter." },
                        { speaker: "Ash Keeper Lu", role: "Caldera Watch", portrait: EMB_NPC, text: "Ground beast bone mixed with spirit sulfur. Break the sentry guarding their vent and seize the kiln tally sheets!" }
                    ],
                    enemies: [
                        mk("Secret Kiln Guard", "Kiln Sentry", 8, "flame", 860, 58, 0.1, ["Poker Thrust", "Strike", "flame-lash", 1.14], ["Furnace Blast", "Burn", "flame-lash", 1.34])
                    ],
                    postDialogue: [
                        { speaker: "Ash Keeper Lu", role: "Caldera Watch", portrait: EMB_NPC, text: "Their tally sheets mention deliveries bound northward to Jadewood Forest and Frostpeak!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If carts already rolled out before dawn, their tracks will still mark the Sulfur Ridge." }
                    ]
                },
                {
                    locId: "emberlands", pinName: "Sulfur Cart Ridge", pinX: 27.6, pinY: 35.8,
                    npc: "Caravaner Di", portrait: EMB_NPC,
                    dialogue: [
                        { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "I followed the heavy iron wheel ruts up here! Two scorched hounds are snapping at anyone nearing the smugglers' cinder wagon!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Don't let them torch the manifest inside that cart. Stay back while I scatter them." }
                    ],
                    enemies: [
                        b("Molten Hound", "Cart Hound", BEASTS.hound, "flame", 960, 62, 0.1, ["Magma Snap", "Bite", "flame-lash", 1.16], ["Sulfur Howl", "Burst", "flame-lash", 1.36])
                    ],
                    postDialogue: [
                        { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "Clean strike! Half these crates bear Jadewood timber marks under the tarpaulin." }
                    ]
                }
            ]
        },
        23: makeInfiltratorMission(23, {
            provId: "emberlands",
            provinceName: "Emberlands",
            pinX: 22.0, pinY: 34.4,
            leader: "Smith Huan",
            briefNpc: { name: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER },
            briefLine: "Someone swapped my dry coal with sulfur dust overnight, and a spare kiln courier arrived without my seal. Check the Villagers tab in Emberlands and expose both intruders.",
            afterLine: "Good catch. Bellows Boy Ren and Kiln Courier Tang won't darken Emberlands' smithy again.",
            spies: [
                {
                    id: "inf-emb-ren",
                    name: "Bellows Boy Ren",
                    role: "Kiln Hand",
                    monkIdx: 15,
                    element: "flame",
                    greeting: "Heh, hot enough for you? Strange how nobody questions a quiet apprentice hovering right behind Smith Huan's main quenching vat.",
                    alibiReply: "I just pump leather bellows all afternoon. That black powder beneath my fingernails? Must be old charcoal from another furnace.",
                    leaderReply: "Smith Huan swings a proud hammer, sure, yet the man barely drinks enough water to stay alert past noon. One cracked flue and his whole foundry sleeps.",
                    revealLine: "Oh, so you noticed the sulfur pouch?! Let's see how your skin handles kiln fire!",
                    confession: "Argh! I was only hired to ruin Smith Huan's temper batch! My courier partner near the dry stalls holds the rest of the powder!"
                },
                {
                    id: "inf-emb-tang",
                    name: "Kiln Courier Tang",
                    role: "Slag Runner",
                    monkIdx: 16,
                    element: "crimson",
                    greeting: "Long dune crossing, traveler. Didn't think Smith Huan watched every clay pot hauling slag past his east gate.",
                    alibiReply: "I just tote ash buckets out from the public vents. That iron chisel hidden under my wrap? Useful for scraping hot pans, nothing else.",
                    leaderReply: "Smith Huan acts like every furnace master owes him fealty. Shame nobody warns him when outsiders tamper with his dampers.",
                    revealLine: "So you caught Ren and chased straight after me? Let's settle this beside the dunes!",
                    confession: "You cleared both of us out of Emberlands! Watch the salt caravans anyway, our peddler still has cistern orders!"
                }
            ]
        }),
        25: {
            type: "sabotage",
            title: "Quarry Furnace Intrusion",
            locId: "emberlands",
            pinName: "Quarry Crucible Rim",
            pinX: 28.2, pinY: 33.2, insideVillage: false,
            npc: { name: "Fletcher Rao", role: "Caldera Scout", portrait: EMB_NPC },
            recStr: 72, recHp: 3828,
            enemies: [],
            objective: "Sabotage & Destruction: Assault the Quarry Crucible Kiln on Emberlands' caldera ridge, defeat defending kiln monks rushing the flanks, and reduce the bastion to ruins!",
            dialogue: [
                { speaker: "Fletcher Rao", role: "Caldera Scout", portrait: EMB_NPC, text: "Keep low behind these sulfur boulders. That twin-stack Quarry Crucible Kiln right ahead is casting forged bronze tallies and feeding ash barges down the ridge." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Black smoke pours nonstop out of both iron flues. How many armed kiln monks stay posted behind those furnace grates?" },
                { speaker: "Fletcher Rao", role: "Caldera Scout", portrait: EMB_NPC, text: "Rotating shifts from the Ashen kiln crews! Once your palm blows shake its brick plinth, furnace guards will sprint around both flanks to lock you out." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Step back clear of falling soot. I will batter this smelter bastion into slag and drop every guard who crosses my path." }
            ],
            postDialogue: [
                { speaker: "Fletcher Rao", role: "Caldera Scout", portrait: EMB_NPC, text: "Both riveted stacks buckled straight through the slate roof! Not a single kiln grate remains intact along Quarry Crucible Rim!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Look inside the spilled ledger chests beneath that fallen grate. More than half their smelting molds already shipped west toward Basalt Watchtower." },
                { speaker: "Fletcher Rao", role: "Caldera Scout", portrait: EMB_NPC, text: "Smith Huan needs to hear that immediately. Their second western bastion still pumps ash signals toward the desert gate!" }
            ],
            sabotageBase: {
                id: "base2-quarry-furnace",
                name: "Quarry Crucible Kiln",
                subtitle: "Act I · Base 2 · Ashen Smelter Bastion",
                maxHp: 3200,
                defenderLabel: "Ashen-Kiln guards",
                burnLine: "Quarry Crucible Kiln splits open! Molten slag pours through the cracked brick masonry!",
                arenaBg: `${MQ}/sabotage_emberlands_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-emberlands-arena",
                intactImg: `${MQ}/sabotage_base2_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base2_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base2_ruined.webp?v=1`,
                defenderPool: [
                    mk("Kiln Furnace Sentry", "Flank Guard", 12, "flame", 1180, 74, 0.1, ["Poker Thrust", "Strike", "flame-lash", 1.14], ["Slag Spray", "Burn", "flame-lash", 1.32]),
                    mk("Cinder Stoker", "Ash Monk", 15, "crimson", 1260, 78, 0.1, ["Cinder Hook", "Slash", "crimson-slash", 1.16], ["Furnace Surge", "Burst", "flame-lash", 1.36]),
                    mk("Basalt Smelter Brute", "Bastion Crusher", 17, "earth", 1380, 82, 0.11, ["Tongs Slam", "Crush", "earth-quake", 1.18], ["Caldera Stomp", "Smash", "earth-quake", 1.38]),
                    mk("Sulfur Flue Stalker", "Soot Assassin", 16, "void", 1320, 84, 0.11, ["Ash Knife", "Pierce", "void-rift", 1.18], ["Rift Cleave", "Slash", "void-rift", 1.4, 1, true]),
                    mk("Crucible Captain", "Kiln Warden", 14, "flame", 1520, 90, 0.12, ["Molten Halberd", "Slash", "flame-lash", 1.2], ["Crucible Rupture", "Pierce", "crimson-slash", 1.42, 1, true], 14)
                ]
            },
            rewards: { stones: 880, qi: 720, daoEssence: 1 }
        },
        26: {
            type: "diplomacy",
            locId: "emberlands", pinName: "Emberlands", pinX: 22.0, pinY: 34.4, insideVillage: true,
            npc: { name: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC },
            enemies: [],
            objective: "Settle the water-ration dispute between desert guides and furnace apprentices.",
            dialogue: [
                { speaker: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC, text: "Caravan drivers threaten to halt water runs unless Smith Huan doubles their share before the caldera flares again." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Why did the argument flare up today? Both groups know Emberlands dies without cool wells and working forges." },
                { speaker: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC, text: "Rumors spread that the furnace crew spilled water over old ash pits instead of sharing with the dune runners." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If the kilns stop cooling, nobody keeps safe walls against the ash beasts. Split the morning barrel evenly and guard the dusk cistern together." },
                { speaker: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC, text: "Fair words. Folks listen when someone who walks the dunes himself speaks plainly." }
            ],
            postDialogue: []
        },
        27: makeAmbushMission(27, {
            title: "Kiln Shadow Ambush",
            locId: "emberlands",
            pinName: "Dunes Outpost Tent",
            pinX: 24.5, pinY: 31.8,
            npc: { name: "Ash Keeper Lu", role: "Caldera Watch", portrait: EMB_NPC },
            monkIdx: 12,
            element: "flame",
            ambusherName: "Ashen Kiln Stalker",
            ambusherRole: "Caldera Assassin",
            line1: "Glad you stepped out to Dunes Outpost Tent! I scraped wax off one of those outlawed crates and found a second sigil pressed beneath.",
            reply1: "A second sigil? Did it come from another Emberlands forge, or somewhere past the desert?",
            cutoffLine: "Not Emberlands at all! Look at the four tiny horns around the rim: it marks the old subterranean vault where...",
            interruptLine: "Keep that seal off your lips, watchman! Neither of you walks back to Smith Huan's shade tent tonight!",
            defianceLine: "Ambushes only work against sleepers, assassin. Step into the lantern light and face me!",
            afterLine1: "By the caldera... He slipped right behind the canvas awning while our eyes dropped to that crate!",
            afterReply: "He's out cold and his hidden fire-knives are broken. Finish telling me what those four horns stand for.",
            afterLine2: "They mark the resting seal of Horned Pixiu beneath Cinder Pit! Whoever woke the secret kilns is deliberately agitating the Earth Guardian!"
        }),
        29: makeKidnapMission(29, {
            id: "kid-emb-di",
            title: "The Vanished Dune Guide",
            provId: "emberlands",
            provinceName: "Emberlands",
            villageX: 22.0, villageY: 34.4,
            leaderObj: { name: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER },
            villagerName: "Caravaner Di",
            villagerRole: "Dune Guide",
            villagerPortrait: EMB_NPC,
            rescuePinName: "Scorched Ash-Dune",
            rescueX: 19.2, rescueY: 36.6,
            monkIdx: 17,
            element: "flame",
            captorName: "Dune-Slaver Enforcer",
            captorRole: "Sulfur Marauder",
            beastGuard: ["Ashdune Scorpion", BEASTS.ashdune_scorpion, "flame"],
            leaderOpen: "Have you noticed Caravaner Di missing from the Villagers list? His lead camels returned empty at dawn, reins sliced clean through!",
            leaderExplain: "Fletcher Rao tracked three boot sets dragging someone toward Scorched Ash-Dune. Those kiln thugs grabbed Di to force him to guide contraband carts past our patrols.",
            leaderClosing: "Don't wait for dusk sandstorms. Tear straight out to Scorched Ash-Dune and haul Caravaner Di home!",
            captiveCry: "Over by the cracked pillar! Watch the sand under your heels, an Ashdune Scorpion is guarding the rope stake!",
            captorTaunt: "A guide who refuses good coin learns faster buried up to his knees in scorching sand!",
            rescuedThanks: "Cold water couldn't feel sweeter than seeing your robe crest that dune! Thank you!",
            rescuedClue: "They tried to beat the safe northern road past Timber Slope out of me. Check the cistern keys back at camp too, because they boasted an insider already slipped past the wall!"
        }),
        28: {
            type: "escort",
            title: "Emberlands Supply Caravan",
            locId: "emberlands",
            pinName: "South Plains Pass",
            pinX: 44.8, pinY: 30.2, insideVillage: false,
            npc: { name: "Quartermaster Pei", role: "Kiln Wagoner", portrait: EMB_NPC },
            recStr: 90, recHp: 4444,
            enemies: [],
            objective: "Supply Caravan Escort: Guard the kiln supply wagon from South Plains Pass west to Emberlands Gate, intercepting 23 fast-moving raiders on foot!",
            dialogue: [
                { speaker: "Quartermaster Pei", role: "Kiln Wagoner", portrait: EMB_NPC, text: "Thank the furnace you arrived! Our ingot wagon cleared South Plains Pass miles east of the crater, and Cinder raiders are already sprinting across the steppe to burn it." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep your oxen driving west toward Emberlands Gate. I will intercept every pack along the dry plains road before they touch an axle." },
                { speaker: "Quartermaster Pei", role: "Kiln Wagoner", portrait: EMB_NPC, text: "Twenty-three raiders stalk this stretch in waves of five, and some run straight for the bed with torches drawn! Stay light on your feet." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Roll out, Pei. Not one ember lands on those crates." }
            ],
            postDialogue: [
                { speaker: "Quartermaster Pei", role: "Kiln Wagoner", portrait: EMB_NPC, text: "Every iron bar rolled straight through Emberlands Gate! Even the sprinters never got a clean breach." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Twenty-three cinder bandits cleared off the plains road. The smithies can stay lit tonight." },
                { speaker: "Quartermaster Pei", role: "Kiln Wagoner", portrait: EMB_NPC, text: "Take this lockbox from beneath the canvas! Our master smith forged a tempered relic for whoever brought this haul home." }
            ],
            caravanEscort: {
                caravanName: "Kiln Supply Caravan",
                destName: "Emberlands Gate",
                startX: 44.8, startY: 30.2,
                destX: 22.0, destY: 34.4,
                waypoints: [
                    { x: 44.8, y: 30.2 },
                    { x: 40.5, y: 31.4 },
                    { x: 36.0, y: 32.8 },
                    { x: 31.2, y: 33.9 },
                    { x: 26.5, y: 34.3 },
                    { x: 22.0, y: 34.4 }
                ],
                caravanHp: 1400,
                aggressiveTier: 1,
                speedMult: 1.12,
                sprinterChance: 0.15,
                journeyDurationSec: 115,
                arenaClass: "is-sabotage-emberlands-arena",
                raiders: makeCaravanRaiders(23, {
                    seed: 28,
                    rawHp: 3535,
                    rawAtk: 186,
                    def: 0.09,
                    caravanDmgBase: 112,
                    prefixes: ["Cinder-Road", "Scorched", "Ash-Step", "Slag-Iron", "Kiln-Bane"],
                    roles: ["Runner", "Skirmisher", "Torchbearer", "Reaver", "Pike"],
                    elements: ["flame", "crimson", "earth"],
                    bossName: "Cinder-Road Captain Huo",
                    bossTaunt: "Twenty-two couldn't stop you, huh? My torch takes that kiln wagon down right outside the gate!",
                    bossReply: "Drop the torch, Huo. This steel reaches Emberlands intact."
                })
            },
            rewards: { stones: 980, qi: 840, daoEssence: 1, randomEquip: true }
        },
        30: {
            type: "sabotage",
            title: "Obsidian Kiln Bastion",
            locId: "emberlands",
            pinName: "Basalt Watchtower",
            pinX: 21.4, pinY: 29.6, insideVillage: false,
            npc: { name: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER },
            recStr: 103, recHp: 4840,
            enemies: [],
            objective: "Sabotage & Destruction: Topple the heavily fortified Basalt Watch-Kiln on Emberlands' northwest crest, repel its caldera wardens, and collapse the bastion completely!",
            dialogue: [
                { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "There stands their western hub: the Basalt Watch-Kiln overlooking the approach to our cisterns! Every contraband sulfur cart receives relay flares from those two iron chimneys." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Even after we broke Quarry Crucible Kiln on the east ridge, they fortified this stone gate with thicker slate brick and heavier kiln wardens." },
                { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Aye, that brick foundation won't yield lightly, and armed caldera wardens will charge out from both desert flanks the second your strikes crack the base!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Let them come. Clear their flanks cleanly, shatter the grates, and leave not a single ember brick upright." }
            ],
            postDialogue: [
                { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Hear that groan as the main flue gave way! Both outlawed kiln bastions across Emberlands now lie broken in cooling ash!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "No more relay flares or sulfur-forged iron crates can leave this ridge unseen. Check that salt clerk near the oasis stalls next before he slips away." },
                { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Emberlands owes your palms twice over, cultivator. With their smelter bastions smashed, only uncovering their camp insider stands before the Cinder Pit!" }
            ],
            sabotageBase: {
                id: "base2-basalt-watchkiln",
                name: "Basalt Watch-Kiln",
                subtitle: "Act I · Base 2 · Caldera Furnace Bastion",
                maxHp: 4400,
                defenderLabel: "Caldera kiln wardens",
                burnLine: "Basalt Watch-Kiln ruptures in roaring flame! Both riveted chimneys split along their seams!",
                arenaBg: `${MQ}/sabotage_emberlands_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-emberlands-arena",
                intactImg: `${MQ}/sabotage_base2_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base2_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base2_ruined.webp?v=1`,
                defenderPool: [
                    mk("Basalt Watchman", "Flank Warden", 13, "earth", 1850, 98, 0.12, ["Stone Pike", "Strike", "earth-quake", 1.16], ["Slag Shard", "Pierce", "flame-lash", 1.34]),
                    mk("Red-Grate Stoker", "Boiler Monk", 15, "flame", 1980, 104, 0.12, ["Ember Fist", "Palm", "flame-lash", 1.18], ["Kiln Backdraft", "Burn", "flame-lash", 1.38]),
                    mk("Obsidian Banner Guard", "Bastion Shield", 17, "crimson", 2140, 108, 0.13, ["Ashen Spear", "Slash", "crimson-slash", 1.18], ["Molten Sweep", "Crush", "earth-quake", 1.4]),
                    mk("Cinder-Vein Acolyte", "Caldera Mystic", 16, "void", 2060, 112, 0.13, ["Smoke Lash", "Strike", "void-rift", 1.2], ["Rift Detonation", "Burst", "void-rift", 1.42, 1, true]),
                    mk("Master Kiln Overseer", "Bastion Commander", 14, "crimson", 2420, 122, 0.14, ["Crucible Halberd", "Slash", "crimson-slash", 1.22], ["Caldera Verdict", "Pierce", "flame-lash", 1.46, 1, true], 16)
                ]
            },
            rewards: { stones: 1360, qi: 1120, daoEssence: 1 }
        },
        31: makeInfiltratorMission(31, {
            id: "inf-emb-gu",
            provId: "emberlands",
            provinceName: "Emberlands",
            pinX: 22.0, pinY: 34.4,
            leader: "Smith Huan",
            name: "Salt Peddler Gu",
            role: "Caravan Clerk",
            monkIdx: 16,
            element: "earth",
            briefNpc: { name: "Ash Keeper Lu", role: "Caldera Watch", portrait: EMB_NPC },
            briefLine: "An unscheduled caravan clerk slipped into the shade stalls asking about Smith Huan's cistern keys. Spot him in the Villagers tab and expose him.",
            greeting: "Salt, iron nails, dried dates... You wouldn't happen to know when Smith Huan steps away from the cistern lock, would you?",
            alibiReply: "My donkeys lost half their load past Basalt Pass. That iron key outline in my satchel? Just a... broken horseshoe.",
            leaderReply: "Smith Huan trusts every blistered hand walking off the dune road. Noble habit, terrible for keeping a desert oasis locked tight.",
            revealLine: "Blast it, caught by a wandering monk! Draw your arts!",
            confession: "We meant to poison the cistern while the Earth Guardian raged! Delete my name from your camp if you like, Jadewood already burns inside!",
            afterLine: "Salt Peddler Gu is gone from Emberlands. Our cistern keys stay safe."
        }),
        34: {
            type: "hunt",
            locId: "emberlands", pinName: "Cinder Pit", pinX: 26.8, pinY: 36.2,
            npc: { name: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER },
            enemies: [
                b("Horned Pixiu", "Earth Guardian", BEASTS.pixiu, "earth", 3600, 145, 0.15, ["Gold-Horn Charge", "Smash", "earth-quake", 1.2], ["Treasury Roar", "Pierce", "star-burst", 1.44, 1, true])
            ],
            objective: "Subdue and purify the soot-maddened Earth Guardian Pixiu inside the Cinder Pit.",
            dialogue: [
                { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Hear that low rumble beneath our boots? Black kiln smoke drove the ancient Earth Guardian Pixiu beneath Cinder Pit into agony!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Is it hostile to mortals, or simply choking on the sulfur vented into its shrine?" },
                { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "No blade can slay a Guardian Beast permanently, yet beating back its corrupted rage clears the soot from its spirit! Earn the First Guardian Resonance down there!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Steady your anvils. I will descend into Cinder Pit and calm Pixiu's storm." }
            ],
            postDialogue: [
                { speaker: "Horned Pixiu", role: "Earth Seal Guardian", portrait: BEASTS.pixiu, text: "The thick ash loosens from my horns... Breathe easy, young cultivator. Your palm strikes cleanly without malice." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Rest well beneath the basalt veins, Guardian. Who carved those iron shackles around your altar?" },
                { speaker: "Horned Pixiu", role: "Earth Seal Guardian", portrait: BEASTS.pixiu, text: "Keep this First Earth Seal Resonance. Beware the veiled Patriarch stealing our ancient names across the northern seals." }
            ]
        },
        36: {
            type: "conquest",
            locId: "emberlands", pinName: "Timber Road Blockade", pinX: 29.8, pinY: 25.0,
            npc: { name: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC },
            enemies: [
                mk("Red-Sash Enforcer", "Toll Captain", 9, "crimson", 3900, 155, 0.14, ["Crimson Halberd", "Slash", "crimson-slash", 1.18], ["Gate-Breaker Cleave", "Pierce", "crimson-slash", 1.42, 1, true]),
                b("Obsidian Golem", "Barrier Construct", BEASTS.obsidian_golem, "earth", 4500, 170, 0.16, ["Basalt Fist", "Smash", "earth-quake", 1.22], ["Caldera Slam", "Crush", "flame-lash", 1.44])
            ],
            objective: "Shatter the Red-Sash Timber Road Blockade to open the highway into Jadewood Forest.",
            dialogue: [
                { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "Red-Sash bandits dragged a living Obsidian Golem right across the northern timber road!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They are trying to bottle up Emberlands so no warning reaches Warden Lin in Jadewood." },
                { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "Exactly right. Crack their Toll Captain and shatter that stone beast so our northern caravans can roll!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep the wagons behind the ridge. The road opens once I clear the gate." }
            ],
            postDialogue: [
                { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "The northern timber gate is clear! Look how cool the green pine breeze already feels ahead." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Jadewood Forest awaits. Let us see what kind of iron needles they smuggled north." }
            ]
        },
        38: {
            type: "diplomacy",
            locId: "jadewood-forest", pinName: "Mirror Basin Springs", pinX: 39.8, pinY: 12.6,
            npc: { name: "Scribe Yan", role: "Shrine Keeper", portrait: JW_NPC },
            enemies: [],
            objective: "Speak with the three secluded herb-hermits beside Mirror Basin Springs.",
            dialogue: [
                { speaker: "Scribe Yan", role: "Shrine Keeper", portrait: JW_NPC, text: "Three quiet hermits gather steam-kissed lotus roots beside Mirror Basin Springs, yet none would step down to camp this week." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Did rangers offend them, or did strangers wander near their drying stones?" },
                { speaker: "Scribe Yan", role: "Shrine Keeper", portrait: JW_NPC, text: "Neither: they saw pale robes rinsing copper ink off iron needles downstream at midnight. Hear their exact descriptions so Warden Lin can chart the route." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Good eye from quiet folk. I will bring back every detail cleanly." }
            ],
            postDialogue: [
                { speaker: "Scribe Yan", role: "Shrine Keeper", portrait: JW_NPC, text: "All three hermits described the exact same crimson tassel knotted around the strangers' sleeves!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "That matches the Red-Sash couriers seen crossing Timber Slope. Someone is staging an operation right inside Jadewood." }
            ]
        },
        40: {
            type: "delivery",
            locId: "jadewood-forest", pinName: "Mossy Spring Clearing", pinX: 35.4, pinY: 11.2, insideVillage: false,
            npc: { name: "Herbalist Mei", role: "Forager", portrait: JW_NPC },
            enemies: [],
            objective: "Carry cedar resin salve from Herbalist Mei to Weaver Qiu in Jadewood Forest.",
            dialogue: [
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Mistwing dust keeps biting into the woodcutters' wrists whenever they clear fallen pines." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Still lingering from the cinder carts that passed through this edge of the woods?" },
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Partly, yes. Bring this warm cedar resin salve straight to Weaver Qiu so she can waterproof their cloth sleeves before nightfall." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I will deliver it dry beneath the canopy." }
            ],
            deliveryTo: {
                locId: "jadewood-forest", pinName: "Jadewood Forest", pinX: 37.5, pinY: 9.8, insideVillage: true,
                npc: "Weaver Qiu", portrait: JW_NPC,
                dialogue: [
                    { speaker: "Weaver Qiu", role: "Cloak Maker", portrait: JW_NPC, text: "Fresh cedar resin! Just in time for tonight's patrol cloaks." },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Has everything stayed quiet inside Jadewood since the gate opened?" },
                    { speaker: "Weaver Qiu", role: "Cloak Maker", portrait: JW_NPC, text: "Almost too quiet. Listen closely: a soft-spoken newcomer has been loitering near the racks asking where Warden Lin hangs the spare whistle." }
                ]
            }
        },
        42: {
            type: "hunt",
            locId: "jadewood-forest",
            pinName: "Ancient Canopy Clue",
            pinX: 38.6, pinY: 12.5,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            objective: "Misdirection Search: Three identical canopy marks were spotted. Investigate each location to find the real Ashen scout tracks!",
            dialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Whoever slipped into our woods knows our canopy whistles well. They scratched decoy markings across three separate clearings." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They are baiting your rangers to split patrols thin while the real runner slips deeper into the pines." },
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Three identical markers lie ahead: check every one carefully until you find the authentic tracks!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I will trace every branch until I corner whatever left the true trail." }
            ],
            postDialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Well done! You saw straight through their canopy decoys and neutralized that Marsh Serpent." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Now your patrols won't walk blind into empty gullies." }
            ],
            enemies: [
                b("Jade Marsh Serpent", "Canopy Serpent", BEASTS.serpent, "jade", 4600, 185, 0.15, ["Coil Constrict", "Bind", "jade-slash", 1.15], ["Venom Breath", "Burst", "jade-slash", 1.35])
            ],
            decoys: [
                { id: "m42-d1", pinName: "Ancient Canopy Clue", pinX: 35.2, pinY: 14.8, locId: "jadewood-forest", npc: "Mossy Boulder", text: "You overturn the heavy boulder... Only creeping centipedes and wet mud. The Ashen scout left nothing here!" },
                { id: "m42-d2", pinName: "Ancient Canopy Clue", pinX: 42.0, pinY: 10.2, locId: "jadewood-forest", npc: "Twisted Vine", text: "You examine the snapped vines... Just wind damage from the storm. No footprints here. Search the other location!" }
            ]
        },
        45: makeInfiltratorMission(45, {
            provId: "jadewood-forest",
            provinceName: "Jadewood Forest",
            pinX: 37.5, pinY: 9.8,
            leader: "Warden Lin",
            briefNpc: { name: "Warden Lin", role: "Ranger Captain", portrait: JW_ELDER },
            briefLine: "Someone swapped calming fern leaves for stinging sap near our drying racks, and an unscheduled raftsman tied up at our creek pier. Open the Villagers tab in Jadewood Forest and confront both newcomers.",
            afterLine: "Herb Sorter Yi and Raftsman Lu are no longer listed among our forest folk. Our drying racks and docks stay clean again.",
            spies: [
                {
                    id: "inf-jw-yi",
                    name: "Herb Sorter Yi",
                    role: "Drying Helper",
                    monkIdx: 4,
                    element: "jade",
                    greeting: "Don't mind the sap on my cuffs. Funny how easy it is to confuse drying bundles when Warden Lin walks the far ridge alone.",
                    alibiReply: "I only sort bark and moss for Herbalist Mei. Why would I know which bundle goes straight into the ranger camp's tea pot?",
                    leaderReply: "Warden Lin acts sharp as cedar iron, yet he still hangs his spare patrol whistles on an unlocked nail behind the herb rack.",
                    revealLine: "So you smelled the bitter root before it brewed! Draw!",
                    confession: "We just wanted the rangers drowsy before dawn! Even if you remove me, my partner at the log raft already has the willow charts!"
                },
                {
                    id: "inf-jw-lu",
                    name: "Raftsman Lu",
                    role: "Log Floater",
                    monkIdx: 17,
                    element: "void",
                    greeting: "Steady water along the creek today. Surprising how many ranger patrols forget to look under wet pine bark before sunset.",
                    alibiReply: "Just steering felled timber downstream for Weaver Qiu's looms. That green wax seal under my oar? Driftwood pitch, nothing sinister.",
                    leaderReply: "Warden Lin watches the upper canopy every hour and forgets half the stream carries eyes straight beneath his lookout.",
                    revealLine: "Sharp nose for creek smoke! Step onto the mud bank and fight!",
                    confession: "Both spies inside Jadewood exposed at once... Wait until our outside trappers move on Herbalist Mei!"
                }
            ]
        }),
        46: {
            type: "sabotage",
            locId: "jadewood-forest", pinName: "East Timber Wells", pinX: 43.4, pinY: 11.0,
            npc: { name: "Herbalist Mei", role: "Forager", portrait: JW_NPC },
            enemies: [
                mk("Ash-Vat Brewer", "Saboteur (1/2)", 7, "jade", 5100, 198, 0.14, ["Soot Ladle", "Strike", "void-rift", 1.16], ["Stinging Vial", "Burst", "jade-slash", 1.34]),
                b("Mistwing Moth", "Well Swarm (2/2)", BEASTS.moth, "void", 5300, 205, 0.14, ["Powder Cloud", "Burst", "void-rift", 1.18], ["Dusk Flutter", "Pierce", "void-rift", 1.38])
            ],
            objective: "Destroy the poisoned brine drums sunk near East Timber Wells.",
            dialogue: [
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Woodcutters complained their morning canteens tasted bitter like scorched oak resin right beside East Timber Wells." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Herb Sorter Yi only salted the drying racks inside camp. Someone out here is poisoning the groundwater too." },
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Two wooden brine drums sit lashed behind the well curb while a Mistwing Moth hovers overhead! Shatter them before the spring carries toxins downstream." }
            ],
            postDialogue: [
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Clear spring water is already pushing the purple soot away! Thank heavens you caught it before noon draws." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Look inside the busted hoop: iron needles wrapped in waxed flax paper, bound north toward Frostgate." }
            ]
        },
        49: makeKidnapMission(49, {
            id: "kid-jw-mei",
            title: "Missing Forager of Jadewood",
            provId: "jadewood-forest",
            provinceName: "Jadewood Forest",
            villageX: 37.5, villageY: 9.8,
            leaderObj: { name: "Warden Lin", role: "Ranger Captain", portrait: JW_ELDER },
            villagerName: "Herbalist Mei",
            villagerRole: "Forager",
            villagerPortrait: JW_NPC,
            rescuePinName: "Deep Marsh Hollow",
            rescueX: 42.6, rescueY: 13.8,
            monkIdx: 16,
            element: "jade",
            captorName: "Marsh-Snare Ravager",
            captorRole: "Needle Trapper",
            beastGuard: ["Verdant Coil Serpent", BEASTS.serpent, "jade"],
            leaderOpen: "Keep your hand near your hilt, cultivator. Herbalist Mei never came back from collecting dawn fern shoots, and her name stands grayed and silent on our watch board!",
            leaderExplain: "Woodcutter Bo found iron needles pinned into cedar bark pointing southeast toward Deep Marsh Hollow. Those Ashen scouts snatched Mei so nobody could brew sap antidotes.",
            leaderClosing: "Push straight into Deep Marsh Hollow, break whoever holds her, and guide Herbalist Mei back into Jadewood Forest!",
            captiveCry: "Don't step into the wet reeds! That trapper sicked a Verdant Coil Serpent across the mud bridge!",
            captorTaunt: "Warden Lin counts herbs like a nervous grandmother. Let him buy back his precious forager in spirit blood!",
            rescuedThanks: "What a relief seeing that green badge step out of the fog! My wrists were numb from hemp cord.",
            rescuedClue: "Before they gagged me, they argued over an old willow courier named Elder Han who knows their iron-needle forge marks. Get me back to Warden Lin first!"
        }),
        50: {
            type: "escort",
            title: "Jadewood Supply Caravan",
            locId: "jadewood-forest",
            pinName: "West Timber Clearing",
            pinX: 19.5, pinY: 18.0, insideVillage: false,
            npc: { name: "Caravan Master Lu", role: "Timber Hauler", portrait: JW_NPC },
            recStr: 226, recHp: 8822,
            enemies: [],
            objective: "Supply Caravan Escort: Escort the medicine wagon from West Timber Clearing northeast to Jadewood Gate, intercepting 31 aggressive ambushers on foot!",
            dialogue: [
                { speaker: "Caravan Master Lu", role: "Timber Hauler", portrait: JW_NPC, text: "Over here! We broke free of West Timber Clearing with rare cedar sap and fever herbs, and thirty-one iron-needle raiders fanned out across the whole forest road." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Thirty-one along a single timber haul? That road stretches all the way across the clearing to Jadewood Gate." },
                { speaker: "Caravan Master Lu", role: "Timber Hauler", portrait: JW_NPC, text: "Worse, their vanguard sprints straight through the brush toward our axle! Intercept the fast ones first before they tear our wheel rims apart." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Snap the reins, Master Lu. I will clear every shadow between the clearing and Jadewood Gate." }
            ],
            postDialogue: [
                { speaker: "Caravan Master Lu", role: "Timber Hauler", portrait: JW_NPC, text: "Not a single jar cracked on the forest trail! Warden Lin's healers are already waving us inside Jadewood Gate." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Thirty-one iron-needle raiders scattered back into the pines. The herbs are safe." },
                { speaker: "Caravan Master Lu", role: "Timber Hauler", portrait: JW_NPC, text: "Take this jade-bound coffer from the front bench! You earned every inch of relic inside it." }
            ],
            caravanEscort: {
                caravanName: "Herb Supply Caravan",
                destName: "Jadewood Gate",
                startX: 19.5, startY: 18.0,
                destX: 37.5, destY: 9.8,
                waypoints: [
                    { x: 19.5, y: 18.0 },
                    { x: 23.5, y: 16.5 },
                    { x: 27.8, y: 15.2 },
                    { x: 31.6, y: 13.4 },
                    { x: 34.8, y: 11.5 },
                    { x: 37.5, y: 9.8 }
                ],
                caravanHp: 1800,
                aggressiveTier: 2,
                speedMult: 1.24,
                sprinterChance: 0.22,
                journeyDurationSec: 128,
                arenaClass: "is-sabotage-jadewood-arena",
                raiders: makeCaravanRaiders(31, {
                    seed: 50,
                    rawHp: 8852,
                    rawAtk: 369,
                    def: 0.12,
                    caravanDmgBase: 148,
                    prefixes: ["Needle-Fang", "Thorn-Step", "Moss-Hood", "Blight-Sash", "Sap-Iron"],
                    roles: ["Stalker", "Archer", "Sprinter", "Lancer", "Ambusher"],
                    elements: ["void", "earth", "crimson"],
                    bossName: "Needle-Boss Song Li",
                    bossTaunt: "Thirty raiders only softened your steps! Those herb crates rot right beneath Jadewood's eaves!",
                    bossReply: "Your iron needles stop here, Song Li. Clear the timber gate."
                })
            },
            rewards: { stones: 2400, qi: 2100, daoEssence: 1, randomEquip: true }
        },
        51: {
            type: "sabotage",
            title: "Sap-Gate Timber Palisade",
            locId: "jadewood-forest",
            pinName: "Timber Pass Watch",
            pinX: 47.4, pinY: 10.6, insideVillage: false,
            npc: { name: "Herbalist Mei", role: "Forager", portrait: JW_NPC },
            recStr: 233, recHp: 9020,
            enemies: [],
            objective: "Sabotage & Destruction: Assault the Sap-Gate Timber Palisade above Timber Pass Watch, eliminate Red-Sash ambush wardens on both flanks, and burn the outpost down!",
            dialogue: [
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Follow those pine-pitch wheels up the slope! Right above Timber Pass Watch sits the Red-Sash Sap-Gate Timber Palisade hoarding needle boxes and venom jars." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Bamboo stakes lashed tight around a moss-stone plinth, with Red-Sash war banners hanging right beneath the pagoda eaves." },
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Warden Lin's scouts counted five shifting sentries inside those plank walls! The instant your palm strikes splinter the cedar posts, flank guards will charge from the reeds." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stay behind the ridge pine while I shatter both flanks and reduce their palisade to smoking ash." }
            ],
            postDialogue: [
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "The whole pagoda roof caved clean into the stone gatehouse! Hundreds of iron-needle bundles went up in flames with their tower!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Notice these charred bark tallies scattered near the fallen lantern. Every shipment note bears a willow leaf notch facing southwest." },
                { speaker: "Herbalist Mei", role: "Forager", portrait: JW_NPC, text: "Tracker Lan is already studying bark cuts along Boundary Cedar Row. Carry those scorched fragments to him before mist swallows the trail!" }
            ],
            sabotageBase: {
                id: "base3-sapgate-palisade",
                name: "Sap-Gate Timber Palisade",
                subtitle: "Act I · Base 3 · Red-Sash Canopy Bastion",
                maxHp: 7800,
                defenderLabel: "Jadewood palisade guards",
                burnLine: "Sap-Gate Timber Palisade catches wildfire! Cedar shingles split overhead in roaring orange flame!",
                arenaBg: `${MQ}/sabotage_jadewood_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-jadewood-arena",
                intactImg: `${MQ}/sabotage_base3_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base3_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base3_ruined.webp?v=1`,
                defenderPool: [
                    mk("Needle-Bow Lookout", "Flank Guard", 4, "jade", 4800, 195, 0.13, ["Sap Bolt", "Shoot", "jade-slash", 1.16], ["Canopy Volley", "Pierce", "jade-slash", 1.34]),
                    mk("Marsh-Pitch Slinger", "Watch Monk", 7, "void", 5050, 204, 0.13, ["Resin Flask", "Burst", "void-rift", 1.18], ["Smoke Snare", "Strike", "void-rift", 1.38]),
                    mk("Cedar-Shield Bruiser", "Palisade Wall", 9, "earth", 5400, 210, 0.14, ["Oak Plank Slam", "Crush", "earth-quake", 1.18], ["Timber Quake", "Smash", "earth-quake", 1.4]),
                    mk("Bitter-Root Stalker", "Fern Assassin", 16, "crimson", 5250, 218, 0.14, ["Hooked Knife", "Slash", "crimson-slash", 1.2], ["Vein Sever", "Pierce", "crimson-slash", 1.42, 1, true]),
                    mk("Palisade Banner Captain", "Tower Warden", 19, "jade", 5900, 228, 0.15, ["Red-Sash Spear", "Thrust", "jade-slash", 1.22], ["Bastion Tempest", "Pierce", "crimson-slash", 1.46, 1, true], 18)
                ]
            },
            rewards: { stones: 3400, qi: 2780, daoEssence: 1 }
        },
        52: {
            type: "investigation",
            locId: "jadewood-forest", pinName: "Boundary Cedar Row", pinX: 41.2, pinY: 11.4, insideVillage: false,
            npc: { name: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC },
            enemies: [],
            objective: "Inspect the hollow bark notches linking the iron needles back toward Willow Bank.",
            dialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Every iron needle pulled from our pines faces southwest toward the old willow crossing. Somebody carved directional runes beneath the bark." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Whoever did this knew Jadewood's ranger routes by heart. Wait... Elder Han used to walk this bend, didn't he?" },
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Aye. Old Han vanished from regular camp years back and kept a quiet hut beside Willow Bank. Bring these shavings straight to Warden Lin!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If Elder Han still knows who forged those needles, we are about to get our first real answer." }
            ],
            postDialogue: []
        },
        55: makeAmbushMission(55, {
            title: "Whispering Loom Ambush",
            locId: "jadewood-forest",
            pinName: "Mirror Basin Springs",
            pinX: 39.8, pinY: 12.6,
            npc: { name: "Weaver Qiu", role: "Cloak Maker", portrait: JW_NPC },
            monkIdx: 19,
            element: "jade",
            ambusherName: "Jade-Needle Ambush",
            ambusherRole: "Canopy Assassin",
            line1: "Thank you for walking all the way out to Mirror Basin! I matched the silk thread wrapped around those iron needles against old northern bolts.",
            reply1: "Silk thread on iron needles? Whose loom still spins that green glaze around Jadewood?",
            cutoffLine: "Only one hidden courier wagon used to carry green-glazed silk past Willow Bank, and when I held the lantern close I saw...",
            interruptLine: "Too sharp with a needle, weaver! Neither of you carries a single word back to Warden Lin!",
            defianceLine: "Stay low beside the spring stones, Qiu! Let's see how close your needles fly in open mist!",
            afterLine1: "Whew! They dropped straight out of the high fern boughs without even shaking a branch!",
            afterReply: "That robe matches the Willow Bank run. Finish what you saw under the lantern.",
            afterLine2: "That green glaze belongs to the exact courier satchels Elder Han locked away ten winters ago! Tell Warden Lin to check Willow Bank immediately!"
        }),
        58: {
            type: "delivery",
            locId: "jadewood-forest", pinName: "Willow Bank", pinX: 33.8, pinY: 11.4,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            revealsAshenDao: true,
            objective: "Confront Elder Han at Willow Bank and uncover the truth behind the Ashen Dao.",
            dialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Between Tracker Lan's bark runes and Weaver Qiu's silk threads, every clue points to one threshold." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Elder Han at Willow Bank. Did he betray the forest, or is he hiding from someone worse?" },
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "The iron needles match those he carried years ago. Walk up to Willow Bank and demand the truth from him directly." }
            ],
            deliveryTo: {
                locId: "jadewood-forest", pinName: "Willow Bank", pinX: 33.8, pinY: 11.4,
                npc: "Elder Han", portrait: SHEN,
                dialogue: [
                    { speaker: "Elder Han", role: "Former Courier", portrait: SHEN, text: "Stop... put away your blade! Yes, years ago I forged needles for the hidden sect called the Ashen Dao!" },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The Ashen Dao? Why poison Mortal Village, forge censers in Emberlands, and stir every Guardian Beast?" },
                    { speaker: "Elder Han", role: "Former Courier", portrait: SHEN, text: "Their Patriarch believes Heaven's Tribulation Wall starves mortals of Immortal Qi. He intends to drain all Four Guardian Seals, Earth, Water, Flame, and Sky, to rip Heaven open by force!" },
                    { speaker: "Elder Han", role: "Former Courier", portrait: SHEN, text: "When I saw innocent villagers suffering, I fled with half their ledgers. Stop their Frostpeak, Azure River, Cloudveil, and Heavenly Capital cells before the Patriarch completes his array!" }
                ]
            }
        },
        60: {
            type: "delivery",
            locId: "jadewood-forest", pinName: "Jadewood Forest", pinX: 37.5, pinY: 9.8, insideVillage: true,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            enemies: [],
            objective: "Carry Elder Han's copied cipher warning straight back to Elder Zhou in Mortal Village.",
            dialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Now that Elder Han confessed the Ashen Dao's Four-Seal scheme, Mortal Village must know what those censers in Millbrook really meant." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "True. Elder Zhou warned me at Pilgrim Crossroad that something ancient stirred behind those kilns." },
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Ride straight back to Mortal Village with this sealed bark tube and place it directly into Elder Zhou's palm." }
            ],
            deliveryTo: {
                locId: "mortal-village", pinName: "Mortal Village", pinX: 16.5, pinY: 22.0, insideVillage: true,
                npc: "Elder Zhou", portrait: ZHOU,
                dialogue: [
                    { speaker: "Elder Zhou", role: "Village Chief", portrait: ZHOU, text: "So my old suspicion across West Hearthlands holds true... Patriarch Jin really did turn to draining all Four Guardian Seals." },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "You know the Patriarch personally, Elder Zhou? Does Elder Han's ledger match what you feared?" },
                    { speaker: "Elder Zhou", role: "Village Chief", portrait: ZHOU, text: "Every brush stroke. Return to Jadewood Forest now and break their Timber Bastion before my Hearthland militia arrives to hold your rear!" }
                ]
            }
        },
        63: {
            type: "rescue",
            locId: "jadewood-forest", pinName: "Timber Gorge Bridge", pinX: 46.8, pinY: 8.6,
            npc: { name: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC },
            enemies: [
                b("Spire Stalker", "Gorge Ambush (1/2)", BEASTS.stalker, "crimson", 5450, 212, 0.14, ["Ridge Spine", "Slash", "crimson-slash", 1.18], ["Gorge Leap", "Pierce", "flame-lash", 1.38]),
                mk("Red-Sash Firebow", "Archer Lead (2/2)", 8, "flame", 5800, 222, 0.14, ["Pitch Bolt", "Shoot", "flame-lash", 1.2], ["Flaming Volley", "Pierce", "flame-lash", 1.42, 1, true])
            ],
            objective: "Pull Woodcutter Bo's pinned repair crew out from beneath the flaming arrow volley at Timber Gorge Bridge.",
            dialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Stay flat behind the bridge abutment! Pitch-soaked arrows are raining straight off the cliff eaves above Timber Gorge Bridge." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Woodcutter Bo went up before dawn to inspect those span ropes. Is his crew pinned on the span planks?" },
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Aye! Two spilled resin barrels are keeping the Red-Sash Firebow crew out of reach while a Spire Stalker prowls the far ramp. Break their volley before fire catches the bridge!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep dousing the bridge beams with wet moss. I am charging straight across the span." }
            ],
            postDialogue: [
                { speaker: "Woodcutter Bo", role: "Timber Guard", portrait: JW_NPC, text: "My coat sleeves smoked twice when those pitch shafts hit the planks! You dragged us clean out of a trap." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Timber Gorge Bridge holds firm. Any sign of where those Red-Sash archers slipped off to?" },
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Back toward Twin Pine Bastion where their main timber tower guards the eastern pass approach." }
            ]
        },
        64: {
            type: "sabotage",
            title: "Siege of the Twin Pine Bastion",
            locId: "jadewood-forest",
            pinName: "Twin Pine Bastion",
            pinX: 45.6, pinY: 9.8, insideVillage: false,
            npc: { name: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC },
            recStr: 313, recHp: 11616,
            enemies: [],
            objective: "Sabotage & Destruction: Storm the Twin Pine Bastion along Jadewood's east pass, crush every Red-Sash defender flanking you, and collapse their pagoda tower!",
            dialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "There rises the Twin Pine Bastion right between those twin cliff pines! Every flaming arrow and courier column crossing east Timber Pass answers to that watchtower." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Far heavier timber beams than Sap-Gate Palisade, and fresh crimson banners nailed across the upper balcony rail." },
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Warden Lin's rangers are pinning their flank trails, yet seasoned Red-Sash wardens will sprint straight from both forest sides once you crack the gatehouse." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Hold the gorge approach clear behind us. I will tear down both flanks and burn this bastion straight into the moss stones." }
            ],
            postDialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Hear those cedar pillars snap?! Twin Pine Bastion lies in glowing ash and the whole forest valley can breathe again!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Not every defender stayed inside the tower. Survivors are scrambling back across the east terrace with iron shields right now." },
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Good! Woodcutter Bo is moving up to intercept their scattered phalanx on the timber trail before they regroup at Jadewood Gate!" }
            ],
            sabotageBase: {
                id: "base3-twin-pine-bastion",
                name: "Twin Pine Bastion",
                subtitle: "Act I · Base 3 · Eastern Forest Stronghold",
                maxHp: 10800,
                defenderLabel: "Red-Sash stronghold guards",
                burnLine: "Twin Pine Bastion splits in roaring flame! Pitch torches ignite the upper cedar rafters!",
                arenaBg: `${MQ}/sabotage_jadewood_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-jadewood-arena",
                intactImg: `${MQ}/sabotage_base3_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base3_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base3_ruined.webp?v=1`,
                defenderPool: [
                    mk("Twin-Pine Sentry", "Flank Warden", 8, "jade", 6200, 236, 0.14, ["Pine Pike", "Thrust", "jade-slash", 1.18], ["Sap Flare", "Burst", "flame-lash", 1.38]),
                    mk("Pitch-Quiver Marksman", "Pass Archer", 12, "flame", 6500, 244, 0.14, ["Charred Bolt", "Shoot", "flame-lash", 1.2], ["Rain of Cinders", "Pierce", "flame-lash", 1.4, 1, true]),
                    mk("Iron-Cedar Vanguard", "Bastion Shield", 15, "earth", 6950, 252, 0.15, ["Heavy Mauls", "Crush", "earth-quake", 1.2], ["Stone-Root Slam", "Smash", "earth-quake", 1.42]),
                    mk("Canopy Nightblade", "Jadewood Assassin", 17, "void", 6750, 260, 0.15, ["Shadow Needle", "Strike", "void-rift", 1.22], ["Mist-Rift Cut", "Pierce", "void-rift", 1.44, 1, true]),
                    mk("Bastion Marshal Huo", "Red-Sash Commander", 19, "crimson", 7600, 276, 0.16, ["Crimson Polearm", "Slash", "crimson-slash", 1.24], ["Timber-Breaker Verdict", "Pierce", "flame-lash", 1.48, 1, true], 18)
                ]
            },
            rewards: { stones: 4650, qi: 3800, daoEssence: 1 }
        },
        66: {
            type: "conquest",
            locId: "jadewood-forest", pinName: "Twin Pine Bastion", pinX: 45.6, pinY: 9.8,
            npc: { name: "Woodcutter Bo", role: "Timber Guard", portrait: JW_NPC },
            enemies: [
                b("Hollowbark Wolf", "Flank Hound (1/2)", BEASTS.wolf, "jade", 5650, 218, 0.14, ["Cedar Bite", "Rend", "jade-slash", 1.18], ["Root Snarl", "Strike", "earth-quake", 1.4]),
                mk("Red-Sash Phalanx Captain", "Shield Lead (2/2)", 9, "crimson", 6400, 232, 0.15, ["Phalanx Pike", "Thrust", "crimson-slash", 1.22], ["Crimson Shieldwall", "Smash", "crimson-slash", 1.46, 1, true])
            ],
            objective: "Shatter the Red-Sash Phalanx locking down Twin Pine Bastion.",
            dialogue: [
                { speaker: "Woodcutter Bo", role: "Timber Guard", portrait: JW_NPC, text: "Look between those twin cedar trunks: iron-shod oak shields locked rim to rim across the pass road!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "No wonder our Timber Gorge patrols ran straight into a steel wall. They dug spiked stakes into the mud." },
                { speaker: "Woodcutter Bo", role: "Timber Guard", portrait: JW_NPC, text: "Shatter their Phalanx Captain and scatter that Hollowbark Wolf pacing beside their drums so we can press right up to Jadewood Gate!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "A tight shield wall cracks fast once its center gives way. Watch their formation buckle!" }
            ],
            postDialogue: [
                { speaker: "Woodcutter Bo", role: "Timber Guard", portrait: JW_NPC, text: "Hah! Half their iron shields split cleanly down the grain! The eastern forest pass belongs to us again." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Only one stronghold bastion separates Jadewood from Frostgate now. Let us prepare before assaulting the Vanguard Commander." }
            ]
        },
        68: {
            type: "diplomacy",
            locId: "jadewood-forest", pinName: "Cedar Altar Clearing", pinX: 37.2, pinY: 12.0,
            npc: { name: "Scribe Yan", role: "Shrine Keeper", portrait: JW_NPC },
            enemies: [],
            objective: "Attune Elder Han's seal notes with Pixiu's Earth Seal Resonance at Cedar Altar Clearing.",
            dialogue: [
                { speaker: "Scribe Yan", role: "Shrine Keeper", portrait: JW_NPC, text: "Kneel beside this moss-grown stone altar, cultivator. Long before timber camps rose here, these cedar roots carried the echoes of Emberlands' Earth Seal." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Pixiu spoke of preserving the ancient names across all four seals. Does this clearing hum with the same Earth vein?" },
                { speaker: "Scribe Yan", role: "Shrine Keeper", portrait: JW_NPC, text: "Touch your palm against the old stone carving. Notice how calm your breathing turns once First Seal Resonance steadies beneath these trees." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "No ash corruption left beneath this canopy. Jadewood stands whole before our final push." }
            ],
            postDialogue: []
        },
        69: {
            type: "diplomacy",
            locId: "mortal-village", pinName: "Mortal Village", pinX: 16.5, pinY: 22.0, insideVillage: true,
            npc: { name: "Elder Zhou", role: "Village Chief", portrait: ZHOU },
            enemies: [],
            objective: "Brief Mortal Village's Hearthland Militia with Elder Zhou before the final Act I strike at Ash-Gate Timber Bastion.",
            dialogue: [
                { speaker: "Elder Zhou", role: "Village Chief", portrait: ZHOU, text: "Scout Fen and Blacksmith Wu finished forging iron-tipped spears for twenty Hearthland volunteers. You no longer fight alone against the Ashen Dao." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The Vanguard General holds Ash-Gate Timber Bastion with an Ash-Root Basilisk right now. Let the militia guard our flanks while I challenge their leader." },
                { speaker: "Elder Zhou", role: "Village Chief", portrait: ZHOU, text: "Every lantern in West Hearthlands burns behind your steps tonight. Return to Jadewood Forest and break their vanguard at the gate!" }
            ],
            postDialogue: []
        },
        70: {
            type: "conquest",
            locId: "jadewood-forest", pinName: "Ash-Gate Timber Bastion", pinX: 46.8, pinY: 8.8,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            enemies: [
                b("Ash-Root Basilisk", "Bastion Beast (1/2)", BEASTS.basilisk, "void", 6100, 225, 0.14, ["Petrify Gaze", "Glare", "void-rift", 1.2], ["Rift Tail", "Strike", "void-rift", 1.4]),
                mk("Ash Vanguard General", "Act I Commander (2/2)", 10, "crimson", 7400, 248, 0.16, ["Ashen Spear", "Thrust", "crimson-slash", 1.24], ["Searing Whirlwind", "Pierce", "flame-lash", 1.5, 1, true])
            ],
            objective: "Act I Finale: Defeat the Ash Vanguard Commander at Timber Bastion to finish Act I and open the Act II campaign.",
            dialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "The Ashen Dao's regional vanguard locked down the upper timber gate to cover their retreat toward Frostpeak." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They brought an Ash-Root Basilisk and a Vanguard General just to hold one forest crossing?" },
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Elder Han's confession rattled them! They want to burn every cedar bridge before you carry the truth north. Strike down their commander!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Their foothold breaks at this bastion. Sound the forest horn when you see their banner drop!" }
            ],
            postDialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "You broke their Qi Gathering vanguard cleanly! Not a single ranger fallen on the final push." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Their vanguard only bought time for Frostpeak. Time to strengthen my Foundation and trace the remaining Three Seals." }
            ],
            rewards: { stones: 5800, qi: 4800, daoEssence: 3 }
        },
        71: {
            type: "hunt",
            locId: "mortal-village", pinName: "Clover Pasture Stiles", pinX: 14.4, pinY: 23.0,
            npc: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            enemies: [
                b("Ash-Spooked Boar", "Border Beast (1/2)", BEASTS.boar, "earth", 11050, 506, 0.14, ["Tusk Rush", "Charge", "earth-quake", 1.16], ["Cinder Gore", "Smash", "flame-lash", 1.38]),
                mk("Retreating Ash Scout", "Jadewood Straggler (2/2)", 6, "crimson", 11600, 520, 0.14, ["Scorched Blade", "Slash", "crimson-slash", 1.18], ["Smoke Scatter", "Pierce", "crimson-slash", 1.4, 1, true])
            ],
            objective: "Clear the Jadewood stragglers and agitated boar around Clover Pasture Stiles.",
            dialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "You made it back from Jadewood Forest in one piece! Warden Lin's courier reached us at dawn saying you broke the Ash Vanguard General at Timber Bastion." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "We held the forest crossing, Elder Zhou, though Elder Han's confession made it clear the Ashen Dao is hunting the Four Guardian Seals." },
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Before you march north toward Frostpeak, look to Clover Pasture. Fugitives fleeing the Jadewood defeat slipped past the timberline and spooked a boar right into our stiles." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I will clear those stragglers before they rally another push inside our valley." }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Clean work. Look at that scorched cedar tally the scout dropped: the wax seal is glacial blue, not Emberlands red." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Frost-colored wax on a Jadewood courier? Someone is coordinating directly with the northern snow ridge." }
            ],
            rewards: { stones: 4200, qi: 3500, daoEssence: 0 }
        },
        72: {
            type: "rescue",
            locId: "mortal-village", pinName: "Old Granary Well", pinX: 17.4, pinY: 21.2,
            npc: { name: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC },
            enemies: [
                mk("Granary Prowler", "Fleeing Raider (1/3)", 14, "crimson", 11200, 515, 0.14, ["Oil Hook", "Strike", "crimson-slash", 1.16], ["Lamp-Burst Slash", "Burn", "flame-lash", 1.38]),
                mk("Cold-Iron Runner", "Supply Thief (2/3)", 9, "void", 11400, 522, 0.14, ["Needle Toss", "Volley", "void-rift", 1.18], ["Ice-Wax Dart", "Pierce", "void-rift", 1.4, 1, true]),
                b("Cinder Hound", "Scout Hound (3/3)", BEASTS.hound, "flame", 11800, 528, 0.14, ["Fang Snap", "Bite", "flame-lash", 1.18], ["Ash Howl", "Burst", "crimson-slash", 1.42])
            ],
            objective: "Stop the Jadewood fugitives looting cold-weather supplies at Old Granary Well.",
            dialogue: [
                { speaker: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC, text: "Still swinging true after Jadewood Forest, I see! Whole village breathed easier once we heard that Vanguard General fell." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "What happened to the granary door? That lock was pried open from the alley side." },
                { speaker: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC, text: "Ash runners slipped in smelling like cedar smoke and stole our winter lamp oil plus heavy iron crampons. They are holed up right by the Old Granary Well." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Winter gear and climbing spikes? They are definitely gearing up to cross the northern snow pass." }
            ],
            postDialogue: [
                { speaker: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC, text: "Every tin of lamp oil accounted for! Funny thing, though, each lid has a stamped pine-and-snowflake mark from Frostpeak Outpost." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Hold onto those tins, Wu. I have a feeling the trail leads straight to Frostpeak." }
            ],
            rewards: { stones: 4624, qi: 3864, daoEssence: 0 }
        },
        73: {
            type: "escort",
            locId: "mortal-village", pinName: "Dusk Hill Watchpost", pinX: 15.8, pinY: 24.4,
            npc: { name: "Baker Ming", role: "Watch Volunteer", portrait: MV_NPC },
            enemies: [
                mk("Blue-Flame Signaler", "Relay Courier (1/2)", 16, "tide", 12000, 536, 0.14, ["Frost Spark", "Strike", "tide-surge", 1.18], ["Mirror Flash", "Pierce", "tide-surge", 1.42, 1, true]),
                mk("Ridge Lookout", "Ashen Escort (2/2)", 11, "crimson", 12150, 540, 0.14, ["Watch Blade", "Slash", "crimson-slash", 1.18], ["Dusk Thrust", "Pierce", "crimson-slash", 1.44])
            ],
            objective: "Escort Baker Ming's lantern watch to Dusk Hill Watchpost and silence the blue signal relay.",
            dialogue: [
                { speaker: "Baker Ming", role: "Watch Volunteer", portrait: MV_NPC, text: "Ever since you broke the Ashen gate in Jadewood Forest, the night sky over Dusk Hill stopped glowing red and started blinking pale blue." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Blue signal flashes? That is not an Emberlands beacon. It looks like a long-range relay aimed north." },
                { speaker: "Baker Ming", role: "Watch Volunteer", portrait: MV_NPC, text: "Help me carry a fresh watch lantern up to Dusk Hill Watchpost. Someone left a hooded crew signaling straight toward Frostpeak from our own ridge." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stay close behind me, Ming. Let us find out who is answering that blue spark." }
            ],
            postDialogue: [
                { speaker: "Baker Ming", role: "Watch Volunteer", portrait: MV_NPC, text: "Look at the mirror lens they abandoned: frost is clinging to the glass even in mild valley air! That signaler swore the Frostpeak pass closes once their brothers finish the relay." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Then we cannot linger down south chasing ash across Emberlands or Jadewood again. Once the valley is secure, I head straight for Frostpeak." }
            ],
            rewards: { stones: 5048, qi: 4227, daoEssence: 0 }
        },
        74: {
            type: "hunt",
            locId: "mortal-village", pinName: "Plum Grove Corner", pinX: 15.8, pinY: 19.2,
            npc: { name: "Herbalist Su", role: "Village Healer", portrait: MV_NPC },
            enemies: [
                mk("Plum Grove Runner", "Courier Shadow (1/2)", 2, "void", 12400, 548, 0.14, ["Quick Cut", "Slash", "void-rift", 1.18], ["Numbed Vein", "Pierce", "void-rift", 1.42, 1, true]),
                b("Pine Mist Wolf", "Night Stalker (2/2)", BEASTS.wolf, "tide", 12650, 556, 0.14, ["Rime Fang", "Bite", "tide-surge", 1.2], ["Frost Howl", "Burst", "tide-surge", 1.44])
            ],
            objective: "Intercept the night runners who stole frost-bane salves from Plum Grove Corner.",
            dialogue: [
                { speaker: "Herbalist Su", role: "Village Healer", portrait: MV_NPC, text: "Thank the heavens you came back safe from Willow Bank. Elder Zhou told me about Elder Han's poison needles in the Jadewood canopy." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I shook off their needles, Su. What sent you rushing into Plum Grove this late?" },
                { speaker: "Herbalist Su", role: "Village Healer", portrait: MV_NPC, text: "Two hooded shadows swept my drying racks clean of frost-bane salves, the ointment mountain guides use on high snow ledges. Cut them off at Plum Grove Corner." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They are preparing for sub-zero winds. I will get your medicine back." }
            ],
            postDialogue: [
                { speaker: "Herbalist Su", role: "Village Healer", portrait: MV_NPC, text: "Tucked right inside their satchel was a torn pass map marked 'Frostpeak Outpost' and a name circled twice in black ink: Prior Kang." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep this salve pack ready for the journey north. If Prior Kang is holding Frostpeak alone, he needs help soon." }
            ],
            rewards: { stones: 5473, qi: 4591, daoEssence: 0 }
        },
        75: {
            type: "hunt",
            locId: "mortal-village", pinName: "Lower Quarry Creek", pinX: 21.2, pinY: 23.8,
            npc: { name: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC },
            enemies: [
                b("Quarry Stoneback", "Alpha Beast (1/2)", BEASTS.boar, "earth", 12950, 566, 0.15, ["Boulder Slam", "Smash", "earth-quake", 1.2], ["Ridge Charge", "Charge", "earth-quake", 1.44]),
                b("Sleetwing Hawk", "Ridge Raptor (2/2)", BEASTS.hawk, "tide", 13100, 570, 0.14, ["Talon Dive", "Slash", "tide-surge", 1.2], ["Gale Swoop", "Pierce", "tide-surge", 1.46, 1, true])
            ],
            objective: "Clear the aggressive beasts blocking iron carts at Lower Quarry Creek.",
            dialogue: [
                { speaker: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC, text: "Now that you know Frostpeak sits at the heart of the next threat, I need iron from Lower Quarry Creek to forge storm-proof brazier frames." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Good thinking. Ordinary valley lanterns snuff out the moment mountain sleet hits them." },
                { speaker: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC, text: "Trouble is, a stoneback and a northern hawk swept down after the Jadewood commotion and trapped my ore carts by the creek. Drive them off!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Clear the creek, get the iron, and build those storm lanterns for Frostpeak." }
            ],
            postDialogue: [
                { speaker: "Blacksmith Wu", role: "Village Smith", portrait: MV_NPC, text: "Carts are rolling again! I will have a brass storm lantern ready for your pack before you cross out of the valley." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Appreciate it, Wu. One good flame on a dark snow ledge saves a whole watchpost." }
            ],
            rewards: { stones: 5897, qi: 4955, daoEssence: 0 }
        },
        76: {
            type: "investigation",
            locId: "mortal-village", pinName: "Lower Quarry Creek", pinX: 21.2, pinY: 23.8,
            npc: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            enemies: [
                mk("Red-Thread Scribe", "Ashen Dao Clerk (1/1)", 17, "void", 13600, 582, 0.15, ["Ink-Needle Lash", "Pierce", "void-rift", 1.22], ["Glacial Ledger Seal", "Burst", "tide-surge", 1.48, 1, true], 3)
            ],
            objective: "Confront the Red-Thread Scribe hiding at Lower Quarry Creek and recover the seal ledger.",
            dialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Remember the courier notes you uncovered after Elder Han confessed in Jadewood? A Red-Thread Scribe slipped into our quarry trying to burn the last ledger." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If they want that ledger turned to ash, it names the next Guardian Seal." },
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Strike quickly while he is still crouched by the creek furnace. Take that ledger intact before the snow messengers vanish." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "No more secrets burning behind our backs." }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Look at the final entry: 'Glacial Seal rests beneath Frostpeak Outpost. Prior Kang suspects nothing yet.' That explains every single blue signal!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Now we have the whole picture. Mortal Village held firm after Jadewood; next stop is Frostpeak Outpost to protect the Glacial Seal." }
            ],
            rewards: { stones: 6321, qi: 5318, daoEssence: 0 }
        },
        77: {
            type: "escort",
            locId: "mortal-village", pinName: "Pilgrim Crossroad", pinX: 11.4, pinY: 22.8,
            npc: { name: "Herbalist Su", role: "Village Healer", portrait: MV_NPC },
            enemies: [
                mk("Crossroad Raider", "Ambush Blade (1/2)", 13, "crimson", 13900, 594, 0.15, ["Road Cleave", "Slash", "crimson-slash", 1.2], ["Torch Sweep", "Burn", "flame-lash", 1.44]),
                mk("Frost-Wax Stalker", "Northern Envoy (2/2)", 19, "tide", 14100, 602, 0.15, ["Chill Dagger", "Pierce", "tide-surge", 1.22], ["Snow Blind", "Burst", "void-rift", 1.46, 1, true])
            ],
            objective: "Escort Mortal Village's oil and frost-bane relief cart to Pilgrim Crossroad for Frostpeak.",
            dialogue: [
                { speaker: "Herbalist Su", role: "Village Healer", portrait: MV_NPC, text: "Since we learned Prior Kang is facing the Ashen Dao alone at Frostpeak, the whole village packed wool cloaks, storm oil, and frost-bane salves onto one relief cart." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Mortal Village always steps up when danger rolls in. Where do the mountain couriers meet us?" },
                { speaker: "Herbalist Su", role: "Village Healer", portrait: MV_NPC, text: "Right at Pilgrim Crossroad where your journey first began. Watch the hedges, though, those northern agents know this cart is leaving tonight." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Lead the wagon out. Nothing touches our supplies for Frostpeak." }
            ],
            postDialogue: [
                { speaker: "Herbalist Su", role: "Village Healer", portrait: MV_NPC, text: "The mountain driver is already whipping the team north! He promised to tell Prior Kang that Mortal Village sent word ahead of you." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "One final watch at the sluice gate, then I follow that road straight up into the snow." }
            ],
            rewards: { stones: 6745, qi: 5682, daoEssence: 0 }
        },
        78: {
            type: "investigation",
            locId: "mortal-village", pinName: "Mossy Sluice Gate", pinX: 18.8, pinY: 21.8,
            npc: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            enemies: [
                mk("Pale Seal Liaison", "Frostpeak Envoy (1/2)", 12, "void", 14200, 610, 0.16, ["Cold Needle", "Volley", "void-rift", 1.24], ["Rime Shackles", "Burst", "tide-surge", 1.48, 1, true]),
                mk("Ashen Sluice Warden", "Rearguard Captain (2/2)", 10, "crimson", 15200, 635, 0.16, ["Ash Halberd", "Slash", "crimson-slash", 1.24], ["Sluice Breaker", "Pierce", "flame-lash", 1.5, 1, true], 3)
            ],
            objective: "Defeat the last Ashen liaison at Mossy Sluice Gate to claim the Frostpeak pass seal and head north.",
            dialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "This is the last loose thread left in Mortal Village after your victory at Jadewood Forest. Two northern agents cornered Peddler Qiao behind the Mossy Sluice Gate." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They waited until our relief cart rolled out to sabotage the gate and stall me here?" },
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Their leader carries the glazed pass seal granting swift entry to Frostpeak Outpost. Claim it, steady your Foundation, and go meet Prior Kang before winter swallows the trail!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Thank you for holding the village safe, Elder Zhou. I will protect the Glacial Seal at Frostpeak." }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "You defended Mortal Village, forged through Emberlands, and broke the Ash Vanguard at Jadewood. Now the entire northern ridge awaits you at Frostpeak Outpost." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The Frostpeak pass seal burns cold in my palm. Next stop: Frostpeak Outpost and Prior Kang!" }
            ],
            rewards: { stones: 9200, qi: 7600, daoEssence: 3 }
        },
        96: {
            type: "delivery",
            locId: "frostpeak", pinName: "Frost Altar Stairs", pinX: 74.0, pinY: 6.4,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            enemies: [],
            objective: "Welcome to Frostpeak Outpost! Deliver fresh brazier oil up the Frost Altar Stairs to Prior Kang.",
            dialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "You finally climbed the snow pass from Mortal Village! Your oil convoy arrived ahead of the gale, carrying word of how you broke the Ash Vanguard in Jadewood Forest." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The ledger we recovered in the valley warned that the Ashen Dao is already moving on the Glacial Seal beneath Frostpeak." },
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "They struck faster than we feared. Half our watch braziers went dark last night, and the snow ridge feels eerily silent. Carry this fresh brazier oil up the Frost Altar Stairs while the wind holds!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Gladly, Prior Kang. Let us light up this mountain before the Ashen Dao makes another move." }
            ],
            postDialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The altar flame roars tall across the snow! Welcome to Frostpeak Outpost, young cultivator. Warm your hands for a breath, because our Hollow Signal Tower just went dead along the east cliff." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Just like the blue relay back in Mortal Village. Lead the way, Prior Kang!" }
            ],
            rewards: { stones: 14806, qi: 12591, daoEssence: 0 }
        },
        97: {
            type: "conquest",
            locId: "frostpeak", pinName: "Hollow Signal Tower", pinX: 77.6, pinY: 4.9,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            stages: [
                {
                    locId: "frostpeak", pinName: "Hollow Signal Tower", pinX: 77.6, pinY: 4.9,
                    npc: "Prior Kang", portrait: FP_ELDER,
                    dialogue: [
                        { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Welcome through the snow pass, disciple. Before you even warm your hands, our hollow watchtower went dead along the east cliff!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Dead during calm sky? Did gale wind snuff the oil brazier, or did someone climb up from below?" },
                        { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Steel boot marks scarred the frozen stone ladder. Reclaim the beacon tower and seize whatever papers that intruder carried." }
                    ],
                    enemies: [
                        mk("Frost-Ash Spy", "Signal Disruptor", 13, "void", 12800, 395, 0.16, ["Rime Needle", "Strike", "void-rift", 1.2], ["Blizzard Veil", "Pierce", "tide-surge", 1.42, 1, true])
                    ],
                    postDialogue: [
                        { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Look at these etched slate plates torn from his sleeve: their siphon frequency mirrors Azure River City's tide tables!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "He slipped half a relay array up onto the Frozen Relay Pass before I arrived. Let us track the second beacon before frost seals the hinges." }
                    ]
                },
                {
                    locId: "frostpeak", pinName: "Frozen Relay Pass", pinX: 81.8, pinY: 8.8,
                    npc: "Scout Nuo", portrait: FP_NPC,
                    dialogue: [
                        { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "Keep low behind that granite shelf! Rimewing Owls are roosting directly atop the relay mirror." },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The Ashen spies must have baited their nests with frost-salted meat to guard the pass." },
                        { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "Drive the roost off cleanly so we can align Prior Kang's south signal again!" }
                    ],
                    enemies: [
                        b("Rimewing Owl", "Beacon Nest", BEASTS.owl, "void", 13800, 415, 0.17, ["Hail Talons", "Rend", "void-rift", 1.22], ["Glacier Gale", "Pierce", "thunder-arc", 1.46, 1, true])
                    ],
                    postDialogue: [
                        { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "The mirror rings clear and Prior Kang's amber light shines down the valley once more!" }
                    ]
                }
            ]
        },
        104: makeInfiltratorMission(104, {
            provId: "frostpeak",
            provinceName: "Frostpeak Outpost",
            pinX: 76.0, pinY: 5.9,
            leader: "Prior Kang",
            briefNpc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            briefLine: "Our watchtower oil burned cold and blue before midnight while an unscheduled sled runner unloaded heavy crates below the stairs. Open the Villagers tab in Frostpeak Outpost and unmask both newcomers.",
            afterLine: "Lampwright Qiu and Sled Driver Mo are cleared from Frostpeak Outpost. Our beacons burn clean amber again.",
            spies: [
                {
                    id: "inf-fp-qiu",
                    name: "Lampwright Qiu",
                    role: "Wick Trimmer",
                    monkIdx: 13,
                    element: "tide",
                    surgeIdx: 19,
                    greeting: "Cold hands make clumsy wicks. Though honestly, Prior Kang sits chanting so quietly nobody hears me open the tower vents.",
                    alibiReply: "Blue oil just means pure mountain snow drifted into the jar. Definitely not frost-ash salt.",
                    leaderReply: "Prior Kang keeps warning everyone about blizzards from outside. Funny how an old monk forgets to check who feeds his own braziers.",
                    revealLine: "Too sharp for your own warmth! Face the glacial chill!",
                    confession: "Curse you! Even if you strike my name down, Sled Driver Mo already hauled our spare slate charges past the gate!"
                },
                {
                    id: "inf-fp-mo",
                    name: "Sled Driver Mo",
                    role: "Ice Freighter",
                    monkIdx: 3,
                    element: "void",
                    surgeIdx: 19,
                    greeting: "Brisk climb up those cliff steps. Surprising Prior Kang lets sled teams park beside the brazier shed unchecked.",
                    alibiReply: "Nothing under my tarp except salted mutton and firewood. Those blue ice crystals rattling in the crate? Frost buildup, nothing more.",
                    leaderReply: "Prior Kang prays for serenity through blizzards and trusts every sheepskin coat that bows twice at the threshold.",
                    revealLine: "So you dragged Qiu out and checked my sled rails too?!",
                    confession: "You cleared both snow-rats off Frostpeak! Watch your back above Snowcrest anyway!"
                }
            ]
        }),
        106: {
            type: "sabotage",
            title: "Frost-Wall Beacon Bastion",
            locId: "frostpeak",
            pinName: "Cold Stone Stairway",
            pinX: 74.6, pinY: 8.0, insideVillage: false,
            npc: { name: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC },
            recStr: 453, recHp: 16664,
            enemies: [],
            objective: "Sabotage & Destruction: Assault the Frost-Wall Beacon Bastion above Cold Stone Stairway, clear ice-armored flank guards, and collapse their pagoda roof!",
            dialogue: [
                { speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "Keep your boots wedged behind these frozen cairns. Halfway up Cold Stone Stairway, Ashen monks raised a spiked timber bastion right across our supply winch." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I can see heavy snow drifted across the lower roof eaves, and blue-crystal lanterns swinging behind those red war pennants." },
                { speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "The Hierophant stationed a full winter watch inside those timber walls! Once your strikes crack the outer stone plinth, flank monks will rush down both snowbanks." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Hold the winch trail open behind me. I will shatter every defender on both flanks and turn their icy tower into charred timbers." }
            ],
            postDialogue: [
                { speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "Look at those frosted rafters buckle into smoldering charcoal! Every red banner along Cold Stone Stairway dropped right into the drift!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The supply winch stands free again, though the Hierophant's scouts left boot marks pointing higher up Northern Frost Barricade." },
                { speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "Let me repair the stair rails while you catch your breath. You will face tougher alpine fortresses further up the ridge." }
            ],
            sabotageBase: {
                id: "base4-frostwall-bastion",
                name: "Frost-Wall Beacon Bastion",
                subtitle: "Act II · Base 4 · Glacial Approach Outpost",
                maxHp: 28000,
                defenderLabel: "Frostpeak tower guards",
                burnLine: "Frost-Wall Beacon Bastion catches fire! Snowmelt hisses over blazing cedar beams!",
                arenaBg: `${MQ}/sabotage_frostpeak_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-frostpeak-arena",
                intactImg: `${MQ}/sabotage_base4_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base4_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base4_ruined.webp?v=1`,
                defenderPool: [
                    mk("Stairway Pike Sentry", "Flank Guard", 7, "tide", 14500, 480, 0.16, ["Rime Halberd", "Thrust", "tide-surge", 1.18], ["Frost Wave", "Burst", "tide-surge", 1.38]),
                    mk("Cold-Coal Slinger", "Watch Monk", 10, "flame", 15400, 505, 0.16, ["Ember Brazier", "Smash", "flame-lash", 1.2], ["Steam Ignition", "Burn", "flame-lash", 1.4]),
                    mk("Glacier Stonebreaker", "Bastion Brute", 14, "earth", 16800, 535, 0.17, ["Chisel Hammer", "Crush", "earth-quake", 1.2], ["Permafrost Slam", "Smash", "earth-quake", 1.42]),
                    mk("Pale-Mist Nightblade", "Cliff Assassin", 17, "void", 16200, 565, 0.17, ["Ice Needle", "Pierce", "void-rift", 1.22], ["Whiteout Sever", "Slash", "void-rift", 1.45, 1, true]),
                    mk("Beacon Warden Feng", "Outpost Lead", 19, "tide", 18500, 610, 0.18, ["Glacial Banner", "Strike", "tide-surge", 1.24], ["Shatter-Pillar Surge", "Pierce", "tide-surge", 1.48, 1, true], 21)
                ]
            },
            rewards: { stones: 19500, qi: 16500, daoEssence: 1 }
        },
        109: makeKidnapMission(109, {
            id: "kidnap-fp-han",
            title: "Missing Tailor of Frostpeak",
            provId: "frostpeak",
            provinceName: "Frostpeak Outpost",
            villageX: 76.0, villageY: 5.9,
            leaderObj: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            villagerName: "Furrier Han",
            villagerRole: "Winter Tailor",
            villagerPortrait: FP_NPC,
            rescuePinName: "Snowcrest High Cavern",
            rescueX: 71.2, rescueY: 4.8,
            captorName: "Rime-Ash Stalker",
            captorRole: "Glacier Abductor",
            monkIdx: 14,
            surgeIdx: 21,
            element: "tide",
            beastGuard: ["Frostveil Spinner", BEASTS.frostveil_spider, "void"],
            leaderOpen: "Do not step out into the courtyard empty-handed. Furrier Han vanished before first bell, leaving half a stitched wolfskin cloak torn right across his workbench.",
            leaderExplain: "Our scouts traced dragged boot prints and silver spider threads leading west toward Snowcrest High Cavern. Ashen stalkers want Han's frost-lined hides to shield their tunnel teams.",
            leaderClosing: "Look at the Villagers list yourself: his name stays grayed out and silent until you bring him back. Climb to Snowcrest High Cavern before sleet buries the cave mouth!",
            captiveCry: "Over here! Keep back from the Frostveil webs! They tied me behind the icicle pillars to stitch cold-weather cloaks for their raid!",
            captorTaunt: "How did Prior Kang send a hound up this cliff in a whiteout? Your tailor stays here until our vanguard reaches the glacier!",
            rescuedThanks: "Cold hands again, yet still attached! I thought I was going to spend winter sewing hides for Ashen cutthroats!",
            rescuedClue: "While they argued by the cavern fire, I heard the stalker brag about an ambush already set near Eastern Glacier Ledge. Warn Observer Wen right away."
        }),
        110: {
            type: "escort",
            title: "Frostpeak Supply Caravan",
            locId: "frostpeak",
            pinName: "North Pine Ridge",
            pinX: 50.0, pinY: 9.5, insideVillage: false,
            npc: { name: "Sled Captain Shen", role: "Frost Quartermaster", portrait: FP_NPC },
            recStr: 775, recHp: 26400,
            enemies: [],
            objective: "Supply Caravan Escort: Guard the brazier-oil convoy from North Pine Ridge east to Frostpeak Gate, intercepting 39 fast glacier raiders on foot!",
            dialogue: [
                { speaker: "Sled Captain Shen", role: "Frost Quartermaster", portrait: FP_NPC, text: "Hurry, cultivator! Our oil casks left North Pine Ridge miles west of the outpost, and thirty-nine pale raiders are racing across the hard ridge snow to crack them open!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If those brazier casks spill before Frostpeak Gate, half the watchtowers go dark tonight." },
                { speaker: "Sled Captain Shen", role: "Frost Quartermaster", portrait: FP_NPC, text: "Many of them sprint straight down the flanks without stopping! Stay beside the runners and intercept every fast blade before it reaches the oil." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Drive the sled east, Captain Shen. Not one flame cask breaks." }
            ],
            postDialogue: [
                { speaker: "Sled Captain Shen", role: "Frost Quartermaster", portrait: FP_NPC, text: "Every oil cask cleared Frostpeak Gate! Watch the signal braziers roar bright gold down the pass!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Thirty-nine frost raiders driven off the ridge. The northern line holds steady." },
                { speaker: "Sled Captain Shen", role: "Frost Quartermaster", portrait: FP_NPC, text: "Unlatch this fur-lined chest beneath the tarp! Take the relic inside with Observer Wen's gratitude." }
            ],
            caravanEscort: {
                caravanName: "Oil Supply Caravan",
                destName: "Frostpeak Gate",
                startX: 50.0, startY: 9.5,
                destX: 76.0, destY: 5.9,
                waypoints: [
                    { x: 50.0, y: 9.5 },
                    { x: 55.0, y: 8.2 },
                    { x: 60.2, y: 7.2 },
                    { x: 65.5, y: 6.6 },
                    { x: 70.8, y: 6.2 },
                    { x: 76.0, y: 5.9 }
                ],
                caravanHp: 2300,
                aggressiveTier: 3,
                speedMult: 1.36,
                sprinterChance: 0.28,
                journeyDurationSec: 140,
                arenaClass: "is-sabotage-frostpeak-arena",
                raiders: makeCaravanRaiders(39, {
                    seed: 110,
                    rawHp: 30304,
                    rawAtk: 1104,
                    def: 0.16,
                    caravanDmgBase: 196,
                    prefixes: ["Rime-Hood", "Ice-Vein", "Glacier", "Snow-Fang", "Frost-Ashen"],
                    roles: ["Runner", "Cleaver", "Hound", "Spearman", "Breaker"],
                    elements: ["frost", "void", "star"],
                    bossName: "Rime-Raid Chief Yan",
                    bossTaunt: "Thirty-eight frost blades fell behind us, and you still walk? My iron pick cracks that oil wagon right here!",
                    bossReply: "Your glacier ambush just shattered, Yan. Stand aside for Frostpeak Gate."
                })
            },
            rewards: { stones: 9500, qi: 8200, daoEssence: 2, randomEquip: true }
        },
        114: {
            type: "hunt",
            locId: "frostpeak",
            pinName: "Glacial Fissure Clue",
            pinX: 78.2, pinY: 5.5,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            objective: "Misdirection Search: Three frozen fissures were discovered under the ice ridge. Investigate and recover the hidden frost scripture!",
            dialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The freezing gales carved three identical fissures along this northern shelf. Only one actually shelters the ancient frost scripture case our elders hid." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "And the other two crevices are empty stone pockets meant to waste a searcher's Qi?" },
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Worse: packs of Glacier Wolves patrol whichever fissure catches warm incense scent. Search carefully and bring back the true scripture." }
            ],
            postDialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The authentic scripture slate was retrieved safely! The other crevices held nothing but packed ice." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Notice these corner margins, Prior. Whoever carved these cold seals years ago shared strokes with the Emberlands furnace builders." }
            ],
            enemies: [
                b("Glacier Wolf", "Ice Wolf", BEASTS.wolf, "tide", 16800, 520, 0.17, ["Frost Fang", "Bite", "tide-surge", 1.2], ["Blizzard Lunge", "Strike", "tide-surge", 1.4])
            ],
            decoys: [
                { id: "m114-d1", pinName: "Glacial Fissure Clue", pinX: 74.5, pinY: 6.8, locId: "frostpeak", npc: "Frozen Stalactite", text: "You tap through the blue ice wall... Only frozen mountain water. No Ashen ledger buried here!" },
                { id: "m114-d2", pinName: "Glacial Fissure Clue", pinX: 81.0, pinY: 3.8, locId: "frostpeak", npc: "Snow Mound", text: "You dig through the deep snowdrift... Empty drift snow. Try the other marker!" }
            ]
        },
        121: {
            type: "delivery",
            locId: "frostpeak", pinName: "Cold Stone Stairway", pinX: 74.6, pinY: 8.0, insideVillage: false,
            npc: { name: "Observer Wen", role: "Owl Handler", portrait: FP_NPC },
            enemies: [],
            objective: "Carry heated brass prism lenses safely to Mason Pei at Frostpeak Gate.",
            dialogue: [
                { speaker: "Observer Wen", role: "Owl Handler", portrait: FP_NPC, text: "Sleet cracked the north watch lens this morning when a storm squall slapped the shutter." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Those brass housings look fragile. Do they still shatter if chilled too quickly?" },
                { speaker: "Observer Wen", role: "Owl Handler", portrait: FP_NPC, text: "Carry these felt-wrapped prisms straight down to Mason Pei inside Frostpeak Outpost. Keep a gentle flow of Qi around your satchel so frost stays out." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Steady steps and warm palms. I will hand them to Mason Pei without a single hairline fracture." }
            ],
            deliveryTo: {
                locId: "frostpeak", pinName: "Frostpeak Outpost", pinX: 76.0, pinY: 5.9, insideVillage: true,
                npc: "Mason Pei", portrait: FP_NPC,
                dialogue: [
                    { speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "Crystal clear without a single frost hairline! You must have shielded this satchel with steady Foundation Qi the entire climb down." },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Will those lenses reach across the eastern snow ledges tonight?" },
                    { speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "All the way to the glacier rim. Watch yourself near those ledges though, someone keeps cutting our rope stakes after curfew." }
                ]
            }
        },
        128: makeInfiltratorMission(128, {
            id: "inf-fp-bo",
            provId: "frostpeak",
            provinceName: "Frostpeak Outpost",
            pinX: 76.0, pinY: 5.9,
            leader: "Prior Kang",
            name: "Novice Bo",
            role: "Copyist",
            monkIdx: 3,
            element: "void",
            surgeIdx: 21,
            briefNpc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            briefLine: "One page of our monastery seal formula vanished from the scriptorium. Visit the Villagers tab and question the new copyist who arrived after last week's storm.",
            greeting: "Hush, ink freezes if you sigh near it. Prior Kang never checks whether the lines I copy match the original slate, does he?",
            alibiReply: "My brushwork just runs slanted because of the cold. No, those hidden dots beneath the margin mean nothing at all.",
            leaderReply: "Prior Kang treats this glacier like a sanctuary. He never realized one quiet novice copied the entire seal cadence for the Hierophant.",
            revealLine: "Don't touch my scroll box! You'll freeze where you stand!",
            confession: "The seal cadence already sailed downriver toward Azure River City! Clear me from the monastery if you want, Magistrate Shen is next!",
            afterLine: "Novice Bo has been struck from the outpost roster. Thank you for protecting our scriptures."
        }),
        125: {
            type: "sabotage",
            title: "Northern Frost Bastion",
            locId: "frostpeak",
            pinName: "Northern Frost Barricade",
            pinX: 78.2, pinY: 3.8, insideVillage: false,
            npc: { name: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC },
            recStr: 580, recHp: 22182,
            enemies: [],
            objective: "Sabotage & Destruction: Break the Northern Frost Bastion guarding the high ridge, defeat every Ashen defender rushing out, and collapse the outpost!",
            dialogue: [
                { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "Look beyond that windbreak ridge: Northern Frost Bastion dominates both north glacier passes with frosted timber walls and spiked barricade logs." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Not a single crack left unattended along that plinth. Are Hierophant shock troops stationed inside the second tier?" },
                { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "Aye! Two rotating squads watch those glowing crystal lanterns. The instant you strike its beams, heavy frost monks will ambush both flanks." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Watch the cliffwind above us. I will tear down both flanks until the whole northern tower crashes into hot ash." }
            ],
            postDialogue: [
                { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "The entire Northern Frost Bastion roof caved clean into broken rubble! Steam is rising ten feet off the melted drifts!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Even their captain's crystal lantern tumbled onto the flagstones. Look at those frost-seal orders left beside the cracked rail." },
                { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "Wait... Every dispatch was copied using Prior Kang's stolen scriptorium slate! Head back inside Frostpeak Outpost right away." }
            ],
            sabotageBase: {
                id: "base4-northern-frost-bastion",
                name: "Northern Frost Bastion",
                subtitle: "Act II · Base 4 · High-Ridge Stronghold",
                maxHp: 38000,
                defenderLabel: "Northern ridge sentries",
                burnLine: "Northern Frost Bastion erupts in bright orange flame! Ice armor fractures down its rafters!",
                arenaBg: `${MQ}/sabotage_frostpeak_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-frostpeak-arena",
                intactImg: `${MQ}/sabotage_base4_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base4_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base4_ruined.webp?v=1`,
                defenderPool: [
                    mk("Sleet-Veil Halberdier", "Flank Guard", 9, "tide", 19500, 620, 0.17, ["Hail Halberd", "Slash", "tide-surge", 1.2], ["Freezing Sweep", "Burst", "tide-surge", 1.4]),
                    mk("Blizzard Torch-Monk", "Oil Thrower", 12, "flame", 20600, 650, 0.17, ["Pitch Flask", "Burn", "flame-lash", 1.2], ["Blizzard Torch", "Pierce", "flame-lash", 1.42]),
                    mk("Granite-Snow Shield", "Barricade Wall", 15, "earth", 22400, 690, 0.18, ["Ridge Shield", "Crush", "earth-quake", 1.22], ["Glacier Quake", "Smash", "earth-quake", 1.44]),
                    mk("Frost-Shadow Blade", "Sleet Stalker", 18, "void", 21800, 725, 0.18, ["Needle Slice", "Slash", "void-rift", 1.22], ["Sleet Veil Cut", "Pierce", "void-rift", 1.46, 1, true]),
                    mk("Ridge Warden Zhai", "Bastion Captain", 19, "crimson", 24500, 780, 0.19, ["Ashen Cleaver", "Rend", "crimson-slash", 1.24], ["Northern Verdict", "Pierce", "crimson-slash", 1.5, 1, true], 21)
                ]
            },
            rewards: { stones: 27500, qi: 23500, daoEssence: 1 }
        },
        136: makeAmbushMission(136, {
            title: "Whiteout Snare on the Ledge",
            locId: "frostpeak",
            pinName: "Eastern Glacier Ledge",
            pinX: 80.2, pinY: 7.6,
            npc: { name: "Observer Wen", role: "Owl Handler", portrait: FP_NPC },
            ambusherName: "Glacier Veil Killer",
            ambusherRole: "Snow Assassin",
            monkIdx: 16,
            surgeIdx: 21,
            element: "void",
            backupBeast: ["Glacier Hound", BEASTS.glacier_wolf, "tide"],
            line1: "Keep both heels planted near the cliff cairn. My lead owl refused to land on the ridge post ten minutes ago.",
            reply1: "Rimewing Owls usually ignore snow squalls. Did something drive them away from the eastern lookout?",
            cutoffLine: "Look beneath that frost drift beside the stone pillar. Those are pale silk cords knotted cleanly into an ambush tripwire, which means the...",
            interruptLine: "Too late to step backward now! Freeze with your hands raised or drop into the gorge with your bird!",
            defianceLine: "Hide behind snow mist all you like! Your frost veil ends right here on this ledge!",
            afterLine1: "Close call! That killer waited buried under snowcloth until you leaned in to inspect the cord.",
            afterReply: "Did he drop any orders linking him to the citadel altar?",
            afterLine2: "Yes, stamped in purple frost-wax by the Frost-Ash Hierophant himself. Wait, reports from the southern gates warn raiders hit Mortal Village and Emberlands while we watched the peak!"
        }),
        159: {
            type: "conquest",
            locId: "frostpeak",
            pinName: "Frost-Line Perimeter Raid",
            pinX: 76.0, pinY: 5.9,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            timeLimitMinutes: 20,
            objective: "Act II Timed Defense: Break the Hierophant's 3-front assault along Frostpeak's outer ridges within 20 minutes!",
            nodes: [
                {
                    id: "m159-n1", locId: "frostpeak", pinName: "Icicle Hall Crevasse", pinX: 78.8, pinY: 6.8,
                    npc: "Mason Pei", portrait: FP_NPC, recStr: 690, recHp: 21000,
                    dialogue: [{ speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "Ashen torchbearers are packing black oil kegs beneath Icicle Hall! Smash their vanguard!" }],
                    enemies: [mk("Ashen Frost-Sapper", "Crevasse Lead", 13, "flame", 23500, 720, 0.18, ["Ash Charge", "Slash", "flame-lash", 1.22], ["Oil Blast", "Burn", "flame-lash", 1.46, 1, true])],
                    postDialogue: [{ speaker: "Mason Pei", role: "Gate Keeper", portrait: FP_NPC, text: "Icicle Hall held! Rush south toward Howling Gap Overlook!" }]
                },
                {
                    id: "m159-n2", locId: "frostpeak", pinName: "Howling Gap Overlook", pinX: 72.0, pinY: 8.4,
                    npc: "Scout Nuo", portrait: FP_NPC, recStr: 730, recHp: 22500,
                    dialogue: [{ speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "A packmaster loosed an armored Ironcrag Craghorn straight onto the narrow cliff ledge!" }],
                    enemies: [b("Ironcrag Craghorn", "Cliff Breaker", BEASTS.craghorn, "earth", 25000, 760, 0.19, ["Granite Horn", "Crush", "earth-quake", 1.24], ["Ridge Tremor", "Pierce", "earth-quake", 1.48, 1, true])],
                    postDialogue: [{ speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "Cliff trail clear! Hurry to Frost Altar Stairs before their captain seals the gate!" }]
                },
                {
                    id: "m159-n3", locId: "frostpeak", pinName: "Frost Altar Stairs", pinX: 74.0, pinY: 6.4,
                    npc: "Novice Ru", portrait: FP_NPC, recStr: 760, recHp: 24000,
                    dialogue: [{ speaker: "Novice Ru", role: "Brazier Tender", portrait: FP_NPC, text: "The Hierophant's Retribution Captain is planting frost needles into the outer altar rail!" }],
                    enemies: [mk("Frost-Ash Captain", "Assault Commander", 16, "void", 27000, 810, 0.2, ["Glacial Blade", "Strike", "void-rift", 1.26], ["Whiteout Cleave", "Pierce", "tide-surge", 1.52, 1, true])],
                    postDialogue: [{ speaker: "Novice Ru", role: "Brazier Tender", portrait: FP_NPC, text: "Stairs clear! Report back to Prior Kang!" }]
                }
            ],
            finalReport: {
                locId: "frostpeak", pinName: "Frostpeak Outpost", pinX: 76.0, pinY: 5.9, insideVillage: true,
                npc: "Prior Kang", portrait: FP_ELDER,
                dialogue: [{ speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Not a single brazier failed across all three ridges! Now the citadel altar itself stands within reach." }]
            }
        },
        166: {
            type: "sabotage",
            title: "Ice-Mirror Citadel Bastion",
            locId: "frostpeak",
            pinName: "Ice-Mirror Shrine",
            pinX: 75.4, pinY: 7.2, insideVillage: false,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            recStr: 853, recHp: 34089,
            enemies: [],
            objective: "Sabotage & Destruction: Crush the Ice-Mirror Citadel Bastion guarding the final seal approach, defeat elite Hierophant guards, and burn the stronghold to ash!",
            dialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Before you stands the Hierophant's crown outer fortress: the Ice-Mirror Citadel Bastion. Its crystal lantern reflects cold-vein Qi straight toward the Summit Altar." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "This timber gatehouse sits thicker than every mountain watchtower below it, wrapped in heavy frost iron and dragon-scale banners." },
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Veteran Hierophant disciples guard its mirror steps. Break their flanks cleanly every time they emerge, or your strikes will bounce straight off their formation!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "No mirror barrier survives Foundation Nine-Bead Severance. Watch their bastion burn right beneath Frostpeak's highest cliffs." }
            ],
            postDialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The mirror lantern shattered cleanly across the ruins! Not one beam of cold corruption feeds the Citadel Altar anymore!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "With their final forward stronghold burned to black timber, the Frost-Ash Hierophant stands stripped of every outer shield." },
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Walk with steady breath toward the Summit Altar. The time has come to break Frostpeak's ice seal once and for all." }
            ],
            sabotageBase: {
                id: "base4-icemirror-citadel",
                name: "Ice-Mirror Citadel Bastion",
                subtitle: "Act II · Base 4 · Hierophant Crown Fortress",
                maxHp: 58000,
                defenderLabel: "Hierophant citadel guards",
                burnLine: "Ice-Mirror Citadel Bastion roars with golden fire! Fractured frost rafters shower burning embers!",
                arenaBg: `${MQ}/sabotage_frostpeak_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-frostpeak-arena",
                intactImg: `${MQ}/sabotage_base4_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base4_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base4_ruined.webp?v=1`,
                defenderPool: [
                    mk("Ice-Mirror Lancer", "Flank Warden", 11, "tide", 28500, 900, 0.19, ["Prism Spear", "Thrust", "tide-surge", 1.22], ["Crystal Splinter", "Pierce", "tide-surge", 1.44]),
                    mk("Sun-Kiln Frost-Burner", "Citadel Pyro", 14, "flame", 30200, 945, 0.19, ["Brazier Blast", "Burn", "flame-lash", 1.22], ["Steam Detonation", "Smash", "flame-lash", 1.46]),
                    mk("Monolith Pillar Guard", "Citadel Wall", 17, "earth", 32600, 990, 0.2, ["Basalt Mace", "Crush", "earth-quake", 1.24], ["Mountain Fracture", "Smash", "earth-quake", 1.48]),
                    mk("Glacial Veil Executioner", "Elite Killer", 19, "void", 31800, 1040, 0.2, ["Abyssal Edge", "Slash", "void-rift", 1.25], ["Cold Vein Sever", "Pierce", "void-rift", 1.5, 1, true]),
                    mk("Citadel Castellan Mu", "Hierophant Deputy", 20, "crimson", 36500, 1120, 0.21, ["Dragon-Ice Glaive", "Slash", "crimson-slash", 1.26], ["Mirror-Shatter Verdict", "Pierce", "crimson-slash", 1.54, 1, true], 21)
                ]
            },
            rewards: { stones: 45000, qi: 38500, daoEssence: 2 }
        },
        170: {
            type: "conquest",
            locId: "frostpeak", pinName: "Frostpeak Citadel Altar", pinX: 76.0, pinY: 5.9,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            enemies: [
                b("Rime-Scale Wyvern", "Altar Guardian (1/2)", BEASTS.rime_wyvern, "tide", 26800, 820, 0.19, ["Glacial Breath", "Blast", "tide-surge", 1.24], ["Frostwing Dive", "Slash", "tide-surge", 1.48]),
                mk("Frost-Ash Hierophant", "Act II Commander (2/2)", 16, "void", 31500, 890, 0.2, ["Zero-Pulse Palm", "Strike", "void-rift", 1.26], ["Abyssal Ice Matrix", "Pierce", "tide-surge", 1.54, 1, true], 19)
            ],
            objective: "Act II Finale: Shatter the Frostpeak Citadel Altar, finish Act II, and open the eastern road to Azure River City.",
            dialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Come closer to the monastery brazier, disciple. Beneath this frost altar lie stone tablets carved by the Ashen Patriarch himself five centuries ago." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Patriarch Jin carved these ice pillars before turning against the realms?" },
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Long before despair drove him to drain the seals. Now his Frost-Ash Hierophant has loosed a Rime-Scale Wyvern right over our altar to shatter what Jin once swore to guard!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Their frost array falls on this ridge. Strike beside the watchtower lamps when I break their Abyssal Ice Matrix!" }
            ],
            postDialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The northern glacier sings cleanly again! Even the Wyvern yielded once the Hierophant's cold matrix crumbled." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "These captured harbor charts confirm Novice Bo's warning: Crimson Sails are anchoring off Azure River City next." },
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Descend to the Eastern Delta at once and warn Magistrate Shen before Xuanwu's tide turns sour!" }
            ],
            rewards: { stones: 48000, qi: 39000, daoEssence: 4 }
        },
        178: makeInfiltratorMission(178, {
            provId: "azure-river-city",
            provinceName: "Azure River City",
            pinX: 79.5, pinY: 22.5,
            leader: "Magistrate Shen",
            briefNpc: { name: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER },
            briefLine: "A full smuggling cell infiltrated our lower docks: customs scales were rigged, smokeless pier candles replaced, and unlogged anchor lines dropped before dawn. Open the Villagers tab in Azure River City and flush out all three suspects.",
            afterLine: "All three infiltrators are gone from the harbor ledger. Customs scales, pier lanterns, and anchor chains stand clean once more.",
            spies: [
                {
                    id: "inf-az-lu",
                    name: "Cargo Clerk Lu",
                    role: "Harbor Weigher",
                    monkIdx: 12,
                    element: "tide",
                    surgeIdx: 22,
                    greeting: "Careful on the wet planks. Amazing how many heavy crates pass through without weighing once Magistrate Shen turns his back to sign tea taxes.",
                    alibiReply: "Tide tables shift fast in spring. A clerk has to round a few crates up or down, nothing suspicious about red-wax seals.",
                    leaderReply: "Magistrate Shen imagines himself lord of the delta, yet he cannot tell an honest salt barge from a Crimson Sail supply hull.",
                    revealLine: "Oh? Checking beneath my apron weights? Too late!",
                    confession: "You caught the weigher, yet two more pier contacts still signal the outer sandbars!"
                },
                {
                    id: "inf-az-fan",
                    name: "Tallow Chandler Fan",
                    role: "Pier Lamplighter",
                    monkIdx: 18,
                    element: "flame",
                    surgeIdx: 25,
                    greeting: "Evening mist hangs thick over the docks. Funny how Magistrate Shen never questions why green-wick lamps blink twice toward the sea.",
                    alibiReply: "Ordinary tallow and river-wax candles. No, the soot isn't signaling Crimson Sail captains at dusk.",
                    leaderReply: "Magistrate Shen counts every coin in customs houses while our harbor lights blink right over his roof eaves.",
                    revealLine: "Clever eyes! Let's see if you survive crimson lamp-oil!",
                    confession: "Two down, yet Anchor Boy He still holds our iron chain tally along the west slip!"
                },
                {
                    id: "inf-az-he",
                    name: "Anchor Boy He",
                    role: "Mooring Hand",
                    monkIdx: 11,
                    element: "crimson",
                    surgeIdx: 22,
                    greeting: "Keep clear of the slick bollards. Strange Magistrate Shen never inspects who fastens iron chains below low tide.",
                    alibiReply: "Just coiling spare tow-rope before high water. Those iron shackles stuffed inside my burlap coat? Harbor scrap, friend.",
                    leaderReply: "Magistrate Shen thinks thick stone quays protect Azure River City, right up until the moorings snap beneath his feet.",
                    revealLine: "Caught the whole harbor ring?! Not while I hold this sea-hook!",
                    confession: "Three harbor spies purged in a single night! Yet Crimson Sails already moored off Moon-Tide Island!"
                }
            ]
        }),
        182: makeKidnapMission(182, {
            id: "kidnap-az-lian",
            title: "Stolen from Moon-Tide Piers",
            provId: "azure-river-city",
            provinceName: "Azure River City",
            villageX: 79.5, villageY: 22.5,
            leaderObj: { name: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER },
            villagerName: "Shipwright Lian",
            villagerRole: "Sail Maker",
            villagerPortrait: AZ_NPC,
            rescuePinName: "Moon-Tide Island",
            rescueX: 84.4, rescueY: 23.4,
            captorName: "Crimson Sail Raider",
            captorRole: "Dock Kidnapper",
            monkIdx: 18,
            surgeIdx: 25,
            element: "crimson",
            beastGuard: ["Tideclaw Snatcher", BEASTS.crab, "tide"],
            leaderOpen: "Have you walked past the drydock sheds this morning? Shipwright Lian disappeared before dawn mist lifted off the east pier.",
            leaderExplain: "Witnesses spotted an unflagged junk cutting cables and dragging Lian across the channel toward Moon-Tide Island. Crimson Sail pirates need a skilled sail maker to rig weighted iron barges.",
            leaderClosing: "Her stall on the Villagers roster stands silent and grayed out right now. Sail east to Moon-Tide Island, scatter those raiders, and bring Lian safely home!",
            captiveCry: "Watch the barnacles on that pier! They chained me to an empty rudder post until I agree to stitch crimson storm-sails for their fleet!",
            captorTaunt: "Another meddling monk smelling salt water? Shipwright Lian stitches sails for Crimson Sails now, whether your Magistrate likes it or not!",
            rescuedThanks: "Thank the tides you caught up before high water! Two more hours and they would have hauled me clear out past the outer reef.",
            rescuedClue: "Look out along Mist-Reed Shoals when you head back: those raiders kept muttering that their harbor striker set a trap for Broker Song."
        }),
        183: {
            type: "escort",
            title: "Azure River Supply Caravan",
            locId: "azure-river-city",
            pinName: "Central Cedar Bend",
            pinX: 53.8, pinY: 15.2, insideVillage: false,
            npc: { name: "Wagon Broker Song", role: "Salt Caravaner", portrait: AZ_NPC },
            recStr: 2005, recHp: 62128,
            enemies: [],
            objective: "Supply Caravan Escort: Guard the overland salt and seal-charm convoy from Central Cedar Bend southeast to Azure River Gate, intercepting 47 relentless raiders on foot!",
            dialogue: [
                { speaker: "Wagon Broker Song", role: "Salt Caravaner", portrait: AZ_NPC, text: "Overland routes beat the river blockades, or so I prayed! Our wagons rolled out of Central Cedar Bend and forty-seven Ashen corsairs swarmed inland off the ridges." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "That stretches a long way east past the cedar hills straight to Azure River Gate. Stay on dry ridge roads and keep moving." },
                { speaker: "Wagon Broker Song", role: "Salt Caravaner", portrait: AZ_NPC, text: "Over a third of them charge flat out without checking formation! Watch both behind and ahead, cultivator." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Snap the whip, Song. Every corsair steps through me before touching your cargo." }
            ],
            postDialogue: [
                { speaker: "Wagon Broker Song", role: "Salt Caravaner", portrait: AZ_NPC, text: "Azure River Gate opened wide and every single dry-road crate rolled inside safely!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Forty-seven inland corsairs broken along the cedar bend. The docks have their charms and salt." },
                { speaker: "Wagon Broker Song", role: "Salt Caravaner", portrait: AZ_NPC, text: "Keep this lacquered relic case from the lead chest! Few guards alive could outrun forty-seven chargers." }
            ],
            caravanEscort: {
                caravanName: "Salt Supply Caravan",
                destName: "Azure River Gate",
                startX: 53.8, startY: 15.2,
                destX: 79.5, destY: 22.5,
                waypoints: [
                    { x: 53.8, y: 15.2 },
                    { x: 58.8, y: 16.4 },
                    { x: 64.0, y: 17.8 },
                    { x: 69.2, y: 19.2 },
                    { x: 74.4, y: 20.8 },
                    { x: 79.5, y: 22.5 }
                ],
                caravanHp: 2900,
                aggressiveTier: 4,
                speedMult: 1.48,
                sprinterChance: 0.35,
                journeyDurationSec: 152,
                arenaClass: "is-sabotage-azure-river-arena",
                raiders: makeCaravanRaiders(47, {
                    seed: 183,
                    rawHp: 78394,
                    rawAtk: 2598,
                    def: 0.19,
                    caravanDmgBase: 258,
                    prefixes: ["Salt-Iron", "Mist-Reed", "Crimson-Oar", "Tide-Ash", "Cedar-Bend"],
                    roles: ["Corsair", "Sprinter", "Boarder", "Harpoon", "Raider"],
                    elements: ["frost", "crimson", "void", "star"],
                    bossName: "Corsair Captain Luo Zhen",
                    bossTaunt: "You cut down forty-six of my inland crew? My twin blades split that salt wagon on the city road!",
                    bossReply: "Not today, Luo Zhen. The gate bells are already ringing."
                })
            },
            rewards: { stones: 28000, qi: 24000, daoEssence: 2, randomEquip: true }
        },
        184: {
            type: "diplomacy",
            locId: "azure-river-city", pinName: "Azure River City", pinX: 79.5, pinY: 22.5, insideVillage: true,
            npc: { name: "Tea Lady Yin", role: "Harbor Teahouse", portrait: AZ_NPC },
            enemies: [],
            objective: "Listen quietly to dockside gossip at Tea Lady Yin's rail.",
            dialogue: [
                { speaker: "Tea Lady Yin", role: "Harbor Teahouse", portrait: AZ_NPC, text: "Sailors boast too loud over warm plum tea. Two strangers paid double silver last night just to sit facing Magistrate Shen's east quay." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Did you catch where their boat moored after midnight?" },
                { speaker: "Tea Lady Yin", role: "Harbor Teahouse", portrait: AZ_NPC, text: "Right beside Black Tortoise Reef, where the honest fishermen refuse to drop anchor after dark." }
            ],
            postDialogue: []
        },
        188: {
            type: "hunt",
            locId: "azure-river-city",
            pinName: "River Delta Clue",
            pinX: 79.4, pinY: 22.0,
            npc: { name: "Captain Tao", role: "Barge Master", portrait: AZ_NPC },
            objective: "Misdirection Search: Infiltrators scuttled cargo across 3 delta points. Identify the authentic cache!",
            dialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Three shipwreck buoys were moored with matching red flags along the river mouth before dawn." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Let me guess: two are salt barrels stuffed with gravel to send our patrol barges in circles?" },
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Right on target. Check the tide ripples around each buoy and haul up the genuine contraband before the flood washes it toward Xuanwu's reef!" }
            ],
            postDialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "You fished out the true contraband crate cleanly! That Tideclaw Crab nearly chewed clean through our grappling hook." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Look at these iron chains packed inside oiled canvas: heavy harbor anchors forged expressly to rattle a river guardian." }
            ],
            enemies: [
                b("Tideclaw Crab", "Delta Pincer", BEASTS.crab, "tide", 48000, 1420, 0.2, ["Heavy Claw", "Crush", "tide-surge", 1.22], ["Tidal Snap", "Pierce", "tide-surge", 1.45])
            ],
            decoys: [
                { id: "m188-d1", pinName: "River Delta Clue", pinX: 76.5, pinY: 24.2, locId: "azure-river-city", npc: "Waterlogged Barrel", text: "You dredge up the floating barrel... Just spoiled river salt and river weeds. No heretic contraband here!" },
                { id: "m188-d2", pinName: "River Delta Clue", pinX: 83.2, pinY: 19.8, locId: "azure-river-city", npc: "Sunken Keel", text: "You inspect the barnacled keel... Silted over by river mud. The true cargo was taken to another shore!" }
            ]
        },
        192: makeAmbushMission(192, {
            title: "Mist-Reed Shoals Trap",
            locId: "azure-river-city",
            pinName: "Mist-Reed Shoals",
            pinX: 83.2, pinY: 18.6,
            npc: { name: "Broker Song", role: "Pearl Appraiser", portrait: AZ_NPC },
            ambusherName: "Crimson Harbor Striker",
            ambusherRole: "Delta Cutthroat",
            monkIdx: 12,
            surgeIdx: 22,
            element: "tide",
            backupBeast: ["Reed Serpent", BEASTS.serpent, "tide"],
            line1: "Lower your sandals gently in the mud. Somebody dumped black river pearls right at the edge of these reed banks to lure appraisers out at low tide.",
            reply1: "Black pearls from Xuanwu's reef? Why toss wealth into river reeds unless they wanted you standing waist-deep away from the docks?",
            cutoffLine: "Precisely why I asked you to escort me. Wait, look at the ripples parting behind that cypress snag! That is not an ordinary fish fin, it is a...",
            interruptLine: "Sharp eyes, pearl-man, too bad they won't carry back to Magistrate Shen! Cut both of them down before high water!",
            defianceLine: "Keep behind the reed bank, Broker Song! Let this Crimson Striker taste Core Formation Qi!",
            afterLine1: "Whew! My ledger nearly floated downstream when that Reed Serpent lunged out of the cattails!",
            afterReply: "Did the striker carry anything useful on his belt besides salted iron darts?",
            afterLine2: "A copper harbor pass etched with Ferryman Jin's boat number. Somebody on our own docks is ferrying dark cargo straight to Black Tortoise Reef."
        }),
        191: {
            type: "sabotage",
            title: "River-Gate Boom Bastion",
            locId: "azure-river-city",
            pinName: "River-Gate Boom Chain",
            pinX: 77.2, pinY: 19.4, insideVillage: false,
            npc: { name: "Captain Tao", role: "Barge Master", portrait: AZ_NPC },
            recStr: 2345, recHp: 72006,
            enemies: [],
            objective: "Sabotage & Destruction: Smash the River-Gate Boom Bastion blocking delta grain barges, fend off Crimson Sail dock squads flanking both sides, and burn the fort to river ash!",
            dialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Crimson Sail pirates drove iron-capped timber pilings straight across the river mouth and raised their River-Gate Boom Bastion right over our shipping lane!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Those spiked dock stakes and upper lanterns let them winch harbor chains shut anytime a magistrate boat approaches." },
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Every time you shatter their pilings, fresh Crimson Sail crews will scramble onto both walkways to pin you down. Clear both flanks whenever they swarm out!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Hold our tow-barges clear of falling beams. I am burning that boom bastion down to charred driftwood." }
            ],
            postDialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Boom chains snapped clean across the channel! Grain barges are already gliding safely past the smoking pilings!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Wait before sounding the clear horn. Their watch captain kept pearl-colored signaling notes marked for Mist-Reed Shoals." },
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Broker Song went down toward Mist-Reed Shoals an hour ago! Move fast before those remaining harbor cutters spring an ambush there!" }
            ],
            sabotageBase: {
                id: "base5-river-gate-bastion",
                name: "River-Gate Boom Bastion",
                subtitle: "Act III · Base 5 · Crimson Sail Harbor Fort",
                maxHp: 115000,
                defenderLabel: "Crimson Sail dock squads",
                burnLine: "River-Gate Boom Bastion erupts in roaring orange flame! Its timber deck splinters into river steam!",
                arenaBg: `${MQ}/sabotage_azure_river_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-azure-river-arena",
                intactImg: `${MQ}/sabotage_base5_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base5_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base5_ruined.webp?v=1`,
                defenderPool: [
                    mk("Crimson Harbor Pikeman", "Flank Guard", 11, "tide", 92000, 2950, 0.19, ["Tide-Hook Pike", "Thrust", "tide-surge", 1.22], ["Wharf Sweep", "Pierce", "tide-surge", 1.44]),
                    mk("Pitch-Kettle Corsair", "Fire Deckhand", 14, "flame", 96000, 3120, 0.19, ["Tar Torch", "Burn", "flame-lash", 1.22], ["Bilge Blaze", "Burst", "flame-lash", 1.46]),
                    mk("Iron-Piling Warder", "Chain Shield", 15, "earth", 104000, 3260, 0.20, ["Capstan Hammer", "Crush", "earth-quake", 1.24], ["Bollard Slam", "Smash", "earth-quake", 1.48]),
                    mk("Mist-Reed Cutthroat", "Harbor Assassin", 18, "void", 101000, 3380, 0.20, ["Netted Blade", "Slash", "void-rift", 1.24], ["Shoal Ambush", "Pierce", "void-rift", 1.5, 1, true]),
                    mk("Boom Captain Kang", "Harbor Master", 21, "crimson", 114000, 3540, 0.21, ["Chain-Breaker", "Rend", "crimson-slash", 1.26], ["Red Harbor Verdict", "Pierce", "crimson-slash", 1.54, 1, true], 25)
                ]
            },
            rewards: { stones: 75000, qi: 60000, daoEssence: 1 }
        },
        196: makeInfiltratorMission(196, {
            id: "inf-az-jin",
            provId: "azure-river-city",
            provinceName: "Azure River City",
            pinX: 79.5, pinY: 22.5,
            leader: "Magistrate Shen",
            name: "Ferryman Jin",
            role: "Night Rower",
            monkIdx: 18,
            element: "crimson",
            surgeIdx: 25,
            briefNpc: { name: "Captain Tao", role: "Barge Master", portrait: AZ_NPC },
            briefLine: "Someone keeps rowing dark skiffs straight toward Xuanwu's reef after curfew. Spot the new ferryman in the Villagers tab and expose him.",
            greeting: "Care for a quiet crossing? Most passengers never ask why I steer past Magistrate Shen's beacon with my lanterns covered.",
            alibiReply: "Fish bite sweeter in pitch dark. Those iron rods tied under my stern bench? Just extra ballast, friend.",
            leaderReply: "Magistrate Shen sleeps easy behind his painted quays. Wait until the tide pulls his proud piers down around his ankles.",
            revealLine: "Found my ballast rods, eh? Let's settle this on the dock!",
            confession: "Too late for the reef! The iron rods already rattled Xuanwu awake! Wipe me off the wharf if it makes you feel taller!",
            afterLine: "Ferryman Jin is cleared from the harbor roster. Night traffic is back under Captain Tao's eye."
        }),
        200: {
            type: "hunt",
            locId: "azure-river-city", pinName: "Black Tortoise Reef", pinX: 82.0, pinY: 16.4,
            npc: { name: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER },
            enemies: [
                b("Black Tortoise Xuanwu", "Water Seal Guardian", BEASTS.xuanwu, "tide", 64000, 1820, 0.22, ["Mountain-Shell Slam", "Crush", "tide-surge", 1.28], ["Tsunami Coil", "Pierce", "tide-surge", 1.56, 1, true])
            ],
            objective: "Purify the Second Guardian Beast Xuanwu at Black Tortoise Reef.",
            dialogue: [
                { speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Hear the harbor waters churning against the stone pilings? Crimson Sails anchored black iron rods around Black Tortoise Reef while Ferryman Jin held off our patrols." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Same trick they tried on Pixiu beneath the Emberlands caldera. Drive a Guardian Beast mad so the Seal tears itself loose." },
                { speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Every boatman in the Eastern Delta stands behind you. Shatter those cursed rods through honorable combat and calm Xuanwu's waters!" }
            ],
            postDialogue: [
                { speaker: "Xuanwu", role: "Water Seal Guardian", portrait: BEASTS.xuanwu, text: "My shell stills, and the delta tide remembers gentleness once more. Two of Four Guardian Seals now answer your Dao." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Rest peacefully beneath the reef, ancient guardian. Where do the Ashen cells strike next?" },
                { speaker: "Xuanwu", role: "Water Seal Guardian", portrait: BEASTS.xuanwu, text: "Climb next toward Cloudveil Summit, where Zhuque's flames already tremble against sky-anchor smoke." }
            ]
        },
        203: {
            type: "sabotage",
            title: "Delta Seal Bastion",
            locId: "azure-river-city",
            pinName: "Delta Sandbar Spit",
            pinX: 82.6, pinY: 20.4, insideVillage: false,
            npc: { name: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER },
            recStr: 2856, recHp: 86834,
            enemies: [],
            objective: "Sabotage & Destruction: Assault the heavily fortified Delta Seal Bastion across the outer sandbar, crush every Crimson Sail guard squad pouring from its gates, and sink the stronghold!",
            dialogue: [
                { speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Even with Xuanwu calmed, Crimson Sail officers rallied every remnant barge around Delta Seal Bastion out on the eastern sandbar!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If that sandbar fortress holds out, their Admiral can resupply along the estuary before our climb toward Cloudveil Summit." },
                { speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Its stone base sits braced behind spiked timber stakes and cross-fire lanterns. Expect veteran sea captains swarming both flanks the instant you strike!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Watch the outer jetty lights, Magistrate. Today that sandbar fort turns into sunken charcoal." }
            ],
            postDialogue: [
                { speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Look across the water: nothing left on Delta Sandbar Spit except snapped chains and dying embers drifting out with the tide!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Every Crimson Sail supply vault beneath the pier collapsed in that blast. Only Moon-Tide and Cloud-Step Dock Pass remain." },
                { speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Azure River City owes you clear tides for decades to come! Take this delta treasury chest before pushing toward Cloud-Step Dock Pass." }
            ],
            sabotageBase: {
                id: "base5-delta-seal-bastion",
                name: "Delta Seal Bastion",
                subtitle: "Act III · Base 5 · Sandbar Flag-Fortress",
                maxHp: 145000,
                defenderLabel: "Delta Seal garrison",
                burnLine: "Delta Seal Bastion blazes crimson-orange above the reeds! Snapped banners drop into the mud!",
                arenaBg: `${MQ}/sabotage_azure_river_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-azure-river-arena",
                intactImg: `${MQ}/sabotage_base5_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base5_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base5_ruined.webp?v=1`,
                defenderPool: [
                    mk("Sandbar Halberdier", "Bastion Flanker", 12, "tide", 114000, 3550, 0.20, ["Reef Halberd", "Slash", "tide-surge", 1.24], ["Surge Strike", "Pierce", "tide-surge", 1.46]),
                    mk("Delta Fire-Gunner", "Lantern Sapper", 16, "flame", 118000, 3720, 0.20, ["Signal Flare", "Burn", "flame-lash", 1.24], ["Deck Inferno", "Burst", "flame-lash", 1.48]),
                    mk("Piling Breaker", "Gate Shield", 19, "earth", 128000, 3890, 0.21, ["Anchor Maul", "Crush", "earth-quake", 1.25], ["Sandbar Tremor", "Smash", "earth-quake", 1.5]),
                    mk("Sunken-Tide Shadow", "Outer Scout", 22, "void", 125000, 4020, 0.21, ["Eel Dirk", "Pierce", "void-rift", 1.25], ["Mist Cleave", "Slash", "void-rift", 1.52, 1, true]),
                    mk("Quartermaster Luo", "Sandbar Commander", 25, "crimson", 142000, 4240, 0.22, ["Crimson Cleaver", "Rend", "crimson-slash", 1.28], ["Estuary Ruin", "Pierce", "crimson-slash", 1.56, 1, true], 25)
                ]
            },
            rewards: { stones: 96000, qi: 78000, daoEssence: 2 }
        },
        205: {
            type: "conquest",
            locId: "azure-river-city", pinName: "Cloud-Step Dock Pass", pinX: 74.2, pinY: 23.6,
            npc: { name: "Captain Tao", role: "Barge Master", portrait: AZ_NPC },
            enemies: [
                b("Sapphire Trench Wyrm", "Pass Terror (1/2)", BEASTS.sapphire_wyrm, "tide", 58000, 1740, 0.2, ["Trench Coil", "Crush", "tide-surge", 1.24], ["Abyssal Bite", "Pierce", "tide-surge", 1.48, 1, true]),
                mk("Crimson Sail Admiral", "Fleet Master (2/2)", 21, "crimson", 66000, 1890, 0.21, ["Sea-Cleaver", "Slash", "crimson-slash", 1.26], ["Tide-Burn Volley", "Pierce", "flame-lash", 1.52, 1, true])
            ],
            objective: "Arc 11 Finale: Defeat the Crimson Sail Admiral at the Dock Pass to clear the climb to Cloudveil Summit.",
            dialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Their flagship Admiral dragged iron gangplanks across the Cloud-Step stair and pinned a Sapphire Trench Wyrm in the locks!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "He expects to bottle us in the harbor while Ashen acolytes climb ahead to Cloudveil Summit." },
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Tear his Crimson Sail flag off those river gates and open the highland climb!" }
            ],
            postDialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Their Admiral fled downriver without half his rigging! The highland stone path stands completely clear." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keeper Bai waits up in the cold mountain mist. Time to ascend Cloudveil Summit and see what smoke haunts Zhuque." }
            ]
        },
        211: {
            type: "sabotage",
            title: "High Wind Bastion",
            locId: "cloudveil-summit",
            pinName: "West Wind Bell Tower",
            pinX: 52.2, pinY: 19.6, insideVillage: false,
            npc: { name: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC },
            recStr: 3196, recHp: 96712,
            enemies: [],
            objective: "Sabotage & Destruction: Smash the High Wind Bastion perched above Cloudveil's west steps, fight off Ash-Storm belfry guards rushing both flanks, and collapse the tower!",
            dialogue: [
                { speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "While we watched the lower stone stairs, Ashen storm-builders bolted their High Wind Bastion straight onto our west ledge with spiked timber stakes and a stolen bronze warning bell!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They ring false storm signals from that octagon turret so summit patrols chase mist down the wrong gorge." },
                { speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "Thunder-sash cultists pack the upper balcony behind tattered red banners. Clear both flanks whenever they leap down and shatter that stolen watchtower!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stand clear of falling roof tiles, Bellringer He. One ring of their own bell will bring that turret crashing down." }
            ],
            postDialogue: [
                { speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "That stolen bell hit the stone floor in three cracked pieces! Now the west ridge beacons shine across the mist with nothing blocking them!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Their lookout Captain dropped wet hemp measurements matching the belfry rigging inside the courtyard." },
                { speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "Hurry back up toward Keeper Bai's courtyard before those remaining infiltrators slice the inner temple bell cords!" }
            ],
            sabotageBase: {
                id: "base6-high-wind-bastion",
                name: "High Wind Bastion",
                subtitle: "Act III · Base 6 · Cloud-Wind Watch Turret",
                maxHp: 175000,
                defenderLabel: "Ashen belfry garrison",
                burnLine: "High Wind Bastion roars with orange fire! Soot billows out from the fractured bronze bell chamber!",
                arenaBg: `${MQ}/sabotage_cloudveil_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-cloudveil-arena",
                intactImg: `${MQ}/sabotage_base6_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base6_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base6_ruined.webp?v=1`,
                defenderPool: [
                    mk("Wind-Step Halberdier", "Flank Guard", 8, "thunder", 124000, 3950, 0.20, ["Gale Sweep", "Slash", "thunder-arc", 1.24], ["Ridge Tempest", "Pierce", "thunder-arc", 1.46]),
                    mk("Belfry Spark-Bearer", "Lantern Sapper", 16, "flame", 131000, 4120, 0.20, ["Ember Censer", "Burn", "flame-lash", 1.24], ["Eave Firestorm", "Burst", "flame-lash", 1.48]),
                    mk("Granite Stake Warder", "Spire Shield", 19, "earth", 140000, 4280, 0.21, ["Tower Hammer", "Crush", "earth-quake", 1.25], ["Parapet Quake", "Smash", "earth-quake", 1.5]),
                    mk("Mist-Curtain Assassin", "Spire Scout", 22, "void", 136000, 4430, 0.21, ["Cloud Needle", "Pierce", "void-rift", 1.25], ["Gorge Ambush", "Slash", "void-rift", 1.52, 1, true]),
                    mk("Belfry Captain Yan", "Turret Warden", 25, "crimson", 152000, 4650, 0.22, ["Crimson Chime", "Rend", "crimson-slash", 1.28], ["Shattered Spire", "Pierce", "crimson-slash", 1.56, 1, true], 26)
                ]
            },
            rewards: { stones: 112000, qi: 90000, daoEssence: 2 }
        },
        212: makeInfiltratorMission(212, {
            provId: "cloudveil-summit",
            provinceName: "Cloudveil Summit",
            pinX: 54.0, pinY: 24.0,
            leader: "Keeper Bai",
            briefNpc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            briefLine: "Our high bell ropes frayed cleanly from the inside out and a strange oilman swapped our prayer lantern fuel. Open the Villagers tab in Cloudveil Summit and confront both new arrivals.",
            afterLine: "Ropemaker Pan and Lantern Oilman Qi have been removed from Cloudveil Summit. Both lanyards and lanterns hold true.",
            spies: [
                {
                    id: "inf-cv-pan",
                    name: "Ropemaker Pan",
                    role: "Belfry Helper",
                    monkIdx: 8,
                    element: "thunder",
                    surgeIdx: 23,
                    greeting: "Steep wind today. Funny how a single thin notch in a lanyard stays invisible until Keeper Bai leans out to ring the noon chime.",
                    alibiReply: "Mountain sleet rots hemp fast. If my hands smell like sulfur oil, I was only greasing pulley pins.",
                    leaderReply: "Keeper Bai pretends serenity guards this summit. Once the twin bells crack, all his proud pilgrims scatter like startled sparrows.",
                    revealLine: "So you checked the underside of the rope! Try dodging storm qi!",
                    confession: "We sliced the bell cords together, and my lantern partner near the courtyard oil jars holds the sparks!"
                },
                {
                    id: "inf-cv-qi",
                    name: "Lantern Oilman Qi",
                    role: "Oil Carrier",
                    monkIdx: 21,
                    element: "flame",
                    surgeIdx: 26,
                    greeting: "Careful near the terrace braziers. Keeps my heart warm how Keeper Bai never sniffs twice when fresh cedar oil arrives in sealed clay jugs.",
                    alibiReply: "Pure mountain camellia oil, nothing volatile inside. Those red soot specks floating on top? Natural sediment from the climb.",
                    leaderReply: "Keeper Bai counts prayer steps with closed eyes while our pitch jugs climb right beneath his eaves.",
                    revealLine: "You dumped the oil jug?! Burn beside your quiet summit!",
                    confession: "Both summit saboteurs gone at once! You still won't stop the bell-crackers waiting across both ridges!"
                }
            ]
        }),
        215: {
            type: "conquest",
            locId: "cloudveil-summit", pinName: "Cloudveil Twin Bells", pinX: 54.0, pinY: 24.0,
            npc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            timeLimitMinutes: 25,
            objective: "Act III Timed Defense: Defend both Wind & Jade Bell Towers within 25 minutes from Ash-Cult saboteurs.",
            nodes: [
                {
                    id: "m215-west", locId: "cloudveil-summit", pinName: "West Wind Bell Tower", pinX: 52.0, pinY: 19.6,
                    npc: "Bellringer He", portrait: CV_NPC, recStr: 1550, recHp: 46000,
                    dialogue: [
                        { speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "Hurried footsteps echoed up the west stairs! Ashen saboteurs are jamming thunder rods directly under the bronze rim!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep everyone back from the bell frame. I will shatter their Bell-Cracker before the dome fractures!" }
                    ],
                    enemies: [mk("Bell-Cracker", "West Raid", 22, "thunder", 62000, 1920, 0.2, ["Thunder Rod", "Smash", "thunder-arc", 1.24], ["Crack Strike", "Pierce", "thunder-arc", 1.48, 1, true])],
                    postDialogue: [{ speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "West Wind Bell saved without a single crack! Fly east across the mist bridge before they shatter the Jade Bell!" }]
                },
                {
                    id: "m215-east", locId: "cloudveil-summit", pinName: "East Jade Bell Tower", pinX: 58.6, pinY: 20.8,
                    npc: "Guide Chen", portrait: CV_NPC, recStr: 1650, recHp: 48000,
                    dialogue: [
                        { speaker: "Guide Chen", role: "Peak Scout", portrait: CV_NPC, text: "Look above the roof beams! An enraged Thunder Roc is swooping at anyone who tries to touch the East Jade Bell!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Drive the roost back gently. Once this eastern bell rings clean, both towers stabilize together." }
                    ],
                    enemies: [b("Thunder Roc", "East Raid", BEASTS.thunder_roc, "thunder", 68000, 2050, 0.21, ["Storm Pinion", "Slash", "thunder-arc", 1.26], ["Heavenly Bolt", "Pierce", "thunder-arc", 1.5, 1, true])],
                    postDialogue: [{ speaker: "Guide Chen", role: "Peak Scout", portrait: CV_NPC, text: "East Jade Bell stands intact! Return to Keeper Bai in the courtyard." }]
                }
            ],
            finalReport: {
                locId: "cloudveil-summit", pinName: "Cloudveil Summit", pinX: 54.0, pinY: 24.0, insideVillage: true,
                npc: "Keeper Bai", portrait: CV_ELDER,
                dialogue: [
                    { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Listen across the mist valleys: both bronze bells toll in pure harmony once more! You moved faster than mountain lightning." },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Their saboteurs still left scorched feathers along the eastern railing. Something high above the spire is stirring Zhuque." },
                    { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Keep your ears open around the upper courtyard. Not every pilgrim visiting our summit bows to the shrine." }
                ]
            }
        },
        218: makeKidnapMission(218, {
            id: "kidnap-cv-xu",
            title: "Artist Vanished Above the Mist",
            provId: "cloudveil-summit",
            provinceName: "Cloudveil Summit",
            villageX: 54.0, villageY: 24.0,
            leaderObj: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            villagerName: "Painter Xu",
            villagerRole: "Cloud Artist",
            villagerPortrait: CV_NPC,
            rescuePinName: "East Jade Bell Tower",
            rescueX: 58.6, rescueY: 21.0,
            captorName: "Sky-Veil Abductor",
            captorRole: "Summit Kidnapper",
            monkIdx: 21,
            surgeIdx: 23,
            element: "thunder",
            beastGuard: ["Spire Eagle", BEASTS.eagle, "thunder"],
            leaderOpen: "I am relieved you climbed back into the courtyard. Painter Xu went to wash brushes by the morning basin and never came back inside.",
            leaderExplain: "Spilled pine-soot ink stains the steps heading toward East Jade Bell Tower. Ashen kidnappers grabbed Xu because his brushwork can trace invisible Qi ley-lines right off the mountain clouds.",
            leaderClosing: "As you can see on the Villagers roster, Painter Xu is grayed out and missing. Climb to East Jade Bell Tower and pull him clear of those abductors!",
            captiveCry: "Up under the belfry rafters! They snapped my inkstone and swore they would toss me into the gorge unless I sketch Zhuque's perch map!",
            captorTaunt: "A Shrine Steward's lapdog climbing all this stone? Step past that arch and my Spire Eagle will drop both you and your painter into the clouds!",
            rescuedThanks: "I thought my sketching hand was done for when that storm eagle pinned my coat! You arrived right as they ran out of patience.",
            rescuedClue: "Watch Bellringer He's post out on Peak Cloud Overlook next: the abductor bragged about a Storm-Cloak Assassin lying in wait along the south rail."
        }),
        220: {
            type: "investigation",
            locId: "cloudveil-summit", pinName: "Upper Stairway Shrine", pinX: 55.4, pinY: 22.6, insideVillage: false,
            npc: { name: "Painter Xu", role: "Cloud Artist", portrait: CV_NPC },
            enemies: [],
            objective: "Examine the faint ash brushstrokes painted beneath the summit prayer lanterns.",
            dialogue: [
                { speaker: "Painter Xu", role: "Cloud Artist", portrait: CV_NPC, text: "Nobody painted these golden clouds with plain pine soot. Notice how the ink flickers red whenever Zhuque cries overhead." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "It's a sky-anchor sigil! Someone on the summit has been marking pilgrims' incense trails." },
                { speaker: "Painter Xu", role: "Cloud Artist", portrait: CV_NPC, text: "I'll scrape the lantern glass clean before dusk. Keep an eye on any new pilgrims selling scented sticks." }
            ],
            postDialogue: []
        },
        222: {
            type: "hunt",
            locId: "cloudveil-summit",
            pinName: "Misty Spire Clue",
            pinX: 55.0, pinY: 21.0,
            npc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            objective: "Misdirection Search: Three prayer stations were disturbed by Ashen acolytes. Find where their ritual scroll is hidden!",
            dialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Three spire shrines ring the upper peak with fresh chalk circles carved beneath the incense pedestals." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They must have hidden their main sky-anchor scroll under only one pedestal while leaving bait at the others." },
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Search carefully along the mist terraces and reclaim that ritual scroll before storm clouds gather!" }
            ],
            postDialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "The ritual scroll is safely in our hands, and that rampaging Galehorn Ram has been driven down the cliff!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Their sky-anchor chart points straight toward Zhuque's Sky Perch. Only one hidden incense-seller inside the courtyard could have passed these ink measurements." }
            ],
            enemies: [
                b("Galehorn Ram", "Spire Ram", BEASTS.ram, "thunder", 72000, 2150, 0.21, ["Gale Charge", "Smash", "thunder-arc", 1.24], ["Thunder Crest", "Pierce", "thunder-arc", 1.48])
            ],
            decoys: [
                { id: "m222-d1", pinName: "Misty Spire Clue", pinX: 52.8, pinY: 23.5, locId: "cloudveil-summit", npc: "Weathered Prayer Flags", text: "You untangle the wind-blown prayer flags... Only faded scripture and cold mist. No Ashen tracking marks here!" },
                { id: "m222-d2", pinName: "Misty Spire Clue", pinX: 57.0, pinY: 22.0, locId: "cloudveil-summit", npc: "Cracked Wind Bell", text: "You check the silent bronze bell... An empty hollow shell. Seek out the remaining marker!" }
            ]
        },
        229: makeInfiltratorMission(229, {
            id: "inf-cv-shen",
            provId: "cloudveil-summit",
            provinceName: "Cloudveil Summit",
            pinX: 54.0, pinY: 24.0,
            leader: "Keeper Bai",
            name: "Incense Seller Shen",
            role: "Pilgrim",
            monkIdx: 21,
            element: "flame",
            surgeIdx: 26,
            briefNpc: { name: "Mason Wei", role: "Stair Keeper", portrait: CV_NPC },
            briefLine: "A pilgrim selling red incense arrived unannounced and keeps asking about Keeper Bai's private altar key. Check the Villagers tab and expose him.",
            greeting: "Peace to your climb, traveler. Would you buy a stick of bitter ember incense? Keeper Bai prefers mild cedar, which makes his shrine awfully dull.",
            alibiReply: "Every temple sells red prayer sticks during festivals. Why does it bother you that mine burn purple when smoke hits the eaves?",
            leaderReply: "Keeper Bai bows to clouds and calls it wisdom. Wait till Heavenly Capital opens its gate and he learns how small his ridge really is.",
            revealLine: "Bitter smoke doesn't forgive curious monks!",
            confession: "The signal stick already lit the spire! Even without me, Heavenly Capital's outer court crawls with our scribes!",
            afterLine: "Incense Seller Shen is removed from the summit courtyard. Clean pine smoke rises again."
        }),
        232: makeAmbushMission(232, {
            title: "Cloud Overlook Ambush",
            locId: "cloudveil-summit",
            pinName: "Peak Cloud Overlook",
            pinX: 57.8, pinY: 24.4,
            npc: { name: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC },
            ambusherName: "Storm-Cloak Assassin",
            ambusherRole: "Summit Ambusher",
            monkIdx: 8,
            surgeIdx: 23,
            element: "thunder",
            backupBeast: ["Galehorn Ridgebeast", BEASTS.ram, "thunder"],
            line1: "Grab the parapet stone if another crosswind surges up from the canyon. Did you hear bronze clinking near the cloud line a moment ago?",
            reply1: "Not a bell chime... it sounded like steel chain hooks catching against wet granite below the overlook.",
            cutoffLine: "Check below that prayer flag pole beside the cliff edge! Somebody bolted black thunder-spikes straight into the stone rail so that when...",
            interruptLine: "Nobody climbs past Peak Cloud Overlook alive! Step off that rail or let my Storm-Cloak split you in half!",
            defianceLine: "Stay clear of the drop, Bellringer He! Watch how quickly thunder bends to true Core Formation Qi!",
            afterLine1: "By the summit pines, he came up straight out of the cloud bank with a horned ridgebeast right beside him!",
            afterReply: "You held the stone rail without slipping, Bellringer He. Did he leave anything on the rope hooks?",
            afterLine2: "A crimson feather talisman aimed straight at Zhuque's nest! Hurry toward the Horizon Wind Bastion before their final watch-captain closes the sky-cage!"
        }),
        233: {
            type: "sabotage",
            title: "Horizon Wind Bastion",
            locId: "cloudveil-summit",
            pinName: "South Cloud Stairs",
            pinX: 52.8, pinY: 25.4, insideVillage: false,
            npc: { name: "Guide Chen", role: "Peak Scout", portrait: CV_NPC },
            recStr: 4132, recHp: 123904,
            enemies: [],
            objective: "Sabotage & Destruction: Demolish the fortified Horizon Wind Bastion guarding the approach to Zhuque's Perch, defeat every elite Ash-Cloud squad storming both flanks, and level the bastion!",
            dialogue: [
                { speaker: "Guide Chen", role: "Peak Scout", portrait: CV_NPC, text: "Every retreating cultist across Cloudveil Summit locked shields inside their Horizon Wind Bastion right along South Cloud Stairs!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If that south stone turret stays upright, its thunder-chimes can jam the resonance bells around Zhuque Sky Perch mid-purification." },
                { speaker: "Guide Chen", role: "Peak Scout", portrait: CV_NPC, text: "Watch both stone stairways closely! Veteran Ashen captains hold the inner bell balcony and will charge out the second your palm hits the base!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep pilgrims clear of the cliff drop, Guide Chen. Let us reduce their highest watchtower on Cloudveil to cold soot." }
            ],
            postDialogue: [
                { speaker: "Guide Chen", role: "Peak Scout", portrait: CV_NPC, text: "The entire south balcony folded inward into broken timber and stone! Nothing blocks the final climb up to Zhuque Sky Perch now!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Silence settles back over South Cloud Stairs at last. Keeper Bai will want word before we ascend to soothe Zhuque." },
                { speaker: "Guide Chen", role: "Peak Scout", portrait: CV_NPC, text: "Move cleanly up the golden mist steps! The Flame Seal Guardian waits right beyond the feather ridge." }
            ],
            sabotageBase: {
                id: "base6-horizon-wind-bastion",
                name: "Horizon Wind Bastion",
                subtitle: "Act III · Base 6 · Peak Ashen Citadel",
                maxHp: 225000,
                defenderLabel: "Ashen summit elders",
                burnLine: "Horizon Wind Bastion ignites into howling flame! Its twin tiled roofs splinter down South Cloud Stairs!",
                arenaBg: `${MQ}/sabotage_cloudveil_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-cloudveil-arena",
                intactImg: `${MQ}/sabotage_base6_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base6_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base6_ruined.webp?v=1`,
                defenderPool: [
                    mk("Horizon Gale Lancer", "Bastion Flanker", 11, "thunder", 160000, 5050, 0.21, ["Sky-Wind Thrust", "Pierce", "thunder-arc", 1.25], ["Cloudpiercer Lance", "Burst", "thunder-arc", 1.48]),
                    mk("Zhuque-Bane Arsonist", "Lantern Master", 18, "flame", 166000, 5260, 0.21, ["Oil-Gourd Flame", "Burn", "flame-lash", 1.25], ["Spire Fireball", "Burst", "flame-lash", 1.5]),
                    mk("Bell-Iron Colossus", "Stair Guardian", 19, "earth", 178000, 5480, 0.22, ["Bell-Beam Slam", "Crush", "earth-quake", 1.26], ["Mountain Fracture", "Smash", "earth-quake", 1.52]),
                    mk("White-Mist Veilblade", "Peak Assassin", 22, "void", 174000, 5680, 0.22, ["Mist-Thread Slice", "Slash", "void-rift", 1.26], ["Void Step", "Pierce", "void-rift", 1.54, 1, true]),
                    mk("Warden Shen-Hai", "Horizon Commander", 25, "crimson", 196000, 5950, 0.23, ["Ashen Bell Verdict", "Rend", "crimson-slash", 1.28], ["Horizon Collapse", "Pierce", "crimson-slash", 1.58, 1, true], 26)
                ]
            },
            rewards: { stones: 150000, qi: 122000, daoEssence: 2 }
        },
        235: {
            type: "hunt",
            locId: "cloudveil-summit", pinName: "Zhuque Sky Perch", pinX: 56.2, pinY: 19.2,
            npc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            enemies: [
                b("Vermilion Bird Zhuque", "Flame Seal Guardian", BEASTS.zhuque, "flame", 82000, 2400, 0.22, ["Crimson Sun Wing", "Burn", "flame-lash", 1.3], ["Rebirth Solar Flare", "Pierce", "star-burst", 1.58, 1, true])
            ],
            objective: "Endure and purify the Vermilion Bird Zhuque at the Summit Sky Perch.",
            dialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Look up through the golden mist above the spire: Zhuque's wings lash against invisible crimson threads spun from bitter incense." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If I step directly onto the perch, Zhuque will mistake my aura for another Ashen cage-keeper." },
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Hold steady through the solar flare! Prove your Core Formation Dao cleanly and burn those sky-anchor chains off the Flame Guardian!" }
            ],
            postDialogue: [
                { speaker: "Zhuque", role: "Flame Seal Guardian", portrait: BEASTS.zhuque, text: "My feathers breathe clean sky air again... Your gentle flame carries no greedy siphon, young cultivator." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Three Guardian Seals stand purified now. Speak plainly, Zhuque: what tore Elder Zhou and the Ashen Patriarch apart?" },
                { speaker: "Zhuque", role: "Flame Seal Guardian", portrait: BEASTS.zhuque, text: "Long ago Elder Zhou and Patriarch Jin knelt together beneath Heavenly Capital's star eaves before Heaven's Wall. Jin chose ash to shatter stagnation; Zhou chose patience. Meet me again above the Azure Jade Dragon." }
            ]
        },
        240: {
            type: "conquest",
            locId: "cloudveil-summit", pinName: "Cloudveil Imperial Pass", pinX: 59.0, pinY: 24.8,
            npc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            enemies: [
                b("Sunflare Phoenix", "Imperial Escort (1/2)", BEASTS.sunflare_phoenix, "flame", 84000, 2450, 0.21, ["Solar Gale", "Burn", "flame-lash", 1.28], ["Radiant Talon", "Pierce", "star-burst", 1.52, 1, true]),
                mk("Sky-Siphon Envoy", "Act III Commander (2/2)", 23, "void", 94000, 2600, 0.22, ["Cloud-Sever Palm", "Strike", "void-rift", 1.3], ["Ashen Storm Decree", "Pierce", "star-ring", 1.6, 1, true], 25)
            ],
            objective: "Act III Finale: Break the Imperial Pass blockade to complete Act III and unlock Heavenly Capital.",
            dialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "The Sky-Siphon Envoy slammed iron gates across Cloudveil Imperial Pass and caged a Sunflare Phoenix to guard the stairs down to Heavenly Capital!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Every region's commander tries to cut off the next province right when we uncover another piece of the Patriarch's plan." },
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "You carry Earth, Water, and Flame's harmony inside your Dao. Shatter their Imperial Pass blockade and march on toward Heavenly Capital!" }
            ],
            postDialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "The golden clouds part across the high valley! Not even the Envoy's Ashen Storm Decree could dim your Core Formation light." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Only Heavenly Capital and the Azure Jade Dragon remain before the Ashen Sanctum itself. Chancellor Yu will want these stolen imperial pass tokens immediately." }
            ],
            rewards: { stones: 165000, qi: 135000, daoEssence: 6 }
        },
        252: makeInfiltratorMission(252, {
            provId: "heavenly-capital",
            provinceName: "Heavenly Capital",
            pinX: 84.5, pinY: 34.1,
            leader: "Chancellor Yu",
            briefNpc: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            briefLine: "An entire imperial sleeper trio breached our outer courtyard: forged wax seals inside my decree drawer, duplicate seal couriers by the archive wing, and an unlogged usher greeting visitors at dusk. Check the Villagers tab in Heavenly Capital and unmask all three spies.",
            afterLine: "Ink Grinder He, Seal Runner Tao, and Gate Usher Meng have all been struck from the capital roster. Court seals stand secure.",
            spies: [
                {
                    id: "inf-hc-he",
                    name: "Ink Grinder He",
                    role: "Court Helper",
                    monkIdx: 25,
                    element: "star",
                    surgeIdx: 18,
                    greeting: "Lower your tone beside the marble rail. Funny how quickly Chancellor Yu signs decrees when someone dusts his inkstone with pale ash.",
                    alibiReply: "I only grind pine lampblack for the scribes. That silver seal-mold beneath my sleeve? Just an old family paperweight.",
                    leaderReply: "Chancellor Yu writes tall chronicles while ignoring the hand grinding his very ink. Even imperial wax bends when warmed properly.",
                    revealLine: "Step back from the ink table, outsider! You won't leave the courtyard!",
                    confession: "So you uncovered the mold! Good luck finding the other two wearing court silk right beside your marble steps!"
                },
                {
                    id: "inf-hc-tao",
                    name: "Seal Runner Tao",
                    role: "Dispatch Clerk",
                    monkIdx: 26,
                    element: "void",
                    surgeIdx: 25,
                    greeting: "Swift dispatches, clean boots. Amazing how Chancellor Yu trusts every stamped folio handed across his desk after sunset.",
                    alibiReply: "I only carry dried decree ribbons between halls. Why do I keep two spare jade stamps? Backup tooling from the stationery steward.",
                    leaderReply: "Chancellor Yu bows so deeply toward star terraces that he never notices forged decrees sliding past his elbow.",
                    revealLine: "You compared the chop margins?! Face Spirit Severing steel!",
                    confession: "Two spies purged inside Heavenly Capital, yet Gate Usher Meng still holds the courtyard passes!"
                },
                {
                    id: "inf-hc-meng",
                    name: "Gate Usher Meng",
                    role: "Terrace Guide",
                    monkIdx: 9,
                    element: "crimson",
                    surgeIdx: 26,
                    greeting: "Welcome past the white arches. Nobody questions a polite court usher asking which terrace Astral Sentinels desert after midnight.",
                    alibiReply: "Guiding pilgrims between shrines takes careful notes. These dark chalk sketches on my palm? Merely palace tile patterns.",
                    leaderReply: "Chancellor Yu imagines gilded arches deter heresy, right up until his own ushers hold open the outer brass doors.",
                    revealLine: "Unmasked every single sleeper cell?! Then fall beneath the arch!",
                    confession: "The whole capital cell shattered... Yet the Patriarch's convergence ciphers still slumber in the suburbs!"
                }
            ]
        }),
        265: {
            type: "hunt",
            locId: "heavenly-capital",
            pinName: "Imperial Vault Clue",
            pinX: 64.8, pinY: 27.2,
            npc: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            objective: "Misdirection Search: Infiltrators planted 3 identical archive markers in the capital suburbs. Discover the genuine cipher!",
            dialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Court heretics stamped my own imperial wax seal onto three suburban archive markers outside the city wall." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "A classic shell game to tire the Golden Gate patrol before nightfall. Where does the real Ashen cipher rest?" },
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Check each seal carefully with your Spirit Severing senses, and shatter whatever Astral Sentinel stands watch over the real vault!" }
            ],
            postDialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "You pierced their counterfeit seals cleanly! The genuine cipher parchment is safe inside our court vaults." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "This cipher lists synchronization times across Emberlands, Azure River, and Cloudveil simultaneously. Something massive is about to trigger!" }
            ],
            enemies: [
                b("Astral Sentinel", "Vault Sentinel", BEASTS.sentinel, "star", 125000, 3100, 0.22, ["Astral Halberd", "Slash", "star-burst", 1.26], ["Cosmic Wrath", "Pierce", "star-ring", 1.52])
            ],
            decoys: [
                { id: "m265-d1", pinName: "Imperial Vault Clue", pinX: 62.0, pinY: 28.5, locId: "heavenly-capital", npc: "Dusty Scroll Cabinet", text: "You unroll the yellowed parchment... Old court tax records from two dynasties ago. Nothing on the Patriarch's siphon array!" },
                { id: "m265-d2", pinName: "Imperial Vault Clue", pinX: 67.5, pinY: 26.2, locId: "heavenly-capital", npc: "Sealed Jade Urn", text: "You break the wax seal... Just incense ashes and dried lotus petals. The real imperial record is elsewhere!" }
            ]
        },
        268: {
            type: "sabotage",
            title: "Heavenly Gate Bastion",
            locId: "heavenly-capital",
            pinName: "Outer Marble Gatehouse",
            pinX: 79.8, pinY: 34.6, insideVillage: false,
            npc: { name: "Guard Captain Zhao", role: "Golden Gate", portrait: HC_NPC },
            recStr: 6520, recHp: 174174,
            enemies: [],
            objective: "Sabotage & Destruction: Smash the fortified Heavenly Gate Bastion erected inside Outer Marble Gatehouse, cut down every Imperial Ashen squad flanking its tiers, and level the watchtower!",
            dialogue: [
                { speaker: "Guard Captain Zhao", role: "Golden Gate", portrait: HC_NPC, text: "Ashen heretics seized Outer Marble Gatehouse overnight and raised a three-tiered stone watch-bastion right across the western courtyard!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "If those spiked marble parapets stay intact, their wardens can seal off Heavenly Capital's relief road before the outer siphons trigger." },
                { speaker: "Guard Captain Zhao", role: "Golden Gate", portrait: HC_NPC, text: "Guard both marble staircases when you strike! Spirit Severing zealots pack all three pagoda galleries and pour out the moment the plinth shakes!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep your gate patrol behind the outer columns, Captain Zhao. I will crack their pagoda stone down to the plaza floor." }
            ],
            postDialogue: [
                { speaker: "Guard Captain Zhao", role: "Golden Gate", portrait: HC_NPC, text: "All three octagonal tiers caved inward into cold marble rubble! Outer Marble Gatehouse breathes freely under Heavenly Capital banners again!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Notice the bronze braziers inside that wreckage: every one matches the Patriarch's convergence cipher markings. Chancellor Yu needs this report right away." },
                { speaker: "Guard Captain Zhao", role: "Golden Gate", portrait: HC_NPC, text: "Take our fastest courier seal to the inner court! Those heretics will think twice before erecting another turret on imperial flagstones!" }
            ],
            sabotageBase: {
                id: "base7-heavenly-gate-bastion",
                name: "Heavenly Gate Bastion",
                subtitle: "Act IV · Base 7 · Outer Marble Stronghold",
                maxHp: 285000,
                defenderLabel: "Imperial Ashen garrison",
                burnLine: "Heavenly Gate Bastion erupts in roaring orange flame! Cracked marble beams topple across Outer Marble Gatehouse!",
                arenaBg: `${MQ}/sabotage_heavenly_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-heavenly-arena",
                intactImg: `${MQ}/sabotage_base7_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base7_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base7_ruined.webp?v=1`,
                defenderPool: [
                    mk("Imperial Ash Halberdier", "Gatehouse Flanker", 9, "star", 112000, 2980, 0.22, ["Marble Halberd", "Pierce", "star-burst", 1.26], ["Star-Gate Thrust", "Burst", "star-ring", 1.5]),
                    mk("Marble-Cracker Enforcer", "Plinth Defender", 13, "earth", 118000, 3120, 0.22, ["Spiked Plinth Blow", "Crush", "earth-quake", 1.26], ["Imperial Shatter", "Smash", "earth-quake", 1.52]),
                    mk("Crimson Seal Pyroclast", "Brazier Keeper", 18, "flame", 122000, 3260, 0.22, ["Bronze Brazier Jet", "Burn", "flame-lash", 1.28], ["Courtyard Conflagration", "Burst", "flame-lash", 1.54]),
                    mk("Court Shadow Stalker", "Gallery Blade", 25, "void", 126000, 3400, 0.23, ["Archway Shadow", "Slash", "void-rift", 1.28], ["Silent Eave Cut", "Pierce", "void-rift", 1.56, 1, true]),
                    mk("Warden General Gao", "Bastion Captain", 26, "crimson", 136000, 3550, 0.23, ["Capital Ash Verdict", "Rend", "crimson-slash", 1.3], ["Octagon Collapse", "Pierce", "crimson-slash", 1.6, 1, true], 18)
                ]
            },
            rewards: { stones: 215000, qi: 175000, daoEssence: 2 }
        },
        275: makeKidnapMission(275, {
            id: "kidnap-hc-ling",
            title: "Missing Astrologer of Cloud Terrace",
            provId: "heavenly-capital",
            provinceName: "Heavenly Capital",
            villageX: 84.5, villageY: 34.1,
            leaderObj: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            villagerName: "Astrologer Ling",
            villagerRole: "Cloud Terrace",
            villagerPortrait: HC_NPC,
            rescuePinName: "Golden Lantern Bridge",
            rescueX: 81.2, rescueY: 35.2,
            captorName: "Imperial Shadow Warden",
            captorRole: "Palace Abductor",
            monkIdx: 25,
            surgeIdx: 26,
            element: "star",
            beastGuard: ["Astral Warden Construct", BEASTS.sentinel, "star"],
            leaderOpen: "Thank heaven you entered the marble hall. Astrologer Ling vanished straight off Cloud Terrace during the star-alignment watch!",
            leaderExplain: "Her dropped brass astrolabe was discovered dangling over Golden Lantern Bridge. Ashen agents abducted Ling because only she can compute the exact hour all Three outer Seal Siphons align.",
            leaderClosing: "As you see in the Villagers list, her seat stands grayed out and silent. Cross to Golden Lantern Bridge at once and wrest Ling away from the Shadow Warden!",
            captiveCry: "Don't trust the shadows beneath the bridge arches! They bound my wrists in star-iron wire to force me to chart the three-province convergence!",
            captorTaunt: "A wandering cultivator barging onto Golden Lantern Bridge? My Astral Construct will grind your bones before you free a single court star-gazer!",
            rescuedThanks: "What a relief seeing your lantern light clear the span! Five more minutes and those wardens would have dragged me down the river stair!",
            rescuedClue: "Look sharp around Astral Star Courtyard next: I overheard the Shadow Warden mention an executioner waiting beside Archivist Mo's star pedestals!"
        }),
        280: {
            type: "conquest",
            locId: "heavenly-capital", pinName: "Seal Siphon Convergence", pinX: 84.5, pinY: 34.1,
            npc: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            timeLimitMinutes: 30,
            objective: "Major Capital Event: Destroy all 3 active Ashen Seal Siphons around Heavenly Capital within 30 minutes!",
            nodes: [
                {
                    id: "m280-west", locId: "heavenly-capital", pinName: "West Gate Siphon", pinX: 80.5, pinY: 33.8,
                    npc: "Chancellor Yu", portrait: HC_ELDER, recStr: 3400, recHp: 82000,
                    dialogue: [
                        { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "An inverted obsidian spike just punched out beside the West Gate wall while a Cinderhorn Ram charges every guard approaching!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep the gatehouse sealed, Chancellor Yu. I will smash this western spike first!" }
                    ],
                    enemies: [b("Cinderhorn Ram", "West Siphon", BEASTS.cinderhorn_ram, "flame", 155000, 3600, 0.22, ["Caldera Horn", "Smash", "flame-lash", 1.28], ["Lava Quake", "Pierce", "earth-quake", 1.5, 1, true])],
                    postDialogue: [{ speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "West Gate Siphon shattered! Hurry to the Imperial Quay next!" }]
                },
                {
                    id: "m280-east", locId: "heavenly-capital", pinName: "Imperial Quay Siphon", pinX: 87.2, pinY: 33.2,
                    npc: "Archivist Mo", portrait: HC_NPC, recStr: 3600, recHp: 86000,
                    dialogue: [
                        { speaker: "Archivist Mo", role: "Celestial Records", portrait: HC_NPC, text: "Abyssal heretics chained a copper vortex into the eastern canal beneath Heavenly Capital, summoning a Coral-Fang Leviathan!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stay behind the quay parapet. Watch me snap this vortex clean in two!" }
                    ],
                    enemies: [b("Coral-Fang Leviathan", "Canal Siphon", BEASTS.coral_leviathan, "tide", 168000, 3800, 0.23, ["Reef Bite", "Crush", "tide-surge", 1.3], ["Whirlpool Fang", "Pierce", "tide-surge", 1.54, 1, true])],
                    postDialogue: [{ speaker: "Archivist Mo", role: "Celestial Records", portrait: HC_NPC, text: "Canal tide stabilized! Only the Upper Spire Siphon remains above the star terrace!" }]
                },
                {
                    id: "m280-sky", locId: "heavenly-capital", pinName: "Upper Spire Siphon", pinX: 83.2, pinY: 31.4,
                    npc: "Chancellor Yu", portrait: HC_ELDER, recStr: 3800, recHp: 90000,
                    dialogue: [
                        { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "A Convergence Archon planted his star spear directly beside the Imperial Spire! One more minute and the sky seal splits!" },
                        { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "This third siphon ends right here above Heavenly Capital!" }
                    ],
                    enemies: [mk("Convergence Archon", "Siphon Lead", 25, "star", 180000, 4050, 0.24, ["Ashen Star", "Cast", "star-burst", 1.32], ["Rift Judgment", "Pierce", "void-rift", 1.6, 1, true], 26)],
                    postDialogue: [{ speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "All three capital siphons collapsed together! Report back to the main hall immediately." }]
                }
            ],
            finalReport: {
                locId: "heavenly-capital", pinName: "Heavenly Capital", pinX: 84.5, pinY: 34.1, insideVillage: true,
                npc: "Chancellor Yu", portrait: HC_ELDER,
                dialogue: [
                    { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Reports just echoed up the courier bell from all three corners of the continent: every Seal Siphon shattered inside half an hour!" },
                    { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The Three outer Seals are breathing freely, yet the Patriarch's own capital cells are still maneuvering around the upper star terraces." },
                    { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Stand guard beside our astronomers. The Patriarch still holds the deepest Sanctum key, and he knows your footsteps now." }
                ]
            }
        },
        295: makeAmbushMission(295, {
            title: "Betrayal in Star Courtyard",
            locId: "heavenly-capital",
            pinName: "Astral Star Courtyard",
            pinX: 82.8, pinY: 32.6,
            npc: { name: "Archivist Mo", role: "Celestial Records", portrait: HC_NPC },
            ambusherName: "Imperial Shadow Executioner",
            ambusherRole: "Palace Assassin",
            monkIdx: 26,
            surgeIdx: 18,
            element: "void",
            backupBeast: ["Terrace Lion", BEASTS.celestial_lion, "star"],
            line1: "Lower your voice between the star pedestals. These marble constellations match the exact star alignments Astrologer Ling warned us about.",
            reply1: "Why were those outer brass rings rotated half a palm counter-clockwise before dawn?",
            cutoffLine: "Someone loosened the anchor pins to tilt the courtyard array toward Ashen Sanctum. Look behind that jade dragon pillar right now, because that shadow is...",
            interruptLine: "Observing far too much for a country cultivator! Stand still while my Shadow Executioner's blade silences both archives!",
            defianceLine: "Keep behind the marble plinth, Archivist Mo! An Executioner lurking behind pillars cannot stand against Spirit Severing Dao!",
            afterLine1: "By the star terraces, even a Terrace Lion answered his whistle until your strike shattered the sigil!",
            afterReply: "Are you hurt, Archivist? Did he reach any of the original Four-Seal tablets?",
            afterLine2: "All tablets remain untouched! Look though: he wore one of Lantern Painter Su's gilded shadow-pins beneath his lapel. There is still one last spy hiding inside our capital!"
        }),
        308: makeInfiltratorMission(308, {
            id: "inf-hc-su",
            provId: "heavenly-capital",
            provinceName: "Heavenly Capital",
            pinX: 84.5, pinY: 34.1,
            leader: "Chancellor Yu",
            name: "Lantern Painter Su",
            role: "Artisan",
            monkIdx: 26,
            element: "void",
            surgeIdx: 17,
            briefNpc: { name: "Guard Captain Zhao", role: "Golden Gate", portrait: HC_NPC },
            briefLine: "Every golden courtyard lantern casts an angled shadow shaped like an Ashen glyph. Open the Villagers tab in Heavenly Capital and unmask the new lantern painter.",
            greeting: "Stand back from the wet lacquer. Curious how Chancellor Yu praises the glow without ever reading the shadow painted inside the shade.",
            alibiReply: "Every artist signs their brushwork softly. If my brush lines spell something old and crooked, perhaps your eyes are simply tired.",
            leaderReply: "Chancellor Yu thinks gilded tiles keep Heaven's capital pure. Wait until those palace lanterns turn crimson across every terrace.",
            revealLine: "Sharp eyes! Watch how quickly paper lanterns turn to ash!",
            confession: "The last spy inside the Northern Realm falls, yet the Patriarch already awaits you beyond the mist! Clear my stall if it brings you peace!",
            afterLine: "Lantern Painter Su is gone from Heavenly Capital. Every terrace lantern glows clean gold again."
        }),
        315: {
            type: "hunt",
            locId: "heavenly-capital",
            pinName: "Star Stone Fragment",
            pinX: 61.8, pinY: 34.0,
            npc: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            objective: "Misdirection Search: Three crater stones fell during the tribulation storm. Find the authentic fragment humming with celestial Qi!",
            dialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Three impact craters mirror each other across the outer western terrace after last night's star fall." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Did all three drop sky-jade, or did a World-Eater Wyrm nest near the true fragment?" },
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Two craters hold ordinary fused basalt. Channel your spiritual senses across each marker to claim the true celestial stone!" }
            ],
            postDialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "The celestial resonance inside that stone is unmistakable! Our courtyard scribes can purify half a dozen barrier runes with it." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Even Elder Zhou felt that vibration all the way up on Dragon Cloud Terrace. The Fourth Guardian awaits us next." }
            ],
            enemies: [
                b("World-Eater Wyrm", "Crater Wyrm", BEASTS.world_eater_wyrm, "void", 195000, 4400, 0.23, ["Void Jaw", "Bite", "void-rift", 1.28], ["Star Swarm", "Pierce", "star-burst", 1.54])
            ],
            decoys: [
                { id: "m315-d1", pinName: "Star Stone Fragment", pinX: 58.5, pinY: 33.2, locId: "heavenly-capital", npc: "Obsidian Crag", text: "You channel your spiritual Qi into the black rock... No astral resonance responds. Just ordinary volcanic basalt!" },
                { id: "m315-d2", pinName: "Star Stone Fragment", pinX: 65.2, pinY: 34.8, locId: "heavenly-capital", npc: "Crater Rim", text: "You sift the glassified gravel... Empty crater slag without any celestial Qi. Check the other position!" }
            ]
        },
        328: {
            type: "sabotage",
            title: "Star-Terrace Bastion",
            locId: "heavenly-capital",
            pinName: "Forbidden Decree Wing",
            pinX: 81.8, pinY: 30.8, insideVillage: false,
            npc: { name: "Gate Captain Sun", role: "Court Guard", portrait: HC_NPC },
            recStr: 11590, recHp: 274010,
            enemies: [],
            objective: "Sabotage & Destruction: Demolish the Patriarch's final Heavenly Capital Star-Terrace Bastion inside Forbidden Decree Wing, defeat every elite guard squad rushing both terraces, and burn the stronghold flat!",
            dialogue: [
                { speaker: "Gate Captain Sun", role: "Court Guard", portrait: HC_NPC, text: "Even after their spies fell, remnant high-court zealots fortified Forbidden Decree Wing behind an inner Star-Terrace Bastion!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "That explains why northern court patrols stopped answering dragon-stair signals. They mean to hold the upper palace steps hostage before we reach the Fourth Guardian." },
                { speaker: "Gate Captain Sun", role: "Court Guard", portrait: HC_NPC, text: "Commander Ji-Xuan sealed every bronze eave with void ink and stationed Spirit Severing veterans along both side stairs. Break them cleanly!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stand guard at the courtyard bridge, Captain Sun. Neither marble walls nor Ashen ink will survive this strike." }
            ],
            postDialogue: [
                { speaker: "Gate Captain Sun", role: "Court Guard", portrait: HC_NPC, text: "Not a single dragon eave stands upright inside Forbidden Decree Wing! Nothing blocks the northern road to Elder Zhou and Dragon Cloud Terrace now!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The last Ashen bastion inside Heavenly Capital lies in ash. Let us regroup before climbing to the Azure Jade Dragon." },
                { speaker: "Gate Captain Sun", role: "Court Guard", portrait: HC_NPC, text: "My court regiment will sweep the fallen plinth and hold this wing open until you settle matters at the Causeway Gate!" }
            ],
            sabotageBase: {
                id: "base7-star-terrace-bastion",
                name: "Star-Terrace Bastion",
                subtitle: "Act IV · Base 7 · Forbidden Decree Citadel",
                maxHp: 395000,
                defenderLabel: "Ashen high-court veterans",
                burnLine: "Star-Terrace Bastion catches fire from basement to spire! Shattered marble pillars crash down Forbidden Decree Wing!",
                arenaBg: `${MQ}/sabotage_heavenly_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-heavenly-arena",
                intactImg: `${MQ}/sabotage_base7_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base7_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base7_ruined.webp?v=1`,
                defenderPool: [
                    mk("Star-Iron Sentinel", "Terrace Guard", 14, "star", 168000, 4450, 0.24, ["Celestial Spike", "Strike", "star-burst", 1.28], ["Starfall Halberd", "Pierce", "star-ring", 1.54]),
                    mk("Archive Flame Arsonist", "Oil-Vial Master", 21, "flame", 176000, 4680, 0.24, ["Decree Pyre", "Burn", "flame-lash", 1.28], ["Eave Inferno", "Burst", "flame-lash", 1.56]),
                    mk("Decree-Vault Crusher", "Marble Warden", 19, "earth", 184000, 4860, 0.24, ["Pillar Breaker", "Crush", "earth-quake", 1.3], ["Terrace Tremor", "Smash", "earth-quake", 1.56]),
                    mk("Ashen Mandate Veilblade", "Secret Court", 25, "void", 190000, 5050, 0.25, ["Shadow Decree", "Slash", "void-rift", 1.3], ["Starless Sever", "Pierce", "void-rift", 1.58, 1, true], 26),
                    mk("Commander Ji-Xuan", "Star-Terrace Lead", 26, "crimson", 202000, 5250, 0.25, ["Imperial Heresy", "Rend", "crimson-slash", 1.32], ["Capital Ashfall", "Pierce", "crimson-slash", 1.62, 1, true], 18)
                ]
            },
            rewards: { stones: 385000, qi: 315000, daoEssence: 4 }
        },
        355: {
            type: "hunt",
            locId: "heavenly-capital", pinName: "Dragon Cloud Terrace", pinX: 85.4, pinY: 35.8,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            enemies: [
                b("Azure Jade Dragon", "Sky Seal Guardian", BEASTS.dragon, "star", 255000, 5600, 0.25, ["Imperial Dragon Claw", "Rend", "jade-slash", 1.32], ["Four-Seal Tempest", "Pierce", "star-burst", 1.62, 1, true])
            ],
            objective: "Stand with Elder Zhou and complete the Fourth Guardian Trial of the Azure Jade Dragon.",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Look how far that quiet road from Pilgrim Crossroad carried us, disciple. I walked all the way up from Mortal Village just to stand beside you for this moment." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Every village lantern, forge ember, and bell tower prepared us for this terrace. Does the Azure Jade Dragon guard the final Northern Seal?" },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Yes, the Sky Seal itself. Step onto Dragon Cloud Terrace, face the Fourth Guardian cleanly, and prove that patience can match Heaven's weight!" }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "All Four Guardian Seals resonate in flawless harmony across Earth, Water, Flame, and Sky! Not once did you break the balance." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Only Ashen Dao Sanctum remains ahead. Before we face the Causeway Gate, tell me truthfully about Patriarch Jin." },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Patriarch Jin was my eldest martial brother, bright and fearless until terror over Heaven's Wall hardened his heart. Unseal the Causeway when you are ready." }
            ]
        },
        224: {
            type: "escort",
            title: "Cloudveil Supply Caravan",
            locId: "cloudveil-summit",
            pinName: "Iron Ridge Trail",
            pinX: 29.5, pinY: 27.2, insideVillage: false,
            npc: { name: "Bell-Wagon Master Qiao", role: "Summit Courier", portrait: CV_NPC },
            recStr: 3749, recHp: 112772,
            enemies: [],
            objective: "Supply Caravan Escort: Defend the sacred bell-oil wagon from Iron Ridge Trail east to Cloudveil Gate, intercepting 55 fierce charging raiders on foot!",
            dialogue: [
                { speaker: "Bell-Wagon Master Qiao", role: "Summit Courier", portrait: CV_NPC, text: "By the clouds, you made it! Fifty-five Ashen zealots lined Iron Ridge Trail miles west of Cloudveil Gate and keep rushing our bell-oil wagon at full sprint." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Iron Ridge stays dry and solid all the way to the summit steps. Drive straight east and do not slow for a breath." },
                { speaker: "Bell-Wagon Master Qiao", role: "Summit Courier", portrait: CV_NPC, text: "Nearly half of them sprint directly into the spokes before swinging! Cut them off early along the ridge or the bronze bell oil burns to ash." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Roll out, Qiao. Cloudveil's belfry burns bright tonight." }
            ],
            postDialogue: [
                { speaker: "Bell-Wagon Master Qiao", role: "Summit Courier", portrait: CV_NPC, text: "We passed Cloudveil Gate with every silver oil jar shining unbroken! Fifty-five zealots beaten back along one high ridge!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "They sprinted like starving wolves and still never cracked the axles. The summit bells are safe." },
                { speaker: "Bell-Wagon Master Qiao", role: "Summit Courier", portrait: CV_NPC, text: "Accept this wind-sealed coffer from the carriage roof! Cloudveil's elders packed a rare relic for the protector who held Iron Ridge." }
            ],
            caravanEscort: {
                caravanName: "Bell-Oil Caravan",
                destName: "Cloudveil Gate",
                startX: 29.5, startY: 27.2,
                destX: 54.0, destY: 24.0,
                waypoints: [
                    { x: 29.5, y: 27.2 },
                    { x: 34.5, y: 26.6 },
                    { x: 39.5, y: 26.0 },
                    { x: 44.5, y: 25.2 },
                    { x: 49.2, y: 24.6 },
                    { x: 54.0, y: 24.0 }
                ],
                caravanHp: 3600,
                aggressiveTier: 5,
                speedMult: 1.60,
                sprinterChance: 0.42,
                journeyDurationSec: 165,
                arenaClass: "is-sabotage-cloudveil-arena",
                raiders: makeCaravanRaiders(55, {
                    seed: 224,
                    rawHp: 146579,
                    rawAtk: 4716,
                    def: 0.21,
                    caravanDmgBase: 332,
                    prefixes: ["Gale-Ash", "Iron-Ridge", "Cloud-Bane", "Storm-Veil", "Belfry"],
                    roles: ["Zealot", "Sprinter", "Striker", "Warden", "Herald"],
                    elements: ["star", "flame", "void", "earth"],
                    bossName: "Storm-Veil Commander Duan",
                    bossTaunt: "Fifty-four brothers bought me one clean sprint straight at that bell wagon! Try stopping wind itself!",
                    bossReply: "Even the wind yields at Cloudveil Gate, Duan. Move aside."
                })
            },
            rewards: { stones: 64000, qi: 56000, daoEssence: 3, randomEquip: true }
        },
        291: {
            type: "escort",
            title: "Heavenly Capital Supply Caravan",
            locId: "heavenly-capital",
            pinName: "Western Terrace Pass",
            pinX: 64.0, pinY: 26.2, insideVillage: false,
            npc: { name: "Tribute Marshal Gu", role: "Imperial Hauler", portrait: HC_NPC },
            recStr: 8464, recHp: 212454,
            enemies: [],
            objective: "Supply Caravan Escort: Protect the imperial seal-tribute wagon from Western Terrace Pass southeast to Heavenly Capital Gate, intercepting 63 elite charging raiders on foot!",
            dialogue: [
                { speaker: "Tribute Marshal Gu", role: "Imperial Hauler", portrait: HC_NPC, text: "Reinforcements at last! Our imperial tribute wagon sits on Western Terrace Pass, and sixty-three Ashen heretics are closing in from every terrace ridge!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Heavenly Capital's walls gleam across the high plateau. Hold the dry ridge line straight toward the gate." },
                { speaker: "Tribute Marshal Gu", role: "Imperial Hauler", portrait: HC_NPC, text: "Half of these fanatics sprint blindly toward the gilded chests with zero fear of death! Intercept relentlessly or this carriage shatters before the bridge!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Keep the horses at steady pace, Marshal Gu. Sixty-three raiders will only pave the terrace behind us." }
            ],
            postDialogue: [
                { speaker: "Tribute Marshal Gu", role: "Imperial Hauler", portrait: HC_NPC, text: "Every seal scroll and golden chest rolled beneath Heavenly Capital Gate untouched! Not a single guard in the court could believe you broke sixty-three raiders alone." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Western Terrace Pass is quiet now. Deliver the tributes inside the star courtyard." },
                { speaker: "Tribute Marshal Gu", role: "Imperial Hauler", portrait: HC_NPC, text: "Open this imperial bronze box first! The treasury released a relic forged for Spirit Severing champions." }
            ],
            caravanEscort: {
                caravanName: "Imperial Tribute Caravan",
                destName: "Heavenly Capital Gate",
                startX: 64.0, startY: 26.2,
                destX: 84.5, destY: 34.1,
                waypoints: [
                    { x: 64.0, y: 26.2 },
                    { x: 68.5, y: 27.8 },
                    { x: 73.0, y: 29.4 },
                    { x: 77.2, y: 31.0 },
                    { x: 81.0, y: 32.6 },
                    { x: 84.5, y: 34.1 }
                ],
                caravanHp: 4500,
                aggressiveTier: 6,
                speedMult: 1.72,
                sprinterChance: 0.50,
                journeyDurationSec: 180,
                arenaClass: "is-sabotage-heavenly-arena",
                raiders: makeCaravanRaiders(63, {
                    seed: 291,
                    rawHp: 330929,
                    rawAtk: 8884,
                    def: 0.23,
                    caravanDmgBase: 430,
                    prefixes: ["Terrace", "Star-Broken", "Ash-Court", "Imperial-Bane", "Pale-Seal"],
                    roles: ["Heretic", "Sprinter", "Executioner", "Vanguard", "Reaver"],
                    elements: ["star", "void", "crimson", "flame"],
                    bossName: "High Heretic Marshal Qin",
                    bossTaunt: "Sixty-two fanatics paved my path to that tribute wagon! Witness the speed of the Ashen Court!",
                    bossReply: "Your court dies on this terrace, Qin. Clear the capital road."
                })
            },
            rewards: { stones: 185000, qi: 155000, daoEssence: 4, randomEquip: true }
        },
        360: {
            type: "conquest",
            locId: "heavenly-capital", pinName: "Ashen Causeway Gate", pinX: 79.0, pinY: 36.6,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            enemies: [
                b("World-Eater Wyrm", "Seal Barrier (1/2)", BEASTS.world_eater_wyrm, "void", 265000, 5800, 0.24, ["Cosmos Coil", "Crush", "void-rift", 1.32], ["Devouring Void", "Pierce", "void-rift", 1.58, 1, true]),
                mk("Chancellor's Shadow", "Act IV Gatekeeper (2/2)", 26, "star", 290000, 6200, 0.25, ["Imperial Ash", "Slash", "crimson-slash", 1.34], ["Seal Severance", "Pierce", "star-ring", 1.65, 1, true], 18)
            ],
            objective: "Act IV Finale: Unseal the Ashen Causeway, finish Act IV, and prepare to enter Ashen Dao Sanctum (Requires Breakseal Rebirth).",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Beyond this carved stone arch drops into the volcanic haze of Ashen Dao Sanctum. Look at who bars the threshold: a World-Eater Wyrm and the Chancellor's own Shadow!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "So even near the imperial throne, the Patriarch kept his keenest blade watching the Causeway stairs." },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Remember my warning: only Breakseal Rebirth parts those volcanic mists, and only Forbidden Rebirth and Immortal power can match my former brother. Break his gatekeeper right here!" }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "The Ashen Causeway Gate is unsealed! Four realms behind you stand safe and breathing evenly." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Now the final fifteen trials inside Ashen Sanctum await. Let us finish what began outside Mortal Village." }
            ],
            rewards: { stones: 520000, qi: 440000, daoEssence: 8 }
        },
        366: {
            type: "escort",
            title: "Ashen Sanctum Supply Caravan",
            locId: "ashen-sanctum",
            pinName: "Imperial Ash Rim",
            pinX: 79.2, pinY: 34.8, insideVillage: false,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            recStr: 21700, recHp: 446292,
            enemies: [],
            objective: "Supply Caravan Escort: Guard Elder Zhou's final siege-seal wagon across the volcanic land bridge from Imperial Ash Rim southwest to Ashen Sanctum Gate, intercepting 71 frenzied Sanctum raiders on foot!",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "One final supply haul before we shatter the inner cave, disciple. Our siege-seal wagon stands far back at Imperial Ash Rim on solid basalt stone." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "That volcanic ridge bridge curves southwest straight across the peninsula toward Ashen Sanctum Gate. Why are so many lanterns rising on the rocks?" },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Seventy-one Sanctum fanatics! Almost every pair sprints straight for the axles at blistering pace to stop our breaking seals from ever reaching the grotto!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stay on the basalt road, Elder Zhou. Seventy-one fanatics will not touch one wheel." }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "The siege-seal wagon reached Ashen Sanctum Gate intact! Seventy-one of Jin's fiercest defenders broken across one burning ridge!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Now we have everything we need to blast open his hidden volcanic cave and force him into the open." },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Take this final Immortal-forged relic from the lead chest before we press inside the Sanctum!" }
            ],
            caravanEscort: {
                caravanName: "Siege-Seal Caravan",
                destName: "Ashen Sanctum Gate",
                startX: 79.2, startY: 34.8,
                destX: 64.5, destY: 41.5,
                waypoints: [
                    { x: 79.2, y: 34.8 },
                    { x: 76.2, y: 35.6 },
                    { x: 73.2, y: 36.8 },
                    { x: 70.2, y: 38.4 },
                    { x: 67.4, y: 40.0 },
                    { x: 64.5, y: 41.5 }
                ],
                caravanHp: 5600,
                aggressiveTier: 7,
                speedMult: 1.85,
                sprinterChance: 0.60,
                journeyDurationSec: 195,
                arenaClass: "is-sabotage-sanctum-arena",
                raiders: makeCaravanRaiders(71, {
                    seed: 366,
                    rawHp: 848482,
                    rawAtk: 18663,
                    def: 0.24,
                    caravanDmgBase: 556,
                    prefixes: ["Sanctum", "Ash-Blood", "Obsidian", "Pale-Chain", "Caldera"],
                    roles: ["Fanatic", "Sprinter", "Zealot", "Inquisitor", "Ravager"],
                    elements: ["crimson", "flame", "void", "star"],
                    bossName: "Sanctum Raid Sovereign Wu",
                    bossTaunt: "Seventy bodies line this ash bridge, yet you still guard one wooden box! My blade ends Zhou's siege right here!",
                    bossReply: "Your Sovereign dies outside the gate, Wu. Tell your Patriarch we are coming for his cave."
                })
            },
            rewards: { stones: 460000, qi: 390000, daoEssence: 6, randomEquip: true }
        },
        368: {
            type: "hunt",
            locId: "ashen-sanctum",
            pinName: "Sanctum Rune Pillar",
            pinX: 64.2, pinY: 42.0,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            objective: "Misdirection Search: Three rune pillars anchor the Patriarch's barrier. Find the authentic activation glyph!",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Three tall basalt pillars ring this inner volcanic shelf where my brother first set up his ash array." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "And true to Jin's habit, two of those pillars wear counterfeit glyphs to snare impatient challengers." },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Test every pillar with your Immortal insight, subdue whatever Sanctum Lion guards the authentic rune, and open the path to his dais!" }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "The true rune burns clear amber! Even that Ashen-Blood Lion bowed back into the caldera." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "The inner stone stairs up toward the Patriarch's threshold are unlocking now. Not much further left." }
            ],
            enemies: [
                b("Ashen-Blood Lion", "Sanctum Lion", BEASTS.lion, "crimson", 310000, 6800, 0.25, ["Molten Pounce", "Slash", "crimson-slash", 1.32], ["Ashen Roar", "Pierce", "flame-lash", 1.6, 1, true])
            ],
            decoys: [
                { id: "m368-d1", pinName: "Sanctum Rune Pillar", pinX: 61.5, pinY: 44.0, locId: "ashen-sanctum", npc: "Cracked Brazier Column", text: "You examine the extinguished brazier... The runes are chipped away and cold. The true activation glyph is on another pillar!" },
                { id: "m368-d2", pinName: "Sanctum Rune Pillar", pinX: 66.8, pinY: 39.5, locId: "ashen-sanctum", npc: "Basalt Monolith", text: "You trace the surface fissures... False etched patterns designed to misdirect intruders. Seek the authentic glyph!" }
            ]
        },
        374: {
            type: "sabotage",
            title: "Patriarch's Volcanic Grotto",
            locId: "ashen-sanctum",
            pinName: "Ashen Sanctum Cave",
            pinX: 64.5, pinY: 41.5,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            recStr: 33812, recHp: 641146,
            enemies: [],
            objective: "Sabotage & Destruction: Assault and collapse the Ashen Dao Patriarch's fortified volcanic cave grotto, cut down every guard wave rushing both flanks, and force him out into the open!",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "There it stands, disciple: the basalt volcanic grotto shielding my eldest martial brother's throne. Until these cavern walls fall, the Patriarch will never step out to face you!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Heat pours off the cave mouth like a living furnace, and drums are already pounding deep inside the stone gallery." },
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "His last sworn legion hides behind those ash-iron arches! Strike the cave stone relentlessly, clear wave after wave from both flanks, and bury his refuge beneath the caldera!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stay clear of the falling ash, Elder Zhou. I will tear this cave open until the Patriarch himself steps out of the rubble!" }
            ],
            postDialogue: [
                { speaker: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH, text: "Enough! You crushed my volcanic grotto beneath your own fists and cut through the finest legion I ever forged!" },
                { speaker: "You", role: "Immortal Cultivator", portrait: PLAYER, text: "No more caves, Patriarch Jin. Every wall between us is dust. Step into the light and answer for every province you scarred!" },
                { speaker: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH, text: "You broke my seal, humbled my guards, and stand unbowed before the caldera fire. Ascend my exposed throne dais now! Our final duel awaits!" }
            ],
            sabotageBase: {
                id: "base8-patriarch-grotto",
                name: "Patriarch's Volcanic Grotto",
                subtitle: "Act V · Base 8 · Inner Sanctum Cave",
                maxHp: 950000,
                hitMinPct: 0.045,
                hitMaxPct: 0.07,
                spawnEveryHit: true,
                dualFlankStart: true,
                defenderLabel: "Sanctum cave guardians",
                burnLine: "The Patriarch's Volcanic Grotto cracks down the basalt arch! Molten ash erupts from its chambers as the final guard waves rush out!",
                arenaBg: `${MQ}/sabotage_sanctum_arena_bg.webp?v=1`,
                arenaClass: "is-sabotage-sanctum-arena",
                intactImg: `${MQ}/sabotage_base8_intact.webp?v=1`,
                burningImg: `${MQ}/sabotage_base8_burning.webp?v=1`,
                ruinedImg: `${MQ}/sabotage_base8_ruined.webp?v=1`,
                defenderPool: [
                    mk("Basalt Arch Warden", "Cave Gate Guard", 13, "earth", 235000, 5600, 0.25, ["Magma Slam", "Crush", "earth-quake", 1.32], ["Fault Rupture", "Smash", "earth-quake", 1.58]),
                    mk("Cinder-Vein Spearman", "Grotto Sentry", 15, "flame", 242000, 5750, 0.25, ["Volcanic Thrust", "Pierce", "flame-lash", 1.32], ["Caldera Skewer", "Pierce", "flame-lash", 1.6]),
                    mk("Ash-Blood Fanatic", "Sworn Shield", 17, "crimson", 250000, 5900, 0.25, ["Blood Rend", "Slash", "crimson-slash", 1.33], ["Crimson Pyre", "Burst", "crimson-slash", 1.6]),
                    mk("Void-Ink Ritualist", "Cave Chanter", 21, "void", 258000, 6050, 0.26, ["Hollow Chime", "Strike", "void-rift", 1.33], ["Abyssal Toll", "Pierce", "void-rift", 1.62, 1, true]),
                    mk("Obsidian Fang Striker", "Flank Hunter", 18, "crimson", 266000, 6200, 0.26, ["Obsidian Flash", "Slash", "crimson-slash", 1.34], ["Shadow Fang", "Pierce", "void-rift", 1.62, 1, true]),
                    mk("Molten Brazier Monk", "Inner Keeper", 19, "flame", 274000, 6350, 0.26, ["Censer Strike", "Burn", "flame-lash", 1.34], ["Furnace Collapse", "Burst", "flame-lash", 1.64]),
                    mk("Pale-Chain Jailer", "Vault Warden", 22, "star", 282000, 6500, 0.26, ["Iron Chain Whip", "Strike", "star-burst", 1.35], ["Seven-Link Seal", "Pierce", "star-ring", 1.64, 1, true]),
                    mk("Caldera Shadow Blade", "Elder Assassin", 25, "void", 290000, 6650, 0.26, ["Smokeless Cut", "Slash", "void-rift", 1.35], ["Heart-Ash Sever", "Pierce", "void-rift", 1.66, 1, true], 25),
                    mk("Ashen Iron General", "Legion Captain", 23, "earth", 300000, 6780, 0.27, ["Basalt Cleave", "Crush", "earth-quake", 1.36], ["Grotto Bastion", "Smash", "earth-quake", 1.66, 1, true], 23),
                    mk("High Sanctum Hierophant", "Patriarch's Voice", 26, "star", 310000, 6900, 0.27, ["Sovereign Ash", "Strike", "star-burst", 1.36], ["Seal-Breaker Halo", "Pierce", "star-ring", 1.68, 1, true], 26)
                ]
            },
            rewards: { stones: 650000, qi: 550000, daoEssence: 10 }
        },
        375: {
            type: "conquest",
            locId: "ashen-sanctum",
            pinName: "Ashen Throne Dais",
            pinX: 64.5, pinY: 41.5,
            isPatriarchFinale: true,
            timeLimitMinutes: 60,
            npc: { name: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH },
            enemies: [],
            recStr: 15000,
            recHp: 180000,
            objective: "Final Quest (Act V Finale): Meet the Patriarch Challenge Requirements and defeat the Ashen Dao Patriarch in duel.",
            dialogue: [
                { speaker: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH, text: "So you carried all Four Guardian Seals, and Elder Zhou's foolish patience, right up to my stone dais." },
                { speaker: "You", role: "Immortal Cultivator", portrait: PLAYER, text: "Every province suffered beneath your censers and needles, Patriarch. Tell me why you scarred the Mortal Realm instead of defending it!" },
                { speaker: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH, text: "Words weigh nothing beside the Heavenly Tribulation Wall! Draw your Dao Arts. Defeat me here, and you shall hear every truth, or fall into ash like the rest!" }
            ],
            postDialogue: [
                { speaker: "Ashen Dao Patriarch", role: "Defeated Sovereign", portrait: PATRIARCH, text: "Enough... Your Nine-Bead Severance struck straight through my Iron Body. Tell me, young wanderer from Mortal Village, do you understand now why I raised the Ashen Dao?" },
                { speaker: "You", role: "Immortal Cultivator", portrait: PLAYER, text: "Zhuque and Elder Zhou spoke of the Tribulation Wall. You saw Immortal Qi drying up above Age 200 and tried to force humanity to evolve through suffering." },
                { speaker: "Ashen Dao Patriarch", role: "Defeated Sovereign", portrait: PATRIARCH, text: "Yes. Five hundred years ago, Elder Zhou and I stood beneath the same jade eaves in Heavenly Capital. We discovered the sky barrier slowly starving this continent, cutting off true Immortal Ascension unless a soul tempered itself in impossible adversity." },
                { speaker: "Ashen Dao Patriarch", role: "Defeated Sovereign", portrait: PATRIARCH, text: "Zhou believed gentle cultivation and time could nurture an heirloom vessel. I looked at crumbling lifespans and grew afraid we did not have centuries left. So I forged ash kilns, stirred beasts, and forged artificial crises to turn soft mortals into steel." },
                { speaker: "Ashen Dao Patriarch", role: "Defeated Sovereign", portrait: PATRIARCH, text: "Yet Elder Han's guilt, the suffering in West Hearthlands, and finally your arrival proved my ruthlessness wrong. You walked every province, listening to bakers, smiths, and rangers, and forged a Foundation stronger than my tyranny ever built." },
                { speaker: "You", role: "Immortal Cultivator", portrait: PLAYER, text: "Your fear was real, Patriarch, yet a world broken to save itself has nothing left worth ascending for. The Four Seals belong to the land, and the southern horizon beyond your mist awaits." },
                { speaker: "Ashen Dao Patriarch", role: "Defeated Sovereign", portrait: PATRIARCH, text: "Take back the Northern Leylines then. Beyond my Sanctum lies the Beyond-Ashen Southern Continent, with deeper beasts, older sects, and mysteries even I never crossed. Go prove your gentle Dao out there." },
                { speaker: "System Chronicle", role: "Permanent World Boss Unlocked", portrait: PATRIARCH, isNotice: true, text: "PERMANENT WORLD BOSS NOTICE: Recognizing your supremacy, the Ashen Dao Patriarch now remains stationed at Ashen Dao Sanctum as a Permanent World Boss. You may challenge him anytime from the Sanctum Dossier (15:00 cooldown on defeat) to test your Beyond-Immortal arts across the Beyond-Ashen Southern Continent." }
            ],
            rewards: { stones: 1500000, qi: 1200000, daoEssence: 25 }
        }
    };

    function getArcTitleList(arc, count) {
        if (TITLES_BY_ARC[arc]) return TITLES_BY_ARC[arc];
        const arr = EXTRA_CONCEPT_PREFIXES[arc] || [];
        const out = [];
        for (let i = 0; i < count; i += 1) {
            out.push(arr[i] || `${ARC_META[arc].title} Trial ${i + 1}`);
        }
        return out;
    }

    const ARC13_LOC_MAP = {
        246: "mortal-village", 260: "mortal-village", 262: "mortal-village", 266: "mortal-village",
        281: "mortal-village", 290: "mortal-village", 300: "mortal-village", 317: "mortal-village",
        328: "mortal-village", 334: "mortal-village", 342: "mortal-village",
        249: "emberlands", 264: "emberlands", 271: "emberlands", 273: "emberlands",
        274: "emberlands", 276: "emberlands", 288: "emberlands", 305: "emberlands",
        329: "emberlands", 332: "emberlands",
        250: "jadewood-forest", 263: "jadewood-forest", 283: "jadewood-forest",
        302: "jadewood-forest", 319: "jadewood-forest", 338: "jadewood-forest",
        251: "frostpeak", 279: "frostpeak", 289: "frostpeak",
        299: "frostpeak", 320: "frostpeak", 335: "frostpeak",
        254: "azure-river-city", 269: "azure-river-city", 272: "azure-river-city", 277: "azure-river-city",
        286: "azure-river-city", 301: "azure-river-city", 310: "azure-river-city", 322: "azure-river-city",
        330: "azure-river-city", 337: "azure-river-city", 345: "azure-river-city",
        253: "cloudveil-summit", 268: "cloudveil-summit", 270: "cloudveil-summit", 284: "cloudveil-summit",
        297: "cloudveil-summit", 298: "cloudveil-summit", 311: "cloudveil-summit", 324: "cloudveil-summit",
        336: "cloudveil-summit", 339: "cloudveil-summit", 348: "cloudveil-summit"
    };

    const ARC10_MV_SET = new Set([137, 138, 139, 140, 146, 147, 148, 152]);
    const ARC10_EMB_SET = new Set([141, 142, 143, 144, 145, 149, 150, 151, 153]);

    function buildAllMissions() {
        const list = [];
        const arcCounts = [
            [1, 9],
            [2, 9],
            [3, 9],
            [4, 9],
            [5, 9],
            [6, 8],
            [7, 8],
            [8, 9],
            [9, 25],
            [10, 75],
            [11, 35],
            [12, 35],
            [13, 120],
            [14, 15]
        ];
        // Verify exact totals: T1 = 70; T2 = 8 + 58 = 66; T3 = 70; T4 = 65; T5 = 15. Total = 286.
        // Skip backtracking filler in Arc 9 (M79..M95), Arc 10 (M137..M153), and Arc 13 (ARC13_LOC_MAP)
        // while keeping canonical num (1..375) so SPECIALS, province gates, M374/M375, and mission IDs stay intact.
        let num = 1;
        for (const [arc, count] of arcCounts) {
            const titles = getArcTitleList(arc, count);
            for (let i = 0; i < count; i += 1) {
                if ((arc === 9 && num >= 79 && num <= 95)
                    || (arc === 10 && (ARC10_MV_SET.has(num) || ARC10_EMB_SET.has(num)))
                    || (arc === 13 && Boolean(ARC13_LOC_MAP[num]))) {
                    num += 1;
                    continue;
                }
                const title = titles[i];
                const ov = { ...(SPECIALS[num] || {}) };
                if (!ov.locId) {
                    if (arc === 9) ov.locId = "mortal-village";
                    else if (arc === 10) ov.locId = "frostpeak";
                }
                list.push(makeCampaignQuest(num, arc, title, ov));
                num += 1;
            }
        }
        return list;
    }

    window.MQ_TIER_META = TIER_META;
    window.MQ_ARC_META = ARC_META;
    window.MQ_ACT1_MISSIONS = buildAllMissions();
})();
