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
        reqPanels: true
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
    let pinchState = null;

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

    // Cached projected DOM nodes
    const pinNodes = new Map();
    const locFogNodes = new Map();
    const regionNodes = [];
    const waterNodes = [];
    const fogNodes = [];

    function loadLayers() {
        try {
            const raw = localStorage.getItem(LAYERS_STORAGE_KEY);
            if (!raw) return { ...DEFAULT_LAYERS };
            const parsed = JSON.parse(raw);
            return {
                placeNames: parsed?.placeNames !== undefined ? Boolean(parsed.placeNames) : true,
                regionNames: parsed?.regionNames !== undefined ? Boolean(parsed.regionNames) : true,
                waterLabels: parsed?.waterLabels !== undefined ? Boolean(parsed.waterLabels) : true,
                reqPanels: parsed?.reqPanels !== undefined ? Boolean(parsed.reqPanels) : true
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

    function getProvMeta(id) {
        return Array.isArray(window.PROVINCE_META)
            ? window.PROVINCE_META.find(p => p.id === id) || null
            : null;
    }

    function getConciseProvReqText(id) {
        const meta = getProvMeta(id);
        if (typeof window.getProvinceRequirements === "function" && meta) {
            const unmet = window.getProvinceRequirements(meta).filter(r => !r.met).map(r => r.label);
            if (unmet.length) {
                return unmet.join(" · ");
            }
        }
        return "Unlock requirements pending";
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
            const reqText = (typeof window.getSectRevealReqText === "function" && window.getSectRevealReqText(loc.id))
                || `Unlock ${pName} to reveal`;
            return { hiddenFromContinent: false, fogged: true, title: "???", hint: reqText, fullHint: reqText };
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
                    const total = Math.max(0.01, window.gameData.travelDaysTotal || 1);
                    const rem = Math.max(0, Math.min(total, window.gameData.travelDaysRemaining || 0));
                    const p = Math.max(0, Math.min(1, 1 - rem / total));
                    return {
                        x: fromLoc.x + (toLoc.x - fromLoc.x) * p,
                        y: fromLoc.y + (toLoc.y - fromLoc.y) * p,
                        p,
                        traveling: true,
                        from: fromLoc,
                        to: toLoc
                    };
                }
            }
            const curId = window.gameData.currentProvinceId || window.gameData.currentCity || "mortal-village";
            const curLoc = getLocationById(curId) || getLocationById("mortal-village");
            if (curLoc) return { x: curLoc.x, y: curLoc.y, p: 0, traveling: false, from: null, to: null };
        }
        return { x: 16.5, y: 22.0, p: 0, traveling: false, from: null, to: null };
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
        } else if (!isDragging && !pinchState && (Math.abs(velX) > 6 || Math.abs(velY) > 6)) {
            camX += (velX / camZoom) * dt;
            camY += (velY / camZoom) * dt;
            const friction = Math.pow(0.06, dt);
            velX *= friction;
            velY *= friction;
            needsMore = true;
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

    function projectPlayerMarkerOnly(pinScaleStr) {
        if (!playerMarkerEl) return;
        const playerPos = getPlayerCoordsPct();
        const wx = (playerPos.x / 100) * mapData.width * camZoom;
        const wy = (playerPos.y / 100) * mapData.height * camZoom;
        const pt = `translate3d(${wx.toFixed(1)}px, ${(wy - 26).toFixed(1)}px, 0) scale(${pinScaleStr})`;
        if (lastPlayerTransform !== pt) {
            playerMarkerEl.style.transform = pt;
            lastPlayerTransform = pt;
        }
        const isTrav = Boolean(playerPos.traveling);
        if (lastPlayerTraveling !== isTrav) {
            playerMarkerEl.classList.toggle("is-traveling", isTrav);
            lastPlayerTraveling = isTrav;
        }
        const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
        const isTp = Boolean(tpState);
        const isTpArr = Boolean(typeof window.isTeleportArriving === "function" && window.isTeleportArriving());
        playerMarkerEl.classList.toggle("is-teleporting", isTp);
        playerMarkerEl.classList.toggle("is-teleport-arrived", isTpArr);
        const tpPill = playerMarkerEl.querySelector(".atlas-teleport-pill");
        if (tpPill) {
            const tpText = isTp ? `Teleporting · ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s` : "";
            if (tpPill.textContent !== tpText) tpPill.textContent = tpText;
        }
        const isCross = Boolean(
            playerPos.traveling && playerPos.from && playerPos.to
            && (playerPos.from.continent === "south") !== (playerPos.to.continent === "south")
        );
        playerMarkerEl.classList.toggle("is-cross-continent", isCross);
        const flightEl = playerMarkerEl.querySelector(".atlas-player-flight-label");
        if (flightEl) {
            const nextText = isCross
                ? (playerPos.to.continent === "south" ? "Flying South..." : "Flying North...")
                : "";
            if (flightEl.textContent !== nextText) flightEl.textContent = nextText;
        }
        const tag = playerMarkerEl.querySelector(".atlas-player-name");
        if (tag) {
            const nameText = playerPos.traveling && window.gameData?.travelDaysRemaining > 0
                ? `${getPlayerDisplayName()} · ${Math.ceil(window.gameData.travelDaysRemaining)}d`
                : getPlayerDisplayName();
            if (lastPlayerNameText !== nameText) {
                tag.textContent = nameText;
                lastPlayerNameText = nameText;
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

        // During panning & inertia glide, camZoom does not change — #atlasScreenWorld translation alone
        // moves all pins, labels, and fog cards in a single GPU transform with zero per-child DOM work!
        const zoomChanged = Math.abs(camZoom - lastProjectedZoom) > 0.0002;
        if (!zoomChanged && !markersDirty) {
            return;
        }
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

        for (const [locId, entry] of pinNodes.entries()) {
            const { loc, el, labelEl } = entry;
            const fogState = getLocationFogState(loc);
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

        for (const entry of fogNodes) {
            const { zone, el, labelEl } = entry;
            const unlocked = zone.lockType === "ashenBoss"
                ? isAshenBossDefeated()
                : (zone.lockType === "breakseal" && isSanctumRevealed());
            if (entry.lastDispersed !== unlocked) {
                el.classList.toggle("is-dispersed", unlocked);
                entry.lastDispersed = unlocked;
            }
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
                }
            }
        }

        for (const entry of locFogNodes.values()) {
            const { loc, el, labelEl, titleEl, hintEl } = entry;
            const fogState = getLocationFogState(loc);
            const showLocalFog = fogState.fogged && !fogState.hiddenFromContinent;
            const dispersed = !showLocalFog;
            if (entry.lastDispersed !== dispersed) {
                el.classList.toggle("is-dispersed", dispersed);
                entry.lastDispersed = dispersed;
            }
            if (labelEl) {
                const vis = (showLocalFog && layers.reqPanels) ? "visible" : "hidden";
                if (entry.lastVis !== vis) {
                    labelEl.style.visibility = vis;
                    entry.lastVis = vis;
                }
                if (vis === "visible") {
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
                    const wx = (loc.x / 100) * mapData.width * camZoom;
                    const wy = (loc.y / 100) * mapData.height * camZoom;
                    const t = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
                    if (entry.lastTransform !== t) {
                        labelEl.style.transform = t;
                        entry.lastTransform = t;
                    }
                }
            }
        }

        projectPlayerMarkerOnly(pinScaleStr);
    }

    function buildFogOverlays() {
        if (!fogLayerEl) return;
        fogLayerEl.innerHTML = "";
        fogNodes.length = 0;
        locFogNodes.clear();
        screenWorldEl?.querySelectorAll(".atlas-fog-label").forEach(n => n.remove());

        for (const zone of mapData.fogZones || []) {
            const isContinent = zone.id === "southern-continent-fog";
            const el = document.createElement("div");
            el.className = `atlas-fog-zone${isContinent ? " is-continent-fog" : ""}`;
            el.style.left = `${zone.x}%`;
            el.style.top = `${zone.y}%`;
            el.style.width = `${zone.rx * (isContinent ? 2.18 : 2.35)}%`;
            el.style.height = `${zone.ry * (isContinent ? 2.12 : 2.45)}%`;
            fogLayerEl.appendChild(el);

            const labelEl = document.createElement("button");
            labelEl.type = "button";
            labelEl.className = "atlas-fog-label is-interactive is-panel-req";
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
                if (typeof window.showToast === "function" && zone.hint) {
                    window.showToast(zone.hint, true);
                }
                const lx = zone.labelX ?? zone.x;
                const ly = zone.labelY ?? zone.y;
                targetCam = {
                    x: (lx / 100) * mapData.width,
                    y: (ly / 100) * mapData.height,
                    zoom: Math.max(getMinZoom(), Math.min(mapData.maxZoom || 3.4, camZoom))
                };
                scheduleRender();
            });

            screenWorldEl?.appendChild(labelEl);
            fogNodes.push({ zone, el, labelEl });
        }

        // Per-location zero-blur shadowy fog clouds + parchment ??? requirement cards
        for (const loc of mapData.locations || []) {
            if (loc.type !== "province" && loc.type !== "sect") continue;
            const el = document.createElement("div");
            el.className = "atlas-fog-zone is-local-fog is-dispersed";
            el.style.left = `${loc.x}%`;
            el.style.top = `${loc.y}%`;
            fogLayerEl.appendChild(el);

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
                if (typeof window.showToast === "function" && fogState.fullHint) {
                    window.showToast(fogState.fullHint, true);
                }
                flyToLocation(loc.id, Math.max(camZoom, 1.05));
            });

            screenWorldEl?.appendChild(labelEl);
            locFogNodes.set(loc.id, { loc, el, labelEl, titleEl, hintEl });
        }
        markersDirty = true;
    }

    function buildMarkers() {
        if (!screenWorldEl) return;
        // Preserve playerMarkerEl and fog labels
        screenWorldEl.querySelectorAll(".atlas-pin, .atlas-region-label, .atlas-water-label").forEach(n => n.remove());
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
                img.src = "assets/images/boss_patriarch_ready.webp?v=2";
                img.alt = "";
                img.draggable = false;
                badge.appendChild(img);
            } else if (loc.type === "boss") {
                const img = document.createElement("img");
                const bossSprites = {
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
            pinNodes.set(loc.id, { loc, el: btn, labelEl, stateDot });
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

        markersDirty = true;
        refreshPinStates();
    }

    function refreshPinStates() {
        const curProvId = (typeof window.gameData !== "undefined" && (window.gameData.currentProvinceId || window.gameData.currentCity)) || "mortal-village";
        const joinedSectId = (typeof window.gameData !== "undefined" && window.gameData.currentSectId) || null;
        const inSanctum = typeof window.isInSanctumMap === "function" && window.isInSanctumMap();

        for (const [id, entry] of pinNodes.entries()) {
            const { loc, el, stateDot } = entry;
            let locked = false;
            let current = false;
            let joined = false;

            if (loc.type === "province") {
                locked = !isProvUnlocked(id);
                current = !window.gameData?.travelDestination && curProvId === id;
            } else if (loc.type === "sect") {
                locked = loc.contentLockedBy === "breakseal" && !isSanctumRevealed();
                joined = joinedSectId === id;
                current = !window.gameData?.travelDestination && curProvId === id;
            } else if (loc.type === "sanctum") {
                locked = !isSanctumRevealed();
                current = !window.gameData?.travelDestination && curProvId === "ashen-sanctum";
            } else if (loc.type === "boss") {
                locked = !isLocationRevealed(loc);
                current = !window.gameData?.travelDestination && curProvId === id;
            }

            el.classList.toggle("is-locked", locked);
            el.classList.toggle("is-current", current);
            el.classList.toggle("is-joined", joined);
            el.classList.toggle("is-selected", selectedLocId === id);

            if (stateDot) {
                if (loc.type === "province" && locked) {
                    stateDot.innerHTML = `<i class="fa-solid fa-lock" aria-hidden="true"></i>`;
                    stateDot.className = "atlas-pin-state is-lock";
                } else if (joined) {
                    stateDot.innerHTML = `<i class="fa-solid fa-star" aria-hidden="true"></i>`;
                    stateDot.className = "atlas-pin-state is-joined";
                } else if (current) {
                    stateDot.innerHTML = "";
                    stateDot.className = "atlas-pin-state is-here";
                } else {
                    stateDot.innerHTML = "";
                    stateDot.className = "atlas-pin-state";
                }
            }
        }
        markersDirty = true;
        updateSelectionBar();
    }

    function handleLocationTap(loc) {
        if (!isLocationRevealed(loc)) return;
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
        if (loc.type === "province") {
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

    function updateSelectionBar() {
        if (!barEl || !barNameEl || !barSubEl || !barBtnEl) return;
        const loc = selectedLocId ? getLocationById(selectedLocId) : null;
        if (!loc || !isLocationRevealed(loc)) {
            barEl.classList.add("hidden");
            return;
        }
        barEl.classList.remove("hidden");
        barNameEl.textContent = loc.name;

        const curId = window.gameData?.currentProvinceId || window.gameData?.currentCity || "mortal-village";
        const isHere = !window.gameData?.travelDestination && curId === loc.id;
        const tpNow = typeof window.isImmortalRealm === "function" && window.isImmortalRealm();
        const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
        const days = tpNow ? 0 : getDynamicTravelDays(curId, loc.id);
        const tpHereText = tpState?.destId === loc.id
            ? `Teleporting · ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s`
            : "";

        if (loc.type === "province") {
            const locked = !isProvUnlocked(loc.id);
            if (tpHereText) {
                barSubEl.textContent = tpHereText;
            } else if (window.gameData?.travelDestination === loc.id) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            } else if (locked) {
                barSubEl.textContent = "Sealed · Check requirements";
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
            barBtnEl.textContent = loc.continent === "south" ? "Enter city" : "Enter village";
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
            if (tpHereText) {
                barSubEl.textContent = tpHereText;
            } else if (window.gameData?.travelDestination === loc.id) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            } else {
                barSubEl.textContent = isHere
                    ? "At Sanctum · +50% Qi Richness"
                    : (tpNow ? "Forbidden Sanctum · Teleport · 0d" : `Forbidden Sanctum · ${days}d travel`);
            }
            barBtnEl.textContent = "Inspect boss";
        }

        barBtnEl.onclick = () => enterLocation(loc);
    }

    function flyToLocation(id, zoom = null) {
        const loc = getLocationById(id);
        if (!loc) return;
        const wp = getWorldPx(loc);
        targetCam = {
            x: wp.x,
            y: wp.y,
            zoom: zoom !== null ? Math.max(getMinZoom(), Math.min(mapData.maxZoom || 3.4, zoom)) : Math.max(camZoom, 1.0)
        };
        velX = 0;
        velY = 0;
        scheduleRender();
    }

    function zoomBy(factor, centerX = null, centerY = null) {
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
        const pos = getPlayerCoordsPct();
        const wx = (pos.x / 100) * mapData.width;
        const wy = (pos.y / 100) * mapData.height;
        const { w } = getViewportSize();
        const preferredZoom = w < 640 ? 0.92 : 1.02;
        if (smooth) {
            targetCam = { x: wx, y: wy, zoom: Math.max(getMinZoom(), preferredZoom) };
            velX = 0;
            velY = 0;
            scheduleRender();
        } else {
            camX = wx;
            camY = wy;
            camZoom = Math.max(getMinZoom(), preferredZoom);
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
                { key: "reqPanels", label: "Requirements panels" }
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
        const { w, h } = getViewportSize();
        const cover = Math.max(w / mapData.width, h / mapData.height);
        targetCam = {
            x: mapData.width / 2,
            y: mapData.height / 2,
            zoom: Math.max(getMinZoom(), cover)
        };
        velX = 0;
        velY = 0;
        scheduleRender();
    }

    function bindInputEvents() {
        if (!viewportEl) return;

        viewportEl.addEventListener("pointerdown", (e) => {
            // Ignore clicks inside controls/drawer/bar/overlays
            if (e.target.closest(".atlas-drawer, .atlas-bottom-bar, .atlas-hud-btn, .atlas-zoom-controls, .map-actions, .sect-detail-overlay, .boss-dossier-panel, #huntOverlay")) {
                return;
            }
            targetCam = null;
            velX = 0;
            velY = 0;

            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (activePointers.size === 1) {
                isDragging = true;
                dragMoved = false;
                dragStart = { x: e.clientX, y: e.clientY, camX, camY };
                lastPointer = { x: e.clientX, y: e.clientY, t: performance.now() };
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
            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (pinchState && activePointers.size >= 2) {
                dragMoved = true;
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
                            zoomBy(1.55, pt.x, pt.y);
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

        viewportEl.addEventListener("wheel", (e) => {
            if (e.target.closest(".atlas-drawer, .sect-detail-overlay, .boss-dossier-panel, #huntOverlay, .map-action-menu")) return;
            e.preventDefault();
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
                <div id="atlasBottomBar" class="atlas-bottom-bar hidden">
                    <div class="atlas-bottom-meta">
                        <strong id="atlasBottomName">Mortal Village</strong>
                        <span id="atlasBottomSub">Mortal Realm Village</span>
                    </div>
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
    }

    function syncPlayer() {
        if (!initialized) return;
        const { w } = getViewportSize();
        const isMobileMap = w <= 720 || window.innerWidth <= 820;
        const pinScale = isMobileMap
            ? (camZoom <= 0.65 ? 1 : Math.min(1.88, 1.12 + (camZoom - 0.65) * 0.44))
            : (camZoom <= 0.72 ? 1 : Math.min(1.48, 1 + (camZoom - 0.72) * 0.28));
        projectPlayerMarkerOnly(pinScale.toFixed(3));
        if (barSubEl && selectedLocId) {
            const tpState = typeof window.getTeleportState === "function" ? window.getTeleportState() : null;
            if (tpState?.destId === selectedLocId) {
                barSubEl.textContent = `Teleporting · ${Math.max(0.1, tpState.remainingSec).toFixed(1)}s`;
            } else if (window.gameData?.travelDestination === selectedLocId) {
                barSubEl.textContent = `Traveling · ${Math.ceil(window.gameData.travelDaysRemaining || 0)}d remaining`;
            }
        }
    }

    function sync() {
        if (!initialized) init();
        markersDirty = true;
        refreshPinStates();
        applyTransformAndProject();
        if (drawerOpen) renderDrawerBody();
    }

    window.getDynamicTravelDays = getDynamicTravelDays;

    // Export clean public API
    window.UnifiedWorldMap = {
        init,
        sync,
        syncPlayer,
        flyToLocation,
        centerOnPlayer,
        fitWholeMap,
        zoomBy,
        getTravelDays: getDynamicTravelDays,
        getLocationById,
        refresh: refreshPinStates,
        isInteracting: () => isDragging || Boolean(pinchState) || Boolean(targetCam) || Math.abs(velX) > 6 || Math.abs(velY) > 6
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
