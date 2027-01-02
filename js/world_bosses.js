/* Standalone World Bosses Module (6 Bosses across North & South Continents)
   - All bosses are unlocked immediately on their respective continents (no quest gating).
   - Jiuwei Fox (near Mortal Village) offers a beginner-level duel with custom bamboo shrine scenery.
   - Malacor (near Crimson Spires) replaces Sun Wisp as the boss required to unlock deeper Southern cities.
   - Multi-phase CSS sprite animations (idle, windup, lunge, sweep, cast, ultimate, hurt, defeat).
   - Shared Ashen-Dao-style Dossier (desktop sidebar + mobile dialog) & automatic duel arena.
   - Inspect from anywhere without teleporting; must Travel to the boss pin to fight. */
(function () {
    "use strict";

    const BOSS_COOLDOWN_MS = 15 * 60 * 1000;
    const BATTLE_SPEEDS = [1, 2, 4, 8];

    const LION_POSES = {
        idle: "assets/images/boss_demonic_lion.webp?v=1",
        bloodRake: "assets/images/lion_pose_blood_rake.webp?v=1",
        roar: "assets/images/lion_pose_roar.webp?v=1",
        pounce: "assets/images/lion_pose_pounce.webp?v=1",
        fangBite: "assets/images/lion_pose_fang_bite.webp?v=1",
        crimsonUlt: "assets/images/lion_pose_crimson_ult.webp?v=1",
    };

    const MALACOR_POSES = {
        cleave: "assets/images/malacor_pose_cleave.webp?v=1",
        tremor: "assets/images/malacor_pose_tremor.webp?v=1",
        aegis: "assets/images/malacor_pose_aegis.webp?v=1",
        judgment: "assets/images/malacor_pose_judgment.webp?v=1",
    };

    const OROCHI_POSES = {
        crush: "assets/images/orochi_pose_crush.webp?v=1",
        coilLash: "assets/images/orochi_pose_coil_lash.webp?v=1",
        inkVeil: "assets/images/orochi_pose_ink_veil.webp?v=1",
        maelstrom: "assets/images/orochi_pose_maelstrom.webp?v=1",
    };

    const MANTA_POSES = {
        starGlide: "assets/images/manta_pose_star_glide.webp?v=1",
        astralRipples: "assets/images/manta_pose_astral_ripples.webp?v=1",
        constellation: "assets/images/manta_pose_constellation.webp?v=1",
        celestialNova: "assets/images/manta_pose_celestial_nova.webp?v=1",
    };

    const FOX_POSES = {
        idle: "assets/images/boss_jiuwei_fox.webp?v=1",
        tailLash: "assets/images/fox_pose_tail_lash.webp?v=1",
        foxfire: "assets/images/fox_pose_foxfire.webp?v=1",
        charm: "assets/images/fox_pose_charm.webp?v=1",
        mirage: "assets/images/fox_pose_mirage.webp?v=1",
    };

    const WORLD_BOSS_DEFS = [
        {
            id: "jiuwei-fox",
            locId: "jiuwei-fox-lair",
            flagKey: "jiuweiFoxDefeated",
            continent: "north",
            name: "Jiuwei Fox",
            title: "Jiuwei Fox · Nine-Tailed Spirit",
            kicker: "MORTAL VILLAGE SHRINE SPIRIT",
            stageTitle: "Bamboo Shrine Clearing · Jiuwei Fox",
            nearName: "Mortal Village",
            nearId: "mortal-village",
            localTravelDays: 12,
            lore: "A graceful cream-furred nine-tailed fox haunting the lantern-lit bamboo grove northwest of Mortal Village. A worthy first trial for aspiring cultivators stepping beyond mortal hunts.",
            sprite: FOX_POSES.idle,
            arenaClass: "is-jiuwei-fox-arena",
            idleAnim: "wb-idle-prowl",
            phaseTwoLabel: "Phase II · Golden Foxfire",
            maxHp: 2400,
            baseAtk: 140,
            atkHpRatio: 0.08,
            defense: 0.05,
            rewardSS: 1200,
            matIds: ["jiuwei-fox-fur", "jiuwei-spirit-orb"],
            equipDrops: [
                { name: "Foxfire Lantern Pendant", slot: "Ring", tier: "Rare", price: 1850, stats: { vitality: 85, flatQiPerSec: 2.5 }, desc: "A warm amber charm glowing with wisps of Jiuwei foxfire." },
                { name: "Nine-Tail Silk Cloak", slot: "Robe", tier: "Epic", price: 4200, stats: { vitality: 160, dodge: 0.02, strength: 45 }, desc: "Weightless cream mantle spun from moonlit spirit tails." },
            ],
            introLog: "Lanterns flare amber across the misty bamboo grove as the Jiuwei Fox fans its nine tails!",
            defeatTip: "Tip: Train your Foundation basics, equip Mortal Village gear, or brew a simple Qi pill before facing the Jiuwei Fox again.",
            moves: [
                { id: "tail-lash", name: "Nine-Tail Lash", tag: "Twin Whip", poseSrc: FOX_POSES.tailLash, anim: "wb-attack-sweep", fx: "fx-cyclone-lines", hits: 2, multiplier: 0.56, desc: "Two silken tail arcs sweep sharply across the clearing (0.56x each)." },
                { id: "foxfire-wisp", name: "Amber Foxfire", tag: "Spirit Burst", poseSrc: FOX_POSES.foxfire, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", multiplier: 1.08, desc: "Hurls shimmering golden foxfire straight toward your chest (1.08x)." },
                { id: "moonlit-charm", name: "Moonlit Charm", tag: "Spirit Surge", poseSrc: FOX_POSES.charm, anim: "wb-attack-cast", fx: "fx-orbit-tempest", multiplier: 1.0, empowerNext: true, desc: "Weaves drifting shrine petals to empower the next strike +25% (1.00x)." },
                { id: "mirage-flames", name: "Mirage Flames", tag: "Ultimate", poseSrc: FOX_POSES.mirage, anim: "wb-attack-ult", vfx: "vfx-burst-gold", fx: "fx-ult-monolith", multiplier: 1.48, pierce: true, ultimate: true, desc: "Coils golden ribbons of foxfire around a piercing phantom strike (1.48x)." },
            ],
        },
        {
            id: "malacor",
            locId: "malacor-lair",
            flagKey: "malacorDefeated",
            continent: "south",
            name: "Malacor",
            title: "Malacor · Spire Warden",
            kicker: "CRIMSON SPIRES GATEKEEPER",
            stageTitle: "Crimson Spires Ridge · Malacor Duel",
            nearName: "Crimson Spires",
            nearId: "crimson-spires",
            localTravelDays: 45,
            lore: "Colossal obsidian-armored sentinel standing vigil below Crimson Spires. Vanquish Malacor to break the southern ward and open deeper Beyond-Ashen cities.",
            sprite: "assets/images/boss_malacor.webp?v=1",
            arenaClass: "is-malacor-arena",
            idleAnim: "wb-idle-heavy",
            phaseTwoLabel: "Phase II · Spire Sovereign",
            maxHp: 272000,
            baseAtk: 6400,
            atkHpRatio: 0.14,
            defense: 0.14,
            rewardSS: 180000,
            matIds: ["malacor-citadel-slate", "malacor-spire-heart"],
            equipDrops: [
                { name: "Malacor Bastion Halberd", slot: "Weapon", tier: "Mythic", price: 165000, stats: { strength: 1680, vitality: 740 }, desc: "Heavy dark-iron halberd cracked from Malacor's shoulder armor." },
                { name: "Spire-Warden Cuirass", slot: "Robe", tier: "Legendary", price: 112000, stats: { vitality: 1180, strength: 420 }, desc: "Unbreaking citadel carapace cooled over basalt fires." },
            ],
            introLog: "Malacor rises from the crimson parapet, iron greaves shaking the fractured ridge!",
            defeatTip: "Tip: Forge gear infused with Northern Epic/Mythic materials or brew North-South hybrid pills before challenging Malacor again.",
            moves: [
                { id: "bastion-cleave", name: "Bastion Cleave", tag: "Heavy Strike", poseSrc: MALACOR_POSES.cleave, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", multiplier: 1.05, desc: "A brutal downward sweep carved straight through basalt (1.05x)." },
                { id: "spire-tremor", name: "Spire Tremor", tag: "Double Quake", poseSrc: MALACOR_POSES.tremor, anim: "wb-attack-sweep", fx: "fx-cyclone-lines", hits: 2, multiplier: 0.66, desc: "Shockwaves ripple twice beneath the stone ridge (0.66x each)." },
                { id: "citadel-aegis", name: "Citadel Aegis", tag: "Iron Surge", poseSrc: MALACOR_POSES.aegis, anim: "wb-attack-cast", fx: "fx-orbit-tempest", multiplier: 1.24, empowerNext: true, desc: "Cracks red fissures to empower the next strike +25% (1.24x)." },
                { id: "crimson-judgment", name: "Crimson Judgment", tag: "Ultimate", poseSrc: MALACOR_POSES.judgment, anim: "wb-attack-ult", vfx: "vfx-burst-gold", fx: "fx-ult-monolith", multiplier: 1.72, pierce: true, ultimate: true, desc: "A defense-piercing obsidian meteor drops across the bastion (1.72x)." },
            ],
        },
        {
            id: "demonic-lion-north",
            locId: "demonic-lion-north",
            flagKey: "demonicLionNorthDefeated",
            continent: "north",
            name: "Bloodfang Dread Lion",
            title: "Bloodfang Dread Lion",
            kicker: "NORTHERN DEMONIC APEX",
            stageTitle: "Blood-Moon Crags · Bloodfang Dread Lion",
            nearName: "Heavenly Demonic Cult",
            nearId: "heavenly-demonic-cult",
            localTravelDays: 45,
            lore: "A blood-soaked demon beast prowling the shattered crags outside the Heavenly Demonic Cult. Always awake and far deadlier than mortal hunts.",
            sprite: "assets/images/boss_demonic_lion.webp?v=1",
            arenaClass: "is-demonic-lion-arena",
            idleAnim: "wb-idle-prowl",
            phaseTwoLabel: "Phase II · Crimson Frenzy",
            maxHp: 391000,
            baseAtk: 8800,
            atkHpRatio: 0.16,
            defense: 0.16,
            rewardSS: 260000,
            matIds: ["bloodfang-lion-mane", "demonic-lion-heart"],
            equipDrops: [
                { name: "Bloodfang Rend Claws", slot: "Weapon", tier: "Mythic", price: 195000, stats: { strength: 2050, dodge: 0.04 }, desc: "Crimson-etched gauntlets steeped in dread-lion ferocity." },
                { name: "Dread-Mane Mantle", slot: "Robe", tier: "Legendary", price: 128000, stats: { vitality: 1420, strength: 640 }, desc: "Shaggy mane cloak radiating raw intimidating blood-qi." },
            ],
            introLog: "Bloodfang Dread Lion lets out a marrow-freezing roar beneath the scarlet moon!",
            defeatTip: "Tip: Strengthen your Qi Guard rotation and equip high-Vitality robes to weather the lion's twin claw combos.",
            moves: [
                { id: "blood-rake", name: "Blood Rake", tag: "Twin Rend", poseSrc: LION_POSES.bloodRake, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", hits: 2, multiplier: 0.65, desc: "Two savage crimson claw arcs lash across your chest (0.65x each)." },
                { id: "howl-of-dread", name: "Howl of Dread", tag: "Frenzy Surge", poseSrc: LION_POSES.roar, anim: "wb-attack-cast", fx: "fx-orbit-tempest", multiplier: 1.15, empowerNext: true, desc: "Deafening blood-roar empowering the next pounce +25% (1.15x)." },
                { id: "moon-pounce", name: "Blood-Moon Pounce", tag: "Leaping Strike", poseSrc: LION_POSES.pounce, anim: "wb-attack-sweep", fx: "fx-cyclone-lines", multiplier: 1.32, desc: "Lunges airborne from the crag shadows with outstretched claws (1.32x)." },
                { id: "crimson-fang", name: "Crimson Fang Bite", tag: "Venomous Snap", poseSrc: LION_POSES.fangBite, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", multiplier: 1.44, desc: "Coils low and snaps blazing blood-qi jaws forward (1.44x)." },
                { id: "crimson-devour", name: "Crimson Devour", tag: "Ultimate", poseSrc: LION_POSES.crimsonUlt, anim: "wb-attack-ult", vfx: "vfx-burst-ink-ult", fx: "fx-ult-monolith", multiplier: 1.80, pierce: true, ultimate: true, desc: "A brutal blood-qi mauling that tears straight through guard (1.80x)." },
            ],
        },
        {
            id: "orochi",
            locId: "orochi-lair",
            flagKey: "orochiDefeated",
            continent: "north",
            name: "Shell Hoarder Orochi",
            title: "Shell Hoarder Orochi",
            kicker: "EASTERN SEA LEVIATHAN",
            stageTitle: "Eastern Reef · Shell Hoarder Orochi",
            nearName: "Azure River City",
            nearId: "azure-river-city",
            localTravelDays: 55,
            lore: "Ancient deep-sea horror wearing a sunken galleon as armor east of Azure River City. Eight crushing tentacles churn the eastern bay into black foam.",
            sprite: "assets/images/boss_orochi.webp?v=1",
            arenaClass: "is-orochi-arena",
            idleAnim: "wb-idle-float",
            phaseTwoLabel: "Phase II · Abyssal Maelstrom",
            maxHp: 493000,
            baseAtk: 10500,
            atkHpRatio: 0.17,
            defense: 0.20,
            rewardSS: 340000,
            matIds: ["orochi-wreck-plate", "orochi-abyssal-ink"],
            equipDrops: [
                { name: "Shipwreck Aegis Ring", slot: "Ring", tier: "Mythic", price: 215000, stats: { vitality: 1950, dodge: 0.045, flatQiPerSec: 45 }, desc: "Salt-blackened iron signet torn from Orochi's galleon shell." },
                { name: "Abyssal Ink Staff", slot: "Weapon", tier: "Mythic", price: 235000, stats: { strength: 2280, xpMultiplier: 0.28 }, desc: "Coils with living black tide-qi at every swing." },
            ],
            introLog: "The sea splits apart as Shell Hoarder Orochi hoists a shattered warship above the waves!",
            defeatTip: "Tip: Orochi boasts heavy 20% shell armor. Wait for guard-shatter bursts and keep Vitality forged high.",
            moves: [
                { id: "timber-crush", name: "Timber Crush", tag: "Tentacle Slam", poseSrc: OROCHI_POSES.crush, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", multiplier: 1.12, desc: "A wreck-iron tentacle slams the rock shelf (1.12x)." },
                { id: "eight-coil-lash", name: "Eight-Coil Lash", tag: "Triple Whip", poseSrc: OROCHI_POSES.coilLash, anim: "wb-attack-sweep", fx: "fx-cyclone-lines", hits: 3, multiplier: 0.48, desc: "Three writhing limbs whip across the surf (0.48x each)." },
                { id: "black-ink-surge", name: "Abyssal Ink Veil", tag: "Tidal Surge", poseSrc: OROCHI_POSES.inkVeil, anim: "wb-attack-cast", fx: "fx-orbit-tempest", multiplier: 1.25, empowerNext: true, desc: "Coats the reef in blinding ink, empowering next blow +25% (1.25x)." },
                { id: "maelstrom-collapse", name: "Maelstrom Collapse", tag: "Ultimate", poseSrc: OROCHI_POSES.maelstrom, anim: "wb-attack-ult", vfx: "vfx-burst-ink-ult", fx: "fx-ult-monolith", multiplier: 1.88, pierce: true, ultimate: true, desc: "Drops the splintered hull in a guard-piercing whirlpool (1.88x)." },
            ],
        },
        {
            id: "manta-ray",
            locId: "manta-ray-lair",
            flagKey: "mantaRayDefeated",
            continent: "south",
            name: "Star-Map Manta Ray",
            title: "Star-Map Manta Ray",
            kicker: "CORAL ATOLL CELESTIAL",
            stageTitle: "Sea Rings Lagoon · Star-Map Manta Ray",
            nearName: "Sea Rings",
            nearId: "sea-rings",
            localTravelDays: 50,
            lore: "A serene yet terrifying sky-sea spirit drifting around the outer Sea Rings. Luminous constellations flicker across its wings before unleashing radiant squalls.",
            sprite: "assets/images/boss_manta_ray.webp?v=1",
            arenaClass: "is-manta-arena",
            idleAnim: "wb-idle-float",
            phaseTwoLabel: "Phase II · Astral Tide",
            maxHp: 612000,
            baseAtk: 13200,
            atkHpRatio: 0.18,
            defense: 0.18,
            rewardSS: 440000,
            matIds: ["manta-star-fin", "manta-constellation-core"],
            equipDrops: [
                { name: "Star-Map Wing Cloak", slot: "Robe", tier: "Mythic", price: 255000, stats: { dodge: 0.08, vitality: 2150, epiphany: 0.28 }, desc: "Weightless sea-silk mantle etched with shifting constellations." },
                { name: "Constellation Tide Boots", slot: "Boots", tier: "Mythic", price: 240000, stats: { dodge: 0.09, xpMultiplier: 0.32, flatQiPerSec: 52 }, desc: "Glides noiselessly over shallow coral reefs and night air." },
            ],
            introLog: "The lagoon glows silver as the Star-Map Manta Ray breaks the mirror surface beneath the stars!",
            defeatTip: "Tip: High dodge and swift Qi Guard timing reduce the manta's piercing Astral Nova.",
            moves: [
                { id: "star-glide", name: "Star-Fin Glide", tag: "Radiant Slice", poseSrc: MANTA_POSES.starGlide, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", multiplier: 1.15, desc: "Razor light-trails cut across the starlit lagoon (1.15x)." },
                { id: "astral-ripples", name: "Astral Ripples", tag: "Twin Wave", poseSrc: MANTA_POSES.astralRipples, anim: "wb-attack-sweep", fx: "fx-cyclone-lines", hits: 2, multiplier: 0.68, desc: "Two luminous tide arcs surge around the atoll (0.68x each)." },
                { id: "constellation-align", name: "Constellation Align", tag: "Starlight Surge", poseSrc: MANTA_POSES.constellation, anim: "wb-attack-cast", fx: "fx-orbit-tempest", multiplier: 1.28, empowerNext: true, desc: "Charts heaven's stars to empower the next strike +25% (1.28x)." },
                { id: "celestial-nova", name: "Celestial Nova", tag: "Ultimate", poseSrc: MANTA_POSES.celestialNova, anim: "wb-attack-ult", vfx: "vfx-burst-gold", fx: "fx-ult-monolith", multiplier: 1.92, pierce: true, ultimate: true, desc: "A blinding defense-piercing starfall illuminates the sea (1.92x)." },
            ],
        },
        {
            id: "demonic-lion-south",
            locId: "demonic-lion-south",
            flagKey: "demonicLionSouthDefeated",
            continent: "south",
            name: "Ashen-Blood Lion",
            title: "Ashen-Blood Lion",
            kicker: "ASHEN SECT CALDERA SOVEREIGN",
            stageTitle: "Ashen Cape · Ashen-Blood Lion",
            nearName: "Ashen Sect",
            nearId: "ashen-sect",
            localTravelDays: 45,
            lore: "An even deadlier kindred sovereign of the northern dread lion, tempered by volcanic ash beside Ashen Sect. Its sovereign marrow yields the strongest forge boosts in the realm.",
            sprite: "assets/images/boss_demonic_lion.webp?v=1",
            arenaClass: "is-demonic-lion-arena",
            idleAnim: "wb-idle-prowl",
            phaseTwoLabel: "Phase II · Ashen Sovereign",
            maxHp: 765000,
            baseAtk: 16500,
            atkHpRatio: 0.20,
            defense: 0.22,
            rewardSS: 560000,
            matIds: ["ashen-lion-fang", "ashen-sovereign-marrow"],
            equipDrops: [
                { name: "Ashen Sovereign Fang", slot: "Weapon", tier: "Mythic", price: 320000, stats: { strength: 2950, vitality: 1200, xpMultiplier: 0.35 }, desc: "Molten demonic fang carved from the apex lion of Ashen Cape." },
                { name: "Caldera Blood Signet", slot: "Ring", tier: "Mythic", price: 290000, stats: { strength: 1650, vitality: 1650, flatQiPerSec: 68 }, desc: "Pulses with sovereign heat whenever battle escalates." },
            ],
            introLog: "Ash erupts across the basalt cape as the Ashen-Blood Lion locks blazing scarlet eyes upon you!",
            defeatTip: "Tip: Bring boss-forged equipment from Malacor, Orochi, or the Star-Map Manta Ray before facing the Ashen-Blood Lion.",
            moves: [
                { id: "ashen-maul", name: "Ashen Maul", tag: "Twin Rend", poseSrc: LION_POSES.bloodRake, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", hits: 2, multiplier: 0.72, desc: "Two scorching claw strikes ignite your guard (0.72x each)." },
                { id: "caldera-roar", name: "Caldera Roar", tag: "Sovereign Surge", poseSrc: LION_POSES.roar, anim: "wb-attack-cast", fx: "fx-orbit-tempest", multiplier: 1.24, empowerNext: true, desc: "Bellows ember ash, empowering the next blow +25% (1.24x)." },
                { id: "cinder-pounce", name: "Cinder Pounce", tag: "Crushing Leap", poseSrc: LION_POSES.pounce, anim: "wb-attack-sweep", fx: "fx-cyclone-lines", multiplier: 1.40, desc: "Volcanic leap shattering the stone floor beneath you (1.40x)." },
                { id: "ashfang-rend", name: "Ashfang Rend", tag: "Blood Bite", poseSrc: LION_POSES.fangBite, anim: "wb-attack-lunge", fx: "fx-sleeve-wave", multiplier: 1.54, desc: "Snaps molten blood-qi jaws straight through stone (1.54x)." },
                { id: "sovereign-extinction", name: "Sovereign Extinction", tag: "Ultimate", poseSrc: LION_POSES.crimsonUlt, anim: "wb-attack-ult", vfx: "vfx-burst-ink-ult", fx: "fx-ult-monolith", multiplier: 2.02, pierce: true, ultimate: true, desc: "Unleashes the full fury of Ashen Cape through all defenses (2.02x)." },
            ],
        },
    ];

    const BOSS_BY_ID = new Map(WORLD_BOSS_DEFS.map(b => [b.id, b]));
    const BOSS_BY_LOC = new Map(WORLD_BOSS_DEFS.map(b => [b.locId, b]));
    const ALL_EQUIP_DROPS = WORLD_BOSS_DEFS.flatMap(b => b.equipDrops.map(eq => ({ ...eq, bossName: b.name })));

    // Preload boss idle & attack pose sprites quietly
    const preloaded = new Set();
    const preloadSrc = (src) => {
        if (!src || preloaded.has(src)) return;
        preloaded.add(src);
        const img = new Image();
        img.src = src;
    };
    WORLD_BOSS_DEFS.forEach(b => {
        preloadSrc(b.sprite);
        b.moves.forEach(m => { if (m.poseSrc) preloadSrc(m.poseSrc); });
    });

    let activeBossId = null;
    let dossierOpen = false;
    let dossierTicker = null;
    let battleState = null;
    let battleTimer = null;
    let battleSpeed = 1;
    let activeSubpanel = null;
    const animTimeouts = new Map();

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

    function formatCd(ms) {
        const s = Math.ceil(ms / 1000);
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m}m ${String(r).padStart(2, "0")}s`;
    }

    function ensureState() {
        if (typeof gameData === "undefined" || !gameData) return;
        WORLD_BOSS_DEFS.forEach(b => {
            if (typeof gameData[b.flagKey] !== "boolean") gameData[b.flagKey] = false;
        });
        if (!gameData.bossCooldowns || typeof gameData.bossCooldowns !== "object") {
            gameData.bossCooldowns = {};
        }
    }

    function isSouthernUnlocked() {
        return (typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked())
            || (typeof gameData !== "undefined" && gameData?.bossDefeated === true);
    }

    function getBossDef(idOrLocId) {
        return BOSS_BY_ID.get(idOrLocId) || BOSS_BY_LOC.get(idOrLocId) || null;
    }

    function isBossVisible(idOrLocId) {
        const b = getBossDef(idOrLocId);
        if (!b) return false;
        if (b.continent === "south") return isSouthernUnlocked();
        return true; // North bosses are visible right away!
    }

    function isBossDefeated(bossId) {
        ensureState();
        const b = getBossDef(bossId);
        if (!b) return false;
        return gameData?.[b.flagKey] === true;
    }

    function getCooldownMs(bossId) {
        ensureState();
        const b = getBossDef(bossId);
        if (!b) return 0;
        const until = Number(gameData.bossCooldowns?.[b.id] || 0);
        return Math.max(0, until - Date.now());
    }

    function isPlayerAtBoss(b) {
        if (!b || gameData.travelDestination || gameData.currentProvinceId !== b.locId) return false;
        if (typeof window.MAIN_QUEST?.isPlayerAtProvince === "function") {
            return window.MAIN_QUEST.isPlayerAtProvince(b.locId);
        }
        return true;
    }

    function isMobileVp() {
        if (typeof window.isMobileViewport === "function") return window.isMobileViewport();
        return window.innerWidth <= 760 || (window.innerHeight <= 500 && window.innerWidth <= 1100);
    }

    function getPlayerArts() {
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

    function grantEquipDrop(def, originLabel) {
        if (!def || !Array.isArray(gameData.inventory)) return false;
        if (gameData.inventory.some(it => it && it.name === def.name)) return false;
        gameData.inventory.push({
            id: `wb-${def.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
            name: def.name,
            slot: def.slot,
            tier: def.tier,
            rarity: def.tier,
            sellPrice: Math.round((def.price || 100000) * 0.45),
            equipped: false,
            stats: { ...def.stats },
            description: `${def.desc} (${originLabel})`,
            origin: originLabel,
        });
        if (typeof renderInventory === "function") renderInventory();
        return true;
    }

    function resolveItem(refOrName) {
        if (!refOrName) return null;
        const def = ALL_EQUIP_DROPS.find(it => it.name === refOrName);
        if (!def) return null;
        return {
            name: def.name,
            slot: def.slot,
            tier: def.tier,
            sellPrice: Math.round((def.price || 100000) * 0.45),
            description: `${def.desc} (${def.bossName} Drop)`,
            dodge: def.stats.dodge || 0,
            xpMultiplier: def.stats.xpMultiplier || 0,
            epiphany: def.stats.epiphany || 0,
            hpRegen: def.stats.hpRegen || 0,
        };
    }

    function ensureContainers() {
        let desktopPanel = document.getElementById("wbDossierPanel");
        if (!desktopPanel) {
            const cityRoute = document.getElementById("cityRoute");
            if (cityRoute) {
                desktopPanel = document.createElement("aside");
                desktopPanel.id = "wbDossierPanel";
                desktopPanel.className = "boss-dossier-panel hidden";
                desktopPanel.setAttribute("aria-label", "World boss details");
                cityRoute.appendChild(desktopPanel);
            }
        }
        let mobileDialog = document.getElementById("wbDossierDialog");
        if (!mobileDialog) {
            mobileDialog = document.createElement("dialog");
            mobileDialog.id = "wbDossierDialog";
            mobileDialog.className = "ascension-dialog boss-dossier-dialog";
            mobileDialog.setAttribute("aria-label", "World boss dossier");
            document.body.appendChild(mobileDialog);
        }
        let content = document.getElementById("wbDossierContent");
        if (!content) {
            content = document.createElement("div");
            content.id = "wbDossierContent";
            content.className = "boss-dossier-content";
        }
        let arenaDialog = document.getElementById("wbBattleDialog");
        if (!arenaDialog) {
            arenaDialog = document.createElement("dialog");
            arenaDialog.id = "wbBattleDialog";
            arenaDialog.className = "ascension-dialog boss-battle-dialog wb-battle-dialog mq-battle-dialog";
            arenaDialog.setAttribute("aria-label", "World boss duel arena");
            document.body.appendChild(arenaDialog);
        }
        return { desktopPanel, mobileDialog, content, arenaDialog };
    }

    function syncDossierContainer() {
        const { desktopPanel, mobileDialog, content } = ensureContainers();
        if (!content) return;
        if (isMobileVp()) {
            if (content.parentNode !== mobileDialog) mobileDialog.appendChild(content);
            if (desktopPanel) desktopPanel.classList.add("hidden");
        } else {
            if (desktopPanel && content.parentNode !== desktopPanel) desktopPanel.appendChild(content);
            if (mobileDialog?.open) mobileDialog.close();
            if (desktopPanel) desktopPanel.classList.toggle("hidden", !dossierOpen);
        }
    }

    function travelToBoss(boss) {
        if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) {
            if (typeof showToast === "function") showToast("Finish escorting the Supply Caravan before traveling!", true);
            return;
        }
        ensureState();
        if (!boss || !isBossVisible(boss.id)) return;
        if (typeof window.isImmortalRealm === "function" && window.isImmortalRealm() && typeof window.startImmortalTeleport === "function") {
            closeBossDossier();
            window.startImmortalTeleport(boss.locId, boss.name);
            return;
        }
        if (gameData.travelDestination) {
            if (typeof showToast === "function") showToast("Already traveling on the road.", true);
            return;
        }
        const originId = gameData.currentProvinceId || gameData.currentCity || "mortal-village";
        const travelDays = typeof window.getDynamicTravelDays === "function"
            ? window.getDynamicTravelDays(originId, boss.locId)
            : boss.localTravelDays;
        const mqPos = typeof window.MAIN_QUEST?.getPlayerCoordsOverride === "function"
            ? window.MAIN_QUEST.getPlayerCoordsOverride()
            : null;
        gameData.selectedEnemy = null;
        gameData.travelOriginId = originId;
        gameData.travelOriginX = (mqPos && Number.isFinite(mqPos.x)) ? mqPos.x : null;
        gameData.travelOriginY = (mqPos && Number.isFinite(mqPos.y)) ? mqPos.y : null;
        gameData.travelDestination = boss.locId;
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
        if (typeof showToast === "function") showToast(`Traveling to ${boss.name} (${travelDays}d)...`);
        closeBossDossier();
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true);
    }

    function populateDossier() {
        ensureState();
        const b = getBossDef(activeBossId);
        const { content } = ensureContainers();
        if (!b || !content) return;

        const atLair = isPlayerAtBoss(b);
        const cd = getCooldownMs(b.id);
        const defeated = isBossDefeated(b.id);
        const attrs = typeof getAttributes === "function" ? getAttributes() : { maxHealth: 10000 };
        const effectiveHp = Math.max(1000, attrs.maxHealth || 10000);
        const displayAtk = Math.max(b.baseAtk, Math.round(effectiveHp * b.atkHpRatio));
        const mats = (Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : []).filter(m => b.matIds.includes(m.id));
        const originId = gameData.currentProvinceId || gameData.currentCity || "mortal-village";
        const travelDays = typeof window.getDynamicTravelDays === "function"
            ? window.getDynamicTravelDays(originId, b.locId)
            : b.localTravelDays;

        const reqs = [
            {
                label: b.continent === "south"
                    ? (isSouthernUnlocked() ? "Beyond-Ashen Continent unlocked" : "Complete Breakseal Rebirth (Locked)")
                    : "Available immediately (No unlock required)",
                met: isBossVisible(b.id),
            },
            {
                label: atLair ? `Arrived at ${b.name}` : `Travel to ${b.name} on the map`,
                met: atLair,
            },
            {
                label: cd > 0 ? `Boss cooldown (${formatCd(cd)} remaining)` : `${b.name} duel ready (no cooldown)`,
                met: cd <= 0,
            },
        ];

        let actionLabel = "";
        let actionDisabled = false;
        if (!atLair) {
            const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
            const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
            const travelingHere = gameData.travelDestination === b.locId;
            const tpHere = tpState?.destId === b.locId;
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
                : (defeated ? `Rematch ${b.name}` : `Challenge ${b.name}`);
        }

        content.innerHTML = `
            <div class="boss-dossier-header">
                <img class="boss-dossier-portrait" src="${b.sprite}" alt="${esc(b.name)} portrait">
                <div class="boss-dossier-title-group">
                    <span class="boss-dossier-kicker">${esc(b.kicker)}</span>
                    <h3>${esc(b.title)}</h3>
                    <p class="boss-dossier-lore">${esc(b.lore)}</p>
                </div>
                <button id="wbDossierClose" class="w3-button boss-dossier-close" type="button" aria-label="Close boss dossier">×</button>
            </div>
            <div class="boss-dossier-stats">
                <div><span>Health: </span><b>${fmtNum(b.maxHp)}</b></div>
                <div><span>Strike Power: </span><b>${fmtNum(displayAtk)}</b></div>
                <div><span>Guard / Defense: </span><b>${Math.round(b.defense * 100)}%</b></div>
                <div><span>Status: </span><b>${defeated ? "Conquered" : "Untamed"}</b></div>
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
                    <h4>Cultivation Arts (${b.moves.length})</h4>
                </div>
                <ul class="boss-moves-preview-list">
                    ${b.moves.map(m => `<li><b>${esc(m.name)}</b><span>${esc(m.tag)}</span></li>`).join("")}
                </ul>
            </div>
            <div class="boss-dossier-section">
                <h4>Drops &amp; Blacksmith Boss Materials</h4>
                <div class="boss-dossier-loot-list">
                    <span class="boss-dossier-loot-pill">${fmtNum(b.rewardSS)} Spirit Stones</span>
                    <span class="boss-dossier-loot-pill">Exclusive Mythic Gear</span>
                    ${mats.map(m => `<span class="boss-dossier-loot-pill">${esc(m.name)} (${Math.round((m.dropChance || 0.5) * 100)}%)</span>`).join("")}
                </div>
            </div>
            ${cd > 0 ? `<p class="boss-cooldown-banner">Defeat cooldown active: ${formatCd(cd)} remaining before you may challenge ${esc(b.name)} again.</p>` : ""}
            <div class="boss-dossier-actions">
                <button id="wbDossierActionBtn" class="w3-button boss-challenge-btn" type="button" ${actionDisabled ? "disabled" : ""}>${esc(actionLabel)}</button>
            </div>
        `;

        content.querySelector("#wbDossierClose")?.addEventListener("click", closeBossDossier);
        content.querySelector("#wbDossierActionBtn")?.addEventListener("click", () => {
            if (!isPlayerAtBoss(b)) travelToBoss(b);
            else startBossBattle(b.id);
        });
    }

    function openBossDossier(idOrLocId) {
        ensureState();
        const b = getBossDef(idOrLocId);
        if (!b) return;
        if (!isBossVisible(b.id)) {
            if (typeof showToast === "function") showToast("Complete Breakseal Rebirth to reach Southern bosses.", true);
            return;
        }
        if (typeof window.closeBossDossier === "function") window.closeBossDossier();
        if (typeof window.SOUTHERN_EXPANSION?.closeSunWispDossier === "function") {
            window.SOUTHERN_EXPANSION.closeSunWispDossier();
        }
        const cityActions = document.getElementById("cityActions");
        if (cityActions) cityActions.open = false;

        activeBossId = b.id;
        dossierOpen = true;
        const { mobileDialog } = ensureContainers();
        syncDossierContainer();
        populateDossier();

        if (dossierTicker) clearInterval(dossierTicker);
        dossierTicker = setInterval(() => {
            if (!dossierOpen) {
                clearInterval(dossierTicker);
                dossierTicker = null;
                return;
            }
            syncDossierContainer();
            const desktopVisible = !isMobileVp();
            const mobileVisible = Boolean(document.getElementById("wbDossierDialog")?.open);
            if (!desktopVisible && !mobileVisible) {
                clearInterval(dossierTicker);
                dossierTicker = null;
                return;
            }
            populateDossier();
        }, 1000);

        if (isMobileVp() && mobileDialog) {
            mobileDialog.onclose = () => {
                if (isMobileVp()) dossierOpen = false;
            };
            if (!mobileDialog.open) mobileDialog.showModal();
        }
    }

    function closeBossDossier() {
        dossierOpen = false;
        if (dossierTicker) {
            clearInterval(dossierTicker);
            dossierTicker = null;
        }
        const desktopPanel = document.getElementById("wbDossierPanel");
        if (desktopPanel) desktopPanel.classList.add("hidden");
        const mobileDialog = document.getElementById("wbDossierDialog");
        if (mobileDialog?.open) mobileDialog.close();
    }

    function buildBattleMarkup(b) {
        const readyMonk = window.MONK_READY_IMG || "assets/images/monk_player_ready.webp?v=2";
        return `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="boss-battle-shell">
                <div class="boss-battle-topbar">
                    <span class="boss-battle-stage-title">${esc(b.stageTitle)}</span>
                    <span id="wbBattleTurnBadge" class="boss-battle-turn-badge">Turn 1</span>
                </div>
                <div id="wbBattleArena" class="boss-battle-arena ${b.arenaClass}">
                    <div id="wbBattleEnemyPlate" class="battle-hud-plate battle-hud-enemy">
                        <div class="battle-hud-row">
                            <strong class="battle-hud-name">${esc(b.name)}</strong>
                            <span id="wbBossPhaseTag" class="battle-hud-phase">Phase I</span>
                        </div>
                        <div class="battle-hp-track">
                            <span id="wbBossHpFill" class="battle-hp-fill battle-hp-boss"></span>
                        </div>
                        <div class="battle-hud-subrow">
                            <span id="wbBossHpText" class="battle-hp-text">HP 0 / 0</span>
                            <span id="wbBossStatusTag" class="battle-status-tag">Ready</span>
                        </div>
                    </div>

                    <div id="wbBossSpriteStage" class="battle-sprite-stage battle-stage-enemy">
                        <div class="battle-platform"></div>
                        <img id="wbBossBattleSprite" class="battle-sprite-img wb-boss-sprite ${b.idleAnim}" src="${b.sprite}" alt="${esc(b.name)}" draggable="false" referrerPolicy="no-referrer">
                        <img id="wbBossVfxOverlay" class="battle-vfx-img" src="assets/images/ink_slash_fx.webp?v=2" alt="" aria-hidden="true" referrerPolicy="no-referrer">
                        <div id="wbBossVfxFx" class="battle-fx-layer" aria-hidden="true"></div>
                        <div id="wbBossDamagePopup" class="battle-damage-popup" aria-live="off"></div>
                    </div>

                    <div id="wbPlayerSpriteStage" class="battle-sprite-stage battle-stage-player">
                        <div class="battle-platform"></div>
                        <img id="wbPlayerBattleSprite" class="battle-sprite-img" src="${readyMonk}" alt="Player cultivation monk" draggable="false" referrerPolicy="no-referrer">
                        <img id="wbPlayerVfxOverlay" class="battle-vfx-img" src="assets/images/ink_slash_fx.webp?v=2" alt="" aria-hidden="true" referrerPolicy="no-referrer">
                        <div id="wbPlayerVfxFx" class="battle-fx-layer" aria-hidden="true"></div>
                        <div id="wbPlayerDamagePopup" class="battle-damage-popup" aria-live="off"></div>
                    </div>

                    <div id="wbBattlePlayerPlate" class="battle-hud-plate battle-hud-player">
                        <div class="battle-hud-row">
                            <strong class="battle-hud-name">Disciple Monk</strong>
                            <span id="wbPlayerRealmTag" class="battle-hud-phase">Cultivator</span>
                        </div>
                        <div class="battle-hp-track">
                            <span id="wbPlayerHpFill" class="battle-hp-fill battle-hp-player"></span>
                        </div>
                        <div class="battle-hud-subrow">
                            <span id="wbPlayerHpText" class="battle-hp-text">HP 0 / 0</span>
                            <span id="wbPlayerStatusTag" class="battle-status-tag">Ready</span>
                        </div>
                        <div class="battle-momentum-row">
                            <span class="battle-momentum-label">Dao Momentum</span>
                            <div class="battle-momentum-track"><span id="wbPlayerMomentumFill" class="battle-momentum-fill"></span></div>
                            <span id="wbPlayerMomentumText" class="battle-momentum-pct">0%</span>
                        </div>
                    </div>
                </div>
                <div class="boss-battle-console">
                    <div class="boss-battle-dialogue">
                        <p id="wbBattleLogText" class="boss-battle-log-main"></p>
                        <p id="wbBattleNextText" class="boss-battle-log-next"></p>
                        <div id="wbBattleSubPanel" class="boss-battle-subpanel hidden"></div>
                    </div>
                    <div class="boss-battle-menu" role="group" aria-label="Boss battle controls">
                        <button id="wbBattleSpeedBtn" class="w3-button battle-menu-btn battle-btn-speed" type="button">Speed: ${battleSpeed}x</button>
                        <button id="wbBattleArtsBtn" class="w3-button battle-menu-btn battle-btn-arts" type="button">Arts</button>
                        <button id="wbBattleStatsBtn" class="w3-button battle-menu-btn battle-btn-stats" type="button">Stats</button>
                        <button id="wbBattleRetreatBtn" class="w3-button battle-menu-btn battle-btn-retreat" type="button">Retreat</button>
                    </div>
                </div>
            </div>
        `;
    }

    function cleanupBattleLoop() {
        if (battleTimer) {
            clearTimeout(battleTimer);
            battleTimer = null;
        }
        animTimeouts.forEach(t => clearTimeout(t));
        animTimeouts.clear();
        battleState = null;
        activeSubpanel = null;
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient");
    }

    function clearSpriteTimeout(key) {
        if (animTimeouts.has(key)) {
            clearTimeout(animTimeouts.get(key));
            animTimeouts.delete(key);
        }
    }

    function triggerPlayerAnim(animClass, strikeSrc, readySrc) {
        const el = document.getElementById("wbPlayerBattleSprite");
        if (!el) return;
        clearSpriteTimeout("player");
        if (strikeSrc) el.src = strikeSrc;
        el.className = "battle-sprite-img";
        void el.offsetWidth;
        el.classList.add(animClass);
        const ms = Math.max(110, Math.round(880 / battleSpeed));
        const tid = setTimeout(() => {
            animTimeouts.delete("player");
            if (el) el.src = readySrc;
        }, ms);
        animTimeouts.set("player", tid);
    }

    function triggerBossAnim(b, phaseClass, holdMs = null, poseSrc = null) {
        const el = document.getElementById("wbBossBattleSprite");
        if (!el) return;
        clearSpriteTimeout("boss");
        if (poseSrc) el.src = poseSrc;
        el.className = `battle-sprite-img wb-boss-sprite`;
        void el.offsetWidth;
        el.classList.add(phaseClass);
        if (phaseClass !== "wb-defeat") {
            const ms = holdMs ?? Math.max(180, Math.round(850 / battleSpeed));
            const tid = setTimeout(() => {
                animTimeouts.delete("boss");
                if (el && battleState && !battleState.finished) {
                    el.src = b.sprite;
                    el.className = `battle-sprite-img wb-boss-sprite ${b.idleAnim}`;
                }
            }, ms);
            animTimeouts.set("boss", tid);
        }
    }

    function triggerVfx(vfxId, fxId, art) {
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

    function showPopup(popupId, text, variant = "") {
        const el = document.getElementById(popupId);
        if (!el) return;
        el.textContent = text;
        el.className = `battle-damage-popup${variant ? ` ${variant}` : ""}`;
        void el.offsetWidth;
        el.classList.add("show-dmg");
    }

    function getNextPlayerArt(s) {
        const arts = getPlayerArts();
        if (s.playerMomentum >= 100) return arts.find(a => a.ultimate) || arts[arts.length - 1];
        const rot = arts.filter(a => !a.ultimate);
        return rot[s.playerCycleIndex % rot.length];
    }

    function getNextBossMove(s) {
        return s.boss.moves[s.bossCycleIndex % s.boss.moves.length];
    }

    function renderHud() {
        const s = battleState;
        if (!s) return;
        const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
        const setW = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`; };

        setTxt("wbBattleTurnBadge", `Turn ${s.turn}`);
        const phaseTwo = s.bossHp <= s.bossMaxHp * 0.55;
        setTxt("wbBossPhaseTag", phaseTwo ? s.boss.phaseTwoLabel : "Phase I");
        setW("wbBossHpFill", (s.bossHp / s.bossMaxHp) * 100);
        setTxt("wbBossHpText", `HP ${fmtNum(s.bossHp)} / ${fmtNum(s.bossMaxHp)}`);
        setTxt("wbBossStatusTag", s.bossShatterTurns > 0 ? "Guard Shattered" : (s.bossEmpowered ? "Surging" : "Ready"));

        setTxt("wbPlayerRealmTag", s.realmName);
        setW("wbPlayerHpFill", (s.playerHp / s.playerMaxHp) * 100);
        setTxt("wbPlayerHpText", `HP ${fmtNum(s.playerHp)} / ${fmtNum(s.playerMaxHp)}`);
        setTxt("wbPlayerStatusTag", s.playerGuard > 0 ? "Qi Guard" : "Focused");
        setW("wbPlayerMomentumFill", s.playerMomentum);
        setTxt("wbPlayerMomentumText", `${s.playerMomentum}%`);

        setTxt("wbBattleLogText", s.lastLog);
        const nextArt = s.actor === "player" ? getNextPlayerArt(s) : getNextBossMove(s);
        setTxt("wbBattleNextText", s.actor === "player"
            ? `Next Monk Art: ${nextArt.name}`
            : `Incoming ${s.boss.name} Art: ${nextArt.name}`);
    }

    function scheduleNextTurn(delayMs = null) {
        if (battleTimer) clearTimeout(battleTimer);
        if (!battleState || battleState.finished) return;
        const speedDelay = battleSpeed === 8 ? 190 : (battleSpeed === 4 ? 360 : (battleSpeed === 2 ? 700 : 1380));
        battleTimer = setTimeout(stepTurn, delayMs ?? speedDelay);
    }

    function toggleSpeed() {
        const idx = BATTLE_SPEEDS.indexOf(battleSpeed);
        battleSpeed = BATTLE_SPEEDS[(idx + 1) % BATTLE_SPEEDS.length];
        const btn = document.getElementById("wbBattleSpeedBtn");
        if (btn) btn.textContent = `Speed: ${battleSpeed}x`;
    }

    function toggleSubpanel(mode) {
        const panel = document.getElementById("wbBattleSubPanel");
        if (!panel) return;
        if (activeSubpanel === mode && !panel.classList.contains("hidden")) {
            activeSubpanel = null;
            panel.classList.add("hidden");
            return;
        }
        activeSubpanel = mode;
        panel.replaceChildren();
        if (mode === "arts") {
            const heading = document.createElement("div");
            heading.innerHTML = "<strong>Monk Cultivation Arts:</strong>";
            panel.appendChild(heading);
            getPlayerArts().forEach(art => {
                const line = document.createElement("div");
                line.textContent = `• ${art.name} (${art.tag}): ${art.description}`;
                panel.appendChild(line);
            });
        } else if (battleState) {
            const s = battleState;
            [
                `Monk Strength: ${fmtNum(s.playerStrength)} · Dodge: ${Math.round(s.playerDodge * 100)}%`,
                `Monk Guard: ${Math.round(s.playerGuard * 100)}% · Dao Momentum: ${s.playerMomentum}%`,
                `${s.boss.name} Defense: ${Math.round(Math.max(0, s.bossDefense - (s.bossShatterTurns > 0 ? 0.08 : 0)) * 100)}%`,
            ].forEach(text => {
                const line = document.createElement("div");
                line.textContent = text;
                panel.appendChild(line);
            });
        }
        panel.classList.remove("hidden");
    }

    function retreatFromBattle() {
        const bName = battleState?.boss?.name || "boss";
        cleanupBattleLoop();
        const dialog = document.getElementById("wbBattleDialog");
        if (dialog?.open) dialog.close();
        if (typeof showToast === "function") showToast(`Retreated cleanly from ${bName}.`);
    }

    function handleDefeat() {
        const s = battleState;
        const b = s?.boss;
        const turns = s?.turn || 0;
        const bossHp = s?.bossHp || 0;
        const bossMaxHp = s?.bossMaxHp || b?.maxHp || 100000;
        cleanupBattleLoop();
        const dialog = document.getElementById("wbBattleDialog");
        if (dialog?.open) dialog.close();
        if (!b) return;
        ensureState();
        gameData.bossCooldowns[b.id] = Date.now() + BOSS_COOLDOWN_MS;
        if (typeof window.addBattleEntry === "function") {
            window.addBattleEntry({
                result: "defeat",
                year: typeof window.daysToYears === "function" ? window.daysToYears(gameData.days) : 0,
                enemy: b.name,
                message: `Defeated by ${b.name}. Train stronger, forge boss materials, and rematch after 15 minutes.`,
                item: null,
            });
        }
        if (typeof showToast === "function") showToast(`Defeated by ${b.name} · 15:00 cooldown before rematch.`, true);
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();

        if (typeof window.showBossDefeatModal === "function") {
            window.showBossDefeatModal({
                bossName: b.name,
                kicker: "WORLD BOSS DEFEAT",
                title: `Fallen Before ${b.name}`,
                portraitSrc: b.sprite,
                lead: `${b.name} overpowered your defenses at ${b.stageTitle.split("·")[0].trim()}. Recover your strength and challenge again in 15 minutes.`,
                stats: [
                    ["Turns Survived", `${turns} Turns`],
                    [`${b.name} Remaining`, `${fmtNum(bossHp)} / ${fmtNum(bossMaxHp)} HP`],
                    ["Rematch Cooldown", "15:00 Minutes"],
                ],
                tip: b.defeatTip,
                onInspect: () => openBossDossier(b.id),
            });
        }
    }

    function finishVictory(b) {
        cleanupBattleLoop();
        const dialog = document.getElementById("wbBattleDialog");
        if (dialog?.open) dialog.close();
        if (!b) return;
        ensureState();
        const firstKill = !gameData[b.flagKey];
        gameData[b.flagKey] = true;
        gameData.bossCooldowns[b.id] = Date.now() + BOSS_COOLDOWN_MS;

        gameData.coins = (gameData.coins || 0) + b.rewardSS;
        const droppedMats = [];
        b.matIds.forEach((matId, idx) => {
            const def = (window.MATERIAL_DATA || []).find(m => m.id === matId);
            if (!def) return;
            if (Math.random() < (def.dropChance || 0.6) || (firstKill && idx === 0)) {
                if (typeof window.addMaterial === "function") window.addMaterial(matId, 1);
                droppedMats.push(def.name);
            }
        });

        let equipDrop = "";
        if (Math.random() < (firstKill ? 0.85 : 0.45)) {
            const pool = b.equipDrops.filter(it => !gameData.inventory.some(inv => inv && inv.name === it.name));
            const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
            if (pick && grantEquipDrop(pick, `${b.name} Drop`)) {
                equipDrop = ` + ${pick.name}`;
            }
        }

        const unlockNote = (firstKill && b.id === "malacor")
            ? " Deeper Southern Continent cities are now ready to unlock!"
            : "";
        const matSummary = droppedMats.length ? droppedMats.join(", ") : "Boss Essence";
        if (typeof window.addBattleEntry === "function") {
            window.addBattleEntry({
                result: "victory",
                year: typeof window.daysToYears === "function" ? window.daysToYears(gameData.days) : 0,
                enemy: b.name,
                message: `Vanquished ${b.name}! +${fmtNum(b.rewardSS)} SS · ${matSummary}${equipDrop}.${unlockNote}`,
                item: equipDrop ? equipDrop.replace(/^ \+ /, "") : null,
            });
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("broker-crate-jackpot");
        if (typeof showToast === "function") showToast(`${b.name} defeated! +${fmtNum(b.rewardSS)} SS & ${matSummary}${equipDrop}${unlockNote}`);
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
        if (typeof window.renderProvincePins === "function") window.renderProvincePins();
        if (typeof window.populateSectDropdown === "function") window.populateSectDropdown();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
    }

    function stepTurn() {
        const s = battleState;
        if (!s || s.finished) return;
        const b = s.boss;
        const readyMonk = window.MONK_READY_IMG || "assets/images/monk_player_ready.webp?v=2";

        if (s.actor === "player") {
            const art = getNextPlayerArt(s);
            if (art.ultimate) s.playerMomentum = 0;
            else {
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
                showPopup("wbPlayerDamagePopup", `+${fmtNum(heal)} HP`, "dmg-heal");
                extraNote = ` Restored ${fmtNum(heal)} HP!`;
            } else if (art.lifesteal && totalDamage > 0) {
                const heal = Math.round(totalDamage * art.lifesteal);
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal);
                showPopup("wbPlayerDamagePopup", `+${fmtNum(heal)} HP`, "dmg-heal");
                extraNote = ` Absorbed ${fmtNum(heal)} HP!`;
            }
            if (art.shatterTurns) {
                s.bossShatterTurns = art.shatterTurns;
                extraNote = ` ${b.name} guard shattered!`;
            }

            triggerPlayerAnim(art.anim || (art.healPct ? "anim-guard-pulse" : "anim-player-lunge"), art.poseSrc || readyMonk, readyMonk);
            triggerBossAnim(b, s.bossHp <= 0 ? "wb-defeat" : "wb-hurt");
            triggerVfx("wbBossVfxOverlay", "wbBossVfxFx", art);
            showPopup("wbBossDamagePopup", `-${fmtNum(totalDamage)}${critOccurred ? "!" : ""}`, critOccurred ? "dmg-crit" : "");
            s.lastLog = `Turn ${s.turn} · You cast ${art.name}! Dealt ${fmtNum(totalDamage)} damage.${extraNote}`;

            if (s.bossHp <= 0) {
                s.finished = true;
                renderHud();
                setTimeout(() => finishVictory(b), Math.max(260, Math.round(980 / battleSpeed)));
                return;
            }
            s.actor = "boss";
            renderHud();
            scheduleNextTurn();
            return;
        }

        // Boss automatic turn with 2-beat Windup -> Attack animation
        const move = getNextBossMove(s);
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
            if (Math.random() < s.playerDodge) dodgedHits += 1;
            else {
                landedHits += 1;
                const variance = 0.9 + Math.random() * 0.2;
                totalDamage += Math.round(s.bossAttack * move.multiplier * empowerMult * guardMult * variance);
            }
        }

        // Beat 1: telegraph windup
        triggerBossAnim(b, "wb-windup", Math.max(120, Math.round(280 / battleSpeed)));
        s.lastLog = `Turn ${s.turn} · ${b.name} gathers power for ${move.name}...`;
        renderHud();

        const strikeDelay = Math.max(120, Math.round(270 / battleSpeed));
        battleTimer = setTimeout(() => {
            if (!battleState || battleState.finished) return;
            s.playerHp = Math.max(0, s.playerHp - totalDamage);
            triggerBossAnim(b, move.anim || "wb-attack-lunge", Math.max(280, Math.round(880 / battleSpeed)), move.poseSrc || null);

            if (landedHits > 0) {
                const pEl = document.getElementById("wbPlayerBattleSprite");
                if (pEl) {
                    pEl.className = "battle-sprite-img";
                    void pEl.offsetWidth;
                    pEl.classList.add("anim-hit-shake");
                }
                triggerVfx("wbPlayerVfxOverlay", "wbPlayerVfxFx", move);
                showPopup("wbPlayerDamagePopup", `-${fmtNum(totalDamage)}`, move.ultimate ? "dmg-crit" : "");
            } else {
                showPopup("wbPlayerDamagePopup", "Dodged!", "dmg-dodge");
            }

            if (landedHits === 0) {
                s.lastLog = `Turn ${s.turn} · ${b.name} unleashes ${move.name}, yet you evaded cleanly!`;
            } else {
                const evadePart = dodgedHits > 0 ? ` (${dodgedHits} evaded)` : "";
                s.lastLog = `Turn ${s.turn} · ${b.name} casts ${move.name}! Took ${fmtNum(totalDamage)} damage${evadePart}.`;
            }

            if (s.playerHp <= 0) {
                s.finished = true;
                renderHud();
                setTimeout(handleDefeat, Math.max(200, Math.round(850 / battleSpeed)));
                return;
            }
            s.actor = "player";
            s.turn += 1;
            renderHud();
            scheduleNextTurn();
        }, strikeDelay);
    }

    function startBossBattle(idOrLocId) {
        const b = getBossDef(idOrLocId);
        if (!b) return;
        if (!isPlayerAtBoss(b)) {
            if (typeof showToast === "function") showToast(`Travel to ${b.name} first.`, true);
            return;
        }
        if (getCooldownMs(b.id) > 0) {
            if (typeof showToast === "function") showToast(`${b.name} is still recovering on cooldown.`, true);
            return;
        }
        closeBossDossier();
        const attrs = typeof getAttributes === "function" ? getAttributes() : { maxHealth: 10000, strength: 1000, dodge: 0.05 };
        const playerMaxHp = Math.max(2000, Math.round(attrs.maxHealth || 10000));
        const realmName = (Array.isArray(window.cultivationRealms) && window.cultivationRealms[gameData.realmIndex]?.name) || "Cultivator";
        const bossAttack = Math.max(b.baseAtk, Math.round(playerMaxHp * b.atkHpRatio));

        battleState = {
            boss: b,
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
            bossHp: b.maxHp,
            bossMaxHp: b.maxHp,
            bossAttack,
            bossDefense: b.defense,
            bossShatterTurns: 0,
            bossEmpowered: false,
            bossCycleIndex: 0,
            realmName,
            lastLog: b.introLog,
        };
        activeSubpanel = null;
        const { arenaDialog } = ensureContainers();
        arenaDialog.innerHTML = buildBattleMarkup(b);
        arenaDialog.querySelector("#wbBattleSpeedBtn")?.addEventListener("click", toggleSpeed);
        arenaDialog.querySelector("#wbBattleArtsBtn")?.addEventListener("click", () => toggleSubpanel("arts"));
        arenaDialog.querySelector("#wbBattleStatsBtn")?.addEventListener("click", () => toggleSubpanel("stats"));
        arenaDialog.querySelector("#wbBattleRetreatBtn")?.addEventListener("click", retreatFromBattle);
        arenaDialog.onclose = () => cleanupBattleLoop();

        renderHud();
        if (!arenaDialog.open) arenaDialog.showModal();
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("battle");
        scheduleNextTurn(900);
    }

    window.WORLD_BOSSES = {
        list: WORLD_BOSS_DEFS,
        getBossList: () => WORLD_BOSS_DEFS,
        getBossDef,
        getBossByLocId: id => BOSS_BY_LOC.get(id) || null,
        isBossVisible,
        isBossDefeated,
        openBossDossier,
        closeBossDossier,
        startBossBattle,
        resolveItem,
    };
})();
