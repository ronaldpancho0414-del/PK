const huntItemData = [
    { name: "Cloudstep Boots", tier: "Common", description: "Light boots woven for swift movement.", strength: 0, vitality: 1, dodge: 0.02, lifespan: 0, sellPrice: 18, marketPrice: 900, dropChance: 0.018, icon: "shoe-prints" },
    { name: "Jadeheart Pendant", tier: "Common", description: "A small jade charm that steadies the pulse.", strength: 0, vitality: 3, dodge: 0, lifespan: 1, sellPrice: 22, marketPrice: 1200, dropChance: 0.016, icon: "gem" },
    { name: "Ironroot Bracers", tier: "Common", description: "Bracers reinforced with ironwood.", strength: 3, vitality: 1, dodge: 0, lifespan: 0, sellPrice: 25, marketPrice: 1500, dropChance: 0.014, icon: "shield-halved" },
    { name: "Moonlit Bead", tier: "Uncommon", description: "A bead holding a trace of moon qi.", strength: 1, vitality: 4, dodge: 0.02, lifespan: 1, sellPrice: 35, marketPrice: 4800, dropChance: 0.012, icon: "circle-dot" },
    { name: "Stormscale Charm", tier: "Uncommon", description: "A scale that hums softly with thunder.", strength: 5, vitality: 0, dodge: 0.025, lifespan: 0, sellPrice: 40, marketPrice: 6500, dropChance: 0.01, icon: "bolt" },
    { name: "Azure Crane Feather", tier: "Rare", description: "A feather treasured by traveling cultivators.", strength: 7, vitality: 4, dodge: 0.03, lifespan: 2, sellPrice: 70, marketPrice: 28000, dropChance: 0.008, icon: "feather" },
    { name: "Void Silk Cloak", tier: "Rare", description: "Silk that blurs its wearer at the edges.", strength: 3, vitality: 5, dodge: 0.06, lifespan: 0, sellPrice: 85, marketPrice: 42000, dropChance: 0.007, icon: "user-ninja" },
    { name: "Dragonbone Ring", tier: "Epic", description: "A ring carved from ancient dragonbone.", strength: 18, vitality: 8, dodge: 0.02, lifespan: 2, sellPrice: 120, marketPrice: 240000, dropChance: 0.005, icon: "ring" },
    { name: "Golden Core Gauntlet", tier: "Epic", description: "A heavy gauntlet filled with condensed qi.", strength: 25, vitality: 5, dodge: 0, lifespan: 1, sellPrice: 150, marketPrice: 380000, dropChance: 0.004, icon: "boxing-glove" },
    { name: "Celestial Lotus Robe", tier: "Legendary", description: "A robe patterned with a celestial lotus.", strength: 15, vitality: 35, dodge: 0.05, lifespan: 8, sellPrice: 220, marketPrice: 2400000, dropChance: 0.002, icon: "shirt" },
    { name: "Eternal Jade Seal", tier: "Legendary", description: "An ageless seal etched with immortal script.", strength: 30, vitality: 45, dodge: 0.03, lifespan: 12, sellPrice: 280, marketPrice: 4200000, dropChance: 0.0015, icon: "stamp" },
    { name: "Heavenly Sword Fragment", tier: "Mythical", description: "A fragment of a blade said to split the heavens.", strength: 110, vitality: 25, dodge: 0.04, lifespan: 6, sellPrice: 500, marketPrice: 28000000, dropChance: 0.001, icon: "sun" },
    { name: "Worldroot Core", tier: "Mythical", description: "A seed of the root that binds the realms.", strength: 55, vitality: 100, dodge: 0.06, lifespan: 25, sellPrice: 650, marketPrice: 42000000, dropChance: 0.001, icon: "seedling" }
];

