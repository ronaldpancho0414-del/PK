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
    const TOTAL_ACT1_MISSIONS = 375;

    let battleState = null;
    let battleTimer = null;
    let battleSpeed = 1;
    let animTimeouts = new Map();
    let dialogueState = null;
    let activeSubpanel = null;
    let pendingAutoOpenAfterTravel = false;
    let pendingPatriarchDoneCallback = null;
    let overviewSelectedTier = null;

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
            const byId = missions.findIndex(item => item.id === mq.missionId);
            if (byId >= 0) {
                mq.missionIndex = byId;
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
        // Migrate old 38-quest Act I completion saves cleanly into Tier 5 (Q361) unless Tier 5 was completed
        if (mq.actOneComplete && !mq.actFiveComplete && mq.missionIndex <= 70 && total >= 360) {
            mq.missionIndex = 360;
            mq.missionId = missions[360]?.id || "t5-q361";
            mq.stepIndex = 0;
            mq.chainIndex = 0;
            mq.clearedNodeIds = [];
            mq.activeNodeId = null;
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
        const ashenGateIdx = Math.max(57, missions.findIndex(item => item.revealsAshenDao));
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
        return mq;
    }

    function isMortalVillageRevealed() {
        const mq = ensureState();
        return Boolean(mq.mortalVillageRevealed);
    }

    function isMissionCompleted(num) {
        const mq = ensureState();
        return Boolean(mq.actFiveComplete || mq.missionIndex >= num);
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
        const loc = window.UnifiedWorldMap?.getLocationById?.(provId)
            || (Array.isArray(window.PROVINCE_META) ? window.PROVINCE_META.find(p => p.id === provId) : null);
        if (loc && Number.isFinite(mq.playerX) && Number.isFinite(mq.playerY)
            && (mq.playerProvinceId === provId || mq.atQuestPin)) {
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
        if (type === "delivery") return "Delivery";
        if (type === "rescue") return "Rescue";
        if (type === "hunt") return "Beast Hunt";
        if (type === "conquest") return "Conquest";
        return "Story";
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
            statusText = `Speak with ${pinInfo.npc} at ${pinInfo.pinName}${stepTag}`;
            actionLabel = (pinInfo.enemies && pinInfo.enemies.length > 0)
                ? (m.type === "hunt" ? "Speak & Hunt" : (m.type === "rescue" ? "Aid & Rescue" : "Speak & Fight"))
                : "Speak";
        } else if (mq.stepIndex === 2) {
            statusText = `Speak with ${pinInfo.npc} to continue${stepTag}`;
            actionLabel = "Continue Story";
        } else if (mq.stepIndex === 3) {
            statusText = `Hand over to ${pinInfo.npc} at ${pinInfo.pinName}`;
            actionLabel = m.type === "rescue" ? "Complete Rescue" : "Complete Delivery";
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
            decoys: (mq.stepIndex === 0 && Array.isArray(m.decoys)) ? m.decoys : []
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

    function inspectDecoy(decoy) {
        if (!decoy) return;
        const dlgDialog = document.getElementById("mqDialogueDialog");
        if (!dlgDialog) return;
        const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        dlgDialog.innerHTML = `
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
                    const onMapTab = typeof activeTabId !== "undefined" ? activeTabId === "hunting" : true;
                    if (onMapTab) {
                        setTimeout(() => openActiveQuestInteraction(), 120);
                    }
                });
                return;
            }
            applyPinArrival(mq);
            if (typeof window.playUiSfx === "function") window.playUiSfx("travelArrive");
            if (typeof showToast === "function") showToast(`Teleported to ${info.pinName}.`);
            syncAllUi();
            openActiveQuestInteraction();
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

            const onMapTab = typeof activeTabId !== "undefined" ? activeTabId === "hunting" : true;
            if (pendingAutoOpenAfterTravel && onMapTab) {
                pendingAutoOpenAfterTravel = false;
                setTimeout(() => openActiveQuestInteraction(), 120);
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
        if (Number.isFinite(mq.playerX) && Number.isFinite(mq.playerY)) {
            const curId = (typeof gameData !== "undefined" && gameData)
                ? (gameData.currentProvinceId || gameData.currentCity || "mortal-village")
                : null;
            // Do not let stale quest coordinates snap the avatar back to an old village/province
            // after normal travel moved gameData.currentProvinceId elsewhere.
            if (curId && mq.playerProvinceId && mq.playerProvinceId !== curId) {
                return null;
            }
            if (curId && !mq.playerProvinceId && !mq.atQuestPin) {
                return null;
            }
            if (curId && mq.playerProvinceId === curId && (curId !== "mortal-village" || mq.mortalVillageRevealed)) {
                const loc = window.UnifiedWorldMap?.getLocationById?.(curId);
                if (loc && Math.hypot(mq.playerX - loc.x, mq.playerY - loc.y) > 1.5 && !mq.atQuestPin) {
                    mq.playerX = loc.x;
                    mq.playerY = loc.y;
                }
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
        return { dlgDialog, btlDialog, logDialog };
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
            ? "Northern Mortal Realm Complete: Ashen Dao Patriarch vanquished & unlocked as a Permanent World Boss. Tier 6 (Southern Continent Extra Saga) arrives next!"
            : (mq.ashenDaoLearned
                ? "Tiers 1 to 5 Campaign (375 Quests): Unify the Four Guardian Beast Seals across 5 realms and defeat the Ashen Dao Patriarch in Tier 5!"
                : "Current Goal: Follow Elder Zhou's guidance, defend the West Hearthlands, and trace the source of the ash storms.");

        const tierPillsHtml = [1, 2, 3, 4, 5].map((t) => {
            const meta = tierMeta[t] || {};
            const tierMissions = missions.filter(m => (m.tier || 1) === t);
            const firstIdx = tierMissions.length ? (tierMissions[0].num - 1) : 0;
            const lastIdx = tierMissions.length ? (tierMissions[tierMissions.length - 1].num - 1) : 0;
            const isDone = mq.actFiveComplete || (tierMissions.length && mq.missionIndex > lastIdx);
            const isCurr = !mq.actFiveComplete && tierMissions.length && mq.missionIndex >= firstIdx && mq.missionIndex <= lastIdx;
            const statusCls = isDone ? "is-done" : (isCurr ? "is-active" : "is-locked");
            const selCls = activeTier === t ? " is-selected" : "";
            return `<button type="button" class="mq-act-pill ${statusCls}${selCls}" data-tier-tab="${t}"><strong>Tier ${t} · Act ${toRoman(t)}</strong><span>${tierMissions.length} Quests</span></button>`;
        }).join("") + `<div class="mq-act-pill is-locked is-future"><strong>Tier 6 · Extra</strong><span>Southern Saga (Coming Later)</span></div>`;

        const visibleMissions = missions.filter(m => (m.tier || 1) === activeTier);
        let prevArc = null;
        const rowsHtml = visibleMissions.map((m) => {
            const idx = m.num - 1;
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

        let nextBtnLabel = "Continue";
        if (isLastLine) {
            if (isBossFinaleOpening) {
                if (bossAlreadyBeaten) nextBtnLabel = "Hear Patriarch Confession";
                else nextBtnLabel = bossReqsMet ? "Challenge Ashen Dao Patriarch" : "Inspect Patriarch Requirements";
            } else if (phase === "opening") {
                if (hasBattle) {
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

        const isFinalRewardMoment = isLastLine && !isBossFinaleOpening && !hasMoreChainStages && !hasMoreNodes && (
            (phase === "delivery")
            || (phase === "post" && !isClassicSecondLeg)
            || (phase === "opening" && !hasBattle && !isClassicSecondLeg && !(activePost && activePost.length))
        );
        const hasAnyRewards = Boolean((m.rewards?.stones || 0) > 0 || (m.rewards?.qi || 0) > 0 || (m.rewards?.daoEssence || 0) > 0);
        const rewardParts = [];
        if ((m.rewards?.stones || 0) > 0) rewardParts.push(`+${fmtNum(m.rewards.stones)} Spirit Stones`);
        if ((m.rewards?.qi || 0) > 0) rewardParts.push(`+${fmtNum(m.rewards.qi)} Qi`);
        if ((m.rewards?.daoEssence || 0) > 0) rewardParts.push(`+${m.rewards.daoEssence} Dao Essence`);

        const rewardLine = (isFinalRewardMoment && hasAnyRewards)
            ? `<div class="mq-dialogue-rewards">Rewards: ${rewardParts.join(", ")}</div>`
            : "";

        let recLine = "";
        if (isBossFinaleOpening && isLastLine) {
            recLine = bossAlreadyBeaten
                ? `<div class="mq-dialogue-rec">Patriarch defeated! Proceed to hear his final confession and World Boss notice.</div>`
                : `<div class="mq-dialogue-rec">Requires Forbidden Rebirth, Immortal Realm, Half-Maxed Foundation Vessel & Q374 Cleared.</div>`;
        } else if (phase === "opening" && isLastLine && hasBattle) {
            recLine = `<div class="mq-dialogue-rec">Recommended: ${fmtNum(legCtx?.recStr || m.recStr)} STR, ${fmtNum(legCtx?.recHp || m.recHp)} HP (${activeEnemies.length} enemies)</div>`;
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
        const medallionRimStyle = (line.speaker !== "You" && PROVINCE_MEDALLION_RIMS[speakerLocId])
            ? ` style="border-color: ${PROVINCE_MEDALLION_RIMS[speakerLocId]};"`
            : "";

        const tierLabel = `Tier ${m.tier || 1} (Act ${toRoman(m.tier || 1)})`;
        const noticeClass = line.isNotice ? " is-notice" : "";

        dlgDialog.innerHTML = `
            <div class="mq-vn-shell">
                <div class="mq-vn-topbar">
                    <span>${tierLabel} : ${esc(m.title)}</span>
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
                        </div>
                        <p class="mq-vn-line${noticeClass}">${esc(line.text)}</p>
                        ${recLine}
                        ${rewardLine}
                        <div class="mq-vn-actions">
                            <div class="mq-vn-btn-group">
                                <button type="button" id="mqDlgNextBtn" class="w3-button mq-btn-primary">${esc(nextBtnLabel)}</button>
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
            dialogueState = null;
            dlgDialog.close();

            const mq = ensureState();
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
                if (isClassicSecondLeg) {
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

        const missions = getMissions();
        mq.missionIndex = Math.min(missions.length, mq.missionIndex + 1);
        mq.stepIndex = 0;
        mq.chainIndex = 0;
        mq.clearedNodeIds = [];
        mq.activeNodeId = null;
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
            window.addStoryEntry(`Quest #${m.num} Complete: ${m.title} (+${fmtNum(m.rewards.stones)} SS, +${fmtNum(m.rewards.qi)} Qi${favorNote}).`);
        }
        if (typeof showToast === "function" && !m.revealsMortalVillage && !m.revealsAshenDao) {
            const nextM = getCurrentMission();
            showToast(nextM
                ? `Quest #${m.num} Done!${favorNote} Next: ${nextM.title}`
                : `Tier 5 Saga Complete! Ashen Dao Patriarch unlocked as Permanent World Boss!`);
        }

        // Slow, dignified Genshin-style Act / Tier / Arc title banners
        const nextMissionAfter = mq.actFiveComplete ? null : missions[mq.missionIndex];
        const tierMeta = window.MQ_TIER_META || {};
        const doneCb = pendingPatriarchDoneCallback;
        pendingPatriarchDoneCallback = null;

        if (mq.actFiveComplete) {
            showActBanner({
                eyebrow: "ACT V COMPLETED : TIER 5 FINALE",
                title: "Ashen Dao Patriarch Vanquished",
                subtitle: "Permanent World Boss Unlocked · Tier 6 Coming Later",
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
                    eyebrow: `ACT ${toRoman(nextMissionAfter.tier)} · TIER ${nextMissionAfter.tier}`,
                    title: nextTierTitle,
                    subtitle: "Started",
                    variant: nextMissionAfter.tier === 2 ? "act2" : "start"
                })
            });
        } else if (m.num === 1) {
            showActBanner({
                eyebrow: "ACT I · ARC I",
                title: "Lantern in the Mist",
                subtitle: "Started",
                variant: "start"
            });
        } else if (nextMissionAfter && nextMissionAfter.arc && nextMissionAfter.arc !== m.arc) {
            showActBanner({
                eyebrow: `ACT ${toRoman(nextMissionAfter.tier || 1)} · ARC ${toRoman(nextMissionAfter.arc)}`,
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
        9: "Jadewood Shadows",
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
            <div class="boss-battle-shell">
                <div class="boss-battle-topbar">
                    <span id="mqBattleStageTitle" class="boss-battle-stage-title">${esc(m.pinName)} : Wave 1/${m.enemies.length}</span>
                    <span id="mqBattleTurnBadge" class="boss-battle-turn-badge">Turn 1</span>
                </div>
                <div id="mqBattleArena" class="boss-battle-arena">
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
        cleanupBattleLoop();
        const btlDialog = document.getElementById("mqBattleDialog");
        if (btlDialog?.open) btlDialog.close();
        const mq = ensureState();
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
        cleanupBattleLoop();
        const btlDialog = document.getElementById("mqBattleDialog");
        if (btlDialog?.open) btlDialog.close();
        const mq = ensureState();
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

    function startMissionBattle(m, legCtxOpt) {
        const mq = ensureState();
        const legCtx = legCtxOpt || getMissionLegContext(m, mq);
        const enemies = (legCtx && Array.isArray(legCtx.enemies) && legCtx.enemies.length)
            ? legCtx.enemies
            : (m?.enemies || []);
        if (!enemies.length) return;
        mq.stepIndex = 1;
        const attrs = typeof window.getAttributes === "function" ? window.getAttributes() : { maxHealth: 300, strength: 10, dodge: 0.02 };
        const playerMaxHp = Math.max(100, Math.round(attrs.maxHealth || 300));
        const realmName = (Array.isArray(window.cultivationRealms) && window.cultivationRealms[gameData?.realmIndex || 0]?.name) || "Qi Gathering";

        battleState = {
            mission: m,
            legCtx,
            enemies,
            waveIdx: 0,
            turn: 1,
            actor: "player",
            finished: false,
            playerHp: playerMaxHp,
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
        btlDialog.innerHTML = buildBattleMarkup({ ...m, pinName: legCtx?.pinName || m.pinName, enemies });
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
                cleanupBattleLoop();
                const s = ensureState();
                s.stepIndex = 0;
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
        openDialogueForVillage,
        getPlayerCoordsOverride,
        advanceQuestTravel,
        handlePinClick: openActiveQuestInteraction,
        openOverview: openQuestOverviewModal,
        updateTracker,
        onArriveAtLocation,
        selectCrisisNode,
        getActiveQuestTimer,
        inspectDecoy,
        previewActBanner: showActBanner,
        sync: syncAllUi
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(updateTracker, 60));
    } else {
        setTimeout(updateTracker, 60);
    }
})();
