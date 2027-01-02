/* Unified HD parchment Xianxia World Map engine.
   Driven by assets/maps/world-map-data.json so cities, sects, rivers,
   roads, territories, and fog-locked regions can be expanded easily.
   Smooth hand-only pointer panning with inertia, pinch/wheel zoom,
   and crisp screen-space projected pins & labels at every zoom level. */
(function () {
    "use strict";

    const DATA_URL = "assets/maps/world-map-data.json?v=10";
    const FALLBACK_DATA = {
        version: 10,
        title: "Mortal & Beyond-Ashen Atlas",
        image: "assets/maps/world-map-full-v8.jpg?v=1",
        southImage: "",
        width: 2200,
        height: 2641,
        defaultZoom: 0.72,
        minZoom: 0.28,
        maxZoom: 3.4,
        defaultCenter: { x: 16.5, y: 22.0 },
        regions: [],
        waterLabels: [],
        locations: [
            { id: "mortal-village", type: "province", name: "Mortal Village", x: 16.5, y: 22.0, core: true, accent: "#74d69c" },
            { id: "jadewood-forest", type: "province", name: "Jadewood Forest", x: 37.5, y: 9.8, core: true, accent: "#6ec982" },
            { id: "frostpeak", type: "province", name: "Frostpeak Outpost", x: 76.0, y: 5.9, core: false, accent: "#a6d8eb" },
            { id: "emberlands", type: "province", name: "Emberlands", x: 22.0, y: 34.4, core: false, accent: "#e5894f" },
            { id: "azure-river-city", type: "province", name: "Azure River City", x: 79.5, y: 22.5, core: true, accent: "#6ab5cf" },
            { id: "cloudveil-summit", type: "province", name: "Cloudveil Summit", x: 54.0, y: 24.0, core: true, accent: "#cfd6c4" },
            { id: "heavenly-capital", type: "province", name: "Heavenly Capital", x: 84.5, y: 34.1, core: true, accent: "#e5c56b" },
            { id: "emerald-bamboo", type: "sect", name: "Emerald Bamboo", x: 49.0, y: 14.6, alignment: "Righteous", territoryRadius: 5.2, revealProvinceId: "jadewood-forest", revealProvinceName: "Jadewood Forest", accent: "#5cb874" },
            { id: "lotus-pavilion", type: "sect", name: "Lotus Pavilion", x: 40.0, y: 19.0, alignment: "Righteous", territoryRadius: 4.8, revealProvinceId: "jadewood-forest", revealProvinceName: "Jadewood Forest", accent: "#d97aa0" },
            { id: "lunar-shadow", type: "sect", name: "Lunar Shadow", x: 62.0, y: 11.8, alignment: "Neutral", territoryRadius: 5.0, revealProvinceId: "frostpeak", revealProvinceName: "Frostpeak Outpost", accent: "#8c74c9" },
            { id: "radiant-sun", type: "sect", name: "Radiant Sun", x: 72.0, y: 13.1, alignment: "Righteous", territoryRadius: 5.0, revealProvinceId: "frostpeak", revealProvinceName: "Frostpeak Outpost", accent: "#e0b341" },
            { id: "iron-gate-sect", type: "sect", name: "Iron Gate Sect", x: 35.5, y: 27.3, alignment: "Neutral", territoryRadius: 4.8, revealProvinceId: "emberlands", revealProvinceName: "Emberlands", accent: "#8f989e" },
            { "id": "wudang-sect", "type": "sect", "name": "Wudang Sect", "x": 48.0, "y": 29.7, "alignment": "Righteous", "territoryRadius": 4.8, "revealProvinceId": "cloudveil-summit", "revealProvinceName": "Cloudveil Summit", "accent": "#56a89c" },
            { id: "mount-hua-sect", type: "sect", name: "Mount Hua Sect", x: 65.5, y: 22.3, alignment: "Righteous", territoryRadius: 5.0, revealProvinceId: "azure-river-city", revealProvinceName: "Azure River City", accent: "#aebc9a" },
            { id: "heavenly-demonic-cult", type: "sect", name: "Heavenly Demonic Cult", x: 61.5, y: 30.8, alignment: "Demonic", territoryRadius: 5.4, revealProvinceId: "cloudveil-summit", revealProvinceName: "Cloudveil Summit", accent: "#c4514e" },
            { id: "jiuwei-fox-lair", type: "boss", bossId: "jiuwei-fox", name: "Jiuwei Fox", x: 13.0, y: 19.0, alwaysVisible: true, accent: "#e8cf96" },
            { id: "orochi-lair", type: "boss", bossId: "orochi", name: "Shell Hoarder Orochi", x: 92.5, y: 21.5, alwaysVisible: true, accent: "#4ca8a0" },
            { id: "demonic-lion-north", type: "boss", bossId: "demonic-lion-north", name: "Bloodfang Dread Lion", x: 68.5, y: 31.5, alwaysVisible: true, accent: "#c93f3f" },
            { id: "ashen-sanctum", type: "sanctum", name: "Ashen Dao Sanctum", x: 64.5, y: 41.5, contentLockedBy: "breakseal", accent: "#c9a255" },
            { id: "crimson-spires", type: "province", name: "Crimson Spires", x: 47.5, y: 58.0, core: false, continent: "south", contentLockedBy: "breakseal", accent: "#b85c75" },
            { id: "ironcrag", type: "province", name: "Ironcrag", x: 19.0, y: 62.5, core: false, continent: "south", contentLockedBy: "breakseal", accent: "#9ec7de" },
            { id: "chasm-bridge", type: "province", name: "Chasm Bridge", x: 63.5, y: 69.5, core: false, continent: "south", contentLockedBy: "breakseal", accent: "#c9975b" },
            { id: "viema", type: "province", name: "Viema", x: 46.0, y: 77.5, core: false, continent: "south", contentLockedBy: "breakseal", accent: "#d9a966" },
            { id: "sunvale", type: "province", name: "Sunvale", x: 57.5, y: 86.5, core: false, continent: "south", contentLockedBy: "breakseal", accent: "#85bf62" },
            { id: "khairia", type: "province", name: "Khairia", x: 76.0, y: 81.5, core: false, continent: "south", contentLockedBy: "breakseal", accent: "#c7b17b" },
            { id: "sea-rings", type: "province", name: "Sea Rings", x: 85.5, y: 89.5, core: false, continent: "south", contentLockedBy: "breakseal", accent: "#43c4c4" },
            { id: "malacor-lair", type: "boss", bossId: "malacor", name: "Malacor", x: 39.5, y: 61.5, continent: "south", contentLockedBy: "breakseal", accent: "#a86ba6" },
            { id: "sun-wisp-lair", type: "boss", bossId: "sun-wisp", name: "Sun Wisp Hollow", x: 69.5, y: 78.5, continent: "south", contentLockedBy: "breakseal", accent: "#f0c14b" },
            { id: "manta-ray-lair", type: "boss", bossId: "manta-ray", name: "Star-Map Manta Ray", x: 92.5, y: 85.0, continent: "south", contentLockedBy: "breakseal", accent: "#5bbdd4" },
            { id: "demonic-lion-south", type: "boss", bossId: "demonic-lion-south", name: "Ashen-Blood Lion", x: 72.5, y: 60.5, continent: "south", contentLockedBy: "breakseal", accent: "#b83b3b" },
            { id: "ashen-sect", type: "sect", name: "Ashen Sect", x: 77.0, y: 56.5, alignment: "Demonic", continent: "south", contentLockedBy: "breakseal", territoryRadius: 5.4, revealProvinceId: "ironcrag", revealProvinceName: "Ironcrag", accent: "#c94c38" },
            { id: "xiaoyao-sect", type: "sect", name: "Xiaoyao Sect", x: 82.5, y: 73.5, alignment: "Neutral", continent: "south", contentLockedBy: "breakseal", territoryRadius: 5.6, revealProvinceId: "chasm-bridge", revealProvinceName: "Chasm Bridge", accent: "#4ebfb6" }
        ],
        fogZones: [
            { id: "ashen-dao-fog", lockType: "breakseal", label: "???", hint: "Complete Breakseal Rebirth or defeat Ashen Dao", x: 64.5, y: 41.5, rx: 14.5, ry: 6.2 },
            { id: "southern-continent-fog", lockType: "breakseal", label: "???", hint: "Complete Breakseal Rebirth or defeat Ashen Dao", x: 50.0, y: 74.5, labelX: 50.0, labelY: 62.5, rx: 52.0, ry: 24.5 }
        ]
    };

    const LAYERS_STORAGE_KEY = "cultivation_atlas_layers_v3";
    const DEFAULT_LAYERS = {
        placeNames: true,
        regionNames: true,
        waterLabels: true,
        reqPanels: true,
        lockZoom: false
    };

    let mapData = FALLBACK_DATA;
    let layers = loadLayers();
    let initialized = false;
    let selectedLocId = null;
    let drawerOpen = false;
    let activeDrawerTab = "layers";

    // Camera state (world coords at viewport center + zoom scale)
    let camZoom = 0.9;
    let camX = 0; // world px centered in viewport
    let camY = 0;
    let targetCam = null; // { x, y, zoom } for smooth fly-to animations
    let velX = 0;
    let velY = 0;
    let rafId = 0;
    let lastFrameTime = 0;
    let lastTapTime = 0;
    let lastTapPos = { x: 0, y: 0 };

    // Active pointers for unified touch + mouse drag/pinch
    const activePointers = new Map();
    let isDragging = false;
    let dragMoved = false;
    let dragStart = { x: 0, y: 0, camX: 0, camY: 0 };
    let lastPointer = { x: 0, y: 0, t: 0 };
    let lastPointerActivityAt = 0;
    let pinchState = null;
    let lastTimerBadgeHtml = "";

    // DOM references
    let viewportEl = null;
    let stageEl = null;
    let bgImgEl = null;
    let southImgEl = null;
    let fogLayerEl = null;
    let overlayEl = null;
    let screenWorldEl = null;
    let playerMarkerEl = null;
    let barEl = null;
    let barNameEl = null;
    let barSubEl = null;
    let barBtnEl = null;
    let barTimerEl = null;
    let drawerEl = null;
    let drawerBodyEl = null;
    let zoomBadgeEl = null;
    let cachedViewW = 800;
    let cachedViewH = 500;
    let lastStageW = 0;
    let lastStageH = 0;
    let lastProjectedZoom = -1;
    let markersDirty = true;
    let lastZoomBadgeText = "";
    let lastPlayerNameText = "";
    let lastPlayerTraveling = null;
    let lastPlayerTransform = "";
    let lastPlayerTp = null;
    let lastPlayerTpArr = null;
    let lastPlayerTpText = "";
    let lastPlayerCross = null;
    let lastPlayerFlightText = "";
    let playerNameEl = null;
    let playerTpPillEl = null;
    let playerFlightEl = null;

    // Cached projected DOM nodes
    const pinNodes = new Map();
    const locFogNodes = new Map();
    const fogStateCache = new Map();
    const sortedLocFogEntries = [];
    const placedFogRects = [];
    const regionNodes = [];
    const waterNodes = [];
    const fogNodes = [];
    let missionPinEl = null;
    let missionLabelEl = null;
    let questTrailSvgEl = null;
    let questTrailLineEl = null;
    let questTrailPolyEl = null;
    let lastTrailW = "";
    let lastTrailH = "";
    let lastTrailVis = "";
    let lastTrailPolyKey = "";
    let lastTrailPolyDisplay = "";
    let lastTrailLineDisplay = "";
    let lastTrailLineStroke = "";
    let lastTrailLineCoords = "";

    // Cached Caravan Escort HUD + Marker DOM refs & diff keys
    let escHudRefs = null;
    let escDestEl = null;
    let escDestLabelEl = null;
    let escCaravanEl = null;
    let escCaravanFillEl = null;
    let escEnemyLayerEl = null;
    let interceptBeamEl = null;
    const raiderDomMap = new Map();
    let escLastActive = null;
    let escLastCounts = "";
    let escLastHpTxt = "";
    let escLastRoadTxt = "";
    let escLastHpPct = -1;
    let escLastRoadPct = -1;
    let escLastHpCls = "";
    let escLastNote = "";
    let escLastDestTransform = "";
    let escLastDestName = "";
    let escLastCaravanTransform = "";
    let escLastCaravanDmg = null;
    let lastInterceptVis = "";
    let lastInterceptLen = -1;
    let lastInterceptTransform = "";

    function loadLayers() {
        try {
            const raw = localStorage.getItem(LAYERS_STORAGE_KEY);
            if (!raw) return { ...DEFAULT_LAYERS };
            const parsed = JSON.parse(raw);
            return {
                placeNames: parsed?.placeNames !== undefined ? Boolean(parsed.placeNames) : true,
                regionNames: parsed?.regionNames !== undefined ? Boolean(parsed.regionNames) : true,
                waterLabels: parsed?.waterLabels !== undefined ? Boolean(parsed.waterLabels) : true,
                reqPanels: parsed?.reqPanels !== undefined ? Boolean(parsed.reqPanels) : true,
                lockZoom: Boolean(parsed?.lockZoom)
            };
        } catch {
            return { ...DEFAULT_LAYERS };
        }
    }

    function saveLayers() {
        try {
            localStorage.setItem(LAYERS_STORAGE_KEY, JSON.stringify(layers));
        } catch { /* ignore storage quota */ }
    }

    function isBreaksealDone() {
        return typeof window.isBreaksealUnlocked === "function" && window.isBreaksealUnlocked();
    }

    function isAshenBossDefeated() {
        return typeof window.gameData !== "undefined" && window.gameData?.bossDefeated === true;
    }

    function isSanctumRevealed() {
        return isBreaksealDone() || isAshenBossDefeated();
    }

    function isSanctumCaveDestroyed() {
        if (isAshenBossDefeated()) return true;
        if (typeof window.gameData !== "undefined" && window.gameData?.mainQuest?.actFiveComplete === true) return true;
        if (typeof window.MAIN_QUEST?.isMissionCompleted === "function" && window.MAIN_QUEST.isMissionCompleted(374)) return true;
        return false;
    }

    function getProvMeta(id) {
        return Array.isArray(window.PROVINCE_META)
            ? window.PROVINCE_META.find(p => p.id === id) || null
            : null;
    }

    function getConciseProvReqText(id, isFull) {
        const meta = getProvMeta(id);
        if (typeof window.getProvinceRequirements === "function" && meta) {
            const unmet = window.getProvinceRequirements(meta).filter(r => !r.met).map(r => r.label);
            if (unmet.length) {
                if (isFull) return unmet.join(" · ");
                return unmet.length === 1 ? unmet[0] : `${unmet.length} reqs · tap to view`;
            }
        }
        return isFull ? "Unlock requirements pending" : "Tap for reqs";
    }

    function getLocationFogState(loc) {
        if (!loc) return { hiddenFromContinent: false, fogged: false, title: "???", hint: "", fullHint: "" };
        if (loc.continent === "south" && !isSanctumRevealed()) {
            return { hiddenFromContinent: true, fogged: true, title: "???", hint: "", fullHint: "Complete Breakseal Rebirth or defeat Ashen Dao" };
        }
        if (loc.type === "sanctum") {
            const unlocked = isSanctumRevealed();
            return {
                hiddenFromContinent: false,
                fogged: !unlocked,
                managedByZone: true,
                title: "???",
                hint: "Complete Breakseal Rebirth or defeat Ashen Dao",
                fullHint: "Complete Breakseal Rebirth or defeat Ashen Dao"
            };
        }
        if (loc.type === "boss") {
            if (loc.alwaysVisible) {
                return { hiddenFromContinent: false, fogged: false, noFogOverlay: true, title: loc.name, hint: "", fullHint: "" };
            }
            const visible = loc.continent === "south" ? isSanctumRevealed() : true;
            return { hiddenFromContinent: !visible, fogged: !visible, noFogOverlay: true, title: loc.name, hint: "", fullHint: "" };
        }
        if (loc.type === "province") {
            if (loc.id === "mortal-village" && typeof window.MAIN_QUEST?.isMortalVillageRevealed === "function" && !window.MAIN_QUEST.isMortalVillageRevealed()) {
                return {
                    hiddenFromContinent: false,
                    fogged: true,
                    title: "???",
                    hint: "Meet Elder Zhou",
                    fullHint: "Tap the glowing Mission Pin on Pilgrim Road to meet Elder Zhou and uncover Mortal Village."
                };
            }
            if (isProvUnlocked(loc.id)) {
                return { hiddenFromContinent: false, fogged: false, title: loc.name, hint: "", fullHint: "" };
            }
            const shortReq = getConciseProvReqText(loc.id, false);
            const fullReq = getConciseProvReqText(loc.id, true);
            return { hiddenFromContinent: false, fogged: true, title: "???", hint: shortReq, fullHint: fullReq };
        }
        if (loc.type === "sect") {
            const revealed = typeof window.isSectRevealed === "function" ? window.isSectRevealed(loc.id) : true;
            if (revealed) {
                return { hiddenFromContinent: false, fogged: false, title: loc.name, hint: "", fullHint: "" };
            }
            const pName = loc.revealProvinceName || getProvMeta(loc.revealProvinceId)?.name || "nearby province";
            const fullText = (typeof window.getSectRevealReqText === "function" && window.getSectRevealReqText(loc.id))
                || `Unlock ${pName} to reveal`;
            return { hiddenFromContinent: false, fogged: true, title: "???", hint: `Unlock ${pName}`, fullHint: fullText };
        }
        return { hiddenFromContinent: false, fogged: false, title: loc.name, hint: "", fullHint: "" };
    }

    function isLocationRevealed(loc) {
        const st = getLocationFogState(loc);
        return !st.hiddenFromContinent && !st.fogged;
    }

    function getLocationById(id) {
        return (mapData.locations || []).find(l => l.id === id) || null;
    }

    function getWorldPx(loc) {
        return {
            x: (loc.x / 100) * mapData.width,
            y: (loc.y / 100) * mapData.height
        };
    }

    function refreshViewportSize() {
        if (!viewportEl) return { w: 800, h: 500 };
        const w = viewportEl.clientWidth;
        const h = viewportEl.clientHeight;
        if (w > 4 && h > 4) {
            cachedViewW = w;
            cachedViewH = h;
        }
        return { w: cachedViewW, h: cachedViewH };
    }

    function getViewportSize() {
        if (cachedViewW > 4 && cachedViewH > 4) return { w: cachedViewW, h: cachedViewH };
        return refreshViewportSize();
    }

    function getUiScale() {
        if (!viewportEl) return 1;
        const rect = viewportEl.getBoundingClientRect();
        const cw = viewportEl.clientWidth;
        if (cw > 4 && rect.width > 4) return rect.width / cw;
        return 1;
    }

    function clientToViewport(clientX, clientY) {
        if (!viewportEl) return { x: clientX, y: clientY };
        const rect = viewportEl.getBoundingClientRect();
        const sx = rect.width > 4 ? viewportEl.clientWidth / rect.width : 1;
        const sy = rect.height > 4 ? viewportEl.clientHeight / rect.height : 1;
        return {
            x: (clientX - rect.left) * sx,
            y: (clientY - rect.top) * sy
        };
    }

    function getMinZoom() {
        const { w, h } = getViewportSize();
        return Math.max(w / mapData.width, h / mapData.height);
    }

    function clampCamera() {
        const { w, h } = getViewportSize();
        if (w <= 4 || h <= 4) return;
        const minZ = Math.max(w / mapData.width, h / mapData.height);
        const maxZ = mapData.maxZoom || 3.4;
        camZoom = Math.max(minZ, Math.min(maxZ, camZoom));

        const halfViewW = w / (2 * camZoom);
        const halfViewH = h / (2 * camZoom);

        if (halfViewW * 2 >= mapData.width - 0.5) {
            camX = mapData.width / 2;
        } else {
            camX = Math.max(halfViewW, Math.min(mapData.width - halfViewW, camX));
        }
        if (halfViewH * 2 >= mapData.height - 0.5) {
            camY = mapData.height / 2;
        } else {
            camY = Math.max(halfViewH, Math.min(mapData.height - halfViewH, camY));
        }
    }

    function worldToScreen(wx, wy) {
        const { w, h } = getViewportSize();
        return {
            x: (wx - camX) * camZoom + w / 2,
            y: (wy - camY) * camZoom + h / 2
        };
    }

    function screenToWorld(sx, sy) {
        const { w, h } = getViewportSize();
        return {
            x: (sx - w / 2) / camZoom + camX,
            y: (sy - h / 2) / camZoom + camY
        };
    }

    const LOCAL_BOSS_PAIRS = [
        ["mortal-village", "jiuwei-fox-lair", 12],
        ["crimson-spires", "malacor-lair", 45],
        ["khairia", "sun-wisp-lair", 45],
        ["sea-rings", "manta-ray-lair", 50],
        ["azure-river-city", "orochi-lair", 55],
        ["heavenly-demonic-cult", "demonic-lion-north", 45],
        ["ashen-sect", "demonic-lion-south", 45],
    ];

    function getDynamicTravelDays(fromId, toId) {
        if (!fromId || !toId || fromId === toId) return 0;
        if (typeof window.isImmortalRealm === "function" && window.isImmortalRealm()) return 0;
        const fromLoc = getLocationById(fromId) || getLocationById("mortal-village");
        const toLoc = getLocationById(toId);
        if (!fromLoc || !toLoc) return 38;
        const fromSouth = fromLoc.continent === "south";
        const toSouth = toLoc.continent === "south";
        const isCrossContinent = fromSouth !== toSouth;
        const involvesBoss = fromLoc.type === "boss" || toLoc.type === "boss" || fromLoc.type === "sanctum" || toLoc.type === "sanctum";
        // Scale to physical world pixel distance (aspect-true for 2200x2641 atlas)
        const dx = ((toLoc.x - fromLoc.x) / 100) * (mapData.width || 2200);
        const dy = ((toLoc.y - fromLoc.y) / 100) * (mapData.height || 2641);
        const dist = Math.hypot(dx, dy);
        // Boss local approaches remain unchanged
        for (const [a, b, days] of LOCAL_BOSS_PAIRS) {
            if ((fromId === a && toId === b) || (fromId === b && toId === a)) return days;
        }
        // Ashen Sanctum approach remains unchanged
        if (toId === "ashen-sanctum" || fromId === "ashen-sanctum") {
            const norm = Math.max(0, Math.min(1, (dist - 190) / (1450 - 190)));
            return Math.max(75, Math.min(340, Math.round(75 + norm * 265)));
        }
        if (isCrossContinent) {
            const norm = Math.max(0, Math.min(1, (dist - 620) / (1980 - 620)));
            const fullDays = Math.max(350, Math.min(650, Math.round(350 + norm * 300)));
            return involvesBoss ? fullDays : Math.round(fullDays * 0.5);
        }
        const norm = Math.max(0, Math.min(1, (dist - 190) / (1530 - 190)));
        const fullDays = Math.max(75, Math.min(300, Math.round(75 + norm * 225)));
        return involvesBoss ? fullDays : Math.round(fullDays * 0.5);
    }

    function getPlayerCoordsPct() {
        if (typeof window.gameData !== "undefined" && window.gameData) {
            if (window.gameData.travelDestination) {
                const toLoc = getLocationById(window.gameData.travelDestination);
                const fromId = window.gameData.travelOriginId || window.gameData.currentProvinceId || window.gameData.currentCity || "mortal-village";
                const fromLoc = getLocationById(fromId) || getLocationById("mortal-village");
                if (toLoc && fromLoc) {
                    let fx = Number.isFinite(window.gameData.travelOriginX) ? window.gameData.travelOriginX : fromLoc.x;
                    let fy = Number.isFinite(window.gameData.travelOriginY) ? window.gameData.travelOriginY : fromLoc.y;
                    if (fromLoc.id !== toLoc.id && Math.hypot(fx - toLoc.x, fy - toLoc.y) < 0.05) {
                        fx = fromLoc.x;
                        fy = fromLoc.y;
                    }
                    const total = Math.max(0.01, window.gameData.travelDaysTotal || 1);
                    const rem = Math.max(0, Math.min(total, window.gameData.travelDaysRemaining || 0));
                    const p = Math.max(0, Math.min(1, 1 - rem / total));
                    return {
                        x: fx + (toLoc.x - fx) * p,
                        y: fy + (toLoc.y - fy) * p,
                        p,
                        traveling: true,
                        isQuestTravel: false,
                        daysRemaining: window.gameData.travelDaysRemaining || 0,
                        from: { ...fromLoc, x: fx, y: fy },
                        to: toLoc
                    };
                }
            }
            const mqOverride = typeof window.MAIN_QUEST?.getPlayerCoordsOverride === "function"
                ? window.MAIN_QUEST.getPlayerCoordsOverride()
                : null;
            if (mqOverride && Number.isFinite(mqOverride.x) && Number.isFinite(mqOverride.y)) {
                return {
                    x: mqOverride.x,
                    y: mqOverride.y,
                    p: 0,
                    traveling: Boolean(mqOverride.traveling),
                    isQuestTravel: Boolean(mqOverride.traveling),
                    daysRemaining: mqOverride.daysRemaining || 0,
                    pinName: mqOverride.pinName || "",
                    from: null,
                    to: null
                };
            }
            if (typeof window.WANDERING_CULTIVATORS?.getPlayerTravelPos === "function") {
                const wcPos = window.WANDERING_CULTIVATORS.getPlayerTravelPos();
                if (wcPos && Number.isFinite(wcPos.x) && Number.isFinite(wcPos.y)) {
                    return {
                        x: wcPos.x,
                        y: wcPos.y,
                        p: 0,
                        traveling: true,
                        isQuestTravel: true,
                        daysRemaining: wcPos.daysRemaining || 0,
                        pinName: wcPos.pinName || "",
                        from: null,
                        to: null
                    };
                }
            }
            const curId = window.gameData.currentProvinceId || window.gameData.currentCity || "mortal-village";
            const curLoc = getLocationById(curId) || getLocationById("mortal-village");
            if (curLoc) return { x: curLoc.x, y: curLoc.y, p: 0, traveling: false, isQuestTravel: false, daysRemaining: 0, from: null, to: null };
        }
        return { x: 14.5, y: 22.8, p: 0, traveling: false, isQuestTravel: false, daysRemaining: 0, from: null, to: null };
    }

    function isProvUnlocked(id) {
        if (typeof window.isProvinceUnlocked === "function" && Array.isArray(window.PROVINCE_META)) {
            const meta = window.PROVINCE_META.find(p => p.id === id);
            if (meta) return window.isProvinceUnlocked(meta);
        }
        return id === "mortal-village";
    }

    function getProvinceIcon(id) {
        if (Array.isArray(window.PROVINCE_META)) {
            const meta = window.PROVINCE_META.find(p => p.id === id);
            if (meta && meta.icon) return meta.icon;
        }
        if (id === "crimson-spires") return "assets/provinces/crimson-spires.webp";
        if (id === "ironcrag") return "assets/provinces/ironcrag.webp";
        if (id === "chasm-bridge") return "assets/provinces/chasm-bridge.webp";
        if (id === "sunvale") return "assets/provinces/sunvale.webp";
        if (id === "khairia") return "assets/provinces/khairia.webp";
        if (id === "viema") return "assets/provinces/viema.webp";
        if (id === "sea-rings") return "assets/provinces/sea-rings.webp";
        return "assets/provinces/berwick.webp";
    }

    function getSectMeta(id) {
        if (Array.isArray(window.SECT_DATA)) {
            return window.SECT_DATA.find(s => s.id === id) || null;
        }
        return null;
    }

    function getPlayerDisplayName() {
        try {
            if (typeof window.gameData !== "undefined" && window.gameData?.playerName) {
                return String(window.gameData.playerName).trim() || "You";
            }
        } catch { /* ignore */ }
        return "You";
    }

    function scheduleRender() {
        if (!rafId) {
            lastFrameTime = performance.now();
            rafId = requestAnimationFrame(tick);
        }
    }

    function tick(now) {
        rafId = 0;
        if (!viewportEl || !stageEl) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        let needsMore = false;

        if (targetCam) {
            if (!Number.isFinite(targetCam.x) || !Number.isFinite(targetCam.y) || !Number.isFinite(targetCam.zoom)) {
                targetCam = null;
            } else {
                const ease = 1 - Math.pow(0.0008, dt);
                const dx = targetCam.x - camX;
                const dy = targetCam.y - camY;
                const dz = targetCam.zoom - camZoom;
                camX += dx * ease;
                camY += dy * ease;
                camZoom += dz * ease;
                if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6 && Math.abs(dz) < 0.003) {
                    camX = targetCam.x;
                    camY = targetCam.y;
                    camZoom = targetCam.zoom;
                    targetCam = null;
                } else {
                    needsMore = true;
                }
            }
        } else if (!isDragging && !pinchState && (Math.abs(velX) > 6 || Math.abs(velY) > 6)) {
            if (!Number.isFinite(velX) || !Number.isFinite(velY) || !Number.isFinite(camZoom) || camZoom <= 0) {
                velX = 0;
                velY = 0;
            } else {
                camX += (velX / camZoom) * dt;
                camY += (velY / camZoom) * dt;
                const friction = Math.pow(0.06, dt);
                velX *= friction;
                velY *= friction;
                needsMore = true;
            }
        } else {
            velX = 0;
            velY = 0;
        }

        clampCamera();
        applyTransformAndProject();

        if (needsMore) {
            rafId = requestAnimationFrame(tick);
        }
    }

    function updateStageTransformOnly() {
        if (!viewportEl || !stageEl) return null;
        const { w, h } = getViewportSize();
        if (!Number.isFinite(camZoom) || camZoom <= 0) camZoom = 0.9;
        if (!Number.isFinite(camX)) camX = mapData.width / 2;
        if (!Number.isFinite(camY)) camY = mapData.height / 2;
        if (w > 4 && h > 4) {
            const coverZoom = Math.max(w / mapData.width, h / mapData.height);
            if (camZoom < coverZoom) camZoom = coverZoom;
            const halfW = w / (2 * camZoom);
            const halfH = h / (2 * camZoom);
            camX = halfW * 2 >= mapData.width - 0.5 ? mapData.width / 2 : Math.max(halfW, Math.min(mapData.width - halfW, camX));
            camY = halfH * 2 >= mapData.height - 0.5 ? mapData.height / 2 : Math.max(halfH, Math.min(mapData.height - halfH, camY));
        }
        if (lastStageW !== mapData.width) {
            stageEl.style.width = `${mapData.width}px`;
            lastStageW = mapData.width;
        }
        if (lastStageH !== mapData.height) {
            stageEl.style.height = `${mapData.height}px`;
            lastStageH = mapData.height;
        }
        const tx = w / 2 - camX * camZoom;
        const ty = h / 2 - camY * camZoom;
        const txStr = tx.toFixed(1);
        const tyStr = ty.toFixed(1);
        stageEl.style.transform = `translate3d(${txStr}px, ${tyStr}px, 0) scale(${camZoom})`;
        if (screenWorldEl) {
            screenWorldEl.style.transform = `translate3d(${txStr}px, ${tyStr}px, 0)`;
        }
        return { w, h };
    }

    function getEscortRefFast() {
        if (typeof window.MAIN_QUEST?.getCaravanEscortRef === "function") {
            return window.MAIN_QUEST.getCaravanEscortRef();
        }
        return typeof window.MAIN_QUEST?.getCaravanEscortState === "function"
            ? window.MAIN_QUEST.getCaravanEscortState()
            : null;
    }

    function projectPlayerMarkerOnly(pinScaleStr, isMobileMap) {
        if (!playerMarkerEl) return;
        const playerPos = getPlayerCoordsPct();
        const wx = (playerPos.x / 100) * mapData.width * camZoom;
        const wy = (playerPos.y / 100) * mapData.height * camZoom;
        const yOffset = (playerPos.traveling || playerPos.isEscort) ? 0 : (isMobileMap ? 26 : 34);
        const pt = `translate3d(${wx.toFixed(1)}px, ${(wy - yOffset).toFixed(1)}px, 0) scale(${pinScaleStr})`;
        if (lastPlayerTransform !== pt) {
            playerMarkerEl.style.transform = pt;
            lastPlayerTransform = pt;
        }
        const isTrav = Boolean(playerPos.traveling);
        if (lastPlayerTraveling !== isTrav) {
            playerMarkerEl.classList.toggle("is-traveling", isTrav);
            lastPlayerTraveling = isTrav;
        }
        const isEscort = Boolean(playerPos.isEscort);
        const tpState = (!isEscort && typeof window.getTeleportState === "function") ? window.getTeleportState() : null;
        const isTp = Boolean(tpState);
        if (lastPlayerTp !== isTp) {
            playerMarkerEl.classList.toggle("is-teleporting", isTp);
            lastPlayerTp = isTp;
        }
        const isTpArr = !isEscort && Boolean(typeof window.isTeleportArriving === "function" && window.isTeleportArriving());
        if (lastPlayerTpArr !== isTpArr) {
            playerMarkerEl.classList.toggle("is-teleport-arrived", isTpArr);
            lastPlayerTpArr = isTpArr;
        }
        if (!playerTpPillEl) playerTpPillEl = playerMarkerEl.querySelector(".atlas-teleport-pill");
        if (playerTpPillEl) {
            const tpText = isTp ? `Teleporting · ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s` : "";
            if (lastPlayerTpText !== tpText) {
                playerTpPillEl.textContent = tpText;
                lastPlayerTpText = tpText;
            }
        }
        const isCross = Boolean(
            !isEscort && playerPos.traveling && playerPos.from && playerPos.to
            && (playerPos.from.continent === "south") !== (playerPos.to.continent === "south")
        );
        if (lastPlayerCross !== isCross) {
            playerMarkerEl.classList.toggle("is-cross-continent", isCross);
            lastPlayerCross = isCross;
        }
        if (!playerFlightEl) playerFlightEl = playerMarkerEl.querySelector(".atlas-player-flight-label");
        if (playerFlightEl) {
            const nextText = isCross
                ? (playerPos.to.continent === "south" ? "Flying South..." : "Flying North...")
                : "";
            if (lastPlayerFlightText !== nextText) {
                playerFlightEl.textContent = nextText;
                lastPlayerFlightText = nextText;
            }
        }
        if (!playerNameEl) playerNameEl = playerMarkerEl.querySelector(".atlas-player-name");
        if (playerNameEl) {
            const remDays = isEscort
                ? 0
                : (playerPos.isQuestTravel ? (playerPos.daysRemaining || 0) : (window.gameData?.travelDaysRemaining || 0));
            const nameText = playerPos.traveling && remDays > 0
                ? `${getPlayerDisplayName()} : ${Math.ceil(remDays)}d`
                : getPlayerDisplayName();
            if (lastPlayerNameText !== nameText) {
                playerNameEl.textContent = nameText;
                lastPlayerNameText = nameText;
            }
        }
        updateQuestTrailLine(playerPos);
        projectCaravanEscort(pinScaleStr);
        projectWanderingCultivators(pinScaleStr);
    }

    let wandererLayerEl = null;
    const wandererDomMap = new Map();
    let lastWandererPinScale = "1";
    let wandererHookInstalled = false;

    function ensureWandererHook() {
        if (wandererHookInstalled) return;
        if (typeof window.WANDERING_CULTIVATORS?.setDomSyncHook === "function") {
            wandererHookInstalled = true;
            window.WANDERING_CULTIVATORS.setDomSyncHook((forcePrune) => {
                projectWanderingCultivators(lastWandererPinScale, Boolean(forcePrune));
            });
        }
    }

    let wandererDomPruneTick = 0;

    function projectWanderingCultivators(pinScaleStr, forcePrune = false) {
        ensureWandererHook();
        if (pinScaleStr) lastWandererPinScale = pinScaleStr;
        const api = window.WANDERING_CULTIVATORS;
        if (!api || !screenWorldEl) return;

        const huntActive = typeof window.MAIN_QUEST?.isPatriarchHuntActive === "function"
            && window.MAIN_QUEST.isPatriarchHuntActive();
        const caravanActive = typeof window.MAIN_QUEST?.isCaravanEscortActive === "function"
            && window.MAIN_QUEST.isCaravanEscortActive();
        const hidden = huntActive || caravanActive;
        const rawList = (!hidden && typeof api.getRawWanderers === "function")
            ? api.getRawWanderers()
            : (hidden ? null : api.getVisibleWanderers());
        const southOpen = !hidden && typeof api.isSouthUnlocked === "function" ? api.isSouthUnlocked() : false;

        if (hidden || !rawList || !rawList.length) {
            if (wandererLayerEl && wandererDomMap.size) {
                wandererLayerEl.innerHTML = "";
                wandererDomMap.clear();
            }
            return;
        }

        if (!wandererLayerEl) {
            wandererLayerEl = document.getElementById("atlasWanderersLayer");
            if (!wandererLayerEl) {
                wandererLayerEl = document.createElement("div");
                wandererLayerEl.id = "atlasWanderersLayer";
                wandererLayerEl.className = "atlas-wanderers-layer";
                screenWorldEl.appendChild(wandererLayerEl);
            }
        }

        const scaleVal = lastWandererPinScale || "1";
        const mapW = mapData.width * camZoom;
        const mapH = mapData.height * camZoom;
        const now = Date.now();
        let visibleCount = 0;

        for (let i = 0; i < rawList.length; i++) {
            const w = rawList[i];
            if (w.continent === "south" && !southOpen) continue;
            visibleCount++;
            let entry = wandererDomMap.get(w.id);
            if (!entry) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = `atlas-wanderer-pin element-${w.element}`;
                btn.dataset.wandererId = w.id;
                btn.setAttribute("aria-label", `${w.name}, ${w.title}`);
                btn.innerHTML = `
                    <span class="atlas-wanderer-bubble hidden" aria-live="off"></span>
                    <span class="atlas-wanderer-avatar">
                        <img src="${w.portrait}" alt="${w.name}" draggable="false" referrerpolicy="no-referrer" loading="lazy">
                    </span>
                    <span class="atlas-wanderer-name">${w.name}</span>
                `;
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (dragMoved) return;
                    selectWanderer(w.id);
                });
                wandererLayerEl.appendChild(btn);
                entry = {
                    btn,
                    bubbleEl: btn.querySelector(".atlas-wanderer-bubble"),
                    avatarEl: btn.querySelector(".atlas-wanderer-avatar"),
                    lastBubble: "",
                    lastWx: NaN,
                    lastWy: NaN,
                    lastScale: "",
                    lastFacing: 0,
                    lastFading: false,
                    lastFadeIn: false,
                    seenTick: 0
                };
                wandererDomMap.set(w.id, entry);
            }
            entry.seenTick = wandererDomPruneTick + 1;

            const wx = (w.x * 0.01) * mapW;
            const wy = (w.y * 0.01) * mapH;
            if (Math.abs(wx - entry.lastWx) > 0.08 || Math.abs(wy - entry.lastWy) > 0.08 || entry.lastScale !== scaleVal) {
                entry.btn.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0) scale(${scaleVal})`;
                entry.lastWx = wx;
                entry.lastWy = wy;
                entry.lastScale = scaleVal;
            }
            if (entry.avatarEl && entry.lastFacing !== w.facing) {
                entry.avatarEl.style.transform = w.facing < 0 ? "scaleX(-1)" : "";
                entry.lastFacing = w.facing;
            }
            const isFadingOut = Boolean(w.fadingOut);
            if (entry.lastFading !== isFadingOut) {
                entry.btn.classList.toggle("is-fading-out", isFadingOut);
                entry.lastFading = isFadingOut;
            }
            const isFadingIn = Boolean(!isFadingOut && w.fadeInUntil && now < w.fadeInUntil);
            if (entry.lastFadeIn !== isFadingIn) {
                entry.btn.classList.toggle("is-fading-in", isFadingIn);
                entry.lastFadeIn = isFadingIn;
            }
            const bubble = (!isFadingOut && w.bubbleText) ? w.bubbleText : "";
            if (entry.bubbleEl && entry.lastBubble !== bubble) {
                entry.lastBubble = bubble;
                if (bubble) {
                    entry.bubbleEl.textContent = bubble;
                    entry.bubbleEl.classList.remove("hidden");
                } else {
                    entry.bubbleEl.classList.add("hidden");
                }
            }
        }

        wandererDomPruneTick++;
        if (forcePrune || wandererDomMap.size !== visibleCount) {
            for (const [id, entry] of wandererDomMap.entries()) {
                if (entry.seenTick !== wandererDomPruneTick) {
                    entry.btn.remove();
                    wandererDomMap.delete(id);
                }
            }
        }
    }

    function syncTrailSvgSize() {
        const wStr = String(Math.ceil(mapData.width * camZoom));
        const hStr = String(Math.ceil(mapData.height * camZoom));
        if (lastTrailW !== wStr) {
            questTrailSvgEl.setAttribute("width", wStr);
            lastTrailW = wStr;
        }
        if (lastTrailH !== hStr) {
            questTrailSvgEl.setAttribute("height", hStr);
            lastTrailH = hStr;
        }
    }

    function updateQuestTrailLine(playerPosOpt) {
        if (!questTrailSvgEl || !questTrailLineEl) return;
        const esc = getEscortRefFast();
        if (esc && esc.active) {
            const playerPos = playerPosOpt || getPlayerCoordsPct();
            let target = null;
            if (esc.walkTargetEnemyId && Array.isArray(esc.raiders)) {
                for (let i = 0; i < esc.raiders.length; i++) {
                    const r = esc.raiders[i];
                    if (r.id === esc.walkTargetEnemyId && !r.fadingOut) {
                        target = r;
                        break;
                    }
                }
            }
            syncTrailSvgSize();
            const hasWaypoints = Boolean(questTrailPolyEl && Array.isArray(esc.waypoints) && esc.waypoints.length >= 2);
            if (hasWaypoints) {
                const polyKey = `${camZoom.toFixed(4)}|${esc.missionId}|${esc.waypoints.length}|${esc.startX},${esc.startY}`;
                if (lastTrailPolyKey !== polyKey) {
                    const ptsAttr = esc.waypoints.map(pt =>
                        `${((pt.x / 100) * mapData.width * camZoom).toFixed(1)},${((pt.y / 100) * mapData.height * camZoom).toFixed(1)}`
                    ).join(" ");
                    questTrailPolyEl.setAttribute("points", ptsAttr);
                    lastTrailPolyKey = polyKey;
                }
                if (lastTrailPolyDisplay !== "block") {
                    questTrailPolyEl.style.display = "block";
                    lastTrailPolyDisplay = "block";
                }
            } else if (questTrailPolyEl && lastTrailPolyDisplay !== "none") {
                questTrailPolyEl.style.display = "none";
                lastTrailPolyDisplay = "none";
            }
            if (lastTrailLineDisplay !== "none") {
                questTrailLineEl.style.display = "none";
                lastTrailLineDisplay = "none";
            }
            if (interceptBeamEl) {
                if (target) {
                    const x1 = (playerPos.x / 100) * mapData.width * camZoom;
                    const y1 = (playerPos.y / 100) * mapData.height * camZoom;
                    const x2 = (target.x / 100) * mapData.width * camZoom;
                    const y2 = (target.y / 100) * mapData.height * camZoom;
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const lenPx = Math.max(0, Math.round(Math.hypot(dx, dy)));
                    const ang = Math.atan2(dy, dx);
                    const beamT = `translate3d(${x1.toFixed(1)}px, ${y1.toFixed(1)}px, 0) rotate(${ang.toFixed(4)}rad)`;
                    if (lastInterceptVis !== "visible") {
                        interceptBeamEl.style.visibility = "visible";
                        lastInterceptVis = "visible";
                    }
                    if (lastInterceptLen !== lenPx) {
                        interceptBeamEl.style.width = `${lenPx}px`;
                        lastInterceptLen = lenPx;
                    }
                    if (lastInterceptTransform !== beamT) {
                        interceptBeamEl.style.transform = beamT;
                        lastInterceptTransform = beamT;
                    }
                } else if (lastInterceptVis !== "hidden") {
                    interceptBeamEl.style.visibility = "hidden";
                    lastInterceptVis = "hidden";
                }
            }
            if (lastTrailVis !== "visible") {
                questTrailSvgEl.style.visibility = "visible";
                lastTrailVis = "visible";
            }
            return;
        }
        if (interceptBeamEl && lastInterceptVis !== "hidden") {
            interceptBeamEl.style.visibility = "hidden";
            lastInterceptVis = "hidden";
        }
        if (questTrailPolyEl && lastTrailPolyDisplay !== "none") {
            questTrailPolyEl.style.display = "none";
            lastTrailPolyDisplay = "none";
        }
        if (lastTrailLineDisplay !== "block") {
            questTrailLineEl.style.display = "block";
            lastTrailLineDisplay = "block";
        }
        if (lastTrailLineStroke !== "#f6d170") {
            questTrailLineEl.setAttribute("stroke", "#f6d170");
            lastTrailLineStroke = "#f6d170";
        }
        const info = typeof window.MAIN_QUEST?.getActivePinTarget === "function" ? window.MAIN_QUEST.getActivePinTarget() : null;
        if (!info || info.atTarget || !Number.isFinite(info.pinX) || !Number.isFinite(info.pinY)) {
            if (lastTrailVis !== "hidden") {
                questTrailSvgEl.style.visibility = "hidden";
                lastTrailVis = "hidden";
            }
            return;
        }
        const playerPos = playerPosOpt || getPlayerCoordsPct();
        const px1 = ((playerPos.x / 100) * mapData.width * camZoom).toFixed(1);
        const py1 = ((playerPos.y / 100) * mapData.height * camZoom).toFixed(1);
        const px2 = ((info.pinX / 100) * mapData.width * camZoom).toFixed(1);
        const py2 = ((info.pinY / 100) * mapData.height * camZoom).toFixed(1);
        syncTrailSvgSize();
        const coordsKey = `${px1}|${py1}|${px2}|${py2}`;
        if (lastTrailLineCoords !== coordsKey) {
            questTrailLineEl.setAttribute("x1", px1);
            questTrailLineEl.setAttribute("y1", py1);
            questTrailLineEl.setAttribute("x2", px2);
            questTrailLineEl.setAttribute("y2", py2);
            lastTrailLineCoords = coordsKey;
        }
        if (lastTrailVis !== "visible") {
            questTrailSvgEl.style.visibility = "visible";
            lastTrailVis = "visible";
        }
    }

    function ensureCaravanEscortLayers() {
        if (!screenWorldEl) return;
        if (!escDestEl) {
            escDestEl = document.createElement("div");
            escDestEl.id = "atlasCaravanDest";
            escDestEl.className = "atlas-caravan-dest";
            escDestEl.style.visibility = "hidden";
            escDestEl.innerHTML = `<span class="atlas-caravan-dest-ring" aria-hidden="true"></span><span class="atlas-caravan-dest-label">Mortal Village Gate</span>`;
            screenWorldEl.appendChild(escDestEl);
            escDestLabelEl = escDestEl.querySelector(".atlas-caravan-dest-label");
        }
        if (!escCaravanEl) {
            escCaravanEl = document.createElement("div");
            escCaravanEl.id = "atlasCaravanMarker";
            escCaravanEl.className = "atlas-caravan-marker";
            escCaravanEl.style.visibility = "hidden";
            escCaravanEl.innerHTML = `
                <span class="atlas-caravan-name">Supply Caravan</span>
                <span class="atlas-caravan-hp-wrap"><span class="atlas-caravan-hp-fill" style="width:100%;"></span></span>
                <span class="atlas-caravan-seal" aria-hidden="true">
                    <svg viewBox="0 0 28 28" width="22" height="22" fill="none">
                        <path d="M5 15 C5 8 10 6 15 6 L19 6 C21.5 6 23 8.2 23 11 L23 15 Z" fill="#e6cfa0" stroke="#78350f" stroke-width="1.5" stroke-linejoin="round"/>
                        <rect x="4" y="14.5" width="19.5" height="4.2" rx="1" fill="#b4692e" stroke="#451a03" stroke-width="1.3"/>
                        <path d="M23.5 16.5 L26.8 16.5" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/>
                        <line x1="9.5" y1="6.5" x2="9.5" y2="14.5" stroke="#92400e" stroke-width="1.1"/>
                        <line x1="15" y1="6.2" x2="15" y2="14.5" stroke="#92400e" stroke-width="1.1"/>
                        <circle cx="8.5" cy="20.5" r="3.1" fill="#451a03" stroke="#f6d170" stroke-width="1.4"/>
                        <circle cx="19" cy="20.5" r="3.1" fill="#451a03" stroke="#f6d170" stroke-width="1.4"/>
                        <circle cx="8.5" cy="20.5" r="1" fill="#fde68a"/>
                        <circle cx="19" cy="20.5" r="1" fill="#fde68a"/>
                    </svg>
                </span>
                <span class="atlas-caravan-stem" aria-hidden="true"></span>
            `;
            screenWorldEl.appendChild(escCaravanEl);
            escCaravanFillEl = escCaravanEl.querySelector(".atlas-caravan-hp-fill");
        }
        if (!interceptBeamEl) {
            interceptBeamEl = document.createElement("div");
            interceptBeamEl.id = "atlasInterceptBeam";
            interceptBeamEl.className = "atlas-intercept-beam";
            interceptBeamEl.style.visibility = "hidden";
            screenWorldEl.appendChild(interceptBeamEl);
        }
        if (!escEnemyLayerEl) {
            escEnemyLayerEl = document.createElement("div");
            escEnemyLayerEl.id = "atlasCaravanEnemyLayer";
            screenWorldEl.appendChild(escEnemyLayerEl);
        }
    }

    function ensureEscHudRefs() {
        if (escHudRefs && escHudRefs.hudEl) return escHudRefs;
        const hudEl = document.getElementById("atlasCaravanHud");
        if (!hudEl) return null;
        escHudRefs = {
            hudEl,
            countsEl: document.getElementById("atlasCaravanHudCounts"),
            hpTxtEl: document.getElementById("atlasCaravanHudHpTxt"),
            roadTxtEl: document.getElementById("atlasCaravanHudRoadTxt"),
            hpFillEl: document.getElementById("atlasCaravanHudHpFill"),
            roadFillEl: document.getElementById("atlasCaravanHudRoadFill"),
            noteEl: document.getElementById("atlasCaravanHudNote")
        };
        return escHudRefs;
    }

    function projectCaravanEscort(pinScaleStr) {
        const esc = getEscortRefFast();
        if (!esc || !esc.active) {
            if (escLastActive !== false) {
                escLastActive = false;
                const hud = ensureEscHudRefs();
                if (hud?.hudEl) hud.hudEl.classList.add("hidden");
                if (escDestEl) escDestEl.style.visibility = "hidden";
                if (escCaravanEl) escCaravanEl.style.visibility = "hidden";
                if (interceptBeamEl && lastInterceptVis !== "hidden") {
                    interceptBeamEl.style.visibility = "hidden";
                    lastInterceptVis = "hidden";
                }
                if (escEnemyLayerEl && raiderDomMap.size) {
                    escEnemyLayerEl.innerHTML = "";
                    raiderDomMap.clear();
                }
                escLastCounts = "";
                escLastHpTxt = "";
                escLastRoadTxt = "";
                escLastHpPct = -1;
                escLastRoadPct = -1;
                escLastHpCls = "";
                escLastNote = "";
                escLastDestTransform = "";
                escLastDestName = "";
                escLastCaravanTransform = "";
                escLastCaravanDmg = null;
            }
            return;
        }

        ensureCaravanEscortLayers();
        const hud = ensureEscHudRefs();

        if (escLastActive !== true) {
            escLastActive = true;
            if (hud?.hudEl) hud.hudEl.classList.remove("hidden");
            if (escDestEl) escDestEl.style.visibility = "visible";
            if (escCaravanEl) escCaravanEl.style.visibility = "visible";
            if (barEl && !barEl.classList.contains("hidden")) barEl.classList.add("hidden");
        }

        const hpPct = Math.max(0, Math.min(100, Math.round((esc.caravanHp / Math.max(1, esc.caravanMaxHp)) * 100)));
        const roadPct = Math.max(0, Math.min(100, Math.round((esc.progress || 0) * 100)));
        const hpStateCls = hpPct <= 30 ? "is-low" : (hpPct <= 65 ? "is-mid" : "");

        if (hud) {
            const countsStr = `Raiders: ${esc.defeatedCount}/${esc.totalRaiders}`;
            if (hud.countsEl && escLastCounts !== countsStr) {
                hud.countsEl.textContent = countsStr;
                escLastCounts = countsStr;
            }
            const hpStr = `Caravan HP ${Math.round(esc.caravanHp)}/${esc.caravanMaxHp}`;
            if (hud.hpTxtEl && escLastHpTxt !== hpStr) {
                hud.hpTxtEl.textContent = hpStr;
                escLastHpTxt = hpStr;
            }
            const roadStr = `Route ${roadPct}%`;
            if (hud.roadTxtEl && escLastRoadTxt !== roadStr) {
                hud.roadTxtEl.textContent = roadStr;
                escLastRoadTxt = roadStr;
            }
            if (hud.hpFillEl) {
                if (escLastHpPct !== hpPct) {
                    hud.hpFillEl.style.width = `${hpPct}%`;
                }
                if (escLastHpCls !== hpStateCls) {
                    hud.hpFillEl.className = `atlas-caravan-hud-fill-hp${hpStateCls ? ` ${hpStateCls}` : ""}`;
                }
            }
            if (hud.roadFillEl && escLastRoadPct !== roadPct) {
                hud.roadFillEl.style.width = `${roadPct}%`;
                escLastRoadPct = roadPct;
            }
            const noteStr = esc.statusNote || "Tap any raider icon to walk over and engage!";
            if (hud.noteEl && escLastNote !== noteStr) {
                hud.noteEl.textContent = noteStr;
                escLastNote = noteStr;
            }
        }

        if (escDestEl) {
            const dx = (esc.destX / 100) * mapData.width * camZoom;
            const dy = (esc.destY / 100) * mapData.height * camZoom;
            const dtStr = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${pinScaleStr})`;
            if (escLastDestTransform !== dtStr) {
                escDestEl.style.transform = dtStr;
                escLastDestTransform = dtStr;
            }
            const destLabel = esc.destName || "Mortal Village Gate";
            if (escDestLabelEl && escLastDestName !== destLabel) {
                escDestLabelEl.textContent = destLabel;
                escLastDestName = destLabel;
            }
        }

        if (escCaravanEl) {
            const cx = (esc.caravanX / 100) * mapData.width * camZoom;
            const cy = (esc.caravanY / 100) * mapData.height * camZoom;
            const ctStr = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${pinScaleStr})`;
            if (escLastCaravanTransform !== ctStr) {
                escCaravanEl.style.transform = ctStr;
                escLastCaravanTransform = ctStr;
            }
            const isDamaged = (Date.now() - (esc.lastHitAt || 0)) < 450;
            if (escLastCaravanDmg !== isDamaged) {
                escCaravanEl.classList.toggle("is-damaged", isDamaged);
                escLastCaravanDmg = isDamaged;
            }
            if (escCaravanFillEl) {
                if (escLastHpPct !== hpPct) {
                    escCaravanFillEl.style.width = `${hpPct}%`;
                }
                if (escLastHpCls !== hpStateCls) {
                    escCaravanFillEl.className = `atlas-caravan-hp-fill${hpStateCls ? ` ${hpStateCls}` : ""}`;
                }
            }
        }

        escLastHpPct = hpPct;
        escLastHpCls = hpStateCls;

        if (escEnemyLayerEl) {
            const raiders = esc.raiders || [];
            if (raiderDomMap.size > 0) {
                for (const [id, entry] of raiderDomMap.entries()) {
                    let stillExists = false;
                    for (let i = 0; i < raiders.length; i++) {
                        if (raiders[i].id === id) { stillExists = true; break; }
                    }
                    if (!stillExists) {
                        entry.btn.remove();
                        raiderDomMap.delete(id);
                    }
                }
            }
            for (let i = 0; i < raiders.length; i++) {
                const r = raiders[i];
                let entry = raiderDomMap.get(r.id);
                if (!entry) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "atlas-caravan-enemy is-spawning";
                    btn.dataset.raiderId = r.id;
                    btn.setAttribute("aria-label", `Intercept ${r.enemy.name}`);
                    btn.innerHTML = `
                        <span class="atlas-caravan-enemy-name"></span>
                        <span class="atlas-caravan-enemy-seal"><img alt="" draggable="false" referrerPolicy="no-referrer"></span>
                        <span class="atlas-caravan-enemy-stem" aria-hidden="true"></span>
                    `;
                    btn.querySelector(".atlas-caravan-enemy-name").textContent = r.enemy.name;
                    btn.querySelector("img").src = r.enemy.portrait;
                    btn.addEventListener("click", (ev) => {
                        ev.stopPropagation();
                        if (dragMoved) return;
                        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                        window.MAIN_QUEST?.targetEscortEnemy?.(r.id);
                    });
                    escEnemyLayerEl.appendChild(btn);
                    setTimeout(() => btn.classList.remove("is-spawning"), 460);
                    entry = { btn, lastT: "", lastTargeted: null, lastAmbush: null, lastAggr: null, lastSprinter: null, lastFade: null };
                    raiderDomMap.set(r.id, entry);
                }
                const rx = (r.x / 100) * mapData.width * camZoom;
                const ry = (r.y / 100) * mapData.height * camZoom;
                const rt = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) scale(${pinScaleStr})`;
                if (entry.lastT !== rt) {
                    entry.btn.style.transform = rt;
                    entry.lastT = rt;
                }
                const isTargeted = esc.walkTargetEnemyId === r.id;
                if (entry.lastTargeted !== isTargeted) {
                    entry.btn.classList.toggle("is-targeted", isTargeted);
                    entry.lastTargeted = isTargeted;
                }
                const isAmbush = Boolean(r.inAmbush || r.isPaused);
                if (entry.lastAmbush !== isAmbush) {
                    entry.btn.classList.toggle("is-ambush-waiting", isAmbush);
                    entry.lastAmbush = isAmbush;
                }
                const isAggr = Boolean(r.aggressive && !r.inAmbush);
                if (entry.lastAggr !== isAggr) {
                    entry.btn.classList.toggle("is-aggressive", isAggr);
                    entry.lastAggr = isAggr;
                }
                const isSprinter = Boolean(r.sprinter && !r.inAmbush);
                if (entry.lastSprinter !== isSprinter) {
                    entry.btn.classList.toggle("is-sprinter", isSprinter);
                    entry.lastSprinter = isSprinter;
                }
                const isFade = Boolean(r.fadingOut);
                if (entry.lastFade !== isFade) {
                    entry.btn.classList.toggle("is-fading-out", isFade);
                    entry.lastFade = isFade;
                }
            }
        }
    }

    function applyTransformAndProject() {
        const dims = updateStageTransformOnly();
        if (!dims) return;
        const { w } = dims;

        const isMobileMap = w <= 720 || window.innerWidth <= 820;
        const pinScale = isMobileMap
            ? (camZoom <= 0.65 ? 1 : Math.min(1.88, 1.12 + (camZoom - 0.65) * 0.44))
            : (camZoom <= 0.72 ? 1 : Math.min(1.48, 1 + (camZoom - 0.72) * 0.28));
        const pinScaleStr = pinScale.toFixed(3);

        // During panning and inertia glide, camZoom does not change: #atlasScreenWorld translation alone
        // moves all pins, labels, and fog cards in a single GPU transform with zero per-child DOM work!
        const zoomChanged = Math.abs(camZoom - lastProjectedZoom) > 0.0005;
        if (!zoomChanged && !markersDirty) {
            return;
        }
        const wasDirty = markersDirty;
        lastProjectedZoom = camZoom;
        markersDirty = false;

        if (zoomBadgeEl) {
            const badgeText = `${Math.round(camZoom * 100)}%`;
            if (badgeText !== lastZoomBadgeText) {
                zoomBadgeEl.textContent = badgeText;
                lastZoomBadgeText = badgeText;
            }
        }

        const showLabels = layers.placeNames;

        if (wasDirty) {
            fogStateCache.clear();
        }
        const getCachedFogState = (loc) => {
            let st = fogStateCache.get(loc.id);
            if (!st) {
                st = getLocationFogState(loc);
                fogStateCache.set(loc.id, st);
            }
            return st;
        };

        for (const [locId, entry] of pinNodes.entries()) {
            const { loc, el, labelEl } = entry;
            const fogState = getCachedFogState(loc);
            const vis = (fogState.hiddenFromContinent || fogState.fogged) ? "hidden" : "visible";
            if (entry.lastVis !== vis) {
                el.style.visibility = vis;
                entry.lastVis = vis;
            }
            if (vis === "hidden") continue;

            const wx = (loc.x / 100) * mapData.width * camZoom;
            const wy = (loc.y / 100) * mapData.height * camZoom;
            const t = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0) scale(${pinScaleStr})`;
            if (entry.lastTransform !== t) {
                el.style.transform = t;
                entry.lastTransform = t;
            }

            if (labelEl) {
                const hiddenLabel = !(showLabels && (camZoom >= 0.56 || selectedLocId === locId || loc.type === "province"));
                if (entry.lastHiddenLabel !== hiddenLabel) {
                    labelEl.classList.toggle("is-hidden-label", hiddenLabel);
                    entry.lastHiddenLabel = hiddenLabel;
                }
            }
        }

        for (const entry of regionNodes) {
            const { reg, el } = entry;
            const inZoom = camZoom >= (reg.minZoom || 0.3) && camZoom <= (reg.maxZoom || 2.3);
            const vis = (layers.regionNames && inZoom) ? "visible" : "hidden";
            if (entry.lastVis !== vis) {
                el.style.visibility = vis;
                entry.lastVis = vis;
            }
            if (vis === "visible") {
                const wx = (reg.x / 100) * mapData.width * camZoom;
                const wy = (reg.y / 100) * mapData.height * camZoom;
                const t = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
                if (entry.lastTransform !== t) {
                    el.style.transform = t;
                    entry.lastTransform = t;
                }
            }
        }

        for (const entry of waterNodes) {
            const { water, el } = entry;
            const vis = layers.waterLabels ? "visible" : "hidden";
            if (entry.lastVis !== vis) {
                el.style.visibility = vis;
                entry.lastVis = vis;
            }
            if (vis === "visible") {
                const wx = (water.x / 100) * mapData.width * camZoom;
                const wy = (water.y / 100) * mapData.height * camZoom;
                const t = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0) rotate(${water.rotate || 0}deg)`;
                if (entry.lastTransform !== t) {
                    el.style.transform = t;
                    entry.lastTransform = t;
                }
            }
        }

        placedFogRects.length = 0;
        let rectCount = 0;
        const pushRect = (cx, cy, hw, hh) => {
            const idx = rectCount * 4;
            placedFogRects[idx] = cx - hw;
            placedFogRects[idx + 1] = cx + hw;
            placedFogRects[idx + 2] = cy - hh;
            placedFogRects[idx + 3] = cy + hh;
            rectCount++;
        };
        const collidesAny = (cx, cy, hw, hh) => {
            const l = cx - hw, r = cx + hw, t = cy - hh, b = cy + hh;
            for (let i = 0; i < rectCount; i++) {
                const idx = i * 4;
                if (l < placedFogRects[idx + 1] && r > placedFogRects[idx] && t < placedFogRects[idx + 3] && b > placedFogRects[idx + 2]) {
                    return true;
                }
            }
            return false;
        };

        for (const entry of fogNodes) {
            const { zone, labelEl } = entry;
            const unlocked = zone.lockType === "ashenBoss"
                ? isAshenBossDefeated()
                : (zone.lockType === "breakseal" && isSanctumRevealed());
            if (labelEl) {
                const vis = (!unlocked && layers.reqPanels) ? "visible" : "hidden";
                if (entry.lastVis !== vis) {
                    labelEl.style.visibility = vis;
                    entry.lastVis = vis;
                }
                if (vis === "visible") {
                    const lx = zone.labelX ?? zone.x;
                    const ly = zone.labelY ?? zone.y;
                    const wx = (lx / 100) * mapData.width * camZoom;
                    const wy = (ly / 100) * mapData.height * camZoom;
                    const t = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
                    if (entry.lastTransform !== t) {
                        labelEl.style.transform = t;
                        entry.lastTransform = t;
                    }
                    pushRect(wx, wy, zone.id === "southern-continent-fog" ? 110 : 80, 26);
                }
            }
        }

        const preferCompact = isMobileMap && camZoom < 0.82;

        for (let i = 0; i < sortedLocFogEntries.length; i++) {
            const entry = sortedLocFogEntries[i];
            const { loc, labelEl, titleEl, hintEl } = entry;
            const fogState = getCachedFogState(loc);
            const showLocalFog = fogState.fogged && !fogState.hiddenFromContinent;
            if (!labelEl) continue;

            if (!showLocalFog || !layers.reqPanels) {
                if (entry.lastVis !== "hidden") {
                    labelEl.style.visibility = "hidden";
                    entry.lastVis = "hidden";
                }
                continue;
            }

            const wx = (loc.x / 100) * mapData.width * camZoom;
            const wy = (loc.y / 100) * mapData.height * camZoom;
            const isMortalGate = loc.id === "mortal-village";
            const compactHw = 28;
            const compactHh = 14;
            const fullHw = 78;
            const fullHh = 23;

            let useCompact = preferCompact && !isMortalGate;
            if (!useCompact && collidesAny(wx, wy, fullHw, fullHh)) {
                useCompact = true;
            }

            const compactCollides = useCompact && !isMortalGate && collidesAny(wx, wy, compactHw, compactHh);
            const vis = (compactCollides && loc.type === "sect") ? "hidden" : "visible";

            if (entry.lastVis !== vis) {
                labelEl.style.visibility = vis;
                entry.lastVis = vis;
            }
            if (vis === "hidden") continue;

            if (entry.lastCompact !== useCompact) {
                labelEl.classList.toggle("is-compact", useCompact);
                entry.lastCompact = useCompact;
            }
            const nextTitle = fogState.title || "???";
            const nextHint = fogState.hint || "";
            if (titleEl && entry.lastTitle !== nextTitle) {
                titleEl.textContent = nextTitle;
                entry.lastTitle = nextTitle;
            }
            if (hintEl && entry.lastHint !== nextHint) {
                hintEl.textContent = nextHint;
                entry.lastHint = nextHint;
            }
            const t = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
            if (entry.lastTransform !== t) {
                labelEl.style.transform = t;
                entry.lastTransform = t;
            }
            pushRect(wx, wy, useCompact ? compactHw : fullHw, useCompact ? compactHh : fullHh);
        }

        projectMissionPin(pinScaleStr);
        projectPlayerMarkerOnly(pinScaleStr, isMobileMap);
    }

    function projectMissionPin(pinScaleStr) {
        if (!missionPinEl) return;
        const esc = getEscortRefFast();
        const info = typeof window.MAIN_QUEST?.getActivePinTarget === "function" ? window.MAIN_QUEST.getActivePinTarget() : null;
        if ((esc && esc.active) || !info || info.insideVillage || !Number.isFinite(info.pinX) || !Number.isFinite(info.pinY)) {
            if (missionPinEl.style.visibility !== "hidden") missionPinEl.style.visibility = "hidden";
        } else {
            const wx = (info.pinX / 100) * mapData.width * camZoom;
            const wy = (info.pinY / 100) * mapData.height * camZoom;
            missionPinEl.style.visibility = "visible";
            missionPinEl.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0) scale(${pinScaleStr})`;
            missionPinEl.classList.toggle("is-ready-here", Boolean(info.atTarget));
            missionPinEl.classList.toggle("is-return-step", Boolean(info.isSecondLeg));
            missionPinEl.classList.toggle("is-selected", selectedLocId === "__quest_pin__");
            const lbl = missionPinEl.querySelector(".atlas-pin-label");
            if (lbl) {
                const countSuffix = info.multiNodesTotal > 1 ? ` (${info.multiNodesCleared}/${info.multiNodesTotal})` : "";
                let nextText = `${info.pinName}${countSuffix}`;
                if (info.isTravelingQuest) {
                    nextText = `Walking : ${info.pinName}`;
                } else if (info.atTarget) {
                    nextText = info.isSecondLeg
                        ? `Deliver : ${info.pinName}`
                        : `Talk : ${info.npc || info.mission.giverName || info.pinName}`;
                }
                if (lbl.textContent !== nextText) lbl.textContent = nextText;
            }
        }

        // Render any remaining simultaneous Crisis / Invasion node pins on the map
        let crisisLayer = document.getElementById("atlasCrisisPinsLayer");
        const extraNodes = (info && Array.isArray(info.remainingNodes))
            ? info.remainingNodes.filter(nd => nd.id !== info.activeNodeId)
            : [];
        if (extraNodes.length === 0) {
            if (crisisLayer) crisisLayer.innerHTML = "";
            return;
        }
        if (!crisisLayer && screenWorldEl) {
            crisisLayer = document.createElement("div");
            crisisLayer.id = "atlasCrisisPinsLayer";
            crisisLayer.className = "atlas-crisis-pins-layer";
            screenWorldEl.appendChild(crisisLayer);
        }
        if (!crisisLayer) return;
        const signature = extraNodes.map(n => n.id).join("|");
        if (crisisLayer.dataset.sig !== signature) {
            crisisLayer.dataset.sig = signature;
            crisisLayer.innerHTML = "";
            extraNodes.forEach(nd => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "atlas-pin atlas-pin-crisis";
                btn.dataset.nodeId = nd.id;
                btn.setAttribute("aria-label", `Crisis point: ${nd.pinName}`);
                btn.innerHTML = `
                    <span class="atlas-crisis-pulse" aria-hidden="true"></span>
                    <span class="atlas-crisis-badge" aria-hidden="true">!</span>
                    <span class="atlas-pin-label atlas-crisis-label">${nd.pinName}</span>
                `;
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (dragMoved) return;
                    resetPointerInteraction();
                    if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                    if (typeof window.MAIN_QUEST?.selectCrisisNode === "function") {
                        selectedLocId = "__quest_pin__";
                        window.MAIN_QUEST.selectCrisisNode(nd.id);
                        flyToCoords(nd.pinX, nd.pinY, Math.max(camZoom, 1.05));
                        scheduleRender();
                    }
                });
                crisisLayer.appendChild(btn);
            });
        }
        const btns = crisisLayer.children;
        for (let i = 0; i < btns.length && i < extraNodes.length; i++) {
            const nd = extraNodes[i];
            const wx = (nd.pinX / 100) * mapData.width * camZoom;
            const wy = (nd.pinY / 100) * mapData.height * camZoom;
            btns[i].style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0) scale(${pinScaleStr})`;
        }

        // Render any misdirection decoy pins on the map
        let decoyLayer = document.getElementById("atlasDecoyPinsLayer");
        const decoys = (info && Array.isArray(info.decoys)) ? info.decoys : [];
        if (decoys.length === 0) {
            if (decoyLayer) {
                decoyLayer.innerHTML = "";
                decoyLayer.dataset.sig = "";
            }
        } else {
            if (!decoyLayer && screenWorldEl) {
                decoyLayer = document.createElement("div");
                decoyLayer.id = "atlasDecoyPinsLayer";
                decoyLayer.className = "atlas-decoy-pins-layer";
                screenWorldEl.appendChild(decoyLayer);
            }
            if (decoyLayer) {
                const decoySig = decoys.map(d => d.id).join("|");
                if (decoyLayer.dataset.sig !== decoySig) {
                    decoyLayer.dataset.sig = decoySig;
                    decoyLayer.innerHTML = "";
                    decoys.forEach(d => {
                        const btn = document.createElement("button");
                        btn.type = "button";
                        btn.className = `atlas-pin atlas-pin-mission atlas-pin-decoy${d.isPatriarchPhantom ? " is-patriarch-phantom" : ""}`;
                        btn.dataset.decoyId = d.id;
                        btn.setAttribute("aria-label", d.isPatriarchPhantom ? "Mystery Mark ???" : `Investigation Point: ${d.pinName}`);
                        btn.innerHTML = d.isPatriarchPhantom
                            ? `
                                <span class="atlas-mission-halo" aria-hidden="true"></span>
                                <span class="atlas-pin-mission-badge" aria-hidden="true">
                                    <svg viewBox="0 0 36 36" width="24" height="24" fill="none">
                                        <polygon points="18,2 34,18 18,34 2,18" fill="rgba(42,10,18,0.95)" stroke="#ff5c7c" stroke-width="2.4"/>
                                        <polygon points="18,6 30,18 18,30 6,18" fill="rgba(220,38,38,0.28)" stroke="#f6d170" stroke-width="1.3"/>
                                        <text x="18" y="22.5" text-anchor="middle" fill="#fff5d6" font-size="14" font-weight="800">?</text>
                                    </svg>
                                </span>
                                <span class="atlas-pin-label atlas-mission-label">???</span>
                            `
                            : `
                                <span class="atlas-mission-halo" aria-hidden="true"></span>
                                <span class="atlas-pin-mission-badge" aria-hidden="true">
                                    <svg viewBox="0 0 36 36" width="24" height="24" fill="none">
                                        <polygon points="18,3 33,18 18,33 3,18" fill="rgba(22,36,28,0.92)" stroke="#f6d170" stroke-width="2.2"/>
                                        <polygon points="18,7 29,18 18,29 7,18" fill="rgba(218,165,48,0.22)" stroke="#5eead4" stroke-width="1.2"/>
                                        <path d="M18 10.5v9.2M18 23.8v1.7" stroke="#fff3c4" stroke-width="2.8" stroke-linecap="round"/>
                                    </svg>
                                </span>
                                <span class="atlas-pin-label atlas-mission-label">${d.pinName}</span>
                            `;
                        btn.addEventListener("click", (e) => {
                            e.stopPropagation();
                            if (dragMoved) return;
                            if (d.isPatriarchPhantom) {
                                if (typeof window.MAIN_QUEST?.inspectPatriarchPin === "function") {
                                    window.MAIN_QUEST.inspectPatriarchPin(d);
                                }
                                return;
                            }
                            if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                            const mq = typeof window.MAIN_QUEST?.ensureState === "function" ? window.MAIN_QUEST.ensureState() : null;
                            const isAtDecoy = Boolean(mq && Math.hypot(mq.playerX - d.pinX, mq.playerY - d.pinY) < 1.25);
                            if (isAtDecoy) {
                                if (typeof window.MAIN_QUEST?.inspectDecoy === "function") {
                                    window.MAIN_QUEST.inspectDecoy(d);
                                }
                                return;
                            }
                            selectedLocId = "__decoy_" + d.id;
                            refreshPinStates();
                            flyToCoords(d.pinX, d.pinY, Math.max(camZoom, 1.05));
                            scheduleRender();
                        });
                        decoyLayer.appendChild(btn);
                    });
                }
                const dBtns = decoyLayer.children;
                const mq = typeof window.MAIN_QUEST?.ensureState === "function" ? window.MAIN_QUEST.ensureState() : null;
                for (let i = 0; i < dBtns.length && i < decoys.length; i++) {
                    const d = decoys[i];
                    const wx = (d.pinX / 100) * mapData.width * camZoom;
                    const wy = (d.pinY / 100) * mapData.height * camZoom;
                    dBtns[i].style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0) scale(${pinScaleStr})`;
                    const isAtDecoy = Boolean(d.isPatriarchPhantom || (mq && Math.hypot(mq.playerX - d.pinX, mq.playerY - d.pinY) < 1.25));
                    dBtns[i].classList.toggle("is-ready-here", isAtDecoy);
                    dBtns[i].classList.toggle("is-selected", selectedLocId === "__decoy_" + d.id);
                }
            }
        }
        updatePatriarchHuntHud();
    }

    function updatePatriarchHuntHud() {
        const st = typeof window.MAIN_QUEST?.getPatriarchHuntState === "function"
            ? window.MAIN_QUEST.getPatriarchHuntState()
            : null;
        let hud = document.getElementById("atlasPatriarchHuntHud");
        if (!st || !st.active) {
            if (hud) hud.classList.add("hidden");
            if (viewportEl) viewportEl.classList.remove("is-patriarch-hunt");
            return;
        }
        if (viewportEl) viewportEl.classList.add("is-patriarch-hunt");
        if (!hud && viewportEl) {
            hud = document.createElement("div");
            hud.id = "atlasPatriarchHuntHud";
            hud.className = "atlas-patriarch-hunt-hud";
            viewportEl.appendChild(hud);
        }
        if (!hud) return;
        hud.classList.remove("hidden");
        hud.classList.toggle("is-urgent", Boolean(st.isUrgent));
        hud.innerHTML = `
            <span class="atlas-ph-title">Find the Real Patriarch!</span>
            <span class="atlas-ph-timer">${st.text}</span>
            <span class="atlas-ph-left">${st.remainingPins} / ${st.totalPins} "???" Left</span>
        `;
    }

    function buildFogOverlays() {
        if (!fogLayerEl) return;
        fogLayerEl.innerHTML = "";
        fogNodes.length = 0;
        locFogNodes.clear();
        sortedLocFogEntries.length = 0;
        screenWorldEl?.querySelectorAll(".atlas-fog-label").forEach(n => n.remove());

        for (const zone of mapData.fogZones || []) {
            const isContinent = zone.id === "southern-continent-fog";
            const labelEl = document.createElement("button");
            labelEl.type = "button";
            labelEl.className = `atlas-fog-label is-interactive is-panel-req${isContinent ? " is-continent-fog-label" : ""}`;
            const titleEl = document.createElement("span");
            titleEl.className = "atlas-fog-title";
            titleEl.textContent = zone.label || "???";
            const hintEl = document.createElement("span");
            hintEl.className = "atlas-fog-hint";
            hintEl.textContent = zone.hint || "Sealed by fate";
            labelEl.append(titleEl, hintEl);

            labelEl.addEventListener("click", (e) => {
                e.stopPropagation();
                if (dragMoved) return;
                showFogReqModal(null, { fullHint: zone.hint || "Complete Breakseal Rebirth or defeat Ashen Dao" }, labelEl, "Sealed Region Requirements");
            });

            screenWorldEl?.appendChild(labelEl);
            fogNodes.push({ zone, labelEl });
        }

        // Per-location requirement cards (e.g. "??? Unlock Emberlands")
        sortedLocFogEntries.length = 0;
        for (const loc of mapData.locations || []) {
            if (loc.type !== "province" && loc.type !== "sect") continue;
            const labelEl = document.createElement("button");
            labelEl.type = "button";
            labelEl.className = "atlas-fog-label is-interactive is-panel-req is-local-fog-label";
            labelEl.style.visibility = "hidden";
            const titleEl = document.createElement("span");
            titleEl.className = "atlas-fog-title";
            titleEl.textContent = "???";
            const hintEl = document.createElement("span");
            hintEl.className = "atlas-fog-hint";
            labelEl.append(titleEl, hintEl);

            labelEl.addEventListener("click", (e) => {
                e.stopPropagation();
                if (dragMoved) return;
                const fogState = getLocationFogState(loc);
                if (!fogState.fogged || fogState.hiddenFromContinent) return;
                showFogReqModal(loc, fogState, labelEl);
            });

            screenWorldEl?.appendChild(labelEl);
            const entry = { loc, labelEl, titleEl, hintEl };
            locFogNodes.set(loc.id, entry);
            sortedLocFogEntries.push(entry);
        }
        sortedLocFogEntries.sort((a, b) => {
            const pa = a.loc.id === "mortal-village" ? 0 : (a.loc.type === "province" ? 1 : 2);
            const pb = b.loc.id === "mortal-village" ? 0 : (b.loc.type === "province" ? 1 : 2);
            if (pa !== pb) return pa - pb;
            return (a.loc.y - b.loc.y) || (a.loc.x - b.loc.x);
        });
        markersDirty = true;
    }

    function showFogReqModal(loc, fogState, anchorEl, fallbackTitle) {
        if (loc && loc.type === "province" && loc.id !== "mortal-village" && typeof window.showProvinceReqDialog === "function") {
            const meta = getProvMeta(loc.id);
            if (meta) {
                window.showProvinceReqDialog(anchorEl, meta);
                return;
            }
        }
        const dialog = document.getElementById("cityReqDialog");
        const title = document.getElementById("cityReqDialogTitle");
        const list = document.getElementById("cityReqList");
        const msg = fogState?.fullHint || fogState?.hint || "Unlock requirements pending.";
        if (!dialog || !list) {
            if (typeof window.showToast === "function") window.showToast(msg, true);
            return;
        }
        if (title) {
            title.textContent = fallbackTitle || (loc?.type === "sect" ? "Hidden Sect Requirements" : "Unlock Requirements");
        }
        list.replaceChildren();
        const parts = String(msg).split(/\s*·\s*/).map(s => s.trim()).filter(Boolean);
        const items = parts.length ? parts : [msg];
        for (const text of items) {
            const li = document.createElement("li");
            li.className = "city-req-item is-unmet";
            const status = document.createElement("span");
            status.className = "city-req-status";
            status.textContent = "•";
            status.setAttribute("aria-hidden", "true");
            const label = document.createElement("span");
            label.className = "city-req-text";
            label.textContent = text;
            li.append(status, label);
            list.appendChild(li);
        }
        if (typeof window.toggleAnchoredInfo === "function" && anchorEl) {
            window.toggleAnchoredInfo(anchorEl, dialog, "right");
        } else if (!dialog.open) {
            if (typeof dialog.showModal === "function") dialog.showModal();
            else dialog.show();
        }
    }

    function buildMarkers() {
        if (!screenWorldEl) return;
        // Preserve playerMarkerEl, missionPinEl and fog labels
        screenWorldEl.querySelectorAll(".atlas-pin:not(.atlas-pin-mission), .atlas-region-label, .atlas-water-label").forEach(n => n.remove());
        pinNodes.clear();
        regionNodes.length = 0;
        waterNodes.length = 0;

        // Region labels
        for (const reg of mapData.regions || []) {
            const el = document.createElement("div");
            el.className = "atlas-region-label";
            el.textContent = reg.name;
            screenWorldEl.appendChild(el);
            regionNodes.push({ reg, el });
        }

        // River & sea labels
        for (const water of mapData.waterLabels || []) {
            const el = document.createElement("div");
            el.className = "atlas-water-label";
            el.textContent = water.name;
            screenWorldEl.appendChild(el);
            waterNodes.push({ water, el });
        }

        // Location pins (7 provinces + 8 sects + Ashen Dao Sanctum)
        for (const loc of mapData.locations || []) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `atlas-pin atlas-pin-${loc.type}`;
            btn.dataset.locId = loc.id;
            btn.setAttribute("aria-label", loc.name);

            const badge = document.createElement("span");
            badge.className = "atlas-pin-badge";

            if (loc.type === "province") {
                if (loc.cropped || loc.id === "khairia" || loc.id === "viema") {
                    btn.classList.add("is-cropped-city");
                }
                const img = document.createElement("img");
                img.src = getProvinceIcon(loc.id);
                img.alt = "";
                img.draggable = false;
                badge.appendChild(img);
            } else if (loc.type === "sect") {
                const sect = getSectMeta(loc.id);
                btn.classList.add(`is-${(loc.alignment || sect?.alignment || "neutral").toLowerCase()}`);
                const img = document.createElement("img");
                img.src = sect?.banner || "assets/sects/emerald-bamboo.webp";
                img.alt = "";
                img.draggable = false;
                badge.appendChild(img);
            } else if (loc.type === "sanctum") {
                const img = document.createElement("img");
                const caveCleared = isSanctumCaveDestroyed();
                img.src = caveCleared
                    ? "assets/images/boss_patriarch_ready.webp?v=2"
                    : "assets/images/Main-Quest/sabotage_base8_intact.webp?v=1";
                img.alt = "";
                img.draggable = false;
                badge.appendChild(img);
            } else if (loc.type === "boss") {
                const img = document.createElement("img");
                const bossSprites = {
                    "jiuwei-fox-lair": "assets/images/boss_jiuwei_fox.webp?v=1",
                    "malacor-lair": "assets/images/boss_malacor.webp?v=1",
                    "orochi-lair": "assets/images/boss_orochi.webp?v=1",
                    "manta-ray-lair": "assets/images/boss_manta_ray.webp?v=1",
                    "demonic-lion-north": "assets/images/boss_demonic_lion.webp?v=1",
                    "demonic-lion-south": "assets/images/boss_demonic_lion.webp?v=1",
                    "sun-wisp-lair": "assets/images/sun_wisp_idle.webp?v=1",
                };
                img.src = bossSprites[loc.id] || "assets/images/sun_wisp_idle.webp?v=1";
                img.alt = "";
                img.draggable = false;
                badge.appendChild(img);
            }

            const stateDot = document.createElement("span");
            stateDot.className = "atlas-pin-state";
            badge.appendChild(stateDot);

            const labelEl = document.createElement("span");
            labelEl.className = "atlas-pin-label";
            labelEl.textContent = loc.name;

            btn.append(badge, labelEl);
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (dragMoved) return;
                handleLocationTap(loc);
            });

            screenWorldEl.appendChild(btn);
            const iconImgEl = badge.querySelector("img");
            pinNodes.set(loc.id, { loc, el: btn, labelEl, stateDot, iconImgEl });
        }

        // Player bust marker
        if (!playerMarkerEl) {
            playerMarkerEl = document.createElement("div");
            playerMarkerEl.id = "atlasPlayerMarker";
            playerMarkerEl.className = "atlas-player-marker";
            playerMarkerEl.innerHTML = `
                <span class="atlas-player-name">You</span>
                <span class="atlas-player-seal">
                    <img src="assets/images/monk_player_bust.jpg?v=1" alt="Your Cultivator" draggable="false" />
                </span>
                <span class="atlas-teleport-fx" aria-hidden="true">
                    <svg class="atlas-teleport-ring" viewBox="0 0 64 64" width="60" height="60">
                        <circle cx="32" cy="32" r="27" fill="none" stroke="#e4c26f" stroke-width="2" stroke-dasharray="7 5" />
                        <circle cx="32" cy="32" r="20" fill="none" stroke="#63d9a8" stroke-width="1.6" stroke-dasharray="4 4" />
                        <polygon points="32,8 53,44 11,44" fill="none" stroke="rgba(228,194,111,0.85)" stroke-width="1.2" />
                        <polygon points="32,56 11,20 53,20" fill="none" stroke="rgba(99,217,168,0.8)" stroke-width="1.2" />
                    </svg>
                    <span class="atlas-teleport-pill"></span>
                </span>
                <span class="atlas-teleport-flash" aria-hidden="true"></span>
                <span class="atlas-player-stem" aria-hidden="true"></span>
                <span class="atlas-player-flight-label" aria-hidden="true"></span>
            `;
            screenWorldEl.appendChild(playerMarkerEl);
        }

        // Dotted gold quest trail SVG from player to active Mission Pin
        if (!questTrailSvgEl) {
            const ns = "http://www.w3.org/2000/svg";
            questTrailSvgEl = document.createElementNS(ns, "svg");
            questTrailSvgEl.id = "atlasQuestTrailSvg";
            questTrailSvgEl.setAttribute("class", "atlas-quest-trail-svg");
            questTrailSvgEl.setAttribute("aria-hidden", "true");
            questTrailPolyEl = document.createElementNS(ns, "polyline");
            questTrailPolyEl.setAttribute("fill", "none");
            questTrailPolyEl.setAttribute("stroke", "#f6d170");
            questTrailPolyEl.setAttribute("stroke-width", "2.6");
            questTrailPolyEl.setAttribute("stroke-dasharray", "7 6");
            questTrailPolyEl.setAttribute("stroke-linecap", "round");
            questTrailPolyEl.setAttribute("stroke-linejoin", "round");
            questTrailPolyEl.setAttribute("stroke-opacity", "0.78");
            questTrailPolyEl.style.display = "none";
            questTrailSvgEl.appendChild(questTrailPolyEl);
            questTrailLineEl = document.createElementNS(ns, "line");
            questTrailLineEl.setAttribute("stroke", "#f6d170");
            questTrailLineEl.setAttribute("stroke-width", "2.6");
            questTrailLineEl.setAttribute("stroke-dasharray", "7 6");
            questTrailLineEl.setAttribute("stroke-linecap", "round");
            questTrailLineEl.setAttribute("stroke-opacity", "0.82");
            questTrailSvgEl.appendChild(questTrailLineEl);
            screenWorldEl.prepend(questTrailSvgEl);
        } else if (!questTrailSvgEl.isConnected) {
            screenWorldEl.prepend(questTrailSvgEl);
        }

        // Floating Main Quest Mission Pin (at exact quest pinX/pinY coordinates)
        if (!missionPinEl) {
            missionPinEl = document.createElement("button");
            missionPinEl.id = "atlasMissionPin";
            missionPinEl.type = "button";
            missionPinEl.className = "atlas-pin atlas-pin-mission";
            missionPinEl.setAttribute("aria-label", "Main Quest Mission");
            missionPinEl.innerHTML = `
                <span class="atlas-mission-halo" aria-hidden="true"></span>
                <span class="atlas-pin-mission-badge" aria-hidden="true">
                    <svg viewBox="0 0 36 36" width="24" height="24" fill="none">
                        <polygon points="18,3 33,18 18,33 3,18" fill="rgba(22,36,28,0.92)" stroke="#f6d170" stroke-width="2.2"/>
                        <polygon points="18,7 29,18 18,29 7,18" fill="rgba(218,165,48,0.22)" stroke="#5eead4" stroke-width="1.2"/>
                        <path d="M18 10.5v9.2M18 23.8v1.7" stroke="#fff3c4" stroke-width="2.8" stroke-linecap="round"/>
                    </svg>
                </span>
                <span class="atlas-pin-label atlas-mission-label">Main Quest</span>
            `;
            missionPinEl.addEventListener("click", (e) => {
                e.stopPropagation();
                if (dragMoved) return;
                if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");
                const info = typeof window.MAIN_QUEST?.getActivePinTarget === "function"
                    ? window.MAIN_QUEST.getActivePinTarget()
                    : null;
                if (!info) return;
                if (info.atTarget) {
                    selectedLocId = "__quest_pin__";
                    refreshPinStates();
                    window.MAIN_QUEST.handlePinClick();
                    return;
                }
                const wasSelected = selectedLocId === "__quest_pin__";
                selectedLocId = "__quest_pin__";
                refreshPinStates();
                if (wasSelected) {
                    window.MAIN_QUEST.handlePinClick();
                } else {
                    flyToCoords(info.pinX, info.pinY, Math.max(camZoom, 1.05));
                    scheduleRender();
                }
            });
            screenWorldEl.appendChild(missionPinEl);
        } else if (!missionPinEl.isConnected) {
            screenWorldEl.appendChild(missionPinEl);
        }

        markersDirty = true;
        refreshPinStates();
    }

    function refreshPinStates() {
        const curProvId = (typeof window.gameData !== "undefined" && (window.gameData.currentProvinceId || window.gameData.currentCity)) || "mortal-village";
        const joinedSectId = (typeof window.gameData !== "undefined" && window.gameData.currentSectId) || null;
        const inSanctum = typeof window.isInSanctumMap === "function" && window.isInSanctumMap();

        const activeQuest = typeof window.MAIN_QUEST?.getActivePinTarget === "function"
            ? window.MAIN_QUEST.getActivePinTarget()
            : null;
        const questVillageId = (activeQuest && activeQuest.insideVillage) ? activeQuest.villageLocId : null;

        for (const [id, entry] of pinNodes.entries()) {
            const { loc, el, stateDot } = entry;
            let locked = false;
            let current = false;
            let joined = false;
            const hasVillageQuest = loc.type === "province" && questVillageId === id;

            if (loc.type === "province") {
                const mvFogged = id === "mortal-village" && typeof window.MAIN_QUEST?.isMortalVillageRevealed === "function" && !window.MAIN_QUEST.isMortalVillageRevealed();
                locked = !isProvUnlocked(id) || mvFogged;
                const atProv = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
                    ? window.MAIN_QUEST.isPlayerAtProvince(id)
                    : (curProvId === id);
                current = !mvFogged && !window.gameData?.travelDestination && atProv;
            } else if (loc.type === "sect") {
                locked = loc.contentLockedBy === "breakseal" && !isSanctumRevealed();
                joined = joinedSectId === id;
                const atSect = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
                    ? window.MAIN_QUEST.isPlayerAtProvince(id)
                    : (curProvId === id);
                current = !window.gameData?.travelDestination && atSect;
            } else if (loc.type === "sanctum") {
                locked = !isSanctumRevealed();
                const caveCleared = isSanctumCaveDestroyed();
                if (entry.iconImgEl) {
                    const desiredSrc = caveCleared
                        ? "assets/images/boss_patriarch_ready.webp?v=2"
                        : "assets/images/Main-Quest/sabotage_base8_intact.webp?v=1";
                    if (entry.lastSanctumSrc !== desiredSrc) {
                        entry.iconImgEl.src = desiredSrc;
                        entry.lastSanctumSrc = desiredSrc;
                    }
                }
                if (entry.labelEl) {
                    const desiredLabel = caveCleared ? "Ashen Dao Sanctum" : "Ashen Sanctum Cave";
                    if (entry.labelEl.textContent !== desiredLabel) {
                        entry.labelEl.textContent = desiredLabel;
                    }
                }
                const atSanctum = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
                    ? window.MAIN_QUEST.isPlayerAtProvince("ashen-sanctum")
                    : (curProvId === "ashen-sanctum");
                current = !window.gameData?.travelDestination && atSanctum;
            } else if (loc.type === "boss") {
                locked = !isLocationRevealed(loc);
                const atBoss = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
                    ? window.MAIN_QUEST.isPlayerAtProvince(id)
                    : (curProvId === id);
                current = !window.gameData?.travelDestination && atBoss;
            }

            el.classList.toggle("is-locked", locked);
            el.classList.toggle("is-current", current);
            el.classList.toggle("is-joined", joined);
            el.classList.toggle("is-selected", selectedLocId === id);
            el.classList.toggle("has-active-quest", hasVillageQuest);

            if (stateDot) {
                if (loc.type === "province" && locked) {
                    stateDot.innerHTML = `<i class="fa-solid fa-lock" aria-hidden="true"></i>`;
                    stateDot.className = "atlas-pin-state is-lock";
                } else if (current) {
                    stateDot.innerHTML = "";
                    stateDot.className = "atlas-pin-state is-here";
                } else {
                    stateDot.innerHTML = "";
                    stateDot.className = "atlas-pin-state";
                }
            }
        }
        if (missionPinEl) {
            missionPinEl.classList.toggle("is-selected", selectedLocId === "__quest_pin__");
        }
        markersDirty = true;
        updateSelectionBar();
    }

    const CARAVAN_LOCK_ZOOM = 1.0;

    function isCaravanActive() {
        return Boolean(typeof window.MAIN_QUEST?.isCaravanEscortActive === "function" && window.MAIN_QUEST.isCaravanEscortActive());
    }

    function isZoomLocked() {
        return Boolean(layers.lockZoom || isCaravanActive());
    }

    function handleLocationTap(loc) {
        if (!isLocationRevealed(loc)) return;
        if (isCaravanActive()) {
            if (typeof window.showToast === "function") window.showToast("Finish escorting the Supply Caravan first!", true);
            return;
        }
        const wasAlreadySelected = selectedLocId === loc.id;
        selectedLocId = loc.id;
        refreshPinStates();
        if (typeof window.playUiSfx === "function") window.playUiSfx("subtab");

        if (wasAlreadySelected) {
            enterLocation(loc);
        } else {
            flyToLocation(loc.id, Math.max(camZoom, loc.type === "sanctum" ? 1.2 : 1.05));
            scheduleRender();
        }
    }

    function enterLocation(loc) {
        if (!loc) return;
        if (isCaravanActive()) {
            if (typeof window.showToast === "function") window.showToast("Finish escorting the Supply Caravan first!", true);
            return;
        }
        if (loc.type === "province") {
            const atProv = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
                ? window.MAIN_QUEST.isPlayerAtProvince(loc.id)
                : (!window.gameData?.travelDestination && (window.gameData?.currentProvinceId || window.gameData?.currentCity || "mortal-village") === loc.id);
            const villageQuest = typeof window.MAIN_QUEST?.getVillageQuestTarget === "function"
                ? window.MAIN_QUEST.getVillageQuestTarget(loc.id)
                : null;
            if (villageQuest && !atProv && isProvUnlocked(loc.id)) {
                if (typeof window.travelToProvinceById === "function") {
                    window.travelToProvinceById(loc.id);
                } else if (typeof window.showToast === "function") {
                    window.showToast(`Travel to ${loc.name} first before completing this quest.`, true);
                }
                return;
            }
            if (typeof window.openProvincePanel === "function") {
                window.openProvincePanel(loc.id);
            }
        } else if (loc.type === "sect") {
            if (loc.contentLockedBy === "breakseal" && !isSanctumRevealed()) {
                if (typeof window.showToast === "function") window.showToast("Complete Breakseal Rebirth to reach the Beyond-Ashen sects.", true);
                return;
            }
            if (typeof window.openSectPanel === "function") {
                window.openSectPanel(loc.id);
            }
        } else if (loc.type === "sanctum") {
            if (!isSanctumRevealed()) {
                if (typeof window.showToast === "function") window.showToast("Complete Breakseal Rebirth to dispel the Ashen Dao mist.", true);
                return;
            }
            if (!isSanctumCaveDestroyed()) {
                if (typeof window.showToast === "function") window.showToast("Destroy the Patriarch's Volcanic Cave in Quest 374 first to force him out!", true);
                return;
            }
            // Inspect boss dossier from anywhere WITHOUT teleporting the player
            if (typeof window.openBossDossier === "function") window.openBossDossier();
        } else if (loc.type === "boss") {
            if (loc.id === "sun-wisp-lair") {
                if (typeof window.SOUTHERN_EXPANSION?.openSunWispDossier === "function") {
                    window.SOUTHERN_EXPANSION.openSunWispDossier();
                }
            } else if (typeof window.WORLD_BOSSES?.openBossDossier === "function") {
                window.WORLD_BOSSES.openBossDossier(loc.bossId || loc.id);
            }
        }
    }

    function updateActiveQuestTimerDisplay() {
        const timerBadge = document.getElementById("atlasChallengeTimerBadge");
        const timer = typeof window.MAIN_QUEST?.getActiveQuestTimer === "function"
            ? window.MAIN_QUEST.getActiveQuestTimer()
            : null;

        if (!timer || timer.expired) {
            if (timerBadge) {
                timerBadge.classList.add("hidden");
                timerBadge.textContent = "";
            }
            return;
        }

        if (timerBadge) {
            timerBadge.classList.remove("hidden");
            timerBadge.classList.toggle("is-urgent", Boolean(timer.isUrgent));
            const icon = timer.isUrgent ? "⏳" : "⏱";
            const nextHtml = `<span aria-hidden="true">${icon}</span> <span>${timer.label}</span>`;
            if (lastTimerBadgeHtml !== nextHtml) {
                timerBadge.innerHTML = nextHtml;
                lastTimerBadgeHtml = nextHtml;
            }
        }

        if (selectedLocId === "__quest_pin__" && barNameEl) {
            const info = typeof window.MAIN_QUEST?.getActivePinTarget === "function"
                ? window.MAIN_QUEST.getActivePinTarget()
                : null;
            if (info?.mission?.title) {
                barNameEl.textContent = `${info.mission.title} [${timer.text}]`;
            }
        }
    }

    function updateSelectionBar() {
        if (!barEl || !barNameEl || !barSubEl || !barBtnEl) return;
        if (selectedLocId && selectedLocId.startsWith("__decoy_")) {
            const decoyId = selectedLocId.replace("__decoy_", "");
            const info = typeof window.MAIN_QUEST?.getActivePinTarget === "function" ? window.MAIN_QUEST.getActivePinTarget() : null;
            const decoy = info?.decoys?.find(d => d.id === decoyId);
            if (!decoy) {
                selectedLocId = null;
                barEl.classList.add("hidden");
                return;
            }
            barEl.classList.remove("hidden");
            barNameEl.textContent = `${info.mission.title} : Investigation`;
            const mq = typeof window.MAIN_QUEST?.ensureState === "function" ? window.MAIN_QUEST.ensureState() : null;
            const isAtDecoy = Boolean(mq && Math.hypot(mq.playerX - decoy.pinX, mq.playerY - decoy.pinY) < 1.25);
            const travelDays = getProvinceTravelDays(mq?.playerX || 16.5, mq?.playerY || 22.0, decoy.pinX, decoy.pinY) || 1;
            const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
            if (isAtDecoy) {
                barSubEl.textContent = `${decoy.pinName} : Arrived`;
                barBtnEl.textContent = "Search Area";
                barBtnEl.onclick = () => {
                    if (typeof window.MAIN_QUEST?.inspectDecoy === "function") {
                        window.MAIN_QUEST.inspectDecoy(decoy);
                    }
                };
            } else {
                barSubEl.textContent = tpNow ? `${decoy.pinName} : Teleport (1s)` : `${decoy.pinName} : ${travelDays}d walk`;
                barBtnEl.textContent = tpNow ? "Teleport to Pin" : `Walk (${travelDays}d)`;
                barBtnEl.onclick = () => {
                    if (mq) {
                        mq.playerX = decoy.pinX;
                        mq.playerY = decoy.pinY;
                        refreshPinStates();
                        if (typeof window.showToast === "function") window.showToast(`Arrived at ${decoy.pinName}.`);
                        if (typeof window.MAIN_QUEST?.inspectDecoy === "function") {
                            setTimeout(() => window.MAIN_QUEST.inspectDecoy(decoy), 100);
                        }
                    }
                };
            }
            updateActiveQuestTimerDisplay();
            return;
        }

        if (selectedLocId && selectedLocId.startsWith("__wanderer_")) {
            const wId = selectedLocId.replace("__wanderer_", "");
            const api = window.WANDERING_CULTIVATORS;
            const w = api?.getRawWanderers?.().find(item => item.id === wId);
            if (!w || w.fadingOut) {
                selectedLocId = null;
                barEl.classList.add("hidden");
                return;
            }
            barEl.classList.remove("hidden");
            barNameEl.textContent = w.name;
            const pCoords = getPlayerCoordsPct();
            const dist = Math.hypot(w.x - pCoords.x, w.y - pCoords.y);
            const isNear = dist <= (api.PROXIMITY_THRESHOLD || 1.8);
            const isTravelingToHim = Boolean(api.isTravelingTo?.(w.id));
            const travelDays = Math.max(1, Math.round(dist * 1.5));
            const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
            const realmBadge = api.getRealmBadgeForWanderer?.(w) || w.title;

            if (isTravelingToHim) {
                const remDays = api.getTravelDaysRemaining?.() || 1;
                barSubEl.textContent = `${w.title} (${realmBadge}) · Walking (${remDays}d left)`;
                barBtnEl.textContent = `Walking (${remDays}d)`;
                barBtnEl.onclick = () => centerOnPlayer(true);
            } else if (isNear) {
                barSubEl.textContent = `${w.title} (${realmBadge}) · Close by · Ready to challenge`;
                barBtnEl.textContent = `Challenge Cultivator`;
                barBtnEl.onclick = () => {
                    api.openEncounterDialog(w, false);
                };
            } else {
                barSubEl.textContent = `${w.title} (${realmBadge}) · ${tpNow ? "Teleport (0d)" : `${travelDays}d travel`}`;
                barBtnEl.textContent = tpNow ? "Teleport Here" : `Travel Here (${travelDays}d)`;
                barBtnEl.onclick = () => {
                    api.startTravelToWanderer(w.id);
                };
            }
            return;
        }

        if (selectedLocId === "__quest_pin__") {
            const info = typeof window.MAIN_QUEST?.getActivePinTarget === "function"
                ? window.MAIN_QUEST.getActivePinTarget()
                : null;
            if (!info) {
                selectedLocId = null;
                barEl.classList.add("hidden");
                return;
            }
            barEl.classList.remove("hidden");
            const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
            const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
            barNameEl.textContent = `${info.mission.title}`;
            updateActiveQuestTimerDisplay();

            if (tpState?.destId === "__quest_pin__") {
                barSubEl.textContent = `Teleporting : ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s`;
                barBtnEl.textContent = "Teleporting...";
                barBtnEl.onclick = () => centerOnPlayer(true);
            } else if (info.isTravelingQuest) {
                const remDays = Math.max(1, Math.ceil(window.gameData?.mainQuest?.travel?.daysRemaining || 0));
                barSubEl.textContent = `${info.pinName} : Walking (${remDays}d left)`;
                barBtnEl.textContent = `Walking (${remDays}d)`;
                barBtnEl.onclick = () => centerOnPlayer(true);
            } else if (!info.locUnlocked) {
                barSubEl.textContent = info.statusText;
                barBtnEl.textContent = "View Requirements";
                barBtnEl.onclick = () => {
                    if (typeof window.MAIN_QUEST?.handlePinClick === "function") {
                        window.MAIN_QUEST.handlePinClick();
                    }
                };
            } else if (info.atTarget) {
                barSubEl.textContent = `${info.pinName} : Arrived`;
                barBtnEl.textContent = info.actionLabel || "Speak";
                barBtnEl.onclick = () => {
                    if (typeof window.MAIN_QUEST?.handlePinClick === "function") {
                        window.MAIN_QUEST.handlePinClick();
                    }
                };
            } else {
                barSubEl.textContent = tpNow
                    ? `${info.pinName} : Teleport (1s)`
                    : `${info.pinName} : ${info.travelDaysEst}d walk`;
                barBtnEl.textContent = tpNow ? "Teleport to Pin" : `Walk (${info.travelDaysEst}d)`;
                barBtnEl.onclick = () => {
                    if (typeof window.MAIN_QUEST?.handlePinClick === "function") {
                        window.MAIN_QUEST.handlePinClick();
                    }
                };
            }
            return;
        }
        const loc = selectedLocId ? getLocationById(selectedLocId) : null;
        if (!loc || !isLocationRevealed(loc)) {
            barEl.classList.add("hidden");
            return;
        }
        barEl.classList.remove("hidden");
        barNameEl.textContent = loc.name;

        const curId = window.gameData?.currentProvinceId || window.gameData?.currentCity || "mortal-village";
        const isHere = typeof window.MAIN_QUEST?.isPlayerAtProvince === "function"
            ? window.MAIN_QUEST.isPlayerAtProvince(loc.id)
            : (!window.gameData?.travelDestination && curId === loc.id);
        const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
        const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
        const mqPos = typeof window.MAIN_QUEST?.getPlayerCoordsOverride === "function" ? window.MAIN_QUEST.getPlayerCoordsOverride() : null;
        let days = tpNow ? 0 : getDynamicTravelDays(curId, loc.id);
        if (!tpNow && !isHere && loc.type === "province" && mqPos && Number.isFinite(mqPos.x) && Number.isFinite(mqPos.y)) {
            const pxDist = Math.hypot(((loc.x - mqPos.x) / 100) * 2200, ((loc.y - mqPos.y) / 100) * 2641);
            days = Math.max(30, Math.min(120, Math.round(30 + pxDist / 20)));
        }
        const tpHereText = tpState?.destId === loc.id
            ? `Teleporting · ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s`
            : "";

        if (loc.type === "province") {
            const locked = !isProvUnlocked(loc.id);
            const villageQuest = typeof window.MAIN_QUEST?.getVillageQuestTarget === "function"
                ? window.MAIN_QUEST.getVillageQuestTarget(loc.id)
                : null;
            if (tpHereText) {
                barSubEl.textContent = tpHereText;
            } else if (window.gameData?.travelDestination === loc.id) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            } else if (locked) {
                barSubEl.textContent = "Sealed · Check requirements";
            } else if (villageQuest) {
                barSubEl.textContent = isHere
                    ? `Talk to ${villageQuest.npc} in Villagers`
                    : `${villageQuest.mission.title} · ${tpNow ? "Teleport · 0d" : `${days}d travel`}`;
            } else if (isHere) {
                barSubEl.textContent = loc.continent === "south" ? "Current City" : "Current Village";
            } else {
                const realmLabel = loc.continent === "south" ? "Beyond-Ashen City" : "Mortal Realm Village";
                const fromLoc = getLocationById(curId);
                const voyageTag = !tpNow && fromLoc && (fromLoc.continent === "south") !== (loc.continent === "south") ? " · voyage" : "";
                barSubEl.textContent = tpNow
                    ? `${realmLabel} · Teleport · 0d`
                    : `${realmLabel} · ${days}d travel${voyageTag}`;
            }
            barBtnEl.textContent = villageQuest && !isHere && !locked
                ? (tpNow ? "Teleport · 0d" : `Travel (${days}d)`)
                : (loc.continent === "south" ? "Enter city" : "Enter village");
        } else if (loc.type === "sect") {
            const sect = getSectMeta(loc.id);
            const joined = window.gameData?.currentSectId === loc.id;
            if (tpHereText) {
                barSubEl.textContent = tpHereText;
            } else if (window.gameData?.travelDestination === loc.id) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            } else {
                const fromLoc = getLocationById(curId);
                const voyageTag = fromLoc && (fromLoc.continent === "south") !== (loc.continent === "south") ? " voyage" : " travel";
                barSubEl.textContent = `${sect?.alignment || loc.alignment || "Sect"} · ${joined ? "Joined" : (isHere ? "Here" : (tpNow ? "Teleport · 0d" : `${days}d${voyageTag}`))}`;
            }
            barBtnEl.textContent = "Enter sect";
        } else if (loc.type === "boss") {
            if (tpHereText) {
                barSubEl.textContent = tpHereText;
            } else if (window.gameData?.travelDestination === loc.id) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            } else {
                barSubEl.textContent = isHere
                    ? "Boss Here · Ready to challenge"
                    : (tpNow ? "Major Hunt Boss · Teleport · 0d" : `Major Hunt Boss · ${days}d travel`);
            }
            barBtnEl.textContent = "Inspect boss";
        } else {
            const caveCleared = isSanctumCaveDestroyed();
            barNameEl.textContent = caveCleared ? loc.name : "Ashen Sanctum Cave";
            if (tpHereText) {
                barSubEl.textContent = tpHereText;
            } else if (window.gameData?.travelDestination === loc.id) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            } else if (!caveCleared) {
                barSubEl.textContent = isHere
                    ? "Sealed Cave · Complete Quest 374 to expose the Patriarch"
                    : (tpNow ? "Sealed Volcanic Cave · Teleport · 0d" : `Sealed Volcanic Cave · ${days}d travel`);
            } else {
                barSubEl.textContent = isHere
                    ? "At Sanctum · +50% Qi Richness"
                    : (tpNow ? "Forbidden Sanctum · Teleport · 0d" : `Forbidden Sanctum · ${days}d travel`);
            }
            barBtnEl.textContent = caveCleared ? "Inspect boss" : "Cave sealed";
        }

        barBtnEl.onclick = () => enterLocation(loc);
    }

    function flyToLocation(id, zoom = null) {
        if (isCaravanActive()) return;
        const loc = getLocationById(id);
        if (!loc) return;
        const wp = getWorldPx(loc);
        const nextZoom = isZoomLocked()
            ? camZoom
            : (zoom !== null ? Math.max(getMinZoom(), Math.min(mapData.maxZoom || 3.4, zoom)) : Math.max(camZoom, 1.0));
        targetCam = {
            x: wp.x,
            y: wp.y,
            zoom: nextZoom
        };
        velX = 0;
        velY = 0;
        scheduleRender();
    }

    function flyToCoords(xPct, yPct, zoom = null) {
        if (!Number.isFinite(xPct) || !Number.isFinite(yPct)) return;
        const nextZoom = isCaravanActive()
            ? Math.max(getMinZoom(), CARAVAN_LOCK_ZOOM)
            : (isZoomLocked()
                ? camZoom
                : (zoom !== null ? Math.max(getMinZoom(), Math.min(mapData.maxZoom || 3.4, zoom)) : Math.max(camZoom, 1.05)));
        targetCam = {
            x: (xPct / 100) * mapData.width,
            y: (yPct / 100) * mapData.height,
            zoom: nextZoom
        };
        velX = 0;
        velY = 0;
        scheduleRender();
    }

    function zoomBy(factor, centerX = null, centerY = null) {
        if (isCaravanActive()) {
            const esc = getEscortRefFast();
            if (esc) {
                camX = (esc.caravanX / 100) * mapData.width;
                camY = (esc.caravanY / 100) * mapData.height;
            }
            camZoom = Math.max(getMinZoom(), CARAVAN_LOCK_ZOOM);
            targetCam = null;
            clampCamera();
            applyTransformAndProject();
            return;
        }
        if (layers.lockZoom) return;
        targetCam = null;
        const { w, h } = getViewportSize();
        const cx = centerX !== null ? centerX : w / 2;
        const cy = centerY !== null ? centerY : h / 2;
        const before = screenToWorld(cx, cy);
        const minZ = getMinZoom();
        const maxZ = mapData.maxZoom || 3.4;
        camZoom = Math.max(minZ, Math.min(maxZ, camZoom * factor));
        const after = screenToWorld(cx, cy);
        camX += before.x - after.x;
        camY += before.y - after.y;
        clampCamera();
        applyTransformAndProject();
    }

    function centerOnPlayer(smooth = true) {
        if (isCaravanActive()) {
            const esc = getEscortRefFast();
            if (esc) {
                const wx = (esc.caravanX / 100) * mapData.width;
                const wy = (esc.caravanY / 100) * mapData.height;
                const z = Math.max(getMinZoom(), CARAVAN_LOCK_ZOOM);
                if (smooth) {
                    targetCam = { x: wx, y: wy, zoom: z };
                    velX = 0;
                    velY = 0;
                    scheduleRender();
                } else {
                    camX = wx;
                    camY = wy;
                    camZoom = z;
                    clampCamera();
                    applyTransformAndProject();
                }
            }
            return;
        }
        const pos = getPlayerCoordsPct();
        const wx = (pos.x / 100) * mapData.width;
        const wy = (pos.y / 100) * mapData.height;
        const { w } = getViewportSize();
        const preferredZoom = isZoomLocked() ? camZoom : Math.max(getMinZoom(), w < 640 ? 0.92 : 1.02);
        if (smooth) {
            targetCam = { x: wx, y: wy, zoom: preferredZoom };
            velX = 0;
            velY = 0;
            scheduleRender();
        } else {
            camX = wx;
            camY = wy;
            camZoom = preferredZoom;
            clampCamera();
            applyTransformAndProject();
        }
    }

    function toggleDrawer(force) {
        drawerOpen = typeof force === "boolean" ? force : !drawerOpen;
        if (drawerEl) drawerEl.classList.toggle("hidden", !drawerOpen);
        if (drawerOpen) renderDrawerBody();
    }

    function setDrawerTab(tab) {
        activeDrawerTab = tab;
        drawerEl?.querySelectorAll(".atlas-drawer-tab").forEach(btn => {
            btn.classList.toggle("is-active", btn.dataset.tab === tab);
        });
        renderDrawerBody();
    }

    function renderDrawerBody() {
        if (!drawerBodyEl) return;
        if (activeDrawerTab === "layers") {
            const defs = [
                { key: "placeNames", label: "Place names" },
                { key: "regionNames", label: "Region names" },
                { key: "waterLabels", label: "River & sea names" },
                { key: "reqPanels", label: "Requirements panels" },
                { key: "lockZoom", label: "Lock zoom" }
            ];
            drawerBodyEl.innerHTML = defs.map(d => `
                <label class="atlas-layer-row">
                    <input type="checkbox" data-layer="${d.key}" ${layers[d.key] ? "checked" : ""} />
                    <span class="atlas-checkbox-box" aria-hidden="true"></span>
                    <span class="atlas-layer-label">${d.label}</span>
                </label>
            `).join("");
            drawerBodyEl.querySelectorAll("input[data-layer]").forEach(input => {
                input.addEventListener("change", () => {
                    const key = input.dataset.layer;
                    layers[key] = input.checked;
                    saveLayers();
                    markersDirty = true;
                    applyTransformAndProject();
                });
            });
        } else if (activeDrawerTab === "places") {
            const visibleInContinent = l => !(l.continent === "south" && !isSanctumRevealed());
            const provinces = (mapData.locations || []).filter(l => l.type === "province" && visibleInContinent(l));
            const sects = (mapData.locations || []).filter(l => l.type === "sect" && visibleInContinent(l));
            const bosses = (mapData.locations || []).filter(l => l.type === "boss" && visibleInContinent(l));
            const sanctums = (mapData.locations || []).filter(l => l.type === "sanctum" && isSanctumRevealed());
            const makeGroup = (title, items) => {
                if (!items.length) return "";
                return `
                    <div class="atlas-places-group">
                        <div class="atlas-places-heading">${title}</div>
                        ${items.map(l => {
                            const st = getLocationFogState(l);
                            const fogged = st.fogged;
                            return `<button type="button" class="atlas-place-item${fogged ? " is-locked" : ""}" data-jump="${l.id}">
                                <span>${fogged ? "???" : l.name}</span>
                                <small>${fogged ? (st.hint || "Locked") : (l.alignment || (l.type === "sanctum" || l.type === "boss" ? "Boss" : "Open"))}</small>
                            </button>`;
                        }).join("")}
                    </div>
                `;
            };
            drawerBodyEl.innerHTML = makeGroup("Villages & Cities", provinces) + makeGroup("Great Sects", sects) + makeGroup("World Bosses", bosses) + makeGroup("Forbidden Land", sanctums);
            drawerBodyEl.querySelectorAll("button[data-jump]").forEach(btn => {
                btn.addEventListener("click", () => {
                    if (isCaravanActive()) {
                        if (typeof window.showToast === "function") window.showToast("Finish escorting the Supply Caravan first!", true);
                        toggleDrawer(false);
                        return;
                    }
                    const id = btn.dataset.jump;
                    const loc = getLocationById(id);
                    if (loc && isLocationRevealed(loc)) {
                        selectedLocId = id;
                    } else {
                        selectedLocId = null;
                    }
                    refreshPinStates();
                    flyToLocation(id, Math.max(camZoom, 1.15));
                    toggleDrawer(false);
                });
            });
        } else {
            drawerBodyEl.innerHTML = `
                <div class="atlas-dir-panel">
                    <p>Drag freely with one finger or mouse to explore the realm. Pinch or scroll to zoom in with crisp HD detail.</p>
                    <button type="button" class="atlas-dir-btn" id="atlasGoPlayerBtn">Locate My Character</button>
                    <button type="button" class="atlas-dir-btn" id="atlasFitWorldBtn">View Full Continent</button>
                    <button type="button" class="atlas-dir-btn" id="atlasGoSectsBtn">Focus Ten-Thousand Peaks</button>
                    ${isBreaksealDone() ? `<button type="button" class="atlas-dir-btn is-accent" id="atlasGoSanctumBtn">Focus Ashen Dao</button>` : `<p class="atlas-dir-hint">Ashen Dao lies veiled in mist until Breakseal Rebirth.</p>`}
                </div>
            `;
            drawerBodyEl.querySelector("#atlasGoPlayerBtn")?.addEventListener("click", () => { centerOnPlayer(true); toggleDrawer(false); });
            drawerBodyEl.querySelector("#atlasFitWorldBtn")?.addEventListener("click", () => { fitWholeMap(); toggleDrawer(false); });
            drawerBodyEl.querySelector("#atlasGoSectsBtn")?.addEventListener("click", () => { flyToLocation("mount-hua-sect", 0.98); toggleDrawer(false); });
            drawerBodyEl.querySelector("#atlasGoSanctumBtn")?.addEventListener("click", () => { flyToLocation("ashen-sanctum", 1.25); toggleDrawer(false); });
        }
    }

    function fitWholeMap() {
        if (isCaravanActive()) {
            centerOnPlayer(true);
            return;
        }
        const { w, h } = getViewportSize();
        const cover = Math.max(w / mapData.width, h / mapData.height);
        targetCam = {
            x: mapData.width / 2,
            y: mapData.height / 2,
            zoom: isZoomLocked() ? camZoom : Math.max(getMinZoom(), cover)
        };
        velX = 0;
        velY = 0;
        scheduleRender();
    }

    function resetPointerInteraction() {
        activePointers.clear();
        isDragging = false;
        dragMoved = false;
        pinchState = null;
        if (viewportEl) viewportEl.classList.remove("is-dragging");
    }

    function bindInputEvents() {
        if (!viewportEl) return;

        viewportEl.addEventListener("pointerdown", (e) => {
            // Ignore clicks inside controls/drawer/bar/overlays
            if (e.target.closest(".atlas-drawer, .atlas-bottom-bar, .atlas-hud-btn, .atlas-zoom-controls, .mq-map-tracker, .map-actions, .sect-detail-overlay, .boss-dossier-panel, #huntOverlay")) {
                return;
            }
            if (isCaravanActive()) {
                return;
            }
            const now = performance.now();
            // Clear any orphaned pointers whose pointerup was lost (e.g., modal/tab/detached pin)
            if (activePointers.size > 0 && now - lastPointerActivityAt > 1200) {
                resetPointerInteraction();
            }
            lastPointerActivityAt = now;
            targetCam = null;
            velX = 0;
            velY = 0;

            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (activePointers.size === 1) {
                isDragging = true;
                dragMoved = false;
                dragStart = { x: e.clientX, y: e.clientY, camX, camY };
                lastPointer = { x: e.clientX, y: e.clientY, t: now };
                viewportEl.classList.add("is-dragging");
            } else if (activePointers.size === 2) {
                isDragging = false;
                const pts = Array.from(activePointers.values());
                const mid = clientToViewport((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
                const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
                pinchState = {
                    startDist: dist,
                    startZoom: camZoom,
                    worldMid: screenToWorld(mid.x, mid.y)
                };
            }
        });

        viewportEl.addEventListener("pointermove", (e) => {
            if (!activePointers.has(e.pointerId)) return;
            lastPointerActivityAt = performance.now();
            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (pinchState && activePointers.size >= 2) {
                if (isZoomLocked()) return;
                dragMoved = true;
                targetCam = null;
                velX = 0;
                velY = 0;
                const pts = Array.from(activePointers.values());
                const mid = clientToViewport((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
                const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
                const nextZoom = pinchState.startZoom * (dist / pinchState.startDist);
                camZoom = Math.max(getMinZoom(), Math.min(mapData.maxZoom || 3.4, nextZoom));
                const { w, h } = getViewportSize();
                camX = pinchState.worldMid.x - (mid.x - w / 2) / camZoom;
                camY = pinchState.worldMid.y - (mid.y - h / 2) / camZoom;
                clampCamera();
                scheduleRender();
            } else if (isDragging && activePointers.size === 1) {
                const dx = e.clientX - dragStart.x;
                const dy = e.clientY - dragStart.y;
                const moveThresh = e.target.closest(".atlas-pin, .atlas-fog-label") ? 12 : 7;
                if (!dragMoved && Math.hypot(dx, dy) > moveThresh) {
                    dragMoved = true;
                    try { viewportEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
                }
                if (dragMoved) {
                    const uiScale = getUiScale();
                    const now = performance.now();
                    const dt = Math.max(0.008, (now - lastPointer.t) / 1000);
                    velX = -((e.clientX - lastPointer.x) / uiScale) / dt;
                    velY = -((e.clientY - lastPointer.y) / uiScale) / dt;
                    lastPointer = { x: e.clientX, y: e.clientY, t: now };

                    camX = dragStart.camX - (dx / uiScale) / camZoom;
                    camY = dragStart.camY - (dy / uiScale) / camZoom;
                    clampCamera();
                    updateStageTransformOnly();
                }
            }
        });

        const endPointer = (e) => {
            if (!activePointers.has(e.pointerId)) return;
            const wasSingleTap = activePointers.size === 1 && !dragMoved && !pinchState;
            activePointers.delete(e.pointerId);

            if (activePointers.size < 2) {
                pinchState = null;
            }
            if (activePointers.size === 0) {
                isDragging = false;
                viewportEl.classList.remove("is-dragging");
                if (wasSingleTap) {
                    const now = performance.now();
                    const onPin = Boolean(e.target.closest(".atlas-pin, .atlas-fog-label"));
                    if (!onPin) {
                        const pt = clientToViewport(e.clientX, e.clientY);
                        if (now - lastTapTime < 300 && Math.hypot(pt.x - lastTapPos.x, pt.y - lastTapPos.y) < 36) {
                            if (!isZoomLocked()) zoomBy(1.55, pt.x, pt.y);
                            lastTapTime = 0;
                        } else {
                            lastTapTime = now;
                            lastTapPos = { x: pt.x, y: pt.y };
                            if (selectedLocId) {
                                selectedLocId = null;
                                refreshPinStates();
                            }
                        }
                    }
                } else if (dragMoved) {
                    // Launch smooth inertia glide
                    const speed = Math.hypot(velX, velY);
                    if (speed > 20) {
                        const maxSpeed = 1600;
                        if (speed > maxSpeed) {
                            velX = (velX / speed) * maxSpeed;
                            velY = (velY / speed) * maxSpeed;
                        }
                        scheduleRender();
                    }
                }
                setTimeout(() => { dragMoved = false; }, 20);
            }
        };

        viewportEl.addEventListener("pointerup", endPointer);
        viewportEl.addEventListener("pointercancel", endPointer);
        viewportEl.addEventListener("lostpointercapture", endPointer);
        window.addEventListener("pointerup", endPointer);
        window.addEventListener("pointercancel", endPointer);
        window.addEventListener("blur", resetPointerInteraction);
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) resetPointerInteraction();
        });

        viewportEl.addEventListener("wheel", (e) => {
            if (e.target.closest(".atlas-drawer, .mq-map-tracker, .sect-detail-overlay, .boss-dossier-panel, #huntOverlay, .map-action-menu")) return;
            e.preventDefault();
            if (isZoomLocked()) return;
            const pt = clientToViewport(e.clientX, e.clientY);
            const factor = e.deltaY < 0 ? 1.16 : 0.86;
            zoomBy(factor, pt.x, pt.y);
        }, { passive: false });

        window.addEventListener("resize", () => {
            if (!initialized) return;
            refreshViewportSize();
            markersDirty = true;
            clampCamera();
            applyTransformAndProject();
        });
    }

    function createDomStructure(root) {
        root.classList.add("atlas-mode");
        viewportEl = document.getElementById("unifiedWorldMap");
        if (!viewportEl) {
            viewportEl = document.createElement("div");
            viewportEl.id = "unifiedWorldMap";
            viewportEl.className = "atlas-viewport";
            viewportEl.setAttribute("aria-label", "Unified Mortal Realm interactive world map");
            viewportEl.innerHTML = `
                <div id="atlasStage" class="atlas-stage">
                    <img id="atlasBgImg" class="atlas-bg-img atlas-bg-top${mapData.southImage ? "" : " is-single-map"}" src="${mapData.image}" alt="Hand-inked parchment world map of the Mortal & Beyond-Ashen Realms" draggable="false" decoding="async" />
                    <img id="atlasSouthImg" class="atlas-bg-img atlas-bg-south${mapData.southImage ? "" : " hidden"}" src="${mapData.southImage || ""}" alt="Hand-inked parchment world map of the Beyond-Ashen Southern Continent" draggable="false" decoding="async" />
                    <div id="atlasFogLayer" class="atlas-fog-layer" aria-hidden="true"></div>
                </div>
                <div id="atlasPinsOverlay" class="atlas-pins-overlay">
                    <div id="atlasScreenWorld" class="atlas-screen-world"></div>
                </div>
                <div class="atlas-hud-top-left">
                    <button type="button" id="atlasDrawerBtn" class="atlas-hud-btn" aria-label="Open map layers and places" title="Map layers & places">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                            <polyline points="2 12 12 17 22 12"></polyline>
                            <polyline points="2 17 12 22 22 17"></polyline>
                        </svg>
                    </button>
                    <button type="button" id="atlasCenterBtn" class="atlas-hud-btn" aria-label="Center on your character" title="Center on me">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="7"></circle>
                            <circle cx="12" cy="12" r="2" fill="currentColor"></circle>
                            <line x1="12" y1="2" x2="12" y2="5"></line>
                            <line x1="12" y1="19" x2="12" y2="22"></line>
                            <line x1="2" y1="12" x2="5" y2="12"></line>
                            <line x1="19" y1="12" x2="22" y2="12"></line>
                        </svg>
                    </button>
                </div>
                <aside id="atlasDrawer" class="atlas-drawer hidden" aria-label="World map layers and navigation">
                    <div class="atlas-drawer-head">
                        <span class="atlas-drawer-title">${mapData.title || "Mortal Realm"}</span>
                        <button type="button" id="atlasDrawerClose" class="atlas-drawer-close" aria-label="Close">×</button>
                    </div>
                    <div class="atlas-drawer-tabs" role="tablist">
                        <button type="button" class="atlas-drawer-tab is-active" data-tab="layers">Layers</button>
                        <button type="button" class="atlas-drawer-tab" data-tab="places">Places</button>
                        <button type="button" class="atlas-drawer-tab" data-tab="directions">Guide</button>
                    </div>
                    <div id="atlasDrawerBody" class="atlas-drawer-body"></div>
                </aside>
                <div class="atlas-zoom-controls" aria-label="Map zoom controls">
                    <button type="button" id="atlasZoomIn" class="atlas-zoom-btn" aria-label="Zoom in">+</button>
                    <span id="atlasZoomBadge" class="atlas-zoom-badge">90%</span>
                    <button type="button" id="atlasZoomOut" class="atlas-zoom-btn" aria-label="Zoom out">−</button>
                    <button type="button" id="atlasZoomFit" class="atlas-zoom-btn" aria-label="View whole map" title="Full map">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <polyline points="9 21 3 21 3 15"></polyline>
                            <line x1="21" y1="3" x2="14" y2="10"></line>
                            <line x1="3" y1="21" x2="10" y2="14"></line>
                        </svg>
                    </button>
                </div>
                <div id="atlasCaravanHud" class="atlas-caravan-hud hidden">
                    <div class="atlas-caravan-hud-top">
                        <span>Supply Caravan Escort</span>
                        <span id="atlasCaravanHudCounts" class="atlas-caravan-hud-counts">Raiders: 0/15</span>
                    </div>
                    <div class="atlas-caravan-hud-bars">
                        <div class="atlas-caravan-hud-metric">
                            <span id="atlasCaravanHudHpTxt">Caravan HP 1200/1200</span>
                            <div class="atlas-caravan-hud-track"><span id="atlasCaravanHudHpFill" class="atlas-caravan-hud-fill-hp" style="width:100%;"></span></div>
                        </div>
                        <div class="atlas-caravan-hud-metric">
                            <span id="atlasCaravanHudRoadTxt">Route 0%</span>
                            <div class="atlas-caravan-hud-track"><span id="atlasCaravanHudRoadFill" class="atlas-caravan-hud-fill-road" style="width:0%;"></span></div>
                        </div>
                    </div>
                    <p id="atlasCaravanHudNote" class="atlas-caravan-hud-note">Tap any raider icon to walk over and engage!</p>
                </div>
                <div id="atlasBottomBar" class="atlas-bottom-bar hidden">
                    <div class="atlas-bottom-meta">
                        <strong id="atlasBottomName">Mortal Village</strong>
                        <span id="atlasBottomSub">Mortal Realm Village</span>
                    </div>
                    <span id="atlasBottomTimer" class="atlas-bottom-timer hidden" style="font-size:12px; font-weight:600; color:#fde047; margin:0 12px; white-space:nowrap;"></span>
                    <button type="button" id="atlasBottomAction" class="atlas-bottom-btn">Enter village</button>
                </div>
            `;
            root.prepend(viewportEl);
        }

        stageEl = document.getElementById("atlasStage");
        bgImgEl = document.getElementById("atlasBgImg");
        southImgEl = document.getElementById("atlasSouthImg");
        fogLayerEl = document.getElementById("atlasFogLayer");
        overlayEl = document.getElementById("atlasPinsOverlay");
        screenWorldEl = document.getElementById("atlasScreenWorld");
        drawerEl = document.getElementById("atlasDrawer");
        drawerBodyEl = document.getElementById("atlasDrawerBody");
        zoomBadgeEl = document.getElementById("atlasZoomBadge");
        barEl = document.getElementById("atlasBottomBar");
        barNameEl = document.getElementById("atlasBottomName");
        barSubEl = document.getElementById("atlasBottomSub");
        barBtnEl = document.getElementById("atlasBottomAction");
        barTimerEl = document.getElementById("atlasBottomTimer");

        document.getElementById("atlasDrawerBtn")?.addEventListener("click", () => toggleDrawer());
        document.getElementById("atlasDrawerClose")?.addEventListener("click", () => toggleDrawer(false));
        document.getElementById("atlasCenterBtn")?.addEventListener("click", () => centerOnPlayer(true));
        document.getElementById("atlasZoomIn")?.addEventListener("click", () => zoomBy(1.28));
        document.getElementById("atlasZoomOut")?.addEventListener("click", () => zoomBy(0.78));
        document.getElementById("atlasZoomFit")?.addEventListener("click", () => fitWholeMap());
        drawerEl?.querySelectorAll(".atlas-drawer-tab").forEach(btn => {
            btn.addEventListener("click", () => setDrawerTab(btn.dataset.tab));
        });
    }

    function init() {
        const root = document.getElementById("cityRoute");
        if (!root || initialized) return;
        initialized = true;

        createDomStructure(root);
        refreshViewportSize();
        buildFogOverlays();
        buildMarkers();
        bindInputEvents();

        // Start focused nicely on player's starting village
        centerOnPlayer(false);

        // Fetch external JSON atlas manifest so future additions to world-map-data.json load seamlessly
        fetch(DATA_URL, { cache: "no-cache" })
            .then(res => res.ok ? res.json() : null)
            .then(json => {
                if (!json || !Array.isArray(json.locations)) return;
                mapData = { ...FALLBACK_DATA, ...json };
                if (bgImgEl && mapData.image) {
                    bgImgEl.src = mapData.image;
                    bgImgEl.classList.toggle("is-single-map", !mapData.southImage);
                }
                if (southImgEl) {
                    if (mapData.southImage) {
                        southImgEl.src = mapData.southImage;
                        southImgEl.classList.remove("hidden");
                    } else {
                        southImgEl.removeAttribute("src");
                        southImgEl.classList.add("hidden");
                    }
                }
                const titleEl = drawerEl?.querySelector(".atlas-drawer-title");
                if (titleEl && mapData.title) titleEl.textContent = mapData.title;
                buildFogOverlays();
                buildMarkers();
                centerOnPlayer(false);
            })
            .catch(() => { /* keep fallback data */ });

        // Re-center once the hunting tab becomes visible (avoid 0x0 viewport measurement)
        const observer = new ResizeObserver(() => {
            if (!viewportEl) return;
            if (viewportEl.clientWidth > 40 && viewportEl.clientHeight > 40) {
                refreshViewportSize();
                markersDirty = true;
                clampCamera();
                applyTransformAndProject();
            }
        });
        observer.observe(viewportEl);

        updateActiveQuestTimerDisplay();
        setInterval(updateActiveQuestTimerDisplay, 1000);
    }

    function syncPlayer() {
        if (!initialized) return;
        const esc = getEscortRefFast();
        if (esc) {
            if (selectedLocId && selectedLocId !== "__quest_pin__") {
                selectedLocId = null;
                refreshPinStates();
            }
            const wantZ = Math.max(getMinZoom(), CARAVAN_LOCK_ZOOM);
            const wantX = (esc.caravanX / 100) * mapData.width;
            const wantY = (esc.caravanY / 100) * mapData.height;
            const dx = wantX - camX;
            const dy = wantY - camY;
            const dz = wantZ - camZoom;
            targetCam = null;
            velX = 0;
            velY = 0;
            if (Math.hypot(dx, dy) > 400) {
                camX = wantX;
                camY = wantY;
                camZoom = wantZ;
            } else {
                camX += dx * 0.16;
                camY += dy * 0.16;
                camZoom += dz * 0.25;
                if (Math.abs(dz) < 0.002) camZoom = wantZ;
            }
            clampCamera();
            if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || Math.abs(dz) > 0.002) {
                updateStageTransformOnly();
            }
        }
        const zoomOutOfSync = lastProjectedZoom < 0 || Math.abs(camZoom - lastProjectedZoom) > 0.0005;
        if (zoomOutOfSync) {
            applyTransformAndProject();
        }
        if (!zoomOutOfSync || esc) {
            const { w } = getViewportSize();
            const isMobileMap = w <= 720 || window.innerWidth <= 820;
            const pinScale = isMobileMap
                ? (camZoom <= 0.65 ? 1 : Math.min(1.88, 1.12 + (camZoom - 0.65) * 0.44))
                : (camZoom <= 0.72 ? 1 : Math.min(1.48, 1 + (camZoom - 0.72) * 0.28));
            projectPlayerMarkerOnly(pinScale.toFixed(3), isMobileMap);
        }
        if (barSubEl && selectedLocId && !esc) {
            const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
            if (selectedLocId === "__quest_pin__") {
                const info = typeof window.MAIN_QUEST?.getActivePinTarget === "function"
                    ? window.MAIN_QUEST.getActivePinTarget()
                    : null;
                if (tpState?.destId === "__quest_pin__") {
                    barSubEl.textContent = `Teleporting : ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s`;
                    if (barBtnEl) barBtnEl.textContent = "Teleporting...";
                } else if (info?.isTravelingQuest) {
                    const remDays = Math.max(1, Math.ceil(window.gameData?.mainQuest?.travel?.daysRemaining || 0));
                    barSubEl.textContent = `${info.pinName} : Walking (${remDays}d left)`;
                    if (barBtnEl) barBtnEl.textContent = `Walking (${remDays}d)`;
                }
            } else if (tpState?.destId === selectedLocId) {
                barSubEl.textContent = `Teleporting · ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s`;
            } else if (window.gameData?.travelDestination === selectedLocId) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            } else if (selectedLocId.startsWith("__wanderer_")) {
                const wId = selectedLocId.replace("__wanderer_", "");
                const api = window.WANDERING_CULTIVATORS;
                const isTraveling = Boolean(api?.isTravelingTo?.(wId));
                if (isTraveling) {
                    const remDays = api.getTravelDaysRemaining?.() || 1;
                    barSubEl.textContent = `Walking (${remDays}d left)`;
                    if (barBtnEl) barBtnEl.textContent = `Walking (${remDays}d)`;
                }
            }
        }
    }

    function selectWanderer(id) {
        selectedLocId = "__wanderer_" + id;
        updateSelectionBar();
    }

    function sync() {
        if (!initialized) init();
        markersDirty = true;
        fogStateCache.clear();
        refreshPinStates();
        applyTransformAndProject();
        if (typeof window.MAIN_QUEST?.updateTracker === "function") window.MAIN_QUEST.updateTracker();
        if (drawerOpen) renderDrawerBody();
    }

    window.getDynamicTravelDays = getDynamicTravelDays;

    // Export clean public API
    window.UnifiedWorldMap = {
        init,
        sync,
        syncPlayer,
        flyToLocation,
        flyToCoords,
        centerOnPlayer,
        fitWholeMap,
        zoomBy,
        getTravelDays: getDynamicTravelDays,
        getLocationById,
        getPlayerCoords: () => getPlayerCoordsPct(),
        selectWanderer,
        updatePatriarchHuntHud,
        refresh: refreshPinStates,
        isInteracting: () => {
            const now = performance.now();
            if ((isDragging || pinchState || activePointers.size > 0) && now - lastPointerActivityAt > 1200) {
                resetPointerInteraction();
            }
            const animating = rafId !== 0 && (Boolean(targetCam) || Math.abs(velX) > 6 || Math.abs(velY) > 6);
            return isDragging || Boolean(pinchState) || animating;
        }
    };

    // Legacy zoom control wrappers
    window.zoomMapIn = () => zoomBy(1.28);
    window.zoomMapOut = () => zoomBy(0.78);
    window.resetMapZoom = () => fitWholeMap();

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(init, 0));
    } else {
        setTimeout(init, 0);
    }
})();
