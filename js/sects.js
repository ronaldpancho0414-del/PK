/* Sect Domain Map, 8 Great Sects with working rank-scaled passives,
   9 unique 30-minute rotating missions (max 6 active, no duplicates),
   and improved Merit-gated fixed branching dialogue (no AI, zero em-dashes). */
(function () {
    "use strict";

    const QUEST_REFRESH_MS = 30 * 60 * 1000;
    const MAX_ACTIVE_QUESTS = 6;
    const QUESTS_PER_BOARD = 9;
    const LEAVE_COOLDOWN_DAYS = 3 * 365;
    const REJOIN_COOLDOWN_DAYS = 7 * 365;

    const SECT_RANKS = [
        { tier: 0, title: "Junior Disciple", meritReq: 0, mult: 1.0 },
        { tier: 1, title: "Outer Disciple", meritReq: 50, mult: 1.25 },
        { tier: 2, title: "Inner Disciple", meritReq: 200, mult: 1.5 },
        { tier: 3, title: "Core Disciple", meritReq: 600, mult: 2.0 },
        { tier: 4, title: "Sect Elder", meritReq: 1500, mult: 2.6 },
        { tier: 5, title: "Patriarch", meritReq: 3500, mult: 3.5 },
    ];

    const SECT_DATA = [
        {
            id: "lotus-pavilion",
            name: "Lotus Pavilion",
            banner: "assets/sects/lotus-pavilion.webp",
            accent: "#e88fb0",
            alignment: "Righteous",
            focus: "Spirit Qi & Longevity",
            established: "Year 1420",
            founder: "Saintess Lin Yao",
            currentLeader: "Pavilion Master Su Mei",
            x: 18,
            y: 34,
            travelDays: 4,
            summary: "A tranquil lakeside order famed for purifying meridians, nurturing spirit lotuses, and extending mortal lifespans through gentle petal mantras.",
            history: "Founded beside the Mirror-Pink Basin after Saintess Lin Yao calmed a qi-storm with a single blooming lotus. For centuries, cultivators seeking unbroken foundations have sought refuge inside its drifting pavilions.",
            tenets: ["Preserve balance before pride.", "Refine the vessel gently, endure eternally.", "Aid worthy travelers who respect the basin."],
            passiveBase: { qiMult: 0.14, lifespanPct: 0.10 },
            passiveLabel: "+14% Spirit Qi/day, +10% Lifespan (scales with rank)",
            members: [
                { name: "Disciple Xiaoyu", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.2k", atk: "140", style: "Petal Step", rewardMerit: 22, rewardSS: 450, greeting: "Greetings, fellow cultivator. Have you come to admire the Mirror Basin?" },
                { name: "Senior Sister Qing", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "4.8k", atk: "420", style: "Pink Mist Silk", rewardMerit: 55, rewardSS: 1800, greeting: "Steady your breathing before stepping onto the lotus bridge." },
                { name: "Core Heir Wan", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "14k", atk: "1.1k", style: "Nine-Petal Mirror", rewardMerit: 110, rewardSS: 5500, greeting: "Only calm hearts can trace the ripple of a falling bloom." },
                { name: "Elder Han", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "42k", atk: "3.2k", style: "Dewdrop Sutra", rewardMerit: 210, rewardSS: 16000, greeting: "The pavilion remembers every vow spoken beneath these blossoms." },
                { name: "Su Mei", rankTier: 5, title: "Pavilion Master", meritReq: 3500, hp: "120k", atk: "8.8k", style: "Eternal Lotus Domain", rewardMerit: 420, rewardSS: 48000, greeting: "Show me whether your Dao blooms in peace or falters under pressure." },
            ],
        },
        {
            id: "emerald-bamboo",
            name: "Emerald Bamboo",
            banner: "assets/sects/emerald-bamboo.webp",
            accent: "#6ec982",
            alignment: "Righteous",
            focus: "Alchemy & Vitality",
            established: "Year 986",
            founder: "Herb Sage Shen Wu",
            currentLeader: "Grandmaster Wei Lin",
            x: 37,
            y: 22,
            travelDays: 5,
            summary: "Hidden deep within whistling jade groves, this valley refines peerless pills and cultivates unyielding vitality drawn from ancient bamboo roots.",
            history: "When plague swept the lower river plains, Herb Sage Shen Wu planted twelve spirit shoots that healed the land. The grove grew into an endless forest shielding the sect's terraced cauldrons.",
            tenets: ["Every root has a cure.", "Patience outlasts fierce flame.", "Waste neither herb nor breath."],
            passiveBase: { vitMult: 0.14, qiMult: 0.08 },
            passiveLabel: "+14% VIT, +8% Spirit Qi/day (scales with rank)",
            members: [
                { name: "Apprentice Lu", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.4k", atk: "125", style: "Bamboo Staff Sweep", rewardMerit: 22, rewardSS: 450, greeting: "Mind the young shoots along the footpath. They drink the morning mist." },
                { name: "Pill Maker Tang", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "5.2k", atk: "390", style: "Verdant Vine Whip", rewardMerit: 55, rewardSS: 1800, greeting: "Too much heat ruins a good pill, and too much haste ruins a fight." },
                { name: "Grove Warden Bo", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "16k", atk: "1.05k", style: "Jade Stalk Shield", rewardMerit: 110, rewardSS: 5500, greeting: "Bend like bamboo in the gale, and strike back when it fades." },
                { name: "Elder Zhi", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "48k", atk: "3.0k", style: "Evergreen Pulse", rewardMerit: 210, rewardSS: 16000, greeting: "Let us see how sturdy your vitality has become." },
                { name: "Wei Lin", rankTier: 5, title: "Grandmaster", meritReq: 3500, hp: "135k", atk: "8.2k", style: "Thousand-Stalk Forest", rewardMerit: 420, rewardSS: 48000, greeting: "Life and poison share the same root. Step forward and learn the difference." },
            ],
        },
        {
            id: "mount-hua-sect",
            name: "Mount Hua Sect",
            banner: "assets/sects/mount-hua-sect.webp",
            accent: "#d5dac0",
            alignment: "Righteous",
            focus: "Sword Arts & Precision",
            established: "Year 615",
            founder: "Sword Ancestor Bai Chen",
            currentLeader: "Sect Master Chung Myung",
            x: 61,
            y: 23,
            travelDays: 6,
            summary: "Perched upon jagged mist-wrapped spires, Mount Hua disciples hone swift plum-blossom swordplay that pierces heavens and shatters defenses.",
            history: "Carved into five sheer granite peaks, Mount Hua rose to legend during the Great Ridge War when a lone ancestor held the pass for seven nights with a single rusted blade.",
            tenets: ["One clean cut ends ten doubts.", "Honor the sword, never boast of it.", "Climb higher when the wind grows harsh."],
            passiveBase: { strMult: 0.16, huntRewardMult: 0.08 },
            passiveLabel: "+16% STR, +8% Hunt SS (scales with rank)",
            members: [
                { name: "Junior Disciple Jin", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.1k", atk: "165", style: "Pine-Twig Thrust", rewardMerit: 24, rewardSS: 480, greeting: "Three hundred swings before breakfast. Are you ready to spar?" },
                { name: "Senior Brother Yoon", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "4.6k", atk: "490", style: "Plum Petal Flurry", rewardMerit: 58, rewardSS: 1950, greeting: "Your footwork tells me more than your words ever could." },
                { name: "Sword Heir Baek", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "13.5k", atk: "1.35k", style: "Five-Peak Draw", rewardMerit: 115, rewardSS: 5800, greeting: "If you hesitate for half a breath, the peak claims victory." },
                { name: "Elder Hyun", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "39k", atk: "3.8k", style: "Ridge-Splitting Arc", rewardMerit: 220, rewardSS: 17000, greeting: "Our blades remember every storm we endured on these cliffs." },
                { name: "Chung Myung", rankTier: 5, title: "Sect Master", meritReq: 3500, hp: "118k", atk: "10.2k", style: "Twenty-Four Plum Swords", rewardMerit: 450, rewardSS: 52000, greeting: "Draw your weapon! Let us see if Mount Hua's spirit moves you." },
            ],
        },
        {
            id: "radiant-sun",
            name: "Radiant Sun",
            banner: "assets/sects/radiant-sun.webp",
            accent: "#f5c24f",
            alignment: "Righteous",
            focus: "Solar Flame & Might",
            established: "Year 1264",
            founder: "Solar Sovereign Zhao Yan",
            currentLeader: "Daybreak Master Li Hao",
            x: 83,
            y: 34,
            travelDays: 6,
            summary: "Built atop golden mountain ridges facing dawn, Radiant Sun disciples harness blazing solar qi to overwhelm darkness and crush fortified foes.",
            history: "Legends say Zhao Yan caught the first ray of the solstice sun inside a bronze mirror, founding a lineage dedicated to burning away miasma across the eastern valleys.",
            tenets: ["Stand openly in the light.", "Burn doubt, spare the innocent.", "Never dim your resolve before adversity."],
            passiveBase: { xpMult: 0.14, strMult: 0.08 },
            passiveLabel: "+14% XP Gain, +8% STR (scales with rank)",
            members: [
                { name: "Torchbearer Ming", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.3k", atk: "155", style: "Dawn Flare Punch", rewardMerit: 24, rewardSS: 480, greeting: "Welcome to the Sun Ridge. Feel that warmth in your qi?" },
                { name: "Disciple Fei", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "5.0k", atk: "460", style: "Sunray Palm", rewardMerit: 58, rewardSS: 1900, greeting: "No shadow survives midday. Keep your guard high." },
                { name: "Sun Blade Rong", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "15k", atk: "1.28k", style: "Golden Zenith Slash", rewardMerit: 115, rewardSS: 5800, greeting: "Heat tempers gold. Let us test what kind of steel you are." },
                { name: "Elder Shen", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "44k", atk: "3.6k", style: "Solar Halo Burst", rewardMerit: 220, rewardSS: 17000, greeting: "Only fearless posture channels the noon sun cleanly." },
                { name: "Li Hao", rankTier: 5, title: "Daybreak Master", meritReq: 3500, hp: "128k", atk: "9.8k", style: "Sovereign Dawn Mandate", rewardMerit: 450, rewardSS: 52000, greeting: "Face the blaze without flinching, and earn the right to walk beside us." },
            ],
        },
        {
            id: "lunar-shadow",
            name: "Lunar Shadow",
            banner: "assets/sects/lunar-shadow.webp",
            accent: "#a992f0",
            alignment: "Unorthodox",
            focus: "Stealth & Dodge",
            established: "Year 1108",
            founder: "Crescent Lady Ye Ning",
            currentLeader: "Night Sovereign Gu Yan",
            x: 22,
            y: 66,
            travelDays: 5,
            summary: "A secretive nocturnal pavilion operating beneath crescent skies, mastering illusory steps, silent strikes, and razor-sharp night senses.",
            history: "Born in the shadow of a shattered imperial palace, Lunar Shadow gathers orphans, scouts, and wanderers who prefer unseen victory over loud glory.",
            tenets: ["Move like moonlight on water.", "Never strike twice from the same angle.", "Secrets hold sharper edges than steel."],
            passiveBase: { dodgeAdd: 0.04, huntRewardMult: 0.14 },
            passiveLabel: "+4% Dodge, +14% Hunt SS (scales with rank)",
            members: [
                { name: "Night Scout Ying", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.0k", atk: "160", style: "Bat-Wing Dart", rewardMerit: 24, rewardSS: 520, greeting: "Keep your voice low. The shadows hear more than you think." },
                { name: "Shade Dancer Lin", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "4.1k", atk: "470", style: "Mirage Veil Step", rewardMerit: 58, rewardSS: 2100, greeting: "Catch my sleeve once, and I will teach you where to look." },
                { name: "Veil Warden Mo", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "12.5k", atk: "1.3k", style: "Silver Crescent Arc", rewardMerit: 115, rewardSS: 6200, greeting: "A single blind spot is all I ever need." },
                { name: "Elder Wu", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "36k", atk: "3.7k", style: "Eclipse Phantasm", rewardMerit: 220, rewardSS: 18500, greeting: "Even lanterns cast shadows. Which one hides the real blade?" },
                { name: "Gu Yan", rankTier: 5, title: "Night Sovereign", meritReq: 3500, hp: "110k", atk: "9.9k", style: "Silent Starless Night", rewardMerit: 450, rewardSS: 56000, greeting: "Very few reach this rooftop unannounced. Impress me." },
            ],
        },
        {
            id: "iron-gate-sect",
            name: "Iron Gate Sect",
            banner: "assets/sects/iron-gate-sect.webp",
            accent: "#b6bcc7",
            alignment: "Neutral",
            focus: "Weapons & Foundation",
            established: "Year 742",
            founder: "Warsmith Tie Shan",
            currentLeader: "Gate Warden Meng Hu",
            x: 43,
            y: 74,
            travelDays: 5,
            summary: "A fortress monastery ringed with forged iron gates and crossed spears, revered for unbreakable body tempering and weapon mastery.",
            history: "Built atop a dormant iron vein, Warsmith Tie Shan hammered every pillar by hand so the gate would never bow to siege or beast tide.",
            tenets: ["Iron bends only in the forge.", "Master one weapon as you master yourself.", "Stand firm so others may breathe."],
            passiveBase: { hpMult: 0.16, foundationDiscount: 0.08, recoveryMult: 0.12 },
            passiveLabel: "+16% Max HP, -8% Foundation Cost, faster recovery",
            members: [
                { name: "Forge Hand Lei", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.6k", atk: "135", style: "Iron Pole Thrust", rewardMerit: 22, rewardSS: 460, greeting: "Lift the anvil stone twice, then come talk about sparring." },
                { name: "Spearman Gao", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "6.0k", atk: "430", style: "Twin-Spear Wall", rewardMerit: 56, rewardSS: 1850, greeting: "No shortcut replaces ten thousand bruised knuckles." },
                { name: "Gate Knight Yan", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "18k", atk: "1.18k", style: "Bulwark Halberd", rewardMerit: 112, rewardSS: 5600, greeting: "Hit as hard as you can. Let us hear the ring of it." },
                { name: "Elder Tie", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "54k", atk: "3.3k", style: "Hundred-Weapon Ring", rewardMerit: 215, rewardSS: 16500, greeting: "Every scar is a lesson hammered deep into bone." },
                { name: "Meng Hu", rankTier: 5, title: "Gate Warden", meritReq: 3500, hp: "152k", atk: "8.9k", style: "Unbroken Sovereign Gate", rewardMerit: 430, rewardSS: 50000, greeting: "Pass my halberd and the Iron Gate itself bows to you." },
            ],
        },
        {
            id: "wudang-sect",
            name: "Wudang Sect",
            banner: "assets/sects/wudang-sect.webp",
            accent: "#6ec7c1",
            alignment: "Righteous",
            focus: "Taiji & Internal Balance",
            established: "Year 821",
            founder: "True Person Zhang Dao",
            currentLeader: "Arch-Daoist Song Yuan",
            x: 64,
            y: 72,
            travelDays: 5,
            summary: "Home of white cranes and serene Yin-Yang halls, Wudang turns an opponent's own momentum against them through effortless internal harmony.",
            history: "Watching a crane turn aside a viper on misty steps, Zhang Dao inscribed the Taiji canon that balanced soft flow with immovable mountain roots.",
            tenets: ["Meet force with stillness.", "Harmony outlasts fury.", "Cultivate the mind before the fist."],
            passiveBase: { qiMult: 0.09, epiphanyMult: 0.12, dodgeAdd: 0.025 },
            passiveLabel: "+9% Spirit Qi/day, +12% Epiphany, +2.5% Dodge",
            members: [
                { name: "Novice Taoist Ping", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.3k", atk: "135", style: "Crane Wing Guard", rewardMerit: 22, rewardSS: 450, greeting: "Peace be upon you, friend. The mist is gentle today." },
                { name: "Daoist Brother An", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "5.1k", atk: "410", style: "Taiji Spiral Palm", rewardMerit: 55, rewardSS: 1850, greeting: "Why push against a wave when you can guide it aside?" },
                { name: "Cloud Priest Xu", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "15.5k", atk: "1.12k", style: "Twin-Crane Orbit", rewardMerit: 112, rewardSS: 5500, greeting: "Center your dantian; the slightest tremor reveals your intent." },
                { name: "Elder Song", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "46k", atk: "3.15k", style: "Yin-Yang Reversal", rewardMerit: 215, rewardSS: 16500, greeting: "Softness conquers hardness, given time enough." },
                { name: "Song Yuan", rankTier: 5, title: "Arch-Daoist", meritReq: 3500, hp: "132k", atk: "8.6k", style: "Supreme Taiji Wheel", rewardMerit: 430, rewardSS: 50000, greeting: "Step inside the circle and see whether your spirit holds center." },
            ],
        },
        {
            id: "heavenly-demonic-cult",
            name: "Heavenly Demonic Cult",
            banner: "assets/sects/heavenly-demonic-cult.webp",
            accent: "#d96c8e",
            alignment: "Demonic",
            focus: "Blood Qi & Taboo Power",
            established: "Year 503",
            founder: "First Heavenly Demon",
            currentLeader: "Cult Lord Mo Xie",
            x: 80,
            y: 64,
            travelDays: 7,
            summary: "A feared sovereign cult draped in purple flame and golden talons, seizing forbidden power through sheer willpower and relentless Blood Qi.",
            history: "Rising from scorched borderlands before the righteous sects united, the Cult survives by one law alone: bow to neither heaven nor fate.",
            tenets: ["Strength dictates scripture.", "Defy heaven when it bars the gate.", "Devour doubt or be devoured."],
            passiveBase: { demonicMult: 0.25, strMult: 0.12, xpMult: 0.08 },
            passiveLabel: "+25% Blood Qi/day, +12% STR, +8% XP Gain",
            members: [
                { name: "Acolyte Ren", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "1.3k", atk: "170", style: "Shadow Talon Rake", rewardMerit: 26, rewardSS: 550, greeting: "Only the bold step past the obsidian gate. State your business." },
                { name: "Blood Disciple Ke", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "4.9k", atk: "510", style: "Crimson Orb Pulse", rewardMerit: 62, rewardSS: 2200, greeting: "Mercy is just fear wearing clean robes." },
                { name: "Fiend Heir Yu", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "14.5k", atk: "1.42k", style: "Violet Flame Claw", rewardMerit: 125, rewardSS: 6500, greeting: "Show me if your Blood Qi burns hot enough to matter." },
                { name: "Elder Luo", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "43k", atk: "4.0k", style: "Abyssal Grip", rewardMerit: 240, rewardSS: 19500, greeting: "Righteous hypocrites whisper behind screens. We forge strength openly." },
                { name: "Mo Xie", rankTier: 5, title: "Cult Lord", meritReq: 3500, hp: "130k", atk: "10.8k", style: "Heaven-Devouring Sovereign", rewardMerit: 500, rewardSS: 60000, greeting: "Kneel, flee, or raise your fists. All three amuse me." },
            ],
        },
    ];

    const QUEST_PREFIXES = [
        "Morning", "Twilight", "Elder", "Urgent", "Cloud", "Iron", "Jade", "Silver", "Peak", "Valley",
        "Mist", "Crimson", "Golden", "Quiet", "Autumn", "Spring", "Winter", "River", "Lantern", "Cliff",
        "Inner", "Outer", "Sealed", "Sacred", "Watch", "Trial", "Night", "Dawn", "Storm", "Ancient",
    ];

    let selectedSectId = SECT_DATA[0].id;
    let activeSectPanelTab = "history";
    let sectPanelOpen = false;
    let activeDialogueMemberIdx = -1;
    let activeDialogueReply = "";
    let questRefreshTimer = null;

    function getSectById(id) {
        return SECT_DATA.find(s => s.id === id) || SECT_DATA[0];
    }

    function getSectRankForMerit(merit = 0) {
        let current = SECT_RANKS[0];
        for (const r of SECT_RANKS) {
            if (merit >= r.meritReq) current = r;
        }
        return current;
    }

    function getSectPassives() {
        const empty = {
            sectId: null,
            sectName: null,
            rankTitle: "Rogue",
            rankMult: 0,
            qiMult: 0,
            demonicMult: 0,
            vitMult: 0,
            strMult: 0,
            hpMult: 0,
            dodgeAdd: 0,
            xpMult: 0,
            epiphanyMult: 0,
            lifespanPct: 0,
            huntRewardMult: 0,
            foundationDiscount: 0,
            recoveryMult: 0,
        };
        if (typeof gameData === "undefined" || !gameData.currentSectId) return empty;
        const sect = SECT_DATA.find(s => s.id === gameData.currentSectId);
        if (!sect) return empty;
        const rank = getSectRankForMerit(getMeritForSect(sect.id));
        const m = rank.mult;
        const b = sect.passiveBase || {};
        return {
            sectId: sect.id,
            sectName: sect.name,
            rankTitle: rank.title,
            rankMult: m,
            qiMult: (b.qiMult || 0) * m,
            demonicMult: (b.demonicMult || 0) * m,
            vitMult: (b.vitMult || 0) * m,
            strMult: (b.strMult || 0) * m,
            hpMult: (b.hpMult || 0) * m,
            dodgeAdd: Math.min(0.18, (b.dodgeAdd || 0) * m),
            xpMult: (b.xpMult || 0) * m,
            epiphanyMult: (b.epiphanyMult || 0) * m,
            lifespanPct: (b.lifespanPct || 0) * m,
            huntRewardMult: (b.huntRewardMult || 0) * m,
            foundationDiscount: Math.min(0.35, (b.foundationDiscount || 0) * m),
            recoveryMult: Math.min(0.45, (b.recoveryMult || 0) * m),
        };
    }

    function formatActivePassiveLine(p) {
        const parts = [];
        if (p.qiMult) parts.push(`+${Math.round(p.qiMult * 100)}% Qi/d`);
        if (p.demonicMult) parts.push(`+${Math.round(p.demonicMult * 100)}% Blood Qi/d`);
        if (p.strMult) parts.push(`+${Math.round(p.strMult * 100)}% STR`);
        if (p.vitMult) parts.push(`+${Math.round(p.vitMult * 100)}% VIT`);
        if (p.hpMult) parts.push(`+${Math.round(p.hpMult * 100)}% Max HP`);
        if (p.dodgeAdd) parts.push(`+${(p.dodgeAdd * 100).toFixed(1)}% Dodge`);
        if (p.xpMult) parts.push(`+${Math.round(p.xpMult * 100)}% XP`);
        if (p.epiphanyMult) parts.push(`+${Math.round(p.epiphanyMult * 100)}% Epiphany`);
        if (p.lifespanPct) parts.push(`+${Math.round(p.lifespanPct * 100)}% Lifespan`);
        if (p.huntRewardMult) parts.push(`+${Math.round(p.huntRewardMult * 100)}% Hunt SS`);
        if (p.foundationDiscount) parts.push(`-${Math.round(p.foundationDiscount * 100)}% Foundation Cost`);
        if (p.recoveryMult) parts.push(`-${Math.round(p.recoveryMult * 100)}% Hunt Recovery`);
        return parts.join(", ") || "None";
    }

    function isInSectMap() {
        return typeof gameData !== "undefined" && gameData.activeWorldMap === "sects";
    }

    function getSectClockDay() {
        if (typeof gameData === "undefined") return 0;
        if (Number.isFinite(gameData.lifetimeDays) && gameData.lifetimeDays >= 0) {
            return Math.floor(gameData.lifetimeDays);
        }
        return Math.max(0, Math.floor((gameData.days || 0) - 365 * 14));
    }

    function formatCooldownDuration(days) {
        const d = Math.max(0, Math.ceil(days));
        if (d <= 0) return "0d";
        const years = Math.floor(d / 365);
        const remDays = d % 365;
        if (years > 0 && remDays > 0) return `${years}y ${remDays}d`;
        if (years > 0) return `${years}y`;
        return `${remDays}d`;
    }

    function getMeritForSect(sectId) {
        if (typeof gameData === "undefined" || !sectId) return 0;
        const map = gameData.sectMeritBySect;
        if (map && typeof map === "object" && Number.isFinite(map[sectId])) {
            return Math.max(0, Math.floor(map[sectId]));
        }
        return 0;
    }

    function syncCurrentSectMerit() {
        if (typeof gameData === "undefined") return;
        gameData.sectMerit = gameData.currentSectId ? getMeritForSect(gameData.currentSectId) : 0;
    }

    function addMeritToSect(sectId, amount) {
        ensureSectState();
        const targetId = SECT_DATA.some(s => s.id === sectId) ? sectId : gameData.currentSectId;
        if (!targetId || !Number.isFinite(amount) || amount <= 0) return 0;
        const next = Math.max(0, getMeritForSect(targetId) + Math.floor(amount));
        gameData.sectMeritBySect[targetId] = next;
        syncCurrentSectMerit();
        return next;
    }

    function getSectJoinStatus(sectId) {
        ensureSectState();
        if (gameData.currentSectId === sectId) {
            return { state: "joined", daysLeft: 0, reason: "Current Sect", label: "Joined" };
        }
        const nowDay = getSectClockDay();
        const rejoinUntil = Number(gameData.sectRejoinCooldowns?.[sectId] || 0);
        const leaveUntil = Number(gameData.sectLeaveCooldownUntilDay || 0);
        const rejoinLeft = Math.max(0, Math.ceil(rejoinUntil - nowDay));
        const leaveLeft = Math.max(0, Math.ceil(leaveUntil - nowDay));
        const daysLeft = Math.max(rejoinLeft, leaveLeft);
        if (daysLeft > 0) {
            const isRejoin = rejoinLeft >= leaveLeft && rejoinLeft > 0;
            return {
                state: "cooldown",
                daysLeft,
                reason: isRejoin ? "Same-sect rejoin cooldown (7 years)" : "Departure cooldown (3 years)",
                label: `Cooldown: ${formatCooldownDuration(daysLeft)}`,
            };
        }
        return { state: "free", daysLeft: 0, reason: "Eligible to join", label: "Free to Join" };
    }

    function ensureSectState() {
        if (typeof gameData === "undefined") return;
        if (!("currentSectId" in gameData)) gameData.currentSectId = null;
        if (!gameData.sectMeritBySect || typeof gameData.sectMeritBySect !== "object") {
            gameData.sectMeritBySect = {};
        }
        // Migrate legacy single sectMerit value into per-sect storage if map is empty
        const hasAnySavedMerit = Object.values(gameData.sectMeritBySect).some(v => Number.isFinite(v) && v > 0);
        if (!hasAnySavedMerit && Number.isFinite(gameData.sectMerit) && gameData.sectMerit > 0) {
            const fallbackId = (gameData.currentSectId && SECT_DATA.some(s => s.id === gameData.currentSectId))
                ? gameData.currentSectId
                : SECT_DATA[0].id;
            gameData.sectMeritBySect[fallbackId] = Math.floor(gameData.sectMerit);
        }
        if (!Number.isFinite(gameData.sectLeaveCooldownUntilDay) || gameData.sectLeaveCooldownUntilDay < 0) {
            gameData.sectLeaveCooldownUntilDay = 0;
        }
        if (!gameData.sectRejoinCooldowns || typeof gameData.sectRejoinCooldowns !== "object") {
            gameData.sectRejoinCooldowns = {};
        }
        syncCurrentSectMerit();
        if (!("currentSectLocationId" in gameData) || !SECT_DATA.some(s => s.id === gameData.currentSectLocationId)) {
            gameData.currentSectLocationId = SECT_DATA[0].id;
        }
        if (!Array.isArray(gameData.activeQuests)) gameData.activeQuests = [];
        if (!gameData.completedQuestIds || typeof gameData.completedQuestIds !== "object") gameData.completedQuestIds = {};
        if (!gameData.dialogueTipsClaimed || typeof gameData.dialogueTipsClaimed !== "object") gameData.dialogueTipsClaimed = {};
    }

    function getCurrentQuestWindow() {
        return Math.floor(Date.now() / QUEST_REFRESH_MS);
    }

    function getQuestRefreshCountdownText() {
        const remMs = QUEST_REFRESH_MS - (Date.now() % QUEST_REFRESH_MS);
        const totalSec = Math.max(0, Math.ceil(remMs / 1000));
        const mins = Math.floor(totalSec / 60);
        const secs = totalSec % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    function hashSeed(str) {
        let h = 2166136261 >>> 0;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
    }

    const UNIQUE_QUEST_TEMPLATES = [
        { key: "hunt_border", type: "hunt", title: "Border Beast Clearing", desc: n => `Win ${n} hunts to clear beasts near the border.`, scale: r => 2 + r },
        { key: "hunt_pack", type: "hunt", title: "Wild Pack Culling", desc: n => `Defeat ${n} spirit beasts on the World map.`, scale: r => 3 + r },
        { key: "hunt_night", type: "hunt", title: "Nightfall Patrol Hunt", desc: n => `Claim victory in ${n} hunts after setting out.`, scale: r => 4 + r },
        { key: "hunt_scout", type: "hunt", title: "Mountain Trail Sweep", desc: n => `Secure the trails by winning ${n} hunts.`, scale: r => 2 + Math.ceil(r * 1.4) },
        { key: "hunt_trial", type: "hunt", title: "Disciple Trial Hunt", desc: n => `Prove your strength across ${n} hunt victories.`, scale: r => 5 + r },
        { key: "hunt_target_a", type: "hunt", targeted: true, title: "Bounty Hunt Contract", desc: (n, b) => `Defeat ${n} ${b.name} on the World map.`, scale: r => 2 + Math.floor(r / 2) },
        { key: "hunt_target_b", type: "hunt", targeted: true, title: "Regional Threat Subjugation", desc: (n, b) => `Cull ${n} ${b.name} threatening nearby roads.`, scale: r => 2 + Math.floor((r + 1) / 2) },
        { key: "mat_order", type: "deliver_material", title: "Apothecary Supply Order", desc: (n, m) => `Deliver ${n}x ${m.name} from ${m.enemy}.`, scale: r => 1 + Math.floor(r / 2) },
        { key: "mat_alchemy", type: "deliver_material", title: "Furnace Reagent Request", desc: (n, m) => `Bring ${n}x ${m.name} (${m.enemy}) to the hall.`, scale: r => 1 + Math.floor((r + 1) / 2) },
        { key: "mat_armory", type: "deliver_material", title: "Armory Stocking Commission", desc: (n, m) => `Hand in ${n}x ${m.name} gathered from ${m.enemy}.`, scale: r => 2 + Math.floor(r / 2) },
        { key: "mat_talisman", type: "deliver_material", title: "Talisman Ink Gathering", desc: (n, m) => `Collect and deliver ${n}x ${m.name} (${m.enemy}).`, scale: r => 1 + Math.floor(r / 2) },
        { key: "mat_archive", type: "deliver_material", title: "Rare Specimen Archive", desc: (n, m) => `Present ${n}x ${m.name} dropped by ${m.enemy}.`, scale: r => 1 + Math.floor(r / 3) },
        { key: "mat_shrine", type: "deliver_material", title: "Outer Shrine Offering", desc: (n, m) => `Offer ${n}x ${m.name} (${m.enemy}) at the gate.`, scale: r => 2 + Math.floor(r / 3) },
        { key: "ss_tribute", type: "deliver_ss", title: "Lantern Fund Tribute", desc: n => `Contribute ${n} SS toward sect lantern upkeep.`, scale: r => 350 + r * 1400 },
        { key: "ss_repair", type: "deliver_ss", title: "Courtyard Stone Repair", desc: n => `Donate ${n} SS to mend the hall stairs.`, scale: r => 600 + r * 1800 },
        { key: "ss_incense", type: "deliver_ss", title: "Ancestral Incense Stipend", desc: n => `Provide ${n} SS for ceremonial incense.`, scale: r => 900 + r * 2200 },
        { key: "ss_library", type: "deliver_ss", title: "Scripture Preservation Fund", desc: n => `Support the library with ${n} SS.`, scale: r => 500 + r * 1600 },
        { key: "days_vigil", type: "days", title: "Quiet Pavilion Vigil", desc: n => `Cultivate steadily for ${n} in-game days.`, scale: r => 50 + r * 40 },
        { key: "days_guard", type: "days", title: "Gatehouse Watch Duty", desc: n => `Serve watch while cultivating for ${n} days.`, scale: r => 75 + r * 55 },
        { key: "days_study", type: "days", title: "Meridian Reflection", desc: n => `Remain in steady cultivation for ${n} days.`, scale: r => 95 + r * 65 },
    ];

    function generateQuestBoard(sourceId, sourceName, isSect = true) {
        const win = getCurrentQuestWindow();
        const mats = Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : [];
        const realmIdx = gameData.realmIndex || 0;
        const beasts = typeof enemyData !== "undefined" && Array.isArray(enemyData)
            ? enemyData.filter(b => b.realm <= Math.max(0, realmIdx + 1))
            : [];
        const eligibleMats = mats.filter(m => {
            if (typeof enemyData === "undefined") return true;
            const e = enemyData.find(b => b.name === m.enemy);
            return !e || e.realm <= Math.max(0, realmIdx + 1);
        });
        const matPool = eligibleMats.length >= 6 ? eligibleMats : mats;
        const usedMatIds = new Set();
        const usedBeastNames = new Set();

        // Deterministic Fisher-Yates shuffle so all 9 quests on a board are 100% unique
        const pool = [...UNIQUE_QUEST_TEMPLATES];
        let s = hashSeed(`${sourceId}:${win}:board`);
        for (let i = pool.length - 1; i > 0; i--) {
            s = Math.imul(s ^ (s >>> 13), 16777619) >>> 0;
            const j = s % (i + 1);
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }

        const chosen = pool.slice(0, QUESTS_PER_BOARD);
        return chosen.map((tpl, i) => {
            const rankTier = i < 2 ? 0 : (i < 4 ? 1 : (i < 6 ? 2 : (i < 7 ? 3 : (i < 8 ? 4 : 5))));
            const rankObj = SECT_RANKS[rankTier] || SECT_RANKS[0];
            const seed = hashSeed(`${sourceId}:${win}:${tpl.key}`);
            const meritReward = Math.round(18 + rankTier * 20 + (seed % 14));
            const stoneReward = tpl.type === "deliver_ss"
                ? 0
                : Math.round((300 + rankTier * 1050 + (seed % 420)) * (1 + realmIdx * 0.35));
            const id = `${sourceId}:w${win}:${tpl.key}`;

            if (tpl.targeted && beasts.length > 0) {
                let beast = beasts[(seed + i * 5) % beasts.length];
                for (let tries = 0; tries < beasts.length && usedBeastNames.has(beast.name); tries++) {
                    beast = beasts[(seed + i * 5 + tries + 1) % beasts.length];
                }
                usedBeastNames.add(beast.name);
                const target = tpl.scale(rankTier);
                return {
                    id, sourceId, sourceName, isSect, rankTier,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "hunt",
                    targetEnemy: beast.name,
                    target,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(target, beast),
                    meritReward: meritReward + 12,
                    stoneReward: Math.round(stoneReward * 1.15),
                };
            }

            if (tpl.type === "deliver_material" && matPool.length > 0) {
                let mat = matPool[(seed + i * 3) % matPool.length];
                for (let tries = 0; tries < matPool.length && usedMatIds.has(mat.id); tries++) {
                    mat = matPool[(seed + i * 3 + tries + 1) % matPool.length];
                }
                usedMatIds.add(mat.id);
                const target = tpl.scale(rankTier);
                return {
                    id, sourceId, sourceName, isSect, rankTier,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "deliver_material",
                    materialId: mat.id,
                    materialName: mat.name,
                    target,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(target, mat),
                    meritReward: meritReward + 10,
                    stoneReward,
                };
            }
            if (tpl.type === "deliver_ss") {
                const target = Math.round(tpl.scale(rankTier) * (1 + realmIdx * 0.4));
                const formatted = typeof format === "function" ? format(target) : String(target);
                return {
                    id, sourceId, sourceName, isSect, rankTier,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "deliver_ss",
                    target,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(formatted),
                    meritReward: meritReward + 8,
                    stoneReward: 0,
                };
            }
            const target = tpl.scale(rankTier);
            return {
                id, sourceId, sourceName, isSect, rankTier,
                meritReq: isSect ? rankObj.meritReq : 0,
                type: tpl.type,
                target,
                progress: 0,
                title: tpl.title,
                desc: tpl.desc(target),
                meritReward,
                stoneReward,
            };
        });
    }

    function acceptQuest(quest) {
        ensureSectState();
        if (gameData.completedQuestIds[quest.id]) return;
        if (gameData.activeQuests.some(q => q.id === quest.id)) return;
        if (gameData.activeQuests.length >= MAX_ACTIVE_QUESTS) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast(`Max ${MAX_ACTIVE_QUESTS} active quests reached. Finish or abandon one first.`, true);
            return;
        }
        gameData.activeQuests.push({ ...quest, progress: 0 });
        if (typeof window.playUiSfx === "function") window.playUiSfx("task-select");
        if (typeof showToast === "function") showToast(`Accepted: ${quest.title} (${gameData.activeQuests.length}/${MAX_ACTIVE_QUESTS})`);
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
    }

    function abandonQuest(questId) {
        ensureSectState();
        gameData.activeQuests = gameData.activeQuests.filter(q => q.id !== questId);
        if (typeof window.playUiSfx === "function") window.playUiSfx("close");
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
    }

    function isQuestReady(q) {
        if (!q) return false;
        if (q.type === "deliver_material") {
            return (typeof window.getMaterialCount === "function" ? window.getMaterialCount(q.materialId) : 0) >= q.target;
        }
        if (q.type === "deliver_ss") {
            return (gameData.coins || 0) >= q.target;
        }
        return (q.progress || 0) >= q.target;
    }

    function claimQuest(questId) {
        ensureSectState();
        const idx = gameData.activeQuests.findIndex(q => q.id === questId);
        if (idx === -1) return;
        const q = gameData.activeQuests[idx];
        if (!isQuestReady(q)) {
            if (typeof showToast === "function") showToast("Quest requirements not met yet.", true);
            return;
        }
        if (q.type === "deliver_material") {
            if (typeof window.consumeMaterial !== "function" || !window.consumeMaterial(q.materialId, q.target)) return;
        } else if (q.type === "deliver_ss") {
            if ((gameData.coins || 0) < q.target) return;
            gameData.coins -= q.target;
        }
        gameData.activeQuests.splice(idx, 1);
        gameData.completedQuestIds[q.id] = true;
        addMeritToSect(q.sourceId || gameData.currentSectId, q.meritReward || 0);
        if (q.stoneReward > 0) {
            gameData.coins += q.stoneReward;
            if (typeof addLifetimeCoins === "function") addLifetimeCoins(q.stoneReward);
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
        const fmt = typeof format === "function" ? format : (n => String(n));
        if (typeof showToast === "function") {
            showToast(`Completed ${q.title}: +${q.meritReward} Merit${q.stoneReward > 0 ? `, +${fmt(q.stoneReward)} SS` : ""}`);
        }
        if (typeof updateUI === "function") updateUI();
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
    }

    function recordQuestProgress(type, amount = 1, targetEnemy = null) {
        ensureSectState();
        if (!gameData.activeQuests.length || !Number.isFinite(amount) || amount <= 0) return;
        let changed = false;
        gameData.activeQuests.forEach(q => {
            if (q.type !== type || q.progress >= q.target) return;
            if (q.targetEnemy && targetEnemy !== q.targetEnemy) return;
            q.progress = Math.min(q.target, q.progress + amount);
            changed = true;
        });
        if (changed && sectPanelOpen && activeSectPanelTab === "quests") renderSectPanel();
        if (changed && typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
    }

    const QUEST_RANK_TIER_CLASS = ["common", "uncommon", "rare", "epic", "legendary", "mythical"];

    function getQuestIconSvg(q) {
        if (!q) return "";
        if (q.targetEnemy && typeof window.getBeastIconSvg === "function") {
            return window.getBeastIconSvg(q.targetEnemy);
        }
        if (q.materialId && typeof window.getMaterialIconSvg === "function") {
            return window.getMaterialIconSvg(q.materialId);
        }
        if (q.type === "deliver_ss") {
            return `<svg viewBox="0 0 64 64" class="relic-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <linearGradient id="qssG" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#c9f8ff"/>
                        <stop offset="50%" stop-color="#5cc8ff"/>
                        <stop offset="100%" stop-color="#1e6ba8"/>
                    </linearGradient>
                </defs>
                <polygon points="32,6 50,24 44,54 20,54 14,24" fill="url(#qssG)" stroke="#e9fbff" stroke-width="2.2" stroke-linejoin="round"/>
                <polygon points="32,6 41,25 32,48 23,25" fill="rgba(255,255,255,0.28)"/>
                <line x1="14" y1="24" x2="50" y2="24" stroke="#e9fbff" stroke-width="1.4" opacity="0.7"/>
                <circle cx="32" cy="24" r="3" fill="#ffffff" opacity="0.9"/>
            </svg>`;
        }
        if (q.type === "days") {
            return `<svg viewBox="0 0 64 64" class="relic-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <linearGradient id="qtmG" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#fff0b3"/>
                        <stop offset="100%" stop-color="#c9912c"/>
                    </linearGradient>
                </defs>
                <rect x="16" y="10" width="32" height="5" rx="2.5" fill="url(#qtmG)" stroke="#fff4cc" stroke-width="1.4"/>
                <rect x="16" y="49" width="32" height="5" rx="2.5" fill="url(#qtmG)" stroke="#fff4cc" stroke-width="1.4"/>
                <path d="M20 15 C20 27 29 29 32 32 C35 29 44 27 44 15 Z" fill="rgba(250,220,126,0.34)" stroke="#f6d57a" stroke-width="2"/>
                <path d="M20 49 C20 37 29 35 32 32 C35 35 44 37 44 49 Z" fill="rgba(250,220,126,0.2)" stroke="#f6d57a" stroke-width="2"/>
                <polygon points="24,18 40,18 32,28" fill="#f7d572"/>
                <polygon points="24,47 40,47 32,39" fill="#f7d572"/>
                <line x1="32" y1="30" x2="32" y2="41" stroke="#fff3c4" stroke-width="2" stroke-dasharray="2 2"/>
            </svg>`;
        }
        return `<svg viewBox="0 0 64 64" class="relic-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
                <linearGradient id="qhtG" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#ffcabd"/>
                    <stop offset="55%" stop-color="#e35d52"/>
                    <stop offset="100%" stop-color="#7a201c"/>
                </linearGradient>
            </defs>
            <path d="M14 50 L46 14 L50 18 L18 54 Z" fill="#e6edf2" stroke="#1e272d" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M50 50 L18 14 L14 18 L46 54 Z" fill="url(#qhtG)" stroke="#2b1212" stroke-width="1.8" stroke-linejoin="round"/>
            <rect x="13" y="42" width="12" height="4" rx="2" transform="rotate(-45 19 44)" fill="#f0c056"/>
            <rect x="39" y="42" width="12" height="4" rx="2" transform="rotate(45 45 44)" fill="#f0c056"/>
            <circle cx="32" cy="32" r="5" fill="#fff3d1" stroke="#d9534f" stroke-width="2"/>
        </svg>`;
    }

    function renderQuestGridInto(container, sourceId, sourceName, isSect, canAccept = true) {
        ensureSectState();
        const win = getCurrentQuestWindow();
        const headerBar = document.createElement("div");
        headerBar.className = "quest-board-toolbar";
        headerBar.innerHTML = `
            <span class="quest-board-info">Active: <strong>${gameData.activeQuests.length} / ${MAX_ACTIVE_QUESTS}</strong></span>
            <span class="quest-board-timer" data-quest-timer>Refreshes in ${getQuestRefreshCountdownText()}</span>
        `;
        container.appendChild(headerBar);

        const grid = document.createElement("div");
        grid.className = "quest-board-grid";
        const board = generateQuestBoard(sourceId, sourceName, isSect);
        const merit = isSect ? getMeritForSect(sourceId) : 0;

        board.forEach(q => {
            const active = gameData.activeQuests.find(a => a.id === q.id);
            const done = Boolean(gameData.completedQuestIds[q.id]);
            const meritOk = !isSect || merit >= q.meritReq;
            const rankInfo = SECT_RANKS[q.rankTier] || SECT_RANKS[0];
            const tierSlug = QUEST_RANK_TIER_CLASS[Math.max(0, Math.min(QUEST_RANK_TIER_CLASS.length - 1, q.rankTier || 0))];

            const card = document.createElement("article");
            card.className = `inventory-card quest-inv-card tier-${tierSlug}${active ? " is-active" : ""}${done ? " is-done" : ""}${!meritOk && !active ? " is-locked" : ""}`;

            const curProg = active
                ? (active.type === "deliver_material"
                    ? (typeof window.getMaterialCount === "function" ? window.getMaterialCount(active.materialId) : 0)
                    : active.type === "deliver_ss"
                        ? Math.floor(gameData.coins || 0)
                        : Math.floor(active.progress || 0))
                : 0;
            const ready = active && isQuestReady(active);
            if (ready) card.classList.add("is-ready");
            const fmt = typeof format === "function" ? format : (n => String(n));

            const header = document.createElement("div");
            header.className = "inventory-card-header";
            const title = document.createElement("h4");
            title.className = "inventory-card-title";
            title.textContent = q.title;
            title.title = q.title;
            const meta = document.createElement("div");
            meta.className = "inventory-card-header-meta";
            const tierTag = document.createElement("span");
            tierTag.className = "item-tier inventory-card-tier";
            tierTag.textContent = rankInfo.title.replace(" Disciple", "");
            meta.appendChild(tierTag);
            header.append(title, meta);

            const bodyEl = document.createElement("div");
            bodyEl.className = "inventory-card-body";
            const iconCol = document.createElement("div");
            iconCol.className = "inventory-card-icon-col";
            const iconBox = document.createElement("div");
            iconBox.className = `inventory-card-icon-box tier-${tierSlug}`;
            iconBox.innerHTML = getQuestIconSvg(q);
            iconCol.appendChild(iconBox);

            const infoCol = document.createElement("div");
            infoCol.className = "inventory-card-info-col";
            const descEl = document.createElement("p");
            descEl.className = "inventory-card-description";
            descEl.textContent = q.desc;

            const effectsEl = document.createElement("div");
            effectsEl.className = "inventory-card-effects quest-inv-rewards";
            const meritPill = document.createElement("span");
            meritPill.className = "quest-reward-pill is-merit";
            meritPill.textContent = `+${q.meritReward} Merit`;
            effectsEl.appendChild(meritPill);
            if (q.stoneReward > 0) {
                const ssPill = document.createElement("span");
                ssPill.className = "quest-reward-pill is-ss";
                ssPill.textContent = `+${fmt(q.stoneReward)} SS`;
                effectsEl.appendChild(ssPill);
            }
            if (active) {
                const progPill = document.createElement("span");
                progPill.className = `quest-reward-pill is-prog${ready ? " is-done" : ""}`;
                progPill.textContent = `${fmt(Math.min(curProg, active.target))} / ${fmt(active.target)}`;
                effectsEl.appendChild(progPill);
            }
            infoCol.append(descEl, effectsEl);
            bodyEl.append(iconCol, infoCol);

            const actions = document.createElement("div");
            actions.className = "inventory-card-actions quest-inv-actions is-single";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `w3-button quest-tile-btn${ready ? " is-ready" : ""}`;
            if (done) {
                btn.textContent = "Claimed";
                btn.disabled = true;
            } else if (active) {
                if (ready) {
                    btn.textContent = q.type.startsWith("deliver") ? "Deliver" : "Claim";
                    btn.onclick = () => claimQuest(active.id);
                } else {
                    btn.textContent = "Drop";
                    btn.classList.add("is-abandon");
                    btn.onclick = () => abandonQuest(active.id);
                }
            } else if (!canAccept) {
                btn.textContent = isSect ? "Join Sect" : "Locked";
                btn.disabled = true;
            } else if (!meritOk) {
                btn.textContent = `${q.meritReq}M Req`;
                btn.disabled = true;
            } else {
                btn.textContent = "Accept";
                btn.onclick = () => acceptQuest(q);
            }
            actions.appendChild(btn);
            card.append(header, bodyEl, actions);
            grid.appendChild(card);
        });
        container.appendChild(grid);

        if (!questRefreshTimer) {
            questRefreshTimer = window.setInterval(() => {
                const text = `Refreshes in ${getQuestRefreshCountdownText()}`;
                document.querySelectorAll("[data-quest-timer]").forEach(el => {
                    el.textContent = text;
                });
                if (win !== getCurrentQuestWindow()) {
                    if (sectPanelOpen && activeSectPanelTab === "quests") renderSectPanel();
                    if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
                }
            }, 1000);
        }
    }

    function getFixedDialogueOptions(sect, member, merit) {
        const win = getCurrentQuestWindow();
        const tipKey = `${sect.id}:${member.name}:${win}`;
        const tipClaimed = Boolean(gameData.dialogueTipsClaimed?.[tipKey]);
        return [
            {
                label: "Ask about Sect History",
                meritReq: 0,
                reply: `${sect.history}`,
            },
            {
                label: "Seek Training Advice",
                meritReq: 0,
                reply: `${member.name} nods slowly. "Practice ${member.style} mentally first. Strength grows fast when the breath stays steady."`,
                tipKey: !tipClaimed ? tipKey : null,
                tipMerit: 5,
            },
            {
                label: "Discuss Sect Tenets",
                meritReq: 50,
                reply: `"We live by simple laws: ${sect.tenets.join(" ")}"`,
            },
            {
                label: "Ask About Inner Secrets",
                meritReq: 200,
                reply: `"Focus your Merit on rising through the ranks. Each promotion multiplies ${sect.name}'s passive blessing across your cultivation."`,
            },
            {
                label: "Request Elder Insight",
                meritReq: 600,
                reply: `"Most disciples hunt only for Spirit Stones. Gather rare beast materials as well so you can clear high-tier commissions in one visit."`,
            },
            {
                label: "Debate the High Dao",
                meritReq: 1500,
                reply: `"Realm strength opens the gate, yet balance decides who survives the Patriarchs. Stay sharp and duel stronger peers whenever Merit allows."`,
            },
            {
                label: "Request Sovereign Counsel",
                meritReq: 3500,
                reply: `"You walk at the summit of ${sect.name}. Carry our banner with calm resolve wherever the Dao guides you."`,
            },
        ].filter(opt => opt.meritReq === 0 || merit >= opt.meritReq);
    }

    function renderSectMapPins() {
        const container = document.getElementById("sectMapPins");
        if (!container) return;
        ensureSectState();
        container.replaceChildren();

        SECT_DATA.forEach(sect => {
            const btn = document.createElement("button");
            btn.type = "button";
            const isJoined = gameData.currentSectId === sect.id;
            const isHere = gameData.currentSectLocationId === sect.id;
            btn.className = `sect-map-node${isJoined ? " sect-joined" : ""}${isHere ? " sect-current" : ""}${selectedSectId === sect.id && sectPanelOpen ? " sect-selected" : ""}`;
            btn.style.left = `${sect.x}%`;
            btn.style.top = `${sect.y}%`;
            btn.style.setProperty("--sect-accent", sect.accent);
            btn.setAttribute("aria-label", `${sect.name}${isJoined ? " (Your Sect)" : ""}`);
            btn.onclick = () => openSectPanel(sect.id, "history");

            const thumb = document.createElement("span");
            thumb.className = "sect-node-thumb";
            const img = document.createElement("img");
            img.src = sect.banner;
            img.alt = "";
            img.loading = "lazy";
            thumb.appendChild(img);

            const label = document.createElement("span");
            label.className = "sect-node-label";
            label.textContent = sect.name;

            const badge = document.createElement("span");
            badge.className = "sect-node-badge";
            badge.textContent = isJoined ? "Your Sect" : (isHere ? "Here" : sect.alignment);

            btn.append(thumb, label, badge);
            container.appendChild(btn);
        });
    }

    function populateSectDropdown() {
        const menu = document.getElementById("sectDropdownMenu");
        if (!menu) return;
        ensureSectState();
        menu.replaceChildren();
        SECT_DATA.forEach(sect => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = `w3-button sect-dropdown-item${gameData.currentSectId === sect.id ? " is-joined" : ""}`;
            const dot = document.createElement("span");
            dot.className = "sect-dropdown-dot";
            dot.style.backgroundColor = sect.accent;
            const text = document.createElement("span");
            text.textContent = sect.name;
            const tag = document.createElement("span");
            tag.className = "sect-dropdown-tag";
            const joinStatus = getSectJoinStatus(sect.id);
            if (joinStatus.state === "joined") {
                tag.textContent = "Joined";
            } else if (joinStatus.state === "cooldown") {
                tag.textContent = `CD ${formatCooldownDuration(joinStatus.daysLeft)}`;
            } else {
                tag.textContent = "Free";
            }
            item.append(dot, text, tag);
            item.onclick = () => {
                const details = document.getElementById("sectDropdownDetails");
                if (details) details.open = false;
                openSectPanel(sect.id, "history");
            };
            menu.appendChild(item);
        });
    }

    function openSectPanel(sectId, tab = "history") {
        ensureSectState();
        selectedSectId = SECT_DATA.some(s => s.id === sectId) ? sectId : SECT_DATA[0].id;
        activeSectPanelTab = tab || "history";
        activeDialogueMemberIdx = -1;
        activeDialogueReply = "";
        sectPanelOpen = true;
        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        renderSectPanel();
        renderSectMapPins();
    }

    function closeSectPanel() {
        sectPanelOpen = false;
        const overlay = document.getElementById("sectDetailOverlay");
        if (overlay) overlay.classList.add("hidden");
        renderSectMapPins();
    }

    function switchSectTab(tab) {
        activeSectPanelTab = tab;
        activeDialogueReply = "";
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        renderSectPanel();
    }

    function travelToSect(sectId) {
        ensureSectState();
        const sect = getSectById(sectId);
        gameData.currentSectLocationId = sect.id;
        if (typeof window.playUiSfx === "function") window.playUiSfx("travel");
        if (typeof showToast === "function") showToast(`Traveled to ${sect.name}.`);
        renderSectMapPins();
        populateSectDropdown();
        renderSectPanel();
        if (typeof saveGameData === "function") saveGameData();
    }

    function openSectConfirmDialog({ title, body, confirmLabel, isDanger = false, anchorButton = null, onConfirm }) {
        const dialog = document.getElementById("sectActionConfirmDialog");
        const titleEl = document.getElementById("sectConfirmTitle");
        const bodyEl = document.getElementById("sectConfirmBody");
        const okBtn = document.getElementById("sectConfirmOkBtn");
        const cancelBtn = document.getElementById("sectConfirmCancelBtn");
        if (!dialog || !okBtn || !cancelBtn) {
            if (typeof onConfirm === "function") onConfirm();
            return;
        }
        if (titleEl) titleEl.textContent = title;
        if (bodyEl) bodyEl.textContent = body;
        okBtn.textContent = confirmLabel || "Confirm";
        okBtn.classList.toggle("is-danger", Boolean(isDanger));
        cancelBtn.onclick = () => dialog.close();
        okBtn.onclick = () => {
            dialog.close();
            if (typeof onConfirm === "function") onConfirm();
        };
        if (anchorButton && typeof toggleAnchoredInfo === "function") {
            toggleAnchoredInfo(anchorButton, dialog, "right");
        } else if (typeof dialog.show === "function") {
            if (!dialog.open) dialog.show();
        } else {
            dialog.open = true;
        }
    }

    function executeLeaveSect(sect) {
        const nowDay = getSectClockDay();
        const savedMerit = getMeritForSect(sect.id);
        gameData.currentSectId = null;
        gameData.sectLeaveCooldownUntilDay = nowDay + LEAVE_COOLDOWN_DAYS;
        gameData.sectRejoinCooldowns[sect.id] = nowDay + REJOIN_COOLDOWN_DAYS;
        syncCurrentSectMerit();
        if (typeof window.playUiSfx === "function") window.playUiSfx("unequip");
        if (typeof showToast === "function") {
            showToast(`Left ${sect.name}. ${savedMerit} Merit preserved. 3y leave cooldown and 7y rejoin cooldown started.`);
        }
        renderSectMapPins();
        populateSectDropdown();
        renderSectPanel();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
    }

    function executeJoinSect(sect, switchingFrom = null) {
        const nowDay = getSectClockDay();
        if (switchingFrom) {
            const oldMerit = getMeritForSect(switchingFrom.id);
            gameData.sectRejoinCooldowns[switchingFrom.id] = nowDay + REJOIN_COOLDOWN_DAYS;
            gameData.sectLeaveCooldownUntilDay = nowDay + LEAVE_COOLDOWN_DAYS;
            if (typeof showToast === "function") {
                showToast(`Switched to ${sect.name}. Saved ${oldMerit} Merit in ${switchingFrom.name} (7y rejoin cooldown).`);
            }
        } else if (typeof showToast === "function") {
            const restored = getMeritForSect(sect.id);
            showToast(restored > 0
                ? `Joined ${sect.name}! Restored ${restored} Merit and passive blessing.`
                : `Joined ${sect.name}! Sect passive is now active.`);
        }
        gameData.currentSectId = sect.id;
        gameData.currentSectLocationId = sect.id;
        syncCurrentSectMerit();
        if (typeof window.playUiSfx === "function") window.playUiSfx("equip");
        renderSectMapPins();
        populateSectDropdown();
        renderSectPanel();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
    }

    function toggleJoinSect(sectId, triggerBtn = null) {
        ensureSectState();
        const sect = getSectById(sectId);
        const anchorButton = triggerBtn || document.getElementById("sectJoinLeaveButton");
        const fmt = typeof format === "function" ? format : (n => String(n));

        // Leaving current sect
        if (gameData.currentSectId === sect.id) {
            const savedMerit = getMeritForSect(sect.id);
            openSectConfirmDialog({
                title: `Warning: Leave ${sect.name}?`,
                body: `Leaving removes ${sect.name}'s active passive blessing. Your ${fmt(savedMerit)} Merit in ${sect.name} will be safely preserved. You will enter a 3-year cooldown (1,095 days) before joining another sect, and a 7-year cooldown (2,555 days) before rejoining ${sect.name}.`,
                confirmLabel: "Leave Sect",
                isDanger: true,
                anchorButton,
                onConfirm: () => executeLeaveSect(sect),
            });
            return;
        }

        // Check cooldowns before joining or switching
        const status = getSectJoinStatus(sect.id);
        if (status.state === "cooldown") {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") {
                showToast(`Cannot join ${sect.name} yet. ${status.reason}: ${formatCooldownDuration(status.daysLeft)} remaining.`, true);
            }
            return;
        }

        // Switching while already in another sect
        if (gameData.currentSectId) {
            const oldSect = getSectById(gameData.currentSectId);
            const oldMerit = getMeritForSect(oldSect.id);
            const newMerit = getMeritForSect(sect.id);
            openSectConfirmDialog({
                title: `Warning: Switch to ${sect.name}?`,
                body: `You are currently in ${oldSect.name}. Switching saves your ${fmt(oldMerit)} Merit in ${oldSect.name}, removes its passive, places ${oldSect.name} on a 7-year rejoin cooldown (2,555 days), and sets a 3-year cooldown (1,095 days) before leaving again. You will enter ${sect.name} with ${fmt(newMerit)} saved Merit.`,
                confirmLabel: "Switch Sect",
                isDanger: true,
                anchorButton,
                onConfirm: () => executeJoinSect(sect, oldSect),
            });
            return;
        }

        // Joining while rogue (Free to Join)
        const restored = getMeritForSect(sect.id);
        openSectConfirmDialog({
            title: `Join ${sect.name}?`,
            body: `Joining ${sect.name} activates its passive blessing (${sect.passiveLabel})${restored > 0 ? ` and restores your saved ${fmt(restored)} Merit.` : "."} Remember: leaving later triggers a 3-year cooldown (1,095 days) for other sects and a 7-year cooldown (2,555 days) to rejoin ${sect.name}.`,
            confirmLabel: "Join Sect",
            isDanger: false,
            anchorButton,
            onConfirm: () => executeJoinSect(sect, null),
        });
    }

    function toggleSectMeritInfo(button) {
        ensureSectState();
        const dialog = document.getElementById("sectMeritInfoDialog");
        const list = document.getElementById("sectMeritInfoList");
        if (!dialog || !list) return;
        const fmt = typeof format === "function" ? format : (n => String(n));
        list.replaceChildren();

        SECT_DATA.forEach(sect => {
            const savedMerit = getMeritForSect(sect.id);
            const status = getSectJoinStatus(sect.id);
            const row = document.createElement("div");
            row.className = `sect-merit-row${status.state === "joined" ? " is-current" : ""}`;

            const left = document.createElement("span");
            left.className = "sect-merit-row-name";
            const dot = document.createElement("span");
            dot.className = "sect-dropdown-dot";
            dot.style.backgroundColor = sect.accent;
            const nameText = document.createElement("span");
            nameText.textContent = sect.name;
            left.append(dot, nameText);

            const statusBadge = document.createElement("span");
            statusBadge.className = `sect-merit-row-status is-${status.state}`;
            statusBadge.textContent = status.state === "joined" ? "Current" : (status.state === "cooldown" ? formatCooldownDuration(status.daysLeft) : "Free");

            const val = document.createElement("strong");
            val.className = "sect-merit-row-val";
            val.textContent = fmt(savedMerit);

            row.append(left, statusBadge, val);
            list.appendChild(row);
        });

        if (typeof toggleAnchoredInfo === "function") {
            toggleAnchoredInfo(button, dialog, "right");
        } else if (!dialog.open) {
            dialog.show();
        }
    }

    function renderSectRightBody(sect) {
        const body = document.getElementById("sectRightBody");
        if (!body) return;
        body.replaceChildren();
        const merit = getMeritForSect(sect.id);
        const isMember = gameData.currentSectId === sect.id;

        if (activeSectPanelTab === "history") {
            const box = document.createElement("div");
            box.className = "sect-history-view";

            const desc = document.createElement("p");
            desc.className = "sect-history-summary";
            desc.textContent = sect.summary;

            const mobileMeta = document.createElement("p");
            mobileMeta.className = "sect-mobile-history-meta";
            const joinStatus = getSectJoinStatus(sect.id);
            const currentRank = isMember ? getSectRankForMerit(merit).title : (merit > 0 ? `${getSectRankForMerit(merit).title} (Saved)` : "Outsider");
            const fmt = typeof format === "function" ? format : (n => String(n));
            mobileMeta.innerHTML = `Founded in <strong>${sect.established}</strong> by <strong>${sect.founder}</strong> · Current Leader: <strong>${sect.currentLeader}</strong><br>Rank: <strong>${currentRank}</strong> · Merit: <strong>${fmt(merit)}</strong> · Status: <strong class="sect-status-val is-${joinStatus.state}">${joinStatus.label}</strong>`;

            const perkBox = document.createElement("div");
            perkBox.className = `sect-perk-preview${isMember ? " is-active-perk" : ""}`;
            if (isMember) {
                perkBox.textContent = `Active Passive (${getSectRankForMerit(merit).title}): ${formatActivePassiveLine(getSectPassives())}`;
            } else {
                perkBox.textContent = `Sect Passive: ${sect.passiveLabel}`;
            }

            const loreHeading = document.createElement("h4");
            loreHeading.className = "sect-subheading";
            loreHeading.textContent = "Chronicle & History";

            const lore = document.createElement("p");
            lore.className = "sect-history-lore";
            lore.textContent = sect.history;

            const tenetHeading = document.createElement("h4");
            tenetHeading.className = "sect-subheading";
            tenetHeading.textContent = "Sect Tenets";

            const list = document.createElement("ul");
            list.className = "sect-tenet-list";
            sect.tenets.forEach(t => {
                const li = document.createElement("li");
                li.textContent = t;
                list.appendChild(li);
            });

            const rankHeading = document.createElement("h4");
            rankHeading.className = "sect-subheading";
            rankHeading.textContent = "Rank Ladder & Passive Scaling";

            const ladder = document.createElement("div");
            ladder.className = "sect-rank-ladder";
            SECT_RANKS.forEach(r => {
                const chip = document.createElement("div");
                chip.className = `sect-rank-chip${merit >= r.meritReq && isMember ? " is-reached" : ""}`;
                chip.innerHTML = `<strong>${r.title}</strong><span>${r.meritReq} Merit · ${r.mult}x</span>`;
                ladder.appendChild(chip);
            });

            box.append(desc, mobileMeta, perkBox, loreHeading, lore, tenetHeading, list, rankHeading, ladder);
            body.appendChild(box);
            return;
        }

        if (activeSectPanelTab === "quests") {
            renderQuestGridInto(body, sect.id, sect.name, true, isMember);
            return;
        }

        if (activeSectPanelTab === "dialogue") {
            const members = sect.members || [];
            // Vertical messenger contact list view
            if (activeDialogueMemberIdx < 0 || !members[activeDialogueMemberIdx]) {
                const list = document.createElement("div");
                list.className = "messenger-contact-list";
                members.forEach((m, idx) => {
                    const row = document.createElement("button");
                    row.type = "button";
                    row.className = "messenger-contact-row";
                    const avatar = document.createElement("span");
                    avatar.className = "messenger-contact-avatar";
                    if (typeof window.getSectMemberIconSvg === "function") {
                        avatar.innerHTML = window.getSectMemberIconSvg(sect.id, m.name, m.rankTier);
                    }
                    const info = document.createElement("span");
                    info.className = "messenger-contact-info";
                    info.innerHTML = `<strong class="messenger-contact-name">${m.name}</strong><span class="messenger-contact-desc">${m.title}: ${m.greeting}</span>`;
                    const chev = document.createElement("span");
                    chev.className = "messenger-contact-chevron";
                    chev.textContent = ">";
                    chev.setAttribute("aria-hidden", "true");
                    row.append(avatar, info, chev);
                    row.onclick = () => {
                        activeDialogueMemberIdx = idx;
                        activeDialogueReply = "";
                        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                        renderSectRightBody(sect);
                    };
                    list.appendChild(row);
                });
                const hint = document.createElement("p");
                hint.className = "dlg-hint";
                hint.textContent = "Select a member to open dialogue. Higher Sect Merit unlocks deeper topics.";
                body.append(list, hint);
                return;
            }

            // Messenger dialogue conversation view
            const member = members[activeDialogueMemberIdx];
            const shell = document.createElement("div");
            shell.className = "dlg-shell messenger-chat-view";

            const topBar = document.createElement("div");
            topBar.className = "messenger-chat-topbar";
            const backBtn = document.createElement("button");
            backBtn.type = "button";
            backBtn.className = "w3-button messenger-back-btn";
            backBtn.textContent = "< Back";
            backBtn.onclick = () => {
                activeDialogueMemberIdx = -1;
                activeDialogueReply = "";
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                renderSectRightBody(sect);
            };
            const headInfo = document.createElement("div");
            headInfo.className = "messenger-chat-head-info";
            headInfo.innerHTML = `<strong>${member.name}</strong><span>${member.title} · ${sect.name}</span>`;
            topBar.append(backBtn, headInfo);

            const stage = document.createElement("div");
            stage.className = "dlg-stage";
            const portrait = document.createElement("div");
            portrait.className = "dlg-portrait";
            if (typeof window.getSectMemberIconSvg === "function") {
                portrait.innerHTML = window.getSectMemberIconSvg(sect.id, member.name, member.rankTier);
            }
            const speech = document.createElement("div");
            speech.className = "dlg-speech-box";
            speech.innerHTML = `
                <div class="dlg-speaker-row">
                    <strong class="dlg-speaker-name">${member.name}</strong>
                    <span class="dlg-speaker-role">${member.title} · ${sect.name}</span>
                </div>
                <p class="dlg-speech-text">${activeDialogueReply || member.greeting}</p>
            `;
            stage.append(portrait, speech);

            const options = getFixedDialogueOptions(sect, member, merit);
            const topics = document.createElement("div");
            topics.className = "dlg-topics-grid";
            options.forEach(opt => {
                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = "w3-button dlg-topic-btn";
                chip.innerHTML = opt.meritReq > 0
                    ? `<span>${opt.label}</span><small>${opt.meritReq}M</small>`
                    : `<span>${opt.label}</span>`;
                chip.onclick = () => {
                    activeDialogueReply = opt.reply;
                    if (opt.tipKey) {
                        gameData.dialogueTipsClaimed[opt.tipKey] = true;
                        addMeritToSect(sect.id, opt.tipMerit || 5);
                        if (typeof showToast === "function") showToast(`${member.name} shared guidance (+${opt.tipMerit || 5} Merit).`);
                        if (typeof updateUI === "function") updateUI();
                        if (typeof saveGameData === "function") saveGameData();
                    }
                    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    renderSectRightBody(sect);
                };
                topics.appendChild(chip);
            });

            const hint = document.createElement("p");
            hint.className = "dlg-hint";
            hint.textContent = "Higher Sect Merit unlocks deeper dialogue topics (50, 200, 600, 1500, 3500 Merit).";

            shell.append(topBar, stage, topics, hint);
            body.appendChild(shell);
        }
    }

    function renderSectPanel() {
        const overlay = document.getElementById("sectDetailOverlay");
        if (!overlay) return;
        ensureSectState();
        overlay.classList.toggle("hidden", !sectPanelOpen || !isInSectMap());
        if (!sectPanelOpen || !isInSectMap()) return;

        const sect = getSectById(selectedSectId);
        overlay.style.setProperty("--sect-accent", sect.accent);

        const bannerEl = document.getElementById("sectDetailBanner");
        if (bannerEl) {
            bannerEl.src = sect.banner;
            bannerEl.alt = `${sect.name} emblem`;
        }
        const titleEl = document.getElementById("sectDetailName");
        if (titleEl) titleEl.textContent = sect.name;
        const alignEl = document.getElementById("sectDetailAlignment");
        if (alignEl) alignEl.textContent = `${sect.alignment} · ${sect.focus}`;

        const metaEl = document.getElementById("sectDetailMetaGrid");
        const isMember = gameData.currentSectId === sect.id;
        const isHere = gameData.currentSectLocationId === sect.id;
        const sectSavedMerit = getMeritForSect(sect.id);
        const joinStatus = getSectJoinStatus(sect.id);
        const currentRank = isMember ? getSectRankForMerit(sectSavedMerit).title : (sectSavedMerit > 0 ? `${getSectRankForMerit(sectSavedMerit).title} (Saved)` : "Outsider");
        const fmt = typeof format === "function" ? format : (n => String(n));

        if (metaEl) {
            metaEl.innerHTML = `
                <div class="sect-meta-cell"><span>Year Established</span><strong>${sect.established}</strong></div>
                <div class="sect-meta-cell"><span>Founder</span><strong>${sect.founder}</strong></div>
                <div class="sect-meta-cell"><span>Current Leader</span><strong>${sect.currentLeader}</strong></div>
                <div class="sect-meta-cell"><span>Your Rank</span><strong>${currentRank}</strong></div>
                <div class="sect-meta-cell"><span>Sect Merit</span><strong>${fmt(sectSavedMerit)}</strong></div>
                <div class="sect-meta-cell"><span>Join Status</span><strong class="sect-status-val is-${joinStatus.state}">${joinStatus.label}</strong></div>
            `;
        }

        const joinBtn = document.getElementById("sectJoinLeaveButton");
        if (joinBtn) {
            if (isMember) {
                joinBtn.textContent = "Leave Sect";
                joinBtn.disabled = false;
                joinBtn.classList.add("is-leave");
            } else if (joinStatus.state === "cooldown") {
                joinBtn.textContent = `Cooldown (${formatCooldownDuration(joinStatus.daysLeft)})`;
                joinBtn.disabled = true;
                joinBtn.classList.remove("is-leave");
            } else if (gameData.currentSectId) {
                joinBtn.textContent = "Switch Sect";
                joinBtn.disabled = false;
                joinBtn.classList.remove("is-leave");
            } else {
                joinBtn.textContent = "Join Sect";
                joinBtn.disabled = false;
                joinBtn.classList.remove("is-leave");
            }
            joinBtn.onclick = () => toggleJoinSect(sect.id, joinBtn);
        }

        const travelBtn = document.getElementById("sectTravelButton");
        if (travelBtn) {
            travelBtn.textContent = isHere ? "Current Location" : `Travel Here (${sect.travelDays}d)`;
            travelBtn.disabled = isHere;
            travelBtn.onclick = () => travelToSect(sect.id);
        }

        overlay.querySelectorAll(".sect-tab-btn").forEach(btn => {
            btn.classList.toggle("is-active", btn.dataset.sectTab === activeSectPanelTab);
        });

        renderSectRightBody(sect);
    }

    function renderSectMapLayer() {
        const layer = document.getElementById("sectMapLayer");
        const sectControls = document.getElementById("sectDropdownDetails");
        const active = isInSectMap();
        if (layer) layer.classList.toggle("hidden", !active);
        if (sectControls) sectControls.classList.toggle("hidden", !active);
        if (!active) {
            sectPanelOpen = false;
            const overlay = document.getElementById("sectDetailOverlay");
            if (overlay) overlay.classList.add("hidden");
            return;
        }
        renderSectMapPins();
        populateSectDropdown();
        renderSectPanel();
    }

    window.SECT_DATA = SECT_DATA;
    window.SECT_RANKS = SECT_RANKS;
    window.isInSectMap = isInSectMap;
    window.getSectPassives = getSectPassives;
    window.renderSectMapLayer = renderSectMapLayer;
    window.renderSectPanel = renderSectPanel;
    window.openSectPanel = openSectPanel;
    window.closeSectPanel = closeSectPanel;
    window.switchSectTab = switchSectTab;
    window.renderQuestGridInto = renderQuestGridInto;
    window.getQuestIconSvg = getQuestIconSvg;
    window.recordQuestProgress = recordQuestProgress;
    window.acceptQuest = acceptQuest;
    window.abandonQuest = abandonQuest;
    window.claimQuest = claimQuest;
    window.getMeritForSect = getMeritForSect;
    window.getSectJoinStatus = getSectJoinStatus;
    window.toggleSectMeritInfo = toggleSectMeritInfo;
})();
