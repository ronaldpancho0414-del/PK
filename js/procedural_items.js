/* Deterministic 1,000,000,000-per-source Procedural Relic & Equipment Engine (v2 Expanded).
   - 300 Prefix-A * 300 Prefix-B * 300 Material * 180 Relic Forms * 120 Disjoint Epochs/Pool
     = 583,200,000,000 (583.2B) unique combinations per pool (1.749T+ total across 3 pools),
     mapped bijectively with a 40-bit Feistel cipher across 1,000,000,000 items per source:
     * 1,000,000,000 General items (Market, Event Drops)
     * 1,000,000,000 Shadow Merchant items ("dark-merchant")
     * 1,000,000,000 Senior Cultivator items ("senior-cultivator")
   - Backward-compatible with all V1 procedural saves/names AND all static items in huntItemData.
   - Combinatorial multi-clause lore & stat-matched descriptions across 450M+ prose variations. */
(function () {
    "use strict";

    const POOL_SIZE = 1000000000;
    const SOURCES = ["general", "dark-merchant", "senior-cultivator"];

    // -------------------------------------------------------------------------
    // V2 EXPANDED LEXICON: 300 x 300 x 300 x 180 x 120 = 583,200,000,000 per pool
    // Single-token constraint on A, B, MAT, FORM: no spaces, no hyphens, no "'s".
    // -------------------------------------------------------------------------
    const V2_PREFIX_A = [
        // 1-60: Colors, Radiance, Sky, Celestial
        "Azure", "Crimson", "Verdant", "Obsidian", "Silver", "Golden", "Jade", "Amber", "Ivory", "Ochre",
        "Scarlet", "Cobalt", "Indigo", "Violet", "Vermilion", "Cerulean", "Cinnabar", "Saffron", "Russet", "Pewter",
        "Ashen", "Sable", "Alabaster", "Celadon", "Emerald", "Ruby", "Sapphire", "Onyx", "Pearl", "Coral",
        "Dawn", "Dusk", "Noon", "Midnight", "Twilight", "Eclipse", "Zenith", "Nadir", "Solstice", "Equinox",
        "Star", "Moon", "Sun", "Solar", "Lunar", "Astral", "Comet", "Meteor", "Nebula", "Cosmos",
        "Cloud", "Mist", "Fog", "Haze", "Horizon", "Vault", "Aurora", "Halo", "Corona", "Beacon",
        // 61-120: Elements, Weather, Water, Earth, Terrain
        "Frost", "Ember", "Thunder", "Lightning", "Storm", "Gale", "Tempest", "Zephyr", "Breeze", "Whirlwind",
        "Snow", "Glacier", "Rime", "Hail", "Blizzard", "Icicle", "Cinder", "Flame", "Spark", "Blaze",
        "Pyre", "Hearth", "Inferno", "Magma", "Volcanic", "Furnace", "Rain", "Dew", "Drizzle", "Deluge",
        "Torrent", "Monsoon", "Tide", "Wave", "Ocean", "River", "Brook", "Spring", "Stream", "Lagoon",
        "Cascade", "Rapids", "Abyssal", "Deep", "Shallows", "Stone", "Iron", "Copper", "Bronze", "Brass",
        "Peak", "Ridge", "Canyon", "Valley", "Cliff", "Crag", "Gorge", "Summit", "Mesa", "Cavern",
        // 121-180: Spirit Beasts, Flora, Herbs, Seasons
        "Lotus", "Crane", "Dragon", "Phoenix", "Tiger", "Serpent", "Raven", "Kirin", "Tortoise", "Qilin",
        "Leopard", "Falcon", "Eagle", "Hawk", "Owl", "Swallow", "Heron", "Sparrow", "Cicada", "Mantis",
        "Fox", "Wolf", "Stag", "Boar", "Ape", "Bear", "Carp", "Whale", "Wyrm", "Roc",
        "Pine", "Bamboo", "Willow", "Plum", "Orchid", "Peony", "Camellia", "Chrysanthemum", "Cypress", "Cedar",
        "Banyan", "Ginkgo", "Mulberry", "Maple", "Ash", "Moss", "Fern", "Reed", "Ginseng", "Lingzhi",
        "Briar", "Thorn", "Thistle", "Clover", "Petal", "Blossom", "Autumn", "Winter", "Vernal", "Frostfall",
        // 181-240: Cultivation, Dao, Lineage, Mood, Virtue
        "Celestial", "Imperial", "Sovereign", "Elder", "Ancestral", "Ancient", "Sacred", "Spirit", "Mystic", "Prime",
        "Immortal", "Mortal", "Venerable", "Hallowed", "Arcane", "Esoteric", "Profound", "Subtle", "Grand", "Supreme",
        "Silent", "Calm", "Steady", "Fierce", "Swift", "True", "Clear", "Pure", "Bright", "Dark",
        "Pale", "Void", "Empty", "Hollow", "Hidden", "Secluded", "Unbroken", "Eternal", "Timeless", "Boundless",
        "Solemn", "Noble", "Dread", "Grim", "Stern", "Serene", "Tranquil", "Radiant", "Luminous", "Gleaming",
        "Wandering", "Hermit", "Ascetic", "Drifting", "Roaring", "Howling", "Whispering", "Chanting", "Singing", "Sleeping",
        // 241-300: Combat, Meridians, Karma, Rare Phenomena
        "Shadow", "Umbral", "Phantom", "Wraith", "Nether", "Stygian", "Vesper", "Nocturne", "Barrow", "Tomb",
        "Karmic", "Fated", "Tribulation", "Samsara", "Nirvana", "Bodhi", "Dharma", "Mantra", "Sutra", "Vow",
        "Meridian", "Dantian", "Chakra", "Pulse", "Breath", "Soul", "Qi", "Dao", "Aether", "Ether",
        "Rift", "Glimmer", "Flicker", "Shimmer", "Mirage", "Prism", "Crystal", "Glaze", "Lacquer", "Enamel",
        "Shattered", "Severed", "Sundered", "Cleaving", "Piercing", "Sundering", "Crushing", "Shielding", "Ward", "Vanguard",
        "Resonant", "Echoing", "Chilling", "Scorching", "Numbing", "Verdigris", "Mottled", "Gilded", "Burnished", "Tempered"
    ];

    const V2_PREFIX_B = [
        // 1-60: Forging, Shaping, Artisan Actions
        "Born", "Veined", "Touched", "Forged", "Carved", "Sealed", "Bound", "Woven", "Cast", "Refined",
        "Quenched", "Etched", "Chiseled", "Lacquered", "Polished", "Cut", "Shaped", "Crowned", "Cooled", "Kindled",
        "Blessed", "Steeped", "Soaked", "Inlaid", "Brazed", "Turned", "Strung", "Annealed", "Smelted", "Hammered",
        "Beaten", "Folded", "Filigreed", "Engraved", "Inscribed", "Chased", "Soldered", "Riveted", "Jointed", "Mortised",
        "Lathed", "Honed", "Whetted", "Ground", "Buffed", "Glazed", "Fired", "Kilned", "Vitrified", "Cured",
        "Dyed", "Bleached", "Embossed", "Stamped", "Coined", "Minted", "Planed", "Hewn", "Cloven", "Spliced",
        // 61-120: Textile, Binding, Ornament, Botanical Finish
        "Braided", "Knotted", "Twined", "Spun", "Knitted", "Pleated", "Hemmed", "Embroidered", "Stitched", "Quilted",
        "Tasselled", "Fringed", "Plated", "Sheathed", "Mounted", "Socketed", "Bezelled", "Capped", "Tipped", "Rimmed",
        "Crested", "Winged", "Coiled", "Fanged", "Horned", "Clawed", "Scaled", "Feathered", "Rooted", "Leafed",
        "Bloomed", "Budding", "Sprouted", "Thorned", "Seeded", "Ripened", "Withered", "Petrified", "Fossilized", "Crystalized",
        "Censed", "Lit", "Veiled", "Cloaked", "Mantled", "Girded", "Belted", "Ringed", "Linked", "Chained",
        "Hinged", "Latched", "Clasped", "Locked", "Pinned", "Brooched", "Paved", "Dotted", "Spotted", "Streaked",
        // 121-180: Elemental & Qi States
        "Saturated", "Imbued", "Infused", "Charged", "Attuned", "Tuned", "Harmonized", "Awakened", "Stirred", "Calmed",
        "Still", "Frozen", "Rimed", "Frosted", "Chilled", "Iced", "Sunlit", "Moonlit", "Starlit", "Shadowed",
        "Shaded", "Eclipsed", "Smoldering", "Blazing", "Charred", "Singed", "Scorched", "Ashed", "Smoked", "Steamed",
        "Dewy", "Misted", "Drenched", "Rinsed", "Washed", "Brimmed", "Sparking", "Crackle", "Hummed", "Thrumming",
        "Pulsing", "Throbbing", "Breathing", "Sighing", "Weeping", "Wailing", "Roaring", "Bellowing", "Tolling", "Chiming",
        "Pinging", "Ringing", "Gleaming", "Glowing", "Shining", "Glinting", "Flashing", "Blinding", "Dimmed", "Faded",
        // 181-240: Structural & Spiritual Nouns
        "Edged", "Keen", "Hollow", "Core", "Heart", "Intent", "Sense", "Mind", "Gaze", "Sight",
        "Step", "Stride", "Dance", "Flight", "Surge", "Current", "Drift", "Whisper", "Echo", "Toll",
        "Hum", "Song", "Verse", "Script", "Rune", "Glyph", "Mark", "Sigil", "Oath", "Vow",
        "Guard", "Warden", "Sentry", "Watch", "Path", "Gate", "Arch", "Bridge", "Ledge", "Pillar",
        "Vault", "Chamber", "Archive", "Shrine", "Altar", "Anchor", "Mirror", "Scale", "Balance", "Measure",
        "Axis", "Pivot", "Nodule", "Knot", "Skein", "Thread", "Loom", "Weft", "Warp", "Seam",
        // 241-300: Combat, Arcane, & Tribulation Attributes
        "Bane", "Wrecker", "Breaker", "Splitter", "Reaver", "Render", "Slayer", "Feller", "Hunter", "Stalker",
        "Pursuer", "Seeker", "Finder", "Keeper", "Holder", "Bearer", "Channeler", "Condenser", "Collector", "Drinker",
        "Feaster", "Siphoner", "Tamer", "Binder", "Sealer", "Jailer", "Subduer", "Suppressor", "Banisher", "Exorcist",
        "Cleanser", "Purifier", "Savior", "Mender", "Healer", "Soother", "Restorer", "Preserver", "Custodian", "Steward",
        "Scribe", "Cantor", "Oracle", "Augur", "Seer", "Diviner", "Chart", "Compass", "Lode", "Guiding",
        "Beckoning", "Calling", "Summoning", "Dismissing", "Severing", "Parting", "Cleaving", "Shattering", "Enduring", "Lasting"
    ];

    const V2_MATERIAL_MOD = [
        // 1-60: Metals, Alloys, Ores
        "Stariron", "Mithril", "Coldsteel", "Blackiron", "Meteorsteel", "Skycopper", "Dawnbronze", "Redbrass", "Moonsilver", "Sunstone",
        "Orichalcum", "Adamant", "Pigiron", "Wroughtiron", "Cloudiron", "Thunderbronze", "Froststeel", "Embersteel", "Spiritiron", "Abysssteel",
        "Goldleaf", "Silverthread", "Copperplate", "Tinplate", "Leadglass", "Quicksilver", "Cinnabar", "Pyrite", "Galena", "Hematite",
        "Magnetite", "Chromite", "Nickel", "Cobaltite", "Stibnite", "Realgar", "Orpiment", "Azurite", "Malachite", "Chrysocolla",
        "Cuprite", "Bornite", "Chalcopyrite", "Sphalerite", "Cassiterite", "Wolfram", "Bismuth", "Antimony", "Arsenic", "Tellurium",
        "Giltwood", "Wirebrass", "Sheetbronze", "Spireiron", "Veinmetal", "Oreslag", "Dross", "Slagsteel", "Damascus", "Wootz",
        // 61-120: Jades, Gems, Crystals, Minerals
        "Spiritjade", "Bloodjade", "Frostjade", "Inkjade", "Mossjade", "Whitejade", "Yellowjade", "Cloudjade", "Muttonfat", "Nephrite",
        "Jadeite", "Serpentine", "Soapstone", "Talc", "Alabaster", "Quartz", "Smokyquartz", "Rosequartz", "Citrine", "Aventurine",
        "Amethyst", "Topaz", "Onyx", "Sardonyx", "Carnelian", "Chalcedony", "Agate", "Jasper", "Bloodstone", "Heliotrope",
        "Opal", "Fireopal", "Moonstone", "Iolite", "Labradorite", "Beryl", "Aquamarine", "Morganite", "Heliodor", "Garnet",
        "Almandine", "Pyrope", "Spinel", "Tourmaline", "Zircon", "Peridot", "Tanzanite", "Lapis", "Sodalite", "Turquoise",
        "Amber", "Copal", "Jet", "Fluorite", "Calcite", "Selenite", "Obsidianite", "Tektite", "Moldavite", "Glassstone",
        // 121-180: Rocks, Earths, Ash, Sands, Salts
        "Basalt", "Granite", "Marble", "Slate", "Flint", "Chert", "Shale", "Sandstone", "Limestone", "Gneiss",
        "Schist", "Pumice", "Tuff", "Rhyolite", "Andesite", "Diorite", "Gabbro", "Peridotite", "Eclogite", "Quartzite",
        "Loam", "Clay", "Porcelain", "Celadonware", "Terracotta", "Stoneware", "Kaolin", "Silica", "Feldspar", "Mica",
        "Muscovite", "Biotite", "Graphite", "Coal", "Anthracite", "Peat", "Saltstone", "Halite", "Nitre", "Alum",
        "Sulfur", "Brimstone", "Chalk", "Gypsum", "Ochrestone", "Umber", "Sienna", "Borax", "Soda", "Lime",
        "Kilnash", "Volcanash", "Moondust", "Stardust", "Rimesalt", "Dunesand", "Riverstone", "Pebble", "Gravel", "Cairnstone",
        // 181-240: Woods, Roots, Grasses, Fibers, Resins
        "Ironwood", "Sandalwood", "Spiritwood", "Frostwood", "Thunderwood", "Peachwood", "Jujube", "Agarwood", "Aloeswood", "Camphor",
        "Cinnamonwood", "Ebony", "Rosewood", "Boxwood", "Yew", "Blackthorn", "Hawthorn", "Locust", "Mulberrybark", "Bamboopith",
        "Rattan", "Cane", "Wicker", "Papyrus", "Parchment", "Vellum", "Paperbark", "Hemp", "Ramie", "Flax",
        "Jute", "Nettle", "Spidersilk", "Skysilk", "Mistsilk", "Iceworm", "Brocade", "Damask", "Velvet", "Satin",
        "Gossamer", "Linen", "Felt", "Cordage", "Sinew", "Catgut", "Lac", "Shellac", "Rosin", "Frankincense",
        "Myrrh", "Benzoin", "Storax", "Dragonblood", "Pinepitch", "Turpentine", "Beeswax", "Tallow", "Tungoil", "Linseed",
        // 241-300: Beast Parts, Spirit Fluids, Essence Stones
        "Dragonbone", "Tigerbone", "Oxhorn", "Rhinoceros", "Antler", "Staghorn", "Walrustusk", "Boartusk", "Behemothbone", "Wyrmbone",
        "Cranefeather", "Phoenixdown", "Ravenquill", "Rocplume", "Sharkskin", "Snakeskin", "Scaleplate", "Tortoiseshell", "Carpplate", "Crabcarapace",
        "Abalone", "Motherpearl", "Conchshell", "Cowrie", "Cuttlebone", "Spongestone", "Coralknot", "Seaamber", "Ambergris", "Musk",
        "Spiritqi", "Yinqi", "Yangqi", "Fiveelement", "Chaosqi", "Primordial", "Pureessence", "Dewessence", "Frostmarrow", "Fireshard",
        "Thundercore", "Windcore", "Earthcore", "Waterbead", "Voidshard", "Astralcore", "Soulstone", "Heartstone", "Karmashard", "Meridianore",
        "Icevein", "Magmavein", "Thundervein", "Spiritvein", "Starvein", "Voidvein", "Bloodstoneore", "Sagemineral", "Saintstone", "Immortalstone"
    ];

    // 180 distinct relic noun forms, every one mapped cleanly in detectArchetype() in js/item_icons.js
    const V2_RELIC_FORMS = [
        // Weapons: Swords, Blades, Daggers (1-30)
        "Sword", "Blade", "Sabre", "Katana", "Greatsword", "Scimitar", "Rapier", "Estoc", "Broadsword", "Cutlass",
        "Jian", "Dao", "Odachi", "Claymore", "Falchion", "Dagger", "Knife", "Dirk", "Stiletto", "Kris",
        "Kunai", "Tanto", "Poignard", "Rondel", "Kukri", "Scalpel", "Lancet", "Sting", "Spike", "Prong",
        // Polearms, Heavy, Ranged, Flexible (31-65)
        "Spear", "Glaive", "Halberd", "Lance", "Trident", "Pike", "Partisan", "Naginata", "Ji", "Voulge",
        "Staff", "Rod", "Scepter", "Cane", "Crozier", "Bow", "Crossbow", "Longbow", "Recurve", "Quiver",
        "Axe", "Cleaver", "Hatchet", "Battleaxe", "Tomahawk", "Hammer", "Mace", "Maul", "Mallet", "Club",
        "Scythe", "Sickle", "Whip", "Chain", "Hook",
        // Armor & Shields (66-85)
        "Shield", "Aegis", "Buckler", "Pavise", "Targe", "Bracer", "Gauntlet", "Glove", "Vambrace", "Cestus",
        "Pauldron", "Armor", "Cuirass", "Breastplate", "Hauberk", "Brigandine", "Scaleplate", "Corslet", "Plate", "Spaulder",
        // Headwear, Masks, Hairpins (86-105)
        "Helmet", "Helm", "Hood", "Cowl", "Cabasset", "Crown", "Diadem", "Tiara", "Coronet", "Crest",
        "Mask", "Visage", "Faceplate", "Blindfold", "Visor", "Hairpin", "Needle", "Bodkin", "Comb", "Headdress",
        // Garments, Sashes, Footwear (106-125)
        "Robe", "Cloak", "Mantle", "Shawl", "Cape", "Tunic", "Vest", "Jacket", "Vestment", "Coat",
        "Sash", "Belt", "Buckle", "Girdle", "Cord", "Boots", "Sandals", "Greaves", "Shoes", "Slippers",
        // Jewelry & Ornaments (126-145)
        "Ring", "Signet", "Band", "Circlet", "Bangle", "Bracelet", "Anklet", "Hoop", "Armlet", "Cuff",
        "Necklace", "Torc", "Collar", "Choker", "Pendant", "Brooch", "Locket", "Rosary", "Mala", "Bead",
        // Seals, Talismans, Texts (146-163)
        "Seal", "Stamp", "Medallion", "Sigil", "Plaque", "Token", "Emblem", "Badge", "Talisman", "Charm",
        "Scroll", "Manual", "Sutra", "Codex", "Canon", "Tome", "Tablet", "Chronicle",
        // Vessels, Instruments, Tools (164-180)
        "Lantern", "Censer", "Cauldron", "Tripod", "Gourd", "Vial", "Chalice", "Goblet", "Compass", "Astrolabe",
        "Mirror", "Bell", "Chime", "Gong", "Flute", "Zither", "Warfan"
    ];

    // Disjoint 120-epoch origins per source (ZERO overlap with each other OR with V1 epochs!)
    // Crafted without " of " or "'s" so all 4 name patterns parse cleanly in O(1).
    const V2_EPOCHS_BY_SOURCE = {
        "general": [
            "Azure Pavilion", "Misty Crossing", "Springstone Ridge", "Quiet Reed", "Verdant Terrace",
            "Morning Cloud", "Silver Brook", "Autumn Pines", "Mossy Arch", "Drifting Willow",
            "Sunlit Basin", "Jade Orchard", "Calm Ferry", "Eastern Watch", "Frosty Ford",
            "Plum Courtyard", "Rainy Eaves", "Bamboo Hermitage", "Stone Lantern", "Redwood Bridge",
            "White Crane", "Warm Valley", "Copper Kiln", "River Bend", "High Meadow",
            "West Ridge", "Far Shore", "Pebble Cove", "Amber Slope", "Pine Wind",
            "Still Lake", "Dewdrop Gate", "Orchid Knoll", "Soft Mist", "Cloudy Crag",
            "First Light", "Harvest Moon", "Bright Hearth", "Shallow Stream", "Fern Hollow",
            "Glassy Pond", "Golden Wheat", "Old Mill", "Cedar Grove", "Maple Path",
            "Quiet Steps", "Swift Sparrow", "Evening Bell", "Dawn Mist", "Long Terrace",
            "Pale Reed", "Clear Well", "Old Ferryman", "Kindling Yard", "Herbal Hall",
            "Mountain Shrine", "Wayfarer Inn", "Dusty Road", "Peaceful Hamlet", "Stone Bench",
            "Breeze Pavilion", "Lofty Pine", "Loom House", "Paper Workshop", "Porcelain Kiln",
            "Tea Veranda", "Cloudy Pasture", "Lively Market", "Lantern Street", "Canal Gate",
            "Willow Dyke", "Green Bank", "Snowy Bridge", "Swallow Nest", "Carved Stele",
            "Ancient Well", "Mossy Roof", "Rainy Ridge", "Blue Creek", "White Pebble",
            "Timber Wharf", "South Slope", "North Gate", "Middle Town", "Upper Village",
            "Lower Valley", "Windy Pass", "Gentle Slope", "Cool Cave", "Dry Gorge",
            "Iron Forge", "Bronze Foundry", "Jade Quarry", "Salt Flat", "Clay Pit",
            "Flax Field", "Silk Mill", "Dye House", "Ink Shop", "Scroll Store",
            "Old Orchard", "Plum Hill", "Peach Garden", "Pear Orchard", "Apricot Lane",
            "Mulberry Field", "Chestnut Grove", "Walnut Hill", "Ginkgo Courtyard", "Banyan Plaza",
            "Creek Crossing", "Misty Pier", "Ferry Landing", "Moonlit Quay", "Early Plough",
            "Summer Shower", "Late Frost", "First Thaw", "Midday Shade", "Long Caravan"
        ],
        "dark-merchant": [
            "Velvet Backroom", "Lead Ledger", "Cinder Alley", "Rusty Lock", "Dim Cellar",
            "Soot Chimney", "Shuttered Stall", "Faded Ink", "Unmarked Crate", "False Bottom",
            "Bribed Sentry", "Crooked Scale", "Night Ferry", "Blind Turn", "Locked Vault",
            "Weeping Wax", "Broken Key", "Hushed Auction", "Pawned Crown", "Forged Stamp",
            "Cold Hearth", "Damp Tunnel", "Backwater Pier", "Smuggler Cove", "Sealed Envelope",
            "Debt Collector", "Torn Contract", "Whispering Loft", "Velvet Purse", "Hidden Trapdoor",
            "Shaved Coin", "Weighted Die", "Unpaid Toll", "Quiet Bribe", "Sunken Barge",
            "Midnight Lantern", "Black Cloth", "Stained Apron", "Chipped Abacus", "Sunken Archive",
            "Greasy Rag", "Iron Grate", "Low Ceiling", "Narrow Passage", "Side Door",
            "Forgotten Pawnshop", "Dusty Attic", "Shady Alley", "Crooked Gate", "Faded Signboard",
            "Broken Barrel", "Cold Cistern", "Rusted Hinge", "Loose Flagstone", "Sooty Alcove",
            "Masked Bidder", "Coded Tally", "Private Room", "Curtained Booth", "Silent Wharf",
            "Moonless Dock", "Mistborn Skiff", "Tarred Hold", "Unseen Vault", "Waxed Parcel",
            "Shattered Seal", "Tainted Purse", "Clandestine Bench", "Shadowed Portico", "Hollow Plank",
            "Furtive Exchange", "Late Appraisal", "Underhand Weigh", "Backstreet Foundry", "Subterranean Stall",
            "Locked Chest", "Shrouded Cart", "Ragged Canvas", "Unlit Watchtower", "Old Customs",
            "Barred Window", "Secret Landing", "Hushed Tavern", "Cold Winecellar", "Ashen Pit",
            "Muffled Gong", "Worn Counters", "Dim Candlelight", "Veiled Carriage", "Dead Drop",
            "Missing Manifest", "Stolen Tally", "Buried Jar", "Wrapped Blade", "Sealed Coffer",
            "Quiet Warehouse", "Darkened Countinghouse", "Cracked Mortar", "Shifting Sand", "Uncharted Creek",
            "Grey Anchorage", "Fogbound Buoy", "Sinking Plank", "Clogged Drain", "Forged Pass",
            "Bitter Tea", "Stale Incense", "Cold Censer", "Muted Drum", "Crossed Ledger",
            "Scrapped Charter", "Unclaimed Pledge", "Forfeit Bond", "Quiet Broker", "Hollow Niche",
            "Distant Tollhouse", "Blind Courtyard", "Shadowy Porch", "Unnumbered Door", "Closed Market"
        ],
        "senior-cultivator": [
            "Ninefold Peak", "Golden Dais", "Grand Formation", "Elder Hermitage", "Supreme Trial",
            "Immortal Courtyard", "Unshaken Cliff", "Skyline Monastery", "Ancient Sanctum", "Prime Aperture",
            "Ascendant Hall", "Thunder Altar", "Cloudtop Arena", "Sovereign Dais", "Starry Stele",
            "First Principle", "Sword Pavilion", "Silent Pagoda", "Celestial Belltower", "Grand Meridian",
            "Outer Sanctum", "Inner Scripture", "Sacred Proving", "Apex Stage", "Clear Void",
            "Hallowed Cairn", "Tribulation Peak", "High Sanctuary", "Noble Lineage", "Iron Citadel",
            "Jade Summit", "Empyrean Arch", "Astral Cloister", "Serene Spire", "Venerable Seat",
            "Daoist Terrace", "Sacred Crossing", "True Summit", "Grand Covenant", "Peak Duel",
            "Elder Cloister", "Timeless Altar", "Firmament Step", "Cloudsea Crest", "Dawn Bastion",
            "Starfall Shrine", "Heavenly Gate", "Imperial Spire", "Bronze Forum", "Stone Colonnade",
            "Scripture Tower", "Martial Precinct", "Spirit Spire", "Profound Cave", "Esoteric Chamber",
            "Dharma Terrace", "Wisdom Platform", "Solemn Monolith", "Unbound Horizon", "Calm Peak",
            "Lofty Belfry", "Sovereign Keep", "Vanguard Watch", "Aegis Bastion", "Marrow Hall",
            "Origin Courtyard", "Eternal Pinnacle", "Radiance Spire", "Silent Spire", "Thunder Spire",
            "Frost Spire", "Sunlit Spire", "Moonlit Spire", "Grand Bell", "Apex Pavilion",
            "Elder Terrace", "Ancient Dais", "Immortal Arch", "Celestial Terrace", "Cloud Pier",
            "Skyline Terrace", "Summit Cloister", "Hallowed Arena", "Grand Dojo", "Sovereign Gate",
            "Sacred Courtyard", "Venerable Hall", "Supreme Arch", "First Gate", "Second Gate",
            "Third Gate", "Fourth Gate", "Fifth Gate", "Sixth Gate", "Seventh Gate",
            "Eighth Gate", "Ninth Gate", "Final Trial", "Apex Altar", "Peak Sanctuary",
            "Ancestral Stage", "True Sanctuary", "Grand Summit", "Skyward Stair", "Starward Stair",
            "Cloudward Stair", "Meridian Spire", "Pulse Hall", "Soul Altar", "Dao Sanctuary",
            "Astral Dais", "Golden Sanctum", "Jade Arena", "Iron Terrace", "Marble Stele",
            "Obsidian Arena", "Silver Cloister", "Crimson Arena", "Azure Sanctum", "Verdant Cloister"
        ],
    };

    const V2_SOURCE_KEYS = {
        "general": [0x51a7c, 0x9b2d1, 0x3f84e, 0xc7415, 0x6a93d, 0xe17c0],
        "dark-merchant": [0x74d1a, 0x2c6f4, 0xb8359, 0x4e90c, 0xd25a1, 0x83b46],
        "senior-cultivator": [0x39e2b, 0x8a17d, 0x5c4b8, 0xf2814, 0x1d7a6, 0xa963c],
    };

    const N_A = V2_PREFIX_A.length;     // 300
    const N_B = V2_PREFIX_B.length;     // 300
    const N_MAT = V2_MATERIAL_MOD.length; // 300
    const N_FORM = V2_RELIC_FORMS.length; // 180
    const N_EPOCH = 120;
    const V2_SPACE = N_A * N_B * N_MAT * N_FORM * N_EPOCH; // 583,200,000,000 (< 2^40 = 1,099,511,627,776)

    // O(1) inverse maps for V2
    const V2_IDX_A = new Map(V2_PREFIX_A.map((w, i) => [w, i]));
    const V2_IDX_B = new Map(V2_PREFIX_B.map((w, i) => [w, i]));
    const V2_IDX_MAT = new Map(V2_MATERIAL_MOD.map((w, i) => [w, i]));
    const V2_IDX_FORM = new Map(V2_RELIC_FORMS.map((w, i) => [w, i]));
    const V2_EPOCH_LOOKUP = new Map();
    Object.entries(V2_EPOCHS_BY_SOURCE).forEach(([src, list]) => {
        list.forEach((ep, idx) => V2_EPOCH_LOOKUP.set(ep, { source: src, idx }));
    });

    // -------------------------------------------------------------------------
    // V1 BACKWARD-COMPATIBILITY TABLES (for any pre-existing saved V1 items)
    // -------------------------------------------------------------------------
    const V1_PREFIX_A = [
        "Azure", "Crimson", "Verdant", "Frost", "Ember", "Thunder", "Obsidian", "Silver", "Golden", "Jade",
        "Cloud", "Star", "Moon", "Sun", "Mist", "Storm", "Gale", "River", "Stone", "Iron",
        "Copper", "Amber", "Dawn", "Dusk", "Night", "Void", "Astral", "Lotus", "Crane", "Dragon",
        "Phoenix", "Tiger", "Serpent", "Raven", "Kirin", "Tortoise", "Pine", "Bamboo", "Willow", "Plum",
        "Orchid", "Peony", "Ash", "Snow", "Glacier", "Rime", "Cinder", "Flame", "Spark", "Brook",
        "Tide", "Ocean", "Spring", "Peak", "Ridge", "Canyon", "Valley", "Cliff", "Moss", "Fern",
        "Dew", "Rain", "Hail", "Blaze", "Pyre", "Hearth", "Lantern", "Shadow", "Eclipse", "Twilight",
        "Zenith", "Celestial", "Imperial", "Sovereign", "Elder", "Ancestral", "Ancient", "Sacred", "Spirit", "Mystic",
        "Prime", "Deep", "Silent", "Calm", "Steady", "Fierce", "Swift", "True", "Clear", "Pure",
        "Bright", "Dark", "Pale", "Vermilion", "Scarlet", "Cobalt", "Indigo", "Violet", "Ochre", "Ivory"
    ];
    const V1_PREFIX_B = [
        "Born", "Veined", "Touched", "Forged", "Carved", "Sealed", "Bound", "Woven", "Tempered", "Cast",
        "Refined", "Quenched", "Etched", "Chiseled", "Gilded", "Lacquered", "Polished", "Cut", "Shaped", "Crowned",
        "Cooled", "Kindled", "Blessed", "Steeped", "Soaked", "Inlaid", "Burnished", "Brazed", "Turned", "Strung",
        "Crested", "Winged", "Coiled", "Fanged", "Horned", "Clawed", "Scaled", "Feathered", "Rooted", "Leafed",
        "Bloomed", "Censed", "Lit", "Veiled", "Cloaked", "Mantled", "Girded", "Belted", "Ringed", "Linked",
        "Chained", "Edged", "Honed", "Keen", "Hollow", "Core", "Heart", "Soul", "Pulse", "Breath",
        "Step", "Stride", "Dance", "Flight", "Surge", "Tide", "Current", "Stream", "Drift", "Whisper",
        "Echo", "Chime", "Toll", "Hum", "Song", "Verse", "Script", "Rune", "Glyph", "Mark",
        "Sigil", "Oath", "Vow", "Guard", "Warden", "Sentry", "Watch", "Beacon", "Path", "Gate",
        "Vault", "Chamber", "Archive", "Shrine", "Altar", "Peak", "Crest", "Anchor", "Mirror", "Scale"
    ];
    const V1_MATERIAL_MOD = [
        "Spirit", "Qi", "Dao", "Immortal", "Mortal", "Heavenly", "Earthly", "Mountain", "Forest", "Meadow",
        "Swamp", "Desert", "Arctic", "Lunar", "Solar", "Stellar", "Comet", "Nebula", "Cosmos", "Horizon",
        "Thunderbolt", "Lightning", "Tempest", "Whirlwind", "Zephyr", "Breeze", "Monsoon", "Deluge", "Torrent", "Cascade",
        "Glacial", "Permafrost", "Hoarfrost", "Blizzard", "Infernal", "Volcanic", "Magma", "Furnace", "Solaris", "Radiant",
        "Umbral", "Phantom", "Wraith", "Nether", "Abyssal", "Midnight", "Stygian", "Gloaming", "Vesper", "Nocturne",
        "Emerald", "Sapphire", "Ruby", "Amethyst", "Topaz", "Onyx", "Quartz", "Opal", "Beryl", "Garnet",
        "Mithril", "Stariron", "Bronze", "Brass", "Pewter", "Basalt", "Granite", "Marble", "Slate", "Flint",
        "Ironwood", "Sandalwood", "Cedar", "Cypress", "Rosewood", "Ebony", "Ginseng", "Lingzhi", "Silk", "Hemp",
        "Gossamer", "Velvet", "Brocade", "Damask", "Parchment", "Vellum", "Bone", "Horn", "Ivory", "Shell",
        "Coral", "Pearl", "Cinnabar", "Mercury", "Sulfur", "Nitre", "Alum", "Chalk", "Ochre", "Verdigris"
    ];
    const V1_RELIC_FORMS = [
        "Sword", "Blade", "Sabre", "Katana", "Greatsword", "Spear", "Glaive", "Halberd", "Lance", "Trident",
        "Staff", "Rod", "Scepter", "Bow", "Crossbow", "Dagger", "Knife", "Dirk", "Axe", "Cleaver",
        "Hammer", "Mace", "Scythe", "Sickle", "Whip", "Chain", "Hook", "Shield", "Aegis", "Buckler",
        "Bracer", "Gauntlet", "Glove", "Pauldron", "Armor", "Helmet", "Helm", "Hood", "Crown", "Diadem",
        "Tiara", "Coronet", "Mask", "Visage", "Blindfold", "Hairpin", "Needle", "Bodkin", "Robe", "Cloak",
        "Mantle", "Shawl", "Cape", "Tunic", "Vest", "Sash", "Belt", "Buckle", "Girdle", "Boots",
        "Sandals", "Greaves", "Ring", "Signet", "Band", "Circlet", "Bangle", "Bracelet", "Anklet", "Necklace",
        "Torc", "Collar", "Pendant", "Brooch", "Locket", "Rosary", "Mala", "Seal", "Stamp", "Medallion",
        "Sigil", "Plaque", "Scroll", "Manual", "Sutra", "Codex", "Canon", "Tome", "Tablet", "Chronicle",
        "Lantern", "Censer", "Cauldron", "Gourd", "Vial", "Chalice", "Compass", "Astrolabe", "Mirror", "Bell"
    ];
    const V1_EPOCHS_BY_SOURCE = {
        "general": [
            "the Nine Valleys", "Clear Springs", "Drifting Clouds", "Morning Pines", "Quiet Streams",
            "Green Ridges", "the River Gate", "Jade Terraces", "Early Frost", "Warm Hearths"
        ],
        "dark-merchant": [
            "Black Smoke", "Hollow Oaths", "Crimson Ledger", "Ash Alley", "Cold Blood",
            "Shadow Contracts", "Midnight Coin", "Buried Crowns", "Withered Roots", "Silent Debts"
        ],
        "senior-cultivator": [
            "the First Peak", "Ancestral Dao", "High Heavens", "Sovereign Trial", "Elder Steps",
            "Golden Court", "Unbroken Stance", "Prime Meridian", "Immortal Gate", "Supreme Verdict"
        ],
    };
    const V1_FEISTEL_MASK_15 = 0x7fff;
    const V1_SOURCE_KEYS = {
        "general": [0x51a7c3, 0x9b2d17, 0x3f84e1, 0xc7415b, 0x6a93d2, 0xe17c09],
        "dark-merchant": [0x74d1a9, 0x2c6f43, 0xb83591, 0x4e90c7, 0xd25a1f, 0x83b46e],
        "senior-cultivator": [0x39e2b5, 0x8a17d9, 0x5c4b83, 0xf2814d, 0x1d7a64, 0xa963c1],
    };
    const V1_IDX_A = new Map(V1_PREFIX_A.map((w, i) => [w, i]));
    const V1_IDX_B = new Map(V1_PREFIX_B.map((w, i) => [w, i]));
    const V1_IDX_MAT = new Map(V1_MATERIAL_MOD.map((w, i) => [w, i]));
    const V1_IDX_FORM = new Map(V1_RELIC_FORMS.map((w, i) => [w, i]));
    const V1_EPOCH_LOOKUP = new Map();
    Object.entries(V1_EPOCHS_BY_SOURCE).forEach(([src, list]) => {
        list.forEach((ep, idx) => V1_EPOCH_LOOKUP.set(ep, { source: src, idx }));
    });
    const V1_FORM_DESC = [
        "A spirit-tempered relic bearing faint meridian inscriptions.",
        "An heirloom piece humming calmly in harmony with inner qi.",
        "Finely worked craftsmanship refined across years of secluded cultivation.",
        "A prized artifact said to steady breathing and sharpen intent.",
        "An antique treasure condensed with quiet essence from elder vaults.",
        "A balanced cultivation tool shaped for long journeys and fierce duels.",
    ];

    // -------------------------------------------------------------------------
    // SHARED TIER & STAT RANGES
    // -------------------------------------------------------------------------
    const TIER_BANDS = [
        { tier: "Common", start: 0, count: 300000000 },
        { tier: "Uncommon", start: 300000000, count: 250000000 },
        { tier: "Rare", start: 550000000, count: 200000000 },
        { tier: "Epic", start: 750000000, count: 150000000 },
        { tier: "Legendary", start: 900000000, count: 70000000 },
        { tier: "Mythical", start: 970000000, count: 30000000 },
    ];

    const TIER_STAT_RANGES = {
        Common:    { str: [1, 8],     vit: [1, 8],     dodge: [0.01, 0.01], life: [1, 3],   xp: [0.01, 0.02], ep: [0.01, 0.02], qi: [2, 7],     qpa: [0, 0],   regen: [0.005, 0.01],  sell: [18, 72],     mkt: [900, 2600],         sp: [1800, 5200],       dq: [1, 4] },
        Uncommon:  { str: [4, 18],    vit: [4, 19],    dodge: [0.01, 0.02], life: [1, 6],   xp: [0.02, 0.03], ep: [0.02, 0.05], qi: [5, 18],    qpa: [0, 0],   regen: [0.01, 0.02],   sell: [38, 190],    mkt: [4800, 12000],      sp: [6500, 16000],      dq: [4, 10] },
        Rare:      { str: [14, 52],   vit: [14, 52],   dodge: [0.01, 0.03], life: [3, 14],  xp: [0.03, 0.06], ep: [0.05, 0.09], qi: [10, 32],   qpa: [1, 3],   regen: [0.02, 0.035],  sell: [95, 520],    mkt: [28000, 68000],     sp: [18000, 68000],     dq: [12, 36] },
        Epic:      { str: [36, 128],  vit: [36, 126],  dodge: [0.02, 0.04], life: [8, 28],  xp: [0.06, 0.10], ep: [0.09, 0.15], qi: [18, 58],   qpa: [2, 5],   regen: [0.035, 0.06],  sell: [220, 1320],  mkt: [240000, 560000],   sp: [85000, 390000],    dq: [45, 160] },
        Legendary: { str: [95, 240],  vit: [95, 245],  dodge: [0.02, 0.05], life: [18, 54], xp: [0.10, 0.16], ep: [0.16, 0.24], qi: [32, 104],  qpa: [4, 9],   regen: [0.06, 0.10],   sell: [640, 3200],  mkt: [2400000, 5500000], sp: [460000, 3600000],  dq: [190, 695] },
        Mythical:  { str: [180, 440], vit: [175, 445], dodge: [0.04, 0.06], life: [30, 86], xp: [0.17, 0.24], ep: [0.25, 0.35], qi: [58, 164],  qpa: [7, 12],  regen: [0.10, 0.16],   sell: [1300, 6200], mkt: [28000000, 70000000], sp: [4800000, 58000000], dq: [850, 5500] },
    };

    // -------------------------------------------------------------------------
    // COMBINATORIAL MULTI-CLAUSE DESCRIPTION & LORE ENGINE
    // Produces 450,000,000+ rich, stat-faithful descriptions with zero repetition.
    // -------------------------------------------------------------------------
    const DESC_CRAFT_OPENERS = [
        "Tempered over willow-charcoal embers",
        "Shaped during a late-autumn mountain chill",
        "Wrought inside an unnamed valley workshop",
        "Condensed across seven slow tidal cycles",
        "Formed by folding condensed mineral veins",
        "Drawn out in silent seclusion beneath tall pines",
        "Patterned after ancient meridian diagrams",
        "Crafted when lightning brushed the western eaves",
        "Set gently within cool springwater clay",
        "Worked by steady hands under a crescent moon",
        "Hammered lightly at dawn before birdsong woke",
        "Measured out with silver calipers and patient breath",
        "Refined through nine patient passages of flame",
        "Carved patiently from a single unbroken seam",
        "Finished with wax plucked from high mountain hives",
        "Etched along fine hairline channels",
        "Smoothed across dry river whetstones",
        "Lined internally with hair-thin spirit filament",
        "Annealed inside a buried stone kiln",
        "Sealed at midnight beside a smoking brazier",
        "Joined cleanly without a single visible peg",
        "Inscribed while chanting quiet breath-calming verse",
        "Polished over weeks with crushed river shell",
        "Steeped briefly in distilled frost dew",
        "Bound tightly during the turning of the solstice",
        "Coaxed into form under a patient elder gaze",
        "Cast slowly so bubbles could rise and clear",
        "Layered like river-slate from rim to heart",
        "Turned cleanly on a foot-driven stone lathe",
        "Weighted intentionally toward its quiet center",
        "Balanced carefully along an unseen meridian axis",
        "Gently smoked over fragrant dried cypress bark",
        "Molded from dense sediment gathered after floodtide",
        "Filed down until every edge caught lanternlight",
        "Set to cure beside an underground hot spring",
        "Struck nine times with a horn-faced mallet",
        "Dipped repeatedly in clear resin and fine ash",
        "Burnished until morning haze slipped cleanly off",
        "Trimmed neatly along old workshop patterns",
        "Pierced with needle-fine vents for ambient qi"
    ];

    const DESC_FORM_PHRASES = [
        "this weathered relic",
        "this fine cultivation piece",
        "this heirloom artifact",
        "this tightly balanced curio",
        "this cleanly proportioned instrument",
        "this spirit-veined treasure",
        "this compact travel relic",
        "this finely finished implement",
        "this dense, settled artifact",
        "this quietly resonant work"
    ];

    const DESC_RESONANCES = [
        "hums faintly whenever inner qi moves through the palms.",
        "sheds tiny cool motes if brushed by morning wind.",
        "grows pleasantly warm against the wrist during circulation.",
        "keeps a steady, low chime locked inside its core.",
        "turns rain and stray dust aside without leaving a streak.",
        "draws thin wisps of ambient mist toward its surface.",
        "throws pale concentric gleams when held near lamplight.",
        "feels noticeably heavier during heated combat stances.",
        "quiets uneven breathing the moment it settles at your side.",
        "retains a crisp scent of crushed pine and cold stone.",
        "answers subtle fingertip pressure with a soft, clean click.",
        "stays cool even beneath scorching midsummer sun.",
        "carries fine hairlines that glow faintly at twilight.",
        "whispers like dry bamboo leaves before a storm breaks.",
        "collects dew faster than surrounding rock at sunrise.",
        "anchors stray thoughts when held before meditation.",
        "rings with an unhurried tone long after being set down.",
        "catches stray sparks and dissipates them effortlessly.",
        "matches the rhythm of slow, disciplined footsteps.",
        "gleams with an inward sheen untouched by decades of dust.",
        "radiates calm, measured stillness across a three-pace circle.",
        "trembles softly when fierce spiritual pressure draws near.",
        "holds its temperature through freezing mountain passes.",
        "shows tiny cloudlike flecks floating deep beneath its surface.",
        "exhales faint traces of clean mineral fragrance.",
        "settles naturally into the hollow of an open palm.",
        "leaves an unbroken ripple in still water placed beside it.",
        "draws scattered aura inward without disturbing your cadence.",
        "brightens a fraction whenever breath deepens cleanly.",
        "carries an unyielding poise prized by wandering disciples.",
        "channels stray heat back into steady circulation.",
        "sits so light upon the belt you nearly forget its weight.",
        "casts crisp, silver-rimmed shadows under evening stars.",
        "ripples quietly with layered veins tucked inside its grain.",
        "gives back twice the steadiness you invest into it.",
        "turns pale along the rim whenever thin rain gathers."
    ];

    const DESC_STAT_LORE = {
        strength: [
            "Channeling breath into it lends heavier momentum to close-range strikes.",
            "Every swing carried alongside it lands with sharper cracking force.",
            "Its dense core concentrates physical strength cleanly at impact.",
            "Warriors favor it for turning cautious jabs into bone-shaking blows.",
            "Wearing it during drills reinforces tendon recoil and burst power.",
            "Muscles recover speed faster after committing to an all-out thrust.",
            "Fierce practitioners prize the crisp follow-through it grants to every stance.",
            "It narrows wasted shoulder drift so each strike arrives squarely."
        ],
        vitality: [
            "Keeping it close fortifies blood and marrow against sudden shock.",
            "Outer meridians absorb heavy blows without shaking your guard.",
            "Long bouts feel less draining while its steady pulse underpins your lungs.",
            "Vitality rebounds calmly even after bruised ribs and ragged breath.",
            "Its grounding weight holds stances firm when fierce impacts land.",
            "Bruises and minor sprains fade noticeably quicker under its influence.",
            "Elders recommend such pieces for surviving protracted attrition duels.",
            "It knits stubborn resilience straight through the lower meridians."
        ],
        dodge: [
            "Footwork turns brisk and effortless when shifting out of danger.",
            "It trims clumsy hesitation from sidesteps and backward vaults.",
            "Slight twists of the waist carry enough speed to slip glancing edges.",
            "Scouts value how cleanly it lightens turns across uneven stone.",
            "Even cramped quarters leave room to duck past sweeping blows.",
            "Breath stays tucked neatly while weaving through rapid exchanges.",
            "Its airy balance shaves precious fractions off every evasive dash.",
            "Opponents often find their strikes biting nothing but swirling hem."
        ],
        lifespan: [
            "Sustained contact gently nourishes kidney essence and extends mortal years.",
            "Alchemists note it slows hair-whitening fatigue across harsh winters.",
            "Long-lived hermits keep similar relics to guard vital root against decay.",
            "It calms frantic pulse rates so decades wear lightly on the frame.",
            "Sleep grows deeper and waking breath steadier under its mild warmth.",
            "Meridian channels age noticeably slower while paired with daily stillness.",
            "Its mild vitality guards the marrow from draining seasonal chill.",
            "Stewarding it over many years leaves spirit clearer and steps unbent."
        ],
        xpMultiplier: [
            "Repetitive martial forms sink deeper into muscle memory after each cycle.",
            "Hands settle onto proper posture quickly during long training sessions.",
            "Techniques sharpen faster as stray motion falls away on its own.",
            "Instructors prize it for cutting months off awkward foundational drills.",
            "Daily labor and sect tasks yield surer progress without mental strain.",
            "Muscle and eye coordinate cleanly across hundreds of repeated strokes.",
            "It clears clumsy habits so practice turns brisk and methodical.",
            "Long hours at a forge or training post stay oddly fruitful."
        ],
        epiphany: [
            "Complex scripture passages unwind cleanly during quiet contemplation.",
            "Stubborn bottlenecks loosen sooner when breath settles beside its grain.",
            "Sharp insights arrive unforced in the hush after exhausting forms.",
            "Scholars treasure how briskly it parts cloudy reasoning.",
            "Fine meridian knots reveal themselves effortlessly to inward sight.",
            "Realization dawns cleaner at the crest of difficult realm trials.",
            "Scattered notes fit together into one lucid thread under its calm aura.",
            "Its quiet clarity widens comprehension of subtle Dao principles."
        ],
        flatQiPerSec: [
            "Surrounding spirit essence gathers swiftly along your dantian wall.",
            "Each inhale pulls noticeably thicker ambient qi into reserve.",
            "Cultivators notice smoother passive accumulation even while resting.",
            "It coaxes sluggish qi threads back into brisk daily circulation.",
            "Refining spirit pools feels steadier without risking erratic surges.",
            "Even thin outer-province aura pools patiently within reach.",
            "Continuous wear keeps inner reservoirs brimming ahead of breakthrough.",
            "Quiet circulation cycles yield a crisp surplus by dusk each day."
        ],
        flatQiPerSecPerAge: [
            "Decades of steady seasoning coax richer returns out of each passing year.",
            "Time itself deepens the bond, pulling firmer qi currents as age advances.",
            "Seasoned elders unlock far greater harvest from its quiet resonance.",
            "Every milestone birthday amplifies the gentle pull around its rim.",
            "Youthful hands feel a modest spark, yet old masters draw vast tides.",
            "Long companionship turns patient years into surging cultivation flow.",
            "The older its bearer grows, the fiercer its ambient harvest runs.",
            "Venerable meridians awaken dormant threads tucked deep inside the alloy."
        ],
        hpRegen: [
            "Warm restorative current threads gently through battered tissue between fights.",
            "Minor wounds knit closed at steady pace while walking wild roads or meditating.",
            "Its soothing vitality coaxes bruised meridians back to full strength over passing seasons.",
            "Field scouts prize how reliably it patches scrapes after fierce beast hunts."
        ],
    };

    const DESC_TIER_NOTES = {
        Common: [
            "Simple and dependable, it serves outer disciples well on first patrols.",
            "Practical workmanship marks it as sturdy everyday gear.",
            "Modest in shimmer yet rugged enough for long caravan roads.",
            "Though common on city stalls, few pieces remain this intact."
        ],
        Uncommon: [
            "A clear step above workshop fare, favored by seasoned sect runners.",
            "Its clean seams betray a craftsman well past apprentice rank.",
            "Discerning buyers spot its crisp luster immediately across a counter.",
            "Reliable through harsh seasons without losing edge or temper."
        ],
        Rare: [
            "Fine spirit veins thread inside, lifting it above mortal guild wares.",
            "Only patient artisans with real cultivation backing finish pieces so true.",
            "Collectors readily set aside silvered coffers for intact specimens.",
            "It retains unmistakable poise beside far louder courtly ornaments."
        ],
        Epic: [
            "Dense spirit condensation shimmers along every contour of its body.",
            "Inner-court veterans guard such heirlooms through decades of conflict.",
            "Its fierce resonance rarely surfaces in ordinary provincial markets.",
            "Crafted in scarcity, it endures strikes that snap common iron."
        ],
        Legendary: [
            "Ancient spirit marks crown its frame, prized across entire domains.",
            "Great sects record lineages of masters who bore such relics into battle.",
            "Mere fragments of comparable work spark fierce bidding wars.",
            "Even resting sealed inside velvet, its presence steadies an entire hall."
        ],
        Mythical: [
            "Tribulation-tempered and peerless, it stands among peak realm treasures.",
            "Legends speak of immortal hands refining only one such piece per era.",
            "Heavenly awe lingers softly along every etched groove and corner.",
            "Few living eyes ever behold a relic of this stature outside forbidden vaults."
        ],
    };

    const DESC_SOURCE_CLOSINGS = {
        "general": [
            "Recovered intact from an overgrown ruin outside the trade roads.",
            "Cataloged by traveling appraisers after surfacing in an estate clearance.",
            "Found tucked safely inside a cedar strongbox beneath old flagstones.",
            "Passed quietly through three merchant generations before reaching shelf.",
            "Unearthed beside dry spring stones during an autumn foundation dig.",
            "Verified clean by Imperial Exchange inspectors before release.",
            "Brought down from high mist trails by a retiring herbal gatherer.",
            "Preserved neatly wrapped in oiled linen for half a century.",
            "Rescued from a crumbling hillside pavilion ahead of summer landslides.",
            "Left unclaimed in a roadside inn cellar until recent inventory.",
            "Bartered eastward from remote ridge towns along dry salt routes.",
            "Found resting dry inside an earthen jar sealed with beeswax."
        ],
        "dark-merchant": [
            "Cleared quickly off a black ledger with original owner marks scraped thin.",
            "Smuggled below rice sacks out of a quarantined border warehouse.",
            "Bought quiet at an unlit midnight auction with no questions written.",
            "Stripped of family crests and wrapped tight in soot-blackened cloth.",
            "Handed over as silent collateral on a steep spirit-stone debt.",
            "Recovered from a scuttled river barge far downstream from tax posts.",
            "Listed under three false names before slipping into backroom stock.",
            "Smells faintly of cold ash and candle wax from long subterranean storage.",
            "Traded only in whisper-quiet corners where lanterns stay hooded.",
            "Pulled from a pawned iron chest nobody returned to redeem.",
            "It carries an eerie chill coveted by shadowy night cultivators.",
            "Faint nick marks show where an earlier hex seal was pried clean."
        ],
        "senior-cultivator": [
            "Yielded with courteous respect after your decisive victory in spar.",
            "Once hung beside an elder meditation mat atop mist-bound peaks.",
            "Unclasped directly from a seasoned cultivator's waist sash as wager.",
            "Passed down as proof of overcoming a fierce realm senior.",
            "Worn across dozens of mountain trials before changing hands fairly.",
            "Presented without grudge once your stance shattered his guard cleanly.",
            "Subtle calluses mark its grip from decades of disciplined upper-realm use.",
            "Entrusted by a defeated master who recognized surer resolve in your eyes.",
            "Long seasoned inside secluded spirit caves high above city smoke.",
            "Faint sword-intent echoes still cling to its frame from former seniors.",
            "Earned cleanly on the sparring stage rather than haggled for coin.",
            "Kept spotless inside jade silk since the senior's Core Formation days."
        ],
    };

    // Bounded runtime caches
    let staticIndexed = false;
    const STATIC_BY_NAME = new Map();
    const STATIC_MARKET_POOL = [];
    const STATIC_EVENT_BY_TIER = { Common: [], Uncommon: [], Rare: [] };
    const STATIC_DARK_LOW = [];
    const STATIC_DARK_HIGH = [];
    const STATIC_SENIOR_POOL = [];
    const DECODED_CACHE = new Map();

    function ensureStaticIndex() {
        if (staticIndexed) return;
        if (typeof huntItemData === "undefined" || !Array.isArray(huntItemData)) return;
        staticIndexed = true;
        for (let i = 0; i < huntItemData.length; i++) {
            const it = huntItemData[i];
            if (!it || !it.name) continue;
            STATIC_BY_NAME.set(it.name, it);
            if (!it.eventExclusive) {
                STATIC_MARKET_POOL.push(it);
                if (STATIC_EVENT_BY_TIER[it.tier]) STATIC_EVENT_BY_TIER[it.tier].push(it);
            } else if (it.eventSource === "dark-merchant") {
                if (["Common", "Uncommon", "Rare"].includes(it.tier)) STATIC_DARK_LOW.push(it);
                else STATIC_DARK_HIGH.push(it);
            } else if (it.eventSource === "senior-cultivator") {
                STATIC_SENIOR_POOL.push(it);
            }
        }
    }

    // -------------------------------------------------------------------------
    // 40-BIT SYMMETRIC FEISTEL CIPHER ON [0, V2_SPACE) (Exact IEEE-754 integer math)
    // Two 20-bit halves: l, r in [0, 1048575]. Total space = 583,200,000,000 (< 2^40).
    // -------------------------------------------------------------------------
    const HALF_20_MOD = 1048576; // 2^20
    const HALF_20_MASK = 0xfffff;

    function feistelF20(half20, roundKey) {
        let x = Math.imul((half20 ^ roundKey) >>> 0, 0x45d9f3b) >>> 0;
        x = Math.imul((x ^ (x >>> 15)) >>> 0, 0x27d4eb2d) >>> 0;
        return (x ^ (x >>> 12)) & HALF_20_MASK;
    }

    function feistelPermute40(val, source) {
        const keys = V2_SOURCE_KEYS[source] || V2_SOURCE_KEYS.general;
        let x = val;
        do {
            let l = Math.floor(x / HALF_20_MOD);
            let r = x - l * HALF_20_MOD;
            for (let round = 0; round < 6; round++) {
                const nextR = (l ^ feistelF20(r, keys[round])) & HALF_20_MASK;
                l = r;
                r = nextR;
            }
            x = l * HALF_20_MOD + r;
        } while (x >= V2_SPACE);
        return x;
    }

    function feistelInvert40(val, source) {
        const keys = V2_SOURCE_KEYS[source] || V2_SOURCE_KEYS.general;
        let x = val;
        do {
            let l = Math.floor(x / HALF_20_MOD);
            let r = x - l * HALF_20_MOD;
            for (let round = 5; round >= 0; round--) {
                const prevL = (r ^ feistelF20(l, keys[round])) & HALF_20_MASK;
                r = l;
                l = prevL;
            }
            x = l * HALF_20_MOD + r;
        } while (x >= V2_SPACE);
        return x;
    }

    // Legacy V1 30-bit Feistel
    function v1FeistelF15(half, roundKey) {
        let x = Math.imul((half ^ roundKey) >>> 0, 0x45d9f3b) >>> 0;
        x = Math.imul((x ^ (x >>> 15)) >>> 0, 0x27d4eb2d) >>> 0;
        return (x ^ (x >>> 16)) & V1_FEISTEL_MASK_15;
    }

    function v1FeistelPermute30(val, source) {
        const keys = V1_SOURCE_KEYS[source] || V1_SOURCE_KEYS.general;
        let x = val >>> 0;
        do {
            let l = (x >>> 15) & V1_FEISTEL_MASK_15;
            let r = x & V1_FEISTEL_MASK_15;
            for (let round = 0; round < 6; round++) {
                const nextR = l ^ v1FeistelF15(r, keys[round]);
                l = r;
                r = nextR;
            }
            x = ((l << 15) | r) >>> 0;
        } while (x >= POOL_SIZE);
        return x;
    }

    function v1FeistelInvert30(val, source) {
        const keys = V1_SOURCE_KEYS[source] || V1_SOURCE_KEYS.general;
        let x = val >>> 0;
        do {
            let l = (x >>> 15) & V1_FEISTEL_MASK_15;
            let r = x & V1_FEISTEL_MASK_15;
            for (let round = 5; round >= 0; round--) {
                const prevL = r ^ v1FeistelF15(l, keys[round]);
                r = l;
                l = prevL;
            }
            x = ((l << 15) | r) >>> 0;
        } while (x >= POOL_SIZE);
        return x;
    }

    function tierFromRawId(rawId) {
        for (let i = 0; i < TIER_BANDS.length; i++) {
            const b = TIER_BANDS[i];
            if (rawId < b.start + b.count) return b.tier;
        }
        return "Common";
    }

    function makeRng(seed) {
        let a = (seed >>> 0) || 1;
        return function () {
            a = (a + 0x6d2b79f5) >>> 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function randInt(rng, min, max) {
        if (max <= min) return min;
        return min + Math.floor(rng() * (max - min + 1));
    }

    function randFloat(rng, min, max, decimals) {
        if (max <= min) return Number(min.toFixed(decimals));
        return Number((min + rng() * (max - min)).toFixed(decimals));
    }

    function rollStatsForItem(source, safeId, tier) {
        const r = TIER_STAT_RANGES[tier] || TIER_STAT_RANGES.Common;
        const sourceSalt = source === "dark-merchant" ? 0x9e3779b9 : (source === "senior-cultivator" ? 0x7f4a7c15 : 0x243f6a88);
        const rng = makeRng((safeId ^ sourceSalt) >>> 0);

        const powerBias = source === "general" ? 1.0 : 1.08;
        const strength = rng() < 0.85 ? Math.round(randInt(rng, r.str[0], r.str[1]) * powerBias) : 0;
        const vitality = rng() < 0.85 ? Math.round(randInt(rng, r.vit[0], r.vit[1]) * powerBias) : 0;
        const dodge = rng() < 0.65 ? randFloat(rng, r.dodge[0], r.dodge[1], 2) : 0;
        const lifespan = rng() < 0.7 ? randInt(rng, r.life[0], r.life[1]) : 0;
        const xpMultiplier = rng() < 0.65 ? randFloat(rng, r.xp[0], r.xp[1], 2) : 0;
        const epiphany = rng() < 0.6 ? randFloat(rng, r.ep[0], r.ep[1], 2) : 0;
        const flatQiPerSec = rng() < 0.65 ? randInt(rng, r.qi[0], r.qi[1]) : 0;
        const flatQiPerSecPerAge = r.qpa[1] > 0 && rng() < 0.55 ? randInt(rng, r.qpa[0], r.qpa[1]) : 0;

        const ensureStr = (!strength && !vitality && !dodge && !lifespan && !xpMultiplier && !epiphany && !flatQiPerSec)
            ? randInt(rng, r.str[0], r.str[1])
            : strength;

        const sellPrice = randInt(rng, r.sell[0], r.sell[1]);
        const marketPrice = source === "general" ? randInt(rng, r.mkt[0], r.mkt[1]) : 0;
        const shadowPrice = source === "dark-merchant" ? randInt(rng, r.sp[0], r.sp[1]) : 0;
        const demonicPrice = source === "dark-merchant" ? randInt(rng, r.dq[0], r.dq[1]) : 0;
        const hpRegen = rng() < 0.45 ? randFloat(rng, r.regen[0], r.regen[1], 3) : 0;

        return {
            strength: ensureStr,
            vitality,
            dodge,
            lifespan,
            xpMultiplier,
            epiphany,
            flatQiPerSec,
            flatQiPerSecPerAge,
            hpRegen,
            sellPrice,
            marketPrice,
            shadowPrice,
            demonicPrice,
        };
    }

    function buildRichDescription(source, safeId, perm, tier, formName, matName, stats) {
        // Independent mixed hashes derived from 40-bit perm + safeId so every neighbor item reads differently
        const h1 = ((safeId ^ Math.imul((perm % 0x7fffffff) + 1, 0x9e3779b1)) >>> 0);
        const h2 = (Math.imul(h1 ^ 0x85ebca6b, 0xc2b2ae35) >>> 0);
        const h3 = (Math.imul(h2 ^ 0x27d4eb2f, 0x165667b1) >>> 0);

        const opener = DESC_CRAFT_OPENERS[h1 % DESC_CRAFT_OPENERS.length];
        const phrase = DESC_FORM_PHRASES[(h1 >>> 6) % DESC_FORM_PHRASES.length];
        const resonance = DESC_RESONANCES[(h1 >>> 12) % DESC_RESONANCES.length];
        const formLower = String(formName || "relic").toLowerCase();
        const matLower = String(matName || "spirit").toLowerCase();

        // Pick dominant rolled stat so lore matches the actual item stats
        const statCandidates = [];
        if (stats.strength > 0) statCandidates.push({ key: "strength", weight: stats.strength });
        if (stats.vitality > 0) statCandidates.push({ key: "vitality", weight: stats.vitality });
        if (stats.dodge > 0) statCandidates.push({ key: "dodge", weight: stats.dodge * 2200 });
        if (stats.lifespan > 0) statCandidates.push({ key: "lifespan", weight: stats.lifespan * 5 });
        if (stats.xpMultiplier > 0) statCandidates.push({ key: "xpMultiplier", weight: stats.xpMultiplier * 900 });
        if (stats.epiphany > 0) statCandidates.push({ key: "epiphany", weight: stats.epiphany * 900 });
        if (stats.flatQiPerSec > 0) statCandidates.push({ key: "flatQiPerSec", weight: stats.flatQiPerSec * 2.5 });
        if (stats.flatQiPerSecPerAge > 0) statCandidates.push({ key: "flatQiPerSecPerAge", weight: stats.flatQiPerSecPerAge * 40 });
        if (stats.hpRegen > 0) statCandidates.push({ key: "hpRegen", weight: stats.hpRegen * 1800 });
        statCandidates.sort((a, b) => b.weight - a.weight);

        const chosenStatKey = statCandidates.length
            ? statCandidates[(h2 % Math.min(2, statCandidates.length))].key
            : "strength";
        const statList = DESC_STAT_LORE[chosenStatKey] || DESC_STAT_LORE.strength;
        const statSentence = statList[(h2 >>> 4) % statList.length];

        const tierList = DESC_TIER_NOTES[tier] || DESC_TIER_NOTES.Common;
        const tierSentence = tierList[(h3 % tierList.length)];
        const sourceList = DESC_SOURCE_CLOSINGS[source] || DESC_SOURCE_CLOSINGS.general;
        const sourceSentence = sourceList[(h3 >>> 4) % sourceList.length];

        const isPairForm = formLower === "boots" || formLower === "sandals" || formLower === "greaves" || formLower === "shoes" || formLower === "slippers";
        const formRef = isPairForm ? `this matched pair of ${matLower} ${formLower}` : `this ${matLower} ${formLower}`;
        const s1 = (h1 & 1)
            ? `${opener}, ${formRef} ${resonance}`
            : `${opener}, ${phrase} wrought of ${matLower} ${resonance}`;
        const tail = (h2 & 1) ? `${tierSentence} ${sourceSentence}` : `${sourceSentence} ${tierSentence}`;
        return `${s1} ${statSentence} ${tail}`;
    }

    function formatV2ItemName(aIdx, bIdx, matIdx, formIdx, epochIdx, source, perm) {
        const A = V2_PREFIX_A[aIdx];
        const B = V2_PREFIX_B[bIdx];
        const Mat = V2_MATERIAL_MOD[matIdx];
        const Form = V2_RELIC_FORMS[formIdx];
        const Epoch = V2_EPOCHS_BY_SOURCE[source][epochIdx];
        // Deterministic 4-way syntactic rotation (exact inverse parse via parseProceduralItemName)
        const pattern = perm % 4;
        if (pattern === 0) return `${A}-${B} ${Mat} ${Form} of ${Epoch}`;
        if (pattern === 1) return `${A} ${Mat}-${B} ${Form} of ${Epoch}`;
        if (pattern === 2) return `${Epoch}'s ${A}-${B} ${Mat} ${Form}`;
        return `${A}-${B} ${Form} of ${Mat} ${Epoch}`;
    }

    function decodeV2Item(source, rawId) {
        const src = V2_EPOCHS_BY_SOURCE[source] ? source : "general";
        const safeId = Math.max(0, Math.min(POOL_SIZE - 1, Math.floor(Number(rawId) || 0)));
        const procRef = `v2:${src}:${safeId}`;
        const cached = DECODED_CACHE.get(procRef);
        if (cached) return cached;

        const perm = feistelPermute40(safeId, src);
        // Mixed-radix unpack: 300 * 300 * 300 * 180 * 120 = 583,200,000,000
        let q = perm;
        const epochIdx = q % N_EPOCH;
        q = (q - epochIdx) / N_EPOCH;
        const formIdx = q % N_FORM;
        q = (q - formIdx) / N_FORM;
        const matIdx = q % N_MAT;
        q = (q - matIdx) / N_MAT;
        const bIdx = q % N_B;
        const aIdx = Math.floor((q - bIdx) / N_B) % N_A;

        const name = formatV2ItemName(aIdx, bIdx, matIdx, formIdx, epochIdx, src, perm);
        const tier = tierFromRawId(safeId);
        const stats = rollStatsForItem(src, safeId, tier);
        const description = buildRichDescription(src, safeId, perm, tier, V2_RELIC_FORMS[formIdx], V2_MATERIAL_MOD[matIdx], stats);

        const item = {
            name,
            tier,
            description,
            strength: stats.strength,
            vitality: stats.vitality,
            dodge: stats.dodge,
            lifespan: stats.lifespan,
            xpMultiplier: stats.xpMultiplier,
            epiphany: stats.epiphany,
            flatQiPerSec: stats.flatQiPerSec,
            flatQiPerSecPerAge: stats.flatQiPerSecPerAge,
            hpRegen: stats.hpRegen,
            sellPrice: stats.sellPrice,
            marketPrice: stats.marketPrice,
            dropChance: 0,
            eventExclusive: src !== "general",
            eventSource: src === "general" ? undefined : src,
            shadowPrice: src === "dark-merchant" ? stats.shadowPrice : undefined,
            demonicPrice: src === "dark-merchant" ? stats.demonicPrice : undefined,
            procRef,
            procId: safeId,
            procSource: src,
            icon: "gem",
        };

        if (DECODED_CACHE.size >= 512) {
            const firstKey = DECODED_CACHE.keys().next().value;
            DECODED_CACHE.delete(firstKey);
        }
        DECODED_CACHE.set(procRef, item);
        return item;
    }

    function decodeV1LegacyItem(source, rawId) {
        const src = V1_EPOCHS_BY_SOURCE[source] ? source : "general";
        const safeId = Math.max(0, Math.min(POOL_SIZE - 1, Math.floor(Number(rawId) || 0)));
        const procRef = `${src}:${safeId}`;
        const cached = DECODED_CACHE.get(procRef);
        if (cached) return cached;

        const perm = v1FeistelPermute30(safeId, src);
        const epochIdx = perm % 10;
        let q = (perm - epochIdx) / 10;
        const formIdx = q % 100;
        q = (q - formIdx) / 100;
        const matIdx = q % 100;
        q = (q - matIdx) / 100;
        const bIdx = q % 100;
        const aIdx = Math.floor(q / 100) % 100;

        const name = `${V1_PREFIX_A[aIdx]}-${V1_PREFIX_B[bIdx]} ${V1_MATERIAL_MOD[matIdx]} ${V1_RELIC_FORMS[formIdx]} of ${V1_EPOCHS_BY_SOURCE[src][epochIdx]}`;
        const tier = tierFromRawId(safeId);
        const stats = rollStatsForItem(src, safeId, tier);
        const descBase = V1_FORM_DESC[(safeId + formIdx) % V1_FORM_DESC.length];
        const sourceTag = src === "dark-merchant"
            ? " A black-market curio suffused with restrained shadow qi."
            : (src === "senior-cultivator" ? " A peak relic surrendered in honorable duel." : "");

        const item = {
            name,
            tier,
            description: `${descBase}${sourceTag}`,
            strength: stats.strength,
            vitality: stats.vitality,
            dodge: stats.dodge,
            lifespan: stats.lifespan,
            xpMultiplier: stats.xpMultiplier,
            epiphany: stats.epiphany,
            flatQiPerSec: stats.flatQiPerSec,
            flatQiPerSecPerAge: stats.flatQiPerSecPerAge,
            hpRegen: stats.hpRegen,
            sellPrice: stats.sellPrice,
            marketPrice: stats.marketPrice,
            dropChance: 0,
            eventExclusive: src !== "general",
            eventSource: src === "general" ? undefined : src,
            shadowPrice: src === "dark-merchant" ? stats.shadowPrice : undefined,
            demonicPrice: src === "dark-merchant" ? stats.demonicPrice : undefined,
            procRef,
            procId: safeId,
            procSource: src,
            icon: "gem",
        };

        if (DECODED_CACHE.size >= 512) {
            const firstKey = DECODED_CACHE.keys().next().value;
            DECODED_CACHE.delete(firstKey);
        }
        DECODED_CACHE.set(procRef, item);
        return item;
    }

    function decodeProceduralItem(source, rawId) {
        return decodeV2Item(source, rawId);
    }

    function parseProceduralRef(ref) {
        if (typeof ref !== "string") return null;
        if (ref.startsWith("v2:")) {
            const rest = ref.slice(3);
            const idx = rest.indexOf(":");
            if (idx <= 0) return null;
            const src = rest.slice(0, idx);
            const rawId = Number(rest.slice(idx + 1));
            if (!V2_EPOCHS_BY_SOURCE[src] || !Number.isInteger(rawId) || rawId < 0 || rawId >= POOL_SIZE) return null;
            return decodeV2Item(src, rawId);
        }
        const idx = ref.indexOf(":");
        if (idx <= 0) return null;
        const src = ref.slice(0, idx);
        const rawId = Number(ref.slice(idx + 1));
        if (!V1_EPOCHS_BY_SOURCE[src] || !Number.isInteger(rawId) || rawId < 0 || rawId >= POOL_SIZE) return null;
        return decodeV1LegacyItem(src, rawId);
    }

    function packV2AndDecode(aIdx, bIdx, matIdx, formIdx, epInfo) {
        if (aIdx === undefined || bIdx === undefined || matIdx === undefined || formIdx === undefined || !epInfo) {
            return null;
        }
        const perm = (((((aIdx * N_B + bIdx) * N_MAT + matIdx) * N_FORM + formIdx) * N_EPOCH) + epInfo.idx);
        const rawId = feistelInvert40(perm, epInfo.source);
        return decodeV2Item(epInfo.source, rawId);
    }

    function parseV2ItemName(name) {
        if (typeof name !== "string") return null;

        // Pattern 2: `${Epoch}'s ${A}-${B} ${Mat} ${Form}`
        const possIdx = name.indexOf("'s ");
        if (possIdx > 0 && name.indexOf(" of ") === -1) {
            const epoch = name.slice(0, possIdx);
            const epInfo = V2_EPOCH_LOOKUP.get(epoch);
            if (!epInfo) return null;
            const parts = name.slice(possIdx + 3).split(" ");
            if (parts.length !== 3) return null;
            const dash = parts[0].indexOf("-");
            if (dash <= 0) return null;
            const wordA = parts[0].slice(0, dash);
            const wordB = parts[0].slice(dash + 1);
            return packV2AndDecode(
                V2_IDX_A.get(wordA),
                V2_IDX_B.get(wordB),
                V2_IDX_MAT.get(parts[1]),
                V2_IDX_FORM.get(parts[2]),
                epInfo
            );
        }

        const ofIdx = name.indexOf(" of ");
        if (ofIdx <= 0) return null;
        const leftParts = name.slice(0, ofIdx).split(" ");
        const rightStr = name.slice(ofIdx + 4);

        if (leftParts.length === 3) {
            const epInfo = V2_EPOCH_LOOKUP.get(rightStr);
            if (!epInfo) return null;
            // Pattern 0: `${A}-${B} ${Mat} ${Form} of ${Epoch}`
            if (leftParts[0].indexOf("-") > 0 && leftParts[1].indexOf("-") === -1) {
                const dash = leftParts[0].indexOf("-");
                return packV2AndDecode(
                    V2_IDX_A.get(leftParts[0].slice(0, dash)),
                    V2_IDX_B.get(leftParts[0].slice(dash + 1)),
                    V2_IDX_MAT.get(leftParts[1]),
                    V2_IDX_FORM.get(leftParts[2]),
                    epInfo
                );
            }
            // Pattern 1: `${A} ${Mat}-${B} ${Form} of ${Epoch}`
            if (leftParts[0].indexOf("-") === -1 && leftParts[1].indexOf("-") > 0) {
                const dash = leftParts[1].indexOf("-");
                return packV2AndDecode(
                    V2_IDX_A.get(leftParts[0]),
                    V2_IDX_B.get(leftParts[1].slice(dash + 1)),
                    V2_IDX_MAT.get(leftParts[1].slice(0, dash)),
                    V2_IDX_FORM.get(leftParts[2]),
                    epInfo
                );
            }
            return null;
        }

        // Pattern 3: `${A}-${B} ${Form} of ${Mat} ${Epoch}`
        if (leftParts.length === 2) {
            const dash = leftParts[0].indexOf("-");
            if (dash <= 0) return null;
            const spRight = rightStr.indexOf(" ");
            if (spRight <= 0) return null;
            const wordMat = rightStr.slice(0, spRight);
            const epoch = rightStr.slice(spRight + 1);
            const epInfo = V2_EPOCH_LOOKUP.get(epoch);
            if (!epInfo) return null;
            return packV2AndDecode(
                V2_IDX_A.get(leftParts[0].slice(0, dash)),
                V2_IDX_B.get(leftParts[0].slice(dash + 1)),
                V2_IDX_MAT.get(wordMat),
                V2_IDX_FORM.get(leftParts[1]),
                epInfo
            );
        }

        return null;
    }

    function parseV1LegacyName(name) {
        if (typeof name !== "string") return null;
        const ofIdx = name.indexOf(" of ");
        if (ofIdx <= 0) return null;
        const epoch = name.slice(ofIdx + 4);
        const epInfo = V1_EPOCH_LOOKUP.get(epoch);
        if (!epInfo) return null;

        const left = name.slice(0, ofIdx);
        const sp1 = left.indexOf(" ");
        if (sp1 <= 0) return null;
        const ab = left.slice(0, sp1);
        const dash = ab.indexOf("-");
        if (dash <= 0) return null;
        const wordA = ab.slice(0, dash);
        const wordB = ab.slice(dash + 1);
        const rest = left.slice(sp1 + 1);
        const sp2 = rest.indexOf(" ");
        if (sp2 <= 0) return null;
        const wordMat = rest.slice(0, sp2);
        const wordForm = rest.slice(sp2 + 1);

        const aIdx = V1_IDX_A.get(wordA);
        const bIdx = V1_IDX_B.get(wordB);
        const matIdx = V1_IDX_MAT.get(wordMat);
        const formIdx = V1_IDX_FORM.get(wordForm);
        if (aIdx === undefined || bIdx === undefined || matIdx === undefined || formIdx === undefined) {
            return null;
        }

        const perm = (((((aIdx * 100 + bIdx) * 100 + matIdx) * 100 + formIdx) * 10) + epInfo.idx);
        const rawId = v1FeistelInvert30(perm, epInfo.source);
        return decodeV1LegacyItem(epInfo.source, rawId);
    }

    function parseProceduralItemName(name) {
        return parseV2ItemName(name) || parseV1LegacyName(name);
    }

    function resolveRelicItem(itemOrNameOrRef) {
        ensureStaticIndex();
        if (!itemOrNameOrRef) return null;
        if (typeof itemOrNameOrRef === "object") {
            if (itemOrNameOrRef.procRef) {
                const p = parseProceduralRef(itemOrNameOrRef.procRef);
                if (p) return p;
            }
            const nm = itemOrNameOrRef.forged?.baseName || itemOrNameOrRef.name;
            return resolveRelicItem(nm);
        }
        const key = String(itemOrNameOrRef);
        const byRef = parseProceduralRef(key);
        if (byRef) return byRef;
        const staticHit = STATIC_BY_NAME.get(key);
        if (staticHit) return staticHit;
        return parseProceduralItemName(key);
    }

    function rollRandomRawIdForTiers(tiers) {
        if (!Array.isArray(tiers) || !tiers.length) {
            return Math.floor(Math.random() * POOL_SIZE);
        }
        const bands = TIER_BANDS.filter(b => tiers.includes(b.tier));
        if (!bands.length) return Math.floor(Math.random() * POOL_SIZE);
        const total = bands.reduce((sum, b) => sum + b.count, 0);
        let pick = Math.floor(Math.random() * total);
        for (let i = 0; i < bands.length; i++) {
            if (pick < bands[i].count) return bands[i].start + pick;
            pick -= bands[i].count;
        }
        return bands[0].start;
    }

    function rollRandomRelic(opts = {}) {
        ensureStaticIndex();
        const source = SOURCES.includes(opts.source) ? opts.source : "general";
        const tiers = Array.isArray(opts.tiers) && opts.tiers.length ? opts.tiers : null;
        const excludeNames = opts.excludeNames instanceof Set ? opts.excludeNames : null;
        const staticChance = Number.isFinite(opts.staticChance) ? opts.staticChance : 0.06;

        if (staticChance > 0 && Math.random() < staticChance) {
            let pool = [];
            if (source === "general") {
                if (tiers && tiers.every(t => STATIC_EVENT_BY_TIER[t])) {
                    tiers.forEach(t => { pool.push(...STATIC_EVENT_BY_TIER[t]); });
                } else {
                    pool = tiers ? STATIC_MARKET_POOL.filter(i => tiers.includes(i.tier)) : STATIC_MARKET_POOL;
                }
            } else if (source === "dark-merchant") {
                const isLow = tiers && tiers.every(t => ["Common", "Uncommon", "Rare"].includes(t));
                const isHigh = tiers && tiers.every(t => ["Epic", "Legendary", "Mythical"].includes(t));
                pool = isLow ? STATIC_DARK_LOW : (isHigh ? STATIC_DARK_HIGH : [...STATIC_DARK_LOW, ...STATIC_DARK_HIGH]);
            } else if (source === "senior-cultivator") {
                pool = tiers ? STATIC_SENIOR_POOL.filter(i => tiers.includes(i.tier)) : STATIC_SENIOR_POOL;
            }
            if (pool.length) {
                for (let tries = 0; tries < 6; tries++) {
                    const cand = pool[Math.floor(Math.random() * pool.length)];
                    if (cand && (!excludeNames || !excludeNames.has(cand.name))) return cand;
                }
            }
        }

        for (let tries = 0; tries < 12; tries++) {
            const rawId = rollRandomRawIdForTiers(tiers);
            const cand = decodeV2Item(source, rawId);
            if (cand && (!excludeNames || !excludeNames.has(cand.name))) return cand;
        }
        return decodeV2Item(source, rollRandomRawIdForTiers(tiers));
    }

    window.RELIC_POOL_SIZE_PER_SOURCE = POOL_SIZE;
    window.decodeProceduralItem = decodeProceduralItem;
    window.parseProceduralItemName = parseProceduralItemName;
    window.resolveRelicItem = resolveRelicItem;
    window.rollRandomRelic = rollRandomRelic;
    window.__proceduralRelicMeta = {
        V2_PREFIX_A,
        V2_PREFIX_B,
        V2_MATERIAL_MOD,
        V2_RELIC_FORMS,
        V2_EPOCHS_BY_SOURCE,
        V1_EPOCHS_BY_SOURCE,
        feistelPermute40,
        feistelInvert40,
        v1FeistelPermute30,
        v1FeistelInvert30,
        decodeV1LegacyItem,
    };
})();
