(function () {
    "use strict";

    let isRunning = false;
    let currentStepIdx = 0;
    let rafId = null;
    let settleTimer = null;
    let activeCleanup = null;
    let activeTargetEl = null;
    let lastHandPos = null;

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

    function buildSteps() {
        return [
            {
                id: "job_tab",
                kicker: "JOB",
                title: "Start with Your Job",
                body: "This is the Job tab. Jobs earn Spiritual Stones and build your early foundation every in-game day.",
                target: () => document.getElementById("jobTabButton"),
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("jobs");
                    if (typeof window.showJobs === "function") window.showJobs("normal");
                },
                handSide: "bottom",
            },
            {
                id: "job_pick",
                kicker: "JOB",
                title: "Click a Job Bar to Select It",
                body: "Tap any job progress bar to switch to that job. As it fills, the stage rises and your daily pay improves.",
                hint: "Try clicking a job bar now, or press Next.",
                target: [
                    "#jobTable tbody tr .progress-bar",
                    "#jobsNormal .table-scroll",
                    "#jobs",
                ],
                interactive: true,
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("jobs");
                    if (typeof window.showJobs === "function") window.showJobs("normal");
                },
                watchAdvance: (advance) => {
                    const table = document.getElementById("jobTable");
                    if (!table) return () => {};
                    const handler = (ev) => {
                        if (ev.target && ev.target.closest(".progress-bar")) {
                            window.setTimeout(() => {
                                if (isRunning) advance();
                            }, 350);
                        }
                    };
                    table.addEventListener("click", handler);
                    return () => table.removeEventListener("click", handler);
                },
                handSide: "right",
            },
            {
                id: "job_effect",
                kicker: "JOB",
                title: "Stage & Daily Effect",
                body: "Beside each job bar you see its current Stage and Effect, such as how many Spiritual Stones or bonuses it provides each day.",
                target: [
                    "#jobTable tbody tr td.value",
                    "#jobTable thead th.valueType",
                    "#jobTable tbody tr",
                ],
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
                body: "Upkeep shows any daily cost charged while active. XP Gain shows how fast the stage levels each day, and Needed shows how much XP remains. On mobile, swipe the table sideways to inspect extra columns.",
                target: [
                    "#jobTable tbody tr td.task-upkeep",
                    "#jobTable thead th[data-mobile-label='Upkeep']",
                    "#jobTable tbody tr td.xpGain",
                    "#jobsNormal .table-scroll",
                ],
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
                target: [".economy-list", ".sidebar-panel"],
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
                target: ["#quickTaskDisplay", ".sidebar-panel"],
                handSide: "right",
            },
            {
                id: "attributes",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "LEFT PANEL"),
                title: "Combat Attributes",
                body: "STR raises attack power, VIT boosts max health and survival, DDG gives a chance to evade hits, and HP is your combat health pool for hunts and duels.",
                target: () => (isPortraitMobileUI() ? document.querySelector(".mobile-attributes") : document.querySelector(".attribute-summary")),
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "realm_card",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "HEADER"),
                title: "Realm, Qi & Insight",
                body: "This tracks your cultivation Realm, Stage, Spirit Qi gain per day, and Insight (Meditation plus Concentration). Fill the bar to break through higher realms.",
                target: [".realm-card"],
                handSide: "bottom",
            },
            {
                id: "xp_multi",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "BOOST EFFECT"),
                title: "XP Multiplier",
                body: "This multiplier speeds up leveling for Jobs and Paths. It grows from gear, Foundation, Meditation, residences, and upgrades. Tap the small exclamation icon beside any stat for its exact breakdown.",
                target: () => (isPortraitMobileUI() ? document.querySelector(".mobile-focus") : document.getElementById("sidebarXpMultiplier")),
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "qi_epiphany",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "BOOST EFFECT"),
                title: "Qi Richness & Epiphany",
                body: "Qi Richness scales your daily Qi gain based on where you cultivate. Epiphany boosts rare sudden insights during practice. Tap their exclamation icons anytime to inspect sources.",
                target: [
                    "#sidebarQiRichness",
                    "#sidebarEpiphany",
                    "#mobileStatus",
                ],
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "events_dao",
                kicker: () => (isPortraitMobileUI() ? "TOP STATUS" : "BOOST EFFECT"),
                title: "World Events & Dao Essence",
                body: "Random world events temporarily boost or challenge your economy and training. Dao Essence is permanent rebirth currency earned when you ascend via ASC.",
                target: () => {
                    if (isPortraitMobileUI()) return document.getElementById("sidebarEventReadout") || document.getElementById("sidebarDaoEssence");
                    return document.getElementById("sidebarDaoEssence") || document.getElementById("sidebarEventReadout");
                },
                handSide: () => (isPortraitMobileUI() ? "bottom" : "right"),
            },
            {
                id: "time_array",
                kicker: "LEFT PANEL",
                title: "Time Array Speedup",
                body: "Activate the Time Array once unlocked to accelerate in-game days, speeding up XP, Qi, and daily income all at once.",
                target: ["#timeWarping", ".sidebar-panel"],
                handSide: "right",
            },
            {
                id: "paths_tab",
                kicker: "PATHS",
                title: "Next: Your Paths",
                body: "Open Paths to train martial arts, body tempering, meditation, and special techniques that raise your stats, Qi, and multipliers.",
                target: () => document.querySelector(".tabButton[onclick*=\"'skills'\"]"),
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("skills");
                    if (typeof window.showSkills === "function") window.showSkills("normal");
                },
                handSide: "bottom",
            },
            {
                id: "paths_pick",
                kicker: "PATHS",
                title: "Click a Path Bar to Train It",
                body: "Just like Jobs, click any Path bar to train it. Check the Effect, Upkeep, and XP columns to balance passive bonuses against your daily Spiritual Stones.",
                hint: "Try clicking a path bar now, or press Next.",
                target: [
                    "#skillTable tbody tr .progress-bar",
                    "#skillsNormal .table-scroll",
                    "#skills",
                ],
                interactive: true,
                setup: () => {
                    safeSetTab("skills");
                    if (typeof window.showSkills === "function") window.showSkills("normal");
                },
                watchAdvance: (advance) => {
                    const table = document.getElementById("skillTable");
                    if (!table) return () => {};
                    const handler = (ev) => {
                        if (ev.target && ev.target.closest(".progress-bar")) {
                            window.setTimeout(() => {
                                if (isRunning) advance();
                            }, 350);
                        }
                    };
                    table.addEventListener("click", handler);
                    return () => table.removeEventListener("click", handler);
                },
                handSide: "right",
            },
            {
                id: "market_tab",
                kicker: "MARKET",
                title: "Visit the Market",
                body: "The Market lets you spend Spiritual Stones on residences, tools, treasures, and rotating gear.",
                target: () => document.getElementById("shopTabButton"),
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("shop");
                    if (isMobileUI() && typeof window.showMarket === "function") window.showMarket("misc");
                },
                handSide: "bottom",
            },
            {
                id: "market_misc",
                kicker: "MARKET",
                title: "Attuned Treasures & Upkeep",
                body: "Residences, attendants, and treasures grant strong passive effects while attuned, and charge a small daily Upkeep shown on the right.",
                target: ["#itemTable tbody tr", "#marketMisc", "#shop"],
                setup: () => {
                    safeSetTab("shop");
                    if (isMobileUI() && typeof window.showMarket === "function") window.showMarket("misc");
                },
                handSide: "bottom",
            },
            {
                id: "market_items",
                kicker: "MARKET",
                title: "Rotating Shop Items",
                body: "Here you can buy weapons, armor, relics, and herbs before the restock timer resets. On mobile, switch between Misc and Items using the buttons at the top of Market.",
                target: ["#marketItemList", "#marketItems", "#shop"],
                setup: () => {
                    safeSetTab("shop");
                    if (isMobileUI() && typeof window.showMarket === "function") window.showMarket("items");
                },
                handSide: "bottom",
            },
            {
                id: "world_tab",
                kicker: "WORLD",
                title: "Explore the World",
                body: "Open World to travel between villages, hunt spirit beasts, gather herbs, visit blacksmiths and shrines, and join powerful sects.",
                target: () => document.getElementById("miscTabButton"),
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("hunting");
                    safeShowWorldMap("mortal");
                },
                handSide: "bottom",
            },
            {
                id: "world_villages",
                kicker: "WORLD",
                title: "Villages & Villagers",
                body: "Tap any village pin on the Mortal Realm map to enter. Inside you can hunt, work activities, forge gear, brew pills, raise villager favorability, and accept rotating villager quests.",
                target: [
                    "#mortalProvincePins .mortal-pin",
                    "#mortalProvincePins button",
                    "#cityRoute",
                ],
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("hunting");
                    safeShowWorldMap("mortal");
                },
                handSide: "bottom",
            },
            {
                id: "world_sects",
                kicker: "WORLD",
                title: "Great Sects & Missions",
                body: "Use the Action button on the map to switch to the Sect Domain. Tap any sect pin to join, earn Merit, climb ranks, and take sect quests including delivery and attribute-gated pickup missions.",
                target: [
                    "#sectMapPins .sect-map-pin",
                    "#sectMapPins button",
                    "#sectMapLayer",
                    "#cityRoute",
                ],
                setup: () => {
                    safeCloseSubPanels();
                    safeSetTab("hunting");
                    safeShowWorldMap("sects");
                },
                handSide: "bottom",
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

    function clearWatchers() {
        if (typeof activeCleanup === "function") {
            try { activeCleanup(); } catch (_) {}
            activeCleanup = null;
        }
        if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = null;
        }
    }

    function scrollTargetIntoView(el) {
        if (!el) return;
        try {
            const rect = el.getBoundingClientRect();
            const outOfView = rect.top < 24 || rect.bottom > window.innerHeight - 24 || rect.left < 16 || rect.right > window.innerWidth - 16;
            if (outOfView) {
                el.scrollIntoView({ behavior: "auto", block: "center", inline: "nearest" });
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

        if (!rect) {
            spotlightEl.classList.add("is-hidden");
            handEl.classList.add("is-hidden");
        } else {
            spotlightEl.classList.remove("is-hidden");
            handEl.classList.remove("is-hidden");

            const sl = Math.max(4, rect.left - pad);
            const st = Math.max(4, rect.top - pad);
            const sw = Math.min(vw - sl - 4, rect.width + pad * 2);
            const sh = Math.min(vh - st - 4, rect.height + pad * 2);

            if (instant) {
                spotlightEl.classList.add("is-instant");
                handEl.classList.add("is-instant");
            } else {
                spotlightEl.classList.remove("is-instant");
                handEl.classList.remove("is-instant");
            }

            spotlightEl.style.left = `${sl}px`;
            spotlightEl.style.top = `${st}px`;
            spotlightEl.style.width = `${Math.max(24, sw)}px`;
            spotlightEl.style.height = `${Math.max(24, sh)}px`;

            // Point fingertip directly near the target center/edge matching desktop (52px) vs mobile (44px) hand SVG
            const handSize = isPortraitMobileUI() ? 44 : 52;
            const tipOffsetX = handSize * (27 / 64);
            const tipOffsetY = handSize * (10 / 64);
            const tipX = Math.max(22, Math.min(vw - 26, rect.left + Math.min(rect.width * 0.52, Math.max(22, rect.width - 14))));
            const tipY = Math.max(22, Math.min(vh - 26, rect.top + Math.min(rect.height * 0.58, Math.max(18, rect.height - 6))));

            const handX = tipX - tipOffsetX;
            const handY = tipY - tipOffsetY;

            handEl.style.transform = `translate3d(${Math.round(handX)}px, ${Math.round(handY)}px, 0)`;
            lastHandPos = { x: handX, y: handY };
        }

        // Card positioning: mobile docks neatly opposite the spotlight; desktop places cleanly beside the spotlight
        cardEl.classList.toggle("is-mobile", mobile);
        cardEl.style.maxWidth = `${Math.max(240, Math.round(vw - 20))}px`;
        cardEl.style.visibility = "hidden";
        cardEl.style.left = "0px";
        cardEl.style.top = "0px";
        cardEl.style.bottom = "";
        cardEl.style.right = "";

        const cardRect = cardEl.getBoundingClientRect();
        const cw = (cardRect.width / zoom) || (mobile ? vw - 24 : 330);
        const ch = (cardRect.height / zoom) || 175;
        const margin = mobile ? 10 : 16;

        let cx = (vw - cw) / 2;
        let cy = vh - ch - margin;

        if (mobile) {
            const targetCenterY = rect ? (rect.top + rect.height / 2) : vh * 0.35;
            if (targetCenterY > vh * 0.52) {
                // Target is lower half, put card cleanly near top
                cy = margin;
            } else {
                // Target is upper half, put card cleanly at bottom
                cy = vh - ch - margin;
            }
            cx = Math.max(margin, (vw - cw) / 2);
        } else if (rect) {
            const side = typeof step.handSide === "function" ? step.handSide() : (step.handSide || "right");
            const fitsRight = rect.right + margin + cw + 12 <= vw;
            const fitsLeft = rect.left - margin - cw - 12 >= 0;
            const fitsBelow = rect.bottom + margin + ch + 12 <= vh;
            const fitsAbove = rect.top - margin - ch - 12 >= 0;

            if (side === "right" && fitsRight) {
                cx = rect.right + 18;
                cy = rect.top + (rect.height - ch) / 2;
            } else if (side === "bottom" && fitsBelow) {
                cx = rect.left + (rect.width - cw) / 2;
                cy = rect.bottom + 20;
            } else if (fitsRight) {
                cx = rect.right + 18;
                cy = rect.top + (rect.height - ch) / 2;
            } else if (fitsBelow) {
                cx = rect.left + (rect.width - cw) / 2;
                cy = rect.bottom + 20;
            } else if (fitsLeft) {
                cx = rect.left - cw - 18;
                cy = rect.top + (rect.height - ch) / 2;
            } else if (fitsAbove) {
                cx = rect.left + (rect.width - cw) / 2;
                cy = rect.top - ch - 20;
            } else {
                cx = vw - cw - margin;
                cy = vh - ch - margin;
            }

            cx = Math.max(margin, Math.min(vw - cw - margin, cx));
            cy = Math.max(margin, Math.min(vh - ch - margin, cy));
        }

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
        const step = steps[currentStepIdx];

        if (typeof step.setup === "function") {
            try { step.setup(); } catch (_) {}
        }

        // Wait a tick for tab/map DOM updates and visibility toggles to settle
        settleTimer = window.setTimeout(() => {
            settleTimer = null;
            if (!isRunning) return;

            const kickerText = typeof step.kicker === "function" ? step.kicker() : step.kicker;
            kickerEl.textContent = kickerText || "GUIDE";
            counterEl.textContent = `${currentStepIdx + 1} / ${steps.length}`;
            titleEl.textContent = step.title;
            bodyEl.textContent = step.body;

            if (step.hint) {
                hintEl.textContent = step.hint;
                hintEl.classList.remove("hidden");
            } else {
                hintEl.textContent = "";
                hintEl.classList.add("hidden");
            }

            backBtn.disabled = currentStepIdx === 0;
            nextBtn.textContent = currentStepIdx === steps.length - 1 ? "Finish" : "Next";

            const target = pickFirstUsable(step.target);
            activeTargetEl = target;
            if (target) scrollTargetIntoView(target);

            window.requestAnimationFrame(() => {
                if (!isRunning) return;
                const finalTarget = pickFirstUsable(step.target) || activeTargetEl;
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

    function bindGlobalListeners() {
        window.addEventListener("resize", scheduleReposition, { passive: true });
        window.addEventListener("orientationchange", scheduleReposition, { passive: true });
        window.addEventListener("scroll", scheduleReposition, { passive: true, capture: true });
        document.addEventListener("keydown", handleKeydown);
    }

    function unbindGlobalListeners() {
        window.removeEventListener("resize", scheduleReposition);
        window.removeEventListener("orientationchange", scheduleReposition);
        window.removeEventListener("scroll", scheduleReposition, true);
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
    }

    function startTutorial(force = false) {
        if (isRunning) return;
        if (!force && typeof gameData !== "undefined" && gameData.tutorialCompleted) return;
        ensureOverlay();
        steps = buildSteps();
        currentStepIdx = 0;
        lastHandPos = null;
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
        startTutorial(false);
    }

    function isTutorialRunning() {
        return isRunning;
    }

    window.startTutorial = startTutorial;
    window.stopTutorial = () => finishTutorial(true);
    window.maybeStartFirstTimeTutorial = maybeStartFirstTimeTutorial;
    window.isTutorialRunning = isTutorialRunning;
})();
