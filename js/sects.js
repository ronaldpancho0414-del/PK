/* Sect Domain Map, 8 Great Sects with working rank-scaled passives,
   9 unique 30-minute rotating missions (max 6 active, no duplicates),
   and improved Merit-gated fixed branching dialogue (no AI, zero em-dashes). */
(function () {
    "use strict";

    const QUEST_REFRESH_MS = 30 * 60 * 1000;
    const MAX_ACTIVE_QUESTS = 6;
    const MAX_ACTIVE_VILLAGER_QUESTS = 25;
    const QUESTS_PER_BOARD = 9;
    const LEAVE_COOLDOWN_DAYS = 3 * 365;
    const REJOIN_COOLDOWN_DAYS = 7 * 365;

    const SECT_RANKS = [
        {
            tier: 0,
            title: "Junior Disciple",
            meritReq: 0,
            mult: 1.0,
            description: "Entry standing granted as soon as you join a sect. Activates the sect passive at 1x base power and opens Junior sect quests and novice member conversations."
        },
        {
            tier: 1,
            title: "Outer Disciple",
            meritReq: 50,
            mult: 1.25,
            description: "Earned at 50 Merit after serving outer-court duties. Raises sect passive scaling to 1.25x, unlocks Outer quests, and opens Tenets discussion in dialogue."
        },
        {
            tier: 2,
            title: "Inner Disciple",
            meritReq: 200,
            mult: 1.5,
            description: "Granted at 200 Merit upon entering the inner courtyard. Boosts passive bonuses to 1.5x, unlocks Inner commissions, and reveals deeper sect teachings."
        },
        {
            tier: 3,
            title: "Core Disciple",
            meritReq: 600,
            mult: 2.0,
            description: "Reached at 600 Merit as a recognized pillar talent. Doubles your sect passive effects to 2x and unlocks Core trials and Elder insight dialogue."
        },
        {
            tier: 4,
            title: "Sect Elder",
            meritReq: 1500,
            mult: 2.6,
            description: "Bestowed at 1,500 Merit with authority over sect halls. Amplifies passive effects to 2.6x and opens high-Merit commissions and High Dao debates."
        },
        {
            tier: 5,
            title: "Patriarch",
            meritReq: 3500,
            mult: 3.5,
            description: "Highest disciple honor at 3,500 Merit beside the sect sovereign. Maximizes all sect passives to 3.5x and unlocks Sovereign Counsel and peak quests."
        },
    ];

    const SECT_DATA = [
        {
            id: "lotus-pavilion",
            name: "Lotus Pavilion",
            banner: "assets/sects/lotus-pavilion.webp",
            accent: "#e88fb0",
            alignment: "Righteous",
            focus: "Qi & Longevity",
            established: "Year 1420",
            founder: "Saintess Lin Yao",
            currentLeader: "Pavilion Master Su Mei",
            x: 40.0,
            y: 19.0,
            travelDays: 4,
            revealProvinceId: "jadewood-forest",
            joinReq: { realmIndex: 0, stage: 3, strength: 10, vitality: 10 },
            historyParagraphs: [
                "Founded beside the Mirror-Pink Basin in Year 1420 after Saintess Lin Yao calmed a raging qi-storm with a single blooming spirit lotus, Lotus Pavilion stands where still water reflects jagged peaks. Rather than building stern stone fortresses, the earliest elders wove drifting timber corridors over the shallows so every footstep would carry the calm rhythm of rippling water.",
                "For generations, wandering cultivators scarred by rushed breakthroughs or fractured meridians have crossed the basin bridges seeking refuge. Inside its quiet alcoves, disciples tend nine-petaled lotuses fed by submerged jade veins, learning breath mantras that wash turbid qi from the dantian and steadily lengthen mortal years without sacrificing clarity of mind.",
                "Under Pavilion Master Su Mei, the order remains a steadfast pillar of the righteous path, welcoming scholars, physicians, and patient duelists alike. Those who pledge themselves to the basin soon learn that true endurance is rarely loud, for gentle water outlasts the fiercest blade when seasons turn into centuries."
            ],
            history: "Founded beside the Mirror-Pink Basin in Year 1420 after Saintess Lin Yao calmed a raging qi-storm with a single blooming spirit lotus, Lotus Pavilion stands where still water reflects jagged peaks. Rather than building stern stone fortresses, the earliest elders wove drifting timber corridors over the shallows so every footstep would carry the calm rhythm of rippling water.\n\nFor generations, wandering cultivators scarred by rushed breakthroughs or fractured meridians have crossed the basin bridges seeking refuge. Inside its quiet alcoves, disciples tend nine-petaled lotuses fed by submerged jade veins, learning breath mantras that wash turbid qi from the dantian and steadily lengthen mortal years without sacrificing clarity of mind.\n\nUnder Pavilion Master Su Mei, the order remains a steadfast pillar of the righteous path, welcoming scholars, physicians, and patient duelists alike. Those who pledge themselves to the basin soon learn that true endurance is rarely loud, for gentle water outlasts the fiercest blade when seasons turn into centuries.",
            tenets: ["Preserve balance before pride.", "Refine the vessel gently, endure eternally.", "Aid worthy travelers who respect the basin."],
            passiveBase: { qiMult: 0.14, lifespanPct: 0.10 },
            passiveLabel: "+14% Qi/day, +10% Lifespan (scales with rank)",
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
            x: 49.0,
            y: 14.6,
            travelDays: 5,
            revealProvinceId: "jadewood-forest",
            joinReq: { realmIndex: 0, stage: 4, strength: 15, vitality: 18 },
            historyParagraphs: [
                "Hidden deep within a sea of whistling jade stalks, Emerald Bamboo began in Year 986 when Herb Sage Shen Wu walked across plague-stricken river plains and planted twelve spirit shoots in barren soil. Within a single night, verdant roots drank the lingering venom from the earth and formed a living sanctuary that sheltered starving villages.",
                "Over the centuries, those twelve shoots multiplied into towering groves laced with medicinal dew and terraced alchemy halls. Apprentices learn to judge furnace heat by the rustle of leaves, grinding roots and refined beast cores into restorative draughts that strengthen bone, purify marrow, and build unshakable physical vitality.",
                "Today, Grandmaster Wei Lin presides over the inner terraces with a craftsman's patience, trading rare elixirs across neighboring valleys while shielding the grove from greedy raiders. Disciples of Emerald Bamboo bend smoothly before sudden storms, knowing deeply rooted life always rises again once harsh winds fade."
            ],
            history: "Hidden deep within a sea of whistling jade stalks, Emerald Bamboo began in Year 986 when Herb Sage Shen Wu walked across plague-stricken river plains and planted twelve spirit shoots in barren soil. Within a single night, verdant roots drank the lingering venom from the earth and formed a living sanctuary that sheltered starving villages.\n\nOver the centuries, those twelve shoots multiplied into towering groves laced with medicinal dew and terraced alchemy halls. Apprentices learn to judge furnace heat by the rustle of leaves, grinding roots and refined beast cores into restorative draughts that strengthen bone, purify marrow, and build unshakable physical vitality.\n\nToday, Grandmaster Wei Lin presides over the inner terraces with a craftsman's patience, trading rare elixirs across neighboring valleys while shielding the grove from greedy raiders. Disciples of Emerald Bamboo bend smoothly before sudden storms, knowing deeply rooted life always rises again once harsh winds fade.",
            tenets: ["Every root has a cure.", "Patience outlasts fierce flame.", "Waste neither herb nor breath."],
            passiveBase: { vitMult: 0.14, qiMult: 0.08 },
            passiveLabel: "+14% VIT, +8% Qi/day (scales with rank)",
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
            x: 65.5,
            y: 22.3,
            travelDays: 6,
            revealProvinceId: "azure-river-city",
            joinReq: { realmIndex: 1, stage: 1, strength: 45, vitality: 35 },
            historyParagraphs: [
                "Carved directly into five sheer granite spires in Year 615, Mount Hua Sect earned undying renown during the Great Ridge War when Sword Ancestor Bai Chen held the narrow western pass alone for seven nights with a single rusted blade. When dawn finally broke, plum blossoms drifted across unbroken stone, giving the sect its enduring crest.",
                "Every morning at Mount Hua begins along icy cliff stairs before mist clears the valley floor. Disciples repeat thousands of precise thrusts until plum-petal arcs bloom cleanly off steel, pairing razor-sharp footwork with fierce strength that rewards decisive hunters and disciplined warriors on distant frontiers.",
                "Guided now by Sect Master Chung Myung, the mountain halls echo with ringing iron and stubborn pride. Though rival factions often envy Mount Hua's sharp edge, no traveler questions the grit forged atop those five windy peaks, where every clean cut leaves hesitation behind."
            ],
            history: "Carved directly into five sheer granite spires in Year 615, Mount Hua Sect earned undying renown during the Great Ridge War when Sword Ancestor Bai Chen held the narrow western pass alone for seven nights with a single rusted blade. When dawn finally broke, plum blossoms drifted across unbroken stone, giving the sect its enduring crest.\n\nEvery morning at Mount Hua begins along icy cliff stairs before mist clears the valley floor. Disciples repeat thousands of precise thrusts until plum-petal arcs bloom cleanly off steel, pairing razor-sharp footwork with fierce strength that rewards decisive hunters and disciplined warriors on distant frontiers.\n\nGuided now by Sect Master Chung Myung, the mountain halls echo with ringing iron and stubborn pride. Though rival factions often envy Mount Hua's sharp edge, no traveler questions the grit forged atop those five windy peaks, where every clean cut leaves hesitation behind.",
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
            x: 72.0,
            y: 13.1,
            travelDays: 6,
            revealProvinceId: "frostpeak",
            joinReq: { realmIndex: 1, stage: 2, strength: 65, vitality: 45 },
            historyParagraphs: [
                "Built atop gilded eastern ridges that catch the first light before mist lifts from the lowlands, Radiant Sun was established in Year 1264 by Solar Sovereign Zhao Yan. Legend tells that Zhao Yan drew the solstice dawn into a polished bronze mirror, using its blazing reflection to scatter creeping shadow beasts that plagued the frontier towns.",
                "Since that morning, its courtyard braziers have never cooled. Initiates train beneath open noon skies, tempering solar qi through rigorous breathing forms that sharpen focus, speed comprehension, and infuse every strike with bright heat capable of shattering thick armor and lingering gloom.",
                "Daybreak Master Li Hao continues that fearless lineage, sending disciples down the mountain road to clear bandit strongholds and darkened ruins. To walk beneath the golden sun banner is to refuse secrecy or retreat, trusting open discipline to brighten even the longest winter night."
            ],
            history: "Built atop gilded eastern ridges that catch the first light before mist lifts from the lowlands, Radiant Sun was established in Year 1264 by Solar Sovereign Zhao Yan. Legend tells that Zhao Yan drew the solstice dawn into a polished bronze mirror, using its blazing reflection to scatter creeping shadow beasts that plagued the frontier towns.\n\nSince that morning, its courtyard braziers have never cooled. Initiates train beneath open noon skies, tempering solar qi through rigorous breathing forms that sharpen focus, speed comprehension, and infuse every strike with bright heat capable of shattering thick armor and lingering gloom.\n\nDaybreak Master Li Hao continues that fearless lineage, sending disciples down the mountain road to clear bandit strongholds and darkened ruins. To walk beneath the golden sun banner is to refuse secrecy or retreat, trusting open discipline to brighten even the longest winter night.",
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
            x: 62.0,
            y: 11.8,
            travelDays: 5,
            revealProvinceId: "frostpeak",
            joinReq: { realmIndex: 0, stage: 5, strength: 28, vitality: 22 },
            historyParagraphs: [
                "Born in Year 1108 within the scorched ruins of a fallen dynasty's outer watchtower, Lunar Shadow was founded by Crescent Lady Ye Ning for scouts, orphans, and dispossessed wanderers left behind by noble clans. Where great righteous banners marched to drums at noon, Ye Ning taught her followers to read moonlight upon water and claim victory unseen.",
                "Its winding slate pavilions sit tucked inside sheer canyon walls where twilight lingers deep into morning. Disciples refine silent steps, swift dodging instincts, and a keen eye for hidden wealth, turning dangerous hunts into effortless harvests without trading needless blows against heavier foes.",
                "Night Sovereign Gu Yan rules the modern pavilion with quiet calculation, caring little for applause from orthodox elders. Among back-alley brokers and mountain rangers alike, everyone knows a Lunar Shadow blade strikes once, vanishes into mist, and leaves only silver footprints behind."
            ],
            history: "Born in Year 1108 within the scorched ruins of a fallen dynasty's outer watchtower, Lunar Shadow was founded by Crescent Lady Ye Ning for scouts, orphans, and dispossessed wanderers left behind by noble clans. Where great righteous banners marched to drums at noon, Ye Ning taught her followers to read moonlight upon water and claim victory unseen.\n\nIts winding slate pavilions sit tucked inside sheer canyon walls where twilight lingers deep into morning. Disciples refine silent steps, swift dodging instincts, and a keen eye for hidden wealth, turning dangerous hunts into effortless harvests without trading needless blows against heavier foes.\n\nNight Sovereign Gu Yan rules the modern pavilion with quiet calculation, caring little for applause from orthodox elders. Among back-alley brokers and mountain rangers alike, everyone knows a Lunar Shadow blade strikes once, vanishes into mist, and leaves only silver footprints behind.",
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
            x: 35.5,
            y: 27.3,
            travelDays: 5,
            revealProvinceId: "emberlands",
            joinReq: { realmIndex: 0, stage: 5, strength: 30, vitality: 35 },
            historyParagraphs: [
                "Anchored directly over a dormant deep-earth iron vein in Year 742, Iron Gate Sect owes its towering twin doors to Warsmith Tie Shan, who spent twelve winters hammering every beam and threshold by hand. When fierce beast tides battered the southern foothills, not a single hinge yielded, turning the fortress monastery into an unbreakable bastion.",
                "Inside its smoky courtyards, clanging anvils replace soft chanting from sunrise until starlight. Students temper muscle, bone, and sinew with heavy halberds and weighted staves, cultivating deep vitality and resilient foundations that endure grueling strikes and mend rapidly between dangerous expeditions.",
                "Under Gate Warden Meng Hu, the sect welcomes sturdy defenders who value deed over polished speech. No gilded palace compares to the steady ring of forged steel echoing through these stone gates, reminding every disciple that a solid foundation carries a warrior farther than hollow flair."
            ],
            history: "Anchored directly over a dormant deep-earth iron vein in Year 742, Iron Gate Sect owes its towering twin doors to Warsmith Tie Shan, who spent twelve winters hammering every beam and threshold by hand. When fierce beast tides battered the southern foothills, not a single hinge yielded, turning the fortress monastery into an unbreakable bastion.\n\nInside its smoky courtyards, clanging anvils replace soft chanting from sunrise until starlight. Students temper muscle, bone, and sinew with heavy halberds and weighted staves, cultivating deep vitality and resilient foundations that endure grueling strikes and mend rapidly between dangerous expeditions.\n\nUnder Gate Warden Meng Hu, the sect welcomes sturdy defenders who value deed over polished speech. No gilded palace compares to the steady ring of forged steel echoing through these stone gates, reminding every disciple that a solid foundation carries a warrior farther than hollow flair.",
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
            x: 48.0,
            y: 29.7,
            travelDays: 5,
            revealProvinceId: "cloudveil-summit",
            joinReq: { realmIndex: 1, stage: 2, strength: 55, vitality: 55 },
            historyParagraphs: [
                "Resting high among quiet pine ridges where white cranes circle stone incense burners, Wudang Sect was founded in Year 821 by True Person Zhang Dao. Watching a slender crane effortlessly turn aside a striking serpent along wet steps, Zhang Dao carved the original Taiji canon, uniting yielding motion with deep internal stillness.",
                "For generations, Daoist masters inside its slate halls have prized harmony above brute force. Cultivators refine balanced spirit circulation, heightened epiphany, and elusive counter-steps that deflect incoming violence aside, guiding turbulent qi cleanly back into tranquil orbit around the dantian.",
                "Arch-Daoist Song Yuan now leads morning meditations beside the cloud terraces, counseling rulers and humble travelers alike with calm impartiality. At Wudang, victory belongs not to the loudest fist, but to the steady mind that remains centered while storms rage all around."
            ],
            history: "Resting high among quiet pine ridges where white cranes circle stone incense burners, Wudang Sect was founded in Year 821 by True Person Zhang Dao. Watching a slender crane effortlessly turn aside a striking serpent along wet steps, Zhang Dao carved the original Taiji canon, uniting yielding motion with deep internal stillness.\n\nFor generations, Daoist masters inside its slate halls have prized harmony above brute force. Cultivators refine balanced spirit circulation, heightened epiphany, and elusive counter-steps that deflect incoming violence aside, guiding turbulent qi cleanly back into tranquil orbit around the dantian.\n\nArch-Daoist Song Yuan now leads morning meditations beside the cloud terraces, counseling rulers and humble travelers alike with calm impartiality. At Wudang, victory belongs not to the loudest fist, but to the steady mind that remains centered while storms rage all around.",
            tenets: ["Meet force with stillness.", "Harmony outlasts fury.", "Cultivate the mind before the fist."],
            passiveBase: { qiMult: 0.09, epiphanyMult: 0.12, dodgeAdd: 0.025 },
            passiveLabel: "+9% Qi/day, +12% Epiphany, +2.5% Dodge",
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
            x: 61.5,
            y: 30.8,
            travelDays: 7,
            revealProvinceId: "cloudveil-summit",
            joinReq: { realmIndex: 2, stage: 1, strength: 120, vitality: 90 },
            historyParagraphs: [
                "Rising from scorched northern borderlands in Year 503 long before orthodox alliances drew borders across the realm, the Heavenly Demonic Cult was forged by the First Heavenly Demon atop obsidian cliffs. Cast out by rigid noble houses, early cultists swore loyalty to only one rule: bow to neither heaven nor fate when strength can shatter the gate.",
                "Behind crimson banners and purple flame braziers, practitioners pursue forbidden refinement paths fueled by relentless Blood Qi. Through brutal sparring pits and unforgiving midnight trials, disciples temper explosive strength and fierce combat instinct, turning mortal ambition into an unstoppable tide that devours hesitation.",
                "Cult Lord Mo Xie presides over the sovereign throne today with cold clarity, rewarding bold talent regardless of humble birth. Though righteous elders whisper fearfully of their taboo scriptures, few dare step into the obsidian courtyard where willpower alone decides who stands tall."
            ],
            history: "Rising from scorched northern borderlands in Year 503 long before orthodox alliances drew borders across the realm, the Heavenly Demonic Cult was forged by the First Heavenly Demon atop obsidian cliffs. Cast out by rigid noble houses, early cultists swore loyalty to only one rule: bow to neither heaven nor fate when strength can shatter the gate.\n\nBehind crimson banners and purple flame braziers, practitioners pursue forbidden refinement paths fueled by relentless Blood Qi. Through brutal sparring pits and unforgiving midnight trials, disciples temper explosive strength and fierce combat instinct, turning mortal ambition into an unstoppable tide that devours hesitation.\n\nCult Lord Mo Xie presides over the sovereign throne today with cold clarity, rewarding bold talent regardless of humble birth. Though righteous elders whisper fearfully of their taboo scriptures, few dare step into the obsidian courtyard where willpower alone decides who stands tall.",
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
        {
            id: "ashen-sect",
            name: "Ashen Sect",
            banner: "assets/sects/ashen-sect.jpg?v=2",
            accent: "#d95b3b",
            alignment: "Demonic",
            continent: "south",
            unlockedByBreakseal: true,
            focus: "Cinder Karma & Soulfire",
            established: "Year 412 (Southern Era)",
            founder: "Ashen Dao Patriarch",
            currentLeader: "Caldera Patriarch Yan Wu",
            x: 76.5,
            y: 63.0,
            travelDays: 420,
            revealProvinceId: "ironcrag",
            joinReq: { bossDefeated: true },
            historyParagraphs: [
                "Long ago, the original Ashen Sect walked a forbidden path under the Ashen Dao Patriarch, devouring Qi across countless realms until the eight great sects united to assault its crimson halls and shatter its altars. Though the Patriarch unleashed a tempest of ink and blood, their combined sword arrays grievously wounded him and forced his retreat beyond mortal maps into a hidden mountain cave.",
                "From those scorched ruins, surviving disciples carried the sect's dying embers south across the Sky-Bridge Chasm. Inside the obsidian caldera, they rebuilt the Ashen Sect from the ground up with stricter discipline, deeper sulfur crucibles, and stronger wards than the fallen northern temple ever knew.",
                "Under Caldera Patriarch Yan Wu, the reborn sect still honors the terrifying strength of its founder, yet refuses any disciple who cannot stand above his shadow. Only those who have defeated the Ashen Dao Patriarch are permitted to join its obsidian ranks."
            ],
            history: "Long ago, the original Ashen Sect walked a forbidden path under the Ashen Dao Patriarch, devouring Qi across countless realms until the eight great sects united to assault its crimson halls and shatter its altars. Though the Patriarch unleashed a tempest of ink and blood, their combined sword arrays grievously wounded him and forced his retreat beyond mortal maps into a hidden mountain cave.\n\nFrom those scorched ruins, surviving disciples carried the sect's embers south across the Sky-Bridge Chasm. Inside the obsidian caldera, they rebuilt the Ashen Sect from the ground up with stricter discipline, deeper sulfur crucibles, and stronger wards than the fallen northern temple ever knew.\n\nUnder Caldera Patriarch Yan Wu, the reborn sect still honors the terrifying strength of its founder, yet refuses any disciple who cannot stand above his shadow. Only those who have defeated the Ashen Dao Patriarch are permitted to join its obsidian ranks.",
            tenets: ["From cold ash, truer fire rises.", "What the eight sects shattered, we forged stronger.", "Only one who surpasses the founder claims the ember seat."],
            passiveBase: { strMult: 0.18, qiMult: 0.12, demonicMult: 0.16 },
            passiveLabel: "+18% STR, +12% Qi/day, +16% Blood Qi/day (scales with rank)",
            members: [
                { name: "Cinder Novice Kuan", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "3.2k", atk: "340", style: "Ash-Drift Palm", rewardMerit: 32, rewardSS: 1200, greeting: "You defeated our founder, the Ashen Dao Patriarch, yet still stepped into our rebuilt hall. Respect." },
                { name: "Kiln Keeper Rou", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "12k", atk: "1.1k", style: "Obsidian Chain Whip", rewardMerit: 78, rewardSS: 4800, greeting: "The eight sects thought burning our old altars ended us. We rebuilt these kilns stronger than before." },
                { name: "Rift Warden Zhao", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "36k", atk: "3.2k", style: "Soulfire Eclipse", rewardMerit: 155, rewardSS: 14500, greeting: "Only someone who has defeated the Ashen Dao Patriarch earns a bench inside the reborn Ashen Sect." },
                { name: "Elder Huan", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "110k", atk: "9.4k", style: "Caldera Seal Collapse", rewardMerit: 310, rewardSS: 42000, greeting: "Our founder fled wounded to that cave, and we rebuilt from ash. Prove your Dao surpasses his." },
                { name: "Yan Wu", rankTier: 5, title: "Caldera Patriarch", meritReq: 3500, hp: "320k", atk: "24k", style: "Nine-Ashes Rebirth", rewardMerit: 640, rewardSS: 125000, greeting: "You struck down the Ashen Dao Patriarch where eight sects could only wound him. Show me the fire you carry." },
            ],
        },
        {
            id: "xiaoyao-sect",
            name: "Xiaoyao Sect",
            banner: "assets/sects/xiaoyao-sect.jpg?v=2",
            accent: "#4ebfb6",
            alignment: "Neutral",
            continent: "south",
            unlockedByBreakseal: true,
            focus: "Free-Spirit Mist & Epiphany",
            established: "Year 305 (Southern Era)",
            founder: "Wanderer Sage Zhuang Yu",
            currentLeader: "Horizon Keeper Lin Xiao",
            x: 74.5,
            y: 78.5,
            travelDays: 440,
            revealProvinceId: "chasm-bridge",
            joinReq: { realmIndex: 3, stage: 1, strength: 260, vitality: 280 },
            historyParagraphs: [
                "Perched across turquoise karst spires where golden waterfalls vanish into bottomless cloud seas, the Xiaoyao Sect calls no empire master. Legend holds that Wanderer Sage Zhuang Yu grew weary of northern sect rivalries, stepped across the southern mist bridge on the back of a white crane, and hung jade bells from the windiest peaks to mark a haven of effortless freedom.",
                "Rather than rigid courtyard drills, Xiaoyao disciples roam between Cloudwander Haven and distant northern shrines like Cloudveil Summit and Mortal Village, gathering horizon dew, composing flute melodies, and solving riddles born from shifting weather.",
                "Horizon Keeper Lin Xiao welcomes any cultivator who has shattered the Ashen Dao's barrier and journeyed all the way south. Within these airy pavilions, enlightenment blooms fastest when ambition drops its weight."
            ],
            history: "Perched across turquoise karst spires where golden waterfalls vanish into bottomless cloud seas, the Xiaoyao Sect calls no empire master. Legend holds that Wanderer Sage Zhuang Yu grew weary of northern sect rivalries, stepped across the southern mist bridge on the back of a white crane, and hung jade bells from the windiest peaks to mark a haven of effortless freedom.\n\nRather than rigid courtyard drills, Xiaoyao disciples roam between Cloudwander Haven and distant northern shrines like Cloudveil Summit and Mortal Village, gathering horizon dew, composing flute melodies, and solving riddles born from shifting weather.\n\nHorizon Keeper Lin Xiao welcomes any cultivator who has shattered the Ashen Dao's barrier and journeyed all the way south. Within these airy pavilions, enlightenment blooms fastest when ambition drops its weight.",
            tenets: ["Walk lightly; clouds leave no footprints.", "Seek the wind, never hoard the sky.", "Trade stories between north and south without taking chains."],
            passiveBase: { epiphanyMult: 0.16, xpMult: 0.12, dodgeAdd: 0.03 },
            passiveLabel: "+16% Epiphany, +12% XP Gain, +3% Dodge (scales with rank)",
            members: [
                { name: "Wind-Flute Jin", rankTier: 0, title: "Junior Disciple", meritReq: 0, hp: "3.0k", atk: "320", style: "Breeze-Reed Step", rewardMerit: 32, rewardSS: 1200, greeting: "Leave your shoes on the mossy ledge! The cranes like quiet visitors." },
                { name: "Sky-Painter Ming", rankTier: 2, title: "Inner Disciple", meritReq: 200, hp: "11.5k", atk: "1.05k", style: "Turquoise Mist Arc", rewardMerit: 78, rewardSS: 4800, greeting: "Everything north of the chasm feels heavy once you taste sea-cloud air." },
                { name: "Drifter Senior Yue", rankTier: 3, title: "Core Disciple", meritReq: 600, hp: "34k", atk: "3.0k", style: "Horizon Crane Fold", rewardMerit: 155, rewardSS: 14500, greeting: "A hundred-day voyage across the chasm teaches more than ten years locked indoors." },
                { name: "Elder Shen", rankTier: 4, title: "Sect Elder", meritReq: 1500, hp: "105k", atk: "9.0k", style: "Unbound Waterfall Seal", rewardMerit: 310, rewardSS: 42000, greeting: "Even Cloudveil's elders send letters down our bridge asking how we brew clarity tea." },
                { name: "Lin Xiao", rankTier: 5, title: "Horizon Keeper", meritReq: 3500, hp: "305k", atk: "23k", style: "Infinite Xiaoyao Drift", rewardMerit: 640, rewardSS: 125000, greeting: "Come, sit beside the waterfall. Show me a blow free of hesitation." },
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
    let lastQuestRefreshWin = Math.floor(Date.now() / QUEST_REFRESH_MS);

    function getSectById(id) {
        return SECT_DATA.find(s => s.id === id) || SECT_DATA[0];
    }

    function getSectRevealProvinceName(sectOrId) {
        const sect = typeof sectOrId === "string" ? getSectById(sectOrId) : sectOrId;
        if (!sect?.revealProvinceId) return "";
        const prov = Array.isArray(window.PROVINCE_META)
            ? window.PROVINCE_META.find(p => p.id === sect.revealProvinceId)
            : null;
        return prov?.name || sect.revealProvinceId;
    }

    function isSectRevealed(sectOrId) {
        const sect = typeof sectOrId === "string" ? getSectById(sectOrId) : sectOrId;
        if (!sect) return false;
        if (typeof gameData !== "undefined" && gameData?.currentSectId === sect.id) return true;
        if (sect.unlockedByBreakseal || sect.continent === "south") {
            const breaksealOk = (typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked())
                || (typeof gameData !== "undefined" && gameData?.bossDefeated === true);
            if (!breaksealOk) return false;
        }
        if (sect.revealProvinceId && Array.isArray(window.PROVINCE_META) && typeof window.isProvinceUnlocked === "function") {
            const prov = window.PROVINCE_META.find(p => p.id === sect.revealProvinceId);
            if (prov) return Boolean(window.isProvinceUnlocked(prov));
        }
        return true;
    }

    function getSectRevealReqText(sectOrId) {
        const sect = typeof sectOrId === "string" ? getSectById(sectOrId) : sectOrId;
        if (!sect) return "";
        const pName = getSectRevealProvinceName(sect);
        if (pName) return `Unlock ${pName} to reveal`;
        if (sect.unlockedByBreakseal) return "Complete Breakseal Rebirth to reveal";
        return "Shrouded in mist";
    }

    function getSectRankForMerit(merit = 0) {
        let current = SECT_RANKS[0];
        for (const r of SECT_RANKS) {
            if (merit >= r.meritReq) current = r;
        }
        return current;
    }

    const EMPTY_SECT_PASSIVES = Object.freeze({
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
    });
    let cachedSectPassivesKey = null;
    let cachedSectPassivesValue = EMPTY_SECT_PASSIVES;

    function getSectPassives() {
        if (typeof gameData === "undefined" || !gameData.currentSectId) return EMPTY_SECT_PASSIVES;
        const sectId = gameData.currentSectId;
        const merit = getMeritForSect(sectId);
        const key = `${sectId}|${merit}`;
        if (key === cachedSectPassivesKey && cachedSectPassivesValue) {
            return cachedSectPassivesValue;
        }
        const sect = SECT_DATA.find(s => s.id === sectId);
        if (!sect) {
            cachedSectPassivesKey = key;
            cachedSectPassivesValue = EMPTY_SECT_PASSIVES;
            return EMPTY_SECT_PASSIVES;
        }
        const rank = getSectRankForMerit(merit);
        const m = rank.mult;
        const b = sect.passiveBase || {};
        cachedSectPassivesKey = key;
        cachedSectPassivesValue = {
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
        return cachedSectPassivesValue;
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

    function formatQiTextToHtml(text) {
        if (!text) return "";
        let s = String(text).replace(/Spirit Qi/g, "Qi");
        const bloodHtml = typeof window.getBloodQiLabelHtml === "function"
            ? window.getBloodQiLabelHtml()
            : '<span class="blood-qi-badge" title="Blood Qi">Qi</span>';
        const spiritHtml = typeof window.getSpiritQiLabelHtml === "function"
            ? window.getSpiritQiLabelHtml()
            : '<span class="spirit-qi-badge" title="Qi">Qi</span>';

        s = s.replace(/\b(Blood Qi|Demonic Qi)\b/g, "___BLOOD_QI_TOKEN___");
        s = s.replace(/\bQi\b/g, "___SPIRIT_QI_TOKEN___");
        s = s.replace(/___BLOOD_QI_TOKEN___/g, bloodHtml);
        s = s.replace(/___SPIRIT_QI_TOKEN___/g, spiritHtml);
        return s;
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

    function getEnemyLocations(enemyName) {
        if (!enemyName) return [];
        const target = String(enemyName).trim().toLowerCase();
        const names = [];
        if (Array.isArray(window.PROVINCE_META)) {
            for (const p of window.PROVINCE_META) {
                if (!p || !Array.isArray(p.enemies)) continue;
                if (p.enemies.some(e => String(e).trim().toLowerCase() === target)) {
                    if (!names.includes(p.name)) names.push(p.name);
                }
            }
        }
        if (!names.length && Array.isArray(window.WORLD_BOSSES?.list)) {
            const boss = window.WORLD_BOSSES.list.find(b => b && String(b.name).trim().toLowerCase() === target);
            if (boss) {
                names.push(boss.nearName ? `near ${boss.nearName} (World Boss)` : "World Boss");
            }
        }
        return names;
    }

    function getEnemyLocationText(enemyName) {
        const locs = getEnemyLocations(enemyName);
        return locs.length ? locs.join(" / ") : "";
    }

    function getQuestEnemyName(q) {
        if (!q) return "";
        if (q.targetEnemy) return q.targetEnemy;
        if (q.type === "deliver_material" && q.materialId && Array.isArray(window.MATERIAL_DATA)) {
            const mat = window.MATERIAL_DATA.find(m => m && m.id === q.materialId);
            if (mat && mat.enemy) return mat.enemy;
        }
        return "";
    }

    function getQuestHuntLocation(q) {
        const enemy = getQuestEnemyName(q);
        return enemy ? getEnemyLocationText(enemy) : "";
    }

    const UNIQUE_QUEST_TEMPLATES = [
        { key: "hunt_border", type: "hunt", title: "Border Beast Clearing", desc: n => `Win ${n} hunts to clear beasts near the border.`, scale: r => Math.round(5 * Math.pow(2.8, r)) },
        { key: "hunt_pack", type: "hunt", title: "Wild Pack Culling", desc: n => `Defeat ${n} spirit beasts on the World map.`, scale: r => Math.round(6 * Math.pow(2.8, r)) },
        { key: "hunt_night", type: "hunt", title: "Nightfall Patrol Hunt", desc: n => `Claim victory in ${n} hunts after setting out.`, scale: r => Math.round(8 * Math.pow(2.8, r)) },
        { key: "hunt_scout", type: "hunt", title: "Mountain Trail Sweep", desc: n => `Secure the trails by winning ${n} hunts.`, scale: r => Math.round(7 * Math.pow(2.8, r)) },
        { key: "hunt_trial", type: "hunt", title: "Disciple Trial Hunt", desc: n => `Prove your strength across ${n} hunt victories.`, scale: r => Math.round(10 * Math.pow(2.8, r)) },
        { key: "hunt_target_a", type: "hunt", targeted: true, title: "Bounty Hunt Contract", desc: (n, b, loc) => `Defeat ${n} ${b.name}${loc ? ` (${loc})` : " on the World map"}.`, scale: r => Math.round(4 * Math.pow(2.7, r)) },
        { key: "hunt_target_b", type: "hunt", targeted: true, title: "Regional Threat Subjugation", desc: (n, b, loc) => `Cull ${n} ${b.name}${loc ? ` in ${loc}` : " threatening nearby roads"}.`, scale: r => Math.round(5 * Math.pow(2.7, r)) },
        { key: "mat_order", type: "deliver_material", title: "Apothecary Supply Order", desc: (n, m, loc) => `Deliver ${n}x ${m.name} from ${m.enemy}${loc ? ` (${loc})` : ""}.`, scale: r => Math.round(2 * Math.pow(2.6, r)) },
        { key: "mat_alchemy", type: "deliver_material", title: "Furnace Reagent Request", desc: (n, m, loc) => `Bring ${n}x ${m.name} from ${m.enemy}${loc ? ` (${loc})` : ""} to the hall.`, scale: r => Math.round(3 * Math.pow(2.6, r)) },
        { key: "mat_armory", type: "deliver_material", title: "Armory Stocking Commission", desc: (n, m, loc) => `Hand in ${n}x ${m.name} from ${m.enemy}${loc ? ` (${loc})` : ""}.`, scale: r => Math.round(3 * Math.pow(2.6, r)) },
        { key: "mat_talisman", type: "deliver_material", title: "Talisman Ink Gathering", desc: (n, m, loc) => `Collect ${n}x ${m.name} from ${m.enemy}${loc ? ` (${loc})` : ""}.`, scale: r => Math.round(2 * Math.pow(2.6, r)) },
        { key: "mat_archive", type: "deliver_material", title: "Rare Specimen Archive", desc: (n, m, loc) => `Present ${n}x ${m.name} from ${m.enemy}${loc ? ` (${loc})` : ""}.`, scale: r => Math.round(2 * Math.pow(2.5, r)) },
        { key: "mat_shrine", type: "deliver_material", title: "Outer Shrine Offering", desc: (n, m, loc) => `Offer ${n}x ${m.name} from ${m.enemy}${loc ? ` (${loc})` : ""} at the gate.`, scale: r => Math.round(3 * Math.pow(2.6, r)) },
        { key: "ss_tribute", type: "deliver_ss", title: "Lantern Fund Tribute", desc: n => `Contribute ${n} SS toward sect lantern upkeep.`, scale: r => Math.round(500 * Math.pow(4.2, r)) },
        { key: "ss_repair", type: "deliver_ss", title: "Courtyard Stone Repair", desc: n => `Donate ${n} SS to mend the hall stairs.`, scale: r => Math.round(800 * Math.pow(4.2, r)) },
        { key: "ss_incense", type: "deliver_ss", title: "Ancestral Incense Stipend", desc: n => `Provide ${n} SS for ceremonial incense.`, scale: r => Math.round(1200 * Math.pow(4.2, r)) },
        { key: "ss_library", type: "deliver_ss", title: "Scripture Preservation Fund", desc: n => `Support the library with ${n} SS.`, scale: r => Math.round(1000 * Math.pow(4.2, r)) },
        { key: "days_vigil", type: "days", title: "Quiet Pavilion Vigil", desc: n => `Cultivate steadily for ${n} in-game days.`, scale: r => Math.round(30 * Math.pow(3.2, r)) },
        { key: "days_guard", type: "days", title: "Gatehouse Watch Duty", desc: n => `Serve watch while cultivating for ${n} days.`, scale: r => Math.round(45 * Math.pow(3.2, r)) },
        { key: "days_study", type: "days", title: "Meridian Reflection", desc: n => `Remain in steady cultivation for ${n} days.`, scale: r => Math.round(60 * Math.pow(3.2, r)) },
        { key: "item_order", type: "deliver_item", title: "Armament Delivery Order", desc: (n, it) => `Deliver ${n}x ${it.name} (${it.tier}).`, scale: r => Math.round(1 + Math.floor(r / 2)) },
        { key: "item_relic", type: "deliver_item", title: "Artifact Sourcing Commission", desc: (n, it) => `Provide ${n}x ${it.name} (${it.tier}) for the archive.`, scale: r => Math.round(1 + Math.floor(r / 3)) },
        { key: "dlv_herb_vil", type: "deliver_herb", requiresDelivery: true, recipientType: "village", title: "Village Herb Courier", desc: (n, h, r) => `Deliver ${n}x ${h.name} in person to ${r.name} in ${r.locName}.`, scale: r => Math.max(1, Math.min(8, Math.round(2 + r * 1.1))) },
        { key: "dlv_herb_sec", type: "deliver_herb", requiresDelivery: true, recipientType: "sect", title: "Inter-Sect Herb Dispatch", desc: (n, h, r) => `Deliver ${n}x ${h.name} in person to ${r.name} at ${r.locName}.`, scale: r => Math.max(1, Math.min(8, Math.round(2 + r * 1.1))) },
        { key: "dlv_elix_vil", type: "deliver_elixir", requiresDelivery: true, recipientType: "village", title: "Village Elixir Relief", desc: (n, label, r) => `Bring ${n}x ${label} in person to ${r.name} in ${r.locName}.`, scale: r => (r >= 3 ? 2 : 1) },
        { key: "dlv_elix_sec", type: "deliver_elixir", requiresDelivery: true, recipientType: "sect", title: "Sect Medicine Tribute", desc: (n, label, r) => `Hand ${n}x ${label} in person to ${r.name} at ${r.locName}.`, scale: r => (r >= 3 ? 2 : 1) },
        { key: "dlv_prcl_vil", type: "deliver_sect_parcel", requiresDelivery: true, recipientType: "village", title: "Sealed Village Parcel", desc: (n, parcel, r) => `Carry ${parcel} to ${r.name} in ${r.locName} and hand it over.`, scale: () => 1 },
        { key: "dlv_prcl_sec", type: "deliver_sect_parcel", requiresDelivery: true, recipientType: "sect", title: "Envoy Dispatch Parcel", desc: (n, parcel, r) => `Carry ${parcel} to ${r.name} at ${r.locName} and deliver it personally.`, scale: () => 1 },
        { key: "pkp_vil_str", type: "pickup_npc", requiresPickup: true, pickupType: "village", prereqStat: "strength", title: "Collect Forged Supply Crate", desc: (item, r, req) => `Retrieve ${item} from ${r.name} in ${r.locName} (${req}).`, scale: () => 1 },
        { key: "pkp_sec_ins", type: "pickup_npc", requiresPickup: true, pickupType: "sect", prereqStat: "insight", title: "Retrieve Annotated Jade Slip", desc: (item, r, req) => `Visit ${r.name} at ${r.locName} to claim ${item} (${req}).`, scale: () => 1 },
        { key: "pkp_vil_vit", type: "pickup_npc", requiresPickup: true, pickupType: "village", prereqStat: "vitality", title: "Gather Sealed Remedy Case", desc: (item, r, req) => `Pick up ${item} from ${r.name} in ${r.locName} (${req}).`, scale: () => 1 },
        { key: "pkp_sec_ddg", type: "pickup_npc", requiresPickup: true, pickupType: "sect", prereqStat: "dodge", title: "Fetch Courier Signal Token", desc: (item, r, req) => `Meet ${r.name} at ${r.locName} to retrieve ${item} (${req}).`, scale: () => 1 },
    ];

    const PICKUP_ITEM_NAMES = [
        "Annotated Jade Slip",
        "Spirit Furnace Core",
        "Sealed Remedy Case",
        "Starmap Ledger Scroll",
        "Courier Signal Token",
        "Gilded Incense Urn",
        "Cold Iron Talismans",
        "Verdant Seed Coffer",
    ];

    const SECT_PARCEL_NAMES = [
        "Sealed Herb Satchel",
        "Jade Dispatch Scroll",
        "Elder's Medicine Box",
        "Ancestral Incense Case",
        "Tribute Jade Slip",
        "Warm Spirit Lantern",
        "Cinnabar Letter Tube",
        "Silk-Bound Ledger",
    ];
    const ELIXIR_TIER_LABELS = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

    function resolveBrewedElixirInfo(recipeId) {
        const numericId = Number(recipeId);
        let rec = null;
        if (typeof window.getApothecaryHistoryEntry === "function") {
            rec = window.getApothecaryHistoryEntry(numericId);
        } else if (typeof gameData !== "undefined" && Array.isArray(gameData.apothecaryHistory)) {
            rec = gameData.apothecaryHistory.find(e => e && Number(e.recipeId) === numericId) || null;
        }
        if (rec && typeof window.decodeRecordedElixir === "function") {
            return window.decodeRecordedElixir(rec);
        }
        if (typeof window.decodeRecipeFromId === "function") {
            return window.decodeRecipeFromId(numericId);
        }
        return null;
    }

    function getEligibleElixirsList(minTierRank = 0) {
        const bag = gameData?.consumables;
        if (!bag || typeof bag !== "object") return [];
        const entries = [];
        for (const [key, rawCount] of Object.entries(bag)) {
            const count = Math.floor(Number(rawCount) || 0);
            if (count <= 0) continue;
            const meta = resolveBrewedElixirInfo(key);
            const tierIdx = Number.isInteger(meta?.tierIdx) ? meta.tierIdx : 0;
            if (tierIdx >= minTierRank) {
                entries.push({ key, count, tierIdx, name: meta?.name || "Brewed Elixir" });
            }
        }
        // Spend lowest-tier eligible elixirs first so rare brews stay safe
        entries.sort((a, b) => a.tierIdx - b.tierIdx || a.key.localeCompare(b.key));
        return entries;
    }

    function getEligibleElixirCount(minTierRank = 0) {
        return getEligibleElixirsList(minTierRank).reduce((sum, e) => sum + e.count, 0);
    }

    function consumeEligibleElixirs(qtyNeeded, minTierRank = 0) {
        const list = getEligibleElixirsList(minTierRank);
        const total = list.reduce((sum, e) => sum + e.count, 0);
        if (total < qtyNeeded) return null;
        let rem = qtyNeeded;
        const consumedNames = [];
        for (const entry of list) {
            if (rem <= 0) break;
            const take = Math.min(rem, entry.count);
            gameData.consumables[entry.key] = Math.max(0, entry.count - take);
            if (gameData.consumables[entry.key] === 0) delete gameData.consumables[entry.key];
            consumedNames.push(`${take}x ${entry.name}`);
            rem -= take;
        }
        return consumedNames.join(", ");
    }

    function pickDeliveryRecipient(recipientType, sourceId, seed) {
        if (recipientType === "village" && Array.isArray(window.PROVINCE_META) && window.PROVINCE_META.length > 0) {
            const provList = window.PROVINCE_META.filter(p => p && Array.isArray(p.villagers) && p.villagers.length > 0);
            if (provList.length > 0) {
                const prov = provList[seed % provList.length];
                const villager = prov.villagers[(seed >>> 3) % prov.villagers.length];
                return {
                    type: "village",
                    locId: prov.id,
                    locName: prov.name,
                    name: villager.name,
                    role: villager.role || "Villager",
                };
            }
        }
        const otherSects = SECT_DATA.filter(s => s.id !== sourceId && Array.isArray(s.members) && s.members.length > 0);
        const sectPool = otherSects.length > 0 ? otherSects : SECT_DATA;
        const targetSect = sectPool[seed % sectPool.length];
        const member = targetSect.members[(seed >>> 3) % targetSect.members.length];
        return {
            type: "sect",
            locId: targetSect.id,
            locName: targetSect.name,
            name: member.name,
            role: member.title || "Sect Member",
        };
    }

    function getDeliveryActionLabel(q) {
        if (!q) return "Deliver Item";
        if (q.type === "deliver_herb") return `Deliver ${q.target}x ${q.herbName || "Herb"}`;
        if (q.type === "deliver_elixir") {
            const tierLbl = ELIXIR_TIER_LABELS[Math.max(0, Math.min(5, q.minTierRank || 0))] || "Common";
            return `Deliver ${q.target}x ${tierLbl}+ Elixir`;
        }
        return `Deliver ${q.parcelName || "Sect Parcel"}`;
    }

    function isPlayerAtDeliveryLocation(q) {
        if (!q || !q.recipientLocId) return false;
        if (q.recipientType === "village") {
            return gameData.currentProvinceId === q.recipientLocId && !gameData.travelDestination;
        }
        return !gameData.travelDestination && gameData.currentProvinceId === q.recipientLocId;
    }

    function getPendingDeliveriesForNpc(locType, locId, npcName) {
        ensureSectState();
        return (gameData.activeQuests || []).filter(q =>
            q && q.requiresDelivery && !q.delivered
            && q.recipientType === locType
            && q.recipientLocId === locId
            && q.recipientName === npcName
        );
    }

    function hasPendingDeliveryAtLocation(locType, locId) {
        ensureSectState();
        return (gameData.activeQuests || []).some(q =>
            q && ((q.requiresDelivery && !q.delivered && q.recipientType === locType && q.recipientLocId === locId)
                || (q.requiresPickup && !q.pickedUp && q.pickupType === locType && q.pickupLocId === locId))
        );
    }

    function getPlayerStatForPrereq(statKey) {
        const attrs = typeof getAttributes === "function" ? getAttributes() : { strength: 0, vitality: 0, dodge: 0, maxHealth: 0 };
        const insight = ((gameData?.taskData?.["Meditation"]?.level || 0) + (gameData?.taskData?.["Concentration"]?.level || 0));
        if (statKey === "strength") return Math.floor(attrs.strength || 0);
        if (statKey === "vitality") return Math.floor(attrs.vitality || 0);
        if (statKey === "dodge") return Math.round((Number(attrs.dodge) || 0) * 100);
        if (statKey === "insight") return Math.floor(insight);
        if (statKey === "realm") return Math.floor(gameData?.realmIndex || 0);
        return Math.floor(attrs.strength || 0);
    }

    function buildPickupPrereq(statKey, rankTier, seed) {
        const fmt = typeof format === "function" ? format : (n => String(n));
        const cur = getPlayerStatForPrereq(statKey);
        if (statKey === "dodge") {
            const val = Math.min(45, Math.max(5, Math.min(cur, 10 + rankTier * 5 + (seed % 5))));
            return { prereqStat: "dodge", prereqValue: val, prereqLabel: `Dodge >= ${val}%` };
        }
        if (statKey === "insight") {
            const base = Math.max(10, Math.round(25 + rankTier * 45 + (seed % 20)));
            const val = cur > 0 ? Math.max(10, Math.min(base, Math.round(cur * 0.9))) : base;
            return { prereqStat: "insight", prereqValue: val, prereqLabel: `Insight >= ${fmt(val)}` };
        }
        if (statKey === "vitality") {
            const base = Math.max(20, Math.round(50 + rankTier * 140 + (seed % 30)));
            const val = cur > 0 ? Math.max(20, Math.min(base, Math.round(cur * 0.85))) : base;
            return { prereqStat: "vitality", prereqValue: val, prereqLabel: `Vitality >= ${fmt(val)}` };
        }
        const base = Math.max(20, Math.round(45 + rankTier * 130 + (seed % 30)));
        const val = cur > 0 ? Math.max(20, Math.min(base, Math.round(cur * 0.85))) : base;
        return { prereqStat: "strength", prereqValue: val, prereqLabel: `Strength >= ${fmt(val)}` };
    }

    function meetsPickupPrereq(q) {
        if (!q || !q.requiresPickup) return { ok: true, current: 0, needed: 0, label: "" };
        const statKey = q.prereqStat || "strength";
        const needed = Number(q.prereqValue) || 0;
        const current = getPlayerStatForPrereq(statKey);
        return {
            ok: current >= needed,
            current,
            needed,
            label: q.prereqLabel || `${statKey} >= ${needed}`,
        };
    }

    function isPlayerAtPickupLocation(q) {
        if (!q || !q.pickupLocId) return false;
        if (q.pickupType === "village") {
            return gameData.currentProvinceId === q.pickupLocId && !gameData.travelDestination;
        }
        return !gameData.travelDestination && gameData.currentProvinceId === q.pickupLocId;
    }

    function getPendingPickupsForNpc(locType, locId, npcName) {
        ensureSectState();
        return (gameData.activeQuests || []).filter(q =>
            q && q.requiresPickup && !q.pickedUp
            && q.pickupType === locType
            && q.pickupLocId === locId
            && q.pickupName === npcName
        );
    }

    function getPickupActionLabel(q) {
        if (!q) return "Retrieve Item";
        return `Retrieve ${q.itemLabel || "Requested Item"}`;
    }

    function grantPickupBonusForStat(statKey, currentVal, rankTier) {
        const fmt = typeof format === "function" ? format : (n => String(n));
        const realmIdx = gameData?.realmIndex || 0;
        if (statKey === "insight") {
            const dust = Math.max(4, Math.min(35, 5 + Math.floor(currentVal / 80) + rankTier * 2));
            if (typeof window.addMaterial === "function") window.addMaterial("medicinal-dust", dust);
            return `${dust}x Medicinal Dust`;
        }
        if (statKey === "vitality") {
            const herbs = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
            const elig = herbs.filter(h => (h.tierRank || 0) <= Math.min(5, rankTier + 1));
            const pick = elig.length ? elig[Math.floor(Math.random() * elig.length)] : null;
            if (pick && typeof window.addMaterial === "function") {
                const qty = 2 + Math.floor(Math.random() * 3);
                window.addMaterial(pick.id, qty);
                return `${qty}x ${pick.name}`;
            }
        }
        if (statKey === "strength") {
            const mats = Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : [];
            if (mats.length && typeof window.addMaterial === "function") {
                const pick = mats[Math.floor(Math.random() * Math.min(mats.length, 6 + realmIdx * 2))];
                const qty = 2 + Math.floor(Math.random() * 3);
                window.addMaterial(pick.id, qty);
                return `${qty}x ${pick.name}`;
            }
        }
        const ss = Math.round((300 + rankTier * 450) * (1 + realmIdx * 0.4));
        gameData.coins = (gameData.coins || 0) + ss;
        if (typeof addLifetimeCoins === "function") addLifetimeCoins(ss);
        return `${fmt(ss)} Spirit Stones`;
    }

    function pickupQuestFromNpc(questId) {
        ensureSectState();
        const q = (gameData.activeQuests || []).find(item => item && item.id === questId);
        if (!q || !q.requiresPickup || q.pickedUp) {
            return { ok: false, message: "No matching pickup request is active." };
        }
        if (!isPlayerAtPickupLocation(q)) {
            const msg = `Travel to ${q.pickupLocName} to meet ${q.pickupName} in person.`;
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast(msg, true);
            return { ok: false, message: msg };
        }
        const req = meetsPickupPrereq(q);
        const fmt = typeof format === "function" ? format : (n => String(n));
        if (!req.ok) {
            const statNames = {
                strength: "Strength",
                vitality: "Vitality",
                dodge: "Dodge",
                insight: "Insight",
                realm: "Realm",
            };
            const sName = statNames[q.prereqStat] || "Cultivation";
            const unit = q.prereqStat === "dodge" ? "%" : "";
            const reply = `"Hold on. I cannot entrust ${q.itemLabel} to just anyone. Come back once your ${sName} reaches ${fmt(req.needed)}${unit} (you have ${fmt(req.current)}${unit})."`;
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") {
                showToast(`Need ${q.prereqLabel} before ${q.pickupName} hands over ${q.itemLabel}.`, true);
            }
            return { ok: false, message: reply };
        }

        q.pickedUp = true;
        q.progress = q.target || 1;
        const bonusText = grantPickupBonusForStat(q.prereqStat, req.current, q.rankTier || 0);
        let favorNote = "";
        if (q.pickupType === "village" && typeof window.addVillagerFavorability === "function") {
            const gain = Number(window.SECT_DELIVERY_FAVOR_GAIN) || 0.05;
            window.addVillagerFavorability(q.pickupLocId, q.pickupName, gain);
            favorNote = ` (+${gain.toFixed(2)}% Favorability)`;
        }

        const statPraise = q.prereqStat === "insight"
            ? "Your grasp of the Dao is sharp."
            : q.prereqStat === "vitality"
                ? "Your steady vitality proves you can carry this safely."
                : q.prereqStat === "dodge"
                    ? "Your swift footing puts me at ease."
                    : "Your strength speaks for itself.";
        const reply = `"${statPraise} Take ${q.itemLabel} back to ${q.sourceName}, and keep ${bonusText} for your trouble."${favorNote ? ` ${favorNote.trim()}` : ""}`;
        if (typeof addStoryEntry === "function") {
            addStoryEntry(`Retrieved ${q.itemLabel} from ${q.pickupName} in ${q.pickupLocName} and received ${bonusText}${favorNote}.`);
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
        if (typeof showToast === "function") {
            showToast(`Picked up ${q.itemLabel}! Bonus: ${bonusText}.${favorNote}`);
        }
        if (typeof checkAchievements === "function") checkAchievements();
        if (typeof updateUI === "function") updateUI();
        if (typeof window.renderInventoryMaterials === "function") window.renderInventoryMaterials();
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.refreshOpenNpcQuestDialog === "function") window.refreshOpenNpcQuestDialog();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
        return { ok: true, reply, bonusText };
    }

    function deliverQuestToNpc(questId) {
        ensureSectState();
        const q = (gameData.activeQuests || []).find(item => item && item.id === questId);
        if (!q || !q.requiresDelivery || q.delivered) {
            return { ok: false, message: "No matching delivery is pending." };
        }
        if (!isPlayerAtDeliveryLocation(q)) {
            const msg = `Travel to ${q.recipientLocName} to deliver this in person to ${q.recipientName}.`;
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast(msg, true);
            return { ok: false, message: msg };
        }

        let handedDesc = q.parcelName || "the parcel";
        if (q.type === "deliver_herb") {
            const owned = typeof window.getMaterialCount === "function" ? window.getMaterialCount(q.herbId) : 0;
            if (owned < q.target) {
                const msg = `Need ${q.target}x ${q.herbName} in your bag (${owned} owned).`;
                if (typeof window.playUiSfx === "function") window.playUiSfx("error");
                if (typeof showToast === "function") showToast(msg, true);
                return { ok: false, message: msg };
            }
            if (typeof window.consumeMaterial !== "function" || !window.consumeMaterial(q.herbId, q.target)) {
                return { ok: false, message: "Could not remove the herbs from your bag." };
            }
            handedDesc = `${q.target}x ${q.herbName}`;
        } else if (q.type === "deliver_elixir") {
            const minTier = Math.max(0, Math.min(5, q.minTierRank || 0));
            const owned = getEligibleElixirCount(minTier);
            if (owned < q.target) {
                const tierLbl = ELIXIR_TIER_LABELS[minTier] || "Common";
                const msg = `Need ${q.target}x ${tierLbl}+ brewed pill or elixir (${owned} owned).`;
                if (typeof window.playUiSfx === "function") window.playUiSfx("error");
                if (typeof showToast === "function") showToast(msg, true);
                return { ok: false, message: msg };
            }
            const usedSummary = consumeEligibleElixirs(q.target, minTier);
            if (!usedSummary) return { ok: false, message: "Could not remove the elixirs from your bag." };
            handedDesc = usedSummary;
        }

        q.delivered = true;
        q.progress = q.target;
        gameData.sectDeliveriesCompleted = (gameData.sectDeliveriesCompleted || 0) + 1;

        let favorNote = "";
        if (q.recipientType === "village" && typeof window.addVillagerFavorability === "function") {
            const gain = Number(window.SECT_DELIVERY_FAVOR_GAIN) || 0.05;
            window.addVillagerFavorability(q.recipientLocId, q.recipientName, gain);
            favorNote = ` (+${gain.toFixed(2)}% Favorability)`;
        }

        const reply = `"Thank you for bringing ${handedDesc} all the way from ${q.sourceName}. Tell them it arrived safely so you can claim your reward."${favorNote ? ` ${favorNote.trim()}` : ""}`;
        if (typeof addStoryEntry === "function") {
            addStoryEntry(`Delivered ${handedDesc} to ${q.recipientName} in ${q.recipientLocName} (${q.title})${favorNote}.`);
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
        if (typeof showToast === "function") {
            showToast(`Delivered to ${q.recipientName}!${favorNote} Claim your reward in Sect Quests or MISC Quests.`);
        }
        if (typeof checkAchievements === "function") checkAchievements();
        if (typeof updateUI === "function") updateUI();
        if (typeof window.renderInventoryMaterials === "function") window.renderInventoryMaterials();
        if (typeof window.renderInventoryConsumables === "function") window.renderInventoryConsumables();
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
        return { ok: true, reply };
    }

    function generateQuestBoard(sourceId, sourceName, isSect = true) {
        const win = getCurrentQuestWindow();
        const mats = Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : [];
        const herbs = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
        const itemsPool = typeof huntItemData !== "undefined" && Array.isArray(huntItemData) ? huntItemData : [];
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
        const usedHerbIds = new Set();
        const usedItemNames = new Set();
        const usedBeastNames = new Set();
        const usedTitles = new Set();
        const slots = new Array(QUESTS_PER_BOARD).fill(null);

        const merit = isSect ? getMeritForSect(sourceId) : 0;
        const playerRank = getSectRankForMerit(merit);
        const rankTier = playerRank.tier;
        const rankObj = playerRank;
        const herbPool = herbs.filter(h => (h.tierRank || 0) <= Math.min(5, rankTier + 1));
        const finalHerbPool = herbPool.length >= 6 ? herbPool : herbs;

        const activeForSource = gameData.activeQuests.filter(q => q.sourceId === sourceId);
        activeForSource.forEach(aq => {
            let targetSlot = -1;
            if (Number.isInteger(aq.slotIndex) && aq.slotIndex >= 0 && aq.slotIndex < QUESTS_PER_BOARD && !slots[aq.slotIndex]) {
                targetSlot = aq.slotIndex;
            } else {
                targetSlot = slots.findIndex(existing => !existing);
            }
            if (targetSlot !== -1) {
                slots[targetSlot] = { ...aq, slotIndex: targetSlot, rankTier };
                if (aq.title) usedTitles.add(aq.title);
                if (aq.materialId) usedMatIds.add(aq.materialId);
                if (aq.herbId) usedHerbIds.add(aq.herbId);
                if (aq.itemName) usedItemNames.add(aq.itemName);
                if (aq.targetEnemy) usedBeastNames.add(aq.targetEnemy);
            }
        });

        // Deterministic Fisher-Yates shuffle so untaken quests on a board are unique
        const pool = [...UNIQUE_QUEST_TEMPLATES];
        let s = hashSeed(`${sourceId}:${win}:board:${rankTier}`);
        for (let i = pool.length - 1; i > 0; i--) {
            s = Math.imul(s ^ (s >>> 13), 16777619) >>> 0;
            const j = s % (i + 1);
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }

        // Guarantee at least 2 NPC delivery quests and 1 attribute-gated pickup quest on every sect board
        const deliveryTpls = pool.filter(tpl => tpl.requiresDelivery && !usedTitles.has(tpl.title));
        const pickupTpls = pool.filter(tpl => tpl.requiresPickup && !usedTitles.has(tpl.title));
        const otherTpls = pool.filter(tpl => !tpl.requiresDelivery && !tpl.requiresPickup && !usedTitles.has(tpl.title));
        const activeDeliveryCount = slots.filter(sl => sl && sl.requiresDelivery).length;
        const activePickupCount = slots.filter(sl => sl && sl.requiresPickup).length;
        const neededDeliveries = isSect ? Math.max(0, 2 - activeDeliveryCount) : 0;
        const neededPickups = isSect ? Math.max(0, 1 - activePickupCount) : 0;
        const availableTemplates = [
            ...deliveryTpls.slice(0, neededDeliveries),
            ...pickupTpls.slice(0, neededPickups),
            ...otherTpls,
            ...deliveryTpls.slice(neededDeliveries),
            ...pickupTpls.slice(neededPickups),
        ];
        let nextTplIdx = 0;

        for (let i = 0; i < QUESTS_PER_BOARD; i++) {
            if (slots[i]) continue;
            const tpl = availableTemplates[nextTplIdx++] || pool[i % pool.length];
            usedTitles.add(tpl.title);
            const seed = hashSeed(`${sourceId}:${win}:${tpl.key}:${rankTier}:${i}`);
            const meritReward = Math.round(20 * Math.pow(2.2, rankTier) + (seed % 15));
            const stoneReward = tpl.type === "deliver_ss"
                ? 0
                : Math.round((400 * Math.pow(3.5, rankTier) + (seed % 300)) * (1 + realmIdx * 0.35));
            const id = `${sourceId}:w${win}:${tpl.key}:${rankTier}:${i}`;

            if (tpl.requiresDelivery) {
                const recipient = pickDeliveryRecipient(tpl.recipientType, sourceId, seed + i * 7);
                const target = tpl.scale(rankTier);
                if (tpl.type === "deliver_herb" && finalHerbPool.length > 0) {
                    let herb = finalHerbPool[(seed + i * 11) % finalHerbPool.length];
                    for (let tries = 0; tries < finalHerbPool.length && usedHerbIds.has(herb.id); tries++) {
                        herb = finalHerbPool[(seed + i * 11 + tries + 1) % finalHerbPool.length];
                    }
                    usedHerbIds.add(herb.id);
                    slots[i] = {
                        id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                        meritReq: isSect ? rankObj.meritReq : 0,
                        type: "deliver_herb",
                        requiresDelivery: true,
                        delivered: false,
                        herbId: herb.id,
                        herbName: herb.name,
                        recipientType: recipient.type,
                        recipientLocId: recipient.locId,
                        recipientLocName: recipient.locName,
                        recipientName: recipient.name,
                        recipientRole: recipient.role,
                        target,
                        progress: 0,
                        title: tpl.title,
                        desc: tpl.desc(target, herb, recipient),
                        meritReward: Math.round(meritReward * 1.25),
                        stoneReward: Math.round(stoneReward * 1.25),
                    };
                    continue;
                }
                if (tpl.type === "deliver_elixir") {
                    const minTierRank = Math.min(2, Math.max(0, Math.floor(rankTier / 2)));
                    const tierLbl = ELIXIR_TIER_LABELS[minTierRank] || "Common";
                    const label = `${tierLbl}+ brewed pill/elixir`;
                    slots[i] = {
                        id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                        meritReq: isSect ? rankObj.meritReq : 0,
                        type: "deliver_elixir",
                        requiresDelivery: true,
                        delivered: false,
                        minTierRank,
                        recipientType: recipient.type,
                        recipientLocId: recipient.locId,
                        recipientLocName: recipient.locName,
                        recipientName: recipient.name,
                        recipientRole: recipient.role,
                        target,
                        progress: 0,
                        title: tpl.title,
                        desc: tpl.desc(target, label, recipient),
                        meritReward: Math.round(meritReward * 1.35),
                        stoneReward: Math.round(stoneReward * 1.35),
                    };
                    continue;
                }
                const parcelName = SECT_PARCEL_NAMES[(seed + i * 3) % SECT_PARCEL_NAMES.length];
                slots[i] = {
                    id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "deliver_sect_parcel",
                    requiresDelivery: true,
                    delivered: false,
                    parcelName,
                    recipientType: recipient.type,
                    recipientLocId: recipient.locId,
                    recipientLocName: recipient.locName,
                    recipientName: recipient.name,
                    recipientRole: recipient.role,
                    target: 1,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(1, parcelName, recipient),
                    meritReward: Math.round(meritReward * 1.15),
                    stoneReward: Math.round(stoneReward * 1.15),
                };
                continue;
            }

            if (tpl.requiresPickup) {
                const contact = pickDeliveryRecipient(tpl.pickupType, sourceId, seed + i * 13);
                const itemLabel = PICKUP_ITEM_NAMES[(seed + i * 5) % PICKUP_ITEM_NAMES.length];
                const prereq = buildPickupPrereq(tpl.prereqStat, rankTier, seed + i * 3);
                slots[i] = {
                    id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "pickup_npc",
                    requiresPickup: true,
                    pickedUp: false,
                    itemLabel,
                    pickupType: contact.type,
                    pickupLocId: contact.locId,
                    pickupLocName: contact.locName,
                    pickupName: contact.name,
                    pickupRole: contact.role,
                    prereqStat: prereq.prereqStat,
                    prereqValue: prereq.prereqValue,
                    prereqLabel: prereq.prereqLabel,
                    target: 1,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(itemLabel, contact, prereq.prereqLabel),
                    meritReward: Math.round(meritReward * 1.3),
                    stoneReward: Math.round(stoneReward * 1.3),
                };
                continue;
            }

            if (tpl.targeted && beasts.length > 0) {
                let beast = beasts[(seed + i * 5) % beasts.length];
                for (let tries = 0; tries < beasts.length && usedBeastNames.has(beast.name); tries++) {
                    beast = beasts[(seed + i * 5 + tries + 1) % beasts.length];
                }
                usedBeastNames.add(beast.name);
                const target = tpl.scale(rankTier);
                const huntLoc = getEnemyLocationText(beast.name);
                slots[i] = {
                    id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "hunt",
                    targetEnemy: beast.name,
                    huntLocation: huntLoc,
                    target,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(target, beast, huntLoc),
                    meritReward: Math.round(meritReward * 1.2),
                    stoneReward: Math.round(stoneReward * 1.2),
                };
                continue;
            }

            if (tpl.type === "deliver_material" && matPool.length > 0) {
                let mat = matPool[(seed + i * 3) % matPool.length];
                for (let tries = 0; tries < matPool.length && usedMatIds.has(mat.id); tries++) {
                    mat = matPool[(seed + i * 3 + tries + 1) % matPool.length];
                }
                usedMatIds.add(mat.id);
                const target = tpl.scale(rankTier);
                const huntLoc = getEnemyLocationText(mat.enemy);
                slots[i] = {
                    id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "deliver_material",
                    materialId: mat.id,
                    materialName: mat.name,
                    huntLocation: huntLoc,
                    target,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(target, mat, huntLoc),
                    meritReward,
                    stoneReward,
                };
                continue;
            }

            if (tpl.type === "deliver_item" && itemsPool.length > 0) {
                let itm = itemsPool[(seed + i * 4) % itemsPool.length];
                for (let tries = 0; tries < itemsPool.length && usedItemNames.has(itm.name); tries++) {
                    itm = itemsPool[(seed + i * 4 + tries + 1) % itemsPool.length];
                }
                usedItemNames.add(itm.name);
                const target = tpl.scale(rankTier);
                slots[i] = {
                    id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "deliver_item",
                    itemName: itm.name,
                    itemTier: itm.tier,
                    target,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(target, itm),
                    meritReward: Math.round(meritReward * 1.1),
                    stoneReward: Math.round(stoneReward * 1.1),
                };
                continue;
            }

            if (tpl.type === "deliver_ss") {
                const target = Math.round(tpl.scale(rankTier) * (1 + realmIdx * 0.4));
                const formatted = typeof format === "function" ? format(target) : String(target);
                slots[i] = {
                    id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                    meritReq: isSect ? rankObj.meritReq : 0,
                    type: "deliver_ss",
                    target,
                    progress: 0,
                    title: tpl.title,
                    desc: tpl.desc(formatted),
                    meritReward: Math.round(meritReward * 0.9),
                    stoneReward: 0,
                };
                continue;
            }
            const target = tpl.scale(rankTier);
            slots[i] = {
                id, sourceId, sourceName, isSect, rankTier, slotIndex: i,
                meritReq: isSect ? rankObj.meritReq : 0,
                type: tpl.type,
                target,
                progress: 0,
                title: tpl.title,
                desc: tpl.desc(target),
                meritReward,
                stoneReward,
            };
        }
        return slots;
    }

    function acceptQuest(quest) {
        ensureSectState();
        if (gameData.completedQuestIds[quest.id]) return;
        if (gameData.activeQuests.some(q => q.id === quest.id)) return;
        const isVillager = Boolean(quest && quest.isVillagerQuest);
        const cap = isVillager ? MAX_ACTIVE_VILLAGER_QUESTS : MAX_ACTIVE_QUESTS;
        const currentGroupCount = gameData.activeQuests.filter(q => Boolean(q && q.isVillagerQuest) === isVillager).length;
        if (currentGroupCount >= cap) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            const label = isVillager ? "village quests" : "sect quests";
            if (typeof showToast === "function") showToast(`Max ${cap} active ${label} reached. Finish or abandon one first.`, true);
            return;
        }
        gameData.activeQuests.push(
            quest.requiresDelivery
                ? { ...quest, progress: 0, delivered: false }
                : (quest.requiresPickup ? { ...quest, progress: 0, pickedUp: false } : { ...quest, progress: 0 })
        );
        if (typeof window.playUiSfx === "function") window.playUiSfx("task-select");
        if (typeof showToast === "function") {
            const msg = quest.requiresDelivery
                ? `Accepted: ${quest.title}. Visit ${quest.recipientName} in ${quest.recipientLocName} to deliver.`
                : (quest.requiresPickup
                    ? `Accepted: ${quest.title}. Visit ${quest.pickupName} in ${quest.pickupLocName} (${quest.prereqLabel}).`
                    : `Accepted: ${quest.title} (${currentGroupCount + 1}/${cap})`);
            showToast(msg);
        }
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.refreshOpenNpcQuestDialog === "function") window.refreshOpenNpcQuestDialog();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
    }

    function abandonQuest(questId) {
        ensureSectState();
        gameData.activeQuests = gameData.activeQuests.filter(q => q.id !== questId);
        if (typeof window.playUiSfx === "function") window.playUiSfx("close");
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.refreshOpenNpcQuestDialog === "function") window.refreshOpenNpcQuestDialog();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
    }

    function isQuestReady(q) {
        if (!q) return false;
        if (q.requiresDelivery) {
            return Boolean(q.delivered);
        }
        if (q.requiresPickup) {
            return Boolean(q.pickedUp);
        }
        if (q.type === "deliver_material") {
            return (typeof window.getMaterialCount === "function" ? window.getMaterialCount(q.materialId) : 0) >= q.target;
        }
        if (q.type === "deliver_item") {
            return (gameData.inventory || []).filter(item => item.name === q.itemName && !item.equipped).length >= q.target;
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
        if (q.requiresDelivery && !q.delivered) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") {
                showToast(`Travel to ${q.recipientLocName} and deliver to ${q.recipientName} first.`, true);
            }
            return;
        }
        if (q.requiresPickup && !q.pickedUp) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") {
                showToast(`Travel to ${q.pickupLocName} and retrieve ${q.itemLabel || "the item"} from ${q.pickupName} first.`, true);
            }
            return;
        }
        if (!isQuestReady(q)) {
            if (typeof showToast === "function") showToast("Quest requirements not met yet.", true);
            return;
        }
        if (!q.requiresDelivery && !q.requiresPickup) {
            if (q.type === "deliver_material") {
                if (typeof window.consumeMaterial !== "function" || !window.consumeMaterial(q.materialId, q.target)) return;
            } else if (q.type === "deliver_item") {
                let removed = 0;
                gameData.inventory = (gameData.inventory || []).filter(item => {
                    if (removed < q.target && item.name === q.itemName && !item.equipped) {
                        removed++;
                        return false;
                    }
                    return true;
                });
                if (removed < q.target) return;
            } else if (q.type === "deliver_ss") {
                if ((gameData.coins || 0) < q.target) return;
                gameData.coins -= q.target;
            }
        }
        gameData.activeQuests.splice(idx, 1);
        gameData.completedQuestIds[q.id] = true;
        const fmt = typeof format === "function" ? format : (n => String(n));
        if (q.isVillagerQuest) {
            gameData.villagerQuestsCompleted = (gameData.villagerQuestsCompleted || 0) + 1;
            if (typeof window.markVillagerQuestSlotCompleted === "function") {
                window.markVillagerQuestSlotCompleted(q.villageId, q.villagerName, q.id);
            }
            const favorGain = Number(q.favorReward) || 0;
            if (favorGain > 0 && typeof window.addVillagerFavorability === "function") {
                window.addVillagerFavorability(q.villageId, q.villagerName, favorGain);
            }
            if (q.stoneReward > 0) {
                gameData.coins += q.stoneReward;
                if (typeof addLifetimeCoins === "function") addLifetimeCoins(q.stoneReward);
            }
            if (typeof checkAchievements === "function") checkAchievements();
            if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
            if (typeof showToast === "function") {
                showToast(`Completed ${q.title}: +${favorGain.toFixed(2)}% Favor${q.stoneReward > 0 ? `, +${fmt(q.stoneReward)} SS` : ""}`);
            }
        } else {
            addMeritToSect(q.sourceId || gameData.currentSectId, q.meritReward || 0);
            if (q.stoneReward > 0) {
                gameData.coins += q.stoneReward;
                if (typeof addLifetimeCoins === "function") addLifetimeCoins(q.stoneReward);
            }
            if (typeof checkAchievements === "function") checkAchievements();
            if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
            if (typeof showToast === "function") {
                showToast(`Completed ${q.title}: +${q.meritReward} Merit${q.stoneReward > 0 ? `, +${fmt(q.stoneReward)} SS` : ""}`);
            }
        }
        if (typeof updateUI === "function") updateUI();
        renderSectPanel();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof window.refreshOpenNpcQuestDialog === "function") window.refreshOpenNpcQuestDialog();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof saveGameData === "function") saveGameData();
    }

    function recordQuestProgress(type, amount = 1, targetEnemy = null) {
        if (typeof gameData === "undefined" || !Array.isArray(gameData.activeQuests) || !gameData.activeQuests.length) return;
        if (!Number.isFinite(amount) || amount <= 0) return;
        let hasCandidate = false;
        const quests = gameData.activeQuests;
        for (let i = 0; i < quests.length; i++) {
            const q = quests[i];
            if (q && q.type === type && q.progress < q.target) {
                hasCandidate = true;
                break;
            }
        }
        if (!hasCandidate) return;
        ensureSectState();
        let changed = false;
        for (let i = 0; i < gameData.activeQuests.length; i++) {
            const q = gameData.activeQuests[i];
            if (!q || q.type !== type || q.progress >= q.target) continue;
            if (q.targetEnemy && targetEnemy !== q.targetEnemy) continue;
            q.progress = Math.min(q.target, q.progress + amount);
            changed = true;
        }
        if (changed && sectPanelOpen && activeSectPanelTab === "quests") renderSectPanel();
        if (changed && typeof window.refreshOpenNpcQuestDialog === "function") window.refreshOpenNpcQuestDialog();
        if (changed && typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
    }

    const QUEST_RANK_TIER_CLASS = ["common", "uncommon", "rare", "epic", "legendary", "mythical"];

    function getQuestIconSvg(q) {
        if (!q) return "";
        if (q.targetEnemy && typeof window.getBeastIconSvg === "function") {
            return window.getBeastIconSvg(q.targetEnemy);
        }
        if (q.herbId && typeof window.getHerbIconSvg === "function") {
            return window.getHerbIconSvg(q.herbId);
        }
        if (q.materialId && typeof window.getMaterialIconSvg === "function") {
            return window.getMaterialIconSvg(q.materialId);
        }
        if (q.type === "deliver_elixir") {
            return `<svg viewBox="0 0 64 64" class="relic-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <linearGradient id="qelG" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#c6ffdf"/>
                        <stop offset="55%" stop-color="#48c48d"/>
                        <stop offset="100%" stop-color="#175c43"/>
                    </linearGradient>
                </defs>
                <rect x="25" y="10" width="14" height="7" rx="2" fill="#d9b468" stroke="#fff0c2" stroke-width="1.5"/>
                <path d="M27 17 L37 17 L37 24 L48 44 C50 48 47 54 42 54 L22 54 C17 54 14 48 16 44 L27 24 Z" fill="rgba(18,38,30,0.85)" stroke="#d9f2e4" stroke-width="2" stroke-linejoin="round"/>
                <path d="M21 41 L43 41 L46 46 C47 49 45 52 42 52 L22 52 C19 52 17 49 18 46 Z" fill="url(#qelG)"/>
                <circle cx="28" cy="46" r="2.2" fill="#effff5" opacity="0.85"/>
                <circle cx="36" cy="49" r="1.6" fill="#effff5" opacity="0.7"/>
            </svg>`;
        }
        if (q.type === "deliver_sect_parcel") {
            return `<svg viewBox="0 0 64 64" class="relic-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <linearGradient id="qpcG" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#f7dfb0"/>
                        <stop offset="100%" stop-color="#b9863a"/>
                    </linearGradient>
                </defs>
                <rect x="12" y="18" width="40" height="28" rx="4" fill="url(#qpcG)" stroke="#fff0c6" stroke-width="2"/>
                <path d="M12 22 L32 36 L52 22" fill="none" stroke="#6c4514" stroke-width="2.2" stroke-linejoin="round"/>
                <circle cx="32" cy="36" r="6" fill="#c94038" stroke="#ffe1b0" stroke-width="1.6"/>
            </svg>`;
        }
        if (q.type === "pickup_npc") {
            return `<svg viewBox="0 0 64 64" class="relic-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <linearGradient id="qpkG" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#e3f6ff"/>
                        <stop offset="55%" stop-color="#69b8e6"/>
                        <stop offset="100%" stop-color="#22587c"/>
                    </linearGradient>
                </defs>
                <rect x="14" y="20" width="36" height="26" rx="4" fill="url(#qpkG)" stroke="#e6f7ff" stroke-width="2"/>
                <path d="M22 20 V15 C22 11 42 11 42 15 V20" fill="none" stroke="#e6f7ff" stroke-width="2.4" stroke-linecap="round"/>
                <path d="M14 31 H50" stroke="#184360" stroke-width="2"/>
                <circle cx="32" cy="31" r="5" fill="#f0c869" stroke="#fff3c4" stroke-width="1.6"/>
            </svg>`;
        }
        if (q.itemName && typeof window.getUniqueItemIconSvg === "function") {
            const itemDef = typeof huntItemData !== "undefined" ? huntItemData.find(it => it.name === q.itemName) : null;
            return window.getUniqueItemIconSvg(q.itemName, itemDef?.tier || q.itemTier || "Common");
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
        const sectActiveCount = gameData.activeQuests.filter(q => !q || !q.isVillagerQuest).length;
        headerBar.innerHTML = `
            <span class="quest-board-info">Active: <strong>${sectActiveCount} / ${MAX_ACTIVE_QUESTS}</strong></span>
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

            const isDelivery = q.requiresDelivery === true;
            const isPickup = q.requiresPickup === true;
            const curProg = active
                ? (isDelivery
                    ? (active.delivered ? 1 : (active.type === "deliver_herb"
                        ? (typeof window.getMaterialCount === "function" ? window.getMaterialCount(active.herbId) : 0)
                        : active.type === "deliver_elixir"
                            ? getEligibleElixirCount(active.minTierRank || 0)
                            : 0))
                    : (isPickup
                        ? (active.pickedUp ? 1 : 0)
                        : (active.type === "deliver_material"
                            ? (typeof window.getMaterialCount === "function" ? window.getMaterialCount(active.materialId) : 0)
                            : active.type === "deliver_item"
                                ? (gameData.inventory || []).filter(item => item.name === active.itemName && !item.equipped).length
                                : active.type === "deliver_ss"
                                    ? Math.floor(gameData.coins || 0)
                                    : Math.floor(active.progress || 0))))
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
            descEl.innerHTML = formatQiTextToHtml(q.desc);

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
            if (isDelivery && q.recipientName && q.recipientLocName) {
                const targetPill = document.createElement("span");
                targetPill.className = `quest-reward-pill is-target${active?.delivered ? " is-done" : ""}`;
                targetPill.textContent = active?.delivered
                    ? `Delivered to ${q.recipientName}`
                    : `To: ${q.recipientName} · ${q.recipientLocName}`;
                effectsEl.appendChild(targetPill);
            }
            if (isPickup && q.pickupName && q.pickupLocName) {
                const targetPill = document.createElement("span");
                targetPill.className = `quest-reward-pill is-target${active?.pickedUp ? " is-done" : ""}`;
                targetPill.textContent = active?.pickedUp
                    ? `Picked up from ${q.pickupName}`
                    : `From: ${q.pickupName} · ${q.pickupLocName}`;
                effectsEl.appendChild(targetPill);
                if (q.prereqLabel && !active?.pickedUp) {
                    const reqCheck = meetsPickupPrereq(q);
                    const reqPill = document.createElement("span");
                    reqPill.className = `quest-reward-pill is-prereq${reqCheck.ok ? " is-done" : ""}`;
                    reqPill.textContent = `Req: ${q.prereqLabel}`;
                    effectsEl.appendChild(reqPill);
                }
            }
            const huntLocLabel = q.huntLocation || getQuestHuntLocation(q);
            if (huntLocLabel) {
                const locPill = document.createElement("span");
                locPill.className = "quest-reward-pill is-target";
                locPill.textContent = `Hunt: ${huntLocLabel}`;
                effectsEl.appendChild(locPill);
            }
            if (active) {
                const progPill = document.createElement("span");
                progPill.className = `quest-reward-pill is-prog${ready ? " is-done" : ""}`;
                progPill.textContent = isDelivery
                    ? (active.delivered ? "Delivered" : (active.type === "deliver_sect_parcel" ? "Parcel Ready" : `${fmt(Math.min(curProg, active.target))} / ${fmt(active.target)}`))
                    : (isPickup ? (active.pickedUp ? "Retrieved" : "0 / 1") : `${fmt(Math.min(curProg, active.target))} / ${fmt(active.target)}`);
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
                    btn.textContent = isDelivery || isPickup || !q.type.startsWith("deliver") ? "Claim" : "Deliver";
                    btn.onclick = () => claimQuest(active.id);
                } else if (isDelivery || isPickup) {
                    actions.classList.remove("is-single");
                    btn.textContent = "Visit NPC";
                    btn.disabled = true;
                    btn.title = isPickup
                        ? `Go to ${q.pickupLocName} and speak with ${q.pickupName} to retrieve ${q.itemLabel}.`
                        : `Go to ${q.recipientLocName} and speak with ${q.recipientName} to deliver.`;
                    const dropBtn = document.createElement("button");
                    dropBtn.type = "button";
                    dropBtn.className = "w3-button quest-tile-btn is-abandon";
                    dropBtn.textContent = "Drop";
                    dropBtn.onclick = () => abandonQuest(active.id);
                    actions.append(btn, dropBtn);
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
            if (!btn.parentNode) actions.appendChild(btn);

            const infoBtn = document.createElement("button");
            infoBtn.type = "button";
            infoBtn.className = "w3-button quest-tile-btn quest-mobile-info-btn";
            infoBtn.textContent = "Info";
            infoBtn.setAttribute("aria-label", `Info for ${q.title}`);
            infoBtn.onclick = () => {
                const lines = [];
                if (q.desc) lines.push(q.desc);
                const rewardParts = [`+${q.meritReward} Merit`];
                if (q.stoneReward > 0) rewardParts.push(`+${fmt(q.stoneReward)} SS`);
                lines.push(`Reward: ${rewardParts.join(" · ")}`);
                if (isDelivery && q.recipientName && q.recipientLocName) {
                    lines.push(
                        active?.delivered
                            ? `Delivery: Delivered to ${q.recipientName} (${q.recipientLocName})`
                            : `Deliver to: ${q.recipientName} (${q.recipientLocName})`
                    );
                }
                if (huntLocLabel) {
                    lines.push(`Hunt in: ${huntLocLabel}`);
                }
                if (active) {
                    const progStr = isDelivery
                        ? (active.delivered ? "Delivered (ready to claim)" : (active.type === "deliver_sect_parcel" ? "Parcel Ready (visit NPC)" : `${fmt(Math.min(curProg, active.target))} / ${fmt(active.target)}`))
                        : `${fmt(Math.min(curProg, active.target))} / ${fmt(active.target)}`;
                    lines.push(`Progress: ${progStr}`);
                }
                if (typeof showEffectInfo === "function") {
                    showEffectInfo(q.title, lines.join("\n"), infoBtn);
                }
            };

            card.append(header, bodyEl, actions, infoBtn);
            grid.appendChild(card);
        });
        container.appendChild(grid);

        lastQuestRefreshWin = win;
        if (!questRefreshTimer) {
            questRefreshTimer = window.setInterval(() => {
                if (document.hidden) return;
                const timerEls = document.querySelectorAll("[data-quest-timer]");
                if (!timerEls.length) {
                    clearInterval(questRefreshTimer);
                    questRefreshTimer = null;
                    return;
                }
                const anyVisible = Array.prototype.some.call(timerEls, el => el.offsetParent !== null);
                if (!anyVisible) {
                    clearInterval(questRefreshTimer);
                    questRefreshTimer = null;
                    return;
                }
                const text = `Refreshes in ${getQuestRefreshCountdownText()}`;
                for (let i = 0; i < timerEls.length; i++) {
                    timerEls[i].textContent = text;
                }
                const currentWin = getCurrentQuestWindow();
                if (currentWin !== lastQuestRefreshWin) {
                    lastQuestRefreshWin = currentWin;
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
                reply: `${Array.isArray(sect.historyParagraphs) && sect.historyParagraphs[0] ? sect.historyParagraphs[0] : sect.history}`,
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
            const isHere = !gameData.travelDestination && gameData.currentProvinceId === sect.id;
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
            const revealed = isSectRevealed(sect);
            const item = document.createElement("button");
            item.type = "button";
            item.className = `w3-button sect-dropdown-item${gameData.currentSectId === sect.id ? " is-joined" : ""}${revealed ? "" : " is-locked"}`;
            const dot = document.createElement("span");
            dot.className = "sect-dropdown-dot";
            dot.style.backgroundColor = revealed ? sect.accent : "#706b5c";
            const text = document.createElement("span");
            text.textContent = revealed ? sect.name : "???";
            const tag = document.createElement("span");
            tag.className = "sect-dropdown-tag";
            const joinStatus = getSectJoinStatus(sect.id);
            if (!revealed) {
                tag.textContent = `Unlock ${getSectRevealProvinceName(sect) || "Province"}`;
            } else if (joinStatus.state === "joined") {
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
        const target = getSectById(sectId);
        if (!isSectRevealed(target)) {
            if (typeof showToast === "function") showToast(`${getSectRevealReqText(target)}.`, true);
            return;
        }
        selectedSectId = SECT_DATA.some(s => s.id === sectId) ? sectId : SECT_DATA[0].id;
        const isMobile = document.body.classList.contains("is-mobile-layout");
        activeSectPanelTab = (tab === "ranks" && !isMobile) ? "history" : (tab || "history");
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
        if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag();
        renderSectMapPins();
    }

    function switchSectTab(tab) {
        const isMobile = document.body.classList.contains("is-mobile-layout");
        activeSectPanelTab = (tab === "ranks" && !isMobile) ? "history" : tab;
        activeDialogueReply = "";
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        renderSectPanel();
    }

    function travelToSect(sectId) {
        if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) {
            if (typeof showToast === "function") showToast("Finish escorting the Supply Caravan before traveling!", true);
            return;
        }
        ensureSectState();
        const sect = getSectById(sectId);
        if (!sect) return;
        if (!isSectRevealed(sect)) {
            if (typeof showToast === "function") showToast(`${getSectRevealReqText(sect)}.`, true);
            return;
        }
        const isBreaksealOk = (typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked())
            || (typeof gameData !== "undefined" && gameData?.bossDefeated === true);
        if (sect.unlockedByBreakseal && !isBreaksealOk) {
            if (typeof showToast === "function") showToast("Complete Breakseal Rebirth to reach the Beyond-Ashen sects.", true);
            return;
        }
        if (typeof window.isImmortalRealm === "function" && window.isImmortalRealm() && typeof window.startImmortalTeleport === "function") {
            sectPanelOpen = false;
            const overlay = document.getElementById("sectDetailOverlay");
            if (overlay) overlay.classList.add("hidden");
            if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag();
            window.startImmortalTeleport(sect.id, sect.name);
            return;
        }
        if (gameData.travelDestination) {
            if (typeof showToast === "function") showToast("Already traveling on the road.", true);
            return;
        }
        if (gameData.playerHp <= 0) {
            if (typeof showToast === "function") showToast("Recover your HP before traveling.", true);
            return;
        }
        const originId = gameData.currentProvinceId || gameData.currentCity || "mortal-village";
        const alreadyAtSect = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
            ? window.MAIN_QUEST.isPlayerAtProvince(sect.id)
            : (originId === sect.id);
        if (alreadyAtSect) {
            if (typeof showToast === "function") showToast(`Already at ${sect.name}.`);
            return;
        }
        const travelDays = typeof window.getDynamicTravelDays === "function"
            ? window.getDynamicTravelDays(originId, sect.id)
            : Math.max(75, Math.min(300, sect.travelDays || 75));
        const fromLoc = window.UnifiedWorldMap?.getLocationById?.(originId);
        const mqPos = typeof window.MAIN_QUEST?.getPlayerCoordsOverride === "function"
            ? window.MAIN_QUEST.getPlayerCoordsOverride()
            : null;
        gameData.selectedEnemy = null;
        gameData.travelOriginId = originId;
        gameData.travelOriginX = (mqPos && Number.isFinite(mqPos.x)) ? mqPos.x : null;
        gameData.travelOriginY = (mqPos && Number.isFinite(mqPos.y)) ? mqPos.y : null;
        gameData.travelDestination = sect.id;
        gameData.travelDaysTotal = travelDays;
        gameData.travelDaysRemaining = travelDays;
        if (typeof window.MAIN_QUEST?.ensureState === "function") {
            const mq = window.MAIN_QUEST.ensureState();
            mq.travel = null;
            mq.atQuestPin = false;
            mq.playerProvinceId = null;
        }
        sectPanelOpen = false;
        const overlay = document.getElementById("sectDetailOverlay");
        if (overlay) overlay.classList.add("hidden");
        if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag();
        if (typeof window.playUiSfx === "function") window.playUiSfx("travel");
        if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(true);
        if (typeof addStoryEntry === "function") addStoryEntry(`Set out from ${fromLoc?.name || "your camp"} toward ${sect.name} (${travelDays} days journey).`);
        if (typeof showToast === "function") showToast(`Traveling to ${sect.name} (${travelDays}d).`);
        renderSectMapPins();
        populateSectDropdown();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true);
        if (typeof updateUI === "function") updateUI();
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
        if (bodyEl) bodyEl.innerHTML = formatQiTextToHtml(body);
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
        if (typeof checkAchievements === "function") checkAchievements();
        if (typeof window.playUiSfx === "function") window.playUiSfx("equip");
        renderSectMapPins();
        populateSectDropdown();
        renderSectPanel();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
    }

    function evaluateSectJoinReq(sect) {
        const req = sect?.joinReq || {};
        const fmt = typeof format === "function" ? format : (n => String(n));
        const attrs = typeof getAttributes === "function" ? getAttributes() : { strength: gameData?.strength || 0, vitality: gameData?.vitality || 0 };
        const items = [];
        if (req.bossDefeated) {
            items.push({ label: "Defeat Ashen Dao Patriarch", met: Boolean(gameData?.bossDefeated) });
        }
        if (Number.isFinite(req.realmIndex)) {
            const needRealm = req.realmIndex;
            const needStage = Number.isFinite(req.stage) ? req.stage : 1;
            const curRealm = Number(gameData?.realmIndex) || 0;
            const curStage = Number(gameData?.stage) || 1;
            const met = curRealm > needRealm || (curRealm === needRealm && curStage >= needStage);
            const rName = (typeof cultivationRealms !== "undefined" && cultivationRealms[needRealm]?.name)
                || (typeof realmData !== "undefined" && realmData[needRealm]?.name)
                || `Realm ${needRealm + 1}`;
            items.push({ label: `${rName} S${needStage}`, met });
        }
        if (Number.isFinite(req.strength) && req.strength > 0) {
            const curStr = Number(attrs.strength) || 0;
            items.push({ label: `STR ${fmt(req.strength)}`, met: curStr >= req.strength });
        }
        if (Number.isFinite(req.vitality) && req.vitality > 0) {
            const curVit = Number(attrs.vitality) || 0;
            items.push({ label: `VIT ${fmt(req.vitality)}`, met: curVit >= req.vitality });
        }
        const unmet = items.filter(it => !it.met);
        return {
            items,
            allMet: unmet.length === 0,
            unmetText: unmet.map(it => it.label).join(", "),
        };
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

        // Must physically travel to the sect before joining or switching
        const isHereNow = !gameData.travelDestination && (gameData.currentProvinceId === sect.id);
        if (!isHereNow) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") {
                showToast(`Travel to ${sect.name} first before joining or switching sects.`, true);
            }
            return;
        }

        // Check realm + stat join requirements
        const reqCheck = evaluateSectJoinReq(sect);
        if (!reqCheck.allMet) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") {
                showToast(`Requirements not met for ${sect.name}: ${reqCheck.unmetText}.`, true);
            }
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
        const isMobile = document.body.classList.contains("is-mobile-layout");

        const buildPerkBox = () => {
            const perkBox = document.createElement("div");
            perkBox.className = `sect-perk-preview${isMember ? " is-active-perk" : ""}`;
            const rawText = isMember
                ? `Active Passive (${getSectRankForMerit(merit).title}): ${formatActivePassiveLine(getSectPassives())}`
                : `Sect Passive: ${sect.passiveLabel}`;
            perkBox.innerHTML = formatQiTextToHtml(rawText);
            return perkBox;
        };

        if (activeSectPanelTab === "history") {
            const box = document.createElement("div");
            box.className = "sect-history-view";

            const paragraphs = Array.isArray(sect.historyParagraphs) && sect.historyParagraphs.length
                ? sect.historyParagraphs
                : String(sect.history || "").split(/\n\s*\n/).filter(Boolean);
            paragraphs.forEach(text => {
                const p = document.createElement("p");
                p.className = "sect-history-para";
                p.innerHTML = formatQiTextToHtml(text);
                box.appendChild(p);
            });

            if (!isMobile) {
                const perkBox = buildPerkBox();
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
                box.append(perkBox, rankHeading, ladder);
            }

            body.appendChild(box);
            return;
        }

        if (activeSectPanelTab === "ranks") {
            const box = document.createElement("div");
            box.className = "sect-history-view";

            const perkBox = buildPerkBox();
            const rankHeading = document.createElement("h4");
            rankHeading.className = "sect-subheading";
            rankHeading.textContent = "Rank Ladder & Passive Scaling";

            const currentTier = getSectRankForMerit(merit).tier;
            const list = document.createElement("div");
            list.className = "sect-rank-ladder-mobile";
            SECT_RANKS.forEach(r => {
                const reached = isMember && merit >= r.meritReq;
                const isCurrent = isMember && r.tier === currentTier;
                const card = document.createElement("article");
                card.className = `sect-rank-card${reached ? " is-reached" : ""}${isCurrent ? " is-current-rank" : ""}`;
                const badgeText = isCurrent ? "Current Rank" : (reached ? "Unlocked" : (merit >= r.meritReq ? "Saved Merit" : "Locked"));
                card.innerHTML = `
                    <div class="sect-rank-card-head">
                        <strong class="sect-rank-card-title">${r.title}</strong>
                        <span class="sect-rank-card-meta">${r.meritReq} Merit · ${r.mult}x</span>
                        <span class="sect-rank-card-status${isCurrent ? " is-current" : (reached ? " is-reached" : "")}">${badgeText}</span>
                    </div>
                    <p class="sect-rank-card-desc">${formatQiTextToHtml(r.description)}</p>
                `;
                list.appendChild(card);
            });

            box.append(perkBox, rankHeading, list);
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
                    const pendingDeliveries = getPendingDeliveriesForNpc("sect", sect.id, m.name);
                    const pendingPickups = getPendingPickupsForNpc("sect", sect.id, m.name);
                    const info = document.createElement("span");
                    info.className = "messenger-contact-info";
                    const badgeParts = [];
                    if (pendingDeliveries.length > 0) badgeParts.push(`<span class="messenger-quest-badge">! Delivery (${pendingDeliveries.length})</span>`);
                    if (pendingPickups.length > 0) badgeParts.push(`<span class="messenger-pickup-badge">! Pickup (${pendingPickups.length})</span>`);
                    const badgeHtml = badgeParts.length > 0 ? ` ${badgeParts.join(" ")}` : "";
                    info.innerHTML = `<strong class="messenger-contact-name">${m.name}${badgeHtml}</strong><span class="messenger-contact-desc">${m.title}: ${formatQiTextToHtml(m.greeting)}</span>`;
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
                <p class="dlg-speech-text">${formatQiTextToHtml(activeDialogueReply || member.greeting)}</p>
            `;
            stage.append(portrait, speech);

            const pendingDeliveries = getPendingDeliveriesForNpc("sect", sect.id, member.name);
            const pendingPickups = getPendingPickupsForNpc("sect", sect.id, member.name);
            const options = getFixedDialogueOptions(sect, member, merit);
            const topics = document.createElement("div");
            topics.className = "dlg-topics-grid";
            pendingDeliveries.forEach(dq => {
                const delivBtn = document.createElement("button");
                delivBtn.type = "button";
                delivBtn.className = "w3-button dlg-topic-btn is-delivery";
                const atLoc = isPlayerAtDeliveryLocation(dq);
                delivBtn.innerHTML = `<span>${getDeliveryActionLabel(dq)}</span><small>${atLoc ? "Quest" : "Travel First"}</small>`;
                delivBtn.onclick = () => {
                    const res = deliverQuestToNpc(dq.id);
                    if (res.ok) {
                        activeDialogueReply = res.reply;
                        renderSectRightBody(sect);
                    } else if (res.message) {
                        activeDialogueReply = res.message;
                        renderSectRightBody(sect);
                    }
                };
                topics.appendChild(delivBtn);
            });
            pendingPickups.forEach(pq => {
                const pkpBtn = document.createElement("button");
                pkpBtn.type = "button";
                pkpBtn.className = "w3-button dlg-topic-btn is-pickup";
                const atLoc = isPlayerAtPickupLocation(pq);
                const req = meetsPickupPrereq(pq);
                const subTxt = !atLoc ? "Travel First" : (req.ok ? "Ready" : pq.prereqLabel);
                pkpBtn.innerHTML = `<span>${getPickupActionLabel(pq)}</span><small>${subTxt}</small>`;
                pkpBtn.onclick = () => {
                    const res = pickupQuestFromNpc(pq.id);
                    activeDialogueReply = res.ok ? res.reply : (res.message || "Unable to retrieve item yet.");
                    renderSectRightBody(sect);
                };
                topics.appendChild(pkpBtn);
            });
            options.forEach(opt => {
                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = "w3-button dlg-topic-btn";
                chip.innerHTML = opt.meritReq > 0
                    ? `<span>${formatQiTextToHtml(opt.label)}</span><small>${opt.meritReq}M</small>`
                    : `<span>${formatQiTextToHtml(opt.label)}</span>`;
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
        const mapEl = document.getElementById("cityRoute");
        const atlasActive = Boolean(mapEl && mapEl.classList.contains("atlas-mode"));
        const allowOverlay = sectPanelOpen && (isInSectMap() || atlasActive);
        overlay.classList.toggle("hidden", !allowOverlay);
        if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag();
        if (!allowOverlay) return;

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
        if (alignEl) alignEl.innerHTML = formatQiTextToHtml(`${sect.alignment} · ${sect.focus}`);

        const metaEl = document.getElementById("sectDetailMetaGrid");
        const isMember = gameData.currentSectId === sect.id;
        const isHere = !gameData.travelDestination && gameData.currentProvinceId === sect.id;
        const travelingHere = gameData.travelDestination === sect.id;
        const travelingElsewhere = Boolean(gameData.travelDestination && gameData.travelDestination !== sect.id);
        const sectSavedMerit = getMeritForSect(sect.id);
        const joinStatus = getSectJoinStatus(sect.id);
        const currentRank = isMember ? getSectRankForMerit(sectSavedMerit).title : (sectSavedMerit > 0 ? `${getSectRankForMerit(sectSavedMerit).title} (Saved)` : "Outsider");
        const fmt = typeof format === "function" ? format : (n => String(n));

        const reqCheck = evaluateSectJoinReq(sect);
        if (metaEl) {
            metaEl.innerHTML = `
                <div class="sect-meta-cell"><span>Year Established</span><strong>${sect.established}</strong></div>
                <div class="sect-meta-cell"><span>Founder</span><strong>${sect.founder}</strong></div>
                <div class="sect-meta-cell"><span>Current Leader</span><strong>${sect.currentLeader}</strong></div>
                <div class="sect-meta-cell"><span>Your Rank</span><strong>${currentRank}</strong></div>
                <div class="sect-meta-cell"><span>Sect Merit</span><strong>${fmt(sectSavedMerit)}</strong></div>
                <div class="sect-meta-cell"><span>Join Status</span><strong class="sect-status-val is-${joinStatus.state}">${joinStatus.label}</strong></div>
            `;
            let reqBox = overlay.querySelector("#sectJoinReqBox");
            if (!reqBox) {
                reqBox = document.createElement("div");
                reqBox.id = "sectJoinReqBox";
                reqBox.className = "sect-req-box";
                metaEl.parentElement?.insertBefore(reqBox, metaEl.nextSibling);
            }
            reqBox.innerHTML = `
                <div class="sect-req-title">Join Requirements</div>
                <div class="sect-req-grid">
                    ${reqCheck.items.map(it => `<span class="sect-req-item ${it.met ? "is-met" : "is-unmet"}">${it.met ? "✓" : "✗"} ${it.label}</span>`).join("")}
                </div>
            `;
        }

        const isBreaksealOk = typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked();
        const sectLocked = Boolean(sect.unlockedByBreakseal && !isBreaksealOk);
        const joinBtn = document.getElementById("sectJoinLeaveButton");
        if (joinBtn) {
            if (isMember) {
                joinBtn.textContent = "Leave Sect";
                joinBtn.disabled = false;
                joinBtn.classList.add("is-leave");
            } else if (sectLocked) {
                joinBtn.textContent = "Breakseal Required";
                joinBtn.disabled = true;
                joinBtn.classList.remove("is-leave");
            } else if (!isHere) {
                joinBtn.textContent = gameData.currentSectId ? "Travel Here to Switch" : "Travel Here to Join";
                joinBtn.disabled = true;
                joinBtn.classList.remove("is-leave");
            } else if (!reqCheck.allMet) {
                joinBtn.textContent = "Requirements Not Met";
                joinBtn.disabled = true;
                joinBtn.classList.remove("is-leave");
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
            const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
            const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
            const originId = gameData.currentProvinceId || gameData.currentCity || "mortal-village";
            const dynDays = tpNow ? 0 : (typeof window.getDynamicTravelDays === "function"
                ? window.getDynamicTravelDays(originId, sect.id)
                : Math.max(75, Math.min(300, sect.travelDays || 75)));
            if (sectLocked) {
                travelBtn.textContent = "Locked";
                travelBtn.disabled = true;
            } else if (tpState?.destId === sect.id) {
                travelBtn.textContent = `Teleporting (${Math.max(0.1, tpState.remainingSec).toFixed(1)}s)`;
                travelBtn.disabled = true;
            } else if (tpState) {
                travelBtn.textContent = "Teleporting...";
                travelBtn.disabled = true;
            } else if (travelingHere) {
                travelBtn.textContent = `Traveling (${Math.ceil(gameData.travelDaysRemaining || 0)}d left)`;
                travelBtn.disabled = true;
            } else if (travelingElsewhere) {
                travelBtn.textContent = "Traveling...";
                travelBtn.disabled = true;
            } else if (isHere) {
                travelBtn.textContent = "Current Location";
                travelBtn.disabled = true;
            } else {
                travelBtn.textContent = tpNow ? "Teleport Here (0d)" : `Travel Here (${dynDays}d)`;
                travelBtn.disabled = false;
            }
            travelBtn.onclick = () => travelToSect(sect.id);
        }

        const isMobile = document.body.classList.contains("is-mobile-layout");
        if (activeSectPanelTab === "ranks" && !isMobile) {
            activeSectPanelTab = "history";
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
            if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag();
            return;
        }
        renderSectMapPins();
        populateSectDropdown();
        renderSectPanel();
    }

    window.SECT_DATA = SECT_DATA;
    window.SECT_RANKS = SECT_RANKS;
    window.isInSectMap = isInSectMap;
    window.isSectRevealed = isSectRevealed;
    window.getSectRevealReqText = getSectRevealReqText;
    window.getSectPassives = getSectPassives;
    window.renderSectMapLayer = renderSectMapLayer;
    window.renderSectMapPins = renderSectMapPins;
    window.populateSectDropdown = populateSectDropdown;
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
    window.formatQiTextToHtml = formatQiTextToHtml;
    window.getPendingDeliveriesForNpc = getPendingDeliveriesForNpc;
    window.hasPendingDeliveryAtLocation = hasPendingDeliveryAtLocation;
    window.deliverQuestToNpc = deliverQuestToNpc;
    window.getEligibleElixirCount = getEligibleElixirCount;
    window.getDeliveryActionLabel = getDeliveryActionLabel;
    window.getPendingPickupsForNpc = getPendingPickupsForNpc;
    window.getPickupActionLabel = getPickupActionLabel;
    window.pickupQuestFromNpc = pickupQuestFromNpc;
    window.isPlayerAtPickupLocation = isPlayerAtPickupLocation;
    window.meetsPickupPrereq = meetsPickupPrereq;
    window.buildPickupPrereq = buildPickupPrereq;
    window.PICKUP_ITEM_NAMES = PICKUP_ITEM_NAMES;
    window.getEnemyLocationText = getEnemyLocationText;
    window.getQuestHuntLocation = getQuestHuntLocation;
})();
