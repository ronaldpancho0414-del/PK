/* MISC -> Consumables Tab & Permanent Alchemy Buff Engine
   - Tracks owned brewed elixirs/pills inside gameData.consumables
   - Tracks per-recipe consumption count in gameData.consumablesConsumed
   - Computes permanent bonuses in gameData.consumableBonuses:
       1st consumption grants 100% of elixir value;
       each subsequent copy grants 15% / (1 + 0.12 * (priorCount - 1)) diminishing stack
   - Explicit Search button, Favorites pinned on top, Highest specific-buff sorting, 25 per page
   Zero em-dashes. */
(function () {
    "use strict";

    const CONSUMABLES_PAGE_SIZE = 25;

    let conSearchDraft = "";
    let conSearchApplied = "";
    let conSortMode = "fav_newest";
    let conPage = 1;
    let conMobileSearchOpen = false;

    function fmtNum(n) {
        return typeof format === "function" ? format(n) : String(n);
    }

    function ensureConsumableState() {
        if (typeof gameData === "undefined") return;
        if (!gameData.consumables || typeof gameData.consumables !== "object") gameData.consumables = {};
        if (!gameData.consumablesConsumed || typeof gameData.consumablesConsumed !== "object") gameData.consumablesConsumed = {};
        if (!gameData.consumableBonuses || typeof gameData.consumableBonuses !== "object") {
            gameData.consumableBonuses = {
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
        }
        if (!gameData.currentCycleConsumableBonuses || typeof gameData.currentCycleConsumableBonuses !== "object") {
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
        }
        const defaults = ["strength", "vitality", "dodge", "xpMultiplier", "qiMultiplier", "incomeMultiplier", "epiphanyBonus", "lifespanBonus", "hpRegenBonus"];
        defaults.forEach(k => {
            if (!Number.isFinite(gameData.consumableBonuses[k]) || gameData.consumableBonuses[k] < 0) {
                gameData.consumableBonuses[k] = 0;
            }
            if (!Number.isFinite(gameData.currentCycleConsumableBonuses[k]) || gameData.currentCycleConsumableBonuses[k] < 0) {
                gameData.currentCycleConsumableBonuses[k] = 0;
            }
        });
    }

    function getConsumableBonuses() {
        ensureConsumableState();
        return typeof gameData !== "undefined" ? gameData.consumableBonuses : {
            strength: 0, vitality: 0, dodge: 0, xpMultiplier: 0,
            qiMultiplier: 0, incomeMultiplier: 0, epiphanyBonus: 0, lifespanBonus: 0, hpRegenBonus: 0,
        };
    }

    function resolveElixirMeta(recipeId) {
        const numericId = Number(recipeId);
        let rec = null;
        if (typeof window.getApothecaryHistoryEntry === "function") {
            rec = window.getApothecaryHistoryEntry(numericId);
        } else if (typeof gameData !== "undefined" && Array.isArray(gameData.apothecaryHistory)) {
            rec = gameData.apothecaryHistory.find(e => e && Number(e.recipeId) === numericId) || null;
        }
        if (rec && typeof window.decodeRecordedElixir === "function") {
            return { elixir: window.decodeRecordedElixir(rec), rec };
        }
        const elixir = typeof window.decodeRecipeFromId === "function" ? window.decodeRecipeFromId(numericId) : null;
        return { elixir, rec };
    }

    function computeGainForNUses(baseVal, priorConsumed, uses) {
        let total = 0;
        let stepPrior = priorConsumed;
        for (let i = 0; i < uses; i++) {
            if (stepPrior === 0) {
                total += baseVal;
            } else {
                const factor = 0.15 / (1 + 0.12 * (stepPrior - 1));
                total += baseVal * factor;
            }
            stepPrior += 1;
        }
        return total;
    }

    function formatFlatDelta(v) {
        const num = Number(v) || 0;
        if (num <= 0) return "0";
        if (num >= 10) return fmtNum(Math.round(num * 10) / 10);
        const oneDec = Math.round(num * 10) / 10;
        if (oneDec >= 0.1) return fmtNum(oneDec);
        const twoDec = Math.round(num * 100) / 100;
        return fmtNum(Math.max(0.01, twoDec));
    }

    function formatPctDelta(v, baseDecimals = 1) {
        const num = Number(v) || 0;
        if (num <= 0) return "0";
        const pct = num * 100;
        for (let d = baseDecimals; d <= 4; d++) {
            const s = pct.toFixed(d).replace(/\.?0+$/, "");
            if (s && s !== "0") return s;
        }
        return "0.0001";
    }

    function formatStatDelta(statType, gain) {
        if (statType === "strength") return `+${formatFlatDelta(gain)} STR`;
        if (statType === "vitality") return `+${formatFlatDelta(gain)} VIT`;
        if (statType === "dodge") return `+${formatPctDelta(gain, 2)}% DDG`;
        if (statType === "qiMultiplier") return `+${formatPctDelta(gain, 1)}% Qi/d`;
        if (statType === "xpMultiplier") return `+${formatPctDelta(gain, 1)}% XP`;
        if (statType === "incomeMultiplier") return `+${formatPctDelta(gain, 1)}% SS`;
        if (statType === "epiphanyBonus") return `+${formatPctDelta(gain, 1)}% Epiphany`;
        if (statType === "hpRegenBonus") return `+${formatPctDelta(gain, 2)}% HP Regen`;
        return `+${formatFlatDelta(gain)} Max Age`;
    }

    function consumeElixir(recipeId, count = 1) {
        ensureConsumableState();
        const key = String(recipeId);
        const owned = Math.max(0, Math.floor(Number(gameData.consumables[key]) || 0));
        const toConsume = Math.min(owned, Math.max(1, Math.floor(count)));
        if (toConsume <= 0) return false;

        const { elixir } = resolveElixirMeta(recipeId);
        if (!elixir) return false;

        const prior = Math.max(0, Math.floor(Number(gameData.consumablesConsumed[key]) || 0));
        const gain = computeGainForNUses(elixir.value, prior, toConsume);

        gameData.consumables[key] = owned - toConsume;
        if (gameData.consumables[key] <= 0) delete gameData.consumables[key];
        gameData.consumablesConsumed[key] = prior + toConsume;
        gameData.consumableBonuses[elixir.statType] = (gameData.consumableBonuses[elixir.statType] || 0) + gain;
        if (typeof checkAchievements === "function") checkAchievements();
        if (!gameData.currentCycleConsumableBonuses) gameData.currentCycleConsumableBonuses = { strength: 0, vitality: 0, dodge: 0, xpMultiplier: 0, qiMultiplier: 0, incomeMultiplier: 0, epiphanyBonus: 0, lifespanBonus: 0, hpRegenBonus: 0 };
        gameData.currentCycleConsumableBonuses[elixir.statType] = (gameData.currentCycleConsumableBonuses[elixir.statType] || 0) + gain;

        if (elixir.statType === "vitality" && typeof getAttributes === "function") {
            const newMax = getAttributes().maxHealth;
            if (gameData.playerHp > 0) gameData.playerHp = Math.min(newMax, gameData.playerHp + Math.round(gain * 20));
        }

        if (typeof window.playUiSfx === "function") window.playUiSfx("equip");
        const fmtGain = formatStatDelta(elixir.statType, gain);
        if (typeof showToast === "function") {
            showToast(`Consumed ${toConsume}x ${elixir.name} · Permanent ${fmtGain}!`);
        }
        if (typeof addStoryEntry === "function") {
            addStoryEntry(`Consumed ${toConsume}x ${elixir.name} and refined permanent ${fmtGain}.`, true, "story");
        }

        renderInventoryConsumables();
        if (typeof updateUI === "function") updateUI();
        if (typeof saveGameData === "function") saveGameData();
        return true;
    }

    function consumeAllElixir(recipeId) {
        ensureConsumableState();
        const key = String(recipeId);
        const owned = Math.max(0, Math.floor(Number(gameData.consumables[key]) || 0));
        if (owned <= 0) return false;
        return consumeElixir(recipeId, owned);
    }

    function openCurrentCycleBonusesModal(triggerBtn) {
        ensureConsumableState();
        const cb = gameData.currentCycleConsumableBonuses || {};
        const dialog = document.getElementById("materialInfoDialog");
        if (!dialog) return;

        const iconEl = document.getElementById("materialInfoIcon");
        if (iconEl) iconEl.innerHTML = typeof window.getElixirIconSvg === "function" ? window.getElixirIconSvg({ tier: "Legendary", name: "Current Life" }) : "";
        const titleEl = document.getElementById("materialInfoTitle");
        if (titleEl) titleEl.textContent = "Current Life Alchemy Bonuses";
        const metaEl = document.getElementById("materialInfoMeta");
        if (metaEl) {
            metaEl.textContent = "Accumulated from elixirs consumed during this mortal life. Resets on rebirth.";
        }
        const loreEl = document.getElementById("materialInfoHistory");
        if (loreEl) {
            const list = [
                `Strength: +${formatFlatDelta(cb.strength || 0)}`,
                `Vitality: +${formatFlatDelta(cb.vitality || 0)}`,
                `Dodge: +${((cb.dodge || 0) * 100).toFixed(2).replace(/\.?0+$/, "")}%`,
                `Qi/Day: +${((cb.qiMultiplier || 0) * 100).toFixed(1).replace(/\.0$/, "")}%`,
                `XP Multiplier: +${((cb.xpMultiplier || 0) * 100).toFixed(1).replace(/\.0$/, "")}%`,
                `Spirit Stone Income: +${((cb.incomeMultiplier || 0) * 100).toFixed(1).replace(/\.0$/, "")}%`,
                `Epiphany: +${((cb.epiphanyBonus || 0) * 100).toFixed(1).replace(/\.0$/, "")}%`,
                `Lifespan: +${Math.round((cb.lifespanBonus || 0) * 10) / 10}y`,
                `HP Regen: +${((cb.hpRegenBonus || 0) * 100).toFixed(2).replace(/\.?0+$/, "")}%/150d (Max 75% total)`,
            ];
            loreEl.textContent = list.join(" · ");
        }
        const sellAllBtn = document.getElementById("materialInfoSellAllBtn");
        if (sellAllBtn) sellAllBtn.classList.add("hidden");

        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        if (typeof toggleAnchoredInfo === "function" && triggerBtn) {
            toggleAnchoredInfo(triggerBtn, dialog, "right");
        } else if (!dialog.open) {
            dialog.show();
        }
    }

    function openConsumableInfoDialog(recipeId, triggerBtn) {
        ensureConsumableState();
        const key = String(recipeId);
        const owned = Math.max(0, Math.floor(Number(gameData.consumables[key]) || 0));
        const consumed = Math.max(0, Math.floor(Number(gameData.consumablesConsumed[key]) || 0));
        const { elixir, rec } = resolveElixirMeta(recipeId);
        if (!elixir) return;

        const dialog = document.getElementById("materialInfoDialog");
        if (!dialog) return;

        const nextGain = computeGainForNUses(elixir.value, consumed, 1);
        const herbsUsed = (rec?.herbIds || []).map(id => window.getHerbById?.(id)?.name).filter(Boolean).join(" + ");

        const iconEl = document.getElementById("materialInfoIcon");
        if (iconEl) iconEl.innerHTML = typeof window.getElixirIconSvg === "function" ? window.getElixirIconSvg(elixir) : "";
        const titleEl = document.getElementById("materialInfoTitle");
        if (titleEl) titleEl.textContent = elixir.name;
        const metaEl = document.getElementById("materialInfoMeta");
        if (metaEl) {
            const btMeta = elixir.breakthroughEligible
                ? ` · Breakthrough: +${Math.round((elixir.breakthroughBonus || 0) * 100)}%`
                : "";
            metaEl.textContent = `${elixir.tier} Elixir · Owned: x${fmtNum(owned)} · Consumed: ${fmtNum(consumed)}x · Next Sip: ${formatStatDelta(elixir.statType, nextGain)}${btMeta}`;
        }
        const loreEl = document.getElementById("materialInfoHistory");
        if (loreEl) {
            loreEl.textContent = herbsUsed
                ? `${elixir.description} Recipe: ${herbsUsed}.`
                : elixir.description;
        }
        const sellAllBtn = document.getElementById("materialInfoSellAllBtn");
        if (sellAllBtn) sellAllBtn.classList.add("hidden");

        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        if (typeof toggleAnchoredInfo === "function" && triggerBtn) {
            toggleAnchoredInfo(triggerBtn, dialog, "right");
        } else if (!dialog.open) {
            dialog.show();
        }
    }

    function ensureConsumablesShell(container) {
        if (container.dataset.conShellReady === "1" && container.querySelector("#consumablesGrid")) {
            return;
        }
        const sortOptions = [
            { val: "fav_newest", label: "Sort: Favorites & Recent" },
            { val: "first_sip", label: "Sort: Unconsumed 100% First" },
            { val: "rarity", label: "Sort: Highest Rarity" },
            { val: "qty", label: "Sort: Most Owned" },
            { val: "stat_strength", label: "Highest: Strength" },
            { val: "stat_vitality", label: "Highest: Vitality" },
            { val: "stat_dodge", label: "Highest: Dodge %" },
            { val: "stat_qi", label: "Highest: Qi/day %" },
            { val: "stat_xp", label: "Highest: XP Multi %" },
            { val: "stat_ss", label: "Highest: SS Income %" },
            { val: "stat_epiphany", label: "Highest: Epiphany %" },
            { val: "stat_lifespan", label: "Highest: Lifespan" },
            { val: "stat_hpregen", label: "Highest: HP Regen %" },
        ];

        const shortSortOptions = [
            { val: "fav_newest", label: "Fav & New" },
            { val: "first_sip", label: "Fresh 100%" },
            { val: "rarity", label: "Rarity" },
            { val: "qty", label: "Most Owned" },
            { val: "stat_strength", label: "STR" },
            { val: "stat_vitality", label: "VIT" },
            { val: "stat_dodge", label: "Dodge" },
            { val: "stat_qi", label: "Qi/day" },
            { val: "stat_xp", label: "XP %" },
            { val: "stat_ss", label: "SS %" },
            { val: "stat_epiphany", label: "Epiphany" },
            { val: "stat_lifespan", label: "Lifespan" },
            { val: "stat_hpregen", label: "Regen %" },
        ];

        container.innerHTML = `
            <div class="inventory-heading con-top-heading-row">
                <h2 class="con-heading-title">Consumables</h2>
                <div class="con-toolbar-inline">
                    <div class="con-search-desktop">
                        <input id="conSearchInput" type="search" class="apo-search-input con-search-input" placeholder="Search..." value="${conSearchDraft.replace(/"/g, "&quot;")}">
                        <button id="conSearchBtn" type="button" class="w3-button apo-search-go-btn con-ctrl-btn">Search</button>
                    </div>
                    <button id="conMobileSearchToggle" type="button" class="w3-button apo-search-go-btn con-ctrl-btn con-search-mobile-btn" aria-label="Search consumables" aria-expanded="false">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.2" y2="16.2"></line></svg>
                        <span>Search</span>
                    </button>
                    <select id="conSortSel" class="apo-select-ctrl con-sort-select" aria-label="Sort consumables">${shortSortOptions.map((o, idx) => `<option value="${o.val}" title="${sortOptions[idx].label}">${o.label}</option>`).join("")}</select>
                    <button id="conBonusesBtn" type="button" class="w3-button apo-search-go-btn con-ctrl-btn con-bonuses-btn" title="View Current-Life Bonuses">Bonuses</button>
                </div>
            </div>
            <div id="conMobileSearchPanel" class="con-mobile-search-panel hidden">
                <input id="conMobileSearchInput" type="search" class="apo-search-input con-search-input" placeholder="Search pill, herb, buff or rarity..." value="${conSearchDraft.replace(/"/g, "&quot;")}">
                <button id="conMobileSearchGoBtn" type="button" class="w3-button apo-search-go-btn con-ctrl-btn">Go</button>
                <button id="conMobileSearchClearBtn" type="button" class="w3-button apo-search-go-btn con-ctrl-btn hidden">Clear</button>
            </div>
            <div id="consumablesGrid" class="inventory-list materials-item-list"></div>
            <div id="consumablesPager" class="apo-history-pager hidden">
                <button type="button" id="conPrevBtn" class="w3-button apo-page-btn">Prev 25</button>
                <span id="conPagerText"></span>
                <button type="button" id="conNextBtn" class="w3-button apo-page-btn">Next 25</button>
            </div>
        `;
        container.dataset.conShellReady = "1";

        const applySearch = (val) => {
            conSearchDraft = val;
            conSearchApplied = val;
            conPage = 1;
            if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
            renderInventoryConsumables();
        };

        const bonusesBtn = container.querySelector("#conBonusesBtn");
        if (bonusesBtn) bonusesBtn.onclick = () => openCurrentCycleBonusesModal(bonusesBtn);

        const sInput = container.querySelector("#conSearchInput");
        if (sInput) {
            sInput.oninput = e => { conSearchDraft = e.target.value; };
            sInput.onkeydown = e => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    applySearch(conSearchDraft);
                }
            };
        }
        const sBtn = container.querySelector("#conSearchBtn");
        if (sBtn) sBtn.onclick = () => applySearch(conSearchDraft);

        const mobToggle = container.querySelector("#conMobileSearchToggle");
        if (mobToggle) {
            mobToggle.onclick = () => {
                conMobileSearchOpen = !conMobileSearchOpen;
                renderInventoryConsumables();
                if (conMobileSearchOpen) {
                    const mi = container.querySelector("#conMobileSearchInput");
                    if (mi) mi.focus();
                }
            };
        }
        const mInput = container.querySelector("#conMobileSearchInput");
        if (mInput) {
            mInput.oninput = e => { conSearchDraft = e.target.value; };
            mInput.onkeydown = e => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    applySearch(conSearchDraft);
                }
            };
        }
        const mGo = container.querySelector("#conMobileSearchGoBtn");
        if (mGo) mGo.onclick = () => applySearch(conSearchDraft);
        const mClear = container.querySelector("#conMobileSearchClearBtn");
        if (mClear) {
            mClear.onclick = () => {
                conMobileSearchOpen = false;
                applySearch("");
            };
        }

        const sortSel = container.querySelector("#conSortSel");
        if (sortSel) {
            sortSel.onchange = e => {
                conSortMode = e.target.value;
                conPage = 1;
                renderInventoryConsumables();
            };
        }
        const prevBtn = container.querySelector("#conPrevBtn");
        const nextBtn = container.querySelector("#conNextBtn");
        if (prevBtn) prevBtn.onclick = () => { conPage = Math.max(1, conPage - 1); renderInventoryConsumables(); };
        if (nextBtn) nextBtn.onclick = () => { conPage = Math.max(1, conPage + 1); renderInventoryConsumables(); };
    }

    function renderInventoryConsumables() {
        const container = document.getElementById("miscConsumablesSection");
        if (!container) return;
        ensureConsumableState();
        ensureConsumablesShell(container);

        const rawEntries = Object.entries(gameData.consumables || {})
            .map(([key, qty]) => {
                const count = Math.max(0, Math.floor(Number(qty) || 0));
                if (count <= 0) return null;
                const recipeId = Number(key);
                const { elixir, rec } = resolveElixirMeta(recipeId);
                if (!elixir) return null;
                const prior = Math.max(0, Math.floor(Number(gameData.consumablesConsumed?.[key]) || 0));
                return { key, recipeId, count, elixir, rec, prior, pinned: Boolean(rec?.pinned) };
            })
            .filter(Boolean);

        const statSortMap = {
            stat_strength: "strength",
            stat_vitality: "vitality",
            stat_dodge: "dodge",
            stat_qi: "qiMultiplier",
            stat_xp: "xpMultiplier",
            stat_ss: "incomeMultiplier",
            stat_epiphany: "epiphanyBonus",
            stat_lifespan: "lifespanBonus",
            stat_hpregen: "hpRegenBonus",
        };

        let filtered = rawEntries.slice();
        const q = conSearchApplied.trim().toLowerCase();
        if (q) {
            filtered = filtered.filter(({ elixir, rec }) => {
                const herbHit = (rec?.herbIds || []).some(id => (window.getHerbById?.(id)?.name || "").toLowerCase().includes(q));
                return elixir.name.toLowerCase().includes(q)
                    || elixir.tier.toLowerCase().includes(q)
                    || elixir.statLabel.toLowerCase().includes(q)
                    || elixir.seal.toLowerCase().includes(q)
                    || herbHit;
            });
        }

        filtered.sort((a, c) => {
            const pinDiff = (c.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
            if (pinDiff !== 0) return pinDiff;

            const specificStat = statSortMap[conSortMode];
            if (specificStat) {
                const aMatch = a.elixir.statType === specificStat ? a.elixir.value : -1;
                const cMatch = c.elixir.statType === specificStat ? c.elixir.value : -1;
                if (cMatch !== aMatch) return cMatch - aMatch;
            }
            if (conSortMode === "rarity") {
                if (c.elixir.tierIdx !== a.elixir.tierIdx) return c.elixir.tierIdx - a.elixir.tierIdx;
                return c.elixir.value - a.elixir.value;
            }
            if (conSortMode === "qty") {
                return c.count - a.count;
            }
            if (conSortMode === "first_sip") {
                const aFresh = a.prior === 0 ? 1 : 0;
                const cFresh = c.prior === 0 ? 1 : 0;
                if (cFresh !== aFresh) return cFresh - aFresh;
                return c.elixir.tierIdx - a.elixir.tierIdx;
            }
            return (c.rec?.lastBrewedAt || c.recipeId) - (a.rec?.lastBrewedAt || a.recipeId);
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / CONSUMABLES_PAGE_SIZE));
        if (conPage > totalPages) conPage = totalPages;
        if (conPage < 1) conPage = 1;
        const start = (conPage - 1) * CONSUMABLES_PAGE_SIZE;
        const visible = filtered.slice(start, start + CONSUMABLES_PAGE_SIZE);

        // Update only changed toolbar state (keeps input focus and DOM nodes intact)
        const sInput = container.querySelector("#conSearchInput");
        if (sInput && document.activeElement !== sInput && sInput.value !== conSearchDraft) sInput.value = conSearchDraft;
        const mInput = container.querySelector("#conMobileSearchInput");
        if (mInput && document.activeElement !== mInput && mInput.value !== conSearchDraft) mInput.value = conSearchDraft;
        const sortSel = container.querySelector("#conSortSel");
        if (sortSel && sortSel.value !== conSortMode) sortSel.value = conSortMode;
        const mobToggle = container.querySelector("#conMobileSearchToggle");
        if (mobToggle) {
            mobToggle.classList.toggle("is-active", Boolean(conSearchApplied || conMobileSearchOpen));
            mobToggle.setAttribute("aria-expanded", conMobileSearchOpen ? "true" : "false");
        }
        const mobPanel = container.querySelector("#conMobileSearchPanel");
        if (mobPanel) mobPanel.classList.toggle("hidden", !conMobileSearchOpen);
        const mClear = container.querySelector("#conMobileSearchClearBtn");
        if (mClear) mClear.classList.toggle("hidden", !conSearchApplied);

        const pager = container.querySelector("#consumablesPager");
        const pagerText = container.querySelector("#conPagerText");
        const prevBtn = container.querySelector("#conPrevBtn");
        const nextBtn = container.querySelector("#conNextBtn");
        if (pager) pager.classList.toggle("hidden", filtered.length <= CONSUMABLES_PAGE_SIZE);
        if (prevBtn) prevBtn.disabled = conPage <= 1;
        if (nextBtn) nextBtn.disabled = conPage >= totalPages;
        if (pagerText) {
            const pText = `${visible.length ? start + 1 : 0}-${start + visible.length} of ${filtered.length} · Page ${conPage}/${totalPages}`;
            if (pagerText.textContent !== pText) pagerText.textContent = pText;
        }

        const grid = container.querySelector("#consumablesGrid");
        if (!grid) return;
        const frag = document.createDocumentFragment();
        if (!visible.length) {
            const empty = document.createElement("div");
            empty.className = "inventory-empty-notice materials-empty-note";
            empty.textContent = rawEntries.length
                ? "No consumables match your search filter."
                : "No brewed pills or elixirs yet. Visit an Apothecary in Mortal Village, Jadewood Forest, Azure River City, or Cloudveil Summit.";
            frag.appendChild(empty);
            grid.replaceChildren(frag);
            return;
        }

        visible.forEach(({ recipeId, count, elixir, prior, pinned }) => {
            const tierSlug = (elixir.tier || "common").toLowerCase();
            const nextGain = computeGainForNUses(elixir.value, prior, 1);
            const allGain = computeGainForNUses(elixir.value, prior, count);
            const isFirst = prior === 0;

            const card = document.createElement("article");
            card.className = `inventory-card tier-${tierSlug}${pinned ? " is-pinned-consumable" : ""}`;

            card.innerHTML = `
                <div class="inventory-card-header">
                    <h4 class="inventory-card-title">${pinned ? "★ " : ""}${elixir.name} x${fmtNum(count)}</h4>
                    <div class="inventory-card-header-meta">
                        <span class="item-tier inventory-card-tier">${elixir.tier}</span>
                    </div>
                </div>
                <div class="inventory-card-body">
                    <div class="inventory-card-icon-col">
                        <div class="inventory-card-icon-box tier-${tierSlug}">${typeof window.getElixirIconSvg === "function" ? window.getElixirIconSvg(elixir) : ""}</div>
                    </div>
                    <div class="inventory-card-info-col">
                        <p class="inventory-card-description">${elixir.description}</p>
                        <div class="inventory-card-effects">
                            <span class="effect-tag ${isFirst ? "con-tag-first" : "con-tag-repeat"}">${isFirst ? `First Use: ${formatStatDelta(elixir.statType, nextGain)} (100%)` : `Next Repeat: ${formatStatDelta(elixir.statType, nextGain)}`}</span>
                            <span class="effect-tag">Taken: ${fmtNum(prior)}x</span>
                            ${elixir.breakthroughEligible ? `<span class="effect-tag con-tag-breakthrough">Breakthrough +${Math.round((elixir.breakthroughBonus || 0) * 100)}%</span>` : ""}
                        </div>
                    </div>
                </div>
                <div class="inventory-card-actions">
                    <button type="button" class="w3-button equip-button material-info-btn con-info-btn">Info</button>
                    <button type="button" class="w3-button con-use-btn">Consume</button>
                    ${count > 1 ? `<button type="button" class="w3-button con-use-all-btn" title="Total: ${formatStatDelta(elixir.statType, allGain)}">Use All (${fmtNum(count)})</button>` : ""}
                </div>
            `;

            const infoBtn = card.querySelector(".con-info-btn");
            infoBtn.onclick = () => openConsumableInfoDialog(recipeId, infoBtn);
            card.querySelector(".con-use-btn").onclick = () => consumeElixir(recipeId, 1);
            const allBtn = card.querySelector(".con-use-all-btn");
            if (allBtn) allBtn.onclick = () => consumeAllElixir(recipeId);

            frag.appendChild(card);
        });
        grid.replaceChildren(frag);
    }

    window.consumeElixir = consumeElixir;
    window.consumeAllElixir = consumeAllElixir;
    window.getConsumableBonuses = getConsumableBonuses;
    window.renderInventoryConsumables = renderInventoryConsumables;
})();
