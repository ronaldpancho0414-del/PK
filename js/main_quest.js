/* Five-Tier Continuous Main Quest System (375 Quests across Tiers 1 to 5, 14 Arcs)
   - Reads Missions 1..375 from window.MQ_ACT1_MISSIONS (js/mq_act1_missions.js).
   - Clicking the glowing Mission Pin (#atlasMissionPin) uses the World Map selection bar and travels
     or channels Immortal Spatial Teleportation to the Quest Pin first before opening dialogue.
   - Mission 1: Meet green-robed Elder Zhou on Pilgrim Crossroad to uncover Mortal Village.
   - Mission 58: Elder Han at Willow Bank reveals the Ashen Dao's Four Guardian Seals plot.
   - Mission 375 (Tier 5 Finale): Duel & defeat Ashen Dao Patriarch, triggering his confession & Permanent World Boss notice.
   - Defeat or Retreat resets the encounter back to its initial opening dialogue.
   - Zero em-dashes, zero arrows anywhere in text. */
(function () {
    "use strict";

    const BATTLE_SPEEDS = [1, 2, 4, 8];
    const TOTAL_ACT1_MISSIONS = 286;
    const PATRIARCH_HUNT_DURATION_MS = 60000;
    const PATRIARCH_PIN_COUNT = 30;
    let patriarchHunt = null;
    let patriarchEscapedThisAttempt = false;
    let patriarchHuntTimer = null;

    let battleState = null;
    let battleTimer = null;
    let battleSpeed = 1;
    let animTimeouts = new Map();
    let dialogueState = null;
    let activeSubpanel = null;
    let pendingAutoOpenAfterTravel = false;
    let pendingPatriarchDoneCallback = null;
    let overviewSelectedTier = null;
    let escortRuntime = null;
    let escortRafId = 0;
    let lastEscortTickAt = 0;
    let escortBlockingDialogs = null;
    let cachedAshenGateIdx = -1;
    const _escortPlayerPos = { x: 0, y: 0, traveling: false, isEscort: true, daysRemaining: 0 };

    function getMissions() {
        return Array.isArray(window.MQ_ACT1_MISSIONS) ? window.MQ_ACT1_MISSIONS : [];
    }

    function esc(s) {
        return String(s ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function fmtNum(n) {
        if (typeof window.format === "function") return window.format(Math.round(n || 0));
        return String(Math.round(n || 0));
    }

    const LEGACY_M1_M38_MAP = {
        "act1-m1": 0, "act1-m2": 1, "act1-m3": 3, "act1-m4": 5, "act1-m5": 7,
        "act1-m6": 9, "act1-m7": 14, "act1-m8": 17, "act1-m9": 18, "act1-m10": 22,
        "act1-m11": 26, "act1-m12": 30, "act1-m13": 33, "act1-m14": 35, "act1-m15": 57,
        "act1-m16": 60, "act1-m17": 65, "act1-m18": 69, "act1-m19": 74, "act1-m20": 90,
        "act1-m21": 105, "act1-m22": 119, "act1-m23": 145, "act1-m24": 169, "act1-m25": 174,
        "act1-m26": 185, "act1-m27": 195, "act1-m28": 199, "act1-m29": 204, "act1-m30": 214,
        "act1-m31": 224, "act1-m32": 234, "act1-m33": 239, "act1-m34": 255, "act1-m35": 279,
        "act1-m36": 310, "act1-m37": 354, "act1-m38": 359
    };

    function ensureState() {
        const missions = getMissions();
        const total = missions.length || TOTAL_ACT1_MISSIONS;
        if (typeof gameData === "undefined" || !gameData) {
            return {
                missionIndex: 0,
                missionId: "t1-q1",
                stepIndex: 0,
                chainIndex: 0,
                clearedNodeIds: [],
                activeNodeId: null,
                defeatedInfiltrators: [],
                rescuedKidnapIds: [],
                actOneComplete: false,
                actFiveComplete: false,
                mortalVillageRevealed: false,
                ashenDaoLearned: false,
                playerX: 12.6,
                playerY: 25.0,
                playerProvinceId: "mortal-village",
                atQuestPin: false,
                travel: null
            };
        }
        if (!gameData.mainQuest || typeof gameData.mainQuest !== "object") {
            gameData.mainQuest = {};
        }
        const mq = gameData.mainQuest;

        if (!Number.isInteger(mq.missionIndex)) {
            const legacyIdx = Number.isInteger(mq.chapterIndex) ? mq.chapterIndex : 0;
            mq.missionIndex = legacyIdx > 0 ? Math.min(total - 1, legacyIdx) : 0;
        }
        if (typeof mq.missionId === "string" && missions.length) {
            const qIdMatch = mq.missionId.match(/^t\d+-q(\d+)$/);
            const qIdNum = qIdMatch ? Number(qIdMatch[1]) : 0;
            const byId = missions.findIndex(item => item.id === mq.missionId);
            if (byId >= 0) {
                mq.missionIndex = byId;
            } else if (qIdNum > 0) {
                const nextValidIdx = missions.findIndex(item => item.num > qIdNum);
                const targetIdx = nextValidIdx >= 0 ? nextValidIdx : (total - 1);
                mq.missionIndex = targetIdx;
                mq.missionId = missions[targetIdx]?.id || mq.missionId;
                mq.stepIndex = 0;
                mq.chainIndex = 0;
                mq.clearedNodeIds = [];
                mq.activeNodeId = null;
                mq.atQuestPin = false;
                mq.travel = null;
                mq.sabotageState = null;
            } else if (Object.prototype.hasOwnProperty.call(LEGACY_M1_M38_MAP, mq.missionId)) {
                const mappedIdx = Math.min(total - 1, LEGACY_M1_M38_MAP[mq.missionId]);
                mq.missionIndex = mappedIdx;
                mq.missionId = missions[mappedIdx]?.id || mq.missionId;
                mq.stepIndex = 0;
                mq.chainIndex = 0;
                mq.clearedNodeIds = [];
                mq.activeNodeId = null;
            }
        }
        // Retroactively repair saves affected by the old M70 -> M361 Ashen Sanctum skip bug
        const m361Idx = missions.findIndex(item => item.num === 361);
        const hasCompletedM360Log = Array.isArray(gameData.storyLog)
            && gameData.storyLog.some(e => typeof e?.message === "string" && /Quest #360 Complete/i.test(e.message));
        const looksLikeM361Skip = mq.missionIndex === 360 || (m361Idx >= 0 && mq.missionIndex === m361Idx);
        if (!mq.actOneSkipRepaired && !mq.actFiveComplete && mq.actOneComplete && looksLikeM361Skip && !hasCompletedM360Log) {
            let restoreIdx = 70;
            if (Array.isArray(gameData.storyLog)) {
                let highestDone = 0;
                for (const entry of gameData.storyLog) {
                    const match = typeof entry?.message === "string"
                        ? entry.message.match(/Quest #(\d+) Complete/i)
                        : null;
                    if (match) {
                        const qNum = Number(match[1]);
                        if (Number.isInteger(qNum) && qNum >= 1 && qNum < 360 && qNum > highestDone) {
                            highestDone = qNum;
                        }
                    }
                }
                if (highestDone >= 1) {
                    const nextIdx = missions.findIndex(item => item.num > highestDone);
                    restoreIdx = nextIdx >= 0 ? nextIdx : Math.min(total - 1, highestDone);
                }
            }
            mq.missionIndex = Math.max(0, Math.min(total - 1, restoreIdx));
            const restoredMission = missions[mq.missionIndex];
            mq.missionId = restoredMission?.id || `t2-q${mq.missionIndex + 1}`;
            mq.stepIndex = 0;
            mq.chainIndex = 0;
            mq.clearedNodeIds = [];
            mq.activeNodeId = null;
            mq.atQuestPin = false;
            mq.travel = null;
            mq.sabotageState = null;
            mq.actOneComplete = mq.missionIndex >= 70;
            mq.actOneSkipRepaired = true;
            if (typeof window.showToast === "function") {
                window.showToast(`Quest tracker restored to Quest #${restoredMission?.num || mq.missionIndex + 1} (${restoredMission?.title || "Act II"})!`);
            }
            if (typeof window.addStoryEntry === "function") {
                window.addStoryEntry(`Quest Tracker Restored: Fixed Ashen Sanctum skip back to Quest #${restoredMission?.num || mq.missionIndex + 1}.`);
            }
        } else if (!mq.actOneSkipRepaired && !looksLikeM361Skip) {
            mq.actOneSkipRepaired = true;
        }
        if (mq.missionIndex > total && !mq.actFiveComplete) {
            mq.missionIndex = Math.min(total - 1, mq.missionIndex);
        }
        if (mq.missionIndex < 0) mq.missionIndex = 0;
        if (mq.missionIndex > total) mq.missionIndex = total;

        if (!Number.isInteger(mq.stepIndex) || mq.stepIndex < 0 || mq.stepIndex > 4) {
            mq.stepIndex = 0;
        }
        if (!Number.isInteger(mq.chainIndex) || mq.chainIndex < -2) {
            mq.chainIndex = 0;
        }
        if (!Array.isArray(mq.clearedNodeIds)) {
            mq.clearedNodeIds = [];
        }
        if (!Array.isArray(mq.defeatedInfiltrators)) {
            mq.defeatedInfiltrators = [];
        }
        if (!Array.isArray(mq.rescuedKidnapIds)) {
            mq.rescuedKidnapIds = [];
        }
        mq.actFiveComplete = Boolean(mq.actFiveComplete || mq.missionIndex >= total);
        mq.actOneComplete = Boolean(mq.actFiveComplete || mq.actOneComplete || mq.missionIndex >= 70);
        if (!mq.actFiveComplete && missions[mq.missionIndex] && typeof mq.missionId !== "string") {
            mq.missionId = missions[mq.missionIndex].id;
        }

        // Reveal Mortal Village automatically for veteran saves, progressed realms, or post-Mission 1 states
        const isFreshPlayer = mq.missionIndex === 0
            && (gameData.realmIndex || 0) === 0
            && (gameData.stage || 1) <= 1
            && (gameData.currentCity || "mortal-village") === "mortal-village"
            && !mq.actFiveComplete;
        mq.mortalVillageRevealed = Boolean(
            mq.mortalVillageRevealed
            || mq.missionIndex >= 1
            || mq.actFiveComplete
            || (gameData.realmIndex || 0) > 0
            || (gameData.currentCity && gameData.currentCity !== "mortal-village")
            || (typeof mq.mortalVillageRevealed !== "boolean" && !isFreshPlayer)
        );
        if (cachedAshenGateIdx < 0 && missions.length) {
            cachedAshenGateIdx = Math.max(57, missions.findIndex(item => item.revealsAshenDao));
        }
        const ashenGateIdx = cachedAshenGateIdx >= 0 ? cachedAshenGateIdx : 57;
        mq.ashenDaoLearned = Boolean(mq.ashenDaoLearned || mq.missionIndex >= (ashenGateIdx + 1) || mq.actFiveComplete);

        if (!Number.isFinite(mq.playerX) || !Number.isFinite(mq.playerY)) {
            if (!mq.mortalVillageRevealed && mq.missionIndex === 0) {
                mq.playerX = 11.4;
                mq.playerY = 22.8;
                mq.playerProvinceId = "mortal-village";
            } else {
                const curId = gameData.currentProvinceId || gameData.currentCity || "mortal-village";
                const loc = window.UnifiedWorldMap?.getLocationById?.(curId);
                mq.playerX = loc ? loc.x : 16.5;
                mq.playerY = loc ? loc.y : 22.0;
                mq.playerProvinceId = curId;
            }
        }
        if (!mq.mortalVillageRevealed && mq.missionIndex === 0 && !mq.travel && mq.playerX < 13.0 && mq.playerY > 24.4) {
            mq.playerX = 11.4;
            mq.playerY = 22.8;
        }
        if (typeof mq.atQuestPin !== "boolean") {
            mq.atQuestPin = false;
        }
        if (mq.travel && typeof mq.travel === "object") {
            if (!Number.isFinite(mq.travel.toX) || !Number.isFinite(mq.travel.toY) || !Number.isFinite(mq.travel.daysRemaining)) {
                mq.travel = null;
            }
        } else {
            mq.travel = null;
        }
        if (!mq.sabotageState || typeof mq.sabotageState !== "object" || typeof mq.sabotageState.missionId !== "string") {
            mq.sabotageState = null;
        }
        return mq;
    }

    function isMortalVillageRevealed() {
        const mq = ensureState();
        return Boolean(mq.mortalVillageRevealed);
    }

    function isMissionCompleted(num) {
        const mq = ensureState();
        const missions = getMissions();
        if (mq.actFiveComplete || mq.missionIndex >= missions.length) return true;
        const idx = missions.findIndex(m => m.num === num);
        if (idx >= 0) return mq.missionIndex > idx;
        const curNum = missions[mq.missionIndex]?.num;
        return Number.isFinite(curNum) ? curNum > num : mq.missionIndex >= num;
    }

    function isPatriarchQuestReady() {
        const mq = ensureState();
        const missions = getMissions();
        const lastIdx = Math.max(0, (missions.length || TOTAL_ACT1_MISSIONS) - 1);
        return Boolean(mq.actFiveComplete || mq.missionIndex >= lastIdx);
    }

    function getMissionTitle(num) {
        const found = getMissions().find(m => m.num === num);
        return found ? found.title : `Quest ${num}`;
    }

    function getCurrentMission() {
        const mq = ensureState();
        const missions = getMissions();
        if (mq.actFiveComplete || mq.missionIndex >= missions.length) return null;
        return missions[mq.missionIndex] || null;
    }

    function getMissionLegContext(m, mq) {
        if (!m) return null;
        // Mode A: Multi-node Crisis / Invasion mission
        if (Array.isArray(m.nodes) && m.nodes.length > 0) {
            const clearedSet = new Set(Array.isArray(mq.clearedNodeIds) ? mq.clearedNodeIds : []);
            const remaining = m.nodes.filter(nd => !clearedSet.has(nd.id));
            if (remaining.length === 0 && m.finalReport) {
                const locId = m.finalReport.locId || m.locId;
                return {
                    mode: "finalReport",
                    locId,
                    pinName: m.finalReport.pinName,
                    pinX: m.finalReport.pinX,
                    pinY: m.finalReport.pinY,
                    npc: m.finalReport.npc,
                    portrait: m.finalReport.portrait || m.giverPortrait,
                    insideVillage: Boolean(m.finalReport.insideVillage),
                    villageLocId: m.finalReport.insideVillage ? locId : null,
                    dialogue: m.finalReport.dialogue || [],
                    enemies: [],
                    postDialogue: [],
                    recStr: m.recStr,
                    recHp: m.recHp,
                    isSecondLeg: true,
                    totalCount: m.nodes.length,
                    clearedCount: m.nodes.length,
                    remainingNodes: []
                };
            }
            const activeNode = remaining.find(nd => nd.id === mq.activeNodeId) || remaining[0];
            if (activeNode) {
                if (mq.activeNodeId !== activeNode.id) mq.activeNodeId = activeNode.id;
                const locId = activeNode.locId || m.locId;
                return {
                    mode: "node",
                    nodeId: activeNode.id,
                    locId,
                    pinName: activeNode.pinName,
                    pinX: activeNode.pinX,
                    pinY: activeNode.pinY,
                    npc: activeNode.npc || m.giverName,
                    portrait: activeNode.portrait || m.giverPortrait,
                    insideVillage: Boolean(activeNode.insideVillage),
                    villageLocId: activeNode.insideVillage ? locId : null,
                    dialogue: activeNode.dialogue || m.dialogue || [],
                    enemies: activeNode.enemies || [],
                    postDialogue: activeNode.postDialogue || [],
                    recStr: activeNode.recStr || m.recStr,
                    recHp: activeNode.recHp || m.recHp,
                    isSecondLeg: false,
                    totalCount: m.nodes.length,
                    clearedCount: m.nodes.length - remaining.length,
                    remainingNodes: remaining
                };
            }
        }
        // Mode B: Sequential multi-stop chain mission (`stages`)
        if (Array.isArray(m.stages) && m.stages.length > 0) {
            const idx = Math.max(0, Math.min(m.stages.length - 1, mq.chainIndex || 0));
            const st = m.stages[idx];
            const locId = st.locId || m.locId;
            return {
                mode: "stage",
                stageIndex: idx,
                stageCount: m.stages.length,
                locId,
                pinName: st.pinName,
                pinX: st.pinX,
                pinY: st.pinY,
                npc: st.npc || m.giverName,
                portrait: st.portrait || m.giverPortrait,
                insideVillage: Boolean(st.insideVillage),
                villageLocId: st.insideVillage ? locId : null,
                rescueKidnapId: st.rescueKidnapId || null,
                dialogue: st.dialogue || [],
                enemies: st.enemies || [],
                postDialogue: st.postDialogue || [],
                recStr: st.recStr || m.recStr,
                recHp: st.recHp || m.recHp,
                isSecondLeg: idx > 0
            };
        }
        // Mode C: Classic 1-pin or 2-pin (`deliveryTo`) mission
        if (mq.stepIndex === 3 && m.deliveryTo) {
            const locId = m.deliveryTo.locId || m.locId;
            return {
                mode: "delivery",
                locId,
                pinName: m.deliveryTo.pinName,
                pinX: m.deliveryTo.pinX,
                pinY: m.deliveryTo.pinY,
                npc: m.deliveryTo.npc,
                portrait: m.deliveryTo.portrait || m.giverPortrait,
                insideVillage: Boolean(m.deliveryTo.insideVillage),
                villageLocId: m.deliveryTo.insideVillage ? locId : null,
                dialogue: m.deliveryTo.dialogue || [],
                enemies: [],
                postDialogue: [],
                recStr: m.recStr,
                recHp: m.recHp,
                isSecondLeg: true
            };
        }
        return {
            mode: "classic",
            locId: m.locId,
            pinName: m.pinName,
            pinX: m.pinX,
            pinY: m.pinY,
            npc: m.giverName,
            portrait: m.giverPortrait,
            insideVillage: Boolean(m.insideVillage),
            villageLocId: m.insideVillage ? m.locId : null,
            dialogue: m.dialogue || [],
            enemies: m.enemies || [],
            postDialogue: m.postDialogue || [],
            recStr: m.recStr,
            recHp: m.recHp,
            isSecondLeg: false
        };
    }

    function getPinCoordinatesForStep(m, stepIndex) {
        if (!m) return null;
        const mq = ensureState();
        const prevStep = mq.stepIndex;
        if (typeof stepIndex === "number") mq.stepIndex = stepIndex;
        const ctx = getMissionLegContext(m, mq);
        mq.stepIndex = prevStep;
        return ctx;
    }

    function isPlayerAtProvince(provId) {
        if (!provId) return false;
        const mq = ensureState();
        if (mq.travel) return false;
        if (typeof gameData !== "undefined" && gameData?.travelDestination) return false;
        const curProv = (typeof gameData !== "undefined" && (gameData?.currentProvinceId || gameData?.currentCity)) || mq.playerProvinceId;
        if (curProv !== provId) return false;
        if (provId === "mortal-village" && !mq.mortalVillageRevealed) return false;
        // If playerProvinceId holds a different non-null ID (stale save from an older build),
        // trust gameData.currentProvinceId so normal arrival isn't overridden.
        if (mq.playerProvinceId && mq.playerProvinceId !== provId) {
            return true;
        }
        const loc = window.UnifiedWorldMap?.getLocationById?.(provId)
            || (Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META.find(p => p.id === provId) : null);
        if (loc && Number.isFinite(mq.playerX) && Number.isFinite(mq.playerY)) {
            return Math.hypot(mq.playerX - loc.x, mq.playerY - loc.y) < 1.25;
        }
        return curProv === provId;
    }

    function isStandingAtPin(mq, pinInfo) {
        if (!mq || !pinInfo || mq.travel) return false;
        if (typeof gameData !== "undefined" && gameData?.travelDestination) return false;
        if (pinInfo.insideVillage && pinInfo.villageLocId) {
            return isPlayerAtProvince(pinInfo.villageLocId);
        }
        const dx = (mq.playerX ?? 11.4) - pinInfo.pinX;
        const dy = (mq.playerY ?? 22.8) - pinInfo.pinY;
        const near = Math.hypot(dx, dy) < 0.75;
        if (!near && mq.atQuestPin) mq.atQuestPin = false;
        return near;
    }

    function getQuestTravelDays(fromX, fromY, toX, toY) {
        if (typeof window.isImmortalRealm === "function" && window.isImmortalRealm()) return 0;
        const dx = ((toX - fromX) / 100) * 2200;
        const dy = ((toY - fromY) / 100) * 2641;
        const pxDist = Math.hypot(dx, dy);
        return Math.max(30, Math.min(120, Math.round(30 + pxDist / 20)));
    }

    function getTypeBadge(type) {
        if (type === "infiltration") return "Infiltration";
        if (type === "ambush") return "Ambush";
        if (type === "kidnapping") return "Rescue · Missing";
        if (type === "investigation") return "Investigation";
        if (type === "diplomacy") return "Diplomacy";
        if (type === "sabotage") return "Sabotage";
        if (type === "escort") return "Escort";
        if (type === "delivery") return "Delivery";
        if (type === "rescue") return "Rescue";
        if (type === "hunt") return "Beast Hunt";
        if (type === "conquest") return "Conquest";
        return "Story";
    }

    function getMissionInfiltrators(m) {
        if (!m) return [];
        if (Array.isArray(m.infiltrators) && m.infiltrators.length) return m.infiltrators;
        return m.infiltrator ? [m.infiltrator] : [];
    }

    function getActiveInfiltratorsForProvince(provId) {
        if (!provId) return [];
        const m = getCurrentMission();
        const all = getMissionInfiltrators(m).filter(inf => inf && inf.provId === provId);
        if (!all.length) return [];
        const mq = ensureState();
        const defeated = Array.isArray(mq.defeatedInfiltrators) ? mq.defeatedInfiltrators : [];
        return all.filter(inf => !defeated.includes(inf.id));
    }

    function getActiveInfiltratorForProvince(provId) {
        return getActiveInfiltratorsForProvince(provId)[0] || null;
    }

    function isInfiltratorPending(m) {
        const all = getMissionInfiltrators(m);
        if (!all.length) return false;
        const mq = ensureState();
        const defeated = Array.isArray(mq.defeatedInfiltrators) ? mq.defeatedInfiltrators : [];
        return all.some(inf => !defeated.includes(inf.id));
    }

    function getActiveKidnappedForProvince(provId) {
        if (!provId) return null;
        const m = getCurrentMission();
        if (!m || !m.kidnapped) return null;
        if (m.kidnapped.provId !== provId) return null;
        const mq = ensureState();
        if (Array.isArray(mq.rescuedKidnapIds) && mq.rescuedKidnapIds.includes(m.kidnapped.id)) {
            return null;
        }
        return m.kidnapped;
    }

    function startInfiltratorBattle(provId, infiltratorId) {
        const active = getActiveInfiltratorsForProvince(provId);
        const inf = active.find(i => i.id === infiltratorId) || active[0] || null;
        if (!inf) return false;
        const m = getCurrentMission();
        if (!m || !inf.enemy) return false;
        if (!isPlayerAtProvince(provId)) {
            if (typeof showToast === "function") showToast(`Travel to ${inf.provinceName} first before confronting ${inf.name}.`, true);
            return false;
        }
        const mq = ensureState();
        const legCtx = getMissionLegContext(m, mq);
        const battleLeg = {
            ...legCtx,
            pinName: `${inf.provinceName} : ${inf.name}`,
            enemies: [inf.enemy],
            postDialogue: m.postDialogue || []
        };
        startMissionBattle(m, battleLeg, { infiltrator: inf });
        return true;
    }

    function getActivePinTarget() {
        const m = getCurrentMission();
        if (!m) return null;
        const mq = ensureState();
        const pinInfo = getMissionLegContext(m, mq);
        const atTarget = isStandingAtPin(mq, pinInfo);
        const isTravelingQuest = Boolean(mq.travel);
        const travelDaysEst = getQuestTravelDays(mq.playerX, mq.playerY, pinInfo.pinX, pinInfo.pinY);

        let statusText = "";
        let actionLabel = "";
        const locUnlocked = isLocUnlockedForMission(pinInfo.locId);
        const lockReason = locUnlocked ? "" : getProvinceLockReason(pinInfo.locId);
        const stepTag = pinInfo.mode === "node"
            ? ` (${pinInfo.clearedCount}/${pinInfo.totalCount})`
            : (pinInfo.mode === "stage" ? ` (${pinInfo.stageIndex + 1}/${pinInfo.stageCount})` : "");

        if (isTravelingQuest) {
            statusText = `Walking to ${mq.travel.pinName}`;
            actionLabel = `Traveling (${Math.max(1, Math.ceil(mq.travel.daysRemaining))}d)`;
        } else if (!locUnlocked) {
            statusText = `Region sealed : ${lockReason}`;
            actionLabel = "View Requirements";
        } else if (!atTarget) {
            statusText = pinInfo.isSecondLeg
                ? `Travel to ${pinInfo.pinName} to meet ${pinInfo.npc}${stepTag}`
                : `Travel to ${pinInfo.pinName}${stepTag}`;
            actionLabel = travelDaysEst > 0 ? `Walk to Pin (${travelDaysEst}d)` : "Teleport to Pin";
        } else if (m.isPatriarchFinale && mq.stepIndex === 0) {
            const reqOk = typeof window.canChallengeBoss === "function" ? window.canChallengeBoss() : true;
            statusText = reqOk
                ? `Confront Ashen Dao Patriarch at ${pinInfo.pinName}`
                : `Patriarch Threshold at ${pinInfo.pinName}`;
            actionLabel = reqOk ? "Confront Patriarch" : "Speak / Requirements";
        } else if (mq.stepIndex === 0) {
            if (isInfiltratorPending(m)) {
                const pendingInfs = getActiveInfiltratorsForProvince(m.locId);
                const firstInf = pendingInfs[0] || getMissionInfiltrators(m)[0];
                const provName = firstInf ? firstInf.provinceName : pinInfo.pinName;
                if (pendingInfs.length > 1) {
                    statusText = `Find ${pendingInfs.length} spies (${pendingInfs.map(i => i.name).join(", ")}) in ${provName} Villagers`;
                    actionLabel = `Expose ${pendingInfs.length} Spies`;
                } else {
                    statusText = `Find "${firstInf ? firstInf.name : "Spy"}" in ${provName} Villagers`;
                    actionLabel = "Expose Spy";
                }
            } else if (m.kidnapped && pinInfo.mode === "stage" && pinInfo.stageIndex === 0 && !(Array.isArray(mq.rescuedKidnapIds) && mq.rescuedKidnapIds.includes(m.kidnapped.id))) {
                statusText = `${m.kidnapped.villagerName} missing! Open Villagers & ask ${pinInfo.npc}`;
                actionLabel = "Ask Leader";
            } else if (m.sabotageBase) {
                statusText = `Speak with ${pinInfo.npc} and sabotage ${m.sabotageBase.name}`;
                actionLabel = "Speak & Assault";
            } else {
                statusText = `Speak with ${pinInfo.npc} at ${pinInfo.pinName}${stepTag}`;
                actionLabel = (pinInfo.enemies && pinInfo.enemies.length > 0 && m.type !== "ambush")
                    ? (m.type === "hunt" ? "Speak & Hunt" : ((m.type === "rescue" || m.type === "kidnapping") ? "Aid & Rescue" : "Speak & Fight"))
                    : "Speak";
            }
        } else if (mq.stepIndex === 1 && m.sabotageBase) {
            const sb = ensureSabotageState(m);
            const pct = Math.max(0, Math.round((sb.hp / Math.max(1, sb.maxHp)) * 100));
            const blocked = Boolean(sb.leftEnemy || sb.rightEnemy);
            statusText = sb.hp <= 0
                ? `${m.sabotageBase.name} destroyed! Survey ruins to claim rewards`
                : (blocked ? `${m.sabotageBase.name} (${pct}% HP) : Clear attacking guards!` : `Destroy ${m.sabotageBase.name} (${pct}% HP remaining)`);
            actionLabel = sb.hp <= 0 ? "Claim Victory" : "Resume Siege";
        } else if (mq.stepIndex === 2) {
            statusText = `Speak with ${pinInfo.npc} to continue${stepTag}`;
            actionLabel = "Continue Story";
        } else if (mq.stepIndex === 3) {
            statusText = `Hand over to ${pinInfo.npc} at ${pinInfo.pinName}`;
            actionLabel = m.type === "rescue" ? "Complete Rescue" : "Complete Delivery";
        } else if (mq.stepIndex === 1 && m.caravanEscort) {
            if (escortRuntime?.active && escortRuntime.missionId === m.id) {
                const left = Math.max(0, (m.caravanEscort.raiders?.length || 15) - (escortRuntime.defeatedIds?.length || 0));
                statusText = `Escorting Supply Caravan (${left} raiders left)`;
                actionLabel = "Escort Active";
            } else {
                statusText = `Escort Supply Caravan from ${m.pinName}`;
                actionLabel = "Resume Escort";
            }
        } else {
            statusText = `Ready at ${pinInfo.pinName}${stepTag}`;
            actionLabel = "Speak";
        }

        return {
            mission: m,
            stepIndex: mq.stepIndex,
            mode: pinInfo.mode,
            activeNodeId: pinInfo.nodeId || null,
            remainingNodes: pinInfo.remainingNodes || [],
            multiNodesCleared: pinInfo.clearedCount || 0,
            multiNodesTotal: pinInfo.totalCount || 0,
            stageIndex: pinInfo.stageIndex || 0,
            stageCount: pinInfo.stageCount || 0,
            locId: pinInfo.locId,
            pinName: pinInfo.pinName,
            pinX: pinInfo.pinX,
            pinY: pinInfo.pinY,
            npc: pinInfo.npc,
            insideVillage: Boolean(pinInfo.insideVillage),
            villageLocId: pinInfo.villageLocId || null,
            atTarget,
            isTravelingQuest,
            isSecondLeg: pinInfo.isSecondLeg,
            locUnlocked,
            lockReason,
            travelDaysEst,
            typeLabel: getTypeBadge(m.type),
            statusText,
            actionLabel,
            portrait: pinInfo.portrait,
            decoys: (patriarchHunt && patriarchHunt.active)
                ? patriarchHunt.pins.filter(p => !p.cleared)
                : ((mq.stepIndex === 0 && Array.isArray(m.decoys)) ? m.decoys : [])
        };
    }

    function getActiveQuestTimer() {
        const m = getCurrentMission();
        if (!m || !m.timeLimitMinutes) return null;
        const mq = ensureState();
        if (!mq.questTimerStart || mq.questTimerMissionId !== m.id) {
            mq.questTimerStart = Date.now();
            mq.questTimerMissionId = m.id;
        }
        const limitMs = m.timeLimitMinutes * 60 * 1000;
        const elapsed = Date.now() - mq.questTimerStart;
        const remMs = Math.max(0, limitMs - elapsed);
        if (remMs <= 0) {
            mq.questTimerStart = null;
            mq.stepIndex = 0;
            mq.clearedNodeIds = [];
            mq.activeNodeId = null;
            if (typeof window.showToast === "function") {
                window.showToast(`Time limit for "${m.title}" (${m.timeLimitMinutes}m) expired! Returning to start of trial.`, true);
            }
            syncAllUi();
            return { expired: true, remMs: 0, text: "00:00", title: m.title };
        }
        const totalSec = Math.floor(remMs / 1000);
        const hrs = Math.floor(totalSec / 3600);
        const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
        const secs = String(totalSec % 60).padStart(2, "0");
        const text = hrs > 0 ? `${hrs}:${mins}:${secs}` : `${mins}:${secs}`;
        const label = (m.isPatriarchFinale || m.num === 374) ? "Patriarch Challenge" : "Invasion Timer";
        return {
            expired: false,
            remMs,
            totalSec,
            isUrgent: totalSec < 300,
            text,
            label: `${label}: ${text}`
        };
    }

    function generatePatriarchEscapePins() {
        // Safe dry-land anchor points across BOTH Northern and Southern continents (15 North + 15 South = 30 pins)
        const northAnchors = [
            [16.5, 22.0], [13.0, 19.0], [22.0, 34.4], [35.5, 27.3], [37.5, 9.8],
            [49.0, 14.6], [40.0, 19.0], [62.0, 11.8], [72.0, 13.1], [76.0, 5.9],
            [65.5, 22.3], [79.5, 22.5], [54.0, 24.0], [61.5, 30.8], [84.5, 34.1],
            [68.5, 31.5], [64.5, 41.5], [44.0, 12.2], [28.0, 28.5], [58.0, 19.5]
        ];
        const southAnchors = [
            [47.5, 58.0], [19.0, 62.5], [39.5, 61.5], [63.5, 69.5], [72.5, 60.5],
            [77.0, 56.5], [82.5, 73.5], [46.0, 77.5], [57.5, 86.5], [69.5, 78.5],
            [76.0, 81.5], [85.5, 89.5], [32.0, 68.0], [52.0, 66.0], [64.0, 76.0],
            [27.0, 60.5], [51.0, 82.0], [70.0, 68.0], [42.0, 71.0], [61.0, 60.0]
        ];
        const pickRandom = (arr, count) => {
            const copy = arr.slice();
            for (let i = copy.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
            }
            return copy.slice(0, count);
        };
        const chosen = [
            ...pickRandom(northAnchors, 15).map(([x, y]) => ({
                x: Math.max(9.5, Math.min(90.5, x + (Math.random() - 0.5) * 6.5)),
                y: Math.max(5.5, Math.min(42.5, y + (Math.random() - 0.5) * 5.0))
            })),
            ...pickRandom(southAnchors, 15).map(([x, y]) => ({
                x: Math.max(14.0, Math.min(90.0, x + (Math.random() - 0.5) * 5.5)),
                y: Math.max(54.5, Math.min(90.5, y + (Math.random() - 0.5) * 4.5))
            }))
        ];
        // Shuffle all 30 and pick 1 random true Patriarch location
        for (let i = chosen.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = chosen[i]; chosen[i] = chosen[j]; chosen[j] = tmp;
        }
        const realIdx = Math.floor(Math.random() * PATRIARCH_PIN_COUNT);
        return chosen.slice(0, PATRIARCH_PIN_COUNT).map((pt, idx) => ({
            id: `pat-hunt-${Date.now()}-${idx}`,
            pinName: "???",
            pinX: Number(pt.x.toFixed(2)),
            pinY: Number(pt.y.toFixed(2)),
            isPatriarchPhantom: true,
            isReal: idx === realIdx,
            cleared: false
        }));
    }

    function stopPatriarchHuntTimer() {
        if (patriarchHuntTimer) {
            clearInterval(patriarchHuntTimer);
            patriarchHuntTimer = null;
        }
    }

    function clearPatriarchEscapeHunt() {
        stopPatriarchHuntTimer();
        patriarchHunt = null;
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
    }

    function isPatriarchHuntActive() {
        return Boolean(patriarchHunt && patriarchHunt.active);
    }

    function hasPatriarchEscapedThisAttempt() {
        return Boolean(patriarchEscapedThisAttempt);
    }

    function resetPatriarchEscape() {
        patriarchEscapedThisAttempt = false;
        clearPatriarchEscapeHunt();
    }

    function getPatriarchHuntState() {
        if (!patriarchHunt || !patriarchHunt.active) return null;
        const remMs = Math.max(0, (patriarchHunt.startedAt + patriarchHunt.durationMs) - Date.now());
        const remainingPins = patriarchHunt.pins.filter(p => !p.cleared).length;
        const secs = Math.ceil(remMs / 1000);
        const mins = String(Math.floor(secs / 60)).padStart(2, "0");
        const remS = String(secs % 60).padStart(2, "0");
        return {
            active: true,
            remMs,
            secs,
            text: `${mins}:${remS}`,
            isUrgent: secs <= 15,
            remainingPins,
            totalPins: patriarchHunt.pins.length
        };
    }

    function failPatriarchEscapeHunt() {
        clearPatriarchEscapeHunt();
        patriarchEscapedThisAttempt = false;
        if (typeof window.showToast === "function") {
            window.showToast("Time expired! The Ashen Dao Patriarch slipped away and recovered full strength!", true);
        }
        if (typeof window.addStoryEntry === "function") {
            window.addStoryEntry("Patriarch Hunt Failed: 60s expired before exposing the true Patriarch. Restarting duel from full HP.");
        }
        const dlgDialog = document.getElementById("mqDialogueDialog");
        if (dlgDialog) {
            const escFn = s => String(s ?? "").replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
            dlgDialog.innerHTML = `
                <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
                <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
                <div class="mq-vn-shell">
                    <div class="mq-vn-topbar">
                        <span>Patriarch Escaped</span>
                        <button type="button" class="dialog-close" aria-label="Close" onclick="document.getElementById('mqDialogueDialog').close()">×</button>
                    </div>
                    <div class="mq-vn-stage">
                        <div class="mq-vn-portrait-wrap">
                            <div class="mq-medallion is-lg">
                                <img src="assets/images/boss_patriarch_ready.webp?v=2" alt="Ashen Dao Patriarch" referrerPolicy="no-referrer">
                            </div>
                        </div>
                        <div class="mq-vn-textbox">
                            <div class="mq-vn-speaker-row">
                                <strong class="mq-vn-speaker">Ashen Dao Patriarch</strong>
                                <span class="mq-vn-role">Recovered Sovereign</span>
                            </div>
                            <p class="mq-vn-line">${escFn("Too slow! Sixty seconds slipped through your fingers like ash. My wounds are mended, so come face me from the beginning!")}</p>
                            <div class="mq-vn-actions">
                                <div class="mq-vn-btn-group">
                                    <button type="button" id="mqPatriarchRetryBtn" class="w3-button mq-btn-primary">Restart Duel</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            dlgDialog.querySelector("#mqPatriarchRetryBtn")?.addEventListener("click", () => {
                dlgDialog.close();
                if (typeof window.startBossBattle === "function") window.startBossBattle();
            });
            if (!dlgDialog.open) dlgDialog.showModal();
        }
    }

    function startPatriarchEscapeHunt() {
        stopPatriarchHuntTimer();
        const pins = generatePatriarchEscapePins();
        patriarchHunt = {
            active: true,
            startedAt: Date.now(),
            durationMs: PATRIARCH_HUNT_DURATION_MS,
            pins
        };
        if (typeof window.setTab === "function") window.setTab(null, "hunting");
        if (typeof window.showToast === "function") {
            window.showToast("30 '???' marks scattered across North & South! Find the real Patriarch in 60 seconds!");
        }
        syncAllUi();
        if (typeof window.UnifiedWorldMap?.fitWholeMap === "function") {
            window.UnifiedWorldMap.fitWholeMap();
        }
        patriarchHuntTimer = setInterval(() => {
            if (!patriarchHunt || !patriarchHunt.active) {
                stopPatriarchHuntTimer();
                return;
            }
            const remMs = (patriarchHunt.startedAt + patriarchHunt.durationMs) - Date.now();
            if (typeof window.UnifiedWorldMap?.updatePatriarchHuntHud === "function") {
                window.UnifiedWorldMap.updatePatriarchHuntHud();
            }
            if (remMs <= 0) {
                failPatriarchEscapeHunt();
            }
        }, 150);
    }

    function triggerPatriarchEscape() {
        const dlgDialog = document.getElementById("mqDialogueDialog");
        if (!dlgDialog) {
            startPatriarchEscapeHunt();
            return;
        }
        const lines = [
            { speaker: "Ashen Dao Patriarch", role: "Wounded Sovereign", portrait: "assets/images/boss_patriarch_ready.webp?v=2", text: "Hmph! Not bad, forcing me to half my strength! Still, a master of ash never falls standing still." },
            { speaker: "You", role: "Immortal Cultivator", portrait: "assets/images/monk_player_bust.jpg?v=1", text: "Hold your ground, Patriarch! You cannot outrun the seals of this realm!" },
            { speaker: "Ashen Dao Patriarch", role: "Wounded Sovereign", portrait: "assets/images/boss_patriarch_ready.webp?v=2", text: "Watch me scatter thirty ink-and-ash phantoms across both the Northern and Southern continents! You have one minute to expose my true body, or we begin this duel anew!" }
        ];
        let step = 0;
        const escFn = s => String(s ?? "").replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const render = () => {
            const line = lines[step];
            const isLast = step === lines.length - 1;
            const isPlayer = line.speaker === "You";
            dlgDialog.innerHTML = `
                <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
                <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
                <div class="mq-vn-shell">
                    <div class="mq-vn-topbar">
                        <span>Patriarch Escape</span>
                        <span class="mq-vn-step">${step + 1} / ${lines.length}</span>
                    </div>
                    <div class="mq-vn-stage">
                        <div class="mq-vn-portrait-wrap">
                            <div class="mq-medallion is-lg${isPlayer ? " is-player-transparent" : ""}">
                                <img src="${line.portrait}" alt="${escFn(line.speaker)}" referrerPolicy="no-referrer">
                            </div>
                        </div>
                        <div class="mq-vn-textbox">
                            <div class="mq-vn-speaker-row">
                                <strong class="mq-vn-speaker">${escFn(line.speaker)}</strong>
                                <span class="mq-vn-role">${escFn(line.role)}</span>
                            </div>
                            <p class="mq-vn-line">${escFn(line.text)}</p>
                            <div class="mq-vn-actions">
                                <div class="mq-vn-btn-group">
                                    <button type="button" id="mqPatriarchEscapeNextBtn" class="w3-button mq-btn-primary">${isLast ? "Hunt Him Down! (60s)" : "Continue"}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            dlgDialog.querySelector("#mqPatriarchEscapeNextBtn")?.addEventListener("click", () => {
                if (!isLast) {
                    step += 1;
                    render();
                } else {
                    dlgDialog.close();
                    startPatriarchEscapeHunt();
                }
            });
        };
        render();
        if (!dlgDialog.open) dlgDialog.showModal();
    }

    function inspectPatriarchPin(pin) {
        if (!patriarchHunt || !patriarchHunt.active || !pin) return;
        const target = patriarchHunt.pins.find(p => p.id === pin.id && !p.cleared);
        if (!target) return;
        if (!target.isReal) {
            target.cleared = true;
            const left = patriarchHunt.pins.filter(p => !p.cleared).length;
            if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
            if (typeof window.showToast === "function") {
                window.showToast(`False disguise! Just ink and ash. ${left} "???" marks remaining!`);
            }
            if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
            if (typeof window.UnifiedWorldMap?.updatePatriarchHuntHud === "function") {
                window.UnifiedWorldMap.updatePatriarchHuntHud();
            }
            return;
        }
        // Found the REAL Patriarch!
        clearPatriarchEscapeHunt();
        patriarchEscapedThisAttempt = true;
        if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
        const dlgDialog = document.getElementById("mqDialogueDialog");
        if (!dlgDialog) {
            if (typeof window.startBossBattle === "function") window.startBossBattle({ resumeHalfHp: true });
            return;
        }
        const escFn = s => String(s ?? "").replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        dlgDialog.innerHTML = `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-vn-shell">
                <div class="mq-vn-topbar">
                    <span>True Body Exposed!</span>
                </div>
                <div class="mq-vn-stage">
                    <div class="mq-vn-portrait-wrap">
                        <div class="mq-medallion is-lg">
                            <img src="assets/images/boss_patriarch_ready.webp?v=2" alt="Ashen Dao Patriarch" referrerPolicy="no-referrer">
                        </div>
                    </div>
                    <div class="mq-vn-textbox">
                        <div class="mq-vn-speaker-row">
                            <strong class="mq-vn-speaker">Ashen Dao Patriarch</strong>
                            <span class="mq-vn-role">Cornered Sovereign</span>
                        </div>
                        <p class="mq-vn-line">${escFn("Impossible! You tore through thirty phantoms before my rift closed?! Fine then, no more shadows. Finish me here!")}</p>
                        <div class="mq-vn-actions">
                            <div class="mq-vn-btn-group">
                                <button type="button" id="mqPatriarchResumeBtn" class="w3-button mq-btn-primary">Finish Him! (50% HP)</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        dlgDialog.querySelector("#mqPatriarchResumeBtn")?.addEventListener("click", () => {
            dlgDialog.close();
            if (typeof window.startBossBattle === "function") window.startBossBattle({ resumeHalfHp: true });
        });
        if (!dlgDialog.open) dlgDialog.showModal();
    }

    function inspectDecoy(decoy) {
        if (!decoy) return;
        if (decoy.isPatriarchPhantom) {
            inspectPatriarchPin(decoy);
            return;
        }
        const dlgDialog = document.getElementById("mqDialogueDialog");
        if (!dlgDialog) return;
        const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        dlgDialog.innerHTML = `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-vn-shell">
                <div class="mq-vn-topbar">
                    <span>Investigation Search : ${esc(decoy.pinName)}</span>
                    <button type="button" class="dialog-close" aria-label="Close dialogue" onclick="document.getElementById('mqDialogueDialog').close()">×</button>
                </div>
                <div class="mq-vn-stage">
                    <div class="mq-vn-portrait-wrap">
                        <div class="mq-medallion is-lg is-player-transparent">
                            <img src="assets/images/monk_player_bust.jpg?v=1" alt="Inspection" referrerPolicy="no-referrer">
                        </div>
                    </div>
                    <div class="mq-vn-textbox">
                        <div class="mq-vn-speaker-row">
                            <strong class="mq-vn-speaker">${esc(decoy.npc || "Thorough Search")}</strong>
                            <span class="mq-vn-role">False Trail</span>
                        </div>
                        <p class="mq-vn-line">${esc(decoy.text || "You search the area thoroughly... Nothing of interest here! The real clue must be at one of the other markers.")}</p>
                        <div class="mq-vn-actions">
                            <div class="mq-vn-btn-group">
                                <button type="button" class="w3-button mq-btn-primary" onclick="document.getElementById('mqDialogueDialog').close()">Search Elsewhere</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        if (!dlgDialog.open) dlgDialog.showModal();
        if (typeof window.showToast === "function") window.showToast("Nothing of interest found here. Try another marker!", true);
    }

    function selectCrisisNode(nodeId) {
        const m = getCurrentMission();
        if (!m || !Array.isArray(m.nodes)) return false;
        const mq = ensureState();
        if (mq.travel) {
            if (typeof showToast === "function") showToast(`Finish walking to ${mq.travel.pinName} first.`, true);
            return false;
        }
        const cleared = new Set(mq.clearedNodeIds || []);
        const target = m.nodes.find(nd => nd.id === nodeId && !cleared.has(nd.id));
        if (!target) return false;
        mq.activeNodeId = target.id;
        mq.stepIndex = 0;
        const pinInfo = getMissionLegContext(m, mq);
        mq.atQuestPin = isStandingAtPin(mq, pinInfo);
        if (typeof saveGameData === "function") saveGameData();
        syncAllUi();
        return true;
    }

    function getVillageQuestTarget(provId) {
        if (!provId) return null;
        const info = getActivePinTarget();
        if (!info || !info.insideVillage || info.villageLocId !== provId) return null;
        return info;
    }

    function openDialogueForVillage(provId) {
        const info = getVillageQuestTarget(provId);
        if (!info) return false;
        if (!info.atTarget) {
            if (typeof showToast === "function") {
                showToast(`Travel to ${info.pinName} first before completing this quest.`, true);
            }
            return false;
        }
        openActiveQuestInteraction();
        return true;
    }

    function isLocUnlockedForMission(locId) {
        if (!locId || locId === "mortal-village") return true;
        if (locId === "ashen-sanctum") {
            return Boolean(
                (typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked())
                || (typeof gameData !== "undefined" && gameData?.bossDefeated === true)
            );
        }
        if (typeof window.isProvinceUnlocked === "function" && Array.isArray(window.PROVINCE_META)) {
            const prov = window.PROVINCE_META.find(p => p.id === locId);
            if (prov) return window.isProvinceUnlocked(prov);
        }
        return true;
    }

    function getProvinceLockReason(locId) {
        if (locId === "ashen-sanctum") {
            return "Ashen Dao Sanctum: Complete Breakseal Rebirth (Major Tier 2)";
        }
        if (typeof window.getProvinceRequirements === "function" && Array.isArray(window.PROVINCE_META)) {
            const prov = window.PROVINCE_META.find(p => p.id === locId);
            if (prov) {
                const unmet = window.getProvinceRequirements(prov).filter(r => !r.met).map(r => r.label);
                if (unmet.length) return `${prov.name}: ${unmet.join(", ")}`;
            }
        }
        return locId;
    }

    function handleQuestArrivalUi(arrivedPinName) {
        const onMapTab = typeof activeTabId !== "undefined" ? activeTabId === "hunting" : true;
        if (!onMapTab) {
            if (typeof showToast === "function") showToast(`Arrived at ${arrivedPinName}. Open World tab to continue!`);
            return;
        }
        const info = getActivePinTarget();
        if (info && info.insideVillage && info.villageLocId) {
            const m = info.mission;
            if (typeof window.openProvincePanel === "function") {
                window.openProvincePanel(info.villageLocId, "villagers");
            }
            if (typeof window.switchProvinceTab === "function") {
                window.switchProvinceTab("villagers");
            }
            if (typeof showToast === "function") {
                if (m?.kidnapped && info.stageIndex === 0) {
                    showToast(`${m.kidnapped.villagerName} is missing from ${info.pinName}! Inspect Villagers and speak with ${info.npc}.`);
                } else if (m && isInfiltratorPending(m)) {
                    const pendingInfs = getActiveInfiltratorsForProvince(info.villageLocId);
                    showToast(`Inspect the Villagers list for ${pendingInfs.length > 1 ? `${pendingInfs.length} unfamiliar faces` : "the unfamiliar face"}, or talk to ${info.npc}.`);
                } else {
                    showToast(`Arrived at ${info.pinName}. Speak with ${info.npc} in Villagers to continue!`);
                }
            }
            return;
        }
        setTimeout(() => openActiveQuestInteraction(), 120);
    }

    function startQuestPinTravel(info) {
        if (typeof gameData === "undefined" || !info) return;
        const mq = ensureState();
        const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
        if (gameData.travelDestination || tpState) {
            if (typeof showToast === "function") showToast("Finish your current road travel first.", true);
            return;
        }
        if (mq.travel) {
            if (typeof showToast === "function") {
                showToast(`Walking to ${mq.travel.pinName} (${Math.max(1, Math.ceil(mq.travel.daysRemaining))}d left).`);
            }
            window.UnifiedWorldMap?.centerOnPlayer?.(true);
            return;
        }
        if (!isLocUnlockedForMission(info.locId)) {
            const reason = getProvinceLockReason(info.locId);
            if (typeof showToast === "function") {
                showToast(`Region sealed. Unlock ${reason} first.`, true);
            }
            window.UnifiedWorldMap?.flyToLocation?.(info.locId, 1.05);
            return;
        }

        const fromX = mq.playerX;
        const fromY = mq.playerY;
        const days = getQuestTravelDays(fromX, fromY, info.pinX, info.pinY);

        if (days <= 0) {
            const applyPinArrival = (s) => {
                s.playerX = info.pinX;
                s.playerY = info.pinY;
                s.atQuestPin = true;
                s.travel = null;
                const provLoc = window.UnifiedWorldMap?.getLocationById?.(info.locId)
                    || (Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META.find(p => p.id === info.locId) : null);
                const nearVillage = Boolean(info.insideVillage || (provLoc && Math.hypot(info.pinX - provLoc.x, info.pinY - provLoc.y) < 1.25));
                if (nearVillage) {
                    s.playerProvinceId = info.locId;
                    if (typeof gameData !== "undefined" && gameData && (info.locId !== "mortal-village" || s.mortalVillageRevealed)) {
                        gameData.currentProvinceId = info.locId;
                        if (typeof window.getCity === "function" && window.getCity(info.locId)) {
                            gameData.currentCity = info.locId;
                        }
                    }
                } else {
                    s.playerProvinceId = null;
                }
            };
            if (typeof window.startQuestPinTeleport === "function") {
                window.startQuestPinTeleport(info.pinName, () => {
                    const s = ensureState();
                    applyPinArrival(s);
                    if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
                    if (typeof showToast === "function") showToast(`Teleported to ${info.pinName}.`);
                    syncAllUi();
                    if (typeof saveGameData === "function") saveGameData();
                    handleQuestArrivalUi(info.pinName);
                });
                return;
            }
            applyPinArrival(mq);
            if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
            if (typeof showToast === "function") showToast(`Teleported to ${info.pinName}.`);
            syncAllUi();
            handleQuestArrivalUi(info.pinName);
            return;
        }

        mq.atQuestPin = false;
        mq.travel = {
            fromX,
            fromY,
            toX: info.pinX,
            toY: info.pinY,
            locId: info.locId,
            pinName: info.pinName,
            daysTotal: days,
            daysRemaining: days,
            missionNum: info.mission.num
        };
        pendingAutoOpenAfterTravel = true;

        if (typeof window.playUiSfx === "function") window.playUiSfx("travel");
        if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(true);
        if (typeof window.addStoryEntry === "function") {
            window.addStoryEntry(`Main Quest #${info.mission.num}: Walking toward ${info.pinName} (${days}d).`);
        }
        if (typeof showToast === "function") showToast(`Traveling to ${info.pinName} (${days}d)...`);
        window.UnifiedWorldMap?.sync?.();
        window.UnifiedWorldMap?.centerOnPlayer?.(true);
        updateTracker();
        if (typeof saveGameData === "function") saveGameData();
    }

    function advanceQuestTravel(gameDaysElapsed) {
        const mq = ensureState();
        if (!mq.travel || gameDaysElapsed <= 0) return;
        mq.travel.daysRemaining = Math.max(0, mq.travel.daysRemaining - gameDaysElapsed);
        const total = Math.max(0.01, mq.travel.daysTotal || 1);
        const p = Math.max(0, Math.min(1, 1 - mq.travel.daysRemaining / total));
        mq.playerX = mq.travel.fromX + (mq.travel.toX - mq.travel.fromX) * p;
        mq.playerY = mq.travel.fromY + (mq.travel.toY - mq.travel.fromY) * p;

        if (typeof window.UnifiedWorldMap?.syncPlayer === "function") {
            window.UnifiedWorldMap.syncPlayer();
        }
        updateTracker();

        if (mq.travel.daysRemaining <= 0) {
            const arrivedPinName = mq.travel.pinName;
            const arrivedLocId = mq.travel.locId;
            mq.playerX = mq.travel.toX;
            mq.playerY = mq.travel.toY;
            mq.atQuestPin = true;
            mq.travel = null;

            // Only mark inside a province if the quest pin is actually inside/at that village
            const provLoc = window.UnifiedWorldMap?.getLocationById?.(arrivedLocId)
                || (Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META.find(p => p.id === arrivedLocId) : null);
            const nearVillage = Boolean(provLoc && Math.hypot(mq.playerX - provLoc.x, mq.playerY - provLoc.y) < 1.25);
            if (nearVillage) {
                mq.playerProvinceId = arrivedLocId;
                if (typeof gameData !== "undefined" && gameData && (arrivedLocId !== "mortal-village" || mq.mortalVillageRevealed)) {
                    gameData.currentProvinceId = arrivedLocId;
                    if (typeof window.getCity === "function" && window.getCity(arrivedLocId)) {
                        gameData.currentCity = arrivedLocId;
                    }
                }
            } else {
                mq.playerProvinceId = null;
            }

            if (typeof window.syncTravelSfx === "function") window.syncTravelSfx(false);
            if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
            syncAllUi();
            if (typeof saveGameData === "function") saveGameData();

            if (pendingAutoOpenAfterTravel) {
                pendingAutoOpenAfterTravel = false;
                handleQuestArrivalUi(arrivedPinName);
            } else {
                pendingAutoOpenAfterTravel = false;
                if (typeof showToast === "function") showToast(`Arrived at ${arrivedPinName}. Tap the Mission Pin to continue!`);
            }
        }
    }

    function openActiveQuestInteraction() {
        const info = getActivePinTarget();
        if (!info) {
            openQuestOverviewModal();
            return;
        }
        // Strictly require walking to the Mission Pin BEFORE opening dialogue or battle!
        if (!info.atTarget) {
            startQuestPinTravel(info);
            return;
        }
        const mq = ensureState();
        const legCtx = getMissionLegContext(info.mission, mq);
        if (info.mission.sabotageBase && mq.stepIndex === 1) {
            openSabotageSiegeModal(info.mission);
            return;
        }
        if (info.mission.caravanEscort && mq.stepIndex === 1) {
            if (!escortRuntime || !escortRuntime.active || escortRuntime.missionId !== info.mission.id) {
                startCaravanEscort(info.mission);
            } else {
                window.UnifiedWorldMap?.centerOnPlayer?.(true);
            }
            return;
        }
        if (mq.stepIndex === 0 || mq.stepIndex === 1) {
            mq.stepIndex = 0;
            openDialogueModal(info.mission, "opening", legCtx);
        } else if (mq.stepIndex === 2) {
            openDialogueModal(info.mission, "post", legCtx);
        } else if (mq.stepIndex === 3 && info.mission.deliveryTo) {
            openDialogueModal(info.mission, "delivery", legCtx);
        }
    }

    function onArriveAtLocation(destId) {
        const mq = ensureState();
        const loc = window.UnifiedWorldMap?.getLocationById?.(destId);
        mq.travel = null;
        if (loc) {
            mq.playerX = loc.x;
            mq.playerY = loc.y;
            mq.playerProvinceId = destId;
            const cur = getActivePinTarget();
            mq.atQuestPin = Boolean(cur && Math.hypot(cur.pinX - loc.x, cur.pinY - loc.y) < 0.35);
        } else {
            mq.playerProvinceId = destId || null;
            mq.atQuestPin = false;
        }
        updateTracker();
    }

    function getPlayerCoordsOverride() {
        if (escortRuntime?.active && typeof gameData !== "undefined" && gameData?.mainQuest) {
            const rmq = gameData.mainQuest;
            if (Number.isFinite(rmq.playerX) && Number.isFinite(rmq.playerY)) {
                _escortPlayerPos.x = rmq.playerX;
                _escortPlayerPos.y = rmq.playerY;
                _escortPlayerPos.traveling = Boolean(escortRuntime.walking);
                return _escortPlayerPos;
            }
        }
        const mq = ensureState();
        if (mq.travel) {
            return {
                x: mq.playerX,
                y: mq.playerY,
                traveling: true,
                daysRemaining: mq.travel.daysRemaining,
                pinName: mq.travel.pinName
            };
        }
        if (escortRuntime?.active && Number.isFinite(mq.playerX) && Number.isFinite(mq.playerY)) {
            _escortPlayerPos.x = mq.playerX;
            _escortPlayerPos.y = mq.playerY;
            _escortPlayerPos.traveling = Boolean(escortRuntime.walking);
            return _escortPlayerPos;
        }
        if (Number.isFinite(mq.playerX) && Number.isFinite(mq.playerY)) {
            const curId = (typeof gameData !== "undefined" && gameData)
                ? (gameData.currentProvinceId || gameData.currentCity || "mortal-village")
                : null;
            // Do not let stale quest coordinates snap the avatar back to an old village/province
            // after normal travel moved gameData.currentProvinceId elsewhere.
            // Keep null playerProvinceId intact so finishing an off-road mission leaves you on that spot.
            if (curId && mq.playerProvinceId && mq.playerProvinceId !== curId) {
                return null;
            }
            return {
                x: mq.playerX,
                y: mq.playerY,
                traveling: false,
                daysRemaining: 0
            };
        }
        return null;
    }

    function ensureDialogs() {
        let dlgDialog = document.getElementById("mqDialogueDialog");
        if (!dlgDialog) {
            dlgDialog = document.createElement("dialog");
            dlgDialog.id = "mqDialogueDialog";
            dlgDialog.className = "mq-dialogue-dialog";
            dlgDialog.setAttribute("aria-label", "Main Quest Dialogue");
            document.body.appendChild(dlgDialog);
        }
        let btlDialog = document.getElementById("mqBattleDialog");
        if (!btlDialog) {
            btlDialog = document.createElement("dialog");
            btlDialog.id = "mqBattleDialog";
            btlDialog.className = "boss-battle-dialog wb-battle-dialog mq-battle-dialog";
            btlDialog.setAttribute("aria-label", "Main Quest Combat");
            document.body.appendChild(btlDialog);
        }
        let logDialog = document.getElementById("mqOverviewDialog");
        if (!logDialog) {
            logDialog = document.createElement("dialog");
            logDialog.id = "mqOverviewDialog";
            logDialog.className = "qi-richness-dialog mq-overview-dialog";
            logDialog.setAttribute("aria-label", "Main Quest Act Chronicle");
            document.body.appendChild(logDialog);
        }
        let sabDialog = document.getElementById("mqSabotageDialog");
        if (!sabDialog) {
            sabDialog = document.createElement("dialog");
            sabDialog.id = "mqSabotageDialog";
            sabDialog.className = "mq-dialogue-dialog mq-sabotage-dialog";
            sabDialog.setAttribute("aria-label", "Sabotage and Destruction Siege");
            document.body.appendChild(sabDialog);
        }
        return { dlgDialog, btlDialog, logDialog, sabDialog };
    }

    let sabotageStrikeLockUntil = 0;

    function ensureSabotageState(m) {
        const mq = ensureState();
        const cfg = m?.sabotageBase;
        if (!cfg) return null;
        if (!mq.sabotageState || mq.sabotageState.missionId !== m.id || !Number.isFinite(mq.sabotageState.maxHp)) {
            mq.sabotageState = {
                missionId: m.id,
                hp: cfg.maxHp,
                maxHp: cfg.maxHp,
                playerHp: null,
                hitsLanded: 0,
                nextSpawnAtHit: cfg.spawnEveryHit ? 1 : 2,
                spawnWave: cfg.dualFlankStart ? 1 : 0,
                leftEnemy: cfg.dualFlankStart ? { poolIdx: 0 } : null,
                rightEnemy: cfg.dualFlankStart && Array.isArray(cfg.defenderPool) && cfg.defenderPool.length > 1 ? { poolIdx: 1 } : null,
                defeatedGuards: 0,
                statusLog: cfg.dualFlankStart
                    ? `${cfg.name} guards burst out from both sides! Clear them before striking the grotto!`
                    : `Strike ${cfg.name} to weaken its structure. Watch both flanks for defending monks!`
            };
        }
        return mq.sabotageState;
    }

    function getSabotagePhase(cfg, hp, maxHp) {
        const pct = Math.max(0, hp / Math.max(1, maxHp));
        if (hp <= 0) {
            return {
                key: "ruined",
                chipClass: "is-ruined",
                label: "Destroyed Ruins",
                img: cfg.ruinedImg || cfg.burningImg || cfg.intactImg
            };
        }
        if (pct <= 0.25) {
            return {
                key: "critical",
                chipClass: "is-critical",
                label: "Critical Burn",
                img: cfg.burningImg || cfg.intactImg
            };
        }
        if (pct <= 0.58) {
            return {
                key: "burning",
                chipClass: "is-burning",
                label: "Scorched & Burning",
                img: cfg.burningImg || cfg.intactImg
            };
        }
        return {
            key: "intact",
            chipClass: "is-intact",
            label: "Fortified Base",
            img: cfg.intactImg
        };
    }

    function getDefenderFromSlot(cfg, slot) {
        if (!cfg || !slot) return null;
        const pool = Array.isArray(cfg.defenderPool) ? cfg.defenderPool : [];
        if (!pool.length) return null;
        const idx = Math.abs(Number(slot.poolIdx) || 0) % pool.length;
        return pool[idx];
    }

    function renderSabotageFlankSlot(cfg, side, slot) {
        const sideLabel = side === "left" ? "Left Flank" : "Right Flank";
        if (!slot) {
            return `<div class="mq-sabotage-flank-empty">${sideLabel} Clear</div>`;
        }
        const enemy = getDefenderFromSlot(cfg, slot);
        if (!enemy) {
            return `<div class="mq-sabotage-flank-empty">${sideLabel} Clear</div>`;
        }
        return `
            <button type="button" class="mq-sabotage-encounter-btn" data-sabotage-side="${side}" aria-label="Battle ${esc(enemy.name)} on ${sideLabel}">
                <span class="mq-sabotage-encounter-kicker">${sideLabel} Guard</span>
                <div class="mq-sabotage-encounter-avatar">
                    <img src="${enemy.portrait}" alt="${esc(enemy.name)}" draggable="false" referrerPolicy="no-referrer">
                </div>
                <strong class="mq-sabotage-encounter-name">${esc(enemy.name)}</strong>
                <span class="mq-sabotage-encounter-meta">${esc(enemy.title)} · HP ${fmtNum(enemy.maxHp)}</span>
                <span class="mq-sabotage-encounter-cta">Battle Monk</span>
            </button>
        `;
    }

    function renderSabotageModal(m, fxOpts) {
        const sabDialog = document.getElementById("mqSabotageDialog");
        if (!sabDialog || !m?.sabotageBase) return;
        const cfg = m.sabotageBase;
        const st = ensureSabotageState(m);
        const phase = getSabotagePhase(cfg, st.hp, st.maxHp);
        const hpPct = Math.max(0, Math.min(100, Math.round((st.hp / Math.max(1, st.maxHp)) * 100)));
        const hasGuards = Boolean(st.leftEnemy || st.rightEnemy);
        const isDestroyed = st.hp <= 0;

        let atkBtnHtml = "";
        let lockNoteHtml = "";
        if (isDestroyed) {
            atkBtnHtml = `<button type="button" id="mqSabotageVictoryBtn" class="mq-sabotage-attack-btn is-victory">Survey Ruins &amp; Claim Victory</button>`;
        } else if (hasGuards) {
            const sideText = st.leftEnemy && st.rightEnemy
                ? "both flanks"
                : (st.leftEnemy ? "the left flank" : "the right flank");
            atkBtnHtml = `<button type="button" id="mqSabotageAttackBtn" class="mq-sabotage-attack-btn is-locked" disabled>Defenders Blocking! Clear Flanks First</button>`;
            lockNoteHtml = `<p class="mq-sabotage-lock-note">${esc(cfg.defenderLabel || "Red-Sash guards")} rushed out! Click the encounter button on ${sideText} to battle before hitting the base again.</p>`;
        } else {
            atkBtnHtml = `<button type="button" id="mqSabotageAttackBtn" class="mq-sabotage-attack-btn">Strike ${esc(cfg.name)}</button>`;
        }

        const hitCls = fxOpts?.hit ? " is-base-hit" : "";
        const arenaHitCls = fxOpts?.hit ? " is-arena-hit" : "";
        const bgStyle = cfg.arenaBg ? ` style="background-image: url('${esc(cfg.arenaBg)}');"` : "";

        const attrs = typeof window.getAttributes === "function" ? window.getAttributes() : { maxHealth: 300 };
        const pMaxHp = Math.max(100, Math.round(attrs.maxHealth || 300));
        const pCurHp = (Number.isFinite(st.playerHp) && st.playerHp > 0)
            ? Math.min(pMaxHp, Math.max(1, Math.round(st.playerHp)))
            : pMaxHp;
        const pHpPct = Math.round((pCurHp / Math.max(1, pMaxHp)) * 100);
        const pHpCls = pHpPct < 30 ? " is-critical" : (pHpPct < 65 ? " is-wounded" : "");

        sabDialog.innerHTML = `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-sabotage-shell">
                <div class="mq-vn-topbar">
                    <span class="mq-vn-topbar-title">
                        <span class="mq-vn-type-tag is-sabotage">Sabotage Siege</span>
                        <span>Act ${toRoman(m.tier || 1)} · Arc ${m.arc || 1} : ${esc(m.title)}</span>
                    </span>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="mq-sabotage-phase-chip ${phase.chipClass}">${esc(phase.label)}</span>
                        <button type="button" class="dialog-close" aria-label="Close siege panel" onclick="document.getElementById('mqSabotageDialog').close()">×</button>
                    </div>
                </div>
                <div id="mqSabotageArena" class="mq-sabotage-arena${arenaHitCls}"${bgStyle}>
                    <div class="mq-sabotage-flank is-left">
                        ${isDestroyed ? `<div class="mq-sabotage-flank-empty">Outpost Collapsed</div>` : renderSabotageFlankSlot(cfg, "left", st.leftEnemy)}
                    </div>
                    <div class="mq-sabotage-center">
                        <div class="mq-sabotage-base-head">
                            <strong class="mq-sabotage-base-name">${esc(cfg.name)}</strong>
                            <span class="mq-sabotage-base-sub">${esc(cfg.subtitle || "Enemy Base Structure")}</span>
                        </div>
                        <div class="mq-sabotage-base-stage">
                            <div class="mq-sabotage-base-glow is-${phase.key}" aria-hidden="true"></div>
                            <img id="mqSabotageBaseImg" class="mq-sabotage-base-img is-phase-${phase.key}${hitCls}" src="${esc(phase.img)}" alt="${esc(cfg.name)}" draggable="false">
                            <div id="mqSabotageDmgPopup" class="mq-sabotage-dmg-popup" aria-live="off"></div>
                        </div>
                        <div class="mq-sabotage-hp-box">
                            <div class="mq-sabotage-hp-meta">
                                <span>Structure HP</span>
                                <span>${fmtNum(st.hp)} / ${fmtNum(st.maxHp)} (${hpPct}%)</span>
                            </div>
                            <div class="mq-sabotage-hp-track">
                                <span class="mq-sabotage-hp-fill${isDestroyed ? " is-ruined" : ""}" style="width:${hpPct}%;"></span>
                            </div>
                            <div class="mq-sabotage-player-hp-row${pHpCls}">
                                <span>Your Siege HP</span>
                                <span>${fmtNum(pCurHp)} / ${fmtNum(pMaxHp)} (${pHpPct}%)</span>
                            </div>
                        </div>
                        <div class="mq-sabotage-actions-wrap">
                            ${atkBtnHtml}
                            ${lockNoteHtml}
                        </div>
                    </div>
                    <div class="mq-sabotage-flank is-right">
                        ${isDestroyed ? `<div class="mq-sabotage-flank-empty">Outpost Collapsed</div>` : renderSabotageFlankSlot(cfg, "right", st.rightEnemy)}
                    </div>
                </div>
                <div class="mq-sabotage-footer">
                    <span>${esc(st.statusLog || "")}</span>
                    <span class="mq-sabotage-footer-stats">Strikes: ${st.hitsLanded} · Guards Cleared: ${st.defeatedGuards}</span>
                </div>
            </div>
        `;

        if (fxOpts?.hit && fxOpts.damage > 0) {
            const pop = sabDialog.querySelector("#mqSabotageDmgPopup");
            if (pop) {
                pop.textContent = `-${fmtNum(fxOpts.damage)}${fxOpts.crit ? " CRIT!" : ""}`;
                pop.className = `mq-sabotage-dmg-popup${fxOpts.crit ? " is-crit" : ""}`;
                void pop.offsetWidth;
                pop.classList.add("show-dmg");
            }
        }

        sabDialog.querySelector("#mqSabotageAttackBtn")?.addEventListener("click", () => handleSabotageStrike(m));
        sabDialog.querySelector("#mqSabotageVictoryBtn")?.addEventListener("click", () => {
            sabDialog.close();
            const mq = ensureState();
            mq.stepIndex = 2;
            if (typeof saveGameData === "function") saveGameData();
            syncAllUi();
            const legCtx = getMissionLegContext(m, mq);
            if (Array.isArray(m.postDialogue) && m.postDialogue.length) {
                openDialogueModal(m, "post", legCtx);
            } else {
                completeCurrentMission(m);
            }
        });
        sabDialog.querySelectorAll("[data-sabotage-side]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const side = btn.getAttribute("data-sabotage-side");
                if (side === "left" || side === "right") {
                    launchSabotageGuardBattle(m, side);
                }
            });
        });
    }

    function openSabotageSiegeModal(m) {
        if (!m || !m.sabotageBase) return;
        const mq = ensureState();
        mq.stepIndex = 1;
        ensureSabotageState(m);
        const { sabDialog } = ensureDialogs();
        renderSabotageModal(m);
        if (!sabDialog.open) sabDialog.showModal();
    }

    function spawnSabotageGuardsIfReady(m, st, prevHp) {
        const cfg = m.sabotageBase;
        const pool = Array.isArray(cfg.defenderPool) ? cfg.defenderPool : [];
        if (!pool.length || st.hp <= 0) return false;
        const maxHp = Math.max(1, st.maxHp);
        const crossedBurning = prevHp > maxHp * 0.58 && st.hp <= maxHp * 0.58;
        const crossedCritical = prevHp > maxHp * 0.25 && st.hp <= maxHp * 0.25;
        const hitDue = st.hitsLanded >= st.nextSpawnAtHit;

        if (!crossedBurning && !crossedCritical && !hitDue) return false;

        const w = st.spawnWave;
        let spawnedNames = [];
        if (cfg.spawnEveryHit) {
            if (!st.leftEnemy) {
                const idxL = (w * 2) % pool.length;
                st.leftEnemy = { poolIdx: idxL };
                spawnedNames.push(pool[idxL].name);
            }
            if (!st.rightEnemy) {
                const idxR = (w * 2 + 1) % pool.length;
                st.rightEnemy = { poolIdx: idxR };
                spawnedNames.push(pool[idxR].name);
            }
        } else if (w === 0) {
            st.leftEnemy = { poolIdx: 0 };
            spawnedNames.push(pool[0 % pool.length].name);
        } else if (w === 1 || crossedBurning || crossedCritical) {
            if (!st.leftEnemy) {
                const idxL = (w * 2) % pool.length;
                st.leftEnemy = { poolIdx: idxL };
                spawnedNames.push(pool[idxL].name);
            }
            if (!st.rightEnemy) {
                const idxR = (w * 2 + 1) % pool.length;
                st.rightEnemy = { poolIdx: idxR };
                spawnedNames.push(pool[idxR].name);
            }
        } else if (w % 2 === 0) {
            if (!st.rightEnemy) {
                const idxR = (w + 1) % pool.length;
                st.rightEnemy = { poolIdx: idxR };
                spawnedNames.push(pool[idxR].name);
            }
        } else {
            if (!st.leftEnemy) {
                const idxL = w % pool.length;
                st.leftEnemy = { poolIdx: idxL };
                spawnedNames.push(pool[idxL].name);
            }
        }
        st.spawnWave += 1;
        st.nextSpawnAtHit = cfg.spawnEveryHit
            ? st.hitsLanded + 1
            : st.hitsLanded + (Math.random() < 0.5 ? 2 : 3);
        if (spawnedNames.length) {
            st.statusLog = `${spawnedNames.join(" & ")} rushed out to defend ${cfg.name}! Defeat them to continue!`;
            return true;
        }
        return false;
    }

    function handleSabotageStrike(m) {
        const now = Date.now();
        if (now < sabotageStrikeLockUntil) return;
        const cfg = m?.sabotageBase;
        if (!cfg) return;
        const st = ensureSabotageState(m);
        if (!st || st.hp <= 0) return;
        if (st.leftEnemy || st.rightEnemy) return;

        sabotageStrikeLockUntil = now + 260;

        const attrs = typeof window.getAttributes === "function" ? window.getAttributes() : { strength: 16 };
        const str = Math.max(8, Number(attrs.strength || 16));
        const isCrit = Math.random() < 0.18;
        const raw = Math.round(str * 5.8 * (0.9 + Math.random() * 0.2) * (isCrit ? 1.42 : 1));
        const minPct = Number.isFinite(cfg.hitMinPct) ? cfg.hitMinPct : 0.08;
        const maxPct = Number.isFinite(cfg.hitMaxPct) ? cfg.hitMaxPct : (isCrit ? 0.18 : 0.13);
        const minHit = Math.max(40, Math.round(st.maxHp * minPct));
        const maxHit = Math.max(minHit + 20, Math.round(st.maxHp * (isCrit ? maxPct * 1.25 : maxPct)));
        const dmg = Math.min(maxHit, Math.max(minHit, raw));

        const prevHp = st.hp;
        const prevPhase = getSabotagePhase(cfg, prevHp, st.maxHp).key;
        st.hp = Math.max(0, st.hp - dmg);
        st.hitsLanded += 1;
        const nextPhase = getSabotagePhase(cfg, st.hp, st.maxHp).key;

        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");

        if (st.hp <= 0) {
            st.leftEnemy = null;
            st.rightEnemy = null;
            st.statusLog = `${cfg.name} collapses into smoldering ruins! Survey the rubble to finish.`;
        } else {
            const spawned = spawnSabotageGuardsIfReady(m, st, prevHp);
            if (!spawned) {
                if (nextPhase !== prevPhase) {
                    st.statusLog = nextPhase === "burning"
                        ? (cfg.burnLine || `${cfg.name} catches fire! Red embers crack the timber frame!`)
                        : `Critical damage! ${cfg.name} is crumbling fast!`;
                } else {
                    st.statusLog = `Struck ${cfg.name} for ${fmtNum(dmg)}${isCrit ? " critical" : ""} damage!`;
                }
            }
        }

        if (typeof saveGameData === "function") saveGameData();
        syncAllUi();
        renderSabotageModal(m, { hit: true, damage: dmg, crit: isCrit });
    }

    function launchSabotageGuardBattle(m, side) {
        const cfg = m?.sabotageBase;
        if (!cfg) return;
        const st = ensureSabotageState(m);
        const slot = side === "left" ? st.leftEnemy : st.rightEnemy;
        const enemy = getDefenderFromSlot(cfg, slot);
        if (!enemy) return;

        const sabDialog = document.getElementById("mqSabotageDialog");
        if (sabDialog?.open) sabDialog.close();

        const mq = ensureState();
        const legCtx = getMissionLegContext(m, mq);
        const sideLabel = side === "left" ? "Left Flank Guard" : "Right Flank Guard";
        const battleLeg = {
            ...legCtx,
            pinName: `${cfg.name} : ${sideLabel}`,
            enemies: [enemy]
        };
        startMissionBattle(m, battleLeg, {
            sabotageSide: side,
            arenaClass: cfg.arenaClass || "is-sabotage-quarry-arena",
            sabotageEnemy: enemy
        });
    }

    function renderOverviewModalBody(logDialog, selectedTierOpt) {
        const mq = ensureState();
        const missions = getMissions();
        const tierMeta = window.MQ_TIER_META || {
            1: { title: "Act I : Qi Gathering", count: 70, arcs: [1, 8] },
            2: { title: "Act II : Foundation", count: 100, arcs: [9, 10] },
            3: { title: "Act III : Core Formation", count: 70, arcs: [11, 12] },
            4: { title: "Act IV : Spirit Severing", count: 120, arcs: [13, 13] },
            5: { title: "Act V : Ashen Sanctum", count: 15, arcs: [14, 14] }
        };
        const curM = getCurrentMission();
        const activeTier = Number.isInteger(selectedTierOpt)
            ? selectedTierOpt
            : (overviewSelectedTier || (curM ? curM.tier : 5));
        overviewSelectedTier = activeTier;

        const goalSummary = mq.actFiveComplete
            ? "Northern Mortal Realm Complete: Ashen Dao Patriarch vanquished & unlocked as a Permanent World Boss. Act VI (Southern Continent Extra Saga) arrives next!"
            : (mq.ashenDaoLearned
                ? `Acts I to V Campaign (${missions.length} Quests): Unify the Four Guardian Beast Seals across 5 realms and defeat the Ashen Dao Patriarch in Act V!`
                : "Current Goal: Follow Elder Zhou's guidance, defend the West Hearthlands, and trace the source of the ash storms.");

        const tierPillsHtml = [1, 2, 3, 4, 5].map((t) => {
            const meta = tierMeta[t] || {};
            const tierMissions = missions.filter(m => (m.tier || 1) === t);
            const firstIdx = tierMissions.length ? missions.indexOf(tierMissions[0]) : 0;
            const lastIdx = tierMissions.length ? missions.indexOf(tierMissions[tierMissions.length - 1]) : 0;
            const isDone = mq.actFiveComplete || (tierMissions.length && mq.missionIndex > lastIdx);
            const isCurr = !mq.actFiveComplete && tierMissions.length && mq.missionIndex >= firstIdx && mq.missionIndex <= lastIdx;
            const statusCls = isDone ? "is-done" : (isCurr ? "is-active" : "is-locked");
            const selCls = activeTier === t ? " is-selected" : "";
            return `<button type="button" class="mq-act-pill ${statusCls}${selCls}" data-tier-tab="${t}"><strong>Act ${toRoman(t)}</strong><span>${tierMissions.length} Quests</span></button>`;
        }).join("") + `<div class="mq-act-pill is-locked is-future"><strong>Act VI · Extra</strong><span>Southern Saga (Coming Later)</span></div>`;

        const visibleMissions = missions.filter(m => (m.tier || 1) === activeTier);
        let prevArc = null;
        const rowsHtml = visibleMissions.map((m) => {
            const idx = missions.indexOf(m);
            const done = mq.actFiveComplete || idx < mq.missionIndex;
            const active = !mq.actFiveComplete && idx === mq.missionIndex;
            const status = done ? "Done" : (active ? "Active" : "Locked");
            const arcHead = (m.arc !== prevArc)
                ? `<li class="mq-arc-divider"><span>Arc ${m.arc}: ${esc(ARC_TITLES[m.arc] || `Arc ${m.arc}`)}</span></li>`
                : "";
            prevArc = m.arc;
            return `${arcHead}
                <li class="mq-chapter-row ${done ? "is-done" : (active ? "is-active" : "is-locked")}">
                    <span class="mq-ch-num">${m.num}</span>
                    <div class="mq-ch-info">
                        <strong>${esc(m.title)}</strong>
                        <span>${esc(getTypeBadge(m.type))} : ${esc(m.pinName)}</span>
                    </div>
                    <span class="mq-ch-status">${status}</span>
                </li>
            `;
        }).join("");

        const progressNum = mq.actFiveComplete ? missions.length : mq.missionIndex;
        logDialog.innerHTML = `
            <div class="mq-briefing-shell">
                <div class="mq-briefing-head">
                    <div>
                        <p class="mq-kicker">Main Quest Chronicles : ${progressNum} / ${missions.length} Quests</p>
                        <h3>${esc(tierMeta[activeTier]?.title || `Tier ${activeTier}`)}</h3>
                        <p class="mq-sub">${esc(goalSummary)}</p>
                    </div>
                    <button type="button" class="dialog-close" aria-label="Close" onclick="document.getElementById('mqOverviewDialog').close()">×</button>
                </div>
                <div class="mq-act-roadmap is-six-tier">${tierPillsHtml}</div>
                <ul class="mq-chapter-list">${rowsHtml}</ul>
            </div>
        `;
        logDialog.querySelectorAll("[data-tier-tab]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const t = Number(btn.getAttribute("data-tier-tab"));
                if (t >= 1 && t <= 5) renderOverviewModalBody(logDialog, t);
            });
        });
    }

    function openQuestOverviewModal() {
        const { logDialog } = ensureDialogs();
        const curM = getCurrentMission();
        renderOverviewModalBody(logDialog, curM ? (curM.tier || 1) : 5);
        if (!logDialog.open) logDialog.showModal();
    }

    function openDialogueModal(m, phase, legCtxOpt) {
        const mq = ensureState();
        const legCtx = legCtxOpt || getMissionLegContext(m, mq);
        let lines = legCtx ? (legCtx.dialogue || []) : (m.dialogue || []);
        if (phase === "post") lines = legCtx ? (legCtx.postDialogue || []) : (m.postDialogue || []);
        else if (phase === "delivery" && m.deliveryTo) lines = m.deliveryTo.dialogue || [];
        if (!lines.length) {
            advanceMissionLegOrComplete(m, legCtx);
            return;
        }
        dialogueState = {
            mission: m,
            phase,
            legCtx,
            lines,
            lineIdx: 0
        };
        const { dlgDialog } = ensureDialogs();
        renderDialogueModal();
        if (!dlgDialog.open) dlgDialog.showModal();
    }

    function advanceMissionLegOrComplete(m, legCtx) {
        const mq = ensureState();
        if (legCtx && legCtx.mode === "node") {
            if (!Array.isArray(mq.clearedNodeIds)) mq.clearedNodeIds = [];
            if (legCtx.nodeId && !mq.clearedNodeIds.includes(legCtx.nodeId)) {
                mq.clearedNodeIds.push(legCtx.nodeId);
            }
            mq.stepIndex = 0;
            const remaining = (m.nodes || []).filter(nd => !mq.clearedNodeIds.includes(nd.id));
            if (remaining.length > 0) {
                mq.activeNodeId = remaining[0].id;
                const nextCtx = getMissionLegContext(m, mq);
                mq.atQuestPin = isStandingAtPin(mq, nextCtx);
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                if (typeof showToast === "function") {
                    showToast(`Crisis point cleared (${mq.clearedNodeIds.length}/${m.nodes.length})! Head to ${remaining[0].pinName}.`);
                }
                syncAllUi();
                if (typeof saveGameData === "function") saveGameData();
                return;
            }
            if (m.finalReport) {
                mq.activeNodeId = null;
                const repCtx = getMissionLegContext(m, mq);
                mq.atQuestPin = isStandingAtPin(mq, repCtx);
                if (typeof showToast === "function") {
                    showToast(`All invasion fronts held! Report to ${m.finalReport.npc} at ${m.finalReport.pinName}.`);
                }
                syncAllUi();
                if (typeof saveGameData === "function") saveGameData();
                return;
            }
        } else if (legCtx && legCtx.mode === "stage") {
            if (legCtx.stageIndex < (m.stages.length - 1)) {
                mq.chainIndex = legCtx.stageIndex + 1;
                mq.stepIndex = 0;
                const nextCtx = getMissionLegContext(m, mq);
                mq.atQuestPin = isStandingAtPin(mq, nextCtx);
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                if (typeof showToast === "function") {
                    showToast(`Next clue: Travel to ${nextCtx.pinName} (${mq.chainIndex + 1}/${m.stages.length}).`);
                }
                syncAllUi();
                if (typeof saveGameData === "function") saveGameData();
                return;
            }
        }
        completeCurrentMission(m);
    }

    function renderDialogueModal() {
        const dlgDialog = document.getElementById("mqDialogueDialog");
        if (!dlgDialog || !dialogueState) return;
        const { mission: m, phase, legCtx, lines, lineIdx } = dialogueState;
        const line = lines[lineIdx] || lines[lines.length - 1];
        const isLastLine = lineIdx >= lines.length - 1;
        const activeEnemies = (phase === "opening" && legCtx && Array.isArray(legCtx.enemies) && legCtx.enemies.length)
            ? legCtx.enemies
            : ((phase === "opening" && !legCtx && Array.isArray(m.enemies) && m.enemies.length) ? m.enemies : []);
        const hasBattle = activeEnemies.length > 0;
        const activePost = legCtx ? legCtx.postDialogue : m.postDialogue;
        const isClassicSecondLeg = Boolean((!legCtx || legCtx.mode === "classic") && m.deliveryTo);
        const hasMoreChainStages = Boolean(legCtx && legCtx.mode === "stage" && legCtx.stageIndex < (m.stages.length - 1));
        const hasMoreNodes = Boolean(legCtx && legCtx.mode === "node" && (legCtx.remainingNodes.length > 1 || m.finalReport));

        const isBossFinaleOpening = Boolean(m.isPatriarchFinale && phase === "opening");
        const bossAlreadyBeaten = typeof gameData !== "undefined" && gameData?.bossDefeated === true;
        const bossReqsMet = typeof window.canChallengeBoss === "function" ? window.canChallengeBoss() : true;

        const isAmbushCutin = Boolean(line.isAmbushInterrupt);
        const isAmbushEngageBtn = Boolean(isLastLine && phase === "opening" && hasBattle && m.type === "ambush");
        let nextBtnLabel = "Continue";
        if (isLastLine) {
            if (isBossFinaleOpening) {
                if (bossAlreadyBeaten) nextBtnLabel = "Hear Patriarch Confession";
                else nextBtnLabel = bossReqsMet ? "Challenge Ashen Dao Patriarch" : "Inspect Patriarch Requirements";
            } else if (phase === "escortIntercept") {
                nextBtnLabel = `Fight ${escortTargetName(dialogueState.escortTarget)}`;
            } else if (phase === "opening") {
                const pendingInfs = isInfiltratorPending(m) ? getMissionInfiltrators(m) : [];
                if (pendingInfs.length) {
                    nextBtnLabel = `Open ${pendingInfs[0].provinceName} Villagers`;
                } else if (m.sabotageBase) {
                    nextBtnLabel = `Assault ${m.sabotageBase.name}`;
                } else if (m.caravanEscort) {
                    nextBtnLabel = "Start Caravan Escort";
                } else if (isAmbushEngageBtn) {
                    nextBtnLabel = "Defend Yourself!";
                } else if (hasBattle) {
                    nextBtnLabel = activeEnemies.length > 1
                        ? `Face ${activeEnemies.length} Opponents`
                        : `Fight ${activeEnemies[0].name}`;
                } else if (isClassicSecondLeg) {
                    nextBtnLabel = `Set Out to ${m.deliveryTo.pinName}`;
                } else if (Array.isArray(activePost) && activePost.length) {
                    nextBtnLabel = "Continue";
                } else if (hasMoreChainStages || hasMoreNodes) {
                    nextBtnLabel = "Follow Trail";
                } else {
                    nextBtnLabel = legCtx?.mode === "finalReport" || m.num > 1 ? "Claim Rewards" : "Complete";
                }
            } else if (phase === "post") {
                if (isClassicSecondLeg) nextBtnLabel = `Escort to ${m.deliveryTo.pinName}`;
                else if (hasMoreChainStages || hasMoreNodes) nextBtnLabel = "Next Location";
                else nextBtnLabel = "Claim Rewards";
            } else {
                nextBtnLabel = "Claim Rewards";
            }
        }

        const isFinalRewardMoment = isLastLine && !isBossFinaleOpening && !isInfiltratorPending(m) && !m.sabotageBase && !m.caravanEscort && !hasMoreChainStages && !hasMoreNodes && (
            (phase === "delivery")
            || (phase === "post" && !isClassicSecondLeg)
            || (phase === "opening" && !hasBattle && !isClassicSecondLeg && !(activePost && activePost.length))
        );
        const showEscortRewardPreview = Boolean(isLastLine && phase === "post" && m.caravanEscort);
        const showRewardLine = isFinalRewardMoment || showEscortRewardPreview;
        const hasAnyRewards = Boolean((m.rewards?.stones || 0) > 0 || (m.rewards?.qi || 0) > 0 || (m.rewards?.daoEssence || 0) > 0 || m.rewards?.randomEquip);
        const rewardParts = [];
        if ((m.rewards?.stones || 0) > 0) rewardParts.push(`+${fmtNum(m.rewards.stones)} Spirit Stones`);
        if ((m.rewards?.qi || 0) > 0) rewardParts.push(`+${fmtNum(m.rewards.qi)} Qi`);
        if ((m.rewards?.daoEssence || 0) > 0) rewardParts.push(`+${m.rewards.daoEssence} Dao Essence`);
        if (m.rewards?.randomEquip) rewardParts.push("1 Random Equipment");

        const rewardLine = (showRewardLine && hasAnyRewards)
            ? `<div class="mq-dialogue-rewards">Rewards: ${rewardParts.join(", ")}</div>`
            : "";

        let recLine = "";
        if (isBossFinaleOpening && isLastLine) {
            recLine = bossAlreadyBeaten
                ? `<div class="mq-dialogue-rec">Patriarch defeated! Proceed to hear his final confession and World Boss notice.</div>`
                : `<div class="mq-dialogue-rec">Requires Forbidden Rebirth, Immortal Realm, Half-Maxed Foundation Vessel & Q374 Cleared.</div>`;
        } else if (phase === "opening" && isLastLine && hasBattle) {
            recLine = `<div class="mq-dialogue-rec">Recommended: ${fmtNum(legCtx?.recStr || m.recStr)} STR, ${fmtNum(legCtx?.recHp || m.recHp)} HP (${activeEnemies.length} enemies)</div>`;
        } else if (phase === "opening" && isLastLine && m.caravanEscort) {
            recLine = `<div class="mq-dialogue-rec">Live Escort: Protect the Supply Caravan along the road to ${esc(m.caravanEscort.destName || "Mortal Village Gate")} against ${m.caravanEscort.raiders?.length || 15} raiders (walking only)!</div>`;
        }

        const PROVINCE_MEDALLION_RIMS = {
            "mortal-village": "#86c48a",
            "jadewood-forest": "#5cc88e",
            "frostpeak": "#89cff0",
            "emberlands": "#e87846",
            "azure-river-city": "#5ec4d4",
            "cloudveil-summit": "#b5c4df",
            "heavenly-capital": "#f0c869",
            "ashen-sanctum": "#e69f56",
            "crimson-spires": "#d95b72",
            "ironcrag": "#9ba7b8",
            "chasm-bridge": "#c9a06d",
            "sunvale": "#c8cf5e",
            "khairia": "#60a3e8",
            "viema": "#e3aa56",
            "sea-rings": "#5fd0c4"
        };
        const speakerLocId = (line.speaker === "Elder Zhou")
            ? "mortal-village"
            : (legCtx?.locId || m.locId);
        const rimColor = (isAmbushCutin && line.speaker !== "You")
            ? "#ef4444"
            : PROVINCE_MEDALLION_RIMS[speakerLocId];
        const medallionRimStyle = (line.speaker !== "You" && rimColor)
            ? ` style="border-color: ${rimColor};"`
            : "";

        const tierLabel = `Act ${toRoman(m.tier || 1)} · Arc ${m.arc || 1}`;
        const typeBadge = getTypeBadge(m.type);
        const noticeClass = line.isNotice ? " is-notice" : "";
        const ambushCutinClass = isAmbushCutin ? " is-ambush-cutin" : "";
        const ambushAlertBadge = (isAmbushCutin && line.speaker !== "You")
            ? `<span class="mq-vn-ambush-alert">AMBUSH!</span>`
            : "";
        const ambushBtnClass = isAmbushEngageBtn ? " is-ambush-btn" : "";

        dlgDialog.innerHTML = `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-vn-shell${ambushCutinClass}">
                <div class="mq-vn-topbar${ambushCutinClass}">
                    <span class="mq-vn-topbar-title">
                        <span class="mq-vn-type-tag is-${esc(m.type || "story")}">${esc(typeBadge)}</span>
                        <span>${tierLabel} : ${esc(m.title)}</span>
                    </span>
                    <button type="button" class="dialog-close" aria-label="Close dialogue" onclick="document.getElementById('mqDialogueDialog').close()">×</button>
                </div>
                <div class="mq-vn-stage">
                    <div class="mq-vn-portrait-wrap">
                        <div class="mq-medallion is-lg ${line.speaker === "You" ? "is-player-transparent" : ""}"${medallionRimStyle}>
                            <img src="${line.portrait}" alt="${esc(line.speaker)}" referrerPolicy="no-referrer">
                        </div>
                    </div>
                    <div class="mq-vn-textbox">
                        <div class="mq-vn-speaker-row">
                            <strong class="mq-vn-speaker">${esc(line.speaker)}</strong>
                            <span class="mq-vn-role">${esc(line.role)}</span>
                            ${ambushAlertBadge}
                        </div>
                        <p class="mq-vn-line${noticeClass}">${esc(line.text)}</p>
                        ${recLine}
                        ${rewardLine}
                        <div class="mq-vn-actions">
                            <div class="mq-vn-btn-group">
                                <button type="button" id="mqDlgNextBtn" class="w3-button mq-btn-primary${ambushBtnClass}">${esc(nextBtnLabel)}</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        dlgDialog.querySelector("#mqDlgNextBtn")?.addEventListener("click", () => {
            if (!dialogueState) return;
            if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
            if (dialogueState.lineIdx < dialogueState.lines.length - 1) {
                dialogueState.lineIdx += 1;
                renderDialogueModal();
                return;
            }
            const curM = dialogueState.mission;
            const curPhase = dialogueState.phase;
            const curLegCtx = dialogueState.legCtx;
            const curEscortTarget = dialogueState.escortTarget || null;
            dialogueState = null;
            dlgDialog.close();

            const mq = ensureState();
            if (curPhase === "escortIntercept" && curEscortTarget) {
                launchEscortRaiderBattle(curM, curEscortTarget);
                return;
            }
            if (curPhase === "opening" && curM.isPatriarchFinale) {
                if (typeof gameData !== "undefined" && gameData?.bossDefeated === true) {
                    mq.stepIndex = 2;
                    openDialogueModal(curM, "post", curLegCtx);
                } else if (typeof window.canChallengeBoss === "function" && !window.canChallengeBoss()) {
                    if (typeof window.openBossDossier === "function") window.openBossDossier();
                    if (typeof showToast === "function") showToast("Complete the remaining Patriarch challenge requirements first!", true);
                } else if (typeof window.startBossBattle === "function") {
                    mq.stepIndex = 1;
                    if (typeof saveGameData === "function") saveGameData();
                    window.startBossBattle();
                } else {
                    if (typeof showToast === "function") showToast("Head to Ashen Dao Sanctum to start the Patriarch duel.", true);
                }
                return;
            }
            if (curPhase === "opening") {
                if (isInfiltratorPending(curM)) {
                    const pendingInfs = getActiveInfiltratorsForProvince(curM.locId);
                    const targetProvId = pendingInfs[0]?.provId || curM.locId;
                    if (typeof window.openProvincePanel === "function") {
                        window.openProvincePanel(targetProvId, "villagers");
                    }
                    if (typeof window.switchProvinceTab === "function") {
                        window.switchProvinceTab("villagers");
                    }
                    if (typeof showToast === "function") {
                        const names = pendingInfs.map(i => `"${i.name}"`).join(", ");
                        showToast(`Spot ${pendingInfs.length > 1 ? `${pendingInfs.length} spies (${names})` : names} in the Villagers list and expose ${pendingInfs.length > 1 ? "each one" : "them"}!`);
                    }
                    syncAllUi();
                    return;
                }
                if (curM.sabotageBase) {
                    mq.stepIndex = 1;
                    ensureSabotageState(curM);
                    if (typeof saveGameData === "function") saveGameData();
                    syncAllUi();
                    openSabotageSiegeModal(curM);
                    return;
                }
                if (curM.caravanEscort) {
                    startCaravanEscort(curM);
                    return;
                }
                if (hasBattle) {
                    startMissionBattle(curM, curLegCtx);
                } else if (isClassicSecondLeg) {
                    mq.stepIndex = 3;
                    const dist = Math.hypot(mq.playerX - curM.deliveryTo.pinX, mq.playerY - curM.deliveryTo.pinY);
                    mq.atQuestPin = dist < 0.35;
                    if (typeof showToast === "function") showToast(`Travel to ${curM.deliveryTo.pinName} to meet ${curM.deliveryTo.npc}.`);
                    syncAllUi();
                    if (typeof saveGameData === "function") saveGameData();
                } else if (Array.isArray(activePost) && activePost.length) {
                    mq.stepIndex = 2;
                    openDialogueModal(curM, "post", curLegCtx);
                } else {
                    advanceMissionLegOrComplete(curM, curLegCtx);
                }
            } else if (curPhase === "post") {
                if (curM.caravanEscort) {
                    completeCurrentMission(curM);
                } else if (isClassicSecondLeg) {
                    mq.stepIndex = 3;
                    const dist = Math.hypot(mq.playerX - curM.deliveryTo.pinX, mq.playerY - curM.deliveryTo.pinY);
                    mq.atQuestPin = dist < 0.35;
                    if (typeof showToast === "function") showToast(`Escort to ${curM.deliveryTo.pinName} on the map.`);
                    syncAllUi();
                    if (typeof saveGameData === "function") saveGameData();
                } else {
                    advanceMissionLegOrComplete(curM, curLegCtx);
                }
            } else if (curPhase === "delivery") {
                completeCurrentMission(curM);
            }
        });
    }

    function onPatriarchDefeated(onDoneCallback) {
        const m = getCurrentMission();
        const mq = ensureState();
        if (m && m.isPatriarchFinale && !mq.actFiveComplete) {
            pendingPatriarchDoneCallback = typeof onDoneCallback === "function" ? onDoneCallback : null;
            mq.stepIndex = 2;
            const legCtx = getMissionLegContext(m, mq);
            openDialogueModal(m, "post", legCtx);
            return true;
        }
        return false;
    }

    function completeCurrentMission(m) {
        const mq = ensureState();
        if (typeof gameData !== "undefined" && gameData) {
            gameData.coins = (gameData.coins || 0) + (m.rewards.stones || 0);
            if (typeof window.addLifetimeCoins === "function") window.addLifetimeCoins(m.rewards.stones || 0);
            const qiGain = m.rewards.qi || 0;
            if (qiGain > 0) {
                gameData.qi = (gameData.qi || 0) + qiGain;
                gameData.totalQi = (gameData.totalQi || 0) + qiGain;
                if (typeof window.addLifetimeQi === "function") window.addLifetimeQi(qiGain);
            }
            if (m.rewards.daoEssence) {
                gameData.daoEssence = (gameData.daoEssence || 0) + m.rewards.daoEssence;
            }
        }

        if (m.revealsMortalVillage) {
            mq.mortalVillageRevealed = true;
            if (typeof showToast === "function") showToast("Mortal Village uncovered on your world map!");
            if (typeof window.addStoryEntry === "function") window.addStoryEntry("Elder Zhou guided you up the ridge and revealed Mortal Village.");
        }
        if (m.revealsAshenDao) {
            mq.ashenDaoLearned = true;
            if (typeof showToast === "function") showToast("Ashen Dao Revealed: Trace all Four Guardian Seals across Tiers 1 to 5!");
            if (typeof window.addStoryEntry === "function") window.addStoryEntry("Elder Han of Willow Bank revealed the Ashen Dao as the threat behind the ash storms.");
        }

        let favorNote = "";
        if (typeof window.addVillagerFavorability === "function" && Array.isArray(window.PROVINCE_META)) {
            const favLocId = (m.deliveryTo && m.deliveryTo.insideVillage)
                ? (m.deliveryTo.locId || m.locId)
                : m.locId;
            const favNpcRaw = (m.deliveryTo && m.deliveryTo.insideVillage)
                ? m.deliveryTo.npc
                : m.giverName;
            const prov = window.PROVINCE_META.find(p => p.id === favLocId);
            const villagers = prov && Array.isArray(prov.villagers) ? prov.villagers : [];
            if (prov && villagers.length) {
                const match = villagers.find(v => String(v.name || "").trim().toLowerCase() === String(favNpcRaw || "").trim().toLowerCase()) || villagers[0];
                const isDialogueMission = Boolean(m.insideVillage || m.deliveryTo?.insideVillage || m.type === "delivery" || m.type === "rescue" || m.revealsMortalVillage || m.revealsAshenDao);
                const favorGain = (m.revealsMortalVillage || m.revealsAshenDao) ? 3.0 : (isDialogueMission ? 2.5 : 1.5);
                window.addVillagerFavorability(prov.id, match.name, favorGain);
                favorNote = `, +${favorGain.toFixed(1)}% Favor (${match.name})`;
            }
        }

        let equipNote = "";
        if (m.rewards?.randomEquip && typeof window.addInventoryItem === "function") {
            let picked = null;
            if (typeof window.rollRandomRelic === "function") {
                picked = window.rollRandomRelic({
                    source: "general",
                    tiers: ["Uncommon", "Rare"],
                    staticChance: 0.25
                });
            }
            if (!picked && Array.isArray(window.huntItemData) && window.huntItemData.length) {
                const tierPool = window.huntItemData.filter(it => it && (it.tier === "Uncommon" || it.tier === "Rare"));
                const pool = tierPool.length ? tierPool : window.huntItemData;
                picked = pool[Math.floor(Math.random() * pool.length)];
            }
            if (picked) {
                const added = window.addInventoryItem(picked, false);
                if (typeof window.renderInventory === "function") window.renderInventory(true);
                const eqName = added?.name || picked.name || "Relic";
                const eqTier = picked.tier || "Uncommon";
                equipNote = `, [${eqTier}] ${eqName}`;
                if (typeof window.addStoryEntry === "function") {
                    window.addStoryEntry(`Supply Caravan Reward: Received [${eqTier}] ${eqName}.`);
                }
            }
        }

        const missions = getMissions();
        mq.missionIndex = Math.min(missions.length, mq.missionIndex + 1);
        mq.stepIndex = 0;
        mq.chainIndex = 0;
        mq.clearedNodeIds = [];
        mq.activeNodeId = null;
        mq.sabotageState = null;
        stopCaravanEscort(true);
        if (mq.missionIndex >= 70) mq.actOneComplete = true;
        if (mq.missionIndex >= missions.length) {
            mq.actFiveComplete = true;
            mq.actOneComplete = true;
            mq.missionId = null;
            mq.atQuestPin = false;
        } else {
            const nextM = missions[mq.missionIndex];
            mq.missionId = nextM.id;
            const nextPin = getMissionLegContext(nextM, mq);
            mq.atQuestPin = isStandingAtPin(mq, nextPin);
        }

        if (typeof window.playUiSfx === "function") window.playUiSfx("broker-crate-jackpot");
        if (typeof window.addStoryEntry === "function") {
            window.addStoryEntry(`Quest #${m.num} Complete: ${m.title} (+${fmtNum(m.rewards.stones)} SS, +${fmtNum(m.rewards.qi)} Qi${favorNote}${equipNote}).`);
        }
        if (typeof showToast === "function" && !m.revealsMortalVillage && !m.revealsAshenDao) {
            const nextM = getCurrentMission();
            showToast(nextM
                ? `Quest #${m.num} Done!${equipNote ? ` Reward${equipNote}!` : favorNote} Next: ${nextM.title}`
                : `Act V Saga Complete! Ashen Dao Patriarch unlocked as Permanent World Boss!`);
        }

        // Slow, dignified Genshin-style Act / Tier / Arc title banners
        const nextMissionAfter = mq.actFiveComplete ? null : missions[mq.missionIndex];
        const tierMeta = window.MQ_TIER_META || {};
        const doneCb = pendingPatriarchDoneCallback;
        pendingPatriarchDoneCallback = null;

        if (mq.actFiveComplete) {
            showActBanner({
                eyebrow: "ACT V COMPLETED · FINALE",
                title: "Ashen Dao Patriarch Vanquished",
                subtitle: "Permanent World Boss Unlocked · Act VI Coming Later",
                variant: "complete",
                onDone: () => {
                    if (typeof doneCb === "function") doneCb();
                }
            });
        } else if (nextMissionAfter && nextMissionAfter.tier !== m.tier) {
            const prevTierTitle = (tierMeta[m.tier]?.subtitle) || `Act ${toRoman(m.tier)}`;
            const nextTierTitle = (tierMeta[nextMissionAfter.tier]?.subtitle) || nextMissionAfter.title;
            showActBanner({
                eyebrow: `ACT ${toRoman(m.tier)} COMPLETED`,
                title: prevTierTitle,
                subtitle: "Complete",
                variant: "complete",
                onDone: () => showActBanner({
                    eyebrow: `ACT ${toRoman(nextMissionAfter.tier)}`,
                    title: nextTierTitle,
                    subtitle: "Started",
                    variant: nextMissionAfter.tier === 2 ? "act2" : "start"
                })
            });
        } else if (m.num === 1) {
            showActBanner({
                eyebrow: "ACT I · ARC 1",
                title: "Lantern in the Mist",
                subtitle: "Started",
                variant: "start"
            });
        } else if (nextMissionAfter && nextMissionAfter.arc && nextMissionAfter.arc !== m.arc) {
            showActBanner({
                eyebrow: `ACT ${toRoman(nextMissionAfter.tier || 1)} · ARC ${nextMissionAfter.arc}`,
                title: ARC_TITLES[nextMissionAfter.arc] || nextMissionAfter.title,
                subtitle: "Started",
                variant: "start"
            });
        } else if (typeof doneCb === "function") {
            doneCb();
        }

        syncAllUi();
        if (typeof saveGameData === "function") saveGameData();
    }

    const ARC_TITLES = {
        1: "Lantern in the Mist",
        2: "Ash-Tide Stampede",
        3: "Kilns of Ember Gate",
        4: "Cinder Pit Awakening",
        5: "Jadewood Canopy",
        6: "Trail of Iron Needles",
        7: "Willow Bank Revelation",
        8: "Timber Bridge & Ash Gate",
        9: "Ashen Border Counter-Strike",
        10: "Glacial Seal",
        11: "Tides of Xuanwu",
        12: "Summit of Zhuque",
        13: "Heavenly Dragon & Convergence",
        14: "Ashen Sanctum Reckoning"
    };

    function toRoman(num) {
        const table = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX", 10: "X", 11: "XI", 12: "XII", 13: "XIII", 14: "XIV" };
        return table[num] || String(num);
    }

    let actBannerTimer = null;
    let actBannerFadeTimer = null;

    function showActBanner({ eyebrow = "ACT I", title = "Lantern in the Mist", subtitle = "Started", variant = "start", onDone = null } = {}) {
        if (actBannerTimer) { clearTimeout(actBannerTimer); actBannerTimer = null; }
        if (actBannerFadeTimer) { clearTimeout(actBannerFadeTimer); actBannerFadeTimer = null; }

        if (typeof window.playUiSfx === "function") {
            window.playUiSfx(variant === "complete" ? "arc-complete" : (variant === "act2" ? "act2-start" : "arc-start"));
        }

        let overlay = document.getElementById("mqActBannerOverlay");
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "mqActBannerOverlay";
            overlay.setAttribute("role", "status");
            overlay.setAttribute("aria-live", "polite");
            document.body.appendChild(overlay);
        }

        const variantClass = variant === "complete"
            ? "is-complete"
            : (variant === "act2" ? "is-act2" : "is-start");
        overlay.className = `mq-act-banner-overlay ${variantClass}`;
        overlay.innerHTML = `
            <div class="mq-act-banner-aura" aria-hidden="true"></div>
            <div class="mq-act-banner-card">
                <div class="mq-act-banner-rule" aria-hidden="true">
                    <span class="mq-act-banner-line"></span>
                    <svg class="mq-act-banner-sigil" viewBox="0 0 36 36" fill="none">
                        <path d="M18 3 L23 13 L33 18 L23 23 L18 33 L13 23 L3 18 L13 13 Z" stroke="currentColor" stroke-width="1.4" fill="currentColor" fill-opacity="0.16"/>
                        <circle cx="18" cy="18" r="3" fill="currentColor"/>
                    </svg>
                    <span class="mq-act-banner-line"></span>
                </div>
                <p class="mq-act-banner-eyebrow">${esc(eyebrow)}</p>
                <h2 class="mq-act-banner-title">${esc(title)}</h2>
                <div class="mq-act-banner-rule is-bottom" aria-hidden="true">
                    <span class="mq-act-banner-line"></span>
                    <span class="mq-act-banner-diamond"></span>
                    <span class="mq-act-banner-line"></span>
                </div>
                <p class="mq-act-banner-subtitle">${esc(subtitle)}</p>
            </div>
        `;

        let finished = false;
        const finish = (quick) => {
            if (finished) return;
            finished = true;
            if (actBannerTimer) { clearTimeout(actBannerTimer); actBannerTimer = null; }
            if (actBannerFadeTimer) { clearTimeout(actBannerFadeTimer); actBannerFadeTimer = null; }
            overlay.classList.remove("is-visible");
            overlay.classList.add("is-fading");
            const waitMs = quick ? 380 : 950;
            actBannerFadeTimer = setTimeout(() => {
                actBannerFadeTimer = null;
                overlay.classList.remove("is-fading");
                overlay.remove();
                if (typeof onDone === "function") onDone();
            }, waitMs);
        };

        overlay.onclick = () => finish(true);
        void overlay.offsetWidth;
        requestAnimationFrame(() => overlay.classList.add("is-visible"));
        // Slow reveal (0.95s) + quiet reading hold (2.65s) + graceful fade (0.95s)
        actBannerTimer = setTimeout(() => finish(false), 3600);
    }

    let mqSvgSeq = 0;

    function getElementPalette(fxType, fallbackElement) {
        const type = String(fxType || fallbackElement || "jade");
        if (type.startsWith("flame") || fallbackElement === "flame") return { c1: "#fff0a8", c2: "#ff6b1a", c3: "#b91c1c", key: "flame" };
        if (type.startsWith("tide") || fallbackElement === "tide") return { c1: "#cffafe", c2: "#38bdf8", c3: "#0284c7", key: "tide" };
        if (type.startsWith("thunder") || fallbackElement === "thunder") return { c1: "#f0f9ff", c2: "#7dd3fc", c3: "#38bdf8", key: "thunder" };
        if (type.startsWith("star") || fallbackElement === "star") return { c1: "#fef9c3", c2: "#facc15", c3: "#ca8a04", key: "star" };
        if (type.startsWith("crimson") || fallbackElement === "crimson") return { c1: "#fee2e2", c2: "#ef4444", c3: "#991b1b", key: "crimson" };
        if (type.startsWith("void") || fallbackElement === "void") return { c1: "#f3e8ff", c2: "#c084fc", c3: "#7e22ce", key: "void" };
        if (type.startsWith("earth") || fallbackElement === "earth") return { c1: "#fef3c7", c2: "#f59e0b", c3: "#92400e", key: "earth" };
        return { c1: "#d1fae5", c2: "#34d399", c3: "#047857", key: "jade" };
    }

    function getEnemyArchetype(enemy) {
        const src = String(enemy?.portrait || "").toLowerCase();
        const nm = String(enemy?.name || "").toLowerCase();
        const key = `${src} ${nm}`;
        if (/monk\d*\.webp/.test(src) || /\b(monk|elder|disciple|cultist|abbot|patriarch|scribe|hermit|warden|acolyte|bandit)\b/.test(nm)) {
            return { kind: "monk", idle: "idle-serene", anims: ["anim-enemy-channel", "anim-enemy-palm-dash"], heavy: false };
        }
        if (/(viper|serpent|basilisk|wyrm|python|world_eater)/.test(key)) {
            return { kind: "serpent", idle: "idle-slither", anims: ["anim-enemy-coil-strike", "anim-enemy-whip-lash"], heavy: false };
        }
        if (/(drake|dragon|leviathan|kirin|pixiu|horizon_sovereign)/.test(key)) {
            return { kind: "dragon", idle: "idle-majestic", anims: ["anim-enemy-swoop", "anim-enemy-roar-surge"], heavy: true };
        }
        if (/(crow|hawk|crane|eagle|owl|harpy|roc|phoenix|osprey|wyvern|moth|locust|zhuque)/.test(key)) {
            return { kind: "avian", idle: "idle-hover", anims: ["anim-enemy-swoop", "anim-enemy-wing-gust"], heavy: false };
        }
        if (/(boar|bull|ram|stag|elk|craghorn|cinderhorn)/.test(key)) {
            return { kind: "charger", idle: "idle-paw", anims: ["anim-enemy-charge", "anim-enemy-gore-hop"], heavy: true };
        }
        if (/(golem|yeti|sentinel|turtle|xuanwu|obsidian)/.test(key)) {
            return { kind: "colossus", idle: "idle-heavy", anims: ["anim-enemy-stomp", "anim-enemy-quake-slam"], heavy: true };
        }
        if (/scorpion/.test(key)) {
            return { kind: "scorpion", idle: "idle-skitter", anims: ["anim-enemy-skitter", "anim-enemy-stinger-arc"], heavy: false };
        }
        if (/spider/.test(key)) {
            return { kind: "spider", idle: "idle-skitter", anims: ["anim-enemy-skitter", "anim-enemy-pounce"], heavy: false };
        }
        if (/(crab|beetle|mole)/.test(key)) {
            return { kind: "shell", idle: "idle-skitter", anims: ["anim-enemy-skitter", "anim-enemy-charge"], heavy: false };
        }
        if (/(jelly|ray|siren)/.test(key)) {
            return { kind: "aquatic", idle: "idle-float", anims: ["anim-enemy-channel", "anim-enemy-whip-lash"], heavy: false };
        }
        if (/sphinx/.test(key)) {
            return { kind: "monk", idle: "idle-serene", anims: ["anim-enemy-roar-surge", "anim-enemy-channel"], heavy: true };
        }
        return { kind: "beast", idle: "idle-prowl", anims: ["anim-enemy-pounce", "anim-enemy-claw-dart"], heavy: false };
    }

    function getElementSvg(fxType) {
        const pal = getElementPalette(fxType);
        const gid = `mqg${++mqSvgSeq}`;
        const f = String(fxType || "");
        if (f === "fx-palm-ring") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><defs><radialGradient id="${gid}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff8dc" stop-opacity="0.9"/><stop offset="60%" stop-color="${pal.c2}" stop-opacity="0.5"/><stop offset="100%" stop-color="${pal.c3}" stop-opacity="0"/></radialGradient></defs><circle cx="90" cy="90" r="68" fill="url(#${gid})"/><circle cx="90" cy="90" r="46" fill="none" stroke="${pal.c1}" stroke-width="5" stroke-dasharray="14 8"/><circle cx="90" cy="90" r="72" fill="none" stroke="${pal.c2}" stroke-width="3"/><path d="M76 116 L76 72 M88 118 L88 64 M100 116 L100 70 M112 110 L112 80" stroke="#fff8e1" stroke-width="4" stroke-linecap="round" opacity="0.7"/></svg>`;
        }
        if (f === "fx-arc-slash" || f === "fx-triple-stroke") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><path d="M18 142 Q88 30 162 42" fill="none" stroke="${pal.c1}" stroke-width="6.5" stroke-linecap="round"/><path d="M28 158 Q96 58 168 68" fill="none" stroke="${pal.c2}" stroke-width="4.5" stroke-linecap="round"/><path d="M12 122 Q78 24 148 26" fill="none" stroke="${pal.c3}" stroke-width="3" stroke-linecap="round" opacity="0.85"/></svg>`;
        }
        if (f === "fx-lotus-seal") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-star"><circle cx="90" cy="90" r="72" fill="none" stroke="#facc15" stroke-width="2.5" stroke-dasharray="10 7"/><path d="M90 22 C110 56 110 124 90 158 C70 124 70 56 90 22 Z" fill="rgba(254,240,138,0.22)" stroke="#fef08a" stroke-width="2.8"/><path d="M22 90 C56 70 124 70 158 90 C124 110 56 110 22 90 Z" fill="rgba(254,240,138,0.22)" stroke="#fef08a" stroke-width="2.8"/><circle cx="90" cy="90" r="14" fill="rgba(255,251,235,0.65)" stroke="#facc15" stroke-width="2.5"/></svg>`;
        }
        if (f === "fx-needle-volley" || f === "fx-pinpoint-pierce") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-thunder"><polygon points="24,52 152,82 132,90 152,98" fill="${pal.c1}" opacity="0.85"/><line x1="16" y1="38" x2="156" y2="74" stroke="#e0f2fe" stroke-width="4" stroke-linecap="round"/><line x1="10" y1="90" x2="168" y2="90" stroke="#7dd3fc" stroke-width="5.5" stroke-linecap="round"/><line x1="16" y1="142" x2="156" y2="106" stroke="#bae6fd" stroke-width="4" stroke-linecap="round"/><circle cx="136" cy="90" r="18" fill="none" stroke="#fff" stroke-width="3"/></svg>`;
        }
        if (f === "fx-crater-shock") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-earth"><polygon points="90,14 156,52 156,128 90,166 24,128 24,52" fill="rgba(245,158,11,0.2)" stroke="#fbbf24" stroke-width="4"/><path d="M90 90 L38 42 M90 90 L146 46 M90 90 L152 132 M90 90 L90 162 M90 90 L28 128" stroke="#fef3c7" stroke-width="4" stroke-linecap="round"/><circle cx="90" cy="90" r="30" fill="none" stroke="#f59e0b" stroke-width="4.5"/></svg>`;
        }
        if (f === "fx-cross-cleave" || f === "fx-ult-severance") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-crimson"><circle cx="90" cy="90" r="74" fill="none" stroke="#fef08a" stroke-width="3" stroke-dasharray="16 8"/><path d="M18 24 L162 156 M162 24 L18 156" stroke="#fff7ed" stroke-width="7.5" stroke-linecap="round"/><path d="M18 24 L162 156 M162 24 L18 156" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/></svg>`;
        }
        if (f === "fx-cyclone-lines") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-jade"><ellipse cx="90" cy="90" rx="76" ry="26" transform="rotate(-18 90 90)" fill="none" stroke="#a7f3d0" stroke-width="4"/><ellipse cx="90" cy="90" rx="68" ry="22" transform="rotate(24 90 90)" fill="none" stroke="#34d399" stroke-width="3.5"/><ellipse cx="90" cy="90" rx="46" ry="15" transform="rotate(-48 90 90)" fill="none" stroke="#ecfdf5" stroke-width="3"/></svg>`;
        }
        if (pal.key === "flame") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-flame"><defs><radialGradient id="${gid}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff0a8" stop-opacity="0.9"/><stop offset="55%" stop-color="#ff5e1a" stop-opacity="0.7"/><stop offset="100%" stop-color="#a81208" stop-opacity="0"/></radialGradient></defs><circle cx="90" cy="90" r="76" fill="url(#${gid})"/><path d="M90 14 C118 52 148 76 138 118 C132 146 112 162 90 162 C68 162 48 146 42 118 C32 76 62 52 90 14 Z" fill="none" stroke="#ffae38" stroke-width="4" stroke-dasharray="14 8"/><path d="M36 132 Q90 36 146 52" fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round"/></svg>`;
        }
        if (pal.key === "tide") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-tide"><circle cx="90" cy="90" r="68" fill="none" stroke="#4cc9f0" stroke-width="3.5" stroke-dasharray="16 10"/><path d="M22 104 Q56 60 90 94 T158 84" fill="none" stroke="#90e0ef" stroke-width="5" stroke-linecap="round"/><path d="M26 126 Q62 84 94 116 T154 108" fill="none" stroke="#0096c7" stroke-width="4" stroke-linecap="round"/></svg>`;
        }
        if (pal.key === "thunder") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-thunder"><circle cx="90" cy="90" r="70" fill="none" stroke="#7dd3fc" stroke-width="2.5" stroke-dasharray="10 6"/><polygon points="104,16 62,88 92,88 74,164 128,76 96,76" fill="rgba(186,230,253,0.45)" stroke="#e0f2fe" stroke-width="3" stroke-linejoin="round"/></svg>`;
        }
        if (pal.key === "star") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-star"><circle cx="90" cy="90" r="72" fill="none" stroke="#facc15" stroke-width="2.5" stroke-dasharray="8 8"/><polygon points="90,14 107,68 164,68 118,102 136,158 90,124 44,158 62,102 16,68 73,68" fill="rgba(254,240,138,0.28)" stroke="#fef08a" stroke-width="2.8"/></svg>`;
        }
        if (pal.key === "crimson") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-crimson"><circle cx="90" cy="90" r="68" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="18 7"/><path d="M26 36 L154 144 M154 36 L26 144" stroke="#fca5a5" stroke-width="5.5" stroke-linecap="round"/></svg>`;
        }
        if (pal.key === "void") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-void"><circle cx="90" cy="90" r="70" fill="rgba(88,28,135,0.25)" stroke="#c084fc" stroke-width="3.5"/><ellipse cx="90" cy="90" rx="76" ry="26" transform="rotate(-24 90 90)" fill="none" stroke="#e9d5ff" stroke-width="3"/><ellipse cx="90" cy="90" rx="76" ry="26" transform="rotate(24 90 90)" fill="none" stroke="#a855f7" stroke-width="3"/></svg>`;
        }
        if (pal.key === "earth") {
            return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-earth"><polygon points="90,16 154,54 154,126 90,164 26,126 26,54" fill="rgba(217,119,6,0.2)" stroke="#f59e0b" stroke-width="3.5"/><polygon points="90,34 138,62 138,118 90,146 42,118 42,62" fill="none" stroke="#fde68a" stroke-width="2" stroke-dasharray="8 6"/></svg>`;
        }
        return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-jade"><circle cx="90" cy="90" r="68" fill="none" stroke="#34d399" stroke-width="3" stroke-dasharray="14 8"/><path d="M30 138 Q92 48 152 38" fill="none" stroke="#a7f3d0" stroke-width="5.5" stroke-linecap="round"/><path d="M44 152 Q100 66 158 58" fill="none" stroke="#10b981" stroke-width="3.5" stroke-linecap="round"/></svg>`;
    }

    function getBeastAttackSvg(enemy, move) {
        const arch = getEnemyArchetype(enemy);
        const pal = getElementPalette(move?.fx, enemy?.element);
        const gid = `mqb${++mqSvgSeq}`;
        const alt = Boolean(move && (move.pierce || move.empowerNext || (move.hits || 1) > 1));

        switch (arch.kind) {
            case "avian":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><defs><linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${pal.c1}"/><stop offset="100%" stop-color="${pal.c2}"/></linearGradient></defs><path d="M148 20 C112 46 66 72 22 146 C64 114 106 90 156 58 Z" fill="${pal.c2}" fill-opacity="0.32" stroke="url(#${gid})" stroke-width="4"/><path d="M164 68 Q94 64 26 116" fill="none" stroke="${pal.c1}" stroke-width="5.5" stroke-linecap="round"/><path d="M150 112 Q92 104 38 156" fill="none" stroke="${pal.c2}" stroke-width="4" stroke-linecap="round"/><path d="M62 36 L44 64 M92 26 L78 56 M124 28 L112 52" stroke="${pal.c1}" stroke-width="3.2" stroke-linecap="round"/></svg>`;
            case "serpent":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><path d="M22 140 C48 164 82 118 90 90 C98 62 132 16 158 40 C138 78 106 98 90 90 C74 82 42 102 22 140 Z" fill="${pal.c2}" fill-opacity="0.18" stroke="${pal.c2}" stroke-width="4.5" stroke-linejoin="round"/><path d="M56 54 L94 94 L68 106 Z" fill="${pal.c1}" opacity="0.92"/><path d="M124 126 L86 86 L112 74 Z" fill="${pal.c1}" opacity="0.92"/><circle cx="90" cy="90" r="22" fill="none" stroke="${pal.c1}" stroke-width="3" stroke-dasharray="9 6"/></svg>`;
            case "dragon":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><defs><radialGradient id="${gid}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${pal.c1}" stop-opacity="0.95"/><stop offset="55%" stop-color="${pal.c2}" stop-opacity="0.55"/><stop offset="100%" stop-color="${pal.c3}" stop-opacity="0"/></radialGradient></defs><circle cx="90" cy="90" r="76" fill="url(#${gid})"/><path d="M20 90 C44 26 136 26 160 90 C136 154 44 154 20 90 Z" fill="none" stroke="${pal.c1}" stroke-width="3.5" stroke-dasharray="14 8"/><path d="M36 136 Q84 42 152 38" fill="none" stroke="${pal.c1}" stroke-width="6" stroke-linecap="round"/><path d="M26 112 Q88 64 162 72" fill="none" stroke="${pal.c2}" stroke-width="5" stroke-linecap="round"/><path d="M44 150 Q106 86 154 114" fill="none" stroke="${pal.c3}" stroke-width="4" stroke-linecap="round"/></svg>`;
            case "charger":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><path d="M148 34 C104 42 66 56 26 84 C68 74 106 72 154 62 Z" fill="${pal.c1}" fill-opacity="0.82" stroke="${pal.c2}" stroke-width="3"/><path d="M148 146 C104 138 66 124 26 96 C68 106 106 108 154 118 Z" fill="${pal.c1}" fill-opacity="0.82" stroke="${pal.c2}" stroke-width="3"/><path d="M118 46 L78 90 L118 134 M142 54 L106 90 L142 126" fill="none" stroke="${pal.c2}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
            case "colossus":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><polygon points="90,14 158,52 158,128 90,166 22,128 22,52" fill="${pal.c2}" fill-opacity="0.22" stroke="${pal.c1}" stroke-width="4.5"/><path d="M90 90 L26 42 M90 90 L156 38 M90 90 L164 128 M90 90 L98 166 M90 90 L20 132" stroke="${pal.c1}" stroke-width="4.5" stroke-linecap="round"/><circle cx="90" cy="90" r="34" fill="none" stroke="${pal.c2}" stroke-width="5"/><circle cx="90" cy="90" r="56" fill="none" stroke="${pal.c3}" stroke-width="3" stroke-dasharray="12 8"/></svg>`;
            case "scorpion":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><path d="M138 148 C166 96 146 28 84 32 C62 34 46 50 38 72" fill="none" stroke="${pal.c2}" stroke-width="7.5" stroke-linecap="round"/><path d="M38 72 L24 106 L58 84 Z" fill="${pal.c1}" stroke="${pal.c3}" stroke-width="2.5"/><path d="M22 106 L74 148 M54 88 L98 134" stroke="${pal.c1}" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="76" r="18" fill="none" stroke="${pal.c1}" stroke-width="2.5" stroke-dasharray="6 5"/></svg>`;
            case "spider":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><circle cx="90" cy="90" r="68" fill="none" stroke="${pal.c1}" stroke-width="2" stroke-dasharray="6 6"/><circle cx="90" cy="90" r="44" fill="none" stroke="${pal.c2}" stroke-width="2.2"/><circle cx="90" cy="90" r="20" fill="${pal.c2}" fill-opacity="0.24" stroke="${pal.c1}" stroke-width="2.2"/><path d="M90 14 L90 166 M14 90 L166 90 M34 34 L146 146 M146 34 L34 146" stroke="${pal.c1}" stroke-width="2.5" stroke-linecap="round"/><path d="M62 66 Q90 96 118 66" fill="none" stroke="${pal.c2}" stroke-width="4.5" stroke-linecap="round"/></svg>`;
            case "shell":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><path d="M40 44 C18 76 34 114 78 90 C36 90 54 68 72 52 Z" fill="${pal.c1}" fill-opacity="0.82" stroke="${pal.c2}" stroke-width="3"/><path d="M140 136 C162 104 146 66 102 90 C144 90 126 112 108 128 Z" fill="${pal.c1}" fill-opacity="0.82" stroke="${pal.c2}" stroke-width="3"/><circle cx="90" cy="90" r="32" fill="none" stroke="${pal.c2}" stroke-width="3.5" stroke-dasharray="10 6"/></svg>`;
            case "aquatic":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><circle cx="90" cy="90" r="66" fill="none" stroke="${pal.c2}" stroke-width="3" stroke-dasharray="14 8"/><path d="M16 74 Q48 42 84 74 T164 68" fill="none" stroke="${pal.c1}" stroke-width="4.5" stroke-linecap="round"/><path d="M18 106 Q52 74 88 106 T162 100" fill="none" stroke="${pal.c2}" stroke-width="4.5" stroke-linecap="round"/><path d="M26 136 Q60 112 96 136 T156 128" fill="none" stroke="${pal.c3}" stroke-width="3.5" stroke-linecap="round"/></svg>`;
            case "monk":
                return `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><polygon points="90,14 144,36 166,90 144,144 90,166 36,144 14,90 36,36" fill="${pal.c2}" fill-opacity="0.16" stroke="${pal.c1}" stroke-width="3"/><circle cx="90" cy="90" r="46" fill="none" stroke="${pal.c2}" stroke-width="3" stroke-dasharray="12 7"/>${alt ? `<path d="M24 32 L156 148 M156 32 L24 148" stroke="${pal.c1}" stroke-width="5.5" stroke-linecap="round"/>` : `<path d="M36 90 Q90 22 144 90 Q90 158 36 90 Z" fill="none" stroke="${pal.c1}" stroke-width="4"/>`}</svg>`;
            default:
                // Beast (wolf, fox, lynx, hound, lion, jackal, hare, chimera, stalker)
                return alt
                    ? `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><path d="M38 42 L58 84 L74 44 L90 88 L106 44 L122 84 L142 42" fill="${pal.c1}" fill-opacity="0.88" stroke="${pal.c2}" stroke-width="3" stroke-linejoin="round"/><path d="M38 138 L58 96 L74 136 L90 92 L106 136 L122 96 L142 138" fill="${pal.c1}" fill-opacity="0.88" stroke="${pal.c2}" stroke-width="3" stroke-linejoin="round"/></svg>`
                    : `<svg viewBox="0 0 180 180" class="mq-svg-vfx is-${pal.key}"><path d="M26 144 Q86 72 152 24" fill="none" stroke="${pal.c1}" stroke-width="7.5" stroke-linecap="round"/><path d="M18 118 Q76 52 134 18" fill="none" stroke="${pal.c2}" stroke-width="5.5" stroke-linecap="round"/><path d="M44 160 Q100 94 162 48" fill="none" stroke="${pal.c2}" stroke-width="5.5" stroke-linecap="round"/><path d="M26 144 Q86 72 152 24" fill="none" stroke="${pal.c3}" stroke-width="2.5" stroke-linecap="round"/></svg>`;
        }
    }

    function buildBattleMarkup(m) {
        const readyMonk = window.MONK_READY_IMG || "assets/images/monk_player_ready.webp?v=2";
        const curEnemy = m.enemies[0];
        return `
            <div class="mq-scroll-roller is-left" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="mq-scroll-roller is-right" aria-hidden="true"><span class="mq-scroll-clasp"></span></div>
            <div class="boss-battle-shell">
                <div class="boss-battle-topbar">
                    <span id="mqBattleStageTitle" class="boss-battle-stage-title">${esc(m.pinName)} : Wave 1/${m.enemies.length}</span>
                    <span id="mqBattleTurnBadge" class="boss-battle-turn-badge">Turn 1</span>
                </div>
                <div id="mqBattleArena" class="boss-battle-arena${m.arenaClass ? ` ${esc(m.arenaClass)}` : ""}">
                    <div class="battle-hud-plate battle-hud-enemy">
                        <div class="battle-hud-row">
                            <strong id="mqEnemyName" class="battle-hud-name">${esc(curEnemy.name)}</strong>
                            <span id="mqEnemyPhaseTag" class="battle-hud-phase">${esc(curEnemy.title)}</span>
                        </div>
                        <div class="battle-hp-track">
                            <span id="mqEnemyHpFill" class="battle-hp-fill battle-hp-boss"></span>
                        </div>
                        <div class="battle-hud-subrow">
                            <span id="mqEnemyHpText" class="battle-hp-text">HP 0 / 0</span>
                            <span id="mqEnemyStatusTag" class="battle-status-tag">Ready</span>
                        </div>
                    </div>

                    <div class="battle-sprite-stage battle-stage-enemy">
                        <div class="battle-platform"></div>
                        <div id="mqEnemyMedallion" class="mq-battle-medallion element-${esc(curEnemy.element)}">
                            <img id="mqEnemySprite" class="battle-sprite-img" src="${curEnemy.portrait}" alt="${esc(curEnemy.name)}" draggable="false" referrerPolicy="no-referrer">
                        </div>
                        <div id="mqEnemySvgLayer" class="mq-svg-layer" aria-hidden="true"></div>
                        <div id="mqEnemyDamagePopup" class="battle-damage-popup" aria-live="off"></div>
                    </div>

                    <div class="battle-sprite-stage battle-stage-player">
                        <div class="battle-platform"></div>
                        <img id="mqPlayerSprite" class="battle-sprite-img" src="${readyMonk}" alt="Your cultivator" draggable="false" referrerPolicy="no-referrer">
                        <div id="mqPlayerSvgLayer" class="mq-svg-layer" aria-hidden="true"></div>
                        <div id="mqPlayerDamagePopup" class="battle-damage-popup" aria-live="off"></div>
                    </div>

                    <div class="battle-hud-plate battle-hud-player">
                        <div class="battle-hud-row">
                            <strong class="battle-hud-name">Disciple Monk</strong>
                            <span id="mqPlayerRealmTag" class="battle-hud-phase">Cultivator</span>
                        </div>
                        <div class="battle-hp-track">
                            <span id="mqPlayerHpFill" class="battle-hp-fill battle-hp-player"></span>
                        </div>
                        <div class="battle-hud-subrow">
                            <span id="mqPlayerHpText" class="battle-hp-text">HP 0 / 0</span>
                            <span id="mqPlayerStatusTag" class="battle-status-tag">Ready</span>
                        </div>
                        <div class="battle-momentum-row">
                            <span class="battle-momentum-label">Dao Momentum</span>
                            <div class="battle-momentum-track"><span id="mqPlayerMomentumFill" class="battle-momentum-fill"></span></div>
                            <span id="mqPlayerMomentumText" class="battle-momentum-pct">0%</span>
                        </div>
                    </div>
                </div>
                <div class="boss-battle-console">
                    <div class="boss-battle-dialogue">
                        <p id="mqBattleLogText" class="boss-battle-log-main"></p>
                        <p id="mqBattleNextText" class="boss-battle-log-next"></p>
                        <div id="mqBattleSubPanel" class="boss-battle-subpanel hidden"></div>
                    </div>
                    <div class="boss-battle-menu" role="group" aria-label="Quest battle controls">
                        <button id="mqBattleSpeedBtn" class="w3-button battle-menu-btn battle-btn-speed" type="button">Speed: ${battleSpeed}x</button>
                        <button id="mqBattleArtsBtn" class="w3-button battle-menu-btn battle-btn-arts" type="button">Arts</button>
                        <button id="mqBattleStatsBtn" class="w3-button battle-menu-btn battle-btn-stats" type="button">Stats</button>
                        <button id="mqBattleRetreatBtn" class="w3-button battle-menu-btn battle-btn-retreat" type="button">Retreat</button>
                    </div>
                </div>
            </div>
        `;
    }

    function getPlayerArts() {
        const arts = (Array.isArray(window.MONK_BATTLE_ARTS) && window.MONK_BATTLE_ARTS.length)
            ? window.MONK_BATTLE_ARTS
            : (Array.isArray(window.monkBattleArts) && window.monkBattleArts.length ? window.monkBattleArts : null);
        if (arts) return arts;
        return [
            { id: "palm", name: "Opening Palm", tag: "Basic", fx: "fx-palm-ring", multiplier: 1.0, bonusMomentum: 15, description: "Focused palm strike." },
            { id: "guard", name: "Lotus Mudra", tag: "Guard", fx: "fx-lotus-seal", multiplier: 0.72, guardBonus: 0.35, healPct: 0.14, description: "Raises Qi Guard and restores 14% HP." },
            { id: "ult", name: "Nine-Bead Severance", tag: "Ultimate", fx: "fx-ult-severance", multiplier: 2.05, pierce: true, ultimate: true, description: "Defense-piercing Dao burst." }
        ];
    }

    function cleanupBattleLoop() {
        if (battleTimer) {
            clearTimeout(battleTimer);
            battleTimer = null;
        }
        animTimeouts.forEach(t => clearTimeout(t));
        animTimeouts.clear();
        battleState = null;
        activeSubpanel = null;
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient");
    }

    function triggerPlayerAnim(animClass, strikeSrc, readySrc) {
        const el = document.getElementById("mqPlayerSprite");
        if (!el) return;
        if (animTimeouts.has("player")) clearTimeout(animTimeouts.get("player"));
        if (strikeSrc) el.src = strikeSrc;
        el.className = "battle-sprite-img";
        void el.offsetWidth;
        el.classList.add(animClass);
        const ms = Math.max(110, Math.round(780 / battleSpeed));
        const tid = setTimeout(() => {
            animTimeouts.delete("player");
            if (el) el.src = readySrc;
        }, ms);
        animTimeouts.set("player", tid);
    }

    const MQ_ENEMY_ACTION_CLASSES = [
        "is-hit", "is-lunge", "is-windup",
        "anim-enemy-pounce", "anim-enemy-claw-dart",
        "anim-enemy-swoop", "anim-enemy-wing-gust",
        "anim-enemy-coil-strike", "anim-enemy-whip-lash",
        "anim-enemy-charge", "anim-enemy-gore-hop",
        "anim-enemy-stomp", "anim-enemy-quake-slam",
        "anim-enemy-skitter", "anim-enemy-stinger-arc",
        "anim-enemy-channel", "anim-enemy-palm-dash",
        "anim-enemy-roar-surge"
    ];
    const MQ_ENEMY_IDLE_CLASSES = [
        "idle-serene", "idle-slither", "idle-majestic", "idle-hover",
        "idle-paw", "idle-heavy", "idle-skitter", "idle-float", "idle-prowl"
    ];

    function triggerArenaShake(strong) {
        const arena = document.getElementById("mqBattleArena");
        if (!arena) return;
        arena.classList.remove("is-screen-shake", "is-screen-shake-heavy");
        void arena.offsetWidth;
        arena.classList.add(strong ? "is-screen-shake-heavy" : "is-screen-shake");
        if (animTimeouts.has("arenaShake")) clearTimeout(animTimeouts.get("arenaShake"));
        animTimeouts.set("arenaShake", setTimeout(() => {
            animTimeouts.delete("arenaShake");
            arena.classList.remove("is-screen-shake", "is-screen-shake-heavy");
        }, Math.max(200, Math.round(420 / battleSpeed))));
    }

    function triggerEnemyAnim(animClass, isHeavy = false) {
        const el = document.getElementById("mqEnemyMedallion");
        if (!el) return;
        if (animTimeouts.has("enemy")) clearTimeout(animTimeouts.get("enemy"));
        el.classList.remove(...MQ_ENEMY_ACTION_CLASSES);
        void el.offsetWidth;
        if (animClass) el.classList.add(animClass);
        const ms = Math.max(240, Math.round(720 / battleSpeed));
        animTimeouts.set("enemy", setTimeout(() => {
            animTimeouts.delete("enemy");
            if (el) el.classList.remove(...MQ_ENEMY_ACTION_CLASSES);
        }, ms));
        if (isHeavy) triggerArenaShake(true);
    }

    function playSvgVfx(containerId, fxType, customMarkup = "") {
        const layer = document.getElementById(containerId);
        if (!layer) return;
        if (animTimeouts.has(containerId)) clearTimeout(animTimeouts.get(containerId));
        layer.innerHTML = customMarkup || getElementSvg(fxType);
        layer.classList.remove("is-playing");
        void layer.offsetWidth;
        layer.classList.add("is-playing");
        const ms = Math.max(240, Math.round(680 / battleSpeed));
        animTimeouts.set(containerId, setTimeout(() => {
            animTimeouts.delete(containerId);
            if (layer) layer.classList.remove("is-playing");
        }, ms));
    }

    function showPopup(popupId, text, variant = "") {
        const el = document.getElementById(popupId);
        if (!el) return;
        el.textContent = text;
        el.className = `battle-damage-popup${variant ? ` ${variant}` : ""}`;
        void el.offsetWidth;
        el.classList.add("show-dmg");
    }

    function renderBattleHud() {
        const s = battleState;
        if (!s) return;
        const enemy = s.enemies[s.waveIdx];
        const setTxt = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
        const setW = (id, pct) => { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`; };

        setTxt("mqBattleStageTitle", `${s.mission.pinName} : Wave ${s.waveIdx + 1}/${s.enemies.length}`);
        setTxt("mqBattleTurnBadge", `Turn ${s.turn}`);
        setTxt("mqEnemyName", enemy.name);
        setTxt("mqEnemyPhaseTag", s.surged ? (enemy.surgeLabel || enemy.title) : enemy.title);
        setW("mqEnemyHpFill", (s.enemyHp / s.enemyMaxHp) * 100);
        setTxt("mqEnemyHpText", `HP ${fmtNum(s.enemyHp)} / ${fmtNum(s.enemyMaxHp)}`);
        setTxt("mqEnemyStatusTag", s.enemyEmpowered ? "Surging" : "Ready");

        const med = document.getElementById("mqEnemyMedallion");
        const img = document.getElementById("mqEnemySprite");
        if (med) {
            const elemClass = `element-${enemy.element}`;
            const arch = getEnemyArchetype(enemy);
            const hasElem = med.classList.contains(elemClass);
            const hasIdle = med.classList.contains(arch.idle);
            if (!hasElem) {
                Array.from(med.classList).forEach(cls => {
                    if (cls.startsWith("element-")) med.classList.remove(cls);
                });
                med.classList.add(elemClass);
            }
            if (!hasIdle) {
                med.classList.remove(...MQ_ENEMY_IDLE_CLASSES);
                med.classList.add(arch.idle);
            }
        }
        const desiredSrc = (s.surged && enemy.surgePortrait) ? enemy.surgePortrait : enemy.portrait;
        if (img && img.getAttribute("src") !== desiredSrc) img.src = desiredSrc;

        setTxt("mqPlayerRealmTag", s.realmName);
        setW("mqPlayerHpFill", (s.playerHp / s.playerMaxHp) * 100);
        setTxt("mqPlayerHpText", `HP ${fmtNum(s.playerHp)} / ${fmtNum(s.playerMaxHp)}`);
        setTxt("mqPlayerStatusTag", s.playerGuard > 0 ? "Qi Guard" : "Focused");
        setW("mqPlayerMomentumFill", s.playerMomentum);
        setTxt("mqPlayerMomentumText", `${s.playerMomentum}%`);
        setTxt("mqBattleLogText", s.lastLog);

        const nextEnemyMove = enemy.moves[s.enemyMoveIdx % enemy.moves.length];
        const arts = getPlayerArts();
        const rot = arts.filter(a => !a.ultimate);
        const nextPlayerArt = s.playerMomentum >= 100 ? (arts.find(a => a.ultimate) || arts[arts.length - 1]) : rot[s.playerCycleIdx % Math.max(1, rot.length)];
        setTxt("mqBattleNextText", s.actor === "player"
            ? `Next Monk Art: ${nextPlayerArt.name}`
            : `Incoming ${enemy.name}: ${nextEnemyMove.name}`);
    }

    function stepBattleTurn() {
        const s = battleState;
        if (!s || s.finished) return;
        const enemy = s.enemies[s.waveIdx];
        const readyMonk = window.MONK_READY_IMG || "assets/images/monk_player_ready.webp?v=2";

        if (s.actor === "player") {
            const arts = getPlayerArts();
            const rot = arts.filter(a => !a.ultimate);
            const art = s.playerMomentum >= 100 ? (arts.find(a => a.ultimate) || arts[arts.length - 1]) : rot[s.playerCycleIdx % Math.max(1, rot.length)];
            if (art.ultimate) s.playerMomentum = 0;
            else {
                s.playerCycleIdx += 1;
                s.playerMomentum = Math.min(100, s.playerMomentum + 25 + (art.bonusMomentum || 0));
            }
            const basePower = s.playerStrength * 8.4;
            const guardMult = Math.max(0, 1 - (art.pierce ? 0 : enemy.defense));
            const hits = art.hits || 1;
            let totalDamage = 0;
            let critOccurred = false;
            const critChance = art.guaranteedCrit ? 1 : Math.min(0.65, 0.14 + (art.bonusCrit || 0));
            for (let i = 0; i < hits; i += 1) {
                const isCrit = Math.random() < critChance;
                if (isCrit) critOccurred = true;
                totalDamage += Math.round(basePower * art.multiplier * (0.92 + Math.random() * 0.16) * guardMult * (isCrit ? 1.45 : 1));
            }
            s.enemyHp = Math.max(0, s.enemyHp - totalDamage);
            let extraNote = "";
            if (art.guardBonus) { s.playerGuard = art.guardBonus; extraNote = " Qi Guard raised!"; }
            if (art.healPct) {
                const heal = Math.round(s.playerMaxHp * art.healPct);
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal);
                showPopup("mqPlayerDamagePopup", `+${fmtNum(heal)} HP`, "dmg-heal");
                extraNote = ` Restored ${fmtNum(heal)} HP!`;
            }

            triggerPlayerAnim(art.anim || "anim-player-lunge", art.poseSrc || readyMonk, readyMonk);
            triggerEnemyAnim("is-hit", Boolean(art.ultimate || critOccurred));
            playSvgVfx("mqEnemySvgLayer", art.fx || (enemy.element === "jade" ? "star-burst" : "jade-slash"));
            showPopup("mqEnemyDamagePopup", `-${fmtNum(totalDamage)}${critOccurred ? "!" : ""}`, critOccurred ? "dmg-crit" : "");
            s.lastLog = `Turn ${s.turn} : You cast ${art.name} for ${fmtNum(totalDamage)} damage.${extraNote}`;

            if (enemy.surgePortrait && !s.surged && s.enemyHp > 0 && s.enemyHp <= s.enemyMaxHp * 0.6) {
                s.surged = true;
                s.enemyEmpowered = true;
                playSvgVfx("mqEnemySvgLayer", "star-ring");
                s.lastLog += ` ${enemy.name} ignites golden meridians!`;
            }

            if (s.enemyHp <= 0) {
                if (s.waveIdx < s.enemies.length - 1) {
                    s.waveIdx += 1;
                    const nextEnemy = s.enemies[s.waveIdx];
                    s.enemyHp = nextEnemy.maxHp;
                    s.enemyMaxHp = nextEnemy.maxHp;
                    s.enemyMoveIdx = 0;
                    s.enemyEmpowered = false;
                    s.surged = false;
                    s.actor = "player";
                    s.turn += 1;
                    s.lastLog = `${enemy.name} falls! Wave ${s.waveIdx + 1}/${s.enemies.length}: ${nextEnemy.name} steps forward!`;
                    renderBattleHud();
                    battleTimer = setTimeout(stepBattleTurn, Math.max(260, Math.round(920 / battleSpeed)));
                    return;
                }
                s.finished = true;
                renderBattleHud();
                battleTimer = setTimeout(() => finishBattleVictory(s.mission), Math.max(240, Math.round(880 / battleSpeed)));
                return;
            }

            s.actor = "enemy";
            renderBattleHud();
            battleTimer = setTimeout(stepBattleTurn, Math.max(180, Math.round(1050 / battleSpeed)));
            return;
        }

        const move = enemy.moves[s.enemyMoveIdx % enemy.moves.length];
        s.enemyMoveIdx += 1;
        const empowerMult = s.enemyEmpowered ? 1.25 : 1;
        s.enemyEmpowered = Boolean(move.empowerNext);
        const guardMult = Math.max(0.42, 1 - (move.pierce ? s.playerGuard * 0.35 : s.playerGuard));
        s.playerGuard = 0;

        const hits = move.hits || 1;
        let landedHits = 0;
        let totalDamage = 0;
        for (let i = 0; i < hits; i += 1) {
            if (Math.random() >= s.playerDodge) {
                landedHits += 1;
                totalDamage += Math.round(enemy.baseAtk * move.multiplier * empowerMult * guardMult * (0.9 + Math.random() * 0.2));
            }
        }
        const arch = getEnemyArchetype(enemy);
        const enemyAnim = arch.anims[(s.enemyMoveIdx - 1) % arch.anims.length];
        triggerEnemyAnim(enemyAnim, Boolean(arch.heavy || move.pierce));
        s.playerHp = Math.max(0, s.playerHp - totalDamage);
        if (landedHits > 0) {
            const pEl = document.getElementById("mqPlayerSprite");
            if (pEl) {
                pEl.className = "battle-sprite-img";
                void pEl.offsetWidth;
                pEl.classList.add("anim-hit-shake");
            }
            playSvgVfx("mqPlayerSvgLayer", move.fx, getBeastAttackSvg(enemy, move));
            showPopup("mqPlayerDamagePopup", `-${fmtNum(totalDamage)}`, move.pierce ? "dmg-crit" : "");
            s.lastLog = `Turn ${s.turn} : ${enemy.name} casts ${move.name} (${move.tag})! Took ${fmtNum(totalDamage)} damage.`;
        } else {
            showPopup("mqPlayerDamagePopup", "Dodged!", "dmg-dodge");
            s.lastLog = `Turn ${s.turn} : You evaded ${enemy.name}'s ${move.name}!`;
        }

        if (s.playerHp <= 0) {
            s.finished = true;
            renderBattleHud();
            battleTimer = setTimeout(() => finishBattleDefeat(s.mission, s.turn, enemy.name), Math.max(220, Math.round(800 / battleSpeed)));
            return;
        }
        s.actor = "player";
        s.turn += 1;
        renderBattleHud();
        battleTimer = setTimeout(stepBattleTurn, Math.max(180, Math.round(1050 / battleSpeed)));
    }

    function finishBattleVictory(m) {
        const legCtx = battleState ? battleState.legCtx : null;
        const defeatedInf = battleState ? battleState.infiltrator : null;
        const sabotageSide = battleState ? battleState.sabotageSide : null;
        const escortEnemyId = battleState ? battleState.escortEnemyId : null;
        const wandererCtx = battleState ? battleState.wandererCtx : null;
        const turnsTaken = battleState ? battleState.turn : 1;
        const remainingPlayerHp = battleState
            ? Math.max(1, Math.min(battleState.playerMaxHp, Math.round(battleState.playerHp)))
            : null;
        cleanupBattleLoop();
        const btlDialog = document.getElementById("mqBattleDialog");
        if (btlDialog?.open) btlDialog.close();
        if (wandererCtx) {
            if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
            if (typeof wandererCtx.onVictory === "function") wandererCtx.onVictory(remainingPlayerHp, turnsTaken);
            return;
        }
        const mq = ensureState();
        if (escortEnemyId && m?.caravanEscort) {
            handleEscortRaiderDefeated(m, escortEnemyId);
            return;
        }
        if (sabotageSide && m?.sabotageBase) {
            const st = ensureSabotageState(m);
            if (st) {
                if (Number.isFinite(remainingPlayerHp)) st.playerHp = remainingPlayerHp;
                if (sabotageSide === "left") st.leftEnemy = null;
                else if (sabotageSide === "right") st.rightEnemy = null;
                st.defeatedGuards += 1;
                const remaining = st.leftEnemy || st.rightEnemy;
                st.statusLog = remaining
                    ? `Guard defeated! Clear the remaining defender on the ${st.leftEnemy ? "left" : "right"} flank!`
                    : `All flank guards cleared! Strike ${m.sabotageBase.name} again!`;
            }
            mq.stepIndex = 1;
            if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
            if (typeof saveGameData === "function") saveGameData();
            syncAllUi();
            openSabotageSiegeModal(m);
            return;
        }
        if (defeatedInf && defeatedInf.id) {
            if (!Array.isArray(mq.defeatedInfiltrators)) mq.defeatedInfiltrators = [];
            if (!mq.defeatedInfiltrators.includes(defeatedInf.id)) {
                mq.defeatedInfiltrators.push(defeatedInf.id);
            }
            if (typeof window.addStoryEntry === "function") {
                window.addStoryEntry(`Exposed and removed infiltrator ${defeatedInf.name} from ${defeatedInf.provinceName}.`);
            }
            const remainingInfs = getActiveInfiltratorsForProvince(defeatedInf.provId);
            if (remainingInfs.length > 0) {
                mq.stepIndex = 0;
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                if (typeof saveGameData === "function") saveGameData();
                syncAllUi();
                if (typeof window.openProvincePanel === "function") {
                    window.openProvincePanel(defeatedInf.provId, "villagers");
                }
                if (typeof window.switchProvinceTab === "function") {
                    window.switchProvinceTab("villagers");
                }
                if (typeof showToast === "function") {
                    showToast(`${defeatedInf.name} exposed and removed! ${remainingInfs.length} spy${remainingInfs.length > 1 ? "s" : ""} still hiding in ${defeatedInf.provinceName}.`);
                }
                return;
            }
            if (typeof showToast === "function") {
                showToast(`${defeatedInf.name} exposed and removed from ${defeatedInf.provinceName}!`);
            }
            if (typeof window.renderProvincePanel === "function") {
                window.renderProvincePanel();
            }
        }
        const rescuedId = legCtx?.rescueKidnapId || (!legCtx && m?.kidnapped?.id) || null;
        if (rescuedId && m?.kidnapped) {
            if (!Array.isArray(mq.rescuedKidnapIds)) mq.rescuedKidnapIds = [];
            if (!mq.rescuedKidnapIds.includes(rescuedId)) {
                mq.rescuedKidnapIds.push(rescuedId);
            }
            if (typeof window.addStoryEntry === "function") {
                window.addStoryEntry(`Rescued ${m.kidnapped.villagerName} and escorted them safely back to ${m.kidnapped.provinceName}.`);
            }
            if (typeof showToast === "function") {
                showToast(`${m.kidnapped.villagerName} rescued and returned safely to ${m.kidnapped.provinceName}!`);
            }
            if (typeof window.renderProvincePanel === "function") {
                window.renderProvincePanel();
            }
        }
        mq.stepIndex = 2;
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
        if (typeof saveGameData === "function") saveGameData();
        syncAllUi();
        const activePost = legCtx ? legCtx.postDialogue : m.postDialogue;
        const isClassicSecondLeg = Boolean((!legCtx || legCtx.mode === "classic") && m.deliveryTo);
        if (Array.isArray(activePost) && activePost.length) {
            openDialogueModal(m, "post", legCtx);
        } else if (isClassicSecondLeg) {
            mq.stepIndex = 3;
            mq.atQuestPin = false;
            syncAllUi();
        } else {
            advanceMissionLegOrComplete(m, legCtx);
        }
    }

    function finishBattleDefeat(m, turns, enemyName, retreated = false) {
        const legCtx = battleState ? battleState.legCtx : null;
        const activeEnemies = battleState ? battleState.enemies : m.enemies;
        const sabotageSide = battleState ? battleState.sabotageSide : null;
        const escortEnemyId = battleState ? battleState.escortEnemyId : null;
        const wandererCtx = battleState ? battleState.wandererCtx : null;
        const remainingPlayerHp = battleState ? Math.round(battleState.playerHp) : 0;
        cleanupBattleLoop();
        const btlDialog = document.getElementById("mqBattleDialog");
        if (btlDialog?.open) btlDialog.close();
        if (wandererCtx) {
            if (typeof wandererCtx.onDefeat === "function") wandererCtx.onDefeat(turns, enemyName, retreated, remainingPlayerHp);
            return;
        }
        const mq = ensureState();
        if (escortEnemyId && m?.caravanEscort) {
            failCaravanEscort(
                m,
                retreated
                    ? `You retreated while raiders pressed the Supply Caravan. Escort mission failed!`
                    : `${enemyName} defeated you on the road and the unguarded caravan fell!`,
                (activeEnemies && activeEnemies[0]?.portrait) || "",
                enemyName,
                turns
            );
            return;
        }
        if (sabotageSide && m?.sabotageBase) {
            const st = ensureSabotageState(m);
            if (st) {
                st.playerHp = (retreated && remainingPlayerHp > 0) ? remainingPlayerHp : null;
            }
            mq.stepIndex = 1;
            if (typeof saveGameData === "function") saveGameData();
            syncAllUi();
            const sabMsg = retreated
                ? `You stepped back from the flank battle at ${m.sabotageBase.name}. Reopen the siege panel to continue.`
                : `${enemyName} forced you back from the watchtower flank. Recover and reopen the siege panel to clear them!`;
            if (typeof showToast === "function") showToast(`${m.sabotageBase.name} siege paused: recover and fight again!`, true);
            if (typeof window.showBossDefeatModal === "function") {
                window.showBossDefeatModal({
                    bossName: enemyName,
                    kicker: `SABOTAGE SIEGE #${m.num} : REPELLED`,
                    title: retreated ? `Stepped Back from ${m.sabotageBase.name}` : `Repelled by ${enemyName}`,
                    portraitSrc: (activeEnemies && activeEnemies[0]?.portrait) || "",
                    lead: sabMsg,
                    stats: [
                        ["Turns Lasted", `${turns} Turns`],
                        ["Recommended", `${fmtNum(legCtx?.recStr || m.recStr)} STR, ${fmtNum(legCtx?.recHp || m.recHp)} HP`],
                        ["Siege Progress", "Preserved"]
                    ],
                    tip: "Temper your foundation or heal up, then resume fighting the flank guard at the watchtower.",
                    onInspect: () => openSabotageSiegeModal(m)
                });
            }
            return;
        }
        mq.stepIndex = 0;
        if (typeof saveGameData === "function") saveGameData();
        syncAllUi();

        const leadText = retreated
            ? `You withdrew from ${m.title}. The encounter resets back to its initial opening dialogue when you speak at the pin again.`
            : `${enemyName} overpowered your stance. The mission reset back to its initial opening dialogue so you can recover and train stronger.`;
        if (typeof showToast === "function") showToast(`${m.title} failed: reset to opening dialogue.`, true);

        if (typeof window.showBossDefeatModal === "function") {
            window.showBossDefeatModal({
                bossName: enemyName,
                kicker: `MAIN QUEST #${m.num} : DEFEAT`,
                title: retreated ? `Withdrew from ${m.title}` : `Repelled by ${enemyName}`,
                portraitSrc: (activeEnemies && activeEnemies[0]?.portrait) || "",
                lead: leadText,
                stats: [
                    ["Turns Lasted", `${turns} Turns`],
                    ["Recommended", `${fmtNum(legCtx?.recStr || m.recStr)} STR, ${fmtNum(legCtx?.recHp || m.recHp)} HP`],
                    ["Quest Reset", "Back to Initial Dialogue"]
                ],
                tip: "Temper your foundation, equip stronger relics, or refine pills, then tap the Mission Pin to restart from the opening dialogue.",
                onInspect: () => openDialogueModal(m, "opening", legCtx)
            });
        }
    }

    function startMissionBattle(m, legCtxOpt, extraOpts) {
        const wandererCtx = extraOpts?.wandererCtx || null;
        const mq = ensureState();
        const legCtx = wandererCtx ? null : (legCtxOpt || getMissionLegContext(m, mq));
        const enemies = extraOpts?.wandererEnemy
            ? [extraOpts.wandererEnemy]
            : (extraOpts?.sabotageEnemy
                ? [extraOpts.sabotageEnemy]
                : (extraOpts?.escortEnemy
                    ? [extraOpts.escortEnemy]
                    : ((legCtx && Array.isArray(legCtx.enemies) && legCtx.enemies.length) ? legCtx.enemies : (m?.enemies || []))));
        if (!enemies.length) return;
        if (!wandererCtx) mq.stepIndex = 1;
        const attrs = typeof window.getAttributes === "function" ? window.getAttributes() : { maxHealth: 300, strength: 10, dodge: 0.02 };
        const playerMaxHp = Math.max(100, Math.round(attrs.maxHealth || 300));
        let initialPlayerHp = playerMaxHp;
        if (extraOpts?.sabotageSide && m?.sabotageBase) {
            const sb = ensureSabotageState(m);
            if (sb) {
                if (Number.isFinite(sb.playerHp) && sb.playerHp > 0) {
                    initialPlayerHp = Math.max(1, Math.min(playerMaxHp, Math.round(sb.playerHp)));
                } else {
                    sb.playerHp = playerMaxHp;
                }
            }
        }
        const realmName = (Array.isArray(window.cultivationRealms) && window.cultivationRealms[gameData?.realmIndex || 0]?.name) || "Qi Gathering";

        battleState = {
            mission: m,
            legCtx,
            infiltrator: extraOpts?.infiltrator || null,
            sabotageSide: extraOpts?.sabotageSide || null,
            escortEnemyId: extraOpts?.escortEnemyId || null,
            wandererCtx,
            arenaClass: extraOpts?.arenaClass || "",
            enemies,
            waveIdx: 0,
            turn: 1,
            actor: "player",
            finished: false,
            playerHp: initialPlayerHp,
            playerMaxHp,
            playerStrength: Math.max(1, Math.round(attrs.strength || 10)),
            playerDodge: Math.min(0.42, Number(attrs.dodge || 0.02) * 0.7),
            playerGuard: 0,
            playerMomentum: 0,
            playerCycleIdx: 0,
            enemyHp: enemies[0].maxHp,
            enemyMaxHp: enemies[0].maxHp,
            enemyMoveIdx: 0,
            enemyEmpowered: false,
            surged: false,
            realmName,
            lastLog: `${enemies[0].name} steps forward!`
        };
        activeSubpanel = null;
        const { btlDialog } = ensureDialogs();
        btlDialog.innerHTML = buildBattleMarkup({ ...m, pinName: legCtx?.pinName || m.pinName, arenaClass: battleState.arenaClass, enemies });
        btlDialog.querySelector("#mqBattleSpeedBtn")?.addEventListener("click", () => {
            battleSpeed = BATTLE_SPEEDS[(BATTLE_SPEEDS.indexOf(battleSpeed) + 1) % BATTLE_SPEEDS.length];
            const btn = document.getElementById("mqBattleSpeedBtn");
            if (btn) btn.textContent = `Speed: ${battleSpeed}x`;
        });
        btlDialog.querySelector("#mqBattleArtsBtn")?.addEventListener("click", () => {
            const p = document.getElementById("mqBattleSubPanel");
            if (!p || !battleState) return;
            if (activeSubpanel === "arts" && !p.classList.contains("hidden")) { p.classList.add("hidden"); activeSubpanel = null; return; }
            activeSubpanel = "arts";
            const enemy = battleState.enemies[battleState.waveIdx];
            p.innerHTML = `<strong>${esc(enemy.name)} Patterns:</strong>`
                + enemy.moves.map(mv => `<div>• ${esc(mv.name)} (${esc(mv.tag)}) : ${Math.round((mv.multiplier || 1) * (mv.hits || 1) * 100)}% ATK</div>`).join("");
            p.classList.remove("hidden");
        });
        btlDialog.querySelector("#mqBattleStatsBtn")?.addEventListener("click", () => {
            const p = document.getElementById("mqBattleSubPanel");
            if (!p || !battleState) return;
            if (activeSubpanel === "stats" && !p.classList.contains("hidden")) { p.classList.add("hidden"); activeSubpanel = null; return; }
            activeSubpanel = "stats";
            const enemy = battleState.enemies[battleState.waveIdx];
            p.innerHTML = `<div>Player STR: ${fmtNum(battleState.playerStrength)}, Dodge: ${Math.round(battleState.playerDodge * 100)}%</div>`
                + `<div>Wave ${battleState.waveIdx + 1}/${battleState.enemies.length}, ${esc(enemy.name)} ATK: ${fmtNum(enemy.baseAtk)}, Guard: ${Math.round(enemy.defense * 100)}%</div>`;
            p.classList.remove("hidden");
        });
        btlDialog.querySelector("#mqBattleRetreatBtn")?.addEventListener("click", () => {
            const cur = battleState;
            finishBattleDefeat(cur.mission, cur.turn, cur.enemies[cur.waveIdx].name, true);
        });
        btlDialog.onclose = () => {
            if (battleState && !battleState.finished) {
                const wasSabotage = Boolean(battleState.sabotageSide);
                const wasEscort = Boolean(battleState.escortEnemyId);
                const wasWanderer = battleState.wandererCtx || null;
                const sabMission = battleState.mission;
                const remHp = Math.round(battleState.playerHp || 0);
                cleanupBattleLoop();
                if (wasWanderer) {
                    if (typeof wasWanderer.onCancel === "function") wasWanderer.onCancel(remHp);
                    return;
                }
                const s = ensureState();
                if (wasSabotage && sabMission?.sabotageBase) {
                    const st = ensureSabotageState(sabMission);
                    if (st && remHp > 0) st.playerHp = remHp;
                    s.stepIndex = 1;
                } else if (wasEscort) {
                    s.stepIndex = 1;
                } else {
                    s.stepIndex = 0;
                }
                syncAllUi();
            } else {
                cleanupBattleLoop();
            }
        };

        renderBattleHud();
        if (!btlDialog.open) btlDialog.showModal();
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("battle");
        battleTimer = setTimeout(stepBattleTurn, 850);
    }

    function escortTargetName(target) {
        return target?.enemy?.name || "Red-Sash Raider";
    }

    function isAnyEscortBlockingModalOpen() {
        if (!escortBlockingDialogs) {
            escortBlockingDialogs = [
                document.getElementById("mqDialogueDialog"),
                document.getElementById("mqBattleDialog"),
                document.getElementById("mqSabotageDialog"),
                document.getElementById("mqOverviewDialog"),
                document.getElementById("bossDefeatModal")
            ];
        }
        for (let i = 0; i < escortBlockingDialogs.length; i++) {
            const dlg = escortBlockingDialogs[i];
            if (dlg && dlg.open) return true;
        }
        return false;
    }

    function prepareEscortWaypoints(waypoints) {
        const cum = [0];
        let total = 0;
        if (Array.isArray(waypoints)) {
            for (let i = 0; i < waypoints.length - 1; i++) {
                total += Math.hypot(waypoints[i + 1].x - waypoints[i].x, waypoints[i + 1].y - waypoints[i].y);
                cum.push(total);
            }
        }
        return { cum, total };
    }

    function sampleEscortWaypoints(waypoints, progress, metaOpt) {
        if (!Array.isArray(waypoints) || waypoints.length === 0) return { x: 16.5, y: 22.0 };
        if (waypoints.length === 1) return { x: waypoints[0].x, y: waypoints[0].y };
        const clamped = Math.max(0, Math.min(1, progress));
        const meta = metaOpt || prepareEscortWaypoints(waypoints);
        const totalLen = meta.total;
        const cum = meta.cum;
        if (totalLen <= 0.0001) return { x: waypoints[0].x, y: waypoints[0].y };
        const targetDist = clamped * totalLen;
        for (let i = 0; i < waypoints.length - 1; i++) {
            if (targetDist <= cum[i + 1] || i === waypoints.length - 2) {
                const segLen = cum[i + 1] - cum[i];
                const segT = segLen > 0.0001 ? Math.max(0, Math.min(1, (targetDist - cum[i]) / segLen)) : 0;
                return {
                    x: waypoints[i].x + (waypoints[i + 1].x - waypoints[i].x) * segT,
                    y: waypoints[i].y + (waypoints[i + 1].y - waypoints[i].y) * segT
                };
            }
        }
        const last = waypoints[waypoints.length - 1];
        return { x: last.x, y: last.y };
    }

    function spawnEscortBatch(m, batchIdx) {
        if (!escortRuntime || !m?.caravanEscort) return 0;
        const cfg = m.caravanEscort;
        const allRaiders = Array.isArray(cfg.raiders) ? cfg.raiders : [];
        const startIdx = batchIdx * 5;
        const slice = allRaiders.slice(startIdx, startIdx + 5);
        if (!slice.length) return 0;

        const wps = escortRuntime.waypoints || [{ x: escortRuntime.startX, y: escortRuntime.startY }, { x: escortRuntime.destX, y: escortRuntime.destY }];
        const curProg = Math.max(0, Math.min(0.98, escortRuntime.progress || 0));
        const now = Date.now();
        const speedMult = Number.isFinite(cfg.speedMult) ? cfg.speedMult : 1.0;
        const aggrTier = Number.isFinite(cfg.aggressiveTier) ? cfg.aggressiveTier : 0;
        const sprinterChance = Number.isFinite(cfg.sprinterChance) ? cfg.sprinterChance : 0;

        // Escalating aggression per province: higher tiers convert more slots to direct chargers & fast sprinters!
        const slotConfigs = [
            { mode: "charger", aggressive: true, sprinter: aggrTier >= 1, behindDist: true, speed: (aggrTier >= 1 ? 0.78 : 0.66) * speedMult, shoulderY: -1.05, shoulderX: 2.8, burst: 3.0, pause: 0 },
            { mode: aggrTier >= 2 ? "charger" : "stalker", aggressive: aggrTier >= 2, sprinter: aggrTier >= 4, prog: Math.min(0.94, curProg + 0.18 + batchIdx * 0.025), speed: (aggrTier >= 4 ? 0.76 : (aggrTier >= 2 ? 0.62 : 0.45)) * speedMult, shoulderY: 1.05, shoulderX: 0.4, burst: 2.6, pause: aggrTier >= 2 ? 0 : 1.6 },
            { mode: "charger", aggressive: true, sprinter: aggrTier >= 3, prog: Math.min(0.95, curProg + 0.38 + batchIdx * 0.03), speed: (aggrTier >= 3 ? 0.80 : 0.61) * speedMult, shoulderY: -0.95, shoulderX: -0.3, burst: 3.0, pause: 0 },
            { mode: aggrTier >= 5 ? "charger" : "ambush", aggressive: aggrTier >= 5, sprinter: aggrTier >= 6, prog: Math.min(0.95, Math.max(curProg + 0.58, 0.65 + batchIdx * 0.03)), speed: (aggrTier >= 6 ? 0.82 : (aggrTier >= 5 ? 0.65 : 0.48)) * speedMult, shoulderY: 1.0, shoulderX: 0.2, triggerDist: 9.2 + aggrTier * 0.7, burst: 2.5, pause: aggrTier >= 5 ? 0 : 1.4 },
            { mode: aggrTier >= 7 ? "charger" : "ambush", aggressive: aggrTier >= 7, sprinter: aggrTier >= 5, prog: Math.min(0.97, Math.max(curProg + 0.72, 0.84 + batchIdx * 0.02)), speed: (aggrTier >= 5 ? 0.84 : 0.50) * speedMult, shoulderY: (batchIdx % 2 === 0 ? -0.95 : 0.95), shoulderX: -0.2, triggerDist: 8.6 + aggrTier * 0.8, burst: 2.7, pause: aggrTier >= 7 ? 0 : 1.2 }
        ];

        const goDirX = (escortRuntime.destX >= escortRuntime.startX) ? -1 : 1;
        slice.forEach((r, k) => {
            const sc = slotConfigs[k % slotConfigs.length];
            const jitterX = (Math.random() - 0.5) * 0.65;
            const jitterY = (Math.random() - 0.5) * 0.55;
            let rx, ry;
            if (sc.behindDist) {
                if (curProg >= 0.14) {
                    const pt = sampleEscortWaypoints(wps, Math.max(0.01, curProg - (0.14 + Math.min(0.12, batchIdx * 0.015))), escortRuntime.waypointMeta);
                    rx = pt.x + goDirX * -1.1 + jitterX;
                    ry = pt.y + sc.shoulderY + jitterY;
                } else {
                    rx = escortRuntime.startX + goDirX * sc.shoulderX + goDirX * Math.min(2.2, batchIdx * 0.4) + jitterX;
                    ry = escortRuntime.startY + sc.shoulderY + jitterY;
                }
            } else {
                const pt = sampleEscortWaypoints(wps, sc.prog, escortRuntime.waypointMeta);
                rx = pt.x + sc.shoulderX + jitterX;
                ry = pt.y + sc.shoulderY + jitterY;
            }
            rx = Math.max(12.0, Math.min(92.0, rx));
            ry = Math.max(4.0, Math.min(44.0, ry));

            const isAmbush = sc.mode === "ambush";
            const isSprinter = Boolean(sc.sprinter || (sprinterChance > 0 && Math.random() < sprinterChance));
            const isAggressive = Boolean(sc.aggressive || isSprinter);
            const finalSpeed = isSprinter ? Math.max(sc.speed, 0.88 * speedMult) : sc.speed;
            escortRuntime.raiders.push({
                id: r.id,
                idx: startIdx + k,
                enemy: r.enemy,
                taunt: r.taunt || "Stand aside and drop those village supply crates!",
                reply: r.reply || "Not a single wheel turns over to your gang. Draw your blade!",
                caravanDmg: r.caravanDmg || 110,
                x: rx,
                y: ry,
                roleMode: isSprinter ? "sprinter" : sc.mode,
                aggressive: isAggressive,
                sprinter: isSprinter,
                moveSpeed: finalSpeed,
                inAmbush: isAmbush && !isSprinter,
                ambushTriggerDist: sc.triggerDist || 8.5,
                burstDuration: sc.burst,
                pauseDuration: isAggressive ? 0 : sc.pause,
                phaseTimer: isAmbush ? 0 : (1.1 + (k % 3) * 0.55),
                isPaused: isAmbush && !isAggressive,
                attackCooldown: 0.55,
                spawnedAt: now,
                fadingOut: false
            });
        });
        escortRuntime.batchIndex = batchIdx + 1;
        return slice.length;
    }

    function stopCaravanEscort(silent = false) {
        if (escortRafId) {
            cancelAnimationFrame(escortRafId);
            escortRafId = 0;
        }
        lastEscortTickAt = 0;
        if (escortRuntime) {
            escortRuntime.active = false;
            escortRuntime = null;
        }
        if (!silent && typeof window.UnifiedWorldMap?.sync === "function") {
            window.UnifiedWorldMap.sync();
        }
    }

    function failCaravanEscort(m, reasonText, portraitSrc = "", enemyName = "Red-Sash Raiders", turns = 0) {
        const cfg = m?.caravanEscort;
        const mq = ensureState();
        stopCaravanEscort();
        mq.stepIndex = 0;
        if (cfg) {
            mq.playerX = cfg.startX;
            mq.playerY = cfg.startY;
            mq.playerProvinceId = null;
            mq.atQuestPin = true;
        }
        if (typeof saveGameData === "function") saveGameData();
        syncAllUi();
        if (typeof showToast === "function") showToast(reasonText, true);
        if (typeof window.showBossDefeatModal === "function") {
            window.showBossDefeatModal({
                bossName: enemyName,
                kicker: `CARAVAN ESCORT #${m.num} : FAILED`,
                title: "Supply Caravan Lost",
                portraitSrc: portraitSrc || m.giverPortrait || "",
                lead: reasonText,
                stats: [
                    turns > 0 ? ["Turns Lasted", `${turns} Turns`] : ["Caravan HP", "0 (Destroyed)"],
                    ["Recommended", `${fmtNum(m.recStr)} STR, ${fmtNum(m.recHp)} HP`],
                    ["Escort Reset", `Back to ${m.pinName}`]
                ],
                tip: "Keep bandits off the Supply Caravan by tapping their red icons across the road before they swarm the wagon!",
                onInspect: () => openDialogueModal(m, "opening", getMissionLegContext(m, mq))
            });
        }
    }

    function finishCaravanEscortVictory(m) {
        const cfg = m?.caravanEscort;
        const mq = ensureState();
        stopCaravanEscort();
        mq.stepIndex = 2;
        if (cfg) {
            mq.playerX = cfg.destX;
            mq.playerY = cfg.destY;
            mq.playerProvinceId = m.locId || "mortal-village";
            mq.atQuestPin = true;
        }
        if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
        if (typeof saveGameData === "function") saveGameData();
        syncAllUi();
        const legCtx = getMissionLegContext(m, mq);
        if (Array.isArray(m.postDialogue) && m.postDialogue.length) {
            openDialogueModal(m, "post", legCtx);
        } else {
            completeCurrentMission(m);
        }
    }

    function handleEscortRaiderDefeated(m, enemyId) {
        const mq = ensureState();
        if (!escortRuntime || !escortRuntime.active || escortRuntime.missionId !== m.id) {
            completeCurrentMission(m);
            return;
        }
        const cfg = m.caravanEscort;
        const target = escortRuntime.raiders.find(r => r.id === enemyId);
        if (target) {
            target.fadingOut = true;
        }
        if (!escortRuntime.defeatedIds.includes(enemyId)) {
            escortRuntime.defeatedIds.push(enemyId);
        }
        escortRuntime.walkTargetEnemyId = null;
        escortRuntime.walking = false;
        const total = cfg.raiders?.length || 15;
        const defeatedCount = escortRuntime.defeatedIds.length;
        const leftCount = Math.max(0, total - defeatedCount);
        escortRuntime.totalRaiders = total;
        escortRuntime.defeatedCount = defeatedCount;
        escortRuntime.remainingCount = leftCount;

        setTimeout(() => {
            if (!escortRuntime) return;
            escortRuntime.raiders = escortRuntime.raiders.filter(r => r.id !== enemyId);
            window.UnifiedWorldMap?.syncPlayer?.();
        }, 420);

        if (defeatedCount >= total && escortRuntime.progress >= 1) {
            finishCaravanEscortVictory(m);
            return;
        }

        const totalBatches = Math.ceil(total / 5);
        const activeLeft = escortRuntime.raiders.filter(r => !r.fadingOut).length;
        if (activeLeft === 0 && escortRuntime.batchIndex < totalBatches) {
            escortRuntime.statusNote = leftCount > 0
                ? "Wave cleared! Escort the caravan onward along the road, more raiders inbound."
                : `Caravan road clear! Escort safely to ${escortRuntime.destName}!`;
        } else {
            escortRuntime.statusNote = leftCount > 0
                ? `Raider defeated! ${leftCount} remaining. Tap any raider across the road to intercept.`
                : `All ${total} raiders defeated! Walk the caravan safely to ${escortRuntime.destName}!`;
        }
        if (typeof window.showToast === "function") {
            showToast(`Raider cleared (${defeatedCount}/${total})!`);
        }
        mq.stepIndex = 1;
        syncAllUi();
    }

    function openEscortEncounterDialogue(m, target) {
        const { dlgDialog } = ensureDialogs();
        if (!dlgDialog || !target?.enemy) return;
        const enemy = target.enemy;
        const playerPortrait = m.dialogue?.find(d => d.speaker === "You")?.portrait || "assets/images/monk_player_bust.jpg?v=1";
        dialogueState = {
            mission: m,
            phase: "escortIntercept",
            legCtx: getMissionLegContext(m, ensureState()),
            escortTarget: target,
            lines: [
                {
                    speaker: enemy.name,
                    role: enemy.title || "Road Raider",
                    portrait: enemy.portrait,
                    text: target.taunt
                },
                {
                    speaker: "You",
                    role: "Cultivator",
                    portrait: playerPortrait,
                    text: target.reply
                }
            ],
            lineIdx: 0
        };
        renderDialogueModal();
        if (!dlgDialog.open) dlgDialog.showModal();
    }

    function launchEscortRaiderBattle(m, target) {
        if (!m || !target?.enemy) return;
        const mq = ensureState();
        const legCtx = getMissionLegContext(m, mq);
        const battleLeg = {
            ...legCtx,
            pinName: `${m.caravanEscort.caravanName || "Supply Caravan"} : ${target.enemy.name}`,
            enemies: [target.enemy]
        };
        startMissionBattle(m, battleLeg, {
            escortEnemyId: target.id,
            escortEnemy: target.enemy,
            arenaClass: m.caravanEscort.arenaClass || "is-sabotage-quarry-arena"
        });
    }

    function scheduleEscortRaf() {
        if (!escortRuntime || !escortRuntime.active || escortRafId) return;
        escortRafId = requestAnimationFrame(escortRafLoop);
    }

    function escortRafLoop(now) {
        escortRafId = 0;
        if (!escortRuntime || !escortRuntime.active) return;

        const prevAt = lastEscortTickAt || now;
        lastEscortTickAt = now;
        const dt = Math.min(0.05, Math.max(0.001, (now - prevAt) / 1000));

        if (!document.hidden) {
            tickCaravanEscort(dt, now);
        }
        if (escortRuntime && escortRuntime.active) {
            escortRafId = requestAnimationFrame(escortRafLoop);
        }
    }

    function tickCaravanEscort(dt, nowMs) {
        if (!escortRuntime || !escortRuntime.active) return;
        const m = escortRuntime.mission;
        const mq = (typeof gameData !== "undefined" && gameData?.mainQuest) ? gameData.mainQuest : ensureState();
        if (!m || !m.caravanEscort || escortRuntime.missionId !== m.id || (mq.missionId && mq.missionId !== escortRuntime.missionId)) {
            stopCaravanEscort(true);
            return;
        }
        if (typeof gameData !== "undefined" && gameData?.paused) return;
        if (isAnyEscortBlockingModalOpen()) return;

        const cfg = m.caravanEscort;
        const totalRaiders = cfg.raiders?.length || 15;
        escortRuntime.totalRaiders = totalRaiders;
        escortRuntime.defeatedCount = escortRuntime.defeatedIds.length;
        escortRuntime.remainingCount = Math.max(0, totalRaiders - escortRuntime.defeatedCount);
        escortRuntime.elapsedSec += dt;

        // Advance Caravan steadily along overland road waypoints
        const journeyRate = Number.isFinite(cfg.journeyDurationSec) && cfg.journeyDurationSec > 20
            ? (1 / cfg.journeyDurationSec)
            : (1 / Math.max(102, totalRaiders * 3.8));
        if (escortRuntime.progress < 1) {
            escortRuntime.progress = Math.min(1, escortRuntime.progress + dt * journeyRate);
            const pt = sampleEscortWaypoints(escortRuntime.waypoints, escortRuntime.progress, escortRuntime.waypointMeta);
            escortRuntime.caravanX = pt.x;
            escortRuntime.caravanY = pt.y;
        }

        // Dynamic batch spawning: 5 raiders per wave across ANY total count (15, 23, 31, 39, 47, 55, 63, 71)
        const totalBatches = Math.ceil(totalRaiders / 5);
        let activeCount = 0;
        const raidersList = escortRuntime.raiders;
        for (let i = 0; i < raidersList.length; i++) {
            if (!raidersList[i].fadingOut) activeCount += 1;
        }
        if (escortRuntime.batchIndex < totalBatches) {
            const bi = escortRuntime.batchIndex;
            const waveInterval = Math.max(7.5, Math.min(18.0, 18.0 - (cfg.aggressiveTier || 0) * 1.3));
            const progGate = Math.min(0.92, (bi / Math.max(1, totalBatches)) * 0.85);
            const shouldSpawn = (bi === 0 && escortRuntime.elapsedSec >= 0.4)
                || (bi > 0 && (
                    escortRuntime.elapsedSec >= bi * waveInterval
                    || (activeCount <= 1 && escortRuntime.progress >= Math.max(0.08, progGate - 0.14))
                    || escortRuntime.progress >= progGate
                ));
            if (shouldSpawn) {
                const spawned = spawnEscortBatch(m, bi);
                if (spawned && typeof showToast === "function") {
                    if (bi === 0) {
                        showToast(`${spawned} raiders spotted! Bright crimson sprinters rush the caravan directly!`);
                    } else if (bi === totalBatches - 1) {
                        showToast(`Final wave (${bi + 1}/${totalBatches}) springing toward ${escortRuntime.destName}!`);
                    } else {
                        showToast(`Wave ${bi + 1}/${totalBatches}: ${spawned} raiders closing in along the road!`);
                    }
                }
            }
        }

        // Move raiders: aggressive chargers sprint straight to caravan, others use ambush/stop-and-go pacing
        const px = mq.playerX || escortRuntime.caravanX;
        const py = mq.playerY || escortRuntime.caravanY;
        for (let i = 0; i < raidersList.length; i++) {
            const r = raidersList[i];
            if (r.fadingOut) continue;
            r.attackCooldown = Math.max(0, r.attackCooldown - dt);
            const dx = escortRuntime.caravanX - r.x;
            const dy = escortRuntime.caravanY - r.y;
            const dist = Math.hypot(dx, dy);
            const distPlayer = Math.hypot(px - r.x, py - r.y);

            if (r.inAmbush) {
                if (dist <= (r.ambushTriggerDist || 8.5) || distPlayer <= 4.2) {
                    r.inAmbush = false;
                    r.isPaused = false;
                    r.phaseTimer = r.burstDuration || 2.4;
                } else {
                    continue;
                }
            }

            if (dist > 0.78) {
                if (!r.aggressive && dist > 1.45) {
                    r.phaseTimer -= dt;
                    if (r.phaseTimer <= 0) {
                        r.isPaused = !r.isPaused;
                        r.phaseTimer = r.isPaused ? (r.pauseDuration || 1.7) : (r.burstDuration || 2.5);
                    }
                } else {
                    r.isPaused = false;
                }
                if (!r.isPaused) {
                    const spd = r.moveSpeed || 0.46;
                    const step = Math.min(dist - 0.72, dt * spd);
                    r.x += (dx / dist) * step;
                    r.y += (dy / dist) * step;
                }
            } else if (r.attackCooldown <= 0) {
                r.isPaused = false;
                r.attackCooldown = 1.4;
                escortRuntime.caravanHp = Math.max(0, escortRuntime.caravanHp - r.caravanDmg);
                escortRuntime.lastHitAt = Date.now();
                escortRuntime.lastDmgAmount = r.caravanDmg;
                escortRuntime.statusNote = `${r.enemy.name} smashed the caravan (-${r.caravanDmg} HP)! Intercept fast!`;
                if (escortRuntime.caravanHp <= 0) {
                    failCaravanEscort(m, `${r.enemy.name} and the highway raiders smashed the Supply Caravan into splinters!`, r.enemy.portrait, r.enemy.name, 0);
                    return;
                }
            }
        }

        // Player walking strictly on foot (NO teleportation)
        let target = null;
        if (escortRuntime.walkTargetEnemyId) {
            for (let i = 0; i < raidersList.length; i++) {
                if (raidersList[i].id === escortRuntime.walkTargetEnemyId && !raidersList[i].fadingOut) {
                    target = raidersList[i];
                    break;
                }
            }
        }
        if (target) {
            const pdx = target.x - mq.playerX;
            const pdy = target.y - mq.playerY;
            const pdist = Math.hypot(pdx, pdy);
            if (pdist <= 0.65) {
                mq.playerX = target.x;
                mq.playerY = target.y;
                escortRuntime.walkTargetEnemyId = null;
                escortRuntime.walking = false;
                escortRuntime.statusNote = `Caught ${target.enemy.name}!`;
                window.UnifiedWorldMap?.syncPlayer?.();
                openEscortEncounterDialogue(m, target);
                return;
            }
            const pWalkSpd = Number.isFinite(cfg.playerWalkSpeed) ? cfg.playerWalkSpeed : Math.min(7.8, 4.8 + (cfg.aggressiveTier || 0) * 0.38);
            const walkStep = Math.min(pdist, dt * pWalkSpd);
            mq.playerX += (pdx / pdist) * walkStep;
            mq.playerY += (pdy / pdist) * walkStep;
            escortRuntime.walking = true;
        } else {
            escortRuntime.walkTargetEnemyId = null;
            const escortPosX = escortRuntime.caravanX - 0.65;
            const escortPosY = escortRuntime.caravanY - 0.35;
            const cdx = escortPosX - mq.playerX;
            const cdy = escortPosY - mq.playerY;
            const cdist = Math.hypot(cdx, cdy);
            if (cdist > 0.12) {
                const paceStep = Math.min(cdist, dt * 3.1);
                mq.playerX += (cdx / cdist) * paceStep;
                mq.playerY += (cdy / cdist) * paceStep;
                escortRuntime.walking = cdist > 0.35;
            } else {
                escortRuntime.walking = false;
            }
        }

        if (escortRuntime.progress >= 1 && escortRuntime.defeatedIds.length >= totalRaiders) {
            finishCaravanEscortVictory(m);
            return;
        }
        if (escortRuntime.progress >= 1 && escortRuntime.defeatedIds.length < totalRaiders) {
            escortRuntime.statusNote = `Reached ${escortRuntime.destName}! Defeat remaining ${totalRaiders - escortRuntime.defeatedIds.length} raiders!`;
        }

        window.UnifiedWorldMap?.syncPlayer?.();
    }

    function startCaravanEscort(m) {
        if (!m?.caravanEscort) return;
        const cfg = m.caravanEscort;
        const mq = ensureState();
        stopCaravanEscort(true);
        mq.stepIndex = 1;
        mq.travel = null;
        mq.playerProvinceId = null;
        mq.playerX = cfg.startX - 0.65;
        mq.playerY = cfg.startY - 0.35;
        mq.atQuestPin = true;

        const waypoints = Array.isArray(cfg.waypoints) && cfg.waypoints.length >= 2
            ? cfg.waypoints.map(p => ({ x: p.x, y: p.y }))
            : [{ x: cfg.startX, y: cfg.startY }, { x: cfg.destX, y: cfg.destY }];
        const totalRaiders = cfg.raiders?.length || 15;

        escortRuntime = {
            mission: m,
            missionId: m.id,
            active: true,
            caravanName: cfg.caravanName || "Supply Caravan",
            destName: cfg.destName || "Mortal Village Gate",
            startX: cfg.startX,
            startY: cfg.startY,
            destX: cfg.destX,
            destY: cfg.destY,
            waypoints,
            waypointMeta: prepareEscortWaypoints(waypoints),
            caravanX: cfg.startX,
            caravanY: cfg.startY,
            caravanHp: cfg.caravanHp || 1000,
            caravanMaxHp: cfg.caravanHp || 1000,
            progress: 0,
            elapsedSec: 0,
            batchIndex: 0,
            lastHitAt: 0,
            lastDmgAmount: 0,
            walkTargetEnemyId: null,
            walking: false,
            statusNote: "Escorting Supply Caravan! Click any raider across the road to intercept on foot.",
            raiders: [],
            defeatedIds: [],
            totalRaiders,
            defeatedCount: 0,
            remainingCount: totalRaiders
        };

        if (typeof window.setTab === "function") {
            window.setTab(null, "hunting");
        }
        const provOverlay = document.getElementById("provinceDetailOverlay");
        if (provOverlay) provOverlay.classList.add("hidden");
        const sectOverlay = document.getElementById("sectDetailOverlay");
        if (sectOverlay) sectOverlay.classList.add("hidden");
        if (typeof window.closeBossDossier === "function") window.closeBossDossier();
        if (typeof window.syncWorldMapOverlayFlag === "function") window.syncWorldMapOverlayFlag();
        if (typeof window.showToast === "function") {
            showToast(`${escortRuntime.caravanName} started (${totalRaiders} raiders)! Intercept fast sprinters rushing the wagon!`);
        }
        syncAllUi();
        window.UnifiedWorldMap?.flyToCoords?.(cfg.startX, cfg.startY, 1.0);
        lastEscortTickAt = performance.now();
        scheduleEscortRaf();
    }

    function targetEscortEnemy(enemyId) {
        if (!escortRuntime || !escortRuntime.active) return false;
        const target = escortRuntime.raiders.find(r => r.id === enemyId && !r.fadingOut);
        if (!target) return false;
        escortRuntime.walkTargetEnemyId = target.id;
        escortRuntime.walking = true;
        escortRuntime.statusNote = `Walking on foot to intercept ${target.enemy.name}...`;
        window.UnifiedWorldMap?.syncPlayer?.();
        return true;
    }

    function getCaravanEscortRef() {
        return (escortRuntime && escortRuntime.active) ? escortRuntime : null;
    }

    function isCaravanEscortActive() {
        return Boolean(escortRuntime && escortRuntime.active);
    }

    function isSiegeActive() {
        if (document.getElementById("mqSabotageDialog")?.open) return true;
        if (battleState?.sabotageSide) return true;
        const m = getCurrentMission();
        if (!m?.sabotageBase) return false;
        const mq = ensureState();
        if (mq.stepIndex !== 1) return false;
        const st = mq.sabotageState;
        if (st && st.missionId === m.id && Number.isFinite(st.hp) && st.hp <= 0) return false;
        return true;
    }

    function isSiegeOrCaravanActive() {
        return isCaravanEscortActive() || isSiegeActive();
    }

    function getCaravanEscortState() {
        if (!escortRuntime || !escortRuntime.active) return null;
        const m = getCurrentMission();
        const total = m?.caravanEscort?.raiders?.length || 15;
        return {
            ...escortRuntime,
            totalRaiders: total,
            defeatedCount: escortRuntime.defeatedIds.length,
            remainingCount: Math.max(0, total - escortRuntime.defeatedIds.length)
        };
    }

    function updateTracker() {
        const legacyTracker = document.getElementById("mqMapTracker");
        if (legacyTracker) legacyTracker.remove();
    }

    function syncAllUi() {
        updateTracker();
        if (typeof window.UnifiedWorldMap?.sync === "function") window.UnifiedWorldMap.sync();
        if (typeof window.renderProvincePins === "function") window.renderProvincePins();
        if (typeof window.renderActiveQuestsPanel === "function") window.renderActiveQuestsPanel();
        if (typeof window.refreshProvinceQuestBanner === "function") window.refreshProvinceQuestBanner();
        if (typeof window.updateUI === "function") window.updateUI();
    }

    window.MAIN_QUEST = {
        get missions() { return getMissions(); },
        ensureState,
        isMortalVillageRevealed,
        isMissionCompleted,
        isPatriarchQuestReady,
        onPatriarchDefeated,
        isPlayerAtProvince,
        getMissionTitle,
        getCurrentMission,
        getActivePinTarget,
        getVillageQuestTarget,
        getActiveInfiltratorForProvince,
        getActiveInfiltratorsForProvince,
        getActiveKidnappedForProvince,
        startInfiltratorBattle,
        openDialogueForVillage,
        getPlayerCoordsOverride,
        getCaravanEscortRef,
        getCaravanEscortState,
        isCaravanEscortActive,
        isSiegeActive,
        isSiegeOrCaravanActive,
        targetEscortEnemy,
        advanceQuestTravel,
        handlePinClick: openActiveQuestInteraction,
        openOverview: openQuestOverviewModal,
        updateTracker,
        onArriveAtLocation,
        selectCrisisNode,
        getActiveQuestTimer,
        inspectDecoy,
        triggerPatriarchEscape,
        inspectPatriarchPin,
        isPatriarchHuntActive,
        getPatriarchHuntState,
        hasPatriarchEscapedThisAttempt,
        resetPatriarchEscape,
        previewActBanner: showActBanner,
        startWandererBattle: (enemy, pinName, hooks) => {
            if (!enemy) return false;
            const fakeMission = {
                num: 0,
                title: pinName || enemy.name,
                pinName: pinName || enemy.name,
                enemies: [enemy]
            };
            startMissionBattle(fakeMission, null, {
                wandererEnemy: enemy,
                wandererCtx: hooks || {}
            });
            return true;
        },
        sync: syncAllUi
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(updateTracker, 60));
    } else {
        setTimeout(updateTracker, 60);
    }
})();
