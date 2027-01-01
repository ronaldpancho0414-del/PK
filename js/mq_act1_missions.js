/* Five-Tier Cultivation Main Quest Saga (375 Quests across 14 Connected Arcs)
   - Tier 1 (Qi Gathering Realm, Act I): 8 Arcs, 70 Quests (M1 to M70)
     Arc 1: Lantern in the Mist (M1 to M9)
     Arc 2: Ash-Tide Stampede [Major Crisis Event] (M10 to M18 -> Unlocks Emberlands at M18)
     Arc 3: Kilns of Ember Gate (M19 to M27)
     Arc 4: Cinder Pit Awakening (M28 to M36 -> First Guardian Pixiu & Unlocks Jadewood Forest at M36)
     Arc 5: Jadewood Canopy (M37 to M45)
     Arc 6: Trail of Iron Needles (M46 to M53)
     Arc 7: Willow Bank Revelation (M54 to M61 -> Elder Han & Ashen Dao reveal at M58)
     Arc 8: Timber Bridge & Ash Gate (M62 to M70 -> Tier 1 Finale)
   - Tier 2 (Foundation Establishment Realm, Act II): 2 Arcs, 100 Quests (M71 to M170)
     Arc 9: Jadewood Shadows (M71 to M120 -> Unlocks Frostpeak Outpost at M120)
     Arc 10: Glacial Seal (M121 to M170 -> Tier 2 Finale & Unlocks Azure River City at M170)
   - Tier 3 (Core Formation Realm, Act III): 2 Arcs, 70 Quests (M171 to M240)
     Arc 11: Tides of Xuanwu (M171 to M205 -> Second Guardian Xuanwu & Unlocks Cloudveil Summit at M205)
     Arc 12: Summit of Zhuque (M206 to M240 -> Third Guardian Zhuque, Tier 3 Finale & Unlocks Heavenly Capital at M240)
   - Tier 4 (Spirit Severing Realm, Act IV): 1 Arc, 120 Quests (M241 to M360)
     Arc 13: Heavenly Dragon & Convergence (M241 to M360 -> Fourth Guardian Dragon, Convergence Crisis, Tier 4 Finale)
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
        2: { title: "Act II : Foundation", realm: "Foundation Establishment", subtitle: "Shadows & Glacial Seal", count: 100, arcs: [9, 10] },
        3: { title: "Act III : Core Formation", realm: "Core Formation", subtitle: "Tides & Vermilion Summit", count: 70, arcs: [11, 12] },
        4: { title: "Act IV : Spirit Severing", realm: "Spirit Severing", subtitle: "Heavenly Dragon & Convergence", count: 120, arcs: [13, 13] },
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
        9: { tier: 2, title: "Jadewood Shadows", locId: "jadewood-forest" },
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
        const safeIdx = VALID_MONK_IDX.includes(monkIdx)
            ? monkIdx
            : VALID_MONK_IDX[Math.abs(monkIdx) % VALID_MONK_IDX.length];
        const file = safeIdx <= 1 ? "monk.webp" : `monk${safeIdx}.webp`;
        const enemy = {
            name, title, portrait: `${MQ}/${file}`, element, maxHp: Math.round(maxHp * 2.5), baseAtk: Math.round(baseAtk * 2.5), defense,
            moves: [
                { name: m1[0], tag: m1[1], fx: m1[2], multiplier: m1[3], hits: m1[4] || 1 },
                { name: m2[0], tag: m2[1], fx: m2[2], multiplier: m2[3], hits: m2[4] || 1, pierce: Boolean(m2[5]), empowerNext: Boolean(m2[6]) }
            ]
        };
        if (surgeIdx) {
            const safeSurge = VALID_MONK_IDX.includes(surgeIdx)
                ? surgeIdx
                : VALID_MONK_IDX[Math.abs(surgeIdx) % VALID_MONK_IDX.length];
            enemy.surgePortrait = `${MQ}/monk${safeSurge}.webp`;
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
            npc: MV_NPC, npcNames: ["Blacksmith Wu", "Herbalist Su", "Scout Fen", "Baker Ming"],
            pins: [
                { name: "South Meadow Fence", x: 16.2, y: 26.8 },
                { name: "East Mill Brook", x: 19.6, y: 23.0 },
                { name: "West Hedgerow Gate", x: 14.8, y: 21.6 },
                { name: "Mortal Riverbend", x: 19.4, y: 18.4 },
                { name: "Basalt Quarry Foothills", x: 20.4, y: 25.4 }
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
            npc: EMB_NPC, npcNames: ["Ash Keeper Lu", "Caravaner Di", "Fletcher Rao", "Water-Bearer An"],
            pins: [
                { name: "Dunes Outpost Tent", x: 24.5, y: 31.8 },
                { name: "Scorched Ash-Dune", x: 19.2, y: 36.6 },
                { name: "Cinder Pit Caldera", x: 26.4, y: 35.8 },
                { name: "Sulfur Fissure Ridge", x: 18.4, y: 33.4 },
                { name: "Timber Pass Head", x: 29.8, y: 25.4 }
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
            npc: JW_NPC, npcNames: ["Herbalist Mei", "Woodcutter Bo", "Tracker Lan", "Weaver Qiu"],
            pins: [
                { name: "Northern Pine Ridge", x: 36.4, y: 7.4 },
                { name: "Mirror Basin Springs", x: 39.8, y: 12.6 },
                { name: "Willow Bank Clearing", x: 33.6, y: 11.4 },
                { name: "Deep Marsh Hollow", x: 42.6, y: 13.8 },
                { name: "Timber Gorge Bridge", x: 46.8, y: 8.6 }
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
            npc: FP_NPC, npcNames: ["Scout Nuo", "Furrier Han", "Mason Pei", "Observer Wen"],
            pins: [
                { name: "Eastern Glacier Ledge", x: 80.2, y: 7.6 },
                { name: "Hollow Signal Tower", x: 77.6, y: 4.9 },
                { name: "Snowcrest High Cavern", x: 71.2, y: 4.8 },
                { name: "Frozen Relay Pass", x: 81.8, y: 8.8 },
                { name: "Frost Altar Stairs", x: 74.0, y: 6.4 }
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
            npc: AZ_NPC, npcNames: ["Captain Tao", "Dockhand Gu", "Shipwright Lian", "Broker Song"],
            pins: [
                { name: "East Lantern Wharf", x: 81.4, y: 21.8 },
                { name: "Mist-Reed Shoals", x: 83.2, y: 18.6 },
                { name: "Moon-Tide Island", x: 84.4, y: 23.4 },
                { name: "Black Tortoise Altar", x: 82.0, y: 16.4 },
                { name: "Harbor Stone Causeway", x: 76.2, y: 23.8 }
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
            npc: CV_NPC, npcNames: ["Guide Chen", "Bellringer He", "Painter Xu", "Disciple Tang"],
            pins: [
                { name: "South Cloud Stairs", x: 52.8, y: 25.4 },
                { name: "West Wind Bell Tower", x: 52.2, y: 19.6 },
                { name: "East Jade Bell Tower", x: 58.6, y: 21.0 },
                { name: "Sky-Gate Terrace", x: 55.2, y: 21.4 },
                { name: "Peak Cloud Overlook", x: 57.8, y: 24.4 }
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
            npc: HC_NPC, npcNames: ["Guard Captain Zhao", "Archivist Mo", "Artisan Qin", "Astrologer Ling"],
            pins: [
                { name: "Imperial South Terrace", x: 84.5, y: 34.1 },
                { name: "Astral Star Courtyard", x: 82.8, y: 32.6 },
                { name: "Jade Seal Archway", x: 86.0, y: 32.8 },
                { name: "Golden Lantern Bridge", x: 81.2, y: 35.2 },
                { name: "Dragon Cloud Overlook", x: 85.4, y: 35.8 }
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
                { name: "Ash-Iron Gatehouse", x: 63.6, y: 41.2 },
                { name: "Shattered Seal Bridge", x: 65.4, y: 40.4 },
                { name: "Patriarch's Courtyards", x: 66.6, y: 41.8 },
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
            "Cinderstep Foxes at the Grain Shed",
            "Whispering Crows Above the Mill",
            "Bandit Toll at Stone Ford"
        ],
        2: [
            "Censers Beneath the Riverbed",
            "Ash-Tide Stampede: Four-Front Defense",
            "Purging the Millbrook Pack",
            "Shattered Carts on Pilgrim Road",
            "Frenzied Boars of Western Downs",
            "Beacon Relays Along Dusk Hill",
            "Smoke Beneath Quarry Ridge",
            "Basalt Gate Outriders",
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
            "Kiln Wardens of Ember Gate",
            "Ashen Crucible Sabotage",
            "Ringing the Basalt Watchtower",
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
            "Hollowbark Ambush at Old Cedar",
            "Clearing the Fern-Choked Shrine",
            "Stormhorn Herd Beneath the Clouds",
            "Silent Scouts of Jade Ravine",
            "Sap-Bleed Lantern Restoration",
            "Clearing the Bronze Bell Snare"
        ],
        6: [
            "Poisoned Wells of East Timber",
            "Trail of the Iron Needles",
            "Venom of the Deep Marsh",
            "Serpent Scales in Mist Hollow",
            "Needle-Box Relay at Pine Crossing",
            "Purging the Marsh-Root Brood",
            "Midnight Runners Below Jade Cliff",
            "Unmasking the Silver Seal"
        ],
        7: [
            "Lanterns of Willow Bank",
            "Ash-Ink Ambush at the Crossing",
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
            "Canopy Ash Sweep", "Mirror Basin Raid", "Cedar Bunkhouse Purge", "Red-Thread Patrol", "Iron-Needle Interceptor",
            "Mist Hollow Skirmish", "Hollowbark Den Clearing", "Verdant Gully Clash", "Jade Creek Ambush", "Shadow Pine Watch",
            "Fern Shrine Skirmish", "Marsh Border Sweep", "Ashen Signal Break", "Courier Vault Assault", "Old Bark Clearing",
            "Soot-Ink Archive Raid", "Timber Watchtower Clash", "Canopy Ridge Sweep", "Basin Water Cleanse", "Silent Cedar Ambush",
            "Red-Sash Hideout Purge", "Moss Spring Skirmish", "Deep Pine Encirclement", "Stormhorn Pass Clash", "Needle Forge Raid",
            "Gorge Trailblock Purge", "Ash-Censer Destruction", "Warden Post Relief", "Frostline Scout Rescue", "Twilight Cedar Hunt",
            "Serpent Fen Sweep", "Broken Lantern Stand", "Pinewall Skirmish", "Timber-Gate Push", "Soot-Mask Duel",
            "Cold Wind Approach", "Cedar Gap Raid", "Northern Trail Purge", "Ashen Escort Break", "Ash-Horn Beasts",
            "Willow Creek Defense", "High Branch Snare", "Ironbark Barricade", "Cipher Vault Breach", "Ash-Courier Finale",
            "Frostwind Border Clash", "Snowline Sentinel", "Prior's Scout Relief", "Cold Timber Sweep", "Frostgate Trailhead"
        ],
        10: [
            "Brazier Oil for Frostpeak", "The Hollow Signal Tower", "Blizzard Ridge Rescue", "Glacial Pass Seal Breakers", "Eastern Ice Ledge Pack",
            "Rimewing Perch Sweep", "Icicle Cavern Purge", "Frostveil Web Clearing", "Glacier Gate Defense", "White-Out Watchtower",
            "Cold Stone Stair Assault", "Shattered Lantern Ridge", "Prior's Brazier Escort", "Pale-Blade Vanguard", "Frozen Vein Breach",
            "Permafrost Herd Purge", "Snowcrest Cavern Clear", "Blue Ice Siphon Break", "Sub-Zero Outpost Hold", "Rime-Scale Cliff Duel",
            "Winter Gorge Patrol", "Ice-Mirror Shrine Sweep", "Northern Frost Barricade", "Crystal Prism Recovery", "Blizzard Beast Pack",
            "Ash-Rime Alchemists", "Glacial Bridge Skirmish", "Howling Gap Defense", "Frozen Banner Raid", "Silver Sleet Ambush",
            "Snowdrift Hermit Relief", "Frost-Chain Breakers", "Rime-Feather Roost", "Icicle Hall Assault", "Pale Scribe Cell",
            "Cold-Iron Beacon Hold", "White Cliff Beasts", "Tundra Ridge Push", "Shattered Glacier Gate", "Winter-Seal Recon",
            "Ash-Vein Extraction", "Frozen Bell Resonance", "Avalanche Pass Clear", "High Peak Gauntlet", "Ice Monk Vanguard",
            "Seal-Altar Outer Ring", "Glacial Throne Ascent", "Xuanwu Echo Awakening", "Northern Frost Shatter", "Frostpeak Citadel Purge"
        ],
        11: [
            "Harbor Ledger Dispatch", "Crimson Sails in Mist-Reed", "East Pier Smuggler Sweep", "Reef Lantern Skirmish", "Tideclaw Shoal Clear",
            "Spirit Turtle Defense", "Estuary Barge Guard", "Delta Sandbar Ambush", "Moon-Tide Conclave Duel", "Sapphire Trench Sweep",
            "Azure Wave Skirmish", "Sunken Hull Raid", "Reed-Bed Corsair Hunt", "Riverbank Wyvern Roost", "Port Warehouse Clash",
            "Ashen Salt-Barge Sink", "Coral Strait Vanguard", "Pearl Quay Incursion", "Floodgate Siphon Break", "Delta Fog Ambush",
            "River-Gate Blockade", "Black Tortoise Xuanwu Trial", "West Dock Barge Rescue", "Osprey Cliff Sweep", "Tide-Chain Assault",
            "Harbor Bell Restoral", "Estuary Rift Skirmish", "Crimson Junk Boarding", "Sea-Mist Patrol", "Azure Spire Approach",
            "Blue Bay Beast Purge", "Shattered Anchor Clash", "Delta Seal Bastion", "Tide-Line Conqueror", "High-Step Ascent to Cloudveil"
        ],
        12: [
            "Summit Stair Rescue", "Echoes of the Silver Bell", "Galehorn Bridge Defense", "Cloudpiercer Nest Sweep", "Thundercloud Watch",
            "High Wind Bastion", "Skyveil Shrine Patrol", "Lightning Ridge Assault", "Mist-Gorge Siphon Break", "Twin-Stair Gauntlet",
            "Cloudveil Sentinel Gauntlet", "White Step Skirmish", "Bellringer Relief", "Tempest Wing Purge", "High Cliff Barricade",
            "Storm-Beacon Rekindling", "Crimson Robe Ambush", "Cloudsea Platform Duel", "Jade Bell Resonance", "Thunder Roc Roost",
            "Silver-Mist Beast Pack", "Eastern Wind Watchtower", "Western Peak Skirmish", "Upper Courtyard Hold", "Sun-Crest Spur Clear",
            "Ash-Inquisitor Strike", "Pine-Cloud Precipice", "Horizon Stair Defense", "Vermilion Feather Hunt", "Vermilion Bird Zhuque Awakening",
            "Fire-Vein Sanctum Sweep", "Cloudgate Siphon Shatter", "Ashen Summit Captain", "Seal of Flame Resonance", "Cloudveil Imperial Pass"
        ],
        13: [
            "Imperial Courtyard Briefing", "Blood Skull Heretics", "Golden Gate Security Sweep", "Marble Terrace Clash", "Astral Star Courtyard",
            "Jade Seal Archway Push", "Solar Courtyard Defense", "Azure Dragon Leyline Check", "Siphon Probe at Emberlands", "Jadewood Root Purge",
            "Frostpeak Remnant Hunt", "Harbor Seal Stabilize", "Cloudveil Beacon Check", "Heretic Altar Smash", "Crimson Envoy Interception",
            "Court Archive Break-In", "Sunflare Perch Sweep", "Jade Cloud Vigil", "Abyssal Kirin Stampede", "Celestial Lion Challenge",
            "Astral Sentinel Gauntlet", "Dragon Terrace Duel", "Star-Map Conclave Raid", "Ashen Sleeper Cell", "Imperial Canal Clash",
            "Forbidden Tome Retrieval", "Heavenly Gate Barricade", "South Marble Courtyard", "West Terrace Purge", "East Pillar Watch",
            "Red-Sandstone Ambush", "Horizon Reef Siphon", "Mirage Jackal Raid", "Cinderhorn Border Clash", "Solar Sphinx Riddle",
            "Red Chimera Den", "Sapphire Trench Surge", "Harvest Kirin Stampede", "Rime-Scale Aerial Hunt", "Obsidian Wall Push",
            "The Ashen Convergence: Seal Siphons", "Three Pillars of the Sanctuary", "Ash-Blood Envoy Ambush", "Golden Step Assault", "Jade Dragon Spire",
            "Void Wyrm Incursion", "Kirin Gate Blockade", "Imperial Vault Relief", "Palace Belfry Defense", "Astrologer's Warning",
            "Shattered Tablet Recovery", "Star-Crown Barrier", "Demonic Heretic Vanguard", "Crimson Censer Burn", "Court Scholar Rescue",
            "High Archon Skirmish", "Phoenix Nest Purification", "Thunder Roc Ambush", "Glacier Remnant Raid", "Basalt-Gorge Sweep",
            "River-Mouth Purge", "Mist-Canopy Sweep", "Capital Suburb Watch", "Outer Marble Gatehouse", "Inner Palace Siphon",
            "Ash-Vein Breaker", "Seal Pillar One: Earth", "Seal Pillar Two: Water", "Seal Pillar Three: Flame", "Seal Pillar Four: Sky",
            "Imperial Ink-Wash Trial", "Phantom Scribe Duel", "Crimson Chariot Clash", "Golden Lion Guard Test", "Void-Rift Suppression",
            "World-Eater Shadow Hunt", "Elder Zhou's Summons", "Broken Seal Archives", "Heavenly Wall Inquiry", "Tribulation Crack Sweep",
            "Ash-Tide Remnant War", "Four-Province Beacon Run", "Sunflare Crucible Duel", "Jade Cloud Trial", "Kirin Hearth Clash",
            "Sentinel Phalanx Break", "World-Eater Vanguard", "Palace North Rampart", "Capital River Bridge", "Upper Cloud Terrace",
            "Heretic Master Hunt", "Sanctum Ledger Seizure", "Elder Zhou's Confession", "Dragon Shrine Ascent", "Azure Dragon Awakening",
            "Crown Courtyard Defense", "Ash-Storm Repulse", "Convergence Leyline Hold", "Imperial Oath of Blades", "Seal Key Forging",
            "Four Guardians Resonance", "Outer Mist Border Raid", "Sovereign Vanguard Push", "Heavenly Mandate Duel", "Cinder-Fed Wyrm Hunt",
            "Shattered Halo Skirmish", "Patriarch's Warning Seal", "Capital Gate Vanguard", "Twilight Spire Push", "Imperial Guard Escalation",
            "Ash-Tide Sovereign Pack", "Northern Leyline Unity", "Break the Blood-Seal", "Final Capital Cleanse", "Sanctum Road Reconnaissance",
            "Mist-Border Skirmish", "Ash-Gate Sentinel Clash", "Elder Han's Clue Verification", "Threshold of Ash Gate", "Unsealing the Ashen Causeway"
        ],
        14: [
            "Causeway of Cinders", "First Ash-Brazier Sweep", "Gate of Broken Tablets", "Five Cinder Sentinels", "Chain-Bound Terrace",
            "Shattering the Pale Chains", "Hall of Ash-Iron Shields", "Pale Archon of Earth", "Pale Archon of Tide", "Pale Archon of Flame",
            "The Fallen Brazier Journal", "Inner Threshold Watchers", "Twin Shadow Wardens", "Before the Patriarch's Dais",
            "Sanctum Finale: The Ashen Dao Patriarch"
        ]
    };

    function getTierForArc(arc) {
        return ARC_META[arc]?.tier || 1;
    }

    function pickNpc(preset, num) {
        const useElder = num % 4 === 1;
        const idx = (num - 1) % preset.npcNames.length;
        return {
            name: useElder ? preset.elderName : preset.npcNames[idx],
            role: useElder ? preset.elderRole : "Local Contact",
            portrait: useElder ? preset.elder : preset.npc
        };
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

    function buildDialogueStory(num, arc, title, locId, npc, waveNames, pinName) {
        const tier = getTierForArc(arc);
        const openings = [
            `Our scouts spotted ${waveNames[0]} massing near ${pinName}. Since the ash-censers turned the trails restless, every mile matters.`,
            `Listen closely, disciple. Intercepted tallies link ${waveNames[0]} directly to the Ashen Dao agents hiding around ${pinName}.`,
            `Before we can secure this province's spirit veins, ${pinName} must be cleared. ${waveNames[0]} have driven travelers off the road since dawn.`,
            `Look at these scorch marks along the stone markers at ${pinName}. Clear out ${waveNames[0]} and recover whatever cipher they guard.`
        ];
        const replies = [
            "Stay behind the lanterns. I will sweep the road and break their hold on this pass.",
            "Understood. Whatever scheme the Ashen Dao is weaving here ends with this clash.",
            "Hold steady. I will scatter the pack and return with word once the trail is clear.",
            "I see the ash residue too. Time to push them back before the veins destabilize further."
        ];
        const posts = [
            `Clean work at ${pinName}! With those packs dispersed, the nearby leylines are settling back down.`,
            `Well fought! Take these stones and report onward along the road. The Northern Seal relies on momentum like this.`,
            `That stopped their advance cold. Every victory pushes the Ashen Dao closer to exposing their true stronghold.`,
            `Here are the bounty stones from the watch post. Rest your Qi, then press toward the next beacon.`
        ];
        const tierFlavor = tier >= 4
            ? "With all four Guardian Beasts stirring across Heaven and Earth, the final causeway draws near."
            : (tier === 3
                ? "Rumors along the coast say Elder Zhou himself once walked beside the Ashen Dao's founder before the sky sealed."
                : (tier === 2
                    ? "Ever since Elder Han's confession at Willow Bank, we know these strikes are coordinated to weaken the Guardian Seals."
                    : ""));
        const line1Text = openings[num % openings.length] + (tierFlavor && num % 5 === 0 ? " " + tierFlavor : "");
        return {
            dialogue: [
                { speaker: npc.name, role: npc.role, portrait: npc.portrait, text: line1Text },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: replies[(num + arc) % replies.length] }
            ],
            postDialogue: [
                { speaker: npc.name, role: npc.role, portrait: npc.portrait, text: posts[(num + 1) % posts.length] }
            ]
        };
    }

    function makeCampaignQuest(num, arc, title, overrides = {}) {
        const meta = ARC_META[arc];
        const tier = meta.tier;
        const locId = overrides.locId || meta.locId;
        const preset = ZONE_PRESETS[locId] || ZONE_PRESETS["mortal-village"];
        const pin = preset.pins[(num - 1) % preset.pins.length];
        const npc = overrides.npc || pickNpc(preset, num);
        const stats = scaleStats(num);
        const waveCount = overrides.waveCount || (num <= 9 ? 1 : (num % 4 === 0 ? 3 : 2));
        const isCultHeavy = overrides.cult ?? (num >= 19 && (num % 3 === 0 || num >= 241));
        const enemies = overrides.enemies || buildWaveList(num, locId, waveCount, isCultHeavy);
        const waveNames = enemies.map(e => e.name);
        const { dialogue, postDialogue } = buildDialogueStory(num, arc, title, locId, npc, waveNames, overrides.pinName || pin.name);

        return {
            num,
            id: `t${tier}-q${num}`,
            tier,
            tierTitle: TIER_META[tier].title,
            arc,
            arcTitle: meta.title,
            title,
            type: overrides.type || (num % 6 === 3 && !overrides.enemies ? "rescue" : "hunt"),
            locId,
            pinName: overrides.pinName || pin.name,
            pinX: overrides.pinX ?? pin.x,
            pinY: overrides.pinY ?? pin.y,
            insideVillage: Boolean(overrides.insideVillage),
            giverName: npc.name,
            giverPortrait: npc.portrait,
            recStr: overrides.recStr ?? stats.recStr,
            recHp: overrides.recHp ?? stats.recHp,
            objective: overrides.objective || `Defeat ${waveNames.join(" and ")} around ${overrides.pinName || pin.name} to advance "${title}".`,
            dialogue: overrides.dialogue || dialogue,
            enemies,
            postDialogue: overrides.postDialogue || postDialogue,
            deliveryTo: overrides.deliveryTo || undefined,
            stages: overrides.stages || undefined,
            nodes: overrides.nodes || undefined,
            finalReport: overrides.finalReport || undefined,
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
        3: {
            type: "delivery",
            pinName: "Mortal Village",
            pinX: 16.5, pinY: 22.0, insideVillage: true,
            npc: { name: "Blacksmith Wu", role: "Armorer", portrait: MV_NPC },
            enemies: [],
            objective: "Carry Spirit Charcoal from Blacksmith Wu to Herbalist Su inside Mortal Village.",
            dialogue: [
                { speaker: "Blacksmith Wu", role: "Armorer", portrait: MV_NPC, text: "Here, take this wrapped bundle of spirit charcoal to Herbalist Su at the apothecary rail. Mind the soot on the road!" },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "I will deliver it cleanly right away." }
            ],
            deliveryTo: {
                locId: "mortal-village", pinName: "Mortal Village", pinX: 16.5, pinY: 22.0, insideVillage: true,
                npc: "Herbalist Su", portrait: MV_NPC,
                dialogue: [
                    { speaker: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC, text: "Warm spirit charcoal! Just what my simmering broth needed. Thank you, disciple." }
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
                { speaker: "Herbalist Su", role: "Lantern Apothecary", portrait: MV_NPC, text: "Baker Ming dropped his basket near East Mill Brook! Two Meadow Vipers cornered him beside the reeds." },
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Stand back, I will clear those vipers!" }
            ],
            postDialogue: [
                { speaker: "Baker Ming", role: "Tea & Buns Stall", portrait: MV_NPC, text: "Thank the lanterns you arrived! These vipers never swam this close until black ash dusted the water." }
            ]
        },
        5: {
            type: "hunt",
            pinName: "Forest Thicket Clue",
            pinX: 18.2, pinY: 26.5,
            npc: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            objective: "Misdirection Search: Three identical clue markers appeared in West Hearthlands. Investigate the trails and uncover the real Ashen bandit footprint!",
            dialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "The bandits left multiple false tracks across the clearing to throw off our scouts. Three markers lie ahead with identical tracks: inspect them and find the authentic clue!" }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Excellent perception! You saw straight through their deception. The true footprint leads toward the village gate!" }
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
                { speaker: "You", role: "Cultivator", portrait: PLAYER, text: "Let us intercept them before they poison another spring." }
            ],
            postDialogue: [
                { speaker: "Beggar Shen", role: "Wandering Informant", portrait: SHEN, text: "Take this bronze splinter they dropped. That furnace seal comes from Emberlands kilns, yet no honest smith struck it." }
            ]
        },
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
                        { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Look under the sluice timber: a cold black bronze censer humming with sour Qi! Two corrupted toads and vipers guard it." }
                    ],
                    enemies: [
                        b("Ash-Tainted Viper", "Censer Guard", BEASTS.viper, "crimson", 260, 26, 0.07, ["Ash Fang", "Bite", "crimson-slash", 1.08], ["Soot Coil", "Bind", "void-rift", 1.24])
                    ],
                    postDialogue: [
                        { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "One censer shattered! Two more footprints lead up toward West Hedgerow and Basalt Pass." }
                    ]
                },
                {
                    locId: "mortal-village", pinName: "West Hedgerow Cairn", pinX: 14.9, pinY: 20.4,
                    npc: "Elder Zhou", portrait: ZHOU,
                    dialogue: [
                        { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "This second censer mirrors an ancient northern seal-siphon array. Crush the bandit tending its lid!" }
                    ],
                    enemies: [
                        mk("Censer Tender", "Ash Runner", 4, "crimson", 310, 28, 0.08, ["Censer Hook", "Strike", "crimson-slash", 1.1], ["Soot Burst", "Burn", "flame-lash", 1.28])
                    ],
                    postDialogue: [
                        { speaker: "Elder Zhou", role: "Village Elder", portrait: ZHOU, text: "Good! The river water is already clearing. Prepare for the frightened herds pouring down the hills!" }
                    ]
                }
            ]
        },
        11: {
            type: "conquest",
            pinName: "West Hearthlands Crisis",
            pinX: 16.5, pinY: 22.0,
            npc: { name: "Elder Zhou", role: "Village Elder", portrait: ZHOU },
            timeLimitMinutes: 15,
            objective: "Major Tier 1 Event: Repel the 4-front Ash-Tide Stampede across West Hearthlands within 15 minutes and report to Elder Zhou!",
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
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Beyond those jagged basalt teeth lies the volcanic desert of Emberlands! Break through the beasts blocking the ridge!" }
            ],
            postDialogue: [
                { speaker: "Scout Fen", role: "Gate Watchman", portrait: MV_NPC, text: "Basalt Pass stands open! Once you reach Qi Gathering Stage 5 after Mortal Village, Emberlands welcomes you." }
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
                { speaker: "Water-Bearer An", role: "Oasis Steward", portrait: EMB_NPC, text: "Welcome across Basalt Pass! Carry these cool water skins to Smith Huan at the anvil. Our furnaces burn extra fierce today." }
            ],
            deliveryTo: {
                locId: "emberlands", pinName: "Emberlands", pinX: 22.0, pinY: 34.4, insideVillage: true,
                npc: "Smith Huan", portrait: EMB_ELDER,
                dialogue: [
                    { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Cold water beats gold out here! I recognize that bronze splinter you carry: outlawed ash kilns were dug east of the Cinder Pit!" }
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
                        { speaker: "Ash Keeper Lu", role: "Caldera Watch", portrait: EMB_NPC, text: "That black chimney down in the crater bears the exact stamp as the Mortal Village censers. Break its guard!" }
                    ],
                    enemies: [
                        mk("Secret Kiln Guard", "Kiln Sentry", 8, "flame", 860, 58, 0.1, ["Poker Thrust", "Strike", "flame-lash", 1.14], ["Furnace Blast", "Burn", "flame-lash", 1.34])
                    ],
                    postDialogue: [
                        { speaker: "Ash Keeper Lu", role: "Caldera Watch", portrait: EMB_NPC, text: "Their tally sheets mention deliveries bound northward to Jadewood Forest and Frostpeak! Follow the cinder cart tracks!" }
                    ]
                },
                {
                    locId: "emberlands", pinName: "Sulfur Cart Ridge", pinX: 27.6, pinY: 35.8,
                    npc: "Caravaner Di", portrait: EMB_NPC,
                    dialogue: [
                        { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "Two scorched hounds guard the smugglers' cinder wagon right ahead!" }
                    ],
                    enemies: [
                        b("Molten Hound", "Cart Hound", BEASTS.hound, "flame", 960, 62, 0.1, ["Magma Snap", "Bite", "flame-lash", 1.16], ["Sulfur Howl", "Burst", "flame-lash", 1.36])
                    ],
                    postDialogue: []
                }
            ]
        },
        34: {
            type: "hunt",
            locId: "emberlands", pinName: "Cinder Pit", pinX: 26.8, pinY: 36.2,
            npc: { name: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER },
            enemies: [
                b("Horned Pixiu", "Earth Guardian", BEASTS.pixiu, "earth", 3600, 145, 0.15, ["Gold-Horn Charge", "Smash", "earth-quake", 1.2], ["Treasury Roar", "Pierce", "star-burst", 1.44, 1, true])
            ],
            objective: "Subdue and purify the soot-maddened Earth Guardian Pixiu inside the Cinder Pit.",
            dialogue: [
                { speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "Black kiln smoke drove the ancient Earth Guardian Pixiu beneath Cinder Pit into agony! Calm its storm and earn the First Guardian Resonance." }
            ],
            postDialogue: [
                { speaker: "Horned Pixiu", role: "Earth Seal Guardian", portrait: BEASTS.pixiu, text: "The thick ash loosens from my horns... Keep this First Earth Seal Resonance. Beware the veiled Patriarch stealing our names." }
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
                { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "Red-Sash bandits dragged a living Obsidian Golem across the northern timber road! Break their barricade to open Jadewood Forest!" }
            ],
            postDialogue: [
                { speaker: "Caravaner Di", role: "Dune Guide", portrait: EMB_NPC, text: "The northern timber gate is clear! Jadewood Forest awaits." }
            ]
        },
        42: {
            type: "hunt",
            locId: "jadewood-forest",
            pinName: "Ancient Canopy Clue",
            pinX: 38.6, pinY: 12.5,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            objective: "Misdirection Search: Three identical canopy marks were spotted. Investigate each location to find the real Ashen scout tracks!",
            dialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Ashen scouts left decoys across the canopy to confuse our patrol. Three identical markers lie ahead: search them and find the authentic clue!" }
            ],
            postDialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Well done! You tracked the authentic scent right through their deception." }
            ],
            enemies: [
                b("Jade Marsh Serpent", "Canopy Serpent", BEASTS.serpent, "jade", 4600, 185, 0.15, ["Coil Constrict", "Bind", "jade-slash", 1.15], ["Venom Breath", "Burst", "jade-slash", 1.35])
            ],
            decoys: [
                { id: "m42-d1", pinName: "Ancient Canopy Clue", pinX: 35.2, pinY: 14.8, locId: "jadewood-forest", npc: "Mossy Boulder", text: "You overturn the heavy boulder... Only creeping centipedes and wet mud. The Ashen scout left nothing here!" },
                { id: "m42-d2", pinName: "Ancient Canopy Clue", pinX: 42.0, pinY: 10.2, locId: "jadewood-forest", npc: "Twisted Vine", text: "You examine the snapped vines... Just wind damage from the storm. No footprints here. Search the other location!" }
            ]
        },
        58: {
            type: "delivery",
            locId: "jadewood-forest", pinName: "Willow Bank", pinX: 33.8, pinY: 11.4,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            revealsAshenDao: true,
            objective: "Confront Elder Han at Willow Bank and uncover the truth behind the Ashen Dao.",
            dialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "The iron needles match those carried by Elder Han at Willow Bank years ago. Go speak to him directly." }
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
        70: {
            type: "conquest",
            locId: "jadewood-forest", pinName: "Ash-Gate Timber Bastion", pinX: 46.8, pinY: 8.8,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            enemies: [
                b("Ash-Root Basilisk", "Bastion Beast (1/2)", BEASTS.basilisk, "void", 6100, 225, 0.14, ["Petrify Gaze", "Glare", "void-rift", 1.2], ["Rift Tail", "Strike", "void-rift", 1.4]),
                mk("Ash Vanguard General", "Tier I Commander (2/2)", 10, "crimson", 7400, 248, 0.16, ["Ashen Spear", "Thrust", "crimson-slash", 1.24], ["Searing Whirlwind", "Pierce", "flame-lash", 1.5, 1, true])
            ],
            objective: "Tier 1 Finale: Defeat the Ash Vanguard Commander at Timber Bastion to finish Act I and open the Tier 2 campaign.",
            dialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "The Ashen Dao's regional vanguard locked down the upper timber gate to cover their retreat toward Frostpeak. Strike down their commander!" }
            ],
            postDialogue: [
                { speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "You broke their Qi Gathering vanguard cleanly! Now the true shadow war across Jadewood, Frostpeak, and the Four Seals begins." }
            ],
            rewards: { stones: 5800, qi: 4800, daoEssence: 3 }
        },
        88: {
            type: "hunt",
            locId: "jadewood-forest",
            pinName: "Overgrown Pine Gully",
            pinX: 39.5, pinY: 14.8,
            npc: { name: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC },
            objective: "Misdirection Search: The Ashen Dao concealed three false supply caches in the pine gully. Uncover the real cache!",
            dialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "The cultists hid their equipment under three identical trail markers. Scout the positions to find their true cache!" }
            ],
            postDialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "The real cache was recovered! The other two decoys were empty." }
            ],
            enemies: [
                b("Hollowbark Wolf", "Cache Guard", BEASTS.wolf, "earth", 9200, 310, 0.16, ["Gully Pounce", "Bite", "earth-quake", 1.18], ["Shadow Snap", "Strike", "void-rift", 1.38])
            ],
            decoys: [
                { id: "m88-d1", pinName: "Overgrown Pine Gully", pinX: 35.8, pinY: 16.2, locId: "jadewood-forest", npc: "Rotten Pine Box", text: "You pry open the rotten box... Empty broken wood and termite dust. The heretics must have cached their goods elsewhere!" },
                { id: "m88-d2", pinName: "Overgrown Pine Gully", pinX: 43.1, pinY: 13.0, locId: "jadewood-forest", npc: "Overturned Cart", text: "You search beneath the burned cart... Nothing except scorched earth. The real cache is elsewhere!" }
            ]
        },
        115: {
            type: "conquest",
            locId: "jadewood-forest",
            pinName: "Jadewood Western Perimeter",
            pinX: 42.0, pinY: 14.5,
            npc: { name: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER },
            timeLimitMinutes: 20,
            objective: "Tier 2 Timed Invasion: The Ashen Vanguard seeks revenge across 3 Jadewood frontiers before Frostgate opens! Clear all 3 assault points within 20 minutes!",
            nodes: [
                {
                    id: "m115-n1", locId: "jadewood-forest", pinName: "Iron Needle Trail", pinX: 38.4, pinY: 15.6,
                    npc: "Ranger Feng", portrait: JW_NPC, recStr: 380, recHp: 11000,
                    dialogue: [{ speaker: "Ranger Feng", role: "Outpost Guard", portrait: JW_NPC, text: "Ashen Cultists are setting fire to our wooden stockpiles! Cut down their torchbearer!" }],
                    enemies: [mk("Ashen Fire-Rake", "Vanguard Scout", 11, "flame", 12500, 390, 0.15, ["Torch Lash", "Slash", "flame-lash", 1.2], ["Ash Burst", "Burn", "flame-lash", 1.45, 1, true])],
                    postDialogue: [{ speaker: "Ranger Feng", role: "Outpost Guard", portrait: JW_NPC, text: "Stockpile defended! Rush north to the Canopy Watch!" }]
                },
                {
                    id: "m115-n2", locId: "jadewood-forest", pinName: "Canopy Watch Post", pinX: 44.2, pinY: 11.2,
                    npc: "Scout Mei", portrait: JW_NPC, recStr: 410, recHp: 11800,
                    dialogue: [{ speaker: "Scout Mei", role: "Canopy Lookout", portrait: JW_NPC, text: "Shadow-Wolves led by Ashen wardens are tearing through the canopy bridges!" }],
                    enemies: [b("Hollowbark Alpha", "Canopy Beast", BEASTS.wolf, "earth", 13200, 410, 0.15, ["Bone Crunch", "Bite", "earth-quake", 1.22], ["Shadow Howl", "Pierce", "void-rift", 1.46, 1, true])],
                    postDialogue: [{ speaker: "Scout Mei", role: "Canopy Lookout", portrait: JW_NPC, text: "Canopy bridges held! Head to the River Crossing!" }]
                },
                {
                    id: "m115-n3", locId: "jadewood-forest", pinName: "Jade River Crossing", pinX: 47.0, pinY: 13.8,
                    npc: "Guard Hu", portrait: JW_NPC, recStr: 430, recHp: 12500,
                    dialogue: [{ speaker: "Guard Hu", role: "River Warden", portrait: JW_NPC, text: "The main Ashen Revenge squad is attempting to poison the upper river tributary!" }],
                    enemies: [mk("Ashen Retribution Captain", "Assault Commander", 13, "crimson", 14500, 440, 0.16, ["Blood Needle", "Strike", "crimson-slash", 1.25], ["Retribution Cleave", "Pierce", "crimson-slash", 1.5, 1, true])],
                    postDialogue: [{ speaker: "Guard Hu", role: "River Warden", portrait: JW_NPC, text: "River tributary secured! Report to Warden Lin!" }]
                }
            ],
            finalReport: {
                locId: "jadewood-forest", pinName: "Jadewood Forest", pinX: 42.0, pinY: 14.5, insideVillage: true,
                npc: "Warden Lin", portrait: JW_ELDER,
                dialogue: [{ speaker: "Warden Lin", role: "Forest Captain", portrait: JW_ELDER, text: "Incredible speed! The Ashen Revenge incursion was shattered before their poison could take root. Frostpeak trail stands open!" }]
            }
        },
        120: {
            type: "conquest",
            locId: "jadewood-forest", pinName: "Frostgate Trailhead", pinX: 49.4, pinY: 8.0,
            npc: { name: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC },
            enemies: [
                b("Frostbite Sentinel", "Border Construct (1/2)", BEASTS.sentinel, "tide", 14200, 440, 0.16, ["Glacier Blade", "Slash", "tide-surge", 1.2], ["Rime Shatter", "Pierce", "tide-surge", 1.42, 1, true]),
                mk("Pale Courier Captain", "Ice Liaison (2/2)", 12, "void", 16800, 485, 0.17, ["Cold Needle", "Volley", "void-rift", 1.24], ["Frozen Seal", "Burst", "void-rift", 1.48])
            ],
            objective: "Arc 9 Finale: Defeat the Frostgate Couriers to unlock the road into Frostpeak Outpost.",
            dialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Every timber courier fled up this frozen gorge. Shatter the gatekeepers here to open Frostpeak Outpost!" }
            ],
            postDialogue: [
                { speaker: "Tracker Lan", role: "Trail Guide", portrait: JW_NPC, text: "Frostpeak Outpost lies just beyond the snow ridge. Prior Kang has already lit the watchtower oil." }
            ]
        },
        122: {
            type: "conquest",
            locId: "frostpeak", pinName: "Hollow Signal Tower", pinX: 77.6, pinY: 4.9,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            stages: [
                {
                    locId: "frostpeak", pinName: "Hollow Signal Tower", pinX: 77.6, pinY: 4.9,
                    npc: "Prior Kang", portrait: FP_ELDER,
                    dialogue: [
                        { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Our hollow watchtower went dead! Reclaim the beacon and seize their frozen relay papers." }
                    ],
                    enemies: [
                        mk("Frost-Ash Spy", "Signal Disruptor", 13, "void", 15800, 470, 0.16, ["Rime Needle", "Strike", "void-rift", 1.2], ["Blizzard Veil", "Pierce", "tide-surge", 1.42, 1, true])
                    ],
                    postDialogue: [
                        { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Look at these etched slate plates, their siphon mirrors Azure River City's harbor frequency!" }
                    ]
                },
                {
                    locId: "frostpeak", pinName: "Frozen Relay Pass", pinX: 81.8, pinY: 8.8,
                    npc: "Scout Nuo", portrait: FP_NPC,
                    dialogue: [
                        { speaker: "Scout Nuo", role: "Ridge Tracker", portrait: FP_NPC, text: "Rimewing Owls and an Ice Enforcer are guarding the relay beacon ahead!" }
                    ],
                    enemies: [
                        b("Rimewing Owl", "Beacon Nest", BEASTS.owl, "void", 17200, 495, 0.17, ["Hail Talons", "Rend", "void-rift", 1.22], ["Glacier Gale", "Pierce", "thunder-arc", 1.46, 1, true])
                    ],
                    postDialogue: []
                }
            ]
        },
        138: {
            type: "hunt",
            locId: "frostpeak",
            pinName: "Glacial Fissure Clue",
            pinX: 78.2, pinY: 5.5,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            objective: "Misdirection Search: Three frozen fissures were discovered under the ice ridge. Investigate and recover the hidden frost scripture!",
            dialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The freezing gales made three identical fissures along the cliff. Two hold nothing but snow: search them to recover the monastery's scripture!" }
            ],
            postDialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The authentic scripture was retrieved safely! The other fissures held only frozen ice." }
            ],
            enemies: [
                b("Glacier Wolf", "Ice Wolf", BEASTS.wolf, "tide", 22000, 680, 0.18, ["Frost Fang", "Bite", "tide-surge", 1.2], ["Blizzard Lunge", "Strike", "tide-surge", 1.4])
            ],
            decoys: [
                { id: "m138-d1", pinName: "Glacial Fissure Clue", pinX: 74.5, pinY: 6.8, locId: "frostpeak", npc: "Frozen Stalactite", text: "You tap through the blue ice wall... Only frozen mountain water. No Ashen ledger buried here!" },
                { id: "m138-d2", pinName: "Glacial Fissure Clue", pinX: 81.0, pinY: 3.8, locId: "frostpeak", npc: "Snow Mound", text: "You dig through the deep snowdrift... Empty drift snow. Try the other marker!" }
            ]
        },
        170: {
            type: "conquest",
            locId: "frostpeak", pinName: "Frostpeak Citadel Altar", pinX: 76.0, pinY: 5.9,
            npc: { name: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER },
            enemies: [
                b("Rime-Scale Wyvern", "Altar Guardian (1/2)", BEASTS.rime_wyvern, "tide", 26800, 820, 0.19, ["Glacial Breath", "Blast", "tide-surge", 1.24], ["Frostwing Dive", "Slash", "tide-surge", 1.48]),
                mk("Frost-Ash Hierophant", "Tier II Commander (2/2)", 16, "void", 31500, 890, 0.2, ["Zero-Pulse Palm", "Strike", "void-rift", 1.26], ["Abyssal Ice Matrix", "Pierce", "tide-surge", 1.54, 1, true], 19)
            ],
            objective: "Tier 2 Finale: Shatter the Frostpeak Citadel Altar, finish Act II, and open the eastern road to Azure River City.",
            dialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "Our monastery found records carved under the glacier: centuries ago the Ashen Patriarch helped build this seal before turning desperate over Heaven's Wall. Stop his Frost Hierophant now!" }
            ],
            postDialogue: [
                { speaker: "Prior Kang", role: "Ice Monk", portrait: FP_ELDER, text: "The northern glacier sings cleanly again! Descend to Azure River City and warn Magistrate Shen of their Crimson Sails!" }
            ],
            rewards: { stones: 48000, qi: 39000, daoEssence: 4 }
        },
        188: {
            type: "hunt",
            locId: "azure-river-city",
            pinName: "River Delta Clue",
            pinX: 79.4, pinY: 22.0,
            npc: { name: "Captain Tao", role: "Barge Master", portrait: AZ_NPC },
            objective: "Misdirection Search: Infiltrators scuttled cargo across 3 delta points. Identify the authentic cache!",
            dialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Three shipwreck buoys were moored with identical markings along the river mouth. Two are decoys: find the real cache!" }
            ],
            postDialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "You fished out the true contraband! The delta is safe from their poison." }
            ],
            enemies: [
                b("Tideclaw Crab", "Delta Pincer", BEASTS.crab, "tide", 48000, 1420, 0.2, ["Heavy Claw", "Crush", "tide-surge", 1.22], ["Tidal Snap", "Pierce", "tide-surge", 1.45])
            ],
            decoys: [
                { id: "m188-d1", pinName: "River Delta Clue", pinX: 76.5, pinY: 24.2, locId: "azure-river-city", npc: "Waterlogged Barrel", text: "You dredge up the floating barrel... Just spoiled river salt and river weeds. No heretic contraband here!" },
                { id: "m188-d2", pinName: "River Delta Clue", pinX: 83.2, pinY: 19.8, locId: "azure-river-city", npc: "Sunken Keel", text: "You inspect the barnacled keel... Silted over by river mud. The true cargo was taken to another shore!" }
            ]
        },
        200: {
            type: "hunt",
            locId: "azure-river-city", pinName: "Black Tortoise Reef", pinX: 82.0, pinY: 16.4,
            npc: { name: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER },
            enemies: [
                b("Black Tortoise Xuanwu", "Water Seal Guardian", BEASTS.xuanwu, "tide", 64000, 1820, 0.22, ["Mountain-Shell Slam", "Crush", "tide-surge", 1.28], ["Tsunami Coil", "Pierce", "tide-surge", 1.56, 1, true])
            ],
            objective: "Purify the Second Guardian Beast Xuanwu at Black Tortoise Reef.",
            dialogue: [
                { speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Crimson Sails anchored black iron rods around the reef, driving Xuanwu berserk! Shatter the rods through honorable combat!" }
            ],
            postDialogue: [
                { speaker: "Xuanwu", role: "Water Seal Guardian", portrait: BEASTS.xuanwu, text: "My shell stills... Two of Four Guardian Seals now answer your Dao. Climb next to Cloudveil where Zhuque's flames already tremble." }
            ]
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
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "Their flagship Admiral sealed the mountain staircase leading to Cloudveil! Break his blockade!" }
            ],
            postDialogue: [
                { speaker: "Captain Tao", role: "Barge Master", portrait: AZ_NPC, text: "The highland path stands clear. Keeper Bai awaits your arrival at Cloudveil Summit!" }
            ]
        },
        215: {
            type: "conquest",
            locId: "cloudveil-summit", pinName: "Cloudveil Twin Bells", pinX: 54.0, pinY: 24.0,
            npc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            timeLimitMinutes: 25,
            objective: "Tier 3 Timed Defense: Defend both Wind & Jade Bell Towers within 25 minutes from Ash-Cult saboteurs.",
            nodes: [
                {
                    id: "m215-west", locId: "cloudveil-summit", pinName: "West Wind Bell Tower", pinX: 52.0, pinY: 19.6,
                    npc: "Bellringer He", portrait: CV_NPC, recStr: 1550, recHp: 46000,
                    dialogue: [{ speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "Saboteurs are cracking the West Wind Bell!" }],
                    enemies: [mk("Bell-Cracker", "West Raid", 22, "thunder", 62000, 1920, 0.2, ["Thunder Rod", "Smash", "thunder-arc", 1.24], ["Crack Strike", "Pierce", "thunder-arc", 1.48, 1, true])],
                    postDialogue: [{ speaker: "Bellringer He", role: "Beacon Watch", portrait: CV_NPC, text: "West Bell saved! Fly east across the mist bridge!" }]
                },
                {
                    id: "m215-east", locId: "cloudveil-summit", pinName: "East Jade Bell Tower", pinX: 58.6, pinY: 20.8,
                    npc: "Guide Chen", portrait: CV_NPC, recStr: 1650, recHp: 48000,
                    dialogue: [{ speaker: "Guide Chen", role: "Peak Scout", portrait: CV_NPC, text: "Thunder Rocs and Cloud-Mages surround the East Jade Bell!" }],
                    enemies: [b("Thunder Roc", "East Raid", BEASTS.thunder_roc, "thunder", 68000, 2050, 0.21, ["Storm Pinion", "Slash", "thunder-arc", 1.26], ["Heavenly Bolt", "Pierce", "thunder-arc", 1.5, 1, true])],
                    postDialogue: []
                }
            ],
            finalReport: {
                locId: "cloudveil-summit", pinName: "Cloudveil Summit", pinX: 54.0, pinY: 24.0, insideVillage: true,
                npc: "Keeper Bai", portrait: CV_ELDER,
                dialogue: [{ speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Both bronze bells toll in harmony once more! Zhuque's nest above the spire is waking." }]
            }
        },
        222: {
            type: "hunt",
            locId: "cloudveil-summit",
            pinName: "Misty Spire Clue",
            pinX: 55.0, pinY: 21.0,
            npc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            objective: "Misdirection Search: Three prayer stations were disturbed by Ashen acolytes. Find where their ritual scroll is hidden!",
            dialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Three spire shrines ring the upper peak with the same prayer markings. Seek out the real shrine holding their ritual plan!" }
            ],
            postDialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "The ritual scroll is secured! The wind bells ring clear once more." }
            ],
            enemies: [
                b("Galehorn Ram", "Spire Ram", BEASTS.ram, "thunder", 72000, 2150, 0.21, ["Gale Charge", "Smash", "thunder-arc", 1.24], ["Thunder Crest", "Pierce", "thunder-arc", 1.48])
            ],
            decoys: [
                { id: "m222-d1", pinName: "Misty Spire Clue", pinX: 52.8, pinY: 23.5, locId: "cloudveil-summit", npc: "Weathered Prayer Flags", text: "You untangle the wind-blown prayer flags... Only faded scripture and cold mist. No Ashen tracking marks here!" },
                { id: "m222-d2", pinName: "Misty Spire Clue", pinX: 57.0, pinY: 22.0, locId: "cloudveil-summit", npc: "Cracked Wind Bell", text: "You check the silent bronze bell... An empty hollow shell. Seek out the remaining marker!" }
            ]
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
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "Zhuque's flames burn wild against an unseen cage in the upper clouds. Prove your Core Formation Dao to calm the Flame Guardian!" }
            ],
            postDialogue: [
                { speaker: "Zhuque", role: "Flame Seal Guardian", portrait: BEASTS.zhuque, text: "My flames remember now... Elder Zhou and his senior brother Patriarch Jin once knelt together before Heaven's Wall. Jin chose ash to break stagnation; Zhou chose mercy. Meet me again in Heavenly Capital." }
            ]
        },
        240: {
            type: "conquest",
            locId: "cloudveil-summit", pinName: "Cloudveil Imperial Pass", pinX: 59.0, pinY: 24.8,
            npc: { name: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER },
            enemies: [
                b("Sunflare Phoenix", "Imperial Escort (1/2)", BEASTS.sunflare_phoenix, "flame", 84000, 2450, 0.21, ["Solar Gale", "Burn", "flame-lash", 1.28], ["Radiant Talon", "Pierce", "star-burst", 1.52, 1, true]),
                mk("Sky-Siphon Envoy", "Tier III Commander (2/2)", 23, "void", 94000, 2600, 0.22, ["Cloud-Sever Palm", "Strike", "void-rift", 1.3], ["Ashen Storm Decree", "Pierce", "star-ring", 1.6, 1, true], 25)
            ],
            objective: "Tier 3 Finale: Break the Imperial Pass blockade to complete Act III and unlock Heavenly Capital.",
            dialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "The Ashen Envoy barred the descent toward Heavenly Capital! Shatter their sky array and carry the Three Seals to the court!" }
            ],
            postDialogue: [
                { speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "The golden clouds part! Heavenly Capital awaits your Spirit Severing ascension." }
            ],
            rewards: { stones: 165000, qi: 135000, daoEssence: 6 }
        },
        265: {
            type: "hunt",
            locId: "heavenly-capital",
            pinName: "Imperial Vault Clue",
            pinX: 64.8, pinY: 27.2,
            npc: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            objective: "Misdirection Search: Infiltrators planted 3 identical archive markers in the capital suburbs. Discover the genuine cipher!",
            dialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Court heretics duplicated our vault seal across three suburban archives. Search them to identify the genuine Ashen cipher!" }
            ],
            postDialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "You pierced their counterfeit seals! The genuine cipher is in our hands." }
            ],
            enemies: [
                b("Astral Sentinel", "Vault Sentinel", BEASTS.sentinel, "star", 125000, 3100, 0.22, ["Astral Halberd", "Slash", "star-burst", 1.26], ["Cosmic Wrath", "Pierce", "star-ring", 1.52])
            ],
            decoys: [
                { id: "m265-d1", pinName: "Imperial Vault Clue", pinX: 62.0, pinY: 28.5, locId: "heavenly-capital", npc: "Dusty Scroll Cabinet", text: "You unroll the yellowed parchment... Old court tax records from two dynasties ago. Nothing on the Patriarch's siphon array!" },
                { id: "m265-d2", pinName: "Imperial Vault Clue", pinX: 67.5, pinY: 26.2, locId: "heavenly-capital", npc: "Sealed Jade Urn", text: "You break the wax seal... Just incense ashes and dried lotus petals. The real imperial record is elsewhere!" }
            ]
        },
        280: {
            type: "conquest",
            locId: "emberlands", pinName: "Seal Siphon Convergence", pinX: 54.0, pinY: 24.0,
            npc: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            timeLimitMinutes: 30,
            objective: "Major Multi-Province Event: Destroy all 3 active Ashen Seal Siphons draining Emberlands, Azure River, and Cloudveil within 30 minutes!",
            nodes: [
                {
                    id: "m280-south", locId: "emberlands", pinName: "Emberlands West Siphon", pinX: 22.8, pinY: 36.2,
                    npc: "Smith Huan", portrait: EMB_ELDER, recStr: 3400, recHp: 82000,
                    dialogue: [{ speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "An inverted obsidian spike is draining Pixiu's Earth vein!" }],
                    enemies: [b("Cinderhorn Ram", "West Siphon", BEASTS.cinderhorn_ram, "flame", 155000, 3600, 0.22, ["Caldera Horn", "Smash", "flame-lash", 1.28], ["Lava Quake", "Pierce", "earth-quake", 1.5, 1, true])],
                    postDialogue: [{ speaker: "Smith Huan", role: "Furnace Master", portrait: EMB_ELDER, text: "West Siphon shattered!" }]
                },
                {
                    id: "m280-east", locId: "azure-river-city", pinName: "Azure Delta Siphon", pinX: 81.2, pinY: 21.4,
                    npc: "Magistrate Shen", portrait: AZ_ELDER, recStr: 3600, recHp: 86000,
                    dialogue: [{ speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Abyssal heretics chained a copper vortex to Xuanwu's tide!" }],
                    enemies: [b("Coral-Fang Leviathan", "East Siphon", BEASTS.coral_leviathan, "tide", 168000, 3800, 0.23, ["Reef Bite", "Crush", "tide-surge", 1.3], ["Whirlpool Fang", "Pierce", "tide-surge", 1.54, 1, true])],
                    postDialogue: [{ speaker: "Magistrate Shen", role: "Port Governor", portrait: AZ_ELDER, text: "Harbor tide stabilized!" }]
                },
                {
                    id: "m280-sky", locId: "cloudveil-summit", pinName: "Cloudveil Spire Siphon", pinX: 54.6, pinY: 22.8,
                    npc: "Keeper Bai", portrait: CV_ELDER, recStr: 3800, recHp: 90000,
                    dialogue: [{ speaker: "Keeper Bai", role: "Shrine Steward", portrait: CV_ELDER, text: "The high siphon spear pulls directly at Zhuque's crown!" }],
                    enemies: [mk("Convergence Archon", "Siphon Lead", 25, "star", 180000, 4050, 0.24, ["Ashen Star", "Cast", "star-burst", 1.32], ["Rift Judgment", "Pierce", "void-rift", 1.6, 1, true], 26)],
                    postDialogue: []
                }
            ],
            finalReport: {
                locId: "heavenly-capital", pinName: "Heavenly Capital", pinX: 84.5, pinY: 34.1, insideVillage: true,
                npc: "Chancellor Yu", portrait: HC_ELDER,
                dialogue: [{ speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "All three Seal Siphons shattered! Yet the Patriarch still holds the deepest vault key." }]
            }
        },
        315: {
            type: "hunt",
            locId: "heavenly-capital",
            pinName: "Star Stone Fragment",
            pinX: 61.8, pinY: 34.0,
            npc: { name: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER },
            objective: "Misdirection Search: Three crater stones fell during the tribulation storm. Find the authentic fragment humming with celestial Qi!",
            dialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "Three impact craters mirror each other across the outer terrace. Channel your spiritual senses to find the true fallen stone!" }
            ],
            postDialogue: [
                { speaker: "Chancellor Yu", role: "Court Scribe", portrait: HC_ELDER, text: "The celestial resonance is pure! This star stone will help dissolve the final barrier." }
            ],
            enemies: [
                b("World-Eater Wyrm", "Crater Wyrm", BEASTS.world_eater_wyrm, "void", 195000, 4400, 0.23, ["Void Jaw", "Bite", "void-rift", 1.28], ["Star Swarm", "Pierce", "star-burst", 1.54])
            ],
            decoys: [
                { id: "m315-d1", pinName: "Star Stone Fragment", pinX: 58.5, pinY: 33.2, locId: "heavenly-capital", npc: "Obsidian Crag", text: "You channel your spiritual Qi into the black rock... No astral resonance responds. Just ordinary volcanic basalt!" },
                { id: "m315-d2", pinName: "Star Stone Fragment", pinX: 65.2, pinY: 34.8, locId: "heavenly-capital", npc: "Crater Rim", text: "You sift the glassified gravel... Empty crater slag without any celestial Qi. Check the other position!" }
            ]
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
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "I walked all the way from Mortal Village to witness this moment, disciple. Awaken the Azure Jade Dragon and claim the Fourth Guardian Seal!" }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "All Four Seals resonate in harmony! Only the Ashen Sanctum lies ahead. Hear me: Patriarch Jin was once my eldest martial brother." }
            ]
        },
        360: {
            type: "conquest",
            locId: "heavenly-capital", pinName: "Ashen Causeway Gate", pinX: 79.0, pinY: 36.6,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            enemies: [
                b("World-Eater Wyrm", "Seal Barrier (1/2)", BEASTS.world_eater_wyrm, "void", 265000, 5800, 0.24, ["Cosmos Coil", "Crush", "void-rift", 1.32], ["Devouring Void", "Pierce", "void-rift", 1.58, 1, true]),
                mk("Chancellor's Shadow", "Tier IV Gatekeeper (2/2)", 26, "star", 290000, 6200, 0.25, ["Imperial Ash", "Slash", "crimson-slash", 1.34], ["Seal Severance", "Pierce", "star-ring", 1.65, 1, true], 18)
            ],
            objective: "Tier 4 Finale: Unseal the Ashen Causeway, finish Act IV, and prepare to enter Ashen Dao Sanctum (Requires Breakseal Rebirth).",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Beyond this stone arch drops into the volcanic mist of Ashen Dao Sanctum. Remember: only Breakseal Rebirth parts those mists, and only Forbidden Rebirth and Immortal power can match my former brother!" }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "The Causeway Gate is unsealed! Step into Tier 5 when Breakseal Rebirth has lifted the Sanctum mist." }
            ],
            rewards: { stones: 520000, qi: 440000, daoEssence: 8 }
        },
        368: {
            type: "hunt",
            locId: "ashen-sanctum",
            pinName: "Sanctum Rune Pillar",
            pinX: 64.2, pinY: 42.0,
            npc: { name: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU },
            objective: "Misdirection Search: Three rune pillars anchor the Patriarch's barrier. Find the authentic activation glyph!",
            dialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "Three basalt pillars line the inner volcanic terrace. Jin etched false glyphs to confuse pursuers: locate the authentic rune!" }
            ],
            postDialogue: [
                { speaker: "Elder Zhou", role: "Green-Robed Elder", portrait: ZHOU, text: "The true glyph is illuminated! The inner dais pathway is opening." }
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
            type: "conquest",
            locId: "ashen-sanctum",
            pinName: "Threshold of the Patriarch",
            pinX: 64.5, pinY: 41.5,
            npc: { name: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH },
            timeLimitMinutes: 60,
            objective: "Patriarch 1-Hour Challenge: Endure the Patriarch's preparatory threshold trial within 1 hour before challenging his final dais!",
            dialogue: [
                { speaker: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH, text: "So Elder Zhou's chosen one has breached my Sanctum gates. Before you dare step onto my dais, prove your cultivation stamina!" },
                { speaker: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH, text: "I grant you exactly one hour in mortal time to pierce my twin guardians and present your resolve. Let the hour expire, and you must crawl back to begin our audience from the start!" },
                { speaker: "You", role: "Immortal Cultivator", portrait: PLAYER, text: "An hour is more than enough, Patriarch. Witness the strength of a foundation built on patient devotion!" }
            ],
            postDialogue: [
                { speaker: "Ashen Dao Patriarch", role: "Master of Ashen Sanctum", portrait: PATRIARCH, text: "Impressive. You endured my threshold test within the hour. Step onto the throne dais and let our final duel commence!" }
            ],
            enemies: [
                b("Ashen-Blood Lion", "Sanctum Sovereign Beast (1/2)", BEASTS.lion, "crimson", 340000, 7200, 0.26, ["Ashen Claw", "Slash", "crimson-slash", 1.34], ["Twin Caldera Roar", "Pierce", "flame-lash", 1.62, 1, true]),
                mk("Sanctum Shadow Hierophant", "Final Archon (2/2)", 26, "void", 360000, 7500, 0.27, ["Void Siphon", "Strike", "void-rift", 1.36], ["Seven-Seal Collapse", "Pierce", "star-ring", 1.68, 1, true], 22)
            ]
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
            objective: "Final Quest (Tier 5 Finale): Meet the Patriarch Challenge Requirements and defeat the Ashen Dao Patriarch in duel.",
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
            [9, 50],
            [10, 50],
            [11, 35],
            [12, 35],
            [13, 120],
            [14, 15]
        ];
        // Verify exact totals: T1 = 9+9+9+9+9+8+8+9 = 70; T2 = 50+50 = 100; T3 = 35+35 = 70; T4 = 120; T5 = 15. Total = 375.
        let num = 1;
        for (const [arc, count] of arcCounts) {
            const titles = getArcTitleList(arc, count);
            for (let i = 0; i < count; i += 1) {
                const title = titles[i];
                const ov = SPECIALS[num] || {};
                // Cross-province variety inside Tier 4 Convergence arc
                if (arc === 13 && !ov.locId) {
                    const mod = num % 10;
                    if (mod === 2 && num < 330) ov.locId = "emberlands";
                    else if (mod === 5 && num < 330) ov.locId = "jadewood-forest";
                    else if (mod === 7 && num < 330) ov.locId = "frostpeak";
                    else if (mod === 9 && num < 330) ov.locId = "azure-river-city";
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
