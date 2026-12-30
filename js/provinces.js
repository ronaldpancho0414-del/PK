/* Fixed Mortal Realm Map with 7 biome-aligned villages, animated traveling cultivator marker,
   6 monsters per village with fixed 4-drop breakdowns (2 equipment + 2 materials),
   6 villagers per village, horizontal req display, and right-side Req popover. Zero em-dashes. */
(function () {
    "use strict";

    // 5 core progression cities + 2 distinct side villages = 7 total
    // Coordinates aligned to assets/maps/mortal-realm-map.webp
    const PROVINCE_META = [
        {
            id: "mortal-village",
            name: "Mortal Village",
            icon: "assets/provinces/berwick.webp",
            x: 24, y: 27,
            core: true,
            region: "West Hearthlands",
            established: "Year 312",
            leader: "Elder Zhou",
            climate: "Mild Plains",
            travelDays: 3,
            enemies: ["Duskfang Hare", "Cinderstep Fox", "Lantern Beetle", "Ironback Boar", "Meadow Viper", "Whispering Crow"],
            historyParagraphs: [
                "Nestled quietly within the rolling green expanses of the West Hearthlands, Mortal Village serves as the peaceful threshold where every aspiring cultivator takes their very first steps toward enlightenment. Low clay rooftops and sturdy timber frames line dusty merchant lanes scented with drying medicinal herbs and charcoal smoke from the village smithy.",
                "Elder Zhou and local elders maintain an orderly community watch, guiding young mortals through basic breathing exercises and teaching them how to harvest wild meadow grasses and tender forest shoots. Lanterns glow softly every evening along the main track, welcoming weary wanderers who seek shelter before braving the untamed wilderness beyond the palisade.",
                "Though humble in appearance, the settlement rests atop a gentle convergence of fertile earth veins that nurture steady physical vitality. Cultivators often spend their formative years here gathering foundational spirit stones, trading surplus pelts with traveling merchants, and preparing their meridians for the arduous journey ahead."
            ],
            villagers: [
                { name: "Elder Zhou", role: "Village Chief", greeting: "Welcome back, traveler. Rest by the lanterns before stepping out into the wild plains.", reply: "Every grand immortal began by protecting humble lanes like these. Keep your foundation steady before chasing high peaks." },
                { name: "Blacksmith Wu", role: "Armorer", greeting: "Bring sturdy tusks and hides when you hunt. Strong beast parts fetch fair coin at any stall.", reply: "Ironback Boars near the south meadow carry the thickest plating for novice armor." },
                { name: "Herbalist Su", role: "Lantern Apothecary", greeting: "Fresh meadow viper glands soothe bruised meridians when prepared properly.", reply: "Stop by the tall grass east of the mill if you want quiet foraging before dusk." },
                { name: "Baker Ming", role: "Tea & Buns Stall", greeting: "Warm sesame buns keep your spirit steady for long hours of Qi Gathering.", reply: "Lantern Beetles love crawling near our warm chimney stones after nightfall." },
                { name: "Scout Fen", role: "Gate Watchman", greeting: "Road patrols are calm today, though Whispering Crows keep circling the outer fence.", reply: "Check the Requirements button whenever a farther village remains sealed to you." },
                { name: "Peddler Qiao", role: "Traveling Merchant", greeting: "Pelts, shells, tusks, quills. Every beast drop finds a buyer somewhere in the seven lands.", reply: "Sell excess duplicates or stack your materials indefinitely until sect commissions call for them." },
            ],
        },
        {
            id: "jadewood-forest",
            name: "Jadewood Forest",
            icon: "assets/provinces/crimsonforest.webp",
            x: 49, y: 22,
            core: true,
            region: "Northern Timber",
            established: "Year 408",
            leader: "Warden Lin",
            climate: "Dense Woods",
            travelDays: 5,
            enemies: ["Mossback Elk", "Hollowbark Wolf", "Stormhorn Stag", "Mistwing Moth", "Verdant Coil Serpent", "Jade Marsh Serpent"],
            historyParagraphs: [
                "Towering ancient pines and giant emerald ferns blanket the misty slopes of Northern Timber, casting cool jade shadows over winding game trails and moss-covered stone markers. Spirit sap weeps slowly from thick bark crevices, filling the damp air with a crisp resinous fragrance that nourishes wood-path practitioners.",
                "Hunters and herbalists tread carefully beneath the emerald canopy, tracking swift mossback elks, stealthy hollowbark wolves, and iridescent mistwing moths that dart between low branches. Warden Lin and the ranger guard maintain several safe watch stations along the ridge to protect foragers from sudden predatory ambushes.",
                "Deep within the secluded gulleys and fern-choked hollows, rare serpent scales and spirit herbs draw ambitious wanderers seeking advanced refinement materials. The serene stillness of the woodland encourages deep meditation, allowing cultivators to attune their senses to the subtle pulse of natural growth."
            ],
            villagers: [
                { name: "Warden Lin", role: "Ranger Captain", greeting: "Stay on the lantern markers after dusk. Eyes watch between the old pines.", reply: "Verdant serpents shed bright scales near the damp gullies right after rainfall." },
                { name: "Herbalist Mei", role: "Forager", greeting: "Need drying racks for your beast pelts or green fangs? The forest gives generously to patient hands.", reply: "Mistwing Moth dust calms restless thoughts during late-night breakthroughs." },
                { name: "Woodcutter Bo", role: "Timber Guard", greeting: "Watch your axe swing around Hollowbark Wolves. Their hide hides real wood qi.", reply: "Mossback Elks never stray far from the clear mossy springs to the north." },
                { name: "Tracker Lan", role: "Trail Guide", greeting: "Storm clouds roll quickly above the canopy. Listen for crackling antlers.", reply: "Stormhorn Stags gather on high knolls whenever summer thunder echoes overhead." },
                { name: "Scribe Yan", role: "Shrine Keeper", greeting: "Ancient hunters left carved notches across every cedar to mark safe clearings.", reply: "Respect the deep marshes and always carry extra recovery time in mind." },
                { name: "Weaver Qiu", role: "Cloak Maker", greeting: "Jade Marsh Scales overlap like smooth leaves. Best rain cloaks in the realm.", reply: "Drop by any sect hall once you stockpile rare wood-path materials." },
            ],
        },
        {
            id: "frostpeak",
            name: "Frostpeak Outpost",
            icon: "assets/provinces/frostpeak.webp",
            x: 74, y: 19,
            core: false,
            region: "Far North",
            established: "Year 715",
            leader: "Prior Kang",
            climate: "Glacial Ridge",
            travelDays: 6,
            unlockRealm: 1,
            unlockStage: 1,
            enemies: ["Glacier Wolf", "Rimewing Owl", "Icicle Golem", "Permafrost Stag", "Frostveil Spider", "Snowcrest Yeti"],
            historyParagraphs: [
                "Perched high upon treacherous glacial ridges where freezing gales howl year-round, Frostpeak Outpost stands as an unyielding fortress of gray stone against the bitter northern void. Massive icicles hang from jagged cliff edges while swirling snow squalls obscure the narrow stone stairways leading up to hidden mountain shrines.",
                "Prior Kang and hardy ice monks lead the outpost inhabitants through rigorous endurance trials, steeling their physical constitutions against biting frost and relentless blizzards. Hardy traders and ridge trackers brave the freezing slopes to harvest glacier wolf pelts and rare icicle cores from deep cavern recesses.",
                "Cultivators who venture into these frozen heights must possess formidable vitality and unshakable willpower to endure the biting cold. Those who master the glacial aura discover profound clarity and resilience, transforming bitter gales into a catalyst for inner breakthrough."
            ],
            villagers: [
                { name: "Prior Kang", role: "Ice Monk", greeting: "Warm tea awaits inside, though the northern wind rarely rests along these cliffs.", reply: "Yeti hides keep every watchman alive through winter. Never underestimate the chill above the timberline." },
                { name: "Scout Nuo", role: "Ridge Tracker", greeting: "Webs glisten like glass across the eastern pass. Watch your footing.", reply: "Frostveil silk stays cold even beneath summer noon sun." },
                { name: "Furrier Han", role: "Winter Tailor", greeting: "Glacier Wolf pelts turn away biting sleet better than plain woolen cloaks.", reply: "Double-stitch your collar before climbing toward the Permafrost Stags." },
                { name: "Mason Pei", role: "Gate Keeper", greeting: "We chip fallen Icicle Golem cores into clear lantern prisms for the watchtower.", reply: "Clear ice refracts storm warnings across half the northern ridge." },
                { name: "Observer Wen", role: "Owl Handler", greeting: "Rimewing Owls glide without a single whisper in thick snow fog.", reply: "Never let silence fool you into lowering your guard on high ledges." },
                { name: "Novice Ru", role: "Brazier Tender", greeting: "Keep one hand close to the hearth before stepping back out onto the cliff stairs.", reply: "Northern cultivators steel their vitality against frost before challenging upper peaks." },
            ],
        },
        {
            id: "emberlands",
            name: "Emberlands",
            icon: "assets/provinces/emberlands.webp",
            x: 22, y: 69,
            core: false,
            region: "Far West",
            established: "Year 740",
            leader: "Smith Huan",
            climate: "Volcanic Desert",
            travelDays: 5,
            unlockRealm: 0,
            unlockStage: 5,
            enemies: ["Cinderstep Fox", "Ashdune Scorpion", "Molten Hound", "Emberfeather Hawk", "Obsidian Golem", "Crimson Cliff Drake"],
            historyParagraphs: [
                "A vast and scorching volcanic caldera defined by undulating golden sand dunes, jagged basalt pillars, and glowing thermal fissures that vent acrid sulfur into the copper sky. Wandering smiths and furnace masters gather here to stoke open kilns fueled by intense subterranean heat that tempers legendary blades.",
                "Cinderstep foxes and armored ashdune scorpions skitter swiftly across the burning dunes, while molten hounds patrol the sulfur-rich perimeter at dawn and dusk. Smith Huan and local caldera wardens maintain rigorous water rations and heat-resistant shelters to protect travelers from the blistering desert sun.",
                "The brutal thermal environment tests the absolute limits of a cultivator's fire resistance and inner stamina. Surviving the searing heat of the Emberlands grants practitioners unmatched physical strength and raw elemental vigor essential for upper realm mastery."
            ],
            villagers: [
                { name: "Smith Huan", role: "Furnace Master", greeting: "Heat keeps weak travelers away and turns strong bones into bronze.", reply: "Obsidian Cores line our best crucible walls against roaring lava drafts." },
                { name: "Ash Keeper Lu", role: "Caldera Watch", greeting: "Mind the glowing fissures whenever smoke turns dark amber.", reply: "Crimson Cliff Drakes only glide low when storms push them off the ridge." },
                { name: "Caravaner Di", role: "Dune Guide", greeting: "Keep your boots sealed tight across the dunes. Ashdune Scorpions hide beneath cool shadows.", reply: "Follow the basalt marker stones if blowing sand swallows the wagon track." },
                { name: "Fletcher Rao", role: "Arrow Maker", greeting: "Emberhawk Plumes fly straight through dry desert crosswinds.", reply: "Keep feathers wrapped in oilcloth so they do not dry brittle." },
                { name: "Kennelmaster Jin", role: "Hound Spotter", greeting: "Molten Hounds hunt near sulfur vents at dawn. Never let them flank you.", reply: "Their glowing fangs fetch strong prices from northern furnace halls." },
                { name: "Water-Bearer An", role: "Oasis Steward", greeting: "Drink slowly at the cistern. Rushing drains more energy under this sun.", reply: "Even veteran cultivators pause beneath shade cloth between desert hunts." },
            ],
        },
        {
            id: "azure-river-city",
            name: "Azure River City",
            icon: "assets/provinces/port-bayside.webp",
            x: 70, y: 45,
            core: true,
            region: "Eastern Delta",
            established: "Year 520",
            leader: "Magistrate Shen",
            climate: "River Port",
            travelDays: 6,
            enemies: ["Rivermist Fox", "Tideclaw Crab", "Spirit-current Turtle", "Crimson Cliff Drake", "Riverbank Wyvern", "Azure Drake"],
            historyParagraphs: [
                "Sprawling across broad wooden piers and stone quays anchored above crossing spirit veins in the Eastern Delta, Azure River City is a bustling aquatic metropolis alive with the constant chatter of merchants and sailors. Painted barges laden with delta tea, river pearls, and glistening drake scales navigate the shimmering emerald waterways.",
                "Magistrate Shen and port guards maintain strict maritime order along the busy wharves, ensuring safe passage for trading vessels arriving from distant mountain ranges. Dockhands and shipwrights mend sturdy sails and reinforce wooden bulkheads against seasonal flood tides that sweep down from the high northern plateaus.",
                "The vibrant river port serves as a vital trade hub where cultivators acquire precious aquatic treasures and rare spirit materials. Listening to the gentle lapping of river waves beneath starlit night skies offers a tranquil respite before embarking on arduous journeys toward central highlands."
            ],
            villagers: [
                { name: "Magistrate Shen", role: "Port Governor", greeting: "Boats leave with every tide. Keep your goods tied tight and your spirit calm.", reply: "Cultivators bound for Cloudveil Summit often stop here to gather pearls and turtle plates first." },
                { name: "Captain Tao", role: "Barge Master", greeting: "Smooth current today. Good weather for tracking rivermist foxes along the reeds.", reply: "Spirit Turtle plates hold up even against drake fire." },
                { name: "Dockhand Gu", role: "Pier Foreman", greeting: "Watch your ankles near the low stone wall. Tideclaw Crabs pinch straight through leather.", reply: "Their slate shells strengthen river poles against rushing spring floods." },
                { name: "Shipwright Lian", role: "Sail Maker", greeting: "Riverbank Wyvern fins make swift, waterproof sails for open bay crossings.", reply: "Azure Drakes nest above the outer reef whenever fog blankets the harbor." },
                { name: "Broker Song", role: "Pearl Appraiser", greeting: "Hold a Rivermist Pearl beneath lantern light to check its inner swirl.", reply: "Clean water drops always earn steady coin on the eastern docks." },
                { name: "Tea Lady Yin", role: "Harbor Teahouse", greeting: "Sit by the water rail and listen to the gulls before your next voyage.", reply: "Steady pacing carries travelers farther than frantic leaps." },
            ],
        },
        {
            id: "cloudveil-summit",
            name: "Cloudveil Summit",
            icon: "assets/provinces/xinsummit.webp",
            x: 50, y: 68,
            core: true,
            region: "Central Highlands",
            established: "Year 610",
            leader: "Keeper Bai",
            climate: "Snowy Ridge",
            travelDays: 7,
            enemies: ["Cloudpiercer Eagle", "Galehorn Ram", "Frostveil Spider", "Snowcrest Yeti", "Skyveil Crane", "Thunder Roc"],
            historyParagraphs: [
                "Towering majestically high above shifting sea mists, Cloudveil Summit pierces the upper sky with twin golden qi streams that coil gracefully around terraced stone courtyards and ancient meditation pavilions. Freezing mountain winds carry the resonant chime of bronze bells across steep valleys and cloud-swept precipices.",
                "Keeper Bai and devoted shrine stewards welcome weary pilgrims who climb the thousands of hand-carved stone steps to test their resolve against fierce gale winds and rare sky beasts. Cloudpiercer eagles and majestic skyveil cranes soar effortlessly above the highest ridges, symbolizing supreme freedom and spiritual ascension.",
                "Cultivators who reach the summit experience an extraordinary surge of ambient qi purity that accelerates breakthrough progress. The rarefied air clears all earthly distractions, inspiring profound epiphanies and cementing an unbreakable connection to the higher heavens."
            ],
            villagers: [
                { name: "Keeper Bai", role: "Shrine Steward", greeting: "Thin air clears cluttered thoughts. Catch your breath beside the courtyard brazier.", reply: "Frostveil silk and roc feathers are prized across all eight great sects." },
                { name: "Guide Chen", role: "Peak Scout", greeting: "Watch for sudden gale gusts near the upper stone stair.", reply: "Cloudpiercer Eagles nest just east of the twin shrine beacons." },
                { name: "Bellringer He", role: "Beacon Watch", greeting: "We blow Galehorn Spirals whenever thick mist rolls across the cliff bridges.", reply: "The curved ridges carry a clear call across three steep valleys." },
                { name: "Painter Xu", role: "Cloud Artist", greeting: "Skyveil Crane plumes hold spirit ink smoother than any mortal brush.", reply: "Stand still at sunrise and you can watch golden clouds part around the summit." },
                { name: "Disciple Tang", role: "Courier", greeting: "Thunder Rocs gather above storm clouds long before thunder strikes below.", reply: "Build steady vitality before challenging the apex birds of this peak." },
                { name: "Mason Wei", role: "Stair Keeper", greeting: "Every stone step up this ridge was hauled by hand over two hundred winters.", reply: "Patience turns steep mountains into flat paths beneath your sandals." },
            ],
        },
        {
            id: "heavenly-capital",
            name: "Heavenly Capital",
            icon: "assets/provinces/heavenlypalace.webp",
            x: 79, y: 74,
            core: true,
            region: "Upper Domain",
            established: "Year 180",
            leader: "Chancellor Yu",
            climate: "Imperial Clouds",
            travelDays: 8,
            enemies: ["Sunflare Phoenix", "Jade Cloud Dragon", "Abyssal Kirin", "Celestial Lion", "Astral Sentinel", "World-Eater Wyrm"],
            historyParagraphs: [
                "Gilded ceramic tile roofs and towering white marble gateways rise majestically out of rolling banks of white clouds, forming the legendary heart of the upper mortal domain. Grand imperial archives, celestial decree halls, and magnificent pavilion gardens reflect centuries of supreme imperial glory and immortal heritage.",
                "Chancellor Yu and elite golden guard captains patrol the sprawling courtyards, maintaining absolute dignity and order among visiting cultivators and sect emissaries. Rare celestial beasts such as sunflare phoenixes and jade cloud dragons watch over sacred star terraces from high heavenly perches.",
                "The capital represents the absolute pinnacle of mortal cultivation achievement, housing the most prestigious merit exchanges and profound secret records in the realm. Striving within these sacred golden halls rewards dedicated cultivators with supreme honor and legendary power."
            ],
            villagers: [
                { name: "Chancellor Yu", role: "Court Scribe", greeting: "The imperial court records every rising name that passes beneath these gates.", reply: "Rare upper-realm materials fetch handsome coin at the capital exchange." },
                { name: "Quartermaster Jin", role: "Armory Clerk", greeting: "Even emperors keep steady stocks of Spirit Stones and beast cores.", reply: "Join a great sect if you seek Merit commissions and lasting passive blessings." },
                { name: "Archivist Mo", role: "Celestial Records", greeting: "Astral Sentinels still pace the upper star terraces as they did centuries ago.", reply: "Scholars trace faint constellations etched across every fallen core." },
                { name: "Guard Captain Zhao", role: "Golden Gate", greeting: "Celestial Lions stand silent by dawn and scatter restless spirits with one roar.", reply: "Only disciplined cultivators walk past the outer marble courtyard unshaken." },
                { name: "Artisan Qin", role: "Royal Weaver", greeting: "Jade Cloud Dragon scales lend soft emerald sheen to ceremonial pauldrons.", reply: "True craftsmanship honors the harmony between strength and calm." },
                { name: "Astrologer Ling", role: "Cloud Terrace", greeting: "The World-Eater Wyrm only crosses the upper horizon once in a long age.", reply: "Keep watching the quiet heavens while strengthening every realm foundation." },
            ],
        },
    ];

    let selectedProvinceId = "mortal-village";
    let activeProvinceTab = "history";
    let provincePanelOpen = false;
    let activeVillagerIdx = -1; // -1 = vertical contact list, >=0 = messenger dialogue view
    let activeVillagerReply = "";
    let tempTravelAnim = null;

    function getProvinceMeta(id) {
        return PROVINCE_META.find(p => p.id === id) || PROVINCE_META[0];
    }

    function getSideProvinceRequirements(prov) {
        if (!prov || prov.core) return [];
        const reqs = [];
        if (Number.isFinite(prov.unlockRealm)) {
            const reqRealm = prov.unlockRealm;
            const reqStage = prov.unlockStage || 1;
            const met = (gameData.realmIndex > reqRealm)
                || (gameData.realmIndex === reqRealm && gameData.stage >= reqStage);
            const rName = typeof realmData !== "undefined" && realmData[reqRealm] ? realmData[reqRealm].name : `Realm ${reqRealm + 1}`;
            reqs.push({ label: `${rName} Stage ${reqStage}`, met });
        }
        return reqs;
    }

    function isProvinceUnlocked(prov) {
        if (!prov) return false;
        if (prov.core && typeof getCity === "function" && typeof isCityUnlocked === "function") {
            const city = getCity(prov.id);
            return city ? isCityUnlocked(city) : true;
        }
        const reqs = getSideProvinceRequirements(prov);
        return reqs.every(r => r.met);
    }

    function getProvinceRequirements(prov) {
        if (!prov) return [];
        if (prov.core && typeof getCity === "function" && typeof getCityUnlockRequirements === "function") {
            const city = getCity(prov.id);
            return city ? getCityUnlockRequirements(city) : [];
        }
        return getSideProvinceRequirements(prov);
    }

    function getCurrentLocationProvince() {
        const curProv = gameData.currentProvinceId ? PROVINCE_META.find(p => p.id === gameData.currentProvinceId) : null;
        if (curProv && !curProv.core) return curProv;
        return getProvinceMeta(gameData.currentCity || "mortal-village");
    }

    function isCurrentProvince(prov) {
        if (!prov) return false;
        if (gameData.travelDestination) return false;
        if (prov.core) {
            return gameData.currentCity === prov.id && (!gameData.currentProvinceId || gameData.currentProvinceId === prov.id || PROVINCE_META.find(p => p.id === gameData.currentProvinceId)?.core);
        }
        return gameData.currentProvinceId === prov.id;
    }

    function getPlayerMapCoords() {
        if (tempTravelAnim && tempTravelAnim.from && tempTravelAnim.to) {
            return {
                x: tempTravelAnim.x,
                y: tempTravelAnim.y,
                traveling: true,
                from: tempTravelAnim.from,
                to: tempTravelAnim.to,
                progress: tempTravelAnim.progress,
            };
        }
        const origin = getCurrentLocationProvince();
        if (gameData.travelDestination && (gameData.travelDaysTotal || 0) > 0) {
            const dest = getProvinceMeta(gameData.travelDestination);
            const total = Math.max(0.01, gameData.travelDaysTotal || 1);
            const rem = Math.max(0, Math.min(total, gameData.travelDaysRemaining || 0));
            const t = Math.max(0, Math.min(1, 1 - rem / total));
            return {
                x: origin.x + (dest.x - origin.x) * t,
                y: origin.y + (dest.y - origin.y) * t,
                traveling: true,
                from: origin,
                to: dest,
                progress: t,
            };
        }
        return { x: origin.x, y: origin.y, traveling: false, from: origin, to: null, progress: 0 };
    }

    function playMapTravelAnimation(fromProv, toProv) {
        if (!fromProv || !toProv) return;
        const start = performance.now();
        const dur = 1200;
        const step = now => {
            const t = Math.min(1, (now - start) / dur);
            tempTravelAnim = {
                from: fromProv,
                to: toProv,
                x: fromProv.x + (toProv.x - fromProv.x) * t,
                y: fromProv.y + (toProv.y - fromProv.y) * t,
                progress: t,
            };
            updateMapTravelAvatar();
            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                tempTravelAnim = null;
                updateMapTravelAvatar();
            }
        };
        requestAnimationFrame(step);
    }

    function updateMapTravelAvatar() {
        const layer = document.getElementById("mortalProvincePins");
        if (!layer) return;
        const pos = getPlayerMapCoords();

        let routeSvg = document.getElementById("mortalTravelRouteSvg");
        if (pos.traveling && pos.from && pos.to) {
            if (!routeSvg) {
                routeSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                routeSvg.id = "mortalTravelRouteSvg";
                routeSvg.setAttribute("viewBox", "0 0 100 100");
                routeSvg.setAttribute("preserveAspectRatio", "none");
                routeSvg.setAttribute("class", "mortal-travel-route-svg");
                layer.appendChild(routeSvg);
            }
            routeSvg.innerHTML = `<line x1="${pos.from.x}" y1="${pos.from.y}" x2="${pos.to.x}" y2="${pos.to.y}" class="mortal-travel-route-line" />`;
        } else if (routeSvg) {
            routeSvg.remove();
        }

        let marker = document.getElementById("mortalPlayerMarker");
        if (!marker) {
            marker = document.createElement("div");
            marker.id = "mortalPlayerMarker";
            marker.className = "mortal-player-marker";
            marker.setAttribute("aria-label", "Your cultivator location");
            marker.innerHTML = `<span class="mortal-player-token"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" fill="#102920" stroke="#75f5b0" stroke-width="2.4"/><circle cx="18" cy="13" r="5.5" fill="#f7e4c6"/><path d="M12 11 C13 6 23 6 24 11 C21 9 15 9 12 11Z" fill="#20292b"/><circle cx="18" cy="6.2" r="2.1" fill="#e8c87b"/><path d="M8.5 29 C10 21 26 21 27.5 29Z" fill="#2a9c6d" stroke="#d8ffea" stroke-width="1.2"/></svg></span><span class="mortal-player-tag">You</span>`;
            layer.appendChild(marker);
        }
        marker.style.left = `${pos.x}%`;
        marker.style.top = `${pos.y}%`;
        marker.classList.toggle("is-traveling", pos.traveling);
    }

    function renderProvincePins() {
        const container = document.getElementById("mortalProvincePins");
        if (!container) return;
        container.replaceChildren();

        PROVINCE_META.forEach(prov => {
            const unlocked = isProvinceUnlocked(prov);
            const isCurrent = isCurrentProvince(prov);
            const isSelected = selectedProvinceId === prov.id;
            const isTraveling = gameData.travelDestination === prov.id;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `province-map-node${unlocked ? "" : " is-locked"}${isCurrent ? " is-current" : ""}${isSelected ? " is-selected" : ""}${isTraveling ? " is-traveling" : ""}`;
            btn.style.left = `${prov.x}%`;
            btn.style.top = `${prov.y}%`;
            btn.setAttribute("aria-label", `${prov.name}${unlocked ? "" : " (Locked)"}`);
            btn.onclick = () => {
                selectedProvinceId = prov.id;
                if (prov.core && typeof selectedWorldCityId !== "undefined") {
                    selectedWorldCityId = prov.id;
                }
                if (typeof updateTravelReadout === "function") updateTravelReadout();
                openProvincePanel(prov.id, "history");
            };

            const thumb = document.createElement("span");
            thumb.className = "province-node-thumb";
            const img = document.createElement("img");
            img.src = prov.icon;
            img.alt = "";
            img.loading = "eager";
            thumb.appendChild(img);

            const label = document.createElement("span");
            label.className = "province-node-name";
            label.textContent = prov.name;

            btn.append(thumb, label);
            if (isTraveling) {
                const tr = document.createElement("span");
                tr.className = "province-node-here";
                tr.textContent = "Going";
                btn.appendChild(tr);
            } else if (!unlocked) {
                const lock = document.createElement("span");
                lock.className = "province-node-lock";
                lock.textContent = "Locked";
                btn.appendChild(lock);
            } else if (isCurrent) {
                const here = document.createElement("span");
                here.className = "province-node-here";
                here.textContent = "Here";
                btn.appendChild(here);
            }
            container.appendChild(btn);
        });

        updateMapTravelAvatar();
    }

    function openProvincePanel(provId, tab = "history") {
        selectedProvinceId = PROVINCE_META.some(p => p.id === provId) ? provId : "mortal-village";
        const prov = getProvinceMeta(selectedProvinceId);
        const hasApo = typeof window.hasVillageApothecary === "function" && window.hasVillageApothecary(prov.id);
        const hasBroker = typeof window.hasVillageBroker === "function" && window.hasVillageBroker(prov.id);
        const hasShrine = typeof window.hasVillageShrine === "function" && window.hasVillageShrine(prov.id);
        const allowedTabs = ["history", "hunt", "activities", "villagers", "blacksmith"];
        if (hasApo) allowedTabs.push("apothecary");
        if (hasBroker) allowedTabs.push("broker");
        if (hasShrine) allowedTabs.push("shrine");
        activeProvinceTab = allowedTabs.includes(tab) ? tab : "history";
        activeVillagerIdx = -1;
        activeVillagerReply = "";
        provincePanelOpen = true;
        if (prov.core && typeof selectedWorldCityId !== "undefined") {
            selectedWorldCityId = prov.id;
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        if (typeof updateTravelReadout === "function") updateTravelReadout();
        if (typeof window.preloadEncounterPool === "function") {
            window.preloadEncounterPool("realm-events");
            if (prov.id === "heavenly-capital") {
                window.preloadEncounterPool("boss-patriarch");
            }
        }
        if (hasBroker && typeof window.preloadBrokerSprites === "function") {
            window.preloadBrokerSprites();
        }
        renderProvincePins();
        renderProvincePanel();
    }

    function syncWorldMapOverlayFlag() {
        const provOv = document.getElementById("provinceDetailOverlay");
        const sectOv = document.getElementById("sectDetailOverlay");
        const mapEl = document.getElementById("cityRoute") || provOv?.closest(".world-map") || sectOv?.closest(".world-map");
        if (!mapEl) return;
        const provVisible = Boolean(provOv && !provOv.classList.contains("hidden"));
        const sectVisible = Boolean(sectOv && !sectOv.classList.contains("hidden"));
        mapEl.classList.toggle("has-detail-overlay", provVisible || sectVisible);
    }

    function closeProvincePanel() {
        provincePanelOpen = false;
        activeVillagerIdx = -1;
        const ov = document.getElementById("provinceDetailOverlay");
        if (ov) ov.classList.add("hidden");
        syncWorldMapOverlayFlag();
        const mInfo = document.getElementById("huntMonsterInfoDialog");
        if (mInfo?.open) mInfo.close();
        renderProvincePins();
    }

    function switchProvinceTab(tab) {
        const prov = getProvinceMeta(selectedProvinceId);
        const hasApo = typeof window.hasVillageApothecary === "function" && window.hasVillageApothecary(prov.id);
        const hasBroker = typeof window.hasVillageBroker === "function" && window.hasVillageBroker(prov.id);
        const hasShrine = typeof window.hasVillageShrine === "function" && window.hasVillageShrine(prov.id);
        const allowedTabs = ["history", "hunt", "activities", "villagers", "blacksmith"];
        if (hasApo) allowedTabs.push("apothecary");
        if (hasBroker) allowedTabs.push("broker");
        if (hasShrine) allowedTabs.push("shrine");
        if (!allowedTabs.includes(tab)) return;
        if (tab === "apothecary" && !hasApo) return;
        if (tab === "broker" && !hasBroker) return;
        if (tab === "shrine" && !hasShrine) return;
        activeProvinceTab = tab;
        activeVillagerIdx = -1;
        activeVillagerReply = "";
        const mInfo = document.getElementById("huntMonsterInfoDialog");
        if (mInfo?.open) mInfo.close();
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        renderProvincePanel();
    }

    function buildReqListItem(req) {
        const li = document.createElement("li");
        li.className = req.met ? "req-met" : "req-unmet";
        const status = document.createElement("span");
        status.className = "city-req-status";
        status.textContent = req.met ? "✓" : "✕";
        status.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.className = "city-req-text";
        label.textContent = req.label;
        li.append(status, label);
        return li;
    }

    function showProvinceReqDialog(buttonEl, prov) {
        const reqs = getProvinceRequirements(prov);
        const dialog = document.getElementById("cityReqDialog");
        const title = document.getElementById("cityReqDialogTitle");
        const list = document.getElementById("cityReqList");
        if (!dialog || !list) {
            const msg = reqs.length
                ? reqs.map(r => `${r.met ? "[Done]" : "[Need]"} ${r.label}`).join(" · ")
                : "No special requirements.";
            if (typeof showToast === "function") showToast(`${prov.name}: ${msg}`);
            return;
        }
        if (title) title.textContent = `${prov.name} Requirements`;
        list.replaceChildren();
        if (!reqs.length) {
            list.appendChild(buildReqListItem({ met: true, label: "Open to all cultivators." }));
        } else {
            reqs.forEach(r => list.appendChild(buildReqListItem(r)));
        }
        if (typeof toggleAnchoredInfo === "function" && buttonEl) {
            // Open toward the right inside the village panel area instead of over the left stats sidebar
            toggleAnchoredInfo(buttonEl, dialog, "right");
        } else if (!dialog.open) {
            dialog.show();
        }
    }

    function getProvinceTravelDays(prov) {
        const origin = getCurrentLocationProvince();
        const dist = Math.hypot((prov.x || 50) - (origin.x || 50), (prov.y || 50) - (origin.y || 50));
        const norm = Math.max(0, Math.min(1, dist / 85));
        const rawDays = Math.round(120 + norm * 500);
        return Math.max(120, Math.min(620, rawDays));
    }

    function travelToProvince(prov) {
        if (!isProvinceUnlocked(prov)) {
            if (typeof showToast === "function") showToast(`Requirements not yet met for ${prov.name}. Check Travel Status inside History.`, true);
            return;
        }
        if (isCurrentProvince(prov)) {
            if (typeof showToast === "function") showToast(`Already at ${prov.name}.`);
            return;
        }
        const fromProv = getCurrentLocationProvince();
        const travelDays = getProvinceTravelDays(prov);
        // Consume travel days immediately on Mortal Age
        gameData.days = (gameData.days || 0) + travelDays;
        gameData.lifetimeDays = (gameData.lifetimeDays || 0) + travelDays;
        gameData.selectedEnemy = null;
        gameData.travelDestination = null;
        gameData.travelDaysRemaining = 0;
        gameData.travelDaysTotal = 0;
        if (prov.core) {
            gameData.currentCity = prov.id;
            gameData.currentProvinceId = prov.id;
            if (typeof selectedWorldCityId !== "undefined") selectedWorldCityId = prov.id;
        } else {
            gameData.currentProvinceId = prov.id;
        }
        if (typeof enforceRegionalTaskConstraints === "function") enforceRegionalTaskConstraints(true);
        if (typeof resolveTravelEncounter === "function") resolveTravelEncounter(prov);
        if (typeof window.recordQuestProgress === "function") window.recordQuestProgress("days", travelDays);
        if (typeof window.advanceHerbExpedition === "function") window.advanceHerbExpedition(travelDays);
        if (typeof window.advanceApothecaryBrew === "function") window.advanceApothecaryBrew(travelDays);
        if (typeof window.playUiSfx === "function") window.playUiSfx("travel");
        if (typeof addStoryEntry === "function") addStoryEntry(`Traveled from ${fromProv.name} to ${prov.name} (${travelDays} days passed).`);
        if (typeof showToast === "function") showToast(`Arrived at ${prov.name} (+${travelDays} days aged).`);
        if (typeof renderHunting === "function") renderHunting();
        if (typeof updateTravelReadout === "function") updateTravelReadout();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
        renderProvincePins();
        renderProvincePanel();
        playMapTravelAnimation(fromProv, prov);
    }

    function getEnemyFixedDrops(enemy) {
        const equipNames = (enemy.drops || []).slice(0, 2);
        const equipment = equipNames.map(name => {
            const def = typeof huntItemData !== "undefined" ? huntItemData.find(it => it.name === name) : null;
            const tier = def?.tier || "Common";
            const iconSvg = typeof window.getUniqueItemIconSvg === "function"
                ? window.getUniqueItemIconSvg(name, tier)
                : "";
            return { name, tier, iconSvg };
        });
        let matIds = (enemy.materialDrops || []).slice(0, 2);
        if (!matIds.length && typeof window.getEnemyMaterial === "function") {
            const primary = window.getEnemyMaterial(enemy.name);
            if (primary) matIds = [primary.id];
        }
        const materials = matIds.map(id => {
            const mat = typeof window.getMaterialById === "function" ? window.getMaterialById(id) : null;
            return mat ? {
                id: mat.id,
                name: mat.name,
                tier: mat.tier || "Common",
                iconSvg: typeof window.getMaterialIconSvg === "function" ? window.getMaterialIconSvg(mat.id) : "",
            } : null;
        }).filter(Boolean);
        return { equipment, materials };
    }

    function buildDropColumnsEl(enemy) {
        const { equipment, materials } = getEnemyFixedDrops(enemy);
        const wrap = document.createElement("div");
        wrap.className = "hunt-drops-split";

        const leftCol = document.createElement("div");
        leftCol.className = "hunt-drop-col";
        const lHead = document.createElement("span");
        lHead.className = "hunt-drop-col-label";
        lHead.textContent = "Equipment";
        leftCol.appendChild(lHead);
        equipment.forEach(eq => {
            const chip = document.createElement("div");
            const tSlug = (eq.tier || "common").toLowerCase();
            chip.className = `hunt-drop-chip tier-${tSlug}`;
            chip.innerHTML = `<span class="hunt-drop-icon">${eq.iconSvg}</span><span class="hunt-drop-name">${eq.name}</span>`;
            leftCol.appendChild(chip);
        });

        const rightCol = document.createElement("div");
        rightCol.className = "hunt-drop-col";
        const rHead = document.createElement("span");
        rHead.className = "hunt-drop-col-label";
        rHead.textContent = "Materials";
        rightCol.appendChild(rHead);
        materials.forEach(mat => {
            const chip = document.createElement("div");
            const tSlug = (mat.tier || "common").toLowerCase();
            chip.className = `hunt-drop-chip tier-${tSlug}`;
            chip.innerHTML = `<span class="hunt-drop-icon">${mat.iconSvg}</span><span class="hunt-drop-name">${mat.name}</span>`;
            rightCol.appendChild(chip);
        });

        wrap.append(leftCol, rightCol);
        return wrap;
    }

    function openMonsterInfoPopover(enemy, triggerBtn) {
        const dialog = document.getElementById("huntMonsterInfoDialog");
        const body = document.getElementById("huntMonsterInfoBody");
        if (!dialog || !body || !enemy) return;
        body.replaceChildren();

        const head = document.createElement("div");
        head.className = "sect-member-head";
        const icon = document.createElement("span");
        icon.className = "hunt-icon";
        icon.innerHTML = typeof window.getBeastIconSvg === "function" ? window.getBeastIconSvg(enemy.name) : "";
        const meta = document.createElement("div");
        meta.className = "sect-member-meta";
        meta.innerHTML = `
            <strong class="sect-sub-card-title">${enemy.name}</strong>
            <span class="sect-member-statline">HP ${format(enemy.hp)} · DMG ${format(enemy.damage)} · ${enemy.durationSec}s</span>
            <span class="sect-member-statline">Reward: ${format(enemy.reward)} SS</span>
        `;
        head.append(icon, meta);

        body.append(head, buildDropColumnsEl(enemy));
        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        if (typeof toggleAnchoredInfo === "function" && triggerBtn) {
            toggleAnchoredInfo(triggerBtn, dialog, "right");
        } else if (!dialog.open) {
            dialog.show();
        }
    }

    function renderProvinceRightBody(prov) {
        const body = document.getElementById("provinceRightBody");
        if (!body) return;
        body.replaceChildren();
        body.classList.toggle("is-blacksmith-tab", activeProvinceTab === "blacksmith" || activeProvinceTab === "apothecary" || activeProvinceTab === "broker");

        const isMobile = document.body.classList.contains("is-mobile-layout") || window.matchMedia("(max-width: 760px)").matches;
        const coreCity = prov.core && typeof getCity === "function" ? getCity(prov.id) : null;
        const unlocked = isProvinceUnlocked(prov);
        const enemyNames = prov.enemies && prov.enemies.length === 6
            ? prov.enemies
            : (coreCity ? coreCity.enemies : (prov.enemies || []));

        if (activeProvinceTab === "history") {
            const box = document.createElement("div");
            box.className = "sect-history-view";

            const paragraphs = Array.isArray(prov.historyParagraphs) && prov.historyParagraphs.length
                ? prov.historyParagraphs
                : String(prov.history || "").split(/\n\s*\n/).filter(Boolean);
            paragraphs.forEach(text => {
                const p = document.createElement("p");
                p.className = "sect-history-para";
                p.textContent = text;
                box.appendChild(p);
            });

            if (!isMobile) {
                const reqHeading = document.createElement("h4");
                reqHeading.className = "sect-subheading";
                reqHeading.textContent = unlocked ? "Travel Status" : "Unlock Requirements";

                const reqList = document.createElement("ul");
                reqList.className = "city-req-list province-req-inline";
                const reqs = getProvinceRequirements(prov);
                if (!reqs.length) {
                    reqList.appendChild(buildReqListItem({ met: true, label: "Open to all cultivators." }));
                } else {
                    reqs.forEach(r => reqList.appendChild(buildReqListItem(r)));
                }
                box.append(reqHeading, reqList);

                const h = document.createElement("h4");
                h.className = "sect-subheading";
                h.textContent = "Local Beasts & Drops";
                const list = document.createElement("div");
                list.className = "sect-card-grid";
                enemyNames.forEach(en => {
                    const mat = typeof window.getEnemyMaterial === "function" ? window.getEnemyMaterial(en) : null;
                    const card = document.createElement("div");
                    card.className = "sect-sub-card";
                    card.innerHTML = `<strong>${en}</strong><span class="sect-sub-card-desc">Material: ${mat ? mat.name : "None"}</span>`;
                    list.appendChild(card);
                });
                box.append(h, list);
            }

            body.appendChild(box);
            return;
        }

        if (activeProvinceTab === "hunt") {
            if (!unlocked) {
                const p = document.createElement("p");
                p.className = "sect-layout-note";
                const unmet = getProvinceRequirements(prov).filter(r => !r.met).map(r => r.label).join(", ");
                p.textContent = `Locked. Remaining: ${unmet || "Meet realm requirements."}`;
                body.appendChild(p);
                return;
            }
            const grid = document.createElement("div");
            grid.className = "sect-card-grid hunt-panel-grid";
            const hereNow = isCurrentProvince(prov);
            enemyNames.forEach(name => {
                const enemy = typeof enemyData !== "undefined" ? enemyData.find(e => e.name === name) : null;
                if (!enemy) return;
                const hunting = gameData.selectedEnemy === enemy.name;
                const canHunt = isEnemyUnlocked(enemy) && hereNow && !gameData.travelDestination && gameData.playerHp > 0;

                const card = document.createElement("article");
                card.className = `sect-sub-card sect-member-card hunt-monster-card${hunting ? " is-hunting-active" : ""}`;
                const head = document.createElement("div");
                head.className = "sect-member-head";
                const icon = document.createElement("span");
                icon.className = "hunt-icon";
                icon.innerHTML = typeof window.getBeastIconSvg === "function" ? window.getBeastIconSvg(enemy.name) : "";
                const meta = document.createElement("div");
                meta.className = "sect-member-meta";
                meta.innerHTML = `
                    <strong class="sect-sub-card-title">${enemy.name}</strong>
                    <span class="sect-member-statline">HP ${format(enemy.hp)} · DMG ${format(enemy.damage)} · ${enemy.durationSec}s</span>
                `;
                head.append(icon, meta);

                const rewardLine = document.createElement("p");
                rewardLine.className = "sect-sub-card-desc hunt-reward-line";
                rewardLine.textContent = `Reward: ${format(enemy.reward)} SS`;

                // Desktop inline 4-drop preview (2 equipment left, 2 materials right)
                const desktopDrops = buildDropColumnsEl(enemy);
                desktopDrops.classList.add("hunt-drops-desktop");

                const btnRow = document.createElement("div");
                btnRow.className = "hunt-card-btn-row";
                const btn = document.createElement("button");
                btn.type = "button";
                if (hunting) {
                    const initPct = typeof window.getActiveHuntProgressPct === "function"
                        ? window.getActiveHuntProgressPct()
                        : 0;
                    const initScale = Math.max(0, Math.min(1, Number(initPct) / 100)).toFixed(4);
                    btn.className = "w3-button sect-mini-btn hunt-progress-btn";
                    btn.innerHTML = `<span class="hunt-progress-fill" data-hunt-progress-fill style="transform:scaleX(${initScale})"></span><span class="hunt-progress-label">Cancel Hunt</span>`;
                    btn.disabled = false;
                } else {
                    btn.className = `w3-button sect-mini-btn${canHunt ? " is-primary" : ""}`;
                    if (!hereNow) {
                        btn.textContent = "Travel First";
                        btn.disabled = true;
                    } else if (gameData.playerHp <= 0) {
                        btn.textContent = "Recovering";
                        btn.disabled = true;
                    } else if (!isEnemyUnlocked(enemy)) {
                        btn.textContent = `Req STR ${format(enemy.strengthRequired)}`;
                        btn.disabled = true;
                    } else {
                        btn.textContent = "Hunt";
                        btn.disabled = false;
                    }
                }
                btn.onclick = () => {
                    if (typeof selectHuntEnemy === "function") selectHuntEnemy(enemy.name);
                    renderProvincePanel();
                };

                // Mobile compact Info button beside Hunt
                const infoBtn = document.createElement("button");
                infoBtn.type = "button";
                infoBtn.className = "w3-button sect-mini-btn hunt-mobile-info-btn";
                infoBtn.textContent = "Info";
                infoBtn.onclick = () => openMonsterInfoPopover(enemy, infoBtn);

                btnRow.append(btn, infoBtn);
                card.append(head, rewardLine, desktopDrops, btnRow);
                grid.appendChild(card);
            });
            body.appendChild(grid);
            return;
        }

        if (activeProvinceTab === "activities") {
            if (typeof window.renderActivitiesTab === "function") {
                window.renderActivitiesTab(body, prov, isCurrentProvince(prov), unlocked);
            } else {
                const p = document.createElement("p");
                p.className = "sect-layout-note";
                p.textContent = "Village herb expeditions are preparing.";
                body.appendChild(p);
            }
            return;
        }

        if (activeProvinceTab === "villagers") {
            const villagers = prov.villagers || [];
            // Vertical messenger contact list view
            if (activeVillagerIdx < 0 || !villagers[activeVillagerIdx]) {
                const list = document.createElement("div");
                list.className = "messenger-contact-list";
                villagers.forEach((p, idx) => {
                    const row = document.createElement("button");
                    row.type = "button";
                    row.className = "messenger-contact-row";
                    const avatar = document.createElement("span");
                    avatar.className = "messenger-contact-avatar";
                    avatar.innerHTML = typeof window.getSectMemberIconSvg === "function"
                        ? window.getSectMemberIconSvg("emerald-bamboo", p.name, idx % 6)
                        : "";
                    const pendingDeliveries = typeof window.getPendingDeliveriesForNpc === "function"
                        ? window.getPendingDeliveriesForNpc("village", prov.id, p.name)
                        : [];
                    const pendingPickups = typeof window.getPendingPickupsForNpc === "function"
                        ? window.getPendingPickupsForNpc("village", prov.id, p.name)
                        : [];
                    const favorVal = typeof window.getVillagerFavor === "function"
                        ? window.getVillagerFavor(prov.id, p.name)
                        : 0;
                    const availQuests = typeof window.getAvailableVillagerQuestCount === "function"
                        ? window.getAvailableVillagerQuestCount(prov, p)
                        : 0;
                    const gift25 = typeof window.getFavorMilestoneStatus === "function"
                        ? window.getFavorMilestoneStatus(prov.id, p.name, 25)
                        : { eligible: false };
                    const gift50 = typeof window.getFavorMilestoneStatus === "function"
                        ? window.getFavorMilestoneStatus(prov.id, p.name, 50)
                        : { eligible: false };
                    const gift75 = typeof window.get75GiftStatus === "function"
                        ? window.get75GiftStatus(prov.id, p.name)
                        : { eligible: false };
                    const gift100 = typeof window.get100GiftStatus === "function"
                        ? window.get100GiftStatus(prov.id, p.name)
                        : { ready: false };
                    const badgeParts = [];
                    if (pendingDeliveries.length > 0) {
                        badgeParts.push(`<span class="messenger-quest-badge">! Delivery (${pendingDeliveries.length})</span>`);
                    }
                    if (pendingPickups.length > 0) {
                        badgeParts.push(`<span class="messenger-pickup-badge">! Pickup (${pendingPickups.length})</span>`);
                    }
                    if (gift25.eligible || gift50.eligible || gift75.eligible || gift100.ready) {
                        badgeParts.push(`<span class="messenger-gift-badge">Gift!</span>`);
                    }
                    if (availQuests > 0) {
                        badgeParts.push(`<span class="messenger-npc-quest-badge">${availQuests} Quest${availQuests > 1 ? "s" : ""}</span>`);
                    }
                    const badgeHtml = badgeParts.length > 0 ? ` ${badgeParts.join(" ")}` : "";
                    const info = document.createElement("span");
                    info.className = "messenger-contact-info";
                    info.innerHTML = `<strong class="messenger-contact-name">${p.name}${badgeHtml}</strong><span class="messenger-contact-desc">${p.role} · Favor ${favorVal.toFixed(2)}%: ${p.greeting}</span>`;
                    const chev = document.createElement("span");
                    chev.className = "messenger-contact-chevron";
                    chev.textContent = ">";
                    chev.setAttribute("aria-hidden", "true");
                    row.append(avatar, info, chev);
                    row.onclick = () => {
                        activeVillagerIdx = idx;
                        activeVillagerReply = "";
                        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                        renderProvinceRightBody(prov);
                    };
                    list.appendChild(row);
                });
                body.appendChild(list);
                return;
            }

            // Messenger dialogue conversation view
            const v = villagers[activeVillagerIdx];
            const vFavor = typeof window.getVillagerFavor === "function"
                ? window.getVillagerFavor(prov.id, v.name)
                : 0;
            const vAvailQuests = typeof window.getAvailableVillagerQuestCount === "function"
                ? window.getAvailableVillagerQuestCount(prov, v)
                : 0;
            const vGift25 = typeof window.getFavorMilestoneStatus === "function"
                ? window.getFavorMilestoneStatus(prov.id, v.name, 25)
                : { eligible: false, claimed: false, label: "" };
            const vGift50 = typeof window.getFavorMilestoneStatus === "function"
                ? window.getFavorMilestoneStatus(prov.id, v.name, 50)
                : { eligible: false, claimed: false, label: "" };
            const vGift75 = typeof window.get75GiftStatus === "function"
                ? window.get75GiftStatus(prov.id, v.name)
                : { eligible: false, claimed: false, amount: 0 };
            const vGift100 = typeof window.get100GiftStatus === "function"
                ? window.get100GiftStatus(prov.id, v.name)
                : { unlocked: false, ready: false, daysLeft: 0, label: "" };
            const fmtCoins = typeof format === "function" ? format : (n => String(n));

            const shell = document.createElement("div");
            shell.className = "dlg-shell messenger-chat-view";

            const topBar = document.createElement("div");
            topBar.className = "messenger-chat-topbar";
            const backBtn = document.createElement("button");
            backBtn.type = "button";
            backBtn.className = "w3-button messenger-back-btn";
            backBtn.textContent = "< Back";
            backBtn.onclick = () => {
                activeVillagerIdx = -1;
                activeVillagerReply = "";
                const qDlg = document.getElementById("npcQuestDialog");
                if (qDlg && qDlg.open) qDlg.close();
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                renderProvinceRightBody(prov);
            };
            const headInfo = document.createElement("div");
            headInfo.className = "messenger-chat-head-info";
            headInfo.innerHTML = `<strong>${v.name}</strong><span>${v.role} · ${prov.name} · Favorability: ${vFavor.toFixed(2)}%</span>`;
            topBar.append(backBtn, headInfo);

            const stage = document.createElement("div");
            stage.className = "dlg-stage";
            const portrait = document.createElement("div");
            portrait.className = "dlg-portrait";
            portrait.innerHTML = typeof window.getSectMemberIconSvg === "function"
                ? window.getSectMemberIconSvg("emerald-bamboo", v.name, activeVillagerIdx % 6)
                : "";
            const speech = document.createElement("div");
            speech.className = "dlg-speech-box";
            speech.innerHTML = `
                <div class="dlg-speaker-row">
                    <strong class="dlg-speaker-name">${v.name}</strong>
                    <span class="dlg-speaker-role">${v.role}</span>
                    <span class="dlg-favor-pill">Favorability: ${vFavor.toFixed(2)}%</span>
                </div>
                <p class="dlg-speech-text">${activeVillagerReply || v.greeting}</p>
            `;
            stage.append(portrait, speech);

            const topics = document.createElement("div");
            topics.className = "dlg-topics-grid";
            const isSmith = typeof window.isBlacksmithVillager === "function" && window.isBlacksmithVillager(prov.id, v.name);
            const isApo = typeof window.isApothecaryVillager === "function" && window.isApothecaryVillager(prov.id, v.name);
            const pendingDeliveries = typeof window.getPendingDeliveriesForNpc === "function"
                ? window.getPendingDeliveriesForNpc("village", prov.id, v.name)
                : [];
            const pendingPickups = typeof window.getPendingPickupsForNpc === "function"
                ? window.getPendingPickupsForNpc("village", prov.id, v.name)
                : [];
            const topicList = [];
            pendingDeliveries.forEach(dq => {
                const label = typeof window.getDeliveryActionLabel === "function"
                    ? window.getDeliveryActionLabel(dq)
                    : "Deliver Item";
                topicList.push({ label, deliverQuestId: dq.id, isDelivery: true });
            });
            pendingPickups.forEach(pq => {
                const label = typeof window.getPickupActionLabel === "function"
                    ? window.getPickupActionLabel(pq)
                    : "Retrieve Item";
                const atLoc = typeof window.isPlayerAtPickupLocation === "function" ? window.isPlayerAtPickupLocation(pq) : isCurrentProvince(prov);
                const req = typeof window.meetsPickupPrereq === "function" ? window.meetsPickupPrereq(pq) : { ok: true };
                const sub = !atLoc ? "Travel First" : (req.ok ? "Ready" : pq.prereqLabel);
                topicList.push({ label, sub, pickupQuestId: pq.id, isPickup: true });
            });
            topicList.push({
                label: vAvailQuests > 0 ? `Do you have a quest for me?` : `View Villager Quests`,
                sub: vAvailQuests > 0 ? `${vAvailQuests} open` : `Refreshes 10m`,
                openNpcQuests: true,
                isQuest: true,
            });
            if (vGift25.eligible) {
                topicList.push({
                    label: `Claim 25% Favorability Gift`,
                    sub: vGift25.label,
                    claimMilestone: 25,
                    isGift: true,
                });
            }
            if (vGift50.eligible) {
                topicList.push({
                    label: `Claim 50% Favorability Gift`,
                    sub: vGift50.label,
                    claimMilestone: 50,
                    isGift: true,
                });
            }
            if (vGift75.eligible) {
                topicList.push({
                    label: `Claim 75% Favorability Gift`,
                    sub: `+${fmtCoins(vGift75.amount)} SS`,
                    claimGift75: true,
                    isGift: true,
                });
            }
            if (vGift100.unlocked) {
                topicList.push({
                    label: vGift100.label,
                    sub: vGift100.ready ? "100% Gift" : "Cooldown",
                    claimGift100: true,
                    isGift: vGift100.ready,
                    disabled: !vGift100.ready,
                });
            }
            if (isSmith) {
                topicList.push({ label: "Make me a weapon", goBlacksmith: true, primary: true });
            }
            if (isApo) {
                topicList.push({ label: "Visit Apothecary", goApothecary: true, primary: true });
            }
            topicList.push(
                { label: "Ask for Local Advice", reply: v.reply },
                { label: "About This Village", reply: prov.history },
                { label: "Gather Wild Herbs", goActivities: true },
                { label: "Visit Hunting Grounds", goHunt: true },
            );
            topicList.forEach(t => {
                const btn = document.createElement("button");
                btn.type = "button";
                const cls = [
                    "w3-button",
                    "dlg-topic-btn",
                    t.isDelivery ? "is-delivery" : "",
                    t.isPickup ? "is-pickup" : "",
                    t.isQuest ? "is-quest" : "",
                    t.isGift ? "is-gift" : "",
                    t.primary ? "is-primary" : "",
                ].filter(Boolean).join(" ");
                btn.className = cls;
                if (t.disabled) btn.disabled = true;
                if (t.isDelivery) {
                    const here = isCurrentProvince(prov);
                    btn.innerHTML = `<span>${t.label}</span><small>${here ? "Quest" : "Travel First"}</small>`;
                } else if (t.sub) {
                    btn.innerHTML = `<span>${t.label}</span><small>${t.sub}</small>`;
                } else {
                    btn.textContent = t.label;
                }
                btn.onclick = () => {
                    if (t.deliverQuestId) {
                        if (typeof window.deliverQuestToNpc === "function") {
                            const res = window.deliverQuestToNpc(t.deliverQuestId);
                            activeVillagerReply = res.ok ? res.reply : (res.message || "Unable to deliver right now.");
                            renderProvinceRightBody(prov);
                        }
                        return;
                    }
                    if (t.pickupQuestId) {
                        if (typeof window.pickupQuestFromNpc === "function") {
                            const res = window.pickupQuestFromNpc(t.pickupQuestId);
                            activeVillagerReply = res.ok ? res.reply : (res.message || "Unable to retrieve item yet.");
                            renderProvinceRightBody(prov);
                        }
                        return;
                    }
                    if (t.claimMilestone) {
                        if (typeof window.claimFavorMilestoneGift === "function") {
                            const res = window.claimFavorMilestoneGift(prov.id, v.name, t.claimMilestone, v.role);
                            activeVillagerReply = res.ok ? res.reply : (res.message || "Not available right now.");
                            renderProvinceRightBody(prov);
                        }
                        return;
                    }
                    if (t.openNpcQuests) {
                        if (typeof window.openNpcQuestDialog === "function") {
                            window.openNpcQuestDialog(prov, v, btn);
                        }
                        return;
                    }
                    if (t.claimGift75) {
                        if (typeof window.claim75FavorGift === "function") {
                            const res = window.claim75FavorGift(prov.id, v.name);
                            activeVillagerReply = res.ok ? res.reply : (res.message || "Not available right now.");
                            renderProvinceRightBody(prov);
                        }
                        return;
                    }
                    if (t.claimGift100) {
                        if (typeof window.claim100FavorGift === "function") {
                            const res = window.claim100FavorGift(prov.id, v.name, v.role);
                            activeVillagerReply = res.ok ? res.reply : (res.message || "Not available right now.");
                            renderProvinceRightBody(prov);
                        }
                        return;
                    }
                    if (t.goBlacksmith) { switchProvinceTab("blacksmith"); return; }
                    if (t.goApothecary) { switchProvinceTab("apothecary"); return; }
                    if (t.goActivities) { switchProvinceTab("activities"); return; }
                    if (t.goHunt) { switchProvinceTab("hunt"); return; }
                    activeVillagerReply = t.reply;
                    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    renderProvinceRightBody(prov);
                };
                topics.appendChild(btn);
            });

            shell.append(topBar, stage, topics);
            body.appendChild(shell);
            return;
        }

        if (activeProvinceTab === "blacksmith") {
            if (typeof window.renderBlacksmithTab === "function") {
                window.renderBlacksmithTab(body, prov, isCurrentProvince(prov), unlocked);
            } else {
                const p = document.createElement("p");
                p.className = "sect-layout-note";
                p.textContent = "The blacksmith forge is warming up.";
                body.appendChild(p);
            }
            return;
        }

        if (activeProvinceTab === "apothecary") {
            if (typeof window.renderApothecaryTab === "function") {
                window.renderApothecaryTab(body, prov, isCurrentProvince(prov), unlocked);
            } else {
                const p = document.createElement("p");
                p.className = "sect-layout-note";
                p.textContent = "The apothecary brazier is warming up.";
                body.appendChild(p);
            }
            return;
        }

        if (activeProvinceTab === "broker") {
            if (typeof window.renderBrokerTab === "function") {
                window.renderBrokerTab(body, prov, isCurrentProvince(prov), unlocked);
            } else {
                const p = document.createElement("p");
                p.className = "sect-layout-note";
                p.textContent = "The broker counter is setting up.";
                body.appendChild(p);
            }
            return;
        }

        if (activeProvinceTab === "shrine") {
            if (typeof window.renderShrineTab === "function") {
                window.renderShrineTab(body, prov, isCurrentProvince(prov), unlocked);
            } else {
                const p = document.createElement("p");
                p.className = "sect-layout-note";
                p.textContent = "The Emberlands Shrine altar is kindling.";
                body.appendChild(p);
            }
            return;
        }
    }

    function renderProvincePanel() {
        const ov = document.getElementById("provinceDetailOverlay");
        if (!ov) return;
        const inMortal = typeof gameData !== "undefined" && gameData.activeWorldMap === "mortal";
        ov.classList.toggle("hidden", !provincePanelOpen || !inMortal);
        syncWorldMapOverlayFlag();
        if (!provincePanelOpen || !inMortal) return;

        const prov = getProvinceMeta(selectedProvinceId);
        const banner = document.getElementById("provinceDetailBanner");
        if (banner) {
            banner.src = prov.icon;
            banner.alt = `${prov.name} illustration`;
        }
        const nameEl = document.getElementById("provinceDetailName");
        if (nameEl) nameEl.textContent = prov.name;
        const subEl = document.getElementById("provinceDetailRegion");
        if (subEl) subEl.textContent = `${prov.region} · ${prov.climate}`;
        const metaEl = document.getElementById("provinceDetailMetaGrid");
        if (metaEl) {
            const popPct = typeof window.getCityPopularity === "function"
                ? window.getCityPopularity(prov.id).toFixed(2)
                : "0.00";
            metaEl.innerHTML = `
                <div class="sect-meta-cell"><span>Established</span><strong>${prov.established}</strong></div>
                <div class="sect-meta-cell"><span>Leader</span><strong>${prov.leader}</strong></div>
                <div class="sect-meta-cell"><span>Popularity</span><strong>${popPct}%</strong></div>
                <div class="sect-meta-cell"><span>Status</span><strong>${isProvinceUnlocked(prov) ? (isCurrentProvince(prov) ? "Current" : "Unlocked") : "Locked"}</strong></div>
            `;
        }

        const unlocked = isProvinceUnlocked(prov);
        const isHere = isCurrentProvince(prov);
        const travelBtn = document.getElementById("provinceTravelButton");
        if (travelBtn) {
            if (!unlocked) {
                travelBtn.textContent = "Locked";
                travelBtn.disabled = true;
            } else if (isHere) {
                travelBtn.textContent = "Current Location";
                travelBtn.disabled = true;
            } else {
                travelBtn.textContent = `Travel · ${getProvinceTravelDays(prov)}d`;
                travelBtn.disabled = false;
            }
            travelBtn.onclick = () => travelToProvince(prov);
        }

        const reqBtn = document.getElementById("provinceReqButton");
        if (reqBtn) {
            reqBtn.onclick = () => showProvinceReqDialog(reqBtn, prov);
        }

        const hasApo = typeof window.hasVillageApothecary === "function" && window.hasVillageApothecary(prov.id);
        const hasBroker = typeof window.hasVillageBroker === "function" && window.hasVillageBroker(prov.id);
        const hasShrine = typeof window.hasVillageShrine === "function" && window.hasVillageShrine(prov.id);
        if (activeProvinceTab === "apothecary" && !hasApo) activeProvinceTab = "history";
        if (activeProvinceTab === "broker" && !hasBroker) activeProvinceTab = "history";
        if (activeProvinceTab === "shrine" && !hasShrine) activeProvinceTab = "history";

        ov.querySelectorAll(".prov-tab-btn").forEach(b => {
            if (b.dataset.provTab === "apothecary") {
                b.classList.toggle("hidden", !hasApo);
            }
            if (b.dataset.provTab === "broker") {
                b.classList.toggle("hidden", !hasBroker);
            }
            if (b.dataset.provTab === "shrine") {
                b.classList.toggle("hidden", !hasShrine);
            }
            b.classList.toggle("is-active", b.dataset.provTab === activeProvinceTab);
        });
        renderProvinceRightBody(prov);
        if (typeof window.invalidateHuntProgressCache === "function") {
            window.invalidateHuntProgressCache();
        }
    }

    function getSelectedProvinceName() {
        return getProvinceMeta(selectedProvinceId || gameData.currentCity || "mortal-village").name;
    }

    function getSelectedProvinceMeta() {
        return getProvinceMeta(selectedProvinceId || gameData.currentCity || "mortal-village");
    }

    window.PROVINCE_META = PROVINCE_META;
    window.renderProvincePins = renderProvincePins;
    window.updateMapTravelAvatar = updateMapTravelAvatar;
    window.playMapTravelAnimation = playMapTravelAnimation;
    window.openProvincePanel = openProvincePanel;
    window.closeProvincePanel = closeProvincePanel;
    window.switchProvinceTab = switchProvinceTab;
    window.renderProvincePanel = renderProvincePanel;
    window.getSelectedProvinceName = getSelectedProvinceName;
    window.getSelectedProvinceMeta = getSelectedProvinceMeta;
    window.isProvinceUnlocked = isProvinceUnlocked;
    window.showProvinceReqDialog = showProvinceReqDialog;
    window.getProvinceTravelDays = getProvinceTravelDays;
    window.travelToProvinceById = id => travelToProvince(getProvinceMeta(id));
    window.syncWorldMapOverlayFlag = syncWorldMapOverlayFlag;
})();
