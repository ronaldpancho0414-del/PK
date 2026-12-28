/* Village Activities: 13 Botanical Herb Gathering Expeditions per Mortal Realm city (91 activities total).
   Each activity has strict cultivation realm and stage requirements, unique biome drop pools,
   and optional auto-repeat support configured in Settings. Zero em-dashes. */
(function () {
    "use strict";

    // 13 activities progression template per city (indices 0..12)
    // Scaled across Qi Gathering (Realm 0) up to Immortal Ascendant (Realm 6)
    const REALM_SCHEDULE = [
        { realm: 0, stage: 1,  days: 50, fee: 0,      minDrop: 18, maxDrop: 24, species: [4, 6], weights: { Common: 78, Uncommon: 22 } },
        { realm: 0, stage: 4,  days: 54, fee: 120,    minDrop: 20, maxDrop: 27, species: [5, 7], weights: { Common: 60, Uncommon: 35, Rare: 5 } },
        { realm: 0, stage: 8,  days: 58, fee: 260,    minDrop: 22, maxDrop: 30, species: [5, 7], weights: { Common: 45, Uncommon: 45, Rare: 10 } },
        { realm: 1, stage: 1,  days: 64, fee: 550,    minDrop: 24, maxDrop: 33, species: [5, 8], weights: { Common: 28, Uncommon: 54, Rare: 18 } },
        { realm: 1, stage: 6,  days: 70, fee: 950,    minDrop: 26, maxDrop: 36, species: [6, 8], weights: { Common: 15, Uncommon: 55, Rare: 30 } },
        { realm: 2, stage: 1,  days: 76, fee: 1600,   minDrop: 28, maxDrop: 38, species: [6, 9], weights: { Uncommon: 40, Rare: 48, Epic: 12 } },
        { realm: 2, stage: 6,  days: 82, fee: 2600,   minDrop: 30, maxDrop: 40, species: [6, 9], weights: { Uncommon: 25, Rare: 55, Epic: 20 } },
        { realm: 3, stage: 1,  days: 88, fee: 4200,   minDrop: 32, maxDrop: 43, species: [7, 10], weights: { Rare: 50, Epic: 40, Legendary: 10 } },
        { realm: 3, stage: 6,  days: 94, fee: 6800,   minDrop: 34, maxDrop: 45, species: [7, 10], weights: { Rare: 35, Epic: 50, Legendary: 15 } },
        { realm: 4, stage: 1,  days: 100, fee: 11000, minDrop: 36, maxDrop: 48, species: [7, 11], weights: { Epic: 55, Legendary: 35, Mythic: 10 } },
        { realm: 4, stage: 6,  days: 106, fee: 18000, minDrop: 38, maxDrop: 50, species: [8, 11], weights: { Epic: 40, Legendary: 45, Mythic: 15 } },
        { realm: 5, stage: 1,  days: 112, fee: 29000, minDrop: 40, maxDrop: 52, species: [8, 12], weights: { Epic: 25, Legendary: 55, Mythic: 20 } },
        { realm: 6, stage: 1,  days: 120, fee: 48000, minDrop: 42, maxDrop: 55, species: [8, 12], weights: { Legendary: 60, Mythic: 40 } },
    ];

    const CITY_SITE_META = {
        "mortal-village": [
            { name: "Dewy Mill Meadows", summary: "Gentle lantern-lit meadows brimming with morning clover and sweet herbal sprouts." },
            { name: "Lantern Ridge Hedgerows", summary: "Old stone wall hedgerows harboring sheltered roots and briar bushes." },
            { name: "Old Cedar Spring Bank", summary: "Damp mossy spring banks feeding fragrant wild reeds and bitter tonic roots." },
            { name: "Wild Wheatfield Fallow", summary: "Rich fallow furrows where soil qi nourishes deep earth-vein bulbs and tubers." },
            { name: "Brookside Willow Bank", summary: "Weeping willow banks dripping clean dew into tranquil pools of quiet water-ferns." },
            { name: "West Hillside Briar Path", summary: "Stony sun-warmed slopes sprouting resilient briar berries and thorny healing sage." },
            { name: "Sunset Orchard Furrows", summary: "Aged apricot orchard furrows where sweet fungal caps thrive under twilight shadows." },
            { name: "Quiet Bamboo Copse", summary: "Slender green bamboo groves hiding rare secluded shoots and wood-qi stalks." },
            { name: "Farmer's Sacred Wellhead", summary: "An ancient stone wellhead surrounded by damp bryophytes and vital medicinal herbs." },
            { name: "Ancient Village Shrine Mound", summary: "A spirit-weathered stone barrow hosting potent ancestral ginseng and sage." },
            { name: "Hearthstone Boundary Verge", summary: "Boundary stone ledges washed by centuries of village woodsmoke and mild ley energy." },
            { name: "Serene Millpond Shoal", summary: "Shallow gravel shallows where rare yin-touched lotuses and water mint take root." },
            { name: "First-Dawn Hilltop Crest", summary: "The highest village lookout bathed in pure sunrise rays that awaken apex morning herbs." },
        ],
        "jadewood-forest": [
            { name: "Emerald Fern Hollows", summary: "Deep forest hollows carpeted with spiraling emerald ferns and damp bryophytes." },
            { name: "Moss-Draped Pine Clearing", summary: "Quiet pine clearings where amber resin drips onto rich forest floor seedlings." },
            { name: "Resinous Pine Gorge", summary: "Steep cedar cliffs where ancient wood qi condenses inside tough fibrous roots." },
            { name: "Deep Spirit Marsh", summary: "Fog-choked bog pools nurturing rare water-ferns and night-blooming spirit caps." },
            { name: "Coiling Briar Thicket", summary: "Dense thorn thickets concealing prized medicinal berries and protective barks." },
            { name: "Shaded Lingzhi Glade", summary: "Rotting ironwood trunks ringed by dense shelves of glossy purple lingzhi." },
            { name: "Whispering Cedar Falls", summary: "Misting waterfall ledges where cool air nurtures delicate orchid petals." },
            { name: "Ancient Worldroot Trench", summary: "Deep geological chasms where primeval tree roots channel deep pulse energy." },
            { name: "Dew-Drenched Jade Grove", summary: "A sacred copse of translucent jade bamboo holding condensed dew pearls." },
            { name: "Sunken Wood-Spike Basin", summary: "A mineral-rich sinkhole sprouting resilient iron-stemmed mountain grasses." },
            { name: "Moonshadow Spore Cavern", summary: "Subterranean root caves glowing softly with bioluminescent fungus and spores." },
            { name: "Verdant Spirit Spring Ledge", summary: "An elevated plateau spring where pure high-wood qi feeds vibrant spirit blossoms." },
            { name: "Primordial Timber Heart", summary: "The ancient center of Jadewood Forest where mythical longevity botanicals mature." },
        ],
        "emberlands": [
            { name: "Ashdune Oasis Bushes", summary: "Basalt depression margins sprouting tough heat-hardened sage and crimson brush." },
            { name: "Warm Cinnabar Creekbed", summary: "Dry mineral washes rich in cinnabar silt and heat-tempered desert roots." },
            { name: "Sulfur Vent Terraces", summary: "Geothermal cracks venting warm mineral steam over fiery sulfur blossoms." },
            { name: "Scorching Caldera Rim", summary: "Crater precipices where solar energy bakes wild ginseng into amber crystals." },
            { name: "Basalt Needle Crevices", summary: "Jagged lava formations sheltering sharp fire-aligned thistles and thorns." },
            { name: "Obsidian Glass Dunes", summary: "Glistening black volcanic dunes where rare solar-seeking succulents thrive." },
            { name: "Smoldering Root Caves", summary: "Warm underground lava tubes supporting aromatic smoldering barks." },
            { name: "Solar Spark Hollows", summary: "Depressions that focus daytime heat into pure yang-nourishing herbs." },
            { name: "Magma-Vein Terrace", summary: "Rock shelves glowing faintly with underground magma veins that feed vibrant stalks." },
            { name: "Ashen Phoenix Nest Ledge", summary: "High crags where legend says firebirds roosted, leaving behind flaming petals." },
            { name: "Thermal Spring Grotto", summary: "Subterranean boiling springs harboring rare mineral-veined steam lotuses." },
            { name: "Blazing Yang Crater Floor", summary: "The core caldera floor pulsing with intense yang qi and radiant spirit cores." },
            { name: "Eternal Core-Fire Hearth", summary: "The apex volcanic sanctum where mythical sun-forged lotus herbs endure eternal flame." },
        ],
        "azure-river-city": [
            { name: "Delta Tideway Reeds", summary: "Tidewashed mudflats dense with sweet river reeds and dewy morning stalks." },
            { name: "Water-Lily Canal Silt", summary: "Tranquil city canal shallows hosting floating water lilies and tender stems." },
            { name: "Rivermist Sandbar", summary: "Foggy sandbars where morning vapor condenses into translucent mist bulbs." },
            { name: "Sunken Pearl Shallows", summary: "Clear river margins over pearl oyster beds nourishing pale water orchids." },
            { name: "Fisherman's Quiet Weir", summary: "Wooden river weirs catching nutrient-rich river silt that feeds healing moss." },
            { name: "Azure Hydro-Creek Verge", summary: "A winding freshwater branch where cool blue currents nurture hydro-ferns." },
            { name: "Dragon-Whisker Reed Bed", summary: "Thick delta reed patches whose fibrous stems channel pure water essence." },
            { name: "Misty Harbor Embankment", summary: "Stone harbor pilings washed by river breezes where salt-hardened herbs cling." },
            { name: "Lotus-Lantern Bay", summary: "A calm estuary bay shimmering with glowing night-blooming water lotuses." },
            { name: "Submerged Coral Reef Shoal", summary: "Brackish shoals where mineralized underwater plants mature undisturbed." },
            { name: "Estuary Yin-Tide Marsh", summary: "Tidal marshes where cool ocean yin merges with fresh river currents." },
            { name: "Flowing Dragonpool Basin", summary: "A deep swirling whirlpool basin where spiritual river vortexes feed rare bulbs." },
            { name: "Sovereign River-Vein Sanctum", summary: "The mystical source of the Azure River where mythic azure lotuses unfold." },
        ],
        "frostpeak": [
            { name: "Sleet-Swept Scree", summary: "Granite rubble slopes covered in cold-tolerant moss caps and silver lichens." },
            { name: "Pine-Frost Foothills", summary: "Stunted high-altitude conifers sheltering resilient mountain roots and bark." },
            { name: "Glacial Crevasse Ledges", summary: "Protected wind-free ice cracks where crisp snow orchids open their petals." },
            { name: "Blue-Ice Caverns", summary: "Luminous frozen caves dripping mineral ice water onto pale yin roots." },
            { name: "Frozen Wind Ridge", summary: "Exposed mountain spines where gale-force winds crystallize tough spirit briars." },
            { name: "Permafrost Moss Banks", summary: "Centuries-old tundra soil beds harboring slow-growing medicinal lichens." },
            { name: "Sub-Zero Crystal Gorge", summary: "A sheer canyon where frost vapor freezes instantly into crystalline herbal buds." },
            { name: "White-Out Lichen Ledge", summary: "Blizzard-swept cliffs where rare white-spore mushrooms withstand extreme cold." },
            { name: "Howling Glacier Chasm", summary: "Deep glacier fissures echoing with mountain wind and sheltering frozen marrow roots." },
            { name: "Glacial Marrow Vaults", summary: "Pristine ice chambers holding millennial ice-vein lotuses and pure yin cores." },
            { name: "Frozen Dragon Peak Gap", summary: "High pass windswept by celestial frost where hardy dragon-scale mosses cling." },
            { name: "Aurora-Bathed Snowshelf", summary: "High mountain plateaus washed by polar auroras that charge dormant herb seeds." },
            { name: "Apex Frost-Crown Sanctum", summary: "The highest summit spire of Frostpeak where mythic ninefold ice lotuses bloom." },
        ],
        "cloudveil-summit": [
            { name: "Lower Cloud Walkways", summary: "Carved stone paths along the lower vapor belt lined with aromatic sky-herbs." },
            { name: "Misty Pine Terrace", summary: "Level stone terraces surrounded by ancient twisted pines and drifting mist." },
            { name: "Galewind Shrine Cliffs", summary: "Windy precipices where mountain breezes carry pure atmospheric spirit dew." },
            { name: "Wind-Carved Stone Arches", summary: "Natural rock arches supporting hanging cloud-mosses and airy orchids." },
            { name: "Sky-Dew Grass Plateau", summary: "High grassland meadows washed by golden mountain vapor each morning." },
            { name: "Mountain-Crown Pass", summary: "A high-altitude defile connecting peaks where sharp metal-qi thistles thrive." },
            { name: "Cloud-Sea Lookout Point", summary: "A protruding cliff ledge above the cloud deck yielding high-potency sun leaves." },
            { name: "Soaring Tempest Verge", summary: "Crags where storm clouds clash, charging wild lightning-blooms with raw energy." },
            { name: "Heavenly Eagle Crags", summary: "Isolated raptor roosts hosting wind-swept herbs steeped in avian qi." },
            { name: "Upper Vapor Garden", summary: "A sheltered mountain bowl where warm upward thermals sustain rare orchids." },
            { name: "Lightning-Tolerant Ledge", summary: "High peak ledges where thunder strikes harden the tough bark of spirit boughs." },
            { name: "Heaven-Brushing Peak", summary: "The upper cloud crest where rare nine-petalled cloud blossoms drink pure dawnlight." },
            { name: "Grand Cloud-Palace Apex", summary: "The summit sanctum bathed in celestial golden haze, yielding mythic sky-lotus herbs." },
        ],
        "heavenly-capital": [
            { name: "Outer Marble Terrace", summary: "Terraced cloudstone parterres irrigated by filtered celestial fountain mist." },
            { name: "Imperial Moat Reeds", summary: "The protected palace perimeter where calm sacred waterways feed fragrant reeds." },
            { name: "Palace Bell-Tower Garden", summary: "Courtyard planters echoing with harmonic bronze bells that harmonize growing herbs." },
            { name: "Celestial Botanical Cloister", summary: "Imperial conservatory terraces brimming with sovereign orchids and golden lingzhi." },
            { name: "Starlit Conservatory", summary: "Crystal-domed conservatories focusing pure starlight onto rare cultivated buds." },
            { name: "Golden Tile Courtyard Margin", summary: "Palatial borders where high spirit stone runoff enriches medicinal soil beds." },
            { name: "Dragon-Pillar Orchid Steps", summary: "Carved jade staircases lined with fragrant imperial orchids and rare bulbs." },
            { name: "Emperor's Lingzhi Nursery", summary: "Enclosed royal chambers cultivating centuries-old sovereign lingzhi." },
            { name: "Nine-Tripod Altar Verges", summary: "Sacred ritual grounds where lingering sacrificial qi feeds dense spirit blossoms." },
            { name: "Imperial Alchemical Parterre", summary: "Specialized garden beds tended by imperial alchemists for top-grade elixirs." },
            { name: "Sovereign Dew Fountain Court", summary: "Marble fountains misting sweet celestial water over rare immortal sprouts." },
            { name: "Celestial Dao-Root Pavilion", summary: "A pavilion built over a convergent earth vein nurturing profound enlightenment roots." },
            { name: "Apex Starlight Sovereign Domain", summary: "The highest realm sanctuary producing the rarest mythic herbs in all Mortal lands." },
        ],
    };

    // Build the 91 activities dictionary (13 per city)
    const EXPEDITION_SITES = {};
    Object.keys(CITY_SITE_META).forEach(provId => {
        const metaList = CITY_SITE_META[provId];
        EXPEDITION_SITES[provId] = metaList.map((m, idx) => {
            const sched = REALM_SCHEDULE[idx] || REALM_SCHEDULE[REALM_SCHEDULE.length - 1];
            return {
                id: `${provId}-act-${idx + 1}`,
                idx: idx + 1,
                name: m.name,
                days: sched.days,
                fee: sched.fee,
                realm: sched.realm,
                stage: sched.stage,
                minDrop: sched.minDrop,
                maxDrop: sched.maxDrop,
                speciesCount: sched.species,
                tierWeights: sched.weights,
                summary: m.summary,
            };
        });
    });

    function getVillageSites(provId) {
        return EXPEDITION_SITES[provId] || EXPEDITION_SITES["mortal-village"];
    }

    function isActivityUnlocked(site) {
        if (typeof gameData === "undefined") return false;
        const rReq = Number.isInteger(site.realm) ? site.realm : 0;
        const sReq = Number.isInteger(site.stage) ? site.stage : 1;
        return (gameData.realmIndex > rReq) || (gameData.realmIndex === rReq && gameData.stage >= sReq);
    }

    function pickWeightedTier(weights) {
        const entries = Object.entries(weights || {});
        const total = entries.reduce((acc, [, w]) => acc + w, 0);
        let roll = Math.random() * (total || 1);
        for (const [tier, weight] of entries) {
            roll -= weight;
            if (roll <= 0) return tier;
        }
        return entries[0]?.[0] || "Common";
    }

    let herbIndexBuiltFor = null;
    let herbIndexLen = -1;
    let herbsByBiome = new Map();
    let herbsByBiomeAndSite = new Map();
    let herbsByBiomeAndTier = new Map();
    let herbsBySiteAndTier = new Map();

    function ensureHerbIndexes(allHerbs) {
        if (herbIndexBuiltFor === allHerbs && herbIndexLen === allHerbs.length) return;
        herbIndexBuiltFor = allHerbs;
        herbIndexLen = allHerbs.length;
        herbsByBiome = new Map();
        herbsByBiomeAndSite = new Map();
        herbsByBiomeAndTier = new Map();
        herbsBySiteAndTier = new Map();

        const pushMap = (map, key, val) => {
            let arr = map.get(key);
            if (!arr) {
                arr = [];
                map.set(key, arr);
            }
            arr.push(val);
        };

        for (let i = 0; i < allHerbs.length; i++) {
            const h = allHerbs[i];
            if (!h) continue;
            const b = h.biomeId || "";
            const t = h.tier || "";
            pushMap(herbsByBiome, b, h);
            pushMap(herbsByBiomeAndTier, `${b}|${t}`, h);
            if (h.siteId) {
                const sKey = `${b}|id:${h.siteId}`;
                pushMap(herbsByBiomeAndSite, sKey, h);
                pushMap(herbsBySiteAndTier, `${sKey}|${t}`, h);
            }
            if (h.activityName) {
                const nKey = `${b}|name:${h.activityName}`;
                pushMap(herbsByBiomeAndSite, nKey, h);
                pushMap(herbsBySiteAndTier, `${nKey}|${t}`, h);
            }
        }
    }

    function getSiteHerbsIndexed(provId, site, tier = null) {
        const seen = new Set();
        const out = [];
        const addList = (list) => {
            if (!list) return;
            for (let i = 0; i < list.length; i++) {
                const h = list[i];
                if (!seen.has(h.id)) {
                    seen.add(h.id);
                    out.push(h);
                }
            }
        };
        if (tier !== null) {
            addList(herbsBySiteAndTier.get(`${provId}|id:${site.id}|${tier}`));
            addList(herbsBySiteAndTier.get(`${provId}|name:${site.name}|${tier}`));
        } else {
            addList(herbsByBiomeAndSite.get(`${provId}|id:${site.id}`));
            addList(herbsByBiomeAndSite.get(`${provId}|name:${site.name}`));
        }
        return out;
    }

    function pickUnused(list, usedIds) {
        if (!list || !list.length) return null;
        let count = 0;
        let pick = null;
        for (let i = 0; i < list.length; i++) {
            const h = list[i];
            if (!usedIds.has(h.id)) {
                count += 1;
                if (Math.random() * count < 1) pick = h;
            }
        }
        return pick;
    }

    function rollExpeditionHerbs(site, provId) {
        const allHerbs = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
        if (!allHerbs.length) return [];
        ensureHerbIndexes(allHerbs);

        const totalHerbs = site.minDrop + Math.floor(Math.random() * (site.maxDrop - site.minDrop + 1));
        const minSp = site.speciesCount?.[0] || 4;
        const maxSp = site.speciesCount?.[1] || 7;
        const targetSpecies = Math.min(totalHerbs, minSp + Math.floor(Math.random() * (maxSp - minSp + 1)));

        const siteSpecificHerbs = getSiteHerbsIndexed(provId, site, null);
        const cityHerbs = herbsByBiome.get(provId) || [];

        const chosenSpecies = [];
        const usedIds = new Set();

        for (let i = 0; i < targetSpecies; i++) {
            const tier = pickWeightedTier(site.tierWeights);
            let pick = pickUnused(getSiteHerbsIndexed(provId, site, tier), usedIds);
            if (!pick) pick = pickUnused(herbsByBiomeAndTier.get(`${provId}|${tier}`), usedIds);
            if (!pick) pick = pickUnused(siteSpecificHerbs, usedIds);
            if (!pick) pick = pickUnused(cityHerbs, usedIds);
            if (!pick) pick = pickUnused(allHerbs, usedIds);

            if (pick) {
                usedIds.add(pick.id);
                chosenSpecies.push({ herb: pick, count: 0 });
            }
        }

        if (!chosenSpecies.length) return [];

        for (const s of chosenSpecies) s.count = 1;
        let rem = Math.max(0, totalHerbs - chosenSpecies.length);
        while (rem-- > 0) {
            const idx = Math.floor(Math.random() * chosenSpecies.length);
            chosenSpecies[idx].count += 1;
        }
        return chosenSpecies;
    }

    function ensureActivityState() {
        if (typeof gameData === "undefined") return null;
        if (gameData.activeHerbExpedition && typeof gameData.activeHerbExpedition === "object") {
            return gameData.activeHerbExpedition;
        }
        return null;
    }

    function startHerbExpedition(provId, siteId) {
        if (typeof gameData === "undefined") return;
        const sites = getVillageSites(provId);
        const site = sites.find(s => s.id === siteId);
        if (!site) return;

        if (!isActivityUnlocked(site)) {
            const realmName = typeof cultivationRealms !== "undefined" && cultivationRealms[site.realm]
                ? cultivationRealms[site.realm].name
                : `Realm ${site.realm + 1}`;
            if (typeof showToast === "function") showToast(`Requires ${realmName} Stage ${site.stage}.`);
            return;
        }

        if (ensureActivityState()) {
            if (typeof showToast === "function") showToast("An herb gathering expedition is already underway.");
            return;
        }

        const fmt = typeof format === "function" ? format : (n => String(n));
        if (site.fee > 0 && gameData.coins < site.fee) {
            if (typeof showToast === "function") showToast(`Need ${fmt(site.fee)} Spirit Stones to fund supplies.`);
            return;
        }

        if (site.fee > 0) gameData.coins -= site.fee;
        const provName = typeof window.getProvinceMeta === "function"
            ? (window.PROVINCE_META?.find(p => p.id === provId)?.name || provId)
            : provId;

        gameData.activeHerbExpedition = {
            provId,
            provName,
            siteId: site.id,
            siteName: site.name,
            daysDone: 0,
            daysTotal: site.days,
        };
        if (typeof window.playUiSfx === "function") window.playUiSfx("buy");
        if (typeof showToast === "function") {
            showToast(`Dispatched herb gathering at ${site.name} (${site.days} days). Runs in background.`);
        }
        refreshActivitiesUi();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
    }

    function cancelHerbExpedition() {
        if (typeof gameData === "undefined" || !gameData.activeHerbExpedition) return;
        const name = gameData.activeHerbExpedition.siteName;
        gameData.activeHerbExpedition = null;
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        if (typeof showToast === "function") showToast(`Cancelled expedition at ${name}.`);
        refreshActivitiesUi();
        if (typeof saveGameData === "function") saveGameData();
    }

    function advanceHerbExpedition(deltaDays) {
        if (typeof gameData === "undefined" || !gameData.activeHerbExpedition) return;
        if (!Number.isFinite(deltaDays) || deltaDays <= 0) return;
        const exp = gameData.activeHerbExpedition;
        exp.daysDone = Math.min(exp.daysTotal, (exp.daysDone || 0) + deltaDays);

        if (exp.daysDone >= exp.daysTotal) {
            const sites = getVillageSites(exp.provId);
            const site = sites.find(s => s.id === exp.siteId) || sites[0];
            const haul = rollExpeditionHerbs(site, exp.provId);
            let totalAdded = 0;
            if (typeof window.addMaterial === "function") {
                haul.forEach(entry => {
                    window.addMaterial(entry.herb.id, entry.count);
                    totalAdded += entry.count;
                });
            }
            const topNames = haul
                .slice()
                .sort((a, b) => (b.herb.tierRank - a.herb.tierRank) || (b.count - a.count))
                .slice(0, 3)
                .map(h => `${h.count}x ${h.herb.name}`)
                .join(", ");

            const finishedSite = exp.siteName;
            const finishedProvId = exp.provId;
            const finishedSiteId = exp.siteId;
            gameData.activeHerbExpedition = null;

            if (typeof window.playUiSfx === "function") window.playUiSfx("level-up");
            if (typeof showToast === "function") {
                showToast(`Gathering complete at ${finishedSite}! Harvested ${totalAdded} herbs (${haul.length} species).`);
            }
            if (typeof addStoryEntry === "function") {
                addStoryEntry(`Returned from ${finishedSite} with ${totalAdded} herbs across ${haul.length} species, including ${topNames}.`, true, "event");
            }
            if (typeof window.renderInventoryMaterials === "function") {
                const matPane = document.getElementById("miscMaterialsSection");
                if (matPane && !matPane.classList.contains("hidden")) window.renderInventoryMaterials();
            }
            refreshActivitiesUi();
            if (typeof saveGameData === "function") saveGameData();

            // Auto-repeat same selected activity if setting is ON and player can afford fee
            if (gameData.autoActivities && typeof isAlive === "function" && isAlive()) {
                const finishedSiteDef = getVillageSites(finishedProvId)?.find(s => s.id === finishedSiteId);
                if (finishedSiteDef && (!finishedSiteDef.fee || gameData.coins >= finishedSiteDef.fee)) {
                    startHerbExpedition(finishedProvId, finishedSiteId);
                }
            }
            return;
        }

        // Live progress bar update (dirty-checked)
        const fill = document.getElementById("activeHerbExpFill");
        const label = document.getElementById("activeHerbExpLabel");
        if (fill && label) {
            const pctStr = `${Math.min(100, (exp.daysDone / Math.max(1, exp.daysTotal)) * 100).toFixed(1)}%`;
            const left = Math.max(0, Math.ceil(exp.daysTotal - exp.daysDone));
            const labelStr = `${Math.floor(exp.daysDone)} / ${exp.daysTotal} Days (${left}d left)`;
            if (fill.style.width !== pctStr) fill.style.width = pctStr;
            if (label.textContent !== labelStr) label.textContent = labelStr;
        }
    }

    function refreshActivitiesUi() {
        const host = document.getElementById("provinceActivitiesRoot");
        if (!host) return;
        const provId = host.dataset.provId;
        const isHere = host.dataset.isHere === "1";
        const unlocked = host.dataset.unlocked === "1";
        const prov = (window.PROVINCE_META || []).find(p => p.id === provId) || { id: provId, name: provId };
        renderActivitiesTab(host.parentElement, prov, isHere, unlocked);
    }

    function renderActivitiesTab(body, prov, isHere, unlocked) {
        if (!body || !prov) return;
        body.replaceChildren();
        const fmt = typeof format === "function" ? format : (n => String(n));
        const root = document.createElement("div");
        root.id = "provinceActivitiesRoot";
        root.className = "act-panel-shell";
        root.dataset.provId = prov.id;
        root.dataset.isHere = isHere ? "1" : "0";
        root.dataset.unlocked = unlocked ? "1" : "0";

        const head = document.createElement("div");
        head.className = "act-head-row";
        head.innerHTML = `
            <div>
                <h4 class="sect-subheading">Herb Gathering Expeditions · ${prov.name}</h4>
            </div>
        `;
        root.appendChild(head);

        const activeExp = ensureActivityState();
        if (activeExp) {
            const pct = Math.min(100, (activeExp.daysDone / Math.max(1, activeExp.daysTotal)) * 100);
            const left = Math.max(0, Math.ceil(activeExp.daysTotal - activeExp.daysDone));
            const banner = document.createElement("div");
            banner.className = "act-active-banner";
            banner.innerHTML = `
                <div class="act-active-top">
                    <div>
                        <strong>Active Gathering: ${activeExp.siteName}</strong>
                        <span class="act-active-loc">${activeExp.provName} · Progress runs in background${gameData.autoActivities ? " · [Auto-Repeat: ON]" : ""}</span>
                    </div>
                    <button type="button" class="w3-button act-cancel-btn">Cancel</button>
                </div>
                <div class="act-progress-bar">
                    <div id="activeHerbExpFill" class="act-progress-fill" style="width:${pct.toFixed(1)}%"></div>
                    <span id="activeHerbExpLabel" class="act-progress-label">${Math.floor(activeExp.daysDone)} / ${activeExp.daysTotal} Days (${left}d left)</span>
                </div>
            `;
            banner.querySelector(".act-cancel-btn").onclick = () => cancelHerbExpedition();
            root.appendChild(banner);
        }

        const sites = getVillageSites(prov.id);
        const grid = document.createElement("div");
        grid.className = "act-sites-grid";

        sites.forEach(site => {
            const card = document.createElement("article");
            card.className = "sect-sub-card act-site-card";
            const tierChips = Object.entries(site.tierWeights)
                .map(([t, w]) => `<span class="hunt-drop-chip tier-${t.toLowerCase()}"><span class="hunt-drop-name">${t} ${w}%</span></span>`)
                .join("");
            const feeText = site.fee > 0 ? `${fmt(site.fee)} SS` : "Free";
            const busyOther = Boolean(activeExp);
            const canAfford = site.fee <= 0 || (typeof gameData !== "undefined" && gameData.coins >= site.fee);
            const realmUnlocked = isActivityUnlocked(site);
            const reqRealmName = typeof cultivationRealms !== "undefined" && cultivationRealms[site.realm]
                ? cultivationRealms[site.realm].name
                : `Realm ${site.realm + 1}`;

            card.innerHTML = `
                <div class="act-site-top">
                    <strong class="sect-sub-card-title">${site.name}</strong>
                    <span class="act-site-days">${site.days} Days</span>
                </div>
                <div class="act-site-req">
                    <span class="act-req-badge${realmUnlocked ? " is-met" : " is-unmet"}">${realmUnlocked ? "✓ " : "✕ "}Req: ${reqRealmName} ${site.stage > 1 ? `St.${site.stage}` : ""}</span>
                </div>
                <p class="act-site-desc">${site.summary}</p>
                <div class="act-site-stats">
                    <span>Yield: <b>${site.minDrop}-${site.maxDrop} Herbs</b> (${site.speciesCount[0]}-${site.speciesCount[1]} species)</span>
                    <span>Cost: <b>${feeText}</b></span>
                </div>
                <div class="act-tier-row">${tierChips}</div>
            `;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "w3-button sect-mini-btn act-start-btn";
            if (!unlocked) {
                btn.textContent = "Village Locked";
                btn.disabled = true;
            } else if (!isHere) {
                btn.textContent = "Travel Here First";
                btn.disabled = true;
            } else if (!realmUnlocked) {
                btn.textContent = `Req: ${reqRealmName}${site.stage > 1 ? ` ${site.stage}` : ""}`;
                btn.disabled = true;
            } else if (busyOther) {
                btn.textContent = activeExp.siteId === site.id ? "Gathering Now..." : "Expedition Active";
                btn.disabled = true;
            } else if (!canAfford) {
                btn.textContent = `Need ${fmt(site.fee)} SS`;
                btn.disabled = true;
            } else {
                btn.textContent = `Gather Herbs · ${site.days}d`;
                btn.onclick = () => startHerbExpedition(prov.id, site.id);
            }
            card.appendChild(btn);
            grid.appendChild(card);
        });

        root.appendChild(grid);
        body.appendChild(root);
    }

    window.EXPEDITION_SITES = EXPEDITION_SITES;
    window.renderActivitiesTab = renderActivitiesTab;
    window.advanceHerbExpedition = advanceHerbExpedition;
    window.startHerbExpedition = startHerbExpedition;
    window.cancelHerbExpedition = cancelHerbExpedition;
    window.isActivityUnlocked = isActivityUnlocked;
})();
