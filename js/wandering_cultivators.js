/* Wandering Cultivators System (8 North + 8 South)
   - Roam province to province along dry-land waypoints (never water), pausing between legs.
   - Randomized monk portraits & unique generated full names (surname + given name), guaranteed unique across all active wanderers.
   - Random floating speech clouds above their icons (funny, relatable cultivation banter).
   - Clicking approaches & opens an encounter scroll dialog using the exact quest battle panel (#mqBattleDialog).
   - Victory fades the cultivator out, rolls real rewards (Spirit Stones, Materials, Herbs, Equipment),
     and schedules an independent 35 to 50 second respawn so each continent always refills to 8.
   - Random roaming cultivators only trigger challenge ambushes if they are currently within close proximity (<= 1.8% map units) to the player.
   - Mutually exclusive active challenges (only one wanderer can challenge you at a time).
   - Suppressed during any active dialogue modal, quest combat, caravan escort, or Patriarch hunt.
   - Zero em-dashes and zero ASCII arrows in player-facing text. */
(function () {
    "use strict";

    const COUNT_PER_CONTINENT = 8;
    const RESPAWN_MIN_MS = 35000;
    const RESPAWN_MAX_MS = 50000;
    const FADE_OUT_MS = 1150;
    const FADE_IN_MS = 900;
    const PROXIMITY_THRESHOLD = 1.8; // Map coordinate distance threshold for proximity challenges

    const MONK_PORTRAITS = [
        "assets/images/Main-Quest/monk.webp",
        "assets/images/Main-Quest/monk2.webp",
        "assets/images/Main-Quest/monk3.webp",
        "assets/images/Main-Quest/monk4.webp",
        "assets/images/Main-Quest/monk6.webp",
        "assets/images/Main-Quest/monk8.webp",
        "assets/images/Main-Quest/monk9.webp",
        "assets/images/Main-Quest/monk10.webp",
        "assets/images/Main-Quest/monk11.webp",
        "assets/images/Main-Quest/monk12.webp",
        "assets/images/Main-Quest/monk13.webp",
        "assets/images/Main-Quest/monk14.webp",
        "assets/images/Main-Quest/monk15.webp",
        "assets/images/Main-Quest/monk16.webp",
        "assets/images/Main-Quest/monk17.webp",
        "assets/images/Main-Quest/monk18.webp",
        "assets/images/Main-Quest/monk19.webp",
        "assets/images/Main-Quest/monk21.webp",
        "assets/images/Main-Quest/monk22.webp",
        "assets/images/Main-Quest/monk23.webp",
        "assets/images/Main-Quest/monk25.webp",
        "assets/images/Main-Quest/monk26.webp"
    ];

    const SURNAMES = [
        "Chen", "Lin", "Zhao", "Wu", "Xu", "Sun", "Ma", "Zhu", "Hu", "Guo",
        "He", "Gao", "Luo", "Zheng", "Liang", "Xie", "Song", "Tang", "Han", "Feng",
        "Yu", "Dong", "Xiao", "Cheng", "Cao", "Yuan", "Deng", "Shen", "Zeng", "Peng",
        "Lu", "Su", "Wei", "Jiang", "Cai", "Jia", "Ding", "Xue", "Ye", "Yan"
    ];

    const GIVEN_NAMES = [
        "Bai", "Qing", "Ming", "Hao", "Jie", "Fan", "Rui", "Tao", "Bo", "Kang",
        "Yan", "Zhi", "Xuan", "Lang", "Feng", "Shan", "Chao", "Qi", "Nuo", "Tian",
        "Ping", "Wen", "An", "Sheng", "Yi", "Heng", "Kun", "Jun", "Fei", "Miao"
    ];

    const TITLES = [
        "Rogue Cultivator", "Wandering Monk", "Broke Alchemist", "Loose Disciple",
        "Traveling Swordsman", "Dusty Pilgrim", "Herb Seeker", "Cloud Vagrant",
        "Hillside Hermit", "Debt-Ridden Daoist", "Errant Palm", "Roadside Duelist",
        "Ashland Drifter", "Sutra Copist", "Broken-Blade Wanderer", "Stray Initiate"
    ];

    const ELEMENTS = ["jade", "crimson", "amber", "azure", "violet", "frost"];

    const SPEECH_LINES = [
        "Fuck this technique manual, I am stuck on this realm again.",
        "Three hundred years of meditation and my knees still crack like firewood.",
        "Who wrote chapter four of this manual? The diagram is upside down!",
        "My alchemy furnace exploded. Again. My eyebrows are officially optional.",
        "Paid fifty Spirit Stones for a secret scroll. It was a noodle recipe.",
        "Does anyone else feel like the Heavens personally hate their breakthrough?",
        "Day forty-two of wandering. Still have not found a single herb worth selling.",
        "My sect elder said patience builds the Dao. He also owes me three months of pills.",
        "If another fox spirit scams me out of my boots, I am joining a monastery.",
        "Tried fasting for enlightenment. Just got very angry at clouds.",
        "Stuck at a bottleneck while a twelve-year-old genius just skipped two realms.",
        "Whoever invented tribulation lightning clearly never had a bad hair day.",
        "My flying sword sputtered out over a turnip field. Most embarrassing crash ever.",
        "Trading one slightly burnt foundation pill for literally any warm bun.",
        "Cultivating the Dao of Getting Lost. Honestly, I am already a Grandmaster.",
        "Why do all hidden caves smell like wet bats and unpaid taxes?",
        "Senior Brother stole my meditation mat, so now I meditate on spite.",
        "If I lose one more duel today, I am retiring to open a dumpling stall.",
        "I swallowed three mystery herbs and now I can taste the color purple.",
        "My meridians feel like a tangled fishing net dropped in a hurricane.",
        "They said the road to immortality was glorious. Nobody mentioned the blisters.",
        "Looking for a sparring partner who hits softer than a grumpy ox.",
        "Spent my last Spirit Stone on incense. The ancestors did not even sneeze.",
        "I read the manual ten times and still cannot tell if I am breathing wrong.",
        "Some rich young master challenged me over a cup of tea. Tea was cold anyway.",
        "I swear this mountain moved two miles west while I was blinking.",
        "Just achieved enlightenment about why my back hurts: I slept on a rock.",
        "Remember when people feared cultivators? Now tavern keepers ask for a deposit.",
        "If my furnace spits soot on my robe one more time, I am tossing it in the river.",
        "Trying to comprehend the sword intent of a really sharp turnip.",
        "My master vanished into seclusion twenty years ago. Probably hiding from creditors.",
        "Note to self: never insult a wandering monk before checking his aura.",
        "I have nine manuals, zero talent, and an unreasonable amount of confidence.",
        "Broke three wooden training dummies. Progress, or just bad carpentry?",
        "Half these ancient ruins are just someone's forgotten pantry.",
        "I asked the river for wisdom and a crab pinched my big toe.",
        "My Qi is circulating beautifully, except for the part where it goes backwards.",
        "Walking between provinces keeps the blood moving and the bandits guessing.",
        "Found a shiny pebble! Probably not a heavenly treasure, still keeping it.",
        "How do immortal elders keep their robes so white in all this dust?",
        "I refused a sect mission to chase crows. Now I am broke and chasing myself.",
        "One more failed breakthrough and I am blaming the weather for the whole decade.",
        "A passing merchant told me my aura looks 'budget-friendly'. Rude.",
        "Do not disturb me, I am intensely pretending to understand this jade slip.",
        "My shadow step looks less like mist and more like tripping over a root.",
        "Caravan guards get paid? Maybe I chose the wrong side of the road.",
        "Hoping for a lucky encounter. Settling for not getting mugged before dinner.",
        "Life is short, the Dao is long, and my sandals are held together by hope."
    ];

    const GREETING_LINES = [
        "Hold up, traveler! You carry an interesting aura. Want to test your palms?",
        "My technique manual has been driving me crazy all week. Let me blow off steam in a quick spar!",
        "You look like someone who actually remembers their stances. Care for a friendly bout?",
        "I have been walking since sunrise with nothing to fight but mosquitoes. Duel me?",
        "Wait a second! Spar with me and I will share whatever spare loot sits in my pouch.",
        "No grudges, just crossed fists. Think you can handle my wandering art?"
    ];

    const AMBUSH_LINES = [
        "Hey! You stepped right across my luck today. Draw your stance and fight me!",
        "Stop right there! I have been stuck at this bottleneck all month. Let me fight someone strong!",
        "You smell like Spirit Stones and fresh herbs. A clean duel decides who keeps walking!",
        "Finally, a real cultivator on this road! Accept my challenge and show me what you have!",
        "No running off now! My fist has been itching since the last village. Fight me?"
    ];

    const MOVE_TEMPLATES = [
        [
            { name: "Drifter Palm", tag: "Basic", multiplier: 0.95, hits: 1, fx: "jade-slash" },
            { name: "Dust-Step Strike", tag: "Flurry", multiplier: 0.62, hits: 2, fx: "star-burst" },
            { name: "Stubborn Guard Burst", tag: "Heavy", multiplier: 1.32, hits: 1, pierce: true, fx: "crimson-slash" }
        ],
        [
            { name: "Cracked-Bead Flick", tag: "Basic", multiplier: 0.9, hits: 1, fx: "star-ring" },
            { name: "Bitter Qi Surge", tag: "Charge", multiplier: 1.05, hits: 1, empowerNext: true, fx: "jade-slash" },
            { name: "Desperate Elbow", tag: "Piercing", multiplier: 1.28, hits: 1, pierce: true, fx: "crimson-slash" }
        ],
        [
            { name: "Wandering Sword Arc", tag: "Basic", multiplier: 1.0, hits: 1, fx: "star-burst" },
            { name: "Stumbling Swallow Kick", tag: "Flurry", multiplier: 0.58, hits: 2, fx: "jade-slash" },
            { name: "Roadside Thunder Palm", tag: "Heavy", multiplier: 1.38, hits: 1, pierce: true, fx: "star-ring" }
        ]
    ];

    const NORTH_GRAPH = {
        mv: { x: 16.5, y: 22.0, name: "Mortal Village", n: ["n_mid1", "n_mid2"] },
        n_mid1: { x: 27.5, y: 17.5, name: "Timber Trail", n: ["mv", "jf", "lp", "n_mid2"] },
        jf: { x: 37.5, y: 9.8, name: "Jadewood Forest", n: ["n_mid1", "eb", "lp"] },
        lp: { x: 40.0, y: 19.0, name: "Lotus Pavilion", n: ["n_mid1", "jf", "eb", "n_mid5", "ig"] },
        eb: { x: 49.0, y: 14.6, name: "Emerald Bamboo", n: ["jf", "lp", "n_mid3", "ls"] },
        n_mid2: { x: 28.0, y: 27.5, name: "West Crossing", n: ["mv", "em", "ig", "n_mid1"] },
        em: { x: 22.0, y: 34.4, name: "Emberlands", n: ["n_mid2", "ig"] },
        ig: { x: 35.5, y: 27.3, name: "Iron Gate Ridge", n: ["n_mid2", "em", "lp", "n_mid5", "wd"] },
        n_mid5: { x: 45.0, y: 24.5, name: "Central Basin", n: ["lp", "ig", "wd", "cv"] },
        wd: { x: 48.0, y: 29.7, name: "Wudang Foothills", n: ["ig", "n_mid5", "cv", "hdc"] },
        cv: { x: 54.0, y: 24.0, name: "Cloudveil Summit", n: ["n_mid5", "wd", "n_mid3", "mh", "hdc"] },
        n_mid3: { x: 57.5, y: 18.0, name: "Highlands Pass", n: ["eb", "cv", "ls", "mh"] },
        ls: { x: 62.0, y: 11.8, name: "Lunar Shadow Ridge", n: ["eb", "n_mid3", "rs", "fp"] },
        rs: { x: 72.0, y: 13.1, name: "Radiant Sun Slope", n: ["ls", "fp", "mh", "ar"] },
        fp: { x: 76.0, y: 5.9, name: "Frostpeak Outpost", n: ["ls", "rs"] },
        mh: { x: 65.5, y: 22.3, name: "Mount Hua Pass", n: ["n_mid3", "cv", "rs", "hdc", "n_mid4"] },
        hdc: { x: 61.5, y: 30.8, name: "Demonic Foothills", n: ["wd", "cv", "mh", "n_mid4"] },
        n_mid4: { x: 74.0, y: 26.5, name: "Delta Road", n: ["mh", "hdc", "ar", "hc"] },
        ar: { x: 79.5, y: 22.5, name: "Azure River City", n: ["rs", "n_mid4", "hc"] },
        hc: { x: 84.5, y: 34.1, name: "Heavenly Capital", n: ["n_mid4", "ar"] }
    };

    const SOUTH_GRAPH = {
        ic: { x: 19.0, y: 62.5, name: "Ironcrag", n: ["s_mid1"] },
        s_mid1: { x: 29.5, y: 62.0, name: "Alpine Pass", n: ["ic", "ma"] },
        ma: { x: 39.5, y: 61.5, name: "Malacor Ridge", n: ["s_mid1", "cs", "s_mid3"] },
        cs: { x: 47.5, y: 58.0, name: "Crimson Spires", n: ["ma", "s_mid2", "s_mid7"] },
        s_mid7: { x: 61.0, y: 59.0, name: "North Spire Pass", n: ["cs", "dl", "s_mid2"] },
        dl: { x: 72.5, y: 60.5, name: "Ashen-Blood Ridge", n: ["s_mid7", "as", "s_mid8"] },
        as: { x: 77.0, y: 56.5, name: "Ashen Sect Road", n: ["dl", "s_mid8"] },
        s_mid8: { x: 78.0, y: 66.0, name: "Eastern Crag Trail", n: ["dl", "as", "xs", "cb"] },
        xs: { x: 82.5, y: 73.5, name: "Xiaoyao Terrace", n: ["s_mid8", "kh", "cb"] },
        s_mid2: { x: 55.5, y: 63.0, name: "Canyon Approach", n: ["cs", "s_mid7", "cb", "s_mid3"] },
        cb: { x: 63.5, y: 69.5, name: "Chasm Bridge", n: ["s_mid2", "s_mid8", "xs", "s_mid3", "s_mid4"] },
        s_mid3: { x: 52.5, y: 72.0, name: "Mesa Trail", n: ["ma", "s_mid2", "cb", "vm"] },
        vm: { x: 46.0, y: 77.5, name: "Viema", n: ["s_mid3", "s_mid5"] },
        s_mid5: { x: 51.5, y: 82.0, name: "Golden Meadow", n: ["vm", "sv"] },
        sv: { x: 57.5, y: 86.5, name: "Sunvale", n: ["s_mid5", "s_mid6"] },
        s_mid6: { x: 67.0, y: 84.5, name: "Estuary Road", n: ["sv", "kh", "s_mid4"] },
        s_mid4: { x: 68.5, y: 77.5, name: "Valley Crossing", n: ["cb", "s_mid6", "kh"] },
        kh: { x: 76.0, y: 81.5, name: "Khairia", n: ["s_mid4", "s_mid6", "xs", "sr"] },
        sr: { x: 85.5, y: 89.5, name: "Sea Rings Shore", n: ["kh"] }
    };

    const northKeys = Object.keys(NORTH_GRAPH);
    const southKeys = Object.keys(SOUTH_GRAPH);

    let wanderers = [];
    let respawnQueue = [];
    let nextId = 1;
    let rafHandle = 0;
    let lastRafMs = 0;
    let nextSpeechAt = Date.now() + 2600;
    let nextAmbushAt = Date.now() + 50000;
    let activeDialog = null;
    let activeEncounterId = null;
    let domSyncHook = null;

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function esc(s) {
        return String(s ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
        }[c]));
    }

    function fmtNum(n) {
        if (typeof window.format === "function") return window.format(n);
        return Math.round(Number(n) || 0).toLocaleString();
    }

    function isSouthUnlocked() {
        return Boolean(
            (typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked())
            || (typeof window.gameData !== "undefined" && window.gameData?.bossDefeated === true)
        );
    }

    function getPlayerContinent() {
        const provId = window.gameData?.currentProvinceId || "mortal-village";
        const southIds = new Set(["crimson-spires", "ironcrag", "chasm-bridge", "sunvale", "khairia", "viema", "sea-rings"]);
        if (southIds.has(provId) && isSouthUnlocked()) return "south";
        return "north";
    }

    function isAnyModalOrBusy() {
        if (document.querySelector("dialog[open]")) return true;
        if (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive()) return true;
        if (typeof window.MAIN_QUEST?.isSiegeActive === "function" && window.MAIN_QUEST.isSiegeActive()) return true;
        if (typeof window.MAIN_QUEST?.isPatriarchHuntActive === "function" && window.MAIN_QUEST.isPatriarchHuntActive()) return true;
        if (window.gameData?.travelDestination) return true;
        if (playerTravel) return true;
        if (window.gameData?.selectedEnemy !== null && window.gameData?.selectedEnemy !== undefined) return true;
        if (typeof window.isCombatActive === "function" && window.isCombatActive()) return true;
        return false;
    }

    let cachedMapVisible = false;
    let cachedMapCheckAt = 0;

    function isWorldMapVisible() {
        const now = Date.now();
        if (now - cachedMapCheckAt < 350) return cachedMapVisible;
        cachedMapCheckAt = now;
        if (document.hidden) {
            cachedMapVisible = false;
            return false;
        }
        const route = document.getElementById("cityRoute");
        const huntingTab = document.getElementById("hunting");
        const tabShown = !huntingTab || huntingTab.style.display !== "none";
        cachedMapVisible = Boolean(route && route.classList.contains("atlas-mode") && tabShown);
        return cachedMapVisible;
    }

    function buildUniqueCultivatorName() {
        const usedNames = new Set(wanderers.map(w => w.name));
        for (let tries = 0; tries < 40; tries++) {
            const candidate = `${pick(SURNAMES)} ${pick(GIVEN_NAMES)}`;
            if (!usedNames.has(candidate)) return candidate;
        }
        return `${pick(SURNAMES)} ${pick(GIVEN_NAMES)}_${Math.floor(Math.random() * 900 + 100)}`;
    }

    function computeWandererPower(continent) {
        const attrs = typeof window.getAttributes === "function"
            ? window.getAttributes()
            : { maxHealth: 400, strength: 12 };
        const pHp = Math.max(120, Number(attrs.maxHealth || 400));
        const pStr = Math.max(8, Number(attrs.strength || 12));
        const baseScale = continent === "south" ? rand(0.72, 1.12) : rand(0.48, 0.92);
        const maxHp = Math.max(160, Math.round(pHp * baseScale * 1.15));
        const baseAtk = Math.max(8, Math.round(Math.max(pStr * 1.3, pHp * 0.065) * baseScale));
        const defense = Math.min(0.32, Number(rand(0.06, 0.22).toFixed(2)));
        return { maxHp, baseAtk, defense, difficulty: baseScale };
    }

    function getRealmBadge(difficulty, continent) {
        const idx = Math.max(0, Number(window.gameData?.realmIndex || 0));
        const realms = Array.isArray(window.cultivationRealms) ? window.cultivationRealms : null;
        if (!realms || !realms.length) return continent === "south" ? "High Wanderer" : "Rogue Daoist";
        const offset = difficulty > 0.92 ? 1 : (difficulty < 0.62 ? -1 : 0);
        const rIdx = Math.max(0, Math.min(realms.length - 1, idx + offset));
        return realms[rIdx]?.name || "Qi Gathering";
    }

    function spawnWanderer(continent, startAtMidpoint = false, fadeIn = false) {
        const graph = continent === "south" ? SOUTH_GRAPH : NORTH_GRAPH;
        const keys = continent === "south" ? southKeys : northKeys;
        const fromKey = pick(keys);
        const fromNode = graph[fromKey];
        const toKey = fromNode.n.length ? pick(fromNode.n) : fromKey;
        const toNode = graph[toKey];
        const progress = startAtMidpoint ? Math.random() : 0;
        const now = Date.now();
        const x = fromNode.x + (toNode.x - fromNode.x) * progress;
        const y = fromNode.y + (toNode.y - fromNode.y) * progress;
        const pausedInitially = startAtMidpoint ? Math.random() < 0.35 : false;
        const portrait = pick(MONK_PORTRAITS);
        const id = `wc-${nextId++}`;
        const element = pick(ELEMENTS);
        const w = {
            id,
            continent,
            name: buildUniqueCultivatorName(),
            title: pick(TITLES),
            portrait,
            element,
            fromKey,
            toKey,
            prevKey: null,
            progress,
            speed: rand(0.65, 1.15),
            pauseUntil: pausedInitially ? now + rand(3000, 9000) : 0,
            x,
            y,
            facing: toNode.x < fromNode.x ? -1 : 1,
            bubbleText: "",
            bubbleUntil: 0,
            fadingOut: false,
            fadeInUntil: fadeIn ? now + FADE_IN_MS : 0,
            busy: false,
            moves: pick(MOVE_TEMPLATES)
        };
        wanderers.push(w);
        return w;
    }

    function ensureInitialPopulation() {
        if (wanderers.length || respawnQueue.length) return;
        for (let i = 0; i < COUNT_PER_CONTINENT; i++) {
            spawnWanderer("north", true, false);
            spawnWanderer("south", true, false);
        }
    }

    function tickWanderers(rafMs) {
        const nowMs = typeof rafMs === "number" ? rafMs : performance.now();
        const dt = lastRafMs ? Math.min(0.08, Math.max(0.001, (nowMs - lastRafMs) / 1000)) : 0.016;
        lastRafMs = nowMs;
        const now = Date.now();

        // Replenish any due respawns
        let listDirty = false;
        if (respawnQueue.length) {
            const remaining = [];
            for (let i = 0; i < respawnQueue.length; i++) {
                const entry = respawnQueue[i];
                if (now >= entry.respawnAt) {
                    let liveCount = 0;
                    for (let j = 0; j < wanderers.length; j++) {
                        if (wanderers[j].continent === entry.continent && !wanderers[j].fadingOut) liveCount++;
                    }
                    if (liveCount < COUNT_PER_CONTINENT) {
                        spawnWanderer(entry.continent, false, true);
                        listDirty = true;
                    }
                } else {
                    remaining.push(entry);
                }
            }
            respawnQueue = remaining;
        }

        // Remove completed fade-outs
        for (let i = wanderers.length - 1; i >= 0; i--) {
            const w = wanderers[i];
            if (w.fadingOut && now >= w.fadeOutAt + FADE_OUT_MS) {
                wanderers.splice(i, 1);
                listDirty = true;
            }
        }

        const mapVisible = isWorldMapVisible();
        const southOpen = isSouthUnlocked();
        let activeBubbles = 0;

        for (let i = 0; i < wanderers.length; i++) {
            const w = wanderers[i];
            if (w.bubbleUntil && now >= w.bubbleUntil) {
                w.bubbleText = "";
                w.bubbleUntil = 0;
            }
            if (w.bubbleText && (w.continent === "north" || southOpen)) activeBubbles += 1;

            if (w.fadingOut || w.busy) continue;
            if (w.pauseUntil) {
                if (now < w.pauseUntil) continue;
                w.pauseUntil = 0;
            }

            const graph = w.continent === "south" ? SOUTH_GRAPH : NORTH_GRAPH;
            const a = graph[w.fromKey];
            const b = graph[w.toKey];
            if (!a || !b) {
                const k = pick(w.continent === "south" ? southKeys : northKeys);
                w.fromKey = k;
                w.toKey = k;
                w.progress = 0;
                continue;
            }
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.01) {
                const opts = b.n.length ? b.n : [w.toKey];
                w.prevKey = w.fromKey;
                w.fromKey = w.toKey;
                w.toKey = pick(opts);
                w.progress = 0;
                continue;
            }
            w.progress += (w.speed * dt) / dist;
            if (w.progress >= 1) {
                w.progress = 0;
                w.x = b.x;
                w.y = b.y;
                const arrivedKey = w.toKey;
                const arrivedNode = graph[arrivedKey];
                w.pauseUntil = now + rand(4500, 12500);
                const opts = arrivedNode.n;
                let nextKey = arrivedKey;
                if (opts.length === 1) {
                    nextKey = opts[0];
                } else if (opts.length > 1) {
                    let tries = 4;
                    do {
                        nextKey = opts[Math.floor(Math.random() * opts.length)];
                        tries--;
                    } while (nextKey === w.fromKey && tries > 0);
                }
                w.prevKey = w.fromKey;
                w.fromKey = arrivedKey;
                w.toKey = nextKey;
                const nextNode = graph[nextKey];
                if (nextNode) w.facing = nextNode.x < arrivedNode.x ? -1 : 1;
            } else {
                w.x = a.x + dx * w.progress;
                w.y = a.y + dy * w.progress;
                w.facing = dx < 0 ? -1 : 1;
            }
        }

        // Random speech clouds (suppressed during dialogue / combat / caravan / hunt)
        if (now >= nextSpeechAt) {
            nextSpeechAt = now + rand(2800, 5600);
            const suppressAll = isAnyModalOrBusy()
                || (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive())
                || (typeof window.MAIN_QUEST?.isPatriarchHuntActive === "function" && window.MAIN_QUEST.isPatriarchHuntActive());
            if (activeBubbles < 3 && mapVisible && !suppressAll) {
                const pool = wanderers.filter(w =>
                    !w.fadingOut
                    && !w.bubbleText
                    && (w.continent === "north" || southOpen)
                );
                if (pool.length) {
                    const speaker = pick(pool);
                    speaker.bubbleText = pick(SPEECH_LINES);
                    speaker.bubbleUntil = now + rand(4600, 6800);
                }
            }
        }

        // Proximity challenge ambush (ONLY if player has traveled to / is very close to them, <= PROXIMITY_THRESHOLD)
        if (now >= nextAmbushAt) {
            nextAmbushAt = now + rand(48000, 88000);
            const suppressAll = isAnyModalOrBusy()
                || activeEncounterId
                || document.querySelector("dialog[open]")
                || (typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive())
                || (typeof window.MAIN_QUEST?.isPatriarchHuntActive === "function" && window.MAIN_QUEST.isPatriarchHuntActive());
            if (mapVisible && !suppressAll) {
                const pCoords = typeof window.UnifiedWorldMap?.getPlayerCoords === "function"
                    ? window.UnifiedWorldMap.getPlayerCoords()
                    : null;
                if (pCoords) {
                    const playerCont = getPlayerContinent();
                    const nearPool = wanderers.filter(w =>
                        !w.fadingOut
                        && !w.busy
                        && w.continent === playerCont
                        && Math.hypot(w.x - pCoords.x, w.y - pCoords.y) <= PROXIMITY_THRESHOLD
                    );
                    if (nearPool.length) {
                        const challenger = pick(nearPool);
                        openEncounterDialog(challenger, true);
                    }
                }
            }
        }

        if (typeof domSyncHook === "function" && (listDirty || mapVisible)) {
            domSyncHook(listDirty);
        }

        if (typeof requestAnimationFrame === "function") {
            rafHandle = requestAnimationFrame(tickWanderers);
        }
    }

    function getVisibleWanderers() {
        const southOpen = isSouthUnlocked();
        return wanderers.filter(w => w.continent === "north" || southOpen);
    }

    function ensureDialog() {
        if (activeDialog) return activeDialog;
        const dlg = document.createElement("dialog");
        dlg.id = "wandererEncounterDialog";
        dlg.className = "mq-dialogue-dialog";
        dlg.setAttribute("aria-label", "Wandering Cultivator");
        document.body.appendChild(dlg);
        activeDialog = dlg;
        return dlg;
    }

    function grantWandererRewards(w) {
        const notes = [];
        const mult = w.continent === "south" ? 2.4 : 1.0;
        const realmIdx = Math.max(0, Number(window.gameData?.realmIndex || 0));
        const stoneBase = Math.round((85 + realmIdx * 140) * mult * rand(0.85, 1.45));
        if (typeof window.gameData !== "undefined" && window.gameData) {
            window.gameData.spiritualStones = (Number(window.gameData.spiritualStones) || 0) + stoneBase;
            notes.push(`${fmtNum(stoneBase)} Spirit Stones`);
        }
        if (Math.random() < 0.65 && typeof window.addMaterial === "function" && Array.isArray(window.MATERIAL_DATA) && window.MATERIAL_DATA.length) {
            const matPool = window.MATERIAL_DATA.filter(m => m && m.id && !m.isBossOnly && (w.continent === "south" || !m.southernOnly));
            const pickedMat = pick(matPool.length ? matPool : window.MATERIAL_DATA);
            if (pickedMat && pickedMat.id) {
                const qty = Math.floor(rand(1, w.continent === "south" ? 4 : 3));
                window.addMaterial(pickedMat.id, qty);
                notes.push(`${qty}x ${pickedMat.name || pickedMat.id}`);
            }
        }
        if (Math.random() < 0.65 && typeof window.addMaterial === "function" && Array.isArray(window.HERB_DATA) && window.HERB_DATA.length) {
            const herbPool = window.HERB_DATA.filter(h => h && h.id && (w.continent === "south" || !h.southernOnly));
            const pickedHerb = pick(herbPool.length ? herbPool : window.HERB_DATA);
            if (pickedHerb && pickedHerb.id) {
                const qty = Math.floor(rand(1, w.continent === "south" ? 4 : 3));
                window.addMaterial(pickedHerb.id, qty);
                notes.push(`${qty}x ${pickedHerb.name || pickedHerb.id}`);
            }
        }
        if (Math.random() < 0.30 && typeof window.addInventoryItem === "function") {
            let pickedEquip = null;
            if (typeof window.rollRandomRelic === "function") {
                const tiers = w.continent === "south"
                    ? ["Uncommon", "Rare", "Epic"]
                    : ["Common", "Uncommon", "Rare"];
                pickedEquip = window.rollRandomRelic({
                    source: "general",
                    tiers,
                    staticChance: 0.35
                });
            }
            if (!pickedEquip && Array.isArray(window.huntItemData) && window.huntItemData.length) {
                const allowed = w.continent === "south"
                    ? ["Uncommon", "Rare", "Epic"]
                    : ["Common", "Uncommon", "Rare"];
                const pool = window.huntItemData.filter(it => it && allowed.includes(it.tier));
                pickedEquip = pick(pool.length ? pool : window.huntItemData);
            }
            if (pickedEquip) {
                const added = window.addInventoryItem(pickedEquip, false);
                if (typeof window.renderInventory === "function") window.renderInventory(true);
                notes.push(`[${pickedEquip.tier || "Relic"}] ${added?.name || pickedEquip.name || "Relic"}`);
            }
        }
        if (typeof window.saveGameData === "function") window.saveGameData();
        if (typeof window.updateUI === "function") window.updateUI();
        return notes;
    }

    function scheduleRespawnAfterDefeat(w) {
        const now = Date.now();
        w.fadingOut = true;
        w.fadeOutAt = now;
        w.busy = false;
        w.bubbleText = "";
        w.bubbleUntil = 0;
        const delay = Math.round(rand(RESPAWN_MIN_MS, RESPAWN_MAX_MS));
        respawnQueue.push({
            continent: w.continent,
            respawnAt: now + delay
        });
        if (typeof domSyncHook === "function") domSyncHook();
    }

    function launchDuel(w) {
        if (!w || w.fadingOut) return;
        const startFn = window.MAIN_QUEST?.startWandererBattle;
        if (typeof startFn !== "function") {
            if (typeof window.showToast === "function") window.showToast("Battle arena unavailable right now.", true);
            return;
        }
        w.busy = true;
        activeEncounterId = w.id;
        const power = computeWandererPower(w.continent);
        const realmName = getRealmBadge(power.difficulty, w.continent);
        const enemy = {
            name: w.name,
            title: `${w.title} (${realmName})`,
            portrait: w.portrait,
            element: w.element,
            maxHp: power.maxHp,
            baseAtk: power.baseAtk,
            defense: power.defense,
            moves: w.moves
        };
        startFn(enemy, w.name, {
            onVictory: (_remHp, turns) => {
                activeEncounterId = null;
                const rewardNotes = grantWandererRewards(w);
                scheduleRespawnAfterDefeat(w);
                const rewardStr = rewardNotes.length ? rewardNotes.join(", ") : "Bragging rights";
                if (typeof window.addStoryEntry === "function") {
                    window.addStoryEntry(`Defeated wandering cultivator ${w.name} (${w.title}) in ${turns} turns. Spoils: ${rewardStr}.`);
                }
                if (typeof window.showToast === "function") {
                    window.showToast(`Defeated ${w.name}! Spoils: ${rewardStr}`);
                }
                showVictoryDialog(w, turns, rewardNotes);
            },
            onDefeat: (turns, enemyName, retreated) => {
                activeEncounterId = null;
                w.busy = false;
                if (typeof window.showToast === "function") {
                    window.showToast(
                        retreated
                            ? `You stepped back from ${enemyName}.`
                            : `${enemyName} defeated you in ${turns} turns. Rest and try again!`,
                        true
                    );
                }
                if (!retreated && typeof window.showBossDefeatModal === "function") {
                    window.showBossDefeatModal({
                        bossName: enemyName,
                        kicker: "WANDERING DUEL : DEFEAT",
                        title: `Outmatched by ${enemyName}`,
                        portraitSrc: w.portrait,
                        lead: `${enemyName} bested you after ${turns} turns and walked off laughing down the road.`,
                        stats: [
                            ["Turns Lasted", `${turns} Turns`],
                            ["Opponent", `${w.name}`],
                            ["Rank", `${w.title}`]
                        ],
                        tip: "Strengthen your foundation, brew pills, or upgrade your gear before challenging stronger wanderers."
                    });
                }
            },
            onCancel: () => {
                activeEncounterId = null;
                w.busy = false;
            }
        });
    }

    let playerTravel = null;

    function getPlayerTravelPos() {
        if (!playerTravel) return null;
        const total = Math.max(0.01, playerTravel.daysTotal);
        const rem = Math.max(0, Math.min(total, playerTravel.daysRemaining));
        const p = Math.max(0, Math.min(1, 1 - rem / total));
        return {
            x: playerTravel.originX + (playerTravel.targetX - playerTravel.originX) * p,
            y: playerTravel.originY + (playerTravel.targetY - playerTravel.originY) * p,
            daysRemaining: playerTravel.daysRemaining,
            pinName: playerTravel.pinName
        };
    }

    function isTravelingTo(wId) {
        return Boolean(playerTravel && playerTravel.wandererId === wId);
    }

    function getTravelDaysRemaining() {
        return playerTravel ? Math.ceil(playerTravel.daysRemaining) : 0;
    }

    function getRealmBadgeForWanderer(w) {
        if (!w) return "Immortal";
        const estPower = computeWandererPower(w.continent);
        return getRealmBadge(estPower.difficulty, w.continent);
    }

    function startTravelToWanderer(wId) {
        const w = wanderers.find(item => item.id === wId);
        if (!w || w.fadingOut) return;
        if (w.continent === "south" && !isSouthUnlocked()) return;

        const pCoords = typeof window.UnifiedWorldMap?.getPlayerCoords === "function"
            ? window.UnifiedWorldMap.getPlayerCoords()
            : { x: 14.5, y: 22.8 };
        const dist = Math.hypot(w.x - pCoords.x, w.y - pCoords.y);

        if (dist <= PROXIMITY_THRESHOLD) {
            openEncounterDialog(w, false);
            return;
        }

        const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
        if (tpNow) {
            const mq = typeof window.MAIN_QUEST?.ensureState === "function" ? window.MAIN_QUEST.ensureState() : null;
            if (mq) {
                mq.playerX = w.x;
                mq.playerY = w.y;
                mq.atQuestPin = false;
            }
            playerTravel = null;
            if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
            if (typeof window.showToast === "function") window.showToast(`Teleported to ${w.name}!`);
            if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
            if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true);
            openEncounterDialog(w, false);
            return;
        }

        const travelDays = Math.max(1, Math.round(dist * 1.5));
        if (window.gameData) {
            window.gameData.travelDestination = null;
            window.gameData.travelDaysRemaining = 0;
        }
        if (typeof window.MAIN_QUEST?.cancelQuestTravel === "function") {
            window.MAIN_QUEST.cancelQuestTravel();
        }

        playerTravel = {
            wandererId: w.id,
            originX: pCoords.x,
            originY: pCoords.y,
            targetX: w.x,
            targetY: w.y,
            daysTotal: travelDays,
            daysRemaining: travelDays,
            pinName: w.name
        };

        if (typeof window.playUiSfx === "function") window.playUiSfx("travel");
        if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(true);
        if (typeof window.showToast === "function") window.showToast(`Traveling to ${w.name} (${travelDays}d)...`);
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true);
    }

    function advanceTravel(gameDaysElapsed) {
        if (!playerTravel) return;
        const w = wanderers.find(item => item.id === playerTravel.wandererId);
        if (!w || w.fadingOut) {
            playerTravel = null;
            if (typeof window.showToast === "function") window.showToast("The cultivator wandered away before you arrived.");
            if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
            return;
        }
        playerTravel.targetX = w.x;
        playerTravel.targetY = w.y;

        const days = Math.max(0, Number(gameDaysElapsed) || 0);
        playerTravel.daysRemaining = Math.max(0, playerTravel.daysRemaining - days);

        if (typeof window.UnifiedWorldMap?.syncPlayer === "function") {
            window.UnifiedWorldMap.syncPlayer();
        }

        if (playerTravel.daysRemaining <= 0) {
            const targetW = w;
            const finalX = targetW.x;
            const finalY = targetW.y;
            playerTravel = null;

            const mq = typeof window.MAIN_QUEST?.ensureState === "function" ? window.MAIN_QUEST.ensureState() : null;
            if (mq) {
                mq.playerX = finalX;
                mq.playerY = finalY;
                mq.atQuestPin = false;
            }
            if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(false);
            if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
            if (typeof window.showToast === "function") window.showToast(`Arrived at ${targetW.name}!`);
            if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
            if (typeof window.UnifiedWorldMap?.centerOnPlayer === "function") window.UnifiedWorldMap.centerOnPlayer(true);

            setTimeout(() => {
                openEncounterDialog(targetW, false);
            }, 180);
        }
    }

    function showVictoryDialog(w, turns, rewardNotes) {
        const dlg = ensureDialog();
        const spoilsHtml = rewardNotes.length
            ? rewardNotes.map(n => `<span class="wc-loot-chip">${esc(n)}</span>`).join(" ")
            : `<span class="wc-loot-chip">Honor & Experience</span>`;
        dlg.innerHTML = `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-vn-shell">
                <div class="mq-vn-topbar">
                    <span class="mq-vn-topbar-title">
                        <span class="mq-vn-type-tag is-conquest">DUEL WON</span>
                        <span>Defeated ${esc(w.name)}</span>
                    </span>
                    <button type="button" class="dialog-close" aria-label="Close dialogue" data-close>×</button>
                </div>
                <div class="mq-vn-stage">
                    <div class="mq-vn-portrait-wrap">
                        <div class="mq-medallion is-lg">
                            <img src="${esc(w.portrait)}" alt="${esc(w.name)}" referrerpolicy="no-referrer">
                        </div>
                        <div class="mq-vn-npc-caption">
                            <strong>${esc(w.name)}</strong>
                            <span>${esc(w.title)}</span>
                        </div>
                    </div>
                    <div class="mq-vn-textbox">
                        <div class="mq-vn-speaker-row">
                            <strong class="mq-vn-speaker">${esc(w.name)}</strong>
                            <span class="mq-vn-role">${esc(w.title)}</span>
                        </div>
                        <p class="mq-vn-line">"Good grief, you hit like a falling mountain! Take what dropped from my pouch. I am retreating to nurse my bruises."</p>
                        <div class="mq-dialogue-rewards">
                            <span>Spoils: ${spoilsHtml}</span>
                        </div>
                        <p class="mq-vn-line is-notice">Won in ${turns} turn${turns === 1 ? "" : "s"}. Another cultivator will wander into this continent shortly.</p>
                        <div class="mq-vn-actions">
                            <div class="mq-vn-btn-group">
                                <button type="button" class="w3-button mq-btn-primary" data-close>Collect Spoils</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        dlg.querySelectorAll("[data-close]").forEach(btn => {
            btn.addEventListener("click", () => dlg.close());
        });
        if (!dlg.open) dlg.showModal();
    }

    function openEncounterDialog(w, isAmbush = false) {
        if (!w || w.fadingOut) return;
        if (w.continent === "south" && !isSouthUnlocked()) return;
        if (isAnyModalOrBusy() && isAmbush) return;
        if (activeEncounterId) return;

        const graph = w.continent === "south" ? SOUTH_GRAPH : NORTH_GRAPH;
        const nearName = graph[w.fromKey]?.name || (w.continent === "south" ? "Southern Road" : "Northern Road");
        const estPower = computeWandererPower(w.continent);
        const realmName = getRealmBadge(estPower.difficulty, w.continent);
        const dlg = ensureDialog();
        const line = isAmbush
            ? pick(AMBUSH_LINES)
            : (w.bubbleText || pick(GREETING_LINES));
        const badge = isAmbush ? "CHALLENGED!" : "WANDERER";
        const acceptLabel = isAmbush ? "Accept Duel" : "Challenge to Duel";
        const declineLabel = isAmbush ? "Decline" : "Walk Away";

        dlg.innerHTML = `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-vn-shell">
                <div class="mq-vn-topbar">
                    <span class="mq-vn-topbar-title">
                        <span class="mq-vn-type-tag is-conquest">${badge}</span>
                        <span>${esc(w.name)} (${esc(realmName)})</span>
                    </span>
                    <button type="button" class="dialog-close" aria-label="Close dialogue" data-decline>×</button>
                </div>
                <div class="mq-vn-stage">
                    <div class="mq-vn-portrait-wrap">
                        <div class="mq-medallion is-lg">
                            <img src="${esc(w.portrait)}" alt="${esc(w.name)}" referrerpolicy="no-referrer">
                        </div>
                        <div class="mq-vn-npc-caption">
                            <strong>${esc(w.name)}</strong>
                            <span>${esc(w.title)}</span>
                        </div>
                    </div>
                    <div class="mq-vn-textbox">
                        <div class="mq-vn-speaker-row">
                            <strong class="mq-vn-speaker">${esc(w.name)}</strong>
                            <span class="mq-vn-role">${esc(w.title)} · Near ${esc(nearName)}</span>
                        </div>
                        <p class="mq-vn-line">"${esc(line)}"</p>
                        <div class="mq-dialogue-rec">
                            <span>Realm: <strong>${esc(realmName)}</strong> · Element: <strong>${esc(w.element.toUpperCase())}</strong></span>
                        </div>
                        <div class="mq-dialogue-rewards">
                            <span>Possible Spoils: Spirit Stones, Crafting Materials, Rare Herbs, or Equipment</span>
                        </div>
                        <div class="mq-vn-actions">
                            <div class="mq-vn-btn-group">
                                <button type="button" class="w3-button mq-btn-secondary" data-decline>${declineLabel}</button>
                                <button type="button" class="w3-button mq-btn-primary" data-accept>${acceptLabel}</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        dlg.querySelectorAll("[data-decline]").forEach(btn => {
            btn.addEventListener("click", () => {
                dlg.close();
                if (isAmbush && typeof window.showToast === "function") {
                    window.showToast(`${w.name} clicks their tongue and keeps walking.`);
                }
            });
        });
        dlg.querySelector("[data-accept]")?.addEventListener("click", () => {
            dlg.close();
            if (typeof window.UnifiedWorldMap?.flyToCoords === "function") {
                window.UnifiedWorldMap.flyToCoords(w.x, w.y);
            }
            launchDuel(w);
        });
        if (!dlg.open) dlg.showModal();
    }

    function handleClick(id) {
        const w = wanderers.find(item => item.id === id);
        if (!w || w.fadingOut) return;
        if (w.continent === "south" && !isSouthUnlocked()) return;

        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");

        const pCoords = typeof window.UnifiedWorldMap?.getPlayerCoords === "function"
            ? window.UnifiedWorldMap.getPlayerCoords()
            : null;
        const dist = pCoords ? Math.hypot(w.x - pCoords.x, w.y - pCoords.y) : 999;

        if (typeof window.UnifiedWorldMap?.flyToCoords === "function") {
            window.UnifiedWorldMap.flyToCoords(w.x, w.y, 1.35);
        }

        if (dist <= PROXIMITY_THRESHOLD) {
            openEncounterDialog(w, false);
        } else {
            startTravelToWanderer(w.id);
        }
    }

    function startLoop() {
        ensureInitialPopulation();
        if (rafHandle) return;
        lastRafMs = 0;
        if (typeof requestAnimationFrame === "function") {
            rafHandle = requestAnimationFrame(tickWanderers);
        }
    }

    window.WANDERING_CULTIVATORS = {
        COUNT_PER_CONTINENT,
        PROXIMITY_THRESHOLD,
        ensureInitialPopulation,
        getVisibleWanderers,
        getRawWanderers: () => wanderers,
        getAllWanderers: () => wanderers.slice(),
        handleClick,
        openEncounterDialog,
        startTravelToWanderer,
        advanceTravel,
        getPlayerTravelPos,
        isTravelingTo,
        getTravelDaysRemaining,
        getRealmBadgeForWanderer,
        setDomSyncHook: (fn) => { domSyncHook = typeof fn === "function" ? fn : null; },
        isSouthUnlocked,
        getRespawnQueueSize: () => respawnQueue.length,
        getCounts: () => ({
            north: wanderers.filter(w => w.continent === "north" && !w.fadingOut).length,
            south: wanderers.filter(w => w.continent === "south" && !w.fadingOut).length,
            respawning: respawnQueue.length
        }),
        startLoop
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startLoop);
    } else {
        startLoop();
    }
})();
