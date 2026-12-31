/* Emberlands Shrine: Bloodline & Talent Awakening (Tier 7-1), 1x Per-Life Reroll + Compare Modal,
   Timed Medicinal Dust Blessings, HUD Sync, and Detail Modals. Zero em-dashes. */
(function () {
    "use strict";

    function hasVillageShrine(provId) {
        return provId === "emberlands" || provId === "ironcrag" || provId === "sunvale" || provId === "viema";
    }

    function ensureShrineState() {
        if (typeof gameData === "undefined") {
            return {
                bloodlineId: null,
                talentId: null,
                bloodlineRerolledThisLife: false,
                talentRerolledThisLife: false,
                pendingChoice: null,
                blessings: {},
            };
        }
        if (!gameData.shrine || typeof gameData.shrine !== "object") {
            gameData.shrine = {};
        }
        const s = gameData.shrine;
        if (s.bloodlineId !== null && (!Number.isInteger(s.bloodlineId) || s.bloodlineId < 0 || s.bloodlineId >= 700)) {
            s.bloodlineId = null;
        }
        if (s.talentId !== null && (!Number.isInteger(s.talentId) || s.talentId < 0 || s.talentId >= 1000)) {
            s.talentId = null;
        }
        s.bloodlineRerolledThisLife = Boolean(s.bloodlineRerolledThisLife);
        s.talentRerolledThisLife = Boolean(s.talentRerolledThisLife);
        if (!s.pendingChoice || typeof s.pendingChoice !== "object"
            || !["bloodline", "talent"].includes(s.pendingChoice.kind)
            || !Number.isInteger(s.pendingChoice.candidateId)) {
            s.pendingChoice = null;
        }
        if (!s.blessings || typeof s.blessings !== "object") {
            s.blessings = {};
        }
        return s;
    }

    function getDustOwned() {
        if (typeof window.getMaterialCount === "function") {
            return window.getMaterialCount("medicinal-dust");
        }
        return Math.max(0, Math.floor(Number(gameData?.materials?.["medicinal-dust"]) || 0));
    }

    function spendDust(amount) {
        const qty = Math.max(0, Math.floor(Number(amount) || 0));
        if (qty <= 0) return true;
        if (typeof window.consumeMaterial === "function") {
            return window.consumeMaterial("medicinal-dust", qty);
        }
        const cur = getDustOwned();
        if (cur < qty) return false;
        if (!gameData.materials) gameData.materials = {};
        gameData.materials["medicinal-dust"] = cur - qty;
        return true;
    }

    function getBloodQiOwned() {
        return Math.max(0, Number(gameData?.evil) || 0);
    }

    let cachedLineageKey = null;
    let cachedLineageBonuses = null;

    function getLineageBonuses() {
        const s = ensureShrineState();
        const blessings = Array.isArray(window.SHRINE_BLESSINGS) ? window.SHRINE_BLESSINGS : [];
        let activeBlessingsMask = 0;
        for (let i = 0; i < blessings.length; i++) {
            if ((Number(s.blessings?.[blessings[i].id]) || 0) > 0) {
                activeBlessingsMask |= (1 << i);
            }
        }
        const key = `${s.bloodlineId ?? ""}|${s.talentId ?? ""}|${activeBlessingsMask}|${blessings.length}`;
        if (key === cachedLineageKey && cachedLineageBonuses) {
            return cachedLineageBonuses;
        }
        const totals = {
            strMult: 0,
            vitMult: 0,
            hpMult: 0,
            dodgeAdd: 0,
            qiMult: 0,
            xpMult: 0,
            epiphanyMult: 0,
            bloodQiMult: 0,
            lifespanPct: 0,
            dropLuck: 0,
            shrineCostCut: 0,
        };
        const applyMods = mods => {
            if (!mods || typeof mods !== "object") return;
            for (const [k, v] of Object.entries(mods)) {
                if (Object.hasOwn(totals, k) && Number.isFinite(v) && v > 0) {
                    totals[k] += v;
                }
            }
        };
        const bl = s.bloodlineId !== null ? window.getBloodlineById?.(s.bloodlineId) : null;
        const tl = s.talentId !== null ? window.getTalentById?.(s.talentId) : null;
        if (bl) applyMods(bl.modifiers);
        if (tl) applyMods(tl.modifiers);

        for (let i = 0; i < blessings.length; i++) {
            const b = blessings[i];
            if ((Number(s.blessings?.[b.id]) || 0) > 0) {
                applyMods(b.modifiers);
            }
        }
        totals.dodgeAdd = Math.min(0.45, totals.dodgeAdd);
        totals.shrineCostCut = Math.min(0.5, totals.shrineCostCut);
        cachedLineageKey = key;
        cachedLineageBonuses = totals;
        return totals;
    }

    function getShrineRitualCost(kind) {
        const s = ensureShrineState();
        const bonuses = getLineageBonuses();
        const mult = Math.max(0.5, 1 - (bonuses.shrineCostCut || 0));
        const isFirst = kind === "talent" ? s.talentId === null : s.bloodlineId === null;
        const baseDust = kind === "talent" ? (isFirst ? 20 : 45) : (isFirst ? 25 : 50);
        const baseBloodQi = kind === "talent" ? (isFirst ? 8 : 20) : (isFirst ? 10 : 25);
        return {
            isFirst,
            dust: Math.max(1, Math.round(baseDust * mult)),
            bloodQi: Math.max(1, Number((baseBloodQi * mult).toFixed(1))),
        };
    }

    function getShrineBlessingCost(blessing) {
        const bonuses = getLineageBonuses();
        const mult = Math.max(0.5, 1 - (bonuses.shrineCostCut || 0));
        return Math.max(1, Math.round((blessing.dustCost || 25) * mult));
    }

    function fmtNum(val) {
        return typeof format === "function" ? format(val) : String(val);
    }

    function fmtSec(seconds) {
        const sec = Math.max(0, Math.ceil(Number(seconds) || 0));
        const m = Math.floor(sec / 60);
        const r = sec % 60;
        return m > 0 ? `${m}m ${String(r).padStart(2, "0")}s` : `${r}s`;
    }

    function buildBloodlineSigilSvg(tierNum) {
        const t = window.LINEAGE_TIERS?.[tierNum] || window.LINEAGE_TIERS?.[7] || { color: "#ffffff", accent: "#ffffff" };
        return `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet" class="bloodline-sigil-svg" aria-hidden="true">`
            + `<circle cx="32" cy="32" r="26" fill="#180d11" stroke="${t.color}" stroke-width="2.2"/>`
            + `<path d="M32 13 C32 13 18 27 18 37 A14 14 0 0 0 46 37 C46 27 32 13 32 13 Z" fill="${t.color}" opacity="0.28" stroke="${t.color}" stroke-width="1.8"/>`
            + `<path d="M32 20 C32 20 23 30 23 37 A9 9 0 0 0 41 37 C41 30 32 20 32 20 Z" fill="${t.color}" opacity="0.88"/>`
            + `<polygon points="32,27 35,34 32,42 29,34" fill="${t.accent}"/>`
            + `</svg>`;
    }

    function renderEmberlandsShrineRefresh() {
        const provOverlay = document.getElementById("provinceDetailOverlay");
        if (provOverlay && !provOverlay.classList.contains("hidden") && typeof window.renderProvincePanel === "function") {
            const meta = typeof window.getSelectedProvinceMeta === "function" ? window.getSelectedProvinceMeta() : null;
            if (meta && meta.id === "emberlands") {
                const body = document.getElementById("provinceRightBody");
                if (body && body.querySelector(".shrine-shell")) {
                    window.renderProvincePanel();
                }
            }
        }
    }

    function openShrineCompareDialog(triggerBtn = null) {
        const s = ensureShrineState();
        const pending = s.pendingChoice;
        const dialog = document.getElementById("shrineCompareDialog");
        if (!dialog || !pending) return;

        const isTalent = pending.kind === "talent";
        const curId = isTalent ? s.talentId : s.bloodlineId;
        const current = curId !== null ? (isTalent ? window.getTalentById?.(curId) : window.getBloodlineById?.(curId)) : null;
        const candidate = isTalent ? window.getTalentById?.(pending.candidateId) : window.getBloodlineById?.(pending.candidateId);
        if (!candidate) {
            s.pendingChoice = null;
            return;
        }

        const titleEl = document.getElementById("shrineCompareTitle");
        if (titleEl) {
            titleEl.textContent = isTalent ? "Compare Rolled Talent" : "Compare Rolled Bloodline";
        }
        const subEl = document.getElementById("shrineCompareSubtitle");
        if (subEl) {
            subEl.textContent = "Your per-life reroll for this slot has been used. Choose which one to bind permanently.";
        }

        const grid = document.getElementById("shrineCompareGrid");
        if (grid) {
            grid.replaceChildren();
            const renderColumn = (item, headingText, isNew) => {
                const card = document.createElement("div");
                card.className = `shrine-compare-card${isNew ? " is-candidate" : " is-current"}`;
                const tierInfo = item ? (window.LINEAGE_TIERS?.[item.tier] || window.LINEAGE_TIERS[7]) : null;
                const iconHtml = item
                    ? (isTalent ? window.getTalentIconSvg(item.id, "shrine-compare-svg") : buildBloodlineSigilSvg(item.tier))
                    : "";
                const mods = item ? window.formatLineageModifierList(item.modifiers) : [];
                card.innerHTML = `
                    <div class="shrine-compare-label">${headingText}</div>
                    <div class="shrine-compare-head">
                        <span class="shrine-compare-icon">${iconHtml}</span>
                        <div class="shrine-compare-meta">
                            <span class="shrine-tier-tag" style="color:${tierInfo ? tierInfo.color : "#ffffff"}; border-color:${tierInfo ? tierInfo.border : "rgba(255,255,255,0.35)"}; background:${tierInfo ? tierInfo.bg : "transparent"}">${tierInfo ? tierInfo.label : "Unawakened"}</span>
                            <strong class="shrine-compare-name" style="color:${tierInfo ? tierInfo.color : "#ffffff"}">${item ? item.name : "N/A"}</strong>
                        </div>
                    </div>
                    <p class="shrine-compare-lore">${item ? item.lore : "No lineage bound."}</p>
                    <ul class="shrine-mod-list">
                        ${mods.map(line => `<li>${line}</li>`).join("")}
                    </ul>
                `;
                return card;
            };
            grid.append(
                renderColumn(current, "Current Equipped", false),
                renderColumn(candidate, "New Roll", true),
            );
        }

        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        const liveBtn = triggerBtn && triggerBtn.isConnected
            ? triggerBtn
            : (document.querySelector(`[data-shrine-anchor="${pending.kind}"]`)
                || document.querySelector(`[data-shrine-anchor="compare"]`));
        if (liveBtn && liveBtn.isConnected && typeof toggleAnchoredInfo === "function") {
            dialog.classList.remove("is-centered");
            toggleAnchoredInfo(liveBtn, dialog, "left");
        } else {
            dialog.style.left = "";
            dialog.style.top = "";
            dialog.style.right = "";
            dialog.style.bottom = "";
            dialog.classList.add("is-centered");
            if (!dialog.open) {
                if (typeof dialog.showModal === "function") dialog.showModal();
                else dialog.show();
            }
        }
    }

    function resolveShrinePendingChoice(acceptNew) {
        const s = ensureShrineState();
        const pending = s.pendingChoice;
        const dialog = document.getElementById("shrineCompareDialog");
        if (!pending) {
            if (dialog?.open) dialog.close();
            return;
        }
        const isTalent = pending.kind === "talent";
        const candidate = isTalent ? window.getTalentById?.(pending.candidateId) : window.getBloodlineById?.(pending.candidateId);
        if (acceptNew && candidate) {
            if (isTalent) s.talentId = candidate.id;
            else s.bloodlineId = candidate.id;
            if (typeof addStoryEntry === "function") {
                addStoryEntry(`At the Emberlands Shrine, you bound the ${window.LINEAGE_TIERS?.[candidate.tier]?.shortLabel || ""} ${isTalent ? "Talent" : "Bloodline"}: ${candidate.name}.`);
            }
            if (typeof showToast === "function") {
                showToast(`Equipped ${candidate.name} (${window.LINEAGE_TIERS?.[candidate.tier]?.shortLabel || ""}).`);
            }
            if (typeof window.playUiSfx === "function") window.playUiSfx("equip");
        } else {
            if (typeof showToast === "function") showToast("Kept your current awakening.");
            if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        }
        s.pendingChoice = null;
        if (dialog?.open) dialog.close();
        if (typeof updateUI === "function") updateUI();
        renderEmberlandsShrineRefresh();
        if (typeof saveGameData === "function") saveGameData();
    }

    function awakenOrRerollLineage(kind) {
        if (kind !== "bloodline" && kind !== "talent") return;
        const s = ensureShrineState();
        if (s.pendingChoice && s.pendingChoice.kind === kind) {
            openShrineCompareDialog();
            return;
        }
        if (s.pendingChoice && s.pendingChoice.kind !== kind) {
            openShrineCompareDialog();
            return;
        }
        const isHere = gameData?.currentProvinceId === "emberlands";
        if (!isHere || gameData?.travelDestination) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast("Travel to Emberlands to commune at the Shrine.", true);
            return;
        }

        const isTalent = kind === "talent";
        const currentId = isTalent ? s.talentId : s.bloodlineId;
        const rerolledFlag = isTalent ? s.talentRerolledThisLife : s.bloodlineRerolledThisLife;
        if (currentId !== null && rerolledFlag) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast("You may only reroll each slot once per life.", true);
            return;
        }

        const cost = getShrineRitualCost(kind);
        if (getDustOwned() < cost.dust) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast(`Need ${fmtNum(cost.dust)} Medicinal Dust.`, true);
            return;
        }
        if (getBloodQiOwned() < cost.bloodQi) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast(`Need ${cost.bloodQi} Blood Qi.`, true);
            return;
        }

        if (!spendDust(cost.dust)) return;
        gameData.evil = Math.max(0, Number((getBloodQiOwned() - cost.bloodQi).toFixed(4)));

        const rolled = window.rollRandomLineageEntry?.(kind, currentId);
        if (!rolled) return;

        if (currentId === null) {
            if (isTalent) s.talentId = rolled.id;
            else s.bloodlineId = rolled.id;
            if (typeof addStoryEntry === "function") {
                addStoryEntry(`At the Emberlands Shrine, you awakened ${isTalent ? "Talent" : "Bloodline"}: ${rolled.name} (${window.LINEAGE_TIERS?.[rolled.tier]?.label || ""}).`);
            }
            if (typeof showToast === "function") {
                showToast(`Awakened ${rolled.name}!`);
            }
            if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
            if (typeof checkAchievements === "function") checkAchievements();
            if (typeof updateUI === "function") updateUI();
            renderEmberlandsShrineRefresh();
            if (typeof saveGameData === "function") saveGameData();
            openLineageDetailModal(kind, null);
        } else {
            if (isTalent) s.talentRerolledThisLife = true;
            else s.bloodlineRerolledThisLife = true;
            gameData.shrineRerollsCount = (gameData.shrineRerollsCount || 0) + 1;
            s.pendingChoice = { kind, candidateId: rolled.id };
            if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
            if (typeof checkAchievements === "function") checkAchievements();
            if (typeof updateUI === "function") updateUI();
            renderEmberlandsShrineRefresh();
            if (typeof saveGameData === "function") saveGameData();
            const liveAltarBtn = document.querySelector(`[data-shrine-anchor="${kind}"]`)
                || document.querySelector(`[data-shrine-anchor="compare"]`);
            openShrineCompareDialog(liveAltarBtn);
        }
    }

    function activateShrineBlessing(blessingId) {
        const blessings = Array.isArray(window.SHRINE_BLESSINGS) ? window.SHRINE_BLESSINGS : [];
        const def = blessings.find(b => b.id === blessingId);
        if (!def) return;
        const isHere = gameData?.currentProvinceId === "emberlands";
        if (!isHere || gameData?.travelDestination) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast("Travel to Emberlands to light Shrine incense.", true);
            return;
        }
        const dustCost = getShrineBlessingCost(def);
        if (getDustOwned() < dustCost) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("error");
            if (typeof showToast === "function") showToast(`Need ${fmtNum(dustCost)} Medicinal Dust.`, true);
            return;
        }
        if (!spendDust(dustCost)) return;
        const s = ensureShrineState();
        const cur = Math.max(0, Number(s.blessings[def.id]) || 0);
        const maxDur = def.durationSec * 2;
        s.blessings[def.id] = Math.min(maxDur, cur + def.durationSec);
        gameData.shrineBlessingsCount = (gameData.shrineBlessingsCount || 0) + 1;
        if (typeof window.playUiSfx === "function") window.playUiSfx("upgrade");
        if (typeof showToast === "function") {
            showToast(`${def.name} active (${fmtSec(s.blessings[def.id])}).`);
        }
        if (typeof checkAchievements === "function") checkAchievements();
        if (typeof updateUI === "function") updateUI();
        renderEmberlandsShrineRefresh();
        if (typeof saveGameData === "function") saveGameData();
    }

    let lastBlessingDomSync = 0;

    function updateShrineBlessingTimersInDom() {
        const s = ensureShrineState();
        const nodes = document.querySelectorAll("[data-shrine-blessing-timer]");
        if (!nodes.length) return;
        nodes.forEach(el => {
            const id = el.getAttribute("data-shrine-blessing-timer");
            const rem = Math.max(0, Number(s.blessings?.[id]) || 0);
            const txt = rem > 0 ? `Active · ${fmtSec(rem)}` : "Inactive";
            if (el.textContent !== txt) el.textContent = txt;
            const card = el.closest(".shrine-blessing-card");
            if (card) card.classList.toggle("is-blessing-active", rem > 0);
        });
    }

    function advanceShrineBlessings(realDeltaSec) {
        if (!Number.isFinite(realDeltaSec) || realDeltaSec <= 0) return;
        const s = ensureShrineState();
        const keys = Object.keys(s.blessings || {});
        if (!keys.length) return;
        let expiredAny = false;
        let hasActive = false;
        for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            const prev = Number(s.blessings[k]) || 0;
            if (prev <= 0) {
                delete s.blessings[k];
                continue;
            }
            const next = Math.max(0, prev - realDeltaSec);
            if (next <= 0) {
                delete s.blessings[k];
                expiredAny = true;
            } else {
                s.blessings[k] = next;
                hasActive = true;
            }
        }
        const now = performance.now();
        if (expiredAny || (hasActive && now - lastBlessingDomSync >= 450)) {
            lastBlessingDomSync = now;
            updateShrineBlessingTimersInDom();
        }
        if (expiredAny && typeof updateUI === "function") {
            updateUI();
            renderEmberlandsShrineRefresh();
        }
    }

    function resetShrineCycleState() {
        const s = ensureShrineState();
        // Bloodline and Talent persist permanently across rebirths; rerolls reset 1x per life
        s.bloodlineRerolledThisLife = false;
        s.talentRerolledThisLife = false;
        s.pendingChoice = null;
        s.blessings = {};
    }

    function openLineageDetailModal(kind, triggerBtn) {
        const dialog = document.getElementById("lineageDetailDialog");
        if (!dialog) return;
        const s = ensureShrineState();
        const isTalent = kind === "talent";

        if (s.pendingChoice && s.pendingChoice.kind === kind) {
            openShrineCompareDialog();
            return;
        }

        const entryId = isTalent ? s.talentId : s.bloodlineId;
        const entry = entryId !== null
            ? (isTalent ? window.getTalentById?.(entryId) : window.getBloodlineById?.(entryId))
            : null;
        const tierInfo = entry ? (window.LINEAGE_TIERS?.[entry.tier] || window.LINEAGE_TIERS[7]) : null;
        const rerollUsed = isTalent ? s.talentRerolledThisLife : s.bloodlineRerolledThisLife;

        const headingEl = document.getElementById("lineageDetailKindTitle");
        if (headingEl) headingEl.textContent = isTalent ? "Cultivator Talent" : "Cultivator Bloodline";

        const iconBox = document.getElementById("lineageDetailIcon");
        if (iconBox) {
            if (isTalent) {
                iconBox.classList.remove("hidden");
                iconBox.innerHTML = entry
                    ? window.getTalentIconSvg(entry.id, "lineage-detail-svg")
                    : `<div class="lineage-empty-sigil" aria-hidden="true">?</div>`;
            } else {
                iconBox.classList.remove("hidden");
                iconBox.innerHTML = entry
                    ? buildBloodlineSigilSvg(entry.tier)
                    : `<div class="lineage-empty-sigil" aria-hidden="true">?</div>`;
            }
        }

        const tierEl = document.getElementById("lineageDetailTier");
        if (tierEl) {
            tierEl.textContent = tierInfo ? tierInfo.label : "Unawakened (N/A)";
            tierEl.style.color = tierInfo ? tierInfo.color : "#ffffff";
            tierEl.style.borderColor = tierInfo ? tierInfo.border : "rgba(255,255,255,0.35)";
            tierEl.style.background = tierInfo ? tierInfo.bg : "rgba(255,255,255,0.06)";
        }

        const nameEl = document.getElementById("lineageDetailName");
        if (nameEl) {
            nameEl.textContent = entry ? entry.name : "N/A";
            nameEl.style.color = tierInfo ? tierInfo.color : "#ffffff";
        }

        const loreEl = document.getElementById("lineageDetailLore");
        if (loreEl) {
            loreEl.textContent = entry
                ? entry.lore
                : `You have not awakened a ${isTalent ? "Talent" : "Bloodline"} yet. Travel to the Emberlands Shrine and offer Medicinal Dust and Blood Qi to awaken one from Tier 7 (lowest) up to Tier 1 (highest).`;
        }

        const listEl = document.getElementById("lineageDetailEffects");
        if (listEl) {
            listEl.replaceChildren();
            if (entry) {
                const lines = window.formatLineageModifierList(entry.modifiers);
                lines.forEach(line => {
                    const li = document.createElement("li");
                    li.textContent = line;
                    listEl.appendChild(li);
                });
            }
        }

        const metaEl = document.getElementById("lineageDetailMeta");
        if (metaEl) {
            metaEl.textContent = entry
                ? `Persists across rebirths · Life Reroll: ${rerollUsed ? "Used this life (resets on Rebirth)" : "1 available at Emberlands Shrine"}`
                : "Emberlands Shrine · Awaken once with Medicinal Dust + Blood Qi";
        }

        if (typeof window.playUiSfx === "function") window.playUiSfx("details");
        if (triggerBtn && triggerBtn.isConnected && typeof toggleAnchoredInfo === "function") {
            dialog.classList.remove("is-centered");
            toggleAnchoredInfo(triggerBtn, dialog, "right");
        } else {
            dialog.style.left = "";
            dialog.style.top = "";
            dialog.style.right = "";
            dialog.style.bottom = "";
            dialog.classList.add("is-centered");
            if (!dialog.open) {
                if (typeof dialog.showModal === "function") dialog.showModal();
                else dialog.show();
            }
        }
    }

    let lastHudSignature = "";

    function updateLineageHud() {
        const s = ensureShrineState();
        const bl = s.bloodlineId !== null ? window.getBloodlineById?.(s.bloodlineId) : null;
        const tl = s.talentId !== null ? window.getTalentById?.(s.talentId) : null;
        const blTier = bl ? window.LINEAGE_TIERS?.[bl.tier] : null;
        const tlTier = tl ? window.LINEAGE_TIERS?.[tl.tier] : null;
        const sig = `${s.bloodlineId}|${s.talentId}|${s.pendingChoice ? s.pendingChoice.kind : ""}`;
        if (sig === lastHudSignature) return;
        lastHudSignature = sig;

        const blName = bl ? bl.name : "N/A";
        const tlName = tl ? tl.name : "N/A";
        const blCol = blTier ? blTier.color : "#ffffff";
        const tlCol = tlTier ? tlTier.color : "#ffffff";

        const dBl = document.getElementById("desktopBloodlineName");
        if (dBl) {
            dBl.textContent = blName;
            dBl.style.color = blCol;
            dBl.title = bl ? `${bl.name} (${blTier?.label || ""})` : "Not awakened yet";
        }
        const dBlIcon = document.getElementById("desktopBloodlineIcon");
        if (dBlIcon) {
            if (bl) {
                dBlIcon.innerHTML = buildBloodlineSigilSvg(bl.tier);
                dBlIcon.classList.remove("hidden");
            } else {
                dBlIcon.innerHTML = "";
                dBlIcon.classList.add("hidden");
            }
        }
        const dTl = document.getElementById("desktopTalentName");
        if (dTl) {
            dTl.textContent = tlName;
            dTl.style.color = tlCol;
            dTl.title = tl ? `${tl.name} (${tlTier?.label || ""})` : "Not awakened yet";
        }
        const dTlIcon = document.getElementById("desktopTalentIcon");
        if (dTlIcon) {
            if (tl) {
                dTlIcon.innerHTML = window.getTalentIconSvg(tl.id, "desktop-talent-svg");
                dTlIcon.classList.remove("hidden");
            } else {
                dTlIcon.innerHTML = "";
                dTlIcon.classList.add("hidden");
            }
        }


    }

    let mobileShrineSubtab = "lineage";

    function renderShrineTab(body, prov, isHere, unlocked) {
        if (!body) return;
        const s = ensureShrineState();
        const dust = getDustOwned();
        const bloodQi = getBloodQiOwned();
        const bonuses = getLineageBonuses();
        const bl = s.bloodlineId !== null ? window.getBloodlineById?.(s.bloodlineId) : null;
        const tl = s.talentId !== null ? window.getTalentById?.(s.talentId) : null;
        const blCost = getShrineRitualCost("bloodline");
        const tlCost = getShrineRitualCost("talent");
        const cutPct = Math.round((bonuses.shrineCostCut || 0) * 100);

        const shell = document.createElement("div");
        shell.className = "shrine-shell";

        const isMobile = document.body.classList.contains("is-mobile-layout") || window.matchMedia("(max-width: 760px)").matches || window.matchMedia("(orientation: landscape) and (max-height: 500px) and (max-width: 1100px)").matches;

        if (isMobile) {
            const switchBar = document.createElement("div");
            switchBar.className = "shrine-mobile-switch";
            const btnLineage = document.createElement("button");
            btnLineage.type = "button";
            btnLineage.className = `w3-button ${mobileShrineSubtab === "lineage" ? "is-active" : ""}`;
            btnLineage.textContent = "Talent & Bloodline";
            btnLineage.onclick = () => {
                mobileShrineSubtab = "lineage";
                renderEmberlandsShrineRefresh();
            };
            const btnBless = document.createElement("button");
            btnBless.type = "button";
            btnBless.className = `w3-button ${mobileShrineSubtab === "blessings" ? "is-active" : ""}`;
            btnBless.textContent = "Shrine Blessings";
            btnBless.onclick = () => {
                mobileShrineSubtab = "blessings";
                renderEmberlandsShrineRefresh();
            };
            switchBar.append(btnLineage, btnBless);
            shell.appendChild(switchBar);
        }

        // Top Header + Resource Strip
        const topBar = document.createElement("div");
        topBar.className = "shrine-topbar";
        topBar.innerHTML = `
            <div class="shrine-title-wrap">
                <h3 class="shrine-title">Emberlands Ancestral Shrine</h3>
                <p class="shrine-subtitle">Burn Medicinal Dust and channel Blood Qi to awaken Bloodlines (700) &amp; Talents (1,000) across Tiers 7 to 1, or kindle temporary Shrine blessings.</p>
            </div>
            <div class="shrine-balance-strip">
                <div class="shrine-bal-item">
                    <span>Medicinal Dust</span>
                    <strong>${fmtNum(dust)}</strong>
                </div>
                <div class="shrine-bal-item is-blood">
                    <span>Blood Qi</span>
                    <strong>${bloodQi >= 1000 ? fmtNum(bloodQi) : bloodQi.toFixed(1)}</strong>
                </div>
                ${cutPct > 0 ? `<div class="shrine-bal-item is-cut"><span>Shrine Discount</span><strong>-${cutPct}%</strong></div>` : ""}
            </div>
        `;
        shell.appendChild(topBar);

        if (!unlocked || !isHere) {
            const notice = document.createElement("div");
            notice.className = "shrine-travel-notice";
            notice.textContent = !unlocked
                ? "Emberlands is still locked. Reach Qi Gathering Stage 5 to unlock Emberlands."
                : "Travel to Emberlands to perform Shrine awakenings or offer Medicinal Dust blessings.";
            shell.appendChild(notice);
        }

        if (s.pendingChoice) {
            const pendingBanner = document.createElement("div");
            pendingBanner.className = "shrine-pending-banner";
            const label = s.pendingChoice.kind === "talent" ? "Talent" : "Bloodline";
            pendingBanner.innerHTML = `<span>Pending ${label} comparison awaits your decision.</span>`;
            const openBtn = document.createElement("button");
            openBtn.type = "button";
            openBtn.className = "w3-button shrine-action-btn is-primary";
            openBtn.dataset.shrineAnchor = "compare";
            openBtn.textContent = "Compare & Choose";
            openBtn.onclick = () => openShrineCompareDialog(openBtn);
            pendingBanner.appendChild(openBtn);
            shell.appendChild(pendingBanner);
        }

        // Dual Awakening Altars
        const altars = document.createElement("div");
        altars.className = "shrine-altars-grid";

        const buildAltarCard = (kind, entry, cost, rerollUsed) => {
            const isTalent = kind === "talent";
            const tierInfo = entry ? (window.LINEAGE_TIERS?.[entry.tier] || window.LINEAGE_TIERS[7]) : null;
            const iconHtml = isTalent
                ? (entry ? window.getTalentIconSvg(entry.id, "shrine-altar-svg") : `<div class="shrine-altar-empty-icon">?</div>`)
                : (entry ? buildBloodlineSigilSvg(entry.tier) : `<div class="shrine-altar-empty-icon">?</div>`);
            const mods = entry ? window.formatLineageModifierList(entry.modifiers) : [];

            const card = document.createElement("section");
            card.className = `shrine-altar-card${isTalent ? " is-talent" : " is-bloodline"}`;

            const rerollStatus = entry === null
                ? "First Awakening · Keeps across rebirths"
                : (rerollUsed ? "Per-life reroll used · Resets on Rebirth" : "1 Reroll available this life");

            const canAfford = dust >= cost.dust && bloodQi >= cost.bloodQi;
            const blockedByReroll = entry !== null && rerollUsed;
            const blockedByPending = Boolean(s.pendingChoice);

            const bodyHtml = `
                <div class="shrine-altar-header">
                    <span class="shrine-altar-kicker">${isTalent ? "Dao Talent Pedestal (1,000)" : "Lineage Altar (700)"}</span>
                    <span class="shrine-altar-status">${rerollStatus}</span>
                </div>
                <div class="shrine-altar-identity">
                    <span class="shrine-altar-icon">${iconHtml}</span>
                    <div class="shrine-altar-title-col">
                        <span class="shrine-tier-tag" style="color:${tierInfo ? tierInfo.color : "#ffffff"}; border-color:${tierInfo ? tierInfo.border : "rgba(255,255,255,0.35)"}; background:${tierInfo ? tierInfo.bg : "transparent"}">${tierInfo ? tierInfo.label : "Unawakened (N/A)"}</span>
                        <strong class="shrine-altar-name" style="color:${tierInfo ? tierInfo.color : "#ffffff"}">${entry ? entry.name : "N/A"}</strong>
                    </div>
                </div>
                <p class="shrine-altar-lore">${entry ? entry.lore : `Offer Medicinal Dust and Blood Qi to awaken your permanent ${isTalent ? "Talent" : "Bloodline"} from Tier 7 (lowest) to Tier 1 (highest).`}</p>
                ${mods.length ? `<ul class="shrine-mod-list">${mods.map(m => `<li>${m}</li>`).join("")}</ul>` : ""}
                <div class="shrine-cost-row">
                    <span>Cost:</span>
                    <strong class="${dust >= cost.dust ? "is-ok" : "is-short"}">${fmtNum(cost.dust)} Dust</strong>
                    <span>·</span>
                    <strong class="${bloodQi >= cost.bloodQi ? "is-ok" : "is-short"}">${cost.bloodQi} Blood Qi</strong>
                </div>
            `;
            card.innerHTML = bodyHtml;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "w3-button shrine-action-btn is-primary";
            btn.dataset.shrineAnchor = kind;
            if (blockedByPending && s.pendingChoice.kind === kind) {
                btn.textContent = "Finish Pending Compare";
                btn.disabled = false;
                btn.onclick = () => openShrineCompareDialog(btn);
            } else if (blockedByReroll) {
                btn.textContent = "Reroll Used (Rebirth Resets)";
                btn.disabled = true;
            } else {
                btn.textContent = entry === null
                    ? (isTalent ? "Awaken Talent" : "Awaken Bloodline")
                    : (isTalent ? "Reroll Talent (Compare)" : "Reroll Bloodline (Compare)");
                btn.disabled = !unlocked || !isHere || !canAfford || blockedByPending;
                btn.onclick = () => awakenOrRerollLineage(kind);
            }
            card.appendChild(btn);
            return card;
        };

        altars.append(
            buildAltarCard("bloodline", bl, blCost, s.bloodlineRerolledThisLife),
            buildAltarCard("talent", tl, tlCost, s.talentRerolledThisLife),
        );
        if (!isMobile || mobileShrineSubtab === "lineage") {
            shell.appendChild(altars);
        }

        // Timed Medicinal Dust Blessings
        const blessSection = document.createElement("section");
        blessSection.className = "shrine-blessings-section";
        blessSection.innerHTML = `
            <div class="shrine-bless-head">
                <h4>Medicinal Dust Shrine Blessings</h4>
                <span>Temporary active buffs · Stack duration up to 2x when renewed</span>
            </div>
        `;
        const blessGrid = document.createElement("div");
        blessGrid.className = "shrine-blessings-grid";

        const blessings = Array.isArray(window.SHRINE_BLESSINGS) ? window.SHRINE_BLESSINGS : [];
        blessings.forEach(def => {
            const rem = Math.max(0, Number(s.blessings?.[def.id]) || 0);
            const cost = getShrineBlessingCost(def);
            const canAfford = dust >= cost;
            const card = document.createElement("article");
            card.className = `shrine-blessing-card${rem > 0 ? " is-blessing-active" : ""}`;
            card.innerHTML = `
                <div class="shrine-bless-card-top">
                    <strong style="color:${def.accent}">${def.name}</strong>
                    <span class="shrine-bless-timer" data-shrine-blessing-timer="${def.id}">${rem > 0 ? `Active · ${fmtSec(rem)}` : "Inactive"}</span>
                </div>
                <div class="shrine-bless-summary">${def.summary}</div>
                <p class="shrine-bless-desc">${def.description}</p>
            `;
            const foot = document.createElement("div");
            foot.className = "shrine-bless-foot";
            foot.innerHTML = `<span class="shrine-bless-cost ${canAfford ? "is-ok" : "is-short"}">${fmtNum(cost)} Medicinal Dust · ${fmtSec(def.durationSec)}</span>`;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "w3-button shrine-mini-btn";
            btn.textContent = rem > 0 ? "Extend" : "Kindle";
            btn.disabled = !unlocked || !isHere || !canAfford;
            btn.onclick = () => activateShrineBlessing(def.id);
            foot.appendChild(btn);
            card.appendChild(foot);
            blessGrid.appendChild(card);
        });

        blessSection.appendChild(blessGrid);
        if (!isMobile || mobileShrineSubtab === "blessings") {
            shell.appendChild(blessSection);
        }
        body.appendChild(shell);
    }

    window.hasVillageShrine = hasVillageShrine;
    window.ensureShrineState = ensureShrineState;
    window.getLineageBonuses = getLineageBonuses;
    window.renderShrineTab = renderShrineTab;
    window.awakenOrRerollLineage = awakenOrRerollLineage;
    window.resolveShrinePendingChoice = resolveShrinePendingChoice;
    window.openShrineCompareDialog = openShrineCompareDialog;
    window.openLineageDetailModal = openLineageDetailModal;
    window.activateShrineBlessing = activateShrineBlessing;
    window.advanceShrineBlessings = advanceShrineBlessings;
    window.resetShrineCycleState = resetShrineCycleState;
    window.updateLineageHud = updateLineageHud;
})();
