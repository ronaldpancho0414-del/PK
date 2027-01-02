var gameData = {
    taskData: {},
    itemData: {},

    coins: 0,
    days: 365 * 14,
    evil: 0,
    daoEssence: 0,
    rebirthUpgrades: {qi: 0, hunt: 0, study: 0},
    achievements: [],
    paused: false,
    timeWarpingEnabled: true,

    rebirthOneCount: 0,
    rebirthTwoCount: 0,

    currentJob: null,
    currentSkill: null,
    currentProperty: null,
    currentMisc: null,
    qi: 0,
    totalQi: 0,
    stage: 1,
    realmIndex: 0,
    lifespanBonus: 0,
    lifespanStagesGranted: 0,
    lifespanPenalty: 0,
    inventory: [],
    storyLog: [],
    battleLog: [],
    lastLoggedYear: 14,
    huntCount: 0,
    playerHp: 300,
    recoveryUntil: 0,
    selectedEnemy: null,
    currentCity: "mortal-village",
    travelOriginId: null,
    travelDestination: null,
    travelDaysRemaining: 0,
    travelDaysTotal: 0,
    cityProgress: {
        "mortal-village": 0,
        "jadewood-forest": 0,
        "azure-river-city": 0,
        "cloudveil-summit": 0,
        "heavenly-capital": 0,
    },
    enemyDefeats: {},
    marketOffers: [],
    marketRefreshAt: 0,
    autoSellDuplicates: true,
    autoActivities: false,
    activeEventId: null,
    eventStartedAtDay: 0,
    eventEndsAtDay: 0,
    nextRewardEventDay: 0,
    majorRebirthsCompleted: [],
    foundation: {
        skin: 0, flesh: 0, bone: 0, sinew: 0, organs: 0,
        crown: 0, meridians: 0, heart: 0, dantian: 0, marrow: 0,
    },
    activeWorldMap: "mortal",
    sectMerit: 0,
    sectMeritBySect: {},
    sectLeaveCooldownUntilDay: 0,
    sectRejoinCooldowns: {},
    currentSectId: null,
    currentSectLocationId: "lotus-pavilion",
    materials: {},
    activeQuests: [],
    completedQuestIds: {},
    dialogueTipsClaimed: {},
    mainQuest: {
        missionIndex: 0,
        stepIndex: 0,
        actOneComplete: false,
        mortalVillageRevealed: false,
        ashenDaoLearned: false,
        playerX: 14.5,
        playerY: 22.8,
        playerProvinceId: "mortal-village",
        atQuestPin: false,
        travel: null
    },
    currentProvinceId: "mortal-village",
    bossDefeated: false,
    bossCooldownUntil: 0,
    southernHerbs: {},
    southernPills: {},
    southernOwnedItems: [],
    sunWispQuestAccepted: false,
    sunWispDefeated: false,
    sunWispCooldownUntil: 0,
    malacorDefeated: false,
    orochiDefeated: false,
    mantaRayDefeated: false,
    demonicLionNorthDefeated: false,
    demonicLionSouthDefeated: false,
    bossCooldowns: {},
    southernHuntWins: 0,
    discoveredCombinations: {},
    activeForge: null,
    activeHerbExpedition: null,
    activeApothecaryBrew: null,
    consumables: {},
    consumablesConsumed: {},
    consumableBonuses: {
        strength: 0,
        vitality: 0,
        dodge: 0,
        xpMultiplier: 0,
        qiMultiplier: 0,
        incomeMultiplier: 0,
        epiphanyBonus: 0,
        lifespanBonus: 0,
        hpRegenBonus: 0,
    },
    apothecaryHistory: [],
    broker: {
        standingXp: 0,
        cratesOpened: 0,
        salesCompleted: 0,
        bartersCompleted: 0,
        cities: {},
    },
    shrine: {
        bloodlineId: null,
        talentId: null,
        bloodlineRerolledThisLife: false,
        talentRerolledThisLife: false,
        pendingChoice: null,
        blessings: {},
    },
    blacksmithForges: 0,
    apothecaryBrewsCount: 0,
    shrineBlessingsCount: 0,
    shrineRerollsCount: 0,
    sectDeliveriesCompleted: 0,
    villagerQuestsCompleted: 0,
    popularity: {},
    tutorialCompleted: false,
    gameCompleted: false,
    lifetimeCoinsGained: 0,
    lifetimeQiGained: 0,
    lifetimeEvilGained: 0,
    lifetimeDays: 0,
    lifetimePlaySeconds: 0,
    extremeEventWindow: -1,
    extremeEventQueue: [],
    pendingExtremeEncounter: null,
    extremeGapDaysRemaining: 0,
    minorEventCooldownDays: 0,
    extremeEventCooldowns: {},
    tricksterXpBonus: 0,
    tricksterStrengthBonus: 0,
    tricksterVitalityBonus: 0,
    tricksterDodgeBonus: 0,
    tricksterAnsweredRiddles: [],
    tricksterRiddleLoopCount: 0,
    darkMerchantDeclineCount: 0,
}

function addLifetimeCoins(amount) {
    if (Number.isFinite(amount) && amount > 0) {
        gameData.lifetimeCoinsGained = (gameData.lifetimeCoinsGained || 0) + amount
    }
}

function addLifetimeQi(amount) {
    if (Number.isFinite(amount) && amount > 0) {
        gameData.lifetimeQiGained = (gameData.lifetimeQiGained || 0) + amount
    }
}

function addLifetimeEvil(amount) {
    if (Number.isFinite(amount) && amount > 0) {
        gameData.lifetimeEvilGained = (gameData.lifetimeEvilGained || 0) + amount
    }
}

var tempData = {}
let freshGameData = null

var skillWithLowestMaxXp = null

const autoPromoteElement = document.getElementById("autoPromote")
const autoLearnElement = document.getElementById("autoLearn")
const autoActivitiesElement = document.getElementById("autoActivities")

const updateSpeed = 20

const baseLifespan = 365 * 70

const baseGameSpeed = 4
const maxEquippedItems = 10
const maxMarketOffers = 20
const maxRebirthUpgradeLevel = 15
const spiritStoneEarningsMultiplier = 0.25
const firstMajorEventDay = 365 * 17
const majorEventInterval = 365 * 7
const legacyMajorEventInterval = 365 * 3
const minorEventPostEncounterCooldownDays = 50
const minRewardEventDays = 365 * 3
const maxRewardEventDays = 365 * 5
const maxLogEntries = 20
let rewardBannerTimeout = null
const huntRecoveryDurationMs = 15 * 1000
const basePathUpkeep = 0.25
const jobUpkeepRate = 0.1
const marketRefreshInterval = 60 * 60 * 1000
const mobileLayoutQuery = "(max-width: 760px), (orientation: landscape) and (max-height: 500px) and (max-width: 1100px)"
const landscapeMobileQuery = "(orientation: landscape) and (max-height: 500px) and (max-width: 1100px)"

let logSaveTimer = null
let lastUiUpdate = 0
let activeHuntStartedAt = 0
let huntPausedAt = null
let lastHuntUiUpdate = 0
let lastMarketUiUpdate = 0
let lastRenderedHuntStrength = null
let lastHuntingUnlocked = null
let activeInfoPanel = null
let lastHiddenAt = 0
let backgroundTickMultiplier = 1
let pendingQuestDays = 0
let lastAutoLearnScanAt = 0
let lastCompletionCheckAt = 0
let autoLearnDirty = true
let huntingRenderDirty = false
let inventoryRenderDirty = false
let inventoryMaterialsDirty = false
let inventoryConsumablesDirty = false
let inventoryQuestsDirty = false
let marketRenderDirty = false
let logsRenderDirty = false

let statMemoScopeDepth = 0
let statCacheEquippedTotals = null
let statCacheFoundation = null
let statCacheAttributes = null
let statCacheEpiphany = null
let statCacheDemonicQi = null
let statCacheQiPerDay = null
let statCacheCultivationFocus = null
let statCacheMajorEvent = undefined

function invalidateStatCache() {
    statCacheEquippedTotals = null
    statCacheFoundation = null
    statCacheAttributes = null
    statCacheEpiphany = null
    statCacheDemonicQi = null
    statCacheQiPerDay = null
    statCacheCultivationFocus = null
    statCacheMajorEvent = undefined
}
window.invalidateStatCache = invalidateStatCache

function beginStatMemoScope() {
    if (statMemoScopeDepth === 0) invalidateStatCache()
    statMemoScopeDepth += 1
}

function endStatMemoScope() {
    if (statMemoScopeDepth > 0) statMemoScopeDepth -= 1
    if (statMemoScopeDepth === 0) invalidateStatCache()
}
const majorEventData = [
    {
        id: "rice-shortage",
        name: "Rice Shortage",
        description: "Poor harvests have made food scarce. The cost of keeping a worker or cultivator fed has risen.",
        summary: "Upkeep +100%",
        upkeepMultiplier: 2,
    },
    {
        id: "harvest-surplus",
        name: "Harvest Surplus",
        description: "A generous harvest has filled local granaries. Food costs fall, and ordinary work is more profitable.",
        summary: "Upkeep -50%, job income +10%",
        upkeepMultiplier: 0.5,
        jobIncomeMultiplier: 1.1,
    },
    {
        id: "spirit-vein-surge",
        name: "Spirit Vein Surge",
        description: "A pulse of rich qi flows through the land, aiding cultivation and making every path more rewarding.",
        summary: "Qi/day +25%, path XP +10%",
        qiMultiplier: 1.25,
        skillXpMultiplier: 1.1,
    },
    {
        id: "qi-drought",
        name: "Qi Drought",
        description: "The local spirit veins have weakened. Cultivators gather qi more slowly until the flow returns.",
        summary: "Qi/day -20%",
        qiMultiplier: 0.8,
    },
    {
        id: "work-stoppage",
        name: "Work Stoppage",
        description: "Disruptions across the region slow job training and reduce the day's wages.",
        summary: "Job XP -20%, job income -10%",
        jobXpMultiplier: 0.8,
        jobIncomeMultiplier: 0.9,
    },
    {
        id: "dao-epiphany",
        name: "Dao Epiphany",
        description: "A rare moment of clarity sharpens every path and brings the surrounding qi into harmony.",
        summary: "Path XP +30%, Qi/day +10%",
        skillXpMultiplier: 1.3,
        qiMultiplier: 1.1,
    },
    {
        id: "beast-migration",
        name: "Beast Migration",
        description: "Beasts roam farther in search of food. Hunts yield more stones, but workers face higher upkeep.",
        summary: "Hunt rewards +25%, upkeep +20%",
        huntRewardMultiplier: 1.25,
        upkeepMultiplier: 1.2,
    },
]

const permanentUnlocks = ["Scheduling", "Shop", "Automation", "Quick task display"]

const worldCityData = [
    {
        id: "mortal-village",
        name: "Mortal Village",
        description: "A quiet settlement where a cultivator's journey begins.",
        icon: "house",
        mapX: 24,
        mapY: 27,
        realm: 0,
        stage: 1,
        baseQiRichness: 1,
        richnessOffset: 1,
        enemies: ["Duskfang Hare", "Bramblequill Hedgehog", "Cinderstep Fox", "Lantern Beetle", "Ironback Boar", "Brookstone Toad", "Meadow Viper", "Whispering Crow"],
    },
    {
        id: "jadewood-forest",
        name: "Jadewood Forest",
        description: "Ancient woods where beasts absorb the forest's lively qi.",
        icon: "tree",
        mapX: 49,
        mapY: 22,
        prevCityId: "emberlands",
        requiredMissionNum: 36,
        realm: 0,
        stage: 8,
        unlockAge: 20,
        unlockDefeats: [
            {enemy: "Whispering Crow", count: 5},
            {enemy: "Ironback Boar", count: 3},
        ],
        baseQiRichness: 1.12,
        richnessOffset: 5,
        enemies: ["Mossback Elk", "Canopy Lynx", "Hollowbark Wolf", "Stormhorn Stag", "Mistwing Moth", "Verdant Coil Serpent", "Thornback Mantis", "Jade Marsh Serpent"],
    },
    {
        id: "azure-river-city",
        name: "Azure River City",
        description: "A bustling river port built over intersecting spirit veins.",
        icon: "water",
        mapX: 70,
        mapY: 45,
        prevCityId: "frostpeak",
        requiredMissionNum: 170,
        realm: 1,
        stage: 5,
        unlockAge: 28,
        unlockDefeats: [
            {enemy: "Jade Marsh Serpent", count: 4},
            {enemy: "Stormhorn Stag", count: 3},
        ],
        baseQiRichness: 0.94,
        richnessOffset: 11,
        enemies: ["Rivermist Fox", "Stormfin Spirit Eel", "Tideclaw Crab", "Spirit-current Turtle", "Lotusjaw Alligator", "Crimson Cliff Drake", "Riverbank Wyvern", "Azure Drake"],
    },
    {
        id: "cloudveil-summit",
        name: "Cloudveil Summit",
        description: "A wind-scoured sanctuary where rare beasts nest above the clouds.",
        icon: "mountain-sun",
        mapX: 50,
        mapY: 68,
        prevCityId: "azure-river-city",
        requiredMissionNum: 205,
        realm: 2,
        stage: 4,
        unlockAge: 32,
        unlockDefeats: [
            {enemy: "Azure Drake", count: 4},
            {enemy: "Spirit-current Turtle", count: 3},
        ],
        baseQiRichness: 1.2,
        richnessOffset: 17,
        enemies: ["Cloudpiercer Eagle", "Mistmane Lynx", "Galehorn Ram", "Frostveil Spider", "Snowcrest Yeti", "Skyveil Crane", "Heavenwind Griffin", "Thunder Roc"],
    },
    {
        id: "heavenly-capital",
        name: "Heavenly Capital",
        description: "The last known city, guarded by creatures of the upper realms.",
        icon: "torii-gate",
        mapX: 79,
        mapY: 74,
        prevCityId: "cloudveil-summit",
        requiredMissionNum: 240,
        realm: 4,
        stage: 4,
        unlockAge: 50,
        unlockDefeats: [
            {enemy: "Thunder Roc", count: 5},
            {enemy: "Snowcrest Yeti", count: 3},
        ],
        baseQiRichness: 1.05,
        richnessOffset: 23,
        enemies: ["Sunflare Phoenix", "Stardust Qilin", "Jade Cloud Dragon", "Abyssal Kirin", "Celestial Lion", "Nine-Tailed Spirit Fox", "Astral Sentinel", "World-Eater Wyrm"],
    },
]

const rebirthUpgradeData = [
    {id: "qi", name: "Spirit-Vein Attunement", description: "+8% Qi/day per rank (compounded)."},
    {id: "hunt", name: "Beast-Slaying Legacy", description: "+8% Strength per rank (compounded)."},
    {id: "study", name: "Inherited Insight", description: "+8% Job & Path XP per rank (compounded)."},
]

const realmTravelReductions = [0, 0.15, 0.30, 0.45, 0.60, 0.75, 0.85, 0.90]
const masteryLevelRequirement = 10

const maxFoundationTier = 15
const foundationDemonicQiTiers = {10: 10, 15: 50}
const foundationBaseDemonicQiPerDay = 0.01

const foundationRarities = [
    {minCompleted: 0, rank: 0, name: "Common", multiplier: 1, color: "#e5e7eb"},
    {minCompleted: 1, rank: 1, name: "Uncommon", multiplier: 2, color: "#8fc89a"},
    {minCompleted: 2, rank: 2, name: "Rare", multiplier: 3.5, color: "#60a5fa"},
    {minCompleted: 3, rank: 3, name: "Epic", multiplier: 5.5, color: "#c084fc"},
    {minCompleted: 4, rank: 4, name: "Legendary", multiplier: 9, color: "#f0c869"},
    {minCompleted: 5, rank: 5, name: "Immortal", multiplier: 12, color: "#fb923c"},
    {minCompleted: 6, rank: 6, name: "Mythic", multiplier: 15, color: "#f87171"},
]

// Independent per-part Tier color ramp (0–15). Only that part changes color when its tier rises.
const foundationTierColors = [
    {minTier: 0, name: "Mortal", color: "#e5e7eb"},
    {minTier: 2, name: "Spirit", color: "#8fc89a"},
    {minTier: 4, name: "Jade", color: "#60a5fa"},
    {minTier: 7, name: "Arcane", color: "#c084fc"},
    {minTier: 10, name: "Golden", color: "#f0c869"},
    {minTier: 13, name: "Immortal", color: "#fb923c"},
    {minTier: 15, name: "Mythic", color: "#f87171"},
]

function getFoundationTierStyle(tier = 0) {
    const safeTier = Math.max(0, Math.min(maxFoundationTier, Math.floor(Number(tier) || 0)))
    let current = foundationTierColors[0]
    for (const entry of foundationTierColors) {
        if (safeTier >= entry.minTier) current = entry
    }
    return current
}

const foundationPartData = [
    // Path 1: Body Tampering (Always Unlocked)
    {
        id: "skin",
        path: "tampering",
        name: "Skin",
        subtitle: "Outer Vessel",
        description: "Tempers the outer vessel against harsh forces, strengthening strikes and daily practice speed.",
        side: "right",
    },
    {
        id: "flesh",
        path: "tampering",
        name: "Flesh",
        subtitle: "Muscle Density",
        description: "Forges dense muscular fibers to boost raw attack power and accelerate HP recovery each day.",
        side: "left",
    },
    {
        id: "bone",
        path: "tampering",
        name: "Bones",
        subtitle: "Inner Frame",
        description: "Hardens the skeletal frame for endurance, strength, and improved worldly labor returns.",
        side: "left",
    },
    {
        id: "sinew",
        path: "tampering",
        name: "Sinew",
        subtitle: "Tendons & Reflex",
        description: "Draws tendons taut like bowstrings, improving evasion and lessening incoming combat damage.",
        side: "right",
    },
    {
        id: "organs",
        path: "tampering",
        name: "Organs",
        subtitle: "Five Viscera",
        description: "Nourishes the five viscera to deepen vitality multipliers and extend natural lifespan.",
        side: "right",
    },
    // Path 2: Body Refinement (Unlocked at Breakseal Ascension)
    {
        id: "crown",
        path: "refinement",
        name: "Mind",
        subtitle: "Shen · Consciousness",
        description: "Awakens spiritual awareness in the sea of consciousness, boosting Epiphany and path comprehension.",
        side: "right",
    },
    {
        id: "meridians",
        path: "refinement",
        name: "Meridians",
        subtitle: "Jingluo · Channels",
        description: "Widens the subtle qi pathways to accelerate skill training and amplify total Qi flow.",
        side: "left",
    },
    {
        id: "heart",
        path: "refinement",
        name: "Heart",
        subtitle: "XueMai · Bloodline",
        description: "Refines the bloodline core to multiply max health, siphon life in battle, and form a protective Qi guard.",
        side: "right",
    },
    {
        id: "dantian",
        path: "refinement",
        name: "Dantian",
        subtitle: "Qi Sea Core",
        description: "Expands the spirit sea at your core to generate base Qi/day, Epiphany, and Demonic Qi/day.",
        side: "left",
    },
    {
        id: "marrow",
        path: "refinement",
        name: "Marrow",
        subtitle: "GuSui · Deep Core",
        description: "Cleanses bone marrow to permanently multiply Strength, Vitality, resilience, and lifespan.",
        side: "left",
    },
]

const foundationResonanceMilestones = [3, 6, 9, 12, 15]

const majorRebirthTiers = [
    {
        id: "normal",
        label: "Normal",
        title: "Normal Rebirth",
        age: 65,
        repeatable: true,
        requiresPrev: null,
        realm: null,
        stage: null,
        strength: 0,
        vitality: 0,
        essenceBonus: 0,
        essenceMultiplier: 1,
        unlocksLabel: "No new sets · repeatable Dao Essence",
        sets: null,
    },
    {
        id: "awakening",
        label: "Awakening",
        title: "Awakening Rebirth",
        age: 70,
        repeatable: false,
        requiresPrev: null,
        realm: 1,
        stage: 1,
        strength: 25,
        vitality: 15,
        essenceBonus: 4,
        essenceMultiplier: 1.25,
        unlocksLabel: "Foundation tab (Uncommon 2x) + Awakening sets",
        sets: {job: "Awakening Jobs", skill: "Awakening Paths", item: "Awakening Misc"},
    },
    {
        id: "breakseal",
        label: "Breakseal",
        title: "Breakseal Rebirth",
        age: 85,
        repeatable: false,
        requiresPrev: "awakening",
        realm: 2,
        stage: 1,
        strength: 55,
        vitality: 30,
        essenceBonus: 8,
        essenceMultiplier: 1.5,
        unlocksLabel: "Demonic Qi (+0.01/d) · Ashen Sanctum & Beyond-Ashen Southern Continent (Permanent) · Foundation Rare (3.5x) + Breakseal sets",
        sets: {job: "Breakseal Jobs", skill: "Breakseal Paths", item: "Breakseal Misc"},
        unlocksDemonicQi: true,
    },
    {
        id: "tribulation",
        label: "Tribulation",
        title: "Tribulation Rebirth",
        age: 105,
        repeatable: false,
        requiresPrev: "breakseal",
        realm: 3,
        stage: 1,
        strength: 100,
        vitality: 55,
        essenceBonus: 14,
        essenceMultiplier: 1.85,
        unlocksLabel: "Foundation Epic (5.5x) + Tribulation sets",
        sets: {job: "Tribulation Jobs", skill: "Tribulation Paths", item: "Tribulation Misc"},
    },
    {
        id: "ascendant",
        label: "Ascendant",
        title: "Ascendant Rebirth",
        age: 150,
        repeatable: false,
        requiresPrev: "tribulation",
        realm: 4,
        stage: 1,
        strength: 180,
        vitality: 95,
        essenceBonus: 24,
        essenceMultiplier: 2.3,
        unlocksLabel: "Foundation Legendary (9x) + Ascendant sets",
        sets: {job: "Ascendant Jobs", skill: "Ascendant Paths", item: "Ascendant Misc"},
    },
    {
        id: "nirvana",
        label: "Nirvana",
        title: "Nirvana Rebirth",
        age: 175,
        repeatable: false,
        requiresPrev: "ascendant",
        realm: 5,
        stage: 1,
        strength: 300,
        vitality: 150,
        essenceBonus: 36,
        essenceMultiplier: 2.8,
        unlocksLabel: "Foundation Immortal (12x) + Nirvana sets",
        sets: {job: "Nirvana Jobs", skill: "Nirvana Paths", item: "Nirvana Misc"},
    },
    {
        id: "forbidden",
        label: "Forbidden",
        title: "Forbidden Rebirth",
        age: 200,
        repeatable: false,
        requiresPrev: "nirvana",
        realm: 6,
        stage: 1,
        strength: 450,
        vitality: 220,
        essenceBonus: 60,
        essenceMultiplier: 3.5,
        unlocksLabel: "Foundation Mythic (15x) · Unlock Ashen Patriarch Duel, Apex Finale & 20 Realms Beyond Immortal",
        sets: null,
        forbidden: true,
    },
]

const jobBaseData = {
    "Beggar": {name: "Beggar", maxXp: 45, income: 5},
    "Farmer": {name: "Farmer", maxXp: 90, income: 9},
    "Fisherman": {name: "Fisherman", maxXp: 180, income: 15},
    "Miner": {name: "Miner", maxXp: 360, income: 40},
    "Blacksmith": {name: "Blacksmith", maxXp: 700, income: 80},
    "Merchant": {name: "Merchant", maxXp: 1300, income: 150},

    "Squire": {name: "Squire", maxXp: 100, income: 5},
    "Footman": {name: "Footman", maxXp: 400, income: 50},
    "Veteran footman": {name: "Veteran footman", maxXp: 900, income: 120},
    "Knight": {name: "Knight", maxXp: 1600, income: 300},
    "Veteran knight": {name: "Veteran knight", maxXp: 2800, income: 1000},
    "Elite knight": {name: "Elite knight", maxXp: 4800, income: 3000},
    "Holy knight": {name: "Holy knight", maxXp: 8200, income: 15000},
    "Legendary knight": {name: "Legendary knight", maxXp: 14000, income: 50000},

    "Student": {name: "Student", maxXp: 1500, income: 100},
    "Apprentice mage": {name: "Apprentice mage", maxXp: 3000, income: 1000},
    "Mage": {name: "Mage", maxXp: 5600, income: 7500},
    "Wizard": {name: "Wizard", maxXp: 10000, income: 50000},
    "Master wizard": {name: "Master wizard", maxXp: 18000, income: 250000},
    "Chairman": {name: "Chairman", maxXp: 32000, income: 1000000},

    // Normal expansion sets
    "Herb Appraiser": {name: "Herb Appraiser", maxXp: 1600, income: 1800},
    "Pill Apprentice": {name: "Pill Apprentice", maxXp: 3400, income: 12000},
    "Alchemy Master": {name: "Alchemy Master", maxXp: 7200, income: 90000},
    "Grand Alchemist": {name: "Grand Alchemist", maxXp: 15000, income: 550000},

    "Spirit Courier": {name: "Spirit Courier", maxXp: 5200, income: 28000},
    "Auction Broker": {name: "Auction Broker", maxXp: 10500, income: 180000},
    "Caravan Overseer": {name: "Caravan Overseer", maxXp: 21000, income: 1100000},
    "Vault Archon": {name: "Vault Archon", maxXp: 40000, income: 5500000},

    // Rebirth-unlocked sets
    "Token Initiate": {name: "Token Initiate", maxXp: 3500, income: 5000},
    "Spirit Seer": {name: "Spirit Seer", maxXp: 6200, income: 30000},
    "Vein Warden": {name: "Vein Warden", maxXp: 11000, income: 180000},
    "Jade Magistrate": {name: "Jade Magistrate", maxXp: 18000, income: 900000},

    "Seal Breaker": {name: "Seal Breaker", maxXp: 7500, income: 25000},
    "Rift Scout": {name: "Rift Scout", maxXp: 12500, income: 140000},
    "Gate Keeper": {name: "Gate Keeper", maxXp: 20000, income: 850000},
    "Seal Sovereign": {name: "Seal Sovereign", maxXp: 32000, income: 4200000},

    "Lightning Herald": {name: "Lightning Herald", maxXp: 14000, income: 120000},
    "Sky Warden": {name: "Sky Warden", maxXp: 23000, income: 750000},
    "Storm Arbiter": {name: "Storm Arbiter", maxXp: 36000, income: 4000000},
    "Tribulation Lord": {name: "Tribulation Lord", maxXp: 55000, income: 20000000},

    "Cloud Emissary": {name: "Cloud Emissary", maxXp: 25000, income: 600000},
    "Star Steward": {name: "Star Steward", maxXp: 40000, income: 3600000},
    "Astral Chancellor": {name: "Astral Chancellor", maxXp: 60000, income: 18000000},
    "Immortal Regent": {name: "Immortal Regent", maxXp: 85000, income: 95000000},

    "Void Walker": {name: "Void Walker", maxXp: 45000, income: 3500000},
    "Samsara Scribe": {name: "Samsara Scribe", maxXp: 70000, income: 18000000},
    "Karma Weaver": {name: "Karma Weaver", maxXp: 100000, income: 90000000},
    "Nirvana Paragon": {name: "Nirvana Paragon", maxXp: 140000, income: 450000000},

    // Regional Jobs (high income, moderately higher stage XP needs, region-locked to work)
    "Village Bailiff": {name: "Village Bailiff", maxXp: 500, income: 65},
    "Ancestor Shrine Keeper": {name: "Ancestor Shrine Keeper", maxXp: 1100, income: 420},
    "Spirit-Timber Ranger": {name: "Spirit-Timber Ranger", maxXp: 2400, income: 3200},
    "Ancient Grove Warden": {name: "Ancient Grove Warden", maxXp: 5200, income: 22000},
    "Tide-Lock Harbormaster": {name: "Tide-Lock Harbormaster", maxXp: 10500, income: 160000},
    "Grand Canal Guildmaster": {name: "Grand Canal Guildmaster", maxXp: 21000, income: 1100000},
    "Mist-Peak Pill Gatherer": {name: "Mist-Peak Pill Gatherer", maxXp: 40000, income: 7500000},
    "Cloudsea Envoy": {name: "Cloudsea Envoy", maxXp: 75000, income: 48000000},
    "Imperial Decree Scribe": {name: "Imperial Decree Scribe", maxXp: 120000, income: 280000000},
    "Celestial Court Chancellor": {name: "Celestial Court Chancellor", maxXp: 200000, income: 1600000000},
}

const skillBaseData = {
    "Concentration": {name: "Concentration", maxXp: 100, effect: 0.008, description: "Path XP"},
    "Productivity": {name: "Productivity", maxXp: 100, effect: 0.009, description: "Job XP"},
    "Bargaining": {name: "Bargaining", maxXp: 100, effect: -0.01, description: "Expenses"},
    "Meditation": {name: "Meditation", maxXp: 100, effect: 0.012, description: "All XP"},

    "Strength": {name: "Strength", maxXp: 100, effect: 0.01, description: "Sect-job income"},
    "Battle tactics": {name: "Battle tactics", maxXp: 100, effect: 0.008, description: "Sect-job XP"},
    "Muscle memory": {name: "Muscle memory", maxXp: 100, effect: 0.008, description: "Strength XP"},

    "Mana control": {name: "Mana control", maxXp: 100, effect: 0.008, description: "Formation-job XP"},
    "Immortality": {name: "Immortality", maxXp: 100, effect: 0.015, description: "Max Age"},
    "Time warping": {name: "Time warping", maxXp: 100, effect: 0.12, description: "Time Array"},
    "Super immortality": {name: "Super immortality", maxXp: 100, effect: 0.02, description: "Max Age"},

    "Dark influence": {name: "Dark influence", maxXp: 100, effect: 0.008, description: "All XP"},
    "Evil control": {name: "Evil control", maxXp: 100, effect: 0.01, description: "Evil gain"},
    "Intimidation": {name: "Intimidation", maxXp: 100, effect: -0.01, description: "Expenses"},
    "Demon training": {name: "Demon training", maxXp: 100, effect: 0.009, description: "All XP"},
    "Blood meditation": {name: "Blood meditation", maxXp: 100, effect: 0.01, description: "Evil gain"},
    "Demon's wealth": {name: "Demon's wealth", maxXp: 100, effect: 0.004, description: "Job income"},

    "Mortal Meridian": {name: "Mortal Meridian", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.02},
    "Foundation Meridian": {name: "Foundation Meridian", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.07},
    "Core Meridian": {name: "Core Meridian", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.14},
    "Nascent Soul Meridian": {name: "Nascent Soul Meridian", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.19},
    "Severed Meridian": {name: "Severed Meridian", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.25},
    "Dao Meridian": {name: "Dao Meridian", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.32},
    "Immortal Meridian": {name: "Immortal Meridian", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.4},

    "Iron Body Path": {name: "Iron Body Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.04},
    "Jade Body Path": {name: "Jade Body Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.1},
    "Golden Body Path": {name: "Golden Body Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.16},
    "Soul Tempering Path": {name: "Soul Tempering Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.21},
    "Spirit Severing Body Path": {name: "Spirit Severing Body Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.28},
    "Dao Body Path": {name: "Dao Body Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.35},
    "Immortal Body Path": {name: "Immortal Body Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.45},

    "Qi Gathering Path": {name: "Qi Gathering Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.03},
    "Foundation Qi Path": {name: "Foundation Qi Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.08},
    "Golden Core Circulation": {name: "Golden Core Circulation", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.15},
    "Nascent Soul Nourishment": {name: "Nascent Soul Nourishment", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.2},
    "Spirit Qi Severing": {name: "Spirit Qi Severing", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.27},
    "Dao Breath Path": {name: "Dao Breath Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.34},
    "Immortal Breath Path": {name: "Immortal Breath Path", maxXp: 100, effect: 0.01, description: "Qi generation", qiBonus: 0.43},

    // Normal expansion sets
    "Herb Affinity": {name: "Herb Affinity", maxXp: 140, effect: 0.01, description: "Job income"},
    "Flame Control": {name: "Flame Control", maxXp: 180, effect: 0.008, description: "All XP"},
    "Pill Refinement": {name: "Pill Refinement", maxXp: 240, effect: 0.01, description: "Qi generation", qiBonus: 0.12},
    "Golden Elixir Craft": {name: "Golden Elixir Craft", maxXp: 320, effect: 0.012, description: "Max Age"},

    "Rune Etching": {name: "Rune Etching", maxXp: 220, effect: 0.008, description: "Path XP"},
    "Spirit Grid": {name: "Spirit Grid", maxXp: 280, effect: 0.01, description: "Qi generation", qiBonus: 0.16},
    "Formation Lore": {name: "Formation Lore", maxXp: 360, effect: 0.008, description: "Formation-job XP"},
    "Heavenly Barrier": {name: "Heavenly Barrier", maxXp: 450, effect: -0.008, description: "Expenses"},

    // Rebirth-unlocked sets
    "Awakened Sense": {name: "Awakened Sense", maxXp: 180, effect: 0.01, description: "All XP"},
    "Jade Pulse": {name: "Jade Pulse", maxXp: 240, effect: 0.01, description: "Qi generation", qiBonus: 0.18},
    "Spirit Anchor": {name: "Spirit Anchor", maxXp: 300, effect: 0.009, description: "Job XP"},
    "Dawn Circulation": {name: "Dawn Circulation", maxXp: 380, effect: 0.009, description: "Path XP"},

    "Seal Shackle Art": {name: "Seal Shackle Art", maxXp: 320, effect: 0.012, description: "Job income"},
    "Fractured Meridian": {name: "Fractured Meridian", maxXp: 420, effect: 0.01, description: "Qi generation", qiBonus: 0.24},
    "Rift Breathing": {name: "Rift Breathing", maxXp: 540, effect: 0.011, description: "All XP"},
    "Core Resonance": {name: "Core Resonance", maxXp: 680, effect: 0.01, description: "Sect-job XP"},

    "Thunder Tempering": {name: "Thunder Tempering", maxXp: 580, effect: 0.01, description: "Strength XP"},
    "Sky Temper Body": {name: "Sky Temper Body", maxXp: 760, effect: 0.012, description: "All XP"},
    "Heavenly Lightning": {name: "Heavenly Lightning", maxXp: 980, effect: 0.01, description: "Qi generation", qiBonus: 0.30},
    "Calm Storm Mind": {name: "Calm Storm Mind", maxXp: 1250, effect: 0.011, description: "Formation-job XP"},

    "Starlight Marrow": {name: "Starlight Marrow", maxXp: 1000, effect: 0.015, description: "Max Age"},
    "Astral Step": {name: "Astral Step", maxXp: 1350, effect: 0.013, description: "All XP"},
    "Cloud Sovereignty": {name: "Cloud Sovereignty", maxXp: 1750, effect: 0.016, description: "Job income"},
    "Immortal Spark": {name: "Immortal Spark", maxXp: 2200, effect: 0.01, description: "Qi generation", qiBonus: 0.38},

    "Empty Vessel": {name: "Empty Vessel", maxXp: 1800, effect: 0.013, description: "Path XP"},
    "Cycle Shattering": {name: "Cycle Shattering", maxXp: 2300, effect: 0.015, description: "All XP"},
    "Boundless Mind": {name: "Boundless Mind", maxXp: 2900, effect: 0.02, description: "Job income"},
    "True Nirvana": {name: "True Nirvana", maxXp: 3600, effect: 0.01, description: "Qi generation", qiBonus: 0.50},

    // Regional Paths (stronger permanent passives, balanced stage XP cost, region-locked to train)
    "Hearthstone Breathing": {
        name: "Hearthstone Breathing",
        maxXp: 220,
        effect: 0.012,
        description: "All XP",
        regionalPassiveText: (_lvl, pct, fmtPct) => `All XP +${fmtPct(pct)}%`,
    },
    "Village Craft Mastery": {
        name: "Village Craft Mastery",
        maxXp: 380,
        effect: 0.03,
        description: "Job income",
        regionalPassiveText: (_lvl, pct, fmtPct) => `Job income +${fmtPct(pct)}%`,
    },
    "Verdant Vitality Sutra": {
        name: "Verdant Vitality Sutra",
        maxXp: 650,
        effect: 0.025,
        description: "Vitality & Max Age",
        regionalPassiveText: (_lvl, pct, fmtPct) => `Vitality +${fmtPct(pct)}% & Max Age +${fmtPct(pct)}%`,
    },
    "Ancient Bark Body": {
        name: "Ancient Bark Body",
        maxXp: 1000,
        effect: 0.014,
        description: "Strength & Sect-job XP",
        regionalPassiveText: (_lvl, pct, fmtPct) => `Strength +${fmtPct(pct)}% & Sect-job XP +${fmtPct(pct)}%`,
    },
    "River-Tide Commerce": {
        name: "River-Tide Commerce",
        maxXp: 1500,
        effect: 0.02,
        description: "Job XP & Income",
        regionalPassiveText: (_lvl, pct, fmtPct) => `Job XP +${fmtPct(pct)}% & Job income +${fmtPct(pct)}%`,
    },
    "Confluence Vein Flow": {
        name: "Confluence Vein Flow",
        maxXp: 2200,
        effect: 0.025,
        description: "Qi/day",
        regionalPassiveText: (_lvl, pct, fmtPct) => `Qi/day +${fmtPct(pct)}%`,
    },
    "Cloudsea Array Resonance": {
        name: "Cloudsea Array Resonance",
        maxXp: 3000,
        effect: 0.03,
        description: "Time Array & Formation XP",
        regionalPassiveText: (_lvl, pct, fmtPct) => `Time Array +${fmtPct(pct)}% & Formation-job XP +${fmtPct(pct)}%`,
    },
    "Gale-Step Mirage": {
        name: "Gale-Step Mirage",
        maxXp: 4000,
        effect: 0.016,
        description: "Path XP & Dodge",
        regionalPassiveText: (lvl, pct, fmtPct) => {
            const units = typeof getDiminishingBonusUnits === "function" ? getDiminishingBonusUnits(lvl) : lvl
            return `Path XP +${fmtPct(pct)}% & Dodge +${(0.3 * units).toFixed(1)}%`
        },
    },
    "Imperial Sovereign Aura": {
        name: "Imperial Sovereign Aura",
        maxXp: 5200,
        effect: 0.017,
        description: "All XP & Qi/day",
        regionalPassiveText: (_lvl, pct, fmtPct) => `All XP +${fmtPct(pct)}% & Qi/day +${fmtPct(pct)}%`,
    },
    "Upper-Realm Longevity": {
        name: "Upper-Realm Longevity",
        maxXp: 6800,
        effect: 0.04,
        description: "Strength & Max Age",
        regionalPassiveText: (_lvl, pct, fmtPct) => `Strength +${fmtPct(pct)}% & Max Age +${fmtPct(pct)}%`,
    },
}

const itemBaseData = {
    "Homeless": {name: "Homeless", expense: 0, effect: 1},
    "Tent": {name: "Tent", expense: 15, effect: 1.2},
    "Wooden hut": {name: "Wooden hut", expense: 100, effect: 1.5},
    "Cottage": {name: "Cottage", expense: 750, effect: 2.0},
    "House": {name: "House", expense: 3000, effect: 3.0},
    "Large house": {name: "Large house", expense: 25000, effect: 5.0},
    "Small palace": {name: "Small palace", expense: 300000, effect: 8.0},
    "Grand palace": {name: "Grand palace", expense: 5000000, effect: 14.0},

    "Book": {name: "Book", expense: 10, effect: 1.25, description: "Path XP"},
    "Dumbbells": {name: "Dumbbells", expense: 50, effect: 1.25, description: "Strength XP"},
    "Personal squire": {name: "Personal squire", expense: 200, effect: 1.4, description: "Job XP"},
    "Steel longsword": {name: "Steel longsword", expense: 1000, effect: 1.4, description: "Sect-job XP"},
    "Butler": {name: "Butler", expense: 7500, effect: 1.25, description: "All XP"},
    "Sapphire charm": {name: "Sapphire charm", expense: 50000, effect: 1.75, description: "Magic-path XP"},
    "Study desk": {name: "Study desk", expense: 1000000, effect: 1.4, description: "Path XP"},
    "Library": {name: "Library", expense: 10000000, effect: 1.25, description: "Path XP"},

    // Normal expansion misc sets
    "Mortar & Pestle": {name: "Mortar & Pestle", expense: 250000, effect: 1.3, description: "Job XP"},
    "Copper Furnace": {name: "Copper Furnace", expense: 2500000, effect: 1.35, description: "Path XP"},
    "Jade Pill Gourd": {name: "Jade Pill Gourd", expense: 25000000, effect: 1.25, description: "Qi generation"},
    "Nine-Dragon Cauldron": {name: "Nine-Dragon Cauldron", expense: 200000000, effect: 1.35, description: "All XP"},

    "Chalk Talisman": {name: "Chalk Talisman", expense: 4000000, effect: 1.35, description: "Formation-job XP"},
    "Spirit Compass": {name: "Spirit Compass", expense: 40000000, effect: 1.4, description: "All XP"},
    "Formation Banner": {name: "Formation Banner", expense: 350000000, effect: 1.6, description: "Job income"},
    "Starlight Astrolabe": {name: "Starlight Astrolabe", expense: 2500000000, effect: 1.5, description: "Magic-path XP"},

    // Rebirth-unlocked misc sets
    "Awakened Signet": {name: "Awakened Signet", expense: 500000, effect: 1.3, description: "All XP"},
    "Dawn Incense": {name: "Dawn Incense", expense: 3500000, effect: 1.25, description: "Qi generation"},
    "Jade Mirror": {name: "Jade Mirror", expense: 22000000, effect: 1.4, description: "Path XP"},
    "Spirit Lantern": {name: "Spirit Lantern", expense: 140000000, effect: 1.75, description: "Job income"},

    "Seal Chisel": {name: "Seal Chisel", expense: 4500000, effect: 1.45, description: "Job XP"},
    "Void Lantern": {name: "Void Lantern", expense: 32000000, effect: 1.35, description: "Qi generation"},
    "Broken Tablet": {name: "Broken Tablet", expense: 210000000, effect: 1.5, description: "Sect-job XP"},
    "Sovereign Ring": {name: "Sovereign Ring", expense: 1400000000, effect: 1.45, description: "All XP"},

    "Lightning Rod": {name: "Lightning Rod", expense: 40000000, effect: 1.55, description: "Strength XP"},
    "Cloud Cloak": {name: "Cloud Cloak", expense: 280000000, effect: 1.5, description: "All XP"},
    "Thunder Drum": {name: "Thunder Drum", expense: 1800000000, effect: 2.1, description: "Job income"},
    "Sky Crown": {name: "Sky Crown", expense: 12000000000, effect: 1.45, description: "Qi generation"},

    "Star Map": {name: "Star Map", expense: 350000000, effect: 1.6, description: "Formation-job XP"},
    "Astral Robe": {name: "Astral Robe", expense: 2400000000, effect: 1.6, description: "All XP"},
    "Immortal Bell": {name: "Immortal Bell", expense: 16000000000, effect: 1.6, description: "Qi generation"},
    "Celestial Throne": {name: "Celestial Throne", expense: 110000000000, effect: 2.5, description: "Job income"},

    "Lotus Seat": {name: "Lotus Seat", expense: 3000000000, effect: 1.85, description: "Qi generation"},
    "Cycle Bead": {name: "Cycle Bead", expense: 22000000000, effect: 1.75, description: "All XP"},
    "Nirvana Scroll": {name: "Nirvana Scroll", expense: 150000000000, effect: 1.8, description: "Path XP"},
    "Eternal Seal": {name: "Eternal Seal", expense: 950000000000, effect: 3.2, description: "Job income"},
}

const jobCategories = {
    "Common work": ["Beggar", "Farmer", "Fisherman", "Miner", "Blacksmith", "Merchant"],
    "Military" : ["Squire", "Footman", "Veteran footman", "Knight", "Veteran knight", "Elite knight", "Holy knight", "Legendary knight"],
    "The Arcane Association" : ["Student", "Apprentice mage", "Mage", "Wizard", "Master wizard", "Chairman"],
    "Alchemy Guild": ["Herb Appraiser", "Pill Apprentice", "Alchemy Master", "Grand Alchemist"],
    "Sky Vault Commerce": ["Spirit Courier", "Auction Broker", "Caravan Overseer", "Vault Archon"],
    "Awakening Jobs": ["Token Initiate", "Spirit Seer", "Vein Warden", "Jade Magistrate"],
    "Breakseal Jobs": ["Seal Breaker", "Rift Scout", "Gate Keeper", "Seal Sovereign"],
    "Tribulation Jobs": ["Lightning Herald", "Sky Warden", "Storm Arbiter", "Tribulation Lord"],
    "Ascendant Jobs": ["Cloud Emissary", "Star Steward", "Astral Chancellor", "Immortal Regent"],
    "Nirvana Jobs": ["Void Walker", "Samsara Scribe", "Karma Weaver", "Nirvana Paragon"],
    "Mortal Village Regional Job": ["Village Bailiff", "Ancestor Shrine Keeper"],
    "Jadewood Forest Regional Job": ["Spirit-Timber Ranger", "Ancient Grove Warden"],
    "Azure River City Regional Job": ["Tide-Lock Harbormaster", "Grand Canal Guildmaster"],
    "Cloudveil Summit Regional Job": ["Mist-Peak Pill Gatherer", "Cloudsea Envoy"],
    "Heavenly Capital Regional Job": ["Imperial Decree Scribe", "Celestial Court Chancellor"],
}

const skillCategories = {
    "Fundamentals": ["Concentration", "Productivity", "Bargaining", "Meditation", "Mortal Meridian", "Foundation Meridian", "Core Meridian", "Nascent Soul Meridian", "Severed Meridian", "Dao Meridian", "Immortal Meridian"],
    "Combat": ["Strength", "Battle tactics", "Muscle memory", "Iron Body Path", "Jade Body Path", "Golden Body Path", "Soul Tempering Path", "Spirit Severing Body Path", "Dao Body Path", "Immortal Body Path"],
    "Magic": ["Qi Gathering Path", "Foundation Qi Path", "Golden Core Circulation", "Nascent Soul Nourishment", "Spirit Qi Severing", "Dao Breath Path", "Immortal Breath Path", "Mana control", "Immortality", "Time warping", "Super immortality"],
    "Dark magic": ["Dark influence", "Evil control", "Intimidation", "Demon training", "Blood meditation", "Demon's wealth"],
    "Alchemy Arts": ["Herb Affinity", "Flame Control", "Pill Refinement", "Golden Elixir Craft"],
    "Array Arts": ["Rune Etching", "Spirit Grid", "Formation Lore", "Heavenly Barrier"],
    "Awakening Paths": ["Awakened Sense", "Jade Pulse", "Spirit Anchor", "Dawn Circulation"],
    "Breakseal Paths": ["Seal Shackle Art", "Fractured Meridian", "Rift Breathing", "Core Resonance"],
    "Tribulation Paths": ["Thunder Tempering", "Sky Temper Body", "Heavenly Lightning", "Calm Storm Mind"],
    "Ascendant Paths": ["Starlight Marrow", "Astral Step", "Cloud Sovereignty", "Immortal Spark"],
    "Nirvana Paths": ["Empty Vessel", "Cycle Shattering", "Boundless Mind", "True Nirvana"],
    "Mortal Village Regional Path": ["Hearthstone Breathing", "Village Craft Mastery"],
    "Jadewood Forest Regional Path": ["Verdant Vitality Sutra", "Ancient Bark Body"],
    "Azure River City Regional Path": ["River-Tide Commerce", "Confluence Vein Flow"],
    "Cloudveil Summit Regional Path": ["Cloudsea Array Resonance", "Gale-Step Mirage"],
    "Heavenly Capital Regional Path": ["Imperial Sovereign Aura", "Upper-Realm Longevity"],
}

const regionalTaskCityMap = {
    "Village Bailiff": "mortal-village",
    "Ancestor Shrine Keeper": "mortal-village",
    "Spirit-Timber Ranger": "jadewood-forest",
    "Ancient Grove Warden": "jadewood-forest",
    "Tide-Lock Harbormaster": "azure-river-city",
    "Grand Canal Guildmaster": "azure-river-city",
    "Mist-Peak Pill Gatherer": "cloudveil-summit",
    "Cloudsea Envoy": "cloudveil-summit",
    "Imperial Decree Scribe": "heavenly-capital",
    "Celestial Court Chancellor": "heavenly-capital",

    "Hearthstone Breathing": "mortal-village",
    "Village Craft Mastery": "mortal-village",
    "Verdant Vitality Sutra": "jadewood-forest",
    "Ancient Bark Body": "jadewood-forest",
    "River-Tide Commerce": "azure-river-city",
    "Confluence Vein Flow": "azure-river-city",
    "Cloudsea Array Resonance": "cloudveil-summit",
    "Gale-Step Mirage": "cloudveil-summit",
    "Imperial Sovereign Aura": "heavenly-capital",
    "Upper-Realm Longevity": "heavenly-capital",
}

const regionalCategoryCities = {
    "Mortal Village Regional Job": "mortal-village",
    "Jadewood Forest Regional Job": "jadewood-forest",
    "Azure River City Regional Job": "azure-river-city",
    "Cloudveil Summit Regional Job": "cloudveil-summit",
    "Heavenly Capital Regional Job": "heavenly-capital",
    "Mortal Village Regional Path": "mortal-village",
    "Jadewood Forest Regional Path": "jadewood-forest",
    "Azure River City Regional Path": "azure-river-city",
    "Cloudveil Summit Regional Path": "cloudveil-summit",
    "Heavenly Capital Regional Path": "heavenly-capital",
}

const itemCategories = {
    "Properties": ["Homeless", "Tent", "Wooden hut", "Cottage", "House", "Large house", "Small palace", "Grand palace"],
    "Misc": ["Book", "Dumbbells", "Personal squire", "Steel longsword", "Butler", "Sapphire charm", "Study desk", "Library"],
    "Alchemy Misc": ["Mortar & Pestle", "Copper Furnace", "Jade Pill Gourd", "Nine-Dragon Cauldron"],
    "Array Misc": ["Chalk Talisman", "Spirit Compass", "Formation Banner", "Starlight Astrolabe"],
    "Awakening Misc": ["Awakened Signet", "Dawn Incense", "Jade Mirror", "Spirit Lantern"],
    "Breakseal Misc": ["Seal Chisel", "Void Lantern", "Broken Tablet", "Sovereign Ring"],
    "Tribulation Misc": ["Lightning Rod", "Cloud Cloak", "Thunder Drum", "Sky Crown"],
    "Ascendant Misc": ["Star Map", "Astral Robe", "Immortal Bell", "Celestial Throne"],
    "Nirvana Misc": ["Lotus Seat", "Cycle Bead", "Nirvana Scroll", "Eternal Seal"],
}

const cultivationNames = {
    "Beggar": "Wandering Mortal",
    "Farmer": "Spirit Herb Tender",
    "Fisherman": "River Qi Gatherer",
    "Miner": "Ore Vein Prospector",
    "Blacksmith": "Artifact Smith",
    "Merchant": "Spirit Market Trader",
    "Squire": "Outer Sect Disciple",
    "Footman": "Sword Disciplinarian",
    "Veteran footman": "Inner Sect Disciple",
    "Knight": "Sword Elder",
    "Veteran knight": "Sword Protector",
    "Elite knight": "Golden Core Guardian",
    "Holy knight": "Nascent Soul Guardian",
    "Legendary knight": "Dao Protector",
    "Student": "Scripture Student",
    "Apprentice mage": "Formation Apprentice",
    "Mage": "Formation Adept",
    "Wizard": "Formation Master",
    "Master wizard": "Grand Formation Elder",
    "Chairman": "Sect Master",
    "Concentration": "Focused Mind",
    "Productivity": "Disciplined Practice",
    "Bargaining": "Spirit Trade",
    "Meditation": "Dao Meditation",
    "Strength": "Body Tempering",
    "Battle tactics": "Sword Intent",
    "Muscle memory": "Iron Body Method",
    "Mana control": "Qi Circulation",
    "Immortality": "Longevity Scripture",
    "Time warping": "Time Array",
    "Super immortality": "Immortal Constitution",
    "Dark influence": "Demonic Dao",
    "Evil control": "Blood Qi Control",
    "Intimidation": "Dreadful Presence",
    "Demon training": "Demon Body Refinement",
    "Blood meditation": "Blood Dao",
    "Demon's wealth": "Demonic Fortune",
    "Homeless": "Open-Air Meditation",
    "Tent": "Cloth Cultivation Shelter",
    "Wooden hut": "Hermit's Hut",
    "Cottage": "Mountain Retreat",
    "House": "Sect Residence",
    "Large house": "Inner-Court Residence",
    "Small palace": "Jade Pavilion",
    "Grand palace": "Celestial Palace",
    "Book": "Cultivation Manual",
    "Dumbbells": "Stone Training Weights",
    "Personal squire": "Spirit Attendant",
    "Steel longsword": "Spirit-forged Blade",
    "Butler": "Household Steward",
    "Sapphire charm": "Jade Qi Pendant",
    "Study desk": "Scripture Desk",
    "Library": "Sect Scripture Hall",
}

const cultivationCategories = {
    "Common work": "Mortal Jobs",
    "Military": "Sect Jobs",
    "The Arcane Association": "Formation Jobs",
    "Alchemy Guild": "Alchemy Guild",
    "Sky Vault Commerce": "Sky Vault Commerce",
    "Awakening Jobs": "Awakening Jobs",
    "Breakseal Jobs": "Breakseal Jobs",
    "Tribulation Jobs": "Tribulation Jobs",
    "Ascendant Jobs": "Ascendant Jobs",
    "Nirvana Jobs": "Nirvana Jobs",
    "Fundamentals": "Foundational Dao",
    "Combat": "Body & Sword Arts",
    "Magic": "Qi & Longevity",
    "Dark magic": "Forbidden Dao",
    "Alchemy Arts": "Alchemy Arts",
    "Array Arts": "Array Arts",
    "Awakening Paths": "Awakening Paths",
    "Breakseal Paths": "Breakseal Paths",
    "Tribulation Paths": "Tribulation Paths",
    "Ascendant Paths": "Ascendant Paths",
    "Nirvana Paths": "Nirvana Paths",
    "Mortal Village Regional Job": "Mortal Village",
    "Jadewood Forest Regional Job": "Jadewood Forest",
    "Azure River City Regional Job": "Azure River City",
    "Cloudveil Summit Regional Job": "Cloudveil Summit",
    "Heavenly Capital Regional Job": "Heavenly Capital",
    "Mortal Village Regional Path": "Mortal Village",
    "Jadewood Forest Regional Path": "Jadewood Forest",
    "Azure River City Regional Path": "Azure River City",
    "Cloudveil Summit Regional Path": "Cloudveil Summit",
    "Heavenly Capital Regional Path": "Heavenly Capital",
    "Properties": "Abodes",
    "Misc": "Treasures",
    "Alchemy Misc": "Alchemy Tools",
    "Array Misc": "Array Relics",
    "Awakening Misc": "Awakening Relics",
    "Breakseal Misc": "Breakseal Relics",
    "Tribulation Misc": "Tribulation Relics",
    "Ascendant Misc": "Ascendant Relics",
    "Nirvana Misc": "Nirvana Relics",
}

const BASE_MAX_REALM_INDEX = 7
const IMMORTAL_REALM_INDEX = 7

const cultivationRealms = [
    {name: "Qi Gathering", threshold: 0},
    {name: "Foundation Establishment", threshold: 10},
    {name: "Core Formation", threshold: 30},
    {name: "Nascent Soul", threshold: 60},
    {name: "Spirit Severing", threshold: 100},
    {name: "Dao Seeking", threshold: 160},
    {name: "Immortal Ascendant", threshold: 240},
    {name: "Immortal", threshold: 360},
    {name: "Earthly Immortal", threshold: 500, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Heavenly Immortal", threshold: 660, requiresForbidden: true, tierGroup: "immortal"},
    {name: "True Immortal", threshold: 840, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Profound Immortal", threshold: 1040, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Golden Immortal", threshold: 1260, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Supreme Unity Immortal", threshold: 1500, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Zenith Heaven Immortal", threshold: 1760, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Immortal Lord", threshold: 2040, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Immortal King", threshold: 2340, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Immortal Emperor", threshold: 2660, requiresForbidden: true, tierGroup: "immortal"},
    {name: "Half-Step God", threshold: 3000, requiresForbidden: true, tierGroup: "god"},
    {name: "True God", threshold: 3360, requiresForbidden: true, tierGroup: "god"},
    {name: "Heavenly God", threshold: 3740, requiresForbidden: true, tierGroup: "god"},
    {name: "God King", threshold: 4140, requiresForbidden: true, tierGroup: "god"},
    {name: "God Emperor", threshold: 4560, requiresForbidden: true, tierGroup: "god"},
    {name: "Quasi-Sage", threshold: 5000, requiresForbidden: true, tierGroup: "saint"},
    {name: "Law Saint", threshold: 5460, requiresForbidden: true, tierGroup: "saint"},
    {name: "Primordial Saint", threshold: 5940, requiresForbidden: true, tierGroup: "saint"},
    {name: "Grand Sage", threshold: 6440, requiresForbidden: true, tierGroup: "saint"},
    {name: "Sovereign Sage", threshold: 7000, requiresForbidden: true, tierGroup: "saint"},
]
window.cultivationRealms = cultivationRealms

const headerRowColors = {
    "Common work": "#587d56",
    "Military": "#91534a",
    "The Arcane Association": "#7d5370",
    "Alchemy Guild": "#467565",
    "Sky Vault Commerce": "#947743",
    "Awakening Jobs": "#4d786d",
    "Breakseal Jobs": "#626b8c",
    "Tribulation Jobs": "#556f87",
    "Ascendant Jobs": "#917344",
    "Nirvana Jobs": "#765c7a",
    "Mortal Village Regional Job": "#6c7a52",
    "Jadewood Forest Regional Job": "#48735b",
    "Azure River City Regional Job": "#476e85",
    "Cloudveil Summit Regional Job": "#6b688a",
    "Heavenly Capital Regional Job": "#947440",
    "Fundamentals": "#535d6e",
    "Combat": "#9e6248",
    "Magic": "#715a82",
    "Dark magic": "#783a3f",
    "Alchemy Arts": "#4b7560",
    "Array Arts": "#4d6b82",
    "Awakening Paths": "#4c7a6e",
    "Breakseal Paths": "#68698c",
    "Tribulation Paths": "#56738c",
    "Ascendant Paths": "#947647",
    "Nirvana Paths": "#7a5b7c",
    "Mortal Village Regional Path": "#6c7a52",
    "Jadewood Forest Regional Path": "#48735b",
    "Azure River City Regional Path": "#476e85",
    "Cloudveil Summit Regional Path": "#6b688a",
    "Heavenly Capital Regional Path": "#947440",
    "Properties": "#457482",
    "Misc": "#8c5c69",
    "Alchemy Misc": "#4c7862",
    "Array Misc": "#4f6f85",
    "Awakening Misc": "#517a70",
    "Breakseal Misc": "#6d6a8a",
    "Tribulation Misc": "#587287",
    "Ascendant Misc": "#947846",
    "Nirvana Misc": "#7a5b79",
}

const tooltips = {
    "Beggar": "Struggle day and night for a couple of copper coins. It feels like you are at the brink of death each day.",
    "Farmer": "Plow the fields and grow the crops. It's not much but it's honest work.",
    "Fisherman": "Reel in various fish and sell them for a handful of coins. A relaxing but still a poor paying job.",
    "Miner": "Delve into dangerous caverns and mine valuable ores. The pay is quite meager compared to the risk involved.",
    "Blacksmith": "Smelt ores and forge weapons for the sect guard. A respectable and well-paying commoner job.",
    "Merchant": "Travel from town to town, bartering fine goods. The job pays decently well and is a lot less manually-intensive.",

    "Squire": "Carry around your knight's shield and sword along the battlefield. The pay is meagre, but the training is valuable.",
    "Footman": "Protect the sect from enemy forces. A courageous, respectable role with modest pay.",
    "Veteran footman": "A skilled guard trusted to lead the sect's defenders. The pay is not that bad.",
    "Knight": "Defend the sect with skill and heavy armor. A decently paying and very respectable role.",
    "Veteran knight": "Use your unmatched combat ability to protect the sect and defeat its enemies. Few guards reach this well-paid rank.",
    "Elite knight": "Lead the sect's strongest guard units with extraordinary skill and the finest gear. This feared role is paid extremely well.",
    "Holy knight": "A rare elite guardian whose spirit-blessed blade can turn the tide of a battle.",
    "Legendary knight": "The realm's most renowned guardian. Roughly every century, one holy knight earns this title.",

    "Student": "Study the theory of mana and practice basic spells. There is minor pay to cover living costs, however, this is a necessary stage in becoming a mage.",
    "Apprentice mage": "Under the supervision of a mage, perform basic spells against enemies in battle. Generous pay will be provided to cover living costs.",
    "Mage": "Turn the tides of battle through casting intermediate spells and mentor other apprentices. The pay for this particular job is extremely high.",
    "Wizard": "Utilise advanced spells to ravage and destroy entire legions of enemy soldiers. Only a small percentage of mages deserve to attain this role and are rewarded with an insanely high pay.",
    "Master wizard": "Blessed with unparalleled talent, perform unbelievable feats with magic at will. It is said that a master wizard has enough destructive power to wipe an empire off the map.",
    "Chairman": "Spend your days administrating The Arcane Association and investigate the concepts of true immortality. The chairman receives ludicrous amounts of pay daily.",

    "Concentration": "Improve your learning speed through practising intense concentration activities.",
    "Productivity": "Learn to procrastinate less at work and gain more job XP each day.",
    "Bargaining": "Study the tricks of the trade and persuasive skills to lower upkeep (up to 45% alone; all upkeep discounts share a 55% cap).",
    "Meditation": "Quiet the mind to increase all XP gains and Qi/day.",

    "Strength": "Condition your body through harsh training. Greater strength improves sect combat-job income.",
    "Battle tactics": "Study combat strategy to improve experience gained from sect jobs.",
    "Muscle memory": "Strengthen your neurons through habit and repetition, improving strength gains throughout the body.",

    "Mana control": "Strengthen your mana channels throughout your body, aiding you in becoming a more powerful magical user.",
    "Immortality": "Lengthen your lifespan through the means of magic. However, is this truly the immortality you have tried seeking for...?",
    "Time warping": "Inscribe a forbidden spirit array around your cultivation chamber, compressing days so time flows faster inside (up to 5x alone, 10x total with resonance).",
    "Super immortality": "Through harnessing ancient, forbidden techniques, lengthen your lifespan drastically beyond comprehension.",

    "Dark influence": "Encompass yourself with formidable power bestowed upon you by evil, allowing you to pick up and absorb any job or skill with ease.",
    "Evil control": "Tame the raging and growing evil within you, improving evil gain in-between rebirths.",
    "Intimidation": "Emit a devilish aura that lowers upkeep (up to 40% alone; all upkeep discounts share a 55% cap).",
    "Demon training": "A mere human body is too feeble and weak to withstand evil. Train with forbidden methods to slowly manifest into a demon, capable of absorbing knowledge rapidly.",
    "Blood meditation": "Grow and culture the evil within you through the sacrifise of other living beings, drastically increasing evil gain.",
    "Demon's wealth": "Through the means of dark magic, multiply the raw matter of the coins you receive from your job.",

    "Homeless": "Sleep on the uncomfortable, filthy streets while almost freezing to death every night. It cannot get any worse than this.",
    "Tent": "A thin sheet of tattered cloth held up by a couple of feeble, wooden sticks. Horrible living conditions but at least you have a roof over your head.",
    "Wooden hut": "Shabby logs and dirty hay glued together with horse manure. Much more sturdy than a tent, however, the stench isn't very pleasant.",
    "Cottage": "Structured with a timber frame and a thatched roof. Provides decent living conditions for a fair price.",
    "House": "A building formed from stone bricks and sturdy timber, which contains a few rooms. Although quite expensive, it is a comfortable abode.",
    "Large house": "Much larger than a regular house, which boasts even more rooms and multiple floors. The building is quite spacious but comes with a hefty price tag.",
    "Small palace": "A very rich and meticulously built structure rimmed with fine metals such as silver. Extremely high expenses to maintain for a lavish lifestyle.",
    "Grand palace": "A grand residence completely composed of gold and silver. Provides the utmost luxurious and comfortable living conditions possible for a ludicrous price.",

    "Book": "A place to write down all your thoughts and discoveries, allowing you to learn a lot more quickly.",
    "Dumbbells": "Heavy tools used in strenuous exercise to toughen up and accumulate strength even faster than before. ",
    "Personal squire": "Assists you in completing day to day activities, giving you more time to be productive at work.",
    "Steel longsword": "A fine blade that improves experience gained from sect jobs.",
    "Butler": "Keeps your household clean at all times and also prepares three delicious meals per day, leaving you in a happier, stress-free mood.",
    "Sapphire charm": "Embedded with a rare sapphire, this charm activates more mana channels within your body, providing a much easier time learning magic.",
    "Study desk": "A dedicated area which provides many fine stationary and equipment designed for furthering your progress in research.",
    "Library": "Stores a collection of books, each containing vast amounts of information from basic life skills to complex magic spells.",
}

const units = ["", "k", "M", "B", "T", "QD", "QT", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td", "QtDc", "QnDc"];

const jobTabButton = document.getElementById("jobTabButton")

function getCultivationName(name) {
    return cultivationNames[name] || name
}

function getCultivationCategory(name) {
    return cultivationCategories[name] || name
}

function getCultivationTooltip(name, categoryType) {
    if (isRegionalTask(name)) {
        const cityName = getCityName(getTaskRequiredCityId(name))
        if (categoryType == skillCategories) {
            return `Regional Path (${cityName}): Must be in ${cityName} to train. Higher XP needed per stage, but its passive bonus remains active everywhere.`
        }
        return `Regional Job (${cityName}): Must be in ${cityName} to work. Higher spirit stone pay and higher stage XP cost.`
    }
    if (categoryType == itemCategories) {
        return "A sect treasure to support your cultivation and refine the spirit within."
    }
    if (categoryType == skillCategories) {
        return "Train this Dao art to increase its listed cultivation effect."
    }
    return "Work this role to earn SS and job XP."
}

function isRegionalCategory(name) {
    return Object.hasOwn(regionalCategoryCities, name)
}

function isRegionalTask(taskName) {
    return Object.hasOwn(regionalTaskCityMap, taskName)
}

function getTaskRequiredCityId(taskName) {
    return regionalTaskCityMap[taskName] || null
}

function isTaskInRequiredCity(taskName) {
    const cityId = getTaskRequiredCityId(taskName)
    if (!cityId) return true
    return !gameData.travelDestination && !isInSanctumMap() && gameData.currentCity === cityId
}

function isTaskTrainable(taskName) {
    const requirement = gameData.requirements[taskName]
    return (!requirement || requirement.isCompleted()) && isTaskInRequiredCity(taskName)
}

function getRequirementParts(taskName, missingOnly = true) {
    const requirementObject = gameData.requirements[taskName]
    if (!requirementObject || !Array.isArray(requirementObject.requirements)) return []
    const parts = []
    for (const requirement of requirementObject.requirements) {
        if ("majorRebirth" in requirement) {
            const met = isMajorRebirthCompleted(requirement.majorRebirth)
            if (!missingOnly || !met) parts.push(`${getRebirthTier(requirement.majorRebirth).label} rebirth`)
        } else if ("task" in requirement) {
            const reqTask = gameData.taskData[requirement.task]
            const currentLvl = reqTask ? reqTask.level : 0
            const met = currentLvl >= requirement.requirement
            if (!missingOnly || !met) {
                parts.push(`${getCultivationName(requirement.task)} stage ${format(currentLvl)}/${format(requirement.requirement)}`)
            }
        } else if ("realm" in requirement) {
            const targetStage = requirement.stage || 1
            const met = gameData.realmIndex > requirement.realm
                || (gameData.realmIndex === requirement.realm && gameData.stage >= targetStage)
            if (!missingOnly || !met) {
                parts.push(`${cultivationRealms[requirement.realm].name} stage ${format(targetStage)}`)
            }
        } else if ("coins" in requirement) {
            const met = gameData.coins >= requirement.coins
            if (!missingOnly || !met) parts.push(`${format(requirement.coins)} spirit stones`)
        } else if (requirementObject instanceof EvilRequirement) {
            const met = gameData.evil >= requirement.requirement
            if (!missingOnly || !met) parts.push(`${format(requirement.requirement)} demonic qi`)
        }
    }
    return parts
}

function showRegionalTaskDetails(taskName, triggerEl) {
    const task = gameData.taskData[taskName]
    if (!task) return
    const cityName = getCityName(getTaskRequiredCityId(taskName))
    const inCity = isTaskInRequiredCity(taskName)
    const actionWord = task instanceof Job ? "work here" : "train here"
    let locationText
    if (gameData.travelDestination) {
        locationText = `Traveling right now. Must be stationed in ${cityName} to ${actionWord}.`
    } else if (isInSanctumMap()) {
        locationText = `Currently in Ashen Sanctum. Must return to ${cityName} to ${actionWord}.`
    } else if (inCity) {
        locationText = `Stationed in ${cityName}.`
    } else {
        locationText = `Must go to ${cityName} to ${actionWord}.`
    }

    const reqMet = Boolean(gameData.requirements[taskName]?.isCompleted())
    const missingParts = getRequirementParts(taskName, true)
    const allParts = getRequirementParts(taskName, false)
    const reqText = reqMet
        ? (allParts.length ? `Requirements met (${allParts.join(", ")}).` : "No extra prerequisites.")
        : `Required: ${missingParts.join(", ")}.`

    const effectText = task instanceof Job
        ? `Pay: ${format(Number(task.getIncome().toFixed(1)))} SS/day.`
        : `${task.getEffectDescription()} (Passive remains active everywhere).`

    showEffectInfo(
        `${getCultivationName(taskName)} · ${cityName}`,
        `${locationText} ${reqText} ${effectText}`,
        triggerEl,
    )
}

function hasForbiddenRealmsUnlocked() {
    return isMajorRebirthCompleted("forbidden")
}

function getMaxUnlockedRealmIndex() {
    return hasForbiddenRealmsUnlocked() ? cultivationRealms.length - 1 : BASE_MAX_REALM_INDEX
}

function getPostForbiddenAscensionCount(realmIndex = gameData?.realmIndex) {
    if (!hasForbiddenRealmsUnlocked()) return 0
    return Math.max(0, Math.floor(Number(realmIndex) || 0) - BASE_MAX_REALM_INDEX)
}

function getImmortalAscensionQiMultiplier(realmIndex = gameData?.realmIndex) {
    const steps = getPostForbiddenAscensionCount(realmIndex)
    return steps > 0 ? Math.pow(1.75, steps) : 1
}

function getImmortalAscensionStatMultiplier(realmIndex = gameData?.realmIndex) {
    const steps = getPostForbiddenAscensionCount(realmIndex)
    return steps > 0 ? Math.pow(1.18, steps) : 1
}

function getCultivationProfile() {
    const daoInsight = (gameData.taskData["Meditation"]?.level || 0)
        + (gameData.taskData["Concentration"]?.level || 0)
    const maxUnlocked = getMaxUnlockedRealmIndex()
    const safeIndex = Math.max(0, Math.min(maxUnlocked, Math.floor(Number(gameData.realmIndex) || 0)))
    const realm = cultivationRealms[safeIndex] || cultivationRealms[BASE_MAX_REALM_INDEX]
    const requiredQi = getStageQiRequirement()
    const progress = gameData.stage >= 12 ? 100 : Math.min(100, (gameData.qi / requiredQi) * 100)
    const progressPercent = Math.max(1, Math.ceil(progress))

    return {qi: gameData.qi, daoInsight, realm, progress, progressPercent, requiredQi}
}

const STAGE_QI_BASE = 750
const STAGE_QI_GROWTH = 1.22
const REALM_QI_BRIDGE_MULTIPLIER = 1.30
const REALM_QI_STEP = Math.pow(STAGE_QI_GROWTH, 11) * REALM_QI_BRIDGE_MULTIPLIER
const POST_FORBIDDEN_REALM_QI_STEP = 2.65
const IMMORTAL_CAP_STAGE12_QI = STAGE_QI_BASE * Math.pow(REALM_QI_STEP, BASE_MAX_REALM_INDEX) * Math.pow(STAGE_QI_GROWTH, 11)

function getStageQiRequirement(realmIndex = gameData.realmIndex, stage = gameData.stage) {
    const safeRealm = Math.max(0, Math.min(cultivationRealms.length - 1, Math.floor(Number(realmIndex) || 0)))
    const safeStage = Math.max(1, Math.min(12, Math.floor(Number(stage) || 1)))
    if (safeRealm <= BASE_MAX_REALM_INDEX) {
        return Math.round(STAGE_QI_BASE * Math.pow(REALM_QI_STEP, safeRealm) * Math.pow(STAGE_QI_GROWTH, safeStage - 1))
    }
    const extraRealms = safeRealm - BASE_MAX_REALM_INDEX
    const realmBase = IMMORTAL_CAP_STAGE12_QI * 1.35 * Math.pow(POST_FORBIDDEN_REALM_QI_STEP, extraRealms - 1)
    return Math.round(realmBase * Math.pow(STAGE_QI_GROWTH, safeStage - 1))
}

function getEquippedTotals() {
    if (statMemoScopeDepth > 0 && statCacheEquippedTotals) return statCacheEquippedTotals
    const totals = {
        strength: 0,
        vitality: 0,
        dodge: 0,
        maxAge: 0,
        xpMultiplier: 0,
        epiphany: 0,
        flatQiPerSec: 0,
        flatQiPerSecPerAge: 0,
        hpRegen: 0,
    }
    const inv = gameData?.inventory
    if (Array.isArray(inv)) {
        for (let i = 0; i < inv.length; i++) {
            const item = inv[i]
            if (!item || !item.equipped || !item.stats) continue
            const s = item.stats
            totals.strength += s.strength || 0
            totals.vitality += s.vitality || 0
            totals.dodge += s.dodge || 0
            totals.maxAge += s.maxAge || 0
            totals.xpMultiplier += s.xpMultiplier || 0
            totals.epiphany += s.epiphany || 0
            totals.flatQiPerSec += s.flatQiPerSec || 0
            totals.flatQiPerSecPerAge += s.flatQiPerSecPerAge || 0
            totals.hpRegen += s.hpRegen || 0
        }
    }
    if (statMemoScopeDepth > 0) statCacheEquippedTotals = totals
    return totals
}

function getEquippedItemStat(key) {
    return getEquippedTotals()[key] || 0
}

function isFoundationUnlocked() {
    // Body Tampering is always unlocked from the start of the game.
    return true
}

function isBreaksealUnlocked() {
    return isMajorRebirthCompleted("breakseal")
}

function isFoundationRefinementUnlocked() {
    return isBreaksealUnlocked()
}

function getFoundationRarity() {
    const completedCount = Array.isArray(gameData.majorRebirthsCompleted)
        ? gameData.majorRebirthsCompleted.length
        : 0
    let current = foundationRarities[0]
    for (const rarity of foundationRarities) {
        if (completedCount >= rarity.minCompleted) current = rarity
    }
    return current
}

function getFoundationUpgradeCost(currentTier, partId = "skin") {
    const nextTier = currentTier + 1
    const part = foundationPartData.find(p => p.id === partId)
    const isRefinement = part?.path === "refinement"
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const discount = sectP ? Math.max(0, Math.min(0.6, sectP.foundationDiscount || 0)) : 0
    const base = isRefinement ? 5000 : 1000
    const growth = isRefinement ? 2.4 : 2.15
    const qiCost = Math.max(1, Math.round(base * Math.pow(growth, currentTier) * (1 - discount)))
    const demonicQiCost = isRefinement ? (foundationDemonicQiTiers[nextTier] || 0) : 0
    return {nextTier, qiCost, demonicQiCost}
}

function getFoundationResonance(tierOverrides = null) {
    const f = tierOverrides || gameData.foundation || {}
    const tamperingParts = foundationPartData.filter(p => p.path === "tampering")
    const refinementParts = foundationPartData.filter(p => p.path === "refinement")
    const minTampering = tamperingParts.reduce((min, p) => Math.min(min, f[p.id] || 0), maxFoundationTier)
    const minRefinement = refinementParts.reduce((min, p) => Math.min(min, f[p.id] || 0), maxFoundationTier)
    const tamperingRank = foundationResonanceMilestones.filter(m => minTampering >= m).length
    const refinementRank = isFoundationRefinementUnlocked()
        ? foundationResonanceMilestones.filter(m => minRefinement >= m).length
        : 0
    return {
        minTampering,
        minRefinement,
        tamperingRank,
        refinementRank,
        nextTamperingMilestone: foundationResonanceMilestones.find(m => minTampering < m) || null,
        nextRefinementMilestone: foundationResonanceMilestones.find(m => minRefinement < m) || null,
        tamperingStatPct: tamperingRank * 0.06,
        refinementQiPct: refinementRank * 0.08,
        refinementStatPct: refinementRank * 0.08,
    }
}

function getFoundationEffects(tierOverrides = null) {
    if (!tierOverrides && statMemoScopeDepth > 0 && statCacheFoundation) {
        return statCacheFoundation
    }
    const rarity = getFoundationRarity()
    const mult = rarity.multiplier
    const f = tierOverrides || gameData.foundation || {}
    const refinementUnlocked = isFoundationRefinementUnlocked()
    const refMult = refinementUnlocked ? mult : 0

    // Body Tampering (Always active)
    const skinTier = f.skin || 0
    const fleshTier = f.flesh || 0
    const boneTier = f.bone || 0
    const sinewTier = f.sinew || 0
    const organsTier = f.organs || 0

    // Body Refinement (Active when Breakseal Ascension is completed)
    const crownTier = f.crown || 0
    const meridiansTier = f.meridians || 0
    const heartTier = f.heart || 0
    const dantianTier = f.dantian || 0
    const marrowTier = f.marrow || 0

    const resonance = getFoundationResonance(f)
    const skinStrength = Math.round((10 + skinTier * 5) * mult)
    const skinPractice = (0.04 + skinTier * 0.025) * mult
    const fleshStrength = Math.round((8 + fleshTier * 6) * mult)
    const fleshHpRegen = (1.5 + fleshTier * 1.2) * mult
    const boneVitality = Math.round((10 + boneTier * 10) * mult)
    const boneStrength = Math.round((8 + boneTier * 9) * mult)
    const boneJobBonus = (0.015 + boneTier * 0.015) * mult
    const sinewDodge = Math.min(0.18, (0.004 + sinewTier * 0.004) * Math.min(2.5, mult * 0.6 + 0.4))
    const sinewMitigation = Math.min(0.28, (0.01 + sinewTier * 0.012) * Math.min(2.0, 1 + (rarity.rank || 0) * 0.12))
    const organsVitalityPct = (0.08 + organsTier * 0.045) * mult
    const organsLifespanPct = (0.04 + organsTier * 0.045) * mult

    // Body Refinement values (preview values computed even when locked; active* gated by refMult)
    const crownEpiphany = (0.06 + crownTier * 0.045) * refMult
    const crownSkillXp = (0.05 + crownTier * 0.03) * refMult
    const meridiansSkillXp = (0.05 + meridiansTier * 0.03) * refMult
    const meridiansQiMult = (0.06 + meridiansTier * 0.05) * refMult
    const heartMaxHpPct = (0.08 + heartTier * 0.055) * refMult
    const heartLifesteal = refinementUnlocked ? Math.min(0.22, 0.015 + heartTier * 0.012) : 0
    const heartMitigation = refinementUnlocked ? Math.min(0.24, 0.015 + heartTier * 0.012) : 0
    const dantianPractice = (0.05 + dantianTier * 0.025) * refMult
    const dantianQiPerDay = (15 + dantianTier * 25) * refMult
    const dantianEpiphany = (0.05 + dantianTier * 0.05) * refMult
    const dantianDemonicQiPerDay = (0.125 + dantianTier * 0.125) * refMult
    const marrowStrPct = (0.05 + marrowTier * 0.04) * refMult
    const marrowVitPct = (0.05 + marrowTier * 0.04) * refMult
    const marrowLifespanPct = (0.04 + marrowTier * 0.035) * refMult
    const marrowMitigation = refinementUnlocked ? Math.min(0.20, 0.01 + marrowTier * 0.01) : 0

    const totalDamageMitigation = Math.min(0.55, sinewMitigation + heartMitigation + marrowMitigation)
    const result = {
        rarity,
        breaksealUnlocked: refinementUnlocked,
        refinementUnlocked,
        resonance,
        skinStrength,
        skinPractice,
        fleshStrength,
        fleshHpRegen,
        boneVitality,
        boneStrength,
        boneJobBonus,
        sinewDodge,
        sinewMitigation,
        organsVitalityPct,
        organsLifespanPct,
        crownEpiphany,
        crownSkillXp,
        meridiansSkillXp,
        meridiansQiMult,
        heartMaxHpPct,
        heartLifesteal,
        heartMitigation,
        dantianPractice,
        dantianQiPerDay,
        dantianEpiphany,
        dantianDemonicQiPerDay,
        activeDemonicQiPerDay: dantianDemonicQiPerDay,
        marrowStrPct,
        marrowVitPct,
        marrowLifespanPct,
        marrowMitigation,
        totalDamageMitigation,
        totalLifesteal: heartLifesteal,
    }
    if (!tierOverrides && statMemoScopeDepth > 0) statCacheFoundation = result
    return result
}

function getFoundationMasteryProgress() {
    const f = gameData.foundation || {}
    const tamperingParts = foundationPartData.filter(p => p.path === "tampering")
    const refinementParts = foundationPartData.filter(p => p.path === "refinement")
    const tamperingTiers = tamperingParts.reduce((sum, p) => sum + (f[p.id] || 0), 0)
    const refinementTiers = refinementParts.reduce((sum, p) => sum + (f[p.id] || 0), 0)
    const totalTiers = tamperingTiers + refinementTiers
    const maxTampering = tamperingParts.length * maxFoundationTier
    const maxRefinement = refinementParts.length * maxFoundationTier
    const maxTotal = foundationPartData.length * maxFoundationTier
    const allMaxed = foundationPartData.every(part => (f[part.id] || 0) >= maxFoundationTier)
    return {
        totalTiers,
        maxTotal,
        allMaxed,
        tamperingTiers,
        maxTampering,
        refinementTiers,
        maxRefinement,
    }
}

window.getFoundationEffects = getFoundationEffects
window.getFoundationDamageMitigation = () => getFoundationEffects().totalDamageMitigation || 0
window.getFoundationLifesteal = () => getFoundationEffects().totalLifesteal || 0

function isInSanctumMap() {
    return isBreaksealUnlocked() && !gameData.travelDestination && gameData.currentProvinceId === "ashen-sanctum"
}

function getDemonicQiPerDay() {
    if (statMemoScopeDepth > 0 && statCacheDemonicQi !== null) return statCacheDemonicQi
    if (!isBreaksealUnlocked()) {
        if (statMemoScopeDepth > 0) statCacheDemonicQi = 0
        return 0
    }
    const foundationBonus = getFoundationEffects().dantianDemonicQiPerDay
    const sanctumMult = isInSanctumMap() ? 1.5 : 1
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const sectMult = 1 + (sectP ? sectP.demonicMult || 0 : 0)
    const lin = typeof window.getLineageBonuses === "function" ? window.getLineageBonuses() : null
    const lineageBloodMult = 1 + (lin ? lin.bloodQiMult || 0 : 0)
    const evilControlEffect = gameData.taskData["Evil control"]?.getEffect() || 1
    const bloodMeditationEffect = gameData.taskData["Blood meditation"]?.getEffect() || 1
    const val = (foundationBaseDemonicQiPerDay + foundationBonus) * sanctumMult * sectMult * lineageBloodMult * evilControlEffect * bloodMeditationEffect
    if (statMemoScopeDepth > 0) statCacheDemonicQi = val
    return val
}

function getEpiphanyMultiplier() {
    if (statMemoScopeDepth > 0 && statCacheEpiphany !== null) return statCacheEpiphany
    const fe = getFoundationEffects()
    const foundationEpiphany = fe.dantianEpiphany + fe.crownEpiphany
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const sectMult = 1 + (sectP ? sectP.epiphanyMult || 0 : 0)
    const alchemyEpiphany = 1 + (gameData.consumableBonuses?.epiphanyBonus || 0)
    const lin = typeof window.getLineageBonuses === "function" ? window.getLineageBonuses() : null
    const lineageEpiphany = 1 + (lin ? lin.epiphanyMult || 0 : 0)
    const val = (1 + getEquippedItemStat("epiphany")) * (1 + foundationEpiphany) * sectMult * alchemyEpiphany * lineageEpiphany
    if (statMemoScopeDepth > 0) statCacheEpiphany = val
    return val
}

function getEquippedXpMultiplier() {
    return 1 + getEquippedItemStat("xpMultiplier")
}

function getFlatQiPerDay() {
    const age = daysToYears(gameData.days)
    const t = getEquippedTotals()
    return t.flatQiPerSec + t.flatQiPerSecPerAge * age
}

function getItemStatObject(itemDefinition) {
    return {
        strength: itemDefinition.strength || 0,
        vitality: itemDefinition.vitality || 0,
        dodge: itemDefinition.dodge || 0,
        maxAge: itemDefinition.lifespan || 0,
        xpMultiplier: itemDefinition.xpMultiplier || 0,
        epiphany: itemDefinition.epiphany || 0,
        flatQiPerSec: itemDefinition.flatQiPerSec || 0,
        flatQiPerSecPerAge: itemDefinition.flatQiPerSecPerAge || 0,
        hpRegen: itemDefinition.hpRegen || 0,
    }
}

const BASE_HP_REGEN_RATE = 0.025
const MAX_HP_REGEN_RATE = 0.75

function formatHpRegenPct(rate) {
    const pct = Math.max(0, Number(rate) || 0) * 100
    return Number(pct.toFixed(2)).toString()
}

function getHpRegenRatePer150Days() {
    const base = BASE_HP_REGEN_RATE
    const itemBonus = Math.max(0, getEquippedItemStat("hpRegen"))
    const elixirBonus = Math.max(0, gameData.consumableBonuses?.hpRegenBonus || 0)
    const foundationBonus = Math.min(0.25, Math.max(0, (getFoundationEffects().fleshHpRegen || 0) * 0.002))
    const rawTotal = base + itemBonus + elixirBonus + foundationBonus
    const total = Math.min(MAX_HP_REGEN_RATE, rawTotal)
    return {
        base,
        itemBonus,
        elixirBonus,
        foundationBonus,
        rawTotal,
        total,
        maxCap: MAX_HP_REGEN_RATE,
        isCapped: rawTotal >= MAX_HP_REGEN_RATE,
    }
}
window.getHpRegenRatePer150Days = getHpRegenRatePer150Days

function getQiPerDay() {
    if (statMemoScopeDepth > 0 && statCacheQiPerDay !== null) return statCacheQiPerDay
    const meditation = gameData.taskData["Meditation"]?.level || 0
    const currentArtLevel = gameData.currentSkill?.level || 0
    const pathBonus = gameData.currentSkill?.baseData.qiBonus
        ? Math.max(0, gameData.currentSkill.getEffect() - 1)
        : 0
    const city = worldCityData.find(candidate => candidate.id === gameData.currentCity)
    const localRichness = isInSanctumMap()
        ? 1.5
        : (gameData.travelDestination ? 0.85 : getCityQiMultiplier(city))
    const epiphanyBonus = getEpiphanyMultiplier()
    const legacyQiBonus = Math.pow(1.08, gameData.rebirthUpgrades?.qi || 0)
    const fe = getFoundationEffects()
    const foundationQiBonus = fe.dantianQiPerDay
    const foundationQiMult = (1 + fe.meridiansQiMult) * (1 + (fe.resonance?.refinementQiPct || 0))
    const miscQiBonus = (gameData.currentMisc || []).reduce(
        (multiplier, item) => item.baseData?.description === "Qi generation"
            ? multiplier * item.getEffect()
            : multiplier,
        1,
    )
    const confluenceQiBonus = gameData.taskData["Confluence Vein Flow"]?.getEffect() || 1
    const sovereignQiBonus = gameData.taskData["Imperial Sovereign Aura"]?.getEffect() || 1
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const sectQiMult = 1 + (sectP ? sectP.qiMult || 0 : 0)
    const alchemyQiMult = 1 + (gameData.consumableBonuses?.qiMultiplier || 0)
    const lin = typeof window.getLineageBonuses === "function" ? window.getLineageBonuses() : null
    const lineageQiMult = 1 + (lin ? lin.qiMult || 0 : 0)
    const flatGearQiPerDay = getFlatQiPerDay()
    const val = (2 + meditation * 0.05 + currentArtLevel * 0.01 + foundationQiBonus)
        * (1 + pathBonus) * localRichness * epiphanyBonus * legacyQiBonus * miscQiBonus
        * confluenceQiBonus * sovereignQiBonus * sectQiMult * alchemyQiMult * lineageQiMult * foundationQiMult
        * getMajorEventMultiplier("qiMultiplier")
        * getImmortalAscensionQiMultiplier()
        + flatGearQiPerDay
    if (statMemoScopeDepth > 0) statCacheQiPerDay = val
    return val
}

function getCurrentMajorEvent() {
    if (statMemoScopeDepth > 0 && statCacheMajorEvent !== undefined) return statCacheMajorEvent
    if (gameData.days < firstMajorEventDay) {
        if (statMemoScopeDepth > 0) statCacheMajorEvent = null
        return null
    }
    if (!gameData.activeEventId || (gameData.eventEndsAtDay && gameData.days >= gameData.eventEndsAtDay)) {
        if (statMemoScopeDepth > 0) statCacheMajorEvent = null
        return null
    }
    const found = majorEventData.find(event => event.id === gameData.activeEventId) || null
    if (statMemoScopeDepth > 0) statCacheMajorEvent = found
    return found
}

function getMajorEventMultiplier(effect) {
    return getCurrentMajorEvent()?.[effect] || 1
}

function getMajorEventEffectSummary(event = getCurrentMajorEvent()) {
    return event?.summary || "No active event"
}

const MIN_UPKEEP_MULTIPLIER = 0.15 // combined upkeep floor so skills keep reducing without hitting zero
const MAX_TIME_ARRAY_SPEED = 20

function getCombinedUpkeepMultiplier(includeEvents = true) {
    const bargaining = gameData?.taskData?.["Bargaining"]?.getEffect?.() ?? 1
    const intimidation = gameData?.taskData?.["Intimidation"]?.getEffect?.() ?? 1
    const barrier = gameData?.taskData?.["Heavenly Barrier"]?.getEffect?.() ?? 1
    const skillFactor = Math.max(MIN_UPKEEP_MULTIPLIER, bargaining * intimidation * barrier)
    return includeEvents ? skillFactor * getMajorEventMultiplier("upkeepMultiplier") : skillFactor
}

function getEffectiveTimeArraySpeed() {
    const timeWarping = gameData?.taskData?.["Time warping"]
    const resonance = gameData?.taskData?.["Cloudsea Array Resonance"]
    const base = timeWarping?.getEffect ? timeWarping.getEffect() : 1
    const resMult = resonance?.getEffect ? resonance.getEffect() : 1
    return Math.min(MAX_TIME_ARRAY_SPEED, base * resMult)
}

function getTaskUpkeep(task) {
    let baseUpkeep = 0
    if (task instanceof Job) {
        baseUpkeep = task.getIncome() * jobUpkeepRate
    } else {
        const jobIncome = gameData.currentJob ? gameData.currentJob.getIncome() : 0
        const level = task?.level || 0
        const pathTierFactor = level > 0 ? Math.min(1, level / (level + 150)) : 0
        baseUpkeep = Math.max(basePathUpkeep, jobIncome * jobUpkeepRate * 0.5 * pathTierFactor)
    }
    return Math.max(0, baseUpkeep * getCombinedUpkeepMultiplier(true))
}

function startMajorEvent(startDay) {
    const previousEventId = gameData.activeEventId
    const candidates = majorEventData.filter(event => event.id !== previousEventId)
    const event = candidates[Math.floor(Math.random() * candidates.length)]
    if (!event) throw new Error("No major cultivation events are configured.")
    gameData.activeEventId = event.id
    gameData.eventStartedAtDay = startDay
    gameData.eventEndsAtDay = startDay + majorEventInterval
    addStoryEntry(`Major event: ${event.name}. ${event.description} Effect: ${event.summary}.`, true, "event")
    showMajorEvent(event)
    updateMajorEventReadout()
}

function isTutorialBlockingEvents() {
    if (typeof window.isTutorialBlockingEncounters === "function" && window.isTutorialBlockingEncounters()) return true
    if (typeof window.isTutorialRunning === "function" && window.isTutorialRunning()) return true
    const askEl = document.getElementById("tutorialAskOverlay")
    if (askEl && !askEl.classList.contains("hidden")) return true
    const tutEl = document.getElementById("tutorialOverlay")
    if (tutEl && !tutEl.classList.contains("hidden")) return true
    return false
}

function isEncounterDialogBlocking() {
    if (typeof window.isExtremeEncounterActive === "function" && window.isExtremeEncounterActive()) return true
    return ["darkMerchantDialog", "tricksterDialog", "seniorDialog", "bossBattleDialog"].some(id =>
        Boolean(document.getElementById(id)?.open)
    )
}

function startMinorEventEncounterCooldown() {
    if (typeof gameData === "undefined") return
    gameData.minorEventCooldownDays = Math.max(gameData.minorEventCooldownDays || 0, minorEventPostEncounterCooldownDays)
    updateMajorEventReadout()
}

function advanceMajorEvents() {
    if (gameData.days < firstMajorEventDay) {
        if (gameData.activeEventId || gameData.eventStartedAtDay || gameData.eventEndsAtDay) {
            gameData.activeEventId = null
            gameData.eventStartedAtDay = 0
            gameData.eventEndsAtDay = 0
        }
        return
    }
    if (isEncounterDialogBlocking() || isTutorialBlockingEvents() || (gameData.minorEventCooldownDays || 0) > 0) {
        return
    }
    if (!getCurrentMajorEvent()) {
        const eventStart = Math.max(firstMajorEventDay, Math.floor(gameData.days))
        startMajorEvent(eventStart)
        return
    }
    if (gameData.days >= gameData.eventEndsAtDay) {
        startMajorEvent(Math.floor(gameData.days))
    }
}

function rollNextRewardEventDay(fromDay = gameData.days) {
    return fromDay + minRewardEventDays
        + Math.floor(Math.random() * (maxRewardEventDays - minRewardEventDays + 1))
}

function showRewardEventBanner(title, rewardText) {
    if (!eventNotificationsEnabled || isEncounterDialogBlocking() || isTutorialBlockingEvents() || (gameData.minorEventCooldownDays || 0) > 0) return
    const banner = document.getElementById("rewardEventBanner")
    const titleEl = document.getElementById("rewardEventBannerTitle")
    const rewardEl = document.getElementById("rewardEventBannerReward")
    if (!banner || !titleEl || !rewardEl) return
    titleEl.textContent = title
    rewardEl.textContent = rewardText
    banner.setAttribute("aria-hidden", "false")
    banner.classList.add("visible")
    if (rewardBannerTimeout) clearTimeout(rewardBannerTimeout)
    rewardBannerTimeout = setTimeout(() => {
        banner.classList.remove("visible")
        banner.setAttribute("aria-hidden", "true")
        rewardBannerTimeout = null
    }, 3000)
}

function triggerRandomRewardEvent() {
    const roll = Math.random()
    let title = ""
    let rewardText = ""
    if (roll < 0.25) {
        const stones = Math.max(25, Math.round((gameData.currentJob?.getIncome() || 5) * 6 * (1 + gameData.realmIndex * 0.25)))
        gameData.coins += stones
        addLifetimeCoins(stones)
        title = "Hidden Spirit Cache"
        rewardText = `+${format(stones)} spirit stones`
    } else if (roll < 0.5) {
        const qiGain = Math.max(15, Math.round(getStageQiRequirement() * 0.12))
        gameData.qi += qiGain
        gameData.totalQi += qiGain
        addLifetimeQi(qiGain)
        title = "Sudden Insight"
        rewardText = `+${format(qiGain)} qi`
    } else if (roll < 0.68) {
        gameData.lifespanBonus += 1
        title = "Wandering Alchemist"
        rewardText = "+1 year lifespan"
    } else if (roll < 0.84) {
        const maxHealth = getAttributes().maxHealth
        gameData.playerHp = maxHealth
        const qiGain = Math.max(10, Math.round(getStageQiRequirement() * 0.06))
        gameData.qi += qiGain
        gameData.totalQi += qiGain
        addLifetimeQi(qiGain)
        title = "Spirit Spring Found"
        rewardText = `Full health & +${format(qiGain)} qi`
    } else {
        const allowedTiers = ["Common", "Uncommon", "Rare"]
        const picked = typeof window.rollRandomRelic === "function"
            ? window.rollRandomRelic({ source: "general", tiers: allowedTiers, staticChance: 0.05 })
            : (() => {
                const pool = huntItemData.filter(item => allowedTiers.includes(item.tier) && !item.eventExclusive)
                return pool[Math.floor(Math.random() * pool.length)]
            })()
        if (picked) {
            const added = addInventoryItem(picked, true)
            renderInventory()
            title = "Ancient Relic Found"
            rewardText = added.sold
                ? `${added.name} (auto-sold +${added.sellPrice} SS)`
                : `Found ${added.name} (${picked.tier})`
        } else {
            const stones = 50
            gameData.coins += stones
            addLifetimeCoins(stones)
            title = "Merchant's Gift"
            rewardText = `+${stones} spirit stones`
        }
    }
    addStoryEntry(`${title}: ${rewardText}.`, true, "event")
    showRewardEventBanner(title, rewardText)
}

function isEffectivelyPaused() {
    return Boolean(gameData.paused || chronicleScrollOpen || introScrollActive)
}

function advanceRewardEvents() {
    if (!isAlive() || isEffectivelyPaused()) return
    if (isEncounterDialogBlocking() || isTutorialBlockingEvents() || (gameData.minorEventCooldownDays || 0) > 0) return
    if (!gameData.nextRewardEventDay || gameData.nextRewardEventDay < 365 * 14) {
        gameData.nextRewardEventDay = rollNextRewardEventDay(gameData.days)
        return
    }
    if (gameData.days >= gameData.nextRewardEventDay) {
        triggerRandomRewardEvent()
        gameData.nextRewardEventDay = rollNextRewardEventDay(gameData.days)
    }
}

function showMajorEvent(event) {
    if (typeof window.MAIN_QUEST?.isSiegeOrCaravanActive === "function" && window.MAIN_QUEST.isSiegeOrCaravanActive()) return
    if (!eventNotificationsEnabled || isEncounterDialogBlocking() || isTutorialBlockingEvents() || (gameData.minorEventCooldownDays || 0) > 0) return
    const dialog = document.getElementById("majorEventDialog")
    document.getElementById("majorEventDialogTitle").textContent = event.name
    document.getElementById("majorEventDialogDescription").textContent = event.description
    document.getElementById("majorEventDialogEffect").textContent = `Effect: ${event.summary}.`
    document.getElementById("majorEventDialogDuration").textContent =
        `This event lasts 7 years, until age ${daysToYears(gameData.eventEndsAtDay)}.`
    if (!dialog.open) dialog.showModal()
}

function closeMajorEvent(silent = false) {
    const dialog = document.getElementById("majorEventDialog")
    if (dialog.open) {
        if (silent) suppressMajorEventCloseToast = true
        dialog.close()
    }
}

function showMajorEventInfo(button) {
    const event = getCurrentMajorEvent()
    if (!event) {
        if (gameData.days >= firstMajorEventDay) {
            const cd = Math.ceil(Math.max(0, gameData.minorEventCooldownDays || 0))
            showEffectInfo(
                "Major events",
                cd > 0
                    ? `Paused briefly after a major encounter. Next regional event arrives in ${cd} day${cd === 1 ? "" : "s"}.`
                    : "A new regional event will begin shortly.",
                button,
            )
            return
        }
        showEffectInfo(
            "Major events",
            `The first random event begins at age 17. New events appear every 7 years. Next event at age ${daysToYears(firstMajorEventDay)}.`,
            button,
        )
        return
    }
    const daysRemaining = Math.ceil(Math.max(0, gameData.eventEndsAtDay - gameData.days))
    const yearsRemaining = (daysRemaining / 365).toFixed(1)
    showEffectInfo(
        event.name,
        `${event.description} Effect: ${event.summary}. Lasts until age ${daysToYears(gameData.eventEndsAtDay)} (${daysRemaining} days, ${yearsRemaining} years remaining).`,
        button,
    )
}

function updateMajorEventReadout() {
    const event = getCurrentMajorEvent()
    const statusEl = document.getElementById("majorEventStatus")
    if (statusEl) {
        if (event) {
            statusEl.textContent = event.name
        } else if (gameData.days >= firstMajorEventDay) {
            const cd = Math.ceil(Math.max(0, gameData.minorEventCooldownDays || 0))
            statusEl.textContent = cd > 0 ? `Next in ${cd}d` : "Pending"
        } else {
            statusEl.textContent = "Next at age 17"
        }
    }
    const effectEl = document.getElementById("majorEventEffect")
    if (effectEl) effectEl.textContent = ""
}

function gainCultivationQi() {
    if (!isEffectivelyPaused() && isAlive()) {
        const demonicRate = getDemonicQiPerDay()
        if (demonicRate > 0) {
            const demonicGain = demonicRate * applySpeed(1)
            gameData.evil += demonicGain
            addLifetimeEvil(demonicGain)
        }
    }
    const maxUnlockedRealm = getMaxUnlockedRealmIndex()
    const atFinalRealmCap = gameData.realmIndex >= maxUnlockedRealm && gameData.stage >= 12
    if (gameData.stage >= 12 && !atFinalRealmCap && !tempData.breakthroughNoticeShown) {
        tempData.breakthroughNoticeShown = true
        const realmName = cultivationRealms[gameData.realmIndex]?.name || "Realm"
        addStoryEntry(`${realmName} Stage 12 reached. Click Breakthrough beside your realm when ready to face Heavenly Tribulation.`)
    }
    const qiGained = getQiPerDay() * applySpeed(1)
    gameData.qi += qiGained
    gameData.totalQi += qiGained
    addLifetimeQi(qiGained)
    if (!atFinalRealmCap && gameData.stage < 12 && gameData.qi >= getStageQiRequirement()) {
        gameData.qi -= getStageQiRequirement()
        gameData.stage += 1
        gameData.lifespanBonus += 2
        gameData.lifespanStagesGranted += 1
        renderHunting()
        const realmName = cultivationRealms[gameData.realmIndex].name
        if (gameData.stage >= 12) {
            if (gameData.realmIndex < maxUnlockedRealm) {
                tempData.breakthroughNoticeShown = true
                addStoryEntry(`${realmName} Stage 12 reached! Click Breakthrough beside your realm when ready to face Heavenly Tribulation.`)
            } else {
                addStoryEntry(
                    hasForbiddenRealmsUnlocked()
                        ? `${realmName} Stage 12 reached — you stand at the supreme zenith of all realms!`
                        : `${realmName} Stage 12 reached — complete Forbidden Rebirth to shatter the realms beyond Immortal.`
                )
            }
        }
        triggerBreakthroughFx("stage", realmName, `Stage ${gameData.stage} Breakthrough`)
    }
}

function getBaseLog(x, y) {
    return Math.log(y) / Math.log(x);
}

function getBindedTaskEffect(taskName) {
    var task = gameData.taskData[taskName]
    return task.getEffect.bind(task)
}

function getBindedItemEffect(itemName) {
    var item = gameData.itemData[itemName]
    return item.getEffect.bind(item)
}

function addMultipliers() {
    for (taskName in gameData.taskData) {
        var task = gameData.taskData[taskName]

        task.xpMultipliers = []
        task.xpSkillBonusFns = []
        task.xpItemBonusFns = []
        if (task instanceof Job) task.incomeMultipliers = []

        // Core structural multipliers (Peak catch-up + single global XP Multiplier)
        task.xpMultipliers.push(task.getMaxLevelMultiplier.bind(task))
        task.xpMultipliers.push(getCultivationFocus)

        // All passive XP skills add together inside one shared skill pool (prevents exponential runaway)
        task.xpSkillBonusFns.push(getBindedTaskEffect("Dark influence"))
        task.xpSkillBonusFns.push(getBindedTaskEffect("Demon training"))
        for (const extraSkill of ["Flame Control", "Awakened Sense", "Rift Breathing", "Sky Temper Body", "Astral Step", "Cycle Shattering", "Hearthstone Breathing", "Imperial Sovereign Aura"]) {
            if (gameData.taskData[extraSkill]) task.xpSkillBonusFns.push(getBindedTaskEffect(extraSkill))
        }
        // All equipped item/treasure XP bonuses add together inside one shared gear pool
        for (const extraItem of ["Nine-Dragon Cauldron", "Spirit Compass", "Awakened Signet", "Sovereign Ring", "Cloud Cloak", "Astral Robe", "Cycle Bead"]) {
            if (gameData.itemData[extraItem]) task.xpItemBonusFns.push(getBindedItemEffect(extraItem))
        }

        if (task instanceof Job) {
            task.incomeMultipliers.push(task.getLevelMultiplier.bind(task))
            task.incomeMultipliers.push(getBindedTaskEffect("Demon's wealth"))
            task.incomeMultipliers.push(() => getMajorEventMultiplier("jobIncomeMultiplier"))
            task.incomeMultipliers.push(() => 1 + (isFoundationUnlocked() ? getFoundationEffects().boneJobBonus : 0))
            for (const extraIncomeSkill of ["Herb Affinity", "Seal Shackle Art", "Cloud Sovereignty", "Boundless Mind", "Village Craft Mastery", "River-Tide Commerce"]) {
                if (gameData.taskData[extraIncomeSkill]) task.incomeMultipliers.push(getBindedTaskEffect(extraIncomeSkill))
            }
            for (const extraIncomeItem of ["Formation Banner", "Spirit Lantern", "Thunder Drum", "Celestial Throne", "Eternal Seal"]) {
                if (gameData.itemData[extraIncomeItem]) task.incomeMultipliers.push(getBindedItemEffect(extraIncomeItem))
            }
            task.xpSkillBonusFns.push(getBindedTaskEffect("Productivity"))
            task.xpItemBonusFns.push(getBindedItemEffect("Personal squire"))
            task.xpMultipliers.push(() => getMajorEventMultiplier("jobXpMultiplier"))
            task.xpMultipliers.push(() => 1 + (isFoundationUnlocked() ? getFoundationEffects().boneJobBonus : 0))
            for (const extraJobXpSkill of ["Spirit Anchor", "River-Tide Commerce"]) {
                if (gameData.taskData[extraJobXpSkill]) task.xpSkillBonusFns.push(getBindedTaskEffect(extraJobXpSkill))
            }
            for (const extraJobXpItem of ["Mortar & Pestle", "Seal Chisel"]) {
                if (gameData.itemData[extraJobXpItem]) task.xpItemBonusFns.push(getBindedItemEffect(extraJobXpItem))
            }
        } else if (task instanceof Skill) {
            task.xpSkillBonusFns.push(getBindedTaskEffect("Concentration"))
            task.xpItemBonusFns.push(getBindedItemEffect("Book"))
            task.xpItemBonusFns.push(getBindedItemEffect("Study desk"))
            task.xpItemBonusFns.push(getBindedItemEffect("Library"))
            task.xpMultipliers.push(() => getMajorEventMultiplier("skillXpMultiplier"))
            for (const extraSkillXp of ["Rune Etching", "Dawn Circulation", "Empty Vessel", "Gale-Step Mirage"]) {
                if (gameData.taskData[extraSkillXp]) task.xpSkillBonusFns.push(getBindedTaskEffect(extraSkillXp))
            }
            for (const extraSkillItem of ["Copper Furnace", "Jade Mirror", "Nirvana Scroll"]) {
                if (gameData.itemData[extraSkillItem]) task.xpItemBonusFns.push(getBindedItemEffect(extraSkillItem))
            }
        }

        if (jobCategories["Military"].includes(task.name)) {
            task.incomeMultipliers.push(getBindedTaskEffect("Strength"))
            task.xpSkillBonusFns.push(getBindedTaskEffect("Battle tactics"))
            task.xpSkillBonusFns.push(getBindedTaskEffect("Core Resonance"))
            if (gameData.taskData["Ancient Bark Body"]) task.xpSkillBonusFns.push(getBindedTaskEffect("Ancient Bark Body"))
            task.xpItemBonusFns.push(getBindedItemEffect("Steel longsword"))
            task.xpItemBonusFns.push(getBindedItemEffect("Broken Tablet"))
        } else if (task.name == "Strength") {
            task.xpSkillBonusFns.push(getBindedTaskEffect("Muscle memory"))
            task.xpSkillBonusFns.push(getBindedTaskEffect("Thunder Tempering"))
            task.xpItemBonusFns.push(getBindedItemEffect("Dumbbells"))
            task.xpItemBonusFns.push(getBindedItemEffect("Lightning Rod"))
        } else if (skillCategories["Magic"].includes(task.name)) {
            task.xpItemBonusFns.push(getBindedItemEffect("Sapphire charm"))
            task.xpItemBonusFns.push(getBindedItemEffect("Starlight Astrolabe"))
        } else if (jobCategories["The Arcane Association"].includes(task.name)) {
            task.xpSkillBonusFns.push(getBindedTaskEffect("Mana control"))
            task.xpSkillBonusFns.push(getBindedTaskEffect("Formation Lore"))
            task.xpSkillBonusFns.push(getBindedTaskEffect("Calm Storm Mind"))
            if (gameData.taskData["Cloudsea Array Resonance"]) task.xpSkillBonusFns.push(getBindedTaskEffect("Cloudsea Array Resonance"))
            task.xpItemBonusFns.push(getBindedItemEffect("Chalk Talisman"))
            task.xpItemBonusFns.push(getBindedItemEffect("Star Map"))
        } else if (skillCategories["Dark magic"].includes(task.name)) {
            task.xpMultipliers.push(getEvil)
        }
    }

    for (itemName in gameData.itemData) {
        var item = gameData.itemData[itemName]
        item.expenseMultipliers = []
        item.expenseMultipliers.push(getBindedTaskEffect("Bargaining"))
        item.expenseMultipliers.push(getBindedTaskEffect("Intimidation"))
        item.expenseMultipliers.push(getBindedTaskEffect("Heavenly Barrier"))
    }
}

function setCustomEffects() {
    var bargaining = gameData.taskData["Bargaining"]
    bargaining.getEffect = function() {
        const units = typeof getDiminishingBonusUnits === "function" ? getDiminishingBonusUnits(bargaining.level) : bargaining.level
        return 1 / (1 + 0.032 * units)
    }

    var intimidation = gameData.taskData["Intimidation"]
    intimidation.getEffect = function() {
        const units = typeof getDiminishingBonusUnits === "function" ? getDiminishingBonusUnits(intimidation.level) : intimidation.level
        return 1 / (1 + 0.028 * units)
    }

    var heavenlyBarrier = gameData.taskData["Heavenly Barrier"]
    if (heavenlyBarrier) {
        heavenlyBarrier.getEffect = function() {
            const units = typeof getDiminishingBonusUnits === "function" ? getDiminishingBonusUnits(heavenlyBarrier.level) : heavenlyBarrier.level
            return 1 / (1 + 0.024 * units)
        }
    }

    var timeWarping = gameData.taskData["Time warping"]
    timeWarping.getEffect = function() {
        const units = typeof getDiminishingBonusUnits === "function" ? getDiminishingBonusUnits(timeWarping.level) : timeWarping.level
        return 1 + 0.12 * units
    }

    var cloudseaResonance = gameData.taskData["Cloudsea Array Resonance"]
    if (cloudseaResonance) {
        cloudseaResonance.getEffect = function() {
            const units = typeof getDiminishingBonusUnits === "function" ? getDiminishingBonusUnits(cloudseaResonance.level) : cloudseaResonance.level
            return 1 + 0.03 * units
        }
    }

    var immortality = gameData.taskData["Immortality"]
    immortality.getEffect = function() {
        const units = typeof getDiminishingBonusUnits === "function" ? getDiminishingBonusUnits(immortality.level) : immortality.level
        return 1 + 0.015 * units
    }
}

function getCultivationFocus() {
    if (statMemoScopeDepth > 0 && statCacheCultivationFocus !== null) return statCacheCultivationFocus
    var meditationEffect = getBindedTaskEffect("Meditation")
    var butlerEffect = getBindedItemEffect("Butler")
    const legacyStudyBonus = Math.pow(1.04, gameData.rebirthUpgrades?.study || 0)
    const foundationPractice = getFoundationEffects()
    const skinXpBonus = foundationPractice.skinPractice
    const dantianXpBonus = foundationPractice.dantianPractice
    const crownXpBonus = foundationPractice.crownSkillXp
    const meridiansXpBonus = foundationPractice.meridiansSkillXp
    const tricksterXpBonus = Number.isFinite(gameData.tricksterXpBonus) ? gameData.tricksterXpBonus : 0
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const sectXpBonus = sectP ? sectP.xpMult || 0 : 0
    const alchemyXpBonus = gameData.consumableBonuses?.xpMultiplier || 0
    const lin = typeof window.getLineageBonuses === "function" ? window.getLineageBonuses() : null
    const lineageXpBonus = lin ? lin.xpMult || 0 : 0
    const combinedXpPool = 1 + getEquippedItemStat("xpMultiplier") + skinXpBonus + dantianXpBonus + crownXpBonus + meridiansXpBonus + tricksterXpBonus + sectXpBonus + alchemyXpBonus + lineageXpBonus
    const val = meditationEffect() * butlerEffect() * gameData.currentProperty.getEffect()
        * legacyStudyBonus * combinedXpPool
    if (statMemoScopeDepth > 0) statCacheCultivationFocus = val
    return val
}

function getEvil() {
    return gameData.evil
}

function applyMultipliers(value, multipliers) {
    if (!Array.isArray(multipliers)) return value
    var finalMultiplier = 1
    multipliers.forEach(function(multiplierFunction) {
        if (typeof multiplierFunction !== "function") return
        var multiplier = multiplierFunction()
        finalMultiplier *= multiplier
    })
    return value * finalMultiplier
}

function applySpeed(value) {
    return (value * getGameSpeed() / updateSpeed) * backgroundTickMultiplier
}

function getEvilGain() {
    var evilControl = gameData.taskData["Evil control"]
    var bloodMeditation = gameData.taskData["Blood meditation"]
    const lin = typeof window.getLineageBonuses === "function" ? window.getLineageBonuses() : null
    const lineageBloodMult = 1 + (lin ? lin.bloodQiMult || 0 : 0)
    var evil = evilControl.getEffect() * bloodMeditation.getEffect() * lineageBloodMult
    return evil
}

function getGameSpeed() {
    var timeWarpingSpeed = gameData.timeWarpingEnabled
        ? getEffectiveTimeArraySpeed()
        : 1
    var gameSpeed = baseGameSpeed * +!isEffectivelyPaused() * +isAlive() * timeWarpingSpeed
    return gameSpeed
}

function applyExpenses() {
    var coins = applySpeed(getExpense())
    gameData.coins -= coins
    if (gameData.coins < 0) {
        goBankrupt()
    }
}

function getExpense() {
    var expense = 0
    expense += gameData.currentProperty.getExpense()
    for (misc of gameData.currentMisc) {
        expense += misc.getExpense()
    }
    expense += getTaskUpkeep(gameData.currentJob)
    expense += getTaskUpkeep(gameData.currentSkill)
    return Math.max(0, expense)
}

function goBankrupt() {
    if (gameData.currentProperty.name !== "Homeless" || gameData.currentMisc.length) {
        addStoryEntry("Unable to meet daily upkeep, you lost your residence and treasures.")
    }
    gameData.coins = 0
    gameData.currentProperty = gameData.itemData["Homeless"]
    gameData.currentMisc = []
}

let activeTabId = null

function setTab(element, selectedTab) {
    const prevTabId = activeTabId || (document.querySelector(".tab.tab-active")?.id ?? null)
    var tabs = Array.prototype.slice.call(document.getElementsByClassName("tab"))
    tabs.forEach(function(tab) {
        tab.classList.remove("tab-active")
        tab.style.removeProperty("display")
    })
    const targetTab = document.getElementById(selectedTab)
    if (targetTab) targetTab.classList.add("tab-active")
    activeTabId = selectedTab
    document.getElementById("body").classList.toggle("world-screen-active", selectedTab === "hunting")

    const activeButton = document.querySelector(`.tabButton[onclick*="'${selectedTab}'"]`)
    var tabButtons = document.getElementsByClassName("tabButton")
    for (tabButton of tabButtons) {
        tabButton.classList.remove("w3-blue-gray")
    }
    document.getElementById("inventoryButton").classList.remove("w3-blue-gray")
    if (activeButton) activeButton.classList.add("w3-blue-gray")

    // Immediately sync the newly visible tab so switching tabs never shows stale visuals
    if (gameData && gameData.taskData && Object.keys(gameData.taskData).length > 0) {
        if (selectedTab === "jobs") {
            updateTaskRows("job")
            updateRequiredRows(gameData.taskData, jobCategories)
            updateHeaderRows(jobCategories)
        } else if (selectedTab === "skills") {
            updateTaskRows("skill")
            updateRequiredRows(gameData.taskData, skillCategories)
            updateHeaderRows(skillCategories)
        } else if (selectedTab === "shop") {
            if (marketRenderDirty) renderMarketItems(true)
            updateItemRows()
            updateRequiredRows(gameData.itemData, itemCategories)
            updateMarketButtonStates()
        } else if (selectedTab === "hunting") {
            if (huntingRenderDirty) renderHunting(true)
            updateSanctumLiveStatus(true)
            invalidateHuntProgressCache()
        } else if (selectedTab === "foundation") {
            renderFoundation(true)
        } else if (selectedTab === "inventory") {
            if (inventoryRenderDirty || inventoryMaterialsDirty || inventoryConsumablesDirty || inventoryQuestsDirty) {
                renderInventory(true)
            }
        } else if (selectedTab === "logs") {
            if (logsRenderDirty) renderLogs(true)
        }
    }

    if (prevTabId && prevTabId !== selectedTab && typeof window.playUiSfx === "function") {
        window.playUiSfx(selectedTab === "inventory" ? "inventory-open" : "tab")
    }
}
window.setTab = setTab

function addStoryEntry(message, shouldRender = true, type = "story") {
    gameData.storyLog.unshift({year: daysToYears(gameData.days), message, type})
    gameData.storyLog.length = Math.min(gameData.storyLog.length, maxLogEntries)
    if (shouldRender) renderLogs()
    else logsRenderDirty = true
    persistLogsSoon()
}

function addBattleEntry(entryOrMessage, fallbackResult = "defeat") {
    const entry = (entryOrMessage && typeof entryOrMessage === "object")
        ? {
            result: entryOrMessage.result === "victory" ? "victory" : "defeat",
            year: Number.isFinite(entryOrMessage.year) ? entryOrMessage.year : daysToYears(gameData.days),
            enemy: typeof entryOrMessage.enemy === "string" ? entryOrMessage.enemy : "",
            message: String(entryOrMessage.message ?? ""),
            item: typeof entryOrMessage.item === "string" ? entryOrMessage.item : null,
        }
        : {
            result: fallbackResult === "victory" ? "victory" : "defeat",
            year: daysToYears(gameData.days),
            enemy: "",
            message: String(entryOrMessage ?? ""),
            item: null,
        }
    gameData.battleLog.unshift(entry)
    gameData.battleLog.length = Math.min(gameData.battleLog.length, maxLogEntries)
    renderLogs()
    persistLogsSoon()
}

function persistLogsSoon() {
    if (logSaveTimer) return
    logSaveTimer = setTimeout(() => {
        logSaveTimer = null
        saveGameData()
    }, 2500)
}

function flushPendingLogSave() {
    if (logSaveTimer) {
        clearTimeout(logSaveTimer)
        logSaveTimer = null
    }
    saveGameData()
}

function showLog(type) {
    const storyPanel = document.getElementById("storyLogPanel")
    const battlePanel = document.getElementById("battleLogPanel")
    const isStory = type === "story"
    const mobile = isMobileViewport()
    storyPanel.classList.toggle("hidden", mobile && !isStory)
    battlePanel.classList.toggle("hidden", mobile && isStory)
    document.querySelectorAll(".log-tab-button").forEach((button, index) => {
        button.classList.toggle("selected", index === (isStory ? 0 : 1))
    })
    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab")
}

function showMarket(type) {
    const isMisc = type === "misc"
    document.getElementById("marketMisc").classList.toggle("hidden", !isMisc)
    document.getElementById("marketItems").classList.toggle("hidden", isMisc)
    document.querySelectorAll(".market-switch-button:not(.job-switch-button):not(.skill-switch-button)").forEach((button, index) => {
        button.classList.toggle("selected", index === (isMisc ? 0 : 1))
    })
    if (!isMisc && marketRenderDirty) {
        renderMarketItems(true)
    }
    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab")
}

function showJobs(type) {
    const isNormal = type === "normal"
    document.getElementById("jobsNormal")?.classList.toggle("hidden", !isNormal)
    document.getElementById("jobsRegional")?.classList.toggle("hidden", isNormal)
    document.querySelectorAll(".job-switch-button").forEach((button, index) => {
        button.classList.toggle("selected", index === (isNormal ? 0 : 1))
    })
    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab")
}

function showSkills(type) {
    const isNormal = type === "normal"
    document.getElementById("skillsNormal")?.classList.toggle("hidden", !isNormal)
    document.getElementById("skillsRegional")?.classList.toggle("hidden", isNormal)
    document.querySelectorAll(".skill-switch-button").forEach((button, index) => {
        button.classList.toggle("selected", index === (isNormal ? 0 : 1))
    })
    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab")
}

function openPanel(panelName) {
    const buttons = Array.from(document.querySelectorAll(".tabButton"))
    const buttonByPanel = {
        inventory: document.getElementById("inventoryButton"),
    }
    setTab(buttonByPanel[panelName] || buttons[0], panelName)
}

function updateMarketButtonStates() {
    const shortLabel = isMobileViewport() ? "Not enough SS" : "Not enough spirit stones"
    document.querySelectorAll("[data-market-price]").forEach(button => {
        const affordable = gameData.coins >= Number(button.dataset.marketPrice)
        const nextLabel = affordable ? button.dataset.marketLabel : shortLabel
        if (button.disabled !== !affordable) button.disabled = !affordable
        if (button.textContent !== nextLabel) button.textContent = nextLabel
        const shouldMark = !affordable
        if (button.classList.contains("market-unaffordable") !== shouldMark) {
            button.classList.toggle("market-unaffordable", shouldMark)
        }
    })
}

function openAscension() {
    const dialog = document.getElementById("ascensionDialog")
    if (!selectedRebirthMode || !majorRebirthTiers.some(tier => tier.id === selectedRebirthMode)) {
        selectedRebirthMode = "normal"
    }
    selectedAscensionView = "tier"
    updateRebirthPanel()
    if (!dialog.open) {
        dialog.showModal()
        if (typeof window.playUiSfx === "function") window.playUiSfx("ascension-open")
    }
}

let selectedRebirthMode = "normal"
let selectedAscensionView = "tier"

function getRebirthTier(mode = selectedRebirthMode) {
    return majorRebirthTiers.find(tier => tier.id === mode) || majorRebirthTiers[0]
}

function isMajorRebirthCompleted(tierId) {
    return Array.isArray(gameData.majorRebirthsCompleted) && gameData.majorRebirthsCompleted.includes(tierId)
}

function getDaoEssenceReward(mode = selectedRebirthMode) {
    const tier = getRebirthTier(mode)
    const age = daysToYears(gameData.days)
    const base = 1 + gameData.realmIndex * 2 + Math.floor((gameData.stage - 1) / 3)
        + Math.floor(Math.max(0, age - 14) / 25)
    const normalDecay = tier.id === "normal"
        ? Math.max(0.4, 1 / (1 + Math.max(0, (gameData.rebirthOneCount || 0) - 4) * 0.12))
        : 1
    return Math.max(1, Math.round((base + tier.essenceBonus) * tier.essenceMultiplier * normalDecay))
}

function getTierRequirementsStatus(tier) {
    const age = daysToYears(gameData.days)
    const attributes = getAttributes()
    const checks = []
    if (tier.requiresPrev) {
        const prev = getRebirthTier(tier.requiresPrev)
        checks.push({
            label: `${prev.label} rebirth`,
            detail: isMajorRebirthCompleted(prev.id) ? "Done" : "Required",
            met: isMajorRebirthCompleted(prev.id),
        })
    }
    checks.push({
        label: `Age ${tier.age}`,
        detail: `${format(age)} / ${format(tier.age)}`,
        met: age >= tier.age,
    })
    if (tier.realm !== null) {
        const realmMet = gameData.realmIndex > tier.realm
            || (gameData.realmIndex === tier.realm && gameData.stage >= (tier.stage || 1))
        checks.push({
            label: `${cultivationRealms[tier.realm].name}`,
            detail: realmMet ? "Met" : `Now ${cultivationRealms[gameData.realmIndex].name}`,
            met: realmMet,
        })
    }
    if (tier.strength > 0) {
        checks.push({
            label: `Strength ${format(tier.strength)}`,
            detail: `${format(Math.floor(attributes.strength))} / ${format(tier.strength)}`,
            met: attributes.strength >= tier.strength,
        })
    }
    if (tier.vitality > 0) {
        checks.push({
            label: `Vitality ${format(tier.vitality)}`,
            detail: `${format(Math.floor(attributes.vitality))} / ${format(tier.vitality)}`,
            met: attributes.vitality >= tier.vitality,
        })
    }
    return checks
}

function getTaskMasteryProgress() {
    const allTasks = Object.values(gameData.taskData).filter(task => !isRegionalTask(task.name))
    const mastered = allTasks.filter(task => task.level >= masteryLevelRequirement).length
    return {mastered, total: allTasks.length}
}

function checkGameCompletion() {
    if (gameData.gameCompleted) return true
    const forbiddenDone = isMajorRebirthCompleted("forbidden")
    const atImmortalRealm = gameData.realmIndex >= IMMORTAL_REALM_INDEX
    const {mastered, total} = getTaskMasteryProgress()
    const {allMaxed: foundationMaxed} = getFoundationMasteryProgress()
    const bossDone = gameData.bossDefeated === true
    if (forbiddenDone && atImmortalRealm && mastered >= total && total > 0 && foundationMaxed && bossDone) {
        gameData.gameCompleted = true
        addStoryEntry("Game Completed! You defeated the Ashen Dao Patriarch, mastered every job and Dao path, maxed your Foundation vessel, completed Forbidden Rebirth, and reached the Immortal realm.", true, "event")
        showToast("Game Completed! True Immortality Achieved.")
        saveGameData()
        return true
    }
    return false
}

function canPerformRebirthTier(tier) {
    if (!tier.repeatable && isMajorRebirthCompleted(tier.id)) return false
    return getTierRequirementsStatus(tier).every(check => check.met)
}

function getRebirthResetSummary() {
    return [
        "Age resets to 14; job & path levels/XP reset.",
        "Realm, stage, Qi, spirit stones & event buffs reset.",
        "Return to Mortal Village & Homeless abode.",
        "Non-permanent task, path & item unlocks reset.",
        "Story & battle logs clear for the new life.",
        "Peak task levels stay across rebirths.",
    ]
}

function getRebirthCarrySummary() {
    return [
        "Major rebirth completions & unlocked sets.",
        "Foundation vessel tiers & rarity multiplier.",
        "Dao Essence, permanent upgrades & Demonic Qi.",
        "Inventory, equipped hunt relics & bonuses.",
        "Map progress, enemy defeats & unlocked cities.",
        "Automation, settings, hunt count & market offers.",
    ]
}

function setAscensionView(view) {
    if (!["tier", "info", "upgrades", "achievements"].includes(view)) return
    selectedAscensionView = view
    const dropdown = document.getElementById("rebirthMoreDropdown") || document.getElementById("rebirthMobileMore")
    if (dropdown) dropdown.open = false
    updateRebirthPanel()
}

function setRebirthMode(mode) {
    if (!majorRebirthTiers.some(tier => tier.id === mode)) return
    selectedRebirthMode = mode
    selectedAscensionView = "tier"
    const dropdown = document.getElementById("rebirthMoreDropdown") || document.getElementById("rebirthMobileMore")
    if (dropdown) dropdown.open = false
    updateRebirthPanel()
}

function updateRebirthPanel() {
    const tier = getRebirthTier(selectedRebirthMode)
    const claimed = !tier.repeatable && isMajorRebirthCompleted(tier.id)
    const checks = getTierRequirementsStatus(tier)
    const available = !claimed && checks.every(check => check.met)
    const reward = getDaoEssenceReward(tier.id)

    const nav = document.getElementById("rebirthTierNav")
    if (nav) {
        nav.replaceChildren()
        majorRebirthTiers.forEach(entry => {
            const btn = document.createElement("button")
            btn.type = "button"
            btn.className = "w3-button rebirth-nav-btn"
            const isDone = !entry.repeatable && isMajorRebirthCompleted(entry.id)
            const isReady = !isDone && canPerformRebirthTier(entry)
            if (selectedAscensionView === "tier" && selectedRebirthMode === entry.id) btn.classList.add("selected")
            if (isDone) btn.classList.add("tier-done")
            else if (isReady) btn.classList.add("tier-ready")
            btn.textContent = entry.label
            btn.onclick = () => setRebirthMode(entry.id)
            nav.appendChild(btn)
        })
    }

    const menuInfo = document.getElementById("rebirthMenuInfo")
    const menuUpgrades = document.getElementById("rebirthMenuUpgrades")
    const menuAchievements = document.getElementById("rebirthMenuAchievements")
    if (menuInfo) menuInfo.classList.toggle("selected", selectedAscensionView === "info")
    if (menuUpgrades) menuUpgrades.classList.toggle("selected", selectedAscensionView === "upgrades")
    if (menuAchievements) menuAchievements.classList.toggle("selected", selectedAscensionView === "achievements")

    const tierView = document.getElementById("rebirthTierView")
    const infoView = document.getElementById("rebirthInfoView")
    const upgradesView = document.getElementById("rebirthUpgradesView")
    const achievementsView = document.getElementById("rebirthAchievementsView")
    if (tierView) tierView.classList.toggle("hidden", selectedAscensionView !== "tier")
    if (infoView) infoView.classList.toggle("hidden", selectedAscensionView !== "info")
    if (upgradesView) upgradesView.classList.toggle("hidden", selectedAscensionView !== "upgrades")
    if (achievementsView) achievementsView.classList.toggle("hidden", selectedAscensionView !== "achievements")
    if (selectedAscensionView === "achievements") {
        renderAchievements()
    }

    const completionBanner = document.getElementById("gameCompletedBanner")
    if (completionBanner) completionBanner.classList.toggle("hidden", !gameData.gameCompleted)

    // Tier view content
    const titleEl = document.getElementById("rebirthTierTitle")
    if (titleEl) titleEl.textContent = tier.title
    const badgeEl = document.getElementById("rebirthTierBadge")
    if (badgeEl) {
        badgeEl.className = "rebirth-tier-badge"
        if (claimed) {
            badgeEl.textContent = "Completed"
            badgeEl.classList.add("badge-done")
        } else if (tier.repeatable) {
            badgeEl.textContent = available ? "Ready · Repeatable" : "Repeatable"
            if (available) badgeEl.classList.add("badge-ready")
        } else if (available) {
            badgeEl.textContent = "Ready · One-time"
            badgeEl.classList.add("badge-ready")
        } else {
            badgeEl.textContent = "Locked · One-time"
        }
    }

    const reqList = document.getElementById("rebirthReqList")
    if (reqList) {
        reqList.replaceChildren()
        checks.forEach(check => {
            const li = document.createElement("li")
            li.className = check.met ? "req-met" : "req-unmet"
            const mark = document.createElement("span")
            mark.className = "req-mark"
            mark.textContent = check.met ? "✓" : "✗"
            const label = document.createElement("span")
            label.textContent = `${check.label} (${check.detail})`
            li.append(mark, label)
            reqList.appendChild(li)
        })
    }

    const rewardPreview = document.getElementById("daoEssenceRewardPreview")
    if (rewardPreview) {
        rewardPreview.textContent = `Reward: +${format(reward)} Dao Essence`
    }
    const benefitEl = document.getElementById("rebirthTierBenefit")
    if (benefitEl) {
        benefitEl.textContent = tier.unlocksLabel
    }
    const evilRow = document.getElementById("rebirthBreaksealEvilRow")
    if (evilRow) {
        evilRow.classList.toggle("hidden", !tier.unlocksDemonicQi)
    }
    const evilGainEl = document.getElementById("evilGainDisplay")
    if (evilGainEl) {
        const evilGain = getEvilGain()
        evilGainEl.textContent = evilGain >= 1000 ? format(evilGain) : evilGain.toFixed(1)
    }
    const finaleBox = document.getElementById("rebirthFinaleProgress")
    if (finaleBox) {
        finaleBox.classList.toggle("hidden", !tier.forbidden)
        if (tier.forbidden) {
            const {mastered, total} = getTaskMasteryProgress()
            const {totalTiers, maxTotal} = getFoundationMasteryProgress()
            const realmDone = gameData.realmIndex >= IMMORTAL_REALM_INDEX
            const forbiddenDone = isMajorRebirthCompleted("forbidden")
            const bossDone = gameData.bossDefeated === true
            finaleBox.textContent = `Finale: Forbidden ${forbiddenDone ? "✓" : "✗"} · Immortal ${realmDone ? "✓" : "✗"} · Jobs & Paths Lv.${format(masteryLevelRequirement)}+: ${format(mastered)}/${format(total)} · Foundation ${format(totalTiers)}/${format(maxTotal)} · Patriarch ${bossDone ? "✓" : "✗"}`
        }
    }

    const confirmButton = document.getElementById("confirmRebirthButton")
    if (confirmButton) {
        if (claimed) {
            confirmButton.textContent = `${tier.label} Completed`
            confirmButton.disabled = true
            confirmButton.title = "This major rebirth can only be completed once."
        } else {
            confirmButton.textContent = `Begin ${tier.title}`
            confirmButton.disabled = !available
            confirmButton.title = available ? "" : "Meet all requirements above to begin."
        }
    }

    // Info view lists
    const resetList = document.getElementById("rebirthResetList")
    if (resetList) {
        resetList.replaceChildren()
        getRebirthResetSummary().forEach(entry => {
            const row = document.createElement("li")
            row.textContent = entry
            resetList.appendChild(row)
        })
    }
    const keepList = document.getElementById("rebirthKeepList")
    if (keepList) {
        keepList.replaceChildren()
        getRebirthCarrySummary().forEach(entry => {
            const row = document.createElement("li")
            row.textContent = entry
            keepList.appendChild(row)
        })
    }

    // Upgrades view
    const essenceBalance = document.getElementById("rebirthUpgradesBalance")
    if (essenceBalance) essenceBalance.textContent = `Available: ${format(gameData.daoEssence)} Dao Essence`
    const upgrades = document.getElementById("legacyUpgradeList")
    if (upgrades) {
        upgrades.replaceChildren()
        rebirthUpgradeData.forEach(upgrade => {
            const level = gameData.rebirthUpgrades[upgrade.id] || 0
            const cost = getRebirthUpgradeCost(level)
            const card = document.createElement("article")
            card.className = "legacy-upgrade-card"
            const title = document.createElement("h4")
            title.textContent = upgrade.name
            const description = document.createElement("p")
            description.textContent = upgrade.description
            const rank = document.createElement("span")
            rank.className = "legacy-upgrade-rank"
            rank.textContent = `Rank ${level} / ${maxRebirthUpgradeLevel} · x${Math.pow(1.08, level).toFixed(2)}`
            const button = document.createElement("button")
            button.className = "w3-button"
            button.type = "button"
            button.textContent = level >= maxRebirthUpgradeLevel ? "Max rank" : `Upgrade · ${cost} DE`
            button.disabled = level >= maxRebirthUpgradeLevel || gameData.daoEssence < cost
            button.onclick = () => buyRebirthUpgrade(upgrade.id)
            card.append(title, description, rank, button)
            upgrades.appendChild(card)
        })
    }
}

function getRebirthUpgradeCost(level) {
    return 2 + level * 2
}

function buyRebirthUpgrade(upgradeId) {
    const upgrade = rebirthUpgradeData.find(candidate => candidate.id === upgradeId)
    if (!upgrade) return
    const level = gameData.rebirthUpgrades[upgrade.id] || 0
    const cost = getRebirthUpgradeCost(level)
    if (level >= maxRebirthUpgradeLevel || gameData.daoEssence < cost) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        return
    }
    gameData.daoEssence -= cost
    gameData.rebirthUpgrades[upgrade.id] = level + 1
    if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade")
    addStoryEntry(`You refined ${upgrade.name} to rank ${level + 1}.`)
    updateRebirthPanel()
    updateUI()
    saveGameData()
}

function confirmRebirth() {
    const tier = getRebirthTier(selectedRebirthMode)
    if (!canPerformRebirthTier(tier)) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        return
    }
    if (typeof window.playUiSfx === "function") window.playUiSfx("ascension-open")
    if (tier.id === "forbidden") {
        rebirthTwo()
    } else {
        rebirthOne(tier.id)
    }
}

function setPause() {
    gameData.paused = !gameData.paused
    if (typeof window.playUiSfx === "function") window.playUiSfx(gameData.paused ? "pause" : "resume")
    if (gameData.paused) saveGameData()
}

function setTimeWarping() {
    gameData.timeWarpingEnabled = !gameData.timeWarpingEnabled
    if (typeof window.playUiSfx === "function") window.playUiSfx(gameData.timeWarpingEnabled ? "time-array-on" : "time-array-off")
}

function getBestNormalJob() {
    let best = null
    let fallback = gameData.taskData["Beggar"]
    for (const [categoryName, names] of Object.entries(jobCategories)) {
        if (isRegionalCategory(categoryName)) continue
        for (const name of names) {
            const job = gameData.taskData[name]
            const req = gameData.requirements[name]
            if (job && (!req || req.isCompleted())) {
                if (!fallback || job.getIncome() >= fallback.getIncome()) {
                    fallback = job
                }
                if (!checkTaskSkipped(job) && (!best || job.getIncome() >= best.getIncome())) {
                    best = job
                }
            }
        }
    }
    return best || fallback
}

function getBestNormalSkill() {
    let best = null
    for (const [categoryName, names] of Object.entries(skillCategories)) {
        if (isRegionalCategory(categoryName)) continue
        for (const name of names) {
            const skill = gameData.taskData[name]
            const req = gameData.requirements[name]
            if (!skill || (req && !req.isCompleted())) continue
            if (document.getElementById("row " + skill.name) && checkSkillSkipped(skill)) continue
            if (!best || skill.level < best.level) best = skill
        }
    }
    return best || gameData.taskData["Concentration"]
}

function enforceRegionalTaskConstraints(notify = false) {
    let changed = false
    if (isRegionalTask(gameData.currentJob?.name) && !isTaskTrainable(gameData.currentJob.name)) {
        const previousName = getCultivationName(gameData.currentJob.name)
        const replacement = getBestNormalJob()
        gameData.currentJob = replacement
        changed = true
        if (notify) {
            const msg = `Left region: replaced ${previousName} with ${getCultivationName(replacement.name)}.`
            addStoryEntry(msg)
            showToast(msg)
        }
    }
    if (isRegionalTask(gameData.currentSkill?.name) && !isTaskTrainable(gameData.currentSkill.name)) {
        const previousName = getCultivationName(gameData.currentSkill.name)
        const replacement = getBestNormalSkill()
        gameData.currentSkill = replacement
        changed = true
        if (notify) {
            const msg = `Left region: replaced ${previousName} with ${getCultivationName(replacement.name)} (regional passive stays active).`
            addStoryEntry(msg)
            showToast(msg)
        }
    }
    if (changed) setSkillWithLowestMaxXp()
    return changed
}

function setTask(taskName) {
    var task = gameData.taskData[taskName]
    if (!task) return
    if (isRegionalTask(taskName)) {
        const cityName = getCityName(getTaskRequiredCityId(taskName))
        const actionWord = task instanceof Job ? "work as" : "train"
        const missingParts = getRequirementParts(taskName, true)
        if (!isTaskInRequiredCity(taskName)) {
            const reqSuffix = missingParts.length ? ` (Requires: ${missingParts.join(", ")})` : ""
            if (typeof window.playUiSfx === "function") window.playUiSfx("error")
            showToast(`Must go to ${cityName} to ${actionWord} ${getCultivationName(taskName)}.${reqSuffix}`, true)
            return
        }
        const requirement = gameData.requirements[taskName]
        if (requirement && !requirement.isCompleted()) {
            const reqDetails = missingParts.length ? missingParts.join(", ") : "prerequisites"
            if (typeof window.playUiSfx === "function") window.playUiSfx("error")
            showToast(`Locked in ${cityName}: requires ${reqDetails}.`, true)
            return
        }
    }
    task instanceof Job ? gameData.currentJob = task : gameData.currentSkill = task
    if (typeof window.playUiSfx === "function") window.playUiSfx("task-select")
    addStoryEntry(`You began ${task instanceof Job ? "working as" : "practising"} ${getCultivationName(taskName)}.`)
}

function setProperty(propertyName) {
    var property = gameData.itemData[propertyName]
    gameData.currentProperty = property
    if (typeof window.playUiSfx === "function") window.playUiSfx("equip")
    addStoryEntry(`You equipped ${getCultivationName(propertyName)}.`)
}

function setMisc(miscName) {
    var misc = gameData.itemData[miscName]
    let equippedNow = false
    if (gameData.currentMisc.includes(misc)) {
        for (i = 0; i < gameData.currentMisc.length; i++) {
            if (gameData.currentMisc[i] == misc) {
                gameData.currentMisc.splice(i, 1)
            }
        }
    } else {
        gameData.currentMisc.push(misc)
        equippedNow = true
    }
    if (typeof window.playUiSfx === "function") window.playUiSfx(equippedNow ? "equip" : "unequip")
    addStoryEntry(`${equippedNow ? "Equipped" : "Unequipped"} ${getCultivationName(miscName)}.`)
}

function getAttributes() {
    if (statMemoScopeDepth > 0 && statCacheAttributes) return statCacheAttributes
    const t = getEquippedTotals()
    const legacyHuntBonus = Math.pow(1.08, gameData.rebirthUpgrades?.hunt || 0)
    const f = getFoundationEffects()
    const barkStrength = gameData.taskData["Ancient Bark Body"]?.getEffect() || 1
    const upperStrength = gameData.taskData["Upper-Realm Longevity"]?.getEffect() || 1
    const verdantVitality = gameData.taskData["Verdant Vitality Sutra"]?.getEffect() || 1
    const mirageUnits = typeof getDiminishingBonusUnits === "function"
        ? getDiminishingBonusUnits(gameData.taskData["Gale-Step Mirage"]?.level || 0)
        : (gameData.taskData["Gale-Step Mirage"]?.level || 0)
    const mirageDodge = mirageUnits * 0.003
    const tStr = Number.isFinite(gameData.tricksterStrengthBonus) ? gameData.tricksterStrengthBonus : 0
    const tVit = Number.isFinite(gameData.tricksterVitalityBonus) ? gameData.tricksterVitalityBonus : 0
    const tDodge = Number.isFinite(gameData.tricksterDodgeBonus) ? gameData.tricksterDodgeBonus : 0
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const cBon = gameData.consumableBonuses || {}
    const lin = typeof window.getLineageBonuses === "function" ? window.getLineageBonuses() : null
    const resMult = 1 + (f.resonance?.tamperingStatPct || 0) + (f.resonance?.refinementStatPct || 0)
    const immortalStatMult = getImmortalAscensionStatMultiplier()
    const strength = (10 + (gameData.taskData["Strength"]?.level || 0) + t.strength
        + f.skinStrength + f.fleshStrength + f.boneStrength + tStr + (cBon.strength || 0))
        * (1 + f.marrowStrPct) * resMult
        * legacyHuntBonus * barkStrength * upperStrength * (1 + (sectP ? sectP.strMult || 0 : 0)) * (1 + (lin ? lin.strMult || 0 : 0)) * immortalStatMult
    const vitality = (10 + (gameData.taskData["Meditation"]?.level || 0) + t.vitality
        + f.boneVitality + tVit + (cBon.vitality || 0))
        * (1 + f.organsVitalityPct) * (1 + f.marrowVitPct) * resMult * verdantVitality * (1 + (sectP ? sectP.vitMult || 0 : 0)) * (1 + (lin ? lin.vitMult || 0 : 0)) * immortalStatMult
    const dodge = Math.min(0.65, 0.02 + (gameData.taskData["Battle tactics"]?.level || 0) * 0.001 + t.dodge + f.sinewDodge + mirageDodge + tDodge + (cBon.dodge || 0) + (sectP ? sectP.dodgeAdd || 0 : 0) + (lin ? lin.dodgeAdd || 0 : 0))
    const maxHealth = Math.round((100 + vitality * 20) * (1 + f.heartMaxHpPct) * (1 + (sectP ? sectP.hpMult || 0 : 0)) * (1 + (lin ? lin.hpMult || 0 : 0)))
    const attrs = {strength, vitality, dodge, maxHealth, hpRegenBonus: f.fleshHpRegen, damageMitigation: f.totalDamageMitigation, lifesteal: f.totalLifesteal}
    if (statMemoScopeDepth > 0) statCacheAttributes = attrs
    return attrs
}

function isEnemyUnlocked(enemy) {
    const attributes = getAttributes()
    return (gameData.realmIndex > enemy.realm
        || (gameData.realmIndex === enemy.realm && gameData.stage >= enemy.stage))
        && attributes.strength >= enemy.strengthRequired
}

function isHuntingUnlocked() {
    return isEnemyUnlocked(enemyData[0])
}

function getCityQiMultiplier(city, year = daysToYears(gameData.days)) {
    if (!city) return 1
    const variation = Math.sin((year + city.richnessOffset) * 0.63) * 0.14
        + Math.sin((year + city.richnessOffset) * 0.17) * 0.09
    return Math.max(0.7, Math.min(1.3, city.baseQiRichness + variation))
}

function getEnemyDefeatCount(enemyName) {
    return gameData.enemyDefeats?.[enemyName] || 0
}

function getCityLowestEnemy(city) {
    if (!city?.enemies?.length) return null
    const enemies = city.enemies
        .map(name => enemyData.find(enemy => enemy.name === name))
        .filter(Boolean)
    if (!enemies.length) return null
    return enemies.reduce((lowest, candidate) => {
        if (candidate.realm !== lowest.realm) return candidate.realm < lowest.realm ? candidate : lowest
        if (candidate.stage !== lowest.stage) return candidate.stage < lowest.stage ? candidate : lowest
        return candidate.strengthRequired < lowest.strengthRequired ? candidate : lowest
    })
}

function getCityUnlockRequirements(city) {
    const index = worldCityData.indexOf(city)
    if (index <= 0) return []
    const requirements = []
    if (city.prevCityId) {
        const prevMeta = Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META.find(p => p.id === city.prevCityId) : null
        const prevCity = worldCityData.find(c => c.id === city.prevCityId)
        const prevName = prevMeta?.name || prevCity?.name || city.prevCityId
        const prevMet = prevMeta && typeof window.isProvinceUnlocked === "function"
            ? window.isProvinceUnlocked(prevMeta)
            : (prevCity ? isCityUnlocked(prevCity) : true)
        requirements.push({
            label: `Unlock ${prevName} first`,
            met: Boolean(prevMet),
        })
    }
    if (Number.isFinite(city.requiredMissionNum)) {
        const reqDone = typeof window.MAIN_QUEST?.isMissionCompleted === "function"
            ? window.MAIN_QUEST.isMissionCompleted(city.requiredMissionNum)
            : false
        const mTitle = typeof window.MAIN_QUEST?.getMissionTitle === "function"
            ? window.MAIN_QUEST.getMissionTitle(city.requiredMissionNum)
            : `Quest ${city.requiredMissionNum}`
        requirements.push({
            label: `Main Quest: Complete "${mTitle}"`,
            met: Boolean(reqDone),
        })
    }
    return requirements
}

function isCityUnlocked(city) {
    const index = worldCityData.indexOf(city)
    if (index === 0) return true
    if (index < 0) return false
    return getCityUnlockRequirements(city).every(req => req.met)
}

function updateHuntVisibility() {
    const unlocked = isHuntingUnlocked()
    const automationUnlocked = !document.getElementById("settingsAutomation").classList.contains("hidden")
    document.getElementById("automationSettingsPanel").classList.toggle("hidden", !unlocked && !automationUnlocked)
    if (lastHuntingUnlocked === false && unlocked) {
        showToast("Hunting is available! Check each beast's requirements on the map.")
    }
    lastHuntingUnlocked = unlocked
}

function addInventoryItem(itemDefinition, fromHunt = false) {
    if (fromHunt && gameData.autoSellDuplicates
        && gameData.inventory.some(item => item.name === itemDefinition.name)) {
        const sellPrice = getSellPrice(itemDefinition)
        gameData.coins += sellPrice
        addLifetimeCoins(sellPrice)
        return {name: itemDefinition.name, sold: true, sellPrice}
    }
    const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: itemDefinition.name,
        description: itemDefinition.description,
        tier: itemDefinition.tier,
        sellPrice: itemDefinition.sellPrice,
        stats: getItemStatObject(itemDefinition),
        equipped: false,
    }
    if (itemDefinition.procRef) item.procRef = itemDefinition.procRef
    gameData.inventory.push(item)
    return {...item, sold: false}
}

function findRelicDefinition(refOrNameOrObj) {
    if (typeof window.resolveRelicItem === "function") {
        const resolved = window.resolveRelicItem(refOrNameOrObj)
        if (resolved) return resolved
    }
    const key = typeof refOrNameOrObj === "object" && refOrNameOrObj !== null
        ? (refOrNameOrObj.forged?.baseName || refOrNameOrObj.name)
        : refOrNameOrObj
    return huntItemData.find(entry => entry.name === key) || null
}

function getSellPrice(item) {
    const basePrice = item.sellPrice || findRelicDefinition(item)?.sellPrice || 1
    return Math.max(1, Math.floor(basePrice * spiritStoneEarningsMultiplier))
}

function selectHuntEnemy(enemyName) {
    if (gameData.travelDestination) return
    if (gameData.selectedEnemy === enemyName) {
        gameData.selectedEnemy = null
        activeHuntStartedAt = 0
        huntPausedAt = null
    } else {
        const enemy = enemyData.find(candidate => candidate.name === enemyName)
        const city = worldCityData.find(candidate => candidate.id === gameData.currentCity)
        const curProv = Array.isArray(window.PROVINCE_META)
            ? window.PROVINCE_META.find(p => p.id === gameData.currentProvinceId)
            : null
        const allowedEnemies = curProv && !curProv.core
            ? (curProv.enemies || [])
            : (city?.enemies || [])
        if (!enemy || !allowedEnemies.includes(enemy.name) || !isEnemyUnlocked(enemy) || gameData.playerHp <= 0) return
        gameData.selectedEnemy = enemyName
        activeHuntStartedAt = Date.now()
        huntPausedAt = null
    }
    renderHunting()
    updateUI()
    ensureHuntProgressLoop()
}

function resolveHuntBattle(enemy) {
    const stats = getAttributes()
    let enemyHealth = enemy.hp
    let playerHealth = Math.min(gameData.playerHp, stats.maxHealth)
    const startingPlayerHealth = playerHealth
    let rounds = 0
    while (enemyHealth > 0 && playerHealth > 0 && rounds < 500) {
        rounds += 1
        const damage = Math.max(1, Math.round(stats.strength * (1.25 + Math.random() * 0.5)))
        enemyHealth -= damage
        if (enemyHealth > 0 && Math.random() >= stats.dodge) {
            playerHealth -= Math.max(1, Math.round(enemy.damage * (0.8 + Math.random() * 0.4)))
        }
    }
    gameData.huntCount += 1
    gameData.playerHp = Math.max(0, Math.min(stats.maxHealth, playerHealth))
    const victorious = enemyHealth <= 0 && gameData.playerHp > 0
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    let addedItemToInventory = false
    let matsDropped = false
    if (victorious) {
        const stones = Math.max(1, Math.round(
            enemy.reward * (1 + gameData.realmIndex * 0.2)
            * spiritStoneEarningsMultiplier
            * getMajorEventMultiplier("huntRewardMultiplier")
            * (1 + (sectP ? sectP.huntRewardMult || 0 : 0)),
        ))
        gameData.coins += stones
        addLifetimeCoins(stones)
        if (!gameData.enemyDefeats) gameData.enemyDefeats = {}
        gameData.enemyDefeats[enemy.name] = (gameData.enemyDefeats[enemy.name] || 0) + 1
        if (enemy.isSouthern) {
            gameData.southernHuntWins = Math.max(0, Math.floor(Number(gameData.southernHuntWins) || 0)) + 1
        }
        awardCityProgress()
        const matIds = Array.isArray(enemy.materialDrops) && enemy.materialDrops.length
            ? enemy.materialDrops.slice(0, 2)
            : []
        const matPool = matIds.map(id => typeof window.getMaterialById === "function" ? window.getMaterialById(id) : null).filter(Boolean)
        if (!matPool.length && typeof window.getEnemyMaterial === "function") {
            const fallback = window.getEnemyMaterial(enemy.name)
            if (fallback) matPool.push(fallback)
        }
        const linDrop = typeof window.getLineageBonuses === "function" ? (window.getLineageBonuses().dropLuck || 0) : 0
        const dropMult = 1 + Math.max(0, linDrop)
        const droppedMats = []
        matPool.forEach((mat, idx) => {
            const baseChance = idx === 0 ? (mat.dropChance || 0.72) : Math.min(0.45, (mat.dropChance || 0.6) * 0.55)
            const chance = Math.min(0.98, baseChance * dropMult)
            if (typeof window.addMaterial === "function" && Math.random() < chance) {
                window.addMaterial(mat.id, 1)
                droppedMats.push(mat.name)
            }
        })
        matsDropped = droppedMats.length > 0
        const matText = matsDropped ? ` Dropped ${droppedMats.join(", ")}.` : ""
        if (typeof window.recordQuestProgress === "function") window.recordQuestProgress("hunt", 1, enemy.name)
        const candidates = (enemy.drops || []).map(dropName => findRelicDefinition(dropName)).filter(Boolean)
        const droppedItem = candidates[Math.floor(Math.random() * candidates.length)]
        const itemDropChance = droppedItem ? Math.min(0.95, droppedItem.dropChance * dropMult) : 0
        const reward = droppedItem && Math.random() < itemDropChance
            ? addInventoryItem(droppedItem, true)
            : null
        addedItemToInventory = Boolean(reward && !reward.sold)
        let rewardText = ""
        if (reward?.sold) rewardText = ` Duplicate ${reward.name} auto-sold for ${format(reward.sellPrice)} stones.`
        else if (reward) rewardText = ` Found ${reward.name} (${formatItemStats(reward.stats)}).`
        addBattleEntry({
            result: "victory",
            year: daysToYears(gameData.days),
            enemy: enemy.name,
            message: `Victory against ${enemy.name} in ${rounds} rounds. Gained ${format(stones)} spirit stones, took ${format(startingPlayerHealth - gameData.playerHp)} damage, and have ${format(gameData.playerHp)} HP remaining.${rewardText}${matText}`,
            item: addedItemToInventory ? reward.name : null,
        })
    } else {
        const recMs = Math.max(3000, Math.round(huntRecoveryDurationMs * (1 - (sectP ? sectP.recoveryMult || 0 : 0))))
        gameData.playerHp = 0
        gameData.recoveryUntil = Date.now() + recMs
        gameData.selectedEnemy = null
        activeHuntStartedAt = 0
        huntPausedAt = null
        addBattleEntry({
            result: "defeat",
            year: daysToYears(gameData.days),
            enemy: enemy.name,
            message: `Defeat against ${enemy.name} after ${rounds} rounds. You lost your remaining ${format(startingPlayerHealth)} HP. Automatic revival begins and restores you in ${Math.ceil(recMs / 1000)} seconds.`,
            item: null,
        })
    }
    renderHunting()
    if (addedItemToInventory) {
        renderInventory()
    } else if (matsDropped) {
        if (activeTabId === "inventory" && activeMiscSubTab === "materials" && typeof window.renderInventoryMaterials === "function") {
            window.renderInventoryMaterials()
        } else {
            inventoryMaterialsDirty = true
        }
    }
    updateUI()
    ensureHuntProgressLoop()
}

let cachedHuntLabelEl = null
let cachedRevivalStatusEl = null
let cachedHuntFillEls = []
let huntProgressCacheDirty = true
let huntProgressRafId = null

function refreshHuntProgressCacheIfNeeded() {
    if (!huntProgressCacheDirty && cachedHuntLabelEl && cachedHuntLabelEl.isConnected && cachedRevivalStatusEl && cachedRevivalStatusEl.isConnected) {
        let allConnected = true
        for (let i = 0; i < cachedHuntFillEls.length; i++) {
            if (!cachedHuntFillEls[i] || !cachedHuntFillEls[i].isConnected) {
                allConnected = false
                break
            }
        }
        if (allConnected) return
    }
    cachedHuntLabelEl = document.getElementById("cityProgressLabel")
    cachedRevivalStatusEl = document.getElementById("revivalStatus")
    cachedHuntFillEls = Array.from(document.querySelectorAll("[data-hunt-progress-fill]"))
    huntProgressCacheDirty = false
}

function invalidateHuntProgressCache() {
    huntProgressCacheDirty = true
    ensureHuntProgressLoop()
}
window.invalidateHuntProgressCache = invalidateHuntProgressCache

function shouldRunHuntProgressLoop() {
    if (!gameData) return false
    if (gameData.playerHp <= 0) return true
    if (gameData.selectedEnemy && !gameData.travelDestination) return true
    return false
}

function ensureHuntProgressLoop() {
    if (shouldRunHuntProgressLoop()) {
        if (huntProgressRafId === null) {
            huntProgressRafId = window.requestAnimationFrame(animateHuntProgress)
        }
    }
}

function updateHuntTimer() {
    if (performance.now() - lastHuntUiUpdate < 100) return
    lastHuntUiUpdate = performance.now()
    if (gameData.travelDestination) return
    const selected = enemyData.find(enemy => enemy.name === gameData.selectedEnemy)
    const targetUnlocked = selected && isEnemyUnlocked(selected)
    if (!selected || !targetUnlocked || gameData.playerHp <= 0) {
        if (selected && (!targetUnlocked || gameData.playerHp <= 0)) gameData.selectedEnemy = null
        activeHuntStartedAt = 0
        huntPausedAt = null
        updateHuntProgressLabel(null)
        return
    }
    if (!activeHuntStartedAt) activeHuntStartedAt = Date.now()
    if (isEffectivelyPaused()) {
        if (huntPausedAt === null) huntPausedAt = Date.now()
        updateHuntProgressLabel(selected)
        return
    }
    if (huntPausedAt !== null) {
        activeHuntStartedAt += Date.now() - huntPausedAt
        huntPausedAt = null
    }
    const elapsed = (Date.now() - activeHuntStartedAt) / 1000
    updateHuntProgressLabel(selected, elapsed)
    const remaining = Math.max(0, selected.durationSec - elapsed)
    if (remaining <= 0) {
        activeHuntStartedAt = 0
        resolveHuntBattle(selected)
        if (gameData.selectedEnemy) activeHuntStartedAt = Date.now()
    }
}

function animateHuntProgress() {
    huntProgressRafId = null
    updateHuntRecovery()
    updateHuntTimer()
    if (shouldRunHuntProgressLoop()) {
        huntProgressRafId = window.requestAnimationFrame(animateHuntProgress)
    } else {
        updateHuntProgressLabel(null)
    }
}

function updateHuntRecovery() {
    refreshHuntProgressCacheIfNeeded()
    const status = cachedRevivalStatusEl
    if (!status) return
    if (gameData.playerHp > 0) {
        if (!status.classList.contains("hidden")) status.classList.add("hidden")
        if (status.textContent !== "") status.textContent = ""
        return
    }
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const recMs = Math.max(3000, Math.round(huntRecoveryDurationMs * (1 - (sectP ? sectP.recoveryMult || 0 : 0))))
    if (!gameData.recoveryUntil) gameData.recoveryUntil = Date.now() + recMs
    const remaining = gameData.recoveryUntil - Date.now()
    if (remaining <= 0) {
        recoverFromHunt()
        return
    }
    const nextText = `Reviving... ${Math.ceil(remaining / 1000)}s`
    if (status.textContent !== nextText) status.textContent = nextText
    if (status.classList.contains("hidden")) status.classList.remove("hidden")
}

function getActiveHuntProgressPct() {
    if (!gameData.selectedEnemy || !activeHuntStartedAt) return 0
    const enemy = enemyData.find(e => e.name === gameData.selectedEnemy)
    if (!enemy || !enemy.durationSec) return 0
    const effectiveNow = isEffectivelyPaused() && huntPausedAt !== null ? huntPausedAt : Date.now()
    const fightElapsed = Math.max(0, (effectiveNow - activeHuntStartedAt) / 1000)
    return Math.min(100, Math.max(0, (fightElapsed / enemy.durationSec) * 100))
}
window.getActiveHuntProgressPct = getActiveHuntProgressPct

function updateHuntProgressLabel(enemy, elapsed) {
    refreshHuntProgressCacheIfNeeded()
    const label = cachedHuntLabelEl
    const fills = cachedHuntFillEls
    if (!enemy || !activeHuntStartedAt) {
        if (label) {
            if (label.textContent !== "0/100%") label.textContent = "0/100%"
            if (label.title !== "") label.title = ""
        }
        for (let i = 0; i < fills.length; i++) {
            setScaleXDirty(fills[i], 0)
        }
        return
    }
    const effectiveNow = isEffectivelyPaused() && huntPausedAt !== null ? huntPausedAt : Date.now()
    const fightElapsed = elapsed ?? Math.max(0, (effectiveNow - activeHuntStartedAt) / 1000)
    const exactPct = Math.min(100, Math.max(0, (fightElapsed / enemy.durationSec) * 100))
    const progress = Math.min(100, Math.max(1, Math.ceil(exactPct)))
    const nextText = `${progress}/100%`
    const nextTitle = isEffectivelyPaused() ? "Hunt progress is paused with the game." : ""
    if (label) {
        if (label.textContent !== nextText) label.textContent = nextText
        if (label.title !== nextTitle) label.title = nextTitle
    }
    const ratio = exactPct / 100
    for (let i = 0; i < fills.length; i++) {
        setScaleXDirty(fills[i], ratio)
    }
}

function recoverFromHunt() {
    gameData.playerHp = getAttributes().maxHealth
    gameData.recoveryUntil = 0
    refreshHuntProgressCacheIfNeeded()
    const status = cachedRevivalStatusEl
    if (status) {
        status.classList.add("hidden")
        status.textContent = ""
    }
    gameData.selectedEnemy = null
    activeHuntStartedAt = 0
    huntPausedAt = null
    renderHunting()
    updateUI()
    updateHuntProgressLabel(null)
}

function buyMarketOffer(offerId) {
    const offerIndex = gameData.marketOffers.findIndex(offer => offer.id === offerId)
    if (offerIndex < 0) return
    const offer = gameData.marketOffers[offerIndex]
    if (offer.purchased) return
    const item = findRelicDefinition(offer.procRef || offer.itemName)
    if (!item || gameData.coins < item.marketPrice) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        return
    }
    gameData.coins -= item.marketPrice
    addInventoryItem(item)
    offer.purchased = true
    if (typeof window.playUiSfx === "function") window.playUiSfx("buy")
    addStoryEntry(`Purchased ${item.name} from the rotating market for ${format(item.marketPrice)} spirit stones.`)
    renderInventory()
    renderMarketItems()
    updateUI()
}

function initializeMarket() {
    const currentOffers = gameData.marketRefreshAt > Date.now()
        ? gameData.marketOffers.slice(0, maxMarketOffers)
        : []
    if (currentOffers.length === maxMarketOffers) return
    const excludeNames = new Set([
        ...gameData.marketOffers.map(offer => offer.itemName),
        ...currentOffers.map(offer => offer.itemName),
    ])
    const additionalOffers = []
    const needed = maxMarketOffers - currentOffers.length
    for (let i = 0; i < needed; i++) {
        let picked = null
        if (typeof window.rollRandomRelic === "function") {
            picked = window.rollRandomRelic({ source: "general", excludeNames, staticChance: 0.06 })
        } else {
            const fallbackPool = huntItemData.filter(it => !it.eventExclusive && !excludeNames.has(it.name))
            picked = fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
        }
        if (!picked) continue
        excludeNames.add(picked.name)
        additionalOffers.push({
            id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2)}`,
            itemName: picked.name,
            procRef: picked.procRef || null,
            purchased: false,
        })
    }
    gameData.marketOffers = currentOffers.concat(additionalOffers)
    if (!currentOffers.length) gameData.marketRefreshAt = Date.now() + marketRefreshInterval
    renderMarketItems()
}

function updateMarketCountdown() {
    if (Date.now() >= gameData.marketRefreshAt) {
        initializeMarket()
        saveGameData()
    }
    if (performance.now() - lastMarketUiUpdate < 1000) return
    lastMarketUiUpdate = performance.now()
    const remaining = Math.max(0, gameData.marketRefreshAt - Date.now())
    const minutes = Math.floor(remaining / 60000)
    const seconds = Math.floor((remaining % 60000) / 1000)
    document.getElementById("marketCountdown").textContent =
        `New offers in ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

function renderMarketItems(force = false) {
    if (!force && activeTabId !== "shop") {
        marketRenderDirty = true
        return
    }
    const list = document.getElementById("marketItemList")
    if (!list) return
    marketRenderDirty = false
    list.replaceChildren()
    const unaffordableLabel = isMobileViewport() ? "Not enough SS" : "Not enough spirit stones"
    const frag = document.createDocumentFragment()
    gameData.marketOffers.forEach(offer => {
        const item = findRelicDefinition(offer.procRef || offer.itemName)
        if (!item) return
        const tierLower = (item.tier || "common").toLowerCase()
        const card = document.createElement("article")
        card.className = `market-item-card inventory-card tier-${tierLower}`

        const header = document.createElement("div")
        header.className = "inventory-card-header market-card-header"

        const title = document.createElement("h3")
        title.className = "inventory-card-title"
        title.textContent = item.name
        title.title = item.name

        const headerMeta = document.createElement("div")
        headerMeta.className = "inventory-card-header-meta"

        const tier = document.createElement("span")
        tier.className = "item-tier inventory-card-tier"
        tier.textContent = item.tier || ""
        headerMeta.appendChild(tier)
        header.append(title, headerMeta)

        const body = document.createElement("div")
        body.className = "inventory-card-body market-card-body"

        const iconCol = document.createElement("div")
        iconCol.className = "inventory-card-icon-col market-card-icon-col"
        const iconBox = document.createElement("div")
        iconBox.className = `inventory-card-icon-box market-item-icon tier-${tierLower}`
        iconBox.setAttribute("aria-hidden", "true")
        if (typeof window.createUniqueItemIconElement === "function") {
            const svgEl = window.createUniqueItemIconElement(item.name, item.tier)
            if (svgEl) iconBox.replaceChildren(svgEl)
        } else if (typeof window.getUniqueItemIconSvg === "function") {
            iconBox.innerHTML = window.getUniqueItemIconSvg(item.name, item.tier)
        } else if (typeof window.getEncounterRelicIconSvg === "function") {
            iconBox.innerHTML = window.getEncounterRelicIconSvg(item.name, item.tier)
        }
        iconCol.appendChild(iconBox)

        const infoCol = document.createElement("div")
        infoCol.className = "inventory-card-info-col market-card-info-col"
        const description = document.createElement("p")
        description.className = "inventory-card-description market-item-description"
        description.textContent = item.description || ""

        const effectsContainer = document.createElement("div")
        effectsContainer.className = "inventory-card-effects market-card-effects"
        const effectsList = getItemEffectsList(getItemStatObject(item))
        effectsList.forEach(eff => {
            const tag = document.createElement("span")
            tag.className = `effect-tag effect-${eff.type}`
            tag.textContent = eff.label
            tag.title = eff.full
            effectsContainer.appendChild(tag)
        })

        infoCol.append(description, effectsContainer)
        body.append(iconCol, infoCol)

        const detailsButton = document.createElement("button")
        detailsButton.className = "w3-button market-item-details-button"
        detailsButton.type = "button"
        detailsButton.textContent = "Details"
        detailsButton.setAttribute("aria-label", `View details for ${item.name}`)
        detailsButton.onclick = () => openMarketItemDetails(item.name, offer.procRef)

        const actions = document.createElement("div")
        actions.className = "market-item-actions"
        if (offer.purchased) {
            const bought = document.createElement("div")
            bought.className = "market-item-status bought"
            bought.textContent = "Bought"
            actions.append(detailsButton, bought)
            card.append(header, body, actions)
            frag.appendChild(card)
            return
        }

        const button = document.createElement("button")
        button.className = "w3-button"
        button.type = "button"
        button.dataset.marketLabel = `Buy · ${format(item.marketPrice)} stones`
        button.textContent = button.dataset.marketLabel
        button.dataset.marketPrice = item.marketPrice
        button.onclick = () => buyMarketOffer(offer.id)
        if (gameData.coins < item.marketPrice) {
            button.disabled = true
            button.textContent = unaffordableLabel
            button.classList.add("market-unaffordable")
        }
        actions.append(detailsButton, button)
        card.append(header, body, actions)
        frag.appendChild(card)
    })
    list.appendChild(frag)
}

function openMarketItemDetails(itemName, procRef = null) {
    const item = findRelicDefinition(procRef || itemName)
    if (!item) return
    const content = document.getElementById("marketItemDetailsContent")
    content.replaceChildren()
    const tierLower = (item.tier || "common").toLowerCase()

    const header = document.createElement("div")
    header.className = `inventory-card-header market-details-header tier-${tierLower}`
    const title = document.createElement("h2")
    title.id = "marketItemDetailsTitle"
    title.className = "inventory-card-title"
    title.textContent = item.name
    const headerMeta = document.createElement("div")
    headerMeta.className = "inventory-card-header-meta"
    const tier = document.createElement("span")
    tier.className = "item-tier inventory-card-tier"
    tier.textContent = item.tier || ""
    headerMeta.appendChild(tier)
    header.append(title, headerMeta)

    const body = document.createElement("div")
    body.className = "inventory-card-body market-details-body"

    const iconCol = document.createElement("div")
    iconCol.className = "inventory-card-icon-col"
    const iconBox = document.createElement("div")
    iconBox.className = `inventory-card-icon-box market-details-icon-box tier-${tierLower}`
    iconBox.setAttribute("aria-hidden", "true")
    if (typeof window.createUniqueItemIconElement === "function") {
        const svgEl = window.createUniqueItemIconElement(item.name, item.tier)
        if (svgEl) iconBox.replaceChildren(svgEl)
    } else if (typeof window.getUniqueItemIconSvg === "function") {
        iconBox.innerHTML = window.getUniqueItemIconSvg(item.name, item.tier)
    } else if (typeof window.getEncounterRelicIconSvg === "function") {
        iconBox.innerHTML = window.getEncounterRelicIconSvg(item.name, item.tier)
    }
    iconCol.appendChild(iconBox)

    const infoCol = document.createElement("div")
    infoCol.className = "inventory-card-info-col"
    const description = document.createElement("p")
    description.className = "market-details-description"
    description.textContent = item.description || ""

    const effectsContainer = document.createElement("div")
    effectsContainer.className = "inventory-card-effects market-details-effects"
    const effectsList = getItemEffectsList(getItemStatObject(item))
    effectsList.forEach(eff => {
        const tag = document.createElement("span")
        tag.className = `effect-tag effect-${eff.type}`
        tag.textContent = eff.label
        tag.title = eff.full
        effectsContainer.appendChild(tag)
    })

    infoCol.append(description, effectsContainer)
    body.append(iconCol, infoCol)
    content.append(header, body)
    document.getElementById("marketItemDetailsDialog").showModal()
    if (typeof window.playUiSfx === "function") window.playUiSfx("details")
}

function toggleEquipItem(itemId) {
    const item = gameData.inventory.find(candidate => candidate.id === itemId)
    if (!item) return
    if (!item.equipped
        && gameData.inventory.filter(inventoryItem => inventoryItem.equipped).length >= maxEquippedItems) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        showToast(`You can equip up to ${maxEquippedItems} items. Unequip one first.`)
        return
    }
    item.equipped = !item.equipped
    invalidateStatCache()
    if (typeof window.playUiSfx === "function") window.playUiSfx(item.equipped ? "equip" : "unequip")
    addStoryEntry(`${item.equipped ? "Equipped" : "Unequipped"} ${item.name}.`)
    renderInventory()
    updateUI()
}

function formatItemStats(stats) {
    if (!stats) return ""
    const perAge = stats.flatQiPerSecPerAge || 0
    const age = daysToYears(gameData.days)
    return Object.entries(stats).map(([name, value]) => {
        if (!value) return null
        if (name === "dodge") return `${name}: +${format(Math.round(value * 100))}%`
        if (name === "maxAge") return `Max Age: +${format(value)} years`
        if (name === "xpMultiplier") return `XP multiplier: +${format(Math.round(value * 100))}%`
        if (name === "epiphany") return `Epiphany: +${format(Math.round(value * 100))}%`
        if (name === "flatQiPerSec") {
            return perAge
                ? `flat Qi/day: +${format(value + perAge * age)} (${format(value)} + ${format(perAge)}/age)`
                : `flat Qi/day: +${format(value)}`
        }
        if (name === "flatQiPerSecPerAge") {
            return stats.flatQiPerSec ? null : `flat Qi/day: +${format(perAge)}/age`
        }
        if (name === "hpRegen") {
            return `HP Regen: +${formatHpRegenPct(value)}%/150d`
        }
        return `${name}: +${format(value)}`
    }).filter(Boolean).join(", ")
}

function renderHunting(force = false) {
    if (!force && activeTabId !== "hunting") {
        huntingRenderDirty = true
        if (!lastHuntingUnlocked) updateHuntVisibility()
        return
    }
    huntingRenderDirty = false
    updateHuntVisibility()
    renderCityRoute()
    renderWorldMapMode()
    renderCityDetails(selectedWorldCityId || gameData.currentCity)
    if (typeof window.MAIN_QUEST?.updateTracker === "function") window.MAIN_QUEST.updateTracker()
    invalidateHuntProgressCache()
}

let selectedWorldCityId = null
let huntPanelOpen = false

function closeHuntPanel() {
    huntPanelOpen = false
    renderHunting()
}

function getCity(cityId) {
    return worldCityData.find(city => city.id === cityId)
}

const TELEPORT_UNLOCK_REALM_INDEX = 4 // Spirit Severing

function isImmortalRealm() {
    return Boolean(typeof gameData !== "undefined" && Array.isArray(cultivationRealms) && gameData.realmIndex >= TELEPORT_UNLOCK_REALM_INDEX)
}

const TELEPORT_DURATION_MS = 1000
let activeTeleport = null
let teleportTimer = null
let teleportArriveUntil = 0

function isTeleporting() {
    return Boolean(activeTeleport)
}

function getTeleportState() {
    if (!activeTeleport) return null
    const elapsed = Date.now() - activeTeleport.startedAt
    const remainingMs = Math.max(0, activeTeleport.durationMs - elapsed)
    return {
        ...activeTeleport,
        elapsed,
        remainingMs,
        remainingSec: remainingMs / 1000,
    }
}

function isTeleportArriving() {
    return Date.now() < teleportArriveUntil
}

function startImmortalTeleport(destId, destName) {
    if (!destId) return false
    if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) {
        showToast("Finish escorting the Supply Caravan before teleporting!", true)
        return false
    }
    if (gameData.travelDestination) {
        showToast("Already traveling on the road.", true)
        return false
    }
    if (activeTeleport) {
        showToast("Already channeling a teleportation formation.", true)
        return false
    }
    if (gameData.playerHp <= 0) {
        showToast("Recover your HP before teleporting.", true)
        return false
    }
    const originId = getCurrentTravelOriginId()
    const alreadyAtDest = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
        ? window.MAIN_QUEST.isPlayerAtProvince(destId)
        : (originId === destId)
    if (alreadyAtDest) return false
    const resolved = resolveTravelDestinationObject(destId)
    const labelName = destName || resolved?.name || "destination"

    gameData.selectedEnemy = null
    activeHuntStartedAt = 0
    huntPausedAt = null
    huntPanelOpen = false
    gameData.travelOriginId = null
    gameData.travelOriginX = null
    gameData.travelOriginY = null
    gameData.travelDestination = null
    gameData.travelDaysTotal = 0
    gameData.travelDaysRemaining = 0
    if (typeof window.MAIN_QUEST?.ensureState === "function") {
        const mq = window.MAIN_QUEST.ensureState()
        mq.travel = null
        mq.atQuestPin = false
        mq.playerProvinceId = null
    }

    const cityActionsEl = document.getElementById("cityActions")
    if (cityActionsEl) cityActionsEl.open = false
    const provOverlay = document.getElementById("provinceDetailOverlay")
    if (provOverlay) provOverlay.classList.add("hidden")
    const sectOverlay = document.getElementById("sectDetailOverlay")
    if (sectOverlay) sectOverlay.classList.add("hidden")
    if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag()
    if (resolved?.kind === "core") selectedWorldCityId = destId

    activeTeleport = {
        originId,
        destId,
        destName: labelName,
        startedAt: Date.now(),
        durationMs: TELEPORT_DURATION_MS,
    }
    if (typeof window.playUiSfx === "function") window.playUiSfx("travel")
    addStoryEntry(`Channeling spatial teleportation toward ${labelName} (0 days).`)
    showToast(`Teleporting to ${labelName} (1s · 0d)...`)

    if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
    if (typeof renderHunting === "function") renderHunting()
    if (typeof updateTravelReadout === "function") updateTravelReadout()
    updateUI()

    if (teleportTimer) clearInterval(teleportTimer)
    teleportTimer = setInterval(() => {
        if (typeof isEffectivelyPaused === "function" && isEffectivelyPaused()) {
            if (activeTeleport) activeTeleport.startedAt += 100
            return
        }
        if (!activeTeleport) {
            clearInterval(teleportTimer)
            teleportTimer = null
            return
        }
        const elapsed = Date.now() - activeTeleport.startedAt
        if (elapsed >= activeTeleport.durationMs) {
            const doneDest = activeTeleport.destId
            const doneName = activeTeleport.destName
            activeTeleport = null
            clearInterval(teleportTimer)
            teleportTimer = null
            teleportArriveUntil = Date.now() + 950
            finalizeArrival(doneDest, 0, true, doneName)
            if (typeof window.UnifiedWorldMap?.syncPlayer === "function") window.UnifiedWorldMap.syncPlayer()
            if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
            setTimeout(() => {
                if (typeof window.UnifiedWorldMap?.syncPlayer === "function") {
                    window.UnifiedWorldMap.syncPlayer()
                }
            }, 1000)
            return
        }
        if (typeof window.UnifiedWorldMap?.syncPlayer === "function") {
            window.UnifiedWorldMap.syncPlayer()
        }
        if (typeof updateTravelReadout === "function") updateTravelReadout()
    }, 100)
    return true
}

function startQuestPinTeleport(pinName, onArrive) {
    if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) {
        showToast("Finish escorting the Supply Caravan before teleporting!", true)
        return false
    }
    if (gameData.travelDestination || gameData.mainQuest?.travel) {
        showToast("Already traveling on the road.", true)
        return false
    }
    if (activeTeleport) {
        showToast("Already channeling a teleportation formation.", true)
        return false
    }
    if (gameData.playerHp <= 0) {
        showToast("Recover your HP before teleporting.", true)
        return false
    }
    const cityActionsEl = document.getElementById("cityActions")
    if (cityActionsEl) cityActionsEl.open = false
    const provOverlay = document.getElementById("provinceDetailOverlay")
    if (provOverlay) provOverlay.classList.add("hidden")
    const sectOverlay = document.getElementById("sectDetailOverlay")
    if (sectOverlay) sectOverlay.classList.add("hidden")
    if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag()
    const labelName = pinName || "Quest Pin"
    activeTeleport = {
        isQuestPin: true,
        originId: getCurrentTravelOriginId(),
        destId: "__quest_pin__",
        destName: labelName,
        startedAt: Date.now(),
        durationMs: TELEPORT_DURATION_MS,
    }
    if (typeof window.playUiSfx === "function") window.playUiSfx("travel")
    addStoryEntry(`Channeling spatial teleportation toward ${labelName} (0 days).`)
    showToast(`Teleporting to ${labelName} (1s · 0d)...`)

    if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
    if (typeof updateTravelReadout === "function") updateTravelReadout()
    updateUI()

    if (teleportTimer) clearInterval(teleportTimer)
    teleportTimer = setInterval(() => {
        if (typeof isEffectivelyPaused === "function" && isEffectivelyPaused()) {
            if (activeTeleport) activeTeleport.startedAt += 100
            return
        }
        if (!activeTeleport) {
            clearInterval(teleportTimer)
            teleportTimer = null
            return
        }
        const elapsed = Date.now() - activeTeleport.startedAt
        if (elapsed >= activeTeleport.durationMs) {
            activeTeleport = null
            clearInterval(teleportTimer)
            teleportTimer = null
            teleportArriveUntil = Date.now() + 950
            if (typeof onArrive === "function") onArrive()
            if (typeof window.UnifiedWorldMap?.syncPlayer === "function") window.UnifiedWorldMap.syncPlayer()
            if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
            setTimeout(() => {
                if (typeof window.UnifiedWorldMap?.syncPlayer === "function") {
                    window.UnifiedWorldMap.syncPlayer()
                }
            }, 1000)
            return
        }
        if (typeof window.UnifiedWorldMap?.syncPlayer === "function") {
            window.UnifiedWorldMap.syncPlayer()
        }
        if (typeof updateTravelReadout === "function") updateTravelReadout()
    }, 100)
    return true
}

window.isImmortalRealm = isImmortalRealm
window.isTeleporting = isTeleporting
window.getTeleportState = getTeleportState
window.isTeleportArriving = isTeleportArriving
window.startImmortalTeleport = startImmortalTeleport
window.startQuestPinTeleport = startQuestPinTeleport

function getTravelDays(fromCity, toCity) {
    if (isImmortalRealm()) return 0
    const fromId = typeof fromCity === "string" ? fromCity : fromCity?.id
    const toId = typeof toCity === "string" ? toCity : toCity?.id
    if (fromId && toId && fromId === toId) return 0
    if (typeof window.getDynamicTravelDays === "function" && fromId && toId) {
        return window.getDynamicTravelDays(fromId, toId)
    }
    if (!fromCity || !toCity) return 38
    const fx = fromCity.mapX ?? fromCity.x ?? 50
    const fy = fromCity.mapY ?? fromCity.y ?? 50
    const tx = toCity.mapX ?? toCity.x ?? 50
    const ty = toCity.mapY ?? toCity.y ?? 50
    const fromSouth = fromCity.continent === "south"
    const toSouth = toCity.continent === "south"
    const isCross = fromSouth !== toSouth
    const dx = (((tx - fx) / 100) * 2200)
    const dy = (((ty - fy) / 100) * 2400)
    const distance = Math.hypot(dx, dy)
    if (isCross) {
        const norm = Math.max(0, Math.min(1, (distance - 620) / (2050 - 620)))
        return Math.round(Math.max(350, Math.min(650, Math.round(350 + norm * 300))) * 0.5)
    }
    const norm = Math.max(0, Math.min(1, (distance - 190) / (1530 - 190)))
    return Math.round(Math.max(75, Math.min(300, Math.round(75 + norm * 225))) * 0.5)
}

function getCityName(cityId) {
    return getCity(cityId)?.name || "unknown destination"
}

function getCityProgress(city) {
    return Math.min(3, Math.max(0, gameData.cityProgress[city.id] || 0))
}

function awardCityProgress() {
    const city = getCity(gameData.currentCity)
    if (!city) return
    const progress = getCityProgress(city)
    if (progress >= 3) return
    gameData.cityProgress[city.id] = progress + 1
    if (progress + 1 === 3) {
        addStoryEntry(`You charted the hunting grounds around ${city.name}. The next route is revealed.`)
        showToast(`Exploration complete: ${city.name}.`)
    }
}

function renderCityRoute() {
    if (typeof window.renderProvincePins === "function") {
        window.renderProvincePins()
        const oldRoute = document.querySelector("#cityRoute .city-route")
        if (oldRoute) oldRoute.classList.add("hidden")
        return
    }
    const route = document.querySelector("#cityRoute .city-route")
    route.replaceChildren()
    worldCityData.forEach((city, index) => {
        const unlocked = isCityUnlocked(city)
        const current = gameData.currentCity === city.id && !gameData.travelDestination
        const selected = (selectedWorldCityId || gameData.travelDestination || gameData.currentCity) === city.id
        const node = document.createElement("button")
        node.type = "button"
        const traveling = gameData.travelDestination === city.id
        node.className = `city-node${unlocked ? " city-unlocked" : " city-locked"}${current ? " city-current" : ""}${selected ? " city-selected" : ""}${traveling ? " city-traveling" : ""}`
        node.style.left = `${city.mapX}%`
        node.style.top = `${city.mapY}%`
        node.setAttribute("aria-pressed", String(selected))
        const requirements = unlocked ? [] : getCityUnlockRequirements(city)
        const metCount = requirements.filter(req => req.met).length
        node.setAttribute("aria-label", `${city.name}, ${unlocked ? "unlocked" : "locked"}, exploration ${getCityProgress(city)} of 3`)
        const travelDays = getTravelDays(getCity(gameData.currentCity), city)
        const tpNow = isImmortalRealm()
        const teleportingHere = activeTeleport?.destId === city.id
        node.title = unlocked
            ? `${city.name} · ${current ? "Current location" : (tpNow ? "Instant teleport (0d)" : `${travelDays} travel days`)} · ${getCityProgress(city)} / 3 exploration victories`
            : `${city.name} locked · ${metCount} / ${requirements.length} requirements met`
        if (current) node.setAttribute("aria-current", "location")
        node.onclick = () => {
            selectedWorldCityId = city.id
            huntPanelOpen = false
            document.getElementById("cityActions").open = false
            const reqDialog = document.getElementById("cityReqDialog")
            if (reqDialog?.open) reqDialog.close()
            renderHunting()
        }

        const marker = document.createElement("span")
        marker.className = "city-marker"
        marker.setAttribute("aria-hidden", "true")
        const icon = document.createElement("i")
        icon.className = `fa-solid fa-${unlocked ? city.icon : "lock"}`
        marker.appendChild(icon)

        const name = document.createElement("span")
        name.className = "city-node-name"
        name.textContent = city.name
        const state = document.createElement("span")
        state.className = "city-node-state"
        if (teleportingHere) state.textContent = "Teleporting"
        else if (traveling) state.textContent = "Traveling"
        else if (current) state.textContent = "Current location"
        else if (unlocked) state.textContent = tpNow ? "Teleport · 0d" : `${travelDays} travel days`
        else {
            state.textContent = `Locked · ${metCount} / ${requirements.length}`
        }
        node.append(marker, name, state)
        route.appendChild(node)
    })
}

function resolveTravelDestinationObject(destId) {
    if (!destId) return null
    const city = getCity(destId)
    if (city) return { kind: "core", id: city.id, name: city.name, data: city }
    if (Array.isArray(window.PROVINCE_META)) {
        const prov = window.PROVINCE_META.find(p => p.id === destId)
        if (prov) return { kind: prov.core ? "core" : "side", id: prov.id, name: prov.name, data: prov }
    }
    if (Array.isArray(window.SECT_DATA)) {
        const sect = window.SECT_DATA.find(s => s.id === destId)
        if (sect) return { kind: "sect", id: sect.id, name: sect.name, data: sect }
    }
    const loc = window.UnifiedWorldMap?.getLocationById?.(destId)
    if (loc) return { kind: loc.type === "sect" ? "sect" : "side", id: loc.id, name: loc.name, data: loc }
    return null
}

function getCurrentTravelOriginId() {
    return gameData.currentProvinceId || gameData.currentCity || "mortal-village"
}

function travelToCity(cityId) {
    if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) {
        showToast("Finish escorting the Supply Caravan before traveling!", true)
        return
    }
    const city = getCity(cityId)
    if (!city || !isCityUnlocked(city) || gameData.playerHp <= 0) return
    if (isImmortalRealm()) {
        startImmortalTeleport(city.id, city.name)
        return
    }
    if (gameData.travelDestination) {
        showToast("Already traveling on the road.", true)
        return
    }
    const originId = getCurrentTravelOriginId()
    const alreadyAtCity = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
        ? window.MAIN_QUEST.isPlayerAtProvince(city.id)
        : (originId === city.id)
    if (alreadyAtCity) return
    const originObj = resolveTravelDestinationObject(originId)
    const travelDays = getTravelDays(originObj?.data || originId, city)
    gameData.selectedEnemy = null
    activeHuntStartedAt = 0
    huntPausedAt = null
    const mqPos = typeof window.MAIN_QUEST?.getPlayerCoordsOverride === "function" ? window.MAIN_QUEST.getPlayerCoordsOverride() : null
    gameData.travelOriginId = originId
    gameData.travelOriginX = (mqPos && Number.isFinite(mqPos.x)) ? mqPos.x : null
    gameData.travelOriginY = (mqPos && Number.isFinite(mqPos.y)) ? mqPos.y : null
    gameData.travelDestination = city.id
    gameData.travelDaysTotal = travelDays
    gameData.travelDaysRemaining = travelDays
    if (typeof window.MAIN_QUEST?.ensureState === "function") {
        const mq = window.MAIN_QUEST.ensureState()
        mq.travel = null
        mq.atQuestPin = false
        mq.playerProvinceId = null
    }
    huntPanelOpen = false
    const cityActionsEl = document.getElementById("cityActions")
    if (cityActionsEl) cityActionsEl.open = false
    const provOverlay = document.getElementById("provinceDetailOverlay")
    if (provOverlay) provOverlay.classList.add("hidden")
    selectedWorldCityId = city.id
    if (typeof window.playUiSfx === "function") window.playUiSfx("travel")
    if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(true)
    addStoryEntry(`Set out from ${originObj ? originObj.name : "your camp"} toward ${city.name} (${travelDays} days journey).`)
    showToast(`Traveling to ${city.name} (${travelDays}d).`)
    renderHunting()
    if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
    if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
    updateUI()
    saveGameData()
}

function advanceTravel(gameDaysElapsed) {
    if (typeof window.MAIN_QUEST?.advanceQuestTravel === "function") {
        window.MAIN_QUEST.advanceQuestTravel(gameDaysElapsed)
    }
    if (typeof window.WANDERING_CULTIVATORS?.advanceTravel === "function") {
        window.WANDERING_CULTIVATORS.advanceTravel(gameDaysElapsed)
    }
    if (!gameData.travelDestination) return
    if (gameData.selectedEnemy !== null) {
        gameData.selectedEnemy = null
        activeHuntStartedAt = 0
        huntPausedAt = null
    }
    if (gameDaysElapsed <= 0) return
    gameData.travelDaysRemaining = Math.max(0, gameData.travelDaysRemaining - gameDaysElapsed)
    if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(true)
    if (typeof window.UnifiedWorldMap?.syncPlayer === "function") {
        window.UnifiedWorldMap.syncPlayer()
    } else if (typeof window.updateMapTravelAvatar === "function") {
        window.updateMapTravelAvatar()
    }
    if (gameData.travelDaysRemaining > 0) return

    const destId = gameData.travelDestination
    const totalDays = Math.max(0, Math.round(gameData.travelDaysTotal || 0))
    gameData.travelOriginId = null
    gameData.travelOriginX = null
    gameData.travelOriginY = null
    gameData.travelDestination = null
    gameData.travelDaysRemaining = 0
    gameData.travelDaysTotal = 0
    finalizeArrival(destId, totalDays, false)
}

function finalizeArrival(destId, totalDays = 0, viaTeleport = false, fallbackName = null) {
    const dest = resolveTravelDestinationObject(destId)
    const verb = viaTeleport ? "Teleported to" : "Arrived at"

    if (destId === "sun-wisp-lair") {
        gameData.currentProvinceId = "sun-wisp-lair"
        gameData.activeWorldMap = "mortal"
        if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(false)
        if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive")
        addStoryEntry(`You ${viaTeleport ? "teleported to" : "arrived at"} Sun Wisp Hollow. The golden gale awaits your challenge.`)
        showToast(`${verb} Sun Wisp Hollow!`)
        if (typeof window.MAIN_QUEST?.onArriveAtLocation === "function") window.MAIN_QUEST.onArriveAtLocation(destId)
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
        if (viaTeleport && typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
        if (typeof window.SOUTHERN_EXPANSION?.openSunWispDossier === "function") {
            window.SOUTHERN_EXPANSION.openSunWispDossier()
        }
        updateUI()
        saveGameData()
        return
    }

    const arrivedWorldBoss = window.WORLD_BOSSES?.getBossByLocId?.(destId)
    if (arrivedWorldBoss) {
        gameData.currentProvinceId = destId
        gameData.activeWorldMap = "mortal"
        if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(false)
        if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive")
        addStoryEntry(`You ${viaTeleport ? "teleported" : "arrived"} before ${arrivedWorldBoss.name}. Prepare your guard and challenge when ready.`)
        showToast(`${verb} ${arrivedWorldBoss.name}!`)
        if (typeof window.MAIN_QUEST?.onArriveAtLocation === "function") window.MAIN_QUEST.onArriveAtLocation(destId)
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
        if (viaTeleport && typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
        window.WORLD_BOSSES.openBossDossier(arrivedWorldBoss.id)
        updateUI()
        saveGameData()
        return
    }

    if (destId === "ashen-sanctum") {
        gameData.currentProvinceId = "ashen-sanctum"
        gameData.activeWorldMap = "sanctum"
        enforceRegionalTaskConstraints(true)
        if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(false)
        if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive")
        addStoryEntry(`You ${viaTeleport ? "teleported to" : "arrived at"} the Ashen Sovereign Sanctum (+50% Qi Richness, +50% Demonic Qi/day).`)
        showToast(`${verb} Ashen Dao Sanctum!`)
        renderHunting()
        if (typeof window.MAIN_QUEST?.onArriveAtLocation === "function") window.MAIN_QUEST.onArriveAtLocation(destId)
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
        if (viaTeleport && typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
        openBossDossier()
        updateUI()
        saveGameData()
        return
    }

    if (!dest) {
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
        if (fallbackName) showToast(`${verb} ${fallbackName}.`)
        return
    }

    gameData.activeWorldMap = "mortal"
    if (dest.kind === "core") {
        gameData.currentCity = dest.id
        gameData.currentProvinceId = dest.id
        selectedWorldCityId = dest.id
    } else if (dest.kind === "side") {
        gameData.currentProvinceId = dest.id
    } else if (dest.kind === "sect") {
        gameData.currentSectLocationId = dest.id
        gameData.currentProvinceId = dest.id
    }

    enforceRegionalTaskConstraints(true)
    if (!viaTeleport && totalDays > 0) {
        resolveTravelEncounter(dest.data)
        if (typeof window.recordQuestProgress === "function") window.recordQuestProgress("days", totalDays)
        if (typeof window.advanceHerbExpedition === "function") window.advanceHerbExpedition(totalDays)
        if (typeof window.advanceApothecaryBrew === "function") window.advanceApothecaryBrew(totalDays)
    }
    if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(false)
    if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive")
    addStoryEntry(`You ${viaTeleport ? "teleported to" : "arrived at"} ${dest.name}.`)
    showToast(`${verb} ${dest.name}.`)
    renderHunting()
    if (typeof window.renderProvincePins === "function") window.renderProvincePins()
    if (typeof window.renderProvincePanel === "function") window.renderProvincePanel()
    if (typeof window.renderSectMapPins === "function") window.renderSectMapPins()
    if (typeof window.populateSectDropdown === "function") window.populateSectDropdown()
    if (typeof window.renderSectPanel === "function") window.renderSectPanel()
    if (typeof window.MAIN_QUEST?.onArriveAtLocation === "function") window.MAIN_QUEST.onArriveAtLocation(destId)
    if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
    if (viaTeleport && typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
    updateUI()
    saveGameData()
}

function resolveTravelEncounter(destination) {
    const roll = Math.random()
    if (roll < 0.25) {
        addStoryEntry(`The road to ${destination.name} was quiet and uneventful.`)
    } else if (roll < 0.45) {
        const stones = Math.max(10, Math.round(gameData.currentJob.getIncome() * 4))
        gameData.coins += stones
        addLifetimeCoins(stones)
        addStoryEntry(`You found a small cache of spirit stones on the road to ${destination.name} (+${format(stones)} stones).`)
    } else if (roll < 0.6) {
        const loss = Math.min(gameData.coins, Math.ceil(gameData.coins * 0.08))
        gameData.coins -= loss
        addStoryEntry(`A bandit ambush on the road to ${destination.name} cost you ${format(loss)} spirit stones.`)
    } else if (roll < 0.78) {
        const damage = Math.max(1, Math.round(getAttributes().maxHealth * 0.1))
        gameData.playerHp = Math.max(1, gameData.playerHp - damage)
        addStoryEntry(`A mountain fever weakened you on the road to ${destination.name} (-${format(damage)} health).`)
    } else {
        const qiGain = Math.max(1, Math.round(getStageQiRequirement() * 0.04))
        gameData.qi += qiGain
        gameData.totalQi += qiGain
        addLifetimeQi(qiGain)
        addStoryEntry(`A benevolent spirit blessed your journey to ${destination.name} (+${format(qiGain)} qi).`)
    }
}

function toggleCityReqInfo(button, city) {
    const dialog = document.getElementById("cityReqDialog")
    const title = document.getElementById("cityReqDialogTitle")
    const list = document.getElementById("cityReqList")
    title.textContent = `${city.name} requirements`
    list.replaceChildren()
    const requirements = getCityUnlockRequirements(city)
    requirements.forEach(req => {
        const item = document.createElement("li")
        item.className = req.met ? "req-met" : "req-unmet"
        const status = document.createElement("span")
        status.className = "city-req-status"
        status.textContent = "•"
        status.setAttribute("aria-hidden", "true")
        const label = document.createElement("span")
        label.className = "city-req-text"
        label.textContent = req.label
        item.append(status, label)
        list.appendChild(item)
    })
    toggleAnchoredInfo(button, dialog, "right")
}

function updateTravelReadout() {
    const selectedCity = getCity(selectedWorldCityId || gameData.travelDestination || gameData.currentCity)
    const currentCity = getCity(gameData.currentCity)
    const sanctum = isInSanctumMap()
    const inSects = typeof window.isInSectMap === "function" && window.isInSectMap()
    const richness = sanctum ? 1.5 : (gameData.travelDestination ? 0.85 : getCityQiMultiplier(currentCity))
    const richnessText = `${format(Math.round(richness * 100))}%`
    document.getElementById("qiRichnessDisplay").textContent = richnessText

    const selectedProv = typeof window.getSelectedProvinceMeta === "function" ? window.getSelectedProvinceMeta() : null
    const city = selectedCity || currentCity
    const isSideProv = Boolean(selectedProv && !selectedProv.core)
    const unlocked = isSideProv && typeof window.isProvinceUnlocked === "function"
        ? window.isProvinceUnlocked(selectedProv)
        : isCityUnlocked(city)
    const travelButton = document.getElementById("travelButton")
    if (sanctum || inSects) {
        travelButton.classList.add("hidden")
    } else {
        travelButton.classList.remove("hidden")
        const originId = getCurrentTravelOriginId()
        const tpState = getTeleportState()
        const tpNow = isImmortalRealm()
        if (tpState) {
            const cityActionsEl = document.getElementById("cityActions")
            if (cityActionsEl && cityActionsEl.open) cityActionsEl.open = false
            travelButton.textContent = `Teleporting to ${tpState.destName} · ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s`
            travelButton.disabled = true
        } else if (gameData.travelDestination) {
            const dest = resolveTravelDestinationObject(gameData.travelDestination)
            travelButton.textContent =
                `Traveling to ${dest?.name || "destination"} · ${Math.ceil(gameData.travelDaysRemaining)}d`
            travelButton.disabled = true
        } else if (!unlocked) {
            travelButton.textContent = `Req · ${isSideProv ? selectedProv.name : city.name}`
            travelButton.disabled = false
        } else if (isSideProv) {
            if (gameData.currentProvinceId === selectedProv.id) {
                travelButton.textContent = selectedProv.name
            } else {
                travelButton.textContent = tpNow
                    ? "Teleport · 0d"
                    : `Travel · ${getTravelDays(originId, selectedProv.id)} days`
            }
            travelButton.disabled = false
        } else if (originId === city.id) {
            travelButton.textContent = city.name
            travelButton.disabled = false
        } else {
            travelButton.textContent = tpNow
                ? "Teleport · 0d"
                : `Travel · ${getTravelDays(originId, city.id)} days`
            travelButton.disabled = false
        }
    }
    const switchMortalButton = document.getElementById("switchMortalMapButton")
    if (switchMortalButton) {
        switchMortalButton.classList.toggle("hidden", !sanctum && !inSects)
    }
    const switchSectButton = document.getElementById("switchSectMapButton")
    if (switchSectButton) {
        switchSectButton.classList.toggle("hidden", inSects)
    }
    const switchMapButton = document.getElementById("switchWorldMapButton")
    if (switchMapButton) {
        switchMapButton.classList.toggle("hidden", !isBreaksealUnlocked() || sanctum)
        switchMapButton.textContent = "Ashen Sanctum"
    }
    const inspectButton = document.getElementById("openSanctumDossierButton")
    if (inspectButton) {
        inspectButton.classList.toggle("hidden", !sanctum)
    }
    document.getElementById("huntOverlay").classList.toggle("hidden", sanctum || inSects || !huntPanelOpen)
    document.getElementById("huntCityName").textContent = city.name
    updateHuntProgressLabel(enemyData.find(enemy => enemy.name === gameData.selectedEnemy))
}

function renderCityDetails(cityId) {
    const city = getCity(cityId) || getCity(gameData.currentCity)
    const cityActions = document.getElementById("cityActions")
    cityActions.ontoggle = () => {
        if (!cityActions.open) {
            const reqDialog = document.getElementById("cityReqDialog")
            if (reqDialog?.open) reqDialog.close()
        }
    }
    const travelButton = document.getElementById("travelButton")
    travelButton.onclick = () => {
        if (gameData.travelDestination || activeTeleport) return
        const selectedProv = typeof window.getSelectedProvinceMeta === "function" ? window.getSelectedProvinceMeta() : null
        const isSideProv = Boolean(selectedProv && !selectedProv.core)
        if (isSideProv) {
            if (typeof window.isProvinceUnlocked === "function" && !window.isProvinceUnlocked(selectedProv)) {
                if (typeof window.showProvinceReqDialog === "function") window.showProvinceReqDialog(travelButton, selectedProv)
                return
            }
            cityActions.open = false
            const atSelectedProv = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
                ? window.MAIN_QUEST.isPlayerAtProvince(selectedProv.id)
                : (gameData.currentProvinceId === selectedProv.id)
            if (atSelectedProv) {
                window.openProvincePanel(selectedProv.id, "hunt")
            } else {
                window.travelToProvinceById(selectedProv.id)
            }
            return
        }
        if (!isCityUnlocked(city)) {
            toggleCityReqInfo(travelButton, city)
            return
        }
        cityActions.open = false
        const atCity = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
            ? window.MAIN_QUEST.isPlayerAtProvince(city.id)
            : (getCurrentTravelOriginId() === city.id)
        if (atCity) {
            if (typeof window.openProvincePanel === "function") {
                window.openProvincePanel(city.id, "hunt")
            } else {
                huntPanelOpen = true
                renderHunting()
            }
        } else if (gameData.playerHp <= 0) {
            huntPanelOpen = true
            renderHunting()
            showToast("You will recover automatically in 15 seconds.")
        } else {
            travelToCity(city.id)
        }
    }
    updateTravelReadout()

    const huntList = document.getElementById("huntList")
    huntList.replaceChildren()
    const enemies = city.enemies.map(name => enemyData.find(enemy => enemy.name === name)).filter(Boolean)
    if (!isCityUnlocked(city)) {
        const locked = document.createElement("p")
        locked.className = "muted city-locked-message"
        const unmet = getCityUnlockRequirements(city).filter(req => !req.met)
        locked.textContent = unmet.length
            ? `Remaining: ${unmet.map(req => req.label).join(" · ")}`
            : `All requirements met.`
        huntList.appendChild(locked)
        return
    }

    enemies.forEach(enemy => {
        const card = document.createElement("article")
        card.className = `hunt-card${gameData.selectedEnemy === enemy.name ? " hunting-selected" : ""}`
        const unlocked = isEnemyUnlocked(enemy)
        const presentHere = city.id === gameData.currentCity && !gameData.travelDestination
        const hunting = gameData.selectedEnemy === enemy.name
        const canHunt = unlocked && presentHere && gameData.playerHp > 0
        card.classList.toggle("hunt-card-actionable", canHunt)
        if (canHunt) {
            card.onclick = () => selectHuntEnemy(enemy.name)
        }
        const title = document.createElement("div")
        title.className = "hunt-card-title"
        const icon = document.createElement("span")
        icon.className = "hunt-icon"
        icon.setAttribute("aria-hidden", "true")
        if (typeof window.getBeastIconSvg === "function") {
            icon.innerHTML = window.getBeastIconSvg(enemy.name)
        } else {
            const glyph = document.createElement("i")
            glyph.className = `fa-solid fa-${enemy.icon}`
            glyph.setAttribute("aria-hidden", "true")
            icon.appendChild(glyph)
        }
        const enemyName = document.createElement("span")
        enemyName.className = "hunt-enemy-name"
        enemyName.textContent = enemy.name
        const huntButton = document.createElement("button")
        huntButton.className = "w3-button hunt-action-button"
        huntButton.type = "button"
        const fullButtonLabel = document.createElement("span")
        fullButtonLabel.className = "hunt-action-label-full"
        fullButtonLabel.textContent = hunting ? "Cancel Hunt" : "Hunt"
        const mobileButtonLabel = document.createElement("span")
        mobileButtonLabel.className = "hunt-action-label-mobile"
        mobileButtonLabel.setAttribute("aria-hidden", "true")
        mobileButtonLabel.textContent = hunting ? "Can" : "Hunt"
        huntButton.append(fullButtonLabel, mobileButtonLabel)
        huntButton.disabled = !canHunt
        huntButton.setAttribute("aria-label", hunting ? `Cancel hunting ${enemy.name}` : `Hunt ${enemy.name}`)
        huntButton.onclick = event => {
            event.stopPropagation()
            if (canHunt) selectHuntEnemy(enemy.name)
        }
        title.append(icon, enemyName, huntButton)
        const details = document.createElement("p")
        details.textContent = `HP ${format(enemy.hp)} · damage ${format(enemy.damage)} · reward ${format(enemy.reward)} stones · ${enemy.durationSec}s`
        const drops = document.createElement("p")
        drops.className = "hunt-drop-summary"
        drops.textContent = `Rare drops · ${enemy.drops.join(", ")}`
        const dropsButton = document.createElement("button")
        dropsButton.className = "w3-button hunt-drops-button"
        dropsButton.type = "button"
        dropsButton.textContent = "Drops"
        dropsButton.setAttribute("aria-haspopup", "dialog")
        dropsButton.setAttribute("aria-label", `Show possible drops from ${enemy.name}`)
        dropsButton.onclick = event => {
            event.stopPropagation()
            toggleHuntDropsInfo(dropsButton, enemy)
        }
        const actions = document.createElement("div")
        actions.className = "hunt-actions"
        actions.append(dropsButton)
        if (!unlocked) {
            const requirement = document.createElement("span")
            requirement.className = "muted"
            requirement.textContent = `Reach ${cultivationRealms[enemy.realm].name}, stage ${format(enemy.stage)}, and strength ${format(enemy.strengthRequired)}.`
            actions.append(requirement)
        } else if (!presentHere) {
            const requirement = document.createElement("span")
            requirement.className = "muted"
            requirement.textContent = "Travel here to hunt."
            actions.append(requirement)
        } else if (gameData.playerHp <= 0) {
            const requirement = document.createElement("span")
            requirement.className = "muted"
            requirement.textContent = "Recover before hunting again."
            actions.append(requirement)
        }
        card.append(title, details, drops, actions)
        huntList.appendChild(card)
    })
}

function toggleInventoryItemDetails(button, item) {
    const dialog = document.getElementById("inventoryItemDetailsDialog")
    const definition = findRelicDefinition(item)
    const tierClass = item.tier ? ` tier-${item.tier.toLowerCase()}` : ""
    const iconName = item.icon || definition?.icon || "gem"
    const iconEl = document.getElementById("inventoryItemDetailsIcon")
    if (iconEl) {
        iconEl.className = `market-item-icon inventory-details-icon${tierClass}`
        if (typeof window.getUniqueItemIconSvg === "function") {
            iconEl.innerHTML = window.getUniqueItemIconSvg(item.name, item.tier || definition?.tier)
        } else if (typeof window.getEncounterRelicIconSvg === "function") {
            iconEl.innerHTML = window.getEncounterRelicIconSvg(item.name, item.tier || definition?.tier)
        }
    }
    document.getElementById("inventoryItemDetailsTitle").textContent = item.name
    const tierEl = document.getElementById("inventoryItemDetailsTier")
    tierEl.textContent = item.tier || ""
    tierEl.className = `item-tier${tierClass}`
    document.getElementById("inventoryItemDetailsDescription").textContent = item.description || ""
    const statsList = document.getElementById("inventoryItemDetailsStats")
    statsList.replaceChildren()
    const statsText = formatItemStats(item.stats)
    if (statsText) {
        statsText.split(", ").forEach(statLine => {
            const li = document.createElement("li")
            li.textContent = statLine
            statsList.appendChild(li)
        })
    }
    toggleAnchoredInfo(button, dialog)
}

let inventorySortOrder = "rarity"

const sortLabels = {
    rarity: "Rarity",
    equipped: "Equipped",
    forged: "Forged",
    owned: "Most Owned",
    name_asc: "Name (A-Z)",
    name_desc: "Name (Z-A)",
    sellPrice: "Highest Sell",
    epiphany: "Epiphany",
    strength: "Strength",
    vitality: "Vitality",
    dodge: "Dodge",
    hp: "Health (HP)",
    xp: "XP Multi",
    qi: "Qi/day",
    lifespan: "Lifespan",
    hpRegen: "HP Regen",
}

function setInventorySort(order) {
    inventorySortOrder = order || "rarity"
    updateSortButtonLabel()
    updateSortDialogActiveOption()
    renderInventory()
}

function toggleInventorySortPanel(triggerBtn) {
    const dialog = document.getElementById("inventorySortDialog")
    if (!dialog) return
    if (dialog.open) {
        dialog.close()
        triggerBtn?.setAttribute("aria-expanded", "false")
    } else {
        updateSortDialogActiveOption()
        dialog.showModal()
        triggerBtn?.setAttribute("aria-expanded", "true")
    }
}

function closeInventorySortPanel() {
    const dialog = document.getElementById("inventorySortDialog")
    if (dialog?.open) {
        dialog.close()
    }
    const btn = document.getElementById("inventorySortButton")
    btn?.setAttribute("aria-expanded", "false")
}

function selectInventorySort(order) {
    inventorySortOrder = order || "rarity"
    updateSortDialogActiveOption()
    updateSortButtonLabel()
    closeInventorySortPanel()
    renderInventory()
}

function updateSortDialogActiveOption() {
    const dialog = document.getElementById("inventorySortDialog")
    if (!dialog) return
    dialog.querySelectorAll(".sort-option-btn").forEach(btn => {
        const isMatch = btn.getAttribute("data-sort") === inventorySortOrder
        btn.classList.toggle("active", isMatch)
    })
}

function updateSortButtonLabel() {
    const labelEl = document.getElementById("currentSortLabel")
    if (labelEl) {
        labelEl.textContent = `Sort: ${sortLabels[inventorySortOrder] || "Rarity"}`
    }
}

function toggleAutoSellDuplicates() {
    gameData.autoSellDuplicates = !gameData.autoSellDuplicates
    updateAutoSellDuplicatesUI()
    showToast(gameData.autoSellDuplicates ? "Auto-sell duplicates enabled." : "Auto-sell duplicates disabled.")
}

function updateAutoSellDuplicatesUI() {
    const btn = document.getElementById("autoSellDuplicatesButton")
    const label = document.getElementById("autoSellDuplicatesLabel")
    const enabled = Boolean(gameData.autoSellDuplicates)
    if (btn) {
        btn.classList.toggle("active", enabled)
        btn.setAttribute("aria-pressed", enabled ? "true" : "false")
    }
    if (label) {
        label.textContent = enabled ? "Auto-Sell: ON" : "Auto-Sell: OFF"
    }
    const legacyCheck = document.getElementById("autoSellDuplicates")
    if (legacyCheck) legacyCheck.checked = enabled
}

function getItemStatVal(item, sortKey) {
    if (!item) return 0
    const stats = item.stats || getItemStatObject(item)
    const age = daysToYears(gameData.days)
    switch (sortKey) {
        case "epiphany":
            return stats.epiphany || 0
        case "strength":
            return stats.strength || 0
        case "vitality":
            return stats.vitality || 0
        case "dodge":
            return stats.dodge || 0
        case "hp":
            return (stats.vitality || 0) * 20
        case "xp":
            return stats.xpMultiplier || 0
        case "qi":
            return (stats.flatQiPerSec || 0) + (stats.flatQiPerSecPerAge || 0) * age
        case "lifespan":
            return stats.maxAge || 0
        case "hpRegen":
            return stats.hpRegen || 0
        default:
            return 0
    }
}

function formatEquipmentPct(val) {
    const pct = (Number(val) || 0) * 100
    if (pct <= 0) return "0"
    for (let d = 1; d <= 3; d++) {
        const s = pct.toFixed(d).replace(/\.?0+$/, "")
        if (s && s !== "0") return s
    }
    return "0.01"
}

function getItemEffectsList(stats) {
    if (!stats) return []
    const effects = []
    const age = daysToYears(gameData.days)
    if (stats.strength > 0) effects.push({ label: `+${format(stats.strength)} STR`, type: "str", full: `+${format(stats.strength)} Strength` })
    if (stats.vitality > 0) {
        effects.push({ label: `+${format(stats.vitality)} VIT`, type: "vit", full: `+${format(stats.vitality)} Vitality` })
        effects.push({ label: `+${format(stats.vitality * 20)} HP`, type: "hp", full: `+${format(stats.vitality * 20)} Max Health` })
    }
    if (stats.dodge > 0) {
        const ddgTxt = formatEquipmentPct(stats.dodge)
        effects.push({ label: `+${ddgTxt}% DDG`, type: "ddg", full: `+${ddgTxt}% Dodge` })
    }
    if (stats.epiphany > 0) {
        const epiTxt = formatEquipmentPct(stats.epiphany)
        effects.push({ label: `+${epiTxt}% Epiphany`, type: "epiphany", full: `+${epiTxt}% Epiphany` })
    }
    if (stats.xpMultiplier > 0) {
        const xpTxt = formatEquipmentPct(stats.xpMultiplier)
        effects.push({ label: `+${xpTxt}% XP`, type: "xp", full: `+${xpTxt}% XP Multiplier` })
    }
    if (stats.flatQiPerSec > 0) {
        const perAge = stats.flatQiPerSecPerAge || 0
        const totalQi = stats.flatQiPerSec + perAge * age
        effects.push({ label: `+${format(totalQi)}/d Qi`, type: "qi", full: perAge ? `+${format(totalQi)}/d Flat Qi (+${format(perAge)}/age)` : `+${format(totalQi)}/d Flat Qi` })
    } else if (stats.flatQiPerSecPerAge > 0) {
        effects.push({ label: `+${format(stats.flatQiPerSecPerAge)}/d/age Qi`, type: "qi", full: `+${format(stats.flatQiPerSecPerAge)}/d per age Flat Qi` })
    }
    if (stats.maxAge > 0) effects.push({ label: `+${format(stats.maxAge)} Yrs Age`, type: "lifespan", full: `+${format(stats.maxAge)} Max Age` })
    if (stats.hpRegen > 0) effects.push({ label: `+${formatHpRegenPct(stats.hpRegen)}% Regen`, type: "hpregen", full: `+${formatHpRegenPct(stats.hpRegen)}% Max HP Regen / 150d` })
    return effects
}

const rarityRankMap = {
    "Mythical": 5,
    "Legendary": 4,
    "Epic": 3,
    "Rare": 2,
    "Uncommon": 1,
    "Common": 0,
}

let activeMiscSubTab = "inventory"

function switchMiscSubTab(tab) {
    if (!["inventory", "materials", "consumables", "quests"].includes(tab)) return
    activeMiscSubTab = tab
    document.querySelectorAll(".misc-subtab-btn").forEach(btn => {
        btn.classList.toggle("is-active", btn.getAttribute("data-misc-tab") === tab)
    })
    const invSec = document.getElementById("miscInventorySection")
    const matSec = document.getElementById("miscMaterialsSection")
    const conSec = document.getElementById("miscConsumablesSection")
    const qSec = document.getElementById("miscQuestsSection")
    if (invSec) invSec.classList.toggle("hidden", tab !== "inventory")
    if (matSec) matSec.classList.toggle("hidden", tab !== "materials")
    if (conSec) conSec.classList.toggle("hidden", tab !== "consumables")
    if (qSec) qSec.classList.toggle("hidden", tab !== "quests")
    if (typeof window.playUiSfx === "function") window.playUiSfx("tab")
    if (tab === "inventory" && inventoryRenderDirty) {
        renderInventory(true)
    } else if (tab === "materials" && typeof window.renderInventoryMaterials === "function") {
        inventoryMaterialsDirty = false
        window.renderInventoryMaterials()
    } else if (tab === "consumables" && typeof window.renderInventoryConsumables === "function") {
        inventoryConsumablesDirty = false
        window.renderInventoryConsumables()
    } else if (tab === "quests") {
        inventoryQuestsDirty = false
        renderMiscActiveQuests()
    }
}
window.switchMiscSubTab = switchMiscSubTab

let miscQuestFilter = "sect"

function setMiscQuestFilter(filter) {
    if (filter !== "sect" && filter !== "village") return
    miscQuestFilter = filter
    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab")
    renderMiscActiveQuests()
}
window.setMiscQuestFilter = setMiscQuestFilter

function renderMiscActiveQuests() {
    const grid = document.getElementById("miscActiveQuestsGrid")
    const countEl = document.getElementById("miscQuestsCount")
    if (!grid) return
    const allActive = Array.isArray(gameData.activeQuests) ? gameData.activeQuests : []
    const sectActive = allActive.filter(q => !q || !q.isVillagerQuest)
    const villageActive = allActive.filter(q => q && q.isVillagerQuest)
    const isVillage = miscQuestFilter === "village"
    const active = isVillage ? villageActive : sectActive
    const cap = isVillage ? (window.MAX_ACTIVE_VILLAGER_QUESTS || 25) : 6

    if (countEl) countEl.textContent = `${active.length} / ${cap} active`

    const btnVillage = document.getElementById("miscQuestBtnVillage")
    const btnSect = document.getElementById("miscQuestBtnSect")
    if (btnVillage) {
        btnVillage.classList.toggle("is-active", isVillage)
        btnVillage.textContent = `Village Quest (${villageActive.length}/25)`
    }
    if (btnSect) {
        btnSect.classList.toggle("is-active", !isVillage)
        btnSect.textContent = `Sect Quest (${sectActive.length}/6)`
    }
    const sel = document.getElementById("miscQuestFilterSelect")
    if (sel) {
        sel.value = miscQuestFilter
        const optSect = sel.querySelector('option[value="sect"]')
        const optVillage = sel.querySelector('option[value="village"]')
        if (optSect) optSect.textContent = `Sect Quest (${sectActive.length}/6)`
        if (optVillage) optVillage.textContent = `Village Quest (${villageActive.length}/25)`
    }

    grid.replaceChildren()
    if (!active.length) {
        const empty = document.createElement("p")
        empty.className = "muted misc-quests-empty"
        empty.textContent = isVillage
            ? "No active village quests yet. Talk to villagers to accept up to 25 missions."
            : "No active sect quests yet. Visit any Sect Quests tab to accept up to 6 missions."
        grid.appendChild(empty)
        return
    }
    const tierClasses = ["common", "uncommon", "rare", "epic", "legendary", "mythical"]
    active.forEach(q => {
        const isDelivery = q.requiresDelivery === true
        const isPickup = q.requiresPickup === true
        const currentVal = isDelivery
            ? (q.delivered ? 1 : (q.type === "deliver_herb"
                ? (typeof window.getMaterialCount === "function" ? window.getMaterialCount(q.herbId) : 0)
                : (q.type === "deliver_elixir"
                    ? (typeof window.getEligibleElixirCount === "function" ? window.getEligibleElixirCount(q.minTierRank || 0) : 0)
                    : 0)))
            : (isPickup
                ? (q.pickedUp ? 1 : 0)
                : (q.type === "deliver_material"
                    ? (typeof window.getMaterialCount === "function" ? window.getMaterialCount(q.materialId) : 0)
                    : (q.type === "deliver_item"
                        ? (gameData.inventory || []).filter(item => item.name === q.itemName && !item.equipped).length
                        : (q.type === "deliver_ss" ? Math.floor(gameData.coins || 0) : Math.floor(q.progress || 0)))))
        const target = Math.max(1, q.target || 1)
        const ready = isDelivery ? Boolean(q.delivered) : (isPickup ? Boolean(q.pickedUp) : currentVal >= target)
        const tierSlug = tierClasses[Math.max(0, Math.min(tierClasses.length - 1, q.rankTier || 0))]
        const card = document.createElement("article")
        card.className = `inventory-card quest-inv-card misc-quest-card tier-${tierSlug}${ready ? " is-ready" : " is-active"}`
        const fmtVal = typeof format === "function" ? format(Math.min(currentVal, (isDelivery && q.delivered) || (isPickup && q.pickedUp) ? target : target)) : String(Math.min(currentVal, target))
        const fmtTgt = typeof format === "function" ? format(target) : String(target)

        const header = document.createElement("div")
        header.className = "inventory-card-header"
        const title = document.createElement("h4")
        title.className = "inventory-card-title"
        title.textContent = q.title || "Mission"
        title.title = q.title || "Mission"
        const meta = document.createElement("div")
        meta.className = "inventory-card-header-meta"
        const srcTag = document.createElement("span")
        srcTag.className = "item-tier inventory-card-tier"
        srcTag.textContent = q.sourceName || "Sect"
        meta.appendChild(srcTag)
        header.append(title, meta)

        const bodyEl = document.createElement("div")
        bodyEl.className = "inventory-card-body"
        const iconCol = document.createElement("div")
        iconCol.className = "inventory-card-icon-col"
        const iconBox = document.createElement("div")
        iconBox.className = `inventory-card-icon-box tier-${tierSlug}`
        iconBox.innerHTML = typeof window.getQuestIconSvg === "function" ? window.getQuestIconSvg(q) : ""
        iconCol.appendChild(iconBox)

        const infoCol = document.createElement("div")
        infoCol.className = "inventory-card-info-col"
        const descEl = document.createElement("p")
        descEl.className = "inventory-card-description"
        descEl.innerHTML = typeof window.formatQiTextToHtml === "function" ? window.formatQiTextToHtml(q.desc || "") : (q.desc || "")

        const effectsEl = document.createElement("div")
        effectsEl.className = "inventory-card-effects quest-inv-rewards"
        if (isDelivery && q.recipientName && q.recipientLocName) {
            const targetPill = document.createElement("span")
            targetPill.className = `quest-reward-pill is-target${q.delivered ? " is-done" : ""}`
            targetPill.textContent = q.delivered
                ? `Delivered to ${q.recipientName}`
                : `To: ${q.recipientName} · ${q.recipientLocName}`
            effectsEl.appendChild(targetPill)
        }
        if (isPickup && q.pickupName && q.pickupLocName) {
            const targetPill = document.createElement("span")
            targetPill.className = `quest-reward-pill is-target${q.pickedUp ? " is-done" : ""}`
            targetPill.textContent = q.pickedUp
                ? `Picked up from ${q.pickupName}`
                : `From: ${q.pickupName} · ${q.pickupLocName}`
            effectsEl.appendChild(targetPill)
            if (q.prereqLabel && !q.pickedUp) {
                const reqCheck = typeof window.meetsPickupPrereq === "function" ? window.meetsPickupPrereq(q) : { ok: false }
                const reqPill = document.createElement("span")
                reqPill.className = `quest-reward-pill is-prereq${reqCheck.ok ? " is-done" : ""}`
                reqPill.textContent = `Req: ${q.prereqLabel}`
                effectsEl.appendChild(reqPill)
            }
        }
        const huntLocLabel = q.huntLocation || (typeof window.getQuestHuntLocation === "function" ? window.getQuestHuntLocation(q) : "")
        if (huntLocLabel) {
            const locPill = document.createElement("span")
            locPill.className = "quest-reward-pill is-target"
            locPill.textContent = `Hunt: ${huntLocLabel}`
            effectsEl.appendChild(locPill)
        }
        const progPill = document.createElement("span")
        progPill.className = `quest-reward-pill is-prog${ready ? " is-done" : ""}`
        progPill.textContent = isDelivery
            ? (q.delivered ? "Delivered" : (q.type === "deliver_sect_parcel" ? "Parcel Ready" : `${fmtVal} / ${fmtTgt}`))
            : (isPickup ? (q.pickedUp ? "Retrieved" : "0 / 1") : `${fmtVal} / ${fmtTgt}`)
        effectsEl.appendChild(progPill)
        if (q.meritReward > 0) {
            const meritPill = document.createElement("span")
            meritPill.className = "quest-reward-pill is-merit"
            meritPill.textContent = `+${q.meritReward} Merit`
            effectsEl.appendChild(meritPill)
        }
        if (q.favorReward > 0) {
            const favorPill = document.createElement("span")
            favorPill.className = "quest-reward-pill is-favor"
            favorPill.textContent = `+${Number(q.favorReward).toFixed(2)}% Favor`
            effectsEl.appendChild(favorPill)
        }
        if (q.stoneReward > 0) {
            const ssPill = document.createElement("span")
            ssPill.className = "quest-reward-pill is-ss"
            ssPill.textContent = `+${format(q.stoneReward)} SS`
            effectsEl.appendChild(ssPill)
        }
        infoCol.append(descEl, effectsEl)
        bodyEl.append(iconCol, infoCol)

        const actions = document.createElement("div")
        actions.className = "inventory-card-actions quest-inv-actions"
        const claimBtn = document.createElement("button")
        claimBtn.type = "button"
        claimBtn.className = `w3-button quest-tile-btn${ready ? " is-ready" : ""}`
        claimBtn.textContent = ready
            ? (isDelivery || isPickup || !q.type.startsWith("deliver") ? "Claim" : "Deliver")
            : (isDelivery ? "Deliver at NPC" : (isPickup ? "Visit NPC" : "Progress"))
        if (isDelivery && !q.delivered) {
            claimBtn.title = `Visit ${q.recipientName} at ${q.recipientLocName} and use their Deliver dialogue option.`
        } else if (isPickup && !q.pickedUp) {
            claimBtn.title = `Visit ${q.pickupName} at ${q.pickupLocName} and retrieve the requested item.`
        }
        claimBtn.disabled = !ready
        claimBtn.onclick = () => { if (typeof window.claimQuest === "function") window.claimQuest(q.id) }

        const dropBtn = document.createElement("button")
        dropBtn.type = "button"
        dropBtn.className = "w3-button quest-tile-btn is-abandon"
        dropBtn.textContent = "Drop"
        dropBtn.onclick = () => { if (typeof window.abandonQuest === "function") window.abandonQuest(q.id) }

        actions.append(claimBtn, dropBtn)
        card.append(header, bodyEl, actions)
        grid.appendChild(card)
    })
}
window.renderMiscActiveQuests = renderMiscActiveQuests

function renderInventory(force = false) {
    if (!force && activeTabId !== "inventory") {
        inventoryRenderDirty = true
        inventoryMaterialsDirty = true
        inventoryConsumablesDirty = true
        inventoryQuestsDirty = true
        return
    }
    if (force || activeMiscSubTab === "materials" || inventoryMaterialsDirty) {
        if (activeMiscSubTab === "materials" && typeof window.renderInventoryMaterials === "function") {
            inventoryMaterialsDirty = false
            window.renderInventoryMaterials()
        } else {
            inventoryMaterialsDirty = true
        }
    }
    if (force || activeMiscSubTab === "consumables" || inventoryConsumablesDirty) {
        if (activeMiscSubTab === "consumables" && typeof window.renderInventoryConsumables === "function") {
            inventoryConsumablesDirty = false
            window.renderInventoryConsumables()
        } else {
            inventoryConsumablesDirty = true
        }
    }
    if (force || activeMiscSubTab === "quests" || inventoryQuestsDirty) {
        if (activeMiscSubTab === "quests") {
            inventoryQuestsDirty = false
            renderMiscActiveQuests()
        } else {
            inventoryQuestsDirty = true
        }
    }
    const inventoryList = document.getElementById("inventoryList")
    if (!inventoryList) return
    if (!force && activeMiscSubTab !== "inventory") {
        inventoryRenderDirty = true
        return
    }
    inventoryRenderDirty = false
    inventoryList.replaceChildren()
    const equippedCountEl = document.getElementById("equippedItemCount")
    if (equippedCountEl) {
        equippedCountEl.textContent = `Equipped ${gameData.inventory.filter(item => item.equipped).length} / ${maxEquippedItems}`
    }

    updateSortButtonLabel()
    updateAutoSellDuplicatesUI()

    const nameCounts = new Map()
    gameData.inventory.forEach(i => nameCounts.set(i.name, (nameCounts.get(i.name) || 0) + 1))

    // Group identical un-forged equipment by name; keep forged items separated in their own cards.
    const groupedMap = new Map()
    gameData.inventory.forEach(item => {
        const key = item.forged ? `forged:${item.id}` : `base:${item.name}`
        const existing = groupedMap.get(key)
        if (!existing) {
            groupedMap.set(key, {lead: item, count: 1})
        } else {
            existing.count += 1
            if (item.equipped && !existing.lead.equipped) {
                existing.lead = item
            }
        }
    })
    const stackedEntries = [...groupedMap.values()].sort((ea, eb) => {
        const a = ea.lead
        const b = eb.lead
        if (inventorySortOrder === "equipped") {
            if (a.equipped !== b.equipped) return a.equipped ? -1 : 1
        } else if (inventorySortOrder === "forged") {
            const fa = Number(a.forged?.level || 0)
            const fb = Number(b.forged?.level || 0)
            if (fa !== fb) return fb - fa
        } else if (inventorySortOrder === "name_asc") {
            return a.name.localeCompare(b.name)
        } else if (inventorySortOrder === "name_desc") {
            return b.name.localeCompare(a.name)
        } else if (inventorySortOrder === "owned") {
            const countA = a.forged ? 1 : (nameCounts.get(a.name) || 0)
            const countB = b.forged ? 1 : (nameCounts.get(b.name) || 0)
            if (countA !== countB) return countB - countA
        } else if (inventorySortOrder === "sellPrice") {
            const priceA = getSellPrice(a)
            const priceB = getSellPrice(b)
            if (priceA !== priceB) return priceB - priceA
        } else if (["epiphany", "strength", "vitality", "dodge", "hp", "xp", "qi", "lifespan", "hpRegen"].includes(inventorySortOrder)) {
            const valA = getItemStatVal(a, inventorySortOrder)
            const valB = getItemStatVal(b, inventorySortOrder)
            if (valA !== valB) return valB - valA
        }

        // Secondary / default sort: rarity rank descending
        const rankA = rarityRankMap[a.tier] ?? -1
        const rankB = rarityRankMap[b.tier] ?? -1
        if (rankA !== rankB) return rankB - rankA

        return a.name.localeCompare(b.name)
    })

    const frag = document.createDocumentFragment()
    stackedEntries.forEach(entry => {
        const item = entry.lead
        const qty = entry.count
        const card = document.createElement("article")
        card.className = `inventory-card${item.tier ? ` tier-${item.tier.toLowerCase()}` : ""}${item.equipped ? " equipped" : ""}`

        // 1. Top: Name (+ xN quantity if stacked) on Left & Rarity (+ optional equipped badge) on Far Right
        const header = document.createElement("div")
        header.className = "inventory-card-header"

        const title = document.createElement("h4")
        title.className = "inventory-card-title"
        title.textContent = qty > 1 ? `${item.name} x${format(qty)}` : item.name
        title.title = qty > 1 ? `${item.name} (x${qty})` : item.name

        const headerMeta = document.createElement("div")
        headerMeta.className = "inventory-card-header-meta"

        if (item.equipped) {
            const eqBadge = document.createElement("span")
            eqBadge.className = "card-equipped-badge"
            eqBadge.textContent = "EQUIPPED"
            headerMeta.appendChild(eqBadge)
        }

        if (item.forged?.level) {
            const fgBadge = document.createElement("span")
            fgBadge.className = "card-forged-badge"
            fgBadge.textContent = `FORGED +${item.forged.level}`
            headerMeta.appendChild(fgBadge)
        }

        const rarity = document.createElement("span")
        rarity.className = "item-tier inventory-card-tier"
        rarity.textContent = item.tier || ""
        headerMeta.appendChild(rarity)

        header.append(title, headerMeta)

        // 2. Middle: Left Icon, Right Description + Effects (direct stats)
        const body = document.createElement("div")
        body.className = "inventory-card-body"

        // Left Icon
        const iconCol = document.createElement("div")
        iconCol.className = "inventory-card-icon-col"
        const iconBox = document.createElement("div")
        iconBox.className = `inventory-card-icon-box tier-${(item.tier || "common").toLowerCase()}${item.forged ? " is-forged" : ""}`
        const baseItemName = item.forged?.baseName || item.name
        const definition = findRelicDefinition(item.forged ? baseItemName : (item.procRef || baseItemName))
        if (item.forged && typeof window.getForgeIconElement === "function") {
            const svgEl = window.getForgeIconElement(item)
            if (svgEl) iconBox.replaceChildren(svgEl)
        } else if (item.forged && typeof window.getForgeIconHtml === "function") {
            iconBox.innerHTML = window.getForgeIconHtml(item)
        } else if (typeof window.createUniqueItemIconElement === "function") {
            const svgEl = window.createUniqueItemIconElement(item.name, item.tier || definition?.tier)
            if (svgEl) iconBox.replaceChildren(svgEl)
        } else if (typeof window.getUniqueItemIconSvg === "function") {
            iconBox.innerHTML = window.getUniqueItemIconSvg(item.name, item.tier || definition?.tier)
        } else if (typeof window.getEncounterRelicIconSvg === "function") {
            iconBox.innerHTML = window.getEncounterRelicIconSvg(item.name, item.tier || definition?.tier)
        }
        iconCol.appendChild(iconBox)

        // Right Info: Description & Direct Effects
        const infoCol = document.createElement("div")
        infoCol.className = "inventory-card-info-col"
        const description = document.createElement("p")
        description.className = "inventory-card-description"
        description.textContent = item.forged?.materialName
            ? `Forged +${item.forged.level} (${item.forged.materialName}). ${item.description || ""}`
            : (item.description || "")

        const effectsContainer = document.createElement("div")
        effectsContainer.className = "inventory-card-effects"
        const effectsList = getItemEffectsList(item.stats || getItemStatObject(definition || item))
        effectsList.forEach(eff => {
            const tag = document.createElement("span")
            tag.className = `effect-tag effect-${eff.type}`
            tag.textContent = eff.label
            tag.title = eff.full
            effectsContainer.appendChild(tag)
        })

        infoCol.append(description, effectsContainer)
        body.append(iconCol, infoCol)

        // 3. Bottom: Equip & Sell buttons side-by-side + full-width Info button below
        const actions = document.createElement("div")
        actions.className = "inventory-card-actions"

        const equipButton = document.createElement("button")
        equipButton.className = `w3-button equip-button${item.equipped ? " equipped" : ""}`
        equipButton.type = "button"
        equipButton.textContent = item.equipped ? "Unequip" : "Equip"
        equipButton.onclick = () => toggleEquipItem(item.id)

        const sellButton = document.createElement("button")
        sellButton.className = "w3-button sell-button"
        sellButton.type = "button"
        sellButton.textContent = `Sell: ${format(getSellPrice(item))}`
        sellButton.onclick = () => sellInventoryItem(item.id)

        const fullDesc = item.forged?.materialName
            ? `Forged +${item.forged.level} (${item.forged.materialName}). ${item.description || ""}`
            : (item.description || "No description available.")
        const infoButton = document.createElement("button")
        infoButton.className = "w3-button inventory-info-btn"
        infoButton.type = "button"
        infoButton.textContent = "Info"
        infoButton.setAttribute("aria-haspopup", "dialog")
        infoButton.setAttribute("aria-expanded", "false")
        infoButton.onclick = () => {
            const lines = [
                `Tier: ${item.tier || "Common"}${item.equipped ? " (Equipped)" : ""}${qty > 1 ? ` | Owned: x${format(qty)}` : ""}`,
                "",
                fullDesc,
            ]
            if (effectsList.length > 0) {
                lines.push("", "Effects:")
                effectsList.forEach(eff => lines.push(`- ${eff.full || eff.label}`))
            }
            lines.push("", `Sell Value: ${format(getSellPrice(item))} Spirit Stones`)
            showEffectInfo(item.name, lines.join("\n"), infoButton)
        }

        actions.append(equipButton, sellButton, infoButton)
        card.append(header, body, actions)
        frag.appendChild(card)
    })

    if (!stackedEntries.length) {
        const emptyNotice = document.createElement("div")
        emptyNotice.className = "inventory-empty-notice"
        emptyNotice.textContent = "Your inventory is currently empty. Hunt spirit beasts or trade at the market to acquire artifacts and talismans."
        frag.appendChild(emptyNotice)
    }
    inventoryList.appendChild(frag)
}

function sellInventoryItem(itemId) {
    if (gameData.activeForge?.status === "forging" && gameData.activeForge.itemId === itemId) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        showToast("That item is currently on the blacksmith's anvil.")
        return
    }
    const detailsDialog = document.getElementById("inventoryItemDetailsDialog")
    if (detailsDialog?.open) detailsDialog.close()
    const index = gameData.inventory.findIndex(item => item.id === itemId)
    if (index < 0) return
    const [item] = gameData.inventory.splice(index, 1)
    if (item.equipped) invalidateStatCache()
    const price = getSellPrice(item)
    gameData.coins += price
    addLifetimeCoins(price)
    if (typeof window.playUiSfx === "function") window.playUiSfx("sell")
    renderInventory()
    updateUI()
}

function sellDuplicateItems() {
    const forgingId = gameData.activeForge?.status === "forging" ? gameData.activeForge.itemId : null
    const seen = new Set()
    let earnings = 0
    let equippedSold = false
    gameData.inventory = gameData.inventory.filter(item => {
        if (item.forged || item.id === forgingId) return true
        if (!seen.has(item.name)) {
            seen.add(item.name)
            return true
        }
        if (item.equipped) equippedSold = true
        earnings += getSellPrice(item)
        return false
    })
    if (equippedSold) invalidateStatCache()
    if (earnings) {
        gameData.coins += earnings
        addLifetimeCoins(earnings)
        if (typeof window.playUiSfx === "function") window.playUiSfx("sell")
        showToast(`Duplicate items sold for ${format(earnings)} spirit stones.`)
    } else {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        showToast("No duplicate items to sell.")
    }
    renderInventory()
    updateUI()
}

function renderLogs(force = false) {
    if (!force && activeTabId !== "logs") {
        logsRenderDirty = true
        return
    }
    const storyLog = document.getElementById("storyLog")
    const battleLog = document.getElementById("battleLog")
    if (!storyLog || !battleLog) return
    logsRenderDirty = false
    storyLog.replaceChildren()
    battleLog.replaceChildren()
    const storyFrag = document.createDocumentFragment()
    gameData.storyLog.forEach(entry => {
        const row = document.createElement("div")
        row.className = `log-entry${entry.type === "event" ? " log-major-event" : ""}`
        row.textContent = `Year ${entry.year}: ${entry.message}`
        storyFrag.appendChild(row)
    })
    const battleFrag = document.createDocumentFragment()
    gameData.battleLog.forEach(entry => {
        if (!entry || typeof entry !== "object" || !Number.isFinite(entry.year) || typeof entry.message !== "string") return
        const row = document.createElement("div")
        row.className = `log-entry battle-${entry.result}`
        row.textContent = `Year ${entry.year}: ${entry.message}`
        battleFrag.appendChild(row)
    })
    if (!storyFrag.childElementCount) {
        const empty = document.createElement("div")
        empty.className = "log-empty"
        empty.textContent = "No story events yet. Major events and breakthroughs will appear here."
        storyFrag.appendChild(empty)
    }
    if (!battleFrag.childElementCount) {
        const empty = document.createElement("div")
        empty.className = "log-empty"
        empty.textContent = "No battles yet. Hunt victories and defeats will appear here."
        battleFrag.appendChild(empty)
    }
    storyLog.appendChild(storyFrag)
    battleLog.appendChild(battleFrag)
}

const BREAKTHROUGH_PILL_BONUS_BY_TIER = {
    Common: 0.05,
    Uncommon: 0.07,
    Rare: 0.09,
    Epic: 0.11,
    Legendary: 0.13,
    Mythic: 0.15,
}
const btSelectedPills = new Map() // recipeId -> qty

function isBreakthroughReady() {
    return gameData.stage >= 12 && gameData.realmIndex < getMaxUnlockedRealmIndex()
}

function getBreakthroughAvailablePills() {
    const ownedMap = gameData.consumables || {}
    const list = []
    for (const [rawId, rawQty] of Object.entries(ownedMap)) {
        const qty = Math.floor(Number(rawQty) || 0)
        if (qty <= 0) continue
        const numericId = Number(rawId)
        let elixir = null
        let rec = null
        if (typeof window.getApothecaryHistoryEntry === "function") {
            rec = window.getApothecaryHistoryEntry(numericId)
        } else if (Array.isArray(gameData.apothecaryHistory)) {
            rec = gameData.apothecaryHistory.find(e => e && Number(e.recipeId) === numericId) || null
        }
        if (rec && typeof window.decodeRecordedElixir === "function") {
            elixir = window.decodeRecordedElixir(rec)
        } else if (typeof window.decodeRecipeFromId === "function") {
            elixir = window.decodeRecipeFromId(numericId)
        }
        const isEligible = typeof window.isBreakthroughEligibleRecipeId === "function"
            ? window.isBreakthroughEligibleRecipeId(numericId)
            : Boolean(elixir?.breakthroughEligible)
        if (!elixir || !isEligible) continue
        const tier = elixir?.tier || "Common"
        const bonus = BREAKTHROUGH_PILL_BONUS_BY_TIER[tier] || 0.05
        list.push({
            recipeId: String(rawId),
            name: elixir?.name || `Spirit Pill #${rawId}`,
            tier,
            tierIdx: Number.isInteger(elixir?.tierIdx) ? elixir.tierIdx : 0,
            owned: qty,
            bonusPerPill: bonus,
            elixir,
        })
    }
    list.sort((a, b) => (b.tierIdx - a.tierIdx) || a.name.localeCompare(b.name))
    return list
}

function getBreakthroughOdds() {
    const realmIdx = Math.max(0, gameData.realmIndex || 0)
    const baseRate = Math.max(0.25, 0.70 - realmIdx * 0.06)
    const daoInsight = (gameData.taskData["Meditation"]?.level || 0) + (gameData.taskData["Concentration"]?.level || 0)
    const insightBonus = Math.min(0.12, Math.floor(daoInsight / 25) * 0.01)
    const mastery = getFoundationMasteryProgress()
    const foundationBonus = Math.min(0.15, mastery.totalTiers * 0.0015)
    const city = worldCityData.find(c => c.id === gameData.currentCity)
    const localRichness = isInSanctumMap() ? 1.5 : (gameData.travelDestination ? 0.85 : getCityQiMultiplier(city))
    const richnessBonus = Math.max(0, Math.min(0.05, (localRichness - 1) * 0.06))

    const available = getBreakthroughAvailablePills()
    let pillBonus = 0
    const sacrificed = []
    available.forEach(p => {
        const chosen = Math.max(0, Math.min(p.owned, btSelectedPills.get(p.recipeId) || 0))
        if (chosen > 0) {
            const subBonus = chosen * p.bonusPerPill
            pillBonus += subBonus
            sacrificed.push({
                recipeId: p.recipeId,
                name: p.name,
                tier: p.tier,
                qty: chosen,
                bonusPerPill: p.bonusPerPill,
                totalBonus: subBonus,
            })
        }
    })
    const rawTotal = baseRate + insightBonus + foundationBonus + richnessBonus + pillBonus
    const total = Math.max(0.10, Math.min(0.98, rawTotal))
    return {
        baseRate,
        insightBonus,
        foundationBonus,
        richnessBonus,
        pillBonus,
        rawTotal,
        total,
        sacrificed,
        realmIdx,
        localRichness,
        daoInsight,
        totalFoundationTiers: mastery.totalTiers,
    }
}

function renderBreakthroughChamber() {
    const maxUnlocked = getMaxUnlockedRealmIndex()
    const curRealm = cultivationRealms[gameData.realmIndex]?.name || "Unknown"
    const nextRealmIdx = Math.min(maxUnlocked, gameData.realmIndex + 1)
    const nextRealm = cultivationRealms[nextRealmIdx]?.name || "Immortal Peak"
    const subEl = document.getElementById("btChamberSubtitle")
    if (subEl) subEl.textContent = `${curRealm} Stage 12 to ${nextRealm}`

    const odds = getBreakthroughOdds()
    const totalEl = document.getElementById("btChamberTotalChance")
    if (totalEl) totalEl.textContent = `${Math.round(odds.total * 100)}%`

    const breakdownEl = document.getElementById("btChamberBreakdown")
    if (breakdownEl) {
        const fmtPct = v => `${v >= 0 ? "+" : ""}${Math.round(v * 100)}%`
        const rows = [
            {label: "Realm Base Rate", value: `${Math.round(odds.baseRate * 100)}%`, cls: ""},
            {label: `Insight (${format(odds.daoInsight)})`, value: fmtPct(odds.insightBonus), cls: odds.insightBonus > 0 ? "is-pos" : ""},
            {label: `Foundation (${odds.totalFoundationTiers} tiers)`, value: fmtPct(odds.foundationBonus), cls: odds.foundationBonus > 0 ? "is-pos" : ""},
            {label: `Qi Richness (${odds.localRichness.toFixed(2)}x)`, value: fmtPct(odds.richnessBonus), cls: odds.richnessBonus > 0 ? "is-pos" : ""},
            {label: "Pill Sacrifices", value: fmtPct(odds.pillBonus), cls: odds.pillBonus > 0 ? "is-gold" : ""},
        ]
        breakdownEl.innerHTML = rows.map(r => `<div class="bt-odds-row"><span>${r.label}</span><strong class="${r.cls}">${r.value}</strong></div>`).join("")
    }

    const listEl = document.getElementById("btChamberPillList")
    if (listEl) {
        const pills = getBreakthroughAvailablePills()
        if (!pills.length) {
            listEl.innerHTML = `<div class="bt-pills-empty">No breakthrough-attuned pills or elixirs in inventory. About 40% of brewed Apothecary pills carry a Breakthrough bonus.</div>`
        } else {
            listEl.replaceChildren()
            pills.forEach(p => {
                const selected = Math.max(0, Math.min(p.owned, btSelectedPills.get(p.recipeId) || 0))
                const row = document.createElement("div")
                row.className = `bt-pill-row tier-${p.tier.toLowerCase()}${selected > 0 ? " is-selected" : ""}`
                const safeName = p.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
                row.innerHTML = `
                    <div class="bt-pill-info">
                        <span class="bt-pill-name">${safeName}</span>
                        <span class="bt-pill-meta">${p.tier} · Owned x${format(p.owned)} · +${Math.round(p.bonusPerPill * 100)}% each</span>
                    </div>
                    <div class="bt-pill-controls">
                        <button type="button" class="w3-button button bt-qty-btn" aria-label="Remove one ${safeName}" ${selected <= 0 ? "disabled" : ""}>−</button>
                        <span class="bt-pill-qty">${selected}</span>
                        <button type="button" class="w3-button button bt-qty-btn" aria-label="Sacrifice one ${safeName}" ${selected >= p.owned ? "disabled" : ""}>+</button>
                    </div>
                `
                const btns = row.querySelectorAll("button")
                btns[0].addEventListener("click", () => adjustBreakthroughPill(p.recipeId, -1))
                btns[1].addEventListener("click", () => adjustBreakthroughPill(p.recipeId, 1))
                listEl.appendChild(row)
            })
        }
    }

    const attemptBtn = document.getElementById("btAttemptBtn")
    if (attemptBtn) {
        attemptBtn.disabled = !isBreakthroughReady()
        attemptBtn.textContent = `Breakthrough (${Math.round(odds.total * 100)}%)`
    }
    const clearBtn = document.getElementById("btClearPillsBtn")
    if (clearBtn) clearBtn.disabled = odds.sacrificed.length === 0
}

function openBreakthroughChamber() {
    if (!isBreakthroughReady()) {
        showToast("Reach Stage 12 to enter the Breakthrough Chamber.", true)
        return
    }
    const dialog = document.getElementById("breakthroughChamberDialog")
    if (!dialog) return
    renderBreakthroughChamber()
    if (!dialog.open) dialog.showModal()
}

function closeBreakthroughPillRatesPopover() {
    const pop = document.getElementById("btPillRatesPopover")
    const btn = document.getElementById("btPillRatesInfoBtn")
    if (pop) pop.classList.add("hidden")
    if (btn) btn.setAttribute("aria-expanded", "false")
}

function toggleBreakthroughPillRatesPopover(btn) {
    const pop = document.getElementById("btPillRatesPopover")
    if (!pop) return
    const openNext = pop.classList.contains("hidden")
    pop.classList.toggle("hidden", !openNext)
    if (btn) btn.setAttribute("aria-expanded", openNext ? "true" : "false")
}

function closeBreakthroughChamber() {
    closeBreakthroughPillRatesPopover()
    const dialog = document.getElementById("breakthroughChamberDialog")
    if (dialog?.open) dialog.close()
}

function adjustBreakthroughPill(recipeId, delta) {
    const pills = getBreakthroughAvailablePills()
    const match = pills.find(p => p.recipeId === String(recipeId))
    if (!match) return
    const cur = btSelectedPills.get(match.recipeId) || 0
    const next = Math.max(0, Math.min(match.owned, cur + delta))
    if (next <= 0) btSelectedPills.delete(match.recipeId)
    else btSelectedPills.set(match.recipeId, next)
    renderBreakthroughChamber()
}

function clearBreakthroughPills() {
    btSelectedPills.clear()
    renderBreakthroughChamber()
}

function openTribulationFailureDialog(report) {
    const dialog = document.getElementById("tribulationFailureDialog")
    if (!dialog || !report) return

    const host = document.getElementById("tribFailDiagramHost")
    const srcSvg = document.getElementById("foundationSvg")
    if (host && srcSvg) {
        const clone = srcSvg.cloneNode(true)
        clone.removeAttribute("id")
        clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"))
        clone.setAttribute("class", "foundation-svg trib-fail-svg")
        clone.setAttribute("data-path", activeFoundationPath || "tampering")
        host.replaceChildren(clone)
    }

    const sevBadge = document.getElementById("tribFailSeverityBadge")
    if (sevBadge) {
        sevBadge.textContent = report.severityLabel
        sevBadge.className = `trib-severity-badge is-${report.severityKey}`
    }
    const vesselStatus = document.getElementById("tribFailVesselStatus")
    if (vesselStatus) vesselStatus.textContent = `${report.severityLabel.toUpperCase()} · -${report.stageDrop} STAGES`

    const titleEl = document.getElementById("tribFailTitle")
    if (titleEl) titleEl.textContent = "Heavenly Tribulation Failed"
    const subEl = document.getElementById("tribFailSubtitle")
    if (subEl) subEl.textContent = `${report.fromRealm} to ${report.targetRealm} (Failed)`

    const grid = document.getElementById("tribFailSummaryGrid")
    if (grid) {
        grid.innerHTML = `
            <div class="trib-stat-card"><span>Final Odds</span><strong>${Math.round(report.chance * 100)}%</strong></div>
            <div class="trib-stat-card"><span>Tribulation Roll</span><strong class="is-fail">${Math.round(report.roll * 100)}%</strong></div>
            <div class="trib-stat-card"><span>Stage Result</span><strong class="is-fail">${report.prevStage} to ${report.newStage}</strong></div>
            <div class="trib-stat-card"><span>Lifespan Penalty</span><strong class="is-fail">-${report.lifePenalty} yrs</strong></div>
        `
    }

    const pillsBox = document.getElementById("tribFailPillsUsed")
    if (pillsBox) {
        if (!report.sacrificed.length) {
            pillsBox.innerHTML = `<div class="trib-empty-note">No pills or elixirs were sacrificed during this tribulation.</div>`
        } else {
            pillsBox.innerHTML = report.sacrificed.map(p => {
                const safeName = p.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
                return `<div class="trib-pill-chip tier-${p.tier.toLowerCase()}"><span>${safeName} x${p.qty}</span><strong>+${Math.round(p.totalBonus * 100)}%</strong></div>`
            }).join("")
        }
    }

    const dedList = document.getElementById("tribFailDeductions")
    if (dedList) {
        const rows = [
            `<li><span>Cultivation Stage Setback</span><strong class="is-fail">-${report.stageDrop} stages (Stage ${report.prevStage} to ${report.newStage})</strong></li>`,
            `<li><span>Lifespan Shortened</span><strong class="is-fail">-${report.lifePenalty} years</strong></li>`,
            `<li><span>Residual Qi Dissipated</span><strong class="is-fail">-${format(Math.floor(report.qiLost))} Qi</strong></li>`,
            `<li><span>Pill Offerings Consumed</span><strong class="is-warn">${report.sacrificed.reduce((s, p) => s + p.qty, 0)} pill(s) lost (+${Math.round(report.pillBonus * 100)}% bonus spent)</strong></li>`,
        ]
        if (Array.isArray(report.foundationDrops) && report.foundationDrops.length > 0) {
            report.foundationDrops.forEach(d => {
                rows.push(`<li><span>${d.pathLabel} Crack: ${d.name}</span><strong class="is-fail">Tier ${d.prevTier} to ${d.newTier} (-${d.drop})</strong></li>`)
            })
        } else {
            rows.push(`<li><span>Foundation Vessel</span><strong class="is-warn">Intact (no tier lost)</strong></li>`)
        }
        dedList.innerHTML = rows.join("")
    }

    // Re-trigger thunder animations
    dialog.classList.remove("is-thundering")
    if (!dialog.open) dialog.showModal()
    window.requestAnimationFrame(() => dialog.classList.add("is-thundering"))
    if (typeof window.playUiSfx === "function") window.playUiSfx("error")
}

function closeTribulationFailureDialog() {
    const dialog = document.getElementById("tribulationFailureDialog")
    if (dialog) {
        dialog.classList.remove("is-thundering")
        if (dialog.open) dialog.close()
    }
}

function openTribulationSuccessDialog(report) {
    const dialog = document.getElementById("tribulationSuccessDialog")
    if (!dialog || !report) return

    const host = document.getElementById("tribSuccessDiagramHost")
    const srcSvg = document.getElementById("foundationSvg")
    if (host && srcSvg) {
        const clone = srcSvg.cloneNode(true)
        clone.removeAttribute("id")
        clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"))
        clone.setAttribute("class", "foundation-svg trib-success-svg")
        clone.setAttribute("data-path", activeFoundationPath || "tampering")
        host.replaceChildren(clone)
    }

    const badge = document.getElementById("tribSuccessBadge")
    if (badge) badge.textContent = "Realm Ascended"
    const vesselStatus = document.getElementById("tribSuccessVesselStatus")
    if (vesselStatus) vesselStatus.textContent = `ASCENDED TO ${report.toRealm.toUpperCase()}`

    const titleEl = document.getElementById("tribSuccessTitle")
    if (titleEl) titleEl.textContent = "Realm Breakthrough Succeeded"
    const subEl = document.getElementById("tribSuccessSubtitle")
    if (subEl) subEl.textContent = `${report.fromRealm} Stage 12 to ${report.toRealm} Stage 1`

    const grid = document.getElementById("tribSuccessSummaryGrid")
    if (grid) {
        grid.innerHTML = `
            <div class="trib-stat-card"><span>Final Odds</span><strong class="is-ok">${Math.round(report.chance * 100)}%</strong></div>
            <div class="trib-stat-card"><span>Tribulation Roll</span><strong class="is-ok">${Math.round(report.roll * 100)}%</strong></div>
            <div class="trib-stat-card"><span>Realm Reached</span><strong class="is-ok">${report.toRealm}</strong></div>
            <div class="trib-stat-card"><span>Lifespan Gained</span><strong class="is-ok">${report.lifeGainLabel}</strong></div>
        `
    }

    const pillsBox = document.getElementById("tribSuccessPillsUsed")
    if (pillsBox) {
        if (!report.sacrificed.length) {
            pillsBox.innerHTML = `<div class="trib-empty-note">Pure cultivation alone carried you past the tribulation.</div>`
        } else {
            pillsBox.innerHTML = report.sacrificed.map(p => {
                const safeName = p.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
                return `<div class="trib-pill-chip tier-${p.tier.toLowerCase()}"><span>${safeName} x${p.qty}</span><strong>+${Math.round(p.totalBonus * 100)}%</strong></div>`
            }).join("")
        }
    }

    const gainsList = document.getElementById("tribSuccessGains")
    if (gainsList) {
        const rows = [
            `<li><span>New Realm</span><strong class="is-ok">${report.fromRealm} to ${report.toRealm}</strong></li>`,
            `<li><span>Cultivation Stage</span><strong class="is-ok">Stage 1 / 12</strong></li>`,
            `<li><span>Lifespan Extended</span><strong class="is-ok">${report.lifeGainLabel}</strong></li>`,
        ]
        if (report.immortalQiMult && report.immortalQiMult > 1) {
            rows.push(`<li><span>Transcendent Qi Resonance</span><strong class="is-ok">x${format(report.immortalQiMult)} Qi/day · x${format(report.immortalStatMult)} STR &amp; VIT</strong></li>`)
        }
        rows.push(`<li><span>Pill Offerings Consumed</span><strong class="is-gold">${report.sacrificed.reduce((s, p) => s + p.qty, 0)} pill(s) (+${Math.round(report.pillBonus * 100)}% bonus)</strong></li>`)
        gainsList.innerHTML = rows.join("")
    }

    dialog.classList.remove("is-ascending")
    if (!dialog.open) dialog.showModal()
    window.requestAnimationFrame(() => dialog.classList.add("is-ascending"))
}

function closeTribulationSuccessDialog() {
    const dialog = document.getElementById("tribulationSuccessDialog")
    if (dialog) {
        dialog.classList.remove("is-ascending")
        if (dialog.open) dialog.close()
    }
}

function applyTribulationFoundationDamage(severityKey) {
    if (!gameData.foundation || typeof gameData.foundation !== "object") return []
    const chance = severityKey === "catastrophic" ? 0.75 : (severityKey === "severe" ? 0.60 : 0.45)
    if (Math.random() >= chance) return []

    const refUnlocked = isFoundationRefinementUnlocked()
    const candidates = foundationPartData.filter(p => {
        if (p.path === "refinement" && !refUnlocked) return false
        return (gameData.foundation[p.id] || 0) >= 1
    })
    if (!candidates.length) return []

    const maxPartsHit = severityKey === "catastrophic" && candidates.length >= 2 ? 2 : 1
    const drops = []
    const pool = candidates.slice()
    for (let i = 0; i < maxPartsHit && pool.length > 0; i++) {
        const pickIdx = Math.floor(Math.random() * pool.length)
        const part = pool.splice(pickIdx, 1)[0]
        const prevTier = gameData.foundation[part.id] || 0
        const maxDrop = severityKey === "catastrophic" && prevTier >= 2 ? 2 : 1
        const drop = Math.min(prevTier, maxDrop)
        const newTier = Math.max(0, prevTier - drop)
        gameData.foundation[part.id] = newTier
        drops.push({
            partId: part.id,
            name: part.name,
            pathLabel: part.path === "refinement" ? "Body Refinement" : "Body Tampering",
            prevTier,
            newTier,
            drop,
        })
    }
    if (drops.length > 0) {
        if (typeof invalidateStatCache === "function") invalidateStatCache()
        lastFoundationRenderKey = ""
    }
    return drops
}

function executeManualBreakthrough() {
    if (!isBreakthroughReady()) return
    const odds = getBreakthroughOdds()
    const fromRealm = cultivationRealms[gameData.realmIndex]?.name || "Unknown"
    const targetRealm = cultivationRealms[gameData.realmIndex + 1]?.name || "Next Realm"
    const prevStage = gameData.stage
    const qiLost = Math.max(0, gameData.qi || 0)

    // Consume selected pills from inventory
    if (!gameData.consumables) gameData.consumables = {}
    odds.sacrificed.forEach(p => {
        const cur = Math.max(0, Math.floor(Number(gameData.consumables[p.recipeId]) || 0))
        const left = Math.max(0, cur - p.qty)
        if (left <= 0) delete gameData.consumables[p.recipeId]
        else gameData.consumables[p.recipeId] = left
    })
    btSelectedPills.clear()
    closeBreakthroughChamber()
    tempData.breakthroughNoticeShown = false

    const roll = Math.random()
    if (roll < odds.total) {
        const stageReq = getStageQiRequirement()
        gameData.realmIndex += 1
        gameData.stage = 1
        gameData.qi = Math.max(0, (gameData.qi || 0) - stageReq)
        gameData.lifespanBonus += 7
        const realmName = cultivationRealms[gameData.realmIndex].name
        const immortalQiMult = getImmortalAscensionQiMultiplier(gameData.realmIndex)
        const immortalStatMult = getImmortalAscensionStatMultiplier(gameData.realmIndex)
        let lifeGainLabel = "+7 yrs"
        if (gameData.realmIndex === 6) {
            lifeGainLabel = "+10,000 yrs"
            addStoryEntry(`Tribulation overcome (${Math.round(odds.total * 100)}% odds). Broke through to ${realmName} and gained +10,000 years of lifespan!`)
        } else if (gameData.realmIndex === 7) {
            lifeGainLabel = "Infinite"
            addStoryEntry(`Tribulation overcome (${Math.round(odds.total * 100)}% odds). Ascended to ${realmName}. Your lifespan is now infinite!`)
        } else if (gameData.realmIndex >= 8) {
            lifeGainLabel = "Eternal"
            addStoryEntry(`Tribulation overcome (${Math.round(odds.total * 100)}% odds). Transcended into ${realmName} (x${format(immortalQiMult)} Qi/d, x${format(immortalStatMult)} STR & VIT)!`)
        } else {
            addStoryEntry(`Tribulation overcome (${Math.round(odds.total * 100)}% odds). Broke through to ${realmName} and gained 7 years of lifespan.`)
        }
        const successReport = {
            fromRealm,
            toRealm: realmName,
            chance: odds.total,
            roll,
            lifeGainLabel,
            immortalQiMult,
            immortalStatMult,
            sacrificed: odds.sacrificed,
            pillBonus: odds.pillBonus,
        }
        triggerBreakthroughFx("realm", realmName, "Realm Breakthrough", true, () => {
            openTribulationSuccessDialog(successReport)
        })
        if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade")
        checkGameCompletion()
        window.setTimeout(renderHunting, 120)
        renderFoundation()
        updateUI()
        saveGameData()
        return
    }

    // Failure: determine severity based on how badly the roll missed the target odds
    const margin = roll - odds.total
    let stageDrop = 2
    let lifePenalty = 2
    let severityKey = "minor"
    let severityLabel = "Minor Backlash"
    if (margin >= 0.35 || roll >= 0.90) {
        stageDrop = 5
        lifePenalty = 5
        severityKey = "catastrophic"
        severityLabel = "Catastrophic Backlash"
    } else if (margin >= 0.16) {
        stageDrop = 4
        lifePenalty = 3
        severityKey = "severe"
        severityLabel = "Severe Backlash"
    }

    const newStage = Math.max(1, prevStage - stageDrop)
    gameData.stage = newStage
    gameData.qi = 0
    gameData.lifespanPenalty += lifePenalty
    const foundationDrops = applyTribulationFoundationDamage(severityKey)
    const dropSummary = foundationDrops.length
        ? ` Foundation damaged: ${foundationDrops.map(d => `${d.name} ${d.prevTier} to ${d.newTier}`).join(", ")}.`
        : ""
    addStoryEntry(`Heavenly Tribulation failed (${severityLabel}, ${Math.round(odds.total * 100)}% odds vs ${Math.round(roll * 100)}% roll). Dropped ${prevStage - newStage} stages and lost ${lifePenalty} years of lifespan.${dropSummary}`)

    const report = {
        fromRealm,
        targetRealm,
        chance: odds.total,
        roll,
        prevStage,
        newStage,
        stageDrop: prevStage - newStage,
        lifePenalty,
        qiLost,
        severityKey,
        severityLabel,
        sacrificed: odds.sacrificed,
        pillBonus: odds.pillBonus,
        foundationDrops,
    }
    renderHunting()
    renderFoundation()
    updateUI()
    saveGameData()

    // Play the exact same realm breakthrough FX in RED/FAILED mode, then open the thundered failure report modal!
    triggerBreakthroughFx("fail", "Tribulation Failed", `${severityLabel} · -${report.stageDrop} Stages`, true, () => {
        openTribulationFailureDialog(report)
    })
}

function attemptBreakthrough() {
    // Legacy entry point now routes to the manual Breakthrough Chamber
    openBreakthroughChamber()
}

window.openBreakthroughChamber = openBreakthroughChamber
window.closeBreakthroughChamber = closeBreakthroughChamber
window.toggleBreakthroughPillRatesPopover = toggleBreakthroughPillRatesPopover
window.clearBreakthroughPills = clearBreakthroughPills
window.executeManualBreakthrough = executeManualBreakthrough
window.closeTribulationFailureDialog = closeTribulationFailureDialog
window.openTribulationSuccessDialog = openTribulationSuccessDialog
window.closeTribulationSuccessDialog = closeTribulationSuccessDialog


const gameTipsData = [
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Attributes (STR, VIT, DDG, HP)",
        text: "Strength (STR, red) increases physical attack power in hunts and the Patriarch duel. Vitality (VIT, green) increases durability and Max Health. Dodge (DDG, blue) gives a chance to fully evade enemy attacks, capped at 65%. Health (HP, yellow) is your combat life pool (100 + VIT x 20)."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "XP Multiplier & Bonus Pools",
        text: "The sidebar XP multiplier combines your equipped gear XP multiplier, Foundation XP bonuses, Dao Meditation, Butler, Residence, and Legacy Study. Passive XP skills add together inside one shared skill pool, and equipped tool/treasure XP effects add together inside one shared gear pool so growth stays balanced."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Qi Richness",
        text: "Multiplies your daily Qi generation based on your current location on the World map. Traveling between cities lowers Qi Richness temporarily until you arrive at a richer realm city."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Epiphany",
        text: "A percentage multiplier for Qi/day from equipped gear and your Dantian Foundation upgrade. Higher Epiphany helps you break through cultivation stages faster."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Insight",
        text: "The combined sum of your Focused Mind (Concentration) and Dao Meditation stages. It tracks mental cultivation depth and boosts critical strike chance in the Patriarch duel, rather than adding a separate global XP multiplier."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Major Events",
        text: "World events begin after age 17 and rotate periodically with temporary buffs or challenges. The sidebar shows the active event name, and tapping its ! button reveals full effects and remaining duration."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Dao Essence",
        text: "Persistent rebirth currency earned when you ascend or reincarnate. It carries over across lives and is spent in the Rebirth & Legacy Upgrades menu. Repeated Normal Rebirths past your first 4 runs slowly reduce bonus Dao Essence (down to 40% minimum), while Major Rebirths always pay full rewards."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Time Array",
        text: "Accelerates the passage of in-game days, speeding up XP gain, income, and Qi generation. Time Array scales smoothly early (up to 5x alone) and stacks with Cloudsea Array Resonance (logarithmic, up to 2.2x) with a combined hard cap of 10x total speed."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Peak Stage & Effects",
        text: "Peak shows the highest stage you ever reached in a previous life for that job or path. Regaining progress toward your Peak grants a diminishing catch-up XP boost up to x4.0. Effect shows the passive bonus each path grants."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Upkeep & Spirit Stone Flow",
        text: "Flow / Daily is Gathered / Daily minus Upkeep / Daily. Job upkeep scales with job income, and path upkeep scales with path stage and current job bracket. Spirit Trade (up to 45%), Dreadful Presence (up to 40%), and Heavenly Barrier (up to 40%) share a combined 55% maximum upkeep reduction cap. World events apply separately."
    },
    {
        category: "stats",
        badge: "Stats & Info",
        title: "Number Suffixes",
        text: "Large numbers use clear uppercase suffixes for quadrillion and quintillion: k (thousand), M (million), B (billion), T (trillion), QD (quadrillion), QT (quintillion), Sx (sextillion), Sp (septillion), Oc (octillion), No (nonillion), and Dc (decillion)."
    },
    {
        category: "requirements",
        badge: "Requirements",
        title: "How to Unlock Time Array",
        text: "Reach Formation Adept (Mage) stage 10. To unlock the Formation track first, reach Focused Mind stage 200 and Dao Meditation stage 200 to open Scripture Student, then advance Qi Circulation to 250 and Scripture Student to 10 for Formation Apprentice, then Qi Circulation to 400 and Formation Apprentice to 10 for Formation Adept."
    },
    {
        category: "requirements",
        badge: "Requirements",
        title: "Automation Settings",
        text: "Reach Age 20 to unlock Automation in the Settings tab, letting you auto-promote jobs and auto-train your lowest level path."
    },
    {
        category: "requirements",
        badge: "Requirements",
        title: "Foundation Tab",
        text: "Complete your first Major Rebirth (Awakening Rebirth or higher) in the Asc menu to unlock the Foundation tab with Skin, Bone, Organs, and Dantian upgrades."
    },
    {
        category: "requirements",
        badge: "Requirements",
        title: "Demonic Qi & Ashen Sanctum",
        text: "Complete Breakseal Rebirth (requires Age 85+) to unlock Demonic Qi (+0.01/d base plus Dantian bonuses), Dark magic, Ashen Sovereign Sanctum, and permanently unlock the Beyond-Ashen Southern Continent across all future rebirths."
    },
    {
        category: "requirements",
        badge: "Requirements",
        title: "Major Rebirth Tiers",
        text: "Awakening Rebirth unlocks at Age 70+, Breakseal at Age 85+, Tribulation at Age 105+, Ascendant at Age 150+, and Nirvana at Age 175+. Each completed tier unlocks new sets of jobs, paths, and Market misc items."
    },
    {
        category: "requirements",
        badge: "Requirements",
        title: "Job Guilds & Expansion Sets",
        text: "Alchemy Guild unlocks at Spirit Market Trader 20 and Dao Meditation 50. Sky Vault Commerce unlocks at Realm 2 Stage 1. Alchemy Arts unlocks at Dao Meditation 40. Array Arts unlocks at Qi Circulation 100."
    },
    {
        category: "requirements",
        badge: "Requirements",
        title: "Regional Jobs & Paths",
        text: "Each city on the World map has regional jobs and paths with stronger passives. Cloudveil Summit unlocks at Age 32 (Realm 2 Stage 4, 4 Azure Drakes defeated). You must travel to a region to train or work its tasks, and many require earlier regional tiers at stage 10."
    },
    {
        category: "combat",
        badge: "Combat & Gear",
        title: "Equipping & Sorting Inventory",
        text: "You can equip up to 10 items from Hunting or the Market. Use the Sort button to open the dual-panel sorter (status/name on one side, highest stat/effect on the other) and toggle Auto-Sell Duplicates right beside it."
    },
    {
        category: "combat",
        badge: "Combat & Gear",
        title: "Mythical Flat Qi / Day",
        text: "Mythical items grant flat Qi per day that also scales with your current age (+3 flat Qi/day per year of age), making them powerful throughout long lifespans."
    },
    {
        category: "combat",
        badge: "Combat & Gear",
        title: "Hunting & Boss Readiness",
        text: "Beating stronger beasts drops higher-tier gear and Spirit Stones. Stacking Vitality, Dodge (up to 65%), and Strength is key for surviving late beasts and the Ashen Sanctum Patriarch duel."
    },
    {
        category: "progression",
        badge: "Progression",
        title: "Balancing Jobs, Paths & Upkeep",
        text: "Train high-level paths while holding a strong job so Flow / Daily stays positive. If your treasury drops below zero with no way to pay upkeep, bankruptcy resets your residence and misc items."
    },
    {
        category: "progression",
        badge: "Progression",
        title: "Using Mobile & Desktop Tips",
        text: "On mobile, the left sidebar gently auto-scrolls after 30 seconds of inactivity to hint at more stats below. You can toggle Sidebar Auto-Scroll on or off anytime inside Settings."
    },
    {
        category: "shrine",
        badge: "Shrine & Lineage",
        title: "Emberlands Shrine & Medicinal Dust",
        text: "Unlock Emberlands at Qi Gathering Stage 5 to enter the Emberlands Shrine. Spend Medicinal Dust (from failed Apothecary brews, Broker crates, or Barter Chest trades) to kindle temporary timed blessings boosting Qi, XP, Strength, Vitality, Dodge, Max HP, Blood Qi, Drop Luck, and Shrine cost cuts."
    },
    {
        category: "shrine",
        badge: "Shrine & Lineage",
        title: "Bloodlines (700) & Talents (1,000) Tiers 7 to 1",
        text: "Offer both Medicinal Dust and Blood Qi at the Shrine to awaken 1 Bloodline (out of 700) and 1 Talent (out of 1,000) across Tier 7 (lowest) up to Tier 1 (highest Primordial). Higher tiers grant stronger multi-stat multipliers, and every Talent carries its own unique vector emblem (shown beside its name on desktop and inside the ! panel on mobile)."
    },
    {
        category: "shrine",
        badge: "Shrine & Lineage",
        title: "Rebirth Retention & 1x Per-Life Rerolls",
        text: "Awakened Bloodlines and Talents stay permanently bound across all rebirths. Each lifetime allows one reroll per slot at the Emberlands Shrine; re-rolling opens a comparison window so you can Keep Current or Equip New without ever losing a prized roll."
    }
]

let activeTipsCategory = "all"

function renderTipsList() {
    const list = document.getElementById("tipsList")
    if (!list) return
    const items = activeTipsCategory === "all"
        ? gameTipsData
        : gameTipsData.filter(tip => tip.category === activeTipsCategory)
    list.innerHTML = ""
    items.forEach(tip => {
        const card = document.createElement("article")
        card.className = "tip-card"
        const top = document.createElement("div")
        top.className = "tip-card-top"
        const title = document.createElement("h3")
        title.className = "tip-card-title"
        title.textContent = tip.title
        const badge = document.createElement("span")
        badge.className = `tip-badge tip-badge-${tip.category}`
        badge.textContent = tip.badge
        top.append(title, badge)
        const body = document.createElement("p")
        body.className = "tip-card-body"
        body.textContent = tip.text
        card.append(top, body)
        list.append(card)
    })
}

function filterTipsCategory(category) {
    activeTipsCategory = category || "all"
    const dialog = document.getElementById("tipsDialog")
    if (dialog) {
        dialog.querySelectorAll(".tips-cat-btn").forEach(btn => {
            btn.classList.toggle("active", btn.getAttribute("data-tip-cat") === activeTipsCategory)
        })
    }
    renderTipsList()
}

function openTipsDialog() {
    const dropdown = document.getElementById("rebirthMoreDropdown")
    if (dropdown) dropdown.open = false
    const dialog = document.getElementById("tipsDialog")
    if (!dialog) return
    filterTipsCategory(activeTipsCategory)
    if (!dialog.open) dialog.showModal()
}

function closeTipsDialog() {
    const dialog = document.getElementById("tipsDialog")
    if (dialog?.open) dialog.close()
}

const INTRO_STORY_SEEN_KEY = "cultivationIntroStorySeen_v3"
const ASHE_STORY_LINES = [
    "Long ago, the Ashen Sect walked a forbidden path, devouring the Qi of countless realms until the eight great sects united to tear down their crimson halls and shatter their altars.",
    "Driven to the brink, the elder Ashen Dao Patriarch unleashed a tempest of ink and blood that overpowered his foes, yet under their combined sword arrays he was grievously wounded.",
    "Forced to retreat, he vanished beyond mortal maps into a hidden mountain cave to mend his shattered Dao. Cultivate across rebirths, find his sanctum, and strike him down before ash consumes the realm.",
]

function renderAshenStoryLines(containerId) {
    const el = document.getElementById(containerId)
    if (!el) return
    el.replaceChildren()
    if (containerId === "chronicleStoryLines") {
        const p = document.createElement("p")
        p.className = "story-prose-justified"
        p.textContent = ASHE_STORY_LINES.join(" ")
        el.appendChild(p)
        return
    }
    ASHE_STORY_LINES.forEach((line, idx) => {
        const p = document.createElement("p")
        p.className = "story-line-item"
        p.style.setProperty("--line-idx", String(idx))
        p.textContent = line
        el.appendChild(p)
    })
}

function openStoryDialog() {
    const dropdown = document.getElementById("rebirthMoreDropdown")
    if (dropdown) dropdown.open = false
    const dialog = document.getElementById("storyLinesDialog")
    if (!dialog) return
    renderAshenStoryLines("storyLinesDialogList")
    if (!dialog.open) dialog.showModal()
}

function closeStoryDialog() {
    const dialog = document.getElementById("storyLinesDialog")
    if (dialog?.open) dialog.close()
}


let breakthroughFxCompleteCb = null

function stopBreakthroughFx() {
    if (breakthroughFxRaf) {
        window.cancelAnimationFrame(breakthroughFxRaf)
        breakthroughFxRaf = null
    }
    if (breakthroughFxTimer) {
        window.clearTimeout(breakthroughFxTimer)
        breakthroughFxTimer = null
    }
    const overlay = document.getElementById("breakthroughFxOverlay")
    if (overlay) {
        overlay.classList.remove("is-active", "is-fail")
        overlay.classList.add("hidden")
    }
    const sealEl = document.getElementById("breakthroughFxSeal")
    if (sealEl) sealEl.textContent = "印"
    if (typeof breakthroughFxCompleteCb === "function") {
        const cb = breakthroughFxCompleteCb
        breakthroughFxCompleteCb = null
        cb()
    }
}

function triggerBreakthroughFx(kind, titleText, subtitleText, force = false, onComplete = null) {
    const isFail = kind === "fail"
    if (!force && !isFail) {
        if (!breakthroughFxEnabled) return
        if (BREAKTHROUGH_FX_MODE === "off") return
        if (BREAKTHROUGH_FX_MODE !== "both" && BREAKTHROUGH_FX_MODE !== kind) return
    }
    const now = performance.now()
    if (!force && !isFail && now - lastBreakthroughFxAt < 900) return
    lastBreakthroughFxAt = now

    const overlay = document.getElementById("breakthroughFxOverlay")
    const titleEl = document.getElementById("breakthroughFxTitle")
    const subtitleEl = document.getElementById("breakthroughFxSubtitle")
    const sealEl = document.getElementById("breakthroughFxSeal")
    if (!overlay) {
        if (typeof onComplete === "function") onComplete()
        return
    }

    if (titleEl) titleEl.textContent = titleText || (isFail ? "Tribulation Failed" : "Ascension")
    if (subtitleEl) subtitleEl.textContent = subtitleText || (isFail ? "Foundation Shaken" : "Realm Breakthrough")
    if (sealEl) sealEl.textContent = isFail ? "敗" : "印"

    if (breakthroughFxRaf) {
        window.cancelAnimationFrame(breakthroughFxRaf)
        breakthroughFxRaf = null
    }
    if (breakthroughFxTimer) {
        window.clearTimeout(breakthroughFxTimer)
        breakthroughFxTimer = null
    }
    breakthroughFxCompleteCb = typeof onComplete === "function" ? onComplete : null

    // Restart GPU-only CSS animations cleanly without a forced synchronous layout reflow.
    overlay.classList.remove("is-active", "hidden")
    overlay.classList.toggle("is-fail", isFail)
    breakthroughFxRaf = window.requestAnimationFrame(() => {
        breakthroughFxRaf = window.requestAnimationFrame(() => {
            breakthroughFxRaf = null
            overlay.classList.add("is-active")
            const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
            breakthroughFxTimer = window.setTimeout(stopBreakthroughFx, reducedMotion ? 1250 : 1720)
        })
    })
}

window.previewBreakthroughFx = (title = "Golden Core", subtitle = "Realm Breakthrough") => {
    triggerBreakthroughFx("realm", title, subtitle, true)
}
window.previewTribulationFailFx = () => {
    triggerBreakthroughFx("fail", "Tribulation Failed", "Severe Backlash · -4 Stages", true)
}

function createData(data, baseData) {
    for (key in baseData) {
        var entity = baseData[key]
        createEntity(data, entity)
    }
}

function createEntity(data, entity) {
    if ("income" in entity) {data[entity.name] = new Job(entity)}
    else if ("maxXp" in entity) {data[entity.name] = new Skill(entity)}
    else {data[entity.name] = new Item(entity)}
    data[entity.name].id = "row " + entity.name
}

function createRequiredRow(categoryName) {
    var requiredRow = document.getElementsByClassName("requiredRowTemplate")[0].content.firstElementChild.cloneNode(true)
    requiredRow.classList.add("requiredRow")
    requiredRow.classList.add(removeSpaces(categoryName))
    requiredRow.id = categoryName
    return requiredRow
}

function createHeaderRow(templates, categoryType, categoryName, includeRegionalInfo = false) {
    var headerRow = templates.headerRow.content.firstElementChild.cloneNode(true)
    const categoryCell = headerRow.getElementsByClassName("category")[0]
    const categoryLabel = getCultivationCategory(categoryName)
    if (isRegionalCategory(categoryName) && includeRegionalInfo) {
        const wrap = document.createElement("span")
        wrap.className = "regional-category-header"
        wrap.append(document.createTextNode(categoryLabel))
        const infoBtn = document.createElement("button")
        infoBtn.className = "table-info-button"
        infoBtn.type = "button"
        infoBtn.textContent = "!"
        infoBtn.setAttribute("aria-haspopup", "dialog")
        infoBtn.setAttribute("aria-expanded", "false")
        const isJob = categoryType == jobCategories
        infoBtn.setAttribute("aria-label", isJob ? "About Regional Jobs" : "About Regional Paths")
        infoBtn.onclick = event => {
            event.stopPropagation()
            showEffectInfo(
                isJob ? "Regional Jobs" : "Regional Paths",
                isJob
                    ? "Regional jobs pay higher spirit stones with higher stage XP needs, and can only be worked while stationed in that region. Traveling away automatically switches you back to a Normal Job. Double-click any row for exact requirements."
                    : "Regional paths grant stronger permanent passive bonuses everywhere, even when locked away from their region, at the cost of higher stage XP needs. Traveling away switches training back to a Normal Path. Double-click any row for exact requirements.",
                infoBtn,
            )
        }
        wrap.appendChild(infoBtn)
        categoryCell.replaceChildren(wrap)
    } else {
        categoryCell.textContent = categoryLabel
    }
    if (categoryType != itemCategories) {
        const valueType = headerRow.getElementsByClassName("valueType")[0]
        valueType.dataset.desktopLabel = categoryType == jobCategories ? "SS gains" : "Cultivation effect"
        valueType.dataset.mobileLabel = categoryType == jobCategories ? "SS gains" : "Effect"
    }

    headerRow.classList.add(removeSpaces(categoryName))
    headerRow.classList.add("headerRow")

    return headerRow
}

function updateResponsiveTableLabels() {
    const mobile = isMobileViewport()
    document.querySelectorAll(".w3-table th[data-desktop-label]").forEach(header => {
        updateTableHeader(header, mobile ? header.dataset.mobileLabel : header.dataset.desktopLabel)
    })
    document.querySelectorAll(".item-effect-header[data-info-topic]").forEach(header => {
        updateTableHeader(header, header.dataset.desktopLabel || "Spirit effect")
    })
}

function updateTableHeader(header, label) {
    let infoButton = header.querySelector(".table-info-button")
    header.replaceChildren(document.createTextNode(label))
    if (!header.dataset.infoTopic) return

    if (!infoButton) {
        infoButton = document.createElement("button")
        infoButton.className = "table-info-button"
        infoButton.type = "button"
        infoButton.textContent = "!"
        infoButton.setAttribute("aria-haspopup", "dialog")
        infoButton.setAttribute("aria-expanded", "false")
    }

    const help = {
        ss: ["SS gains", "SS = SPIRITUAL STONE. This shows daily job income before upkeep."],
        effects: [
            "Cultivation effects",
            "Qi arts increase Qi/day while selected; any selected skill adds 0.01 base Qi/day per level, and Meditation also adds 0.05 per level. Passive XP skills add together inside one shared bonus pool. Path XP boosts XP for all paths, while Magic-path XP (from treasures like the Jade Qi Pendant and Starlight Astrolabe) only boosts paths in the Qi & Longevity category and stacks with Path XP. Upkeep discounts from Spirit Trade, Dreadful Presence, and Heavenly Barrier share a 55% total reduction cap. Time Array and Cloudsea Array Resonance combine up to a 10x total speed cap.",
        ],
        treasures: [
            "Treasure effects",
            "Equipped treasures add their XP bonuses together in one shared gear pool while equipped. Path XP applies to all paths, while Magic-path XP applies only to the Qi & Longevity category. Treasures do not directly increase Qi/day or SS gains.",
        ],
        peak: [
            "Peak stage",
            "Peak records the highest stage you reached for this job or path in a previous life. It grants a diminishing catch-up XP bonus (up to x4.0) so later lives rebuild steadily.",
        ],
    }[header.dataset.infoTopic]
    infoButton.setAttribute("aria-label", `About ${help[0]}`)
    infoButton.onclick = () => showEffectInfo(help[0], help[1], infoButton)
    header.append(" ", infoButton)
}

function createRow(templates, name, categoryName, categoryType) {
    var row = templates.row.content.firstElementChild.cloneNode(true)
    const nameEl = row.getElementsByClassName("name")[0]
    if (name === "Evil control" && typeof window.createBloodQiLabelElement === "function") {
        nameEl.replaceChildren(window.createBloodQiLabelElement(" Control"))
    } else {
        nameEl.textContent = getCultivationName(name)
    }
    row.getElementsByClassName("tooltipText")[0].textContent = getCultivationTooltip(name, categoryType)
    row.id = "row " + name
    if (categoryType != itemCategories) {
        const progressBar = row.getElementsByClassName("progressBar")[0]
        progressBar.onclick = function() {setTask(name)}
        const skipCell = row.getElementsByClassName("skipSkill")[0]
        const skipCheckbox = skipCell?.getElementsByClassName("checkbox")[0]
        if (skipCheckbox) {
            skipCheckbox.checked = Boolean(gameData.taskData[name]?.isSkipped)
            skipCheckbox.setAttribute("aria-label", `Skip ${getCultivationName(name)} during automation`)
            const applySkipChange = () => {
                const task = gameData.taskData[name]
                if (!task) return
                task.isSkipped = Boolean(skipCheckbox.checked)
                if (task instanceof Skill) {
                    setSkillWithLowestMaxXp()
                    if (!isEffectivelyPaused()) autoLearn()
                } else if (task instanceof Job) {
                    if (!isEffectivelyPaused()) autoPromote()
                }
                saveGameData()
            }
            skipCheckbox.addEventListener("click", event => event.stopPropagation())
            skipCheckbox.addEventListener("change", applySkipChange)
            skipCell.addEventListener("click", event => {
                if (event.target === skipCheckbox) return
                event.stopPropagation()
                skipCheckbox.checked = !skipCheckbox.checked
                applySkipChange()
            })
        }
        if (isRegionalTask(name)) {
            let lastTapAt = 0
            const openDetails = event => {
                event.preventDefault()
                event.stopPropagation()
                showRegionalTaskDetails(name, progressBar)
            }
            row.addEventListener("dblclick", openDetails)
            row.addEventListener("touchend", event => {
                if (event.target.closest?.(".checkbox, .skipSkill")) return
                const now = Date.now()
                if (now - lastTapAt <= 320) {
                    lastTapAt = 0
                    openDetails(event)
                } else {
                    lastTapAt = now
                }
            })
        }
    } else {
        row.getElementsByClassName("button")[0].onclick = categoryName == "Properties" ? function() {setProperty(name)} : function() {setMisc(name)}
    }

    return row
}

function createAllRows(categoryType, tableId, categoryFilter = null) {
    var templates = {
        headerRow: document.getElementsByClassName(categoryType == itemCategories ? "headerRowItemTemplate" : "headerRowTaskTemplate")[0],
        row: document.getElementsByClassName(categoryType == itemCategories ? "rowItemTemplate" : "rowTaskTemplate")[0],
    }

    var table = document.getElementById(tableId)
    let isFirstCategory = true

    for (categoryName in categoryType) {
        if (categoryFilter && !categoryFilter(categoryName)) continue
        var headerRow = createHeaderRow(templates, categoryType, categoryName, isFirstCategory)
        if (isFirstCategory) {
            isFirstCategory = false
            const infoHeader = categoryType === itemCategories
                ? headerRow.querySelector(".item-effect-header")
                : headerRow.querySelector(".valueType")
            if (infoHeader) {
                infoHeader.dataset.infoTopic = categoryType === itemCategories
                    ? "treasures"
                    : categoryType === jobCategories ? "ss" : "effects"
                if (categoryType === itemCategories) infoHeader.dataset.desktopLabel = "Spirit effect"
            }
            if (categoryType !== itemCategories) {
                const peakHeader = headerRow.querySelector(".maxLevel")
                if (peakHeader) {
                    peakHeader.dataset.infoTopic = "peak"
                    peakHeader.dataset.desktopLabel = "Peak"
                    peakHeader.dataset.mobileLabel = "Peak"
                }
            }
        }
        table.appendChild(headerRow)

        var category = categoryType[categoryName]
        const regionalCat = isRegionalCategory(categoryName)
        category.forEach(function(name) {
            var row = createRow(templates, name, categoryName, categoryType)
            table.appendChild(row)
            if (regionalCat) {
                const reqRow = document.createElement("tr")
                reqRow.className = "regional-task-req-row"
                reqRow.id = "reqRow " + name
                const reqCell = document.createElement("td")
                reqCell.className = "w3-text-gray regional-task-req-cell"
                reqCell.colSpan = 8
                reqRow.appendChild(reqCell)
                table.appendChild(reqRow)
            }
        })

        if (!regionalCat) {
            var requiredRow = createRequiredRow(categoryName)
            table.append(requiredRow)
        }
    }
}

let quickTaskDomCache = {
    root: null,
    job: null,
    skill: null,
}

function getQuickTaskRefs(taskType) {
    const root = document.getElementById("quickTaskDisplay")
    if (!root) return null
    if (quickTaskDomCache.root !== root) {
        quickTaskDomCache = { root, job: null, skill: null }
    }
    let refs = quickTaskDomCache[taskType]
    if (refs && refs.bar && refs.bar.isConnected) return refs
    const bar = root.getElementsByClassName(taskType)[0]
    if (!bar) return null
    refs = {
        bar,
        name: bar.getElementsByClassName("name")[0] || null,
        fill: bar.getElementsByClassName("progressFill")[0] || null,
        lastLabelKey: "",
    }
    quickTaskDomCache[taskType] = refs
    return refs
}

function updateQuickTaskDisplay(taskType) {
    const currentTask = taskType == "job" ? gameData.currentJob : gameData.currentSkill
    if (!currentTask) return
    const refs = getQuickTaskRefs(taskType)
    if (!refs || !refs.name || !refs.fill) return
    if (currentTask.name === "Evil control" && typeof window.createBloodQiLabelElement === "function") {
        const key = `blood:${format(currentTask.level)}`
        if (refs.lastLabelKey !== key) {
            refs.name.replaceChildren(window.createBloodQiLabelElement(" Control"), document.createTextNode(" · " + format(currentTask.level)))
            refs.lastLabelKey = key
        }
    } else {
        const txt = getCultivationName(currentTask.name) + " · " + format(currentTask.level)
        if (refs.lastLabelKey !== txt) {
            setTextDirty(refs.name, txt)
            refs.lastLabelKey = txt
        }
    }
    setScaleXDirty(refs.fill, computeTaskFillRatio(currentTask))
}

function updateRequiredRows(data, categoryType) {
    var requiredRows = document.getElementsByClassName("requiredRow")
    for (requiredRow of requiredRows) {
        var nextEntity = null
        var category = categoryType[requiredRow.id]
        if (category == null) {continue}
        for (i = 0; i < category.length; i++) {
            var entityName = category[i]
            if (i >= category.length - 1) break
            var requirements = gameData.requirements[entityName]
            if (requirements && i == 0) {
                if (!requirements.isCompleted()) {
                    nextEntity = data[entityName]
                    break
                }
            }

            var nextIndex = i + 1
            if (nextIndex >= category.length) {break}
            var nextEntityName = category[nextIndex]
            nextEntityRequirements = gameData.requirements[nextEntityName]

            if (!nextEntityRequirements.isCompleted()) {
                nextEntity = data[nextEntityName]
                break
            }
        }

        if (nextEntity == null) {
            requiredRow.classList.add("hiddenTask")
        } else {
            requiredRow.classList.remove("hiddenTask")
            var requirementObject = gameData.requirements[nextEntity.name]
            var requirements = requirementObject.requirements

            var coinElement = requiredRow.getElementsByClassName("coins")[0]
            var levelElement = requiredRow.getElementsByClassName("levels")[0]
            var evilElement = requiredRow.getElementsByClassName("evil")[0]

            coinElement.classList.add("hiddenTask")
            levelElement.classList.add("hiddenTask")
            evilElement.classList.add("hiddenTask")

            var finalText = ""
            if (requirementObject instanceof RebirthRequirement) {
                levelElement.classList.remove("hiddenTask")
                const parts = []
                for (const requirement of requirements) {
                    if ("majorRebirth" in requirement && !isMajorRebirthCompleted(requirement.majorRebirth)) {
                        parts.push(`${getRebirthTier(requirement.majorRebirth).label} rebirth`)
                    } else if ("task" in requirement) {
                        const task = gameData.taskData[requirement.task]
                        if (task && task.level < requirement.requirement) {
                            parts.push(`${getCultivationName(requirement.task)} stage ${format(task.level)}/${format(requirement.requirement)}`)
                        }
                    } else if ("realm" in requirement) {
                        const realmMet = gameData.realmIndex > requirement.realm
                            || (gameData.realmIndex === requirement.realm && gameData.stage >= (requirement.stage || 1))
                        if (!realmMet) {
                            parts.push(`${cultivationRealms[requirement.realm].name} stage ${requirement.stage || 1}`)
                        }
                    } else if ("coins" in requirement && gameData.coins < requirement.coins) {
                        const ssUnit = isMobileViewport() ? "SS" : "spirit stones"
                        parts.push(`${format(requirement.coins)} ${ssUnit}`)
                    }
                }
                levelElement.textContent = parts.join(", ")
            } else if (data == gameData.taskData) {
                if (requirementObject instanceof EvilRequirement) {
                    evilElement.classList.remove("hiddenTask")
                    const reqText = format(requirements[0].requirement)
                    const hasBloodFn = typeof window.createBloodQiLabelElement === "function"
                    const reqKey = `${hasBloodFn ? "icon:" : "txt:"}${reqText}`
                    if (evilElement.dataset.reqKey !== reqKey) {
                        if (hasBloodFn) {
                            evilElement.replaceChildren(document.createTextNode(reqText + " "), window.createBloodQiLabelElement())
                        } else {
                            evilElement.textContent = reqText + " Blood Qi"
                        }
                        evilElement.dataset.reqKey = reqKey
                    }
                } else if (requirementObject instanceof CultivationRequirement) {
                    levelElement.classList.remove("hiddenTask")
                    const requirement = requirements[0]
                    const realmName = cultivationRealms[requirement.realm].name
                    setTextDirty(levelElement, `Reach ${realmName}, stage ${requirement.stage}`)
                } else {
                    levelElement.classList.remove("hiddenTask")
                    for (requirement of requirements) {
                        var task = gameData.taskData[requirement.task]
                        if (task.level >= requirement.requirement) continue
                        var text = " " + getCultivationName(requirement.task) + " stage " + format(task.level) + "/" + format(requirement.requirement) + ","
                        finalText += text
                    }
                    finalText = finalText.substring(0, finalText.length - 1)
                    setTextDirty(levelElement, finalText)
                }
            } else if (data == gameData.itemData) {
                coinElement.classList.remove("hiddenTask")
                formatCoins(requirements[0].requirement, coinElement)
            }
        }
    }
}

const itemCategoryColorMap = {}
for (const [cat, items] of Object.entries(itemCategories)) {
    const color = headerRowColors[cat] || headerRowColors["Misc"]
    for (const itemName of items) itemCategoryColorMap[itemName] = color
}

const taskRowDomCache = new Map()
const itemRowDomCache = new Map()
const headerRowDomCache = new Map()

const domTextCache = new WeakMap()
const domWidthCache = new WeakMap()
const domColorCache = new WeakMap()
const domDisplayCache = new WeakMap()
const domTitleCache = new WeakMap()

function setTextDirty(el, text) {
    if (!el) return
    const str = String(text)
    if (domTextCache.get(el) === str) return
    domTextCache.set(el, str)
    el.textContent = str
}

const domScaleCache = new WeakMap()

function setWidthDirty(el, widthStr) {
    if (!el) return
    if (domWidthCache.get(el) === widthStr) return
    domWidthCache.set(el, widthStr)
    el.style.width = widthStr
}

function setScaleXDirty(el, ratio) {
    if (!el) return
    const clamped = Math.max(0, Math.min(1, Number(ratio) || 0))
    const quantized = Math.round(clamped * 1000) / 1000
    if (domScaleCache.get(el) === quantized) return
    domScaleCache.set(el, quantized)
    el.style.transform = `scaleX(${quantized})`
}

function setColorDirty(el, colorStr) {
    if (!el) return
    if (domColorCache.get(el) === colorStr) return
    domColorCache.set(el, colorStr)
    el.style.color = colorStr
}

function setTitleDirty(el, titleStr) {
    if (!el) return
    if (domTitleCache.get(el) === titleStr) return
    domTitleCache.set(el, titleStr)
    el.title = titleStr
}

function setClassDirty(el, cls, active) {
    if (el && el.classList.contains(cls) !== active) el.classList.toggle(cls, active)
}

function setDisplayDirty(el, val) {
    if (!el) return
    if (domDisplayCache.get(el) === val) return
    domDisplayCache.set(el, val)
    el.style.display = val
}

function computeTaskFillRatio(task) {
    const taskMaxXp = task.getMaxXp()
    if (!(taskMaxXp > 0)) return 0
    const isActive = task == gameData.currentJob || task == gameData.currentSkill
    if (isActive && !isEffectivelyPaused()) {
        const daysPerSec = typeof getGameSpeed === "function" ? getGameSpeed() : baseGameSpeed
        const xpPerSec = Math.max(0, Number(task.getXpGain()) || 0) * Math.max(0, daysPerSec)
        // Lock ultra-fast "blur" progress bars (>= 10 completions/sec) to solid 100% fill
        if (xpPerSec / taskMaxXp >= 10) return 1
    }
    return Math.max(0, Math.min(1, task.xp / taskMaxXp))
}

function getTaskRowRefs(taskName) {
    let refs = taskRowDomCache.get(taskName)
    if (refs && refs.row && refs.row.isConnected) return refs
    const row = document.getElementById("row " + taskName)
    if (!row) return null
    const valueEl = row.getElementsByClassName("value")[0]
    const effectEl = valueEl ? valueEl.getElementsByClassName("effect")[0] : null
    const skipSkillEl = row.getElementsByClassName("skipSkill")[0] || null
    const reqRow = document.getElementById("reqRow " + taskName) || null
    refs = {
        row,
        level: row.getElementsByClassName("level")[0],
        xpGain: row.getElementsByClassName("xpGain")[0],
        xpLeft: row.getElementsByClassName("xpLeft")[0],
        maxLevel: row.getElementsByClassName("maxLevel")[0],
        progressFill: row.getElementsByClassName("progressFill")[0],
        income: valueEl ? valueEl.getElementsByClassName("income")[0] : null,
        effect: effectEl,
        desktopLabel: effectEl ? effectEl.querySelector(".effect-desktop-label") : null,
        mobileLabel: effectEl ? effectEl.querySelector(".effect-mobile-label") : null,
        upkeep: row.getElementsByClassName("task-upkeep")[0],
        skipSkill: skipSkillEl,
        skipCheckbox: skipSkillEl ? skipSkillEl.getElementsByClassName("checkbox")[0] : null,
        reqRow,
        reqText: reqRow ? reqRow.firstElementChild : null,
        lastEffectKey: null,
        lastIncomeNode: null,
    }
    taskRowDomCache.set(taskName, refs)
    return refs
}

function getItemRowRefs(itemName) {
    let refs = itemRowDomCache.get(itemName)
    if (refs && refs.row && refs.row.isConnected) return refs
    const row = document.getElementById("row " + itemName)
    if (!row) return null
    const effectEl = row.getElementsByClassName("effect")[0]
    refs = {
        row,
        button: row.getElementsByClassName("button")[0],
        active: row.getElementsByClassName("active")[0],
        circleWrap: row.querySelector(".w3-circle"),
        desktopLabel: effectEl ? effectEl.querySelector(".effect-desktop-label") : null,
        mobileLabel: effectEl ? effectEl.querySelector(".effect-mobile-label") : null,
        expense: row.getElementsByClassName("expense")[0],
        lastDesktopKey: null,
        lastMobileKey: null,
    }
    itemRowDomCache.set(itemName, refs)
    return refs
}

function updateTaskRows(filterKind = null) {
    const mobile = isMobileViewport()
    const upkeepUnit = mobile ? "SS" : "spirit stones"
    const showMaxLevel = gameData.rebirthOneCount > 0
    for (key in gameData.taskData) {
        var task = gameData.taskData[key]
        const isJob = task instanceof Job
        if (filterKind === "job" && !isJob) continue
        if (filterKind === "skill" && isJob) continue
        const refs = getTaskRowRefs(task.name)
        if (!refs) continue

        setTextDirty(refs.level, format(task.level))
        setTextDirty(refs.xpGain, format(Number(task.getXpGain().toFixed(1))) + " XP")
        setTextDirty(refs.xpLeft, format(task.getXpLeft()))

        setTextDirty(refs.maxLevel, format(task.maxLevel))
        setClassDirty(refs.maxLevel, "hidden", !showMaxLevel)

        setScaleXDirty(refs.progressFill, computeTaskFillRatio(task))
        setClassDirty(refs.progressFill, "current", task == gameData.currentJob || task == gameData.currentSkill)

        setDisplayDirty(refs.income, isJob ? "" : "none")
        setDisplayDirty(refs.effect, isJob ? "none" : "")

        const nextUpkeepText = `${format(Number(getTaskUpkeep(task).toFixed(2)))} ${upkeepUnit}`
        setTextDirty(refs.upkeep, nextUpkeepText)
        const nextUpkeepTitle = isJob
            ? "Daily food and supply upkeep scales with job income."
            : "Daily cultivation upkeep scales with path stage and your current job bracket."
        setTitleDirty(refs.upkeep, nextUpkeepTitle)

        if (refs.skipSkill) {
            setDisplayDirty(refs.skipSkill, "table-cell")
            if (refs.skipCheckbox) {
                const nextChecked = Boolean(task.isSkipped)
                if (refs.skipCheckbox.checked !== nextChecked) refs.skipCheckbox.checked = nextChecked
            }
        }

        if (isJob) {
            const income = task.getIncome()
            const nextIncomeVal = `${format(Number(income.toFixed(1)))} SS`
            let incomeText = refs.lastIncomeNode
            if (!incomeText || incomeText.parentNode !== refs.income) {
                incomeText = refs.income.firstChild?.nodeType === Node.TEXT_NODE ? refs.income.firstChild : null
                if (!incomeText) {
                    incomeText = document.createTextNode("")
                    refs.income.prepend(incomeText)
                }
                refs.lastIncomeNode = incomeText
            }
            if (incomeText.nodeValue !== nextIncomeVal) incomeText.nodeValue = nextIncomeVal
        } else {
            const isBloodTask = ["Evil control", "Blood meditation"].includes(task.name) && typeof window.createBloodQiLabelElement === "function"
            if (isBloodTask) {
                const eff = task.getEffect()
                const suffix = ` ×${eff >= 1000 ? format(eff) : eff.toFixed(2)}`
                const effectKey = `blood:${suffix}`
                if (refs.lastEffectKey !== effectKey) {
                    refs.desktopLabel.replaceChildren(window.createBloodQiLabelElement(suffix))
                    refs.mobileLabel.replaceChildren(window.createBloodQiLabelElement(suffix))
                    refs.lastEffectKey = effectKey
                }
            } else {
                const compactLabel = getMobileTaskEffectLabel(task)
                const hasQiIcon = typeof window.createSpiritQiLabelElement === "function" && /\bQi\b/.test(compactLabel)
                const effectKey = `${hasQiIcon ? "qi:" : "txt:"}${compactLabel}`
                if (refs.lastEffectKey !== effectKey) {
                    if (hasQiIcon) {
                        const renderWithQiIcon = (target) => {
                            target.replaceChildren()
                            compactLabel.split(/(\bQi\b)/).forEach(part => {
                                if (part === "Qi") target.appendChild(window.createSpiritQiLabelElement())
                                else if (part) target.appendChild(document.createTextNode(part))
                            })
                        }
                        renderWithQiIcon(refs.desktopLabel)
                        renderWithQiIcon(refs.mobileLabel)
                    } else {
                        refs.desktopLabel.textContent = compactLabel
                        refs.mobileLabel.textContent = compactLabel
                    }
                    refs.lastEffectKey = effectKey
                }
            }
        }

        if (isRegionalTask(task.name)) {
            const inCity = isTaskInRequiredCity(task.name)
            const reqMet = Boolean(gameData.requirements[task.name]?.isCompleted())
            setClassDirty(refs.row, "regional-locked", !inCity || !reqMet)
            if (refs.reqRow) {
                setClassDirty(refs.reqRow, "hiddenTask", reqMet)
                if (!reqMet && refs.reqText) {
                    const missingParts = getRequirementParts(task.name, true)
                    setTextDirty(refs.reqText, `Required: ${missingParts.join(", ")}`)
                }
            }
        }
    }
}

function updateItemRows() {
    for (key in gameData.itemData) {
        var item = gameData.itemData[key]
        const refs = getItemRowRefs(item.name)
        if (!refs) continue
        const expense = item.getExpense()
        const isDisabled = gameData.coins < expense
        if (refs.button.disabled !== isDisabled) refs.button.disabled = isDisabled
        var color = itemCategoryColorMap[item.name] || headerRowColors["Misc"]
        const isAttuned = gameData.currentMisc.includes(item) || item == gameData.currentProperty
        const isClassicTheme = document.documentElement.dataset.theme === "classic"
        setClassDirty(refs.active, "is-attuned", isAttuned)
        if (refs.circleWrap) setClassDirty(refs.circleWrap, "is-attuned", isAttuned)
        const nextBg = isAttuned ? color : (isClassicTheme ? "white" : "transparent")
        if (refs.active.style.backgroundColor !== nextBg) refs.active.style.backgroundColor = nextBg
        const desktopText = item.getEffectDescription()
        const mobileText = getMobileItemEffectLabel(item)
        const hasQiIcon = typeof window.createSpiritQiLabelElement === "function" && (/\bQi\b/.test(desktopText) || /\bQi\b/.test(mobileText))
        const desktopKey = `${hasQiIcon ? "qi:" : "txt:"}${desktopText}`
        const mobileKey = `${hasQiIcon ? "qi:" : "txt:"}${mobileText}`
        if (refs.lastDesktopKey !== desktopKey) {
            if (hasQiIcon && /\bQi\b/.test(desktopText)) {
                refs.desktopLabel.replaceChildren()
                desktopText.split(/(\bQi\b)/).forEach(part => {
                    if (part === "Qi") refs.desktopLabel.appendChild(window.createSpiritQiLabelElement())
                    else if (part) refs.desktopLabel.appendChild(document.createTextNode(part))
                })
            } else {
                refs.desktopLabel.textContent = desktopText
            }
            refs.lastDesktopKey = desktopKey
        }
        if (refs.lastMobileKey !== mobileKey) {
            if (hasQiIcon && /\bQi\b/.test(mobileText)) {
                refs.mobileLabel.replaceChildren()
                mobileText.split(/(\bQi\b)/).forEach(part => {
                    if (part === "Qi") refs.mobileLabel.appendChild(window.createSpiritQiLabelElement())
                    else if (part) refs.mobileLabel.appendChild(document.createTextNode(part))
                })
            } else {
                refs.mobileLabel.textContent = mobileText
            }
            refs.lastMobileKey = mobileKey
        }
        formatCoins(expense, refs.expense)
    }
}

function getMobileTaskEffectLabel(task) {
    const fmtPct = pct => {
        if (pct >= 1000) return format(pct)
        if ((task.level || 0) >= 150) return pct.toFixed(2)
        return pct.toFixed(1)
    }
    const effect = task.getEffect()
    const percent = Math.abs(effect - 1) * 100
    if (task.baseData.regionalPassiveText) {
        return task.baseData.regionalPassiveText(task.level, percent, fmtPct)
    }
    if (task.baseData.qiBonus) return `Qi +${fmtPct(percent)}%`
    if (task.name === "Strength") return `Strength +${format(task.level)} · Sect-job income +${fmtPct(percent)}%`
    if (task.name === "Time warping") {
        return `Time Array ×${effect >= 1000 ? format(effect) : effect.toFixed(2)}`
    }
    if (task.baseData.description === "Expenses" || ["Bargaining", "Intimidation", "Heavenly Barrier"].includes(task.name)) return `Upkeep −${fmtPct(percent)}%`
    if (["Immortality", "Super immortality", "Golden Elixir Craft", "Starlight Marrow"].includes(task.name)) {
        return `Max Age ×${effect >= 1000 ? format(effect) : effect.toFixed(2)}`
    }
    if (["Evil control", "Blood meditation"].includes(task.name)) {
        return `Blood Qi ×${effect >= 1000 ? format(effect) : effect.toFixed(2)}`
    }
    if (task.name === "Demon's wealth") {
        return `Job income +${fmtPct(percent)}%`
    }
    const labels = {
        "Concentration": "Path XP",
        "Productivity": "Job XP",
        "Meditation": "All XP",
        "Battle tactics": "Sect-job XP",
        "Muscle memory": "Strength XP",
        "Mana control": "Formation-job XP",
        "Dark influence": "All XP",
        "Demon training": "All XP",
        "Demon's wealth": "Job income",
    }
    return `${labels[task.name] || task.baseData.description} +${fmtPct(percent)}%`
}

function getMobileItemEffectLabel(item) {
    const percent = Math.round((item.baseData.effect - 1) * 100)
    const labels = {
        "All XP": "All XP",
        "Job XP": "Job XP",
        "Job income": "SS gain",
        "Qi generation": "Qi/day",
        "Sect-job XP": "Sect-job XP",
        "Formation-job XP": "Formation XP",
        "Path XP": "Path XP",
        "Strength XP": "Strength XP",
        "Magic-path XP": "Magic-path XP",
    }
    const label = itemCategories.Properties.includes(item.name)
        ? "All XP"
        : labels[item.baseData.description] || item.baseData.description
    return `${label} +${format(percent)}%`
}

function showEffectInfo(title, description, button) {
    document.getElementById("effectInfoDialogTitle").textContent = title
    document.getElementById("effectInfoDialogDescription").textContent = description
    toggleAnchoredInfo(button, document.getElementById("effectInfoDialog"))
}

function getAttributesInfoDescription() {
    const regen = getHpRegenRatePer150Days()
    const totalPct = formatHpRegenPct(regen.total)
    const parts = [`Base ${formatHpRegenPct(regen.base)}%`]
    if (regen.itemBonus > 0) parts.push(`Items +${formatHpRegenPct(regen.itemBonus)}%`)
    if (regen.elixirBonus > 0) parts.push(`Elixirs +${formatHpRegenPct(regen.elixirBonus)}%`)
    const capNote = regen.isCapped ? " (75% max cap reached)" : " (Max 75%)"
    return `Strength (STR) is red: determines physical attack power. Vitality (VIT) is green: determines health and survivability. Dodge (DDG) is blue: chance to completely evade enemy attacks. Health (HP) is yellow: your combat life pool. HP regenerates ${totalPct}% of max HP per 150 days [${parts.join(" + ")}]${capNote} while idle or hunting (not during Patriarch or Senior duels).`
}

function showAttributesInfo(button) {
    showEffectInfo("Attributes & Combat Stats", getAttributesInfoDescription(), button)
}
window.showAttributesInfo = showAttributesInfo

function refreshOpenAttributesInfo() {
    const dialog = document.getElementById("effectInfoDialog")
    const titleEl = document.getElementById("effectInfoDialogTitle")
    const descEl = document.getElementById("effectInfoDialogDescription")
    if (dialog?.open && titleEl?.textContent === "Attributes & Combat Stats" && descEl) {
        descEl.textContent = getAttributesInfoDescription()
    }
}

function toggleAnchoredInfo(button, dialog, preferredSide = "right") {
    if (activeInfoPanel?.dialog === dialog && activeInfoPanel.button === button && dialog.open) {
        dialog.close()
        return
    }
    if (activeInfoPanel) {
        const previous = activeInfoPanel
        previous.cleanup()
        previous.dialog.removeEventListener("close", previous.closeHandler)
        if (previous.dialog !== dialog && previous.dialog.open) previous.dialog.close()
        activeInfoPanel = null
    }

    const positionDialog = () => {
        if (dialog.id === "foundationPartDialog" && dialog._hasDragOffset) {
            return
        }
        if (!dialog.open) {
            if (typeof dialog.showModal === "function") dialog.showModal()
            else dialog.show()
        }
        const zoom = currentUiZoom || 1
        const triggerRect = button.getBoundingClientRect()
        const triggerLeft = triggerRect.left / zoom
        const triggerRight = triggerRect.right / zoom
        const triggerTop = triggerRect.top / zoom
        const triggerBottom = triggerRect.bottom / zoom
        const triggerHeight = triggerRect.height / zoom
        const viewportWidth = window.innerWidth / zoom
        const viewportHeight = window.innerHeight / zoom
        const dialogRect = dialog.getBoundingClientRect()
        const dialogWidth = dialogRect.width / zoom
        const dialogHeight = dialogRect.height / zoom
        dialog.style.right = "auto"
        dialog.style.bottom = "auto"
        const gap = 8
        const margin = 12
        let left
        let top
        if (
            preferredSide === "below"
            || preferredSide === "below-left"
            || preferredSide === "below-right"
            || preferredSide === "above-left"
            || preferredSide === "above-right"
        ) {
            const isRight = preferredSide.endsWith("-right")
            const isAbove = preferredSide.startsWith("above-")
            left = isRight ? triggerRight - dialogWidth : triggerLeft
            left = Math.max(margin, Math.min(left, viewportWidth - dialogWidth - margin))
            const rawTop = isAbove ? triggerTop - dialogHeight - gap : triggerBottom + gap
            top = Math.max(
                margin,
                Math.min(rawTop, viewportHeight - dialogHeight - margin),
            )
        } else {
            if (preferredSide === "left") {
                left = triggerLeft - dialogWidth - gap
                if (left < margin) {
                    left = triggerRight + gap
                }
            } else {
                left = triggerRight + gap
                if (left + dialogWidth > viewportWidth - margin) {
                    left = triggerLeft - dialogWidth - gap
                }
            }
            left = Math.max(margin, Math.min(left, viewportWidth - dialogWidth - margin))
            top = Math.max(
                margin,
                Math.min(
                    triggerTop + (triggerHeight - dialogHeight) / 2,
                    viewportHeight - dialogHeight - margin,
                ),
            )
        }
        dialog.style.left = `${left}px`
        dialog.style.top = `${top}px`
    }
    const dismissOutside = event => {
        if (event.target.closest?.(".mobile-info-button, .qi-richness-info-button, .table-info-button, .foundation-label")) return
        if (dialog.id === "foundationPartDialog" && event.target.closest?.("#foundationDetailsDialog")) return
        if (event.target === button || button.contains?.(event.target)) return
        if (!dialog.contains(event.target)) dialog.close()
    }
    const dismissOnEscape = event => {
        if (event.key === "Escape") {
            event.preventDefault()
            dialog.close()
        }
    }
    const state = {dialog, button}
    const cleanup = () => {
        button.setAttribute("aria-expanded", "false")
        document.removeEventListener("pointerdown", dismissOutside)
        document.removeEventListener("keydown", dismissOnEscape)
        window.removeEventListener("resize", positionDialog)
        window.removeEventListener("scroll", positionDialog, true)
        if (activeInfoPanel === state) activeInfoPanel = null
    }
    state.cleanup = cleanup
    state.closeHandler = cleanup

    dialog.addEventListener("close", state.closeHandler, {once: true})
    if (!dialog.open) dialog.show()
    button.setAttribute("aria-expanded", "true")
    activeInfoPanel = state
    positionDialog()
    document.addEventListener("pointerdown", dismissOutside)
    document.addEventListener("keydown", dismissOnEscape)
    window.addEventListener("resize", positionDialog)
    window.addEventListener("scroll", positionDialog, true)
}

function closeEffectInfo() {
    document.getElementById("effectInfoDialog").close()
}

function updateHeaderRows(categories) {
    const showMaxLevel = gameData.rebirthOneCount > 0
    for (categoryName in categories) {
        let refs = headerRowDomCache.get(categoryName)
        if (!refs || !refs.row || !refs.row.isConnected) {
            const className = removeSpaces(categoryName)
            const row = document.getElementsByClassName(className)[0]
            if (!row) continue
            refs = {
                row,
                maxLevel: row.getElementsByClassName("maxLevel")[0] || null,
                skipSkill: row.getElementsByClassName("skipSkill")[0] || null,
            }
            headerRowDomCache.set(categoryName, refs)
        }
        setClassDirty(refs.maxLevel, "hidden", !showMaxLevel)
        if (refs.skipSkill) {
            setDisplayDirty(refs.skipSkill, "table-cell")
        }
    }
}

let hudRefsCache = null
function getHudRefs() {
    if (hudRefsCache && hudRefsCache.ageDisplay?.isConnected) return hudRefsCache
    const timeWarpingButton = document.getElementById("timeWarpingButton")
    hudRefsCache = {
        ageDisplay: document.getElementById("ageDisplay"),
        dayDisplay: document.getElementById("dayDisplay"),
        lifespanDisplay: document.getElementById("lifespanDisplay"),
        pauseButton: document.getElementById("pauseButton"),
        mobilePauseButton: document.getElementById("mobilePauseButton"),
        coinDisplay: document.getElementById("coinDisplay"),
        netDisplay: document.getElementById("netDisplay"),
        incomeDisplay: document.getElementById("incomeDisplay"),
        expenseDisplay: document.getElementById("expenseDisplay"),
        signDisplay: document.getElementById("signDisplay"),
        sectMeritDisplay: document.getElementById("sectMeritDisplay"),
        focusDisplay: document.getElementById("focusDisplay"),
        evilStatGroup: document.getElementById("evilStatGroup"),
        evilRateStatGroup: document.getElementById("evilRateStatGroup"),
        mEvilRow: document.getElementById("mEvilRow"),
        evilDisplay: document.getElementById("evilDisplay"),
        mEvilDisplay: document.getElementById("mEvilDisplay"),
        evilRateDisplay: document.getElementById("evilRateDisplay"),
        mEvilRateDisplay: document.getElementById("mEvilRateDisplay"),
        evilGainDisplay: document.getElementById("evilGainDisplay"),
        daoEssenceDisplay: document.getElementById("daoEssenceDisplay"),
        foundationTabButton: document.getElementById("foundationTabButton"),
        foundationPartDialog: document.getElementById("foundationPartDialog"),
        timeWarpingDisplay: document.getElementById("timeWarpingDisplay"),
        timeWarpingButton,
        timeWarpingDesktopLabel: timeWarpingButton?.querySelector(".array-label-desktop") || null,
        timeWarpingMobileLabel: timeWarpingButton?.querySelector(".array-label-mobile") || null,
        realmName: document.getElementById("realmName"),
        realmLandscapeProgress: document.getElementById("realmLandscapeProgress"),
        qiDisplay: document.getElementById("qiDisplay"),
        daoDisplay: document.getElementById("daoDisplay"),
        stageDisplay: document.getElementById("stageDisplay"),
        qiRateDisplay: document.getElementById("qiRateDisplay"),
        qiFlatRateDisplay: document.getElementById("qiFlatRateDisplay"),
        mStageDisplay: document.getElementById("mStageDisplay"),
        mDaoDisplay: document.getElementById("mDaoDisplay"),
        mQiDisplay: document.getElementById("mQiDisplay"),
        mQiRateDisplay: document.getElementById("mQiRateDisplay"),
        epiphanyDisplay: document.getElementById("epiphanyDisplay"),
        realmProgress: document.getElementById("realmProgress"),
        strengthDisplay: document.getElementById("strengthDisplay"),
        vitalityDisplay: document.getElementById("vitalityDisplay"),
        dodgeDisplay: document.getElementById("dodgeDisplay"),
        healthDisplay: document.getElementById("healthDisplay"),
        mobileAgeDisplay: document.getElementById("mobileAgeDisplay"),
        mobileAgeShortDisplay: document.getElementById("mobileAgeShortDisplay"),
        mobileDayDisplay: document.getElementById("mobileDayDisplay"),
        mobileLifespanDisplay: document.getElementById("mobileLifespanDisplay"),
        mobileFocusDisplay: document.getElementById("mobileFocusDisplay"),
        mobileStrengthDisplay: document.getElementById("mobileStrengthDisplay"),
        mobileVitalityDisplay: document.getElementById("mobileVitalityDisplay"),
        mobileDodgeDisplay: document.getElementById("mobileDodgeDisplay"),
        mobileHealthDisplay: document.getElementById("mobileHealthDisplay"),
    }
    return hudRefsCache
}

function updateText() {
    const r = getHudRefs()
    // Sidebar
    const ageYearsText = format(daysToYears(gameData.days))
    const dayText = format(getDay())
    setTextDirty(r.ageDisplay, ageYearsText)
    setTextDirty(r.dayDisplay, dayText)
    const lifespan = getLifespan()
    const lifespanText = Number.isFinite(lifespan) ? format(daysToYears(lifespan)) : "∞"
    setTextDirty(r.lifespanDisplay, lifespanText)
    const pauseLabel = gameData.paused ? "PLAY" : "PAUSE"
    setTextDirty(r.pauseButton, pauseLabel)
    setTextDirty(r.mobilePauseButton, pauseLabel)

    setTextDirty(r.coinDisplay, format(Number(gameData.coins.toFixed(1))))
    setSignDisplay()
    formatCoins(getNet(), r.netDisplay)
    formatCoins(getIncome(), r.incomeDisplay)
    formatCoins(getExpense(), r.expenseDisplay)
    if (r.sectMeritDisplay) {
        const curMerit = (typeof window.getMeritForSect === "function" && gameData.currentSectId)
            ? window.getMeritForSect(gameData.currentSectId)
            : (gameData.currentSectId ? Math.floor(gameData.sectMerit || 0) : 0)
        setTextDirty(r.sectMeritDisplay, format(curMerit))
    }

    const focus = getCultivationFocus()
    const focusText = "x" + (focus >= 1000 ? format(focus) : focus.toFixed(1))
    setTextDirty(r.focusDisplay, focusText)

    const showDemonic = isBreaksealUnlocked() || gameData.evil > 0
    setClassDirty(r.evilStatGroup, "hidden", !showDemonic)
    setClassDirty(r.evilRateStatGroup, "hidden", !showDemonic)
    setClassDirty(r.mEvilRow, "hidden", !showDemonic)
    const evilAmountText = gameData.evil >= 1000 ? format(gameData.evil) : gameData.evil.toFixed(2)
    setTextDirty(r.evilDisplay, evilAmountText)
    setTextDirty(r.mEvilDisplay, evilAmountText)
    const dRate = getDemonicQiPerDay()
    const dRateNumText = `+${dRate >= 1000 ? format(dRate) : dRate.toFixed(3).replace(/\.?0+$/, "")}`
    setTextDirty(r.evilRateDisplay, `(${dRateNumText}/d)`)
    setTextDirty(r.mEvilRateDisplay, dRateNumText)
    if (r.evilGainDisplay) {
        const evilGain = getEvilGain()
        setTextDirty(r.evilGainDisplay, evilGain >= 1000 ? format(evilGain) : evilGain.toFixed(1))
    }
    setTextDirty(r.daoEssenceDisplay, format(gameData.daoEssence))
    setClassDirty(r.foundationTabButton, "hidden", false)
    const btBtn = document.getElementById("realmBreakthroughBtn")
    if (btBtn) setClassDirty(btBtn, "hidden", !isBreakthroughReady())
    const realmPathBtn = document.getElementById("realmHierarchyBtn")
    if (realmPathBtn) setClassDirty(realmPathBtn, "hidden", !hasForbiddenRealmsUnlocked())
    if (!isFoundationDialogDragging) {
        if (activeTabId === "foundation") {
            renderFoundation()
        }
        if (r.foundationPartDialog?.open && activeFoundationPartId) {
            populateFoundationDialog(activeFoundationPartId)
        }
    }
    if (isBreaksealUnlocked() && ((activeTabId === "hunting" && isInSanctumMap()) || document.getElementById("bossDossierDialog")?.open)) {
        updateSanctumLiveStatus()
    }

    const warpSpeed = getEffectiveTimeArraySpeed()
    setTextDirty(r.timeWarpingDisplay, "x" + (warpSpeed >= 1000 ? format(warpSpeed) : warpSpeed.toFixed(2)))
    if (r.timeWarpingButton) {
        const enabled = Boolean(gameData.timeWarpingEnabled)
        setClassDirty(r.timeWarpingButton, "is-active", enabled)
        if (r.timeWarpingDesktopLabel && r.timeWarpingMobileLabel) {
            setTextDirty(r.timeWarpingDesktopLabel, enabled ? "Deactivate" : "Activate Array")
            setTextDirty(r.timeWarpingMobileLabel, enabled ? "Off" : "On")
        } else {
            setTextDirty(r.timeWarpingButton, enabled ? "Deactivate" : "Activate Array")
        }
    }

    const cultivationProfile = getCultivationProfile()
    setTextDirty(r.realmName, cultivationProfile.realm.name)
    setTextDirty(r.realmLandscapeProgress, `${cultivationProfile.progressPercent}%`)
    const qiAmountText = format(Number(cultivationProfile.qi.toFixed(1)))
    const daoText = format(cultivationProfile.daoInsight)
    const stageText = format(gameData.stage)
    setTextDirty(r.qiDisplay, qiAmountText)
    setTextDirty(r.daoDisplay, daoText)
    setTextDirty(r.stageDisplay, stageText)
    const totalQiPerDay = getQiPerDay()
    const qiRateText = format(Number(totalQiPerDay.toFixed(2)))
    setTextDirty(r.qiRateDisplay, `(+${qiRateText}/d)`)
    setTextDirty(r.qiFlatRateDisplay, "")
    setTextDirty(r.mStageDisplay, stageText)
    setTextDirty(r.mDaoDisplay, daoText)
    setTextDirty(r.mQiDisplay, qiAmountText)
    setTextDirty(r.mQiRateDisplay, `+${qiRateText}`)
    const epiphanyPercent = Math.round((getEpiphanyMultiplier() - 1) * 100)
    setTextDirty(r.epiphanyDisplay, `+${format(epiphanyPercent)}%`)
    if (typeof window.updateLineageHud === "function") {
        window.updateLineageHud()
    }
    setScaleXDirty(r.realmProgress, (Number(cultivationProfile.progress || 0)) / 100)
    const attributes = getAttributes()
    const strText = format(Math.round(attributes.strength))
    const vitText = format(Math.round(attributes.vitality))
    const dodgeText = Math.round(attributes.dodge * 100) + "%"
    const hpText = `${format(Math.round(gameData.playerHp))} / ${format(Math.round(attributes.maxHealth))}`
    setTextDirty(r.strengthDisplay, strText)
    setTextDirty(r.vitalityDisplay, vitText)
    setTextDirty(r.dodgeDisplay, dodgeText)
    setTextDirty(r.healthDisplay, hpText)
    setTextDirty(r.mobileAgeDisplay, ageYearsText)
    setTextDirty(r.mobileAgeShortDisplay, ageYearsText)
    setTextDirty(r.mobileDayDisplay, dayText)
    setTextDirty(r.mobileLifespanDisplay, lifespanText)
    setTextDirty(r.mobileFocusDisplay, focusText)
    setTextDirty(r.mobileStrengthDisplay, strText)
    setTextDirty(r.mobileVitalityDisplay, vitText)
    setTextDirty(r.mobileDodgeDisplay, dodgeText)
    setTextDirty(r.mobileHealthDisplay, hpText)
    updateMajorEventReadout()
}

function setSignDisplay() {
    const signDisplay = getHudRefs().signDisplay
    if (!signDisplay) return
    const inc = getIncome()
    const exp = getExpense()
    if (inc > exp) {
        setTextDirty(signDisplay, "+")
        setColorDirty(signDisplay, "green")
    } else if (exp > inc) {
        setTextDirty(signDisplay, "-")
        setColorDirty(signDisplay, "red")
    } else {
        setTextDirty(signDisplay, "")
        setColorDirty(signDisplay, "gray")
    }
}

function getNet() {
    var net = Math.abs(getIncome() - getExpense())
    return net
}

const requirementAppliedState = new Map()

function hideEntities(force = false) {
    if (force) requirementAppliedState.clear()
    for (const key in gameData.requirements) {
        const requirement = gameData.requirements[key]
        const wasCompleted = requirement.completed === true
        if (wasCompleted && requirementAppliedState.get(key) === true) continue
        const completed = wasCompleted || requirement.isCompleted()
        const visible = completed || isRegionalCategory(key) || isRegionalTask(key)
        if (requirementAppliedState.get(key) === visible) continue
        requirementAppliedState.set(key, visible)
        const elements = requirement.elements
        for (let i = 0; i < elements.length; i++) {
            const element = elements[i]
            if (!element) continue
            element.classList.toggle("hidden", !visible)
        }
    }
    const now = performance.now()
    if (force || now - lastCompletionCheckAt >= 1000) {
        lastCompletionCheckAt = now
        checkGameCompletion()
    }
}

function createItemData(baseData) {
    for (var item of baseData) {
        gameData.itemData[item.name] = new Item(item)
        gameData.itemData[item.name].id = "item " + item.name
    }
}

function doCurrentTask(task) {
    task.increaseXp()
    if (task instanceof Job) {
        increaseCoins()
    }
}

function getIncome() {
    var income = 0
    income += gameData.currentJob.getIncome()
    const alchemyIncomeMult = 1 + (gameData.consumableBonuses?.incomeMultiplier || 0)
    return income * alchemyIncomeMult
}

function increaseCoins() {
    var coins = applySpeed(getIncome())
    gameData.coins += coins
    addLifetimeCoins(coins)
}

function daysToYears(days) {
    var years = Math.floor(days / 365)
    return years
}

function getCategoryFromEntityName(categoryType, entityName) {
    for (categoryName in categoryType) {
        var category = categoryType[categoryName]
        if (category.includes(entityName)) {
            return category
        }
    }
}

function getNextEntity(data, categoryType, entityName) {
    var category = getCategoryFromEntityName(categoryType, entityName)
    var nextIndex = category.indexOf(entityName) + 1
    if (nextIndex > category.length - 1) return null
    var nextEntityName = category[nextIndex]
    var nextEntity = data[nextEntityName]
    return nextEntity
}

function checkTaskSkipped(task) {
    if (!task) return false
    if (typeof task.isSkipped === "boolean") return task.isSkipped
    var row = document.getElementById("row " + task.name)
    return Boolean(row ? row.getElementsByClassName("checkbox")[0]?.checked : false)
}

function checkSkillSkipped(skill) {
    return checkTaskSkipped(skill)
}

function autoPromote() {
    if (!autoPromoteElement?.checked) return
    const category = getCategoryFromEntityName(jobCategories, gameData.currentJob?.name)
    if (!category) return
    const currentIndex = category.indexOf(gameData.currentJob.name)
    for (let i = currentIndex + 1; i < category.length; i++) {
        const candidate = gameData.taskData[category[i]]
        if (!candidate || checkTaskSkipped(candidate)) continue
        if (isTaskTrainable(candidate.name)) {
            gameData.currentJob = candidate
        }
        break
    }
}

function setSkillWithLowestMaxXp() {
    var xpDict = {}

    for (const skillName in gameData.taskData) {
        var skill = gameData.taskData[skillName]
        if (skill instanceof Skill && isTaskTrainable(skill.name) && !checkTaskSkipped(skill)) {
            xpDict[skill.name] = skill.level //skill.getMaxXp() / skill.getXpGain()
        }
    }

    if (Object.keys(xpDict).length === 0) {
        const fallbackSkill = gameData.taskData["Concentration"]
        skillWithLowestMaxXp = (fallbackSkill && !checkTaskSkipped(fallbackSkill)) ? fallbackSkill : null
        return
    }

    var lowestSkillName = getKeyOfLowestValueFromDict(xpDict)
    skillWithLowestMaxXp = gameData.taskData[lowestSkillName] || null
}

function getKeyOfLowestValueFromDict(dict) {
    var values = []
    for (key in dict) {
        var value = dict[key]
        values.push(value)
    }

    values.sort(function(a, b){return a - b})

    for (key in dict) {
        var value = dict[key]
        if (value == values[0]) {
            return key
        }
    }
}

function autoLearn() {
    if (!autoLearnElement?.checked) return
    const now = performance.now()
    if (autoLearnDirty || !skillWithLowestMaxXp || now - lastAutoLearnScanAt >= 500) {
        lastAutoLearnScanAt = now
        autoLearnDirty = false
        setSkillWithLowestMaxXp()
    }
    if (!skillWithLowestMaxXp || !isTaskTrainable(skillWithLowestMaxXp.name) || checkTaskSkipped(skillWithLowestMaxXp)) return
    gameData.currentSkill = skillWithLowestMaxXp
}

function yearsToDays(years) {
    var days = years * 365
    return days
}

function getDay() {
    var day = Math.floor(gameData.days - daysToYears(gameData.days) * 365)
    return day
}

function increaseDays() {
    var increase = applySpeed(1)
    gameData.days += increase
    if (Number.isFinite(increase) && increase > 0) {
        gameData.lifetimeDays = (gameData.lifetimeDays || 0) + increase
        if (typeof window.recordQuestProgress === "function" && Array.isArray(gameData.activeQuests) && gameData.activeQuests.length) {
            pendingQuestDays += increase
            if (pendingQuestDays >= 1) {
                const wholeDays = Math.floor(pendingQuestDays)
                pendingQuestDays -= wholeDays
                window.recordQuestProgress("days", wholeDays)
            }
        } else {
            pendingQuestDays = 0
        }
    }
}

function format(number) {
    if (!Number.isFinite(number)) return "0"
    if (Math.abs(number) < 1000) {
        const rounded = Math.abs(number) < 1 && number !== 0
            ? Number(number.toFixed(3))
            : Number(number.toFixed(2))
        return Object.is(rounded, -0) ? 0 : rounded
    }

    // what tier? (determines SI symbol)
    var tier = Math.floor(Math.log10(Math.abs(number)) / 3);

    // if zero, we don't need a suffix
    if (tier <= 0) return number;
    if (tier >= units.length) return number.toExponential(2);

    // get suffix and determine scale
    var suffix = units[tier];
    var scale = Math.pow(10, tier * 3);

    // scale the number
    var scaled = number / scale;

    // format number and add suffix
    return scaled.toFixed(1) + suffix;
}

function formatCoins(coins, element) {
    if (!element) return
    const unit = isMobileViewport() ? " SS" : " spirit stones"
    const nextText = format(Number(coins.toFixed(1))) + unit
    setTextDirty(element, nextText)
}

function getTaskElement(taskName) {
    var task = gameData.taskData[taskName]
    var element = document.getElementById(task.id)
    return element
}

function getItemElement(itemName) {
    var item = gameData.itemData[itemName]
    var element = document.getElementById(item.id)
    return element
}

function getElementsByClass(className) {
    var elements = document.getElementsByClassName(removeSpaces(className))
    return elements
}

function setTestCurrentAge() {
    const input = document.getElementById("testCurrentAgeInput")
    const years = Math.floor(Number(input?.value))
    if (!Number.isFinite(years) || years < 0) {
        showToast("Enter a valid age (0 or higher).", true)
        return
    }
    gameData.days = yearsToDays(years)
    gameData.lastLoggedYear = Math.max(14, years)
    advanceMajorEvents()
    isAlive()
    updateUI()
    saveGameData()
    showToast(`Current age set to ${years}.`)
}

function setTestMaxAge() {
    const input = document.getElementById("testMaxAgeInput")
    const targetYears = Math.floor(Number(input?.value))
    if (!Number.isFinite(targetYears) || targetYears < 1) {
        showToast("Enter a valid max age (1 or higher).", true)
        return
    }
    if (gameData.realmIndex >= 7) {
        showToast("Max age is infinite at the Immortal realm.")
        return
    }
    const baseLifespanDays = getLifespan() - yearsToDays(gameData.lifespanBonus - gameData.lifespanPenalty)
    const baseYears = Math.floor(baseLifespanDays / 365)
    const diff = targetYears - baseYears
    gameData.lifespanBonus = diff >= 0 ? diff : 0
    gameData.lifespanPenalty = diff < 0 ? -diff : 0
    isAlive()
    updateUI()
    saveGameData()
    showToast(`Max age set to ${targetYears}.`)
}

function setTestForbiddenReady() {
    const forbiddenTier = majorRebirthTiers.find(tier => tier.id === "forbidden")
    if (!forbiddenTier) return
    const priorIds = majorRebirthTiers
        .filter(tier => !tier.repeatable && tier.id !== "forbidden")
        .map(tier => tier.id)
    if (!Array.isArray(gameData.majorRebirthsCompleted)) gameData.majorRebirthsCompleted = []
    priorIds.forEach(id => {
        if (!gameData.majorRebirthsCompleted.includes(id)) {
            gameData.majorRebirthsCompleted.push(id)
        }
    })
    gameData.majorRebirthsCompleted = gameData.majorRebirthsCompleted.filter(id => id !== "forbidden")
    gameData.rebirthOneCount = Math.max(gameData.rebirthOneCount || 0, priorIds.length)
    gameData.realmIndex = Math.max(gameData.realmIndex || 0, forbiddenTier.realm)
    gameData.stage = Math.max(gameData.stage || 1, forbiddenTier.stage || 1)
    gameData.days = Math.max(gameData.days || 0, yearsToDays(forbiddenTier.age))
    gameData.lastLoggedYear = Math.max(gameData.lastLoggedYear || 14, forbiddenTier.age)
    const attrsNow = getAttributes()
    if (attrsNow.strength < forbiddenTier.strength && gameData.taskData["Strength"]) {
        const legacyHuntBonus = Math.pow(1.08, gameData.rebirthUpgrades?.hunt || 0)
        const neededBase = Math.ceil(forbiddenTier.strength / legacyHuntBonus)
        const currentItemStrength = gameData.inventory
            .filter(item => item.equipped)
            .reduce((total, item) => total + (item.stats?.strength || 0), 0)
        const targetSkillLevel = Math.max(0, neededBase - 10 - currentItemStrength)
        gameData.taskData["Strength"].level = Math.max(gameData.taskData["Strength"].level || 0, targetSkillLevel)
    }
    if (attrsNow.vitality < forbiddenTier.vitality && gameData.taskData["Meditation"]) {
        const currentItemVitality = gameData.inventory
            .filter(item => item.equipped)
            .reduce((total, item) => total + (item.stats?.vitality || 0), 0)
        const targetMedLevel = Math.max(0, forbiddenTier.vitality - 10 - currentItemVitality)
        gameData.taskData["Meditation"].level = Math.max(gameData.taskData["Meditation"].level || 0, targetMedLevel)
    }
    gameData.playerHp = getAttributes().maxHealth
    advanceMajorEvents()
    isAlive()
    updateRebirthPanel()
    updateUI()
    saveGameData()
    showToast("Ready for Forbidden Rebirth.")
}

function setTestBossReady() {
    const forbiddenTier = majorRebirthTiers.find(tier => tier.id === "forbidden")
    const priorIds = majorRebirthTiers
        .filter(tier => !tier.repeatable)
        .map(tier => tier.id)
    if (!Array.isArray(gameData.majorRebirthsCompleted)) gameData.majorRebirthsCompleted = []
    priorIds.forEach(id => {
        if (!gameData.majorRebirthsCompleted.includes(id)) {
            gameData.majorRebirthsCompleted.push(id)
        }
    })
    gameData.rebirthOneCount = Math.max(gameData.rebirthOneCount || 0, priorIds.length)
    gameData.realmIndex = IMMORTAL_REALM_INDEX
    gameData.stage = 12
    const minYears = forbiddenTier ? forbiddenTier.age : 200
    gameData.days = Math.max(gameData.days || 0, yearsToDays(minYears))
    gameData.lastLoggedYear = Math.max(gameData.lastLoggedYear || 14, minYears)
    gameData.evil = Math.max(gameData.evil || 0, 10000)

    Object.values(gameData.taskData || {}).forEach(task => {
        if (!task) return
        task.level = Math.max(task.level || 0, masteryLevelRequirement)
    })

    if (!gameData.foundation || typeof gameData.foundation !== "object") {
        gameData.foundation = {}
    }
    foundationPartData.forEach(part => {
        gameData.foundation[part.id] = Math.max(gameData.foundation[part.id] || 0, maxFoundationTier)
    })

    gameData.bossCooldownUntil = 0
    gameData.playerHp = getAttributes().maxHealth
    advanceMajorEvents()
    isAlive()
    renderHunting()
    updateSanctumLiveStatus(true)
    updateRebirthPanel()
    updateUI()
    saveGameData()
    showToast("Maxed all Patriarch challenge requirements.")
}

function toggleQiRichnessInfo(button) {
    toggleAnchoredInfo(button, document.getElementById("qiRichnessDialog"))
}

function closeQiRichnessInfo() {
    document.getElementById("qiRichnessDialog").close()
}

function toggleEpiphanyInfo(button) {
    const epiphanyPercent = Math.round((getEpiphanyMultiplier() - 1) * 100)
    const flatQiPerDay = getFlatQiPerDay()
    const description = document.getElementById("epiphanyDialogDescription")
    if (description) {
        description.textContent = `Epiphany increases your base Qi per day by a percentage (compounded with Qi Richness, Dantian, and Sect passives). Current bonus: +${format(epiphanyPercent)}%.`
            + (flatQiPerDay > 0 ? ` Equipped flat Qi/day: +${format(flatQiPerDay)}/d (included in your total Qi/day and scaled by Time Array).` : "")
    }
    toggleAnchoredInfo(button, document.getElementById("epiphanyDialog"))
}

function toggleHuntDropsInfo(button, enemy) {
    const dialog = document.getElementById("huntDropsDialog")
    if (dialog.open) {
        dialog.close()
        return
    }

    document.getElementById("huntDropsDialogTitle").textContent = `${enemy.name} drops`
    const list = document.getElementById("huntDropsList")
    list.replaceChildren()
    enemy.drops.forEach(name => {
        const item = findRelicDefinition(name)
        const entry = document.createElement("li")
        entry.textContent = item
            ? `${name} · ${(item.dropChance * 100).toFixed(item.dropChance < 0.01 ? 2 : 1)}%`
            : name
        list.appendChild(entry)
    })

    const positionDialog = () => {
        const triggerRect = button.getBoundingClientRect()
        dialog.style.right = "auto"
        dialog.style.bottom = "auto"
        dialog.style.left = "12px"
        dialog.style.top = "12px"
        const dialogRect = dialog.getBoundingClientRect()
        const gap = 8
        const margin = 12
        let left = triggerRect.right + gap
        if (left + dialogRect.width > window.innerWidth - margin) {
            left = triggerRect.left - dialogRect.width - gap
        }
        left = Math.max(margin, Math.min(left, window.innerWidth - dialogRect.width - margin))
        const top = Math.max(
            margin,
            Math.min(
                triggerRect.top + (triggerRect.height - dialogRect.height) / 2,
                window.innerHeight - dialogRect.height - margin,
            ),
        )
        dialog.style.left = `${left}px`
        dialog.style.top = `${top}px`
    }
    const dismissOutside = event => {
        if (event.target !== button && !dialog.contains(event.target)) dialog.close()
    }
    const dismissOnEscape = event => {
        if (event.key === "Escape") {
            event.preventDefault()
            dialog.close()
        }
    }
    const cleanup = () => {
        button.setAttribute("aria-expanded", "false")
        document.removeEventListener("pointerdown", dismissOutside)
        document.removeEventListener("keydown", dismissOnEscape)
        window.removeEventListener("resize", positionDialog)
        window.removeEventListener("scroll", positionDialog, true)
    }

    dialog.addEventListener("close", cleanup, {once: true})
    dialog.show()
    button.setAttribute("aria-expanded", "true")
    positionDialog()
    document.addEventListener("pointerdown", dismissOutside)
    document.addEventListener("keydown", dismissOnEscape)
    window.addEventListener("resize", positionDialog)
    window.addEventListener("scroll", positionDialog, true)
}

function removeSpaces(string) {
    var string = string.replace(/ /g, "")
    return string
}

function rebirthOne(tierId = "normal") {
    const tier = getRebirthTier(tierId)
    if (!canPerformRebirthTier(tier)) return
    gameData.rebirthOneCount += 1
    if (!tier.repeatable && !isMajorRebirthCompleted(tier.id)) {
        gameData.majorRebirthsCompleted.push(tier.id)
    }
    if (tier.unlocksDemonicQi) {
        const evilGain = getEvilGain()
        gameData.evil += evilGain
        addLifetimeEvil(evilGain)
    }
    completeRebirth(tier.id)
    if (typeof window.syncAmbientMusicTheme === "function") window.syncAmbientMusicTheme(true)
}

function rebirthTwo() {
    const tier = getRebirthTier("forbidden")
    if (!canPerformRebirthTier(tier)) return
    gameData.rebirthTwoCount += 1
    if (!isMajorRebirthCompleted("forbidden")) {
        gameData.majorRebirthsCompleted.push("forbidden")
    }
    completeRebirth("forbidden")
    if (typeof window.syncAmbientMusicTheme === "function") window.syncAmbientMusicTheme(true)
}

function completeRebirth(mode) {
    const tier = getRebirthTier(mode)
    const essenceGained = getDaoEssenceReward(mode)
    gameData.daoEssence += essenceGained
    rebirthReset()
    const unlockedNotice = tier.forbidden
        ? " The seals beyond Immortal shattered — 20 Higher Realms (Earthly Immortal to Sovereign Sage) have awakened!"
        : (tier.sets ? ` Unlocked ${tier.unlocksLabel}.` : "")
    addStoryEntry(`A new life begins after ${tier.title}. You gained ${essenceGained} Dao Essence.${unlockedNotice}`)
    const toastSuffix = tier.forbidden
        ? " · 20 Higher Realms unlocked!"
        : (tier.sets || tier.unlocksDemonicQi ? " · New upgrades unlocked!" : "")
    showToast(`${tier.title} complete · +${essenceGained} DE${toastSuffix}`)
    updateRebirthPanel()
    renderFoundation()
    renderHunting()
    renderInventory()
    updateUI()
    const dialog = document.getElementById("ascensionDialog")
    if (dialog.open) dialog.close()
    saveGameData()
}

function rebirthReset() {
    setTab(jobTabButton, "jobs")

    gameData.coins = 0
    gameData.days = 365 * 14
    gameData.currentJob = gameData.taskData["Beggar"]
    gameData.currentSkill = gameData.taskData["Concentration"]
    gameData.currentProperty = gameData.itemData["Homeless"]
    gameData.currentMisc = []
    gameData.qi = 0
    gameData.totalQi = 0
    gameData.stage = 1
    gameData.realmIndex = 0
    gameData.lifespanBonus = 0
    gameData.lifespanStagesGranted = 0
    gameData.lifespanPenalty = 0
    gameData.currentCycleConsumableBonuses = {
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
    gameData.playerHp = 300
    gameData.recoveryUntil = 0
    gameData.activeEventId = null
    gameData.eventStartedAtDay = 0
    gameData.eventEndsAtDay = 0
    gameData.nextRewardEventDay = rollNextRewardEventDay(365 * 14)
    gameData.extremeEventWindow = -1
    gameData.extremeEventQueue = []
    gameData.pendingExtremeEncounter = null
    gameData.extremeGapDaysRemaining = 0
    gameData.minorEventCooldownDays = 0
    gameData.extremeEventCooldowns = {}
    gameData.tricksterXpBonus = 0
    gameData.tricksterStrengthBonus = 0
    gameData.tricksterVitalityBonus = 0
    gameData.tricksterDodgeBonus = 0
    gameData.selectedEnemy = null
    gameData.currentCity = worldCityData[0].id
    gameData.currentProvinceId = worldCityData[0].id
    gameData.activeWorldMap = "mortal"
    gameData.travelOriginId = null
    gameData.travelDestination = null
    gameData.travelDaysRemaining = 0
    gameData.travelDaysTotal = 0
    selectedWorldCityId = gameData.currentCity
    activeHuntStartedAt = 0
    huntPausedAt = null
    gameData.storyLog = []
    gameData.battleLog = []
    gameData.lastLoggedYear = 14
    for (taskName in gameData.taskData) {
        var task = gameData.taskData[taskName]
        if (task.level > task.maxLevel) task.maxLevel = task.level
        task.level = 0
        task.xp = 0
    }
    gameData.playerHp = getAttributes().maxHealth

    for (key in gameData.requirements) {
        var requirement = gameData.requirements[key]
        if (requirement.completed && permanentUnlocks.includes(key)) continue
        requirement.completed = false
    }
    requirementAppliedState.clear()
    invalidateStatCache()
    autoLearnDirty = true
    pendingQuestDays = 0
    tempData.breakthroughNoticeShown = false
    if (typeof btSelectedPills !== "undefined" && btSelectedPills) btSelectedPills.clear()
    if (typeof window.resetBrokerCycleState === "function") {
        window.resetBrokerCycleState()
    }
    if (typeof window.resetShrineCycleState === "function") {
        window.resetShrineCycleState()
    }
    if (gameData.mainQuest && typeof gameData.mainQuest === "object") {
        gameData.mainQuest.travel = null
        gameData.mainQuest.atQuestPin = false
    }
    if (typeof window.MAIN_QUEST?.sync === "function") window.MAIN_QUEST.sync()
}

function getLifespan() {
    if (gameData.realmIndex >= 7) return Infinity
    var immortality = gameData.taskData["Immortality"]
    var superImmortality = gameData.taskData["Super immortality"]
    var goldenElixir = gameData.taskData["Golden Elixir Craft"]
    var starlightMarrow = gameData.taskData["Starlight Marrow"]
    const verdantVitality = gameData.taskData["Verdant Vitality Sutra"]
    const upperLongevity = gameData.taskData["Upper-Realm Longevity"]
    const ageBonus = gameData.inventory
        .filter(item => item.equipped)
        .reduce((bonus, item) => bonus + (item.stats?.maxAge || 0), 0)
    const ascendantBonus = gameData.realmIndex >= 6 ? 10000 : 0
    const fe = getFoundationEffects()
    const organsBonus = fe.organsLifespanPct + fe.marrowLifespanPct
    const alchemyLifeBonus = gameData.consumableBonuses?.lifespanBonus || 0
    var lifespan = baseLifespan * immortality.getEffect() * superImmortality.getEffect()
        * (goldenElixir ? goldenElixir.getEffect() : 1)
        * (starlightMarrow ? starlightMarrow.getEffect() : 1)
        * (verdantVitality ? verdantVitality.getEffect() : 1)
        * (upperLongevity ? upperLongevity.getEffect() : 1)
        + yearsToDays(ageBonus + gameData.lifespanBonus + alchemyLifeBonus + ascendantBonus - gameData.lifespanPenalty)
    const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
    const sectLife = sectP ? sectP.lifespanPct || 0 : 0
    const lin = typeof window.getLineageBonuses === "function" ? window.getLineageBonuses() : null
    const lineageLife = lin ? lin.lifespanPct || 0 : 0
    return lifespan * (1 + organsBonus) * (1 + sectLife) * (1 + lineageLife)
}

function isAlive() {
    var lifespan = getLifespan()
    var deathText = document.getElementById("deathText")
    if (!Number.isFinite(lifespan)) {
        deathText.classList.add("hidden")
        return true
    }
    var condition = gameData.days < lifespan
    if (!condition) {
        gameData.days = lifespan
        if (deathText.classList.contains("hidden")) {
            addStoryEntry("Your mortal lifespan has ended. This life cannot progress further.")
        }
        deathText.classList.remove("hidden")
    }
    else {
        deathText.classList.add("hidden")
    }
    return condition
}

function assignMethods() {

    for (key in gameData.taskData) {
        var task = gameData.taskData[key]
        if (Object.hasOwn(jobBaseData, task.name)) {
            task.baseData = jobBaseData[task.name]
            task = Object.assign(new Job(jobBaseData[task.name]), task)
            task.incomeMultipliers = []
        } else {
            task.baseData = skillBaseData[task.name]
            task = Object.assign(new Skill(skillBaseData[task.name]), task)
        }
        task.xpMultipliers = []
        task.xpSkillBonusFns = []
        task.xpItemBonusFns = []
        gameData.taskData[key] = task
    }

    for (key in gameData.itemData) {
        var item = gameData.itemData[key]
        item.baseData = itemBaseData[item.name]
        item = Object.assign(new Item(itemBaseData[item.name]), item)
        item.expenseMultipliers = []
        gameData.itemData[key] = item
    }

    for (key in gameData.requirements) {
        var requirement = gameData.requirements[key]
        if (requirement.type == "task") {
            requirement = Object.assign(new TaskRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "coins") {
            requirement = Object.assign(new CoinRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "age") {
            requirement = Object.assign(new AgeRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "evil") {
            requirement = Object.assign(new EvilRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "cultivation") {
            requirement = Object.assign(new CultivationRequirement(requirement.elements, requirement.requirements), requirement)
        } else if (requirement.type == "rebirth") {
            requirement = Object.assign(new RebirthRequirement(requirement.elements, requirement.requirements), requirement)
        }

        var tempRequirement = tempData["requirements"][key]
        requirement.elements = tempRequirement.elements
        requirement.requirements = tempRequirement.requirements
        gameData.requirements[key] = requirement
    }

    gameData.currentJob = gameData.taskData[gameData.currentJob.name]
    gameData.currentSkill = gameData.taskData[gameData.currentSkill.name]
    gameData.currentProperty = gameData.itemData[gameData.currentProperty.name]
    var newArray = []
    for (misc of gameData.currentMisc) {
        newArray.push(gameData.itemData[misc.name])
    }
    gameData.currentMisc = newArray
}

function replaceSaveDict(dict, saveDict) {
    for (key in dict) {
        if (!(key in saveDict)) {
            saveDict[key] = dict[key]
        } else if (dict == gameData.requirements) {
            if (saveDict[key].type != tempData["requirements"][key].type) {
                saveDict[key] = tempData["requirements"][key]
            }
        }
    }

    for (key in saveDict) {
        if (!(key in dict)) {
            delete saveDict[key]
        }
    }
}


function showToast(message, isError = false) {
    if (!toastNotificationsEnabled) return
    const toast = document.getElementById("toast")
    if (!toast) return
    toast.textContent = message
    toast.classList.toggle("error", isError)
    toast.classList.add("visible")
    clearTimeout(showToast.timeout)
    showToast.timeout = setTimeout(() => toast.classList.remove("visible"), 3500)
}

function configureResponsiveLayout() {
    const header = document.querySelector(".cultivation-header")
    const status = document.getElementById("mobileStatus")
    const realmCard = document.querySelector(".realm-card")
    const sidebar = document.querySelector(".sidebar-panel")
    const mobileAge = status.querySelector(".mobile-age")
    const mobileActions = status.querySelector(".mobile-actions")
    const mobileAttributes = status.querySelector(".mobile-attributes")
    const qiRichness = document.getElementById("sidebarQiRichness") || sidebar.querySelector(".sidebar-qi-richness")
    const epiphany = document.getElementById("sidebarEpiphany") || sidebar.querySelector(".sidebar-epiphany")
    const eventReadout = document.getElementById("sidebarEventReadout") || sidebar.querySelector(".sidebar-event-readout")
    const qiRichnessParent = qiRichness?.parentNode
    const qiRichnessNextSibling = qiRichness?.nextSibling
    const epiphanyParent = epiphany?.parentNode
    const epiphanyNextSibling = epiphany?.nextSibling
    const eventReadoutParent = eventReadout?.parentNode
    const eventReadoutNextSibling = eventReadout?.nextSibling
    const restoreQiRichness = () => {
        if (qiRichnessParent && qiRichness) qiRichnessParent.insertBefore(qiRichness, qiRichnessNextSibling)
        if (epiphanyParent && epiphany) epiphanyParent.insertBefore(epiphany, epiphanyNextSibling)
        if (eventReadoutParent && eventReadout) eventReadoutParent.insertBefore(eventReadout, eventReadoutNextSibling)
    }
    const moveRealmCard = () => {
        document.body.classList.toggle("is-mobile-layout", isMobileViewport())
        updateResponsiveTableLabels()
        if (window.matchMedia(landscapeMobileQuery).matches) {
            restoreQiRichness()
            sidebar.insertBefore(realmCard, sidebar.firstChild)
            sidebar.insertBefore(mobileAge, realmCard.nextSibling)
            sidebar.insertBefore(mobileActions, mobileAge.nextSibling)
            status.classList.add("landscape-status-hidden")
        } else if (window.matchMedia("(max-width: 760px)").matches) {
            status.append(mobileAge, mobileActions, realmCard, mobileAttributes, qiRichness, epiphany, eventReadout)
            status.classList.remove("landscape-status-hidden")
        } else {
            restoreQiRichness()
            header.appendChild(realmCard)
            status.append(mobileAge, mobileActions, mobileAttributes)
            status.classList.remove("landscape-status-hidden")
        }
        updateFullscreenButtonLabel()
        syncAutoUiZoomIfUnset()
    }
    moveRealmCard()
    window.addEventListener("resize", moveRealmCard)
    window.addEventListener("orientationchange", moveRealmCard)
    screen.orientation?.addEventListener?.("change", moveRealmCard)
    window.matchMedia(mobileLayoutQuery).addEventListener("change", () => {
        document.body.classList.toggle("is-mobile-layout", isMobileViewport())
        loadUiZoom()
        updateFullscreenButtonLabel()
        syncBossDossierContainer()
        if (typeof window.renderSectPanel === "function") window.renderSectPanel()
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel()
    })
}

function configureInventoryControls() {
    const autoSell = document.getElementById("autoSellDuplicates")
    if (autoSell) {
        autoSell.checked = Boolean(gameData.autoSellDuplicates)
        autoSell.addEventListener("change", () => {
            gameData.autoSellDuplicates = autoSell.checked
            updateAutoSellDuplicatesUI()
        })
    }
    if (autoActivitiesElement) {
        autoActivitiesElement.checked = Boolean(gameData.autoActivities)
        autoActivitiesElement.addEventListener("change", () => {
            gameData.autoActivities = autoActivitiesElement.checked
            if (typeof saveGameData === "function") saveGameData()
        })
    }
    updateAutoSellDuplicatesUI()
    updateSortButtonLabel()
}

function configureResponsiveSwitches() {
    const selectedLog = document.querySelector(".log-tab-button.selected")
    showLog(selectedLog?.textContent.includes("Battle") ? "battle" : "story")
    const selectedMarket = document.querySelector(".market-switch-button:not(.job-switch-button):not(.skill-switch-button).selected")
    showMarket(selectedMarket?.textContent.includes("Items") ? "items" : "misc")
    const selectedJobs = document.querySelector(".job-switch-button.selected")
    showJobs(selectedJobs?.textContent.includes("Regional") ? "regional" : "normal")
    const selectedSkills = document.querySelector(".skill-switch-button.selected")
    showSkills(selectedSkills?.textContent.includes("Regional") ? "regional" : "normal")
    window.addEventListener("resize", () => {
        const currentLog = document.querySelector(".log-tab-button.selected")
        showLog(currentLog?.textContent.includes("Battle") ? "battle" : "story")
        const currentMarket = document.querySelector(".market-switch-button:not(.job-switch-button):not(.skill-switch-button).selected")
        showMarket(currentMarket?.textContent.includes("Items") ? "items" : "misc")
    })
}

function configureMajorEventDialog() {
    const dialog = document.getElementById("majorEventDialog")
    dialog.addEventListener("click", () => closeMajorEvent(false))
    dialog.addEventListener("close", () => {
        if (suppressMajorEventCloseToast) {
            suppressMajorEventCloseToast = false
            return
        }
        showToast("Event details are available from the ! beside Event.")
    })
}


function restoreGameData(savedGameData) {
    const needsYearMigration = !Number.isFinite(savedGameData.lastLoggedYear)
    replaceSaveDict(gameData, savedGameData)
    replaceSaveDict(gameData.requirements, savedGameData.requirements)
    replaceSaveDict(gameData.taskData, savedGameData.taskData)
    replaceSaveDict(gameData.itemData, savedGameData.itemData)
    gameData = savedGameData
    selectedWorldCityId = gameData.travelDestination || gameData.currentCity
    if (needsYearMigration) gameData.lastLoggedYear = daysToYears(gameData.days)
    assignMethods()
    setCustomEffects()
    addMultipliers()
    // Roll over any saved task whose XP meets or exceeds a rebalanced lower maxXp so "Needed" never goes negative.
    for (const key in gameData.taskData) {
        const task = gameData.taskData[key]
        if (!task || typeof task.getMaxXp !== "function") continue
        if (!Number.isFinite(task.xp) || task.xp < 0) task.xp = 0
        let maxXp = task.getMaxXp()
        if (Number.isFinite(maxXp) && maxXp > 0 && task.xp >= maxXp) {
            let excess = task.xp - maxXp
            let safety = 0
            while (excess >= 0 && safety < 1000) {
                task.level += 1
                maxXp = task.getMaxXp()
                if (!Number.isFinite(maxXp) || maxXp <= 0) {
                    task.xp = 0
                    break
                }
                excess -= maxXp
                safety += 1
            }
            if (Number.isFinite(maxXp) && maxXp > 0) {
                task.xp = excess >= 0 ? Math.max(0, maxXp - 1) : Math.max(0, maxXp + excess)
            }
        }
    }
    gameData.inventory.forEach(item => {
        const definition = findRelicDefinition(item)
        if (definition) {
            item.tier ||= definition.tier
            item.sellPrice ||= definition.sellPrice
        }
    })
    gameData.playerHp = Math.min(gameData.playerHp, getAttributes().maxHealth)
    requirementAppliedState.clear()
    invalidateStatCache()
    autoLearnDirty = true
    if (typeof window.rebuildApothecaryHistoryIndex === "function") window.rebuildApothecaryHistoryIndex()
    enforceRegionalTaskConstraints(false)
    if (typeof window.MAIN_QUEST?.sync === "function") window.MAIN_QUEST.sync()
}


function updateUI(forceAll = false) {
    lastUiUpdate = performance.now()
    beginStatMemoScope()
    try {
        const currentTab = forceAll ? null : (activeTabId || document.querySelector(".tab.tab-active")?.id || null)
        if (forceAll || currentTab === "jobs") {
            updateTaskRows("job")
            updateRequiredRows(gameData.taskData, jobCategories)
            updateHeaderRows(jobCategories)
        }
        if (forceAll || currentTab === "skills") {
            updateTaskRows("skill")
            updateRequiredRows(gameData.taskData, skillCategories)
            updateHeaderRows(skillCategories)
        }
        if (forceAll || currentTab === "shop") {
            updateItemRows()
            updateRequiredRows(gameData.itemData, itemCategories)
            updateMarketButtonStates()
        }
        updateQuickTaskDisplay("job")
        updateQuickTaskDisplay("skill")
        hideEntities(forceAll)
        const attrs = getAttributes()
        gameData.playerHp = Math.min(gameData.playerHp, attrs.maxHealth)
        updateText()
        refreshOpenAttributesInfo()
        updateTravelReadout()
        const strength = attrs.strength
        if (strength !== lastRenderedHuntStrength) {
            lastRenderedHuntStrength = strength
            renderHunting(forceAll)
        } else if (forceAll || currentTab === "hunting") {
            updateHuntVisibility()
        }
        ensureHuntProgressLoop()
    } finally {
        endStatMemoScope()
    }
}

function updateYearlyChronicle() {
    const currentYear = daysToYears(gameData.days)
    gameData.lastLoggedYear = Math.max(gameData.lastLoggedYear, currentYear)
}

let introScrollActive = true
let chronicleScrollOpen = true
let chronicleScrollMode = "intro"
let chronicleContentTimer = null
let chronicleCloseTimer = null
let chronicleRefreshTimer = null
let chronicleStoryTimer = null
let chronicleStoryTransitionTimer = null
let lastPlayTimeTickAt = Date.now()

function formatPlayTimeHours(totalSeconds) {
    const safeSec = Math.max(0, Number(totalSeconds) || 0)
    const hours = safeSec / 3600
    if (hours < 1) {
        const mins = Math.floor(safeSec / 60)
        return {value: `${hours.toFixed(2)} hrs`, note: `${mins} min active`}
    }
    if (hours < 100) {
        const mins = Math.floor((safeSec % 3600) / 60)
        return {value: `${hours.toFixed(1)} hrs`, note: `${Math.floor(hours)}h ${mins}m active`}
    }
    return {value: `${format(Number(hours.toFixed(1)))} hrs`, note: `${format(Math.floor(hours))} hours active`}
}

function renderChronicleScrollStats() {
    const coinsEl = document.getElementById("csStatCoins")
    const hoursEl = document.getElementById("csStatHours")
    const hoursNoteEl = document.getElementById("csStatHoursNote")
    const daysEl = document.getElementById("csStatDays")
    const livesEl = document.getElementById("csStatLives")
    const qiCardEl = document.getElementById("csStatQiCard")
    const qiDividerEl = document.getElementById("csStatQiDivider")
    const qiEl = document.getElementById("csStatQi")
    const qiRateEl = document.getElementById("csStatQiRate")
    const bloodQiHalfEl = document.getElementById("csStatBloodQiHalf")
    const bloodQiBadgeEl = document.getElementById("csStatBloodQiBadge")
    const bloodQiEl = document.getElementById("csStatBloodQi")
    const bloodQiRateEl = document.getElementById("csStatBloodQiRate")

    const lifetimeCoins = Math.max(gameData.lifetimeCoinsGained || 0, gameData.coins || 0)
    const lifetimeQi = Math.max(gameData.lifetimeQiGained || 0, gameData.totalQi || 0)
    const lifetimeEvil = Math.max(gameData.lifetimeEvilGained || 0, gameData.evil || 0)
    const lifetimeDays = Math.max(gameData.lifetimeDays || 0, Math.max(0, (gameData.days || 0) - 365 * 14))
    const lives = 1 + (gameData.rebirthOneCount || 0) + (gameData.rebirthTwoCount || 0)
    const playTime = formatPlayTimeHours(gameData.lifetimePlaySeconds || 0)
    const showDemonic = isBreaksealUnlocked() || lifetimeEvil > 0

    const totalQiPerDay = getQiPerDay()
    const qiRateText = format(Number(totalQiPerDay.toFixed(2)))
    const qiTail = ` (+${qiRateText}/d)`

    if (coinsEl) coinsEl.textContent = format(Math.floor(lifetimeCoins))
    if (hoursEl) hoursEl.textContent = playTime.value
    if (hoursNoteEl) hoursNoteEl.textContent = playTime.note
    if (daysEl) daysEl.textContent = format(Math.floor(lifetimeDays))
    if (livesEl) livesEl.textContent = format(lives)
    if (qiEl) qiEl.textContent = format(Math.floor(lifetimeQi))
    if (qiRateEl) {
        if (typeof window.createSpiritQiLabelElement === "function") {
            const spiritItem = document.createElement("span")
            spiritItem.className = "cs-stat-sub-item"
            spiritItem.append(window.createSpiritQiLabelElement(), document.createTextNode(qiTail))
            qiRateEl.replaceChildren(spiritItem)
        } else {
            qiRateEl.textContent = `Qi${qiTail}`
        }
    }

    if (qiCardEl) qiCardEl.classList.toggle("cs-stat-card-split", showDemonic)
    if (qiDividerEl) qiDividerEl.classList.toggle("hidden", !showDemonic)
    if (bloodQiHalfEl) bloodQiHalfEl.classList.toggle("hidden", !showDemonic)

    if (showDemonic) {
        if (bloodQiBadgeEl) {
            if (typeof window.createBloodQiLabelElement === "function") {
                bloodQiBadgeEl.replaceChildren(window.createBloodQiLabelElement())
            } else {
                bloodQiBadgeEl.textContent = "Blood Qi"
            }
        }
        if (bloodQiEl) {
            bloodQiEl.textContent = lifetimeEvil >= 1000
                ? format(lifetimeEvil)
                : lifetimeEvil.toFixed(lifetimeEvil < 10 ? 2 : 1).replace(/\.?0+$/, "")
        }
        if (bloodQiRateEl) {
            const dRate = getDemonicQiPerDay()
            const dRateText = `(+${dRate >= 1000 ? format(dRate) : dRate.toFixed(3).replace(/\.?0+$/, "")}/d)`
            bloodQiRateEl.textContent = dRateText
        }
    }
}

function clearChronicleTimers() {
    if (chronicleContentTimer) {
        window.clearTimeout(chronicleContentTimer)
        chronicleContentTimer = null
    }
    if (chronicleCloseTimer) {
        window.clearTimeout(chronicleCloseTimer)
        chronicleCloseTimer = null
    }
    if (chronicleRefreshTimer) {
        window.clearInterval(chronicleRefreshTimer)
        chronicleRefreshTimer = null
    }
    if (chronicleStoryTimer) {
        window.clearTimeout(chronicleStoryTimer)
        chronicleStoryTimer = null
    }
    if (chronicleStoryTransitionTimer) {
        window.clearTimeout(chronicleStoryTransitionTimer)
        chronicleStoryTransitionTimer = null
    }
}

function openChronicleScroll() {
    const overlay = document.getElementById("chronicleScrollOverlay")
    if (!overlay) return
    clearChronicleTimers()
    chronicleScrollMode = "stats"
    chronicleScrollOpen = true
    overlay.setAttribute("data-mode", "stats")
    overlay.classList.remove("is-content-visible")
    const content = overlay.querySelector(".chronicle-scroll-content")
    if (content) content.scrollTop = 0
    renderChronicleScrollStats()
    if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("scroll-open")

    // Double RAF ensures the closed transform is painted first so the unroll animates smoothly left -> right.
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            overlay.classList.add("is-open")
            const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
            chronicleContentTimer = window.setTimeout(() => {
                chronicleContentTimer = null
                overlay.classList.add("is-content-visible")
            }, reducedMotion ? 10 : 620)
            chronicleRefreshTimer = window.setInterval(renderChronicleScrollStats, 1000)
        })
    })
}

function toggleChronicleScroll() {
    if (introScrollActive) return
    if (chronicleScrollOpen && chronicleScrollMode === "stats") {
        closeChronicleScroll()
    } else {
        openChronicleScroll()
    }
}

function openStorySkipConfirm() {
    const panel = document.getElementById("storySkipConfirmPanel")
    if (panel) panel.classList.remove("hidden")
}

function dismissStorySkipConfirm() {
    const panel = document.getElementById("storySkipConfirmPanel")
    if (panel) panel.classList.add("hidden")
}

function handleStorySkipBackdropClick(event) {
    if (!event) return
    if (event.target && event.target.id === "storySkipConfirmPanel") {
        dismissStorySkipConfirm()
    }
}

function handleChronicleOverlayClick(event) {
    if (!chronicleScrollOpen) return
    if (event && event.target && event.target.closest && event.target.closest("button, a, .cs-skip-confirm-overlay")) return
    if (chronicleScrollMode === "stats") {
        closeChronicleScroll()
    } else if (chronicleScrollMode === "story") {
        if (chronicleStoryReadyToAdvance) {
            finishIntroStory()
        } else {
            openStorySkipConfirm()
        }
    }
}

function hasExistingProgress() {
    return Boolean(
        (gameData.lifetimeDays || 0) > 0
        || (gameData.lifetimePlaySeconds || 0) > 0
        || (gameData.lifetimeQiGained || 0) > 0
        || (gameData.lifetimeCoinsGained || 0) > 0
        || (gameData.rebirthOneCount || 0) > 0
        || (gameData.rebirthTwoCount || 0) > 0
        || (gameData.days || 0) > 365 * 14
        || (gameData.totalQi || 0) > 0
        || (gameData.coins || 0) > 0
    )
}

let chronicleStoryReadyToAdvance = false
let chronicleStoryVisibilityHandler = null

function detachStoryVisibilityHandler() {
    if (chronicleStoryVisibilityHandler) {
        document.removeEventListener("visibilitychange", chronicleStoryVisibilityHandler)
        chronicleStoryVisibilityHandler = null
    }
}

function replayStoryStageAnimation(overlay) {
    const stage = overlay.querySelector(".cs-story-stage")
    if (!stage) return
    overlay.classList.remove("is-story-playing")
    void stage.offsetWidth
    overlay.classList.add("is-story-playing")
}

function startStoryPlaybackTimers(overlay) {
    clearChronicleTimers()
    detachStoryVisibilityHandler()
    dismissStorySkipConfirm()
    chronicleStoryReadyToAdvance = false
    const hint = document.getElementById("chronicleStoryHint")
    if (hint) hint.textContent = ""

    const beginCountdown = () => {
        if (chronicleScrollMode !== "story") return
        replayStoryStageAnimation(overlay)
        const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        chronicleStoryTimer = window.setTimeout(() => {
            chronicleStoryTimer = null
            chronicleStoryReadyToAdvance = true
            if (hint) hint.textContent = "Click anywhere to continue"
        }, reducedMotion ? 600 : 15000)
    }

    if (document.visibilityState === "hidden") {
        chronicleStoryVisibilityHandler = () => {
            if (document.visibilityState === "visible") {
                detachStoryVisibilityHandler()
                beginCountdown()
            }
        }
        document.addEventListener("visibilitychange", chronicleStoryVisibilityHandler)
    } else {
        beginCountdown()
    }
}

function finishIntroStory() {
    const overlay = document.getElementById("chronicleScrollOverlay")
    if (!overlay || chronicleScrollMode !== "story") return
    clearChronicleTimers()
    detachStoryVisibilityHandler()
    dismissStorySkipConfirm()
    chronicleStoryReadyToAdvance = false
    overlay.classList.remove("is-story-playing")
    try {
        window.localStorage.setItem(INTRO_STORY_SEEN_KEY, "1")
    } catch (e) {
        // ignore storage restrictions
    }
    if (typeof window.unlockAmbientMusic === "function") window.unlockAmbientMusic()
    const existingAccount = hasExistingProgress()
    const nextMode = existingAccount ? "stats" : "intro"
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    overlay.classList.remove("is-content-visible")
    chronicleStoryTransitionTimer = window.setTimeout(() => {
        chronicleStoryTransitionTimer = null
        chronicleScrollMode = nextMode
        chronicleScrollOpen = true
        overlay.setAttribute("data-mode", nextMode)
        if (existingAccount) {
            introScrollActive = false
            lastPlayTimeTickAt = Date.now()
            renderChronicleScrollStats()
            chronicleRefreshTimer = window.setInterval(renderChronicleScrollStats, 1000)
        } else {
            introScrollActive = true
        }
        overlay.classList.add("is-open", "is-content-visible")
    }, reducedMotion ? 10 : 220)
}

function configureInitialChronicleScroll() {
    const overlay = document.getElementById("chronicleScrollOverlay")
    if (!overlay) return
    clearChronicleTimers()
    detachStoryVisibilityHandler()
    let storySeen = false
    try {
        storySeen = window.localStorage.getItem(INTRO_STORY_SEEN_KEY) === "1"
    } catch (e) {
        storySeen = false
    }
    if (!storySeen) {
        introScrollActive = true
        chronicleScrollMode = "story"
        chronicleScrollOpen = true
        overlay.setAttribute("data-mode", "story")
        renderAshenStoryLines("chronicleStoryLines")
        overlay.classList.add("is-open", "is-content-visible")
        startStoryPlaybackTimers(overlay)
        return
    }
    if (hasExistingProgress()) {
        introScrollActive = false
        chronicleScrollMode = "stats"
        chronicleScrollOpen = true
        lastPlayTimeTickAt = Date.now()
        overlay.setAttribute("data-mode", "stats")
        renderChronicleScrollStats()
        overlay.classList.add("is-open", "is-content-visible")
        chronicleRefreshTimer = window.setInterval(renderChronicleScrollStats, 1000)
    } else {
        introScrollActive = true
        chronicleScrollMode = "intro"
        chronicleScrollOpen = true
        overlay.setAttribute("data-mode", "intro")
        overlay.classList.add("is-open", "is-content-visible")
    }
}

function closeChronicleScroll() {
    const overlay = document.getElementById("chronicleScrollOverlay")
    if (!overlay || !chronicleScrollOpen || chronicleCloseTimer) return
    clearChronicleTimers()
    if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("scroll-close")
    const closingIntro = chronicleScrollMode === "intro"
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    overlay.classList.remove("is-content-visible")
    chronicleCloseTimer = window.setTimeout(() => {
        chronicleCloseTimer = null
        overlay.classList.remove("is-open")
        chronicleScrollOpen = false
        lastPlayTimeTickAt = Date.now()
        if (closingIntro) {
            introScrollActive = false
            updateUI()
            if (typeof window.maybeStartFirstTimeTutorial === "function" && !gameData.tutorialCompleted) {
                window.setTimeout(() => {
                    if (typeof window.maybeStartFirstTimeTutorial === "function") {
                        window.maybeStartFirstTimeTutorial()
                    }
                }, 260)
            } else {
                showToast("Just click the scroll on the left side to access this again.")
            }
        } else {
            updateUI()
        }
    }, reducedMotion ? 10 : 180)
}

function dismissIntroScroll() {
    if (typeof window.unlockAmbientMusic === "function") window.unlockAmbientMusic()
    chronicleScrollMode = "intro"
    closeChronicleScroll()
}

let wasEncounterBlockingMinorEvents = false

function applyPassiveHpRegen(deltaDays) {
    if (!isAlive() || isEffectivelyPaused() || !Number.isFinite(deltaDays) || deltaDays <= 0) return
    if (gameData.playerHp <= 0 || (gameData.recoveryUntil || 0) > 0) return
    if (bossBattleState || isEncounterDialogBlocking()) return
    const attrs = getAttributes()
    const maxHealth = attrs && Number.isFinite(attrs.maxHealth) ? attrs.maxHealth : 0
    if (maxHealth <= 0 || gameData.playerHp >= maxHealth) return
    const regenRate = getHpRegenRatePer150Days().total
    const regenPerDay = maxHealth * (regenRate / 150)
    gameData.playerHp = Math.min(maxHealth, gameData.playerHp + regenPerDay * deltaDays)
}

function runSimulationStep(realDeltaSec, skipUi = false) {
    beginStatMemoScope()
    try {
        gameData.lifetimePlaySeconds = (gameData.lifetimePlaySeconds || 0) + realDeltaSec

        const previousDays = gameData.days
        increaseDays()
        const deltaDays = Math.max(0, gameData.days - previousDays)
        const encounterBlocking = isEncounterDialogBlocking()
        if (encounterBlocking) {
            wasEncounterBlockingMinorEvents = true
        } else if (wasEncounterBlockingMinorEvents) {
            wasEncounterBlockingMinorEvents = false
            startMinorEventEncounterCooldown()
        } else if (!isEffectivelyPaused() && deltaDays > 0 && (gameData.minorEventCooldownDays || 0) > 0) {
            gameData.minorEventCooldownDays = Math.max(0, gameData.minorEventCooldownDays - deltaDays)
            if (!skipUi) updateMajorEventReadout()
        }

        advanceMajorEvents()
        advanceRewardEvents()
        if (typeof window.advanceExtremeEvents === "function") window.advanceExtremeEvents(deltaDays)
        advanceTravel(deltaDays)
        applyPassiveHpRegen(deltaDays)
        if (typeof window.advanceHerbExpedition === "function") window.advanceHerbExpedition(deltaDays)
        if (typeof window.advanceApothecaryBrew === "function") window.advanceApothecaryBrew(deltaDays)
        if (!isEffectivelyPaused() && isAlive() && typeof window.advanceShrineBlessings === "function") {
            window.advanceShrineBlessings(realDeltaSec)
        }
        invalidateStatCache()
        enforceRegionalTaskConstraints(true)
        updateYearlyChronicle()
        gainCultivationQi()
        invalidateStatCache()
        updateMarketCountdown()
        autoPromote()
        autoLearn()
        const prevSkillLevel = gameData.currentSkill?.level
        doCurrentTask(gameData.currentJob)
        doCurrentTask(gameData.currentSkill)
        if (gameData.currentSkill && gameData.currentSkill.level !== prevSkillLevel) {
            autoLearnDirty = true
        }
        applyExpenses()
        invalidateStatCache()
        checkAchievements()
    } finally {
        endStatMemoScope()
    }
    if (!skipUi) {
        const perfNow = performance.now()
        const mapInteracting = typeof window.UnifiedWorldMap?.isInteracting === "function" && window.UnifiedWorldMap.isInteracting()
        const elapsedUiMs = perfNow - lastUiUpdate
        if (elapsedUiMs >= 67 && (!mapInteracting || elapsedUiMs >= 500)) {
            lastUiUpdate = perfNow
            updateUI()
        }
    }
}

let lastSimulationTickAt = Date.now()
let nativeLoopFallbackId = null

function update() {
    const now = Date.now()
    lastSimulationTickAt = now
    const realDeltaMs = Math.max(0, Math.min(5000, now - (lastPlayTimeTickAt > 0 ? lastPlayTimeTickAt : now)))
    const realDeltaSec = realDeltaMs / 1000
    lastPlayTimeTickAt = now
    if (isEffectivelyPaused()) {
        if (gameData && realDeltaMs > 0) {
            if (gameData.bossCooldowns && typeof gameData.bossCooldowns === "object") {
                for (const k of Object.keys(gameData.bossCooldowns)) {
                    if (gameData.bossCooldowns[k] > now) {
                        gameData.bossCooldowns[k] += realDeltaMs
                    }
                }
            }
            if (Number.isFinite(gameData.sunWispCooldownUntil) && gameData.sunWispCooldownUntil > now) {
                gameData.sunWispCooldownUntil += realDeltaMs
            }
        }
    }
    if (introScrollActive || chronicleScrollOpen || isEffectivelyPaused() || !isAlive()) return
    try {
        runSimulationStep(realDeltaSec, false)
    } catch (error) {
        console.error("Cultivation Rebirth simulation tick failed:", error)
    }
}

function applyBackgroundCatchUp(uncaughtSec) {
    if (!Number.isFinite(uncaughtSec) || uncaughtSec <= 2) return
    if (introScrollActive || chronicleScrollOpen || isEffectivelyPaused() || !isAlive()) return
    const boundedSec = Math.min(28800, uncaughtSec)
    const steps = Math.min(40, Math.max(1, Math.ceil(boundedSec / 15)))
    const stepSec = boundedSec / steps
    try {
        for (let i = 0; i < steps; i++) {
            if (isEffectivelyPaused() || !isAlive()) break
            backgroundTickMultiplier = stepSec * updateSpeed
            runSimulationStep(stepSec, true)
        }
    } finally {
        backgroundTickMultiplier = 1
        lastPlayTimeTickAt = Date.now()
    }
    updateUI(true)
}

function applyFreshResetInPlace() {
    if (typeof cleanupBossBattleLoop === "function") cleanupBossBattleLoop()
    if (typeof clearChronicleTimers === "function") clearChronicleTimers()
    detachStoryVisibilityHandler()
    if (rewardBannerTimeout) {
        clearTimeout(rewardBannerTimeout)
        rewardBannerTimeout = null
    }
    if (logSaveTimer) {
        clearTimeout(logSaveTimer)
        logSaveTimer = null
    }
    const rewardBanner = document.getElementById("rewardEventBanner")
    if (rewardBanner) {
        rewardBanner.classList.remove("visible")
        rewardBanner.setAttribute("aria-hidden", "true")
    }
    if (typeof stopBreakthroughFx === "function") stopBreakthroughFx()
    document.querySelectorAll("dialog[open]").forEach(dialog => {
        try {
            dialog.close()
        } catch (e) {
            // ignore
        }
    })
    if (typeof window.closeSectPanel === "function") window.closeSectPanel()
    if (typeof window.closeProvincePanel === "function") window.closeProvincePanel()
    const cityActions = document.getElementById("cityActions")
    if (cityActions) cityActions.open = false
    const rebirthMore = document.getElementById("rebirthMoreDropdown")
    if (rebirthMore) rebirthMore.open = false

    activeHuntStartedAt = 0
    huntPausedAt = null
    lastRenderedHuntStrength = null
    lastHuntingUnlocked = null
    bossDossierOpen = false
    lastSanctumUiKey = ""
    lastFoundationRenderKey = ""
    lastFoundationDialogKey = ""
    selectedRebirthMode = "normal"
    selectedAscensionView = "tier"
    selectedInventoryIndex = 0
    selectedAchievementFilter = "all"
    activeMiscSubTab = "inventory"
    wasEncounterBlockingMinorEvents = false
    requirementAppliedState.clear()
    invalidateStatCache()
    pendingQuestDays = 0
    autoLearnDirty = true

    if (freshGameData) {
        const cleanData = JSON.parse(JSON.stringify(freshGameData))
        restoreGameData(cleanData)
    }
    setCustomEffects()
    addMultipliers()
    if (autoPromoteElement) autoPromoteElement.checked = false
    if (autoLearnElement) autoLearnElement.checked = false
    if (autoActivitiesElement) autoActivitiesElement.checked = false
    const autoSellEl = document.getElementById("autoSellDuplicates")
    if (autoSellEl) autoSellEl.checked = Boolean(gameData.autoSellDuplicates)
    updateAutoSellDuplicatesUI()
    setTab(document.getElementById("jobTabButton"), "jobs")
    initializeMarket()
    renderFoundation(true)
    renderHunting(true)
    renderInventory(true)
    renderMarketItems(true)
    renderLogs(true)
    saveBlocked = false
    setSaveStatus("New game. Progress autosaves in this browser.")
    updateUI(true)
    configureInitialChronicleScroll()
    updateFullscreenButtonLabel()
}



//Init


document.addEventListener("fullscreenchange", handleFullscreenChange)
document.addEventListener("webkitfullscreenchange", handleFullscreenChange)
window.addEventListener("focus", clearStaleFullscreenIfNeeded)
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        lastHiddenAt = Date.now()
        flushPendingLogSave()
    } else {
        const now = Date.now()
        const uncaughtSec = lastPlayTimeTickAt > 0 ? Math.max(0, (now - lastPlayTimeTickAt) / 1000) : 0
        if (lastHiddenAt > 0 && uncaughtSec > 2) {
            applyBackgroundCatchUp(uncaughtSec)
        } else {
            lastPlayTimeTickAt = now
        }
        lastHiddenAt = 0
        clearStaleFullscreenIfNeeded()
    }
})
window.addEventListener("pagehide", () => {
    lastHiddenAt = Date.now()
    flushPendingLogSave()
})

createAllRows(jobCategories, "jobTable", name => !isRegionalCategory(name))
createAllRows(jobCategories, "regionalJobTable", isRegionalCategory)
createAllRows(skillCategories, "skillTable", name => !isRegionalCategory(name))
createAllRows(skillCategories, "regionalSkillTable", isRegionalCategory)
createAllRows(itemCategories, "itemTable")

createData(gameData.taskData, jobBaseData)
createData(gameData.taskData, skillBaseData)
createData(gameData.itemData, itemBaseData)

gameData.currentJob = gameData.taskData["Beggar"]
gameData.currentSkill = gameData.taskData["Concentration"]
gameData.currentProperty = gameData.itemData["Homeless"]
gameData.currentMisc = []

gameData.requirements = {
    //Other
    "The Arcane Association": new TaskRequirement(getElementsByClass("The Arcane Association"), [{task: "Concentration", requirement: 200}, {task: "Meditation", requirement: 200}]),
    "Dark magic": new EvilRequirement(getElementsByClass("Dark magic"), [{requirement: 1}]),
    "Shop": new CoinRequirement([document.getElementById("shopTabButton")], [{requirement: 0}]),
    "Alchemy Guild": new TaskRequirement(getElementsByClass("Alchemy Guild"), [{task: "Merchant", requirement: 20}, {task: "Meditation", requirement: 50}]),
    "Sky Vault Commerce": new CultivationRequirement(getElementsByClass("Sky Vault Commerce"), [{realm: 2, stage: 1}]),
    "Alchemy Arts": new TaskRequirement(getElementsByClass("Alchemy Arts"), [{task: "Meditation", requirement: 40}]),
    "Array Arts": new TaskRequirement(getElementsByClass("Array Arts"), [{task: "Mana control", requirement: 100}]),
    "Alchemy Misc": new CoinRequirement(getElementsByClass("Alchemy Misc"), [{requirement: 100000}]),
    "Array Misc": new CoinRequirement(getElementsByClass("Array Misc"), [{requirement: 1000000}]),
    "Awakening Jobs": new RebirthRequirement(getElementsByClass("Awakening Jobs"), [{majorRebirth: "awakening"}]),
    "Breakseal Jobs": new RebirthRequirement(getElementsByClass("Breakseal Jobs"), [{majorRebirth: "breakseal"}]),
    "Tribulation Jobs": new RebirthRequirement(getElementsByClass("Tribulation Jobs"), [{majorRebirth: "tribulation"}]),
    "Ascendant Jobs": new RebirthRequirement(getElementsByClass("Ascendant Jobs"), [{majorRebirth: "ascendant"}]),
    "Nirvana Jobs": new RebirthRequirement(getElementsByClass("Nirvana Jobs"), [{majorRebirth: "nirvana"}]),
    "Awakening Paths": new RebirthRequirement(getElementsByClass("Awakening Paths"), [{majorRebirth: "awakening"}]),
    "Breakseal Paths": new RebirthRequirement(getElementsByClass("Breakseal Paths"), [{majorRebirth: "breakseal"}]),
    "Tribulation Paths": new RebirthRequirement(getElementsByClass("Tribulation Paths"), [{majorRebirth: "tribulation"}]),
    "Ascendant Paths": new RebirthRequirement(getElementsByClass("Ascendant Paths"), [{majorRebirth: "ascendant"}]),
    "Nirvana Paths": new RebirthRequirement(getElementsByClass("Nirvana Paths"), [{majorRebirth: "nirvana"}]),
    "Awakening Misc": new RebirthRequirement(getElementsByClass("Awakening Misc"), [{majorRebirth: "awakening"}]),
    "Breakseal Misc": new RebirthRequirement(getElementsByClass("Breakseal Misc"), [{majorRebirth: "breakseal"}]),
    "Tribulation Misc": new RebirthRequirement(getElementsByClass("Tribulation Misc"), [{majorRebirth: "tribulation"}]),
    "Ascendant Misc": new RebirthRequirement(getElementsByClass("Ascendant Misc"), [{majorRebirth: "ascendant"}]),
    "Nirvana Misc": new RebirthRequirement(getElementsByClass("Nirvana Misc"), [{majorRebirth: "nirvana"}]),
    "Time warping info": new TaskRequirement([document.getElementById("timeWarping")], [{task: "Mage", requirement: 10}]),
    "Automation": new AgeRequirement([document.getElementById("settingsAutomation")], [{requirement: 20}]),
    "Quick task display": new AgeRequirement([document.getElementById("quickTaskDisplay")], [{requirement: 0}]),

    //Common work
    "Beggar": new TaskRequirement([getTaskElement("Beggar")], []),
    "Farmer": new TaskRequirement([getTaskElement("Farmer")], [{task: "Beggar", requirement: 10}]),
    "Fisherman": new TaskRequirement([getTaskElement("Fisherman")], [{task: "Farmer", requirement: 10}]),
    "Miner": new TaskRequirement([getTaskElement("Miner")], [{task: "Strength", requirement: 10}, {task: "Fisherman", requirement: 10}]),
    "Blacksmith": new TaskRequirement([getTaskElement("Blacksmith")], [{task: "Strength", requirement: 30}, {task: "Miner", requirement: 10}]),
    "Merchant": new TaskRequirement([getTaskElement("Merchant")], [{task: "Bargaining", requirement: 50}, {task: "Blacksmith", requirement: 10}]),

    //Military
    "Squire": new TaskRequirement([getTaskElement("Squire")], [{task: "Strength", requirement: 5}]),
    "Footman": new TaskRequirement([getTaskElement("Footman")], [{task: "Strength", requirement: 20}, {task: "Squire", requirement: 10}]),
    "Veteran footman": new TaskRequirement([getTaskElement("Veteran footman")], [{task: "Battle tactics", requirement: 40}, {task: "Footman", requirement: 10}]),
    "Knight": new TaskRequirement([getTaskElement("Knight")], [{task: "Strength", requirement: 100}, {task: "Veteran footman", requirement: 10}]),
    "Veteran knight": new TaskRequirement([getTaskElement("Veteran knight")], [{task: "Battle tactics", requirement: 150}, {task: "Knight", requirement: 10}]),
    "Elite knight": new TaskRequirement([getTaskElement("Elite knight")], [{task: "Strength", requirement: 300}, {task: "Veteran knight", requirement: 10}]),
    "Holy knight": new TaskRequirement([getTaskElement("Holy knight")], [{task: "Mana control", requirement: 500}, {task: "Elite knight", requirement: 10}]),
    "Legendary knight": new TaskRequirement([getTaskElement("Legendary knight")], [{task: "Mana control", requirement: 800}, {task: "Battle tactics", requirement: 1000}, {task: "Holy knight", requirement: 10}]),

    //The Arcane Association
    "Student": new TaskRequirement([getTaskElement("Student")], [{task: "Concentration", requirement: 200}, {task: "Meditation", requirement: 200}]),
    "Apprentice mage": new TaskRequirement([getTaskElement("Apprentice mage")], [{task: "Mana control", requirement: 250}, {task: "Student", requirement: 10}]),
    "Mage": new TaskRequirement([getTaskElement("Mage")], [{task: "Mana control", requirement: 400}, {task: "Apprentice mage", requirement: 10}]),
    "Wizard": new TaskRequirement([getTaskElement("Wizard")], [{task: "Mana control", requirement: 550}, {task: "Mage", requirement: 10}]),
    "Master wizard": new TaskRequirement([getTaskElement("Master wizard")], [{task: "Mana control", requirement: 750}, {task: "Wizard", requirement: 10}]),
    "Chairman": new TaskRequirement([getTaskElement("Chairman")], [{task: "Mana control", requirement: 950}, {task: "Master wizard", requirement: 10}]),

    //Fundamentals
    "Concentration": new TaskRequirement([getTaskElement("Concentration")], []),
    "Productivity": new TaskRequirement([getTaskElement("Productivity")], [{task: "Concentration", requirement: 5}]),
    "Bargaining": new TaskRequirement([getTaskElement("Bargaining")], [{task: "Concentration", requirement: 20}]),
    "Meditation": new TaskRequirement([getTaskElement("Meditation")], [{task: "Concentration", requirement: 30}, {task: "Productivity", requirement: 20}]),
    "Mortal Meridian": new CultivationRequirement([getTaskElement("Mortal Meridian")], [{realm: 0, stage: 1}]),
    "Foundation Meridian": new CultivationRequirement([getTaskElement("Foundation Meridian")], [{realm: 1, stage: 1}]),
    "Core Meridian": new CultivationRequirement([getTaskElement("Core Meridian")], [{realm: 2, stage: 1}]),
    "Nascent Soul Meridian": new CultivationRequirement([getTaskElement("Nascent Soul Meridian")], [{realm: 3, stage: 1}]),
    "Severed Meridian": new CultivationRequirement([getTaskElement("Severed Meridian")], [{realm: 4, stage: 1}]),
    "Dao Meridian": new CultivationRequirement([getTaskElement("Dao Meridian")], [{realm: 5, stage: 1}]),
    "Immortal Meridian": new CultivationRequirement([getTaskElement("Immortal Meridian")], [{realm: 6, stage: 1}]),

    //Combat
    "Strength": new TaskRequirement([getTaskElement("Strength")], []),
    "Battle tactics": new TaskRequirement([getTaskElement("Battle tactics")], [{task: "Concentration", requirement: 20}]),
    "Muscle memory": new TaskRequirement([getTaskElement("Muscle memory")], [{task: "Concentration", requirement: 30}, {task: "Strength", requirement: 30}]),
    "Iron Body Path": new CultivationRequirement([getTaskElement("Iron Body Path")], [{realm: 0, stage: 6}]),
    "Jade Body Path": new CultivationRequirement([getTaskElement("Jade Body Path")], [{realm: 1, stage: 6}]),
    "Golden Body Path": new CultivationRequirement([getTaskElement("Golden Body Path")], [{realm: 2, stage: 6}]),
    "Soul Tempering Path": new CultivationRequirement([getTaskElement("Soul Tempering Path")], [{realm: 3, stage: 6}]),
    "Spirit Severing Body Path": new CultivationRequirement([getTaskElement("Spirit Severing Body Path")], [{realm: 4, stage: 6}]),
    "Dao Body Path": new CultivationRequirement([getTaskElement("Dao Body Path")], [{realm: 5, stage: 6}]),
    "Immortal Body Path": new CultivationRequirement([getTaskElement("Immortal Body Path")], [{realm: 6, stage: 6}]),

    //Magic
    "Qi Gathering Path": new CultivationRequirement([getTaskElement("Qi Gathering Path")], [{realm: 0, stage: 3}]),
    "Foundation Qi Path": new CultivationRequirement([getTaskElement("Foundation Qi Path")], [{realm: 1, stage: 3}]),
    "Golden Core Circulation": new CultivationRequirement([getTaskElement("Golden Core Circulation")], [{realm: 2, stage: 3}]),
    "Nascent Soul Nourishment": new CultivationRequirement([getTaskElement("Nascent Soul Nourishment")], [{realm: 3, stage: 3}]),
    "Spirit Qi Severing": new CultivationRequirement([getTaskElement("Spirit Qi Severing")], [{realm: 4, stage: 3}]),
    "Dao Breath Path": new CultivationRequirement([getTaskElement("Dao Breath Path")], [{realm: 5, stage: 3}]),
    "Immortal Breath Path": new CultivationRequirement([getTaskElement("Immortal Breath Path")], [{realm: 6, stage: 3}]),
    "Mana control": new TaskRequirement([getTaskElement("Mana control")], [{task: "Concentration", requirement: 200}, {task: "Meditation", requirement: 200}]),
    "Immortality": new TaskRequirement([getTaskElement("Immortality")], [{task: "Apprentice mage", requirement: 10}]),
    "Time warping": new TaskRequirement([getTaskElement("Time warping")], [{task: "Mage", requirement: 10}]),
    "Super immortality": new TaskRequirement([getTaskElement("Super immortality")], [{task: "Chairman", requirement: 1000}]),

    //Dark magic
    "Dark influence": new EvilRequirement([getTaskElement("Dark influence")], [{requirement: 1}]),
    "Evil control": new EvilRequirement([getTaskElement("Evil control")], [{requirement: 1}]),
    "Intimidation": new EvilRequirement([getTaskElement("Intimidation")], [{requirement: 1}]),
    "Demon training": new EvilRequirement([getTaskElement("Demon training")], [{requirement: 25}]),
    "Blood meditation": new EvilRequirement([getTaskElement("Blood meditation")], [{requirement: 75}]),
    "Demon's wealth": new EvilRequirement([getTaskElement("Demon's wealth")], [{requirement: 500}]),

    //Properties
    "Homeless": new CoinRequirement([getItemElement("Homeless")], [{requirement: 0}]),
    "Tent": new CoinRequirement([getItemElement("Tent")], [{requirement: 0}]),
    "Wooden hut": new CoinRequirement([getItemElement("Wooden hut")], [{requirement: gameData.itemData["Wooden hut"].getExpense() * 100}]),
    "Cottage": new CoinRequirement([getItemElement("Cottage")], [{requirement: gameData.itemData["Cottage"].getExpense() * 100}]),
    "House": new CoinRequirement([getItemElement("House")], [{requirement: gameData.itemData["House"].getExpense() * 100}]),
    "Large house": new CoinRequirement([getItemElement("Large house")], [{requirement: gameData.itemData["Large house"].getExpense() * 100}]),
    "Small palace": new CoinRequirement([getItemElement("Small palace")], [{requirement: gameData.itemData["Small palace"].getExpense() * 100}]),
    "Grand palace": new CoinRequirement([getItemElement("Grand palace")], [{requirement: gameData.itemData["Grand palace"].getExpense() * 100}]),

    //Misc
    "Book": new CoinRequirement([getItemElement("Book")], [{requirement: 0}]),
    "Dumbbells": new CoinRequirement([getItemElement("Dumbbells")], [{requirement: gameData.itemData["Dumbbells"].getExpense() * 100}]),
    "Personal squire": new CoinRequirement([getItemElement("Personal squire")], [{requirement: gameData.itemData["Personal squire"].getExpense() * 100}]),
    "Steel longsword": new CoinRequirement([getItemElement("Steel longsword")], [{requirement: gameData.itemData["Steel longsword"].getExpense() * 100}]),
    "Butler": new CoinRequirement([getItemElement("Butler")], [{requirement: gameData.itemData["Butler"].getExpense() * 100}]),
    "Sapphire charm": new CoinRequirement([getItemElement("Sapphire charm")], [{requirement: gameData.itemData["Sapphire charm"].getExpense() * 100}]),
    "Study desk": new CoinRequirement([getItemElement("Study desk")], [{requirement: gameData.itemData["Study desk"].getExpense() * 100}]),
    "Library": new CoinRequirement([getItemElement("Library")], [{requirement: gameData.itemData["Library"].getExpense() * 100}]),

    //Alchemy Guild (normal set 1)
    "Herb Appraiser": new TaskRequirement([getTaskElement("Herb Appraiser")], [{task: "Merchant", requirement: 20}, {task: "Meditation", requirement: 50}]),
    "Pill Apprentice": new TaskRequirement([getTaskElement("Pill Apprentice")], [{task: "Herb Appraiser", requirement: 10}, {task: "Concentration", requirement: 120}]),
    "Alchemy Master": new TaskRequirement([getTaskElement("Alchemy Master")], [{task: "Pill Apprentice", requirement: 10}, {task: "Meditation", requirement: 250}]),
    "Grand Alchemist": new TaskRequirement([getTaskElement("Grand Alchemist")], [{task: "Alchemy Master", requirement: 10}, {task: "Flame Control", requirement: 50}]),

    //Sky Vault Commerce (normal set 2)
    "Spirit Courier": new CultivationRequirement([getTaskElement("Spirit Courier")], [{realm: 2, stage: 1}]),
    "Auction Broker": new TaskRequirement([getTaskElement("Auction Broker")], [{task: "Spirit Courier", requirement: 10}, {task: "Bargaining", requirement: 250}]),
    "Caravan Overseer": new TaskRequirement([getTaskElement("Caravan Overseer")], [{task: "Auction Broker", requirement: 10}, {task: "Merchant", requirement: 100}]),
    "Vault Archon": new TaskRequirement([getTaskElement("Vault Archon")], [{task: "Caravan Overseer", requirement: 10}, {task: "Formation Lore", requirement: 60}]),

    //Awakening Jobs
    "Token Initiate": new RebirthRequirement([getTaskElement("Token Initiate")], [{majorRebirth: "awakening"}]),
    "Spirit Seer": new RebirthRequirement([getTaskElement("Spirit Seer")], [{majorRebirth: "awakening"}, {task: "Token Initiate", requirement: 10}]),
    "Vein Warden": new RebirthRequirement([getTaskElement("Vein Warden")], [{majorRebirth: "awakening"}, {task: "Spirit Seer", requirement: 10}, {realm: 1, stage: 4}]),
    "Jade Magistrate": new RebirthRequirement([getTaskElement("Jade Magistrate")], [{majorRebirth: "awakening"}, {task: "Vein Warden", requirement: 10}, {realm: 2, stage: 1}]),

    //Breakseal Jobs
    "Seal Breaker": new RebirthRequirement([getTaskElement("Seal Breaker")], [{majorRebirth: "breakseal"}]),
    "Rift Scout": new RebirthRequirement([getTaskElement("Rift Scout")], [{majorRebirth: "breakseal"}, {task: "Seal Breaker", requirement: 10}]),
    "Gate Keeper": new RebirthRequirement([getTaskElement("Gate Keeper")], [{majorRebirth: "breakseal"}, {task: "Rift Scout", requirement: 10}, {realm: 2, stage: 5}]),
    "Seal Sovereign": new RebirthRequirement([getTaskElement("Seal Sovereign")], [{majorRebirth: "breakseal"}, {task: "Gate Keeper", requirement: 10}, {realm: 3, stage: 1}]),

    //Tribulation Jobs
    "Lightning Herald": new RebirthRequirement([getTaskElement("Lightning Herald")], [{majorRebirth: "tribulation"}]),
    "Sky Warden": new RebirthRequirement([getTaskElement("Sky Warden")], [{majorRebirth: "tribulation"}, {task: "Lightning Herald", requirement: 10}]),
    "Storm Arbiter": new RebirthRequirement([getTaskElement("Storm Arbiter")], [{majorRebirth: "tribulation"}, {task: "Sky Warden", requirement: 10}, {realm: 3, stage: 5}]),
    "Tribulation Lord": new RebirthRequirement([getTaskElement("Tribulation Lord")], [{majorRebirth: "tribulation"}, {task: "Storm Arbiter", requirement: 10}, {realm: 4, stage: 1}]),

    //Ascendant Jobs
    "Cloud Emissary": new RebirthRequirement([getTaskElement("Cloud Emissary")], [{majorRebirth: "ascendant"}]),
    "Star Steward": new RebirthRequirement([getTaskElement("Star Steward")], [{majorRebirth: "ascendant"}, {task: "Cloud Emissary", requirement: 10}]),
    "Astral Chancellor": new RebirthRequirement([getTaskElement("Astral Chancellor")], [{majorRebirth: "ascendant"}, {task: "Star Steward", requirement: 10}, {realm: 4, stage: 6}]),
    "Immortal Regent": new RebirthRequirement([getTaskElement("Immortal Regent")], [{majorRebirth: "ascendant"}, {task: "Astral Chancellor", requirement: 10}, {realm: 5, stage: 1}]),

    //Nirvana Jobs
    "Void Walker": new RebirthRequirement([getTaskElement("Void Walker")], [{majorRebirth: "nirvana"}]),
    "Samsara Scribe": new RebirthRequirement([getTaskElement("Samsara Scribe")], [{majorRebirth: "nirvana"}, {task: "Void Walker", requirement: 10}]),
    "Karma Weaver": new RebirthRequirement([getTaskElement("Karma Weaver")], [{majorRebirth: "nirvana"}, {task: "Samsara Scribe", requirement: 10}, {realm: 5, stage: 6}]),
    "Nirvana Paragon": new RebirthRequirement([getTaskElement("Nirvana Paragon")], [{majorRebirth: "nirvana"}, {task: "Karma Weaver", requirement: 10}, {realm: 6, stage: 1}]),

    //Alchemy Arts (normal set 1)
    "Herb Affinity": new TaskRequirement([getTaskElement("Herb Affinity")], [{task: "Meditation", requirement: 40}]),
    "Flame Control": new TaskRequirement([getTaskElement("Flame Control")], [{task: "Herb Affinity", requirement: 10}]),
    "Pill Refinement": new TaskRequirement([getTaskElement("Pill Refinement")], [{task: "Flame Control", requirement: 10}, {task: "Concentration", requirement: 80}]),
    "Golden Elixir Craft": new CultivationRequirement([getTaskElement("Golden Elixir Craft")], [{realm: 1, stage: 5}]),

    //Array Arts (normal set 2)
    "Rune Etching": new TaskRequirement([getTaskElement("Rune Etching")], [{task: "Mana control", requirement: 100}]),
    "Spirit Grid": new TaskRequirement([getTaskElement("Spirit Grid")], [{task: "Rune Etching", requirement: 10}]),
    "Formation Lore": new TaskRequirement([getTaskElement("Formation Lore")], [{task: "Spirit Grid", requirement: 10}, {task: "Mana control", requirement: 250}]),
    "Heavenly Barrier": new CultivationRequirement([getTaskElement("Heavenly Barrier")], [{realm: 2, stage: 4}]),

    //Awakening Paths
    "Awakened Sense": new RebirthRequirement([getTaskElement("Awakened Sense")], [{majorRebirth: "awakening"}]),
    "Jade Pulse": new RebirthRequirement([getTaskElement("Jade Pulse")], [{majorRebirth: "awakening"}, {task: "Awakened Sense", requirement: 10}]),
    "Spirit Anchor": new RebirthRequirement([getTaskElement("Spirit Anchor")], [{majorRebirth: "awakening"}, {task: "Jade Pulse", requirement: 10}]),
    "Dawn Circulation": new RebirthRequirement([getTaskElement("Dawn Circulation")], [{majorRebirth: "awakening"}, {task: "Spirit Anchor", requirement: 10}]),

    //Breakseal Paths
    "Seal Shackle Art": new RebirthRequirement([getTaskElement("Seal Shackle Art")], [{majorRebirth: "breakseal"}]),
    "Fractured Meridian": new RebirthRequirement([getTaskElement("Fractured Meridian")], [{majorRebirth: "breakseal"}, {task: "Seal Shackle Art", requirement: 10}]),
    "Rift Breathing": new RebirthRequirement([getTaskElement("Rift Breathing")], [{majorRebirth: "breakseal"}, {task: "Fractured Meridian", requirement: 10}]),
    "Core Resonance": new RebirthRequirement([getTaskElement("Core Resonance")], [{majorRebirth: "breakseal"}, {task: "Rift Breathing", requirement: 10}]),

    //Tribulation Paths
    "Thunder Tempering": new RebirthRequirement([getTaskElement("Thunder Tempering")], [{majorRebirth: "tribulation"}]),
    "Sky Temper Body": new RebirthRequirement([getTaskElement("Sky Temper Body")], [{majorRebirth: "tribulation"}, {task: "Thunder Tempering", requirement: 10}]),
    "Heavenly Lightning": new RebirthRequirement([getTaskElement("Heavenly Lightning")], [{majorRebirth: "tribulation"}, {task: "Sky Temper Body", requirement: 10}]),
    "Calm Storm Mind": new RebirthRequirement([getTaskElement("Calm Storm Mind")], [{majorRebirth: "tribulation"}, {task: "Heavenly Lightning", requirement: 10}]),

    //Ascendant Paths
    "Starlight Marrow": new RebirthRequirement([getTaskElement("Starlight Marrow")], [{majorRebirth: "ascendant"}]),
    "Astral Step": new RebirthRequirement([getTaskElement("Astral Step")], [{majorRebirth: "ascendant"}, {task: "Starlight Marrow", requirement: 10}]),
    "Cloud Sovereignty": new RebirthRequirement([getTaskElement("Cloud Sovereignty")], [{majorRebirth: "ascendant"}, {task: "Astral Step", requirement: 10}]),
    "Immortal Spark": new RebirthRequirement([getTaskElement("Immortal Spark")], [{majorRebirth: "ascendant"}, {task: "Cloud Sovereignty", requirement: 10}]),

    //Nirvana Paths
    "Empty Vessel": new RebirthRequirement([getTaskElement("Empty Vessel")], [{majorRebirth: "nirvana"}]),
    "Cycle Shattering": new RebirthRequirement([getTaskElement("Cycle Shattering")], [{majorRebirth: "nirvana"}, {task: "Empty Vessel", requirement: 10}]),
    "Boundless Mind": new RebirthRequirement([getTaskElement("Boundless Mind")], [{majorRebirth: "nirvana"}, {task: "Cycle Shattering", requirement: 10}]),
    "True Nirvana": new RebirthRequirement([getTaskElement("True Nirvana")], [{majorRebirth: "nirvana"}, {task: "Boundless Mind", requirement: 10}]),

    //Regional Jobs
    "Village Bailiff": new TaskRequirement([getTaskElement("Village Bailiff")], [{task: "Farmer", requirement: 10}, {task: "Strength", requirement: 15}]),
    "Ancestor Shrine Keeper": new TaskRequirement([getTaskElement("Ancestor Shrine Keeper")], [{task: "Village Bailiff", requirement: 10}, {task: "Bargaining", requirement: 50}]),
    "Spirit-Timber Ranger": new TaskRequirement([getTaskElement("Spirit-Timber Ranger")], [{task: "Meditation", requirement: 60}, {task: "Strength", requirement: 60}]),
    "Ancient Grove Warden": new TaskRequirement([getTaskElement("Ancient Grove Warden")], [{task: "Spirit-Timber Ranger", requirement: 10}, {task: "Battle tactics", requirement: 120}]),
    "Tide-Lock Harbormaster": new RebirthRequirement([getTaskElement("Tide-Lock Harbormaster")], [{realm: 1, stage: 5}, {task: "Bargaining", requirement: 150}]),
    "Grand Canal Guildmaster": new TaskRequirement([getTaskElement("Grand Canal Guildmaster")], [{task: "Tide-Lock Harbormaster", requirement: 10}, {task: "Merchant", requirement: 60}]),
    "Mist-Peak Pill Gatherer": new RebirthRequirement([getTaskElement("Mist-Peak Pill Gatherer")], [{realm: 2, stage: 4}, {task: "Mana control", requirement: 250}]),
    "Cloudsea Envoy": new TaskRequirement([getTaskElement("Cloudsea Envoy")], [{task: "Mist-Peak Pill Gatherer", requirement: 10}, {task: "Mana control", requirement: 600}]),
    "Imperial Decree Scribe": new RebirthRequirement([getTaskElement("Imperial Decree Scribe")], [{realm: 4, stage: 4}, {task: "Mana control", requirement: 650}]),
    "Celestial Court Chancellor": new TaskRequirement([getTaskElement("Celestial Court Chancellor")], [{task: "Imperial Decree Scribe", requirement: 10}, {task: "Concentration", requirement: 1200}]),

    //Regional Paths
    "Hearthstone Breathing": new TaskRequirement([getTaskElement("Hearthstone Breathing")], [{task: "Concentration", requirement: 25}, {task: "Meditation", requirement: 15}]),
    "Village Craft Mastery": new TaskRequirement([getTaskElement("Village Craft Mastery")], [{task: "Hearthstone Breathing", requirement: 10}, {task: "Productivity", requirement: 35}]),
    "Verdant Vitality Sutra": new TaskRequirement([getTaskElement("Verdant Vitality Sutra")], [{task: "Strength", requirement: 45}, {task: "Meditation", requirement: 45}]),
    "Ancient Bark Body": new TaskRequirement([getTaskElement("Ancient Bark Body")], [{task: "Verdant Vitality Sutra", requirement: 10}, {task: "Muscle memory", requirement: 60}]),
    "River-Tide Commerce": new TaskRequirement([getTaskElement("River-Tide Commerce")], [{task: "Bargaining", requirement: 120}, {task: "Productivity", requirement: 100}]),
    "Confluence Vein Flow": new TaskRequirement([getTaskElement("Confluence Vein Flow")], [{task: "River-Tide Commerce", requirement: 10}, {task: "Mana control", requirement: 150}]),
    "Cloudsea Array Resonance": new TaskRequirement([getTaskElement("Cloudsea Array Resonance")], [{task: "Mana control", requirement: 300}, {task: "Time warping", requirement: 30}]),
    "Gale-Step Mirage": new TaskRequirement([getTaskElement("Gale-Step Mirage")], [{task: "Cloudsea Array Resonance", requirement: 10}, {task: "Battle tactics", requirement: 200}]),
    "Imperial Sovereign Aura": new TaskRequirement([getTaskElement("Imperial Sovereign Aura")], [{task: "Meditation", requirement: 450}, {task: "Mana control", requirement: 600}]),
    "Upper-Realm Longevity": new TaskRequirement([getTaskElement("Upper-Realm Longevity")], [{task: "Imperial Sovereign Aura", requirement: 10}, {task: "Immortality", requirement: 120}]),

    //Alchemy Misc (normal set 1)
    "Mortar & Pestle": new CoinRequirement([getItemElement("Mortar & Pestle")], [{requirement: gameData.itemData["Mortar & Pestle"].getExpense() * 50}]),
    "Copper Furnace": new CoinRequirement([getItemElement("Copper Furnace")], [{requirement: gameData.itemData["Copper Furnace"].getExpense() * 50}]),
    "Jade Pill Gourd": new CoinRequirement([getItemElement("Jade Pill Gourd")], [{requirement: gameData.itemData["Jade Pill Gourd"].getExpense() * 50}]),
    "Nine-Dragon Cauldron": new CoinRequirement([getItemElement("Nine-Dragon Cauldron")], [{requirement: gameData.itemData["Nine-Dragon Cauldron"].getExpense() * 50}]),

    //Array Misc (normal set 2)
    "Chalk Talisman": new CoinRequirement([getItemElement("Chalk Talisman")], [{requirement: gameData.itemData["Chalk Talisman"].getExpense() * 50}]),
    "Spirit Compass": new CoinRequirement([getItemElement("Spirit Compass")], [{requirement: gameData.itemData["Spirit Compass"].getExpense() * 50}]),
    "Formation Banner": new CoinRequirement([getItemElement("Formation Banner")], [{requirement: gameData.itemData["Formation Banner"].getExpense() * 50}]),
    "Starlight Astrolabe": new CoinRequirement([getItemElement("Starlight Astrolabe")], [{requirement: gameData.itemData["Starlight Astrolabe"].getExpense() * 50}]),

    //Awakening Misc
    "Awakened Signet": new RebirthRequirement([getItemElement("Awakened Signet")], [{majorRebirth: "awakening"}, {coins: gameData.itemData["Awakened Signet"].getExpense() * 30}]),
    "Dawn Incense": new RebirthRequirement([getItemElement("Dawn Incense")], [{majorRebirth: "awakening"}, {coins: gameData.itemData["Dawn Incense"].getExpense() * 30}]),
    "Jade Mirror": new RebirthRequirement([getItemElement("Jade Mirror")], [{majorRebirth: "awakening"}, {coins: gameData.itemData["Jade Mirror"].getExpense() * 30}]),
    "Spirit Lantern": new RebirthRequirement([getItemElement("Spirit Lantern")], [{majorRebirth: "awakening"}, {coins: gameData.itemData["Spirit Lantern"].getExpense() * 30}]),

    //Breakseal Misc
    "Seal Chisel": new RebirthRequirement([getItemElement("Seal Chisel")], [{majorRebirth: "breakseal"}, {coins: gameData.itemData["Seal Chisel"].getExpense() * 30}]),
    "Void Lantern": new RebirthRequirement([getItemElement("Void Lantern")], [{majorRebirth: "breakseal"}, {coins: gameData.itemData["Void Lantern"].getExpense() * 30}]),
    "Broken Tablet": new RebirthRequirement([getItemElement("Broken Tablet")], [{majorRebirth: "breakseal"}, {coins: gameData.itemData["Broken Tablet"].getExpense() * 30}]),
    "Sovereign Ring": new RebirthRequirement([getItemElement("Sovereign Ring")], [{majorRebirth: "breakseal"}, {coins: gameData.itemData["Sovereign Ring"].getExpense() * 30}]),

    //Tribulation Misc
    "Lightning Rod": new RebirthRequirement([getItemElement("Lightning Rod")], [{majorRebirth: "tribulation"}, {coins: gameData.itemData["Lightning Rod"].getExpense() * 30}]),
    "Cloud Cloak": new RebirthRequirement([getItemElement("Cloud Cloak")], [{majorRebirth: "tribulation"}, {coins: gameData.itemData["Cloud Cloak"].getExpense() * 30}]),
    "Thunder Drum": new RebirthRequirement([getItemElement("Thunder Drum")], [{majorRebirth: "tribulation"}, {coins: gameData.itemData["Thunder Drum"].getExpense() * 30}]),
    "Sky Crown": new RebirthRequirement([getItemElement("Sky Crown")], [{majorRebirth: "tribulation"}, {coins: gameData.itemData["Sky Crown"].getExpense() * 30}]),

    //Ascendant Misc
    "Star Map": new RebirthRequirement([getItemElement("Star Map")], [{majorRebirth: "ascendant"}, {coins: gameData.itemData["Star Map"].getExpense() * 30}]),
    "Astral Robe": new RebirthRequirement([getItemElement("Astral Robe")], [{majorRebirth: "ascendant"}, {coins: gameData.itemData["Astral Robe"].getExpense() * 30}]),
    "Immortal Bell": new RebirthRequirement([getItemElement("Immortal Bell")], [{majorRebirth: "ascendant"}, {coins: gameData.itemData["Immortal Bell"].getExpense() * 30}]),
    "Celestial Throne": new RebirthRequirement([getItemElement("Celestial Throne")], [{majorRebirth: "ascendant"}, {coins: gameData.itemData["Celestial Throne"].getExpense() * 30}]),

    //Nirvana Misc
    "Lotus Seat": new RebirthRequirement([getItemElement("Lotus Seat")], [{majorRebirth: "nirvana"}, {coins: gameData.itemData["Lotus Seat"].getExpense() * 30}]),
    "Cycle Bead": new RebirthRequirement([getItemElement("Cycle Bead")], [{majorRebirth: "nirvana"}, {coins: gameData.itemData["Cycle Bead"].getExpense() * 30}]),
    "Nirvana Scroll": new RebirthRequirement([getItemElement("Nirvana Scroll")], [{majorRebirth: "nirvana"}, {coins: gameData.itemData["Nirvana Scroll"].getExpense() * 30}]),
    "Eternal Seal": new RebirthRequirement([getItemElement("Eternal Seal")], [{majorRebirth: "nirvana"}, {coins: gameData.itemData["Eternal Seal"].getExpense() * 30}]),
}

tempData["requirements"] = {}
for (key in gameData.requirements) {
    var requirement = gameData.requirements[key]
    tempData["requirements"][key] = requirement
}
freshGameData = JSON.parse(JSON.stringify(gameData))

async function initializeGame() {
    await loadGameData()
    if (gameData.playerHp <= 0 && !gameData.recoveryUntil) {
        const sectP = typeof window.getSectPassives === "function" ? window.getSectPassives() : null
        const recMs = Math.max(3000, Math.round(huntRecoveryDurationMs * (1 - (sectP ? sectP.recoveryMult || 0 : 0))))
        gameData.recoveryUntil = Date.now() + recMs
    }
    setCustomEffects()
    addMultipliers()
    configureResponsiveLayout()
    configureInventoryControls()
    configureResponsiveSwitches()
    configureMajorEventDialog()
    configureSaveImport()
    if (typeof loadThemeSetting === "function") loadThemeSetting()
    loadBreakthroughFxSetting()
    loadEventNotificationsSetting()
    loadToastNotificationsSetting()
    loadSidebarAutoScrollSetting()
    initSidebarAutoScroll()
    if (typeof initAmbientMusic === "function") initAmbientMusic()
    initUiSfxDelegation()
    configureDialogBackdropClicks()
    configureFoundationDraggableDialogs()
    initializeMarket()
    if (typeof window.resumePendingEncounter === "function") {
        setTimeout(() => window.resumePendingEncounter(), 250)
    }
    const initialTab = window.__pendingTab && document.getElementById(window.__pendingTab) ? window.__pendingTab : "jobs"
    window.__pendingTab = null
    setTab(document.getElementById("jobTabButton"), initialTab)
    renderFoundation(true)
    renderHunting(true)
    renderInventory(true)
    renderMarketItems(true)
    renderLogs(true)
    updateUI(true)
    configureInitialChronicleScroll()
    invalidateHuntProgressCache()
    ensureHuntProgressLoop()
    lastSimulationTickAt = Date.now()
    if (typeof window.createBackgroundInterval === "function") {
        window.createBackgroundInterval(update, 1000 / updateSpeed)
        setInterval(() => {
            if (document.hidden || nativeLoopFallbackId !== null) return
            if (Date.now() - lastSimulationTickAt > 1500) {
                nativeLoopFallbackId = setInterval(update, 1000 / updateSpeed)
            }
        }, 1000)
    } else {
        nativeLoopFallbackId = setInterval(update, 1000 / updateSpeed)
    }
    setInterval(saveGameData, 25000)
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && chronicleScrollOpen && chronicleScrollMode === "stats") {
            closeChronicleScroll()
        }
    })
}

let uiSfxDelegationBound = false
function initUiSfxDelegation() {
    if (uiSfxDelegationBound) return
    uiSfxDelegationBound = true
    document.addEventListener("click", event => {
        if (typeof window.playUiSfx !== "function") return
        const btn = event.target && event.target.closest ? event.target.closest("button") : null
        if (!btn || btn.disabled) return
        // Skip buttons that belong to encounter dialogs with their own dedicated audio
        if (btn.closest("#darkMerchantDialog, #tricksterDialog, #seniorDialog, #bossBattleDialog")) return
        const label = `${btn.getAttribute("aria-label") || ""} ${btn.textContent || ""}`.toLowerCase()
        const isClose = btn.classList.contains("dialog-close")
            || btn.classList.contains("close-button")
            || btn.classList.contains("foundation-info-close")
            || /\b(close|cancel|dismiss|back)\b/.test(label)
            || btn.textContent.trim() === "×"
            || btn.textContent.trim() === "✕"
        window.playUiSfx(isClose ? "close" : "button")
    })
}

function configureDialogBackdropClicks() {
    const noBackdropCloseIds = new Set([
        "bossBattleDialog",
        "seniorDialog",
        "darkMerchantDialog",
        "tricksterDialog",
    ])
    document.querySelectorAll("dialog").forEach(dialog => {
        dialog.addEventListener("click", event => {
            const dropdown = dialog.querySelector("#rebirthMoreDropdown")
            if (dropdown?.open && !dropdown.contains(event.target)) {
                dropdown.open = false
            }
            if (noBackdropCloseIds.has(dialog.id)) return
            if (event.detail === 0) return
            const rect = dialog.getBoundingClientRect()
            const clickedOutside = event.clientX < rect.left
                || event.clientX > rect.right
                || event.clientY < rect.top
                || event.clientY > rect.bottom
            if (clickedOutside) {
                dialog.close()
            }
        })
    })
}

let selectedAchievementFilter = "all"

const milestoneAchievements = [
    {
        id: "realm_qi",
        category: "realm",
        icon: "fa-seedling",
        title: "Qi Initiated",
        desc: "Reach the Qi Gathering realm.",
        check: () => gameData.realmIndex >= 0,
        progress: () => ({current: Math.min(1, gameData.realmIndex + 1), target: 1}),
    },
    {
        id: "realm_foundation",
        category: "realm",
        icon: "fa-sun",
        title: "Foundation Master",
        desc: "Reach the Foundation realm.",
        check: () => gameData.realmIndex >= 1,
        progress: () => ({current: Math.min(1, gameData.realmIndex), target: 1}),
    },
    {
        id: "realm_core",
        category: "realm",
        icon: "fa-circle-dot",
        title: "Golden Core Adept",
        desc: "Reach the Golden Core realm.",
        check: () => gameData.realmIndex >= 2,
        progress: () => ({current: Math.min(2, gameData.realmIndex), target: 2}),
    },
    {
        id: "realm_nascent",
        category: "realm",
        icon: "fa-bolt",
        title: "Nascent Soul Lord",
        desc: "Reach the Nascent Soul realm.",
        check: () => gameData.realmIndex >= 3,
        progress: () => ({current: Math.min(3, gameData.realmIndex), target: 3}),
    },
    {
        id: "realm_severing",
        category: "realm",
        icon: "fa-mountain-sun",
        title: "Spirit Severing",
        desc: "Reach the Spirit Severing realm.",
        check: () => gameData.realmIndex >= 4,
        progress: () => ({current: Math.min(4, gameData.realmIndex), target: 4}),
    },
    {
        id: "realm_dao",
        category: "realm",
        icon: "fa-torii-gate",
        title: "Dao Realizer",
        desc: "Reach the Dao realm.",
        check: () => gameData.realmIndex >= 5,
        progress: () => ({current: Math.min(5, gameData.realmIndex), target: 5}),
    },
    {
        id: "realm_immortal",
        category: "realm",
        icon: "fa-sun",
        title: "True Immortal",
        desc: "Reach the Immortal realm.",
        check: () => gameData.realmIndex >= 6,
        progress: () => ({current: Math.min(6, gameData.realmIndex), target: 6}),
    },
    {
        id: "realm_earthly_immortal",
        category: "realm",
        icon: "fa-gem",
        title: "Earthly Transcendence",
        desc: "Ascend to the Earthly Immortal realm.",
        requiresForbidden: true,
        check: () => hasForbiddenRealmsUnlocked() && gameData.realmIndex >= 8,
        progress: () => ({current: Math.min(8, gameData.realmIndex), target: 8}),
    },
    {
        id: "realm_golden_immortal",
        category: "realm",
        icon: "fa-crown",
        title: "Undying Golden Body",
        desc: "Reach the Golden Immortal realm.",
        requiresForbidden: true,
        check: () => hasForbiddenRealmsUnlocked() && gameData.realmIndex >= 12,
        progress: () => ({current: Math.min(12, gameData.realmIndex), target: 12}),
    },
    {
        id: "realm_immortal_emperor",
        category: "realm",
        icon: "fa-crown",
        title: "Sovereign of Immortals",
        desc: "Reach the Immortal Emperor realm.",
        requiresForbidden: true,
        check: () => hasForbiddenRealmsUnlocked() && gameData.realmIndex >= 17,
        progress: () => ({current: Math.min(17, gameData.realmIndex), target: 17}),
    },
    {
        id: "realm_true_god",
        category: "realm",
        icon: "fa-star",
        title: "Divine Apotheosis",
        desc: "Ascend to the True God realm.",
        requiresForbidden: true,
        check: () => hasForbiddenRealmsUnlocked() && gameData.realmIndex >= 19,
        progress: () => ({current: Math.min(19, gameData.realmIndex), target: 19}),
    },
    {
        id: "realm_god_emperor",
        category: "realm",
        icon: "fa-star",
        title: "Throne of the Gods",
        desc: "Reach the God Emperor realm.",
        requiresForbidden: true,
        check: () => hasForbiddenRealmsUnlocked() && gameData.realmIndex >= 22,
        progress: () => ({current: Math.min(22, gameData.realmIndex), target: 22}),
    },
    {
        id: "realm_quasi_sage",
        category: "realm",
        icon: "fa-yin-yang",
        title: "Edge of Sainthood",
        desc: "Step into the Quasi-Sage realm.",
        requiresForbidden: true,
        check: () => hasForbiddenRealmsUnlocked() && gameData.realmIndex >= 23,
        progress: () => ({current: Math.min(23, gameData.realmIndex), target: 23}),
    },
    {
        id: "realm_sovereign_sage",
        category: "realm",
        icon: "fa-infinity",
        title: "Sovereign Sage",
        desc: "Reach the Sovereign Sage realm, apex of all heavens.",
        requiresForbidden: true,
        check: () => hasForbiddenRealmsUnlocked() && gameData.realmIndex >= 27,
        progress: () => ({current: Math.min(27, gameData.realmIndex), target: 27}),
    },
    {
        id: "realm_rebirth_1",
        category: "realm",
        icon: "fa-rotate",
        title: "Wheel Turned Once",
        desc: "Complete your first Rebirth.",
        check: () => (gameData.rebirthOneCount || 0) >= 1,
        progress: () => ({current: gameData.rebirthOneCount || 0, target: 1}),
    },
    {
        id: "realm_rebirth_3",
        category: "realm",
        icon: "fa-repeat",
        title: "Three Lifetimes",
        desc: "Complete 3 Rebirths.",
        check: () => (gameData.rebirthOneCount || 0) >= 3,
        progress: () => ({current: gameData.rebirthOneCount || 0, target: 3}),
    },
    {
        id: "realm_rebirth_10",
        category: "realm",
        icon: "fa-infinity",
        title: "Endless Cycle",
        desc: "Complete 10 Rebirths across your Dao journey.",
        check: () => (gameData.rebirthOneCount || 0) >= 10,
        progress: () => ({current: gameData.rebirthOneCount || 0, target: 10}),
    },
    {
        id: "realm_major_1",
        category: "realm",
        icon: "fa-feather-pointed",
        title: "Ascendant Soul",
        desc: "Complete a Major Rebirth or Blood Qi Ascension.",
        check: () => (gameData.rebirthTwoCount || 0) >= 1 || (gameData.majorRebirthsCompleted || []).length >= 1,
        progress: () => {
            const ok = (gameData.rebirthTwoCount || 0) >= 1 || (gameData.majorRebirthsCompleted || []).length >= 1
            return {current: ok ? 1 : 0, target: 1}
        },
    },
    {
        id: "realm_found_10",
        category: "realm",
        icon: "fa-heart-pulse",
        title: "Tempered Body",
        desc: "Reach 10 combined Foundation levels.",
        check: () => getFoundationMasteryProgress().totalTiers >= 10,
        progress: () => ({current: getFoundationMasteryProgress().totalTiers, target: 10}),
    },
    {
        id: "realm_found_40",
        category: "realm",
        icon: "fa-shield",
        title: "Diamond Vessel",
        desc: "Reach 40 combined Foundation levels.",
        check: () => getFoundationMasteryProgress().totalTiers >= 40,
        progress: () => ({current: getFoundationMasteryProgress().totalTiers, target: 40}),
    },
    {
        id: "realm_qi_1m",
        category: "realm",
        icon: "fa-water",
        title: "Ocean of Qi",
        desc: () => `Accumulate ${format(1000000)} lifetime Qi.`,
        check: () => (gameData.lifetimeQiGained || 0) >= 1000000,
        progress: () => ({current: gameData.lifetimeQiGained || 0, target: 1000000}),
    },
    {
        id: "realm_qi_1b",
        category: "realm",
        icon: "fa-meteor",
        title: "Starlit Dantian",
        desc: () => `Accumulate ${format(1000000000)} lifetime Qi.`,
        check: () => (gameData.lifetimeQiGained || 0) >= 1000000000,
        progress: () => ({current: gameData.lifetimeQiGained || 0, target: 1000000000}),
    },
    {
        id: "realm_evil_1k",
        category: "realm",
        icon: "fa-droplet",
        title: "Crimson Aura",
        desc: () => `Gather ${format(1000)} lifetime Blood Qi.`,
        check: () => (gameData.lifetimeEvilGained || 0) >= 1000,
        progress: () => ({current: gameData.lifetimeEvilGained || 0, target: 1000}),
    },

    {
        id: "ss_1k",
        category: "wealth",
        icon: "fa-coins",
        title: "First Purse",
        desc: () => `Hold ${format(1000)} spirit stones.`,
        check: () => gameData.coins >= 1000,
        progress: () => ({current: gameData.coins, target: 1000}),
    },
    {
        id: "ss_10k",
        category: "wealth",
        icon: "fa-gem",
        title: "Mortal Savings",
        desc: () => `Hold ${format(10000)} spirit stones.`,
        check: () => gameData.coins >= 10000,
        progress: () => ({current: gameData.coins, target: 10000}),
    },
    {
        id: "ss_1m",
        category: "wealth",
        icon: "fa-gem",
        title: "Treasury Owner",
        desc: () => `Hold ${format(1000000)} spirit stones.`,
        check: () => gameData.coins >= 1000000,
        progress: () => ({current: gameData.coins, target: 1000000}),
    },
    {
        id: "ss_1b",
        category: "wealth",
        icon: "fa-gem",
        title: "Sect Tycoon",
        desc: () => `Hold ${format(1000000000)} spirit stones.`,
        check: () => gameData.coins >= 1000000000,
        progress: () => ({current: gameData.coins, target: 1000000000}),
    },
    {
        id: "ss_1t",
        category: "wealth",
        icon: "fa-gem",
        title: "Heavenly Magnate",
        desc: () => `Hold ${format(1000000000000)} spirit stones.`,
        check: () => gameData.coins >= 1000000000000,
        progress: () => ({current: gameData.coins, target: 1000000000000}),
    },
    {
        id: "ss_1q",
        category: "wealth",
        icon: "fa-gem",
        title: "Dao Sovereign Wealth",
        desc: () => `Hold ${format(1000000000000000)} spirit stones.`,
        check: () => gameData.coins >= 1000000000000000,
        progress: () => ({current: gameData.coins, target: 1000000000000000}),
    },
    {
        id: "ss_life_100k",
        category: "wealth",
        icon: "fa-sack-dollar",
        title: "Prosperous Path",
        desc: () => `Earn ${format(100000)} lifetime spirit stones.`,
        check: () => (gameData.lifetimeCoinsGained || 0) >= 100000,
        progress: () => ({current: gameData.lifetimeCoinsGained || 0, target: 100000}),
    },
    {
        id: "ss_life_100m",
        category: "wealth",
        icon: "fa-landmark",
        title: "Guild Patron",
        desc: () => `Earn ${format(100000000)} lifetime spirit stones.`,
        check: () => (gameData.lifetimeCoinsGained || 0) >= 100000000,
        progress: () => ({current: gameData.lifetimeCoinsGained || 0, target: 100000000}),
    },
    {
        id: "ss_life_100b",
        category: "wealth",
        icon: "fa-vault",
        title: "Imperial Treasury",
        desc: () => `Earn ${format(100000000000)} lifetime spirit stones.`,
        check: () => (gameData.lifetimeCoinsGained || 0) >= 100000000000,
        progress: () => ({current: gameData.lifetimeCoinsGained || 0, target: 100000000000}),
    },
    {
        id: "ss_life_100t",
        category: "wealth",
        icon: "fa-crown",
        title: "Celestial Mint",
        desc: () => `Earn ${format(100000000000000)} lifetime spirit stones.`,
        check: () => (gameData.lifetimeCoinsGained || 0) >= 100000000000000,
        progress: () => ({current: gameData.lifetimeCoinsGained || 0, target: 100000000000000}),
    },
    {
        id: "ss_dao_100",
        category: "wealth",
        icon: "fa-diamond",
        title: "Essence Collector",
        desc: () => `Hold ${format(100)} Dao Essence.`,
        check: () => (gameData.daoEssence || 0) >= 100,
        progress: () => ({current: gameData.daoEssence || 0, target: 100}),
    },
    {
        id: "ss_dao_1000",
        category: "wealth",
        icon: "fa-ring",
        title: "Dao Vault",
        desc: () => `Hold ${format(1000)} Dao Essence.`,
        check: () => (gameData.daoEssence || 0) >= 1000,
        progress: () => ({current: gameData.daoEssence || 0, target: 1000}),
    },

    {
        id: "hunt_1",
        category: "hunt",
        icon: "fa-paw",
        title: "First Blood",
        desc: "Win your first hunt victory.",
        check: () => (gameData.huntCount || 0) >= 1,
        progress: () => ({current: gameData.huntCount || 0, target: 1}),
    },
    {
        id: "hunt_10",
        category: "hunt",
        icon: "fa-paw",
        title: "Beast Hunter",
        desc: "Defeat 10 hunt beasts.",
        check: () => (gameData.huntCount || 0) >= 10,
        progress: () => ({current: gameData.huntCount || 0, target: 10}),
    },
    {
        id: "hunt_50",
        category: "hunt",
        icon: "fa-crosshairs",
        title: "Seasoned Tracker",
        desc: "Defeat 50 hunt beasts.",
        check: () => (gameData.huntCount || 0) >= 50,
        progress: () => ({current: gameData.huntCount || 0, target: 50}),
    },
    {
        id: "hunt_100",
        category: "hunt",
        icon: "fa-skull",
        title: "Centurion Hunter",
        desc: "Defeat 100 hunt beasts.",
        check: () => (gameData.huntCount || 0) >= 100,
        progress: () => ({current: gameData.huntCount || 0, target: 100}),
    },
    {
        id: "hunt_250",
        category: "hunt",
        icon: "fa-skull-crossbones",
        title: "Scourge of Beasts",
        desc: "Defeat 250 hunt beasts.",
        check: () => (gameData.huntCount || 0) >= 250,
        progress: () => ({current: gameData.huntCount || 0, target: 250}),
    },
    {
        id: "hunt_500",
        category: "hunt",
        icon: "fa-dragon",
        title: "Apex Predator",
        desc: "Defeat 500 hunt beasts.",
        check: () => (gameData.huntCount || 0) >= 500,
        progress: () => ({current: gameData.huntCount || 0, target: 500}),
    },
    {
        id: "hunt_species_5",
        category: "hunt",
        icon: "fa-book-skull",
        title: "Bestiary Scholar",
        desc: "Defeat 5 distinct beast species.",
        check: () => Object.values(gameData.enemyDefeats || {}).filter(n => n > 0).length >= 5,
        progress: () => ({current: Object.values(gameData.enemyDefeats || {}).filter(n => n > 0).length, target: 5}),
    },
    {
        id: "hunt_species_15",
        category: "hunt",
        icon: "fa-feather",
        title: "Monster Chronicler",
        desc: "Defeat 15 distinct beast species.",
        check: () => Object.values(gameData.enemyDefeats || {}).filter(n => n > 0).length >= 15,
        progress: () => ({current: Object.values(gameData.enemyDefeats || {}).filter(n => n > 0).length, target: 15}),
    },
    {
        id: "hunt_bag_10",
        category: "hunt",
        icon: "fa-suitcase",
        title: "Relic Collector",
        desc: "Carry 10 items in your equipment bag.",
        check: () => (gameData.inventory || []).length >= 10,
        progress: () => ({current: (gameData.inventory || []).length, target: 10}),
    },
    {
        id: "hunt_mats_50",
        category: "hunt",
        icon: "fa-boxes-stacked",
        title: "Trophy Hoarder",
        desc: "Hold 50 total beast materials or herbs in your bag.",
        check: () => Object.values(gameData.materials || {}).reduce((s, n) => s + (Number(n) || 0), 0) >= 50,
        progress: () => ({current: Object.values(gameData.materials || {}).reduce((s, n) => s + (Number(n) || 0), 0), target: 50}),
    },
    {
        id: "boss_jadewood",
        category: "hunt",
        icon: "fa-tree",
        title: "Forest Subduer",
        desc: "Slay 4 Jade Marsh Serpents.",
        check: () => getEnemyDefeatCount("Jade Marsh Serpent") >= 4,
        progress: () => ({current: getEnemyDefeatCount("Jade Marsh Serpent"), target: 4}),
    },
    {
        id: "boss_river",
        category: "hunt",
        icon: "fa-water",
        title: "River Serpent Lord",
        desc: "Slay 3 Azure Drakes.",
        check: () => getEnemyDefeatCount("Azure Drake") >= 3,
        progress: () => ({current: getEnemyDefeatCount("Azure Drake"), target: 3}),
    },
    {
        id: "boss_cloudveil",
        category: "hunt",
        icon: "fa-dragon",
        title: "Summit Sovereign",
        desc: "Slay 3 Thunder Rocs.",
        check: () => getEnemyDefeatCount("Thunder Roc") >= 3,
        progress: () => ({current: getEnemyDefeatCount("Thunder Roc"), target: 3}),
    },
    {
        id: "boss_capital",
        category: "hunt",
        icon: "fa-shield-halved",
        title: "Imperial Champion",
        desc: "Slay 2 World-Eater Wyrms.",
        check: () => getEnemyDefeatCount("World-Eater Wyrm") >= 2,
        progress: () => ({current: getEnemyDefeatCount("World-Eater Wyrm"), target: 2}),
    },
    {
        id: "boss_patriarch",
        category: "hunt",
        icon: "fa-user-ninja",
        title: "Ashen Slayer",
        desc: "Defeat the Ashen Dao Patriarch.",
        check: () => gameData.bossDefeated === true,
        progress: () => ({current: gameData.bossDefeated ? 1 : 0, target: 1}),
    },
    {
        id: "feat_bs_first",
        category: "features",
        icon: "fa-hammer",
        title: "First Tempering",
        desc: "Forge 1 item at any village blacksmith.",
        check: () => (gameData.blacksmithForges || 0) >= 1,
        progress: () => ({current: gameData.blacksmithForges || 0, target: 1}),
    },
    {
        id: "feat_blacksmith",
        category: "features",
        icon: "fa-hammer",
        title: "Master Blacksmith",
        desc: "Forge 5 items at the blacksmith.",
        check: () => (gameData.blacksmithForges || 0) >= 5,
        progress: () => ({current: gameData.blacksmithForges || 0, target: 5}),
    },
    {
        id: "feat_bs_20",
        category: "features",
        icon: "fa-gavel",
        title: "Grand Artificer",
        desc: "Successfully forge 20 items at the blacksmith.",
        check: () => (gameData.blacksmithForges || 0) >= 20,
        progress: () => ({current: gameData.blacksmithForges || 0, target: 20}),
    },
    {
        id: "feat_bs_plus5",
        category: "features",
        icon: "fa-shield-halved",
        title: "Spirit-Tempered Edge",
        desc: "Own a forged weapon or relic refined to +5 or higher.",
        check: () => (gameData.inventory || []).some(it => Number(it?.forged?.level || 0) >= 5),
        progress: () => {
            const best = (gameData.inventory || []).reduce((m, it) => Math.max(m, Number(it?.forged?.level || 0)), 0)
            return {current: Math.min(5, best), target: 5}
        },
    },
    {
        id: "feat_apo_first",
        category: "features",
        icon: "fa-flask",
        title: "First Decoction",
        desc: "Brew 1 pill or elixir at the apothecary.",
        check: () => (gameData.apothecaryBrewsCount || 0) >= 1,
        progress: () => ({current: gameData.apothecaryBrewsCount || 0, target: 1}),
    },
    {
        id: "feat_apothecary",
        category: "features",
        icon: "fa-flask",
        title: "Master Alchemist",
        desc: "Brew 5 potions or elixirs at the apothecary.",
        check: () => (gameData.apothecaryBrewsCount || 0) >= 5,
        progress: () => ({current: gameData.apothecaryBrewsCount || 0, target: 5}),
    },
    {
        id: "feat_apo_25",
        category: "features",
        icon: "fa-vial",
        title: "Cauldron Virtuoso",
        desc: "Brew 25 pills or elixirs across your journeys.",
        check: () => (gameData.apothecaryBrewsCount || 0) >= 25,
        progress: () => ({current: gameData.apothecaryBrewsCount || 0, target: 25}),
    },
    {
        id: "feat_apo_recipes",
        category: "features",
        icon: "fa-book-open",
        title: "Recipe Chronicler",
        desc: "Discover 5 unique elixir formulas in the apothecary.",
        check: () => (gameData.apothecaryHistory || []).length >= 5,
        progress: () => ({current: (gameData.apothecaryHistory || []).length, target: 5}),
    },
    {
        id: "feat_brk_sales",
        category: "features",
        icon: "fa-coins",
        title: "First Consignment",
        desc: "Complete 5 sell orders at any broker.",
        check: () => (gameData.broker?.salesCompleted || 0) >= 5,
        progress: () => ({current: gameData.broker?.salesCompleted || 0, target: 5}),
    },
    {
        id: "feat_brk_barters",
        category: "features",
        icon: "fa-scale-balanced",
        title: "Balanced Scales",
        desc: "Complete 5 barter trades at any broker.",
        check: () => (gameData.broker?.bartersCompleted || 0) >= 5,
        progress: () => ({current: gameData.broker?.bartersCompleted || 0, target: 5}),
    },
    {
        id: "feat_broker",
        category: "features",
        icon: "fa-box-open",
        title: "Imperial Broker Tycoon",
        desc: "Open 10 mystery crates at the broker.",
        check: () => (gameData.broker?.cratesOpened || 0) >= 10,
        progress: () => ({current: gameData.broker?.cratesOpened || 0, target: 10}),
    },
    {
        id: "feat_brk_rank",
        category: "features",
        icon: "fa-crown",
        title: "Trusted Merchant",
        desc: "Reach 1,600 Broker Standing XP.",
        check: () => (gameData.broker?.standingXp || 0) >= 1600,
        progress: () => ({current: gameData.broker?.standingXp || 0, target: 1600}),
    },
    {
        id: "feat_shrine",
        category: "features",
        icon: "fa-fire",
        title: "Ancestral Awakening",
        desc: "Awaken a permanent Bloodline or Talent at the Emberlands Shrine.",
        check: () => {
            const sh = gameData.shrine;
            return sh && (sh.bloodlineId !== null || sh.talentId !== null);
        },
        progress: () => {
            const sh = gameData.shrine;
            const done = (sh?.bloodlineId !== null ? 1 : 0) + (sh?.talentId !== null ? 1 : 0);
            return {current: done, target: 1};
        },
    },
    {
        id: "feat_shrine_both",
        category: "features",
        icon: "fa-yin-yang",
        title: "Twin Destinies",
        desc: "Hold both an awakened Bloodline and Talent at the same time.",
        check: () => {
            const sh = gameData.shrine;
            return Boolean(sh && sh.bloodlineId !== null && sh.talentId !== null);
        },
        progress: () => {
            const sh = gameData.shrine;
            const done = (sh?.bloodlineId !== null ? 1 : 0) + (sh?.talentId !== null ? 1 : 0);
            return {current: done, target: 2};
        },
    },
    {
        id: "feat_shrine_bless",
        category: "features",
        icon: "fa-wand-magic-sparkles",
        title: "Incense Keeper",
        desc: "Light 5 Shrine blessings with Medicinal Dust.",
        check: () => (gameData.shrineBlessingsCount || 0) >= 5,
        progress: () => ({current: gameData.shrineBlessingsCount || 0, target: 5}),
    },
    {
        id: "feat_shrine_high",
        category: "features",
        icon: "fa-star",
        title: "Chosen Vessel",
        desc: "Awaken a Tier 3 or higher Bloodline or Talent.",
        check: () => {
            const sh = gameData.shrine;
            if (!sh) return false;
            const bl = sh.bloodlineId !== null && typeof window.getBloodlineById === "function" ? window.getBloodlineById(sh.bloodlineId) : null;
            const tl = sh.talentId !== null && typeof window.getTalentById === "function" ? window.getTalentById(sh.talentId) : null;
            return Boolean((bl && bl.tier <= 3) || (tl && tl.tier <= 3));
        },
        progress: () => {
            const sh = gameData.shrine;
            const bl = sh?.bloodlineId !== null && typeof window.getBloodlineById === "function" ? window.getBloodlineById(sh.bloodlineId) : null;
            const tl = sh?.talentId !== null && typeof window.getTalentById === "function" ? window.getTalentById(sh.talentId) : null;
            const ok = Boolean((bl && bl.tier <= 3) || (tl && tl.tier <= 3));
            return {current: ok ? 1 : 0, target: 1};
        },
    },
    {
        id: "feat_delivery_1",
        category: "features",
        icon: "fa-scroll",
        title: "First Dispatch",
        desc: "Complete 1 sect delivery quest in person to an NPC.",
        check: () => (gameData.sectDeliveriesCompleted || 0) >= 1,
        progress: () => ({current: gameData.sectDeliveriesCompleted || 0, target: 1}),
    },
    {
        id: "feat_delivery_5",
        category: "features",
        icon: "fa-route",
        title: "Realm Courier",
        desc: "Deliver 5 sect courier quests in person to village or sect NPCs.",
        check: () => (gameData.sectDeliveriesCompleted || 0) >= 5,
        progress: () => ({current: gameData.sectDeliveriesCompleted || 0, target: 5}),
    },
    {
        id: "feat_delivery_15",
        category: "features",
        icon: "fa-compass",
        title: "Imperial Envoy",
        desc: "Deliver 15 sect courier quests in person across the realm.",
        check: () => (gameData.sectDeliveriesCompleted || 0) >= 15,
        progress: () => ({current: gameData.sectDeliveriesCompleted || 0, target: 15}),
    },
    {
        id: "feat_bs_10",
        category: "features",
        icon: "fa-hammer",
        title: "Anvil Veteran",
        desc: "Successfully forge 10 items at the blacksmith.",
        check: () => (gameData.blacksmithForges || 0) >= 10,
        progress: () => ({current: gameData.blacksmithForges || 0, target: 10}),
    },
    {
        id: "feat_bs_50",
        category: "features",
        icon: "fa-fire-burner",
        title: "Immortal Forgehand",
        desc: "Successfully forge 50 items at the blacksmith.",
        check: () => (gameData.blacksmithForges || 0) >= 50,
        progress: () => ({current: gameData.blacksmithForges || 0, target: 50}),
    },
    {
        id: "feat_bs_plus3",
        category: "features",
        icon: "fa-shield",
        title: "Tempered Steel",
        desc: "Own a forged weapon or relic refined to +3 or higher.",
        check: () => (gameData.inventory || []).some(it => Number(it?.forged?.level || 0) >= 3),
        progress: () => {
            const best = (gameData.inventory || []).reduce((m, it) => Math.max(m, Number(it?.forged?.level || 0)), 0)
            return {current: Math.min(3, best), target: 3}
        },
    },
    {
        id: "feat_bs_plus8",
        category: "features",
        icon: "fa-gem",
        title: "Heaven-Forged Relic",
        desc: "Own a forged weapon or relic refined to +8 or higher.",
        check: () => (gameData.inventory || []).some(it => Number(it?.forged?.level || 0) >= 8),
        progress: () => {
            const best = (gameData.inventory || []).reduce((m, it) => Math.max(m, Number(it?.forged?.level || 0)), 0)
            return {current: Math.min(8, best), target: 8}
        },
    },
    {
        id: "feat_apo_10",
        category: "features",
        icon: "fa-flask",
        title: "Steady Flame",
        desc: "Brew 10 pills or elixirs at the apothecary.",
        check: () => (gameData.apothecaryBrewsCount || 0) >= 10,
        progress: () => ({current: gameData.apothecaryBrewsCount || 0, target: 10}),
    },
    {
        id: "feat_apo_100",
        category: "features",
        icon: "fa-mortar-pestle",
        title: "Grand Pill Saint",
        desc: "Brew 100 pills or elixirs across your journeys.",
        check: () => (gameData.apothecaryBrewsCount || 0) >= 100,
        progress: () => ({current: gameData.apothecaryBrewsCount || 0, target: 100}),
    },
    {
        id: "feat_apo_recipes_15",
        category: "features",
        icon: "fa-book",
        title: "Botanical Archivist",
        desc: "Discover 15 unique elixir formulas in the apothecary.",
        check: () => (gameData.apothecaryHistory || []).length >= 15,
        progress: () => ({current: (gameData.apothecaryHistory || []).length, target: 15}),
    },
    {
        id: "feat_apo_recipes_30",
        category: "features",
        icon: "fa-scroll",
        title: "Myriad Formula Sage",
        desc: "Discover 30 unique elixir formulas in the apothecary.",
        check: () => (gameData.apothecaryHistory || []).length >= 30,
        progress: () => ({current: (gameData.apothecaryHistory || []).length, target: 30}),
    },
    {
        id: "feat_apo_sip_5",
        category: "features",
        icon: "fa-wine-bottle",
        title: "Elixir Connoisseur",
        desc: "Consume 5 brewed pills or elixirs.",
        check: () => Object.values(gameData.consumablesConsumed || {}).reduce((s, n) => s + (Number(n) || 0), 0) >= 5,
        progress: () => ({current: Object.values(gameData.consumablesConsumed || {}).reduce((s, n) => s + (Number(n) || 0), 0), target: 5}),
    },
    {
        id: "feat_brk_sales_20",
        category: "features",
        icon: "fa-hand-holding-dollar",
        title: "Caravan Supplier",
        desc: "Complete 20 sell orders at any broker.",
        check: () => (gameData.broker?.salesCompleted || 0) >= 20,
        progress: () => ({current: gameData.broker?.salesCompleted || 0, target: 20}),
    },
    {
        id: "feat_brk_barters_20",
        category: "features",
        icon: "fa-handshake",
        title: "Silver Tongue",
        desc: "Complete 20 barter trades at any broker.",
        check: () => (gameData.broker?.bartersCompleted || 0) >= 20,
        progress: () => ({current: gameData.broker?.bartersCompleted || 0, target: 20}),
    },
    {
        id: "feat_brk_crates_25",
        category: "features",
        icon: "fa-box",
        title: "Curio Gambler",
        desc: "Open 25 mystery crates at the broker.",
        check: () => (gameData.broker?.cratesOpened || 0) >= 25,
        progress: () => ({current: gameData.broker?.cratesOpened || 0, target: 25}),
    },
    {
        id: "feat_brk_crates_50",
        category: "features",
        icon: "fa-gift",
        title: "Blind Box Monarch",
        desc: "Open 50 mystery crates at the broker.",
        check: () => (gameData.broker?.cratesOpened || 0) >= 50,
        progress: () => ({current: gameData.broker?.cratesOpened || 0, target: 50}),
    },
    {
        id: "feat_brk_rank_high",
        category: "features",
        icon: "fa-award",
        title: "Broker Guild Elder",
        desc: "Reach 5,000 Broker Standing XP.",
        check: () => (gameData.broker?.standingXp || 0) >= 5000,
        progress: () => ({current: gameData.broker?.standingXp || 0, target: 5000}),
    },
    {
        id: "feat_shrine_reroll_1",
        category: "features",
        icon: "fa-shuffle",
        title: "Defying Fate",
        desc: "Use your per-life Shrine reroll on a Bloodline or Talent.",
        check: () => (gameData.shrineRerollsCount || 0) >= 1,
        progress: () => ({current: gameData.shrineRerollsCount || 0, target: 1}),
    },
    {
        id: "feat_shrine_bless_15",
        category: "features",
        icon: "fa-wind",
        title: "Ever-Burning Incense",
        desc: "Light 15 Shrine blessings with Medicinal Dust.",
        check: () => (gameData.shrineBlessingsCount || 0) >= 15,
        progress: () => ({current: gameData.shrineBlessingsCount || 0, target: 15}),
    },
    {
        id: "feat_shrine_tier1",
        category: "features",
        icon: "fa-sun",
        title: "Apex Lineage",
        desc: "Awaken a Tier 1 Bloodline or Talent at the Emberlands Shrine.",
        check: () => {
            const sh = gameData.shrine
            if (!sh) return false
            const bl = sh.bloodlineId !== null && typeof window.getBloodlineById === "function" ? window.getBloodlineById(sh.bloodlineId) : null
            const tl = sh.talentId !== null && typeof window.getTalentById === "function" ? window.getTalentById(sh.talentId) : null
            return Boolean((bl && bl.tier === 1) || (tl && tl.tier === 1))
        },
        progress: () => {
            const sh = gameData.shrine
            const bl = sh?.bloodlineId !== null && typeof window.getBloodlineById === "function" ? window.getBloodlineById(sh.bloodlineId) : null
            const tl = sh?.talentId !== null && typeof window.getTalentById === "function" ? window.getTalentById(sh.talentId) : null
            const ok = Boolean((bl && bl.tier === 1) || (tl && tl.tier === 1))
            return {current: ok ? 1 : 0, target: 1}
        },
    },
    {
        id: "feat_sect_join",
        category: "features",
        icon: "fa-torii-gate",
        title: "Sworn Disciple",
        desc: "Join any cultivation sect on the World map.",
        check: () => Boolean(gameData.currentSectId),
        progress: () => ({current: gameData.currentSectId ? 1 : 0, target: 1}),
    },
    {
        id: "feat_sect_quests_5",
        category: "features",
        icon: "fa-list-check",
        title: "Trusted Hand",
        desc: "Complete 5 sect quests.",
        check: () => Object.keys(gameData.completedQuestIds || {}).length >= 5,
        progress: () => ({current: Object.keys(gameData.completedQuestIds || {}).length, target: 5}),
    },
    {
        id: "feat_sect_quests_20",
        category: "features",
        icon: "fa-medal",
        title: "Pillar of the Sect",
        desc: "Complete 20 sect quests.",
        check: () => Object.keys(gameData.completedQuestIds || {}).length >= 20,
        progress: () => ({current: Object.keys(gameData.completedQuestIds || {}).length, target: 20}),
    },
    {
        id: "feat_pop_first_quest",
        category: "features",
        icon: "fa-handshake",
        title: "Helpful Neighbor",
        desc: "Complete your first villager quest.",
        check: () => (gameData.villagerQuestsCompleted || 0) >= 1,
        progress: () => ({current: gameData.villagerQuestsCompleted || 0, target: 1}),
    },
    {
        id: "feat_pop_quests_15",
        category: "features",
        icon: "fa-hands-helping",
        title: "Friend of the Commons",
        desc: "Complete 15 villager quests.",
        check: () => (gameData.villagerQuestsCompleted || 0) >= 15,
        progress: () => ({current: gameData.villagerQuestsCompleted || 0, target: 15}),
    },
    {
        id: "feat_pop_favor_75",
        category: "features",
        icon: "fa-gift",
        title: "Honored Guest",
        desc: "Reach 75% favorability with any villager.",
        check: () => (typeof window.getHighestVillagerFavor === "function" ? window.getHighestVillagerFavor() : 0) >= 75,
        progress: () => ({current: Math.floor(typeof window.getHighestVillagerFavor === "function" ? window.getHighestVillagerFavor() : 0), target: 75}),
    },
    {
        id: "feat_pop_favor_100",
        category: "features",
        icon: "fa-heart",
        title: "Sworn Companion",
        desc: "Reach 100% favorability with any villager.",
        check: () => (typeof window.getHighestVillagerFavor === "function" ? window.getHighestVillagerFavor() : 0) >= 100,
        progress: () => ({current: Math.floor(typeof window.getHighestVillagerFavor === "function" ? window.getHighestVillagerFavor() : 0), target: 100}),
    },
    {
        id: "feat_pop_city_50",
        category: "features",
        icon: "fa-city",
        title: "Beloved by the City",
        desc: "Reach 50% average popularity in any city.",
        check: () => (typeof window.getHighestCityPopularity === "function" ? window.getHighestCityPopularity() : 0) >= 50,
        progress: () => ({current: Math.floor(typeof window.getHighestCityPopularity === "function" ? window.getHighestCityPopularity() : 0), target: 50}),
    },
]

function getAchievementDesc(ach) {
    return typeof ach.desc === "function" ? ach.desc() : ach.desc
}

function setAchievementFilter(filter) {
    if (!["all", "realm", "wealth", "hunt", "features"].includes(filter)) return
    selectedAchievementFilter = filter
    renderAchievements()
}

function getVisibleMilestoneAchievements() {
    const forbiddenDone = hasForbiddenRealmsUnlocked()
    const unlockedSet = new Set(Array.isArray(gameData.achievements) ? gameData.achievements : [])
    return milestoneAchievements.filter(ach => !ach.requiresForbidden || forbiddenDone || unlockedSet.has(ach.id))
}

function checkAchievements() {
    if (!Array.isArray(gameData.achievements)) gameData.achievements = []
    let newlyUnlocked = false
    getVisibleMilestoneAchievements().forEach(ach => {
        if (!gameData.achievements.includes(ach.id)) {
            try {
                if (ach.check()) {
                    gameData.achievements.push(ach.id)
                    newlyUnlocked = true
                    addStoryEntry(`Achievement Unlocked: ${ach.title} - ${getAchievementDesc(ach)}`, true, "event")
                    showToast(`Achievement Unlocked: ${ach.title}`)
                }
            } catch (e) {
                // ignore
            }
        }
    })
    if (newlyUnlocked && document.getElementById("ascensionDialog")?.open) {
        updateRebirthPanel()
        saveGameData()
    }
}

function renderAchievements() {
    if (!Array.isArray(gameData.achievements)) gameData.achievements = []
    const grid = document.getElementById("achievementsGrid")
    const summary = document.getElementById("rebirthAchievementsSummary")
    const fill = document.getElementById("achievementsProgressFill")
    if (!grid) return

    const visibleAchievements = getVisibleMilestoneAchievements()
    const totalCount = visibleAchievements.length
    const unlockedCount = visibleAchievements.filter(ach => gameData.achievements.includes(ach.id)).length
    if (summary) {
        summary.textContent = `${format(unlockedCount)} / ${format(totalCount)}`
        summary.classList.toggle("all-complete", unlockedCount >= totalCount && totalCount > 0)
    }
    if (fill) {
        const pct = totalCount > 0 ? Math.min(100, Math.round((unlockedCount / totalCount) * 100)) : 0
        fill.style.width = `${pct}%`
    }

    document.querySelectorAll(".achievements-filter-btn").forEach(btn => {
        btn.classList.toggle("selected", btn.dataset.achFilter === selectedAchievementFilter)
    })

    const filtered = selectedAchievementFilter === "all"
        ? visibleAchievements
        : visibleAchievements.filter(ach => ach.category === selectedAchievementFilter)

    grid.replaceChildren()
    filtered.forEach(ach => {
        const unlocked = gameData.achievements.includes(ach.id)
        const card = document.createElement("article")
        card.className = `achievement-card${unlocked ? " unlocked" : " locked"}`

        const emblem = document.createElement("div")
        emblem.className = `achievement-emblem cat-${ach.category}`
        emblem.setAttribute("aria-hidden", "true")
        const icon = document.createElement("i")
        icon.className = `fa-solid ${unlocked ? ach.icon : "fa-lock"}`
        emblem.appendChild(icon)

        const body = document.createElement("div")
        body.className = "achievement-body"

        const top = document.createElement("div")
        top.className = "achievement-top"
        const title = document.createElement("h4")
        title.textContent = ach.title
        const mark = document.createElement("span")
        mark.className = `achievement-mark ${unlocked ? "done" : "locked"}`
        mark.setAttribute("aria-label", unlocked ? "Completed" : "Locked")
        mark.textContent = unlocked ? "✓" : "·"
        top.append(title, mark)

        const desc = document.createElement("p")
        desc.textContent = getAchievementDesc(ach)

        body.append(top, desc)

        if (!unlocked && typeof ach.progress === "function") {
            const {current, target} = ach.progress()
            const safeTarget = Math.max(1, target)
            const clampedCurrent = Math.max(0, Math.min(safeTarget, current))
            const progressWrap = document.createElement("div")
            progressWrap.className = "achievement-progress"
            const track = document.createElement("div")
            track.className = "achievement-progress-track"
            const bar = document.createElement("span")
            bar.className = "achievement-progress-fill"
            bar.style.width = `${Math.min(100, (clampedCurrent / safeTarget) * 100)}%`
            track.appendChild(bar)
            const label = document.createElement("span")
            label.className = "achievement-progress-label"
            label.textContent = `${format(Math.floor(clampedCurrent))} / ${format(safeTarget)}`
            progressWrap.append(track, label)
            body.appendChild(progressWrap)
        }

        card.append(emblem, body)
        grid.appendChild(card)
    })
}

let activeFoundationPartId = null
let foundationCloseListenerBound = false
let isFoundationDialogDragging = false
let lastFoundationRenderKey = ""
let lastFoundationDialogKey = ""

function resetFoundationDialogDrag(dialog) {
    if (!dialog) return
    dialog._dragOffset = {dx: 0, dy: 0}
    dialog._hasDragOffset = false
    dialog.style.transform = ""
    dialog.classList.remove("is-dragging")
}

function makeFoundationDialogDraggable(dialog, handle) {
    if (!dialog || !handle || handle.dataset.dragBound === "1") return
    handle.dataset.dragBound = "1"
    dialog._dragOffset = {dx: 0, dy: 0}
    dialog._hasDragOffset = false
    let dragState = null
    let rafId = null
    let pendingDx = 0
    let pendingDy = 0

    const flushTransform = () => {
        rafId = null
        dialog.style.transform = `translate3d(${pendingDx}px, ${pendingDy}px, 0)`
    }

    handle.addEventListener("pointerdown", event => {
        if (event.button !== 0 && event.pointerType === "mouse") return
        if (event.target.closest?.("button, a, input, select, textarea")) return
        // Read layout ONCE at drag start so pointermove stays strictly reflow-free on the GPU compositor.
        const zoom = currentUiZoom || 1
        const rect = dialog.getBoundingClientRect()
        const originOffset = dialog._dragOffset || {dx: 0, dy: 0}
        const baseLeft = rect.left / zoom - originOffset.dx
        const baseTop = rect.top / zoom - originOffset.dy
        const width = rect.width / zoom
        const height = rect.height / zoom
        const margin = 12
        const viewportWidth = window.innerWidth / zoom
        const viewportHeight = window.innerHeight / zoom
        dragState = {
            pointerId: event.pointerId,
            zoom,
            startX: event.clientX / zoom,
            startY: event.clientY / zoom,
            originDx: originOffset.dx,
            originDy: originOffset.dy,
            minDx: margin - baseLeft,
            maxDx: Math.max(margin - baseLeft, viewportWidth - width - margin - baseLeft),
            minDy: margin - baseTop,
            maxDy: Math.max(margin - baseTop, viewportHeight - height - margin - baseTop),
        }
        pendingDx = originOffset.dx
        pendingDy = originOffset.dy
        dialog.classList.add("is-dragging")
        isFoundationDialogDragging = true
        document.body.classList.add("foundation-dragging")
        handle.setPointerCapture?.(event.pointerId)
        event.preventDefault()
    })

    handle.addEventListener("pointermove", event => {
        if (!dragState || event.pointerId !== dragState.pointerId) return
        const {zoom, startX, startY, originDx, originDy, minDx, maxDx, minDy, maxDy} = dragState
        const rawDx = originDx + (event.clientX / zoom - startX)
        const rawDy = originDy + (event.clientY / zoom - startY)
        pendingDx = Math.max(minDx, Math.min(rawDx, maxDx))
        pendingDy = Math.max(minDy, Math.min(rawDy, maxDy))
        dialog._dragOffset = {dx: pendingDx, dy: pendingDy}
        dialog._hasDragOffset = pendingDx !== 0 || pendingDy !== 0
        if (!rafId) {
            rafId = window.requestAnimationFrame(flushTransform)
        }
    })

    const endDrag = event => {
        if (!dragState || (event.pointerId !== undefined && event.pointerId !== dragState.pointerId)) return
        if (rafId) {
            window.cancelAnimationFrame(rafId)
            rafId = null
            dialog.style.transform = `translate3d(${pendingDx}px, ${pendingDy}px, 0)`
        }
        dragState = null
        dialog.classList.remove("is-dragging")
        isFoundationDialogDragging = false
        document.body.classList.remove("foundation-dragging")
    }
    handle.addEventListener("pointerup", endDrag)
    handle.addEventListener("pointercancel", endDrag)
}

function configureFoundationDraggableDialogs() {
    const partDialog = document.getElementById("foundationPartDialog")
    const partHandle = partDialog?.querySelector(".foundation-dialog-head")
    makeFoundationDialogDraggable(partDialog, partHandle)

    const detailsDialog = document.getElementById("foundationDetailsDialog")
    const detailsHandle = document.getElementById("foundationDetailsTitle")
    makeFoundationDialogDraggable(detailsDialog, detailsHandle)
}

function setFoundationSelectedPart(partId) {
    const wrap = document.getElementById("foundationDiagramWrap")
    if (!wrap) return
    if (partId) {
        wrap.setAttribute("data-selected", partId)
    } else {
        wrap.removeAttribute("data-selected")
    }
}

let activeFoundationPath = "tampering"
let selectedFoundationPartId = null
let foundationStageInteractionsReady = false
let foundationDiagramResizeObserver = null

const FOUNDATION_SPIRIT_QI_SVG = '<svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" class="spirit-qi-icon" aria-hidden="true"><circle cx="12" cy="13.2" r="8.2" fill="#1e9c63" opacity="0.25"/><path d="M12 2.4 C15.2 6.8 18.8 9.9 18.8 14.3 A6.8 6.8 0 0 1 5.2 14.3 C5.2 9.9 8.8 6.8 12 2.4 Z" fill="#082e1f" stroke="#8df2b8" stroke-width="1.35" stroke-linejoin="round"/><path d="M12 4.3 C14.6 7.9 17.4 10.6 17.4 14.2 A5.4 5.4 0 0 1 6.6 14.2 C6.6 10.6 9.4 7.9 12 4.3 Z" fill="#1da86e"/><path d="M7.5 14.7 A4.6 4.6 0 0 0 16.5 14.7 C16.3 13 15.3 11.9 14.3 11.3 C14.8 13.8 12.6 16.6 9.5 16.2 C8.5 16.1 7.9 15.5 7.5 14.7 Z" fill="#4de69b" opacity="0.92"/><path d="M11.7 17.9 C14.3 17.5 15.3 15.1 13.9 13.1 C12.9 11.7 11.2 11.4 11.1 9.6 C11 8.6 11.7 7.8 12.5 7.3" fill="none" stroke="#e4fff0" stroke-width="1.15" stroke-linecap="round" opacity="0.95"/><ellipse cx="9.6" cy="12.4" rx="1.1" ry="2.1" transform="rotate(24 9.6 12.4)" fill="#f2fff8" opacity="0.88"/><circle cx="13.9" cy="10.7" r="0.72" fill="#e8fff2" opacity="0.94"/><polygon points="12,1.1 13,2.7 12,4.1 11,2.7" fill="#d9ffd6" opacity="0.9"/></svg>'
const FOUNDATION_BLOOD_QI_SVG = '<svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" class="blood-qi-icon" aria-hidden="true"><path d="M12 1.8 C12 1.8 4.4 9.7 4.4 15 A7.6 7.6 0 0 0 19.6 15 C19.6 9.7 12 1.8 12 1.8 Z" fill="#9c1426" opacity="0.28"/><path d="M12 2.9 C12 2.9 5.5 10 5.5 14.9 A6.5 6.5 0 0 0 18.5 14.9 C18.5 10 12 2.9 12 2.9 Z" fill="#3d0710" stroke="#f0897a" stroke-width="1.35" stroke-linejoin="round"/><path d="M12 4.7 C12 4.7 6.8 10.6 6.8 14.8 A5.2 5.2 0 0 0 17.2 14.8 C17.2 10.6 12 4.7 12 4.7 Z" fill="#b8172c"/><path d="M7.6 15.2 A4.4 4.4 0 0 0 16.4 15.2 C16.4 13.7 15.6 12.6 14.6 12.1 C14.9 14.7 12.4 17.2 9.4 16.8 C8.5 16.6 7.9 16 7.6 15.2 Z" fill="#e62d42" opacity="0.92"/><path d="M11.6 18.4 C14.1 18.2 15.3 15.8 14.1 13.7 C13.2 12.2 11.4 12.1 11.2 10.3 C11.1 9.5 11.6 8.6 12.2 8.1" fill="none" stroke="#ffd2bf" stroke-width="1.15" stroke-linecap="round" opacity="0.92"/><ellipse cx="9.6" cy="12.7" rx="1.15" ry="2.2" transform="rotate(24 9.6 12.7)" fill="#fff0ec" opacity="0.86"/><circle cx="13.7" cy="11.2" r="0.72" fill="#ffe6d6" opacity="0.92"/><polygon points="12,1.2 12.9,2.8 12,4.1 11.1,2.8" fill="#f7ca90" opacity="0.86"/></svg>'

function syncFoundationDiagramSize() {
    const slot = document.querySelector(".foundation-diagram-slot")
    const wrap = document.getElementById("foundationDiagramWrap")
    if (!slot || !wrap) return
    const rect = slot.getBoundingClientRect()
    const w = Math.floor(rect.width)
    const h = Math.floor(rect.height)
    if (w <= 0 || h <= 0) return
    const aspect = 16 / 9
    let targetW = w
    let targetH = Math.floor(w / aspect)
    if (targetH > h) {
        targetH = h
        targetW = Math.floor(h * aspect)
    }
    wrap.style.width = `${Math.max(180, targetW)}px`
    wrap.style.height = `${Math.max(101, targetH)}px`
}

function initFoundationStageInteractions() {
    if (foundationStageInteractionsReady) return
    const stageMain = document.querySelector(".foundation-stage-main")
    const slot = document.querySelector(".foundation-diagram-slot")
    if (!stageMain || !slot) return
    foundationStageInteractionsReady = true

    stageMain.addEventListener("click", (ev) => {
        if (ev.target.closest(".foundation-label, .foundation-hud-v2, button")) return
        if (selectedFoundationPartId !== null) {
            selectFoundationPart(null)
        }
    })

    if (typeof ResizeObserver === "function") {
        foundationDiagramResizeObserver = new ResizeObserver(() => {
            syncFoundationDiagramSize()
        })
        foundationDiagramResizeObserver.observe(slot)
    } else {
        window.addEventListener("resize", syncFoundationDiagramSize)
    }
}

function getFoundationInfoDescription() {
    const prog = getFoundationMasteryProgress()
    return `Body Tampering: ${prog.tamperingTiers}/${prog.maxTampering} · Body Refinement: ${prog.refinementTiers}/${prog.maxRefinement} · Total: ${prog.totalTiers}/${prog.maxTotal}. `
        + `Body Tampering (Skin, Flesh, Bones, Sinew, Organs) is always unlocked. Body Refinement (Mind, Meridians, Heart, Dantian, Marrow) unlocks upon Breakseal Ascension (Age 85+). Reach Tier 3/6/9/12/15 across all 5 parts in a path to activate Cultivation Resonance.`
}

function showFoundationInfo(button) {
    showEffectInfo("Foundation", getFoundationInfoDescription(), button)
}

function refreshOpenFoundationInfo() {
    const dialog = document.getElementById("effectInfoDialog")
    const titleEl = document.getElementById("effectInfoDialogTitle")
    const descEl = document.getElementById("effectInfoDialogDescription")
    if (dialog?.open && titleEl?.textContent === "Foundation" && descEl) {
        descEl.textContent = getFoundationInfoDescription()
    }
}

function setFoundationPath(path, triggerBtn = null) {
    if (path !== "tampering" && path !== "refinement") return
    if (path === "refinement" && !isFoundationRefinementUnlocked()) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        const anchor = triggerBtn || document.getElementById("foundationPathRefinementBtn")
        showEffectInfo("Body Refinement", "Need Breakseal Ascension (Age 85+) to unlock Body Refinement.", anchor)
        return
    }
    activeFoundationPath = path
    selectedFoundationPartId = null
    setFoundationSelectedPart(null)
    lastFoundationRenderKey = ""
    renderFoundation()
}

function selectFoundationPart(partId) {
    if (!partId || partId === selectedFoundationPartId) {
        selectedFoundationPartId = null
        setFoundationSelectedPart(null)
        lastFoundationRenderKey = ""
        renderFoundation()
        return
    }
    const part = foundationPartData.find(p => p.id === partId)
    if (!part) return
    if (part.path === "refinement" && !isFoundationRefinementUnlocked()) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        const anchor = document.getElementById("foundationPathRefinementBtn")
        showEffectInfo("Body Refinement", "Need Breakseal Ascension (Age 85+) to unlock Body Refinement.", anchor)
        return
    }
    activeFoundationPath = part.path
    selectedFoundationPartId = partId
    setFoundationSelectedPart(partId)
    lastFoundationRenderKey = ""
    renderFoundation()
}

window.showFoundationInfo = showFoundationInfo
window.setFoundationPath = setFoundationPath
window.selectFoundationPart = selectFoundationPart

function getFoundationPartEffectLines(partId, tierOverrides = null) {
    const f = getFoundationEffects(tierOverrides)
    const refLocked = !f.refinementUnlocked
    const suffix = refLocked ? " (at Breakseal)" : ""
    const fmtDemonic = v => (v >= 1000 ? format(v) : v.toFixed(3).replace(/\.?0+$/, ""))
    switch (partId) {
        case "skin":
            return [
                {label: "Strength", value: `+${format(f.skinStrength)}`},
                {label: "XP multiplier", value: `+${format(Math.round(f.skinPractice * 100))}%`},
            ]
        case "flesh":
            return [
                {label: "Strength", value: `+${format(f.fleshStrength)}`},
                {label: "HP Regen / 150d", value: `+${Math.min(25, f.fleshHpRegen * 0.2).toFixed(1)}%`},
            ]
        case "bone": {
            const jobPct = f.boneJobBonus * 100
            return [
                {label: "Vitality", value: `+${format(f.boneVitality)}`},
                {label: "Strength", value: `+${format(f.boneStrength)}`},
                {label: "Job XP & Income", value: `+${jobPct >= 1000 ? format(jobPct) : jobPct.toFixed(1)}%`},
            ]
        }
        case "sinew":
            return [
                {label: "Dodge", value: `+${(f.sinewDodge * 100).toFixed(1)}%`},
                {label: "Dmg Mitigation", value: `+${(f.sinewMitigation * 100).toFixed(1)}%`},
            ]
        case "organs":
            return [
                {label: "Vitality", value: `+${format(Math.round(f.organsVitalityPct * 100))}%`},
                {label: "Max Age", value: `+${format(Math.round(f.organsLifespanPct * 100))}%`},
            ]
        case "crown":
            return [
                {label: "Epiphany", value: `+${format(Math.round(f.crownEpiphany * 100))}%${suffix}`},
                {label: "XP multiplier", value: `+${format(Math.round(f.crownSkillXp * 100))}%${suffix}`},
            ]
        case "meridians":
            return [
                {label: "XP multiplier", value: `+${format(Math.round(f.meridiansSkillXp * 100))}%${suffix}`},
                {label: "Total Qi mult", value: `+${format(Math.round(f.meridiansQiMult * 100))}%${suffix}`},
            ]
        case "heart":
            return [
                {label: "Max Health", value: `+${format(Math.round(f.heartMaxHpPct * 100))}%${suffix}`},
                {label: "Lifesteal", value: `+${(f.heartLifesteal * 100).toFixed(1)}%${suffix}`},
                {label: "Qi Guard (Mit.)", value: `+${(f.heartMitigation * 100).toFixed(1)}%${suffix}`},
            ]
        case "dantian":
            return [
                {label: "XP multiplier", value: `+${format(Math.round(f.dantianPractice * 100))}%${suffix}`},
                {label: "Base Qi/day", value: `+${format(Math.round(f.dantianQiPerDay))}${suffix}`},
                {label: "Epiphany", value: `+${format(Math.round(f.dantianEpiphany * 100))}%${suffix}`},
                {label: "Demonic Qi/day", value: `+${fmtDemonic(f.dantianDemonicQiPerDay)}${suffix}`},
            ]
        case "marrow":
            return [
                {label: "Strength mult", value: `+${format(Math.round(f.marrowStrPct * 100))}%${suffix}`},
                {label: "Vitality mult", value: `+${format(Math.round(f.marrowVitPct * 100))}%${suffix}`},
                {label: "Max Age", value: `+${format(Math.round(f.marrowLifespanPct * 100))}%${suffix}`},
                {label: "Dmg Mitigation", value: `+${(f.marrowMitigation * 100).toFixed(1)}%${suffix}`},
            ]
        default:
            return []
    }
}

function renderFoundationInspectSidebar() {
    const refUnlocked = isFoundationRefinementUnlocked()
    const pathParts = foundationPartData.filter(p => p.path === activeFoundationPath)
    const isRefinementPath = activeFoundationPath === "refinement"

    // Part quick-select chips (show tier color clearly even when nothing is selected)
    const chipsHost = document.getElementById("foundationPartChips")
    if (chipsHost) {
        chipsHost.replaceChildren()
        pathParts.forEach(p => {
            const t = gameData.foundation?.[p.id] || 0
            const ts = getFoundationTierStyle(t)
            const isSelected = p.id === selectedFoundationPartId
            const btn = document.createElement("button")
            btn.type = "button"
            btn.className = `foundation-part-chip${isSelected ? " is-active" : ""}`
            btn.style.borderColor = isSelected ? ts.color : (t > 0 ? ts.color : "")
            btn.innerHTML = `<span>${p.name}</span><b style="color:${ts.color}">${t}</b>`
            btn.onclick = () => selectFoundationPart(p.id)
            chipsHost.appendChild(btn)
        })
    }

    const pathTagEl = document.getElementById("foundationInspectPathTag")
    const titleEl = document.getElementById("foundationInspectTitle")
    const subEl = document.getElementById("foundationInspectSubtitle")
    const tierBadge = document.getElementById("foundationInspectTierBadge")
    const descEl = document.getElementById("foundationInspectDesc")
    const masteryWrap = document.getElementById("foundationMasteryWrap")
    const compareBox = document.getElementById("foundationCompareBox")
    const resBox = document.getElementById("foundationResonanceBox")
    const warnEl = document.getElementById("foundationInspectWarning")
    const upgradeBtn = document.getElementById("foundationInspectUpgradeBtn")

    const part = selectedFoundationPartId ? pathParts.find(p => p.id === selectedFoundationPartId) : null

    // Resonance summary (shown in both overview and selected views)
    if (resBox) {
        const res = getFoundationResonance()
        if (!isRefinementPath) {
            const bonusPct = Math.round(res.tamperingStatPct * 100)
            const nextTarget = res.nextTamperingMilestone
            resBox.innerHTML = `<div class="foundation-res-title">Tampering Resonance · Rank ${res.tamperingRank}</div>`
                + `<div class="foundation-res-desc">Active: <b>+${bonusPct}%</b> STR &amp; VIT${nextTarget ? ` · Next milestone: All 5 parts at Tier ${nextTarget} (min: ${res.minTampering})` : " · All milestones awakened!"}</div>`
        } else {
            const bonusPct = Math.round(res.refinementStatPct * 100)
            const nextTarget = res.nextRefinementMilestone
            resBox.innerHTML = `<div class="foundation-res-title">Refinement Resonance · Rank ${res.refinementRank}</div>`
                + `<div class="foundation-res-desc">${refUnlocked ? `Active: <b>+${bonusPct}%</b> Qi/d, STR &amp; VIT` : "Complete Breakseal Ascension to awaken spiritual resonance."}${nextTarget ? ` · Next: All 5 at Tier ${nextTarget} (min: ${res.minRefinement})` : ""}</div>`
        }
    }

    if (!part) {
        const totalPathTiers = pathParts.reduce((sum, p) => sum + (gameData.foundation?.[p.id] || 0), 0)
        const maxPathTiers = pathParts.length * maxFoundationTier
        const upgradedParts = pathParts.filter(p => (gameData.foundation?.[p.id] || 0) > 0).length
        if (pathTagEl) pathTagEl.textContent = isRefinementPath ? "Body Refinement" : "Body Tampering"
        if (titleEl) titleEl.textContent = isRefinementPath ? "Inner Vessel" : "Mortal Vessel"
        if (subEl) subEl.textContent = `${upgradedParts}/${pathParts.length} Parts Tempered`
        if (tierBadge) {
            tierBadge.textContent = `${totalPathTiers}/${maxPathTiers}`
            tierBadge.style.color = "#f0dfb1"
            tierBadge.style.borderColor = "rgba(215, 183, 106, 0.52)"
        }
        if (descEl) descEl.textContent = "All vessel part colors are visible on the diagram. Click any part on the diagram or above to inspect and upgrade it."
        if (masteryWrap) masteryWrap.classList.add("hidden")
        if (compareBox) compareBox.classList.add("hidden")
        if (warnEl) warnEl.classList.add("hidden")
        if (upgradeBtn) upgradeBtn.classList.add("hidden")
        return
    }

    const isRefinement = part.path === "refinement"
    const pathLocked = isRefinement && !refUnlocked
    const currentTier = gameData.foundation?.[part.id] || 0
    const tierStyle = getFoundationTierStyle(currentTier)
    const isMax = currentTier >= maxFoundationTier
    const {nextTier, qiCost, demonicQiCost} = getFoundationUpgradeCost(currentTier, part.id)
    const canAffordQi = gameData.qi >= qiCost
    const canAffordDemonic = gameData.evil >= demonicQiCost

    if (pathTagEl) pathTagEl.textContent = isRefinement ? "Body Refinement" : "Body Tampering"
    if (titleEl) titleEl.textContent = part.name
    if (subEl) subEl.textContent = part.subtitle || ""
    if (tierBadge) {
        tierBadge.textContent = `${tierStyle.name} · ${currentTier}/${maxFoundationTier}`
        tierBadge.style.color = tierStyle.color
        tierBadge.style.borderColor = tierStyle.color
    }
    if (descEl) descEl.textContent = part.description

    if (masteryWrap) masteryWrap.classList.remove("hidden")
    if (compareBox) compareBox.classList.remove("hidden")

    const pct = Math.round((currentTier / maxFoundationTier) * 100)
    const pctEl = document.getElementById("foundationInspectMasteryPct")
    if (pctEl) pctEl.textContent = `${pct}%`
    const fillEl = document.getElementById("foundationInspectMasteryFill")
    if (fillEl) {
        fillEl.style.width = `${pct}%`
        fillEl.style.background = tierStyle.color
    }

    // Current vs Next Tier comparison rows
    const curLines = getFoundationPartEffectLines(part.id)
    const nextOverrides = {...(gameData.foundation || {}), [part.id]: Math.min(maxFoundationTier, currentTier + 1)}
    const nextLines = isMax ? curLines : getFoundationPartEffectLines(part.id, nextOverrides)
    const compareHost = document.getElementById("foundationInspectCompareRows")
    if (compareHost) {
        compareHost.replaceChildren()
        curLines.forEach((line, idx) => {
            const nextVal = nextLines[idx]?.value || line.value
            const row = document.createElement("div")
            row.className = "foundation-compare-row"
            row.innerHTML = `<span>${line.label}</span><b>${line.value}</b><strong class="${isMax ? "" : "is-upgrade"}">${isMax ? "MAX" : nextVal}</strong>`
            compareHost.appendChild(row)
        })
    }

    if (warnEl) {
        warnEl.classList.toggle("hidden", !pathLocked)
        if (pathLocked) warnEl.textContent = "Preview mode: Body Refinement effects activate after Breakseal Ascension."
    }

    if (upgradeBtn) {
        upgradeBtn.classList.remove("hidden")
        if (pathLocked) {
            upgradeBtn.textContent = "Breakseal Ascension Required"
            upgradeBtn.disabled = true
        } else if (isMax) {
            upgradeBtn.textContent = "Maxed (15/15)"
            upgradeBtn.disabled = true
        } else {
            const verb = isRefinement ? "Refine" : "Temper"
            const costHtml = `<span class="foundation-btn-cost">${format(qiCost)} ${FOUNDATION_SPIRIT_QI_SVG} Qi${demonicQiCost > 0 ? ` + ${demonicQiCost} ${FOUNDATION_BLOOD_QI_SVG} Qi` : ""}</span>`
            upgradeBtn.innerHTML = `<span>${verb} to Tier ${nextTier}:</span> ${costHtml}`
            upgradeBtn.disabled = !canAffordQi || !canAffordDemonic
        }
        upgradeBtn.onclick = () => upgradeFoundationPart(part.id)
    }
}

function renderFoundation() {
    initFoundationStageInteractions()
    const rarity = getFoundationRarity()
    const rarityRank = Math.max(0, Math.min(6, rarity.rank ?? 0))
    const refUnlocked = isFoundationRefinementUnlocked()
    if (activeFoundationPath === "refinement" && !refUnlocked) {
        activeFoundationPath = "tampering"
        selectedFoundationPartId = null
    }
    const f = gameData.foundation || {}
    const tiersKey = foundationPartData.map(p => f[p.id] || 0).join(",")
    const affordKey = `${Math.floor(gameData.qi || 0)}|${Math.floor(gameData.evil || 0)}`
    const selKey = selectedFoundationPartId || "none"
    const renderKey = `${rarityRank}|${refUnlocked ? 1 : 0}|${activeFoundationPath}|${selKey}|${tiersKey}|${affordKey}`
    if (renderKey === lastFoundationRenderKey) return
    lastFoundationRenderKey = renderKey

    const wrap = document.getElementById("foundationDiagramWrap")
    if (wrap) {
        wrap.setAttribute("data-path", activeFoundationPath)
        if (selectedFoundationPartId) {
            wrap.setAttribute("data-selected", selectedFoundationPartId)
        } else {
            wrap.removeAttribute("data-selected")
        }
    }
    syncFoundationDiagramSize()
    const svg = document.getElementById("foundationSvg")
    if (svg) svg.setAttribute("data-rarity", String(rarityRank))

    const tampBtn = document.getElementById("foundationPathTamperingBtn")
    const refBtn = document.getElementById("foundationPathRefinementBtn")
    if (tampBtn) {
        tampBtn.classList.toggle("is-active", activeFoundationPath === "tampering")
        tampBtn.setAttribute("aria-selected", activeFoundationPath === "tampering" ? "true" : "false")
    }
    if (refBtn) {
        refBtn.classList.toggle("is-active", activeFoundationPath === "refinement")
        refBtn.setAttribute("aria-selected", activeFoundationPath === "refinement" ? "true" : "false")
        refBtn.setAttribute("aria-disabled", refUnlocked ? "false" : "true")
        refBtn.classList.toggle("is-locked", !refUnlocked)
    }

    const badge = document.getElementById("foundationRarityBadge")
    if (badge) {
        badge.textContent = `${rarity.name} · ${rarity.multiplier}x`
        badge.style.color = "#f0dfb1"
        badge.style.borderColor = "rgba(215, 183, 106, 0.52)"
    }
    refreshOpenFoundationInfo()

    foundationPartData.forEach(part => {
        const tier = f[part.id] || 0
        const tierStyle = getFoundationTierStyle(tier)
        const capId = part.id.charAt(0).toUpperCase() + part.id.slice(1)
        const layer = document.getElementById(`foundationLayer${capId}`)
        if (layer) layer.style.color = tierStyle.color
        if (part.id === "dantian") {
            const innerStop = document.getElementById("dantianGlowInner")
            const midStop = document.getElementById("dantianGlowMid")
            const outerStop = document.getElementById("dantianGlowOuter")
            const coreOrb = document.getElementById("dantianCoreOrb")
            if (innerStop) innerStop.setAttribute("stop-color", tierStyle.color)
            if (midStop) midStop.setAttribute("stop-color", tierStyle.color)
            if (outerStop) outerStop.setAttribute("stop-color", tierStyle.color)
            if (coreOrb) coreOrb.setAttribute("fill", tierStyle.color)
        }
        const line = document.getElementById(`foundationLine${capId}`)
        if (line) line.setAttribute("stroke", tierStyle.color)
        const dot = document.getElementById(`foundationDot${capId}`)
        if (dot) dot.setAttribute("fill", tierStyle.color)
        const labelBtn = document.getElementById(`foundationLabel${capId}`)
        if (labelBtn) {
            labelBtn.style.color = tierStyle.color
            labelBtn.style.borderColor = tierStyle.color
            labelBtn.classList.toggle("is-active", part.id === selectedFoundationPartId)
            const tierSpan = labelBtn.querySelector(".foundation-label-tier")
            if (tierSpan) tierSpan.textContent = `${tier}/${maxFoundationTier}`
        }
    })

    renderFoundationInspectSidebar()
}

function populateFoundationDialog(partId) {
    const part = foundationPartData.find(candidate => candidate.id === partId)
    if (!part) return
    const rarity = getFoundationRarity()
    const currentTier = gameData.foundation?.[partId] || 0
    const tierStyle = getFoundationTierStyle(currentTier)
    const isMax = currentTier >= maxFoundationTier
    const {nextTier, qiCost, demonicQiCost} = getFoundationUpgradeCost(currentTier, partId)
    const canAffordQi = gameData.qi >= qiCost
    const canAffordDemonic = gameData.evil >= demonicQiCost
    const breaksealUnlocked = isBreaksealUnlocked()
    const dialogKey = `${partId}|${rarity.rank ?? 0}|${currentTier}|${canAffordQi ? 1 : 0}|${canAffordDemonic ? 1 : 0}|${breaksealUnlocked ? 1 : 0}`
    if (dialogKey === lastFoundationDialogKey) return
    lastFoundationDialogKey = dialogKey

    document.getElementById("foundationPartTitle").textContent = part.name
    const rarityEl = document.getElementById("foundationPartRarity")
    rarityEl.textContent = `${rarity.name} · ${rarity.multiplier}x`
    rarityEl.style.color = "#f0dfb1"
    rarityEl.style.borderColor = "rgba(215, 183, 106, 0.52)"
    document.getElementById("foundationPartDesc").textContent = part.description
    const tierEl = document.getElementById("foundationPartTier")
    tierEl.textContent = `Tier ${currentTier} / ${maxFoundationTier} · ${tierStyle.name}`
    tierEl.style.color = tierStyle.color

    const effectLines = getFoundationPartEffectLines(partId)
    const costText = isMax
        ? "Max tier reached."
        : `Upgrade to ${nextTier}: ${format(qiCost)} Qi${demonicQiCost > 0 ? ` + ${demonicQiCost} Demonic Qi` : ""} (reduces current Qi)`
    const showWarning = partId === "dantian" && !isBreaksealUnlocked()
    const warningText = "Warning: Demonic Qi/day is postponed until Breakseal Rebirth is completed."

    const setBloodQiFormatted = (el, text) => {
        if (!el) return
        const hasBlood = typeof window.createBloodQiLabelElement === "function" && text.includes("Demonic Qi")
        const hasSpirit = typeof window.createSpiritQiLabelElement === "function" && /\bQi\b/.test(text)
        if (!hasBlood && !hasSpirit) {
            el.textContent = text
            return
        }
        el.replaceChildren()
        const parts = text.split("Demonic Qi")
        parts.forEach((part, idx) => {
            if (part) {
                if (typeof window.createSpiritQiLabelElement === "function" && /\bQi\b/.test(part)) {
                    part.split(/(\bQi\b)/).forEach(sub => {
                        if (sub === "Qi") el.appendChild(window.createSpiritQiLabelElement())
                        else if (sub) el.appendChild(document.createTextNode(sub))
                    })
                } else {
                    el.appendChild(document.createTextNode(part))
                }
            }
            if (idx < parts.length - 1) el.appendChild(window.createBloodQiLabelElement())
        })
    }

    const fillList = (el) => {
        if (!el) return
        el.replaceChildren()
        effectLines.forEach(({label, value}) => {
            const li = document.createElement("li")
            const labelSpan = document.createElement("span")
            labelSpan.className = "foundation-effect-label"
            setBloodQiFormatted(labelSpan, label)
            const valueSpan = document.createElement("span")
            valueSpan.className = "foundation-effect-value"
            valueSpan.textContent = value
            li.append(labelSpan, valueSpan)
            el.appendChild(li)
        })
    }
    fillList(document.getElementById("foundationPartEffects"))
    fillList(document.getElementById("foundationDetailsEffects"))

    const partCostEl = document.getElementById("foundationPartCost")
    setBloodQiFormatted(partCostEl, costText)
    const detailsCostEl = document.getElementById("foundationDetailsCost")
    setBloodQiFormatted(detailsCostEl, costText)

    const partWarnEl = document.getElementById("foundationPartWarning")
    if (partWarnEl) {
        setBloodQiFormatted(partWarnEl, warningText)
        partWarnEl.classList.toggle("hidden", !showWarning)
    }
    const detailsWarnEl = document.getElementById("foundationDetailsWarning")
    if (detailsWarnEl) {
        setBloodQiFormatted(detailsWarnEl, warningText)
        detailsWarnEl.classList.toggle("hidden", !showWarning)
    }

    const upgradeBtn = document.getElementById("foundationUpgradeButton")
    if (upgradeBtn) {
        upgradeBtn.textContent = isMax ? "Maxed" : `Upgrade (${nextTier})`
        upgradeBtn.disabled = isMax || !canAffordQi || !canAffordDemonic
        upgradeBtn.onclick = () => upgradeFoundationPart(partId)
    }
    const detailsBtn = document.getElementById("foundationDetailsButton")
    if (detailsBtn) {
        detailsBtn.onclick = () => toggleFoundationDetails(detailsBtn, part.name)
    }
}

function openFoundationPart(partId, button, forceOpen = false) {
    const partDialog = document.getElementById("foundationPartDialog")
    if (!partDialog) return
    if (forceOpen && partDialog.open && activeFoundationPartId === partId) {
        return
    }
    const detailsDialog = document.getElementById("foundationDetailsDialog")
    if (detailsDialog?.open) detailsDialog.close()
    if (!foundationCloseListenerBound) {
        partDialog.addEventListener("close", () => {
            if (detailsDialog?.open) detailsDialog.close()
            resetFoundationDialogDrag(partDialog)
            resetFoundationDialogDrag(detailsDialog)
            activeFoundationPartId = null
            setFoundationSelectedPart(null)
        })
        foundationCloseListenerBound = true
    }
    activeFoundationPartId = partId
    populateFoundationDialog(partId)
    const part = foundationPartData.find(candidate => candidate.id === partId)
    const isTopPart = partId === "skin" || partId === "bone"
    const sideSuffix = part?.side === "left" ? "left" : "right"
    const preferredSide = `${isTopPart ? "above" : "below"}-${sideSuffix}`
    toggleAnchoredInfo(button, partDialog, preferredSide)
    if (partDialog.open) {
        activeFoundationPartId = partId
        setFoundationSelectedPart(partId)
    } else {
        activeFoundationPartId = null
        setFoundationSelectedPart(null)
    }
}

function toggleFoundationDetails(button, partName) {
    const dialog = document.getElementById("foundationDetailsDialog")
    if (!dialog) return
    if (dialog.open) {
        dialog.close()
        return
    }
    const title = document.getElementById("foundationDetailsTitle")
    if (title) title.textContent = `${partName} · Effects & Costs`
    const zoom = currentUiZoom || 1
    dialog.style.right = "auto"
    dialog.style.bottom = "auto"
    dialog.style.left = "12px"
    dialog.style.top = "12px"
    resetFoundationDialogDrag(dialog)
    dialog.show()
    const triggerRect = button.getBoundingClientRect()
    const dialogRect = dialog.getBoundingClientRect()
    const dialogWidth = dialogRect.width / zoom
    const dialogHeight = dialogRect.height / zoom
    const viewportWidth = window.innerWidth / zoom
    const viewportHeight = window.innerHeight / zoom
    const margin = 12
    let left = triggerRect.right / zoom + 8
    if (left + dialogWidth > viewportWidth - margin) {
        const partDialogRect = document.getElementById("foundationPartDialog")?.getBoundingClientRect()
        const leftAnchor = partDialogRect ? partDialogRect.left / zoom - dialogWidth - 8 : triggerRect.left / zoom - dialogWidth - 8
        left = leftAnchor >= margin ? leftAnchor : viewportWidth - dialogWidth - margin
    }
    left = Math.max(margin, Math.min(left, viewportWidth - dialogWidth - margin))
    const top = Math.max(margin, Math.min(triggerRect.top / zoom - dialogHeight / 2, viewportHeight - dialogHeight - margin))
    dialog.style.left = `${left}px`
    dialog.style.top = `${top}px`
    button.setAttribute("aria-expanded", "true")
    const onOutside = event => {
        if (event.target === button || button.contains?.(event.target)) return
        if (event.target.closest?.("#foundationPartDialog")) return
        if (!dialog.contains(event.target)) dialog.close()
    }
    dialog.addEventListener("close", () => {
        resetFoundationDialogDrag(dialog)
        button.setAttribute("aria-expanded", "false")
        document.removeEventListener("pointerdown", onOutside)
    }, {once: true})
    document.addEventListener("pointerdown", onOutside)
}

function upgradeFoundationPart(partId) {
    const part = foundationPartData.find(candidate => candidate.id === partId)
    if (!part) return
    if (part.path === "refinement" && !isFoundationRefinementUnlocked()) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        showToast("Complete Breakseal Ascension to unlock Body Refinement.", true)
        return
    }
    if (!gameData.foundation || typeof gameData.foundation !== "object") {
        gameData.foundation = {}
        foundationPartData.forEach(p => { gameData.foundation[p.id] = 0 })
    }
    const currentTier = gameData.foundation[partId] || 0
    if (currentTier >= maxFoundationTier) return
    const {nextTier, qiCost, demonicQiCost} = getFoundationUpgradeCost(currentTier, partId)
    if (gameData.qi < qiCost) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        showToast(`Need ${format(qiCost)} Qi to ${part.path === "refinement" ? "refine" : "temper"} ${part.name}.`, true)
        return
    }
    if (gameData.evil < demonicQiCost) {
        if (typeof window.playUiSfx === "function") window.playUiSfx("error")
        showToast(`Need ${demonicQiCost} Demonic Qi to refine ${part.name}.`, true)
        return
    }
    gameData.qi = Math.max(0, gameData.qi - qiCost)
    if (demonicQiCost > 0) gameData.evil = Math.max(0, gameData.evil - demonicQiCost)
    gameData.foundation[partId] = nextTier
    invalidateStatCache()
    gameData.playerHp = Math.min(getAttributes().maxHealth, gameData.playerHp)
    if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade")
    addStoryEntry(`${part.path === "refinement" ? "Refined" : "Tempered"} Foundation ${part.name} to Tier ${nextTier}.`)
    showToast(`${part.name} ${part.path === "refinement" ? "refined" : "tempered"} to Tier ${nextTier}!`)
    lastFoundationRenderKey = ""
    renderFoundation()
    if (activeFoundationPartId === partId && document.getElementById("foundationPartDialog")?.open) {
        populateFoundationDialog(partId)
    }
    updateUI()
    saveGameData()
}

// ============================================================================
// Ashen Sovereign Sanctum (2nd Map), Monk Duel Arena & Game Complete Modal
// ============================================================================

const MONK_READY_IMG = "assets/images/monk_player_ready.webp?v=2"
const MONK_STRIKE_IMG = "assets/images/monk_player_strike.webp?v=2"
const MONK_KICK_IMG = "assets/images/monk_player_kick.webp?v=2"
const MONK_MUDRA_IMG = "assets/images/monk_player_mudra.webp?v=2"
const MONK_SWORD_FINGER_IMG = "assets/images/monk_player_sword_finger.webp?v=1"
const MONK_WHIRLWIND_IMG = "assets/images/monk_player_whirlwind.webp?v=1"
const MONK_SEVERANCE_IMG = "assets/images/monk_player_severance.webp?v=1"
const MONK_MOUNTAIN_PALM_IMG = "assets/images/monk_player_mountain_palm.webp?v=1"
const MONK_LOTUS_MUDRA_IMG = "assets/images/monk_player_lotus_mudra.webp?v=1"
const MONK_EARTH_SHAKER_IMG = "assets/images/monk_player_earth_shaker.webp?v=1"
const MONK_CRIMSON_COUNTER_IMG = "assets/images/monk_player_crimson_counter.webp?v=1"
const MONK_NEEDLE_VOLLEY_IMG = "assets/images/monk_player_needle_volley.webp?v=1"
const BOSS_READY_IMG = "assets/images/boss_patriarch_ready.webp?v=2"
const BOSS_STRIKE_IMG = "assets/images/boss_patriarch_strike.webp?v=2"
const BOSS_CHAINS_IMG = "assets/images/boss_patriarch_chains.webp?v=2"
const BOSS_ULT_IMG = "assets/images/boss_patriarch_ult.webp?v=2"
const BOSS_BEAD_FLURRY_IMG = "assets/images/boss_patriarch_bead_flurry.webp?v=1"
const BOSS_SIPHON_IMG = "assets/images/boss_patriarch_siphon.webp?v=1"
const BOSS_BRUSH_CLEAVE_IMG = "assets/images/boss_patriarch_brush_cleave.webp?v=1"
const BOSS_SLEEVE_WAVE_IMG = "assets/images/boss_patriarch_sleeve_wave.webp?v=1"
const BOSS_IRON_STANCE_IMG = "assets/images/boss_patriarch_iron_stance.webp?v=1"
const BOSS_STAMP_DROP_IMG = "assets/images/boss_patriarch_stamp_drop.webp?v=1"
const BOSS_SOUL_GAZE_IMG = "assets/images/boss_patriarch_soul_gaze.webp?v=1"
const BOSS_DEFEAT_COOLDOWN_MS = 15 * 60 * 1000
const BOSS_BASE_MAX_HP = 1125000
const BOSS_BASE_ATTACK = 84000
const BOSS_BASE_DEFENSE = 0.18

const monkBattleArts = [
    {
        id: "mountain-palm",
        name: "Quiet Mountain Palm",
        tag: "Foundation Strike",
        description: "Body-hardened palm thrust granting 25% Qi Guard for the next blow.",
        poseSrc: MONK_MOUNTAIN_PALM_IMG,
        anim: "anim-player-palm",
        fx: "fx-palm-ring",
        multiplier: 1.0,
        guardBonus: 0.25,
    },
    {
        id: "jade-flying-kick",
        name: "Jade-Arc Flying Kick",
        tag: "Aerial Combo",
        description: "Leaps diagonally for 2 sweeping kicks (0.62x each) and +10% extra Dao Momentum.",
        poseSrc: MONK_KICK_IMG,
        anim: "anim-player-aerial-kick",
        fx: "fx-arc-slash",
        hits: 2,
        multiplier: 0.62,
        bonusMomentum: 10,
    },
    {
        id: "lotus-breath",
        name: "Lotus Breath Focus",
        tag: "Dao Breathing",
        description: "Forms a prayer mudra to build +30% Dao Momentum and +30% Qi Guard with a 0.65x palm pulse.",
        poseSrc: MONK_LOTUS_MUDRA_IMG,
        anim: "anim-player-meditate",
        fx: "fx-lotus-seal",
        multiplier: 0.65,
        bonusMomentum: 30,
        guardBonus: 0.30,
    },
    {
        id: "burning-youth",
        name: "Burning Youth Ink-Sweep",
        tag: "Dual-Qi Multi-Hit",
        description: "Unleashes 3 sweeping ink-and-demonic-Qi arcs (0.52x each).",
        poseSrc: MONK_STRIKE_IMG,
        anim: "anim-player-triple-dash",
        vfx: "vfx-burst-obsidian",
        fx: "fx-triple-stroke",
        hits: 3,
        multiplier: 0.52,
    },
    {
        id: "sword-mudra-barrage",
        name: "Spirit-Bead Sword Mudra",
        tag: "4-Needle Barrage",
        description: "Sends 4 luminous Qi needles orbiting your rosary (+20% crit, 0.34x each).",
        poseSrc: MONK_NEEDLE_VOLLEY_IMG,
        anim: "anim-player-mudra-cast",
        fx: "fx-needle-volley",
        hits: 4,
        multiplier: 0.34,
        bonusCrit: 0.2,
    },
    {
        id: "earth-shaker",
        name: "Earth-Shaker Meridian Stomp",
        tag: "Armor Shatter",
        description: "Vaulting stomp that pierces defense and shatters 15% guard for 2 turns (1.25x).",
        poseSrc: MONK_EARTH_SHAKER_IMG,
        anim: "anim-player-meteor-stomp",
        fx: "fx-crater-shock",
        multiplier: 1.25,
        pierce: true,
        shatterTurns: 2,
    },
    {
        id: "void-finger",
        name: "Void Needle Finger",
        tag: "Insight Precision",
        description: "Two-finger sword seal with elevated critical chance scaled from Insight (1.15x).",
        poseSrc: MONK_SWORD_FINGER_IMG,
        anim: "anim-player-blink-pierce",
        fx: "fx-pinpoint-pierce",
        multiplier: 1.15,
        bonusCrit: 0.35,
    },
    {
        id: "crimson-counter",
        name: "Crimson-Ashen Counter Palm",
        tag: "Meridian Breaker",
        description: "Channels Dantian heat into a heavy 1.28x palm strike (+18% crit chance).",
        poseSrc: MONK_CRIMSON_COUNTER_IMG,
        anim: "anim-player-parry-counter",
        fx: "fx-cross-cleave",
        multiplier: 1.28,
        bonusCrit: 0.18,
    },
    {
        id: "sky-whirlwind-kick",
        name: "Sky-Stepping Whirlwind Kick",
        tag: "Qi Breakthrough",
        description: "High ink-wind kick piercing Patriarch armor (1.32x) with +15% Qi Guard.",
        poseSrc: MONK_WHIRLWIND_IMG,
        anim: "anim-player-cyclone-spin",
        fx: "fx-cyclone-lines",
        multiplier: 1.32,
        pierce: true,
        guardBonus: 0.15,
    },
    {
        id: "nine-bead-severance",
        name: "Nine-Bead Dao Severance",
        tag: "100% Momentum Ultimate",
        description: "Channels full Dao Momentum into a guaranteed-crit ink slash (2.40x).",
        poseSrc: MONK_SEVERANCE_IMG,
        anim: "anim-player-ult-severance",
        vfx: "vfx-burst-ink-ult",
        fx: "fx-ult-severance",
        multiplier: 2.40,
        pierce: true,
        guaranteedCrit: true,
        ultimate: true,
    },
]
window.MONK_BATTLE_ARTS = monkBattleArts
window.MONK_READY_IMG = MONK_READY_IMG

const patriarchBattleArts = [
    {
        id: "kasaya-sweep",
        name: "Ashen Kasaya Sweep",
        tag: "Monk Sleeve Wave",
        description: "Wide monastic sleeve strike rippling with ash-gray Qi (0.95x).",
        poseSrc: BOSS_SLEEVE_WAVE_IMG,
        anim: "anim-enemy-sleeve-sweep",
        fx: "fx-sleeve-wave",
        multiplier: 0.95,
    },
    {
        id: "bead-barrage",
        name: "Shattered Prayer-Bead Barrage",
        tag: "3-Bead Flurry",
        description: "Launches 3 orbiting obsidian prayer beads (0.38x each, dodged per bead).",
        poseSrc: BOSS_BEAD_FLURRY_IMG,
        anim: "anim-enemy-bead-flurry",
        fx: "fx-bead-scatter",
        hits: 3,
        multiplier: 0.38,
    },
    {
        id: "thousand-ash-stamp",
        name: "Thousand-Ash Stamp",
        tag: "Sealing Crush",
        description: "Descends from above with a heavy armor-piercing seal slam (1.24x).",
        poseSrc: BOSS_STAMP_DROP_IMG,
        anim: "anim-enemy-seal-drop",
        fx: "fx-stamp-seal",
        multiplier: 1.24,
        pierce: true,
    },
    {
        id: "still-water",
        name: "Still-Water Iron Body",
        tag: "Patriarch Guard",
        description: "Hardens ink aura (+18% defense for 1 turn) with a 0.65x shockwave.",
        poseSrc: BOSS_IRON_STANCE_IMG,
        anim: "anim-enemy-iron-stance",
        fx: "fx-iron-ward",
        multiplier: 0.65,
        bossGuardTurns: 1,
    },
    {
        id: "reverse-meridian",
        name: "Reverse Meridian Palm",
        tag: "Qi Siphon",
        description: "Strikes player meridians (1.05x) and restores 25% of damage as Boss HP.",
        poseSrc: BOSS_SIPHON_IMG,
        anim: "anim-enemy-siphon-pull",
        fx: "fx-siphon-vortex",
        multiplier: 1.05,
        lifesteal: 0.25,
    },
    {
        id: "crimson-seal",
        name: "Crimson Seal Chains",
        tag: "Binding Pressure",
        description: "Summons binding seal rings (1.15x piercing) and empowers his next art +30%.",
        poseSrc: BOSS_CHAINS_IMG,
        anim: "anim-enemy-chain-bind",
        fx: "fx-binding-chains",
        multiplier: 1.15,
        pierce: true,
        empowerNext: true,
    },
    {
        id: "void-palm-echoes",
        name: "Void Ink Palm Echoes",
        tag: "Twin Afterimages",
        description: "Two rapid ink-palm afterimages striking consecutively (0.64x each).",
        poseSrc: BOSS_STRIKE_IMG,
        anim: "anim-enemy-afterimage",
        vfx: "vfx-burst-obsidian",
        fx: "fx-twin-echo",
        hits: 2,
        multiplier: 0.64,
    },
    {
        id: "ninefold-prayer-orbit",
        name: "Ninefold Prayer Orbit",
        tag: "4-Bead Tempest",
        description: "Spins black rosary beads outward in a 4-strike whirlwind (0.31x each).",
        poseSrc: BOSS_BEAD_FLURRY_IMG,
        anim: "anim-enemy-orbit-spin",
        fx: "fx-orbit-tempest",
        hits: 4,
        multiplier: 0.31,
    },
    {
        id: "soul-rending-gaze",
        name: "Soul-Rending Gaze",
        tag: "Momentum Drain",
        description: "Pressures your Dantian (1.08x) and scatters 20% of your Dao Momentum.",
        poseSrc: BOSS_SOUL_GAZE_IMG,
        anim: "anim-enemy-gaze-loom",
        fx: "fx-gaze-ripple",
        multiplier: 1.08,
        drainMomentum: 20,
    },
    {
        id: "heaven-splitting-brush",
        name: "Heaven-Splitting Silent Brush",
        tag: "Phase II Telegraphed Ult",
        description: "Below 55% HP, pauses 1 turn to gather Heaven & Ash before a 2.10x vertical cleave.",
        poseSrc: BOSS_BRUSH_CLEAVE_IMG,
        anim: "anim-enemy-ult-brush",
        vfx: "vfx-burst-ink-ult",
        fx: "fx-ult-monolith",
        multiplier: 2.10,
        pierce: true,
        ultimate: true,
    },
]

let bossDossierOpen = false
let bossBattleState = null
let bossBattleTimer = null
const BOSS_BATTLE_SPEEDS = [1, 2, 4, 8]
let bossBattleSpeed = 1
let activeBossSubpanel = null

function getBossRemainingCooldownMs() {
    if (!gameData.bossCooldownUntil) return 0
    return Math.max(0, gameData.bossCooldownUntil - Date.now())
}

function formatCooldownTimer(ms) {
    const totalSec = Math.ceil(ms / 1000)
    const min = Math.floor(totalSec / 60)
    const sec = totalSec % 60
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
}

function getBossChallengeRequirements() {
    const permanentlyConquered = gameData.bossDefeated === true
    const forbiddenDone = permanentlyConquered || isMajorRebirthCompleted("forbidden")
    const mqState = typeof window.MAIN_QUEST?.ensureState === "function" ? window.MAIN_QUEST.ensureState() : null
    const mqTotal = Math.max(1, (Array.isArray(window.MQ_ACT1_MISSIONS) && window.MQ_ACT1_MISSIONS.length ? window.MQ_ACT1_MISSIONS.length : 286) - 1)
    const mqDoneCount = mqState ? Math.min(mqTotal, mqState.missionIndex || 0) : 0
    const mainQuestReady = permanentlyConquered || (typeof window.MAIN_QUEST?.isPatriarchQuestReady === "function" ? window.MAIN_QUEST.isPatriarchQuestReady() : false)
    const cooldownMs = getBossRemainingCooldownMs()
    return [
        {
            label: permanentlyConquered
                ? "Forbidden Rebirth completed (Conquered, Permanent)"
                : `Forbidden Rebirth completed (${forbiddenDone ? "Done" : "Locked"})`,
            met: forbiddenDone,
        },
        {
            label: permanentlyConquered
                ? `Main Quest: Ashen Finale ${mqTotal} / ${mqTotal} Cleared (Permanent)`
                : `Main Quest: Reach Ashen Finale (${mqDoneCount} / ${mqTotal} Quests Cleared)`,
            met: mainQuestReady,
        },
        {
            label: cooldownMs > 0
                ? `Patriarch duel cooldown (${formatCooldownTimer(cooldownMs)} remaining)`
                : "Patriarch duel ready (no cooldown)",
            met: cooldownMs <= 0,
        },
    ]
}

function canChallengeBoss() {
    return getBossChallengeRequirements().every(req => req.met)
}

function toggleWorldMap(targetMap = null) {
    const cityActions = document.getElementById("cityActions")
    if (cityActions) cityActions.open = false
    const hasAtlas = Boolean(window.UnifiedWorldMap && document.getElementById("cityRoute")?.classList.contains("atlas-mode"))

    const nextMap = targetMap || (isInSanctumMap() ? "mortal" : "sanctum")
    if (nextMap === "sects") {
        if (hasAtlas) {
            if (isInSanctumMap()) {
                gameData.activeWorldMap = "mortal"
                enforceRegionalTaskConstraints(false)
            }
            window.UnifiedWorldMap.flyToLocation("mount-hua-sect", 0.96)
            window.UnifiedWorldMap.sync()
            addStoryEntry("Surveyed the Ten-Thousand Peaks Sect Domain.")
            renderHunting()
            updateUI()
            saveGameData()
            return
        }
    }
    if (nextMap === "sanctum" && hasAtlas) {
        if (!isBreaksealUnlocked() && gameData.bossDefeated !== true) {
            window.UnifiedWorldMap.flyToLocation("ashen-sanctum", 1.05)
            showToast("Complete Breakseal Rebirth to dispel the mist shrouding Ashen Dao.", true)
            return
        }
        window.UnifiedWorldMap.flyToLocation("ashen-sanctum", 1.25)
        window.UnifiedWorldMap.sync()
        openBossDossier()
        return
    }
    if (nextMap === "sanctum" && !isBreaksealUnlocked() && gameData.bossDefeated !== true) {
        showToast("Complete Breakseal Rebirth to dispel the mist shrouding Ashen Dao.", true)
        return
    }
    if (nextMap !== "mortal") {
        if (gameData.selectedEnemy !== null) {
            gameData.selectedEnemy = null
            activeHuntStartedAt = 0
            huntPausedAt = null
        }
        huntPanelOpen = false
    }
    if (nextMap !== "sanctum") {
        bossDossierOpen = false
        const mobileDossier = document.getElementById("bossDossierDialog")
        if (mobileDossier?.open) mobileDossier.close()
    }
    gameData.activeWorldMap = nextMap
    enforceRegionalTaskConstraints(nextMap === "sanctum")
    if (nextMap === "sanctum") {
        addStoryEntry("Stepped into the Ashen Sovereign Sanctum (+50% Qi Richness, +50% Demonic Qi/day).")
    } else if (nextMap === "sects") {
        addStoryEntry("Entered the Ten-Thousand Peaks Sect Domain.")
    } else {
        addStoryEntry("Returned to the Mortal Realm map.")
        if (hasAtlas) window.UnifiedWorldMap.centerOnPlayer(true)
    }
    renderHunting()
    updateUI()
    saveGameData()
}

function renderWorldMapMode() {
    const sanctum = isInSanctumMap()
    const inSects = typeof window.isInSectMap === "function" && window.isInSectMap()
    const mapContainer = document.getElementById("cityRoute")
    const hasAtlas = Boolean(mapContainer?.classList.contains("atlas-mode"))
    const mortalArt = mapContainer?.querySelector(".world-map-art")
    const mortalPins = document.getElementById("mortalProvincePins")
    const mortalRoute = mapContainer?.querySelector(".city-route")
    const sanctumLayer = document.getElementById("sanctumMapLayer")
    const provOverlay = document.getElementById("provinceDetailOverlay")
    if (mapContainer) {
        mapContainer.classList.toggle("sanctum-active", !hasAtlas && sanctum)
        mapContainer.classList.toggle("sects-active", !hasAtlas && inSects)
    }
    if (hasAtlas) {
        if (window.UnifiedWorldMap) window.UnifiedWorldMap.sync()
    } else {
        if (mortalArt) mortalArt.classList.toggle("hidden", sanctum || inSects)
        if (mortalPins) mortalPins.classList.toggle("hidden", sanctum || inSects)
        if (mortalRoute) mortalRoute.classList.add("hidden")
        if (sanctumLayer) sanctumLayer.classList.toggle("hidden", !sanctum)
        if ((sanctum || inSects) && provOverlay) provOverlay.classList.add("hidden")
        if (!sanctum && !inSects && typeof window.renderProvincePins === "function") window.renderProvincePins()
        if (typeof window.renderSectMapLayer === "function") window.renderSectMapLayer()
    }
    updateSanctumLiveStatus()
    syncBossDossierContainer()
}

function syncBossDossierContainer() {
    const content = document.getElementById("bossDossierContent")
    const desktopPanel = document.getElementById("bossDossierPanel")
    const mobileBody = document.getElementById("bossDossierDialogBody")
    if (!content || !desktopPanel || !mobileBody) return
    if (isMobileViewport()) {
        if (content.parentNode !== mobileBody) mobileBody.appendChild(content)
        desktopPanel.classList.add("hidden")
    } else {
        if (content.parentNode !== desktopPanel) desktopPanel.appendChild(content)
        const mobileDialog = document.getElementById("bossDossierDialog")
        if (mobileDialog?.open) mobileDialog.close()
        desktopPanel.classList.toggle("hidden", !bossDossierOpen)
    }
}

let lastSanctumUiKey = ""

function updateSanctumLiveStatus(force = false) {
    const cooldownMs = getBossRemainingCooldownMs()
    const cooldownSec = Math.ceil(cooldownMs / 1000)
    const reqs = getBossChallengeRequirements()
    const met = reqs.filter(req => req.met).length
    const isDesktopOpen = bossDossierOpen && !isMobileViewport()
    const mobileDialog = document.getElementById("bossDossierDialog")
    const dossierVisible = isDesktopOpen || Boolean(mobileDialog?.open)
    const {mastered} = getTaskMasteryProgress()
    const {totalTiers} = getFoundationMasteryProgress()
    const nextKey = [
        cooldownSec,
        gameData.bossDefeated ? 1 : 0,
        met,
        gameData.realmIndex,
        mastered,
        totalTiers,
        gameData.gameCompleted ? 1 : 0,
        dossierVisible ? 1 : 0,
    ].join("|")
    if (!force && nextKey === lastSanctumUiKey) return
    lastSanctumUiKey = nextKey

    const node = document.getElementById("sanctumBossNode")
    const statusEl = document.getElementById("sanctumBossStatus")
    if (node && statusEl) {
        node.classList.toggle("boss-defeated", gameData.bossDefeated === true)
        node.classList.toggle("boss-cooldown", cooldownMs > 0)
        if (cooldownMs > 0) {
            statusEl.textContent = `Cooldown ${formatCooldownTimer(cooldownMs)}`
        } else if (gameData.bossDefeated) {
            statusEl.textContent = "Defeated · Rematch Ready"
        } else if (met >= reqs.length) {
            statusEl.textContent = "Ready to Challenge"
        } else {
            statusEl.textContent = `Locked · ${met}/${reqs.length} Reqs`
        }
    }
    if (dossierVisible) {
        populateBossDossier()
    }
}

function populateBossDossier() {
    const statsEl = document.getElementById("bossDossierStats")
    if (statsEl) {
        statsEl.replaceChildren()
        const effectivePlayerHp = Math.max(1000, getAttributes().maxHealth)
        const displayBossAttack = Math.max(BOSS_BASE_ATTACK, Math.round(effectivePlayerHp * 0.14))
        const rows = [
            ["Health", format(BOSS_BASE_MAX_HP)],
            ["Strike Power", format(displayBossAttack)],
            ["Guard / Defense", `${Math.round(BOSS_BASE_DEFENSE * 100)}%`],
            ["Status", gameData.bossDefeated ? "Conquered" : "Undefeated"],
        ]
        rows.forEach(([label, val]) => {
            const cell = document.createElement("div")
            const s = document.createElement("span")
            s.textContent = `${label}: `
            const b = document.createElement("b")
            b.textContent = val
            cell.append(s, b)
            statsEl.appendChild(cell)
        })
    }
    const reqList = document.getElementById("bossReqList")
    if (reqList) {
        reqList.replaceChildren()
        getBossChallengeRequirements().forEach(req => {
            const li = document.createElement("li")
            li.className = req.met ? "req-met" : "req-unmet"
            const mark = document.createElement("span")
            mark.className = "city-req-status"
            mark.textContent = req.met ? "✓" : "✗"
            const text = document.createElement("span")
            text.textContent = req.label
            li.append(mark, text)
            reqList.appendChild(li)
        })
    }
    const movesList = document.getElementById("bossMovesPreviewList")
    if (movesList && !movesList.childElementCount) {
        patriarchBattleArts.forEach(art => {
            const li = document.createElement("li")
            const name = document.createElement("b")
            name.textContent = art.name
            const tag = document.createElement("span")
            tag.textContent = art.tag
            li.append(name, tag)
            movesList.appendChild(li)
        })
    }
    const cooldownMs = getBossRemainingCooldownMs()
    const cooldownBanner = document.getElementById("bossCooldownBanner")
    if (cooldownBanner) {
        cooldownBanner.classList.toggle("hidden", cooldownMs <= 0)
        if (cooldownMs > 0) {
            cooldownBanner.textContent = `Defeat cooldown active: ${formatCooldownTimer(cooldownMs)} remaining before you may challenge the Patriarch again.`
        }
    }
    const challengeBtn = document.getElementById("challengeBossButton")
    if (challengeBtn) {
        const atSanctum = isInSanctumMap()
        if (!atSanctum) {
            const originId = getCurrentTravelOriginId()
            const tpNow = isImmortalRealm()
            const tpState = getTeleportState()
            const days = tpNow ? 0 : (typeof window.getDynamicTravelDays === "function"
                ? window.getDynamicTravelDays(originId, "ashen-sanctum")
                : 95)
            const travelingHere = gameData.travelDestination === "ashen-sanctum"
            const tpHere = tpState?.destId === "ashen-sanctum"
            challengeBtn.disabled = Boolean(gameData.travelDestination || tpState)
            challengeBtn.textContent = tpHere
                ? `Teleporting (${Math.max(0.1, tpState.remainingSec).toFixed(1)}s)`
                : (tpState
                    ? "Teleporting..."
                    : (travelingHere
                        ? `Traveling (${Math.ceil(gameData.travelDaysRemaining || 0)}d)`
                        : (gameData.travelDestination ? "Already Traveling" : (tpNow ? "Teleport Here (0d)" : `Travel Here (${days}d)`))))
        } else {
            const ready = canChallengeBoss()
            challengeBtn.disabled = !ready
            challengeBtn.textContent = cooldownMs > 0
                ? `Wait ${formatCooldownTimer(cooldownMs)}`
                : (gameData.bossDefeated ? "Rematch Patriarch" : "Challenge Patriarch")
        }
    }
    const victoryBtn = document.getElementById("bossViewVictoryButton")
    if (victoryBtn) {
        victoryBtn.classList.toggle("hidden", !gameData.gameCompleted)
    }
}

function travelToAshenSanctum() {
    if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) {
        showToast("Finish escorting the Supply Caravan before traveling!", true)
        return
    }
    if (!isBreaksealUnlocked() && gameData.bossDefeated !== true) {
        showToast("Complete Breakseal Rebirth to dispel the mist shrouding Ashen Dao.", true)
        return
    }
    if (isInSanctumMap()) return
    if (isImmortalRealm()) {
        closeBossDossier()
        startImmortalTeleport("ashen-sanctum", "Ashen Dao Sanctum")
        return
    }
    if (gameData.travelDestination) {
        showToast("Already traveling on the road.", true)
        return
    }
    const originId = getCurrentTravelOriginId()
    const travelDays = typeof window.getDynamicTravelDays === "function"
        ? window.getDynamicTravelDays(originId, "ashen-sanctum")
        : 95
    gameData.selectedEnemy = null
    activeHuntStartedAt = 0
    huntPausedAt = null
    const mqPos = typeof window.MAIN_QUEST?.getPlayerCoordsOverride === "function" ? window.MAIN_QUEST.getPlayerCoordsOverride() : null
    gameData.travelOriginId = originId
    gameData.travelOriginX = (mqPos && Number.isFinite(mqPos.x)) ? mqPos.x : null
    gameData.travelOriginY = (mqPos && Number.isFinite(mqPos.y)) ? mqPos.y : null
    gameData.travelDestination = "ashen-sanctum"
    gameData.travelDaysTotal = travelDays
    gameData.travelDaysRemaining = travelDays
    if (typeof window.MAIN_QUEST?.ensureState === "function") {
        const mq = window.MAIN_QUEST.ensureState()
        mq.travel = null
        mq.atQuestPin = false
        mq.playerProvinceId = null
    }
    closeBossDossier()
    if (typeof window.playUiSfx === "function") window.playUiSfx("travel")
    if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(true)
    addStoryEntry(`Set out for Ashen Dao Sanctum (${travelDays} days journey).`)
    showToast(`Traveling to Ashen Dao Sanctum (${travelDays}d)...`)
    if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync()
    if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true)
    updateUI()
    saveGameData()
}

function openBossDossier() {
    if (!isBreaksealUnlocked() && gameData.bossDefeated !== true) {
        showToast("Complete Breakseal Rebirth to inspect Ashen Dao Sanctum.", true)
        return
    }
    if (typeof window.SOUTHERN_EXPANSION?.closeSunWispDossier === "function") {
        window.SOUTHERN_EXPANSION.closeSunWispDossier()
    }
    const cityActions = document.getElementById("cityActions")
    if (cityActions) cityActions.open = false
    bossDossierOpen = true
    syncBossDossierContainer()
    populateBossDossier()
    if (isMobileViewport()) {
        const dialog = document.getElementById("bossDossierDialog")
        if (dialog) {
            dialog.onclose = () => {
                if (isMobileViewport()) bossDossierOpen = false
            }
            if (!dialog.open) dialog.showModal()
        }
    }
}

function closeBossDossier() {
    bossDossierOpen = false
    const desktopPanel = document.getElementById("bossDossierPanel")
    if (desktopPanel) desktopPanel.classList.add("hidden")
    const mobileDialog = document.getElementById("bossDossierDialog")
    if (mobileDialog?.open) mobileDialog.close()
}

function startBossBattle(opts = null) {
    if (!isInSanctumMap() && !opts?.resumeHalfHp) {
        travelToAshenSanctum()
        return
    }
    if (!opts?.resumeHalfHp && !canChallengeBoss()) {
        showToast("Meet all Patriarch challenge requirements and wait out any cooldown first.", true)
        return
    }
    closeBossDossier()
    const isResumeHalf = Boolean(opts?.resumeHalfHp)
    if (!isResumeHalf && typeof window.MAIN_QUEST?.resetPatriarchEscape === "function") {
        window.MAIN_QUEST.resetPatriarchEscape()
    }
    const attrs = getAttributes()
    const playerMaxHp = Math.max(1000, attrs.maxHealth)
    const realmName = cultivationRealms[gameData.realmIndex]?.name || "Cultivator"
    const bossAttack = Math.max(BOSS_BASE_ATTACK, Math.round(playerMaxHp * 0.14))
    const halfHp = Math.ceil(BOSS_BASE_MAX_HP * 0.5)
    bossBattleState = {
        turn: 1,
        actor: "player",
        finished: false,
        playerHp: playerMaxHp,
        playerMaxHp,
        playerStrength: attrs.strength,
        playerDodge: Math.min(0.38, attrs.dodge * 0.6),
        playerGuard: 0,
        playerMomentum: 0,
        playerCycleIndex: 0,
        bossHp: isResumeHalf ? halfHp : BOSS_BASE_MAX_HP,
        bossMaxHp: BOSS_BASE_MAX_HP,
        bossAttack,
        bossDefense: BOSS_BASE_DEFENSE,
        bossGuardBonus: 0,
        bossShatterTurns: 0,
        bossGuardTurns: 0,
        bossEmpowered: false,
        bossChargingUlt: false,
        bossUltUsedOnce: isResumeHalf,
        bossCycleIndex: 0,
        patriarchEscapedOnce: isResumeHalf || Boolean(window.MAIN_QUEST?.hasPatriarchEscapedThisAttempt?.()),
        realmName,
        lastLog: isResumeHalf
            ? "You exposed the Ashen Dao Patriarch's true body! Finish him while he stands at half strength!"
            : "The Ashen Dao Patriarch rises from meditation. Two monks clash under dark clouds!",
    }
    activeBossSubpanel = null
    document.getElementById("bossBattleSubPanel")?.classList.add("hidden")
    const speedBtn = document.getElementById("bossBattleSpeedBtn")
    if (speedBtn) speedBtn.textContent = `Speed: ${bossBattleSpeed}x`
    resetBattleVisuals()
    renderBossBattleHud()
    const dialog = document.getElementById("bossBattleDialog")
    dialog.onclose = () => cleanupBossBattleLoop()
    if (!dialog.open) dialog.showModal()
    if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("battle")
    scheduleNextBossTurn(900)
}

function cleanupBossBattleLoop() {
    if (bossBattleTimer) {
        clearTimeout(bossBattleTimer)
        bossBattleTimer = null
    }
    bossBattleState = null
    if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
}

function scheduleNextBossTurn(delayMs = null) {
    if (bossBattleTimer) clearTimeout(bossBattleTimer)
    if (!bossBattleState || bossBattleState.finished) return
    const speedDelay = bossBattleSpeed === 8 ? 175 : (bossBattleSpeed === 4 ? 340 : (bossBattleSpeed === 2 ? 680 : 1350))
    const baseDelay = delayMs ?? speedDelay
    bossBattleTimer = setTimeout(stepBossBattleTurn, baseDelay)
}

const battlePoseTimeouts = new Map()

function resetBattleVisuals() {
    battlePoseTimeouts.forEach(timerId => clearTimeout(timerId))
    battlePoseTimeouts.clear()
    const playerSprite = document.getElementById("playerBattleSprite")
    const bossSprite = document.getElementById("bossBattleSprite")
    if (playerSprite) {
        playerSprite.src = MONK_READY_IMG
        playerSprite.className = "battle-sprite-img"
    }
    if (bossSprite) {
        bossSprite.src = BOSS_READY_IMG
        bossSprite.className = "battle-sprite-img"
    }
    const pVfx = document.getElementById("playerVfxOverlay")
    const bVfx = document.getElementById("bossVfxOverlay")
    if (pVfx) pVfx.className = "battle-vfx-img"
    if (bVfx) bVfx.className = "battle-vfx-img"
    const pFx = document.getElementById("playerVfxFx")
    const bFx = document.getElementById("bossVfxFx")
    if (pFx) pFx.className = "battle-fx-layer"
    if (bFx) bFx.className = "battle-fx-layer"
}

function triggerBattleAnimation(spriteId, animClass, strikeSrc = null, readySrc = null) {
    const el = document.getElementById(spriteId)
    if (!el) return
    if (battlePoseTimeouts.has(spriteId)) {
        clearTimeout(battlePoseTimeouts.get(spriteId))
        battlePoseTimeouts.delete(spriteId)
    }
    if (strikeSrc) el.src = strikeSrc
    el.className = "battle-sprite-img"
    void el.offsetWidth
    el.classList.add(animClass)
    if (readySrc) {
        const poseMs = Math.max(110, Math.round(880 / bossBattleSpeed))
        const timerId = setTimeout(() => {
            battlePoseTimeouts.delete(spriteId)
            if (el) el.src = readySrc
        }, poseMs)
        battlePoseTimeouts.set(spriteId, timerId)
    }
}

function triggerBattleVfx(vfxId, fxId, art) {
    const vfxEl = document.getElementById(vfxId)
    if (vfxEl) {
        vfxEl.className = "battle-vfx-img"
        if (art?.vfx) {
            void vfxEl.offsetWidth
            vfxEl.classList.add(art.vfx)
        }
    }
    const fxEl = document.getElementById(fxId)
    if (fxEl) {
        fxEl.className = "battle-fx-layer"
        if (art?.fx) {
            void fxEl.offsetWidth
            fxEl.classList.add(art.fx)
        }
    }
}

function showBattlePopup(popupId, text, variant = "") {
    const el = document.getElementById(popupId)
    if (!el) return
    el.textContent = text
    el.className = `battle-damage-popup${variant ? ` ${variant}` : ""}`
    void el.offsetWidth
    el.classList.add("show-dmg")
}

function getNextPlayerArt(state) {
    if (state.playerMomentum >= 100) {
        return monkBattleArts.find(art => art.id === "nine-bead-severance")
    }
    const rotation = monkBattleArts.filter(art => !art.ultimate)
    return rotation[state.playerCycleIndex % rotation.length]
}

function getNextBossArt(state) {
    if (state.bossChargingUlt) {
        return patriarchBattleArts.find(art => art.id === "heaven-splitting-brush")
    }
    const rotation = patriarchBattleArts.filter(art => !art.ultimate)
    return rotation[state.bossCycleIndex % rotation.length]
}

function stepBossBattleTurn() {
    const s = bossBattleState
    if (!s || s.finished) return

    if (s.actor === "player") {
        const art = getNextPlayerArt(s)
        if (art.ultimate) {
            s.playerMomentum = 0
        } else {
            s.playerCycleIndex += 1
            s.playerMomentum = Math.min(100, s.playerMomentum + 25 + (art.bonusMomentum || 0))
        }

        const basePower = s.playerStrength * 6.8
        const enemyGuardMult = Math.max(0, 1 - (art.pierce ? 0 : (s.bossDefense + (s.bossGuardTurns > 0 ? 0.18 : 0) - (s.bossShatterTurns > 0 ? 0.15 : 0))))
        const hits = art.hits || 1
        let totalDamage = 0
        let critOccurred = false
        const critChance = art.guaranteedCrit ? 1 : Math.min(0.65, 0.12 + (art.bonusCrit || 0) + (gameData.taskData["Meditation"]?.level || 0) * 0.001)

        for (let i = 0; i < hits; i += 1) {
            const variance = 0.92 + Math.random() * 0.16
            const isCrit = Math.random() < critChance
            if (isCrit) critOccurred = true
            totalDamage += Math.round(basePower * art.multiplier * variance * enemyGuardMult * (isCrit ? 1.45 : 1))
        }

        const halfHpThreshold = Math.ceil(s.bossMaxHp * 0.5)
        const shouldEscape = !gameData.bossDefeated
            && !s.patriarchEscapedOnce
            && typeof window.MAIN_QUEST?.triggerPatriarchEscape === "function"
            && (s.bossHp - totalDamage) <= halfHpThreshold
        if (shouldEscape) {
            s.bossHp = halfHpThreshold
            s.patriarchEscapedOnce = true
            s.finished = true
        } else {
            s.bossHp = Math.max(0, s.bossHp - totalDamage)
        }
        let extraNote = ""
        if (art.guardBonus) {
            s.playerGuard = art.guardBonus
            extraNote = " Qi Guard raised!"
        }
        if (art.healPct) {
            const heal = Math.round(s.playerMaxHp * art.healPct)
            s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal)
            showBattlePopup("playerDamagePopup", `+${format(heal)} HP`, "dmg-heal")
            extraNote = ` Restored ${format(heal)} HP!`
        } else if (art.lifesteal && totalDamage > 0) {
            const heal = Math.round(totalDamage * art.lifesteal)
            s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal)
            showBattlePopup("playerDamagePopup", `+${format(heal)} HP`, "dmg-heal")
            extraNote = ` Absorbed ${format(heal)} HP!`
        }
        if (art.shatterTurns) {
            s.bossShatterTurns = art.shatterTurns
            extraNote = " Patriarch guard shattered!"
        }
        if (s.bossGuardTurns > 0) s.bossGuardTurns -= 1

        triggerBattleAnimation(
            "playerBattleSprite",
            art.anim || (art.healPct ? "anim-guard-pulse" : "anim-player-lunge"),
            art.poseSrc || MONK_STRIKE_IMG,
            MONK_READY_IMG,
        )
        triggerBattleAnimation("bossBattleSprite", "anim-hit-shake")
        triggerBattleVfx("bossVfxOverlay", "bossVfxFx", art)
        showBattlePopup(
            "bossDamagePopup",
            `-${format(totalDamage)}${critOccurred ? "!" : ""}`,
            critOccurred ? "dmg-crit" : "",
        )
        if (shouldEscape) {
            s.lastLog = `Turn ${s.turn} · The Ashen Dao Patriarch blocks the killing blow at 50% HP and shatters into shadows!`
            renderBossBattleHud()
            setTimeout(() => {
                const dialog = document.getElementById("bossBattleDialog")
                if (dialog?.open) dialog.close()
                window.MAIN_QUEST.triggerPatriarchEscape()
            }, Math.max(280, Math.round(750 / bossBattleSpeed)))
            return
        }
        s.lastLog = `Turn ${s.turn} · You cast ${art.name}! Dealt ${format(totalDamage)} damage.${extraNote}`

        if (s.bossHp <= 0) {
            s.finished = true
            renderBossBattleHud()
            setTimeout(handleBossVictory, Math.max(180, Math.round(800 / bossBattleSpeed)))
            return
        }
        s.actor = "boss"
        renderBossBattleHud()
        scheduleNextBossTurn()
        return
    }

    // Boss Patriarch turn
    const inPhaseTwo = s.bossHp <= s.bossMaxHp * 0.55
    if (inPhaseTwo && !s.bossChargingUlt && !s.bossUltUsedOnce) {
        s.bossChargingUlt = true
        s.bossUltUsedOnce = true
        triggerBattleAnimation("bossBattleSprite", "anim-guard-pulse", BOSS_CHAINS_IMG, BOSS_READY_IMG)
        triggerBattleVfx("bossVfxOverlay", "bossVfxFx", {fx: "fx-chains"})
        s.lastLog = `Turn ${s.turn} · The Ashen Dao Patriarch stills his breath, gathering Heaven and Ash into one silent brush!`
        s.actor = "player"
        s.turn += 1
        renderBossBattleHud()
        scheduleNextBossTurn()
        return
    }

    const art = getNextBossArt(s)
    if (art.ultimate) {
        s.bossChargingUlt = false
    } else {
        s.bossCycleIndex += 1
    }

    const empowerMult = s.bossEmpowered ? 1.3 : 1
    s.bossEmpowered = Boolean(art.empowerNext)
    const guardMult = Math.max(0.45, 1 - (art.pierce ? s.playerGuard * 0.4 : s.playerGuard))
    s.playerGuard = 0

    const hits = art.hits || 1
    let landedHits = 0
    let dodgedHits = 0
    let totalDamage = 0

    for (let i = 0; i < hits; i += 1) {
        if (Math.random() < s.playerDodge) {
            dodgedHits += 1
        } else {
            landedHits += 1
            const variance = 0.9 + Math.random() * 0.2
            const attackPower = s.bossAttack || BOSS_BASE_ATTACK
            totalDamage += Math.round(attackPower * art.multiplier * empowerMult * guardMult * variance)
        }
    }

    if (art.bossGuardTurns) s.bossGuardTurns = art.bossGuardTurns
    if (s.bossShatterTurns > 0) s.bossShatterTurns -= 1

    let siphonNote = ""
    if (art.lifesteal && totalDamage > 0) {
        const healed = Math.round(totalDamage * art.lifesteal)
        s.bossHp = Math.min(s.bossMaxHp, s.bossHp + healed)
        showBattlePopup("bossDamagePopup", `+${format(healed)} HP`, "dmg-heal")
        siphonNote = ` Siphoned ${format(healed)} HP.`
    }
    if (art.drainMomentum && landedHits > 0) {
        s.playerMomentum = Math.max(0, s.playerMomentum - art.drainMomentum)
        siphonNote += ` Drained ${art.drainMomentum}% Momentum!`
    }

    s.playerHp = Math.max(0, s.playerHp - totalDamage)

    triggerBattleAnimation(
        "bossBattleSprite",
        art.anim || (art.bossGuardTurns ? "anim-guard-pulse" : "anim-enemy-lunge"),
        art.poseSrc || BOSS_STRIKE_IMG,
        BOSS_READY_IMG,
    )
    if (art.bossGuardTurns) {
        triggerBattleVfx("bossVfxOverlay", "bossVfxFx", {fx: "fx-shield"})
    }
    if (landedHits > 0) {
        triggerBattleAnimation("playerBattleSprite", "anim-hit-shake")
        triggerBattleVfx("playerVfxOverlay", "playerVfxFx", art)
        showBattlePopup("playerDamagePopup", `-${format(totalDamage)}`, art.ultimate ? "dmg-crit" : "")
    } else {
        showBattlePopup("playerDamagePopup", "Dodged!", "dmg-dodge")
    }

    if (landedHits === 0) {
        s.lastLog = `Turn ${s.turn} · Patriarch unleashes ${art.name}, yet you evaded cleanly!`
    } else {
        const evadePart = dodgedHits > 0 ? ` (${dodgedHits} evaded)` : ""
        s.lastLog = `Turn ${s.turn} · Patriarch casts ${art.name}! Took ${format(totalDamage)} damage${evadePart}.${siphonNote}`
    }

    if (s.playerHp <= 0) {
        s.finished = true
        renderBossBattleHud()
        setTimeout(handleBossDefeat, Math.max(180, Math.round(850 / bossBattleSpeed)))
        return
    }

    s.actor = "player"
    s.turn += 1
    renderBossBattleHud()
    scheduleNextBossTurn()
}

function renderBossBattleHud() {
    const s = bossBattleState
    if (!s) return
    document.getElementById("bossBattleTurnBadge").textContent = `Turn ${s.turn}`
    const phaseTwo = s.bossHp <= s.bossMaxHp * 0.55
    document.getElementById("bossPhaseTag").textContent = phaseTwo ? "Phase II · Awakened" : "Phase I"
    document.getElementById("bossHpFill").style.width = `${Math.max(0, Math.min(100, (s.bossHp / s.bossMaxHp) * 100))}%`
    document.getElementById("bossHpText").textContent = `HP ${format(s.bossHp)} / ${format(s.bossMaxHp)}`
    const bossStatus = s.bossChargingUlt
        ? "Charging Silent Brush!"
        : (s.bossGuardTurns > 0 ? "Iron Body Guard" : (s.bossShatterTurns > 0 ? "Guard Shattered" : "Ready"))
    document.getElementById("bossStatusTag").textContent = bossStatus

    document.getElementById("playerBattleRealmTag").textContent = s.realmName
    document.getElementById("playerBattleHpFill").style.width = `${Math.max(0, Math.min(100, (s.playerHp / s.playerMaxHp) * 100))}%`
    document.getElementById("playerBattleHpText").textContent = `HP ${format(s.playerHp)} / ${format(s.playerMaxHp)}`
    document.getElementById("playerStatusTag").textContent = s.playerGuard > 0 ? "Qi Guard" : "Focused"
    document.getElementById("playerMomentumFill").style.width = `${s.playerMomentum}%`
    document.getElementById("playerMomentumText").textContent = `${s.playerMomentum}%`

    document.getElementById("bossBattleLogText").textContent = s.lastLog
    const nextArt = s.actor === "player" ? getNextPlayerArt(s) : getNextBossArt(s)
    document.getElementById("bossBattleNextText").textContent = s.actor === "player"
        ? `Next Monk Art: ${nextArt.name}`
        : (s.bossChargingUlt ? "Incoming: Heaven-Splitting Silent Brush!" : `Incoming Patriarch Art: ${nextArt.name}`)
}

function toggleBossBattleSpeed() {
    const idx = BOSS_BATTLE_SPEEDS.indexOf(bossBattleSpeed)
    bossBattleSpeed = BOSS_BATTLE_SPEEDS[(idx + 1) % BOSS_BATTLE_SPEEDS.length]
    const btn = document.getElementById("bossBattleSpeedBtn")
    if (btn) btn.textContent = `Speed: ${bossBattleSpeed}x`
}

function toggleBossBattleSubpanel(mode) {
    const panel = document.getElementById("bossBattleSubPanel")
    if (!panel) return
    if (activeBossSubpanel === mode && !panel.classList.contains("hidden")) {
        activeBossSubpanel = null
        panel.classList.add("hidden")
        return
    }
    activeBossSubpanel = mode
    panel.replaceChildren()
    if (mode === "arts") {
        const heading = document.createElement("div")
        heading.innerHTML = "<strong>Monk Cultivation Arts:</strong>"
        panel.appendChild(heading)
        monkBattleArts.forEach(art => {
            const line = document.createElement("div")
            line.textContent = `• ${art.name} (${art.tag}): ${art.description}`
            panel.appendChild(line)
        })
    } else if (bossBattleState) {
        const s = bossBattleState
        const lines = [
            `Monk Strength: ${format(s.playerStrength)} · Dodge: ${Math.round(s.playerDodge * 100)}%`,
            `Monk Guard: ${Math.round(s.playerGuard * 100)}% · Dao Momentum: ${s.playerMomentum}%`,
            `Patriarch Defense: ${Math.round((s.bossDefense + (s.bossGuardTurns > 0 ? 0.18 : 0) - (s.bossShatterTurns > 0 ? 0.15 : 0)) * 100)}%`,
        ]
        lines.forEach(text => {
            const line = document.createElement("div")
            line.textContent = text
            panel.appendChild(line)
        })
    }
    panel.classList.remove("hidden")
}

function retreatFromBossBattle() {
    cleanupBossBattleLoop()
    const dialog = document.getElementById("bossBattleDialog")
    if (dialog?.open) dialog.close()
    showToast("Retreated cleanly to the Ashen Sovereign Sanctum.")
}

function handleBossDefeat() {
    const s = bossBattleState
    const turns = s?.turn || 0
    const bossHp = s?.bossHp || 0
    const bossMaxHp = s?.bossMaxHp || 100000
    cleanupBossBattleLoop()
    const dialog = document.getElementById("bossBattleDialog")
    if (dialog?.open) dialog.close()
    gameData.bossCooldownUntil = Date.now() + BOSS_DEFEAT_COOLDOWN_MS
    addBattleEntry({
        result: "defeat",
        year: daysToYears(gameData.days),
        enemy: "Ashen Dao Patriarch",
        message: "Defeated by the Ashen Dao Patriarch. Must recover for 15 minutes before challenging again.",
        item: null,
    })
    addStoryEntry("Fell before the Ashen Dao Patriarch's final ink strokes. Re-challenge unlocks in 15 minutes.", true)
    showToast("Defeated by the Ashen Dao Patriarch · 15:00 cooldown before rematch.", true)
    updateSanctumLiveStatus()
    updateRebirthPanel()
    updateUI()
    saveGameData()

    if (typeof window.showBossDefeatModal === "function") {
        window.showBossDefeatModal({
            bossName: "Ashen Dao Patriarch",
            kicker: "SANCTUM DUEL DEFEAT",
            title: "Fallen Before the Patriarch",
            portraitSrc: "assets/images/boss_patriarch_ready.webp?v=2",
            lead: "Your mortal cultivation arts were shattered by the Ashen Dao Patriarch's final ink strokes. Recover your strength for 15 minutes before rematching.",
            stats: [
                ["Turns Survived", `${turns} Turns`],
                ["Patriarch Remaining", `${format(bossHp)} / ${format(bossMaxHp)} HP`],
                ["Rematch Cooldown", "15:00 Minutes"],
            ],
            tip: "Tip: Refine tier 3 or 4 Universal pills, equip high-grade artifacts from the blacksmith, or complete a Breakseal rebirth to surpass your limits.",
            onInspect: openBossDossier
        })
    }
}

function handleBossVictory() {
    cleanupBossBattleLoop()
    const dialog = document.getElementById("bossBattleDialog")
    if (dialog?.open) dialog.close()
    gameData.bossDefeated = true
    gameData.bossCooldownUntil = 0
    addBattleEntry({
        result: "victory",
        year: daysToYears(gameData.days),
        enemy: "Ashen Dao Patriarch",
        message: "Defeated the Ashen Dao Patriarch in mortal-to-immortal monk combat!",
        item: null,
    })
    const newlyCompleted = checkGameCompletion()
    updateSanctumLiveStatus()
    updateRebirthPanel()
    updateUI()
    saveGameData()
    const finishCompleteModal = () => {
        if (newlyCompleted || gameData.gameCompleted) {
            openGameCompletedModal()
        }
    }
    if (typeof window.MAIN_QUEST?.onPatriarchDefeated === "function") {
        const handled = window.MAIN_QUEST.onPatriarchDefeated(finishCompleteModal)
        if (!handled) finishCompleteModal()
    } else {
        finishCompleteModal()
    }
}

function openGameCompletedModal() {
    const dialog = document.getElementById("gameCompleteDialog")
    const grid = document.getElementById("gameCompleteSummaryGrid")
    if (!dialog || !grid) return
    grid.replaceChildren()
    const {mastered, total} = getTaskMasteryProgress()
    const {totalTiers, maxTotal} = getFoundationMasteryProgress()
    const summaryCards = [
        ["Age Lived", `${format(daysToYears(gameData.days))} yrs (Day ${format(getDay())})`],
        ["Major Rebirths", `${gameData.majorRebirthsCompleted.length} / 6 Tiers`],
        ["Total Rebirths", `${format(gameData.rebirthOneCount + gameData.rebirthTwoCount)}`],
        ["Foundation Vessel", `${format(totalTiers)} / ${format(maxTotal)} · Mythic 15x`],
        ["Jobs & Paths", `${format(mastered)} / ${format(total)} Mastered`],
        ["Sanctum Duel", gameData.bossDefeated ? "Patriarch Conquered" : "Pending"],
    ]
    summaryCards.forEach(([label, value]) => {
        const card = document.createElement("div")
        card.className = "game-complete-stat-card"
        const labelEl = document.createElement("span")
        labelEl.textContent = label
        const valueEl = document.createElement("strong")
        valueEl.textContent = value
        card.append(labelEl, valueEl)
        grid.appendChild(card)
    })
    if (!dialog.open) dialog.showModal()
}

function openRealmCodex() {
    if (!hasForbiddenRealmsUnlocked()) return
    const dialog = document.getElementById("realmCodexDialog")
    const listEl = document.getElementById("realmCodexList")
    const statsEl = document.getElementById("realmCodexStats")
    if (!dialog || !listEl) return

    const qiMult = getImmortalAscensionQiMultiplier()
    const statMult = getImmortalAscensionStatMultiplier()
    const curIdx = Math.max(0, Math.min(getMaxUnlockedRealmIndex(), Math.floor(Number(gameData.realmIndex) || 0)))
    if (statsEl) {
        statsEl.innerHTML = `
            <span>Current: <strong>${cultivationRealms[curIdx]?.name || "Qi Gathering"} (Stage ${format(gameData.stage)}/12)</strong></span>
            <span>Ascension Resonance: <strong>x${format(qiMult)} Qi/d · x${format(statMult)} STR &amp; VIT</strong></span>
        `
    }

    const groups = [
        {key: "base", label: "Mortal & Immortal Foundation (1–8)", items: []},
        {key: "immortal", label: "Immortal Hierarchy (9–18)", items: []},
        {key: "god", label: "Divine Pantheon (19–23)", items: []},
        {key: "saint", label: "Saint & Sage Apex (24–28)", items: []},
    ]
    cultivationRealms.forEach((realm, idx) => {
        const key = realm.tierGroup || "base"
        const bucket = groups.find(g => g.key === key) || groups[0]
        bucket.items.push({realm, idx})
    })

    listEl.innerHTML = groups.filter(g => g.items.length > 0).map(g => {
        const rows = g.items.map(({realm, idx}) => {
            const stateCls = idx === curIdx ? "is-current" : (idx < curIdx ? "is-passed" : "is-locked")
            const bonusSteps = Math.max(0, idx - BASE_MAX_REALM_INDEX)
            const bonusText = bonusSteps > 0
                ? `x${format(Math.pow(1.75, bonusSteps))} Qi/d`
                : (idx === 7 ? "Infinite Lifespan" : "Mortal Path")
            return `<li class="realm-codex-item ${stateCls}">
                <span class="realm-codex-num">${idx + 1}.</span>
                <span class="realm-codex-name">${realm.name}</span>
                <span class="realm-codex-bonus">${bonusText}</span>
            </li>`
        }).join("")
        return `<section class="realm-codex-group"><h4>${g.label}</h4><ul>${rows}</ul></section>`
    }).join("")

    if (!dialog.open) dialog.showModal()
}

function closeRealmCodex() {
    const dialog = document.getElementById("realmCodexDialog")
    if (dialog?.open) dialog.close()
}

window.openRealmCodex = openRealmCodex
window.closeRealmCodex = closeRealmCodex
window.isMobileViewport = isMobileViewport
loadUiZoom()
initializeGame().catch(error => reportSaveError("start the game", error))