(function () {
    "use strict";

    let isRunning = false;
    let currentStepIdx = 0;
    let rafId = null;
    let settleTimer = null;
    let advanceTimer = null;
    let activeCleanup = null;
    let activeTargetEl = null;
    let lastHandPos = null;
    let lastSpotBox = null;
    let lastAdvanceToken = -1;
    let hadOpenInfoDialogOnPointerDown = false;

    let overlayEl = null;
    let spotlightEl = null;
    let handEl = null;
    let cardEl = null;
    let kickerEl = null;
    let counterEl = null;
    let titleEl = null;
    let bodyEl = null;
    let hintEl = null;
    let backBtn = null;
    let nextBtn = null;
    let skipBtn = null;
    let askOverlayEl = null;

    function getUiZoom() {
        if (typeof currentUiZoom === "number" && currentUiZoom > 0) return currentUiZoom;
        const cssVar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ui-zoom"));
        return Number.isFinite(cssVar) && cssVar > 0 ? cssVar : 1;
    }

    function isMobileUI() {
        if (document.body.classList.contains("is-mobile-layout")) return true;
        return Boolean(window.matchMedia && window.matchMedia("(max-width: 760px)").matches);
    }

    function isPortraitMobileUI() {
        return Boolean(window.matchMedia && window.matchMedia("(max-width: 760px)").matches);
    }

    function isElementUsable(el) {
        if (!el || !el.isConnected) return false;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) {
            return false;
        }
        const rect = el.getBoundingClientRect();
        return rect.width >= 4 && rect.height >= 4;
    }

    function pickFirstUsable(selectors) {
        const list = Array.isArray(selectors) ? selectors : [selectors];
        for (const sel of list) {
            if (typeof sel === "function") {
                const res = sel();
                if (isElementUsable(res)) return res;
                continue;
            }
            const nodes = document.querySelectorAll(sel);
            for (const node of nodes) {
                if (isElementUsable(node)) return node;
            }
        }
        return null;
    }

    function safeSetTab(tabId) {
        const btn = document.querySelector(`.tabButton[onclick*="'${tabId}'"]`);
        if (typeof window.setTab === "function") {
            window.setTab(btn || null, tabId);
        }
    }

    function safeCloseSubPanels() {
        const cityActions = document.getElementById("cityActions");
        if (cityActions && cityActions.open) cityActions.open = false;
        const sectDd = document.getElementById("sectDropdownDetails");
        if (sectDd && sectDd.open) sectDd.open = false;
        if (typeof window.closeSectPanel === "function") {
            const ov = document.getElementById("sectDetailOverlay");
            if (ov && !ov.classList.contains("hidden")) window.closeSectPanel();
        }
        if (typeof window.closeProvincePanel === "function") {
            const pov = document.getElementById("provinceDetailOverlay");
            if (pov && !pov.classList.contains("hidden")) window.closeProvincePanel();
        }
    }

    function safeShowWorldMap(kind) {
        if (typeof window.toggleWorldMap === "function") {
            window.toggleWorldMap(kind);
        }
    }

    function isDetailOverlayOpen(id) {
        const el = document.getElementById(id);
        return Boolean(el && !el.classList.contains("hidden"));
    }

    function watchOverlayToggle(overlayId, onToggle) {
        const el = document.getElementById(overlayId);
        if (!el || typeof MutationObserver === "undefined") return () => {};
        let prevOpen = !el.classList.contains("hidden");
        const observer = new MutationObserver(() => {
            if (!isRunning) return;
            const nowOpen = !el.classList.contains("hidden");
            if (nowOpen !== prevOpen) {
                prevOpen = nowOpen;
                window.setTimeout(() => {
                    if (isRunning) onToggle(nowOpen);
                }, 60);
            }
        });
        observer.observe(el, { attributes: true, attributeFilter: ["class"] });
        return () => observer.disconnect();
    }

    function refreshCurrentStepView(step) {
        if (!isRunning || !step) return;
        const nextTitle = typeof step.title === "function" ? step.title() : step.title;
        const nextBody = typeof step.body === "function" ? step.body() : step.body;
        const nextHint = typeof step.hint === "function" ? step.hint() : step.hint;
        titleEl.textContent = nextTitle;
        bodyEl.textContent = nextBody;
        if (nextHint) {
            hintEl.textContent = nextHint;
            hintEl.classList.remove("hidden");
        } else {
            hintEl.textContent = "";
            hintEl.classList.add("hidden");
        }
        const target = pickFirstUsable(step.target);
        activeTargetEl = target;
        if (target) scrollTargetIntoView(target);
        window.requestAnimationFrame(() => {
            if (!isRunning) return;
            const finalTarget = pickFirstUsable(step.target) || activeTargetEl;
            activeTargetEl = finalTarget;
            positionOverlayForTarget(step, finalTarget, false);
        });
    }

    function buildSteps() {
        return [
            {
                id: "job_pick",
                kicker: "JOB",
                title: "Your Job Panel",
                body: "You begin on the Job panel. Click any Job progress bar to work it, rise in stage, and earn Spiritual Stones every in-game day.",
                hint: "Click a Job bar (or click this highlighted box) to continue.",
                target: [
                    "#jobTable tbody tr .progress-bar",
                    "#jobsNormal .table-scroll",
                    "#jobs",
                ],
                interactive: true,
                clickableAdvance: true,
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("jobs");
                    if (typeof window.showJobs === "function") window.showJobs("normal");
                },
                handSide: "right",
            },
            {
                id: "job_effect",
                kicker: "JOB",
                title: "Stage & Daily Effect",
                body: "Beside each job bar you see its current Stage and Effect, showing how many Spiritual Stones or bonuses it provides each day.",
                hint: "Click the highlighted box (or Next) to continue.",
                target: [
                    "#jobTable tbody tr td.value",
                    "#jobTable thead th.valueType",
                    "#jobTable tbody tr",
                ],
                clickableAdvance: true,
                setup: () => {
                    safeSetTab("jobs");
                    if (typeof window.showJobs === "function") window.showJobs("normal");
                },
                handSide: "bottom",
            },
            {
                id: "job_upkeep",
                kicker: "JOB",
                title: "Upkeep & XP Columns",
                body: "Upkeep shows any daily cost charged while active. XP Gain shows how fast the stage levels each day, and Needed shows how much XP remains. On mobile, swipe sideways to inspect extra columns.",
                hint: "Click the highlighted box (or Next) to continue.",
                target: [
                    "#jobTable tbody tr td.task-upkeep",
                    "#jobTable thead th[data-mobile-label='Upkeep']",
                    "#jobTable tbody tr td.xpGain",
                    "#jobsNormal .table-scroll",
                ],
                clickableAdvance: true,
                setup: () => {
                    safeSetTab("jobs");
                    if (typeof window.showJobs === "function") window.showJobs("normal");
                },
                handSide: "bottom",
            },
            {
                id: "economy",
                kicker: "LEFT PANEL",
                title: "Currency & Daily Upkeep",
                body: "Here you track Spiritual Stones and sect Merit. Flow is your net daily gain (Gathered minus Upkeep). Keep Upkeep lower than Gathered so your stones always grow.",
                hint: "Click the highlighted box (or Next) to continue.",
                when: () => !isPortraitMobileUI(),
                target: [".economy-list", ".sidebar-panel"],
                clickableAdvance: true,
                setup: () => {
                    safeSetTab("jobs");
                },
                handSide: "right",
            },
            {
                id: "quick_task",
                kicker: "LEFT PANEL",
                title: "Active Job & Path Bars",
                body: "These two bars show whichever Job and Path you are currently training, so you can keep an eye on progress from any tab.",
                hint: "Click the highlighted box (or Next) to continue.",
                when: () => !isPortraitMobileUI(),
                target: ["#quickTaskDisplay", ".sidebar-panel"],
                clickableAdvance: true,
                handSide: "right",
            },
            {
                id: "attributes",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "LEFT PANEL"),
                title: "Combat Attributes",
                body: "STR raises attack power, VIT boosts max health, DDG gives dodge chance, and HP is your combat life pool (with passive HP regen up to 75% per 150 days from gear and elixirs).",
                hint: "Click the highlighted box (or Next) to continue.",
                target: () => (isPortraitMobileUI() ? document.querySelector(".mobile-attributes") : document.querySelector(".attribute-summary")),
                clickableAdvance: true,
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "realm_card",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "HEADER"),
                title: "Realm, Qi & Insight",
                body: "This tracks your cultivation Realm, Stage, Spirit Qi gain per day, and Insight (Meditation plus Concentration). Fill the bar to break through higher realms.",
                hint: "Click the highlighted box (or Next) to continue.",
                target: [".realm-card"],
                clickableAdvance: true,
                handSide: "bottom",
            },
            {
                id: "xp_multi",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "BOOST EFFECT"),
                title: "XP Multiplier",
                body: "This multiplier speeds up leveling for Jobs and Paths. It grows from gear, Foundation, Meditation, residences, and upgrades. Tap the exclamation icon anytime for a full breakdown.",
                hint: "Click the highlighted box (or Next) to continue.",
                target: () => (isPortraitMobileUI() ? document.querySelector(".mobile-focus") : document.getElementById("sidebarXpMultiplier")),
                clickableAdvance: true,
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "qi_epiphany",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "BOOST EFFECT"),
                title: "Qi Richness & Epiphany",
                body: "Qi Richness scales your daily Qi gain based on where you cultivate. Epiphany boosts rare sudden insights during practice. Tap their exclamation icons anytime to inspect sources.",
                hint: "Click the highlighted box (or Next) to continue.",
                target: () => (isPortraitMobileUI() ? (document.querySelector(".realm-mobile-stats") || document.getElementById("mobileStatus")) : (document.getElementById("sidebarQiRichness") || document.getElementById("sidebarEpiphany"))),
                clickableAdvance: true,
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "events_dao",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "BOOST EFFECT"),
                title: "World Events & Dao Essence",
                body: "Random world events temporarily boost or challenge your economy and training. Dao Essence is permanent rebirth currency earned when you ascend via ASC.",
                hint: "Click the highlighted box (or Next) to continue.",
                target: () => {
                    if (isPortraitMobileUI()) return document.getElementById("mobileAscensionButton") || document.getElementById("mobileStatus");
                    return document.getElementById("sidebarDaoEssence") || document.getElementById("sidebarEventReadout");
                },
                clickableAdvance: true,
                interceptRawClick: () => isPortraitMobileUI(),
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "time_array",
                kicker: "LEFT PANEL",
                title: "Time Array Speedup",
                body: "Activate the Time Array once unlocked to accelerate in-game days, speeding up XP, Qi, and daily income all at once.",
                hint: "Click the highlighted box (or Next) to continue.",
                when: () => !isPortraitMobileUI(),
                target: ["#timeWarping", ".sidebar-panel"],
                clickableAdvance: true,
                handSide: "right",
            },
            {
                id: "paths_tab",
                kicker: "PATHS",
                title: "Open Your Paths",
                body: "Next is Paths, where you train martial arts, body tempering, meditation, and techniques that raise stats, Qi, and multipliers.",
                hint: "Click the highlighted Paths button to switch tabs.",
                target: () => document.querySelector(".tabButton[onclick*=\"'skills'\"]"),
                interactive: true,
                requireTabClick: "skills",
                setup: () => {
                    safeCloseSubPanels();
                    if (typeof activeTabId === "string" && activeTabId === "skills") {
                        safeSetTab("jobs");
                    }
                },
                handSide: "bottom",
            },
            {
                id: "paths_pick",
                kicker: "PATHS",
                title: "Click a Path Bar to Train It",
                body: "Just like Jobs, click any Path bar to train it. Check the Effect, Upkeep, and XP columns to balance passive bonuses against your daily Spiritual Stones.",
                hint: "Click a Path bar (or click this highlighted box) to continue.",
                target: [
                    "#skillTable tbody tr .progress-bar",
                    "#skillsNormal .table-scroll",
                    "#skills",
                ],
                interactive: true,
                clickableAdvance: true,
                setup: () => {
                    safeSetTab("skills");
                    if (typeof window.showSkills === "function") window.showSkills("normal");
                },
                handSide: "right",
            },
            {
                id: "market_tab",
                kicker: "MARKET",
                title: "Visit the Market",
                body: "The Market lets you spend Spiritual Stones on residences, attendants, treasures, and rotating gear.",
                hint: "Click the highlighted Market button to switch tabs.",
                target: () => document.getElementById("shopTabButton"),
                interactive: true,
                requireTabClick: "shop",
                setup: () => {
                    safeCloseSubPanels();
                    if (typeof activeTabId === "string" && activeTabId === "shop") {
                        safeSetTab("skills");
                    }
                },
                handSide: "bottom",
            },
            {
                id: "market_misc",
                kicker: "MARKET",
                title: "Misc: Attuned Treasures & Upkeep",
                body: "Residences, attendants, and treasures grant strong passive effects while attuned, and charge a small daily Upkeep shown on the right.",
                hint: "Click the highlighted box (or Next) to see Rotating Items.",
                target: ["#itemTable tbody tr", "#marketMisc", "#shop"],
                clickableAdvance: true,
                setup: () => {
                    safeSetTab("shop");
                    if (typeof window.showMarket === "function") window.showMarket("misc");
                },
                handSide: "bottom",
            },
            {
                id: "market_items",
                kicker: "MARKET",
                title: "Items: Rotating Shop Stock",
                body: "Here you can buy weapons, armor, relics, and herbs before the restock timer resets. Switch between Misc and Items using the buttons at the top of Market.",
                hint: "Click the highlighted box (or Next) to continue.",
                target: ["#marketItemList", "#marketItems", "#shop"],
                clickableAdvance: true,
                setup: () => {
                    safeSetTab("shop");
                    if (typeof window.showMarket === "function") window.showMarket("items");
                    if (typeof window.renderMarketItems === "function") window.renderMarketItems();
                },
                handSide: "bottom",
            },
            {
                id: "world_tab",
                kicker: "WORLD",
                title: "Explore the World",
                body: "Open World to travel between villages, hunt spirit beasts, gather herbs, visit blacksmiths and shrines, and join powerful sects.",
                hint: "Click the highlighted World button to open the map.",
                target: () => document.getElementById("miscTabButton"),
                interactive: true,
                requireTabClick: "hunting",
                setup: () => {
                    safeCloseSubPanels();
                    if (typeof activeTabId === "string" && activeTabId === "hunting") {
                        safeSetTab("shop");
                    }
                },
                handSide: "bottom",
            },
            {
                id: "world_villages",
                kicker: "WORLD",
                title: () => (isDetailOverlayOpen("provinceDetailOverlay") ? "Inside a Village" : "Villages & Villagers"),
                body: () => (isDetailOverlayOpen("provinceDetailOverlay")
                    ? "Use these tabs to check village History, Hunt beasts, work Activities, talk with Villagers for quests and favorability, or visit the Blacksmith, Apothecary, and Shrine."
                    : "Tap any village pin on the Mortal Realm map to enter. Inside you can hunt, work activities, forge gear, brew pills, raise villager favorability, and accept rotating villager quests."),
                hint: () => (isDetailOverlayOpen("provinceDetailOverlay")
                    ? "Press Next to view Sects (this panel will close automatically)."
                    : "Try tapping a village pin, or press Next."),
                target: () => {
                    if (isDetailOverlayOpen("provinceDetailOverlay")) {
                        return pickFirstUsable([
                            "#provinceDetailOverlay .sect-tab-bar",
                            "#provinceDetailOverlay .sect-right-topbar",
                            "#provinceDetailOverlay",
                        ]);
                    }
                    return pickFirstUsable([
                        "#mortalProvincePins .mortal-pin",
                        "#mortalProvincePins button",
                        "#cityRoute",
                    ]);
                },
                interactive: true,
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("hunting");
                    safeShowWorldMap("mortal");
                },
                watchAdvance: () => watchOverlayToggle("provinceDetailOverlay", () => {
                    const step = steps[currentStepIdx];
                    if (step && step.id === "world_villages") refreshCurrentStepView(step);
                }),
                handSide: () => (isDetailOverlayOpen("provinceDetailOverlay") ? "bottom" : "right"),
            },
            {
                id: "world_sects",
                kicker: "WORLD",
                title: () => (isDetailOverlayOpen("sectDetailOverlay") ? "Inside a Sect" : "Great Sects & Missions"),
                body: () => (isDetailOverlayOpen("sectDetailOverlay")
                    ? "Use these tabs to read sect History, inspect Ranks, accept Quests (including delivery and attribute-gated pickup missions), and speak with members in Dialogue."
                    : "Use the Action button on the map to switch to the Sect Domain. Tap any sect pin to join, earn Merit, climb ranks, and take sect quests including delivery and attribute-gated pickup missions."),
                hint: () => (isDetailOverlayOpen("sectDetailOverlay")
                    ? "Press Finish when you are ready to begin your journey."
                    : "Try tapping a sect pin, or press Finish."),
                target: () => {
                    if (isDetailOverlayOpen("sectDetailOverlay")) {
                        return pickFirstUsable([
                            "#sectDetailOverlay .sect-tab-bar",
                            "#sectDetailOverlay .sect-right-topbar",
                            "#sectDetailOverlay",
                        ]);
                    }
                    return pickFirstUsable([
                        "#sectMapPins .sect-map-pin",
                        "#sectMapPins button",
                        "#sectMapLayer",
                        "#cityRoute",
                    ]);
                },
                interactive: true,
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("hunting");
                    safeShowWorldMap("sects");
                },
                watchAdvance: () => watchOverlayToggle("sectDetailOverlay", () => {
                    const step = steps[currentStepIdx];
                    if (step && step.id === "world_sects") refreshCurrentStepView(step);
                }),
                handSide: () => (isDetailOverlayOpen("sectDetailOverlay") ? "bottom" : "right"),
            },
        ];
    }

    let steps = [];

    function ensureOverlay() {
        if (overlayEl) return overlayEl;

        overlayEl = document.createElement("div");
        overlayEl.id = "tutorialOverlay";
        overlayEl.className = "tutorial-overlay hidden";
        overlayEl.setAttribute("role", "dialog");
        overlayEl.setAttribute("aria-modal", "false");
        overlayEl.setAttribute("aria-label", "Interactive game tutorial");

        spotlightEl = document.createElement("div");
        spotlightEl.id = "tutorialSpotlight";
        spotlightEl.className = "tutorial-spotlight";

        handEl = document.createElement("div");
        handEl.id = "tutorialHand";
        handEl.className = "tutorial-hand";
        handEl.setAttribute("aria-hidden", "true");
        handEl.innerHTML = `
            <span class="tutorial-tap-ripple"></span>
            <span class="tutorial-hand-inner">
                <svg viewBox="0 0 64 64" width="52" height="52" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="tutHandGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#fff4d1"/>
                            <stop offset="55%" stop-color="#f0d396"/>
                            <stop offset="100%" stop-color="#c99c4d"/>
                        </linearGradient>
                    </defs>
                    <g fill="url(#tutHandGrad)" stroke="#1b2621" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
                        <path d="M27 8 C23.5 8 21 10.5 21 14 L21 31 L16.5 28 C13.5 26 9.5 27.5 8.5 31 C7.8 33.4 9 35.8 11.2 37.5 L23 48 C26.5 52 30.8 54 36 54 L41 54 C48 54 53 48.5 53 41.5 L53 31 C53 27.5 50.5 25 47.5 25 C46 25 44.6 25.6 43.6 26.6 C42.8 24 40.6 22 37.8 22 C36.2 22 34.8 22.6 33.8 23.6 L33.8 14 C33.8 10.5 31 8 27 8 Z"/>
                        <line x1="34" y1="24" x2="34" y2="33" stroke="#7d5c25" stroke-width="2"/>
                        <line x1="43" y1="27" x2="43" y2="34" stroke="#7d5c25" stroke-width="2"/>
                    </g>
                    <circle cx="27" cy="12" r="2.2" fill="#ffffff" opacity="0.75"/>
                </svg>
            </span>
        `;

        cardEl = document.createElement("div");
        cardEl.id = "tutorialCard";
        cardEl.className = "tutorial-card";

        const topRow = document.createElement("div");
        topRow.className = "tutorial-card-top";
        kickerEl = document.createElement("span");
        kickerEl.className = "tutorial-kicker";
        counterEl = document.createElement("span");
        counterEl.className = "tutorial-counter";
        topRow.append(kickerEl, counterEl);

        titleEl = document.createElement("h3");
        titleEl.className = "tutorial-title";

        bodyEl = document.createElement("p");
        bodyEl.className = "tutorial-body";

        hintEl = document.createElement("p");
        hintEl.className = "tutorial-hint hidden";

        const actions = document.createElement("div");
        actions.className = "tutorial-actions";

        skipBtn = document.createElement("button");
        skipBtn.type = "button";
        skipBtn.className = "w3-button tutorial-btn tutorial-btn-skip";
        skipBtn.textContent = "Skip";
        skipBtn.onclick = () => finishTutorial(true);

        const navGroup = document.createElement("div");
        navGroup.className = "tutorial-nav-group";

        backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "w3-button tutorial-btn tutorial-btn-back";
        backBtn.textContent = "Back";
        backBtn.onclick = () => goToStep(currentStepIdx - 1);

        nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "w3-button tutorial-btn tutorial-btn-next";
        nextBtn.textContent = "Next";
        nextBtn.onclick = () => {
            if (currentStepIdx >= steps.length - 1) {
                finishTutorial(false);
            } else {
                goToStep(currentStepIdx + 1);
            }
        };

        navGroup.append(backBtn, nextBtn);
        actions.append(skipBtn, navGroup);
        cardEl.append(topRow, titleEl, bodyEl, hintEl, actions);
        overlayEl.append(spotlightEl, handEl, cardEl);
        document.body.appendChild(overlayEl);

        return overlayEl;
    }

    function setTargetCursorFeedback(el) {
        if (activeTargetEl && activeTargetEl !== el && activeTargetEl.classList) {
            activeTargetEl.classList.remove("tutorial-clickable-target");
        }
        const step = steps[currentStepIdx];
        const canClickAdvance = Boolean(step && (step.clickableAdvance || step.requireTabClick));
        if (el && el.classList) {
            el.classList.toggle("tutorial-clickable-target", canClickAdvance);
        }
    }

    function clearWatchers() {
        if (typeof activeCleanup === "function") {
            try { activeCleanup(); } catch (_) {}
            activeCleanup = null;
        }
        if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = null;
        }
        if (advanceTimer) {
            clearTimeout(advanceTimer);
            advanceTimer = null;
        }
        if (activeTargetEl && activeTargetEl.classList) {
            activeTargetEl.classList.remove("tutorial-clickable-target");
        }
    }

    function scrollTargetIntoView(el) {
        if (!el) return;
        try {
            const rect = el.getBoundingClientRect();
            const outOfView = rect.top < 24 || rect.bottom > window.innerHeight - 24 || rect.left < 16 || rect.right > window.innerWidth - 16;
            if (outOfView) {
                el.scrollIntoView({ behavior: "auto", block: "center", inline: "center" });
            }
        } catch (_) {}
    }

    function positionOverlayForTarget(step, el, instant) {
        if (!isRunning || !overlayEl) return;
        const zoom = getUiZoom();
        const vw = window.innerWidth / zoom;
        const vh = window.innerHeight / zoom;
        const mobile = isMobileUI();
        const pad = mobile ? 5 : 7;

        let rect = null;
        if (el && isElementUsable(el)) {
            const raw = el.getBoundingClientRect();
            rect = {
                left: raw.left / zoom,
                top: raw.top / zoom,
                right: raw.right / zoom,
                bottom: raw.bottom / zoom,
                width: raw.width / zoom,
                height: raw.height / zoom,
            };
        }

        let spotBox = null;
        let handBox = null;
        if (!rect) {
            lastSpotBox = null;
            spotlightEl.classList.add("is-hidden");
            handEl.classList.add("is-hidden");
        } else {
            spotlightEl.classList.remove("is-hidden");
            handEl.classList.remove("is-hidden");

            const sl = Math.max(4, rect.left - pad);
            const st = Math.max(4, rect.top - pad);
            const sw = Math.max(24, Math.min(vw - sl - 4, rect.width + pad * 2));
            const sh = Math.max(24, Math.min(vh - st - 4, rect.height + pad * 2));
            spotBox = { left: sl, top: st, right: sl + sw, bottom: st + sh, width: sw, height: sh };
            lastSpotBox = spotBox;

            if (instant) {
                spotlightEl.classList.add("is-instant");
                handEl.classList.add("is-instant");
            } else {
                spotlightEl.classList.remove("is-instant");
                handEl.classList.remove("is-instant");
            }

            spotlightEl.style.left = `${sl}px`;
            spotlightEl.style.top = `${st}px`;
            spotlightEl.style.width = `${sw}px`;
            spotlightEl.style.height = `${sh}px`;

            // Point fingertip accurately without covering centered pin artwork/labels
            const handSize = isPortraitMobileUI() ? 44 : 52;
            const tipOffsetX = handSize * (27 / 64);
            const tipOffsetY = handSize * (10 / 64);
            const isMapPin = Boolean(el && el.matches && el.matches(".mortal-pin, .sect-map-pin, #mortalProvincePins button, #sectMapPins button"));
            const fracX = isMapPin ? 0.78 : 0.52;
            const fracY = isMapPin ? 0.68 : 0.58;
            const tipX = Math.max(22, Math.min(vw - 26, rect.left + Math.min(rect.width * fracX, Math.max(22, rect.width - 10))));
            const tipY = Math.max(22, Math.min(vh - 26, rect.top + Math.min(rect.height * fracY, Math.max(18, rect.height - 6))));

            const handX = tipX - tipOffsetX;
            const handY = tipY - tipOffsetY;
            handBox = {
                left: handX,
                top: handY,
                right: handX + handSize,
                bottom: handY + handSize,
            };

            handEl.style.transform = `translate3d(${Math.round(handX)}px, ${Math.round(handY)}px, 0)`;
            lastHandPos = { x: handX, y: handY };
        }

        // Card positioning: both desktop and mobile place beside or directly adjacent to the spotlight
        cardEl.classList.toggle("is-mobile", mobile);
        const margin = mobile ? 8 : 16;
        const gap = mobile ? 10 : 18;
        cardEl.style.maxWidth = `${Math.max(210, Math.round(vw - margin * 2))}px`;
        cardEl.style.visibility = "hidden";
        cardEl.style.left = "0px";
        cardEl.style.top = "0px";
        cardEl.style.bottom = "";
        cardEl.style.right = "";

        const measureAtWidth = (targetWidth) => {
            cardEl.style.width = targetWidth ? `${Math.round(targetWidth)}px` : "";
            const r = cardEl.getBoundingClientRect();
            const fallbackW = targetWidth || (mobile ? Math.min(330, vw - margin * 2) : 330);
            return {
                cw: (r.width / zoom) || fallbackW,
                ch: (r.height / zoom) || 165,
            };
        };

        const overlapArea = (a, b) => {
            if (!a || !b) return 0;
            const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
            const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
            return ix * iy;
        };

        const clamp = (val, min, max) => Math.max(min, Math.min(Math.max(min, max), val));

        const defaultDim = measureAtWidth(mobile ? Math.min(330, Math.max(200, vw - margin * 2)) : null);
        let chosenW = mobile ? Math.min(330, Math.max(200, vw - margin * 2)) : null;
        let cx = clamp((vw - defaultDim.cw) / 2, margin, vw - defaultDim.cw - margin);
        let cy = clamp((vh - defaultDim.ch) * (mobile ? 0.45 : 0.7), margin, vh - defaultDim.ch - margin);

        if (rect) {
            const targetBox = spotBox || rect;
            const preferredSide = typeof step.handSide === "function" ? step.handSide() : (step.handSide || "right");
            const targetCenterX = rect.left + rect.width / 2;
            const targetCenterY = rect.top + rect.height / 2;
            const candidates = [];

            const addCandidate = (side, rawX, rawY, dim, widthSetting) => {
                const maxX = Math.max(margin, vw - dim.cw - margin);
                const maxY = Math.max(margin, vh - dim.ch - margin);
                const x = clamp(rawX, margin, maxX);
                const y = clamp(rawY, margin, maxY);
                const cardBox = { left: x, top: y, right: x + dim.cw, bottom: y + dim.ch };
                const spotOverlap = overlapArea(cardBox, targetBox);
                const handOverlap = overlapArea(cardBox, handBox);
                const cardCenterX = x + dim.cw / 2;
                const cardCenterY = y + dim.ch / 2;
                const dist = Math.hypot(cardCenterX - targetCenterX, cardCenterY - targetCenterY);
                const matchesPref = (
                    (side === "right" && preferredSide === "right") ||
                    (side === "left" && preferredSide === "left") ||
                    (side === "bottom" && preferredSide === "bottom") ||
                    (side === "above" && (preferredSide === "top" || preferredSide === "above"))
                );
                const sidePref = (
                    (side === "left" || side === "right") &&
                    preferredSide !== "bottom" &&
                    preferredSide !== "top" &&
                    preferredSide !== "above"
                );
                const score =
                    spotOverlap * 1000 +
                    handOverlap * 140 +
                    (matchesPref ? 0 : 80) +
                    (sidePref ? -25 : 0) +
                    dist * 0.25;
                candidates.push({ side, x, y, widthSetting, cw: dim.cw, ch: dim.ch, spotOverlap, handOverlap, score });
            };

            if (mobile) {
                const availRight = vw - targetBox.right - gap - margin;
                if (availRight >= 170) {
                    const sideW = Math.min(255, Math.max(170, Math.floor(availRight)));
                    const dim = measureAtWidth(sideW);
                    addCandidate("right", targetBox.right + gap, targetCenterY - dim.ch / 2, dim, sideW);
                }

                const availLeft = targetBox.left - gap - margin;
                if (availLeft >= 170) {
                    const sideW = Math.min(255, Math.max(170, Math.floor(availLeft)));
                    const dim = measureAtWidth(sideW);
                    addCandidate("left", targetBox.left - gap - dim.cw, targetCenterY - dim.ch / 2, dim, sideW);
                }

                const stackW = Math.min(330, Math.max(200, Math.floor(vw - margin * 2)));
                const stackDim = measureAtWidth(stackW);
                if (targetBox.bottom + gap + stackDim.ch + margin <= vh || targetBox.bottom < vh * 0.72) {
                    addCandidate("bottom", targetCenterX - stackDim.cw / 2, targetBox.bottom + gap, stackDim, stackW);
                }
                if (targetBox.top - gap - stackDim.ch >= margin || targetBox.top > vh * 0.28) {
                    addCandidate("above", targetCenterX - stackDim.cw / 2, targetBox.top - gap - stackDim.ch, stackDim, stackW);
                }
            } else {
                const dim = defaultDim;
                if (targetBox.right + gap + dim.cw + margin <= vw) {
                    addCandidate("right", targetBox.right + gap, targetCenterY - dim.ch / 2, dim, null);
                }
                if (targetBox.left - gap - dim.cw >= margin) {
                    addCandidate("left", targetBox.left - gap - dim.cw, targetCenterY - dim.ch / 2, dim, null);
                }
                if (targetBox.bottom + gap + dim.ch + margin <= vh) {
                    addCandidate("bottom", targetCenterX - dim.cw / 2, targetBox.bottom + gap, dim, null);
                }
                if (targetBox.top - gap - dim.ch >= margin) {
                    addCandidate("above", targetCenterX - dim.cw / 2, targetBox.top - gap - dim.ch, dim, null);
                }

                if (!candidates.length) {
                    addCandidate("right", targetBox.right + gap, targetCenterY - dim.ch / 2, dim, null);
                    addCandidate("left", targetBox.left - gap - dim.cw, targetCenterY - dim.ch / 2, dim, null);
                    addCandidate("bottom", targetCenterX - dim.cw / 2, targetBox.bottom + gap, dim, null);
                    addCandidate("above", targetCenterX - dim.cw / 2, targetBox.top - gap - dim.ch, dim, null);
                }
            }

            if (candidates.length) {
                candidates.sort((a, b) => a.score - b.score);
                const best = candidates[0];
                chosenW = best.widthSetting;
                cx = best.x;
                cy = best.y;
            }
        }

        cardEl.style.width = chosenW ? `${Math.round(chosenW)}px` : "";
        cardEl.style.left = `${Math.round(cx)}px`;
        cardEl.style.top = `${Math.round(cy)}px`;
        cardEl.style.visibility = "visible";

        // Allow clicks through overlay directly on interactive steps
        overlayEl.classList.toggle("is-interactive", Boolean(step.interactive));
    }

    function scheduleReposition() {
        if (!isRunning || rafId) return;
        rafId = window.requestAnimationFrame(() => {
            rafId = null;
            if (!isRunning) return;
            const step = steps[currentStepIdx];
            if (!step) return;
            const target = pickFirstUsable(step.target);
            activeTargetEl = target;
            positionOverlayForTarget(step, target, true);
        });
    }

    function goToStep(index) {
        if (!isRunning) return;
        clearWatchers();

        if (index < 0) index = 0;
        if (index >= steps.length) {
            finishTutorial(false);
            return;
        }
        currentStepIdx = index;
        lastAdvanceToken = -1;
        const step = steps[currentStepIdx];

        if (typeof step.setup === "function") {
            try { step.setup(); } catch (_) {}
        }

        // Wait a tick for tab/map DOM updates and visibility toggles to settle
        settleTimer = window.setTimeout(() => {
            settleTimer = null;
            if (!isRunning) return;

            const kickerText = typeof step.kicker === "function" ? step.kicker() : step.kicker;
            const titleText = typeof step.title === "function" ? step.title() : step.title;
            const bodyText = typeof step.body === "function" ? step.body() : step.body;
            const hintText = typeof step.hint === "function" ? step.hint() : step.hint;
            kickerEl.textContent = kickerText || "GUIDE";
            counterEl.textContent = `${currentStepIdx + 1} / ${steps.length}`;
            titleEl.textContent = titleText;
            bodyEl.textContent = bodyText;

            if (hintText) {
                hintEl.textContent = hintText;
                hintEl.classList.remove("hidden");
            } else {
                hintEl.textContent = "";
                hintEl.classList.add("hidden");
            }

            backBtn.disabled = currentStepIdx === 0;
            nextBtn.textContent = currentStepIdx === steps.length - 1 ? "Finish" : "Next";

            const target = pickFirstUsable(step.target);
            setTargetCursorFeedback(target);
            activeTargetEl = target;
            if (target) scrollTargetIntoView(target);

            window.requestAnimationFrame(() => {
                if (!isRunning) return;
                const finalTarget = pickFirstUsable(step.target) || activeTargetEl;
                setTargetCursorFeedback(finalTarget);
                activeTargetEl = finalTarget;
                const isFirstPlacement = lastHandPos === null;
                positionOverlayForTarget(step, finalTarget, isFirstPlacement);
            });

            if (typeof step.watchAdvance === "function") {
                activeCleanup = step.watchAdvance(() => {
                    goToStep(currentStepIdx + 1);
                });
            }
        }, 90);
    }

    function isPointInsideSpot(clientX, clientY) {
        if (!lastSpotBox || !Number.isFinite(clientX) || !Number.isFinite(clientY)) return false;
        const zoom = getUiZoom();
        const x = clientX / zoom;
        const y = clientY / zoom;
        return x >= lastSpotBox.left && x <= lastSpotBox.right && y >= lastSpotBox.top && y <= lastSpotBox.bottom;
    }

    function triggerStepAdvance(delayMs = 0) {
        if (!isRunning || lastAdvanceToken === currentStepIdx) return;
        lastAdvanceToken = currentStepIdx;
        if (advanceTimer) {
            clearTimeout(advanceTimer);
            advanceTimer = null;
        }
        if (delayMs > 0) {
            advanceTimer = window.setTimeout(() => {
                advanceTimer = null;
                if (isRunning) goToStep(currentStepIdx + 1);
            }, delayMs);
        } else {
            goToStep(currentStepIdx + 1);
        }
    }

    function handleTutorialPointerDown() {
        const infoDlg = document.getElementById("effectInfoDialog");
        hadOpenInfoDialogOnPointerDown = Boolean(infoDlg && infoDlg.open);
    }

    function handleTutorialCaptureClick(ev) {
        if (!isRunning || !ev.target) return;
        if (cardEl && cardEl.contains(ev.target)) return;
        const step = steps[currentStepIdx];
        if (!step) return;
        if (typeof step.interceptRawClick === "function" && step.interceptRawClick()) {
            const insideTarget = (activeTargetEl && activeTargetEl.contains(ev.target)) || isPointInsideSpot(ev.clientX, ev.clientY);
            if (insideTarget) {
                ev.preventDefault();
                ev.stopPropagation();
                triggerStepAdvance(0);
            }
        }
    }

    function handleTutorialDocumentClick(ev) {
        if (!isRunning || !ev.target) return;
        if (cardEl && cardEl.contains(ev.target)) return;
        if (askOverlayEl && askOverlayEl.contains(ev.target)) return;
        if (hadOpenInfoDialogOnPointerDown) {
            hadOpenInfoDialogOnPointerDown = false;
            return;
        }
        if (ev.target.closest && ev.target.closest(".qi-richness-info-button, .mobile-info-button, .lineage-info-btn")) {
            return;
        }

        const step = steps[currentStepIdx];
        if (!step) return;

        if (step.requireTabClick) {
            const tabSel = `.tabButton[onclick*="'${step.requireTabClick}'"]`;
            const clickedTab = ev.target.closest ? ev.target.closest(tabSel) : null;
            const insideSpot = (activeTargetEl && activeTargetEl.contains(ev.target)) || isPointInsideSpot(ev.clientX, ev.clientY);
            if (clickedTab || insideSpot) {
                if (!clickedTab) {
                    safeSetTab(step.requireTabClick);
                }
                triggerStepAdvance(120);
            }
            return;
        }

        if (step.id === "job_pick" || step.id === "paths_pick") {
            const barSelector = step.id === "job_pick" ? "#jobTable .progress-bar" : "#skillTable .progress-bar";
            const clickedBar = ev.target.closest ? ev.target.closest(barSelector) : null;
            if (clickedBar) {
                triggerStepAdvance(240);
                return;
            }
            if ((activeTargetEl && activeTargetEl.contains(ev.target)) || isPointInsideSpot(ev.clientX, ev.clientY)) {
                triggerStepAdvance(80);
            }
            return;
        }

        if (step.clickableAdvance) {
            if ((activeTargetEl && activeTargetEl.contains(ev.target)) || isPointInsideSpot(ev.clientX, ev.clientY)) {
                triggerStepAdvance(60);
            }
        }
    }

    function bindGlobalListeners() {
        window.addEventListener("resize", scheduleReposition, { passive: true });
        window.addEventListener("orientationchange", scheduleReposition, { passive: true });
        window.addEventListener("scroll", scheduleReposition, { passive: true, capture: true });
        document.addEventListener("pointerdown", handleTutorialPointerDown, true);
        document.addEventListener("click", handleTutorialCaptureClick, true);
        document.addEventListener("click", handleTutorialDocumentClick, false);
        document.addEventListener("keydown", handleKeydown);
    }

    function unbindGlobalListeners() {
        window.removeEventListener("resize", scheduleReposition);
        window.removeEventListener("orientationchange", scheduleReposition);
        window.removeEventListener("scroll", scheduleReposition, true);
        document.removeEventListener("pointerdown", handleTutorialPointerDown, true);
        document.removeEventListener("click", handleTutorialCaptureClick, true);
        document.removeEventListener("click", handleTutorialDocumentClick, false);
        document.removeEventListener("keydown", handleKeydown);
    }

    function handleKeydown(ev) {
        if (!isRunning) return;
        if (ev.key === "Escape") {
            finishTutorial(true);
        } else if (ev.key === "ArrowRight") {
            if (currentStepIdx >= steps.length - 1) finishTutorial(false);
            else goToStep(currentStepIdx + 1);
        } else if (ev.key === "ArrowLeft" && currentStepIdx > 0) {
            goToStep(currentStepIdx - 1);
        }
    }

    function finishTutorial(skipped) {
        if (!isRunning) return;
        isRunning = false;
        clearWatchers();
        unbindGlobalListeners();
        lastHandPos = null;
        lastSpotBox = null;
        lastAdvanceToken = -1;
        activeTargetEl = null;

        if (overlayEl) {
            overlayEl.classList.add("hidden");
            overlayEl.classList.remove("is-interactive");
        }

        // Restore clean default view on Job tab
        safeCloseSubPanels();
        safeShowWorldMap("mortal");
        safeSetTab("jobs");
        if (typeof window.showJobs === "function") window.showJobs("normal");

        if (typeof gameData !== "undefined") {
            gameData.tutorialCompleted = true;
        }
        if (typeof saveGameData === "function") saveGameData();
        if (typeof showToast === "function") {
            showToast(
                skipped
                    ? "Tutorial skipped. Replay it anytime from Settings."
                    : "Tutorial complete! Replay it anytime from Settings."
            );
        }
        if (typeof window.playUiSfx === "function") {
            window.playUiSfx(skipped ? "subtab" : "upgrade");
        }
        if (typeof window.resumePendingEncounter === "function" && typeof gameData !== "undefined" && gameData.pendingExtremeEncounter) {
            window.setTimeout(() => {
                if (typeof window.resumePendingEncounter === "function") window.resumePendingEncounter();
            }, 250);
        }
    }

    function closeTutorialPrompt(markSkipped) {
        if (askOverlayEl) {
            askOverlayEl.classList.add("hidden");
        }
        if (markSkipped) {
            if (typeof gameData !== "undefined") {
                gameData.tutorialCompleted = true;
            }
            if (typeof saveGameData === "function") saveGameData();
            if (typeof showToast === "function") {
                showToast("You can replay the tutorial anytime from Settings.");
            }
            if (typeof window.playUiSfx === "function") {
                window.playUiSfx("subtab");
            }
            if (typeof window.resumePendingEncounter === "function" && typeof gameData !== "undefined" && gameData.pendingExtremeEncounter) {
                window.setTimeout(() => {
                    if (typeof window.resumePendingEncounter === "function") window.resumePendingEncounter();
                }, 250);
            }
        }
    }

    function ensureAskOverlay() {
        if (askOverlayEl) return askOverlayEl;
        askOverlayEl = document.createElement("div");
        askOverlayEl.id = "tutorialAskOverlay";
        askOverlayEl.className = "tutorial-ask-overlay hidden";
        askOverlayEl.setAttribute("role", "dialog");
        askOverlayEl.setAttribute("aria-modal", "true");
        askOverlayEl.setAttribute("aria-labelledby", "tutorialAskTitle");

        const box = document.createElement("div");
        box.className = "tutorial-ask-card";

        const kicker = document.createElement("div");
        kicker.className = "tutorial-kicker";
        kicker.textContent = "CULTIVATION GUIDE";

        const title = document.createElement("h3");
        title.id = "tutorialAskTitle";
        title.className = "tutorial-title";
        title.textContent = "Play Tutorial?";

        const desc = document.createElement("p");
        desc.className = "tutorial-body";
        desc.textContent = "Would you like a quick interactive guide through Jobs, Attributes, Paths, the Market, Villages, and Sects before you begin?";

        const btnRow = document.createElement("div");
        btnRow.className = "tutorial-ask-actions";

        const skipChoiceBtn = document.createElement("button");
        skipChoiceBtn.type = "button";
        skipChoiceBtn.className = "w3-button tutorial-btn tutorial-btn-skip";
        skipChoiceBtn.textContent = "No, Just Play";
        skipChoiceBtn.onclick = () => closeTutorialPrompt(true);

        const playChoiceBtn = document.createElement("button");
        playChoiceBtn.type = "button";
        playChoiceBtn.className = "w3-button tutorial-btn tutorial-btn-next";
        playChoiceBtn.textContent = "Yes, Play Tutorial";
        playChoiceBtn.onclick = () => {
            closeTutorialPrompt(false);
            startTutorial(true);
        };

        btnRow.append(skipChoiceBtn, playChoiceBtn);
        box.append(kicker, title, desc, btnRow);
        askOverlayEl.appendChild(box);
        document.body.appendChild(askOverlayEl);
        return askOverlayEl;
    }

    function promptStartTutorial() {
        if (isRunning) return;
        const ov = ensureAskOverlay();
        ov.classList.remove("hidden");
    }

    function startTutorial(force = false) {
        if (isRunning) return;
        if (!force && typeof gameData !== "undefined" && gameData.tutorialCompleted) return;
        if (document.querySelector("#darkMerchantDialog[open], #tricksterDialog[open], #seniorDialog[open], #bossBattleDialog[open]")) {
            return;
        }
        if (typeof window.closeMajorEvent === "function") window.closeMajorEvent(true);
        const rewardBanner = document.getElementById("rewardEventBanner");
        if (rewardBanner) {
            rewardBanner.classList.remove("visible");
            rewardBanner.setAttribute("aria-hidden", "true");
        }
        closeTutorialPrompt(false);
        ensureOverlay();
        steps = buildSteps().filter((step) => (typeof step.when === "function" ? step.when() : true));
        currentStepIdx = 0;
        lastHandPos = null;
        lastSpotBox = null;
        lastAdvanceToken = -1;
        isRunning = true;
        overlayEl.classList.remove("hidden");
        bindGlobalListeners();
        goToStep(0);
    }

    function maybeStartFirstTimeTutorial() {
        if (typeof gameData === "undefined") return;
        if (gameData.tutorialCompleted) return;
        const playSec = Number(gameData.lifetimePlaySeconds) || 0;
        const rebirths = Number(gameData.rebirthOneCount) || 0;
        if (playSec > 45 || rebirths > 0) return;
        promptStartTutorial();
    }

    function isTutorialRunning() {
        return isRunning;
    }

    function isTutorialBlockingEncounters() {
        if (isRunning) return true;
        return Boolean(askOverlayEl && !askOverlayEl.classList.contains("hidden"));
    }

    window.startTutorial = startTutorial;
    window.promptStartTutorial = promptStartTutorial;
    window.stopTutorial = () => finishTutorial(true);
    window.maybeStartFirstTimeTutorial = maybeStartFirstTimeTutorial;
    window.isTutorialRunning = isTutorialRunning;
    window.isTutorialBlockingEncounters = isTutorialBlockingEncounters;
})();
