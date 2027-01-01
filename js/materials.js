/* Unique monster drop materials with infinite stacking, Equipment-matching card layout,
   Sell / Sell All controls, and Info lore history dialog. Zero em-dashes. */
(function () {
    "use strict";

    const MATERIAL_DATA = [
        {
            id: "duskfang-tuft", name: "Duskfang Pelt", enemy: "Duskfang Hare", tier: "Common", sellPrice: 18, dropChance: 0.85,
            color: "#9a8cab", rim: "#e4d2f5", bg: "#221b2c", shape: "pelt",
            history: "Harvested from hares that graze along village lanes once the evening lanterns flare. Their silver-violet coats drink faint moon dew, keeping merchants warm through early autumn chill. Novice cultivators prize small tufts as reliable talisman backing.",
        },
        {
            id: "cinder-tail", name: "Cinder Tail Tuft", enemy: "Cinderstep Fox", tier: "Common", sellPrice: 28, dropChance: 0.82,
            color: "#e86528", rim: "#ffd278", bg: "#2d1812", shape: "flame",
            history: "Warm bristles shed by foxes that burrow near sun-baked embers and ash pits. Blacksmiths rub a single tuft across flint to rouse stubborn furnaces without wasting spirit coal. Travelers sew them into boot linings when crossing windy western passes.",
        },
        {
            id: "iron-tusk", name: "Ironback Tusk", enemy: "Ironback Boar", tier: "Uncommon", sellPrice: 52, dropChance: 0.8,
            color: "#8c96a6", rim: "#e3eaf5", bg: "#1e2228", shape: "horn",
            history: "Dense ivory hardened by years of rooting through iron-rich clay beneath old pine roots. Village smiths grind chipped tusks into sharpening powder for iron halberds and hunting knives. A pair of matched tusks marks a hunter ready for deeper forests.",
        },
        {
            id: "crow-quill", name: "Whispering Quill", enemy: "Whispering Crow", tier: "Uncommon", sellPrice: 68, dropChance: 0.78,
            color: "#685c94", rim: "#96f2de", bg: "#181526", shape: "feather",
            history: "Plucked from crows that mimic footsteps and muffled voices between shadowed eaves. Scribes claim ink held in a Whispering Quill flows straighter when inscribing simple sealing charms. Sect elders collect tidy bundles each season for outer-hall ledgers.",
        },
        {
            id: "moss-antler", name: "Mossback Antler", enemy: "Mossback Elk", tier: "Uncommon", sellPrice: 120, dropChance: 0.76,
            color: "#63b36d", rim: "#d4f7b5", bg: "#152419", shape: "horn",
            history: "Weathered antlers veiled in velvety jade moss that stays damp even during dry summers. Apothecaries steep thin shavings in spring water to soothe strained meridians after long forest treks. Ancient rangers hung fallen branches over trail shrines for safe passage.",
        },
        {
            id: "storm-shard", name: "Stormhorn Shard", enemy: "Stormhorn Stag", tier: "Rare", sellPrice: 210, dropChance: 0.74,
            color: "#5cb8e6", rim: "#ffe37a", bg: "#142230", shape: "crystal",
            history: "A crackling sliver snapped from antlers that gather static whenever dark clouds roll over Jadewood Forest. When tapped gently, it hums like distant rain across a bronze bell. Disciples use small shards to test whether a charm resists storm qi.",
        },
        {
            id: "marsh-scale", name: "Jade Marsh Scale", enemy: "Jade Marsh Serpent", tier: "Rare", sellPrice: 310, dropChance: 0.72,
            color: "#3cb37c", rim: "#b5f7d3", bg: "#11241c", shape: "scale",
            history: "Cool emerald plates shed along reed banks where mist rarely lifts before midday. Weavers overlap dozens of scales to build supple rain cloaks that shrug off thorns and swamp venom. Old river songs warn travelers never to step barefoot on fresh sheddings.",
        },
        {
            id: "verdant-fang", name: "Verdant Fang", enemy: "Verdant Coil Serpent", tier: "Rare", sellPrice: 440, dropChance: 0.7,
            color: "#72c94d", rim: "#e4ffba", bg: "#162617", shape: "horn",
            history: "Curved hollow teeth glowing faintly with concentrated wood qi after years of feeding on forest herbs. Alchemists neutralize the bite inside clay jars to draw out brisk vitality tonics. Because serpents regrow fangs yearly, collectors prize unbroken tips.",
        },
        {
            id: "mist-orb", name: "Rivermist Pearl", enemy: "Rivermist Fox", tier: "Rare", sellPrice: 720, dropChance: 0.68,
            color: "#52bed6", rim: "#dcf7ff", bg: "#10232e", shape: "orb",
            history: "A translucent droplet formed when river foxes condense morning fog along their whiskers during quiet tides. Harbor traders drop pearls into water jugs to keep drinking supplies fresh across long voyages. In moonlight, tiny pale ripples drift beneath its surface.",
        },
        {
            id: "current-shell", name: "Spirit Turtle Plate", enemy: "Spirit-current Turtle", tier: "Epic", sellPrice: 1150, dropChance: 0.66,
            color: "#3ea69c", rim: "#c4f7f2", bg: "#102424", shape: "scale",
            history: "Heavy hex plates etched with smooth grooves carved by decades of swimming against intersecting spirit veins. Master artisans lash them onto barge prows and gate shields to blunt violent rapids. No ordinary chisel leaves even a shallow scratch upon its rim.",
        },
        {
            id: "crimson-plate", name: "Crimson Drake Scale", enemy: "Crimson Cliff Drake", tier: "Epic", sellPrice: 1650, dropChance: 0.64,
            color: "#cf4638", rim: "#ffbe80", bg: "#291312", shape: "scale",
            history: "Thick iron-red armor prized from cliffs and ash ridges where young drakes bask inside scorching drafts. Forgemasters crush brittle edges into furnace flux to keep forged steel bright under high heat. Holding one close still radiates the faint warmth of noon stone.",
        },
        {
            id: "azure-horn", name: "Azure Drake Horn", enemy: "Azure Drake", tier: "Epic", sellPrice: 2400, dropChance: 0.62,
            color: "#3e92de", rim: "#bdf0ff", bg: "#101f33", shape: "horn",
            history: "A spiral ridge horn harvested above roaring river deltas where azure drakes summon sudden squalls. Sect craftsmen carve hollow horns into signal trumpets whose call echoes across three valleys at once. Merchants bid fiercely whenever an unscarred crown arrives at port.",
        },
        {
            id: "cloud-plume", name: "Cloudpiercer Plume", enemy: "Cloudpiercer Eagle", tier: "Epic", sellPrice: 3600, dropChance: 0.6,
            color: "#b6c7d9", rim: "#fff3cc", bg: "#1a232e", shape: "feather",
            history: "Razor-light wing feathers dropped near high shrine beacons where mountain eagles slice straight through gale walls. Wind-path adepts weave single plumes into flying talismans to steady sudden turns. Its barb gleams silver when angled toward dawn clouds.",
        },
        {
            id: "frost-silk", name: "Frostveil Silk", enemy: "Frostveil Spider", tier: "Legendary", sellPrice: 5200, dropChance: 0.58,
            color: "#7fd6f0", rim: "#f0fcff", bg: "#112230", shape: "crystal",
            history: "Glittering white threads spun across glacial cave arches that bend wind without snapping. Tailors prize frost silk for cool summer robes that resist scorching sparks from volcanic beasts. Even a spool the width of a thumb demands patient northern hands to wind.",
        },
        {
            id: "yeti-core", name: "Snowcrest Hide", enemy: "Snowcrest Yeti", tier: "Legendary", sellPrice: 7800, dropChance: 0.56,
            color: "#cbd9e6", rim: "#8ce8ff", bg: "#1a2530", shape: "pelt",
            history: "Layered ivory fur thick enough to turn aside howling blizzards across the tallest mountain ridges. Watchmen stationed at Frostpeak Outpost trade seasons of pay for a single uncut cape. Faint blue frost crystals cling naturally to its outer tips without melting.",
        },
        {
            id: "thunder-quill", name: "Thunder Roc Feather", enemy: "Thunder Roc", tier: "Legendary", sellPrice: 11500, dropChance: 0.54,
            color: "#7b89e0", rim: "#ffe66b", bg: "#171b36", shape: "feather",
            history: "A towering primary plume charged by tempest updrafts high above Cloudveil Summit. Legends say ancient sword masters tipped their training banners with roc feathers to read shifting storm fronts. Small arcs of gold flicker down its shaft whenever thunder rolls near.",
        },
        {
            id: "solar-ember", name: "Sunflare Feather", enemy: "Sunflare Phoenix", tier: "Mythic", sellPrice: 18500, dropChance: 0.52,
            color: "#f5882a", rim: "#fff29e", bg: "#2e160d", shape: "flame",
            history: "Radiant plumage drifted from phoenixes that trace sunlit arcs above the capital clouds. Unlike common fire, its gentle heat warms frozen spirits without singeing parchment or silk. Royal treasuries seal pristine feathers inside jade tubes to preserve their dawn glow.",
        },
        {
            id: "kirin-mane", name: "Abyssal Kirin Core", enemy: "Abyssal Kirin", tier: "Mythic", sellPrice: 28000, dropChance: 0.5,
            color: "#a45be0", rim: "#ff9ce0", bg: "#1d122e", shape: "orb",
            history: "A serene violet gem formed within noble kirins that tread silent starlit clouds far beyond mortal reach. Scholars believe each core stores decades of pure harmony between shadow and heavenly lightning. Only cultivators standing near the apex ever lay eyes upon one.",
        },
        {
            id: "lion-crest", name: "Celestial Mane", enemy: "Celestial Lion", tier: "Mythic", sellPrice: 41000, dropChance: 0.48,
            color: "#f0b943", rim: "#fff1ba", bg: "#291e0b", shape: "flame",
            history: "Golden locks shed by radiant guardians patrolling the upper gateways of Heavenly Capital. Even a quiet strand hums with dignified pressure that scatters restless low-tier beasts. Imperial envoys wear braided crests as emblems of unbroken courage.",
        },
        {
            id: "wyrm-heart", name: "World-Eater Heart", enemy: "World-Eater Wyrm", tier: "Mythic", sellPrice: 65000, dropChance: 0.45,
            color: "#c93b55", rim: "#ffd97d", bg: "#210e1c", shape: "orb",
            history: "A mythic scarlet crystal beating once every hour inside the deep coils of colossal sky wyrms. Chroniclers record that whole dynasties formed empires solely to claim a single heart. Holding it brings a heavy stillness, as if listening to the turning of the heavens themselves.",
        },
        {
            id: "lantern-shell", name: "Lantern Carapace", enemy: "Lantern Beetle", tier: "Common", sellPrice: 22, dropChance: 0.84,
            color: "#d49b38", rim: "#ffe79e", bg: "#261d0f", shape: "scale",
            history: "Glossy amber wing-covers shed along damp courtyard walls where Lantern Beetles gather beneath oil lamps. Village craftsmen bind pairs together into windproof trail lanterns that glow dimly until midnight. Young initiates trade spare shells for clean ink cakes.",
        },
        {
            id: "meadow-venom", name: "Meadow Viper Gland", enemy: "Meadow Viper", tier: "Uncommon", sellPrice: 60, dropChance: 0.79,
            color: "#5fa845", rim: "#c4f28d", bg: "#152414", shape: "orb",
            history: "Small jade sacs prized from nimble grass snakes haunting tall wheat edges around Mortal Village. Apothecaries dilute a single drop inside warm vinegar to brew bitter numbing poultices. Only seasoned hunters handle fresh glands without gloved fingers.",
        },
        {
            id: "bark-fang", name: "Hollowbark Fang", enemy: "Hollowbark Wolf", tier: "Uncommon", sellPrice: 145, dropChance: 0.76,
            color: "#7a5e48", rim: "#c9e0b4", bg: "#1f1914", shape: "horn",
            history: "Splinter-dark incisors flecked with lichen, left behind when forest wolves gnaw ancient spirit trunks. Wardens carve them into sturdy toggle pins for rain cloaks and hunting packs. Faint earthy wood qi lingers inside the hollow core.",
        },
        {
            id: "mist-wing", name: "Mistwing Dust", enemy: "Mistwing Moth", tier: "Rare", sellPrice: 255, dropChance: 0.73,
            color: "#89c2d9", rim: "#e8fbff", bg: "#152229", shape: "feather",
            history: "Silvery pollen dusted from giant moth wings fluttering between Jadewood fog banks before dawn. Alchemists seal pinches inside dry bamboo vials to stabilize calming sleep incense. A single breath near loose dust feels like cool mountain rain.",
        },
        {
            id: "ashdune-stinger", name: "Ashdune Stinger", enemy: "Ashdune Scorpion", tier: "Common", sellPrice: 38, dropChance: 0.81,
            color: "#c96f32", rim: "#ffd29d", bg: "#2b1910", shape: "horn",
            history: "Curved desert barbs tempered beneath scorching ochre sand beside the Emberlands caldera. Caravan scouts attach hollow tips to signal whistles because dry wind whistles sharply through them. Smoldering warmth clings faintly to the dark ridge.",
        },
        {
            id: "molten-fang", name: "Molten Hound Fang", enemy: "Molten Hound", tier: "Uncommon", sellPrice: 180, dropChance: 0.75,
            color: "#e64a27", rim: "#ffcb6b", bg: "#2d120e", shape: "flame",
            history: "Soot-streaked teeth lined with faint glowing veins forged near open magma fissures. Furnace masters drop crushed fangs into crucible coal to sustain even heat overnight. Travelers keep wrapped pieces in bedrolls during freezing mountain crossings.",
        },
        {
            id: "ember-plume", name: "Emberhawk Plume", enemy: "Emberfeather Hawk", tier: "Rare", sellPrice: 350, dropChance: 0.72,
            color: "#f07b32", rim: "#fff09e", bg: "#2b170e", shape: "feather",
            history: "Stiff copper feathers molted above swirling volcano updrafts where fiery hawks hunt thermal prey. Fletchers bind three plumes to heavy iron arrows that whistle dryly through storm gusts. Its tip softly scorches damp tinder on a quick brush.",
        },
        {
            id: "obsidian-heart", name: "Obsidian Core", enemy: "Obsidian Golem", tier: "Epic", sellPrice: 1280, dropChance: 0.65,
            color: "#5c4d73", rim: "#ff9966", bg: "#1c1521", shape: "crystal",
            history: "Heavy volcanic glass veined with stubborn orange embers taken from animated stone guardians. Sect smiths chip thin shards to forge heat-resistant mortar linings and furnace doors. Even after cooling for years, its center stays pleasantly warm to touch.",
        },
        {
            id: "tide-pincer", name: "Tideclaw Shell", enemy: "Tideclaw Crab", tier: "Rare", sellPrice: 540, dropChance: 0.69,
            color: "#2e8fa6", rim: "#b5f2ff", bg: "#102129", shape: "scale",
            history: "Thick blue-slate armor swept up along the stone breakwaters of Azure River City during high tide. Dockhands strap overlapping plates onto river poles to stop snapping reeds from dulling blades. Its glossy lip rings softly like porcelain when struck.",
        },
        {
            id: "wyvern-fin", name: "Riverbank Wyvern Fin", enemy: "Riverbank Wyvern", tier: "Epic", sellPrice: 1920, dropChance: 0.63,
            color: "#389e9c", rim: "#c7fffa", bg: "#102424", shape: "feather",
            history: "Translucent webbed fins sliced by rushing delta currents beneath wooden barge piers. Tailors dry wide strips to reinforce swift river sails against squalling monsoons. Holding one toward sunlight reveals faint shifting emerald ripples.",
        },
        {
            id: "glacier-pelt", name: "Glacier Wolf Pelt", enemy: "Glacier Wolf", tier: "Rare", sellPrice: 480, dropChance: 0.7,
            color: "#7ea8c4", rim: "#edf7ff", bg: "#14212b", shape: "pelt",
            history: "Dense frost-blue fur grown by pack hunters roaming barren slopes below Frostpeak Outpost. Northern couriers stitch wide collars from winter pelts so biting winds never numb their breath. Light frost shakes off cleanly with a single snap.",
        },
        {
            id: "rime-feather", name: "Rimewing Feather", enemy: "Rimewing Owl", tier: "Epic", sellPrice: 1520, dropChance: 0.65,
            color: "#a8c9de", rim: "#f5fcff", bg: "#162430", shape: "feather",
            history: "Soundless white feathers rimmed in delicate ice-glass barbs from owls patrolling glacial ridges. Assassins and scouts value them for quiet signaling fans during foggy night watches. Each shaft remains startlingly crisp even beside a hearth fire.",
        },
        {
            id: "icicle-core", name: "Icicle Core", enemy: "Icicle Golem", tier: "Epic", sellPrice: 2850, dropChance: 0.61,
            color: "#6ad1ed", rim: "#ffffff", bg: "#102533", shape: "crystal",
            history: "A crystal prism frozen under decades of mountain pressure inside towering frost sentinels. Ice-path disciples tuck small cores beneath meditation cushions to quiet restless summer heat. Its sharp facets bend torchlight into crisp pale cyan arcs.",
        },
        {
            id: "permafrost-horn", name: "Permafrost Antler", enemy: "Permafrost Stag", tier: "Legendary", sellPrice: 6400, dropChance: 0.57,
            color: "#8ed4eb", rim: "#e0f7ff", bg: "#132633", shape: "horn",
            history: "Translucent sapphire antlers etched by relentless blizzards across the tallest northern crags. Master physicians shave fine powder into cooling balms prized by sword sects after fiery breakthroughs. Even a single splinter chills a clay bowl of tea in seconds.",
        },
        {
            id: "gale-horn", name: "Galehorn Spiral", enemy: "Galehorn Ram", tier: "Epic", sellPrice: 3950, dropChance: 0.6,
            color: "#9aa8b8", rim: "#ffeec2", bg: "#1b2229", shape: "horn",
            history: "Curved stone-grey horns tempered by constant ridge winds slamming across Cloudveil Summit. Mountain guides blow hollowed tips to warn distant shrines when sudden fog walls roll upward. Touching the grooves reveals smooth wind-carved spirals.",
        },
        {
            id: "crane-jade", name: "Skyveil Crane Plume", enemy: "Skyveil Crane", tier: "Legendary", sellPrice: 8800, dropChance: 0.55,
            color: "#c7e6de", rim: "#ffffff", bg: "#162624", shape: "feather",
            history: "Graceful pale-jade feathers floated down from solitary cranes riding high cloud currents. Elder painters prize them as ceremonial brushes capable of holding pure spirit ink evenly. Their delicate shimmer catches dawn mist from afar.",
        },
        {
            id: "jade-dragon-scale", name: "Jade Cloud Scale", enemy: "Jade Cloud Dragon", tier: "Mythic", sellPrice: 22500, dropChance: 0.51,
            color: "#4ac28b", rim: "#eaffd0", bg: "#11261e", shape: "scale",
            history: "Radiant emerald armor shed sparingly by imperial dragons gliding beyond the capital gates. Royal armorers weave single plates into ceremonial pauldrons symbolizing unbroken peace. Its calm luster softens harsh light inside shadowy halls.",
        },
        {
            id: "astral-sigil", name: "Astral Sentinel Core", enemy: "Astral Sentinel", tier: "Mythic", sellPrice: 51000, dropChance: 0.47,
            color: "#9d88f2", rim: "#fff3b8", bg: "#1c1730", shape: "crystal",
            history: "A geometric starlit relic forged from fallen heavenly metal powering the silent guardians of Heavenly Capital. Scholars whisper its steady hum matches the slow turning of distant constellations. Holding it quiets racing thoughts almost instantly.",
        },
        {
            id: "sun-wisp-core", name: "Solar Wisp Core", enemy: "Sun Wisp", tier: "Epic", sellPrice: 14500, dropChance: 0.85,
            isBossMaterial: true,
            color: "#f5b83d", rim: "#fff2ad", bg: "#2b1c0b", shape: "orb",
            history: "A spinning golden heart condensed from the Sun Wisp haunting the shores near Khairia. Master blacksmiths temper high-grade blades inside its steady solar hum.",
        },
        {
            id: "golden-gale-essence", name: "Golden Gale Essence", enemy: "Sun Wisp", tier: "Legendary", sellPrice: 26000, dropChance: 0.58,
            isBossMaterial: true,
            color: "#f29b2e", rim: "#fff6bd", bg: "#2a1809", shape: "flame",
            history: "Compressed ribbons of scorching golden wind shed when a Sun Wisp splits the sky. Blacksmiths fold it into lightweight robes and feather-fast boots.",
        },
        {
            id: "sun-scorched-silk", name: "Sun-Scorched Silk", enemy: "Sun Wisp", tier: "Rare", sellPrice: 8200, dropChance: 0.9,
            isBossMaterial: true,
            color: "#e6c35a", rim: "#fff8d6", bg: "#241d10", shape: "feather",
            history: "Weightless luminous strands spun by swirling solar drafts above Sun Wisp Hollow. Tougher than iron wire yet cool beneath summer sun, ideal for forging talisman linings and cloaks.",
        },
        {
            id: "radiant-vortex-shard", name: "Radiant Vortex Shard", enemy: "Sun Wisp", tier: "Mythic", sellPrice: 48000, dropChance: 0.32,
            isBossMaterial: true,
            color: "#ffcf4a", rim: "#ffffff", bg: "#301e0a", shape: "crystal",
            history: "A blazing prism born only when a Sun Wisp unleashes its Zenith Beam and shatters against stone. Blacksmiths prize it as a rare mythic catalyst for Beyond-Ashen weapons and armor.",
        },
        // Jiuwei Fox (Mortal Village Beginner World Boss) Materials
        {
            id: "jiuwei-fox-fur", name: "Jiuwei Silken Fur", enemy: "Jiuwei Fox", tier: "Rare", sellPrice: 1800, dropChance: 0.90,
            isBossMaterial: true,
            color: "#e8d8b5", rim: "#fff8e8", bg: "#292218", shape: "pelt",
            history: "Cream-pale fur shed by the nine-tailed fox dwelling in the moonlit bamboo grove outside Mortal Village. Soft as mist yet remarkably receptive to early Qi tempering.",
        },
        {
            id: "jiuwei-spirit-orb", name: "Nine-Tail Spirit Orb", enemy: "Jiuwei Fox", tier: "Epic", sellPrice: 4200, dropChance: 0.55,
            isBossMaterial: true,
            color: "#f2c96b", rim: "#fff8dc", bg: "#2b1f10", shape: "orb",
            history: "A warm golden bead of foxfire spirit essence condensed across a century of moonlight. Gives novice cultivators a potent early forging edge.",
        },
        // Malacor (Crimson Spires Siege Tortoise) Boss Materials
        {
            id: "malacor-citadel-slate", name: "Malacor Citadel Slate", enemy: "Malacor", tier: "Legendary", sellPrice: 36000, dropChance: 0.85,
            isBossMaterial: true,
            color: "#9f6fa8", rim: "#f2d8f7", bg: "#221626", shape: "scale",
            history: "A fortress-hard slab chipped from the amethyst mountain shell upon Malacor's back. Grants immense defensive vitality and strength when forged.",
        },
        {
            id: "malacor-spire-heart", name: "Malacor Spire Heart", enemy: "Malacor", tier: "Mythic", sellPrice: 72000, dropChance: 0.45,
            isBossMaterial: true,
            color: "#b75cc2", rim: "#ffeaff", bg: "#28132d", shape: "crystal",
            history: "The tectonic core beating beneath Malacor's citadel peaks. Blacksmiths call it a sovereign foundation catalyst.",
        },
        // Shell Hoarder Orochi (Eastern Sea Titan) Boss Materials
        {
            id: "orochi-wreck-plate", name: "Orochi Wreck-Iron Plate", enemy: "Shell Hoarder Orochi", tier: "Legendary", sellPrice: 42000, dropChance: 0.82,
            isBossMaterial: true,
            color: "#4da39c", rim: "#d2fff8", bg: "#102424", shape: "scale",
            history: "Salt-cured shipwreck iron fused to ancient kraken shell. Ideal for forging unbreakable armor and deep-sea relics.",
        },
        {
            id: "orochi-abyssal-ink", name: "Orochi Abyssal Pearl", enemy: "Shell Hoarder Orochi", tier: "Mythic", sellPrice: 88000, dropChance: 0.42,
            isBossMaterial: true,
            color: "#2ec2b2", rim: "#e8fffc", bg: "#0d2624", shape: "orb",
            history: "A cold luminescent pearl condensed inside the Shell Hoarder's sunken treasure hoard.",
        },
        // Star-Map Manta Ray (Sea Rings Lagoon) Boss Materials
        {
            id: "manta-star-fin", name: "Star-Map Fin Ribbon", enemy: "Star-Map Manta Ray", tier: "Legendary", sellPrice: 46000, dropChance: 0.82,
            isBossMaterial: true,
            color: "#69b8cc", rim: "#e0fbff", bg: "#102229", shape: "feather",
            history: "Glides through astral wind and sea mist alike, etched with glowing constellation dots.",
        },
        {
            id: "manta-constellation-core", name: "Constellation Core", enemy: "Star-Map Manta Ray", tier: "Mythic", sellPrice: 95000, dropChance: 0.40,
            isBossMaterial: true,
            color: "#7dd4f0", rim: "#ffffff", bg: "#0e222e", shape: "crystal",
            history: "Charts the quiet pathways of heaven. Elevates epiphany, Qi gain, and dodge to mythic heights when tempered into gear.",
        },
        // Demonic Lion (North & South variants) Boss Materials
        {
            id: "bloodfang-lion-mane", name: "Bloodfang Lion Mane", enemy: "Bloodfang Dread Lion", tier: "Legendary", sellPrice: 48000, dropChance: 0.80,
            isBossMaterial: true,
            color: "#c23b3b", rim: "#ffd0d0", bg: "#291012", shape: "flame",
            history: "Coarse crimson-streaked fur torn from the northern dread lion lurking near the Heavenly Demonic Cult.",
        },
        {
            id: "demonic-lion-heart", name: "Crimson Dread Heart", enemy: "Bloodfang Dread Lion", tier: "Mythic", sellPrice: 98000, dropChance: 0.38,
            isBossMaterial: true,
            color: "#e02d3c", rim: "#ffe3e6", bg: "#2e0d12", shape: "orb",
            history: "Still pulses with ferocious blood-qi that supercharges offensive strength and stamina in the forge.",
        },
        {
            id: "ashen-lion-fang", name: "Ashen-Blood Lion Fang", enemy: "Ashen-Blood Lion", tier: "Legendary", sellPrice: 52000, dropChance: 0.80,
            isBossMaterial: true,
            color: "#b84b39", rim: "#ffe0c8", bg: "#28130e", shape: "horn",
            history: "Scorched obsidian fang from the ferocious lion guarding the volcanic cape of Ashen Sect.",
        },
        {
            id: "ashen-sovereign-marrow", name: "Ashen Sovereign Marrow", enemy: "Ashen-Blood Lion", tier: "Mythic", sellPrice: 108000, dropChance: 0.38,
            isBossMaterial: true,
            color: "#e35d3b", rim: "#fff1d9", bg: "#2c110a", shape: "crystal",
            history: "Molten demonic essence forged beneath twin calderas. Grants colossal blacksmithing boosts across every attribute.",
        },

        // Beyond-Ashen Southern Continent Beast Materials (42 total, 6 per province)
        // Crimson Spires (6)
        { id: "spire-hound-fang", name: "Spire Hound Fang", enemy: "Spire-Ridge Hound", tier: "Rare", sellPrice: 5400, dropChance: 0.78, color: "#c95b4e", rim: "#ffd2be", bg: "#261414", shape: "horn", isSouthernMaterial: true, provinceId: "crimson-spires", history: "Jagged heat-tempered canine fang from hounds roaming the crimson purple foothills outside Crimson Spires." },
        { id: "basalt-hawk-plume", name: "Basalt Hawk Plume", enemy: "Basalt-Wing Hawk", tier: "Rare", sellPrice: 6600, dropChance: 0.75, color: "#b35e4f", rim: "#ffceb5", bg: "#241515", shape: "feather", isSouthernMaterial: true, provinceId: "crimson-spires", history: "Heavy charcoal-red flight feather shed by hawks circling Crimson Citadel battlements." },
        { id: "chasm-wyvern-plate", name: "Wyvern Gorge Plate", enemy: "Chasm-Edge Wyvern", tier: "Epic", sellPrice: 9200, dropChance: 0.70, color: "#9e3d4c", rim: "#ffbdd0", bg: "#261018", shape: "scale", isSouthernMaterial: true, provinceId: "crimson-spires", history: "Thick crimson scale plate prized by forge wardens lining heavy bastion shields." },
        { id: "obsidian-jackal-pelt", name: "Obsidian Jackal Pelt", enemy: "Obsidian Fang Jackal", tier: "Epic", sellPrice: 10800, dropChance: 0.68, color: "#5f4c69", rim: "#e2ccff", bg: "#1b1421", shape: "pelt", isSouthernMaterial: true, provinceId: "crimson-spires", history: "Sleek dark hide gleaming with faint volcanic glass sheen beneath twilight firelight." },
        { id: "cinderhorn-spiral", name: "Cinderhorn Spiral", enemy: "Cinderhorn Ram", tier: "Epic", sellPrice: 12600, dropChance: 0.65, color: "#d96b38", rim: "#ffe1b0", bg: "#29160d", shape: "horn", isSouthernMaterial: true, provinceId: "crimson-spires", history: "Dense ember-veined ram horn retaining gentle furnace warmth for days after harvest." },
        { id: "ember-drake-heart", name: "Ember Mantle Heart", enemy: "Ember-Mantle Drake", tier: "Legendary", sellPrice: 19500, dropChance: 0.58, color: "#e84f33", rim: "#ffebd0", bg: "#2c110d", shape: "flame", isSouthernMaterial: true, provinceId: "crimson-spires", history: "Radiant cinder core pulsing inside the sovereign drakes atop the highest crimson spires." },

        // Ironcrag (6)
        { id: "frostbite-mole-claw", name: "Frostbite Tunnel Claw", enemy: "Frostbite Tunnel Mole", tier: "Rare", sellPrice: 6800, dropChance: 0.76, color: "#7f94a6", rim: "#e6f2ff", bg: "#161f26", shape: "horn", isSouthernMaterial: true, provinceId: "ironcrag", history: "Shovel-broad iron-rich claw worn smooth carving cold alpine galleries under Ironcrag." },
        { id: "coldiron-shell", name: "Cold-Iron Carapace", enemy: "Cold-Iron Beetle", tier: "Epic", sellPrice: 9800, dropChance: 0.72, color: "#68829e", rim: "#d8eeff", bg: "#141d26", shape: "scale", isSouthernMaterial: true, provinceId: "ironcrag", history: "Naturally magnetized armor plate smelted by alpine smiths into frost-resistant mail." },
        { id: "alpine-wolf-pelt", name: "Alpine Gale Pelt", enemy: "Alpine Gale Wolf", tier: "Epic", sellPrice: 11800, dropChance: 0.68, color: "#9eb4c7", rim: "#ffffff", bg: "#19232c", shape: "pelt", isSouthernMaterial: true, provinceId: "ironcrag", history: "Silvery layered winter fur that turns biting summit gales effortlessly aside." },
        { id: "glacial-boar-tusk", name: "Glacial Boar Tusk", enemy: "Glacial Tusk Boar", tier: "Epic", sellPrice: 13800, dropChance: 0.66, color: "#8cc2de", rim: "#f2fbff", bg: "#12222b", shape: "horn", isSouthernMaterial: true, provinceId: "ironcrag", history: "Ice-hardened curved ivory tusk favored for tempering heavy Ironcrag mining mallets." },
        { id: "rime-wyvern-scale", name: "Rime-Scale Plate", enemy: "Rime-Scale Wyvern", tier: "Legendary", sellPrice: 21500, dropChance: 0.58, color: "#6aa8d6", rim: "#e8f8ff", bg: "#10202e", shape: "scale", isSouthernMaterial: true, provinceId: "ironcrag", history: "Frosted sapphire scale chiming softly whenever dry winter air brushes across its edges." },
        { id: "ironcrag-horn-core", name: "Craghorn Iron Core", enemy: "Ironcrag Craghorn", tier: "Legendary", sellPrice: 26800, dropChance: 0.54, color: "#5e87a8", rim: "#ffeab8", bg: "#132029", shape: "crystal", isSouthernMaterial: true, provinceId: "ironcrag", history: "Dense ore-crystalline marrow condensed over centuries inside Ironcrag's mightiest alpine beast." },

        // Chasm Bridge (6)
        { id: "arch-harpy-quill", name: "Arch-Span Quill", enemy: "Arch-Span Harpy", tier: "Epic", sellPrice: 11200, dropChance: 0.74, color: "#5db5b8", rim: "#dbfffd", bg: "#102426", shape: "feather", isSouthernMaterial: true, provinceId: "chasm-bridge", history: "Flexible turquoise wing quill plucked near the soaring canyon arches of Chasm Bridge." },
        { id: "canyon-fox-tail", name: "Canyon Mist Tail", enemy: "Canyon Mist Fox", tier: "Epic", sellPrice: 13400, dropChance: 0.70, color: "#7cc2bf", rim: "#effffe", bg: "#132526", shape: "pelt", isSouthernMaterial: true, provinceId: "chasm-bridge", history: "Weightless silky brush trailing pale vapor when waved inside cool gorge breezes." },
        { id: "stone-pier-shell", name: "Stone-Pier Pincer", enemy: "Stone-Pier Crab", tier: "Epic", sellPrice: 15200, dropChance: 0.67, color: "#598c94", rim: "#d4f6fa", bg: "#122124", shape: "scale", isSouthernMaterial: true, provinceId: "chasm-bridge", history: "Granite-hard claw plate encrusted with glistening turquoise gorge minerals." },
        { id: "gorge-serpent-orb", name: "Gorge Wind Pearl", enemy: "Gorge Wind Serpent", tier: "Legendary", sellPrice: 23500, dropChance: 0.60, color: "#4ac2b0", rim: "#dcfff8", bg: "#0f2624", shape: "orb", isSouthernMaterial: true, provinceId: "chasm-bridge", history: "Spinning emerald air-sac condensed inside swift wind serpents threading beneath the stone arches." },
        { id: "turquoise-roc-plume", name: "Turquoise Roc Plume", enemy: "Turquoise Cliff Roc", tier: "Legendary", sellPrice: 29500, dropChance: 0.55, color: "#39a8c9", rim: "#e3f9ff", bg: "#0e222b", shape: "feather", isSouthernMaterial: true, provinceId: "chasm-bridge", history: "Sweeping cerulean primary feather shimmering like sunlit river currents over deep stone canyons." },
        { id: "chasm-stalker-crest", name: "Chasm Stalker Crest", enemy: "Chasm Sovereign Stalker", tier: "Mythic", sellPrice: 44000, dropChance: 0.46, color: "#488fa8", rim: "#fff3c2", bg: "#101f29", shape: "crystal", isSouthernMaterial: true, provinceId: "chasm-bridge", history: "Iridescent ridge-crown crystal worn by the apex guardian stalking Chasm Bridge's central arch." },

        // Sunvale (6)
        { id: "meadow-stag-antler", name: "Meadow Stag Antler", enemy: "Meadow-Back Stag", tier: "Epic", sellPrice: 13600, dropChance: 0.74, color: "#7cc263", rim: "#e8ffd6", bg: "#152613", shape: "horn", isSouthernMaterial: true, provinceId: "sunvale", history: "Verdant velvet-tipped antler carrying the rich morning dew fragrance of Sunvale plains." },
        { id: "golden-locust-wing", name: "Golden Locust Wing", enemy: "Golden-Grain Locust", tier: "Epic", sellPrice: 15800, dropChance: 0.70, color: "#d9b64e", rim: "#fff7cc", bg: "#26210f", shape: "feather", isSouthernMaterial: true, provinceId: "sunvale", history: "Translucent amber wing film woven into delicate qi-conducting charms by field stewards." },
        { id: "orchard-lynx-pelt", name: "Orchard Lynx Pelt", enemy: "Orchard Shadow Lynx", tier: "Legendary", sellPrice: 22400, dropChance: 0.62, color: "#689e6f", rim: "#e2ffe6", bg: "#142416", shape: "pelt", isSouthernMaterial: true, provinceId: "sunvale", history: "Soft dappled emerald-brown fur coveted by southern scouts guarding harvest orchards." },
        { id: "dewhorn-bull-core", name: "Dew-Horn Vitality Horn", enemy: "Dew-Horn Bull", tier: "Legendary", sellPrice: 27800, dropChance: 0.58, color: "#8bbd5e", rim: "#f2ffd4", bg: "#182411", shape: "horn", isSouthernMaterial: true, provinceId: "sunvale", history: "Dense curving horn nourished by centuries of verdant valley grain and spring rains." },
        { id: "verdant-crane-plume", name: "Verdant Gale Plume", enemy: "Verdant Gale Crane", tier: "Legendary", sellPrice: 34200, dropChance: 0.54, color: "#5cd193", rim: "#e6fff0", bg: "#10261b", shape: "feather", isSouthernMaterial: true, provinceId: "sunvale", history: "Graceful jade-green plume carried on Sunvale's gentle afternoon harvest currents." },
        { id: "harvest-kirin-seal", name: "Harvest Kirin Mane", enemy: "Sunvale Harvest Kirin", tier: "Mythic", sellPrice: 52000, dropChance: 0.45, color: "#a8d94c", rim: "#ffffcf", bg: "#1d2610", shape: "flame", isSouthernMaterial: true, provinceId: "sunvale", history: "Luminous golden-green mane strand radiating serene abundance from Sunvale's mythic guardian." },

        // Khairia (6)
        { id: "estuary-crab-plate", name: "Estuary Reef Plate", enemy: "Estuary Reef Crab", tier: "Epic", sellPrice: 16200, dropChance: 0.72, color: "#4da3ad", rim: "#d9fbff", bg: "#102326", shape: "scale", isSouthernMaterial: true, provinceId: "khairia", history: "Salt-crusted turquoise shell prized by Khairia shipwrights reinforcing river-gate rudders." },
        { id: "saltmist-osprey-wing", name: "Salt-Mist Feather", enemy: "Salt-Mist Osprey", tier: "Legendary", sellPrice: 23800, dropChance: 0.64, color: "#60b0cf", rim: "#ebf9ff", bg: "#11222b", shape: "feather", isSouthernMaterial: true, provinceId: "khairia", history: "Oil-sheen sea feather shrugging off heavy ocean spray above the harbor watchtowers." },
        { id: "tidegate-serpent-pearl", name: "Tide-Gate Pearl", enemy: "Tide-Gate Serpent", tier: "Legendary", sellPrice: 29400, dropChance: 0.59, color: "#3d9ec4", rim: "#dff7ff", bg: "#0d1f29", shape: "orb", isSouthernMaterial: true, provinceId: "khairia", history: "Cool brine-blue pearl vibrating softly whenever coastal tides invert beneath Khairia's arches." },
        { id: "harbor-turtle-scute", name: "Ironback Scute", enemy: "Harbor Ironback Turtle", tier: "Legendary", sellPrice: 36500, dropChance: 0.55, color: "#4d7f8c", rim: "#d4eef5", bg: "#111f24", shape: "scale", isSouthernMaterial: true, provinceId: "khairia", history: "Centuries-old estuarine armor plate ringed in smooth copper-tinted tide marks." },
        { id: "coralfang-shard", name: "Coral-Fang Ivory", enemy: "Coral-Fang Leviathan", tier: "Mythic", sellPrice: 48500, dropChance: 0.48, color: "#e88474", rim: "#ffe7e3", bg: "#291514", shape: "horn", isSouthernMaterial: true, provinceId: "khairia", history: "Razor reef-encrusted fang broken from massive leviathans cruising beyond the river mouth." },
        { id: "khairia-dragon-scale", name: "Tidal Dragon Scale", enemy: "Khairia Tidal Dragon", tier: "Mythic", sellPrice: 62000, dropChance: 0.42, color: "#3694db", rim: "#e3f5ff", bg: "#0d1e2e", shape: "scale", isSouthernMaterial: true, provinceId: "khairia", history: "Sovereign sapphire dragon scale humming with unbroken river-and-sea tidal pressure." },

        // Viema (6)
        { id: "mirage-stinger", name: "Mirage Stinger", enemy: "Mirage Dune Scorpion", tier: "Epic", sellPrice: 18400, dropChance: 0.72, color: "#d48c46", rim: "#ffe9cc", bg: "#261a0f", shape: "horn", isSouthernMaterial: true, provinceId: "viema", history: "Curved amber venom barb glistening beneath the blinding noon glare of Viema dunes." },
        { id: "sandstone-venom-sac", name: "Sandstone Essence", enemy: "Sandstone Viper", tier: "Legendary", sellPrice: 26400, dropChance: 0.63, color: "#c97444", rim: "#ffe0cc", bg: "#26160e", shape: "orb", isSouthernMaterial: true, provinceId: "viema", history: "Warm ochre pearl distilled by viper glands adapting to scorching days and icy desert nights." },
        { id: "oasis-jackal-hide", name: "Oasis Wing Hide", enemy: "Oasis Winged Jackal", tier: "Legendary", sellPrice: 32800, dropChance: 0.58, color: "#d99f52", rim: "#fff0d1", bg: "#261c10", shape: "pelt", isSouthernMaterial: true, provinceId: "viema", history: "Light sand-gold hide patterned with faint stripe lines echoing Viema's mesas." },
        { id: "sunmesa-scale", name: "Sun-Mesa Crest Scale", enemy: "Sun-Mesa Basilisk", tier: "Legendary", sellPrice: 41200, dropChance: 0.54, color: "#de7b3a", rim: "#ffe8c7", bg: "#29170c", shape: "scale", isSouthernMaterial: true, provinceId: "viema", history: "Glazed terracotta armor plate radiating quiet sunbeam warmth long after sundown." },
        { id: "redgorge-mane", name: "Red-Gorge Mane", enemy: "Red-Gorge Chimera", tier: "Mythic", sellPrice: 56000, dropChance: 0.45, color: "#cc4e3b", rim: "#ffd8cc", bg: "#291210", shape: "flame", isSouthernMaterial: true, provinceId: "viema", history: "Blazing rust-red mane tuft shedding faint embers whenever dry desert winds stir." },
        { id: "solar-sphinx-sigil", name: "Solar Sphinx Sigil", enemy: "Viema Solar Sphinx", tier: "Mythic", sellPrice: 74000, dropChance: 0.40, color: "#f2ba49", rim: "#fff9cf", bg: "#2b200b", shape: "crystal", isSouthernMaterial: true, provinceId: "viema", history: "Geometric sandstone-gold crest pulsing like a miniature sun beneath Viema's twin oasis moons." },

        // Sea Rings (6)
        { id: "atoll-pearl-bell", name: "Atoll-Pearl Bell", enemy: "Atoll-Pearl Jelly", tier: "Legendary", sellPrice: 28500, dropChance: 0.68, color: "#5cd1db", rim: "#e8feff", bg: "#0e2429", shape: "orb", isSouthernMaterial: true, provinceId: "sea-rings", history: "Bioluminescent turquoise membrane glowing softly inside darkened alchemy vaults." },
        { id: "lagoon-ray-spine", name: "Lagoon Spine Barb", enemy: "Lagoon Spine Ray", tier: "Legendary", sellPrice: 35600, dropChance: 0.62, color: "#3cb0bf", rim: "#d9fcff", bg: "#0d2226", shape: "horn", isSouthernMaterial: true, provinceId: "sea-rings", history: "Sleek needle-fine sea barb carved from rays gliding quietly along ringed coral dropoffs." },
        { id: "reefmist-siren-veil", name: "Reef-Mist Silk", enemy: "Reef-Mist Siren", tier: "Legendary", sellPrice: 44800, dropChance: 0.56, color: "#70c4e8", rim: "#ecf9ff", bg: "#10212b", shape: "feather", isSouthernMaterial: true, provinceId: "sea-rings", history: "Weightless salt-mist filament woven effortlessly around outer reef spirit charms." },
        { id: "coralarmor-plate", name: "Coral-Armor Plate", enemy: "Coral-Armor Turtle", tier: "Mythic", sellPrice: 58000, dropChance: 0.48, color: "#e87872", rim: "#ffebe8", bg: "#291414", shape: "scale", isSouthernMaterial: true, provinceId: "sea-rings", history: "Living crimson-and-jade reef plate hardened beneath relentless ocean currents." },
        { id: "sapphire-wyrm-core", name: "Sapphire Trench Core", enemy: "Sapphire Trench Wyrm", tier: "Mythic", sellPrice: 76000, dropChance: 0.42, color: "#3e7be0", rim: "#e0ecff", bg: "#0e192e", shape: "crystal", isSouthernMaterial: true, provinceId: "sea-rings", history: "Deep-sea azure prism radiating calm crushing pressure from beneath the outer lagoon trenches." },
        { id: "horizon-sovereign-pearl", name: "Horizon Sovereign Pearl", enemy: "Horizon Reef Sovereign", tier: "Mythic", sellPrice: 98000, dropChance: 0.36, color: "#68f0e2", rim: "#fff8c4", bg: "#0d2626", shape: "orb", isSouthernMaterial: true, provinceId: "sea-rings", history: "Mythic glowing pearl uniting sea mist and celestial starlight over the furthest southern horizon." },

        // Quest Items & Seals
        { id: "quest-seal-bronze", name: "Bronze Splinter Seal", tier: "Uncommon", isQuestItem: true, sellPrice: 0, color: "#c29b38", rim: "#ffe79e", bg: "#261d0f", shape: "horn", history: "A jagged bronze token dropped by bandit scouts near Mortal Village. Etched with archaic furnace marks." },
        { id: "quest-seal-furnace", name: "Emberlands Furnace Seal", tier: "Rare", isQuestItem: true, sellPrice: 0, color: "#d96b38", rim: "#ffd29d", bg: "#2b1910", shape: "scale", history: "A heat-tempered stone stamp used by Ashen operatives to seal volcanic supply caches in Emberlands." },
        { id: "quest-seal-censer", name: "Northern Censer Seal", tier: "Rare", isQuestItem: true, sellPrice: 0, color: "#685c94", rim: "#96f2de", bg: "#181526", shape: "orb", history: "An obsidian censer lid bearing the seal-siphon array of the northern vanguard." },
        { id: "quest-seal-frostpeak", name: "Glacial Frostpeak Seal", tier: "Epic", isQuestItem: true, sellPrice: 0, color: "#6ad1ed", rim: "#ffffff", bg: "#102533", shape: "crystal", history: "An ice-encrusted jade amulet recovered from the freezing vaults beneath Frostpeak Monastery." },
        { id: "quest-seal-azure", name: "Azure River Seal", tier: "Epic", isQuestItem: true, sellPrice: 0, color: "#389e9c", rim: "#c7fffa", bg: "#102424", shape: "feather", history: "A heavy bronze-and-coral stamp recovered from the flagship of the blocked river armada." },
        { id: "quest-seal-cloudveil", name: "Cloudveil Summit Seal", tier: "Legendary", isQuestItem: true, sellPrice: 0, color: "#7b89e0", rim: "#ffe66b", bg: "#171b36", shape: "crystal", history: "A lightning-scarred talisman carried by high commanders guarding the Cloudveil staircase." },
        { id: "quest-seal-causeway", name: "Ashen Causeway Seal", tier: "Legendary", isQuestItem: true, sellPrice: 0, color: "#cf4638", rim: "#ffbe80", bg: "#291312", shape: "scale", history: "The unyielding threshold key recovered when opening the stone gates to Ashen Dao Sanctum." },
        { id: "quest-seal-patriarch", name: "Ashen Dao Patriarch Relic", tier: "Mythic", isQuestItem: true, sellPrice: 0, color: "#a45be0", rim: "#ff9ce0", bg: "#1d122e", shape: "orb", history: "The supreme token dropped by the Ashen Patriarch after his final defeat, marking the restoration of world harmony." },
    ];

    const BY_ENEMY = new Map(MATERIAL_DATA.map(m => [m.enemy, m]));
    const BY_ID = new Map(MATERIAL_DATA.map(m => [m.id, m]));
    const SVG_CACHE = new Map();

    function buildShape(mat) {
        const c = mat.color;
        const r = mat.rim;
        switch (mat.shape) {
            case "pelt":
                return `<path d="M16 18 C22 14 42 14 48 18 L45 48 C36 52 28 52 19 48Z" fill="${c}" stroke="#16141a" stroke-width="2" stroke-linejoin="round"/>`
                    + `<path d="M23 24 Q32 29 41 24 M23 34 Q32 39 41 34" fill="none" stroke="${r}" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`;
            case "flame":
                return `<path d="M32 10 C42 22 48 30 46 42 C44 50 38 54 32 54 C26 54 20 50 18 42 C16 30 22 22 32 10Z" fill="${c}" stroke="#241008" stroke-width="2"/>`
                    + `<path d="M32 23 C37 31 39 36 38 44 C36 48 28 48 26 44 C25 36 27 31 32 23Z" fill="${r}" opacity="0.9"/>`;
            case "horn":
                return `<path d="M20 50 C18 32 28 18 48 12 C42 26 38 36 34 50 C29 53 24 53 20 50Z" fill="${c}" stroke="#14171c" stroke-width="2" stroke-linejoin="round"/>`
                    + `<path d="M26 42 C30 33 34 26 40 20" fill="none" stroke="${r}" stroke-width="2" stroke-linecap="round"/>`;
            case "feather":
                return `<path d="M48 12 C30 14 16 28 16 46 L22 50 C38 46 48 32 48 12Z" fill="${c}" stroke="#131620" stroke-width="2" stroke-linejoin="round"/>`
                    + `<path d="M14 52 L44 18" fill="none" stroke="${r}" stroke-width="2" stroke-linecap="round"/>`;
            case "crystal":
                return `<polygon points="32,9 46,24 41,51 23,51 18,24" fill="${c}" stroke="#0f1b24" stroke-width="2" stroke-linejoin="round"/>`
                    + `<polygon points="32,12 39,25 32,46 25,25" fill="${r}" opacity="0.52"/>`;
            case "scale":
                return `<path d="M14 22 C24 14 40 14 50 22 C48 40 40 50 32 54 C24 50 16 40 14 22Z" fill="${c}" stroke="#121a17" stroke-width="2" stroke-linejoin="round"/>`
                    + `<path d="M20 26 C28 21 36 21 44 26 M23 36 C29 33 35 33 41 36" fill="none" stroke="${r}" stroke-width="1.8" stroke-linecap="round"/>`;
            default:
                return `<circle cx="32" cy="33" r="17" fill="${c}" stroke="#14111c" stroke-width="2"/>`
                    + `<circle cx="32" cy="33" r="11" fill="${r}" opacity="0.45"/>`
                    + `<ellipse cx="26" cy="26" rx="4" ry="6" transform="rotate(24 26 26)" fill="#fff" opacity="0.72"/>`;
        }
    }

    const MATERIALS_PAGE_SIZE = 25;
    let matCategoryFilter = "all"; // "all" | "beast" | "herbs" | "dust"
    let matSearchText = "";
    let matPage = 1;

    function resolveAnyMaterial(id) {
        if (BY_ID.has(id)) return BY_ID.get(id);
        if (id === "medicinal-dust" && window.MEDICINAL_DUST) return window.MEDICINAL_DUST;
        if (typeof window.getHerbById === "function") {
            const herb = window.getHerbById(id);
            if (herb) return herb;
        }
        return null;
    }

    function getAllKnownMaterials() {
        const herbs = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
        const dust = window.MEDICINAL_DUST ? [window.MEDICINAL_DUST] : [];
        return [...MATERIAL_DATA, ...herbs, ...dust];
    }

    function getMaterialIconSvg(idOrName) {
        const raw = String(idOrName || "");
        if (raw === "medicinal-dust" && typeof window.getDustIconSvg === "function") {
            return window.getDustIconSvg();
        }
        if ((raw.startsWith("herb-") || raw.startsWith("sherb-")) && typeof window.getHerbIconSvg === "function") {
            return window.getHerbIconSvg(raw);
        }
        const key = raw.toLowerCase().trim();
        if (SVG_CACHE.has(key)) return SVG_CACHE.get(key);
        const byHerbName = Array.isArray(window.HERB_DATA)
            ? window.HERB_DATA.find(h => h.name.toLowerCase() === key)
            : null;
        if (byHerbName && typeof window.getHerbIconSvg === "function") {
            return window.getHerbIconSvg(byHerbName.id);
        }
        const mat = BY_ID.get(idOrName) || MATERIAL_DATA.find(m => m.name.toLowerCase() === key) || MATERIAL_DATA[0];
        const svg = `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet" class="custom-material-svg" aria-hidden="true">`
            + `<rect x="2" y="2" width="60" height="60" rx="14" fill="${mat.bg}" stroke="${mat.rim}" stroke-width="2"/>`
            + `<circle cx="32" cy="32" r="20" fill="${mat.color}" opacity="0.22"/>`
            + buildShape(mat)
            + `</svg>`;
        SVG_CACHE.set(key, svg);
        return svg;
    }

    function ensureMaterialsMap() {
        if (typeof gameData === "undefined") return {};
        if (!gameData.materials || typeof gameData.materials !== "object") {
            gameData.materials = {};
        }
        // One-time seamless migration for legacy saves storing southern herbs in gameData.southernHerbs
        if (gameData.southernHerbs && typeof gameData.southernHerbs === "object") {
            const keys = Object.keys(gameData.southernHerbs);
            if (keys.length) {
                for (let i = 0; i < keys.length; i++) {
                    const k = keys[i];
                    const qty = Math.max(0, Math.floor(Number(gameData.southernHerbs[k]) || 0));
                    if (qty > 0) {
                        gameData.materials[k] = Math.max(0, Math.floor(Number(gameData.materials[k]) || 0)) + qty;
                    }
                    delete gameData.southernHerbs[k];
                }
            }
        }
        for (let i = 0; i < MATERIAL_DATA.length; i++) {
            const m = MATERIAL_DATA[i];
            if (m.isQuestItem && (gameData.materials[m.id] === undefined || gameData.materials[m.id] < 1)) {
                gameData.materials[m.id] = 1;
            }
        }
        return gameData.materials;
    }

    function getEnemyMaterial(enemyName) {
        return BY_ENEMY.get(enemyName) || null;
    }

    function getMaterialById(id) {
        return resolveAnyMaterial(id);
    }

    function getMaterialCount(id) {
        const map = ensureMaterialsMap();
        return Math.max(0, Math.floor(Number(map[id]) || 0));
    }

    function getMaterialSellPrice(mat) {
        if (!mat) return 1;
        const mult = typeof spiritStoneEarningsMultiplier === "number" ? spiritStoneEarningsMultiplier : 1;
        return Math.max(1, Math.floor((mat.sellPrice || 10) * mult));
    }

    // Infinite stacking: no maximum limit
    function addMaterial(id, amount = 1) {
        if (!resolveAnyMaterial(id) || !Number.isFinite(amount) || amount <= 0) return 0;
        const map = ensureMaterialsMap();
        map[id] = Math.max(0, Math.floor((map[id] || 0) + amount));
        return map[id];
    }

    function consumeMaterial(id, amount = 1) {
        const current = getMaterialCount(id);
        if (current < amount) return false;
        const map = ensureMaterialsMap();
        map[id] = current - amount;
        return true;
    }

    function sellMaterial(id, qty = 1) {
        const mat = resolveAnyMaterial(id);
        if (!mat) return;
        const owned = getMaterialCount(id);
        const amount = Math.min(owned, Math.max(1, Math.floor(qty)));
        if (amount <= 0) return;
        if (!consumeMaterial(id, amount)) return;
        const price = getMaterialSellPrice(mat) * amount;
        gameData.coins += price;
        if (typeof addLifetimeCoins === "function") addLifetimeCoins(price);
        if (typeof window.playUiSfx === "function") window.playUiSfx("sell");
        const fmt = typeof format === "function" ? format : (n => String(n));
        if (typeof showToast === "function") showToast(`Sold ${amount}x ${mat.name} for ${fmt(price)} SS.`);
        renderInventoryMaterials();
        if (typeof window.renderMiscActiveQuests === "function") window.renderMiscActiveQuests();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
    }

    function openMaterialInfoDialog(id, triggerBtn) {
        const mat = resolveAnyMaterial(id);
        if (!mat) return;
        const dialog = document.getElementById("materialInfoDialog");
        if (!dialog) return;
        const fmt = typeof format === "function" ? format : (n => String(n));
        const owned = getMaterialCount(mat.id);
        const unitPrice = getMaterialSellPrice(mat);
        const iconEl = document.getElementById("materialInfoIcon");
        if (iconEl) iconEl.innerHTML = getMaterialIconSvg(mat.id);
        const titleEl = document.getElementById("materialInfoTitle");
        if (titleEl) titleEl.textContent = mat.name;
        const metaEl = document.getElementById("materialInfoMeta");
        const extraTag = mat.isHerb ? ` · Element: ${mat.element}` : "";
        if (metaEl) {
            if (mat.isHerb) {
                const act = mat.activityName || mat.siteName ? ` · Activity: ${mat.activityName || mat.siteName}` : "";
                metaEl.textContent = `${mat.tier} · Element: ${mat.element} · Found in: ${mat.biomeName || "Mortal Realm"}${act} · Owned: x${fmt(owned)} · Value: ${fmt(unitPrice)} SS each`;
            } else if (mat.isQuestItem) {
                metaEl.textContent = `${mat.tier} · Main Quest Relic · Owned: x${fmt(owned)} · Bound Quest Item (Non-Sellable)`;
            } else {
                metaEl.textContent = `${mat.tier}${extraTag} · From ${mat.enemy} · Owned: x${fmt(owned)} · Value: ${fmt(unitPrice)} SS each`;
            }
        }
        const loreEl = document.getElementById("materialInfoHistory");
        if (loreEl) loreEl.textContent = mat.history;
        const sellAllBtn = document.getElementById("materialInfoSellAllBtn");
        if (sellAllBtn) {
            if (owned > 0 && !mat.isQuestItem) {
                sellAllBtn.classList.remove("hidden");
                sellAllBtn.textContent = `Sell All (x${fmt(owned)} · ${fmt(unitPrice * owned)} SS)`;
                sellAllBtn.onclick = () => {
                    sellMaterial(mat.id, owned);
                    if (dialog.open) dialog.close();
                };
            } else {
                sellAllBtn.classList.add("hidden");
            }
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        if (typeof toggleAnchoredInfo === "function" && triggerBtn) {
            toggleAnchoredInfo(triggerBtn, dialog, "right");
        } else if (!dialog.open) {
            dialog.show();
        }
    }

    function renderMaterialCard(mat, qty, fmt) {
        const tierSlug = (mat.tier || "common").toLowerCase();
        const unitPrice = getMaterialSellPrice(mat);

        const card = document.createElement("article");
        card.className = `inventory-card tier-${tierSlug}`;

        const header = document.createElement("div");
        header.className = "inventory-card-header";
        const title = document.createElement("h4");
        title.className = "inventory-card-title";
        title.textContent = qty > 1 ? `${mat.name} x${fmt(qty)}` : mat.name;
        title.title = `${mat.name} (x${qty})`;
        const headerMeta = document.createElement("div");
        headerMeta.className = "inventory-card-header-meta";
        const rarity = document.createElement("span");
        rarity.className = "item-tier inventory-card-tier";
        rarity.textContent = mat.tier || "Common";
        headerMeta.appendChild(rarity);
        header.append(title, headerMeta);

        const body = document.createElement("div");
        body.className = "inventory-card-body";
        const iconCol = document.createElement("div");
        iconCol.className = "inventory-card-icon-col";
        const iconBox = document.createElement("div");
        iconBox.className = `inventory-card-icon-box tier-${tierSlug}`;
        iconBox.innerHTML = getMaterialIconSvg(mat.id);
        iconCol.appendChild(iconBox);

        const infoCol = document.createElement("div");
        infoCol.className = "inventory-card-info-col";
        const desc = document.createElement("p");
        desc.className = "inventory-card-description";
        if (mat.isHerb) {
            const act = mat.activityName || mat.siteName ? ` · Activity: ${mat.activityName || mat.siteName}` : "";
            desc.textContent = `Found in: ${mat.biomeName || "Mortal Realm"}${act} · ${mat.element} herb.`;
        } else if (mat.isDust) {
            desc.textContent = "Residue from failed alchemy brews. Sell to peddlers for modest Spirit Stones.";
        } else if (mat.isQuestItem) {
            desc.textContent = "Quest item / seal collected during Main Quest progression. Non-sellable, non-equippable artifact.";
        } else {
            desc.textContent = `Dropped by ${mat.enemy}. Used for forging, sect commissions, and trading.`;
        }
        const tags = document.createElement("div");
        tags.className = "inventory-card-effects";
        const qtyTag = document.createElement("span");
        qtyTag.className = "effect-tag effect-qi";
        qtyTag.textContent = `Owned: x${fmt(qty)}`;
        tags.appendChild(qtyTag);
        if (mat.isHerb) {
            const elTag = document.createElement("span");
            elTag.className = "effect-tag";
            elTag.textContent = mat.element;
            tags.appendChild(elTag);
        }
        infoCol.append(desc, tags);
        body.append(iconCol, infoCol);

        const actions = document.createElement("div");
        actions.className = "inventory-card-actions";
        const infoBtn = document.createElement("button");
        infoBtn.type = "button";
        infoBtn.className = "w3-button equip-button material-info-btn";
        infoBtn.textContent = "Info";
        infoBtn.onclick = () => openMaterialInfoDialog(mat.id, infoBtn);

        actions.append(infoBtn);
        if (!mat.isQuestItem) {
            const sellBtn = document.createElement("button");
            sellBtn.type = "button";
            sellBtn.className = "w3-button sell-button";
            sellBtn.textContent = `Sell: ${fmt(unitPrice)}`;
            sellBtn.onclick = () => sellMaterial(mat.id, 1);
            actions.append(sellBtn);
        }
        card.append(header, body, actions);
        return card;
    }

    function renderInventoryMaterials() {
        const grid = document.getElementById("materialsInventoryGrid");
        if (!grid) return;
        const map = ensureMaterialsMap();
        const allItems = getAllKnownMaterials();
        const ownedAll = allItems.filter(m => (map[m.id] || 0) > 0);
        const fmt = typeof format === "function" ? format : (n => String(n));

        const toolbar = document.getElementById("materialsFilterToolbar");
        if (toolbar) {
            toolbar.querySelectorAll(".mat-filter-tab").forEach(btn => {
                btn.classList.toggle("is-active", btn.getAttribute("data-mat-filter") === matCategoryFilter);
            });
        }

        let filtered = ownedAll;
        if (matCategoryFilter === "beast") filtered = filtered.filter(m => !m.isHerb && !m.isDust && !m.isQuestItem);
        else if (matCategoryFilter === "herbs") filtered = filtered.filter(m => m.isHerb);
        else if (matCategoryFilter === "dust") filtered = filtered.filter(m => m.isDust);
        else if (matCategoryFilter === "quest") filtered = filtered.filter(m => m.isQuestItem);

        const q = matSearchText.trim().toLowerCase();
        if (q) {
            filtered = filtered.filter(m =>
                m.name.toLowerCase().includes(q)
                || String(m.tier || "").toLowerCase().includes(q)
                || String(m.element || "").toLowerCase().includes(q)
                || String(m.biomeName || m.enemy || "").toLowerCase().includes(q)
            );
        }

        const totalPages = Math.max(1, Math.ceil(filtered.length / MATERIALS_PAGE_SIZE));
        if (matPage > totalPages) matPage = totalPages;
        if (matPage < 1) matPage = 1;
        const start = (matPage - 1) * MATERIALS_PAGE_SIZE;
        const visible = filtered.slice(start, start + MATERIALS_PAGE_SIZE);

        grid.replaceChildren();
        if (!filtered.length) {
            const empty = document.createElement("div");
            empty.className = "inventory-empty-notice materials-empty-note";
            empty.textContent = ownedAll.length
                ? "No owned materials match that filter or search query."
                : "No materials collected yet. Hunt beasts or join herb gathering Activities on the World map.";
            grid.appendChild(empty);
        } else {
            visible.forEach(mat => {
                grid.appendChild(renderMaterialCard(mat, Math.floor(map[mat.id] || 0), fmt));
            });
        }

        const pager = document.getElementById("materialsPaginationBar");
        if (pager) {
            pager.classList.toggle("hidden", filtered.length <= MATERIALS_PAGE_SIZE);
            const info = pager.querySelector(".pager-info");
            if (info) info.textContent = `Showing ${visible.length ? start + 1 : 0}-${start + visible.length} of ${filtered.length} · Page ${matPage}/${totalPages}`;
            const prevBtn = pager.querySelector("[data-pager='prev']");
            const nextBtn = pager.querySelector("[data-pager='next']");
            if (prevBtn) prevBtn.disabled = matPage <= 1;
            if (nextBtn) nextBtn.disabled = matPage >= totalPages;
        }
    }

    function setMaterialsCategoryFilter(cat) {
        matCategoryFilter = cat || "all";
        matPage = 1;
        renderInventoryMaterials();
    }

    function searchMaterials(query) {
        matSearchText = String(query ?? "");
        matPage = 1;
        renderInventoryMaterials();
    }

    function stepMaterialsPage(delta) {
        matPage += Number(delta) || 0;
        renderInventoryMaterials();
    }

    window.MATERIAL_DATA = MATERIAL_DATA;
    window.getMaterialIconSvg = getMaterialIconSvg;
    window.getEnemyMaterial = getEnemyMaterial;
    window.getMaterialById = getMaterialById;
    window.getMaterialCount = getMaterialCount;
    window.addMaterial = addMaterial;
    window.consumeMaterial = consumeMaterial;
    window.sellMaterial = sellMaterial;
    window.openMaterialInfoDialog = openMaterialInfoDialog;
    window.renderInventoryMaterials = renderInventoryMaterials;
    window.setMaterialsCategoryFilter = setMaterialsCategoryFilter;
    window.searchMaterials = searchMaterials;
    window.stepMaterialsPage = stepMaterialsPage;
})();
