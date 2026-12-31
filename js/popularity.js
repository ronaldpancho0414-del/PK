/* City Popularity, NPC Favorability & Rotating Villager Quests
 * Permanent progression that persists across rebirths:
 *   - Per-villager favorability (0..100, 2-decimal precision).
 *   - City Popularity = average favorability across all villagers in that city.
 *   - Delivering a sect delivery mission to a villager grants +0.05 favorability.
 *   - Reaching 75%+ grants a one-time Spirit Stone gift (claimed via dialogue).
 *   - Reaching 100% grants a recurring gift every 3 to 10 in-game years, based on NPC title/role.
 *   - Every villager has a deterministic pool of 1,000 unique quests tailored to their role.
 *   - Each villager offers 3 rotating quests every 10 real-world minutes.
 */
(function () {
    "use strict";

    const DAYS_PER_YEAR = 365;
    const QUEST_POOL_SIZE = 1000;
    const QUESTS_PER_YEAR = 3;
    const QUEST_REFRESH_MS = 10 * 60 * 1000; // 10 real-world minutes
    const SECT_DELIVERY_FAVOR_GAIN = 0.05;
    const MAX_ACTIVE_VILLAGER_QUESTS = 25;
    const QUEST_RANK_TIER_CLASS = ["common", "uncommon", "rare", "epic", "legendary", "mythical"];

    let activeDialogContext = null; // { prov, villager }
    let activeDialogWindow = null;
    let dialogCountdownTimer = null;

    function hashString(str) {
        let h = 2166136261 >>> 0;
        const s = String(str || "");
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
    }

    function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
            a |= 0;
            a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function round2(n) {
        return Math.round((Number(n) || 0) * 100) / 100;
    }

    function clampFavor(n) {
        return Math.max(0, Math.min(100, round2(n)));
    }

    function formatFavor(n) {
        return `${clampFavor(n).toFixed(2)}%`;
    }

    function slugify(str) {
        return String(str || "npc").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "npc";
    }

    function ensurePopularityState() {
        if (typeof gameData === "undefined" || !gameData) return {};
        if (!gameData.popularity || typeof gameData.popularity !== "object" || Array.isArray(gameData.popularity)) {
            gameData.popularity = {};
        }
        if (!Number.isFinite(gameData.villagerQuestsCompleted) || gameData.villagerQuestsCompleted < 0) {
            gameData.villagerQuestsCompleted = 0;
        }
        return gameData.popularity;
    }

    function ensureVillagerEntry(villageId, villagerName) {
        const pop = ensurePopularityState();
        if (!villageId || !villagerName) {
            return { favor: 0, claimed75Gift: false, next100GiftDay: 0 };
        }
        if (!pop[villageId] || typeof pop[villageId] !== "object" || Array.isArray(pop[villageId])) {
            pop[villageId] = {};
        }
        const raw = pop[villageId][villagerName];
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
            pop[villageId][villagerName] = {
                favor: 0,
                claimed25Gift: false,
                claimed50Gift: false,
                claimed75Gift: false,
                next100GiftDay: 0,
                questSlots: null,
            };
        } else {
            raw.favor = clampFavor(raw.favor);
            raw.claimed25Gift = Boolean(raw.claimed25Gift);
            raw.claimed50Gift = Boolean(raw.claimed50Gift);
            raw.claimed75Gift = Boolean(raw.claimed75Gift);
            raw.next100GiftDay = Number.isFinite(Number(raw.next100GiftDay)) && Number(raw.next100GiftDay) >= 0
                ? Math.floor(Number(raw.next100GiftDay))
                : 0;
            if (!Array.isArray(raw.questSlots)) {
                raw.questSlots = null;
            }
        }
        return pop[villageId][villagerName];
    }

    function getVillagerFavor(villageId, villagerName) {
        return ensureVillagerEntry(villageId, villagerName).favor;
    }

    function addVillagerFavorability(villageId, villagerName, amount) {
        const delta = Number(amount);
        if (!villageId || !villagerName || !Number.isFinite(delta) || delta === 0) {
            return getVillagerFavor(villageId, villagerName);
        }
        const entry = ensureVillagerEntry(villageId, villagerName);
        const before = entry.favor;
        entry.favor = clampFavor(before + delta);
        if (entry.favor > before && typeof checkAchievements === "function") {
            checkAchievements();
        }
        return entry.favor;
    }

    function getCityPopularity(villageId) {
        const meta = Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META : [];
        const prov = meta.find(p => p.id === villageId);
        const villagers = prov && Array.isArray(prov.villagers) ? prov.villagers : [];
        if (!villagers.length) return 0;
        let sum = 0;
        villagers.forEach(v => {
            sum += getVillagerFavor(villageId, v.name);
        });
        return clampFavor(sum / villagers.length);
    }

    function getProvinceTierIndex(villageId) {
        const meta = Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META : [];
        const idx = meta.findIndex(p => p.id === villageId);
        if (idx < 0) return 0;
        const prov = meta[idx];
        if (prov && prov.continent === "south") {
            const southIds = ["crimson-spires", "ironcrag", "chasm-bridge", "sunvale", "khairia", "viema", "sea-rings"];
            const sIdx = southIds.indexOf(villageId);
            return Math.min(6, 5 + (sIdx >= 0 ? Math.floor(sIdx / 3) : 0));
        }
        return idx;
    }

    function getHighestVillagerFavor() {
        const pop = ensurePopularityState();
        let best = 0;
        Object.values(pop).forEach(cityObj => {
            if (!cityObj || typeof cityObj !== "object") return;
            Object.values(cityObj).forEach(entry => {
                if (!entry || typeof entry !== "object") return;
                const val = clampFavor(entry.favor);
                if (val > best) best = val;
            });
        });
        return best;
    }

    function getTotalVillagerFavor() {
        const pop = ensurePopularityState();
        let sum = 0;
        Object.values(pop).forEach(cityObj => {
            if (!cityObj || typeof cityObj !== "object") return;
            Object.values(cityObj).forEach(entry => {
                if (!entry || typeof entry !== "object") return;
                sum += clampFavor(entry.favor);
            });
        });
        return round2(sum);
    }

    function getHighestCityPopularity() {
        const meta = Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META : [];
        let best = 0;
        meta.forEach(p => {
            const val = getCityPopularity(p.id);
            if (val > best) best = val;
        });
        return best;
    }

    function classifyNpcArchetype(role, name) {
        const txt = `${role || ""} ${name || ""}`.toLowerCase();
        if (/apothecary|herbalist|forager|tea|brazier/.test(txt)) return "apothecary";
        if (/blacksmith|smith|armorer|furnace|mason|fletcher|shipwright|weaver|tailor|artisan|clothe|furrier/.test(txt)) return "blacksmith";
        if (/warden|ranger|guard|watchman|scout|tracker|captain|hound|spotter|bellringer|observer|owl/.test(txt)) return "hunter";
        if (/merchant|peddler|broker|caravaner|appraiser|quartermaster|barge|pier|dockhand|courier/.test(txt)) return "merchant";
        if (/elder|chief|prior|magistrate|governor|chancellor|archivist|scribe|astrologer|steward|keeper|painter|novice|disciple/.test(txt)) return "scholar";
        return "general";
    }

    // Unique one-time 25% and 50% favorability rewards for every villager across all 7 villages
    const NPC_MILESTONE_REWARDS = {
        "mortal-village|Elder Zhou": {
            m25: { label: "Village Founding Stipend", ssMult: 0.45, dust: 6, quote: "You have kept our lanterns lit. Take these stones and incense dust." },
            m50: { label: "Chief's Heirloom Pouch", ssMult: 0.9, dust: 14, herbQty: 3, quote: "Mortal Village counts you among its pillars now." },
        },
        "mortal-village|Blacksmith Wu": {
            m25: { label: "Scrap Iron Bundle", matQty: 4, ssMult: 0.25, quote: "Good metal belongs in reliable hands. Put this to use." },
            m50: { label: "Anvil-Tempered Blade", equip: true, matQty: 4, quote: "I forged this piece on my quiet shift. Treat it well." },
        },
        "mortal-village|Herbalist Su": {
            m25: { label: "Lantern Herb Satchel", herbQty: 4, dust: 8, quote: "Fresh roots and leftover mortar dust, packed just for you." },
            m50: { label: "Apothecary's Private Reserve", elixirQty: 1, herbQty: 5, dust: 16, quote: "Keep these remedies close when the wilds grow harsh." },
        },
        "mortal-village|Baker Ming": {
            m25: { label: "Warm Tea & Bun Basket", herbQty: 3, ssMult: 0.35, quote: "A cultivator cannot travel far on an empty stomach." },
            m50: { label: "Festival Stall Earnings", ssMult: 0.85, dust: 10, quote: "Your name brings customers from miles away. Share the profit." },
        },
        "mortal-village|Scout Fen": {
            m25: { label: "Gate Watch Salvage", matQty: 3, ssMult: 0.3, quote: "Picked these off beasts lurking near the north gate." },
            m50: { label: "Watchman's Field Kit", matQty: 5, equip: true, quote: "You cover more ground than half my patrol combined." },
        },
        "mortal-village|Peddler Qiao": {
            m25: { label: "Roadside Trade Discount", ssMult: 0.55, quote: "A little rebate for my favorite repeat traveler." },
            m50: { label: "Merchant's Reserve Coffer", ssMult: 1.05, matQty: 3, quote: "Consider this a long-term partnership dividend." },
        },
        "jadewood-forest|Warden Lin": {
            m25: { label: "Ranger's Trophy Pack", matQty: 4, ssMult: 0.3, quote: "Fair spoils for keeping the Jadewood trails calm." },
            m50: { label: "Captain's Hunting Tribute", equip: true, matQty: 5, quote: "Few outsiders earn the trust of our rangers like this." },
        },
        "jadewood-forest|Herbalist Mei": {
            m25: { label: "Deep-Canopy Foraging", herbQty: 5, dust: 8, quote: "These sprouts only bloom under Jadewood mist." },
            m50: { label: "Mei's Rare Dew Collection", elixirQty: 1, herbQty: 6, dust: 18, quote: "Use these wisely. They took seasons to gather." },
        },
        "jadewood-forest|Woodcutter Bo": {
            m25: { label: "Timber Guard Stash", matQty: 3, ssMult: 0.4, quote: "Found these wedged beneath an old spirit trunk." },
            m50: { label: "Ironbark Split Share", matQty: 6, ssMult: 0.7, quote: "You have saved my crew more times than I can count." },
        },
        "jadewood-forest|Tracker Lan": {
            m25: { label: "Trail Guide's Markings", herbQty: 3, matQty: 2, quote: "Every shortcut in the canopy paid off with extras." },
            m50: { label: "Alpha Beast Spoils", matQty: 6, equip: true, quote: "Take this gear. The deeper trails reward bold feet." },
        },
        "jadewood-forest|Scribe Yan": {
            m25: { label: "Ink & Ash Packet", dust: 10, ssMult: 0.3, quote: "Fine dust keeps both talisman ink and spirit bright." },
            m50: { label: "Shrine Keeper's Endowment", dust: 22, ssMult: 0.8, quote: "Your diligence reads like a model chapter in my ledger." },
        },
        "jadewood-forest|Weaver Qiu": {
            m25: { label: "Silk Thread Surplus", ssMult: 0.45, herbQty: 2, quote: "Leftover dye herbs and coin from a brisk market week." },
            m50: { label: "Tailored Cloak Reserve", equip: true, ssMult: 0.75, quote: "Crafted from soft canopy hides. Wear it with pride." },
        },
        "frostpeak|Prior Kang": {
            m25: { label: "Winter Monastery Offering", dust: 12, ssMult: 0.35, quote: "Warmth offered in snow returns tenfold in quiet clarity." },
            m50: { label: "Frost Altar Blessing", dust: 24, herbQty: 4, quote: "May your meridians stay crisp as glacier water." },
        },
        "frostpeak|Scout Nuo": {
            m25: { label: "Ridge Patrol Spoils", matQty: 4, ssMult: 0.35, quote: "Cleared these remnants from the high ice pass." },
            m50: { label: "Glacier Tracker Cache", matQty: 6, equip: true, quote: "Saved the best ridge finds for someone who earns them." },
        },
        "frostpeak|Furrier Han": {
            m25: { label: "Trimmed Pelt Bundle", matQty: 3, ssMult: 0.4, quote: "Clean cuts from this week's winter curing racks." },
            m50: { label: "Winter Masterpiece", equip: true, matQty: 4, quote: "Stitched tight against the sharpest peak winds." },
        },
        "frostpeak|Mason Pei": {
            m25: { label: "Gate Quarry Share", ssMult: 0.5, dust: 6, quote: "Clearing the stone arches turned up a small stash." },
            m50: { label: "Keepers' Masonry Bonus", ssMult: 1.0, matQty: 4, quote: "The outpost walls stand stronger thanks to you." },
        },
        "frostpeak|Observer Wen": {
            m25: { label: "Owl Post Findings", herbQty: 4, dust: 8, quote: "My owls spot rare blossoms miles above the snowline." },
            m50: { label: "Watchtower Treasury", dust: 20, matQty: 5, quote: "Sharp eyes respect steady companions." },
        },
        "frostpeak|Novice Ru": {
            m25: { label: "Brazier Ember Dust", dust: 12, herbQty: 2, quote: "Swept clean medicinal ash straight from the side brazier." },
            m50: { label: "Senior Novice's Thanks", elixirQty: 1, dust: 20, quote: "Master Kang said to pass along my best spare batch." },
        },
        "emberlands|Smith Huan": {
            m25: { label: "Caldera Slag Salvage", matQty: 4, ssMult: 0.4, quote: "Hot ore leaves useful scraps for those who dare take them." },
            m50: { label: "Furnace Master's Piece", equip: true, matQty: 6, quote: "Quenched directly over magma vents. Do not waste it." },
        },
        "emberlands|Ash Keeper Lu": {
            m25: { label: "Volcanic Ash Satchel", dust: 14, ssMult: 0.3, quote: "Rich ash drawn from the calmer caldera shelves." },
            m50: { label: "Ember Watch Reliquary", dust: 28, herbQty: 4, quote: "The shrine flames brighten whenever you step near." },
        },
        "emberlands|Caravaner Di": {
            m25: { label: "Dune Route Rebate", ssMult: 0.6, quote: "Safe roads mean lighter guard costs and better margins." },
            m50: { label: "Oasis Trade Share", ssMult: 1.15, herbQty: 3, quote: "Take your cut of this season's best caravan run." },
        },
        "emberlands|Fletcher Rao": {
            m25: { label: "Feathered Quiver Bonus", matQty: 4, ssMult: 0.35, quote: "Spare shafts and beast sinew left from my morning work." },
            m50: { label: "Sharpshooter's Commission", equip: true, ssMult: 0.75, quote: "Balanced to fly straight even through sandstorms." },
        },
        "emberlands|Kennelmaster Jin": {
            m25: { label: "Hound Hunt Leavings", matQty: 5, quote: "My hounds brought back more fangs than I can store." },
            m50: { label: "Pack Leader's Reward", matQty: 7, ssMult: 0.65, quote: "The pack greets you like kin now." },
        },
        "emberlands|Water-Bearer An": {
            m25: { label: "Oasis Dew Vials", herbQty: 4, dust: 10, quote: "Cool mist herbs thrive along the hidden spring." },
            m50: { label: "Steward's Cool Spring Gift", elixirQty: 1, herbQty: 5, ssMult: 0.6, quote: "Never forget how precious calm water is in heat." },
        },
        "azure-river-city|Magistrate Shen": {
            m25: { label: "Port Seal Allowance", ssMult: 0.6, dust: 8, quote: "Order at the harbor benefits every vessel that docks." },
            m50: { label: "Governor's Merit Grant", ssMult: 1.2, dust: 18, quote: "Azure River City owes you formal recognition." },
        },
        "azure-river-city|Captain Tao": {
            m25: { label: "Barge Deck Surplus", matQty: 4, ssMult: 0.4, quote: "Unclaimed river spoils washed against our hull." },
            m50: { label: "Captain's Private Locker", equip: true, ssMult: 0.85, quote: "Steady hands belong on good decks and with good steel." },
        },
        "azure-river-city|Dockhand Gu": {
            m25: { label: "Pier Foreman's Tip", ssMult: 0.5, herbQty: 2, quote: "Saved you a neat crate from the afternoon unloading." },
            m50: { label: "Harbor Crew Collection", ssMult: 1.0, matQty: 4, quote: "Every dockhand here knows you keep your word." },
        },
        "azure-river-city|Shipwright Lian": {
            m25: { label: "Canvas & Brass Scrap", matQty: 4, ssMult: 0.35, quote: "Extra fittings cut for a merchant clipper this week." },
            m50: { label: "Master Shipwright's Gear", equip: true, matQty: 5, quote: "Built to shrug off rain, salt, and sudden storms." },
        },
        "azure-river-city|Broker Song": {
            m25: { label: "Pearl Appraisal Fee", ssMult: 0.65, quote: "A crisp commission share for accurate errands." },
            m50: { label: "Appraiser's Vault Key", ssMult: 1.25, dust: 12, quote: "Clean bargains build fortunes faster than luck." },
        },
        "azure-river-city|Tea Lady Yin": {
            m25: { label: "Harbor Tea Caddy", herbQty: 5, dust: 10, quote: "Steeped with river lotus to settle weary qi." },
            m50: { label: "Teahouse Reserve Elixir", elixirQty: 2, herbQty: 4, quote: "Reserved for the guests who truly brighten the room." },
        },
        "cloudveil-summit|Keeper Bai": {
            m25: { label: "Summit Shrine Ash", dust: 16, herbQty: 3, quote: "Cloud incense settles deeper than valley smoke." },
            m50: { label: "Steward's Peak Offering", dust: 30, ssMult: 0.9, quote: "You walk the summit stairs with rare grace." },
        },
        "cloudveil-summit|Guide Chen": {
            m25: { label: "Cloud-Line Salvage", matQty: 4, herbQty: 3, quote: "Found these beside a windswept ridge camp." },
            m50: { label: "High-Peak Expedition Pack", equip: true, matQty: 6, quote: "Reliable gear makes even steep ledges feel flat." },
        },
        "cloudveil-summit|Bellringer He": {
            m25: { label: "Beacon Watch Coin", ssMult: 0.55, dust: 10, quote: "The clear chime carries furthest when allies keep watch." },
            m50: { label: "Belfry Elder's Token", dust: 26, ssMult: 0.95, quote: "Every clear ring reminds us of your reliability." },
        },
        "cloudveil-summit|Painter Xu": {
            m25: { label: "Mineral Pigment Jar", dust: 14, ssMult: 0.4, quote: "Crushed stone dust makes brilliant clouds on silk." },
            m50: { label: "Collector's Study Gift", herbQty: 5, ssMult: 1.0, quote: "Your journeys give my brushwork half its life." },
        },
        "cloudveil-summit|Disciple Tang": {
            m25: { label: "Courier's Travel Stipend", ssMult: 0.55, matQty: 2, quote: "Extra silver from my fastest mountain run." },
            m50: { label: "Swift Courier's Parcel", equip: true, ssMult: 0.85, quote: "Travel lighter and faster with this in your pack." },
        },
        "cloudveil-summit|Mason Wei": {
            m25: { label: "Stair Repair Bonus", ssMult: 0.5, dust: 12, quote: "Found loose spirit dust wedged beneath step 814." },
            m50: { label: "Stonewright's Appreciation", matQty: 6, ssMult: 0.9, quote: "The climb feels half as hard when good friends help." },
        },
        "heavenly-capital|Chancellor Yu": {
            m25: { label: "Court Scribe Stipend", ssMult: 0.7, dust: 14, quote: "Your name appears favorably in this season's court notes." },
            m50: { label: "Imperial Ledger Grant", ssMult: 1.35, dust: 28, quote: "Few receive a written commendation from my desk." },
        },
        "heavenly-capital|Quartermaster Jin": {
            m25: { label: "Armory Surplus Crate", matQty: 5, ssMult: 0.45, quote: "Cleared from the inspection ledger with my approval." },
            m50: { label: "Capital Armory Issue", equip: true, matQty: 6, quote: "Top-shelf kit, straight from the inner warehouse." },
        },
        "heavenly-capital|Archivist Mo": {
            m25: { label: "Rare Scroll Dust", dust: 18, herbQty: 4, quote: "Preserving old silk leaves fine medicinal powder behind." },
            m50: { label: "Celestial Archive Reserve", elixirQty: 2, dust: 32, quote: "An honor reserved for true patrons of knowledge." },
        },
        "heavenly-capital|Guard Captain Zhao": {
            m25: { label: "Golden Gate Bounty", matQty: 5, ssMult: 0.5, quote: "Paid out from confiscated contraband near the gates." },
            m50: { label: "Captain's Commendation", equip: true, ssMult: 1.0, quote: "You stand tall beside the best guards in the capital." },
        },
        "heavenly-capital|Artisan Qin": {
            m25: { label: "Royal Silk Remnants", ssMult: 0.65, herbQty: 3, quote: "Leftover dye herbs and golden thread from palace orders." },
            m50: { label: "Imperial Atelier Gift", equip: true, ssMult: 1.1, quote: "Woven with quiet precision for a valued patron." },
        },
        "heavenly-capital|Astrologer Ling": {
            m25: { label: "Starlight Incense Dust", dust: 20, ssMult: 0.45, quote: "Collected on a clear solstice atop the Cloud Terrace." },
            m50: { label: "Terrace Divination Bundle", elixirQty: 2, dust: 34, herbQty: 5, quote: "The constellations leaned favorably toward our meeting." },
        },
    };

    function getMilestoneDef(villageId, villagerName, level) {
        const key = `${villageId}|${villagerName}`;
        const entry = NPC_MILESTONE_REWARDS[key];
        const field = level === 50 ? "m50" : "m25";
        if (entry && entry[field]) return entry[field];
        return level === 50
            ? { label: "Trusted Friend's Bundle", ssMult: 0.9, dust: 16, quote: "Thank you for standing by us through every season." }
            : { label: "Appreciation Keepsake", ssMult: 0.4, dust: 8, quote: "Your help around town has not gone unnoticed." };
    }

    function getFavorMilestoneStatus(villageId, villagerName, level) {
        const entry = ensureVillagerEntry(villageId, villagerName);
        const flagKey = level === 50 ? "claimed50Gift" : "claimed25Gift";
        const def = getMilestoneDef(villageId, villagerName, level);
        return {
            level,
            eligible: entry.favor >= level && !entry[flagKey],
            claimed: Boolean(entry[flagKey]),
            label: def.label,
        };
    }

    function claimFavorMilestoneGift(villageId, villagerName, level, villagerRole) {
        const entry = ensureVillagerEntry(villageId, villagerName);
        const flagKey = level === 50 ? "claimed50Gift" : "claimed25Gift";
        if (entry.favor < level) {
            return { ok: false, message: `Reach ${level}.00% favorability first.` };
        }
        if (entry[flagKey]) {
            return { ok: false, message: `You already claimed the ${level}% milestone gift.` };
        }
        const def = getMilestoneDef(villageId, villagerName, level);
        const provIdx = getProvinceTierIndex(villageId);
        const maxTier = Math.min(5, Math.max(level === 50 ? 2 : 1, Math.floor(provIdx * 0.75) + (level === 50 ? 2 : 1)));
        const parts = [];

        if (def.ssMult) parts.push(grantSpiritStoneGift(villageId, def.ssMult));
        if (def.dust) {
            const qty = def.dust + provIdx * (level === 50 ? 6 : 3);
            const txt = grantDustGift(qty);
            if (txt) parts.push(txt);
        }
        if (def.herbQty) {
            const txt = grantHerbGift(maxTier, def.herbQty);
            if (txt) parts.push(txt);
        }
        if (def.matQty) {
            const txt = grantBeastMaterialGift(maxTier, def.matQty);
            if (txt) parts.push(txt);
        }
        if (def.elixirQty) {
            const txt = grantKnownElixirGift(def.elixirQty);
            if (txt) parts.push(txt);
            else {
                const fallback = grantHerbGift(maxTier, def.elixirQty * 3);
                if (fallback) parts.push(fallback);
            }
        }
        if (def.equip) {
            const txt = grantEquipmentGift(maxTier);
            if (txt) parts.push(txt);
        }
        if (!parts.length) {
            parts.push(grantSpiritStoneGift(villageId, level === 50 ? 0.9 : 0.45));
        }

        entry[flagKey] = true;
        const summary = parts.join(", ");
        const reply = `"${def.quote}" Received ${def.label}: ${summary}.`;
        if (typeof addStoryEntry === "function") {
            addStoryEntry(`${villagerName} gifted ${def.label} (${summary}) at ${level}% favorability.`);
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("level-up");
        if (typeof showToast === "function") {
            showToast(`${villagerName} (${level}%): ${summary}!`);
        }
        if (typeof checkAchievements === "function") checkAchievements();
        if (typeof updateUI === "function") updateUI();
        if (typeof window.renderInventoryMaterials === "function") window.renderInventoryMaterials();
        if (typeof window.renderInventoryConsumables === "function") window.renderInventoryConsumables();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof saveGameData === "function") saveGameData();
        return { ok: true, label: def.label, summary, reply };
    }

    function get75GiftAmount(villageId) {
        const provIdx = getProvinceTierIndex(villageId);
        const realmIdx = typeof gameData !== "undefined" ? (gameData.realmIndex || 0) : 0;
        return Math.round((4000 + provIdx * 6000) * (1 + realmIdx * 0.9));
    }

    function get75GiftStatus(villageId, villagerName) {
        const entry = ensureVillagerEntry(villageId, villagerName);
        return {
            eligible: entry.favor >= 75 && !entry.claimed75Gift,
            claimed: entry.claimed75Gift,
            amount: get75GiftAmount(villageId),
        };
    }

    function claim75FavorGift(villageId, villagerName) {
        const entry = ensureVillagerEntry(villageId, villagerName);
        if (entry.favor < 75) {
            return { ok: false, message: "Reach 75.00% favorability first." };
        }
        if (entry.claimed75Gift) {
            return { ok: false, message: "You already claimed this milestone gift." };
        }
        const amount = get75GiftAmount(villageId);
        entry.claimed75Gift = true;
        gameData.coins = (gameData.coins || 0) + amount;
        if (typeof addLifetimeCoins === "function") addLifetimeCoins(amount);
        const fmt = typeof format === "function" ? format : (n => String(n));
        const reply = `"After all you have done for us, please accept these ${fmt(amount)} Spirit Stones with my deepest gratitude."`;
        if (typeof addStoryEntry === "function") {
            addStoryEntry(`${villagerName} gifted you ${fmt(amount)} Spirit Stones for reaching 75% favorability.`);
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("level-up");
        if (typeof showToast === "function") {
            showToast(`${villagerName} gifted you ${fmt(amount)} Spirit Stones!`);
        }
        if (typeof checkAchievements === "function") checkAchievements();
        if (typeof updateUI === "function") updateUI();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof saveGameData === "function") saveGameData();
        return { ok: true, amount, reply };
    }

    function formatDaysAsYears(days) {
        const d = Math.max(0, Math.ceil(days));
        const yrs = Math.floor(d / DAYS_PER_YEAR);
        const rem = d % DAYS_PER_YEAR;
        if (yrs > 0 && rem > 0) return `${yrs}y ${rem}d`;
        if (yrs > 0) return `${yrs}y`;
        return `${rem}d`;
    }

    function get100GiftStatus(villageId, villagerName) {
        const entry = ensureVillagerEntry(villageId, villagerName);
        const now = Math.floor((typeof gameData !== "undefined" ? gameData.days : 0) || 0);
        const unlocked = entry.favor >= 100;
        const daysLeft = Math.max(0, entry.next100GiftDay - now);
        const ready = unlocked && daysLeft <= 0;
        return {
            unlocked,
            ready,
            daysLeft,
            label: ready ? "Receive Friendly Gift" : `Gift Ready in ${formatDaysAsYears(daysLeft)}`,
        };
    }

    function pickRandomEl(arr) {
        if (!Array.isArray(arr) || !arr.length) return null;
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function grantEquipmentGift(maxTierRank) {
        const pool = typeof huntItemData !== "undefined" && Array.isArray(huntItemData) ? huntItemData : [];
        if (!pool.length) return null;
        const tierOrder = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical"];
        const eligible = pool.filter(it => {
            const idx = tierOrder.indexOf(it.tier);
            return idx >= 0 && idx <= Math.min(5, maxTierRank);
        });
        const itemDef = pickRandomEl(eligible.length ? eligible : pool);
        if (!itemDef) return null;
        if (typeof addItemToInventory === "function") {
            const added = addItemToInventory(itemDef);
            if (added && added.sold) {
                return `${itemDef.name} (auto-sold)`;
            }
            return `${itemDef.name} (${itemDef.tier})`;
        }
        const item = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            name: itemDef.name,
            description: itemDef.description,
            tier: itemDef.tier,
            sellPrice: itemDef.sellPrice,
            stats: typeof getItemStatObject === "function" ? getItemStatObject(itemDef) : {},
            equipped: false,
        };
        if (itemDef.procRef) item.procRef = itemDef.procRef;
        if (!Array.isArray(gameData.inventory)) gameData.inventory = [];
        gameData.inventory.push(item);
        return `${itemDef.name} (${itemDef.tier})`;
    }

    function grantHerbGift(maxTierRank, qty) {
        const herbs = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
        const eligible = herbs.filter(h => (h.tierRank || 0) <= Math.min(5, maxTierRank));
        const herb = pickRandomEl(eligible.length ? eligible : herbs);
        if (!herb || typeof window.addMaterial !== "function") return null;
        window.addMaterial(herb.id, qty);
        return `${qty}x ${herb.name}`;
    }

    function grantBeastMaterialGift(maxTierRank, qty) {
        const mats = Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : [];
        const eligible = mats.filter(m => {
            if (typeof enemyData === "undefined" || !Array.isArray(enemyData)) return true;
            const e = enemyData.find(b => b.name === m.enemy);
            return !e || e.realm <= maxTierRank + 1;
        });
        const mat = pickRandomEl(eligible.length ? eligible : mats);
        if (!mat || typeof window.addMaterial !== "function") return null;
        window.addMaterial(mat.id, qty);
        return `${qty}x ${mat.name}`;
    }

    function grantDustGift(qty) {
        if (typeof window.addMaterial !== "function") return null;
        window.addMaterial("medicinal-dust", qty);
        return `${qty}x Medicinal Dust`;
    }

    function grantKnownElixirGift(qty) {
        const history = Array.isArray(gameData.apothecary?.history) ? gameData.apothecary.history : [];
        const ownedKeys = Object.keys(gameData.consumables || {});
        const recipeIds = [];
        history.forEach(h => {
            if (h && h.recipeId) recipeIds.push(String(h.recipeId));
        });
        ownedKeys.forEach(k => {
            if (k && !recipeIds.includes(k)) recipeIds.push(k);
        });
        if (!recipeIds.length) return null;
        const chosenId = pickRandomEl(recipeIds);
        if (!gameData.consumables || typeof gameData.consumables !== "object") {
            gameData.consumables = {};
        }
        gameData.consumables[chosenId] = (gameData.consumables[chosenId] || 0) + qty;
        const match = history.find(h => String(h?.recipeId) === chosenId);
        const label = match?.name || "Brewed Elixir";
        return `${qty}x ${label}`;
    }

    function grantSpiritStoneGift(villageId, mult = 1) {
        const provIdx = getProvinceTierIndex(villageId);
        const realmIdx = typeof gameData !== "undefined" ? (gameData.realmIndex || 0) : 0;
        const amount = Math.round((1500 + provIdx * 2400) * (1 + realmIdx * 0.65) * mult);
        gameData.coins = (gameData.coins || 0) + amount;
        if (typeof addLifetimeCoins === "function") addLifetimeCoins(amount);
        const fmt = typeof format === "function" ? format : (n => String(n));
        return `${fmt(amount)} Spirit Stones`;
    }

    function claim100FavorGift(villageId, villagerName, villagerRole) {
        const entry = ensureVillagerEntry(villageId, villagerName);
        if (entry.favor < 100) {
            return { ok: false, message: "Reach 100.00% favorability first." };
        }
        const now = Math.floor((gameData.days || 0));
        if (now < entry.next100GiftDay) {
            const left = entry.next100GiftDay - now;
            return { ok: false, message: `Come back in ${formatDaysAsYears(left)} for another gift.` };
        }
        const provIdx = getProvinceTierIndex(villageId);
        const maxTier = Math.min(5, Math.max(1, Math.floor(provIdx * 0.75) + 1));
        const archetype = classifyNpcArchetype(villagerRole, villagerName);
        const roll = Math.random();
        let giftText = null;

        if (archetype === "apothecary") {
            if (roll < 0.32) giftText = grantKnownElixirGift(1 + Math.floor(Math.random() * 2));
            if (!giftText && roll < 0.68) giftText = grantHerbGift(maxTier, 2 + Math.floor(Math.random() * 4));
            if (!giftText) giftText = grantDustGift(8 + provIdx * 6 + Math.floor(Math.random() * 10));
        } else if (archetype === "blacksmith") {
            if (roll < 0.45) giftText = grantEquipmentGift(maxTier);
            if (!giftText && roll < 0.8) giftText = grantBeastMaterialGift(maxTier, 2 + Math.floor(Math.random() * 4));
            if (!giftText) giftText = grantSpiritStoneGift(villageId, 1.15);
        } else if (archetype === "merchant") {
            if (roll < 0.5) giftText = grantSpiritStoneGift(villageId, 1.35);
            else if (roll < 0.75) giftText = grantBeastMaterialGift(maxTier, 2 + Math.floor(Math.random() * 3));
            else giftText = grantHerbGift(maxTier, 2 + Math.floor(Math.random() * 3));
        } else if (archetype === "hunter") {
            if (roll < 0.5) giftText = grantBeastMaterialGift(maxTier, 2 + Math.floor(Math.random() * 4));
            else if (roll < 0.78) giftText = grantHerbGift(maxTier, 1 + Math.floor(Math.random() * 3));
            else giftText = grantEquipmentGift(maxTier);
        } else if (archetype === "scholar") {
            if (roll < 0.35) giftText = grantDustGift(10 + provIdx * 6 + Math.floor(Math.random() * 12));
            else if (roll < 0.68) giftText = grantSpiritStoneGift(villageId, 1.1);
            else giftText = grantHerbGift(maxTier, 2 + Math.floor(Math.random() * 3));
        } else {
            if (roll < 0.35) giftText = grantSpiritStoneGift(villageId, 1.0);
            else if (roll < 0.68) giftText = grantHerbGift(maxTier, 2 + Math.floor(Math.random() * 3));
            else giftText = grantDustGift(6 + provIdx * 4 + Math.floor(Math.random() * 8));
        }
        if (!giftText) {
            giftText = grantSpiritStoneGift(villageId, 1.0);
        }

        const cooldownYears = 3 + Math.floor(Math.random() * 8); // 3 to 10 in-game years
        entry.next100GiftDay = now + cooldownYears * DAYS_PER_YEAR;

        const reply = `"Always glad to see an old friend! Take ${giftText} for the road, and visit again in a few years."`;
        if (typeof addStoryEntry === "function") {
            addStoryEntry(`${villagerName} gifted you ${giftText} (next gift in ${cooldownYears} years).`);
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("level-up");
        if (typeof showToast === "function") {
            showToast(`${villagerName} gifted you ${giftText}!`);
        }
        if (typeof checkAchievements === "function") checkAchievements();
        if (typeof updateUI === "function") updateUI();
        if (typeof window.renderInventoryMaterials === "function") window.renderInventoryMaterials();
        if (typeof window.renderInventoryConsumables === "function") window.renderInventoryConsumables();
        if (typeof window.renderProvincePanel === "function") window.renderProvincePanel();
        if (typeof saveGameData === "function") saveGameData();
        return { ok: true, giftText, cooldownYears, reply };
    }

    // --- 1,000 Unique Rotating Annual Quests Per Villager ---
    const ARCHETYPE_WORDS = {
        apothecary: {
            verbs: ["Distill", "Gather", "Steep", "Bundle", "Refine", "Restock", "Preserve", "Infuse", "Sort", "Prepare"],
            adjs: ["Verdant", "Morning", "Lunar", "Fragrant", "Bitter", "Dewlit", "Silver", "Warm", "Wild", "Calming"],
            nouns: ["Tincture", "Poultice", "Tonic", "Satchel", "Decoction", "Mortar", "Vials", "Brazier", "Essence", "Remedy"],
        },
        blacksmith: {
            verbs: ["Temper", "Reinforce", "Hammer", "Forge", "Mend", "Polish", "Quench", "Restock", "Calibrate", "Outfit"],
            adjs: ["Iron", "Molten", "Tempered", "Obsidian", "Heavy", "Sturdy", "Keen", "Ashwood", "Riveted", "Gilded"],
            nouns: ["Anvil", "Blades", "Plates", "Tongs", "Bellows", "Buckles", "Shields", "Ingots", "Crucible", "Fittings"],
        },
        hunter: {
            verbs: ["Clear", "Track", "Scout", "Sweep", "Cull", "Patrol", "Guard", "Secure", "Flush", "Inspect"],
            adjs: ["Ridge", "Border", "Hollow", "Mistbound", "Twilight", "Northern", "Deep", "Wild", "Rocky", "Eastern"],
            nouns: ["Trail", "Outpost", "Perimeter", "Pass", "Thicket", "Ravine", "Camp", "Watch", "Canyon", "Clearing"],
        },
        merchant: {
            verbs: ["Stock", "Escort", "Ledger", "Appraise", "Balance", "Secure", "Acquire", "Dispatch", "Bundle", "Trade"],
            adjs: ["Caravan", "Harbor", "Market", "Amber", "Jade", "Silk", "Sealed", "Golden", "Travel", "Fine"],
            nouns: ["Cargo", "Manifest", "Crate", "Parcel", "Ledger", "Wares", "Barge", "Stall", "Coffer", "Consignment"],
        },
        scholar: {
            verbs: ["Archive", "Transcribe", "Verify", "Preserve", "Study", "Prepare", "Catalog", "Inspect", "Restore", "Gather"],
            adjs: ["Ancient", "Quiet", "Sacred", "Celestial", "Dusty", "Autumn", "Lantern", "Inkbound", "Shrine", "Court"],
            nouns: ["Scrolls", "Offerings", "Chronicle", "Incense", "Seals", "Records", "Tome", "Altar", "Lanterns", "Rubbing"],
        },
        general: {
            verbs: ["Assist", "Gather", "Deliver", "Repair", "Prepare", "Supply", "Support", "Tend", "Fetch", "Secure"],
            adjs: ["Village", "Humble", "Seasonal", "Morning", "Quiet", "Roadside", "Evening", "Sturdy", "Simple", "Local"],
            nouns: ["Errand", "Storehouse", "Hearth", "Basket", "Bundle", "Favor", "Supplies", "Request", "Order", "Task"],
        },
    };

    const ARCHETYPE_TYPE_WEIGHTS = {
        apothecary: ["deliver_herb", "deliver_herb", "deliver_dust", "pickup_npc", "deliver_material", "days", "hunt", "deliver_herb"],
        blacksmith: ["deliver_material", "deliver_material", "deliver_item", "pickup_npc", "hunt", "deliver_ss", "days", "deliver_material"],
        hunter: ["hunt", "hunt", "deliver_material", "pickup_npc", "days", "deliver_herb", "deliver_ss", "hunt"],
        merchant: ["deliver_ss", "deliver_herb", "deliver_material", "pickup_npc", "deliver_item", "days", "hunt", "deliver_dust"],
        scholar: ["days", "deliver_herb", "deliver_dust", "pickup_npc", "deliver_ss", "deliver_material", "hunt", "deliver_item"],
        general: ["deliver_herb", "deliver_material", "hunt", "pickup_npc", "days", "deliver_ss", "deliver_dust", "deliver_item"],
    };

    function getCurrentQuestWindow() {
        return Math.floor(Date.now() / QUEST_REFRESH_MS);
    }

    function getQuestRefreshRemainingMs() {
        const rem = QUEST_REFRESH_MS - (Date.now() % QUEST_REFRESH_MS);
        return rem <= 0 ? QUEST_REFRESH_MS : rem;
    }

    function formatRefreshCountdown(ms) {
        const totalSec = Math.max(0, Math.ceil(ms / 1000));
        const mins = Math.floor(totalSec / 60);
        const secs = totalSec % 60;
        if (mins > 0) return `${mins}m ${String(secs).padStart(2, "0")}s`;
        return `${secs}s`;
    }

    function getVillagerQuestRefreshText() {
        return formatRefreshCountdown(getQuestRefreshRemainingMs());
    }

    function getCurrentGameYear() {
        return getCurrentQuestWindow();
    }

    function getYearRefreshDaysLeft() {
        return getVillagerQuestRefreshText();
    }

    function buildUniqueQuestTitle(archetype, qIdx, seed) {
        const words = ARCHETYPE_WORDS[archetype] || ARCHETYPE_WORDS.general;
        // Permute 0..999 bijectively so every single qIdx in 0..999 maps to a unique (v, a, n) tuple.
        const perm = (qIdx * 389 + (seed % 1000)) % QUEST_POOL_SIZE;
        const vIdx = perm % 10;
        const aIdx = Math.floor(perm / 10) % 10;
        const nIdx = Math.floor(perm / 100) % 10;
        return `${words.verbs[vIdx]} ${words.adjs[aIdx]} ${words.nouns[nIdx]}`;
    }

    function buildVillagerQuestByIndex(prov, villager, qIdx, year) {
        const archetype = classifyNpcArchetype(villager.role, villager.name);
        const npcSeed = hashString(`${prov.id}|${villager.name}`);
        const qSeed = hashString(`${prov.id}|${villager.name}|${qIdx}`);
        const rng = mulberry32(qSeed);

        const provIdx = getProvinceTierIndex(prov.id);
        const rankTier = Math.min(5, Math.max(0, Math.floor((provIdx * 0.7) + (rng() * 1.4))));
        const title = buildUniqueQuestTitle(archetype, qIdx, npcSeed);
        const weights = ARCHETYPE_TYPE_WEIGHTS[archetype] || ARCHETYPE_TYPE_WEIGHTS.general;
        const qKind = weights[Math.floor(rng() * weights.length)];

        const id = `vq:${prov.id}:${slugify(villager.name)}:${year}:${qIdx}`;
        const sourceName = `${villager.name} · ${prov.name}`;
        const realmIdx = typeof gameData !== "undefined" ? (gameData.realmIndex || 0) : 0;
        const favorReward = round2(0.25 + rankTier * 0.18 + provIdx * 0.08 + rng() * 0.25);
        const stoneReward = Math.round((220 + rankTier * 260 + provIdx * 320) * (1 + realmIdx * 0.4) * (0.85 + rng() * 0.4));

        const base = {
            id,
            isVillagerQuest: true,
            villageId: prov.id,
            villagerName: villager.name,
            villagerRole: villager.role || "Villager",
            sourceId: prov.id,
            sourceName,
            isSect: false,
            rankTier,
            slotIndex: qIdx,
            meritReq: 0,
            meritReward: 0,
            favorReward,
            stoneReward,
            progress: 0,
            title,
            questYear: year,
        };

        const herbs = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
        const mats = Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : [];
        const itemsPool = typeof huntItemData !== "undefined" && Array.isArray(huntItemData) ? huntItemData : [];
        const beasts = typeof enemyData !== "undefined" && Array.isArray(enemyData) ? enemyData : [];
        const isSouthProv = Boolean(prov && prov.continent === "south");

        if (qKind === "deliver_herb" && herbs.length > 0) {
            let pool = [];
            if (isSouthProv) {
                const localSouth = herbs.filter(h => h.isSouthernHerb && h.biomeId === prov.id);
                const allSouth = herbs.filter(h => h.isSouthernHerb);
                pool = (localSouth.length > 0 && rng() < 0.7) ? localSouth : (allSouth.length > 0 ? allSouth : herbs);
            } else {
                const eligibleHerbs = herbs.filter(h => !h.isSouthernHerb && (h.tierRank || 0) <= Math.min(5, rankTier + 1));
                pool = eligibleHerbs.length >= 10 ? eligibleHerbs : herbs;
            }
            const herb = pool[Math.floor(rng() * pool.length)];
            const target = 2 + Math.floor(rng() * (3 + rankTier));
            return {
                ...base,
                type: "deliver_material",
                materialId: herb.id,
                herbId: herb.id,
                materialName: herb.name,
                target,
                desc: `${villager.name} asks for ${target}x ${herb.name} for ${prov.name}.`,
            };
        }

        if (qKind === "deliver_dust") {
            const target = 5 + rankTier * 6 + Math.floor(rng() * 10);
            return {
                ...base,
                type: "deliver_material",
                materialId: "medicinal-dust",
                materialName: "Medicinal Dust",
                target,
                desc: `${villager.name} needs ${target}x Medicinal Dust from your alchemical work.`,
            };
        }

        if (qKind === "deliver_material" && mats.length > 0) {
            let pool = [];
            if (isSouthProv) {
                const localMats = mats.filter(m => m.isSouthernMaterial && m.provinceId === prov.id);
                const allSouthMats = mats.filter(m => m.isSouthernMaterial);
                pool = (localMats.length > 0 && rng() < 0.7) ? localMats : (allSouthMats.length > 0 ? allSouthMats : mats);
            } else {
                const eligibleMats = mats.filter(m => {
                    if (m.isSouthernMaterial) return false;
                    const e = beasts.find(b => b.name === m.enemy);
                    return !e || e.realm <= Math.max(1, provIdx + 2);
                });
                pool = eligibleMats.length >= 5 ? eligibleMats : mats;
            }
            const mat = pool[Math.floor(rng() * pool.length)];
            const target = 2 + Math.floor(rng() * (3 + Math.min(3, rankTier)));
            const huntLoc = typeof window.getEnemyLocationText === "function" ? window.getEnemyLocationText(mat.enemy) : "";
            return {
                ...base,
                type: "deliver_material",
                materialId: mat.id,
                materialName: mat.name,
                huntLocation: huntLoc,
                target,
                desc: `${villager.name} requests ${target}x ${mat.name} from ${mat.enemy}${huntLoc ? ` (${huntLoc})` : ""}.`,
            };
        }

        if (qKind === "deliver_item" && itemsPool.length > 0) {
            const tierOrder = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical"];
            let pool = [];
            if (isSouthProv) {
                const southItems = itemsPool.filter(it => it.isSouthernItem);
                pool = (southItems.length >= 4 && rng() < 0.7) ? southItems : itemsPool;
            } else {
                const eligibleItems = itemsPool.filter(it => {
                    if (it.isSouthernItem) return false;
                    const idx = tierOrder.indexOf(it.tier);
                    return idx >= 0 && idx <= Math.min(4, rankTier + 1);
                });
                pool = eligibleItems.length >= 5 ? eligibleItems : itemsPool;
            }
            const itm = pool[Math.floor(rng() * pool.length)];
            const target = 1;
            return {
                ...base,
                type: "deliver_item",
                itemName: itm.name,
                itemTier: itm.tier,
                target,
                stoneReward: Math.round(stoneReward * 1.25),
                favorReward: round2(favorReward * 1.2),
                desc: `${villager.name} seeks an unequipped ${itm.name} (${itm.tier}).`,
            };
        }

        if (qKind === "deliver_ss") {
            const target = Math.round((300 + rankTier * 450 + provIdx * 500) * (1 + realmIdx * 0.45) * (0.8 + rng() * 0.5));
            const fmt = typeof format === "function" ? format : (n => String(n));
            return {
                ...base,
                type: "deliver_ss",
                target,
                stoneReward: 0,
                favorReward: round2(favorReward * 1.15),
                desc: `Sponsor ${villager.name} with ${fmt(target)} Spirit Stones to aid ${prov.name}.`,
            };
        }

        if (qKind === "hunt") {
            let eligibleBeasts = [];
            if (isSouthProv) {
                const localBeasts = beasts.filter(b => b.isSouthern && b.provinceId === prov.id);
                const allSouthBeasts = beasts.filter(b => b.isSouthern);
                eligibleBeasts = (localBeasts.length > 0 && rng() < 0.7) ? localBeasts : allSouthBeasts;
            } else {
                eligibleBeasts = beasts.filter(b => !b.isSouthern && b.realm <= Math.max(1, provIdx + 2));
            }
            const useTargetBeast = eligibleBeasts.length > 0 && rng() < (isSouthProv ? 0.8 : 0.65);
            if (useTargetBeast) {
                const beast = eligibleBeasts[Math.floor(rng() * eligibleBeasts.length)];
                const target = 2 + Math.floor(rng() * (4 + rankTier));
                const huntLoc = typeof window.getEnemyLocationText === "function" ? window.getEnemyLocationText(beast.name) : "";
                return {
                    ...base,
                    type: "hunt",
                    targetEnemy: beast.name,
                    huntLocation: huntLoc,
                    target,
                    desc: `${villager.name} asks you to defeat ${target}x ${beast.name}${huntLoc ? ` (${huntLoc})` : ""}.`,
                };
            }
            const target = 3 + Math.floor(rng() * (6 + rankTier * 2));
            return {
                ...base,
                type: "hunt",
                target,
                desc: `Patrol the wilds for ${villager.name} and defeat ${target} beasts.`,
            };
        }

        if (qKind === "pickup_npc") {
            const useSect = !isSouthProv && rng() < 0.45 && Array.isArray(window.SECT_DATA) && window.SECT_DATA.length > 0;
            let contact = null;
            if (useSect) {
                const sPool = window.SECT_DATA.filter(s => s && Array.isArray(s.members) && s.members.length > 0);
                if (sPool.length > 0) {
                    const sc = sPool[Math.floor(rng() * sPool.length)];
                    const mb = sc.members[Math.floor(rng() * sc.members.length)];
                    contact = { type: "sect", locId: sc.id, locName: sc.name, name: mb.name, role: mb.title || "Member" };
                }
            }
            if (!contact) {
                const meta = Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META : [];
                const pPool = meta.filter(p => p && Array.isArray(p.villagers) && p.villagers.length > 0);
                let otherProvs = pPool.filter(p => p.id !== prov.id);
                if (isSouthProv) {
                    const southOthers = otherProvs.filter(p => p.continent === "south");
                    if (southOthers.length > 0 && rng() < 0.75) {
                        otherProvs = southOthers;
                    }
                } else {
                    const northOthers = otherProvs.filter(p => p.continent !== "south");
                    if (northOthers.length > 0) otherProvs = northOthers;
                }
                const chosenProv = (otherProvs.length ? otherProvs : pPool)[Math.floor(rng() * (otherProvs.length ? otherProvs.length : pPool.length))];
                if (chosenProv) {
                    const vList = chosenProv.villagers.filter(x => !(chosenProv.id === prov.id && x.name === villager.name));
                    const targetV = (vList.length ? vList : chosenProv.villagers)[Math.floor(rng() * (vList.length ? vList.length : chosenProv.villagers.length))];
                    contact = { type: "village", locId: chosenProv.id, locName: chosenProv.name, name: targetV.name, role: targetV.role || "Villager" };
                }
            }
            if (contact) {
                const itemNames = Array.isArray(window.PICKUP_ITEM_NAMES) ? window.PICKUP_ITEM_NAMES : ["Sealed Parcel", "Jade Slip", "Remedy Case", "Iron Token"];
                const itemLabel = itemNames[Math.floor(rng() * itemNames.length)];
                const statPool = ["strength", "vitality", "insight", "dodge"];
                const statKey = statPool[Math.floor(rng() * statPool.length)];
                const prereq = typeof window.buildPickupPrereq === "function"
                    ? window.buildPickupPrereq(statKey, rankTier, qSeed)
                    : { prereqStat: statKey, prereqValue: 20, prereqLabel: `${statKey} >= 20` };
                return {
                    ...base,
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
                    favorReward: round2(favorReward * 1.3),
                    stoneReward: Math.round(stoneReward * 1.25),
                    desc: `${villager.name} asks you to retrieve ${itemLabel} from ${contact.name} at ${contact.locName} (${prereq.prereqLabel}).`,
                };
            }
        }

        // Default: cultivation / waiting days errand
        const target = 60 + rankTier * 45 + Math.floor(rng() * 150);
        return {
            ...base,
            type: "days",
            target,
            desc: `Spend ${target} days cultivating steadily to fulfill ${villager.name}'s seasonal pledge.`,
        };
    }

    function getAnnualQuestIndices(villageId, villagerName, year) {
        const seed = hashString(`annual|${villageId}|${villagerName}|${year}`);
        const rng = mulberry32(seed);
        const picked = [];
        while (picked.length < QUESTS_PER_YEAR) {
            const idx = Math.floor(rng() * QUEST_POOL_SIZE);
            if (!picked.includes(idx)) picked.push(idx);
        }
        return picked;
    }

    function pickUnusedQuestIndex(villageId, villagerName, win, usedIndices, salt = 0) {
        const seed = hashString(`annual|${villageId}|${villagerName}|${win}|${salt}`);
        const rng = mulberry32(seed);
        for (let tries = 0; tries < 64; tries++) {
            const idx = Math.floor(rng() * QUEST_POOL_SIZE);
            if (!usedIndices.has(idx)) {
                usedIndices.add(idx);
                return idx;
            }
        }
        for (let idx = 0; idx < QUEST_POOL_SIZE; idx++) {
            if (!usedIndices.has(idx)) {
                usedIndices.add(idx);
                return idx;
            }
        }
        return 0;
    }

    function syncVillagerBoardSlots(prov, villager, windowOverride = null) {
        const curWin = windowOverride !== null ? windowOverride : getCurrentQuestWindow();
        const entry = ensureVillagerEntry(prov.id, villager.name);
        const activeList = (typeof gameData !== "undefined" && Array.isArray(gameData.activeQuests)) ? gameData.activeQuests : [];
        const completed = (typeof gameData !== "undefined" && gameData.completedQuestIds) || {};
        const slug = slugify(villager.name);

        let slots = Array.isArray(entry.questSlots) && entry.questSlots.length === QUESTS_PER_YEAR
            ? entry.questSlots.map(s => (s && typeof s === "object" ? {
                questId: typeof s.questId === "string" ? s.questId : "",
                qIdx: Number.isInteger(s.qIdx) && s.qIdx >= 0 && s.qIdx < QUEST_POOL_SIZE ? s.qIdx : 0,
                questWindow: Number.isFinite(Number(s.questWindow)) ? Math.floor(Number(s.questWindow)) : curWin,
                completedAtWindow: s.completedAtWindow !== null && s.completedAtWindow !== undefined && Number.isFinite(Number(s.completedAtWindow))
                    ? Math.floor(Number(s.completedAtWindow))
                    : null,
            } : null))
            : null;

        if (!slots) {
            const initialIndices = getAnnualQuestIndices(prov.id, villager.name, curWin);
            slots = initialIndices.map(qIdx => {
                const qId = `vq:${prov.id}:${slug}:${curWin}:${qIdx}`;
                return {
                    questId: qId,
                    qIdx,
                    questWindow: curWin,
                    completedAtWindow: completed[qId] ? curWin : null,
                };
            });
            entry.questSlots = slots;
        }

        // Preserve any active villager quest for this NPC even if from an older save before questSlots existed
        const npcActiveQuests = activeList.filter(q => q && q.isVillagerQuest && q.villageId === prov.id && q.villagerName === villager.name);
        npcActiveQuests.forEach(aq => {
            if (slots.some(s => s && s.questId === aq.id)) return;
            const freeIdx = slots.findIndex(s => !s || !activeList.some(a => a && a.id === s.questId));
            if (freeIdx !== -1) {
                const parts = String(aq.id || "").split(":");
                const parsedWin = Number(parts[3]);
                const parsedQIdx = Number(parts[4]);
                slots[freeIdx] = {
                    questId: aq.id,
                    qIdx: Number.isInteger(parsedQIdx) && parsedQIdx >= 0 && parsedQIdx < QUEST_POOL_SIZE ? parsedQIdx : (aq.slotIndex || 0),
                    questWindow: Number.isFinite(parsedWin) ? Math.floor(parsedWin) : (aq.questYear ?? curWin),
                    completedAtWindow: null,
                };
            }
        });

        const usedIndices = new Set();
        slots.forEach(s => {
            if (!s) return;
            const isActive = activeList.some(a => a && a.id === s.questId);
            const isComp = Boolean(completed[s.questId]);
            if (isComp && s.completedAtWindow === null) {
                s.completedAtWindow = curWin;
            }
            const lockedForCurrentCycle = isActive
                || (isComp && s.completedAtWindow !== null && s.completedAtWindow >= curWin)
                || s.questWindow >= curWin;
            if (lockedForCurrentCycle) {
                usedIndices.add(s.qIdx);
            }
        });

        for (let i = 0; i < QUESTS_PER_YEAR; i++) {
            const s = slots[i];
            const isActive = s && activeList.some(a => a && a.id === s.questId);
            const isComp = s && Boolean(completed[s.questId]);
            // Never refresh an accepted active quest.
            if (isActive) continue;
            // Keep completed quests waiting until the NEXT cycle after they were completed.
            if (isComp && s.completedAtWindow !== null && s.completedAtWindow >= curWin) continue;
            // Keep unaccepted quests that already belong to the current cycle.
            if (s && !isComp && s.questWindow >= curWin) continue;

            const newQIdx = pickUnusedQuestIndex(prov.id, villager.name, curWin, usedIndices, i + 1);
            const newId = `vq:${prov.id}:${slug}:${curWin}:${newQIdx}`;
            slots[i] = {
                questId: newId,
                qIdx: newQIdx,
                questWindow: curWin,
                completedAtWindow: completed[newId] ? curWin : null,
            };
        }

        entry.questSlots = slots;
        return slots;
    }

    function markVillagerQuestSlotCompleted(villageId, villagerName, questId) {
        if (!villageId || !villagerName || !questId) return;
        const entry = ensureVillagerEntry(villageId, villagerName);
        const curWin = getCurrentQuestWindow();
        if (!Array.isArray(entry.questSlots)) return;
        const slot = entry.questSlots.find(s => s && s.questId === questId);
        if (slot) {
            slot.completedAtWindow = curWin;
        }
    }

    function getVillagerAnnualQuests(prov, villager, yearOverride = null) {
        if (!prov || !villager) return [];
        const curWin = yearOverride !== null ? yearOverride : getCurrentQuestWindow();
        const activeList = (typeof gameData !== "undefined" && Array.isArray(gameData.activeQuests)) ? gameData.activeQuests : [];
        const slots = syncVillagerBoardSlots(prov, villager, curWin);
        return slots.map(slot => {
            const activeMatch = activeList.find(a => a && a.id === slot.questId);
            if (activeMatch) return activeMatch;
            return buildVillagerQuestByIndex(prov, villager, slot.qIdx, slot.questWindow);
        });
    }

    function getVillagerQuestPool(prov, villager) {
        if (!prov || !villager) return [];
        const year = getCurrentGameYear();
        const list = new Array(QUEST_POOL_SIZE);
        for (let i = 0; i < QUEST_POOL_SIZE; i++) {
            list[i] = buildVillagerQuestByIndex(prov, villager, i, year);
        }
        return list;
    }

    function getAvailableVillagerQuestCount(prov, villager) {
        if (!prov || !villager) return 0;
        const completed = (typeof gameData !== "undefined" && gameData.completedQuestIds) || {};
        const active = (typeof gameData !== "undefined" && Array.isArray(gameData.activeQuests)) ? gameData.activeQuests : [];
        const quests = getVillagerAnnualQuests(prov, villager);
        return quests.filter(q => !completed[q.id] && !active.some(a => a.id === q.id)).length;
    }

    function getQuestProgressInfo(q) {
        if (q && q.requiresPickup) {
            return { cur: q.pickedUp ? 1 : 0, target: 1, ready: Boolean(q.pickedUp) };
        }
        const target = Math.max(1, q.target || 1);
        let cur = 0;
        if (q.type === "deliver_material") {
            cur = typeof window.getMaterialCount === "function" ? window.getMaterialCount(q.materialId) : 0;
        } else if (q.type === "deliver_item") {
            cur = (gameData.inventory || []).filter(item => item.name === q.itemName && !item.equipped).length;
        } else if (q.type === "deliver_ss") {
            cur = Math.floor(gameData.coins || 0);
        } else {
            cur = Math.floor(q.progress || 0);
        }
        return { cur, target, ready: cur >= target };
    }

    function populateNpcQuestDialog(dialog, prov, villager) {
        const titleEl = dialog.querySelector("#npcQuestDialogTitle");
        const subEl = dialog.querySelector("#npcQuestDialogSub");
        const listEl = dialog.querySelector("#npcQuestDialogList");
        if (!listEl) return;

        const favor = getVillagerFavor(prov.id, villager.name);
        const refreshText = getVillagerQuestRefreshText();
        if (titleEl) titleEl.textContent = `${villager.name}'s Quests`;
        if (subEl) subEl.textContent = `${villager.role} · Favorability: ${formatFavor(favor)} · Refreshes in ${refreshText}`;

        const curWindow = getCurrentQuestWindow();
        activeDialogWindow = curWindow;
        const quests = getVillagerAnnualQuests(prov, villager, curWindow);
        const completed = gameData.completedQuestIds || {};
        const activeList = Array.isArray(gameData.activeQuests) ? gameData.activeQuests : [];
        const fmt = typeof format === "function" ? format : (n => String(n));

        listEl.replaceChildren();
        quests.forEach(q => {
            const isCompleted = Boolean(completed[q.id]);
            const activeObj = activeList.find(a => a.id === q.id) || null;
            const liveQ = activeObj || q;
            const { cur, target, ready } = getQuestProgressInfo(liveQ);
            const tierSlug = QUEST_RANK_TIER_CLASS[Math.max(0, Math.min(5, q.rankTier || 0))];

            const card = document.createElement("article");
            card.className = `npc-quest-card tier-${tierSlug}${isCompleted ? " is-done" : (activeObj ? " is-active" : "")}${ready && activeObj ? " is-ready" : ""}`;

            // Desktop detailed view
            const desktopWrap = document.createElement("div");
            desktopWrap.className = "npc-quest-desktop";

            const head = document.createElement("div");
            head.className = "npc-quest-head";
            const nameEl = document.createElement("strong");
            nameEl.className = "npc-quest-title";
            nameEl.textContent = q.title;
            const tierEl = document.createElement("span");
            tierEl.className = "npc-quest-tier";
            const isCarryover = Boolean(activeObj && q.questYear !== undefined && q.questYear < curWindow);
            tierEl.textContent = activeObj
                ? (ready ? "Ready" : (isCarryover ? "Accepted (Held)" : "Active"))
                : (isCompleted ? "Done (Next Cycle)" : "Available");
            head.append(nameEl, tierEl);

            const descEl = document.createElement("p");
            descEl.className = "npc-quest-desc";
            descEl.textContent = q.desc;

            const rewardsEl = document.createElement("div");
            rewardsEl.className = "npc-quest-rewards";
            if (q.requiresPickup) {
                if (q.pickupName) {
                    const fromPill = document.createElement("span");
                    fromPill.className = "quest-reward-pill is-loc";
                    fromPill.textContent = `From: ${q.pickupName}${q.pickupLocName ? ` · ${q.pickupLocName}` : ""}`;
                    rewardsEl.appendChild(fromPill);
                }
                if (q.prereqLabel) {
                    const reqPill = document.createElement("span");
                    reqPill.className = `quest-reward-pill is-prereq${liveQ.pickedUp ? " is-done" : ""}`;
                    reqPill.textContent = liveQ.pickedUp ? `Req: ${q.prereqLabel} (Met)` : `Req: ${q.prereqLabel}`;
                    rewardsEl.appendChild(reqPill);
                }
            }
            const huntLocLabel = liveQ.huntLocation || (typeof window.getQuestHuntLocation === "function" ? window.getQuestHuntLocation(liveQ) : "");
            if (huntLocLabel) {
                const locPill = document.createElement("span");
                locPill.className = "quest-reward-pill is-loc";
                locPill.textContent = `Hunt: ${huntLocLabel}`;
                rewardsEl.appendChild(locPill);
            }
            const favPill = document.createElement("span");
            favPill.className = "quest-reward-pill is-favor";
            favPill.textContent = `+${q.favorReward.toFixed(2)}% Favor`;
            rewardsEl.appendChild(favPill);
            if (q.stoneReward > 0) {
                const ssPill = document.createElement("span");
                ssPill.className = "quest-reward-pill is-ss";
                ssPill.textContent = `+${fmt(q.stoneReward)} SS`;
                rewardsEl.appendChild(ssPill);
            }
            const progPill = document.createElement("span");
            progPill.className = `quest-reward-pill is-prog${ready ? " is-done" : ""}`;
            progPill.textContent = q.requiresPickup
                ? (liveQ.pickedUp ? "Retrieved" : "0 / 1")
                : `${fmt(Math.min(cur, target))} / ${fmt(target)}`;
            rewardsEl.appendChild(progPill);

            const actionsDesktop = document.createElement("div");
            actionsDesktop.className = "npc-quest-actions";

            const buildPrimaryBtn = (compact = false) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = `w3-button npc-quest-btn${compact ? " is-compact" : ""}`;
                if (isCompleted) {
                    btn.textContent = "Done";
                    btn.disabled = true;
                } else if (activeObj) {
                    if (ready) {
                        btn.textContent = q.type.startsWith("deliver") ? "Deliver" : "Claim";
                        btn.classList.add("is-ready");
                        btn.onclick = () => {
                            if (typeof window.claimQuest === "function") window.claimQuest(q.id);
                        };
                    } else if (q.requiresPickup && !liveQ.pickedUp) {
                        btn.textContent = "Visit NPC";
                        btn.disabled = true;
                    } else {
                        btn.textContent = "Drop";
                        btn.classList.add("is-abandon");
                        btn.onclick = () => {
                            if (typeof window.abandonQuest === "function") window.abandonQuest(q.id);
                        };
                    }
                } else {
                    btn.textContent = "Accept";
                    btn.classList.add("is-accept");
                    btn.onclick = () => {
                        if (typeof window.acceptQuest === "function") window.acceptQuest(q);
                    };
                }
                return btn;
            };

            const buildDropBtn = (compact = false) => {
                const dropBtn = document.createElement("button");
                dropBtn.type = "button";
                dropBtn.className = `w3-button npc-quest-btn is-abandon${compact ? " is-compact" : ""}`;
                dropBtn.textContent = "Drop";
                dropBtn.onclick = () => {
                    if (typeof window.abandonQuest === "function") window.abandonQuest(q.id);
                };
                return dropBtn;
            };

            actionsDesktop.appendChild(buildPrimaryBtn(false));
            if (activeObj && !isCompleted && !ready && q.requiresPickup && !liveQ.pickedUp) {
                actionsDesktop.appendChild(buildDropBtn(false));
            }
            desktopWrap.append(head, descEl, rewardsEl, actionsDesktop);

            // Mobile compact row: Quest Name | Accept/Claim/Visit NPC/Drop/Done | Info button
            const mobileRow = document.createElement("div");
            mobileRow.className = "npc-quest-mobile-row";
            const mobName = document.createElement("span");
            mobName.className = "npc-quest-mobile-name";
            mobName.textContent = q.title;
            const mobAction = buildPrimaryBtn(true);
            const mobInfo = document.createElement("button");
            mobInfo.type = "button";
            mobInfo.className = "w3-button npc-quest-info-btn";
            mobInfo.textContent = "Info";
            const mobDetails = document.createElement("div");
            mobDetails.className = "npc-quest-mobile-details hidden";
            mobDetails.innerHTML = "";
            const mobDesc = document.createElement("p");
            mobDesc.className = "npc-quest-desc";
            mobDesc.textContent = q.desc;
            const mobMeta = document.createElement("div");
            mobMeta.className = "npc-quest-rewards";
            if (q.requiresPickup) {
                if (q.pickupName) {
                    const mobFrom = document.createElement("span");
                    mobFrom.className = "quest-reward-pill is-loc";
                    mobFrom.textContent = `From: ${q.pickupName}${q.pickupLocName ? ` · ${q.pickupLocName}` : ""}`;
                    mobMeta.appendChild(mobFrom);
                }
                if (q.prereqLabel) {
                    const mobReq = document.createElement("span");
                    mobReq.className = `quest-reward-pill is-prereq${liveQ.pickedUp ? " is-done" : ""}`;
                    mobReq.textContent = liveQ.pickedUp ? `Req: ${q.prereqLabel} (Met)` : `Req: ${q.prereqLabel}`;
                    mobMeta.appendChild(mobReq);
                }
            }
            if (huntLocLabel) {
                const mobLoc = document.createElement("span");
                mobLoc.className = "quest-reward-pill is-loc";
                mobLoc.textContent = `Hunt: ${huntLocLabel}`;
                mobMeta.appendChild(mobLoc);
            }
            const mobFav = document.createElement("span");
            mobFav.className = "quest-reward-pill is-favor";
            mobFav.textContent = `+${q.favorReward.toFixed(2)}% Favor`;
            mobMeta.appendChild(mobFav);
            if (q.stoneReward > 0) {
                const mobSs = document.createElement("span");
                mobSs.className = "quest-reward-pill is-ss";
                mobSs.textContent = `+${fmt(q.stoneReward)} SS`;
                mobMeta.appendChild(mobSs);
            }
            const mobProg = document.createElement("span");
            mobProg.className = `quest-reward-pill is-prog${ready ? " is-done" : ""}`;
            mobProg.textContent = q.requiresPickup
                ? (liveQ.pickedUp ? "Retrieved" : "0 / 1")
                : `${fmt(Math.min(cur, target))} / ${fmt(target)}`;
            mobMeta.appendChild(mobProg);
            mobDetails.append(mobDesc, mobMeta);
            if (activeObj && !isCompleted && !ready && q.requiresPickup && !liveQ.pickedUp) {
                const mobDropWrap = document.createElement("div");
                mobDropWrap.className = "npc-quest-actions";
                mobDropWrap.appendChild(buildDropBtn(true));
                mobDetails.appendChild(mobDropWrap);
            }

            mobInfo.onclick = (e) => {
                e.stopPropagation();
                const isOpen = !mobDetails.classList.contains("hidden");
                listEl.querySelectorAll(".npc-quest-mobile-details").forEach(el => el.classList.add("hidden"));
                listEl.querySelectorAll(".npc-quest-info-btn").forEach(b => b.classList.remove("is-active"));
                if (!isOpen) {
                    mobDetails.classList.remove("hidden");
                    mobInfo.classList.add("is-active");
                }
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
            };
            mobileRow.append(mobName, mobAction, mobInfo);

            card.append(desktopWrap, mobileRow, mobDetails);
            listEl.appendChild(card);
        });
    }

    function stopDialogCountdown() {
        if (dialogCountdownTimer) {
            clearInterval(dialogCountdownTimer);
            dialogCountdownTimer = null;
        }
    }

    function startDialogCountdown() {
        stopDialogCountdown();
        dialogCountdownTimer = setInterval(() => {
            const dialog = document.getElementById("npcQuestDialog");
            if (!dialog || !dialog.open || !activeDialogContext) {
                stopDialogCountdown();
                return;
            }
            const curWin = getCurrentQuestWindow();
            if (activeDialogWindow !== null && curWin !== activeDialogWindow) {
                populateNpcQuestDialog(dialog, activeDialogContext.prov, activeDialogContext.villager);
                return;
            }
            const subEl = dialog.querySelector("#npcQuestDialogSub");
            if (subEl) {
                const { prov, villager } = activeDialogContext;
                const favor = getVillagerFavor(prov.id, villager.name);
                subEl.textContent = `${villager.role} · Favorability: ${formatFavor(favor)} · Refreshes in ${getVillagerQuestRefreshText()}`;
            }
        }, 1000);
    }

    function openNpcQuestDialog(prov, villager, triggerBtn) {
        const dialog = document.getElementById("npcQuestDialog");
        if (!dialog || !prov || !villager) return;
        activeDialogContext = { prov, villager };
        populateNpcQuestDialog(dialog, prov, villager);

        if (triggerBtn && triggerBtn.isConnected && typeof window.toggleAnchoredInfo === "function") {
            dialog.classList.remove("is-centered");
            window.toggleAnchoredInfo(triggerBtn, dialog, "right");
            if (dialog.open) startDialogCountdown();
            else stopDialogCountdown();
            return;
        }
        dialog.classList.add("is-centered");
        dialog.style.left = "";
        dialog.style.top = "";
        dialog.style.right = "";
        dialog.style.bottom = "";
        if (!dialog.open) {
            if (typeof dialog.showModal === "function") dialog.showModal();
            else dialog.show();
        }
        startDialogCountdown();
    }

    function refreshOpenNpcQuestDialog() {
        const dialog = document.getElementById("npcQuestDialog");
        if (!dialog || !dialog.open || !activeDialogContext) return;
        populateNpcQuestDialog(dialog, activeDialogContext.prov, activeDialogContext.villager);
    }

    function setupNpcQuestDialogClose() {
        const dialog = document.getElementById("npcQuestDialog");
        if (!dialog || dialog.dataset.bound === "1") return;
        dialog.dataset.bound = "1";
        dialog.addEventListener("close", stopDialogCountdown);
        dialog.addEventListener("click", (event) => {
            if (event.detail === 0 || event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            const outside = event.clientX < rect.left
                || event.clientX > rect.right
                || event.clientY < rect.top
                || event.clientY > rect.bottom;
            if (outside) dialog.close();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", setupNpcQuestDialogClose);
    } else {
        setupNpcQuestDialogClose();
    }

    // Export public API
    window.DAYS_PER_YEAR = DAYS_PER_YEAR;
    window.VILLAGER_QUEST_POOL_SIZE = QUEST_POOL_SIZE;
    window.VILLAGER_QUEST_REFRESH_MS = QUEST_REFRESH_MS;
    window.MAX_ACTIVE_VILLAGER_QUESTS = MAX_ACTIVE_VILLAGER_QUESTS;
    window.SECT_DELIVERY_FAVOR_GAIN = SECT_DELIVERY_FAVOR_GAIN;
    window.ensurePopularityState = ensurePopularityState;
    window.getVillagerFavor = getVillagerFavor;
    window.addVillagerFavorability = addVillagerFavorability;
    window.formatVillagerFavor = formatFavor;
    window.getCityPopularity = getCityPopularity;
    window.getHighestVillagerFavor = getHighestVillagerFavor;
    window.getTotalVillagerFavor = getTotalVillagerFavor;
    window.getHighestCityPopularity = getHighestCityPopularity;
    window.getFavorMilestoneStatus = getFavorMilestoneStatus;
    window.claimFavorMilestoneGift = claimFavorMilestoneGift;
    window.NPC_MILESTONE_REWARDS = NPC_MILESTONE_REWARDS;
    window.get75GiftStatus = get75GiftStatus;
    window.claim75FavorGift = claim75FavorGift;
    window.get100GiftStatus = get100GiftStatus;
    window.claim100FavorGift = claim100FavorGift;
    window.getVillagerAnnualQuests = getVillagerAnnualQuests;
    window.getVillagerQuestPool = getVillagerQuestPool;
    window.getAvailableVillagerQuestCount = getAvailableVillagerQuestCount;
    window.markVillagerQuestSlotCompleted = markVillagerQuestSlotCompleted;
    window.getVillagerQuestRefreshText = getVillagerQuestRefreshText;
    window.getYearRefreshDaysLeft = getYearRefreshDaysLeft;
    window.openNpcQuestDialog = openNpcQuestDialog;
    window.refreshOpenNpcQuestDialog = refreshOpenNpcQuestDialog;
})();