const enemyData = [
    { name: "Duskfang Hare", realm: 0, stage: 3, strengthRequired: 12, hp: 70, damage: 14, reward: 25, durationSec: 5, icon: "paw", drops: ["Cloudstep Boots", "Jadeheart Pendant"] },
    { name: "Cinderstep Fox", realm: 0, stage: 5, strengthRequired: 14, hp: 95, damage: 17, reward: 35, durationSec: 6, icon: "paw", drops: ["Cloudstep Boots", "Jadeheart Pendant"] },
    { name: "Ironback Boar", realm: 0, stage: 7, strengthRequired: 16, hp: 135, damage: 22, reward: 55, durationSec: 7.5, icon: "piggy-bank", drops: ["Ironroot Bracers", "Moonlit Bead"] },
    { name: "Whispering Crow", realm: 0, stage: 10, strengthRequired: 21, hp: 230, damage: 30, reward: 110, durationSec: 10, icon: "crow", drops: ["Moonlit Bead", "Stormscale Charm"] },
    { name: "Mossback Elk", realm: 0, stage: 8, strengthRequired: 19, hp: 200, damage: 26, reward: 90, durationSec: 9, icon: "paw", drops: ["Ironroot Bracers", "Moonlit Bead"] },
    { name: "Stormhorn Stag", realm: 1, stage: 1, strengthRequired: 28, hp: 350, damage: 39, reward: 240, durationSec: 12.5, icon: "horse-head", drops: ["Stormscale Charm", "Azure Crane Feather"] },
    { name: "Jade Marsh Serpent", realm: 1, stage: 6, strengthRequired: 38, hp: 560, damage: 52, reward: 560, durationSec: 15, icon: "staff-snake", drops: ["Azure Crane Feather", "Void Silk Cloak"] },
    { name: "Verdant Coil Serpent", realm: 1, stage: 3, strengthRequired: 33, hp: 450, damage: 46, reward: 390, durationSec: 13.5, icon: "staff-snake", drops: ["Azure Crane Feather", "Void Silk Cloak"] },
    { name: "Rivermist Fox", realm: 1, stage: 5, strengthRequired: 36, hp: 500, damage: 49, reward: 470, durationSec: 14, icon: "paw", drops: ["Stormscale Charm", "Azure Crane Feather"] },
    { name: "Spirit-current Turtle", realm: 1, stage: 8, strengthRequired: 40, hp: 720, damage: 58, reward: 760, durationSec: 16.5, icon: "shield-halved", drops: ["Azure Crane Feather", "Void Silk Cloak"] },
    { name: "Crimson Cliff Drake", realm: 2, stage: 1, strengthRequired: 50, hp: 900, damage: 68, reward: 1300, durationSec: 17.5, icon: "dragon", drops: ["Void Silk Cloak", "Dragonbone Ring"] },
    { name: "Azure Drake", realm: 2, stage: 4, strengthRequired: 55, hp: 1050, damage: 74, reward: 1750, durationSec: 18.5, icon: "dragon", drops: ["Void Silk Cloak", "Dragonbone Ring"] },
    { name: "Cloudpiercer Eagle", realm: 2, stage: 4, strengthRequired: 58, hp: 1120, damage: 77, reward: 1950, durationSec: 19, icon: "kiwi-bird", drops: ["Dragonbone Ring", "Golden Core Gauntlet"] },
    { name: "Frostveil Spider", realm: 3, stage: 1, strengthRequired: 66, hp: 1400, damage: 86, reward: 3100, durationSec: 20, icon: "spider", drops: ["Dragonbone Ring", "Golden Core Gauntlet"] },
    { name: "Snowcrest Yeti", realm: 3, stage: 4, strengthRequired: 72, hp: 1680, damage: 96, reward: 4050, durationSec: 21, icon: "paw", drops: ["Dragonbone Ring", "Golden Core Gauntlet"] },
    { name: "Thunder Roc", realm: 4, stage: 1, strengthRequired: 84, hp: 2200, damage: 108, reward: 7600, durationSec: 22.5, icon: "kiwi-bird", drops: ["Golden Core Gauntlet", "Celestial Lotus Robe"] },
    { name: "Sunflare Phoenix", realm: 4, stage: 4, strengthRequired: 92, hp: 2580, damage: 118, reward: 9500, durationSec: 23.5, icon: "sun", drops: ["Golden Core Gauntlet", "Celestial Lotus Robe"] },
    { name: "Abyssal Kirin", realm: 5, stage: 1, strengthRequired: 105, hp: 3400, damage: 135, reward: 18500, durationSec: 25, icon: "horse", drops: ["Celestial Lotus Robe", "Eternal Jade Seal"] },
    { name: "Celestial Lion", realm: 5, stage: 4, strengthRequired: 116, hp: 3950, damage: 146, reward: 23500, durationSec: 26, icon: "paw", drops: ["Celestial Lotus Robe", "Eternal Jade Seal"] },
    { name: "World-Eater Wyrm", realm: 6, stage: 1, strengthRequired: 135, hp: 5200, damage: 170, reward: 46000, durationSec: 27.5, icon: "dragon", drops: ["Eternal Jade Seal", "Heavenly Sword Fragment", "Worldroot Core"] }
];
