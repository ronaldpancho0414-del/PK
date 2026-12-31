/* Broker Trade System for Frostpeak Outpost and Heavenly Capital.
   - 6 shared monochrome hand-inked cultivator Broker sprites:
     waiting (idle), 3 box/crate inspection poses (check1..check3), standard buy, ecstatic high-price buy.
   - 5 interactive counter boxes/crates opening side-by-side trade drawers:
     Sell Items (auto-refreshes every 548 days), Barter & Cross-Tier Trade-Ups,
     Mystery Crates (3-frame inspection roll + instant reopen), Standing perks, and Guide.
   - Zero em-dashes. */
(function () {
    "use strict";

    const ROTATION_DAYS = 548; // 1.5 in-game years (365 * 1.5)
    const DESKTOP_MEDIA_EXCLUDE = "(max-width: 900px), (max-height: 560px)";

    function isDesktopBrokerMode() {
        if (typeof document !== "undefined" && document.body && document.body.classList.contains("is-mobile-layout")) {
            return false;
        }
        if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
            if (window.matchMedia(DESKTOP_MEDIA_EXCLUDE).matches) return false;
        }
        return true;
    }
    const BROKER_SPRITES = {
        idle: "assets/images/brk_idle_wait.webp?v=1",
        check1: "assets/images/brk_check_1.webp?v=1",
        check2: "assets/images/brk_check_2.webp?v=1",
        check3: "assets/images/brk_check_3.webp?v=1",
        buy: "assets/images/brk_buy_standard.webp?v=1",
        ecstatic: "assets/images/brk_buy_ecstatic.webp?v=1",
    };

    const TIER_ORDER = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];
    const TIER_COLORS = {
        Common: "#cbd5e1",
        Uncommon: "#6ee7b7",
        Rare: "#60a5fa",
        Epic: "#c084fc",
        Legendary: "#fbbf24",
        Mythic: "#fb7185",
    };

    const BROKER_RANKS = [
        { rank: 1, title: "Peddler", xp: 0, orderSlots: 10, payoutBonus: 0, barterDiscount: 0, crateRareBoost: 0, bonusItemChance: 0, perkText: "10 sell item slots · base payout rates" },
        { rank: 2, title: "Trader", xp: 120, orderSlots: 11, payoutBonus: 0.10, barterDiscount: 0.05, crateRareBoost: 0, bonusItemChance: 0, perkText: "11 sell slots · +10% Spirit Stone payout · -5% barter cost" },
        { rank: 3, title: "Factor", xp: 360, orderSlots: 12, payoutBonus: 0.15, barterDiscount: 0.12, crateRareBoost: 0.06, bonusItemChance: 0, perkText: "12 sell slots · +15% payout · -12% barter cost · +6% crate boost" },
        { rank: 4, title: "Guild Envoy", xp: 800, orderSlots: 14, payoutBonus: 0.22, barterDiscount: 0.18, crateRareBoost: 0.14, bonusItemChance: 0.15, perkText: "14 sell slots · +22% payout · -18% barter cost · 15% bonus crate item" },
        { rank: 5, title: "Grand Broker", xp: 1600, orderSlots: 16, payoutBonus: 0.30, barterDiscount: 0.25, crateRareBoost: 0.22, bonusItemChance: 0.40, perkText: "16 sell slots · +30% payout · -25% barter cost · 40% bonus crate item" },
    ];

    const BROKER_CITIES = {
        "frostpeak": {
            id: "frostpeak",
            brokerName: "Broker Han",
            title: "Glacial Caravan Broker",
            greeting: "Ridge wind brings steep prices. Open any box on the counter to sell your materials, barter, or try a crate.",
            ecstaticThresholdSS: 10000,
            tiers: ["Common", "Uncommon", "Rare", "Epic"],
            herbPoolTiers: ["Common", "Uncommon", "Rare", "Epic"],
            biomeKeys: ["frostpeak", "mortal-village", "jadewood-forest"],
            crates: [
                {
                    id: "herb-parcel",
                    name: "Frost Herb Parcel",
                    costSS: 650,
                    dustCost: 0,
                    xp: 14,
                    kind: "herb",
                    qtyMin: 3,
                    qtyMax: 6,
                    summary: "3-6 herbs from ridge and valley tiers.",
                    weights: [
                        { tier: "Common", w: 40 },
                        { tier: "Uncommon", w: 34 },
                        { tier: "Rare", w: 19 },
                        { tier: "Epic", w: 7 },
                    ],
                },
                {
                    id: "grand-herb-chest",
                    name: "Snowpeak Grand Herb Chest",
                    costSS: 2600,
                    dustCost: 0,
                    xp: 28,
                    kind: "herb",
                    qtyMin: 7,
                    qtyMax: 12,
                    summary: "7-12 herbs weighted toward Uncommon, Rare, and Epic strains.",
                    weights: [
                        { tier: "Common", w: 18 },
                        { tier: "Uncommon", w: 38 },
                        { tier: "Rare", w: 29 },
                        { tier: "Epic", w: 15 },
                    ],
                },
                {
                    id: "dust-satchel",
                    name: "Ash Dust Satchel",
                    costSS: 400,
                    dustCost: 0,
                    xp: 12,
                    kind: "dust",
                    qtyMin: 24,
                    qtyMax: 56,
                    summary: "24-56 Medicinal Dust with a chance at a bonus herb.",
                    weights: [
                        { tier: "Common", w: 55 },
                        { tier: "Uncommon", w: 33 },
                        { tier: "Rare", w: 12 },
                    ],
                },
                {
                    id: "relic-box",
                    name: "Caravan Beast Box",
                    costSS: 2400,
                    dustCost: 0,
                    xp: 26,
                    kind: "beast",
                    qtyMin: 2,
                    qtyMax: 4,
                    summary: "2-4 beast drops weighted toward northern pelts and cores.",
                    weights: [
                        { tier: "Common", w: 26 },
                        { tier: "Uncommon", w: 36 },
                        { tier: "Rare", w: 25 },
                        { tier: "Epic", w: 13 },
                    ],
                },
                {
                    id: "northridge-coffer",
                    name: "Northridge Spoils Coffer",
                    costSS: 7200,
                    dustCost: 0,
                    xp: 44,
                    kind: "beast",
                    qtyMin: 4,
                    qtyMax: 8,
                    summary: "4-8 upper northern beast drops with strong Rare and Epic odds.",
                    weights: [
                        { tier: "Common", w: 10 },
                        { tier: "Uncommon", w: 28 },
                        { tier: "Rare", w: 38 },
                        { tier: "Epic", w: 24 },
                    ],
                },
            ],
        },
        "heavenly-capital": {
            id: "heavenly-capital",
            brokerName: "Broker Shen",
            title: "Imperial Exchange Broker",
            greeting: "Rare spoils deserve top coin. Open any box on the counter and I will pay Spirit Stones for your goods.",
            ecstaticThresholdSS: 45000,
            tiers: ["Rare", "Epic", "Legendary", "Mythic"],
            herbPoolTiers: ["Rare", "Epic", "Legendary", "Mythic"],
            biomeKeys: ["heavenly-capital", "cloudveil-summit", "azure-river-city"],
            crates: [
                {
                    id: "herb-parcel",
                    name: "Imperial Herb Chest",
                    costSS: 6500,
                    dustCost: 0,
                    xp: 28,
                    kind: "herb",
                    qtyMin: 3,
                    qtyMax: 6,
                    summary: "3-6 upper-realm herbs suited for high-tier pills.",
                    weights: [
                        { tier: "Rare", w: 38 },
                        { tier: "Epic", w: 34 },
                        { tier: "Legendary", w: 20 },
                        { tier: "Mythic", w: 8 },
                    ],
                },
                {
                    id: "grand-herb-chest",
                    name: "Emperor's Apothecary Vault",
                    costSS: 26000,
                    dustCost: 0,
                    xp: 56,
                    kind: "herb",
                    qtyMin: 7,
                    qtyMax: 12,
                    summary: "7-12 elite herbs heavily weighted toward Epic, Legendary, and Mythic.",
                    weights: [
                        { tier: "Rare", w: 18 },
                        { tier: "Epic", w: 36 },
                        { tier: "Legendary", w: 30 },
                        { tier: "Mythic", w: 16 },
                    ],
                },
                {
                    id: "dust-satchel",
                    name: "Court Dust Coffer",
                    costSS: 3800,
                    dustCost: 0,
                    xp: 20,
                    kind: "dust",
                    qtyMin: 120,
                    qtyMax: 280,
                    summary: "120-280 Medicinal Dust with bonus Rare+ herb odds.",
                    weights: [
                        { tier: "Rare", w: 48 },
                        { tier: "Epic", w: 35 },
                        { tier: "Legendary", w: 17 },
                    ],
                },
                {
                    id: "relic-box",
                    name: "Gilded Vault Crate",
                    costSS: 28000,
                    dustCost: 0,
                    xp: 52,
                    kind: "beast",
                    qtyMin: 2,
                    qtyMax: 4,
                    summary: "2-4 Rare to Mythic beast drops from the upper domain.",
                    weights: [
                        { tier: "Rare", w: 26 },
                        { tier: "Epic", w: 34 },
                        { tier: "Legendary", w: 26 },
                        { tier: "Mythic", w: 14 },
                    ],
                },
                {
                    id: "northridge-coffer",
                    name: "Celestial Relic Coffer",
                    costSS: 85000,
                    dustCost: 0,
                    xp: 88,
                    kind: "beast",
                    qtyMin: 4,
                    qtyMax: 8,
                    summary: "4-8 high-realm beast trophies weighted toward Legendary and Mythic.",
                    weights: [
                        { tier: "Rare", w: 12 },
                        { tier: "Epic", w: 30 },
                        { tier: "Legendary", w: 36 },
                        { tier: "Mythic", w: 22 },
                    ],
                },
            ],
        },
        // Beyond-Ashen Southern Continent Brokers (4 cities, 70% Southern / 30% Northern goods)
        "chasm-bridge": {
            id: "chasm-bridge",
            isSouthernBroker: true,
            brokerName: "Broker Fen",
            title: "Canyon Span Broker",
            greeting: "Caravans crossing Chasm Bridge stock 70% Southern canyon spoils and 30% Northern rarities. Open any box to trade.",
            ecstaticThresholdSS: 38000,
            tiers: ["Rare", "Epic", "Legendary", "Mythic"],
            herbPoolTiers: ["Rare", "Epic", "Legendary", "Mythic"],
            biomeKeys: ["chasm-bridge", "crimson-spires", "ironcrag"],
            crates: [
                { id: "herb-parcel", name: "Canyon Mist Herb Parcel", costSS: 9500, dustCost: 0, xp: 34, kind: "herb", qtyMin: 3, qtyMax: 6, summary: "3-6 herbs (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 34 }, { tier: "Epic", w: 38 }, { tier: "Legendary", w: 20 }, { tier: "Mythic", w: 8 }] },
                { id: "grand-herb-chest", name: "Gorge Grand Botanical Chest", costSS: 34000, dustCost: 0, xp: 64, kind: "herb", qtyMin: 7, qtyMax: 12, summary: "7-12 elite herbs (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 16 }, { tier: "Epic", w: 36 }, { tier: "Legendary", w: 32 }, { tier: "Mythic", w: 16 }] },
                { id: "dust-satchel", name: "Bridge Ash Satchel", costSS: 5200, dustCost: 0, xp: 24, kind: "dust", qtyMin: 150, qtyMax: 320, summary: "150-320 Medicinal Dust with a Southern-weighted bonus herb.", weights: [{ tier: "Rare", w: 42 }, { tier: "Epic", w: 38 }, { tier: "Legendary", w: 20 }] },
                { id: "relic-box", name: "Chasm Beast Crate", costSS: 32000, dustCost: 0, xp: 58, kind: "beast", qtyMin: 2, qtyMax: 4, summary: "2-4 beast drops (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 20 }, { tier: "Epic", w: 38 }, { tier: "Legendary", w: 28 }, { tier: "Mythic", w: 14 }] },
                { id: "northridge-coffer", name: "Span Sovereign Coffer", costSS: 96000, dustCost: 0, xp: 96, kind: "beast", qtyMin: 4, qtyMax: 8, summary: "4-8 high-tier drops (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 10 }, { tier: "Epic", w: 28 }, { tier: "Legendary", w: 38 }, { tier: "Mythic", w: 24 }] },
            ],
        },
        "khairia": {
            id: "khairia",
            isSouthernBroker: true,
            brokerName: "Harbor Broker Qiao",
            title: "Estuary Trade Factor",
            greeting: "Every skiff docking at Khairia unloads Southern coastal trophies alongside choice Northern stock.",
            ecstaticThresholdSS: 52000,
            tiers: ["Rare", "Epic", "Legendary", "Mythic"],
            herbPoolTiers: ["Rare", "Epic", "Legendary", "Mythic"],
            biomeKeys: ["khairia", "sunvale", "chasm-bridge"],
            crates: [
                { id: "herb-parcel", name: "Estuary Herb Crate", costSS: 12000, dustCost: 0, xp: 38, kind: "herb", qtyMin: 3, qtyMax: 6, summary: "3-6 coastal herbs (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 28 }, { tier: "Epic", w: 38 }, { tier: "Legendary", w: 24 }, { tier: "Mythic", w: 10 }] },
                { id: "grand-herb-chest", name: "Tide-Gate Botanical Vault", costSS: 42000, dustCost: 0, xp: 72, kind: "herb", qtyMin: 7, qtyMax: 12, summary: "7-12 elite herbs (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 12 }, { tier: "Epic", w: 34 }, { tier: "Legendary", w: 36 }, { tier: "Mythic", w: 18 }] },
                { id: "dust-satchel", name: "Harbor Dust Coffer", costSS: 6400, dustCost: 0, xp: 28, kind: "dust", qtyMin: 180, qtyMax: 380, summary: "180-380 Medicinal Dust with a Southern-weighted bonus herb.", weights: [{ tier: "Rare", w: 34 }, { tier: "Epic", w: 42 }, { tier: "Legendary", w: 24 }] },
                { id: "relic-box", name: "Port Smuggler's Box", costSS: 42000, dustCost: 0, xp: 66, kind: "beast", qtyMin: 2, qtyMax: 4, summary: "2-4 beast drops (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 16 }, { tier: "Epic", w: 34 }, { tier: "Legendary", w: 32 }, { tier: "Mythic", w: 18 }] },
                { id: "northridge-coffer", name: "Leviathan Spoils Coffer", costSS: 118000, dustCost: 0, xp: 108, kind: "beast", qtyMin: 4, qtyMax: 8, summary: "4-8 high-tier drops (70% Southern, 30% Northern).", weights: [{ tier: "Rare", w: 8 }, { tier: "Epic", w: 24 }, { tier: "Legendary", w: 40 }, { tier: "Mythic", w: 28 }] },
            ],
        },
        "viema": {
            id: "viema",
            isSouthernBroker: true,
            brokerName: "Caravan Broker Ruan",
            title: "Oasis Exchange Master",
            greeting: "Desert caravans trade mostly Southern oasis treasures (70%) mixed with rare Northern curios (30%).",
            ecstaticThresholdSS: 68000,
            tiers: ["Epic", "Legendary", "Mythic"],
            herbPoolTiers: ["Epic", "Legendary", "Mythic"],
            biomeKeys: ["viema", "chasm-bridge", "crimson-spires"],
            crates: [
                { id: "herb-parcel", name: "Oasis Herb Parcel", costSS: 16000, dustCost: 0, xp: 44, kind: "herb", qtyMin: 3, qtyMax: 6, summary: "3-6 desert herbs (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 48 }, { tier: "Legendary", w: 36 }, { tier: "Mythic", w: 16 }] },
                { id: "grand-herb-chest", name: "Mesa Sovereign Vault", costSS: 56000, dustCost: 0, xp: 84, kind: "herb", qtyMin: 7, qtyMax: 12, summary: "7-12 elite herbs (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 32 }, { tier: "Legendary", w: 42 }, { tier: "Mythic", w: 26 }] },
                { id: "dust-satchel", name: "Mirage Dust Satchel", costSS: 8000, dustCost: 0, xp: 32, kind: "dust", qtyMin: 220, qtyMax: 440, summary: "220-440 Medicinal Dust with a Southern-weighted bonus herb.", weights: [{ tier: "Epic", w: 50 }, { tier: "Legendary", w: 34 }, { tier: "Mythic", w: 16 }] },
                { id: "relic-box", name: "Dune Beast Box", costSS: 58000, dustCost: 0, xp: 76, kind: "beast", qtyMin: 2, qtyMax: 4, summary: "2-4 beast drops (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 38 }, { tier: "Legendary", w: 38 }, { tier: "Mythic", w: 24 }] },
                { id: "northridge-coffer", name: "Solar Sphinx Coffer", costSS: 145000, dustCost: 0, xp: 122, kind: "beast", qtyMin: 4, qtyMax: 8, summary: "4-8 elite drops (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 20 }, { tier: "Legendary", w: 44 }, { tier: "Mythic", w: 36 }] },
            ],
        },
        "sea-rings": {
            id: "sea-rings",
            isSouthernBroker: true,
            brokerName: "Reef Broker Ning",
            title: "Archipelago Trade Elder",
            greeting: "Warm coral breezes bring the richest Southern archipelago goods, balanced with rare Northern relics.",
            ecstaticThresholdSS: 85000,
            tiers: ["Epic", "Legendary", "Mythic"],
            herbPoolTiers: ["Epic", "Legendary", "Mythic"],
            biomeKeys: ["sea-rings", "khairia", "sunvale"],
            crates: [
                { id: "herb-parcel", name: "Coral Lagoon Herb Chest", costSS: 22000, dustCost: 0, xp: 52, kind: "herb", qtyMin: 3, qtyMax: 6, summary: "3-6 reef herbs (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 40 }, { tier: "Legendary", w: 38 }, { tier: "Mythic", w: 22 }] },
                { id: "grand-herb-chest", name: "Xiaoyao Grand Herbarium", costSS: 74000, dustCost: 0, xp: 98, kind: "herb", qtyMin: 7, qtyMax: 12, summary: "7-12 mythic-heavy herbs (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 24 }, { tier: "Legendary", w: 42 }, { tier: "Mythic", w: 34 }] },
                { id: "dust-satchel", name: "Pearl-Mist Dust Coffer", costSS: 10500, dustCost: 0, xp: 38, kind: "dust", qtyMin: 260, qtyMax: 520, summary: "260-520 Medicinal Dust with a Southern-weighted bonus herb.", weights: [{ tier: "Epic", w: 42 }, { tier: "Legendary", w: 38 }, { tier: "Mythic", w: 20 }] },
                { id: "relic-box", name: "Atoll Leviathan Crate", costSS: 78000, dustCost: 0, xp: 90, kind: "beast", qtyMin: 2, qtyMax: 4, summary: "2-4 apex drops (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 30 }, { tier: "Legendary", w: 40 }, { tier: "Mythic", w: 30 }] },
                { id: "northridge-coffer", name: "Horizon Sovereign Coffer", costSS: 185000, dustCost: 0, xp: 145, kind: "beast", qtyMin: 4, qtyMax: 8, summary: "4-8 apex drops (70% Southern, 30% Northern).", weights: [{ tier: "Epic", w: 14 }, { tier: "Legendary", w: 42 }, { tier: "Mythic", w: 44 }] },
            ],
        },
    };

    const BOX_SVG = {
        orders: `<svg viewBox="0 0 64 52" aria-hidden="true" class="brk-box-svg"><path d="M8 18L32 8l24 10v24L32 50 8 42V18z" fill="#1b2621" stroke="#c8ab68" stroke-width="1.8"/><path d="M8 18l24 10 24-10M32 28v22" fill="none" stroke="#c8ab68" stroke-width="1.5"/><rect x="27" y="21" width="10" height="7" rx="1.5" fill="#d9b768" stroke="#141d1a" stroke-width="1.2"/><path d="M18 14l14 6 14-6" fill="none" stroke="#e8cf91" stroke-width="1.2" opacity="0.7"/></svg>`,
        barter: `<svg viewBox="0 0 64 52" aria-hidden="true" class="brk-box-svg"><rect x="10" y="16" width="44" height="28" rx="3" fill="#1a2722" stroke="#c8ab68" stroke-width="1.8"/><path d="M8 18h48v6H8z" fill="#23332c" stroke="#c8ab68" stroke-width="1.6"/><path d="M22 18v26M42 18v26" stroke="#c8ab68" stroke-width="1.5" opacity="0.8"/><path d="M28 29h8v6h-8z" fill="#e0be6f" stroke="#141d1a" stroke-width="1.2"/><path d="M20 12h24" stroke="#e8cf91" stroke-width="1.5" stroke-linecap="round"/></svg>`,
        crates: `<svg viewBox="0 0 64 52" aria-hidden="true" class="brk-box-svg"><rect x="11" y="11" width="42" height="33" rx="2.5" fill="#1c2421" stroke="#d4b36a" stroke-width="1.9"/><path d="M11 22h42M11 33h42M24 11v33M40 11v33" stroke="#9f8953" stroke-width="1.3" opacity="0.75"/><path d="M11 11l42 33M53 11L11 44" stroke="#e4c675" stroke-width="1" opacity="0.3"/><circle cx="32" cy="27.5" r="5" fill="#e4c675" stroke="#141d1a" stroke-width="1.4"/></svg>`,
        standing: `<svg viewBox="0 0 64 52" aria-hidden="true" class="brk-box-svg"><path d="M12 20a20 10 0 0 1 40 0v22a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V20z" fill="#1b2621" stroke="#c8ab68" stroke-width="1.8"/><path d="M12 22h40M32 10v34" stroke="#c8ab68" stroke-width="1.4" opacity="0.75"/><circle cx="32" cy="25" r="6" fill="#d8b461" stroke="#141d1a" stroke-width="1.4"/><path d="M32 22l1 2.2 2.4.2-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.2z" fill="#141d1a"/></svg>`,
        guide: `<svg viewBox="0 0 64 52" aria-hidden="true" class="brk-box-svg"><rect x="12" y="10" width="40" height="34" rx="3" fill="#1b2621" stroke="#c8ab68" stroke-width="1.8"/><path d="M20 19h24M20 27h24M20 35h15" stroke="#e4c675" stroke-width="2" stroke-linecap="round"/><circle cx="43" cy="35" r="4.5" fill="#d8b461" stroke="#141d1a" stroke-width="1.2"/></svg>`,
    };

    let spritesPreloaded = false;
    let activeCityId = "frostpeak";
    let activeBoxId = null; // null | "orders" | "barter" | "crates" | "standing" | "guide"
    let activeBarterMode = "tradeup"; // "tradeup" | "swap"
    let spriteState = "idle";
    let dialogueText = "";
    let lastReveal = null;
    let crateAnimTimer = null;
    let isOpeningCrate = false;

    function fmtNum(n) {
        return typeof format === "function" ? format(n) : String(Math.floor(n || 0));
    }

    function playSfx(name) {
        if (typeof window.playUiSfx === "function") {
            window.playUiSfx(name);
        }
    }

    function notify(msg) {
        if (typeof showToast === "function") {
            showToast(msg);
        }
    }

    function hashString(str) {
        let h = 2166136261 >>> 0;
        const s = String(str || "");
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
    }

    function makeRng(seed) {
        let a = (seed >>> 0) || 1;
        return function () {
            a = (a + 0x6d2b79f5) >>> 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function hasVillageBroker(provId) {
        return Object.prototype.hasOwnProperty.call(BROKER_CITIES, provId);
    }

    function preloadBrokerSprites() {
        if (spritesPreloaded) return;
        spritesPreloaded = true;
        Object.values(BROKER_SPRITES).forEach(url => {
            const img = new Image();
            img.decoding = "async";
            img.src = url;
        });
    }

    function defaultBrokerState() {
        return {
            standingXp: 0,
            cratesOpened: 0,
            salesCompleted: 0,
            bartersCompleted: 0,
            cities: {},
        };
    }

    function ensureBrokerState() {
        if (typeof gameData === "undefined") return defaultBrokerState();
        if (!gameData.broker || typeof gameData.broker !== "object" || Array.isArray(gameData.broker)) {
            gameData.broker = defaultBrokerState();
        }
        if (!Number.isFinite(gameData.broker.standingXp) || gameData.broker.standingXp < 0) {
            gameData.broker.standingXp = 0;
        }
        if (!Number.isFinite(gameData.broker.cratesOpened) || gameData.broker.cratesOpened < 0) {
            gameData.broker.cratesOpened = 0;
        }
        if (!Number.isFinite(gameData.broker.salesCompleted) || gameData.broker.salesCompleted < 0) {
            gameData.broker.salesCompleted = 0;
        }
        if (!Number.isFinite(gameData.broker.bartersCompleted) || gameData.broker.bartersCompleted < 0) {
            gameData.broker.bartersCompleted = 0;
        }
        if (!gameData.broker.cities || typeof gameData.broker.cities !== "object" || Array.isArray(gameData.broker.cities)) {
            gameData.broker.cities = {};
        }
        return gameData.broker;
    }

    function resetBrokerCycleState() {
        const b = ensureBrokerState();
        // Keep standingXp and cratesOpened permanent across rebirths; refresh contracts for the new life
        b.cities = {};
        activeBoxId = null;
        lastReveal = null;
        spriteState = "idle";
    }

    function getRankInfo(xp = ensureBrokerState().standingXp) {
        let current = BROKER_RANKS[0];
        let next = null;
        for (let i = 0; i < BROKER_RANKS.length; i++) {
            if (xp >= BROKER_RANKS[i].xp) {
                current = BROKER_RANKS[i];
                next = BROKER_RANKS[i + 1] || null;
            } else {
                break;
            }
        }
        const span = next ? Math.max(1, next.xp - current.xp) : 1;
        const pct = next ? Math.min(100, Math.max(0, ((xp - current.xp) / span) * 100)) : 100;
        return { current, next, xp, pct };
    }

    function getCurrentDays() {
        return typeof gameData !== "undefined" && Number.isFinite(gameData.days) ? Math.max(0, gameData.days) : 0;
    }

    function getCurrentCycle(nowDays = getCurrentDays()) {
        return Math.floor(nowDays / ROTATION_DAYS);
    }

    function getDaysRemainingInCycle(nowDays = getCurrentDays()) {
        const nextBoundary = (getCurrentCycle(nowDays) + 1) * ROTATION_DAYS;
        return Math.max(1, Math.ceil(nextBoundary - nowDays));
    }

    function formatDayDuration(days) {
        const d = Math.max(0, Math.ceil(days));
        if (d >= 365) {
            const yrs = Math.floor(d / 365);
            const rem = d % 365;
            return rem > 0 ? `${yrs}y ${rem}d` : `${yrs}y`;
        }
        return `${d}d`;
    }

    function resolveItem(id) {
        if (!id) return null;
        if (id === "medicinal-dust" && window.MEDICINAL_DUST) return window.MEDICINAL_DUST;
        if (typeof window.getMaterialById === "function") {
            const m = window.getMaterialById(id);
            if (m) return m;
        }
        if (typeof window.getHerbById === "function") {
            const h = window.getHerbById(id);
            if (h) return h;
        }
        return null;
    }

    function getOwned(id) {
        if (typeof window.getMaterialCount === "function") return window.getMaterialCount(id);
        return Math.max(0, Math.floor(Number(gameData?.materials?.[id]) || 0));
    }

    function getBeastMaterialsByTier(tier, cityCfg = null, rng = Math.random) {
        const all = Array.isArray(window.MATERIAL_DATA) ? window.MATERIAL_DATA : [];
        const base = all.filter(m => m && !m.isHerb && !m.isDust && m.tier === tier);
        if (!cityCfg?.isSouthernBroker) return base;
        const south = base.filter(m => m.isSouthernMaterial);
        const north = base.filter(m => !m.isSouthernMaterial);
        const wantSouth = rng() < 0.70;
        if (wantSouth && south.length) return south;
        if (!wantSouth && north.length) return north;
        return south.length ? south : base;
    }

    function getHerbsByTierSafe(tier, cityCfg = null, rng = Math.random) {
        let base;
        if (window.HERBS_BY_TIER && Array.isArray(window.HERBS_BY_TIER[tier]) && window.HERBS_BY_TIER[tier].length) {
            base = window.HERBS_BY_TIER[tier];
        } else {
            const all = Array.isArray(window.HERB_DATA) ? window.HERB_DATA : [];
            base = all.filter(h => h && h.tier === tier);
        }
        if (!cityCfg?.isSouthernBroker) return base;
        const south = base.filter(h => h.isSouthernHerb);
        const north = base.filter(h => !h.isSouthernHerb);
        const wantSouth = rng() < 0.70;
        if (wantSouth && south.length) return south;
        if (!wantSouth && north.length) return north;
        return south.length ? south : base;
    }

    function pickFrom(list, rng) {
        if (!Array.isArray(list) || !list.length) return null;
        return list[Math.floor(rng() * list.length)] || list[0];
    }

    function getBarDiscountedCost(baseQty, rank) {
        const mult = Math.max(0.5, 1 - (rank.barterDiscount || 0));
        return Math.max(1, Math.ceil(baseQty * mult));
    }

    function generateOrders(cityCfg, seed, slotCount) {
        const rng = makeRng(seed);
        const orders = [];
        const usedIds = new Set();

        for (let i = 0; i < slotCount; i++) {
            const wantHerb = i % 2 === 1;
            const tierIdx = i < cityCfg.tiers.length
                ? i
                : Math.min(cityCfg.tiers.length - 1, Math.floor(rng() * cityCfg.tiers.length));
            const tier = cityCfg.tiers[tierIdx];
            let pool = wantHerb ? getHerbsByTierSafe(tier, cityCfg, rng) : getBeastMaterialsByTier(tier, cityCfg, rng);
            if (!pool.length) pool = getBeastMaterialsByTier(tier, cityCfg, rng);
            if (!pool.length) pool = getHerbsByTierSafe(tier, cityCfg, rng);
            let item = null;
            for (let tries = 0; tries < 12; tries++) {
                const cand = pickFrom(pool, rng);
                if (cand && !usedIds.has(cand.id)) {
                    item = cand;
                    break;
                }
            }
            if (!item) {
                const fallbackTier = cityCfg.tiers[Math.floor(rng() * cityCfg.tiers.length)];
                const fallbackPool = (wantHerb ? getHerbsByTierSafe(fallbackTier, cityCfg, rng) : getBeastMaterialsByTier(fallbackTier, cityCfg, rng))
                    .filter(c => c && !usedIds.has(c.id));
                item = pickFrom(fallbackPool, rng) || pickFrom(pool, rng);
            }
            if (!item) continue;
            usedIds.add(item.id);

            const qtyRange = wantHerb
                ? [3 + Math.floor(rng() * 7), 2 + Math.floor(rng() * 4)]
                : [2 + Math.floor(rng() * 6), 2 + Math.floor(rng() * 3)];
            const qty = tier === "Mythic" ? Math.max(1, Math.min(3, qtyRange[1]))
                : tier === "Legendary" ? Math.max(2, Math.min(5, qtyRange[1] + 1))
                : Math.max(2, qtyRange[0]);

            const bonusPct = 60 + Math.floor(rng() * 121); // +60% to +180% above base sell price (1.6x to 2.8x)
            const unitSell = Math.max(8, Number(item.sellPrice) || 20);
            const rewardSS = Math.max(50, Math.round(unitSell * qty * (1 + bonusPct / 100)));
            const tierRank = Math.max(0, TIER_ORDER.indexOf(tier));
            const xp = 14 + tierRank * 10 + Math.floor(qty * 1.5);

            orders.push({
                id: `ord-${seed}-${i}`,
                matId: item.id,
                qty,
                rewardSS,
                bonusPct,
                xp,
                claimed: false,
            });
        }
        return orders;
    }

    function generateBarters(cityCfg, seed) {
        const rng = makeRng(seed ^ 0x9e3779b9);
        const barters = [];
        const usedTradeKeys = new Set();
        const usedSwapKeys = new Set();

        const pickDistinct = (list, keyPrefix, usedSet) => {
            if (!Array.isArray(list) || !list.length) return null;
            for (let t = 0; t < 12; t++) {
                const cand = pickFrom(list, rng);
                if (cand && !usedSet.has(`${keyPrefix}:${cand.id}`)) return cand;
            }
            return pickFrom(list, rng);
        };

        // 10 Cross-tier trade-ups across all tier steps in this city (beast drops + herbs)
        const steps = Math.max(1, cityCfg.tiers.length - 1);
        for (let i = 0; i < steps; i++) {
            const fromTier = cityCfg.tiers[i];
            const toTier = cityCfg.tiers[Math.min(cityCfg.tiers.length - 1, i + 1)];

            // 2 distinct beast trade-ups per tier step
            for (let bIdx = 0; bIdx < 2; bIdx++) {
                const fromBeast = pickDistinct(getBeastMaterialsByTier(fromTier, cityCfg, rng), `in-b-${i}`, usedTradeKeys);
                const toBeast = pickDistinct(getBeastMaterialsByTier(toTier, cityCfg, rng), `out-b-${i}`, usedTradeKeys);
                if (fromBeast && toBeast) {
                    usedTradeKeys.add(`in-b-${i}:${fromBeast.id}`);
                    usedTradeKeys.add(`out-b-${i}:${toBeast.id}`);
                    barters.push({
                        id: `bar-up-b-${seed}-${i}-${bIdx}`,
                        mode: "tradeup",
                        costList: [{ matId: fromBeast.id, qty: 4 + i }],
                        outMatId: toBeast.id,
                        outQty: 1,
                        xp: 18 + i * 8,
                        maxUses: 12,
                        used: 0,
                    });
                }
            }

            // 1 herb trade-up per tier step (+ 1 extra on first step => 4 herb + 6 beast = 10 total)
            const herbSlots = i === 0 ? 2 : 1;
            for (let hIdx = 0; hIdx < herbSlots; hIdx++) {
                const fromHerb = pickDistinct(getHerbsByTierSafe(fromTier, cityCfg, rng), `in-h-${i}`, usedTradeKeys);
                const toHerb = pickDistinct(getHerbsByTierSafe(toTier, cityCfg, rng), `out-h-${i}`, usedTradeKeys);
                if (fromHerb && toHerb) {
                    usedTradeKeys.add(`in-h-${i}:${fromHerb.id}`);
                    usedTradeKeys.add(`out-h-${i}:${toHerb.id}`);
                    barters.push({
                        id: `bar-up-h-${seed}-${i}-${hIdx}`,
                        mode: "tradeup",
                        costList: [{ matId: fromHerb.id, qty: 5 }],
                        outMatId: toHerb.id,
                        outQty: 2,
                        xp: 16 + i * 8,
                        maxUses: 12,
                        used: 0,
                    });
                }
            }
        }

        // 10 Direct swaps (4 Dust -> Herbs, 3 Dust -> Beast Drops, 3 Beast Drops -> Dust)
        const isCap = cityCfg.id === "heavenly-capital" || Boolean(cityCfg.isSouthernBroker);
        for (let i = 0; i < Math.min(4, cityCfg.tiers.length); i++) {
            const tier = cityCfg.tiers[i];
            const dustHerb = pickDistinct(getHerbsByTierSafe(tier, cityCfg, rng), "sw-dh", usedSwapKeys);
            if (dustHerb) {
                usedSwapKeys.add(`sw-dh:${dustHerb.id}`);
                const baseDust = isCap ? (35 + i * 22) : (12 + i * 10);
                barters.push({
                    id: `bar-sw-dh-${seed}-${i}`,
                    mode: "swap",
                    costList: [{ matId: "medicinal-dust", qty: baseDust }],
                    outMatId: dustHerb.id,
                    outQty: 2,
                    xp: 14 + i * 5,
                    maxUses: 15,
                    used: 0,
                });
            }
        }

        for (let i = 0; i < Math.min(3, cityCfg.tiers.length); i++) {
            const tier = cityCfg.tiers[i];
            const dustBeast = pickDistinct(getBeastMaterialsByTier(tier, cityCfg, rng), "sw-db", usedSwapKeys);
            if (dustBeast) {
                usedSwapKeys.add(`sw-db:${dustBeast.id}`);
                const baseDust = isCap ? (55 + i * 28) : (18 + i * 14);
                barters.push({
                    id: `bar-sw-db-${seed}-${i}`,
                    mode: "swap",
                    costList: [{ matId: "medicinal-dust", qty: baseDust }],
                    outMatId: dustBeast.id,
                    outQty: 1,
                    xp: 18 + i * 6,
                    maxUses: 12,
                    used: 0,
                });
            }
        }

        for (let i = 0; i < Math.min(3, cityCfg.tiers.length); i++) {
            const tier = cityCfg.tiers[Math.min(i, Math.max(0, cityCfg.tiers.length - 2))];
            const swapFrom = pickDistinct(getBeastMaterialsByTier(tier, cityCfg, rng), "sw-bd", usedSwapKeys);
            if (swapFrom) {
                usedSwapKeys.add(`sw-bd:${swapFrom.id}`);
                barters.push({
                    id: `bar-sw-bd-${seed}-${i}`,
                    mode: "swap",
                    costList: [{ matId: swapFrom.id, qty: 2 }],
                    outMatId: "medicinal-dust",
                    outQty: isCap ? (55 + i * 25) : (20 + i * 12),
                    xp: 12 + i * 4,
                    maxUses: 18,
                    used: 0,
                });
            }
        }

        return barters;
    }

    function ensureCityState(cityId) {
        const cityCfg = BROKER_CITIES[cityId];
        if (!cityCfg) return null;
        const b = ensureBrokerState();
        const cycle = getCurrentCycle();
        const rankInfo = getRankInfo(b.standingXp);
        let cs = b.cities[cityId];

        // Auto-refresh every 548 in-game days (1.5 years)
        if (!cs || cs.cycle !== cycle) {
            const orderSeed = hashString(`${cityId}:orders:${cycle}`);
            const barterSeed = hashString(`${cityId}:barter:${cycle}`);
            cs = {
                cycle,
                orders: generateOrders(cityCfg, orderSeed, rankInfo.current.orderSlots),
                barters: generateBarters(cityCfg, barterSeed),
            };
            b.cities[cityId] = cs;
            return cs;
        }

        // Top up slots smoothly if rank increased or an older save had fewer slots/deals
        if (!Array.isArray(cs.orders) || cs.orders.length < rankInfo.current.orderSlots) {
            const existingIds = new Set((cs.orders || []).map(o => o.matId));
            const extraSeed = hashString(`${cityId}:slot:${cycle}:${rankInfo.current.orderSlots}`);
            const grown = generateOrders(cityCfg, extraSeed, rankInfo.current.orderSlots + existingIds.size);
            if (!Array.isArray(cs.orders)) cs.orders = [];
            for (let i = 0; i < grown.length && cs.orders.length < rankInfo.current.orderSlots; i++) {
                if (!existingIds.has(grown[i].matId)) {
                    existingIds.add(grown[i].matId);
                    cs.orders.push(grown[i]);
                }
            }
        }
        if (!Array.isArray(cs.barters) || cs.barters.length < 16) {
            const barterSeed = hashString(`${cityId}:barter:${cycle}`);
            const fullBarters = generateBarters(cityCfg, barterSeed);
            if (!Array.isArray(cs.barters) || !cs.barters.length) {
                cs.barters = fullBarters;
            } else {
                const haveKeys = new Set(cs.barters.map(d => `${d.mode}:${d.outMatId}:${d.costList?.[0]?.matId || ""}`));
                fullBarters.forEach(d => {
                    const key = `${d.mode}:${d.outMatId}:${d.costList?.[0]?.matId || ""}`;
                    if (!haveKeys.has(key)) {
                        haveKeys.add(key);
                        cs.barters.push(d);
                    }
                });
            }
        }
        return cs;
    }

    function getCityStateNoRotate(cityId) {
        return ensureCityState(cityId);
    }

    function rollWeightedTier(weights, rareBoost) {
        const adjusted = weights.map((w, idx) => {
            const boost = idx >= 2 ? (1 + rareBoost * 2.2) : 1;
            return { tier: w.tier, w: w.w * boost };
        });
        const total = adjusted.reduce((s, e) => s + e.w, 0);
        let r = Math.random() * total;
        for (let i = 0; i < adjusted.length; i++) {
            r -= adjusted[i].w;
            if (r <= 0) return adjusted[i].tier;
        }
        return adjusted[adjusted.length - 1].tier;
    }

    function createIconBox(matId, tier, sizeClass = "") {
        const box = document.createElement("div");
        box.className = `brk-item-icon ${sizeClass}`.trim();
        const color = TIER_COLORS[tier] || "#cbd5e1";
        box.style.borderColor = `${color}66`;
        if (typeof window.getMaterialIconSvg === "function") {
            box.innerHTML = window.getMaterialIconSvg(matId);
        }
        return box;
    }

    function makeMetaSep() {
        const s = document.createElement("span");
        s.className = "brk-sep";
        s.setAttribute("aria-hidden", "true");
        s.textContent = "·";
        return s;
    }

    function isHighTier(tier) {
        return ["Epic", "Legendary", "Mythic"].includes(tier);
    }

    function setSprite(nextState, customLine) {
        spriteState = BROKER_SPRITES[nextState] ? nextState : "idle";
        if (typeof customLine === "string") dialogueText = customLine;
        const img = document.getElementById("brkCharacterImg");
        if (img) {
            img.src = BROKER_SPRITES[spriteState];
            img.classList.remove("is-pop");
            void img.offsetWidth;
            img.classList.add("is-pop");
        }
        const quote = document.getElementById("brkDialogueLine");
        if (quote && dialogueText) {
            quote.textContent = dialogueText;
        }
    }

    function saveSafe() {
        if (typeof saveGameData === "function") {
            Promise.resolve(saveGameData()).catch(err => console.warn("Broker save failed:", err));
        }
        if (typeof updateUI === "function") updateUI(true);
        else if (typeof formatCoins === "function") formatCoins();
    }

    function refreshMaterialsSafe() {
        if (typeof window.renderInventoryMaterials === "function") {
            try {
                window.renderInventoryMaterials();
            } catch (err) {
                console.warn("Materials refresh failed:", err);
            }
        }
    }

    function openBrokerBox(boxId) {
        if (!["orders", "barter", "crates", "standing", "guide"].includes(boxId)) return;
        if (activeBoxId === boxId) {
            if (!isDesktopBrokerMode()) {
                closeBrokerBox();
            }
            return;
        }
        activeBoxId = boxId;
        lastReveal = null;
        if (crateAnimTimer) {
            clearTimeout(crateAnimTimer);
            crateAnimTimer = null;
            isOpeningCrate = false;
        }
        if (boxId === "orders" || boxId === "barter") {
            ensureCityState(activeCityId);
        }
        const cityCfg = BROKER_CITIES[activeCityId];
        if (boxId === "orders") {
            setSprite("check1", `"Show me what you want to sell. The list rotates every ${formatDayDuration(ROTATION_DAYS)}."`);
        } else if (boxId === "barter") {
            setSprite("check2", "\"Hand over your surplus and I will weigh out a clean trade for your bag.\"");
        } else if (boxId === "crates") {
            setSprite("check3", "\"Sealed timber, honest odds. Pick a crate if you want a surprise.\"");
        } else if (boxId === "guide") {
            setSprite("check1", `"Each box on this counter serves a different purpose."`);
        } else {
            setSprite("check1", `"${cityCfg.brokerName} remembers every steady partner."`);
        }
        playSfx("broker-box-open");
        syncStageLayoutClasses();
        renderDrawer();
        updateBoxActiveStates();
    }

    function syncStageLayoutClasses() {
        const root = document.getElementById("brokerWorkshopRoot");
        if (!root) return;
        const isLeftBox = activeBoxId === "orders" || activeBoxId === "barter";
        const isRightBox = activeBoxId === "crates" || activeBoxId === "standing" || activeBoxId === "guide";
        root.classList.toggle("is-panel-open", Boolean(activeBoxId));
        root.classList.toggle("is-panel-left", isLeftBox);
        root.classList.toggle("is-panel-right", isRightBox);
    }

    function closeBrokerBox() {
        if (isDesktopBrokerMode()) {
            return;
        }
        if (crateAnimTimer) {
            clearTimeout(crateAnimTimer);
            crateAnimTimer = null;
            isOpeningCrate = false;
        }
        activeBoxId = null;
        lastReveal = null;
        const cityCfg = BROKER_CITIES[activeCityId];
        setSprite("idle", `"${cityCfg.greeting}"`);
        playSfx("broker-box-close");
        syncStageLayoutClasses();
        renderDrawer();
        updateBoxActiveStates();
    }

    function updateBoxActiveStates() {
        const root = document.getElementById("brokerWorkshopRoot");
        if (!root) return;
        const cs = getCityStateNoRotate(activeCityId);
        const rankInfo = getRankInfo();
        const openOrders = cs ? cs.orders.filter(o => !o.claimed).length : 0;
        const openBarters = cs ? cs.barters.filter(b => (Number(b.used) || 0) < (Number(b.maxUses) || 1)).length : 0;

        const cityCfg = BROKER_CITIES[activeCityId];
        const crateCount = cityCfg && Array.isArray(cityCfg.crates) ? cityCfg.crates.length : 5;
        root.querySelectorAll(".brk-crate-btn").forEach(btn => {
            const id = btn.dataset.boxId;
            btn.classList.toggle("is-active", id === activeBoxId);
            const sub = btn.querySelector(".brk-crate-sub");
            if (!sub) return;
            if (id === "orders") sub.textContent = openOrders ? `${openOrders} open` : "All sold";
            else if (id === "barter") sub.textContent = `${openBarters} deals`;
            else if (id === "crates") sub.textContent = `${crateCount} crates`;
            else if (id === "standing") sub.textContent = `Rank ${rankInfo.current.rank}`;
            else if (id === "guide") sub.textContent = "How it works";
        });

        const headerMeta = root.querySelector("#brkHeaderMeta");
        if (headerMeta) {
            const payoutPct = Math.round(rankInfo.current.payoutBonus * 100);
            const remStr = formatDayDuration(getDaysRemainingInCycle());
            headerMeta.textContent = payoutPct > 0
                ? `+${payoutPct}% Sell Payout · Refresh in ${remStr}`
                : `Base Payout · Refresh in ${remStr}`;
        }
    }

    function fillBuyOrder(orderId) {
        const cityCfg = BROKER_CITIES[activeCityId];
        const cs = getCityStateNoRotate(activeCityId);
        if (!cityCfg || !cs) return;
        const rankInfo = getRankInfo();
        const order = cs.orders.find(o => o.id === orderId);
        if (!order) {
            notify("That listing is no longer active.");
            renderDrawer();
            return;
        }
        if (order.claimed) {
            notify("That item request is already completed.");
            renderDrawer();
            return;
        }
        const mat = resolveItem(order.matId);
        if (!mat) {
            notify("Could not find that material in your records.");
            return;
        }
        const owned = getOwned(order.matId);
        if (owned < order.qty) {
            setSprite("check1", `"I need ${order.qty}x ${mat.name}. You have ${fmtNum(owned)}."`);
            notify(`Need ${order.qty}x ${mat.name} (${fmtNum(owned)} owned).`);
            return;
        }
        if (typeof window.consumeMaterial !== "function" || !window.consumeMaterial(order.matId, order.qty)) {
            notify(`Could not hand over ${order.qty}x ${mat.name}.`);
            renderDrawer();
            return;
        }

        const totalSS = Math.max(0, Math.round((Number(order.rewardSS) || 0) * (1 + rankInfo.current.payoutBonus)));
        gameData.coins = (Number(gameData.coins) || 0) + totalSS;
        if (typeof addLifetimeCoins === "function") addLifetimeCoins(totalSS);
        else if (typeof gameData.lifetimeCoinsGained === "number") gameData.lifetimeCoinsGained += totalSS;
        const bState = ensureBrokerState();
        bState.standingXp += Number(order.xp) || 0;
        bState.salesCompleted = (bState.salesCompleted || 0) + 1;
        order.claimed = true;
        if (typeof checkAchievements === "function") checkAchievements();

        const isEcstatic = totalSS >= cityCfg.ecstaticThresholdSS || isHighTier(mat.tier);
        setSprite(
            isEcstatic ? "ecstatic" : "buy",
            isEcstatic
                ? `"Magnificent goods! I am paying you ${fmtNum(totalSS)} Spirit Stones!"`
                : `"Fair goods, fair coin. I am paying you ${fmtNum(totalSS)} Spirit Stones."`
        );
        playSfx("sell");
        notify(`Sold ${order.qty}x ${mat.name}: +${fmtNum(totalSS)} SS to you · +${Number(order.xp) || 0} XP`);
        refreshMaterialsSafe();
        saveSafe();
        updateBoxActiveStates();
        renderDrawer();
    }

    function executeBarter(barterId) {
        const cityCfg = BROKER_CITIES[activeCityId];
        const cs = getCityStateNoRotate(activeCityId);
        if (!cityCfg || !cs) return;
        const rankInfo = getRankInfo();
        const deal = cs.barters.find(b => b.id === barterId);
        if (!deal) {
            notify("That barter offer is no longer active.");
            renderDrawer();
            return;
        }
        deal.used = Math.max(0, Number(deal.used) || 0);
        deal.maxUses = Math.max(1, Number(deal.maxUses) || 1);
        if (deal.used >= deal.maxUses) {
            notify(`This barter deal is sold out until the next ${formatDayDuration(ROTATION_DAYS)} rotation.`);
            renderDrawer();
            return;
        }

        const adjCosts = (Array.isArray(deal.costList) ? deal.costList : []).map(c => ({
            matId: c.matId,
            qty: getBarDiscountedCost(c.qty, rankInfo.current),
        }));
        for (const c of adjCosts) {
            const owned = getOwned(c.matId);
            if (owned < c.qty) {
                const m = resolveItem(c.matId);
                const msg = `Need ${c.qty}x ${m ? m.name : c.matId} (${fmtNum(owned)} owned).`;
                setSprite("check2", `"Bring ${c.qty}x ${m ? m.name : c.matId} and we have a deal."`);
                notify(msg);
                return;
            }
        }
        const outMat = resolveItem(deal.outMatId);
        if (!outMat) {
            notify("Could not resolve barter reward.");
            return;
        }
        if (typeof window.consumeMaterial !== "function" || typeof window.addMaterial !== "function") {
            notify("Material storage is not ready yet.");
            return;
        }

        const taken = [];
        for (const c of adjCosts) {
            if (!window.consumeMaterial(c.matId, c.qty)) {
                taken.forEach(prev => window.addMaterial(prev.matId, prev.qty));
                notify("Could not complete trade. Check your materials.");
                renderDrawer();
                return;
            }
            taken.push(c);
        }
        window.addMaterial(deal.outMatId, deal.outQty);
        deal.used += 1;
        const bState = ensureBrokerState();
        bState.standingXp += Number(deal.xp) || 0;
        bState.bartersCompleted = (bState.bartersCompleted || 0) + 1;
        if (typeof checkAchievements === "function") checkAchievements();

        const isEcstatic = isHighTier(outMat.tier);
        setSprite(
            isEcstatic ? "ecstatic" : "buy",
            isEcstatic
                ? `"Fine trade! Take these ${deal.outQty}x ${outMat.name} for your bag!"`
                : `"Balanced scales. Sent ${deal.outQty}x ${outMat.name} to your bag."`
        );
        playSfx("sell");
        notify(`Barter complete: +${deal.outQty}x ${outMat.name}`);
        refreshMaterialsSafe();
        saveSafe();
        updateBoxActiveStates();
        renderDrawer();
    }

    function openMysteryCrate(crateId) {
        if (isOpeningCrate) return;
        const cityCfg = BROKER_CITIES[activeCityId];
        const crate = cityCfg.crates.find(c => c.id === crateId);
        if (!crate) return;
        if ((Number(gameData.coins) || 0) < crate.costSS) {
            setSprite("check3", `"You need ${fmtNum(crate.costSS)} Spirit Stones for ${crate.name}."`);
            notify(`Need ${fmtNum(crate.costSS)} Spirit Stones to open ${crate.name}.`);
            return;
        }
        gameData.coins -= crate.costSS;
        isOpeningCrate = true;
        lastReveal = null;

        // Play crisp 3-frame checking animation: unseal -> check inside x2 -> reveal
        const frames = ["check1", "check2", "check3"];
        let idx = 0;
        setSprite(frames[0], `"Unsealing ${crate.name}..."`);
        playSfx("broker-crate-unseal");
        renderDrawer();

        const step = () => {
            idx += 1;
            if (idx < frames.length) {
                setSprite(frames[idx], idx === 1 ? `"Prying open the lid and checking inside..."` : `"Sorting what is tucked inside..."`);
                playSfx(idx === 1 ? "broker-crate-check" : "broker-crate-check-2");
                crateAnimTimer = setTimeout(step, 210);
                return;
            }
            crateAnimTimer = null;
            finalizeCrateOpen(cityCfg, crate);
        };
        crateAnimTimer = setTimeout(step, 210);
    }

    function finalizeCrateOpen(cityCfg, crate) {
        const b = ensureBrokerState();
        const rankInfo = getRankInfo(b.standingXp);
        const rewards = [];

        if (crate.kind === "dust") {
            const qty = crate.qtyMin + Math.floor(Math.random() * (crate.qtyMax - crate.qtyMin + 1));
            window.addMaterial("medicinal-dust", qty);
            rewards.push({ matId: "medicinal-dust", name: "Medicinal Dust", tier: "Common", qty });
            if (Math.random() < 0.45 + rankInfo.current.crateRareBoost) {
                const hTier = rollWeightedTier(crate.weights, rankInfo.current.crateRareBoost);
                const hPool = getHerbsByTierSafe(hTier, cityCfg);
                const herb = hPool[Math.floor(Math.random() * hPool.length)];
                if (herb) {
                    window.addMaterial(herb.id, 1);
                    rewards.push({ matId: herb.id, name: herb.name, tier: herb.tier, qty: 1 });
                }
            }
        } else {
            const tier = rollWeightedTier(crate.weights, rankInfo.current.crateRareBoost);
            const qty = crate.qtyMin + Math.floor(Math.random() * (crate.qtyMax - crate.qtyMin + 1));
            const pool = crate.kind === "herb" ? getHerbsByTierSafe(tier, cityCfg) : getBeastMaterialsByTier(tier, cityCfg);
            const item = pool[Math.floor(Math.random() * pool.length)] || (crate.kind === "herb" ? getHerbsByTierSafe("Common", cityCfg)[0] : getBeastMaterialsByTier("Common", cityCfg)[0]);
            if (item) {
                window.addMaterial(item.id, qty);
                rewards.push({ matId: item.id, name: item.name, tier: item.tier, qty });
            }
            if (rankInfo.current.bonusItemChance > 0 && Math.random() < rankInfo.current.bonusItemChance) {
                const bTier = rollWeightedTier(crate.weights, rankInfo.current.crateRareBoost);
                const bPool = crate.kind === "herb" ? getHerbsByTierSafe(bTier, cityCfg) : getBeastMaterialsByTier(bTier, cityCfg);
                const bonus = bPool[Math.floor(Math.random() * bPool.length)];
                if (bonus) {
                    window.addMaterial(bonus.id, 1);
                    rewards.push({ matId: bonus.id, name: bonus.name, tier: bonus.tier, qty: 1 });
                }
            }
        }

        b.standingXp += crate.xp;
        b.cratesOpened += 1;
        isOpeningCrate = false;
        if (typeof checkAchievements === "function") checkAchievements();

        const hasHigh = rewards.some(r => isHighTier(r.tier));
        lastReveal = { crateId: crate.id, crateName: crate.name, rewards, xp: crate.xp, isHigh: hasHigh };

        setSprite(
            hasHigh ? "ecstatic" : "buy",
            hasHigh
                ? `"Splendid pull from ${crate.name}! Every piece goes straight into your bag!"`
                : `"A tidy find inside ${crate.name} for your bag."`
        );
        playSfx(hasHigh ? "broker-crate-jackpot" : "broker-crate-reveal");
        refreshMaterialsSafe();
        saveSafe();
        updateBoxActiveStates();
        renderDrawer();
    }

    function buildDrawerHeader(title, subtitle) {
        const head = document.createElement("div");
        head.className = "brk-drawer-head";
        const left = document.createElement("div");
        left.className = "brk-drawer-title-wrap";
        const h = document.createElement("h4");
        h.textContent = title;
        left.appendChild(h);
        if (subtitle) {
            const p = document.createElement("p");
            p.className = "brk-drawer-sub";
            p.textContent = subtitle;
            left.appendChild(p);
        }
        if (!isDesktopBrokerMode()) {
            const closeBtn = document.createElement("button");
            closeBtn.type = "button";
            closeBtn.className = "w3-button brk-close-btn";
            closeBtn.textContent = "Close";
            closeBtn.onclick = closeBrokerBox;
            head.append(left, closeBtn);
        } else {
            head.append(left);
        }
        return head;
    }

    function renderOrdersContent(panel, cityCfg, cs, rankInfo) {
        const remStr = formatDayDuration(getDaysRemainingInCycle());
        const bonusNote = rankInfo.current.payoutBonus > 0
            ? ` · +${Math.round(rankInfo.current.payoutBonus * 100)}% Standing payout`
            : "";
        panel.appendChild(
            buildDrawerHeader(
                "Sell Items",
                `${cs.orders.filter(o => !o.claimed).length} / ${cs.orders.length} open${bonusNote} · Auto-refreshes in ${remStr}`
            )
        );

        const list = document.createElement("div");
        list.className = "brk-list";
        cs.orders.forEach(order => {
            const mat = resolveItem(order.matId);
            if (!mat) return;
            const owned = getOwned(order.matId);
            const payout = Math.round(order.rewardSS * (1 + rankInfo.current.payoutBonus));
            const row = document.createElement("div");
            row.className = `brk-row ${order.claimed ? "is-done" : ""}`.trim();

            const info = document.createElement("div");
            info.className = "brk-row-info";
            const title = document.createElement("div");
            title.className = "brk-row-title";
            title.textContent = `${order.qty}x ${mat.name}`;
            const meta = document.createElement("div");
            meta.className = "brk-row-meta";
            meta.append(
                document.createTextNode(mat.tier || "Common"),
                makeMetaSep(),
                document.createTextNode(`${fmtNum(owned)} / ${order.qty} owned`),
                makeMetaSep(),
                document.createTextNode(`+${order.bonusPct}% vs sell`),
                makeMetaSep(),
                document.createTextNode(`+${order.xp} XP`)
            );
            info.append(title, meta);

            const act = document.createElement("button");
            act.type = "button";
            act.className = "w3-button brk-action-btn";
            if (order.claimed) {
                act.textContent = "Sold";
                act.disabled = true;
            } else {
                const canFill = owned >= order.qty;
                act.textContent = `Sell · +${fmtNum(payout)} SS`;
                if (!canFill) {
                    act.classList.add("is-unaffordable");
                    act.setAttribute("aria-disabled", "true");
                }
                act.onclick = () => {
                    if (getOwned(order.matId) < order.qty) {
                        setSprite("check1", `"I need ${order.qty}x ${mat.name}. You have ${fmtNum(getOwned(order.matId))}."`);
                        notify(`Need ${order.qty}x ${mat.name} (${fmtNum(getOwned(order.matId))} owned).`);
                        return;
                    }
                    fillBuyOrder(order.id);
                };
            }

            row.append(createIconBox(mat.id, mat.tier), info, act);
            list.appendChild(row);
        });
        panel.appendChild(list);
    }

    function renderBarterContent(panel, cityCfg, cs, rankInfo) {
        const remStr = formatDayDuration(getDaysRemainingInCycle());
        panel.appendChild(
            buildDrawerHeader(
                "Barter Chest",
                rankInfo.current.barterDiscount > 0
                    ? `${Math.round(rankInfo.current.barterDiscount * 100)}% Standing cost discount active · Auto-refreshes in ${remStr}`
                    : `Trade surplus materials upward or swap dust · Auto-refreshes in ${remStr}`
            )
        );

        const tabs = document.createElement("div");
        tabs.className = "brk-seg-tabs";
        const upBtn = document.createElement("button");
        upBtn.type = "button";
        upBtn.className = `w3-button brk-seg-btn ${activeBarterMode === "tradeup" ? "is-active" : ""}`;
        upBtn.textContent = `Trade Up (${cs.barters.filter(d => d.mode === "tradeup").length})`;
        upBtn.onclick = () => { activeBarterMode = "tradeup"; playSfx("subtab"); renderDrawer(); };
        const swBtn = document.createElement("button");
        swBtn.type = "button";
        swBtn.className = `w3-button brk-seg-btn ${activeBarterMode === "swap" ? "is-active" : ""}`;
        swBtn.textContent = `Direct Swap (${cs.barters.filter(d => d.mode === "swap").length})`;
        swBtn.onclick = () => { activeBarterMode = "swap"; playSfx("subtab"); renderDrawer(); };
        tabs.append(upBtn, swBtn);
        panel.appendChild(tabs);

        const deals = cs.barters.filter(d => d.mode === activeBarterMode);
        const list = document.createElement("div");
        list.className = "brk-list";
        deals.forEach(deal => {
            const outMat = resolveItem(deal.outMatId);
            if (!outMat) return;
            const used = Math.max(0, Number(deal.used) || 0);
            const maxUses = Math.max(1, Number(deal.maxUses) || 1);
            const costAdj = (Array.isArray(deal.costList) ? deal.costList : []).map(c => ({
                matId: c.matId,
                mat: resolveItem(c.matId),
                qty: getBarDiscountedCost(c.qty, rankInfo.current),
            }));
            const soldOut = used >= maxUses;
            const canAfford = !soldOut && costAdj.every(c => getOwned(c.matId) >= c.qty);

            const row = document.createElement("div");
            row.className = `brk-row ${soldOut ? "is-done" : ""}`.trim();

            const info = document.createElement("div");
            info.className = "brk-row-info";
            const title = document.createElement("div");
            title.className = "brk-row-title";
            title.textContent = `${deal.outQty}x ${outMat.name}`;
            const costText = costAdj.map(c => `${c.qty}x ${c.mat ? c.mat.name : c.matId} (${fmtNum(getOwned(c.matId))})`).join(", ");
            const meta = document.createElement("div");
            meta.className = "brk-row-meta";
            meta.append(
                document.createTextNode(`Cost: ${costText}`),
                makeMetaSep(),
                document.createTextNode(`${maxUses - used} left`),
                makeMetaSep(),
                document.createTextNode(`+${deal.xp} XP`)
            );
            info.append(title, meta);

            const act = document.createElement("button");
            act.type = "button";
            act.className = "w3-button brk-action-btn";
            act.textContent = soldOut ? "Sold Out" : (activeBarterMode === "tradeup" ? "Trade Up" : "Swap");
            if (soldOut) {
                act.disabled = true;
            } else if (!canAfford) {
                act.classList.add("is-unaffordable");
                act.setAttribute("aria-disabled", "true");
            }
            act.onclick = () => executeBarter(deal.id);

            row.append(createIconBox(outMat.id, outMat.tier), info, act);
            list.appendChild(row);
        });
        panel.appendChild(list);
    }

    function renderCratesContent(panel, cityCfg, rankInfo) {
        panel.appendChild(
            buildDrawerHeader(
                "Mystery Crates",
                rankInfo.current.crateRareBoost > 0
                    ? `Improved rare odds active · ${fmtNum(gameData.coins)} SS available`
                    : `Unseal crates for herbs, dust, or beast drops · ${fmtNum(gameData.coins)} SS available`
            )
        );

        if (isOpeningCrate) {
            const loading = document.createElement("div");
            loading.className = "brk-crate-reveal is-shaking";
            loading.textContent = "Inspecting crate contents...";
            panel.appendChild(loading);
            return;
        }

        if (lastReveal) {
            const rev = document.createElement("div");
            rev.className = `brk-crate-reveal ${lastReveal.isHigh ? "is-high" : ""}`.trim();
            const rt = document.createElement("div");
            rt.className = "brk-reveal-title";
            rt.textContent = `${lastReveal.crateName} Opened · +${lastReveal.xp} Standing XP`;
            rev.appendChild(rt);

            const items = document.createElement("div");
            items.className = "brk-reveal-items";
            lastReveal.rewards.forEach(r => {
                const chip = document.createElement("div");
                chip.className = "brk-reveal-item";
                const txt = document.createElement("div");
                txt.className = "brk-row-info";
                const nm = document.createElement("div");
                nm.className = "brk-row-title";
                nm.textContent = `${r.qty}x ${r.name}`;
                const mt = document.createElement("div");
                mt.className = "brk-row-meta";
                mt.textContent = r.tier;
                mt.style.color = TIER_COLORS[r.tier] || "#cbd5e1";
                txt.append(nm, mt);
                chip.append(createIconBox(r.matId, r.tier, "is-sm"), txt);
                items.appendChild(chip);
            });
            rev.appendChild(items);

            const actions = document.createElement("div");
            actions.className = "brk-reveal-actions";
            const crate = cityCfg.crates.find(c => c.id === lastReveal.crateId);
            if (crate) {
                const again = document.createElement("button");
                again.type = "button";
                again.className = "w3-button brk-action-btn";
                again.textContent = `Open Another · ${fmtNum(crate.costSS)} SS`;
                if ((Number(gameData.coins) || 0) < crate.costSS) {
                    again.classList.add("is-unaffordable");
                    again.setAttribute("aria-disabled", "true");
                }
                again.onclick = () => openMysteryCrate(crate.id);
                actions.appendChild(again);
            }
            const back = document.createElement("button");
            back.type = "button";
            back.className = "w3-button brk-secondary-btn";
            back.textContent = "All Crates";
            back.onclick = () => { lastReveal = null; renderDrawer(); };
            actions.appendChild(back);
            rev.appendChild(actions);
            panel.appendChild(rev);
            return;
        }

        const list = document.createElement("div");
        list.className = "brk-list";
        cityCfg.crates.forEach(crate => {
            const row = document.createElement("div");
            row.className = "brk-row";
            const info = document.createElement("div");
            info.className = "brk-row-info";
            const title = document.createElement("div");
            title.className = "brk-row-title";
            title.textContent = crate.name;
            const meta = document.createElement("div");
            meta.className = "brk-row-meta";
            meta.append(
                document.createTextNode(crate.summary),
                makeMetaSep(),
                document.createTextNode(`+${crate.xp} XP`)
            );
            info.append(title, meta);

            const act = document.createElement("button");
            act.type = "button";
            act.className = "w3-button brk-action-btn";
            act.textContent = `Open · ${fmtNum(crate.costSS)} SS`;
            if ((Number(gameData.coins) || 0) < crate.costSS) {
                act.classList.add("is-unaffordable");
                act.setAttribute("aria-disabled", "true");
            }
            act.onclick = () => openMysteryCrate(crate.id);

            const ic = document.createElement("div");
            ic.className = "brk-item-icon";
            ic.innerHTML = BOX_SVG.crates;
            row.append(ic, info, act);
            list.appendChild(row);
        });
        panel.appendChild(list);
    }

    function renderStandingContent(panel, rankInfo) {
        const b = ensureBrokerState();
        panel.appendChild(
            buildDrawerHeader(
                `Broker Standing · Rank ${rankInfo.current.rank}`,
                `${rankInfo.current.title} · ${fmtNum(b.standingXp)} XP · ${fmtNum(b.cratesOpened)} crates opened`
            )
        );

        const progWrap = document.createElement("div");
        progWrap.className = "brk-xp-wrap";
        const bar = document.createElement("div");
        bar.className = "brk-xp-bar";
        const fill = document.createElement("div");
        fill.className = "brk-xp-fill";
        fill.style.width = `${rankInfo.pct.toFixed(1)}%`;
        bar.appendChild(fill);
        const label = document.createElement("div");
        label.className = "brk-xp-label";
        label.textContent = rankInfo.next
            ? `${fmtNum(b.standingXp)} / ${fmtNum(rankInfo.next.xp)} XP to ${rankInfo.next.title}`
            : `Maximum rank reached (${fmtNum(b.standingXp)} XP)`;
        progWrap.append(bar, label);
        panel.appendChild(progWrap);

        const list = document.createElement("div");
        list.className = "brk-list brk-rank-list";
        BROKER_RANKS.forEach(r => {
            const unlocked = b.standingXp >= r.xp;
            const row = document.createElement("div");
            row.className = `brk-rank-row ${unlocked ? "is-unlocked" : ""}`.trim();
            const left = document.createElement("div");
            left.className = "brk-row-title";
            left.textContent = `Rank ${r.rank} · ${r.title}`;
            const right = document.createElement("div");
            right.className = "brk-row-meta";
            right.textContent = `${r.perkText} · ${unlocked ? "Unlocked" : `${fmtNum(r.xp)} XP`}`;
            row.append(left, right);
            list.appendChild(row);
        });
        panel.appendChild(list);
    }

    function renderGuideContent(panel, cityCfg, rankInfo) {
        panel.appendChild(
            buildDrawerHeader(
                "Counter Guide",
                `How each box at ${cityCfg.brokerName}'s counter works`
            )
        );

        const list = document.createElement("div");
        list.className = "brk-list";

        const rareBoostNote = rankInfo.current.crateRareBoost > 0
            ? ` Your current rank boosts Rare+ crate weights by +${Math.round(rankInfo.current.crateRareBoost * 220)}%.`
            : "";

        const crateDetails = cityCfg.crates.map(crate => {
            const adj = crate.weights.map((w, idx) => {
                const boost = idx >= 2 ? (1 + rankInfo.current.crateRareBoost * 2.2) : 1;
                return { tier: w.tier, w: w.w * boost };
            });
            const total = adj.reduce((s, e) => s + e.w, 0) || 1;
            const odds = adj.map(e => `${e.tier} ${Math.round((e.w / total) * 100)}%`).join(", ");
            return `${crate.name} (${fmtNum(crate.costSS)} SS): ${crate.summary} Odds: ${odds}.`;
        }).join(" ");

        const entries = [
            {
                key: "orders",
                title: "Sell Items",
                body: `Sell requested herbs and beast drops to the Broker for 1.6x to 2.8x base sell value in Spirit Stones, paid straight to you with your Standing bonus and Standing XP. Listings rotate automatically every 1.5 in-game years (${ROTATION_DAYS} days).`,
            },
            {
                key: "barter",
                title: "Barter Chest",
                body: `Contains two tabs with 20 total offers per rotation. Trade Up turns surplus lower-tier beast drops or herbs into higher-tier items. Direct Swap trades Medicinal Dust for targeted herbs or beast drops, or converts extra beast drops into Medicinal Dust. Deals auto-refresh every 1.5 in-game years (${ROTATION_DAYS} days), and higher Standing ranks cut barter costs.`,
            },
            {
                key: "crates",
                title: "Mystery Crates",
                body: `Spend Spirit Stones to unseal random herbs, Medicinal Dust, or beast drops in standard or bulk crates and earn Standing XP.${rareBoostNote} ${crateDetails}`,
            },
            {
                key: "standing",
                title: "Standing",
                body: `Permanent Broker reputation shared between Frostpeak Outpost and Heavenly Capital. Standing XP and total crates opened stay with you across rebirths, while city listings reset each new life. Higher ranks unlock more Sell Items slots (10 to 16), up to +30% Spirit Stone payout, up to -25% barter costs, better rare crate odds, and up to a 40% bonus crate item chance.`,
            },
            {
                key: "cities",
                title: "City Stock Differences",
                body: `Frostpeak Outpost trades Common to Epic materials for earlier progression. Heavenly Capital trades Rare to Mythic materials with higher payouts and pricier crates. Both locations share the same Standing rank and XP pool.`,
            },
        ];

        entries.forEach(item => {
            const row = document.createElement("div");
            row.className = "brk-guide-card";
            const head = document.createElement("div");
            head.className = "brk-guide-head";
            if (BOX_SVG[item.key]) {
                const ic = document.createElement("div");
                ic.className = "brk-item-icon is-sm";
                ic.innerHTML = BOX_SVG[item.key];
                head.appendChild(ic);
            }
            const t = document.createElement("div");
            t.className = "brk-row-title";
            t.textContent = item.title;
            head.appendChild(t);
            const p = document.createElement("p");
            p.className = "brk-guide-text";
            p.textContent = item.body;
            row.append(head, p);
            list.appendChild(row);
        });

        panel.appendChild(list);
    }

    function renderDrawer() {
        const host = document.getElementById("brkDrawerOverlay");
        if (!host) return;
        syncStageLayoutClasses();
        if (!activeBoxId) {
            host.classList.add("hidden");
            host.replaceChildren();
            return;
        }
        const cityCfg = BROKER_CITIES[activeCityId];
        const cs = getCityStateNoRotate(activeCityId);
        const rankInfo = getRankInfo();

        host.classList.remove("hidden");
        const panel = document.createElement("div");
        panel.className = "brk-drawer-card";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-modal", "false");

        if (activeBoxId === "orders") renderOrdersContent(panel, cityCfg, cs, rankInfo);
        else if (activeBoxId === "barter") renderBarterContent(panel, cityCfg, cs, rankInfo);
        else if (activeBoxId === "crates") renderCratesContent(panel, cityCfg, rankInfo);
        else if (activeBoxId === "guide") renderGuideContent(panel, cityCfg, rankInfo);
        else renderStandingContent(panel, rankInfo);

        host.replaceChildren(panel);
    }

    function buildBackdropSvg() {
        return `<svg class="brk-backdrop-svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <rect x="60" y="40" width="170" height="260" fill="none" stroke="rgba(220,230,222,0.14)" stroke-width="1.5"/>
            <path d="M60 110h170M60 180h170M60 250h170M145 40v260" stroke="rgba(220,230,222,0.1)" stroke-width="1"/>
            <rect x="570" y="40" width="170" height="260" fill="none" stroke="rgba(220,230,222,0.14)" stroke-width="1.5"/>
            <path d="M570 110h170M570 180h170M570 250h170M655 40v260" stroke="rgba(220,230,222,0.1)" stroke-width="1"/>
            <circle cx="400" cy="185" r="118" fill="none" stroke="rgba(220,230,222,0.13)" stroke-width="1.5"/>
            <circle cx="400" cy="185" r="96" fill="none" stroke="rgba(220,230,222,0.08)" stroke-width="1"/>
            <path d="M270 185h260M400 55v260" stroke="rgba(220,230,222,0.08)" stroke-width="1"/>
            <path d="M0 364h800v136H0z" fill="rgba(16,24,20,0.9)" stroke="rgba(206,178,108,0.28)" stroke-width="1.5"/>
            <path d="M0 382h800" stroke="rgba(206,178,108,0.16)" stroke-width="1"/>
        </svg>`;
    }

    function renderBrokerTab(container, prov, isHere, isUnlocked) {
        if (!container || !prov) return;
        const cityCfg = BROKER_CITIES[prov.id];
        if (!cityCfg) return;
        preloadBrokerSprites();
        activeCityId = prov.id;
        ensureCityState(activeCityId);
        const startInDesktop = isDesktopBrokerMode();
        spriteState = startInDesktop ? "check1" : "idle";
        activeBoxId = startInDesktop ? "guide" : null;
        lastReveal = null;
        dialogueText = startInDesktop
            ? "\"Each box on this counter serves a different purpose.\""
            : `"${cityCfg.greeting}"`;

        const stage = document.createElement("div");
        stage.id = "brokerWorkshopRoot";
        stage.className = "brk-stage";
        stage.innerHTML = buildBackdropSvg();

        // Direct grid children allow the open drawer to expand all the way to the top edge
        // while the title, payout/refresh text, dialogue, and Broker sprite sit cleanly on the opposite side.
        const top = document.createElement("div");
        top.className = "brk-topbar";
        const h3 = document.createElement("h3");
        h3.className = "brk-title";
        h3.innerHTML = `<span class="brk-title-full">${cityCfg.title}</span><span class="brk-title-short">Broker</span>`;
        const meta = document.createElement("div");
        meta.id = "brkHeaderMeta";
        meta.className = "brk-header-meta";
        top.append(h3, meta);

        const actor = document.createElement("div");
        actor.className = "brk-actor-wrap";
        const quote = document.createElement("div");
        quote.id = "brkDialogueLine";
        quote.className = "brk-dialogue";
        quote.textContent = dialogueText;
        const img = document.createElement("img");
        img.id = "brkCharacterImg";
        img.className = "brk-sprite-img";
        img.src = BROKER_SPRITES[spriteState];
        img.alt = cityCfg.brokerName;
        img.draggable = false;
        const rightSpacer = document.createElement("div");
        rightSpacer.className = "brk-dialogue-spacer";
        rightSpacer.setAttribute("aria-hidden", "true");
        actor.append(quote, img, rightSpacer);

        const drawerHost = document.createElement("div");
        drawerHost.id = "brkDrawerOverlay";
        drawerHost.className = "brk-drawer-overlay hidden";

        // Counter with 5 interactive boxes/crates
        const counter = document.createElement("div");
        counter.className = "brk-counter";
        const boxDefs = [
            { id: "orders", label: "Sell Items", svg: BOX_SVG.orders },
            { id: "barter", label: "Barter Chest", svg: BOX_SVG.barter },
            { id: "crates", label: "Mystery Crates", svg: BOX_SVG.crates },
            { id: "standing", label: "Standing", svg: BOX_SVG.standing },
            { id: "guide", label: "Guide", svg: BOX_SVG.guide },
        ];
        boxDefs.forEach(def => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "w3-button brk-crate-btn";
            btn.dataset.boxId = def.id;
            btn.disabled = def.id !== "guide" && (!isUnlocked || !isHere);
            btn.innerHTML = `${def.svg}<span class="brk-crate-title">${def.label}</span><span class="brk-crate-sub"></span>`;
            btn.onclick = () => openBrokerBox(def.id);
            counter.appendChild(btn);
        });

        stage.append(top, actor, drawerHost, counter);

        if (!isUnlocked || !isHere) {
            const lockNote = document.createElement("div");
            lockNote.className = "brk-location-note";
            lockNote.textContent = !isUnlocked
                ? `Reach ${prov.name}'s unlock requirement to trade here.`
                : `Travel to ${prov.name} to open the Broker's crates.`;
            stage.appendChild(lockNote);
        }

        container.replaceChildren(stage);
        syncStageLayoutClasses();
        if (activeBoxId) {
            renderDrawer();
        }
        updateBoxActiveStates();
    }

    let lastRenderedDesktopMode = null;

    function syncDesktopOpenOnResize() {
        const root = document.getElementById("brokerWorkshopRoot");
        if (!root || !document.body.contains(root)) return;
        const nowDesktop = isDesktopBrokerMode();
        if (nowDesktop === lastRenderedDesktopMode) return;
        lastRenderedDesktopMode = nowDesktop;
        if (nowDesktop && !activeBoxId) {
            activeBoxId = "guide";
            setSprite("check1", "\"Each box on this counter serves a different purpose.\"");
            syncStageLayoutClasses();
            renderDrawer();
            updateBoxActiveStates();
        } else if (activeBoxId) {
            renderDrawer();
        }
    }

    if (typeof window !== "undefined") {
        window.addEventListener("resize", syncDesktopOpenOnResize);
        if (typeof window.matchMedia === "function") {
            const mq = window.matchMedia(DESKTOP_MEDIA_EXCLUDE);
            if (typeof mq.addEventListener === "function") {
                mq.addEventListener("change", syncDesktopOpenOnResize);
            }
        }
    }

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && activeBoxId && !isDesktopBrokerMode()) {
            const root = document.getElementById("brokerWorkshopRoot");
            if (root && document.body.contains(root)) {
                closeBrokerBox();
            }
        }
    });

    window.hasVillageBroker = hasVillageBroker;
    window.preloadBrokerSprites = preloadBrokerSprites;
    window.renderBrokerTab = renderBrokerTab;
    window.resetBrokerCycleState = resetBrokerCycleState;
    window.ensureBrokerState = ensureBrokerState;
})();
