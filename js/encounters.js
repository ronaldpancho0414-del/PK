// Three Extreme Major Events (randomly triggered twice every 10 years starting at age 15)
// 1. Dark Merchant: True living-shadow sumi-e sprite + right-side Chinese calligraphy + live mood reactions + floating openable pouches
// 2. Trickster Cultivator: Monochrome sumi-e sprite + right-side Chinese calligraphy + 3 rotating VFX entrances + live face swaps + "to" stage text
// 3. Senior Cultivator: Stretched full-height challenge intro (no stats, Decline reaction, Accept -> automatic Boss-style duel)
(function() {
    "use strict"

    const START_AGE = 15
    const WINDOW_YEARS = 10
    const WINDOW_DAYS = WINDOW_YEARS * 365
    const EVENTS_PER_WINDOW = 2
    const EVENT_GAP_YEARS = 3
    const EVENT_GAP_DAYS = EVENT_GAP_YEARS * 365
    const PER_TYPE_GAP_YEARS = 6
    const PER_TYPE_GAP_DAYS = PER_TYPE_GAP_YEARS * 365
    const EXTREME_TYPES = ["dark-merchant", "trickster-cultivator", "senior-cultivator"]

    const DM_SPRITES = {
        idle: "assets/images/dm_idle_v3.webp?v=3",
        open: "assets/images/dm_open_v3.webp?v=3",
        pleased: "assets/images/dm_open_v3.webp?v=3",
        scoff: "assets/images/dm_idle_v3.webp?v=3",
        peek: "assets/images/dm_peek_v3.webp?v=3",
    }

    const DM_BATTLE_SPRITES = {
        ready: "assets/images/dm_battle_ready.webp?v=2",
        strike: "assets/images/dm_battle_strike.webp?v=2",
        cast: "assets/images/dm_battle_cast.webp?v=2",
        defeat: "assets/images/dm_battle_defeat.webp?v=2",
    }

    const DM_MAX_DECLINES = 7

    const DM_BATTLE_ARTS = [
        {
            id: "dm-sleeve-lash",
            name: "Shadow Sleeve Lash",
            tag: "Wide Sweep",
            description: "Snaps an ink-heavy sleeve across the arena to cut through stance (0.96x).",
            poseSrc: DM_BATTLE_SPRITES.strike,
            anim: "anim-dm-sleeve-lash",
            fx: "fx-dm-sleeve",
            multiplier: 0.96,
        },
        {
            id: "dm-needle-volley",
            name: "Night-Market Needle Rain",
            tag: "3-Hit Barrage",
            description: "Flicks three poisoned silver needles from his cuff (0.40x each, dodged separately).",
            poseSrc: DM_BATTLE_SPRITES.strike,
            anim: "anim-dm-needle-rain",
            fx: "fx-dm-needles",
            hits: 3,
            multiplier: 0.40,
        },
        {
            id: "dm-coin-toss",
            name: "Abyssal Coin Toll",
            tag: "Twin Ricochet",
            description: "Hurls heavy ferryman coins spinning straight at the ribs (0.58x x2, pierces guard).",
            poseSrc: DM_BATTLE_SPRITES.strike,
            anim: "anim-dm-coin-toss",
            fx: "fx-dm-coins",
            hits: 2,
            multiplier: 0.58,
            pierce: true,
        },
        {
            id: "dm-soul-scales",
            name: "Soul-Weighing Scales",
            tag: "Crushing Judgment",
            description: "Drops invisible ledger weights over your shoulders (1.22x, pierces guard).",
            poseSrc: DM_BATTLE_SPRITES.cast,
            anim: "anim-dm-scales-drop",
            fx: "fx-dm-scales",
            multiplier: 1.22,
            pierce: true,
        },
        {
            id: "dm-pouch-veil",
            name: "Veil of Four Pouches",
            tag: "Shadow Guard",
            description: "Spins four empty pouches into a whirling screen (+20% defense for 1 turn) and grazes for 0.72x.",
            poseSrc: DM_BATTLE_SPRITES.cast,
            anim: "anim-dm-veil-spin",
            fx: "fx-dm-veil",
            multiplier: 0.72,
            guardTurns: 1,
        },
        {
            id: "dm-demonic-siphon",
            name: "Demonic Debt Siphon",
            tag: "Life Drain",
            description: "Pulls a thin violet cord from your dantian, healing 26% of damage dealt (0.88x).",
            poseSrc: DM_BATTLE_SPRITES.cast,
            anim: "anim-dm-siphon-pull",
            fx: "fx-dm-siphon",
            multiplier: 0.88,
            lifesteal: 0.26,
        },
        {
            id: "dm-lantern-flash",
            name: "Eclipse Lantern Flash",
            tag: "Blinding Burst",
            description: "Opens the shutter on his paper lantern in a stark flash of cold ink (1.18x).",
            poseSrc: DM_BATTLE_SPRITES.cast,
            anim: "anim-dm-lantern-flash",
            fx: "fx-dm-lantern",
            multiplier: 1.18,
            pierce: true,
        },
        {
            id: "dm-iron-chains",
            name: "Miser's Ledger Chains",
            tag: "4-Chain Bind",
            description: "Shoots four black chain links from the shadows beneath his hem (0.31x x4).",
            poseSrc: DM_BATTLE_SPRITES.cast,
            anim: "anim-dm-chain-bind",
            fx: "fx-dm-chains",
            hits: 4,
            multiplier: 0.31,
        },
        {
            id: "dm-double-step",
            name: "Phantom Broker Step",
            tag: "Afterimage Twin",
            description: "Steps sideways leaving an ink echo that strikes from behind (0.64x x2).",
            poseSrc: DM_BATTLE_SPRITES.strike,
            anim: "anim-dm-double-step",
            fx: "fx-dm-echo",
            hits: 2,
            multiplier: 0.64,
        },
        {
            id: "dm-auction-verdict",
            name: "Midnight Auction Verdict",
            tag: "7-Debt Ultimate",
            description: "Giant unblinking eyes tear open behind him, dropping a final black seal (1.68x, pierces guard).",
            poseSrc: DM_BATTLE_SPRITES.cast,
            anim: "anim-dm-ult-verdict",
            vfx: "vfx-burst-ink-ult",
            fx: "fx-dm-verdict",
            multiplier: 1.68,
            pierce: true,
            ultimate: true,
        },
    ]

    const TR_SPRITES = {
        smirk: "assets/images/tr_smirk_v2.webp?v=3",
        laugh: "assets/images/tr_laugh_v2.webp?v=3",
        impressed: "assets/images/tr_bow_v2.webp?v=2",
        bow: "assets/images/tr_bow_v2.webp?v=2",
    }

    const TRICKSTER_DECLINE_LINES = [
        "Heh! Running off before hearing a single word? Even a mud turtle peeks out of its shell longer than you!",
        "Too scared to wager a precious stage against a wandering fool's tongue? Run along then, timid sparrow!",
        "Wise enough to know you'd lose... or just echoing hollow between the ears? Either way, how dull!",
        "My jade fan hasn't even cooled the air and you're already backing out! Don't trip over your hem, junior!",
        "No riddle, no gamble, no spine! Go meditate on why a proud cultivator fears three lines of ink!",
        "Sparing yourself the embarrassment? Very prudent... and terribly cowardly! Hehehe!",
        "Leaving empty-handed already? Good—saves me from wasting rare blessings on a frightened mouse!",
        "Backing down from a harmless riddle? Go count pebbles by the mountain path, hero!",
    ]
    let lastTricksterDeclineIdx = -1

    const SR_SPRITES = {
        challenge: "assets/images/sr_challenge_v2.webp?v=2",
        angry: "assets/images/sr_angry_v3.webp?v=4",
        disappointed: "assets/images/sr_disappointed_v3.webp?v=3",
        strike: "assets/images/sr_strike_v3.webp?v=3",
        throw: "assets/images/sr_throw_v3.webp?v=3",
        intent: "assets/images/sr_intent_v3.webp?v=3",
        battleReady: "assets/images/sr_battle_ready.webp?v=1",
        battleLunge: "assets/images/sr_battle_lunge.webp?v=1",
        battleCast: "assets/images/sr_battle_cast.webp?v=1",
        battleGuard: "assets/images/sr_sword_guard_seal.webp?v=1",
        battleCrosswind: "assets/images/sr_sword_crosswind.webp?v=1",
        battleHeavenArray: "assets/images/sr_sword_heaven_array.webp?v=1",
        battleSkySummon: "assets/images/sr_sword_sky_summon.webp?v=1",
        hurt: "assets/images/sr_sword_guard_seal.webp?v=1",
        dying: "assets/images/sr_dying_v3.webp?v=3",
        defeat: "assets/images/sr_dying_v3.webp?v=3",
    }

    const DM_PEEK_MODES = [
        {
            cls: "peek-left-grip",
            lines: [
                "\"You're not stealing them, right?\"",
                "\"Easy with those mortal fingers, junior.\"",
                "\"Eyes only until Spirit Stones and Demonic Qi hit the tray!\"",
                "\"Peeking is free. Fingerprints cost extra.\"",
                "\"Careful, that silk cord bites back.\"",
                "\"Looking left? I still see your hand moving right.\"",
            ],
        },
        {
            cls: "peek-right-grip",
            lines: [
                "\"Counting every stat twice? Looking isn't buying!\"",
                "\"You're not planning to slip that up your sleeve, are you?\"",
                "\"Touch lightly... that relic holds a grudge.\"",
                "\"No haggling with fog, little cultivator.\"",
                "\"Yes, yes, it's real. No, you can't borrow it.\"",
                "\"Every breath you stare adds a line to my ledger.\"",
            ],
        },
        {
            cls: "peek-low-crouch",
            lines: [
                "\"Psst... take it before Heaven notices it exists.\"",
                "\"You're staring mighty hard... planning a heist on a ghost?\"",
                "\"A fair price for a forbidden thing, don't you think?\"",
                "\"Keep your voice down. Two sect elders walked past earlier.\"",
                "\"Pay the toll below the bag, not with your eyebrows.\"",
                "\"Go on, press the seal... or close it and waste my night.\"",
            ],
        },
    ]

    const DM_POUCH_CLICK_REACTIONS = [
        { mood: "open", anim: "dm-react-lean", line: "\"Ah, that bag? Heavy with old regret... and good stats.\"" },
        { mood: "open", anim: "dm-react-tilt", line: "\"Oh? Good nose for trouble. Mind the ribbon.\"" },
        { mood: "scoff", anim: "dm-react-shrug", line: "\"That pouch was meant for a richer corpse, yet here you are.\"" },
        { mood: "open", anim: "dm-react-snap", line: "\"Tsk! Open it slowly, don't bruise the charm.\"" },
        { mood: "open", anim: "dm-react-lean", line: "\"Found something shiny? Look at the price before you fall in love.\"" },
        { mood: "scoff", anim: "dm-react-scoff", line: "\"You keep poking bags like melons at a morning stall.\"" },
        { mood: "open", anim: "dm-react-jitter", line: "\"Careful... that one hums when someone greedy breathes on it.\"" },
        { mood: "open", anim: "dm-react-pulse", line: "\"Smart pick. If your pockets agree, anyway.\"" },
        { mood: "scoff", anim: "dm-react-tilt", line: "\"Switching bags again? My shadow wrists aren't made of iron.\"" },
        { mood: "open", anim: "dm-react-lean", line: "\"Read fast. I don't keep the lantern lit for free.\"" },
    ]

    const DM_TIER_REACTIONS = {
        Common: "\"Humble goods for cautious pockets. Still beats empty hands.\"",
        Uncommon: "\"Modest edge, modest toll. Every immortal bought junk once.\"",
        Rare: "\"Now we're talking. A tidy little upgrade if you've got the Qi.\"",
        Epic: "\"Oho... bold eye. That piece doesn't come out of the sleeve lightly.\"",
        Legendary: "\"Hush! Keep that aura tucked inside the pouch before thunder notices.\"",
        Mythical: "\"My finest curse... I mean relic. Priced in stones and Demonic Qi alike.\"",
    }

    const DM_IDLE_WHISPERS = [
        "\"Still window-shopping in the mist, junior?\"",
        "\"Four pouches, four secrets... and my patience thins.\"",
        "\"My shadow arms grow stiff holding these bags for you.\"",
        "\"Tap a pouch before the night wind claims them back.\"",
        "\"Did you fall asleep standing up? Pick a bag or leave!\"",
        "\"Even turtles decide faster than you do.\"",
        "\"Clock is ticking, cultivator. Stones, Demonic Qi, or the door.\"",
        "\"Taking your sweet time admiring dust? My eyes are drying out.\"",
    ]

    const DM_STARE_WHISPERS = [
        "\"Staring won't lower the price by a single speck.\"",
        "\"Are you memorizing every word so you can copy it?\"",
        "\"You've been gaping at that bag for ages. Buy it or shut it!\"",
        "\"I can hear you calculating... the answer is either yes or no.\"",
    ]

    const TR_IDLE_QUIPS = [
        "Still weighing the sky, or did the riddle tie your tongue?",
        "Even a tortoise crosses the stream eventually, little cultivator.",
        "Hmph, take your time... I can watch paint dry for ten centuries.",
        "Don't strain your meridians overthinking a simple jest!",
    ]

    const SR_IDLE_PROMPTS = [
        "Will you fight me?",
        "Well? My sword grows impatient. Will you fight me?",
        "Stand silent all day and the mountain wind will cut first. Will you fight me?",
    ]

    const ENCOUNTER_BATTLE_SPEEDS = [1, 2, 4, 8]

    const PLAYER_READY_SRC = typeof MONK_READY_IMG !== "undefined" ? MONK_READY_IMG : "assets/images/monk_player_ready.webp?v=2"
    const PLAYER_STRIKE_SRC = typeof MONK_STRIKE_IMG !== "undefined" ? MONK_STRIKE_IMG : "assets/images/monk_player_strike.webp?v=2"
    const PLAYER_KICK_SRC = typeof MONK_KICK_IMG !== "undefined" ? MONK_KICK_IMG : "assets/images/monk_player_kick.webp?v=2"
    const PLAYER_MUDRA_SRC = typeof MONK_MUDRA_IMG !== "undefined" ? MONK_MUDRA_IMG : "assets/images/monk_player_mudra.webp?v=2"

    const FALLBACK_MONK_ARTS = [
        {
            id: "mountain-palm",
            name: "Quiet Mountain Palm",
            tag: "Foundation Strike",
            description: "Body-hardened palm thrust granting 25% Qi Guard for the next blow.",
            poseSrc: PLAYER_STRIKE_SRC,
            anim: "anim-player-lunge",
            fx: "fx-shield",
            multiplier: 1.0,
            guardBonus: 0.25,
        },
        {
            id: "jade-flying-kick",
            name: "Jade-Arc Flying Kick",
            tag: "Aerial Combo",
            description: "Leaps diagonally for 2 sweeping kicks (0.62x each) and +10% Dao Momentum.",
            poseSrc: PLAYER_KICK_SRC,
            anim: "anim-player-leap",
            fx: "fx-slam",
            hits: 2,
            multiplier: 0.62,
            bonusMomentum: 10,
        },
        {
            id: "lotus-breath",
            name: "Lotus Breath Focus",
            tag: "Dao Breathing",
            description: "Forms a prayer mudra to build +30% Dao Momentum and +30% Qi Guard with a 0.65x palm pulse.",
            poseSrc: PLAYER_MUDRA_SRC,
            anim: "anim-guard-pulse",
            fx: "fx-shield",
            multiplier: 0.65,
            bonusMomentum: 30,
            guardBonus: 0.30,
        },
        {
            id: "burning-youth",
            name: "Burning Youth Ink-Sweep",
            tag: "Dual-Qi Multi-Hit",
            description: "Unleashes 3 sweeping ink-and-Qi arcs (0.52x each).",
            poseSrc: PLAYER_STRIKE_SRC,
            anim: "anim-player-lunge",
            vfx: "vfx-burst-crimson",
            hits: 3,
            multiplier: 0.52,
        },
        {
            id: "nine-bead-severance",
            name: "Nine-Bead Dao Severance",
            tag: "100% Momentum Ultimate",
            description: "Channels full Dao Momentum into a guaranteed-crit gold-ink slash (2.40x).",
            poseSrc: PLAYER_STRIKE_SRC,
            anim: "anim-player-leap",
            vfx: "vfx-burst-gold",
            fx: "fx-cleave",
            multiplier: 2.40,
            pierce: true,
            guaranteedCrit: true,
            ultimate: true,
        },
    ]

    const SENIOR_SWORD_ARTS = [
        {
            id: "sword-intent-draw",
            name: "Sword Intent Draw",
            tag: "Grandmaster Cut",
            description: "Clean horizontal jian draw rippling with mountain wind (0.98x).",
            poseSrc: SR_SPRITES.battleLunge,
            anim: "anim-enemy-lunge",
            vfx: "vfx-burst-obsidian",
            multiplier: 0.98,
        },
        {
            id: "gale-step-thrust",
            name: "Flying Jian Cast",
            tag: "Thrown Sword",
            description: "Hurls a spinning spirit jian trailing fierce qi across the arena (1.12x).",
            poseSrc: SR_SPRITES.battleCast,
            anim: "anim-enemy-echo",
            fx: "fx-cleave",
            skySwords: 1,
            skySwordMode: "horizontal",
            multiplier: 1.12,
            pierce: true,
        },
        {
            id: "crosswind-slash",
            name: "Crosswind Double Slash",
            tag: "2-Strike Flurry",
            description: "Twin diagonal sword arcs (0.58x each, dodged per slash).",
            poseSrc: SR_SPRITES.battleCrosswind,
            anim: "anim-enemy-barrage",
            vfx: "vfx-burst-crimson",
            hits: 2,
            multiplier: 0.58,
        },
        {
            id: "returning-cloud-guard",
            name: "Sword-Finger Spirit Seal",
            tag: "Hovering Guard",
            description: "Forms a two-finger sword seal summoning orbiting blades (+18% defense for 1 turn) and sweeps a 0.78x wave.",
            poseSrc: SR_SPRITES.battleGuard,
            anim: "anim-guard-pulse",
            fx: "fx-shield",
            multiplier: 0.78,
            guardTurns: 1,
        },
        {
            id: "crimson-peak-cleft",
            name: "Sky-Splitting Jian Throw",
            tag: "Heavy Piercing Arc",
            description: "Sends giant conjured blades arcing downward like falling stars to split stone and Qi (1.28x, pierces guard).",
            poseSrc: SR_SPRITES.battleLunge,
            anim: "anim-enemy-descend",
            vfx: "vfx-burst-crimson",
            fx: "fx-slam",
            skySwords: 2,
            skySwordMode: "heavy",
            multiplier: 1.28,
            pierce: true,
        },
        {
            id: "nine-heaven-sword-chains",
            name: "Nine-Heaven Sword Array",
            tag: "3-Blade Formation",
            description: "Summons spirit blades from the sky fanning behind his shoulders and plunging into you (0.44x each).",
            poseSrc: SR_SPRITES.battleHeavenArray,
            anim: "anim-enemy-chains",
            fx: "fx-chains",
            skySwords: 4,
            skySwordMode: "rain",
            hits: 3,
            multiplier: 0.44,
        },
        {
            id: "ten-thousand-sword-tempest",
            name: "Ten-Thousand Sword Tempest",
            tag: "Grandmaster Finale",
            description: "Raises his blade to call down a furious storm of heavenly swords raining straight onto you (1.58x, pierces guard).",
            poseSrc: SR_SPRITES.battleSkySummon,
            anim: "anim-enemy-ult",
            vfx: "vfx-burst-gold",
            fx: "fx-slam",
            skySwords: 9,
            skySwordMode: "tempest",
            multiplier: 1.58,
            pierce: true,
            ultimate: true,
        },
    ]

    const TRICKSTER_ENTRANCES = [
        { cls: "enc-ent-swirl", label: "Emerald Smoke" },
        { cls: "enc-ent-talisman", label: "Golden Talismans" },
        { cls: "enc-ent-mist", label: "Mirror Mist" },
    ]

    const TRICKSTER_RIDDLES = [
        {"q":"Two mirrors face each other inside a sealed windowless room with no candle or lantern. How many reflections appear between them?","options":["Infinite","Zero","Two","One"],"correct":1,"winLine":"Sharp eye! Without light to bounce, glass holds nothing but darkness.","loseLine":"All that mirror talk, yet you forgot to light a lamp!"},
        {"q":"Five crows perch on a pine bough. An arrow drops one straight to the ground. How many crows remain on the bough?","options":["Zero","Four","One","Five"],"correct":0,"winLine":"Hah! One falls and the other four beat wings into the clouds.","loseLine":"Counting on fingers without listening to the bowstring!"},
        {"q":"A monk lights a tall candle that burns four hours and a short candle that burns six hours at the same instant. Which runs out first?","options":["The short candle","Both at once","Neither in wind","The tall candle"],"correct":3,"winLine":"Clean reading! Four hours always arrives before six.","loseLine":"Height fooled your eyes while the numbers told the truth."},
        {"q":"A stone bridge has lanterns in a row. The third lantern from the north end is also the third lantern from the south end. How many lanterns stand on the bridge?","options":["Six","Seven","Five","Four"],"correct":2,"winLine":"Quick tally! Two before, one shared in the center, two after.","loseLine":"You counted the middle lantern twice, little scholar."},
        {"q":"An herbalist has two hourglasses: one measures 7 breaths and one measures 4 breaths. How can she time exactly 3 breaths?","options":["Flip 7 alone twice","Flip both, stop at 4","Flip 4 twice, then 7","Wait half a turn"],"correct":1,"winLine":"Neat! When the 4 empties, 3 breaths still wait inside the 7.","loseLine":"No guesswork needed when subtraction sits on the table."},
        {"q":"Before Mount Tian was first named by mortals, what was the tallest peak in the province?","options":["Mount Tian itself","Mount Luo","No peak existed","The northern ridge"],"correct":0,"winLine":"Haha! A name arrives long after the stone.","loseLine":"Mountains do not sprout the day a cartographer dips his brush."},
        {"q":"A disciple walks due south ten li, due east ten li, and due north ten li, arriving back at his very gate. Where does his sect stand?","options":["A valley crater","A foggy river bend","The western desert","The northern pole"],"correct":3,"winLine":"Well reasoned! On the curved earth, only the pole closes that triangle.","loseLine":"Draw it on a flat scroll and you miss the curve of the world."},
        {"q":"You overtake the runner currently holding second place in a sect footrace. What place are you standing in now?","options":["First place","Third place","Second place","Tied for first"],"correct":2,"winLine":"Exact! Passing second claims second; first still runs ahead.","loseLine":"Too eager for the crown! First place never saw your shadow."},
        {"q":"In a dark cellar sit 6 red seals, 6 black seals, and 6 white seals. With eyes shut, what is the fewest seals you must draw to guarantee a matching pair?","options":["Two","Four","Three","Seven"],"correct":1,"winLine":"Crisp logic! Three colors could differ, so the fourth forces a pair.","loseLine":"Chance may smile at two, yet certainty waits for the fourth."},
        {"q":"A ferryman charges 3 stones per crossing for each rider, one way only. Seven disciples start on the east bank and must all reach the west bank. What is the lowest fee possible?","options":["Twenty-one stones","Three stones","Forty-two stones","Six stones"],"correct":0,"winLine":"Aha! A fare per rider means seven riders still pay seven tolls.","loseLine":"Read the ferryman's contract carefully before boarding!"},
        {"q":"Two coins in a pouch total 11 stones. One coin is worth 10 stones more than the other. What is the lighter coin worth?","options":["One stone","Two stones","Five stones","Half a stone"],"correct":3,"winLine":"Splendid! Half plus ten and a half makes eleven cleanly.","loseLine":"One plus eleven gives twelve, not eleven! Back to arithmetic."},
        {"q":"A jade jar doubles the lotus seeds inside every full hour. At hour twenty it fills the jar completely. At what hour was the jar half full?","options":["Hour ten","Hour fifteen","Hour nineteen","Hour eighteen"],"correct":2,"winLine":"Sharp! If it doubles each hour, half a jar fills one hour before full.","loseLine":"Instinct cries ten, yet doubling leaps twice at the very end."},
        {"q":"A thief steals a blank scroll, a wet brush, and an inkstone on a rainy night. Which object absorbs damp fog and grows slightly heavier?","options":["The inkstone","The blank scroll","The glazed jar","None of them"],"correct":1,"winLine":"Clever! Paper drinks damp air far faster than glazed stone.","loseLine":"Stone rejects mist; parchment quietly swallows it."},
        {"q":"I have cities without houses, rivers without water, and forests without trees. What am I?","options":["A folded map","A dream realm","An illusion array","A ghost town"],"correct":0,"winLine":"Classic and crisp! Every realm shrinks to ink upon a map.","loseLine":"No magic required, only parchment and a careful brush."},
        {"q":"The more of it gathers in a quiet courtyard, the less you can see across the wall. What is it?","options":["Moonlight","Silence","Autumn frost","Darkness"],"correct":3,"winLine":"True! Thick darkness steals distance without taking a single inch.","loseLine":"Frost and moonlight both sharpen lines instead of hiding them."},
        {"q":"A smith rings his anvil: strike, pause, strike, pause, strike. Three chimes take six seconds total. How many seconds do six chimes take at the same spacing?","options":["Twelve seconds","Eighteen seconds","Fifteen seconds","Ten seconds"],"correct":2,"winLine":"Good catch! Three chimes hold two gaps, so six hold five gaps of three.","loseLine":"You forgot to count the gaps instead of the bells!"},
        {"q":"If five talisman scribes draw five seals in five minutes, how long does it take one hundred scribes to draw one hundred seals?","options":["One hundred minutes","Five minutes","One minute","Twenty minutes"],"correct":1,"winLine":"Steady head! Each scribe still needs five minutes for their single seal.","loseLine":"Adding more hands speeds the pile, not a single brush stroke."},
        {"q":"What word in the old ledger is always spelled incorrectly even by the Grand Scholar?","options":["Incorrectly","Immortality","Tribulation","Continuity"],"correct":0,"winLine":"Hah! Wordplay beats brute cultivation every single afternoon.","loseLine":"Caught staring straight past the letter itself!"},
        {"q":"Three boxes hold pills: one labeled Qi, one labeled Blood, one labeled Both. Every single label is wrong. Which box must you draw one pill from to identify all three?","options":["The Qi box","The Blood box","Cannot be solved","The Both box"],"correct":3,"winLine":"Masterful! Both cannot hold both, so one pill reveals all three boxes.","loseLine":"Opening Qi or Blood leaves two possibilities dangling."},
        {"q":"A wooden chest stands sealed on a marble floor. It weighs less the moment you add something to it. What did you put into it?","options":["Dry feathers","Empty air","A carved hole","Lamp oil"],"correct":2,"winLine":"Fine wit! Cut a hole into oak and wood leaves with the chisel.","loseLine":"Even feathers add weight, small as they are."},
        {"q":"Which month of the mortal calendar holds twenty-eight days?","options":["Only the second","Every single month","The winter solstice","None in leap years"],"correct":1,"winLine":"Caught it! Every month passes its twenty-eighth day before ending.","loseLine":"You mistook 'at least twenty-eight' for 'only twenty-eight'!"},
        {"q":"A flat mirror sits at the bottom of a pond ten feet deep. If a heron looks straight down from the surface, how far away does its own reflection appear?","options":["Twenty feet","Ten feet","Five feet","Fifteen feet"],"correct":0,"winLine":"Tricky angle! The reflection sits ten feet behind the glass, twenty feet total.","loseLine":"Ten feet down plus ten feet behind the glass makes twenty."},
        {"q":"A rope ladder hangs from the side of a floating spirit ship, six rungs above the tide. Each hour the tide rises two rungs. After two hours, how many rungs stand above water?","options":["Two rungs","Four rungs","Zero rungs","Six rungs"],"correct":3,"winLine":"Smooth! A floating ship rises right alongside the tide.","loseLine":"You nailed the ladder to the riverbed instead of the hull!"},
        {"q":"A father is forty and his son is ten. In how many years will the father be exactly twice his son's age?","options":["Fifteen years","Ten years","Twenty years","Twenty-five years"],"correct":2,"winLine":"Clean math! At sixty and thirty, the gap of thirty stands halved.","loseLine":"The age gap never shrinks while both keep aging."},
        {"q":"Which weighs more upon a merchant's iron scale: a jin of crushed lead or a jin of dry crane feathers?","options":["Crushed lead","Both weigh equal","Dry crane feathers","Depends on wind"],"correct":1,"winLine":"Of course! A jin is still a jin, whatever fills the sack.","loseLine":"Volume tricks the eye far faster than weight tricks iron."},
        {"q":"What breaks the very moment you speak its true name aloud?","options":["Silence","A thunder seal","A spirit oath","Mirror ice"],"correct":0,"winLine":"Quiet perfection. One syllable shatters it cleanly.","loseLine":"Most oaths bind tighter when spoken; only silence breaks."},
        {"q":"You enter a cold room with one match, holding an oil lamp, a bundle of incense, and a hearth log. What must you light first?","options":["The oil lamp","The hearth log","The incense bundle","The matchstick"],"correct":3,"winLine":"Aha! Without striking the match first, none of the others catch.","loseLine":"You forgot to read the step before the flame."},
        {"q":"A square watchtower has four walls. Every single wall faces south. What creature wanders right past its gate?","options":["A mountain goat","A steppe wolf","A polar bear","A river crane"],"correct":2,"winLine":"Ha! Four south-facing walls can only stand at the North Pole.","loseLine":"Think of where every compass direction points due south!"},
        {"q":"Seven lamps burn along a hall. A gust blows out three lamps, and a servant shuts the window. How many lamps remain in the hall by dawn?","options":["Four","Seven","Three","One"],"correct":1,"winLine":"Sharp wording! Blown out means dark, not carried out the door.","loseLine":"The question asked how many stay in the hall, not lit!"},
        {"q":"A lantern-maker walks down a street carrying three lanterns. Which hand holds the shadow of his left elbow?","options":["Neither hand","His left hand","His right hand","Both palms"],"correct":0,"winLine":"Sly! Nobody carries a shadow inside a fist.","loseLine":"Don't chase fingers when the shadow sits flat on stone."},
        {"q":"An archer fires twice with equal force in zero wind: once north, once east. Which arrow travels farther from her bow?","options":["The north arrow","The east arrow","Cannot be told","Equal distance"],"correct":3,"winLine":"Level mind! Compass headings never bend an unblown shaft.","loseLine":"Without wind or slope, north and east measure the same pace."},
        {"q":"What belongs strictly to you, yet others speak it far more often than you do?","options":["Your sword hilt","Your spirit vein","Your own name","Your courtyard gate"],"correct":2,"winLine":"Exact! Others call your name ten times for every time you speak it.","loseLine":"You use your own gear daily; your name lives on other tongues."},
        {"q":"Two disciples were born in the same year, same month, same hour, from the same mother, yet they are not twins. How?","options":["Different fathers","Part of triplets","Time array drift","Leap year quirk"],"correct":1,"winLine":"Classic twist! Three newborns born together are triplets, not twins.","loseLine":"Always check whether someone quietly hid a third child."},
        {"q":"A scholar writes: 'All cats have claws. This beast has claws. Therefore this beast is a cat.' What is the flaw?","options":["Reversed logic","False premise","Wrong grammar","No flaw at all"],"correct":0,"winLine":"Sharp logic! Bears and eagles bear claws too without being cats.","loseLine":"Sharing a trait never proves two creatures are the same."},
        {"q":"A silver cup holds pure wine; a jade cup holds pure water. One spoon of wine enters water, is stirred, then one spoon of that mix returns to wine. Which cup holds more of the other liquid?","options":["More wine in water","More water in wine","Depends on cup size","Exactly equal"],"correct":3,"winLine":"Impressive! Whatever water leaves must be replaced by equal wine.","loseLine":"The spoon moved the exact same volume both ways."},
        {"q":"An alchemist writes a number between 1 and 100. Dropping its final digit leaves a number evenly divisible by 9. Which number fits?","options":["Eighty-six","Seventy-one","Ninety-four","One hundred"],"correct":2,"winLine":"Crisp! Drop the 4 from 94 and 9 sits cleanly divisible by 9.","loseLine":"Check the remaining digits after slicing off the end!"},
        {"q":"A boatman rows across a calm lake at 4 li per hour and returns at 6 li per hour. What is his average speed for the round trip?","options":["5.0 li per hour","4.8 li per hour","5.2 li per hour","4.5 li per hour"],"correct":1,"winLine":"Harmonic perfection! Slower legs consume more time, pulling the average below 5.","loseLine":"Five looks neat, yet you spend longer rowing slow than fast."},
        {"q":"A monk walks 3 steps forward, turns 90 degrees left, and repeats that pair four times total. Where does he finish?","options":["Where he began","Six steps left","Three steps north","Twelve steps ahead"],"correct":0,"winLine":"Clean geometry! Four right angles of equal stride close a square.","loseLine":"Trace the four corners slowly in the dirt."},
        {"q":"If today is Tuesday, what day is two days after three days before tomorrow?","options":["Monday","Wednesday","Sunday","Tuesday"],"correct":3,"winLine":"Exact! Tomorrow (+1) minus 3 plus 2 lands right back on Tuesday.","loseLine":"Add carefully: +1 - 3 + 2 equals zero change."},
        {"q":"What runs continuously yet never walks, holds a mouth yet never speaks, and keeps a bed yet never sleeps?","options":["An elder","A storm cloud","A river","A silk curtain"],"correct":2,"winLine":"Timeless! Rivers run, hold beds, and empty through wide mouths.","loseLine":"Neither cloud nor cloth rests in a riverbed."},
        {"q":"Five brothers sit at a round table. Each brother has exactly one sister across the hall. How many children did their parents raise?","options":["Ten","Six","Five","Eleven"],"correct":1,"winLine":"Sharp! All five brothers share the very same single sister.","loseLine":"Counting a sister separately for every brother duplicates her five times."},
        {"q":"A sealed scroll carries only the date: '30th day of the second month.' What is the simplest explanation?","options":["A forged date","A leap year","An autumn equinox","A full moon"],"correct":0,"winLine":"Eagle eye! The second month never reaches thirty days.","loseLine":"Leap years add one day, not two or three extra."},
        {"q":"One hundred doors start shut. Monk 1 flips every door, Monk 2 flips every 2nd, Monk 3 flips every 3rd, up to Monk 100. How many doors end open?","options":["Fifty","Twelve","One","Ten"],"correct":3,"winLine":"Brilliant! Only perfect squares have odd divisor counts, leaving 10 open.","loseLine":"Most numbers pair divisors evenly; only squares break the pair."},
        {"q":"Which letter sits directly halfway between D and N in the twenty-six letter alphabet?","options":["J","H","I","K"],"correct":2,"winLine":"Clean tally! D is 4, N is 14, and halfway stands 9, which is I.","loseLine":"Count D (4) to N (14) and split the difference evenly."},
        {"q":"A peddler boasts he brewed a liquid that dissolves every material in existence. Why did a disciple laugh right away?","options":["Stone resists acid","What would hold it","It smells like tea","It freezes solid"],"correct":1,"winLine":"Sharp skepticism! A solvent that eats everything has nowhere to sit.","loseLine":"Ask what jar keeps an unstoppable liquid from leaking through the shelf!"},
        {"q":"Three switches outside a closed lamp room control one single bulb inside. You may open the door only once. How do you identify its switch?","options":["Warm one, flip one","Flip all three","Click rapidly","Guess by sound"],"correct":0,"winLine":"Clever! Leave one on briefly to heat it, switch another on, leave one cold.","loseLine":"Sight alone gives two clues; warmth gives you the third."},
        {"q":"A tall pine casts a shadow of 12 paces when a 4-pace staff casts a shadow of 3 paces. How tall stands the pine?","options":["Nine paces","Fourteen paces","Twelve paces","Sixteen paces"],"correct":3,"winLine":"Neat ratio! Staff is 4/3 of its shadow, so 12 times 4/3 gives 16.","loseLine":"Ratio matters more than subtracting the difference."},
        {"q":"Two guards stand by twin gates: one always lies, one always tells truth. One gate is safe. Which question always points to the false gate so you pick the other?","options":["Which gate is safe","Are you the liar","What says the other","Is this door iron"],"correct":2,"winLine":"Timeless! Asking what the other guard would name always yields the false gate.","loseLine":"Ask either guard alone without involving the other and the answer flips."},
        {"q":"A snail climbs a slick well 10 feet deep. Each day it climbs 3 feet; each night it slips 2 feet. On which day does it first crest the rim?","options":["Day ten","Day eight","Day nine","Day seven"],"correct":1,"winLine":"Right on cue! After 7 days it sits at 7 feet; Day 8's climb clears 10.","loseLine":"Once it clears the lip in daylight, it does not slide back that night."},
        {"q":"Which word becomes shorter strictly when you add two letters to its end?","options":["Short","Tall","Brief","Quick"],"correct":0,"winLine":"Haha! Add 'e' and 'r' to short and you literally hold 'shorter'.","loseLine":"Look at the word itself rather than its dictionary meaning."},
        {"q":"If a brick weighs one jin plus half of its own weight, what does one full brick weigh?","options":["One and a half jin","Three jin","Two and a half jin","Two jin"],"correct":3,"winLine":"Exact! Half a brick equals one jin, so the full brick weighs two.","loseLine":"Half of its own weight is half the total, not half a jin."},
        {"q":"A clock drops one marble every hour on the hour. From 1:00 through 9:00 inclusive, how many marbles drop?","options":["Eight","Ten","Nine","Seven"],"correct":2,"winLine":"Easy count when you stay calm: 1 through 9 inclusive is nine.","loseLine":"Watch inclusive endpoints carefully before subtracting."},
        {"q":"A farmer swaps 3 sacks of rice for 2 sheep, and 4 sheep for 1 jade horse. How many sacks of rice equal 1 jade horse?","options":["Eight sacks","Six sacks","Five sacks","Twelve sacks"],"correct":1,"winLine":"Clean trade! Two pairs of sheep cost two sets of three sacks: six.","loseLine":"Double the sheep exchange, not quadruple it."},
        {"q":"What single digit becomes smaller every time you flip it upside down?","options":["Nine","Six","Eight","Zero"],"correct":0,"winLine":"Slick! Flip a nine upside down and it turns into a six.","loseLine":"Eight and zero stay identical; six grows larger."},
        {"q":"A blind man drops his silver key into a basin filled with ink, yet pulls it back out bone dry. How?","options":["Wax gloves","Chilled handle","Swift fingers","Dry ink powder"],"correct":3,"winLine":"Nice catch! Dry ink powder never wets cold metal.","loseLine":"Not all ink sits in a liquid bowl."},
        {"q":"A scholar rides into town on Friday, stays three full nights, and rides out on Friday. How?","options":["Calendar error","Skipped midnight","Horse named Friday","Time array spell"],"correct":2,"winLine":"A classic grin! The steed carried the name Friday.","loseLine":"Days move on; horse names stay stitched to the saddle."},
        {"q":"If ten doves sit on a wall and a loud clap sends all ten away, how many of ten jade bird statues remain after a second loud clap?","options":["Zero","Ten","Five","One"],"correct":1,"winLine":"Of course! Stone never startles at clapping palms.","loseLine":"Don't let the previous sentence steer your hand blindly."},
        {"q":"A river splits twice into equal channels, then merges once. If 80 buckets enter at the head and none leak, how many buckets exit at the foot?","options":["Eighty","Forty","Twenty","One hundred"],"correct":0,"winLine":"Pure conservation! Splitting and merging loses nothing if zero leaks.","loseLine":"Follow the water, not the forks drawn on paper."},
        {"q":"How many tiles form the outer border of a solid 5-by-5 square tiled grid?","options":["Twenty","Twenty-five","Eighteen","Sixteen"],"correct":3,"winLine":"Crisp! Four corners belong to two sides, leaving 5+5+3+3 = 16.","loseLine":"Count corners once instead of twice!"},
        {"q":"One fair coin is tossed three times and lands heads all three. What is the chance the fourth toss lands tails?","options":["Seven in eight","One in four","One in two","One in eight"],"correct":2,"winLine":"Clear mind! Copper has no memory of the three tosses before it.","loseLine":"Coins never feel overdue to change sides."},
        {"q":"A room has four corners. In each corner sits one cat looking at three other cats. How many cats sit inside the room?","options":["Sixteen","Four","Twelve","Eight"],"correct":1,"winLine":"Clean count! Each of the four simply watches the other three.","loseLine":"Multiplying observers counts the same four cats repeatedly."},
        {"q":"Which weighs slightly less: a sealed hollow iron sphere full of air, or the same hollow sphere pumped down to vacuum?","options":["Vacuum inside","Full of air","Exact same weight","Depends on heat"],"correct":0,"winLine":"Sharp physics! Even air carries slight weight upon delicate scales.","loseLine":"Invisible air still presses downward on the pan."},
        {"q":"Every clay jar holds exactly 3 cups of salt. If a merchant packs 7 full cups into jars with zero spilling, how many jars does she need?","options":["Two jars","Four jars","Two and a half","Three jars"],"correct":3,"winLine":"Right! Two jars hold 6 cups, forcing a third jar for the last cup.","loseLine":"You cannot leave the seventh cup floating over the counter."},
        {"q":"Which of these words can be built using only the letters inside 'IMMORTAL' (each used no more than it appears)?","options":["MORTAR","TAILOR","MOLAR","TRAIL"],"correct":2,"winLine":"Eagle eye! M-O-L-A-R all live inside I-M-M-O-R-T-A-L.","loseLine":"Check whether every letter actually appears in IMMORTAL!"},
        {"q":"Three elders drink tea. Elder A finishes before B, and C finishes after B. Who finished last?","options":["Elder A","Elder C","Elder B","Tied pair"],"correct":1,"winLine":"Straightforward! A then B then C leaves C holding the last cup.","loseLine":"Read the sequence slowly: A before B, C after B."},
        {"q":"A square garden of side 10 has a path 1 pace wide all around its outside edge. What is the outer square's side length?","options":["Twelve","Eleven","Ten and a half","Fourteen"],"correct":0,"winLine":"Good eye! The path adds 1 pace on BOTH opposite sides: 10 + 1 + 1.","loseLine":"Paths surround both sides of a square, not just one!"},
        {"q":"What word stays pronounced the exact same way even after removing four of its five letters?","options":["Crane","Blade","Ghost","Queue"],"correct":3,"winLine":"Timeless! Strip u-e-u-e and 'Q' still speaks the full word.","loseLine":"Try reading each single first letter aloud!"},
        {"q":"A wheel has 12 evenly spaced spokes. How many degrees separate one spoke from its neighbor?","options":["Twenty-four","Thirty-six","Thirty","Fifteen"],"correct":2,"winLine":"Exact! A full circle of 360 divided by 12 gives 30 degrees.","loseLine":"Divide 360 evenly across twelve intervals."},
        {"q":"A tree is planted every 5 paces along a straight road 20 paces long, starting and ending with a tree. How many trees stand?","options":["Four trees","Five trees","Six trees","Three trees"],"correct":1,"winLine":"Right! At 0, 5, 10, 15, and 20 paces stand five trees.","loseLine":"Don't forget the very first tree standing at pace zero!"},
        {"q":"Two people walk toward each other 12 li apart at 3 li per hour each. A hawk zips back and forth between them at 8 li per hour until they meet. How far does the hawk fly?","options":["Sixteen li","Twelve li","Twenty-four li","Eight li"],"correct":0,"winLine":"Brilliant shortcut! They meet in 2 hours, so 8 times 2 equals 16 li.","loseLine":"Never trace each bounce when time alone solves it in one breath!"},
        {"q":"Which claim is strictly true for every odd integer greater than 2?","options":["Divisible by three","Prime always","Ends in five","One more than even"],"correct":3,"winLine":"Rock solid! Nine disproves prime, seven disproves three and five.","loseLine":"One counterexample shatters a loose claim."},
        {"q":"A bowl holds 4 red beads and 4 blue beads. Without looking, how many must you draw to guarantee one bead of each color?","options":["Two","Three","Five","Four"],"correct":2,"winLine":"Sharp! You might grab all four red first, forcing the fifth to be blue.","loseLine":"Bad luck can hand you four matching beads before the other color appears."},
        {"q":"A debt is paid in half today, then half of what remains tomorrow. What fraction of the original debt is still unpaid?","options":["Zero","One quarter","One third","One half"],"correct":1,"winLine":"Clean fractions! Half left, then half of that leaves a quarter.","loseLine":"The second payment halves the remainder, not the whole debt."},
        {"q":"Facing east, you turn 180 degrees, then 90 clockwise, then 90 counterclockwise. Which direction do you face now?","options":["West","North","South","East"],"correct":0,"winLine":"Calm footing! The last two turns cancel, leaving the 180 flip to west.","loseLine":"Cancel opposite turns before worrying about compass points."},
        {"q":"What comes once in a minute, twice in a moment, yet never once in a thousand years?","options":["The moon","A heartbeat","A thunderclap","The letter M"],"correct":3,"winLine":"Classic! 'm' sits once in minute, twice in moment, absent from thousand years.","loseLine":"Stop searching the sky and read the letters themselves."},
        {"q":"A 20-jin bronze bell is melted and recast into two smaller identical bells with zero slag lost. What does each weigh?","options":["Twenty jin","Five jin","Ten jin","Twelve jin"],"correct":2,"winLine":"Clean conservation! Twenty split cleanly into two equal pieces gives ten each.","loseLine":"Recasting reshapes metal without multiplying it."},
        {"q":"An oil tank leaks 1 drop per second while a servant drips in 1 drop every 2 seconds. Over ten minutes, what happens to the level?","options":["Rises slowly","Drops slowly","Stays steady","Doubles full"],"correct":1,"winLine":"Simple balance! Outflow doubles inflow, so the oil steadily sinks.","loseLine":"Compare the leak rate with the refill rate side by side."},
        {"q":"A sealed box holds one single sentence: 'Every statement inside this box is false.' What is that sentence?","options":["A paradox","True statement","False statement","A proven vow"],"correct":0,"winLine":"Sharp! If true it turns false; if false it turns true.","loseLine":"Neither true nor false holds steady without flipping itself."},
        {"q":"A bridge holds at most 100 jin. A 98-jin traveler carries three 1-jin peaches and cannot leave any behind or throw them ahead. Can he cross in one trip by juggling?","options":["Yes, while airborne","Yes, walking slowly","Yes, leaning forward","No, it still snaps"],"correct":3,"winLine":"Real physics! Catching and tossing peaches keeps average downward force at 101 jin.","loseLine":"Every tossed peach pushes extra force down when caught or thrown!"},
        {"q":"How many times does the digit '7' appear when writing every whole number from 1 through 100?","options":["Ten times","Eleven times","Twenty times","Nineteen times"],"correct":2,"winLine":"Eagle counter! Ten times in the ones place, ten times in the tens (77 gives two).","loseLine":"Count 70 through 79 AND remember 77 holds two sevens!"},
        {"q":"A lit candle sits inside a tightly sealed glass jar of ordinary air. What happens to the flame over time?","options":["Burns brighter","Gradually dies out","Freezes the wick","Turns bright green"],"correct":1,"winLine":"Exact! Without fresh air feeding it, the flame suffocates on its own smoke.","loseLine":"Fire consumes what keeps it alive inside a closed jar."},
        {"q":"A monk sits facing a window looking directly out at the sunrise. Which shoulder points toward north?","options":["Left shoulder","Right shoulder","Behind his back","Above his head"],"correct":0,"winLine":"Steady bearings! Facing east puts north directly on your left.","loseLine":"Picture rising sun ahead, south right, north left."},
        {"q":"If yesterday had been Thursday, what day would two days after today be?","options":["Saturday","Monday","Friday","Sunday"],"correct":3,"winLine":"Neat step! Today would be Friday, so two days later is Sunday.","loseLine":"Anchor today first before jumping forward."},
        {"q":"A square courtyard uses 1-by-1 stones, 7 stones along each edge. How many stones cover the entire courtyard floor?","options":["Twenty-eight","Forty-two","Forty-nine","Thirty-five"],"correct":2,"winLine":"Clean multiplication! Seven rows of seven yield forty-nine.","loseLine":"Twenty-eight only counts the perimeter, not the interior."},
        {"q":"What has a head and a tail, is struck from silver or bronze, yet owns no legs or lungs?","options":["A river carp","A coin","A hairpin","A brass whistle"],"correct":1,"winLine":"Sharp and fast! Coins carry heads and tails without a breath.","loseLine":"Read the metals first and the answer steps forward."},
        {"q":"If 3 cats catch 3 mice in 3 minutes, how many cats catch 100 mice in 100 minutes at the same steady rate?","options":["Three cats","One hundred cats","Thirty-three cats","Ten cats"],"correct":0,"winLine":"Classic trap dodged! Each cat catches about 33 mice in 100 minutes.","loseLine":"Don't scale cats when you already scaled the time!"},
        {"q":"Pick any age. Double it, add 6, divide by 2, then subtract your starting age. What number always remains?","options":["Zero","Six","One","Three"],"correct":3,"winLine":"Algebra smiles! The age cancels out completely, leaving half of 6: three.","loseLine":"Test it with age 10 and age 20; the result never moves."},
        {"q":"Steps run 1 at the bottom to 10 at the top. You step from 4 up to 9, then down 3. Which step holds your boots?","options":["Step five","Step seven","Step six","Step four"],"correct":2,"winLine":"Clean arithmetic! Four to nine, down three lands solidly on six.","loseLine":"Track each number on your fingers before guessing."},
        {"q":"Which flat shape keeps the exact same outline no matter how many degrees you spin it?","options":["A pentagon","A circle","A square","A diamond"],"correct":1,"winLine":"Pure symmetry! Only a circle shows identical edge at every degree.","loseLine":"Corners always change position as a shape turns."},
        {"q":"Two fathers and two sons enter a tea house. They buy only three cups of tea, yet each gets his own full cup. How?","options":["Grandfather, father, son","One shared a sip","One cup doubled","A guard drank free"],"correct":0,"winLine":"Neat overlap! The middle man serves as both son and father.","loseLine":"Three generations fill two father roles and two son roles."},
        {"q":"A bamboo shoot grows 1 foot day one, 2 feet day two, 3 feet day three, and so on. How tall stands the shoot after day five?","options":["Twelve feet","Twenty feet","Ten feet","Fifteen feet"],"correct":3,"winLine":"Swift sum! 1 + 2 + 3 + 4 + 5 totals fifteen feet.","loseLine":"Add every day rather than multiplying the last day."},
        {"q":"Box A holds green tea, Box B holds black tea, both labeled correctly. If you swap only the lids, what happens to the tea inside?","options":["Turns mixed","Turns stale","Stays unchanged","Turns white"],"correct":2,"winLine":"Sensible! Painted labels never alter leaves beneath them.","loseLine":"Words on wood do not magically change what sits underneath."},
        {"q":"Four jade rings weigh 40 grams total, each 2 grams heavier than the one before. What does the lightest ring weigh?","options":["Six grams","Seven grams","Eight grams","Five grams"],"correct":1,"winLine":"Clean math! 7 + 9 + 11 + 13 adds neatly to 40.","loseLine":"Test your guess by adding three steps of +2 up from it!"},
        {"q":"Which object grows wetter the longer it works to dry something else?","options":["A hand towel","A hearth stone","Dry sawdust","Morning wind"],"correct":0,"winLine":"Of course! Towels soak up what they wipe from hands and bowls.","loseLine":"Wind and fire carry dampness away; linen keeps it."},
        {"q":"A circular wall has 5 watch-posts spaced evenly around it. How many sections of wall link neighboring posts?","options":["Four sections","Six sections","Ten sections","Five sections"],"correct":3,"winLine":"Good loop awareness! On a circle, gaps equal posts: five.","loseLine":"Straight fences lose one gap; closed loops keep every gap."},
        {"q":"A watchtower bell tolls every 15 minutes. Counting right now (minute 0) through minute 60, how many tolls sound?","options":["Four tolls","Six tolls","Five tolls","Three tolls"],"correct":2,"winLine":"Sharp! At 0, 15, 30, 45, and 60 stand five clean tolls.","loseLine":"Remember both ends of the hour count!"},
        {"q":"A bowl holds 9 coins; 8 match and 1 is lighter. On a balance scale, what is the fewest weighings guaranteed to catch the light coin?","options":["Three weighings","Two weighings","Four weighings","Five weighings"],"correct":1,"winLine":"Sharp! Weigh 3 vs 3, then 1 vs 1 from the light trio.","loseLine":"Split into three groups of three instead of halves!"},
        {"q":"If half of a half of a half of a jar equals 2 spoons, how many spoons fill the whole jar?","options":["Sixteen spoons","Eight spoons","Twelve spoons","Six spoons"],"correct":0,"winLine":"Exact! Three halves make one-eighth, and 8 times 2 fills 16 spoons.","loseLine":"Double it three full times: 2 -> 4 -> 8 -> 16!"},
        {"q":"A ferry starts facing west and spins 270 degrees clockwise. Where does its bow point?","options":["North","East","West","South"],"correct":3,"winLine":"Clean compass! West -> North -> East -> South.","loseLine":"Three-quarters clockwise from west lands squarely on south."},
        {"q":"What has hands sweeping steadily all night long yet cannot lift a single teacup?","options":["A stone statue","A silk puppet","A bronze clock","A willow branch"],"correct":2,"winLine":"Crisp! Clock hands sweep endlessly without lifting anything.","loseLine":"Think of hands that mark time instead of gripping wood."},
        {"q":"A rope is cut cleanly in half, then each half is cut cleanly in half again. How many pieces sit on the mat?","options":["Three","Four","Six","Five"],"correct":1,"winLine":"Easy win when calm: 1 -> 2 -> 4 pieces.","loseLine":"Every existing piece doubled once on the second cut."},
        {"q":"You walk into a dark room holding one lit candle. Inside wait an unlit brazier, a tallow wick, and a lantern. What lights the room first?","options":["The candle itself","The brazier","The tallow wick","The lantern"],"correct":0,"winLine":"Clean reading! The candle is already lit in your palm.","loseLine":"Notice which source already carries fire when you step in!"},
        {"q":"At noon a pole casts its shortest shadow north. Six hours later at sunset, where does its shadow stretch?","options":["Straight west","Straight south","No shadow","Straight east"],"correct":3,"winLine":"Right! Sun drops in the west, throwing shadows directly east.","loseLine":"Shadows always point opposite the sun."},
        {"q":"Mix 1 cup of 10-degree water with 1 cup of 30-degree water in an insulated gourd. What temperature settles?","options":["Forty degrees","Fifteen degrees","Twenty degrees","Twenty-five degrees"],"correct":2,"winLine":"Steady balance! Equal cups meet neatly in the middle at twenty.","loseLine":"Temperatures average out rather than adding together."},
        {"q":"A merchant buys peaches for 12 stones, sells them for 30, and drops 4 stones down a well. What net profit remains?","options":["Sixteen stones","Fourteen stones","Eighteen stones","Twelve stones"],"correct":1,"winLine":"Clean ledger! 30 earned minus 12 cost minus 4 lost leaves 14.","loseLine":"Check all three ledger entries before stamping the receipt."},
        {"q":"Which word among these reads identically forward and backward?","options":["LEVEL","STARS","DEALS","MINDS"],"correct":0,"winLine":"Simple and clean! L-E-V-E-L mirrors itself perfectly.","loseLine":"Spell the letters backward slowly one by one."},
        {"q":"A chest holds 3 white robes, 2 grey robes, and 1 black robe. Pulling one blind, which color is least likely?","options":["White","Grey","All equal","Black"],"correct":3,"winLine":"Quick odds! Only one black robe sits among six.","loseLine":"Count the single black robe against three white and two grey."},
        {"q":"Water fills a well 4 paces deep with a cork floating on top. Heavy rain raises the water by 1 pace. How far above the floor does the cork sit now?","options":["Four paces","Three paces","Five paces","Same spot"],"correct":2,"winLine":"Good eye! Floating objects rise along with the waterline.","loseLine":"Only sunk stones stay locked to the bottom."},
        {"q":"Does sound travel farther through dense water or thin dry mountain air?","options":["Dry mountain air","Dense water","Neither carries sound","Exact same range"],"correct":1,"winLine":"Surprising truth! Sound travels faster and farther through dense water.","loseLine":"Denser water passes vibration far better than thin air."},
        {"q":"A rectangular pen measures 8 paces long by 5 paces wide. What is its outer fence length?","options":["Twenty-six paces","Forty paces","Thirteen paces","Thirty paces"],"correct":0,"winLine":"Exact! 8 + 8 + 5 + 5 sums to twenty-six.","loseLine":"Forty measures area, not the fence running around it."},
        {"q":"Five sit in a row: E far left, C far right, D next to C, A next to B. Who sits dead center (seat 3)?","options":["Person A","Person B","Person D","Either A or B"],"correct":3,"winLine":"Sharp eye! E _ _ D C lets A and B swap seats 2 and 3 either way.","loseLine":"Check whether the clue actually locks A and B in order!"},
        {"q":"Double a number and add 10 to reach 36. What was the starting number?","options":["Twelve","Eighteen","Thirteen","Fourteen"],"correct":2,"winLine":"Crisp! 36 minus 10 is 26, halved gives 13.","loseLine":"Peel off the +10 first, then split in half."},
        {"q":"Lamp A blinks every 4 seconds; Lamp B blinks every 6 seconds. Blinking together now, when do they next blink together?","options":["Ten seconds","Twelve seconds","Twenty-four seconds","Eight seconds"],"correct":1,"winLine":"Sharp! Twelve is the least common multiple of four and six.","loseLine":"Check 12 before leaping straight to 4 times 6."},
        {"q":"Which animal is NOT one of the twelve classic zodiac years?","options":["Wolf","Rooster","Tiger","Rabbit"],"correct":0,"winLine":"Exact! Dog guards the eleventh house, not Wolf.","loseLine":"The twelve hold Dog, not Wolf."},
        {"q":"Inside a chamber completely emptied of air, a feather and a bronze weight drop together. Which hits the floor first?","options":["Bronze weight","Feather","Neither falls","Both hit together"],"correct":3,"winLine":"Pure clarity! Without air drag, gravity pulls both at the same rate.","loseLine":"Air resistance slows feathers; vacuum strips that away."},
        {"q":"From 12 numbered tiles, removing every even-numbered tile (2, 4, 6...) leaves how many?","options":["Five tiles","Seven tiles","Six tiles","Four tiles"],"correct":2,"winLine":"Clean split! Six even tiles vanish, six odd tiles remain.","loseLine":"Twelve divides neatly into six odd and six even."},
        {"q":"A pouch holds 1 coin. Each dawn, the merchant triples whatever sits inside. After 3 dawns, how many coins sit inside?","options":["Nine coins","Twenty-seven coins","Twelve coins","Eighteen coins"],"correct":1,"winLine":"Exact! 1 -> 3 -> 9 -> 27.","loseLine":"Triple multiplies again each dawn rather than adding three."},
        {"q":"Which mountain slope slips into afternoon shade first on a clear autumn day?","options":["East-facing slope","West-facing slope","Valley center","Summit tip"],"correct":0,"winLine":"Nice reading of the sun! As sun leans west, eastern slopes cool first.","loseLine":"Follow the afternoon shadow climbing across the east side."},
        {"q":"Sawing one log into 4 pieces takes 12 minutes. How long does sawing a twin log into 8 pieces take at the same pace?","options":["Twenty-four minutes","Thirty-two minutes","Twenty minutes","Twenty-eight minutes"],"correct":3,"winLine":"Genius! Four pieces take 3 cuts (4 min each); 8 pieces need 7 cuts (28 min).","loseLine":"Always count cuts, never final chunks!"},
        {"q":"Four fingers and a thumb, yet neither flesh nor bone. What am I?","options":["A wooden comb","A shadow hand","A stitched glove","A brass bell"],"correct":2,"winLine":"Simple and classic! Gloves match the hand without skin or bone.","loseLine":"Look closer at what wraps around a fist in winter."},
        {"q":"Climb 3 floors up, 1 floor down, 4 up, and 2 down. Relative to start, where do you stand?","options":["Three floors up","Four floors up","Five floors up","Two floors up"],"correct":1,"winLine":"Clean count! +3 - 1 + 4 - 2 lands squarely four floors up.","loseLine":"Track upward and downward steps separately."},
        {"q":"Besides zero, what whole number equals its own square?","options":["One","Two","Three","Four"],"correct":0,"winLine":"Sharp! One times one stays one.","loseLine":"Multiply each option by itself once to check."},
        {"q":"Five monks stand single-file facing north. The rear monk sees 4 backs. How many backs does the front monk see?","options":["Four backs","One back","Five backs","Zero backs"],"correct":3,"winLine":"Quick check! First in line faces open sky with nobody ahead.","loseLine":"Picture them all facing the same way before counting."},
        {"q":"What is half of two plus two?","options":["Two","Four","Three","One"],"correct":2,"winLine":"Order wins! Half of two is 1, plus 2 makes 3.","loseLine":"Pause between 'half of two' and '+ 2'!"},
        {"q":"Pillars sit 3 steps apart in a row. Walking from Pillar 1 straight to Pillar 5 takes how many steps?","options":["Fifteen steps","Twelve steps","Nine steps","Eighteen steps"],"correct":1,"winLine":"Fencepost nailed! Four intervals times three steps equals twelve.","loseLine":"Between pillar 1 and pillar 5 sit four gaps, not five!"},
        {"q":"A purse holds only copper and silver. Every coin but two is silver. Every coin but two is copper. How many coins sit inside?","options":["Two coins","Four coins","Three coins","Six coins"],"correct":0,"winLine":"Classic stunner! Just one copper and one silver satisfy both lines.","loseLine":"Try holding just one of each coin and reread the riddle."},
        {"q":"Two inner angles of a flat triangle measure 50 degrees each. What does the third measure?","options":["Fifty degrees","Sixty degrees","Ninety degrees","Eighty degrees"],"correct":3,"winLine":"Clean sum! 180 minus 100 leaves 80 degrees.","loseLine":"All three inner angles inside a flat triangle sum to 180."},
        {"q":"Read backwards, which word spells 'DESSERTS'?","options":["PRESSED","REDRESS","STRESSED","DRESSES"],"correct":2,"winLine":"Crisp flip! Reverse D-E-S-S-E-R-T-S and you get STRESSED.","loseLine":"Read the letters from right to left one beat at a time."},
        {"q":"Doubling the weight of a hanging pendulum's bob changes its swing timing how?","options":["Doubles speed","Barely changes it","Halves speed","Stops swinging"],"correct":1,"winLine":"Fine instinct! Pendulum timing hinges on length, not weight.","loseLine":"Lengthen the cord to slow a swing, not thicken the bob."},
        {"q":"Three identical pills sit out: two harmless, one sleeping powder. You swallow two and stay wide awake. What is the chance the third puts you to sleep?","options":["Certain (100%)","One in three","One in two","Zero"],"correct":0,"winLine":"Pure deduction! With two harmless gone, the last pill must be the sleeper.","loseLine":"When only one pill remains, luck has already left the room."},
        {"q":"From 1 through 50 inclusive, how many whole numbers divide evenly by 10?","options":["Four","Six","Ten","Five"],"correct":3,"winLine":"Crisp! 10, 20, 30, 40, and 50 make exactly five.","loseLine":"Count by tens straight up to fifty."},
        {"q":"Close 4 separate iron links into one circular loop. How many links form that ring?","options":["Three","Five","Four","Two"],"correct":2,"winLine":"Simple check! Closing a ring never loses a link.","loseLine":"Read the question calmly!"},
        {"q":"In the northern provinces, which season sits directly between winter solstice and summer solstice?","options":["Autumn","Spring","Mid-winter","Late summer"],"correct":1,"winLine":"Steady bearings! After winter thaw always walks spring before summer.","loseLine":"Trace the wheel of the year forward from deepest cold."},
        {"q":"A ferry carries two monks across a river at dusk. It returns empty, yet the oars are dry. How?","options":["It was tied to a shore rope","The current drifted it back","Wind pushed the canopy","It floated on mist"],"correct":0,"winLine":"Clean deduction! A shore rope hauls an empty skiff without dipping an oar.","loseLine":"Check what pulls a wooden hull when nobody sits on the bench!"},
        {"q":"Four lamps sit in a sealed room. One goes out, and all four shadows shrink to zero. Why?","options":["The floor turned white","Smoke hid the floor","The wick froze solid","No other lamp was lit"],"correct":3,"winLine":"Right! The remaining three had already burned dark, so the last lamp held all light.","loseLine":"Only one lamp was burning; extinguishing it left pure dark."},
        {"q":"A scholar writes ten letters each day for nine days, yet only mails eighty. Ten stay inked on his desk. Why?","options":["Paper shrank overnight","One day held no mailman","He drafted ten extras for himself","The seal broke twice"],"correct":2,"winLine":"Exact! Writing ten more than he mailed leaves ten sitting right on the desk.","loseLine":"Simple arithmetic hides behind fancy phrasing."},
        {"q":"Two disciples climb the same staircase. One counts forty steps going up; the other counts forty going down. They pause at the same landing. Which step holds both?","options":["Step twenty-one","Step twenty","Step nineteen","Step forty"],"correct":1,"winLine":"Sharp! Halfway across a forty-step stair places both pairs of boots on twenty.","loseLine":"Meet halfway instead of racing to either end."},
        {"q":"Which grows longer the shorter you cut a candle?","options":["The shadow on the wall","Its wooden tray","Its remaining burn time","The length of melted wax"],"correct":0,"winLine":"Clever! Trimming wax shifts the angle below the lamp frame and stretches the wall shadow.","loseLine":"Watch the light cone on the plaster, not just the tallow."},
        {"q":"A baker divides one round mooncake into eight equal pieces with just three straight cuts. Where goes the third cut?","options":["Along the crust edge","It bends halfway","Diagonally off center","Straight through the horizontal middle"],"correct":3,"winLine":"Neat! Two vertical crosses make four wedges; one flat slice through the middle doubles them to eight.","loseLine":"Think in three dimensions, not just flat on the plate."},
        {"q":"You stand on a bridge looking east. Your shadow falls behind you, directly west. What time is it?","options":["Late evening","High noon","Early morning","Midnight"],"correct":2,"winLine":"Correct! Morning sun rises in the east and casts shadows straight west.","loseLine":"Stand facing the dawn and check where your heels point."},
        {"q":"An hourglass measures seven minutes; a second measures eleven. You flip both together to boil herbs for exactly fifteen. What happens when the seven runs dry?","options":["Stop and wait eight","Flip the seven immediately","Pour half the sand out","Wait for the eleven to finish"],"correct":1,"winLine":"Precise! Flipping seven at seven leaves four left on eleven; at eleven, wait for the four to finish your count.","loseLine":"Resetting the short glass on time bridges the gap to fifteen."},
        {"q":"A merchant buys a jade cup for sixty stones, sells it for seventy, buys it back for eighty, and sells it for ninety. What is his net gain?","options":["Twenty stones","Thirty stones","Ten stones","Nothing at all"],"correct":0,"winLine":"Clean tally! Ten profit on the first trade plus ten on the second makes twenty.","loseLine":"Split the two trades apart and add both margins."},
        {"q":"Three boxes hold red beads, white beads, and mixed beads. Every single label is wrong. You may draw just one bead from one box to fix all labels. Which box?","options":["The box labeled red","Any outer corner box","The box labeled white","The box labeled mixed"],"correct":3,"winLine":"Masterful! Because mixed is wrongly labeled, one bead reveals its true single color, and the rest lock into place.","loseLine":"Start where the label forces a single pure color."},
        {"q":"A rope ladder hangs down a ship side with rungs one foot apart. Three rungs sit above the tide. The tide rises two feet. How many rungs remain above water?","options":["One rung","Two rungs","Three rungs","Five rungs"],"correct":2,"winLine":"Hah! The ship rises with the tide, lifting the entire ladder right alongside it.","loseLine":"Ships float on the tide, little cultivator!"},
        {"q":"What word becomes shorter when you add two letters to it?","options":["Brief","Short","Small","Narrow"],"correct":1,"winLine":"Classic twist! Adding two letters turns short into shorter.","loseLine":"Listen to the spelling rather than measuring the meaning."},
        {"q":"A bronze clock strikes six in five seconds. How many seconds does it take to strike twelve?","options":["Eleven seconds","Twelve seconds","Ten seconds","Nine seconds"],"correct":0,"winLine":"Exact! Six strikes hold five gaps of one second each; twelve strikes hold eleven gaps.","loseLine":"Count the silent intervals between chimes, not just the clangs."},
        {"q":"A gardener plants four pine trees so every tree stands the exact same distance from all three others. How?","options":["On the corners of a square","In a hollow triangle ring","In one straight ridge line","One on top of a small hill mound"],"correct":3,"winLine":"Bright! Three form a triangle below, and the fourth tops a mound to complete a tetrahedron.","loseLine":"Flat ground runs out of equal corners after three."},
        {"q":"You have two fuses, each burning unevenly for sixty minutes total. How can you time forty-five minutes?","options":["Cut one fuse in quarters","Light one fuse slowly from the middle","Light both ends of one and one end of the other","Tie both side by side and light one end"],"correct":2,"winLine":"Slick! When the double-lit fuse dies at thirty, light the second fuse from both ends for fifteen more.","loseLine":"Uneven burn forbids cutting in halves; burn from both ends instead."},
        {"q":"A wooden chest weighs twenty pounds empty and forty pounds full. What fills it so it weighs less than twenty?","options":["Dry pine sawdust","Holes bored through the walls","Feathers stuffed tight","Cold mountain air"],"correct":1,"winLine":"Well caught! Carving holes removes wood and drops the empty weight.","loseLine":"Air and feathers still add ounces; removing wood lowers weight."},
        {"q":"Two coins add up to fifteen copper bits. One coin is not a five. What are the two coins?","options":["A ten and a five","Two tens","A seven and an eight","A twelve and a three"],"correct":0,"winLine":"Got you grinning! One is not a five because the other one is.","loseLine":"Re-read which single coin was ruled out."},
        {"q":"A snail climbs four feet up a slick well each day and slides three feet back each night. The well is ten feet deep. On which day does it crest the rim?","options":["Day ten","Day nine","Day eight","Day seven"],"correct":3,"winLine":"Spot on! At dawn of day seven it starts at six feet, climbs four, and escapes before night.","loseLine":"Once it grips the rim in daylight, it never slides back at night."},
        {"q":"Which month of the lunar or solar calendar holds twenty-eight days?","options":["Only the second month","Only leap winters","All twelve of them","None during drought"],"correct":2,"winLine":"Easy trap, neatly dodged! Every month contains at least twenty-eight days.","loseLine":"I asked which holds twenty-eight, not which stops there."},
        {"q":"A blind archer faces north and shoots an arrow that travels one hundred paces, then drops at his very own feet. How?","options":["He turned the bow backward","He fired straight upward","Wind circled the field","He knelt on a hill"],"correct":1,"winLine":"Clean arc! Straight up travels high and drops right back to the boot.","loseLine":"North matters little when the arrow aims at the zenith."},
        {"q":"Five lanterns hang along one corridor. Between each pair stands one pillar. How many pillars stand between the first and last lantern?","options":["Four pillars","Three pillars","Five pillars","Six pillars"],"correct":0,"winLine":"Good eye! Five lamps create four spaces between them.","loseLine":"Fence posts outnumber the gaps between them by one."},
        {"q":"Before Mount Tai was discovered by travellers, which mountain in the realm stood tallest?","options":["None had formed yet","Mount Kunlun","Mount Hua","Still Mount Tai"],"correct":3,"winLine":"True! Discovery changes maps, never the height of stone.","loseLine":"Being unnamed never shrunk a peak."},
        {"q":"A farmer sells eggs: half her basket plus half an egg to the first buyer, leaving one whole egg remaining. How many eggs did she start with?","options":["Two eggs","Four eggs","Three eggs","Five eggs"],"correct":2,"winLine":"Exact! Half of three is one and a half; add half an egg to sell two, leaving one.","loseLine":"Test the small odd numbers first and never crack a shell."},
        {"q":"A pond doubles its floating lotus pads every sunrise. On day twenty-four the entire pond is covered. When was it one quarter covered?","options":["Day six","Day twenty-two","Day twelve","Day twenty-three"],"correct":1,"winLine":"Sharp! Day twenty-three held half, so day twenty-two held one quarter.","loseLine":"Step backward by doublings, not by straight division."},
        {"q":"A silver cup holds pure ink; a clay bowl holds pure water. You dip one spoon of ink into the water, stir, then return one spoon of the mix to the ink. Which holds more of the other?","options":["Both hold equal amounts of the other","More water sits in the ink","More ink sits in the water","The silver absorbs the ink"],"correct":0,"winLine":"Balanced! Total volume in each vessel stays identical, so missing ink equals misplaced water.","loseLine":"Ignore the stirring; compare the fixed volume of both vessels."},
        {"q":"A rider leaves the inn on Friday, stays three full nights, and rides home on Friday. How?","options":["The calendar skipped","Night lasts two days","He rode in circles","His horse is named Friday"],"correct":3,"winLine":"Hah! A horse named Friday travels cleanly on any day of the week.","loseLine":"Look past the calendar to the saddle beneath him."},
        {"q":"How many times does the digit seven appear when counting every integer from one to one hundred?","options":["Ten times","Eleven times","Twenty times","Nineteen times"],"correct":2,"winLine":"Thorough! Ten times in the ones place and ten times in the seventies equals twenty.","loseLine":"Never forget seventy-seven holds two sevens side by side."},
        {"q":"A cold lantern hangs in a dark cellar with only one dry match. Before you sit an oil lamp, a wood stove, and dry tinder. What do you light first?","options":["The wood stove","The match","The dry tinder","The oil lamp"],"correct":1,"winLine":"Practical! Nothing catches fire until the match itself burns.","loseLine":"Skip ahead and your fingers stay empty in the dark."},
        {"q":"A boat floats inside a stone canal lock. You drop a heavy iron anchor from the deck straight into the lock water. Does the water level rise, fall, or hold steady?","options":["It falls slightly","It rises slightly","It stays exactly level","It overflows instantly"],"correct":0,"winLine":"Fine physics! Floating, the iron displaced its full weight; sunk, it displaces only its smaller volume.","loseLine":"Dense iron pushes far more water while riding atop a boat."},
        {"q":"Which word in the sect dictionary is always spelled incorrectly?","options":["Illusion","Careless","Misfortune","Incorrectly"],"correct":3,"winLine":"Wry smile! The word incorrectly is literally spelled incorrectly.","loseLine":"Read the question literally instead of hunting for typos."},
        {"q":"A merchant sells half his rice to town one, then gives one sack free. Half of the rest goes to town two, plus one sack free. None remain. How many sacks did he haul out?","options":["Eight sacks","Four sacks","Six sacks","Ten sacks"],"correct":2,"winLine":"Exact! Six minus three minus one leaves two; half of two minus one leaves zero.","loseLine":"Walk the sacks backward from zero."},
        {"q":"Three guards stand before two doors. One guard lies every single time. Still, the gate is open and unlatched. What is the simplest step?","options":["Ask who lies twice","Walk straight through the open gate","Check the hinges","Flip a copper coin"],"correct":1,"winLine":"Refreshing! When a gate already stands open, riddles wait behind you.","loseLine":"Clever minds often stare past an unlatched door."},
        {"q":"If five weavers stitch five robes in five days, how many days do ten weavers need to stitch ten robes?","options":["Five days","Ten days","Two days","Twenty days"],"correct":0,"winLine":"Crisp! Each weaver still finishes one robe in five steady days.","loseLine":"Doubling both looms and cloth keeps the clock unchanged."},
        {"q":"What runs around an entire walled courtyard yet never moves a single pace?","options":["The night watch","The moat fish","A stray wind","The perimeter fence"],"correct":3,"winLine":"Right! The outer wall or fence wraps the yard completely in place.","loseLine":"Stop searching for footsteps along the stones."},
        {"q":"An elder is three times his disciple age today. In twelve years he will be twice as old. How old is the disciple right now?","options":["Six years","Fifteen years","Twelve years","Eight years"],"correct":2,"winLine":"Sharp! Twelve and thirty-six today become twenty-four and forty-eight in twelve years.","loseLine":"Set thirty-six beside twelve and test the gap."},
        {"q":"A sealed jar contains exactly one hundred pearls: fifty black, fifty white. Blindfolded, how many must you pull to guarantee a matching pair?","options":["Fifty-one pearls","Three pearls","Fifty pearls","Two pearls"],"correct":1,"winLine":"Clean! With only two colors, the third pearl must match one of the first two.","loseLine":"You only need one matching pair, not half the jar."},
        {"q":"The more of these steps you take toward the north ridge, the more of them you leave behind. What are they?","options":["Footsteps","Lantern sparks","Prayer beads","Shadow lines"],"correct":0,"winLine":"Steady stride! Every step forward stamps another mark behind your heel.","loseLine":"Look backward along the dusty trail."},
        {"q":"A bronze tray carries six apples. Six pupils each take one apple, yet one apple still rests on the tray. How?","options":["One pupil declined","One apple split cleanly","An apple fell earlier","The last pupil lifted the tray too"],"correct":3,"winLine":"Classic grin! The sixth pupil carried off both tray and final apple.","loseLine":"Nobody forbids lifting the dish beneath the fruit."},
        {"q":"If a rooster perches strictly on the peak of a gable roof sloping east and west, which way does the egg roll?","options":["Down the west tiles","Down the east tiles","Roosters lay no eggs","Straight along the ridge"],"correct":2,"winLine":"No hesitation! Hens lay eggs, roosters only crow.","loseLine":"Check the bird before calculating the roof slope."},
        {"q":"A train of ox-carts spans one mile long and crawls at one mile an hour. It enters a one-mile stone tunnel. How long until the very last cart clears the exit?","options":["One hour","Two hours","Half an hour","Ninety minutes"],"correct":1,"winLine":"Exact! One hour brings the front to the exit; another hour pulls the tail clear.","loseLine":"Track both the oxen noses and the trailing wheel."},
        {"q":"I have cities with no houses, rivers with no water, and mountains with no stone. What am I?","options":["A painted map","A dream cloud","A bronze bell","An empty scroll"],"correct":0,"winLine":"Crisp! Ink maps hold every border without a drop of rain.","loseLine":"Check the table where generals trace their roads."},
        {"q":"A tailor slices a silk strip of twelve spans into pieces of two spans each. One snip takes two seconds. How long until finished?","options":["Twelve seconds","Fourteen seconds","Eight seconds","Ten seconds"],"correct":3,"winLine":"Precise! Six pieces require just five snips, taking ten seconds flat.","loseLine":"The final piece falls loose on the fifth cut."},
        {"q":"Forward I am heavy; backward I am not. What single word am I?","options":["Iron","Lead","Ton","Stone"],"correct":2,"winLine":"Clever twist! Read ton backward and it spells not.","loseLine":"Flip the letters end for end rather than lifting the ore."},
        {"q":"Two fathers and two sons walk into a tea house and each buys one bowl of broth. The steward serves just three bowls, yet nobody shares. How?","options":["One changed his mind","Grandfather, father, and son sat together","One brought his own bowl","A cup held two servings"],"correct":1,"winLine":"Neat! Three generations pack two fathers and two sons into three stools.","loseLine":"Count roles carefully; one man is both son and father."},
        {"q":"A cold mirror hangs indoors. Breathe once and it clouds white. Wipe it clear and stand ten feet away; where does your reflection go?","options":["It stands ten feet behind the glass","It stays near the frame","It stops at the surface","It folds inside the rim"],"correct":0,"winLine":"Right! Flat glass projects virtual distance equal to how far you stand away.","loseLine":"Stand back and judge where your twin actually seems to linger."},
        {"q":"Which weighs heavier on a brass balance: a pound of wet river stones or a pound of dry silk thread?","options":["The river stones","The dry silk thread","The balance tilts to the air","Both weigh exactly one pound"],"correct":3,"winLine":"Steady! A pound matches a pound regardless of what rests on the pan.","loseLine":"Let the stated weight speak louder than density."},
        {"q":"A scribe numbers every page of a hundred-page manual by hand. How many sheets of bound paper hold one hundred numbered sides?","options":["One hundred sheets","Ninety-nine sheets","Fifty sheets","Fifty-one sheets"],"correct":2,"winLine":"Sharp! Each sheet carries both a front and back number.","loseLine":"Turn the page over and remember the reverse side."},
        {"q":"You throw away the outer husk and cook the inside. Then you eat the outside and throw away the inside. What food is it?","options":["A peach pit","An ear of corn","A chestnut shell","A winter radish"],"correct":1,"winLine":"Hah! Discard the husk, boil the ear, eat the outer kernels, and toss the cob.","loseLine":"Consider what stays bare inside after every bite."},
        {"q":"What gets wetter every single moment while it dries?","options":["A linen towel","A clay roof","A pine torch","A bronze basin"],"correct":0,"winLine":"Smooth! Soaking water off skin makes the drying towel wetter.","loseLine":"Follow where the wiped moisture actually lands."},
        {"q":"A clock chimes once at one, twice at two, and so on up to twelve. How many total chimes sound between one in the afternoon and midnight inclusive?","options":["Sixty-six","Eighty-four","Seventy-two","Seventy-eight"],"correct":3,"winLine":"Exact! Twelve times thirteen divided by two equals seventy-eight.","loseLine":"Add first and last, multiply by twelve, and halve it."},
    ]

    const POUCH_PALETTES = [
        { body: "#351d4d", shade: "#1b0e29", trim: "#e7b95f", glow: "#b374ff", gem: "#ffe296" },
        { body: "#1d3545", shade: "#0d1b26", trim: "#e5c372", glow: "#5ed6ff", gem: "#a4f0ff" },
        { body: "#4b1f2c", shade: "#250d16", trim: "#f0be67", glow: "#ff6d91", gem: "#ffd1dc" },
        { body: "#1c3d35", shade: "#0c201b", trim: "#e7c16a", glow: "#5ce8b3", gem: "#c4ffe8" },
    ]

    function getRelicIconSvg(name, tier) {
        if (typeof window.getUniqueItemIconSvg === "function") {
            return window.getUniqueItemIconSvg(name, tier)
        }
        const key = String(name || "").toLowerCase()
        if (key.includes("incense")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><line x1="24" y1="16" x2="24" y2="42" stroke="#8a6c4c" stroke-width="3.2" stroke-linecap="round"/><line x1="24" y1="14" x2="24" y2="19" stroke="#ff7a45" stroke-width="3.6" stroke-linecap="round"/><circle cx="24" cy="14" r="3" fill="#ffd27d"/><path d="M24 11 C20 8 28 5 23 2" fill="none" stroke="#c8ced6" stroke-width="1.8" stroke-linecap="round"/><path d="M16 40 H32" stroke="#5f5852" stroke-width="3" stroke-linecap="round"/></svg>`
        }
        if (key.includes("coin")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="24" r="15" fill="#463b2a" stroke="#d8b464" stroke-width="2.6"/><circle cx="24" cy="24" r="11" fill="#2d261d" stroke="#b6934d" stroke-width="1.2"/><rect x="19" y="19" width="10" height="10" fill="#100d12" stroke="#f0c86a" stroke-width="1.8"/><path d="M24 11 V17 M24 31 V37 M11 24 H17 M31 24 H37" stroke="#f0c86a" stroke-width="1.3"/></svg>`
        }
        if (key.includes("bamboo slip")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><rect x="11" y="7" width="7" height="34" rx="2" fill="#c9b47d" stroke="#5c4724" stroke-width="1.5"/><rect x="20.5" y="9" width="7" height="32" rx="2" fill="#b8a16b" stroke="#5c4724" stroke-width="1.5"/><rect x="30" y="6" width="7" height="35" rx="2" fill="#d3be88" stroke="#5c4724" stroke-width="1.5"/><path d="M10 15 H38 M10 31 H38" stroke="#783b2a" stroke-width="2"/><path d="M14.5 19 V27 M24 20 V28 M33.5 18 V27" stroke="#2c2419" stroke-width="1.6" stroke-linecap="round"/></svg>`
        }
        if (key.includes("hairpin")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><line x1="10" y1="40" x2="33" y2="14" stroke="#b8c0c8" stroke-width="2.6" stroke-linecap="round"/><path d="M31 15 C26 9 35 4 38 11 C43 13 40 22 33 17 Z" fill="#3a3348" stroke="#e2d8f0" stroke-width="1.6"/><path d="M31 15 C22 15 24 24 31 19 Z" fill="#524866" stroke="#c8bedc" stroke-width="1.4"/><circle cx="33" cy="14" r="2.2" fill="#ffe194"/></svg>`
        }
        if (key.includes("compass")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="24" r="15" fill="#1e2428" stroke="#c4a468" stroke-width="2.4"/><circle cx="24" cy="24" r="11" fill="#121619" stroke="#7d8e8c" stroke-width="1.2"/><polygon points="24,11 28,24 24,22 20,24" fill="#d95b52"/><polygon points="24,37 28,24 24,26 20,24" fill="#dbe7ea"/><circle cx="24" cy="24" r="2.6" fill="#f0c86a"/></svg>`
        }
        if (key.includes("bracelet")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><ellipse cx="24" cy="24" rx="14" ry="11" fill="none" stroke="#c9c2b2" stroke-width="4"/><ellipse cx="24" cy="24" rx="14" ry="11" fill="none" stroke="#5b544c" stroke-width="1.4" stroke-dasharray="4 3"/><circle cx="24" cy="13" r="4" fill="#e6e0d4" stroke="#857a68" stroke-width="1.4"/><path d="M21 13 L24 9 L27 13 L24 17 Z" fill="#68e0b8"/></svg>`
        }
        if (key.includes("brush")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><line x1="9" y1="39" x2="31" y2="17" stroke="#6c4e35" stroke-width="4.2" stroke-linecap="round"/><rect x="28" y="13" width="6" height="6" transform="rotate(-45 31 16)" fill="#e0d6be" stroke="#7d6f55" stroke-width="1.2"/><path d="M32 14 C36 6 42 5 41 11 C40 15 35 16 32 14 Z" fill="#1e1c24" stroke="#9aa0ad" stroke-width="1.4"/><path d="M12 40 C16 42 22 40 26 42" fill="none" stroke="#423d4d" stroke-width="2.4" stroke-linecap="round"/></svg>`
        }
        if (key.includes("tea-cup")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M11 21 H37 C37 32 32 39 24 39 C16 39 11 32 11 21 Z" fill="#cad2cc" stroke="#4e6357" stroke-width="2"/><ellipse cx="24" cy="21" rx="13" ry="3.5" fill="#4f7c58" stroke="#8fd09c" stroke-width="1.4"/><path d="M19 15 C17 11 21 9 19 6 M27 14 C25 10 29 8 27 5" fill="none" stroke="#b9dec0" stroke-width="1.7" stroke-linecap="round"/><path d="M16 40 H32" stroke="#6c5e4e" stroke-width="2.5" stroke-linecap="round"/></svg>`
        }
        if (key.includes("lockpick")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M11 37 L30 18 L34 11 L39 14 L34 21 L29 22 L15 41 Z" fill="#8b96a3" stroke="#2c3540" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="36" r="4" fill="#2c3540" stroke="#c8d4df" stroke-width="1.6"/><path d="M27 19 L30 22" stroke="#f0f4f8" stroke-width="1.5"/></svg>`
        }
        if (/\bcrow\b/.test(key)) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><line x1="24" y1="6" x2="24" y2="14" stroke="#9ea6b3" stroke-width="1.8"/><path d="M14 28 C16 17 26 13 33 19 L40 21 L34 25 C34 34 25 40 16 39 L10 34 Z" fill="#252833" stroke="#929bb0" stroke-width="1.9" stroke-linejoin="round"/><circle cx="28" cy="21" r="2.6" fill="#7be8bd"/><path d="M19 29 Q25 27 29 33" fill="none" stroke="#5f677a" stroke-width="1.5"/></svg>`
        }
        if (key.includes("sash")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M7 18 Q24 11 41 18 L39 27 Q24 21 9 27 Z" fill="#3a4c6e" stroke="#a6bceb" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 23 L16 42 L22 39 L24 25 L26 39 L32 42 L27 23 Z" fill="#2b3a54" stroke="#90a8d8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="22" r="3.6" fill="#d8b96a"/></svg>`
        }
        if (key.includes("abacus")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><rect x="8" y="10" width="32" height="28" rx="3" fill="#242029" stroke="#d4aa62" stroke-width="2.2"/><line x1="8" y1="20" x2="40" y2="20" stroke="#d4aa62" stroke-width="1.8"/><line x1="16" y1="10" x2="16" y2="38" stroke="#7c7388" stroke-width="1.4"/><line x1="24" y1="10" x2="24" y2="38" stroke="#7c7388" stroke-width="1.4"/><line x1="32" y1="10" x2="32" y2="38" stroke="#7c7388" stroke-width="1.4"/><circle cx="16" cy="15" r="2.6" fill="#e6dcc8"/><circle cx="24" cy="26" r="2.6" fill="#9ea8bf"/><circle cx="24" cy="33" r="2.6" fill="#e6dcc8"/><circle cx="32" cy="15" r="2.6" fill="#9ea8bf"/><circle cx="16" cy="29" r="2.6" fill="#e6dcc8"/></svg>`
        }
        if (key.includes("whistle")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M9 27 C9 19 16 14 24 14 H39 V22 H30 C29 31 21 35 15 33 C11 32 9 30 9 27 Z" fill="#ebe3d0" stroke="#786b58" stroke-width="2" stroke-linejoin="round"/><circle cx="18" cy="24" r="3.4" fill="#221e28"/><path d="M35 10 Q40 7 44 10 M38 14 Q43 13 45 16" fill="none" stroke="#8ad2ff" stroke-width="1.6" stroke-linecap="round"/></svg>`
        }
        if (key.includes("candle")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><ellipse cx="24" cy="39" rx="14" ry="4" fill="#221e28" stroke="#9ea4b2" stroke-width="1.8"/><rect x="19" y="21" width="10" height="17" rx="1.5" fill="#e8e0cf" stroke="#7a7162" stroke-width="1.6"/><path d="M24 7 C29 14 28 20 24 21 C20 20 19 14 24 7 Z" fill="#8ad8ff" stroke="#e4f6ff" stroke-width="1.2"/><circle cx="24" cy="16" r="2.4" fill="#ffffff"/></svg>`
        }
        if (key.includes("umbrella")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M6 25 C9 11 39 11 42 25 Z" fill="#2a2d3a" stroke="#9fb5d6" stroke-width="2" stroke-linejoin="round"/><path d="M24 11 V38 C24 41 20 42 18 39" fill="none" stroke="#c89e52" stroke-width="2.4" stroke-linecap="round"/><path d="M14 25 C17 16 20 13 24 12 M34 25 C31 16 28 13 24 12" fill="none" stroke="#647594" stroke-width="1.4"/></svg>`
        }
        if (key.includes("wax seal")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M24 7 C31 7 35 12 37 18 C40 25 36 33 30 37 C23 41 15 38 11 31 C8 25 10 15 16 11 C19 9 21 7 24 7 Z" fill="#9c2929" stroke="#f09284" stroke-width="1.8"/><circle cx="24" cy="24" r="9" fill="#b83232" stroke="#f6d176" stroke-width="1.8"/><path d="M20 21 H28 M24 19 V29 M20 28 H28" stroke="#ffe194" stroke-width="1.8" stroke-linecap="round"/></svg>`
        }
        if (key.includes("dice")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><rect x="9" y="16" width="18" height="18" rx="3" transform="rotate(-12 18 25)" fill="#e8e2d4" stroke="#6e655a" stroke-width="1.8"/><rect x="21" y="14" width="18" height="18" rx="3" transform="rotate(14 30 23)" fill="#d8d1c2" stroke="#5f5850" stroke-width="1.8"/><circle cx="15" cy="22" r="2" fill="#9c2424"/><circle cx="21" cy="28" r="2" fill="#1e1b22"/><circle cx="30" cy="23" r="2.2" fill="#9c2424"/><circle cx="26" cy="19" r="1.8" fill="#1e1b22"/><circle cx="34" cy="27" r="1.8" fill="#1e1b22"/></svg>`
        }
        if (key.includes("hourglass")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><rect x="13" y="6" width="22" height="4" rx="1.5" fill="#c99b44"/><rect x="13" y="38" width="22" height="4" rx="1.5" fill="#c99b44"/><path d="M16 10 C16 20 22 21 24 24 C26 21 32 20 32 10 Z M16 38 C16 28 22 27 24 24 C26 27 32 28 32 38 Z" fill="#1d182e" stroke="#b98cff" stroke-width="1.9"/><path d="M19 14 H29 L24 21 Z" fill="#e6b8ff" opacity="0.8"/><path d="M24 24 V35 M19 37 H29 L24 31 Z" fill="#a268f0"/></svg>`
        }
        if (key.includes("kunai")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M39 9 L26 22 L19 15 Z" fill="#3a334e" stroke="#d9c6ff" stroke-width="1.8" stroke-linejoin="round"/><line x1="22" y1="19" x2="15" y2="26" stroke="#c9b4ff" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="29" r="3.4" fill="none" stroke="#c9b4ff" stroke-width="2"/><path d="M12 32 C10 38 19 42 25 38 C30 34 36 39 40 34" fill="none" stroke="#9d8ab8" stroke-width="2" stroke-dasharray="4 2.5"/></svg>`
        }
        if (key.includes("scales")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><line x1="24" y1="9" x2="24" y2="40" stroke="#e4b85c" stroke-width="2.4"/><line x1="16" y1="40" x2="32" y2="40" stroke="#e4b85c" stroke-width="3" stroke-linecap="round"/><line x1="9" y1="15" x2="39" y2="15" stroke="#c9a0ff" stroke-width="2.2"/><path d="M12 15 L7 27 H17 Z M36 15 L31 27 H41 Z" fill="none" stroke="#d9c0ff" stroke-width="1.5"/><path d="M7 27 Q12 33 17 27 M31 27 Q36 33 41 27" fill="#5e3c94" stroke="#f0c86a" stroke-width="1.4"/></svg>`
        }
        if (key.includes("blindfold")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M6 21 Q24 14 42 21 L40 30 Q24 26 8 30 Z" fill="#1e172c" stroke="#c89eff" stroke-width="2"/><path d="M13 24 Q17 20 21 24 M27 24 Q31 20 35 24" fill="none" stroke="#8ad8ff" stroke-width="1.6" stroke-linecap="round"/><path d="M8 29 Q5 36 10 38 M40 29 Q43 36 38 38" fill="none" stroke="#b98cff" stroke-width="1.8" stroke-linecap="round"/></svg>`
        }
        if (key.includes("censer")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><ellipse cx="24" cy="24" rx="13" ry="8" fill="#3a2f26" stroke="#f0c86a" stroke-width="2"/><path d="M15 30 L12 40 M33 30 L36 40 M24 32 V41" stroke="#c99b44" stroke-width="2.6" stroke-linecap="round"/><path d="M20 18 C17 12 24 11 22 6 M28 18 C25 12 31 11 29 7" fill="none" stroke="#f0a8ff" stroke-width="2" stroke-linecap="round"/><ellipse cx="24" cy="22" rx="8" ry="3" fill="#ff9e66" opacity="0.8"/></svg>`
        }
        if (key.includes("keyring")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="14" r="7" fill="none" stroke="#f0c86a" stroke-width="2.4"/><line x1="20" y1="20" x2="13" y2="39" stroke="#d9c68a" stroke-width="2.6" stroke-linecap="round"/><path d="M14 35 L19 37 M16 30 L21 32" stroke="#d9c68a" stroke-width="2.2"/><line x1="28" y1="20" x2="35" y2="39" stroke="#b89cff" stroke-width="2.6" stroke-linecap="round"/><path d="M34 35 L29 37 M32 30 L27 32" stroke="#b89cff" stroke-width="2.2"/><line x1="24" y1="21" x2="24" y2="41" stroke="#ffe194" stroke-width="2.6" stroke-linecap="round"/></svg>`
        }
        if (key.includes("lantern")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><line x1="24" y1="4" x2="24" y2="11" stroke="#f0c869" stroke-width="2.5" stroke-linecap="round"/><rect x="16" y="10" width="16" height="4" rx="2" fill="#e2b454"/><ellipse cx="24" cy="24" rx="11" ry="12" fill="#4f277c" stroke="#f0c869" stroke-width="2"/><ellipse cx="24" cy="24" rx="6.5" ry="7.5" fill="#b76cff"/><circle cx="24" cy="24" r="3.4" fill="#fff4b8"/><path d="M18 14 C16 24 16 24 18 34 M30 14 C32 24 32 24 30 34" stroke="#f0c869" stroke-width="1.3" fill="none" opacity="0.8"/><rect x="17" y="34" width="14" height="4" rx="2" fill="#e2b454"/><line x1="24" y1="38" x2="24" y2="44" stroke="#ff7ba3" stroke-width="2.5" stroke-linecap="round"/></svg>`
        }
        if (key.includes("cloak")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M15 9 L24 14 L33 9 L41 39 L29 36 L24 42 L19 36 L7 39 Z" fill="#2c1c46" stroke="#c89eff" stroke-width="2" stroke-linejoin="round"/><path d="M15 9 Q24 17 33 9" fill="none" stroke="#f2c86c" stroke-width="2.5"/><circle cx="24" cy="14" r="3.2" fill="#ffd978"/><path d="M16 23 L13 35 M32 23 L35 35" stroke="#9d74e0" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/></svg>`
        }
        if (key.includes("signet")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="28" r="12" fill="none" stroke="#f0c45e" stroke-width="4.5"/><circle cx="24" cy="28" r="9.5" fill="none" stroke="#5f3b8c" stroke-width="1.5"/><polygon points="24,6 32,14 24,22 16,14" fill="#d95aff" stroke="#ffe29a" stroke-width="1.8"/><polygon points="24,10 28,14 24,18 20,14" fill="#fff2cc" opacity="0.85"/></svg>`
        }
        if (key.includes("bell")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="8" r="3.5" fill="none" stroke="#f0c86a" stroke-width="2.2"/><path d="M14 20 C14 13 34 13 34 20 L38 35 L10 35 Z" fill="#3a2f1e" stroke="#f0c86a" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 28 Q24 31 34 28" fill="none" stroke="#8de8ff" stroke-width="1.8"/><circle cx="24" cy="39" r="3.5" fill="#ffe18f"/></svg>`
        }
        if (key.includes("core")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="24" r="16" fill="none" stroke="#b574ff" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="24" cy="24" r="12" fill="#2d0f4e" stroke="#f0c86a" stroke-width="2"/><circle cx="22" cy="22" r="7" fill="#a243ff"/><circle cx="20" cy="20" r="3.2" fill="#ffd5ec"/><path d="M16 20 Q24 12 32 24 Q24 34 16 20" fill="none" stroke="#fff0c9" stroke-width="1.4" opacity="0.8"/></svg>`
        }
        if (key.includes("vial")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><rect x="19" y="6" width="10" height="5" rx="1.5" fill="#d9a84c" stroke="#ffe599" stroke-width="1.3"/><path d="M21 11 L21 17 L13 30 C11 35 15 41 24 41 C33 41 37 35 35 30 L27 17 L27 11 Z" fill="#182b3a" stroke="#9fd8ff" stroke-width="2" stroke-linejoin="round"/><path d="M15 31 C19 29 29 33 33 31 C34 36 30 39 24 39 C18 39 14 36 15 31 Z" fill="#5ce8b3" opacity="0.88"/><circle cx="21" cy="27" r="2" fill="#d7fff0"/><circle cx="26" cy="34" r="1.5" fill="#ffffff" opacity="0.85"/></svg>`
        }
        if (key.includes("mirror")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="20" r="13" fill="#16142e" stroke="#f0c86a" stroke-width="2.4"/><circle cx="24" cy="20" r="9.5" fill="#322d68" stroke="#9bd7ff" stroke-width="1.2"/><path d="M19 15 L23 11 M21 21 L29 13" stroke="#e4f5ff" stroke-width="1.6" stroke-linecap="round"/><circle cx="26" cy="24" r="2" fill="#ffe18f"/><path d="M21 33 L27 33 L26 42 L22 42 Z" fill="#b38437" stroke="#f0c86a" stroke-width="1.3"/><circle cx="24" cy="42" r="2.2" fill="#ffd978"/></svg>`
        }
        if (key.includes("sandal")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M9 32 C16 32 23 26 29 26 C35 26 40 29 40 34 C40 37 35 38 24 38 C14 38 8 36 9 32 Z" fill="#233742" stroke="#f0c86a" stroke-width="2"/><path d="M17 29 Q24 21 31 27" fill="none" stroke="#8de8ff" stroke-width="2.2" stroke-linecap="round"/><path d="M10 22 C16 20 20 15 16 12 C21 12 24 16 21 22 Z" fill="#95f0d4" opacity="0.9"/><path d="M6 27 Q12 26 14 23" fill="none" stroke="#68e8b8" stroke-width="1.6" stroke-linecap="round"/></svg>`
        }
        if (key.includes("crown")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M10 34 L8 18 L17 24 L24 10 L31 24 L40 18 L38 34 Z" fill="#22193b" stroke="#f0c86a" stroke-width="2.2" stroke-linejoin="round"/><rect x="10" y="34" width="28" height="5" rx="2" fill="#46316e" stroke="#f0c86a" stroke-width="1.6"/><polygon points="24,18 27,24 24,30 21,24" fill="#d98aff" stroke="#ffe7a6" stroke-width="1.2"/><circle cx="15" cy="28" r="2.2" fill="#7be8bd"/><circle cx="33" cy="28" r="2.2" fill="#7be8bd"/></svg>`
        }
        if (key.includes("gourd")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="17" r="6.5" fill="#2d2042" stroke="#f0c86a" stroke-width="2"/><circle cx="24" cy="31" r="10.5" fill="#2d2042" stroke="#f0c86a" stroke-width="2.2"/><rect x="21" y="7" width="6" height="4.5" rx="1.5" fill="#d85c6a" stroke="#f0c86a" stroke-width="1.2"/><path d="M17 22 Q24 25 31 22" fill="none" stroke="#ff7ba3" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="32" r="3.5" fill="#92f2d0" opacity="0.85"/></svg>`
        }
        if (key.includes("flute")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M9 35 L36 8 L40 12 L13 39 Z" fill="#ece2c8" stroke="#c8963e" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="28" r="1.6" fill="#261938"/><circle cx="24" cy="24" r="1.6" fill="#261938"/><circle cx="28" cy="20" r="1.6" fill="#261938"/><path d="M12 37 C10 41 13 43 16 41" fill="none" stroke="#ff7096" stroke-width="2.2" stroke-linecap="round"/><path d="M29 10 Q33 6 37 9" fill="none" stroke="#8df0d0" stroke-width="1.6" stroke-linecap="round"/></svg>`
        }
        if (key.includes("war fan")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M24 41 L4 18 L11 11 L18 14 L24 9 L30 14 L37 11 L44 18 Z" fill="#171422" stroke="#c8d4e8" stroke-width="2" stroke-linejoin="round"/><path d="M24 41 L11 11 M24 41 L18 14 M24 41 L24 9 M24 41 L30 14 M24 41 L37 11" stroke="#8a96b2" stroke-width="1.4"/><path d="M9 19 L18 18 L24 15 L30 18 L39 19" fill="none" stroke="#e45a76" stroke-width="1.8"/><circle cx="24" cy="40" r="3" fill="#d8b25c"/></svg>`
        }
        if (/\bfan\b/.test(key)) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M24 38 L7 20 C14 10 34 10 41 20 Z" fill="#27193f" stroke="#f0c86a" stroke-width="2" stroke-linejoin="round"/><path d="M24 38 L16 14 M24 38 L24 12 M24 38 L32 14" stroke="#b98cff" stroke-width="1.3" opacity="0.8"/><path d="M14 23 Q24 17 34 23" fill="none" stroke="#ff82a8" stroke-width="1.8" stroke-linecap="round"/><circle cx="24" cy="39" r="3" fill="#e6b856"/></svg>`
        }
        if (key.includes("rosary")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="11" r="3.4" fill="#592836" stroke="#f0c86a" stroke-width="1.5"/><circle cx="33" cy="14" r="3.2" fill="#462030" stroke="#f0c86a" stroke-width="1.5"/><circle cx="37" cy="22" r="3.2" fill="#592836" stroke="#f0c86a" stroke-width="1.5"/><circle cx="33" cy="30" r="3.2" fill="#462030" stroke="#f0c86a" stroke-width="1.5"/><circle cx="24" cy="34" r="4.2" fill="#b3394c" stroke="#ffe194" stroke-width="1.8"/><circle cx="15" cy="30" r="3.2" fill="#462030" stroke="#f0c86a" stroke-width="1.5"/><circle cx="11" cy="22" r="3.2" fill="#592836" stroke="#f0c86a" stroke-width="1.5"/><circle cx="15" cy="14" r="3.2" fill="#462030" stroke="#f0c86a" stroke-width="1.5"/><line x1="24" y1="38" x2="24" y2="44" stroke="#ff7ba3" stroke-width="2.5" stroke-linecap="round"/></svg>`
        }
        if (key.includes("plume")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M12 40 C13 24 23 11 38 7 C36 22 28 33 12 40 Z" fill="#3a1956" stroke="#e49cff" stroke-width="2" stroke-linejoin="round"/><path d="M10 41 Q24 25 38 7" fill="none" stroke="#ffe196" stroke-width="2" stroke-linecap="round"/><ellipse cx="27" cy="19" rx="3.2" ry="5" transform="rotate(35 27 19)" fill="#ff73b6" stroke="#fff0c9" stroke-width="1.2"/></svg>`
        }
        if (key.includes("mask")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M12 12 Q24 7 36 12 C38 25 34 38 24 41 C14 38 10 25 12 12 Z" fill="#1e1b29" stroke="#f0c86a" stroke-width="2.2"/><path d="M15 21 Q19 18 22 22 Q19 24 15 21 Z M26 22 Q29 18 33 21 Q29 24 26 22 Z" fill="#ffd470"/><path d="M24 12 L24 35 M18 31 Q24 35 30 31" fill="none" stroke="#b97cff" stroke-width="1.6" stroke-linecap="round"/></svg>`
        }
        if (key.includes("dagger")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M39 7 C34 19 27 26 19 31 L16 28 C21 20 28 12 39 7 Z" fill="#2a1d4a" stroke="#f0c86a" stroke-width="1.9" stroke-linejoin="round"/><path d="M22 26 L36 10" stroke="#ff7ea8" stroke-width="1.8" stroke-linecap="round"/><path d="M13 24 L24 35" stroke="#e4b44e" stroke-width="3.2" stroke-linecap="round"/><line x1="17" y1="30" x2="9" y2="39" stroke="#473068" stroke-width="4" stroke-linecap="round"/><circle cx="9" cy="39" r="2.6" fill="#ffd87a"/></svg>`
        }
        if (key.includes("talisman")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><rect x="14" y="6" width="20" height="36" rx="2" fill="#f3deae" stroke="#d19838" stroke-width="2"/><polygon points="24,10 28,14 24,18 20,14" fill="#c9362b"/><path d="M19 21 H29 M24 18 V35 M18 27 Q24 24 30 27 M19 33 L29 33" fill="none" stroke="#b52d26" stroke-width="2.1" stroke-linecap="round"/></svg>`
        }
        if (key.includes("blade")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M38 6 L42 10 L21 31 L17 27 Z" fill="#e9fff7" stroke="#f0c86a" stroke-width="1.8"/><line x1="20" y1="28" x2="39" y2="9" stroke="#68e8b8" stroke-width="1.6"/><path d="M12 24 L24 36" stroke="#e4b44e" stroke-width="3.5" stroke-linecap="round"/><line x1="17" y1="31" x2="9" y2="39" stroke="#2d473e" stroke-width="4" stroke-linecap="round"/><circle cx="8" cy="40" r="2.8" fill="#f0c86a"/></svg>`
        }
        if (key.includes("armor")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><path d="M15 8 L24 13 L33 8 L40 16 L36 22 L32 20 L33 40 L15 40 L16 20 L12 22 L8 16 Z" fill="#1e4438" stroke="#f0c86a" stroke-width="2" stroke-linejoin="round"/><path d="M24 13 L24 40" stroke="#76e8bc" stroke-width="1.6"/><circle cx="24" cy="24" r="4.5" fill="#7be8bd" stroke="#ffe29a" stroke-width="1.5"/></svg>`
        }
        if (key.includes("scroll")) {
            return `<svg viewBox="0 0 48 48" class="relic-svg"><rect x="10" y="9" width="28" height="30" rx="2" fill="#f1e2bc" stroke="#c8963e" stroke-width="2"/><rect x="7" y="7" width="34" height="5" rx="2.5" fill="#704a1e" stroke="#f0c86a" stroke-width="1.4"/><rect x="7" y="36" width="34" height="5" rx="2.5" fill="#704a1e" stroke="#f0c86a" stroke-width="1.4"/><line x1="16" y1="18" x2="32" y2="18" stroke="#6c5126" stroke-width="2" stroke-linecap="round"/><line x1="16" y1="24" x2="29" y2="24" stroke="#6c5126" stroke-width="2" stroke-linecap="round"/><circle cx="29" cy="30" r="3" fill="#c9463c"/></svg>`
        }
        return `<svg viewBox="0 0 48 48" class="relic-svg"><circle cx="24" cy="24" r="13" fill="#3a2858" stroke="#f0c86a" stroke-width="2"/><circle cx="24" cy="24" r="6" fill="#ffe090"/></svg>`
    }

    function buildPouchSvg(item, idx) {
        const pal = POUCH_PALETTES[idx % POUCH_PALETTES.length]
        const gradId = `pouchGrad${idx}`
        return `
            <div class="dm-pouch-visual">
                <div class="dm-pouch-aura" style="--pouch-glow:${pal.glow}"></div>
                <div class="dm-pouch-relic-rise" aria-hidden="true">
                    ${getRelicIconSvg(item.name, item.tier)}
                </div>
                <span class="dm-pouch-spark s1" style="--pouch-glow:${pal.glow}"></span>
                <span class="dm-pouch-spark s2" style="--pouch-glow:${pal.glow}"></span>
                <span class="dm-pouch-spark s3" style="--pouch-glow:${pal.glow}"></span>
                <svg viewBox="0 0 96 106" class="dm-pouch-svg" aria-hidden="true">
                    <defs>
                        <radialGradient id="${gradId}" cx="45%" cy="38%" r="65%">
                            <stop offset="0%" stop-color="${pal.body}"/>
                            <stop offset="100%" stop-color="${pal.shade}"/>
                        </radialGradient>
                    </defs>
                    <ellipse class="pouch-inner-mouth" cx="48" cy="29" rx="22" ry="9" fill="${pal.glow}" opacity="0"/>
                    <g class="pouch-flap">
                        <path d="M27 28 C25 14, 34 8, 41 16 C44 10, 52 10, 55 16 C62 8, 71 14, 69 28 Z"
                              fill="url(#${gradId})" stroke="${pal.trim}" stroke-width="2" stroke-linejoin="round"/>
                        <path d="M36 16 L40 27 M48 13 L48 27 M60 16 L56 27" stroke="${pal.trim}" stroke-width="1.2" opacity="0.55"/>
                    </g>
                    <path class="pouch-body" d="M29 29 C12 44, 10 86, 48 92 C86 86, 84 44, 67 29 Z"
                          fill="url(#${gradId})" stroke="${pal.trim}" stroke-width="2.4" stroke-linejoin="round"/>
                    <path d="M23 64 Q48 76 73 64" fill="none" stroke="${pal.trim}" stroke-width="1.5" opacity="0.45"/>
                    <path d="M26 48 Q48 56 70 48" fill="none" stroke="${pal.trim}" stroke-width="1.1" opacity="0.3"/>
                    <g class="pouch-cord">
                        <path d="M27 30 Q48 37 69 30" fill="none" stroke="${pal.trim}" stroke-width="3.2" stroke-linecap="round"/>
                        <circle cx="48" cy="34" r="4.5" fill="${pal.trim}" stroke="${pal.shade}" stroke-width="1"/>
                        <path d="M48 38 C46 47, 50 47, 53 55" fill="none" stroke="${pal.trim}" stroke-width="2.2" stroke-linecap="round"/>
                    </g>
                    <g class="pouch-seal">
                        <polygon points="48,50 58,60 48,70 38,60" fill="${pal.shade}" stroke="${pal.trim}" stroke-width="2"/>
                        <circle cx="48" cy="60" r="4.8" fill="${pal.gem}"/>
                    </g>
                </svg>
            </div>
        `
    }

    function getItemStatsRows(def) {
        const rows = []
        if (def.strength) rows.push({ label: "Strength", value: `+${format(def.strength)}` })
        if (def.vitality) rows.push({ label: "Vitality", value: `+${format(def.vitality)}` })
        if (def.dodge) rows.push({ label: "Dodge", value: `+${Math.round(def.dodge * 100)}%` })
        if (def.lifespan) rows.push({ label: "Lifespan", value: `+${def.lifespan} yr` })
        if (def.xpMultiplier) rows.push({ label: "XP Gain", value: `+${Math.round(def.xpMultiplier * 100)}%` })
        if (def.epiphany) rows.push({ label: "Epiphany", value: `+${Math.round(def.epiphany * 100)}%` })
        if (def.flatQiPerSec) rows.push({ label: "Passive Qi", value: `+${def.flatQiPerSec}/d` })
        if (def.flatQiPerSecPerAge) rows.push({ label: "Age Qi Scaling", value: `+${def.flatQiPerSecPerAge}/d per yr` })
        if (def.hpRegen) rows.push({ label: "HP Regen", value: `+${Number((def.hpRegen * 100).toFixed(2))}%/150d` })
        return rows
    }

    function buildFoundationStyleCard(item, opts = {}) {
        const rows = getItemStatsRows(item)
            .map(r => `<li><span class="enc-pop-label">${r.label}</span><span class="enc-pop-val">${r.value}</span></li>`)
            .join("")
        const tierName = item.tier || "Mythical"
        const tierCls = `tier-${tierName.toLowerCase().replace(/[^a-z]/g, "")}`
        const footerHtml = opts.footerHtml || ""
        return `
            <div class="enc-pop-head">
                <div class="enc-pop-icon">${getRelicIconSvg(item.name, item.tier)}</div>
                <div class="enc-pop-title-wrap">
                    <div class="enc-pop-title-row">
                        <h3 class="enc-pop-name">${item.name}</h3>
                        <span class="enc-pop-rarity ${tierCls}">${tierName}</span>
                    </div>
                    ${opts.subtitle ? `<span class="enc-pop-sub">${opts.subtitle}</span>` : ""}
                </div>
                ${opts.closable ? `<button type="button" class="enc-pop-close" aria-label="Close item details">&times;</button>` : ""}
            </div>
            ${item.description ? `<p class="enc-pop-desc">${item.description}</p>` : ""}
            ${rows ? `<ul class="enc-pop-stats">${rows}</ul>` : ""}
            ${footerHtml}
        `
    }

    function getMonkArtsList() {
        return typeof monkBattleArts !== "undefined" && Array.isArray(monkBattleArts) && monkBattleArts.length
            ? monkBattleArts
            : FALLBACK_MONK_ARTS
    }

    let activeEncounter = null
    let encounterTimers = []
    let idleLiveInterval = null
    let idleStepTick = 0
    let merchantStock = []
    let merchantPurchasedAny = false
    let openPouchIndex = -1
    let activePeekMode = DM_PEEK_MODES[0]
    let lastPeekModeIndex = -1
    let dmLastReactionIdx = -1
    let dmSwitchCount = 0
    let dmState = null
    let dmBattleTimer = null
    let dmBattleSpeed = 1
    let activeDmSubpanel = null
    let dmEyesMode = null
    let dmEyesAutoTimer = null
    let tricksterState = null
    let seniorState = null
    let seniorBattleTimer = null
    let seniorBattleSpeed = 1
    let activeSeniorSubpanel = null
    let lastTricksterRiddleIdx = -1
    const srPoseTimeouts = new Map()
    const dmPoseTimeouts = new Map()

    const preloadedSpriteUrls = new Set()
    const preloadedPools = new Set()

    function preloadSpriteUrls(urls) {
        if (!Array.isArray(urls)) return
        urls.forEach(src => {
            if (!src || preloadedSpriteUrls.has(src)) return
            preloadedSpriteUrls.add(src)
            const img = new Image()
            img.decoding = "async"
            img.src = src
            if (typeof img.decode === "function") img.decode().catch(() => {})
        })
    }

    function preloadSprites(spriteMap) {
        if (!spriteMap || typeof spriteMap !== "object") return
        preloadSpriteUrls(Object.values(spriteMap))
    }

    function setEncounterImgSrc(img, nextSrc) {
        if (!img || !nextSrc) return
        const current = img.getAttribute("src") || ""
        if (current === nextSrc && img.complete && img.naturalWidth > 0) {
            img.style.visibility = ""
            return
        }
        img.dataset.targetSrc = nextSrc
        img.style.visibility = "hidden"
        const reveal = () => {
            if (img.dataset.targetSrc !== nextSrc) return
            img.style.visibility = ""
        }
        img.onload = reveal
        img.onerror = reveal
        img.src = nextSrc
        if (img.complete && img.naturalWidth > 0) {
            reveal()
        } else if (typeof img.decode === "function") {
            img.decode().then(reveal).catch(reveal)
        }
    }

    function preloadEncounterPool(poolKey) {
        if (!poolKey || preloadedPools.has(poolKey)) return
        preloadedPools.add(poolKey)
        if (poolKey === "dark-merchant") {
            preloadSprites(DM_SPRITES)
        } else if (poolKey === "dark-merchant-battle") {
            preloadSprites(DM_BATTLE_SPRITES)
            preloadSpriteUrls([PLAYER_READY_SRC, PLAYER_STRIKE_SRC, PLAYER_KICK_SRC, PLAYER_MUDRA_SRC, "assets/images/ink_slash_fx.webp?v=2"])
        } else if (poolKey === "trickster") {
            preloadSprites(TR_SPRITES)
        } else if (poolKey === "senior") {
            preloadSpriteUrls([
                SR_SPRITES.challenge,
                SR_SPRITES.angry,
                SR_SPRITES.disappointed,
                SR_SPRITES.strike,
                SR_SPRITES.throw,
                SR_SPRITES.intent,
            ])
        } else if (poolKey === "senior-battle") {
            preloadSpriteUrls([
                SR_SPRITES.battleReady,
                SR_SPRITES.battleLunge,
                SR_SPRITES.battleCast,
                SR_SPRITES.battleGuard,
                SR_SPRITES.battleCrosswind,
                SR_SPRITES.battleHeavenArray,
                SR_SPRITES.battleSkySummon,
                SR_SPRITES.hurt,
                SR_SPRITES.dying,
                SR_SPRITES.defeat,
                PLAYER_READY_SRC,
                PLAYER_STRIKE_SRC,
                PLAYER_KICK_SRC,
                PLAYER_MUDRA_SRC,
                "assets/images/ink_slash_fx.webp?v=2",
            ])
        } else if (poolKey === "realm-events") {
            preloadSpriteUrls([DM_SPRITES.idle, TR_SPRITES.smirk, SR_SPRITES.challenge])
        } else if (poolKey === "boss-patriarch") {
            preloadSpriteUrls([
                typeof BOSS_READY_IMG !== "undefined" ? BOSS_READY_IMG : "assets/images/boss_patriarch_ready.webp?v=2",
                typeof BOSS_STRIKE_IMG !== "undefined" ? BOSS_STRIKE_IMG : "assets/images/boss_patriarch_strike.webp?v=2",
                typeof BOSS_CHAINS_IMG !== "undefined" ? BOSS_CHAINS_IMG : "assets/images/boss_patriarch_chains.webp?v=2",
                typeof BOSS_ULT_IMG !== "undefined" ? BOSS_ULT_IMG : "assets/images/boss_patriarch_ult.webp?v=2",
                typeof BOSS_BEAD_FLURRY_IMG !== "undefined" ? BOSS_BEAD_FLURRY_IMG : "assets/images/boss_patriarch_bead_flurry.webp?v=1",
                typeof BOSS_SIPHON_IMG !== "undefined" ? BOSS_SIPHON_IMG : "assets/images/boss_patriarch_siphon.webp?v=1",
                typeof BOSS_BRUSH_CLEAVE_IMG !== "undefined" ? BOSS_BRUSH_CLEAVE_IMG : "assets/images/boss_patriarch_brush_cleave.webp?v=1",
                typeof BOSS_SLEEVE_WAVE_IMG !== "undefined" ? BOSS_SLEEVE_WAVE_IMG : "assets/images/boss_patriarch_sleeve_wave.webp?v=1",
                typeof BOSS_IRON_STANCE_IMG !== "undefined" ? BOSS_IRON_STANCE_IMG : "assets/images/boss_patriarch_iron_stance.webp?v=1",
                typeof BOSS_STAMP_DROP_IMG !== "undefined" ? BOSS_STAMP_DROP_IMG : "assets/images/boss_patriarch_stamp_drop.webp?v=1",
                typeof BOSS_SOUL_GAZE_IMG !== "undefined" ? BOSS_SOUL_GAZE_IMG : "assets/images/boss_patriarch_soul_gaze.webp?v=1",
                PLAYER_READY_SRC,
                PLAYER_STRIKE_SRC,
                PLAYER_KICK_SRC,
                PLAYER_MUDRA_SRC,
                typeof MONK_SWORD_FINGER_IMG !== "undefined" ? MONK_SWORD_FINGER_IMG : null,
                typeof MONK_WHIRLWIND_IMG !== "undefined" ? MONK_WHIRLWIND_IMG : null,
                typeof MONK_SEVERANCE_IMG !== "undefined" ? MONK_SEVERANCE_IMG : null,
                typeof MONK_MOUNTAIN_PALM_IMG !== "undefined" ? MONK_MOUNTAIN_PALM_IMG : null,
                typeof MONK_LOTUS_MUDRA_IMG !== "undefined" ? MONK_LOTUS_MUDRA_IMG : null,
                typeof MONK_EARTH_SHAKER_IMG !== "undefined" ? MONK_EARTH_SHAKER_IMG : null,
                typeof MONK_CRIMSON_COUNTER_IMG !== "undefined" ? MONK_CRIMSON_COUNTER_IMG : null,
                typeof MONK_NEEDLE_VOLLEY_IMG !== "undefined" ? MONK_NEEDLE_VOLLEY_IMG : null,
                "assets/images/ink_slash_fx.webp?v=2",
            ])
        }
    }

    function clearEncounterTimers() {
        encounterTimers.forEach(id => clearTimeout(id))
        encounterTimers = []
        if (idleLiveInterval) {
            clearInterval(idleLiveInterval)
            idleLiveInterval = null
        }
        if (seniorBattleTimer) {
            clearTimeout(seniorBattleTimer)
            seniorBattleTimer = null
        }
        if (dmBattleTimer) {
            clearTimeout(dmBattleTimer)
            dmBattleTimer = null
        }
        if (dmEyesAutoTimer) {
            clearTimeout(dmEyesAutoTimer)
            dmEyesAutoTimer = null
        }
        srPoseTimeouts.forEach(id => clearTimeout(id))
        srPoseTimeouts.clear()
        dmPoseTimeouts.forEach(id => clearTimeout(id))
        dmPoseTimeouts.clear()
    }

    function startIdleReactivityLoop(type) {
        if (idleLiveInterval) {
            clearInterval(idleLiveInterval)
            idleLiveInterval = null
        }
        idleStepTick = 0
        const intervalMs = type === "dark-merchant" ? 4800 : 7000
        idleLiveInterval = setInterval(() => {
            if (activeEncounter !== type) return
            idleStepTick += 1
            if (type === "dark-merchant") {
                if (dmState?.phase === "battle" || dmEyesMode) return
                if (!document.getElementById("darkMerchantDialog")?.open) return
                const fig = document.getElementById("darkMerchantFigure")
                if (openPouchIndex >= 0) {
                    const bubble = document.getElementById("dmPeekBubble")
                    const actor = document.getElementById("darkMerchantPeekActor")
                    const pool = idleStepTick % 2 === 1 ? DM_STARE_WHISPERS : (activePeekMode?.lines || DM_IDLE_WHISPERS)
                    if (bubble) bubble.textContent = pool[idleStepTick % pool.length]
                    if (actor) pulseReactionClass(actor, idleStepTick % 2 === 1 ? "dm-peek-twitch" : "dm-peek-sway-bump")
                } else {
                    const shopVisible = !document.getElementById("darkMerchantShop")?.classList.contains("hidden")
                    const introEl = document.getElementById("darkMerchantIntroText")
                    if (shopVisible && introEl) {
                        const line = DM_IDLE_WHISPERS[(idleStepTick + Math.floor(idleStepTick / 2)) % DM_IDLE_WHISPERS.length]
                        introEl.textContent = line
                        if (fig) pulseReactionClass(fig, idleStepTick % 2 === 0 ? "dm-react-jitter" : "dm-react-tilt")
                        if (idleStepTick >= 4) setMerchantMood("scoff", line, "dm-react-shrug")
                    }
                }
            } else if (type === "trickster-cultivator" && tricksterState) {
                const s = tricksterState
                if (s.step === "question") {
                    const qNote = document.getElementById("trIdleBanner")
                    if (qNote) {
                        qNote.textContent = TR_IDLE_QUIPS[idleStepTick % TR_IDLE_QUIPS.length]
                        pulseReactionClass(qNote, "tr-idle-pop")
                    }
                }
            } else if (type === "senior-cultivator" && seniorState && seniorState.phase === "intro") {
                const prompt = document.getElementById("srChallengePrompt")
                if (prompt && seniorState.declineCount === 0) {
                    prompt.textContent = SR_IDLE_PROMPTS[idleStepTick % SR_IDLE_PROMPTS.length]
                }
            }
        }, intervalMs)
    }

    function scheduleEnc(ms, fn) {
        const id = setTimeout(() => {
            encounterTimers = encounterTimers.filter(t => t !== id)
            fn()
        }, ms)
        encounterTimers.push(id)
    }

    function pulseReactionClass(el, cls) {
        if (!el || !cls) return
        el.classList.remove(cls)
        void el.offsetWidth
        el.classList.add(cls)
    }

    let lastExtremeTickDay = null
    let lastReadoutFloorDay = -1

    function isCurrentEncounterActive() {
        if (activeEncounter) return true
        if (typeof introScrollActive !== "undefined" && introScrollActive) return true
        const blockingIds = [
            "darkMerchantDialog",
            "tricksterDialog",
            "seniorDialog",
            "bossBattleDialog",
            "gameCompleteDialog",
            "ascensionDialog",
        ]
        return blockingIds.some(id => Boolean(document.getElementById(id)?.open))
    }

    function isTutorialBlocking() {
        if (typeof window.isTutorialBlockingEncounters === "function" && window.isTutorialBlockingEncounters()) return true
        if (typeof window.isTutorialRunning === "function" && window.isTutorialRunning()) return true
        const askEl = document.getElementById("tutorialAskOverlay")
        if (askEl && !askEl.classList.contains("hidden")) return true
        const tutEl = document.getElementById("tutorialOverlay")
        if (tutEl && !tutEl.classList.contains("hidden")) return true
        return false
    }

    function isAnyMajorDialogOpen() {
        if (isCurrentEncounterActive() || isTutorialBlocking()) return true
        if (document.getElementById("chronicleScrollOverlay")?.classList.contains("is-open")) return true
        const openDialog = document.querySelector("dialog[open]")
        return Boolean(openDialog)
    }

    function ensureCooldownState() {
        if (typeof gameData === "undefined") return
        if (!Number.isFinite(gameData.extremeGapDaysRemaining) || gameData.extremeGapDaysRemaining < 0) {
            gameData.extremeGapDaysRemaining = 0
        } else if (gameData.extremeGapDaysRemaining > EVENT_GAP_DAYS) {
            gameData.extremeGapDaysRemaining = EVENT_GAP_DAYS
        }
        if (!gameData.extremeEventCooldowns || typeof gameData.extremeEventCooldowns !== "object") {
            gameData.extremeEventCooldowns = {}
        }
        for (const t of EXTREME_TYPES) {
            const val = gameData.extremeEventCooldowns[t]
            if (!Number.isFinite(val) || val < 0) gameData.extremeEventCooldowns[t] = 0
            else if (val > PER_TYPE_GAP_DAYS) gameData.extremeEventCooldowns[t] = PER_TYPE_GAP_DAYS
        }
    }

    function startExtremeCooldowns(type) {
        ensureCooldownState()
        gameData.extremeGapDaysRemaining = Math.max(gameData.extremeGapDaysRemaining || 0, EVENT_GAP_DAYS)
        if (EXTREME_TYPES.includes(type)) {
            gameData.extremeEventCooldowns[type] = Math.max(
                gameData.extremeEventCooldowns[type] || 0,
                PER_TYPE_GAP_DAYS
            )
        }
        updateExtremeScheduleReadout()
    }

    function formatGapDuration(days) {
        const whole = Math.max(0, Math.ceil(days))
        const yrs = Math.floor(whole / 365)
        const remDays = whole % 365
        if (yrs > 0 && remDays > 0) return `${yrs}y ${remDays}d`
        if (yrs > 0) return `${yrs}y`
        return `${remDays}d`
    }

    function formatEventTypeLabel(type) {
        if (type === "dark-merchant") return "Dark Merchant"
        if (type === "trickster-cultivator") return "Trickster"
        if (type === "senior-cultivator") return "Senior Duel"
        return type
    }

    function ensureCurrentWindowSchedule() {
        ensureCooldownState()
        const startDay = START_AGE * 365
        if (gameData.days < startDay) return
        const winIdx = Math.floor((gameData.days - startDay) / WINDOW_DAYS)
        if (gameData.extremeEventWindow === winIdx && Array.isArray(gameData.extremeEventQueue) && gameData.extremeEventQueue.length > 0) {
            return
        }
        const winStartDay = startDay + winIdx * WINDOW_DAYS
        const gapOffset = Math.ceil(gameData.extremeGapDaysRemaining || 0)
        const minDay = Math.max(winStartDay, Math.floor(gameData.days) + Math.max(30, gapOffset))
        const winEndDay = winStartDay + WINDOW_DAYS - 1
        if (minDay >= winEndDay) {
            gameData.extremeEventWindow = winIdx
            gameData.extremeEventQueue = []
            updateExtremeScheduleReadout()
            return
        }

        const picks = []
        const totalSpan = winEndDay - minDay
        if (totalSpan >= EVENT_GAP_DAYS + 180) {
            // Roll Event 1 early enough to guarantee at least EVENT_GAP_YEARS between Event 1 and Event 2
            const firstMax = winEndDay - EVENT_GAP_DAYS
            const firstDay = minDay + Math.floor(Math.random() * Math.max(1, firstMax - minDay + 1))
            const secondMin = firstDay + EVENT_GAP_DAYS
            const secondDay = secondMin + Math.floor(Math.random() * Math.max(1, winEndDay - secondMin + 1))
            picks.push(firstDay, secondDay)
        } else if (totalSpan >= EVENT_GAP_DAYS) {
            const firstDay = minDay
            const secondDay = minDay + EVENT_GAP_DAYS + Math.floor(Math.random() * Math.max(1, winEndDay - (minDay + EVENT_GAP_DAYS) + 1))
            picks.push(firstDay, secondDay)
        } else {
            // Too close to end of window for two full 5-year gapped events; schedule only 1 remaining event
            const singleDay = minDay + Math.floor(Math.random() * Math.max(1, totalSpan + 1))
            picks.push(singleDay)
        }
        picks.sort((a, b) => a - b)
        gameData.extremeEventWindow = winIdx
        gameData.extremeEventQueue = picks.map(day => ({ day, fired: false }))
        updateExtremeScheduleReadout()
    }

    function updateExtremeScheduleReadout() {
        const el = document.getElementById("extremeEventNextReadout")
        if (!el || typeof gameData === "undefined") return
        ensureCooldownState()
        const pausedByEvent = isCurrentEncounterActive()
        const gapDays = gameData.extremeGapDaysRemaining || 0
        const gapNote = gapDays > 0
            ? ` Gap cooldown: ${formatGapDuration(gapDays)}${pausedByEvent ? " (PAUSED during event)" : ""}.`
            : (pausedByEvent ? " Gap timer paused during active event." : "")

        const onTypeCd = EXTREME_TYPES
            .filter(t => (gameData.extremeEventCooldowns[t] || 0) > 0)
            .map(t => `${formatEventTypeLabel(t)}: ${formatGapDuration(gameData.extremeEventCooldowns[t])}`)
        const typeNote = onTypeCd.length ? ` Event cooldowns [${onTypeCd.join(", ")}].` : ""

        if (!Array.isArray(gameData.extremeEventQueue)) {
            el.textContent = `Starts randomly between age 15 and 25 (2 per 10 years, ${EVENT_GAP_YEARS}y min gap).${gapNote}${typeNote}`
            return
        }
        const upcoming = gameData.extremeEventQueue.find(e => !e.fired)
        if (upcoming) {
            const effectiveDay = Math.max(upcoming.day, gameData.days + gapDays)
            const yr = Math.floor(effectiveDay / 365)
            const day = Math.floor(effectiveDay - yr * 365)
            el.textContent = `Next encounter window: ~Age ${yr}, Day ${day} (2 per 10 yrs, ${EVENT_GAP_YEARS}y gap).${gapNote}${typeNote}`
        } else {
            const startDay = START_AGE * 365
            const nextWin = Math.max(0, gameData.extremeEventWindow) + 1
            const nextAge = START_AGE + nextWin * WINDOW_YEARS
            if (gameData.days < startDay) {
                el.textContent = `First 10-year window opens at Age 15 (${EVENT_GAP_YEARS}y gap between events).`
            } else {
                el.textContent = `Window complete. Next random encounters in Ages ${nextAge} to ${nextAge + WINDOW_YEARS - 1}.${gapNote}${typeNote}`
            }
        }
    }

    function pickEligibleEventType() {
        ensureCooldownState()
        const ready = EXTREME_TYPES.filter(t => (gameData.extremeEventCooldowns[t] || 0) <= 0)
        if (ready.length > 0) {
            return ready[Math.floor(Math.random() * ready.length)]
        }
        // Fallback: choose the type with the smallest remaining cooldown
        return [...EXTREME_TYPES].sort(
            (a, b) => (gameData.extremeEventCooldowns[a] || 0) - (gameData.extremeEventCooldowns[b] || 0)
        )[0]
    }

    function advanceExtremeEvents(deltaDays) {
        if (typeof gameData === "undefined" || gameData.paused) return
        if (document.getElementById("chronicleScrollOverlay")?.classList.contains("is-open")) return
        if (!isAlive()) return
        ensureCooldownState()

        let stepDays = 0
        if (Number.isFinite(deltaDays) && deltaDays >= 0) {
            stepDays = deltaDays
        } else if (lastExtremeTickDay !== null && Number.isFinite(gameData.days)) {
            stepDays = Math.max(0, gameData.days - lastExtremeTickDay)
        }
        lastExtremeTickDay = gameData.days

        // Pause all gap cooldown counting while an event/encounter dialog or tutorial is currently open
        if (isCurrentEncounterActive() || isTutorialBlocking()) {
            const floorDay = Math.floor(gameData.days)
            if (floorDay !== lastReadoutFloorDay) {
                lastReadoutFloorDay = floorDay
                updateExtremeScheduleReadout()
            }
            return
        }

        if (stepDays > 0) {
            if (gameData.extremeGapDaysRemaining > 0) {
                gameData.extremeGapDaysRemaining = Math.max(0, gameData.extremeGapDaysRemaining - stepDays)
            }
            for (const t of EXTREME_TYPES) {
                if ((gameData.extremeEventCooldowns[t] || 0) > 0) {
                    gameData.extremeEventCooldowns[t] = Math.max(0, gameData.extremeEventCooldowns[t] - stepDays)
                }
            }
        }

        const floorDay = Math.floor(gameData.days)
        if (floorDay !== lastReadoutFloorDay) {
            lastReadoutFloorDay = floorDay
            updateExtremeScheduleReadout()
        }

        if (gameData.days < START_AGE * 365) return
        ensureCurrentWindowSchedule()
        if (isAnyMajorDialogOpen()) return
        if ((gameData.extremeGapDaysRemaining || 0) > 0) return

        const nextEntry = gameData.extremeEventQueue.find(e => !e.fired && gameData.days >= e.day)
        if (!nextEntry) {
            // Predictive JIT preload: when an upcoming event is within 180 in-game days, warm its entry pool
            const upcoming = gameData.extremeEventQueue.find(e => !e.fired && (e.day - gameData.days) <= 180)
            if (upcoming && (gameData.extremeGapDaysRemaining || 0) <= 180) {
                preloadEncounterPool("realm-events")
                const likely = pickEligibleEventType()
                if (likely === "dark-merchant") preloadEncounterPool("dark-merchant")
                else if (likely === "trickster-cultivator") preloadEncounterPool("trickster")
                else if (likely === "senior-cultivator") preloadEncounterPool("senior")
            }
            return
        }
        if (typeof window.MAIN_QUEST?.isSiegeOrCaravanActive === "function" && window.MAIN_QUEST.isSiegeOrCaravanActive()) {
            const delayDays = 365
            nextEntry.day = Math.max(nextEntry.day, Math.floor(gameData.days)) + delayDays
            gameData.extremeGapDaysRemaining = Math.max(gameData.extremeGapDaysRemaining || 0, delayDays)
            updateExtremeScheduleReadout()
            return
        }
        nextEntry.fired = true
        const pickedType = pickEligibleEventType()
        triggerExtremeEvent(pickedType)
    }

    function triggerExtremeEvent(type) {
        if (isTutorialBlocking()) return
        if (typeof window.MAIN_QUEST?.isSiegeOrCaravanActive === "function" && window.MAIN_QUEST.isSiegeOrCaravanActive()) return
        if (typeof window.unlockAmbientMusic === "function") window.unlockAmbientMusic()
        clearEncounterTimers()
        const rewardBanner = document.getElementById("rewardEventBanner")
        if (rewardBanner) {
            rewardBanner.classList.remove("visible")
            rewardBanner.setAttribute("aria-hidden", "true")
        }
        if (typeof window.closeMajorEvent === "function") {
            window.closeMajorEvent(true)
        } else {
            const majorDialog = document.getElementById("majorEventDialog")
            if (majorDialog?.open) majorDialog.close()
        }
        startExtremeCooldowns(type)
        if (typeof gameData !== "undefined") {
            gameData.pendingExtremeEncounter = type
            if (typeof saveGameData === "function") saveGameData()
        }
        if (type === "dark-merchant") openDarkMerchant()
        else if (type === "trickster-cultivator") openTricksterCultivator()
        else if (type === "senior-cultivator") openSeniorCultivator()
    }

    function resumePendingEncounter() {
        if (typeof gameData === "undefined" || !gameData.pendingExtremeEncounter) return
        if (isCurrentEncounterActive() || isTutorialBlocking()) return
        const type = gameData.pendingExtremeEncounter
        if (type === "dark-merchant") openDarkMerchant()
        else if (type === "trickster-cultivator") openTricksterCultivator()
        else if (type === "senior-cultivator") openSeniorCultivator()
        else gameData.pendingExtremeEncounter = null
    }

    // ---- Shared Realm / Stage Helpers ----
    function totalStagesFromState() {
        return Math.max(0, (gameData.realmIndex || 0) * 12 + ((gameData.stage || 1) - 1))
    }

    function applyTotalStages(totalStages) {
        const maxTotal = (cultivationRealms.length - 1) * 12 + 11
        const clamped = Math.max(0, Math.min(maxTotal, Math.floor(totalStages)))
        gameData.realmIndex = Math.floor(clamped / 12)
        gameData.stage = (clamped % 12) + 1
        gameData.qi = 0
        if (typeof renderHunting === "function") renderHunting()
        if (typeof updateUI === "function") updateUI()
    }

    function adjustStages(delta) {
        const beforeRealm = cultivationRealms[gameData.realmIndex]?.name || "Realm"
        const beforeStage = gameData.stage
        applyTotalStages(totalStagesFromState() + delta)
        const afterRealm = cultivationRealms[gameData.realmIndex]?.name || "Realm"
        const afterStage = gameData.stage
        return { beforeRealm, beforeStage, afterRealm, afterStage }
    }

    function declineRealmByOne() {
        const beforeRealm = cultivationRealms[gameData.realmIndex]?.name || "Qi Gathering"
        const beforeStage = gameData.stage
        if (gameData.realmIndex > 0) {
            gameData.realmIndex -= 1
            gameData.stage = 1
        } else {
            gameData.stage = 1
        }
        gameData.qi = 0
        const afterRealm = cultivationRealms[gameData.realmIndex]?.name || "Qi Gathering"
        if (typeof renderHunting === "function") renderHunting()
        if (typeof updateUI === "function") updateUI()
        return { beforeRealm, beforeStage, afterRealm, afterStage: gameData.stage }
    }

    // =========================================================================
    // 1. DARK MERCHANT (Living Shadow Sumi-e + Right Calligraphy + Openable Bags)
    // =========================================================================
    function setMerchantMood(mood, whisperText, animClass) {
        const img = document.getElementById("darkMerchantImg")
        const fig = document.getElementById("darkMerchantFigure")
        const introEl = document.getElementById("darkMerchantIntroText")
        const nextSrc = DM_SPRITES[mood] || DM_SPRITES.idle
        if (img && img.getAttribute("src") !== nextSrc) {
            img.src = nextSrc
        }
        if (fig) {
            pulseReactionClass(fig, animClass || "dm-react-pulse")
        }
        if (whisperText && introEl) {
            introEl.textContent = whisperText
        }
    }

    function getMerchantPrices(item) {
        return {
            ss: Math.max(0, Math.floor(item?.shadowPrice || 5000)),
            dq: Math.max(0, Math.floor(item?.demonicPrice || 1)),
        }
    }

    function getMerchantSurcharge(item) {
        const { ss, dq } = getMerchantPrices(item)
        const name = String(item?.name || "")
        let hash = 0
        for (let i = 0; i < name.length; i += 1) {
            hash = ((hash * 31) + name.charCodeAt(i)) >>> 0
        }
        const multChoices = [2, 2.5, 3]
        const mult = multChoices[hash % multChoices.length]
        return {
            mult,
            ssOnly: Math.round(ss * mult),
            normalSs: ss,
            dq,
        }
    }

    function closeDmSurchargeConfirm() {
        const el = document.getElementById("dmSurchargeConfirm")
        if (el) {
            el.classList.add("hidden")
            el.innerHTML = ""
        }
    }

    function getDarkMerchantDeclines() {
        if (typeof gameData === "undefined") return 0
        if (!Number.isInteger(gameData.darkMerchantDeclineCount) || gameData.darkMerchantDeclineCount < 0) {
            gameData.darkMerchantDeclineCount = 0
        }
        return Math.min(DM_MAX_DECLINES, gameData.darkMerchantDeclineCount)
    }

    function updateDarkMerchantHud() {
        const balanceEl = document.getElementById("darkMerchantBalance")
        const dqEl = document.getElementById("darkMerchantDqBalance")
        const decTextEl = document.getElementById("darkMerchantDeclineText")
        const decFillEl = document.getElementById("darkMerchantDeclineFill")
        const declines = getDarkMerchantDeclines()
        if (balanceEl) balanceEl.textContent = format(gameData.coins)
        if (dqEl) dqEl.textContent = format(gameData.evil || 0)
        if (decTextEl) decTextEl.textContent = `${declines} / ${DM_MAX_DECLINES}`
        if (decFillEl) {
            decFillEl.style.width = `${Math.max(0, Math.min(100, (declines / DM_MAX_DECLINES) * 100))}%`
            decFillEl.classList.toggle("is-danger", declines >= 5)
        }
    }

    function openDarkMerchant() {
        if (isTutorialBlocking()) return
        const dialog = document.getElementById("darkMerchantDialog")
        if (!dialog) return
        activeEncounter = "dark-merchant"
        openPouchIndex = -1
        merchantPurchasedAny = false
        dmSwitchCount = 0
        dmEyesMode = null
        dmState = { phase: "shop" }
        preloadEncounterPool("dark-merchant")
        if ((gameData.darkMerchantDeclines || 0) >= 4) {
            preloadEncounterPool("dark-merchant-battle")
        }

        const ownedNames = new Set((gameData.inventory || []).map(inv => inv?.forged?.baseName || inv?.name).filter(Boolean))
        const picked = []
        if (typeof window.rollRandomRelic === "function") {
            const lowTiers = ["Common", "Uncommon", "Rare"]
            const highTiers = ["Epic", "Legendary", "Mythical"]
            for (let i = 0; i < 2; i++) {
                const it = window.rollRandomRelic({ source: "dark-merchant", tiers: lowTiers, excludeNames: ownedNames, staticChance: 0.05 })
                if (it) { ownedNames.add(it.name); picked.push(it) }
            }
            for (let i = 0; i < 2; i++) {
                const it = window.rollRandomRelic({ source: "dark-merchant", tiers: highTiers, excludeNames: ownedNames, staticChance: 0.05 })
                if (it) { ownedNames.add(it.name); picked.push(it) }
            }
        } else {
            const allMerchantItems = huntItemData.filter(item => item.eventSource === "dark-merchant")
            const unowned = allMerchantItems.filter(item => !ownedNames.has(item.name))
            const ownedPool = allMerchantItems.filter(item => ownedNames.has(item.name))
            const lowMid = unowned.filter(i => ["Common", "Uncommon", "Rare"].includes(i.tier)).sort(() => Math.random() - 0.5)
            const high = unowned.filter(i => ["Epic", "Legendary", "Mythical"].includes(i.tier)).sort(() => Math.random() - 0.5)
            picked.push(...lowMid.slice(0, 2), ...high.slice(0, 2))
            const remaining = [...unowned, ...ownedPool]
                .filter(item => !picked.includes(item))
                .sort(() => Math.random() - 0.5)
            while (picked.length < 4 && remaining.length > 0) picked.push(remaining.shift())
        }
        merchantStock = picked.slice(0, 4).sort(() => Math.random() - 0.5)

        const stageEl = document.getElementById("darkMerchantStage")
        const eyesEl = document.getElementById("dmEyesOverlay")
        const battleEl = document.getElementById("darkMerchantBattleShell")
        const outcomeEl = document.getElementById("dmDuelOutcome")
        const shopEl = document.getElementById("darkMerchantShop")
        const arcEl = document.getElementById("darkMerchantBag")
        const popEl = document.getElementById("darkMerchantPopover")
        const introEl = document.getElementById("darkMerchantIntroText")
        const img = document.getElementById("darkMerchantImg")

        if (eyesEl) { eyesEl.classList.add("hidden"); eyesEl.classList.remove("is-crimson", "is-duel-ready") }
        if (battleEl) battleEl.classList.add("hidden")
        if (outcomeEl) { outcomeEl.classList.add("hidden"); outcomeEl.innerHTML = "" }
        if (stageEl) {
            stageEl.className = "enc-scene dm-scene phase-enter"
            stageEl.classList.remove("hidden")
        }
        if (arcEl) arcEl.classList.remove("is-ready")
        if (shopEl) shopEl.classList.add("hidden")
        if (popEl) {
            popEl.className = "enc-item-popover dm-peek-popover hidden"
            popEl.innerHTML = ""
        }
        if (img) setEncounterImgSrc(img, DM_SPRITES.idle)
        const dCount = getDarkMerchantDeclines()
        if (introEl) {
            introEl.textContent = dCount >= 5
                ? `"${dCount} declines on my ledger... keep pushing and we settle this in blood."`
                : "Cold ink smoke gathers before your eyes..."
        }

        renderDarkMerchantStock()
        if (!dialog.open) dialog.showModal()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("dark-merchant")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-enter")

        scheduleEnc(680, () => {
            if (activeEncounter !== "dark-merchant" || dmEyesMode || dmState?.phase === "battle") return
            if (stageEl) stageEl.classList.add("phase-awake")
            if (arcEl) arcEl.classList.add("is-ready")
            if (shopEl) {
                shopEl.classList.remove("hidden")
                shopEl.classList.add("enc-reveal-up")
            }
            if (introEl && openPouchIndex < 0) {
                introEl.textContent = dCount >= 18
                    ? `"Back again with empty hands? (${dCount}/${DM_MAX_DECLINES} declines)"`
                    : "\"Four shadow pouches await. Bring Spirit Stones and Demonic Qi.\""
            }
            startIdleReactivityLoop("dark-merchant")
        })
    }

    function pickNextPeekMode() {
        let nextIdx = Math.floor(Math.random() * DM_PEEK_MODES.length)
        if (DM_PEEK_MODES.length > 1 && nextIdx === lastPeekModeIndex) {
            nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (DM_PEEK_MODES.length - 1))) % DM_PEEK_MODES.length
        }
        lastPeekModeIndex = nextIdx
        return DM_PEEK_MODES[nextIdx]
    }

    function pickBagClickReaction(item) {
        if (dmSwitchCount > 0 && dmSwitchCount % 3 === 0) {
            return {
                mood: "scoff",
                anim: "dm-react-shrug",
                line: "\"Opened three bags already... testing my patience or my knots?\"",
            }
        }
        if (item?.tier && Math.random() < 0.4 && DM_TIER_REACTIONS[item.tier]) {
            return {
                mood: "open",
                anim: item.tier === "Mythical" || item.tier === "Legendary" ? "dm-react-snap" : "dm-react-tilt",
                line: DM_TIER_REACTIONS[item.tier],
            }
        }
        let nextIdx = Math.floor(Math.random() * DM_POUCH_CLICK_REACTIONS.length)
        if (nextIdx === dmLastReactionIdx && DM_POUCH_CLICK_REACTIONS.length > 1) {
            nextIdx = (nextIdx + 1) % DM_POUCH_CLICK_REACTIONS.length
        }
        dmLastReactionIdx = nextIdx
        return DM_POUCH_CLICK_REACTIONS[nextIdx]
    }

    function selectDarkMerchantPouch(idx) {
        if (activeEncounter !== "dark-merchant" || dmEyesMode || dmState?.phase === "battle") return
        const opening = openPouchIndex !== idx
        openPouchIndex = opening ? idx : -1
        idleStepTick = 0
        if (opening) {
            dmSwitchCount += 1
            activePeekMode = pickNextPeekMode()
            const item = merchantStock[idx]
            const rx = pickBagClickReaction(item)
            setMerchantMood(rx.mood, rx.line, rx.anim)
            if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-pouch-open", { index: idx })
        } else {
            const closeLines = [
                "\"Returning the seal already? Everything here demands a price.\"",
                "\"Tied it back up? Careful, knots remember greedy fingers.\"",
                "\"Cold feet, little cultivator?\"",
            ]
            setMerchantMood("scoff", closeLines[Math.floor(Math.random() * closeLines.length)], "dm-react-scoff")
            if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-pouch-close")
        }
        updatePouchOpenStates()
    }

    function updatePouchOpenStates() {
        const listEl = document.getElementById("darkMerchantGrid")
        const popEl = document.getElementById("darkMerchantPopover")
        const stageEl = document.getElementById("darkMerchantStage")
        if (!listEl) return

        listEl.querySelectorAll(".dm-pouch-slot").forEach(slot => {
            const idx = Number(slot.dataset.idx)
            const isOpen = idx === openPouchIndex
            slot.classList.toggle("is-open", isOpen)
            const trigger = slot.querySelector(".dm-pouch-trigger")
            if (trigger) trigger.setAttribute("aria-expanded", String(isOpen))
        })

        if (stageEl) {
            stageEl.classList.toggle("dm-is-peeking", openPouchIndex >= 0)
        }

        if (!popEl) return
        if (openPouchIndex < 0 || !merchantStock[openPouchIndex]) {
            popEl.className = "enc-item-popover dm-peek-popover hidden"
            popEl.innerHTML = ""
            return
        }

        const item = merchantStock[openPouchIndex]
        const owned = gameData.inventory.some(inv => inv.name === item.name)
        const { ss, dq } = getMerchantPrices(item)
        const hasSs = gameData.coins >= ss
        const hasDq = (gameData.evil || 0) >= dq
        const surcharge = getMerchantSurcharge(item)
        const canSurcharge = !hasDq && gameData.coins >= surcharge.ssOnly
        const mode = activePeekMode || DM_PEEK_MODES[0]
        const peekText = owned
            ? "\"You already wear that shadow... putting it back?\""
            : (hasSs && hasDq
                ? mode.lines[Math.floor(Math.random() * mode.lines.length)]
                : (!hasDq
                    ? (canSurcharge
                        ? `\"No Demonic Qi? Pay ${surcharge.mult}x Spirit Stones instead!\"`
                        : `\"No Demonic Qi? Then bring ${format(surcharge.ssOnly)} Spirit Stones!\"`)
                    : "\"Enough Demonic Qi, empty coin purse!\""))

        // No Buy button inside the item panel; cost readout only (Buy button sits outside below the bag)
        const footerHtml = `
            <div class="enc-pop-foot enc-pop-foot-costonly">
                <span class="enc-pop-price ${hasSs ? "" : "is-short"}">${format(ss)} SS</span>
                <span class="enc-pop-price enc-pop-dq ${hasDq ? "" : "is-short"}">${format(dq)} ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"}</span>
                ${owned ? `<span class="enc-pop-owned-tag">Owned</span>` : (!hasDq ? `<span class="enc-pop-hint is-surcharge">No ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"}: ${format(surcharge.ssOnly)} SS (${surcharge.mult}x)</span>` : `<span class="enc-pop-hint">Buy below bag</span>`)}
            </div>
        `
        const cardInner = buildFoundationStyleCard(item, {
            closable: true,
            subtitle: `Black Market · ${item.tier || "Rare"}`,
            footerHtml,
        })
        popEl.innerHTML = `
            <div id="darkMerchantPeekActor" class="dm-peek-actor ${mode.cls}" aria-hidden="true">
                <img src="${DM_SPRITES.peek}" alt="" class="dm-peek-img" draggable="false">
            </div>
            <div class="dm-peek-bubble ${mode.cls}" id="dmPeekBubble">${peekText}</div>
            <div class="dm-popover-scroll">${cardInner}</div>
        `
        popEl.style.setProperty("--pop-anchor-idx", String(openPouchIndex))
        popEl.dataset.idx = String(openPouchIndex)
        popEl.className = `enc-item-popover dm-peek-popover ${mode.cls}`
        requestAnimationFrame(() => {
            if (openPouchIndex >= 0) popEl.classList.add("enc-pop-in")
        })

        popEl.querySelector(".enc-pop-close")?.addEventListener("click", ev => {
            ev.stopPropagation()
            openPouchIndex = -1
            setMerchantMood("scoff", "\"Closing the bag so soon?\"", "dm-react-scoff")
            updatePouchOpenStates()
        })
    }

    function renderDarkMerchantStock() {
        const listEl = document.getElementById("darkMerchantGrid")
        updateDarkMerchantHud()
        if (!listEl) return
        listEl.innerHTML = ""

        merchantStock.forEach((item, idx) => {
            const owned = gameData.inventory.some(inv => inv.name === item.name)
            const { ss, dq } = getMerchantPrices(item)
            const hasDq = (gameData.evil || 0) >= dq
            const surcharge = getMerchantSurcharge(item)
            const canAfford = hasDq
                ? gameData.coins >= ss
                : gameData.coins >= surcharge.ssOnly
            const tierSlug = (item.tier || "mythical").toLowerCase().replace(/[^a-z]/g, "")
            const slot = document.createElement("div")
            slot.className = `dm-pouch-slot tier-${tierSlug}${owned ? " is-owned" : ""}${idx === openPouchIndex ? " is-open" : ""}${!owned && !canAfford ? " is-pricey" : ""}`
            slot.dataset.idx = String(idx)
            slot.style.setProperty("--bob-delay", `${(idx * -0.75).toFixed(2)}s`)
            slot.style.setProperty("--slot-idx", String(idx))

            slot.innerHTML = `
                <button type="button" class="dm-pouch-trigger" aria-expanded="${idx === openPouchIndex}" aria-label="Inspect pouch ${idx + 1}: ${item.tier}">
                    ${buildPouchSvg(item, idx)}
                </button>
                <button type="button" class="dm-buy-chip${owned ? " is-owned" : ""}${!owned && !hasDq ? " is-surcharge" : ""}" ${owned ? "disabled" : ""}>
                    ${owned ? "Owned" : `<span class="dm-chip-top">Buy</span><span class="dm-chip-cost">${format(ss)} SS &middot; ${format(dq)} ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"}</span>`}
                </button>
            `

            const trigger = slot.querySelector(".dm-pouch-trigger")
            trigger?.addEventListener("click", ev => {
                ev.stopPropagation()
                selectDarkMerchantPouch(idx)
            })
            trigger?.addEventListener("mouseenter", () => {
                if (activeEncounter !== "dark-merchant" || openPouchIndex >= 0 || dmEyesMode || dmState?.phase === "battle") return
                setMerchantMood("open", `\"Touch the seal to inspect that ${item.tier} pouch...\"`, "dm-react-lean")
            })
            const buyBtn = slot.querySelector(".dm-buy-chip")
            if (buyBtn && !owned) {
                buyBtn.addEventListener("click", ev => {
                    ev.stopPropagation()
                    buyDarkMerchantItem(item.name)
                })
            }
            listEl.appendChild(slot)
        })
        updatePouchOpenStates()
    }

    function completeDarkMerchantPurchase(item, paySs, payDq, surchargeMult = null) {
        gameData.coins = Math.max(0, gameData.coins - paySs)
        if (payDq > 0) gameData.evil = Math.max(0, (gameData.evil || 0) - payDq)
        merchantPurchasedAny = true
        closeDmSurchargeConfirm()
        addInventoryItem(item, false)
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-buy")
        if (surchargeMult) {
            addStoryEntry(`Purchased ${item.name} (${item.tier}) from the Dark Merchant without Demonic Qi for ${format(paySs)} Spirit Stones (${surchargeMult}x surcharge).`, "event")
            setMerchantMood("pleased", `\"${surchargeMult}x Spirit Stones and no Demonic Qi... fine by me!\"`, "dm-react-pleased")
        } else {
            addStoryEntry(`Purchased ${item.name} (${item.tier}) from the Dark Merchant for ${format(paySs)} Spirit Stones & ${format(payDq)} Demonic Qi.`, "event")
            setMerchantMood("pleased", `\"Heheh... the ${item.name} leaves a cold shadow behind.\"`, "dm-react-pleased")
        }
        showToast(`Acquired ${item.name}! Check Inventory to equip it.`)
        renderInventory()
        openPouchIndex = -1
        renderDarkMerchantStock()
        updateUI()
        saveGameData()
    }

    function showDmSurchargeConfirm(item, surcharge) {
        const overlay = document.getElementById("dmSurchargeConfirm")
        if (!overlay) return
        const canPay = gameData.coins >= surcharge.ssOnly
        overlay.innerHTML = `
            <div class="dm-surcharge-card">
                <p class="dm-surcharge-eyebrow">No ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"} Warning</p>
                <h4 class="dm-surcharge-title">${item.name}</h4>
                <p class="dm-surcharge-copy">
                    You do not have enough ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"} (need <strong>${format(surcharge.dq)} ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"}</strong>).
                    You can still buy it for <strong>${surcharge.mult}x</strong> the Spirit Stone price instead.
                </p>
                <div class="dm-surcharge-compare">
                    <div class="dm-surcharge-col">
                        <span>Normal Price</span>
                        <strong>${format(surcharge.normalSs)} SS + ${format(surcharge.dq)} ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"}</strong>
                    </div>
                    <div class="dm-surcharge-col is-alt">
                        <span>Without ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"} (${surcharge.mult}x)</span>
                        <strong>${format(surcharge.ssOnly)} SS</strong>
                    </div>
                </div>
                <p class="dm-surcharge-bal">Your Spirit Stones: <strong class="${canPay ? "" : "is-short"}">${format(gameData.coins)} SS</strong></p>
                <div class="dm-surcharge-actions">
                    <button type="button" class="enc-btn enc-btn-shadow" id="dmSurchargeCancelBtn">Cancel</button>
                    <button type="button" class="enc-btn enc-btn-gold" id="dmSurchargePayBtn" ${canPay ? "" : "disabled"}>
                        ${canPay ? `Pay ${format(surcharge.ssOnly)} SS` : "Need More SS"}
                    </button>
                </div>
            </div>
        `
        overlay.classList.remove("hidden")
        overlay.querySelector("#dmSurchargeCancelBtn")?.addEventListener("click", ev => {
            ev.stopPropagation()
            closeDmSurchargeConfirm()
        })
        overlay.querySelector("#dmSurchargePayBtn")?.addEventListener("click", ev => {
            ev.stopPropagation()
            if (gameData.coins >= surcharge.ssOnly) {
                completeDarkMerchantPurchase(item, surcharge.ssOnly, 0, surcharge.mult)
            }
        })
    }

    function buyDarkMerchantItem(itemName) {
        if (dmEyesMode || dmState?.phase === "battle") return
        const item = merchantStock.find(i => i.name === itemName)
        if (!item) return
        const { ss, dq } = getMerchantPrices(item)
        if (gameData.inventory.some(inv => inv.name === item.name)) return
        const hasSs = gameData.coins >= ss
        const hasDq = (gameData.evil || 0) >= dq

        if (!hasDq) {
            const surcharge = getMerchantSurcharge(item)
            const actor = document.getElementById("darkMerchantPeekActor")
            const bubble = document.getElementById("dmPeekBubble")
            if (actor) pulseReactionClass(actor, "dm-peek-twitch")
            if (bubble) bubble.textContent = `\"No Demonic Qi? It costs ${surcharge.mult}x Spirit Stones!\"`
            setMerchantMood("scoff", `\"Short on Demonic Qi! Pay ${surcharge.mult}x (${format(surcharge.ssOnly)} SS) to bypass it.\"`, "dm-react-scoff")
            if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-surcharge-warn")
            showDmSurchargeConfirm(item, surcharge)
            return
        }

        if (!hasSs) {
            const actor = document.getElementById("darkMerchantPeekActor")
            const bubble = document.getElementById("dmPeekBubble")
            if (actor) pulseReactionClass(actor, "dm-peek-twitch")
            if (bubble) bubble.textContent = "\"Empty pockets?! Put that back before I bite!\""
            setMerchantMood("scoff", `\"Empty pockets? Bring ${format(ss)} Spirit Stones.\"`, "dm-react-scoff")
            if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-surcharge-warn")
            showToast(`Need ${format(ss)} Spirit Stones for this relic.`, true)
            return
        }

        completeDarkMerchantPurchase(item, ss, dq, null)
    }

    function showDarkMerchantEyesOverlay(declineCount, triggersDuel) {
        dmEyesMode = triggersDuel ? "duel" : "watch"
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-decline", { declineCount, triggersDuel })
        const stageEl = document.getElementById("darkMerchantStage")
        const popEl = document.getElementById("darkMerchantPopover")
        const eyesEl = document.getElementById("dmEyesOverlay")
        const phraseEl = document.getElementById("dmEyesPhrase")
        const countEl = document.getElementById("dmEyesCountLabel")
        const fillEl = document.getElementById("dmEyesProgressFill")
        const hintEl = document.getElementById("dmEyesHint")

        if (popEl) {
            popEl.className = "enc-item-popover dm-peek-popover hidden"
            popEl.innerHTML = ""
        }
        if (stageEl) stageEl.classList.add("hidden")
        if (eyesEl) {
            eyesEl.classList.remove("hidden", "is-crimson", "is-duel-ready")
            eyesEl.classList.toggle("is-crimson", declineCount >= 5)
            eyesEl.classList.toggle("is-duel-ready", triggersDuel)
            eyesEl.style.setProperty("--dm-anger", String(Math.min(1, declineCount / DM_MAX_DECLINES)))
        }
        if (phraseEl) {
            phraseEl.textContent = triggersDuel ? "I'm watching you... no more leaving." : "I'm watching you"
        }
        if (countEl) countEl.textContent = `${declineCount} / ${DM_MAX_DECLINES}`
        if (fillEl) fillEl.style.width = `${Math.max(0, Math.min(100, (declineCount / DM_MAX_DECLINES) * 100))}%`
        if (hintEl) hintEl.textContent = triggersDuel ? "Prepare yourself..." : "Tap to slip back into the light"

        if (dmEyesAutoTimer) clearTimeout(dmEyesAutoTimer)
        if (triggersDuel) {
            dmEyesAutoTimer = setTimeout(() => {
                dmEyesAutoTimer = null
                startDarkMerchantDuel()
            }, 1750)
        } else {
            dmEyesAutoTimer = setTimeout(() => {
                dmEyesAutoTimer = null
                closeDarkMerchantEyesOverlay()
            }, 3400)
        }
    }

    function closeDarkMerchantEyesOverlay() {
        if (dmEyesMode === "duel") return
        clearEncounterTimers()
        dmEyesMode = null
        const eyesEl = document.getElementById("dmEyesOverlay")
        const stageEl = document.getElementById("darkMerchantStage")
        const dialog = document.getElementById("darkMerchantDialog")
        if (eyesEl) eyesEl.classList.add("hidden")
        if (stageEl) stageEl.classList.remove("hidden", "dm-is-peeking")
        if (dialog?.open) dialog.close()
        activeEncounter = null
        dmState = null
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
        if (typeof window.startMinorEventEncounterCooldown === "function") window.startMinorEventEncounterCooldown()
        saveGameData()
    }

    function closeDarkMerchant() {
        if (dmState?.phase === "battle" || dmEyesMode === "duel") return
        closeDmSurchargeConfirm()
        const dialog = document.getElementById("darkMerchantDialog")
        const settledDuel = Boolean(dmState && (dmState.phase === "win" || dmState.phase === "loss" || dmState.finished))
        if (activeEncounter === "dark-merchant" && !merchantPurchasedAny && !dmEyesMode && !settledDuel && dialog?.open) {
            clearEncounterTimers()
            openPouchIndex = -1
            const nextDecline = Math.min(DM_MAX_DECLINES, getDarkMerchantDeclines() + 1)
            gameData.darkMerchantDeclineCount = nextDecline
            saveGameData()
            showDarkMerchantEyesOverlay(nextDecline, nextDecline >= DM_MAX_DECLINES)
            return
        }
        clearEncounterTimers()
        openPouchIndex = -1
        dmEyesMode = null
        const popEl = document.getElementById("darkMerchantPopover")
        const stageEl = document.getElementById("darkMerchantStage")
        const eyesEl = document.getElementById("dmEyesOverlay")
        const battleEl = document.getElementById("darkMerchantBattleShell")
        const outcomeEl = document.getElementById("dmDuelOutcome")
        if (stageEl) { stageEl.classList.remove("dm-is-peeking", "hidden") }
        if (eyesEl) eyesEl.classList.add("hidden")
        if (battleEl) battleEl.classList.add("hidden")
        if (outcomeEl) { outcomeEl.classList.add("hidden"); outcomeEl.innerHTML = "" }
        if (popEl) {
            popEl.className = "enc-item-popover dm-peek-popover hidden"
            popEl.innerHTML = ""
        }
        if (dialog?.open) dialog.close()
        const dmImgReset = document.getElementById("darkMerchantImg")
        if (dmImgReset) setEncounterImgSrc(dmImgReset, DM_SPRITES.idle)
        activeEncounter = null
        dmState = null
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
        if (typeof window.startMinorEventEncounterCooldown === "function") window.startMinorEventEncounterCooldown()
        saveGameData()
    }

    // ---- Dark Merchant 7-Decline Duel Engine (10 unique attack patterns) ----
    function startDarkMerchantDuel() {
        clearEncounterTimers()
        dmEyesMode = null
        const attrs = getAttributes()
        const playerMaxHp = Math.max(260, Math.round(attrs.maxHealth || 300))
        const playerStrength = Math.max(12, Math.round(attrs.strength || 15))
        const playerBaseAttack = playerStrength * 6.8
        const enemyMaxHp = Math.max(950, Math.round(playerBaseAttack * 11.2))
        const enemyAttack = Math.max(48, Math.round(playerMaxHp * 0.145))

        dmState = {
            phase: "battle",
            finished: false,
            turn: 1,
            actor: "player",
            realmName: cultivationRealms[gameData.realmIndex]?.name || "Qi Gathering",
            playerMaxHp,
            playerHp: playerMaxHp,
            playerStrength,
            playerDodge: Math.min(0.45, Math.max(0.06, attrs.dodge || 0.08)),
            playerGuard: 0,
            playerMomentum: 0,
            playerCycleIndex: 0,
            enemyMaxHp,
            enemyHp: enemyMaxHp,
            enemyAttack,
            enemyDefense: 0.18,
            enemyGuardTurns: 0,
            enemyShatterTurns: 0,
            enemyCycleIndex: 0,
            enemyChargingUlt: false,
            enemyUltUsedOnce: false,
            lastLog: `${DM_MAX_DECLINES} declines on his ledger! The Dark Merchant tears open his sleeves to fight!`,
        }
        dmBattleSpeed = 1
        activeDmSubpanel = null

        const eyesEl = document.getElementById("dmEyesOverlay")
        const stageEl = document.getElementById("darkMerchantStage")
        const battleEl = document.getElementById("darkMerchantBattleShell")
        const outcomeEl = document.getElementById("dmDuelOutcome")
        const subPanel = document.getElementById("dmBattleSubPanel")
        const speedBtn = document.getElementById("dmBattleSpeedBtn")
        if (eyesEl) eyesEl.classList.add("hidden")
        if (stageEl) stageEl.classList.add("hidden")
        if (outcomeEl) { outcomeEl.classList.add("hidden"); outcomeEl.innerHTML = "" }
        if (battleEl) {
            battleEl.classList.remove("hidden")
            pulseReactionClass(battleEl, "enc-reveal-up")
        }
        if (subPanel) { subPanel.classList.add("hidden"); subPanel.replaceChildren() }
        if (speedBtn) speedBtn.textContent = "Speed: 1x"

        resetDmBattleVisuals()
        renderDmBattleHud()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("battle")
        scheduleNextDmTurn(780)
    }

    function resetDmBattleVisuals() {
        dmPoseTimeouts.forEach(id => clearTimeout(id))
        dmPoseTimeouts.clear()
        const pSprite = document.getElementById("dmPlayerSprite")
        const eSprite = document.getElementById("dmEnemySprite")
        if (pSprite) {
            pSprite.src = PLAYER_READY_SRC
            pSprite.className = "battle-sprite-img"
        }
        if (eSprite) {
            eSprite.src = DM_BATTLE_SPRITES.ready
            eSprite.className = "battle-sprite-img dm-duel-sprite"
        }
        ;["dmPlayerVfxOverlay", "dmEnemyVfxOverlay"].forEach(id => {
            const el = document.getElementById(id)
            if (el) el.className = "battle-vfx-img"
        })
        ;["dmPlayerVfxFx", "dmEnemyVfxFx"].forEach(id => {
            const el = document.getElementById(id)
            if (el) el.className = "battle-fx-layer"
        })
        ;["dmPlayerDamagePopup", "dmEnemyDamagePopup"].forEach(id => {
            const el = document.getElementById(id)
            if (el) {
                el.textContent = ""
                el.className = "battle-damage-popup"
            }
        })
    }

    function triggerDmBattleAnim(spriteId, animClass, strikeSrc, readySrc, baseCls = "battle-sprite-img") {
        const el = document.getElementById(spriteId)
        if (!el) return
        if (dmPoseTimeouts.has(spriteId)) {
            clearTimeout(dmPoseTimeouts.get(spriteId))
            dmPoseTimeouts.delete(spriteId)
        }
        if (strikeSrc) el.src = strikeSrc
        el.className = baseCls
        void el.offsetWidth
        el.classList.add(animClass)
        if (readySrc) {
            const poseMs = Math.max(115, Math.round(860 / dmBattleSpeed))
            const id = setTimeout(() => {
                dmPoseTimeouts.delete(spriteId)
                if (el && dmState && dmState.phase === "battle" && !dmState.finished) {
                    el.src = readySrc
                    el.classList.remove("sr-hurt-tint")
                }
            }, poseMs)
            dmPoseTimeouts.set(spriteId, id)
        }
    }

    function triggerDmBattleVfx(vfxId, fxId, art) {
        const vfxEl = document.getElementById(vfxId)
        if (vfxEl) {
            vfxEl.className = "battle-vfx-img"
            if (art?.vfx) {
                void vfxEl.offsetWidth
                vfxEl.classList.add(art.vfx)
            }
        }
        const fxEl = document.getElementById(fxId)
        if (fxEl) {
            fxEl.className = "battle-fx-layer"
            if (art?.fx) {
                void fxEl.offsetWidth
                fxEl.classList.add(art.fx)
            }
        }
    }

    function showDmPopup(popupId, text, variant = "") {
        const el = document.getElementById(popupId)
        if (!el) return
        el.textContent = text
        el.className = `battle-damage-popup${variant ? ` ${variant}` : ""}`
        void el.offsetWidth
        el.classList.add("show-dmg")
    }

    function getNextDmEnemyArt(state) {
        if (state.enemyChargingUlt) {
            return DM_BATTLE_ARTS.find(a => a.ultimate) || DM_BATTLE_ARTS[DM_BATTLE_ARTS.length - 1]
        }
        const rotation = DM_BATTLE_ARTS.filter(a => !a.ultimate)
        return rotation[state.enemyCycleIndex % rotation.length]
    }

    function scheduleNextDmTurn(delayMs = null) {
        if (dmBattleTimer) clearTimeout(dmBattleTimer)
        if (!dmState || dmState.phase !== "battle" || dmState.finished) return
        const speedDelay = dmBattleSpeed === 8 ? 165 : (dmBattleSpeed === 4 ? 320 : (dmBattleSpeed === 2 ? 640 : 1280))
        dmBattleTimer = setTimeout(stepDmBattleTurn, delayMs ?? speedDelay)
    }

    function stepDmBattleTurn() {
        const s = dmState
        if (!s || s.phase !== "battle" || s.finished) return

        if (s.actor === "player") {
            const art = getNextSeniorPlayerArt(s)
            if (art.ultimate) {
                s.playerMomentum = 0
            } else {
                s.playerCycleIndex += 1
                s.playerMomentum = Math.min(100, s.playerMomentum + 25 + (art.bonusMomentum || 0))
            }

            const basePower = s.playerStrength * 6.8
            const enemyGuardMult = Math.max(
                0.15,
                1 - (art.pierce ? 0 : (s.enemyDefense + (s.enemyGuardTurns > 0 ? 0.2 : 0) - (s.enemyShatterTurns > 0 ? 0.15 : 0)))
            )
            const hits = art.hits || 1
            let totalDamage = 0
            let critOccurred = false
            const critChance = art.guaranteedCrit
                ? 1
                : Math.min(0.65, 0.14 + (art.bonusCrit || 0) + (gameData.taskData?.["Meditation"]?.level || 0) * 0.001)

            for (let i = 0; i < hits; i += 1) {
                const variance = 0.92 + Math.random() * 0.16
                const isCrit = Math.random() < critChance
                if (isCrit) critOccurred = true
                totalDamage += Math.max(1, Math.round(basePower * art.multiplier * variance * enemyGuardMult * (isCrit ? 1.45 : 1)))
            }

            s.enemyHp = Math.max(0, s.enemyHp - totalDamage)
            let extraNote = ""
            if (art.guardBonus) { s.playerGuard = art.guardBonus; extraNote = " Qi Guard raised!" }
            if (art.healPct) {
                const heal = Math.round(s.playerMaxHp * art.healPct)
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal)
                showDmPopup("dmPlayerDamagePopup", `+${format(heal)} HP`, "dmg-heal")
                extraNote = ` Restored ${format(heal)} HP!`
            } else if (art.lifesteal && totalDamage > 0) {
                const heal = Math.round(totalDamage * art.lifesteal)
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal)
                showDmPopup("dmPlayerDamagePopup", `+${format(heal)} HP`, "dmg-heal")
                extraNote = ` Absorbed ${format(heal)} HP!`
            }
            if (art.shatterTurns) { s.enemyShatterTurns = art.shatterTurns; extraNote = " Shadow Guard shattered!" }
            if (s.enemyGuardTurns > 0) s.enemyGuardTurns -= 1

            triggerDmBattleAnim("dmPlayerSprite", art.anim || "anim-player-palm", art.poseSrc || PLAYER_STRIKE_SRC, PLAYER_READY_SRC)
            const enemyDefeated = s.enemyHp <= 0
            triggerDmBattleAnim(
                "dmEnemySprite",
                "anim-hit-shake",
                enemyDefeated ? DM_BATTLE_SPRITES.defeat : DM_BATTLE_SPRITES.ready,
                enemyDefeated ? DM_BATTLE_SPRITES.defeat : DM_BATTLE_SPRITES.ready,
                enemyDefeated ? "battle-sprite-img dm-duel-sprite" : "battle-sprite-img dm-duel-sprite sr-hurt-tint"
            )
            triggerDmBattleVfx("dmEnemyVfxOverlay", "dmEnemyVfxFx", art)
            showDmPopup("dmEnemyDamagePopup", `-${format(totalDamage)}${critOccurred ? "!" : ""}`, critOccurred ? "dmg-crit" : "")
            s.lastLog = `Turn ${s.turn} · You unleash ${art.name}! Dealt ${format(totalDamage)} damage.${extraNote}`

            if (s.enemyHp <= 0) {
                s.finished = true
                renderDmBattleHud()
                dmBattleTimer = setTimeout(finishDmVictory, Math.max(180, Math.round(980 / dmBattleSpeed)))
                return
            }
            s.actor = "enemy"
            renderDmBattleHud()
            scheduleNextDmTurn()
            return
        }

        const inPhaseTwo = s.enemyHp <= s.enemyMaxHp * 0.5
        if (inPhaseTwo && !s.enemyChargingUlt && !s.enemyUltUsedOnce) {
            s.enemyChargingUlt = true
            s.enemyUltUsedOnce = true
            triggerDmBattleAnim("dmEnemySprite", "anim-dm-lantern-flash", DM_BATTLE_SPRITES.cast, DM_BATTLE_SPRITES.ready, "battle-sprite-img dm-duel-sprite")
            triggerDmBattleVfx("dmEnemyVfxOverlay", "dmEnemyVfxFx", { fx: "fx-dm-chains" })
            s.lastLog = `Turn ${s.turn} · Two colossal eyes tear open behind the Dark Merchant... Midnight Auction Verdict approaches!`
            s.actor = "player"
            s.turn += 1
            renderDmBattleHud()
            scheduleNextDmTurn()
            return
        }

        const art = getNextDmEnemyArt(s)
        if (art.ultimate) {
            s.enemyChargingUlt = false
        } else {
            s.enemyCycleIndex += 1
        }

        const guardMult = Math.max(0.42, 1 - (art.pierce ? s.playerGuard * 0.35 : s.playerGuard))
        s.playerGuard = 0
        const hits = art.hits || 1
        let landedHits = 0
        let dodgedHits = 0
        let totalDamage = 0

        for (let i = 0; i < hits; i += 1) {
            if (Math.random() < s.playerDodge) {
                dodgedHits += 1
            } else {
                landedHits += 1
                const variance = 0.9 + Math.random() * 0.2
                totalDamage += Math.max(1, Math.round(s.enemyAttack * art.multiplier * guardMult * variance))
            }
        }

        if (art.guardTurns) s.enemyGuardTurns = art.guardTurns
        if (s.enemyShatterTurns > 0) s.enemyShatterTurns -= 1

        let enemyHealNote = ""
        if (art.lifesteal && totalDamage > 0) {
            const heal = Math.round(totalDamage * art.lifesteal)
            s.enemyHp = Math.min(s.enemyMaxHp, s.enemyHp + heal)
            showDmPopup("dmEnemyDamagePopup", `+${format(heal)} HP`, "dmg-heal")
            enemyHealNote = ` Drained ${format(heal)} HP!`
        }

        s.playerHp = Math.max(0, s.playerHp - totalDamage)

        triggerDmBattleAnim("dmEnemySprite", art.anim, art.poseSrc || DM_BATTLE_SPRITES.strike, DM_BATTLE_SPRITES.ready, "battle-sprite-img dm-duel-sprite")
        if (art.guardTurns) {
            triggerDmBattleVfx("dmEnemyVfxOverlay", "dmEnemyVfxFx", { fx: "fx-dm-veil" })
        }
        if (landedHits > 0) {
            triggerDmBattleAnim("dmPlayerSprite", "anim-hit-shake", PLAYER_MUDRA_SRC, PLAYER_READY_SRC)
            triggerDmBattleVfx("dmPlayerVfxOverlay", "dmPlayerVfxFx", art)
            showDmPopup("dmPlayerDamagePopup", `-${format(totalDamage)}`, art.ultimate ? "dmg-crit" : "")
        } else {
            showDmPopup("dmPlayerDamagePopup", "Dodged!", "dmg-dodge")
        }

        if (landedHits === 0) {
            s.lastLog = `Turn ${s.turn} · Dark Merchant uses ${art.name} and you evade cleanly!`
        } else {
            const evadePart = dodgedHits > 0 ? ` (${dodgedHits} evaded)` : ""
            s.lastLog = `Turn ${s.turn} · Dark Merchant unleashes ${art.name}! Took ${format(totalDamage)} damage${evadePart}.${enemyHealNote}`
        }

        if (s.playerHp <= 0) {
            s.finished = true
            renderDmBattleHud()
            dmBattleTimer = setTimeout(finishDmDefeat, Math.max(180, Math.round(980 / dmBattleSpeed)))
            return
        }

        s.actor = "player"
        s.turn += 1
        renderDmBattleHud()
        scheduleNextDmTurn()
    }

    function renderDmBattleHud() {
        const s = dmState
        if (!s || s.phase !== "battle") return
        const turnEl = document.getElementById("dmBattleTurnBadge")
        if (turnEl) turnEl.textContent = `Turn ${s.turn}`
        const phaseEl = document.getElementById("dmPhaseTag")
        if (phaseEl) phaseEl.textContent = s.enemyHp <= s.enemyMaxHp * 0.5 ? "Unmasked Debt" : "Night Peddler"
        const eFill = document.getElementById("dmEnemyHpFill")
        if (eFill) eFill.style.width = `${Math.max(0, Math.min(100, (s.enemyHp / s.enemyMaxHp) * 100))}%`
        const eText = document.getElementById("dmEnemyHpText")
        if (eText) eText.textContent = `HP ${format(s.enemyHp)} / ${format(s.enemyMaxHp)}`
        const eStatus = document.getElementById("dmEnemyStatusTag")
        if (eStatus) {
            eStatus.textContent = s.enemyChargingUlt
                ? "Eyes Opening!"
                : (s.enemyGuardTurns > 0 ? "Pouch Veil" : (s.enemyShatterTurns > 0 ? "Guard Shattered" : "Watching"))
        }

        const pRealm = document.getElementById("dmPlayerRealmTag")
        if (pRealm) pRealm.textContent = s.realmName
        const pFill = document.getElementById("dmPlayerHpFill")
        if (pFill) pFill.style.width = `${Math.max(0, Math.min(100, (s.playerHp / s.playerMaxHp) * 100))}%`
        const pText = document.getElementById("dmPlayerHpText")
        if (pText) pText.textContent = `HP ${format(s.playerHp)} / ${format(s.playerMaxHp)}`
        const pStatus = document.getElementById("dmPlayerStatusTag")
        if (pStatus) pStatus.textContent = s.playerGuard > 0 ? "Qi Guard" : "Focused"
        const mFill = document.getElementById("dmPlayerMomentumFill")
        if (mFill) mFill.style.width = `${s.playerMomentum}%`
        const mText = document.getElementById("dmPlayerMomentumText")
        if (mText) mText.textContent = `${s.playerMomentum}%`

        const logEl = document.getElementById("dmBattleLogText")
        if (logEl) logEl.textContent = s.lastLog
        const nextEl = document.getElementById("dmBattleNextText")
        if (nextEl) {
            const nextArt = s.actor === "player" ? getNextSeniorPlayerArt(s) : getNextDmEnemyArt(s)
            nextEl.textContent = s.actor === "player"
                ? `Next Monk Art: ${nextArt.name}`
                : (s.enemyChargingUlt ? "Incoming: Midnight Auction Verdict!" : `Incoming Merchant Art: ${nextArt.name}`)
        }
    }

    function toggleDmBattleSpeed() {
        const idx = ENCOUNTER_BATTLE_SPEEDS.indexOf(dmBattleSpeed)
        dmBattleSpeed = ENCOUNTER_BATTLE_SPEEDS[(idx + 1) % ENCOUNTER_BATTLE_SPEEDS.length]
        const btn = document.getElementById("dmBattleSpeedBtn")
        if (btn) btn.textContent = `Speed: ${dmBattleSpeed}x`
    }

    function toggleDmBattleSubpanel(mode) {
        const panel = document.getElementById("dmBattleSubPanel")
        if (!panel) return
        if (activeDmSubpanel === mode && !panel.classList.contains("hidden")) {
            activeDmSubpanel = null
            panel.classList.add("hidden")
            return
        }
        activeDmSubpanel = mode
        panel.replaceChildren()
        if (mode === "arts") {
            const heading = document.createElement("div")
            heading.innerHTML = "<strong>Dark Merchant Arts (10 Patterns):</strong>"
            panel.appendChild(heading)
            DM_BATTLE_ARTS.forEach(art => {
                const line = document.createElement("div")
                line.textContent = `• ${art.name} (${art.tag}): ${art.description}`
                panel.appendChild(line)
            })
        } else if (dmState) {
            const s = dmState
            const defPct = Math.round((s.enemyDefense + (s.enemyGuardTurns > 0 ? 0.2 : 0) - (s.enemyShatterTurns > 0 ? 0.15 : 0)) * 100)
            ;[
                `Monk Strength: ${format(s.playerStrength)} · Dodge: ${Math.round(s.playerDodge * 100)}%`,
                `Monk Guard: ${Math.round(s.playerGuard * 100)}% · Dao Momentum: ${s.playerMomentum}%`,
                `Merchant Defense: ${Math.max(0, defPct)}% · Reward: All 4 Bag Relics`,
            ].forEach(txt => {
                const line = document.createElement("div")
                line.textContent = txt
                panel.appendChild(line)
            })
        }
        panel.classList.remove("hidden")
    }

    function finishDmVictory() {
        clearEncounterTimers()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("dark-merchant")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-win")
        dmState = { phase: "win", finished: true }
        gameData.darkMerchantDeclineCount = 0

        const lootItems = merchantStock.slice(0, 4)
        lootItems.forEach(item => addInventoryItem(item, false))
        renderInventory()
        updateUI()
        addStoryEntry(`Defeated the Dark Merchant after ${DM_MAX_DECLINES} declines! Claimed all ${lootItems.length} relics from his shadow bag and reset his grudge.`, "event")
        showToast(`Victory! Claimed all ${lootItems.length} Dark Merchant bag items!`)
        saveGameData()

        const battleEl = document.getElementById("darkMerchantBattleShell")
        const outcomeEl = document.getElementById("dmDuelOutcome")
        if (battleEl) battleEl.classList.add("hidden")
        if (outcomeEl) {
            const lootCards = lootItems.map(item => `
                <div class="dm-loot-chip tier-${(item.tier || "mythical").toLowerCase().replace(/[^a-z]/g, "")}">
                    <span class="dm-loot-icon">${getRelicIconSvg(item.name, item.tier)}</span>
                    <div class="dm-loot-meta">
                        <strong>${item.name}</strong>
                        <span>${item.tier}</span>
                    </div>
                </div>
            `).join("")
            outcomeEl.innerHTML = `
                <img src="${DM_BATTLE_SPRITES.defeat}" alt="Defeated Dark Merchant" class="dm-outcome-sprite" draggable="false">
                <h3 class="dm-outcome-title">Dark Merchant Defeated</h3>
                <p class="dm-outcome-quote">"Hmph... you actually won the auction. Take all four pouches. Our ledger stands clear... until next time."</p>
                <div class="dm-loot-grid">${lootCards}</div>
                <p class="dm-outcome-reset">Decline count reset to 0 / ${DM_MAX_DECLINES}</p>
                <button type="button" class="enc-btn enc-btn-gold" id="dmOutcomeCloseBtn">Claim &amp; Leave</button>
            `
            outcomeEl.classList.remove("hidden")
            outcomeEl.querySelector("#dmOutcomeCloseBtn")?.addEventListener("click", closeDarkMerchant)
        }
    }

    function finishDmDefeat() {
        clearEncounterTimers()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("dark-merchant")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-fail")
        dmState = { phase: "loss", finished: true }
        gameData.darkMerchantDeclineCount = 0

        const lostSs = Math.floor(gameData.coins * 0.25)
        const lostDq = Math.floor((gameData.evil || 0) * 0.15)
        gameData.coins = Math.max(0, gameData.coins - lostSs)
        gameData.evil = Math.max(0, (gameData.evil || 0) - lostDq)
        updateUI()
        addStoryEntry(`Fell to the Dark Merchant after ${DM_MAX_DECLINES} declines. He claimed ${format(lostSs)} Spirit Stones and ${format(lostDq)} Demonic Qi, clearing the ledger.`, "event")
        showToast("Defeated by the Dark Merchant. Ledger cleared.", true)
        saveGameData()

        const battleEl = document.getElementById("darkMerchantBattleShell")
        const outcomeEl = document.getElementById("dmDuelOutcome")
        if (battleEl) battleEl.classList.add("hidden")
        if (outcomeEl) {
            outcomeEl.innerHTML = `
                <div class="dm-eyes-pair dm-outcome-eyes" aria-hidden="true">
                    <svg viewBox="0 0 180 90" class="dm-eye-svg dm-eye-left">
                        <defs>
                            <radialGradient id="dmOutEyeL" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stop-color="#fff0d4"/>
                                <stop offset="55%" stop-color="#ff6b4a"/>
                                <stop offset="100%" stop-color="#c62838" stop-opacity="0"/>
                            </radialGradient>
                        </defs>
                        <path class="dm-eye-shape" d="M12 52 Q88 -4 168 48 Q96 86 12 52 Z" fill="url(#dmOutEyeL)" stroke="#ffd6a8" stroke-width="2.5"/>
                        <ellipse class="dm-eye-pupil" cx="102" cy="46" rx="11" ry="22" fill="#0d060a"/>
                        <circle cx="108" cy="36" r="4" fill="#ffffff" opacity="0.9"/>
                    </svg>
                    <svg viewBox="0 0 180 90" class="dm-eye-svg dm-eye-right">
                        <defs>
                            <radialGradient id="dmOutEyeR" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stop-color="#fff0d4"/>
                                <stop offset="55%" stop-color="#ff6b4a"/>
                                <stop offset="100%" stop-color="#c62838" stop-opacity="0"/>
                            </radialGradient>
                        </defs>
                        <path class="dm-eye-shape" d="M12 48 Q92 -4 168 52 Q84 86 12 48 Z" fill="url(#dmOutEyeR)" stroke="#ffd6a8" stroke-width="2.5"/>
                        <ellipse class="dm-eye-pupil" cx="78" cy="46" rx="11" ry="22" fill="#0d060a"/>
                        <circle cx="84" cy="36" r="4" fill="#ffffff" opacity="0.9"/>
                    </svg>
                </div>
                <h3 class="dm-outcome-title is-loss">Debt Collected</h3>
                <p class="dm-outcome-quote">"Too slow, too proud. I'll settle the bill from your purse and call us even... for now."</p>
                <div class="enc-float-result is-loss">
                    <strong>Toll Paid</strong>
                    <span>-${format(lostSs)} Spirit Stones · -${format(lostDq)} ${window.getBloodQiLabelHtml ? window.getBloodQiLabelHtml() : "Qi"}</span>
                </div>
                <p class="dm-outcome-reset">Decline count reset to 0 / ${DM_MAX_DECLINES}</p>
                <button type="button" class="enc-btn enc-btn-danger" id="dmOutcomeCloseBtn">Retreat</button>
            `
            outcomeEl.classList.remove("hidden")
            outcomeEl.querySelector("#dmOutcomeCloseBtn")?.addEventListener("click", closeDarkMerchant)
        }
    }

    // =========================================================================
    // 2. TRICKSTER CULTIVATOR (Sumi-e + Right Calligraphy + Live Face Reactions)
    // =========================================================================
    function setTricksterMood(mood, animClass) {
        const img = document.getElementById("tricksterImg")
        const fig = document.getElementById("tricksterFigure")
        const nextSrc = TR_SPRITES[mood] || TR_SPRITES.smirk
        if (img && img.getAttribute("src") !== nextSrc) {
            img.src = nextSrc
        }
        if (fig) {
            pulseReactionClass(fig, animClass || "tr-react-pulse")
        }
    }

    function buildSpiritHandSvg(side) {
        const isLeft = side === "left"
        const stroke = isLeft ? "#6bf0c0" : "#ffd670"
        const core = isLeft ? "#194d3b" : "#4d3812"
        const glow = isLeft ? "#54e6b2" : "#ffcb57"
        return `
            <svg viewBox="0 0 84 84" class="tr-hand-svg" aria-hidden="true">
                <defs>
                    <radialGradient id="trOrb-${side}" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stop-color="${glow}" stop-opacity="0.72"/>
                        <stop offset="62%" stop-color="${core}" stop-opacity="0.4"/>
                        <stop offset="100%" stop-color="${core}" stop-opacity="0"/>
                    </radialGradient>
                </defs>
                <circle cx="42" cy="42" r="39" fill="url(#trOrb-${side})"/>
                <circle cx="42" cy="42" r="28" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-dasharray="5 5" class="tr-hand-orbit"/>
                <path d="M42 20 C46 20 48 25 48 34 L48 26 C53 26 54 32 53 41 L55 34 C59 35 60 41 58 49 C56 59 49 65 41 65 C31 65 26 57 25 47 L22 39 C21 35 26 33 29 38 L31 44 L31 27 C31 22 36 22 36 27 L36 33 L36 23 C36 18 42 18 42 23 Z"
                      fill="${core}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
                <circle cx="42" cy="49" r="5" fill="${glow}"/>
            </svg>
        `
    }

    function ensureTricksterProgress() {
        if (typeof gameData === "undefined") return []
        if (!Array.isArray(gameData.tricksterAnsweredRiddles)) {
            gameData.tricksterAnsweredRiddles = []
        } else {
            const seen = new Set()
            gameData.tricksterAnsweredRiddles = gameData.tricksterAnsweredRiddles
                .filter(idx => Number.isInteger(idx) && idx >= 0 && idx < TRICKSTER_RIDDLES.length && !seen.has(idx) && seen.add(idx))
        }
        if (!Number.isInteger(gameData.tricksterRiddleLoopCount) || gameData.tricksterRiddleLoopCount < 0) {
            gameData.tricksterRiddleLoopCount = 0
        }
        if (gameData.tricksterAnsweredRiddles.length >= TRICKSTER_RIDDLES.length) {
            gameData.tricksterAnsweredRiddles = []
            gameData.tricksterRiddleLoopCount += 1
        }
        return gameData.tricksterAnsweredRiddles
    }

    function openTricksterCultivator() {
        if (isTutorialBlocking()) return
        const dialog = document.getElementById("tricksterDialog")
        if (!dialog) return
        activeEncounter = "trickster-cultivator"
        preloadEncounterPool("trickster")
        const entrance = TRICKSTER_ENTRANCES[Math.floor(Math.random() * TRICKSTER_ENTRANCES.length)]
        const answered = ensureTricksterProgress()
        const answeredSet = new Set(answered)
        const unanswered = []
        for (let i = 0; i < TRICKSTER_RIDDLES.length; i += 1) {
            if (!answeredSet.has(i)) unanswered.push(i)
        }
        let pool = unanswered.length > 0 ? unanswered : TRICKSTER_RIDDLES.map((_, i) => i)
        if (pool.length > 1 && pool.includes(lastTricksterRiddleIdx)) {
            pool = pool.filter(i => i !== lastTricksterRiddleIdx)
        }
        const riddleIdx = pool[Math.floor(Math.random() * pool.length)]
        lastTricksterRiddleIdx = riddleIdx
        const riddle = TRICKSTER_RIDDLES[riddleIdx]

        const xpPct = [25, 30, 35, 40, 45, 50, 60][Math.floor(Math.random() * 7)]
        const qiMode = Math.random() < 0.4 ? "flat" : "mult"
        const qiMult = [2.0, 2.1, 2.3, 2.5, 2.8, 3.0, 3.5, 4.0][Math.floor(Math.random() * 8)]
        const attrStr = Math.max(25, Math.round(getAttributes().strength * 0.25))
        const attrVit = Math.max(25, Math.round(getAttributes().vitality * 0.25))
        const attrDodge = 0.02

        tricksterState = {
            step: "intro",
            entrance,
            riddle,
            riddleIdx,
            answeredBefore: answered.length,
            loopCount: gameData.tricksterRiddleLoopCount || 0,
            answeredCorrect: false,
            rewards: { xpPct, qiMode, qiMult, attrStr, attrVit, attrDodge },
        }

        const stage = document.getElementById("tricksterStage")
        if (stage) stage.className = `enc-scene tr-scene ${entrance.cls}`
        const tag = document.getElementById("tricksterEntranceTag")
        if (tag) tag.textContent = entrance.label
        const img = document.getElementById("tricksterImg")
        if (img) setEncounterImgSrc(img, TR_SPRITES.smirk)
        const fig = document.getElementById("tricksterFigure")
        if (fig) fig.className = "tr-figure"
        renderTricksterStep()
        if (!dialog.open) dialog.showModal()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("trickster")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("trickster-enter")
        startIdleReactivityLoop("trickster-cultivator")
    }

    function renderTricksterStep() {
        const body = document.getElementById("tricksterBody")
        if (!body || !tricksterState) return
        const s = tricksterState
        body.classList.remove("enc-step-in")
        void body.offsetWidth
        body.classList.add("enc-step-in")

        if (s.step === "intro") {
            body.innerHTML = `
                <p class="tr-whisper">"Ho, traveler! Answer one little riddle. Right, and pick a gift from either hand. Wrong, and I peel a realm off your pride!"</p>
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-danger" id="tricksterDeclineBtn">Decline</button>
                    <button type="button" class="enc-btn enc-btn-jade" id="tricksterAskBtn">Hear His Riddle</button>
                </div>
            `
            body.querySelector("#tricksterDeclineBtn")?.addEventListener("click", declineTricksterRiddle)
            body.querySelector("#tricksterAskBtn")?.addEventListener("click", () => {
                s.step = "question"
                setTricksterMood("smirk", "tr-react-lean")
                if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("trickster-riddle")
                renderTricksterStep()
            })
        } else if (s.step === "declined") {
            setTricksterMood("laugh", "tr-react-laugh")
            body.innerHTML = `
                <p class="tr-whisper tr-mock">"${s.declineLine}"</p>
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-shadow" id="tricksterCloseBtn">Walk Away</button>
                </div>
            `
            body.querySelector("#tricksterCloseBtn")?.addEventListener("click", closeTricksterCultivator)
        } else if (s.step === "question") {
            const optsHtml = s.riddle.options
                .map((opt, idx) => `<button type="button" class="tr-option-btn" data-idx="${idx}">${opt}</button>`)
                .join("")
            body.innerHTML = `
                <p id="trIdleBanner" class="tr-idle-taunt">He taps his fan impatiently, watching you think...</p>
                <p class="tr-whisper tr-question">"${s.riddle.q}"</p>
                <div class="tr-options-grid">${optsHtml}</div>
            `
            body.querySelectorAll(".tr-option-btn").forEach(btn => {
                btn.addEventListener("mouseenter", () => {
                    const fig = document.getElementById("tricksterFigure")
                    if (fig) pulseReactionClass(fig, "tr-react-lean")
                })
                btn.addEventListener("click", () => answerTrickster(Number(btn.dataset.idx)))
            })
        } else if (s.step === "wrong") {
            const res = s.penalty
            setTricksterMood("laugh", "tr-react-laugh")
            body.innerHTML = `
                <p class="tr-whisper tr-wrong">"${s.riddle.loseLine}"</p>
                <div class="enc-float-result is-loss">
                    <strong>Realm Declined</strong>
                    <span>${res.beforeRealm} (Stage ${res.beforeStage}) to ${res.afterRealm} (Stage ${res.afterStage})</span>
                </div>
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-danger" id="tricksterCloseBtn">Leave in Silence</button>
                </div>
            `
            body.querySelector("#tricksterCloseBtn")?.addEventListener("click", closeTricksterCultivator)
        } else if (s.step === "choose-hand") {
            setTricksterMood("impressed", "tr-react-impressed")
            body.innerHTML = `
                <p class="tr-whisper tr-right">"${s.riddle.winLine} Choose ONE hand!"</p>
                <div class="tr-orbs-row">
                    <button type="button" class="tr-hand-orb orb-left" id="tricksterLeftHand">
                        ${buildSpiritHandSvg("left")}
                        <span class="tr-orb-title">Left Hand</span>
                        <span class="tr-orb-sub">XP Fortune</span>
                    </button>
                    <button type="button" class="tr-hand-orb orb-right" id="tricksterRightHand">
                        ${buildSpiritHandSvg("right")}
                        <span class="tr-orb-title">Right Hand</span>
                        <span class="tr-orb-sub">Attributes &amp; Qi Surge</span>
                    </button>
                </div>
            `
            body.querySelector("#tricksterLeftHand")?.addEventListener("mouseenter", () => {
                const fig = document.getElementById("tricksterFigure")
                if (fig) pulseReactionClass(fig, "tr-react-lean")
            })
            body.querySelector("#tricksterRightHand")?.addEventListener("mouseenter", () => {
                const fig = document.getElementById("tricksterFigure")
                if (fig) pulseReactionClass(fig, "tr-react-lean")
            })
            body.querySelector("#tricksterLeftHand")?.addEventListener("click", () => claimTricksterHand("left"))
            body.querySelector("#tricksterRightHand")?.addEventListener("click", () => claimTricksterHand("right"))
        } else if (s.step === "rewarded") {
            setTricksterMood("bow", "tr-react-bow")
            const bonusHtml = s.rewardItem ? `
                <div class="enc-reward-item-chip tier-${(s.rewardItem.tier || "common").toLowerCase().replace(/[^a-z]/g, "")}">
                    <span class="enc-reward-item-icon">${getRelicIconSvg(s.rewardItem.name, s.rewardItem.tier)}</span>
                    <div class="enc-reward-item-meta">
                        <strong>${s.rewardItem.name}</strong>
                        <span>${s.rewardItem.tier} · Trickster Relic</span>
                    </div>
                </div>
            ` : ""
            body.innerHTML = `
                <p class="tr-whisper tr-right">"Enjoy your blessing before the wind turns!"</p>
                <div class="tr-reward-row${s.rewardItem ? " has-item" : ""}">
                    <div class="enc-float-result is-win">
                        <strong>${s.rewardTitle}</strong>
                        <span>${s.rewardDetail}</span>
                    </div>
                    ${bonusHtml}
                </div>
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-gold" id="tricksterCloseBtn">Accept &amp; Close</button>
                </div>
            `
            body.querySelector("#tricksterCloseBtn")?.addEventListener("click", closeTricksterCultivator)
        }
    }

    function declineTricksterRiddle() {
        if (!tricksterState || tricksterState.step !== "intro") return
        clearEncounterTimers()
        let nextIdx = Math.floor(Math.random() * TRICKSTER_DECLINE_LINES.length)
        if (TRICKSTER_DECLINE_LINES.length > 1 && nextIdx === lastTricksterDeclineIdx) {
            nextIdx = (nextIdx + 1) % TRICKSTER_DECLINE_LINES.length
        }
        lastTricksterDeclineIdx = nextIdx
        tricksterState.step = "declined"
        tricksterState.declineLine = TRICKSTER_DECLINE_LINES[nextIdx]
        setTricksterMood("laugh", "tr-react-laugh")
        const stage = document.getElementById("tricksterStage")
        if (stage) pulseReactionClass(stage, "enc-flash-wrong")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("trickster-decline")
        addStoryEntry("Declined the Trickster Cultivator's riddle and walked away under his mocking laughter.", "event")
        renderTricksterStep()
    }

    function answerTrickster(idx) {
        if (!tricksterState || tricksterState.step !== "question") return
        const stage = document.getElementById("tricksterStage")
        const answered = ensureTricksterProgress()
        if (!answered.includes(tricksterState.riddleIdx)) {
            answered.push(tricksterState.riddleIdx)
            if (answered.length >= TRICKSTER_RIDDLES.length) {
                gameData.tricksterAnsweredRiddles = []
                gameData.tricksterRiddleLoopCount = (gameData.tricksterRiddleLoopCount || 0) + 1
            }
        }
        if (idx === tricksterState.riddle.correct) {
            tricksterState.answeredCorrect = true
            tricksterState.step = "choose-hand"
            // Swap immediately BEFORE saving or rendering hands so there is zero reaction delay
            setTricksterMood("impressed", "tr-react-impressed")
            if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("trickster-right")
            if (stage) {
                stage.classList.remove("enc-flash-wrong")
                stage.classList.add("enc-flash-right")
            }
            renderTricksterStep()
            saveGameData()
        } else {
            tricksterState.answeredCorrect = false
            tricksterState.penalty = declineRealmByOne()
            tricksterState.step = "wrong"
            setTricksterMood("laugh", "tr-react-laugh")
            if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("trickster-wrong")
            if (stage) {
                stage.classList.remove("enc-flash-right")
                stage.classList.add("enc-flash-wrong")
            }
            const res = tricksterState.penalty
            addStoryEntry(`Failed the Trickster Cultivator's riddle and fell from ${res.beforeRealm} (Stage ${res.beforeStage}) to ${res.afterRealm} (Stage ${res.afterStage}).`, "event")
            showToast(`Wrong answer! Realm fell to ${res.afterRealm}.`, true)
            renderTricksterStep()
            saveGameData()
        }
    }

    function claimTricksterHand(side) {
        if (!tricksterState || tricksterState.step !== "choose-hand") return
        const r = tricksterState.rewards
        if (side === "left") {
            gameData.tricksterXpBonus = (gameData.tricksterXpBonus || 0) + (r.xpPct / 100)
            tricksterState.rewardTitle = `+${r.xpPct}% XP Multiplier`
            tricksterState.rewardDetail = "Added to your XP Multiplier pool for this lifetime."
            addStoryEntry(`Claimed the Trickster's Left Hand: +${r.xpPct}% XP Multiplier for this life.`, "event")
            showToast(`Trickster Blessing: +${r.xpPct}% XP Multiplier!`)
        } else {
            gameData.tricksterStrengthBonus = (gameData.tricksterStrengthBonus || 0) + r.attrStr
            gameData.tricksterVitalityBonus = (gameData.tricksterVitalityBonus || 0) + r.attrVit
            gameData.tricksterDodgeBonus = (gameData.tricksterDodgeBonus || 0) + r.attrDodge
            let qiLabel = ""
            if (r.qiMode === "flat") {
                const add = Math.max(Math.round(getStageQiRequirement() * 0.5), Math.round(gameData.qi * 1.2))
                gameData.qi += add
                gameData.totalQi += add
                addLifetimeQi(add)
                qiLabel = `+${format(add)} Qi (+120% surge)`
            } else {
                const baseQi = Math.max(gameData.qi, Math.round(getStageQiRequirement() * 0.35))
                const nextQi = Math.round(baseQi * r.qiMult)
                const gain = Math.max(0, nextQi - gameData.qi)
                gameData.qi = nextQi
                gameData.totalQi += gain
                addLifetimeQi(gain)
                qiLabel = `Qi multiplied x${r.qiMult.toFixed(1)} (${format(nextQi)} Qi)`
            }
            tricksterState.rewardTitle = "Attributes & Qi Surge"
            tricksterState.rewardDetail = `+${format(r.attrStr)} STR &middot; +${format(r.attrVit)} VIT &middot; +2% DDG &middot; ${qiLabel}`
            addStoryEntry(`Claimed the Trickster's Right Hand: +${format(r.attrStr)} STR, +${format(r.attrVit)} VIT, +2% DDG, ${qiLabel}.`, "event")
            showToast(`Trickster Blessing: ${qiLabel}!`)
        }
        // Also grant a random unowned Trickster exclusive relic
        const tricksterPool = huntItemData.filter(item => item.eventSource === "trickster")
        const tricksterUnowned = tricksterPool.filter(item => !gameData.inventory.some(inv => inv.name === item.name))
        if (tricksterUnowned.length > 0) {
            const picked = tricksterUnowned[Math.floor(Math.random() * tricksterUnowned.length)]
            addInventoryItem(picked, false)
            tricksterState.rewardItem = picked
            renderInventory()
            addStoryEntry(`Received ${picked.name} (${picked.tier}) from the Trickster Cultivator.`, "event")
        } else {
            tricksterState.rewardItem = null
        }
        tricksterState.step = "rewarded"
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("trickster-win")
        renderTricksterStep()
        updateUI()
        saveGameData()
    }

    function closeTricksterCultivator() {
        clearEncounterTimers()
        const dialog = document.getElementById("tricksterDialog")
        if (dialog?.open) dialog.close()
        const trImgReset = document.getElementById("tricksterImg")
        if (trImgReset) setEncounterImgSrc(trImgReset, TR_SPRITES.smirk)
        activeEncounter = null
        tricksterState = null
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
        if (typeof window.startMinorEventEncounterCooldown === "function") window.startMinorEventEncounterCooldown()
        saveGameData()
    }

    // =========================================================================
    // 3. SENIOR CULTIVATOR CHALLENGE (Stretched Intro -> Auto Boss-Style Duel)
    // =========================================================================
    function showSeniorChallengeReaction(mode, promptText) {
        const img = document.getElementById("seniorChallengeImg")
        const wrap = document.getElementById("seniorPortraitWrap")
        const prompt = document.getElementById("srChallengePrompt")
        if (img && SR_SPRITES[mode]) {
            img.src = SR_SPRITES[mode]
        }
        if (wrap) {
            pulseReactionClass(wrap, mode === "strike" ? "sr-react-shake" : "sr-react-glare")
        }
        if (prompt && promptText) {
            prompt.textContent = promptText
        }
    }

    function openSeniorCultivator() {
        if (isTutorialBlocking()) return
        const dialog = document.getElementById("seniorDialog")
        if (!dialog) return
        activeEncounter = "senior-cultivator"
        const attrs = getAttributes()
        const playerMaxHp = Math.max(300, Math.round(attrs.maxHealth))
        const playerDpt = Math.max(45, attrs.strength * 6.8)
        const enemyMaxHp = Math.min(1800000, Math.max(280, Math.round(playerDpt * (7.5 + Math.random() * 2.5))))
        const enemyAttack = Math.max(
            Math.round(attrs.strength * 6.8),
            Math.round(playerMaxHp * (0.14 + Math.random() * 0.04))
        )
        const realmName = cultivationRealms[gameData.realmIndex]?.name || "Cultivator"

        seniorState = {
            phase: "intro",
            declineCount: 0,
            turn: 1,
            actor: "player",
            realmName: `${realmName} S${gameData.stage}`,
            playerHp: playerMaxHp,
            playerMaxHp,
            playerStrength: attrs.strength,
            playerDodge: Math.min(0.35, attrs.dodge * 0.6),
            playerGuard: 0,
            playerMomentum: 0,
            playerCycleIndex: 0,
            enemyHp: enemyMaxHp,
            enemyMaxHp,
            enemyAttack,
            enemyDefense: 0.14,
            enemyGuardTurns: 0,
            enemyShatterTurns: 0,
            enemyCycleIndex: 0,
            enemyChargingUlt: false,
            enemyUltUsedOnce: false,
            finished: false,
            lastLog: "The Senior Cultivator draws his sword. Hold fast!",
            victoryItem: null,
            stageResult: null,
            lossText: "",
        }

        const stage = document.getElementById("seniorStage")
        const battleShell = document.getElementById("seniorBattleShell")
        if (stage) {
            stage.className = "enc-scene sr-scene phase-intro"
            stage.classList.remove("hidden")
        }
        if (battleShell) battleShell.classList.add("hidden")

        const img = document.getElementById("seniorChallengeImg")
        if (img) setEncounterImgSrc(img, SR_SPRITES.challenge)
        preloadEncounterPool("senior")
        preloadEncounterPool("senior-battle")

        renderSeniorView()
        if (!dialog.open) dialog.showModal()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("senior")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("senior-enter")
        startIdleReactivityLoop("senior-cultivator")
    }

    function handleSeniorDeclineClick() {
        if (!seniorState || seniorState.phase !== "intro") return
        seniorState.declineCount += 1
        const stage = document.getElementById("seniorStage")
        const declBtn = document.getElementById("seniorDeclineBtn")

        if (seniorState.declineCount === 1) {
            showSeniorChallengeReaction("angry", "Insolent junior... draw your sword! Do not refuse me a second time!")
            if (stage) pulseReactionClass(stage, "enc-flash-wrong")
            if (declBtn) pulseReactionClass(declBtn, "sr-btn-recoil")
            if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("senior-decline-1")
            return
        }

        seniorState.phase = "let-go"
        clearEncounterTimers()
        const img = document.getElementById("seniorChallengeImg")
        if (img) img.src = SR_SPRITES.disappointed
        if (stage) {
            stage.className = "enc-scene sr-scene phase-let-go"
        }
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("senior-decline-2")
        addStoryEntry("Refused the Senior Cultivator twice. Disappointed, he sheathed his blade and let you depart.", "event")
        renderSeniorView()
    }

    function startSeniorDuel() {
        if (!seniorState || seniorState.phase !== "intro") return
        clearEncounterTimers()
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("senior-accept")
        seniorState.phase = "battle"
        seniorState.finished = false
        seniorBattleSpeed = 1
        activeSeniorSubpanel = null

        const stage = document.getElementById("seniorStage")
        const battleShell = document.getElementById("seniorBattleShell")
        const subPanel = document.getElementById("srBattleSubPanel")
        const speedBtn = document.getElementById("srBattleSpeedBtn")
        if (stage) stage.classList.add("hidden")
        if (battleShell) {
            battleShell.classList.remove("hidden")
            pulseReactionClass(battleShell, "enc-reveal-up")
        }
        if (subPanel) {
            subPanel.classList.add("hidden")
            subPanel.replaceChildren()
        }
        if (speedBtn) speedBtn.textContent = "Speed: 1x"

        resetSeniorBattleVisuals()
        renderSeniorBattleHud()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("battle")
        scheduleNextSeniorTurn(750)
    }

    function resetSeniorBattleVisuals() {
        srPoseTimeouts.forEach(id => clearTimeout(id))
        srPoseTimeouts.clear()
        const pSprite = document.getElementById("srPlayerSprite")
        const eSprite = document.getElementById("srEnemySprite")
        if (pSprite) {
            setEncounterImgSrc(pSprite, PLAYER_READY_SRC)
            pSprite.className = "battle-sprite-img"
        }
        if (eSprite) {
            setEncounterImgSrc(eSprite, SR_SPRITES.battleReady)
            eSprite.className = "battle-sprite-img sr-duel-sprite"
        }
        ["srPlayerVfxOverlay", "srEnemyVfxOverlay"].forEach(id => {
            const el = document.getElementById(id)
            if (el) el.className = "battle-vfx-img"
        })
        ;["srPlayerVfxFx", "srEnemyVfxFx"].forEach(id => {
            const el = document.getElementById(id)
            if (el) el.className = "battle-fx-layer"
        })
        ;["srPlayerDamagePopup", "srEnemyDamagePopup"].forEach(id => {
            const el = document.getElementById(id)
            if (el) {
                el.textContent = ""
                el.className = "battle-damage-popup"
            }
        })
    }

    function triggerSeniorBattleAnim(spriteId, animClass, strikeSrc, readySrc, baseCls = "battle-sprite-img") {
        const el = document.getElementById(spriteId)
        if (!el) return
        if (srPoseTimeouts.has(spriteId)) {
            clearTimeout(srPoseTimeouts.get(spriteId))
            srPoseTimeouts.delete(spriteId)
        }
        if (strikeSrc) el.src = strikeSrc
        el.className = baseCls
        void el.offsetWidth
        el.classList.add(animClass)
        if (readySrc) {
            const poseMs = Math.max(105, Math.round(860 / seniorBattleSpeed))
            const id = setTimeout(() => {
                srPoseTimeouts.delete(spriteId)
                if (el && seniorState && seniorState.phase === "battle" && !seniorState.finished) {
                    el.src = readySrc
                    el.classList.remove("sr-hurt-tint")
                }
            }, poseMs)
            srPoseTimeouts.set(spriteId, id)
        }
    }

    function triggerSeniorBattleVfx(vfxId, fxId, art) {
        const vfxEl = document.getElementById(vfxId)
        if (vfxEl) {
            vfxEl.className = "battle-vfx-img"
            if (art?.vfx) {
                void vfxEl.offsetWidth
                vfxEl.classList.add(art.vfx)
            }
        }
        const fxEl = document.getElementById(fxId)
        if (fxEl) {
            fxEl.className = "battle-fx-layer"
            if (art?.fx) {
                void fxEl.offsetWidth
                fxEl.classList.add(art.fx)
            }
        }
    }

    let skySwordUidCounter = 0

    function createSkyJianSvg(variant) {
        skySwordUidCounter += 1
        const gradId = `skySwordTrail_${skySwordUidCounter}`
        const bladeColor = variant === "tempest" ? "#eef6ff" : (variant === "heavy" ? "#fff1cf" : "#e2edf7")
        const edgeGlow = variant === "tempest" ? "#7fe2ff" : (variant === "heavy" ? "#f4b95c" : "#89d6b0")
        const hiltColor = variant === "tempest" ? "#263c48" : "#2e241b"
        return `<svg viewBox="0 0 120 26" class="sky-sword-svg" aria-hidden="true">
            <defs>
                <linearGradient id="${gradId}" x1="100%" y1="50%" x2="0%" y2="50%">
                    <stop offset="0%" stop-color="${edgeGlow}" stop-opacity="0"/>
                    <stop offset="65%" stop-color="${edgeGlow}" stop-opacity="0.6"/>
                    <stop offset="100%" stop-color="#ffffff" stop-opacity="0.95"/>
                </linearGradient>
            </defs>
            <polygon points="120,13 24,8 24,18" fill="url(#${gradId})" opacity="0.78"/>
            <polygon points="6,13 88,9 94,13 88,17" fill="${bladeColor}" stroke="#1a2220" stroke-width="1.4"/>
            <line x1="10" y1="13" x2="88" y2="13" stroke="${edgeGlow}" stroke-width="1.2" opacity="0.92"/>
            <rect x="88" y="6" width="4" height="14" rx="1.5" fill="#9a8255" stroke="#1a2220" stroke-width="1"/>
            <rect x="92" y="10.5" width="16" height="5" rx="1.5" fill="${hiltColor}" stroke="#1a2220" stroke-width="1"/>
            <circle cx="110" cy="13" r="3" fill="#c7ad78" stroke="#1a2220" stroke-width="1"/>
        </svg>`
    }

    function triggerSkySwordRain(stageId, count, mode = "rain", isDodged = false) {
        const stage = document.getElementById(stageId)
        if (!stage) return
        const prev = stage.querySelector(".sky-sword-rain-layer")
        if (prev) prev.remove()

        const layer = document.createElement("div")
        layer.className = `sky-sword-rain-layer mode-${mode}${isDodged ? " is-dodged" : ""}`
        layer.setAttribute("aria-hidden", "true")

        const total = Math.max(1, Math.min(12, count || 1))
        for (let i = 0; i < total; i += 1) {
            const sword = document.createElement("div")
            sword.className = "sky-sword-projectile"

            const isHorizontal = mode === "horizontal"
            const isHeavy = mode === "heavy"
            const delayMs = isHorizontal ? 0 : i * (mode === "tempest" ? 68 : 95)
            const targetX = isHorizontal ? 50 : (28 + (i % 5) * 11 + (Math.random() * 6 - 3))
            const targetY = isHorizontal ? 48 : (38 + (i % 3) * 14 + (Math.random() * 6 - 3))
            // Blade tip points LEFT at 0deg, so negative angle aims DOWN-LEFT from the upper-right sky
            const angle = isHorizontal ? 0 : (isHeavy ? -46 : -52 + (i % 3) * 7)
            const startX = isHorizontal ? 185 : targetX + 95
            const startY = isHorizontal ? targetY : targetY - 125
            const scale = isHeavy ? 1.48 : (mode === "tempest" ? (0.95 + (i % 3) * 0.14) : 1.08)

            sword.style.setProperty("--sx", `${startX}%`)
            sword.style.setProperty("--sy", `${startY}%`)
            sword.style.setProperty("--tx", `${targetX}%`)
            sword.style.setProperty("--ty", `${targetY}%`)
            sword.style.setProperty("--ang", `${angle}deg`)
            sword.style.setProperty("--sc", String(scale))
            sword.style.setProperty("--delay", `${delayMs}ms`)
            sword.style.setProperty("--dur", `${isHeavy ? 380 : (isHorizontal ? 280 : 320)}ms`)
            sword.innerHTML = createSkyJianSvg(mode)

            const burst = document.createElement("div")
            burst.className = `sky-sword-impact${isDodged ? " impact-dodged" : ""}`
            burst.style.setProperty("--tx", `${targetX}%`)
            burst.style.setProperty("--ty", `${targetY}%`)
            burst.style.setProperty("--delay", `${delayMs + (isHeavy ? 310 : (isHorizontal ? 220 : 260))}ms`)
            burst.style.setProperty("--sc", String(isHeavy ? 1.5 : 1.0))

            layer.append(sword, burst)
        }

        stage.appendChild(layer)
        const cleanupMs = (mode === "tempest" ? 1350 : (mode === "rain" ? 1050 : 850))
        window.setTimeout(() => {
            if (layer.parentNode) layer.remove()
        }, cleanupMs)
    }

    function showSeniorPopup(popupId, text, variant = "") {
        const el = document.getElementById(popupId)
        if (!el) return
        el.textContent = text
        el.className = `battle-damage-popup${variant ? ` ${variant}` : ""}`
        void el.offsetWidth
        el.classList.add("show-dmg")
    }

    function getNextSeniorPlayerArt(state) {
        const arts = getMonkArtsList()
        if (state.playerMomentum >= 100) {
            return arts.find(a => a.ultimate) || arts[arts.length - 1]
        }
        const rotation = arts.filter(a => !a.ultimate)
        return rotation[state.playerCycleIndex % rotation.length]
    }

    function getNextSeniorEnemyArt(state) {
        if (state.enemyChargingUlt) {
            return SENIOR_SWORD_ARTS.find(a => a.ultimate) || SENIOR_SWORD_ARTS[SENIOR_SWORD_ARTS.length - 1]
        }
        const rotation = SENIOR_SWORD_ARTS.filter(a => !a.ultimate)
        return rotation[state.enemyCycleIndex % rotation.length]
    }

    function scheduleNextSeniorTurn(delayMs = null) {
        if (seniorBattleTimer) clearTimeout(seniorBattleTimer)
        if (!seniorState || seniorState.phase !== "battle" || seniorState.finished) return
        const speedDelay = seniorBattleSpeed === 8 ? 165 : (seniorBattleSpeed === 4 ? 320 : (seniorBattleSpeed === 2 ? 640 : 1280))
        const baseDelay = delayMs ?? speedDelay
        seniorBattleTimer = setTimeout(stepSeniorBattleTurn, baseDelay)
    }

    function stepSeniorBattleTurn() {
        const s = seniorState
        if (!s || s.phase !== "battle" || s.finished) return

        if (s.actor === "player") {
            const art = getNextSeniorPlayerArt(s)
            if (art.ultimate) {
                s.playerMomentum = 0
            } else {
                s.playerCycleIndex += 1
                s.playerMomentum = Math.min(100, s.playerMomentum + 25 + (art.bonusMomentum || 0))
            }

            const basePower = s.playerStrength * 6.8
            const enemyGuardMult = Math.max(
                0.15,
                1 - (art.pierce ? 0 : (s.enemyDefense + (s.enemyGuardTurns > 0 ? 0.18 : 0) - (s.enemyShatterTurns > 0 ? 0.15 : 0)))
            )
            const hits = art.hits || 1
            let totalDamage = 0
            let critOccurred = false
            const critChance = art.guaranteedCrit
                ? 1
                : Math.min(0.65, 0.14 + (art.bonusCrit || 0) + (gameData.taskData?.["Meditation"]?.level || 0) * 0.001)

            for (let i = 0; i < hits; i += 1) {
                const variance = 0.92 + Math.random() * 0.16
                const isCrit = Math.random() < critChance
                if (isCrit) critOccurred = true
                totalDamage += Math.max(1, Math.round(basePower * art.multiplier * variance * enemyGuardMult * (isCrit ? 1.45 : 1)))
            }

            s.enemyHp = Math.max(0, s.enemyHp - totalDamage)
            let extraNote = ""
            if (art.guardBonus) {
                s.playerGuard = art.guardBonus
                extraNote = " Qi Guard raised!"
            }
            if (art.healPct) {
                const heal = Math.round(s.playerMaxHp * art.healPct)
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal)
                showSeniorPopup("srPlayerDamagePopup", `+${format(heal)} HP`, "dmg-heal")
                extraNote = ` Restored ${format(heal)} HP!`
            } else if (art.lifesteal && totalDamage > 0) {
                const heal = Math.round(totalDamage * art.lifesteal)
                s.playerHp = Math.min(s.playerMaxHp, s.playerHp + heal)
                showSeniorPopup("srPlayerDamagePopup", `+${format(heal)} HP`, "dmg-heal")
                extraNote = ` Absorbed ${format(heal)} HP!`
            }
            if (art.shatterTurns) {
                s.enemyShatterTurns = art.shatterTurns
                extraNote = " Sword Guard shattered!"
            }
            if (s.enemyGuardTurns > 0) s.enemyGuardTurns -= 1

            triggerSeniorBattleAnim(
                "srPlayerSprite",
                art.anim || (art.healPct ? "anim-guard-pulse" : "anim-player-lunge"),
                art.poseSrc || PLAYER_STRIKE_SRC,
                PLAYER_READY_SRC
            )
            const enemyDefeated = s.enemyHp <= 0
            triggerSeniorBattleAnim(
                "srEnemySprite",
                "anim-hit-shake",
                enemyDefeated ? SR_SPRITES.dying : SR_SPRITES.battleGuard,
                enemyDefeated ? SR_SPRITES.dying : SR_SPRITES.battleReady,
                enemyDefeated ? "battle-sprite-img sr-duel-sprite" : "battle-sprite-img sr-duel-sprite sr-hurt-tint"
            )
            triggerSeniorBattleVfx("srEnemyVfxOverlay", "srEnemyVfxFx", art)
            showSeniorPopup(
                "srEnemyDamagePopup",
                `-${format(totalDamage)}${critOccurred ? "!" : ""}`,
                critOccurred ? "dmg-crit" : ""
            )
            s.lastLog = `Turn ${s.turn} · You unleash ${art.name}! Dealt ${format(totalDamage)} damage.${extraNote}`

            if (s.enemyHp <= 0) {
                s.finished = true
                renderSeniorBattleHud()
                seniorBattleTimer = setTimeout(finishSeniorVictory, Math.max(180, Math.round(950 / seniorBattleSpeed)))
                return
            }

            s.actor = "enemy"
            renderSeniorBattleHud()
            scheduleNextSeniorTurn()
            return
        }

        // Senior Cultivator auto turn
        const inPhaseTwo = s.enemyHp <= s.enemyMaxHp * 0.5
        if (inPhaseTwo && !s.enemyChargingUlt && !s.enemyUltUsedOnce) {
            s.enemyChargingUlt = true
            s.enemyUltUsedOnce = true
            triggerSeniorBattleAnim(
                "srEnemySprite",
                "anim-guard-pulse",
                SR_SPRITES.battleCast,
                SR_SPRITES.battleReady,
                "battle-sprite-img sr-duel-sprite"
            )
            triggerSeniorBattleVfx("srEnemyVfxOverlay", "srEnemyVfxFx", { fx: "fx-chains" })
            s.lastLog = `Turn ${s.turn} · The Senior Cultivator forms a sword seal, gathering Sword Tempest!`
            s.actor = "player"
            s.turn += 1
            renderSeniorBattleHud()
            scheduleNextSeniorTurn()
            return
        }

        const art = getNextSeniorEnemyArt(s)
        if (art.ultimate) {
            s.enemyChargingUlt = false
        } else {
            s.enemyCycleIndex += 1
        }

        const guardMult = Math.max(0.42, 1 - (art.pierce ? s.playerGuard * 0.35 : s.playerGuard))
        s.playerGuard = 0
        const hits = art.hits || 1
        let landedHits = 0
        let dodgedHits = 0
        let totalDamage = 0

        for (let i = 0; i < hits; i += 1) {
            if (Math.random() < s.playerDodge) {
                dodgedHits += 1
            } else {
                landedHits += 1
                const variance = 0.9 + Math.random() * 0.2
                totalDamage += Math.max(1, Math.round(s.enemyAttack * art.multiplier * guardMult * variance))
            }
        }

        if (art.guardTurns) s.enemyGuardTurns = art.guardTurns
        if (s.enemyShatterTurns > 0) s.enemyShatterTurns -= 1

        s.playerHp = Math.max(0, s.playerHp - totalDamage)

        triggerSeniorBattleAnim(
            "srEnemySprite",
            art.anim || (art.guardTurns ? "anim-guard-pulse" : "anim-enemy-lunge"),
            art.poseSrc || SR_SPRITES.battleLunge,
            SR_SPRITES.battleReady,
            "battle-sprite-img sr-duel-sprite"
        )
        if (art.guardTurns) {
            triggerSeniorBattleVfx("srEnemyVfxOverlay", "srEnemyVfxFx", { fx: "fx-shield" })
        }
        if (art.skySwords) {
            triggerSkySwordRain("srPlayerStage", art.skySwords, art.skySwordMode || "rain", landedHits === 0)
        }
        if (landedHits > 0) {
            triggerSeniorBattleAnim("srPlayerSprite", "anim-hit-shake", PLAYER_MUDRA_SRC, PLAYER_READY_SRC)
            triggerSeniorBattleVfx("srPlayerVfxOverlay", "srPlayerVfxFx", art)
            showSeniorPopup("srPlayerDamagePopup", `-${format(totalDamage)}`, art.ultimate ? "dmg-crit" : "")
        } else {
            showSeniorPopup("srPlayerDamagePopup", "Dodged!", "dmg-dodge")
        }

        if (landedHits === 0) {
            s.lastLog = `Turn ${s.turn} · Senior Cultivator strikes with ${art.name} and you evade cleanly!`
        } else {
            const evadePart = dodgedHits > 0 ? ` (${dodgedHits} evaded)` : ""
            s.lastLog = `Turn ${s.turn} · Senior Cultivator uses ${art.name}! Took ${format(totalDamage)} damage${evadePart}.`
        }

        if (s.playerHp <= 0) {
            s.finished = true
            renderSeniorBattleHud()
            seniorBattleTimer = setTimeout(finishSeniorDefeat, Math.max(180, Math.round(950 / seniorBattleSpeed)))
            return
        }

        s.actor = "player"
        s.turn += 1
        renderSeniorBattleHud()
        scheduleNextSeniorTurn()
    }

    function renderSeniorBattleHud() {
        const s = seniorState
        if (!s || s.phase !== "battle") return
        const turnEl = document.getElementById("srBattleTurnBadge")
        if (turnEl) turnEl.textContent = `Turn ${s.turn}`
        const phaseEl = document.getElementById("srPhaseTag")
        if (phaseEl) phaseEl.textContent = s.enemyHp <= s.enemyMaxHp * 0.5 ? "Sword Tempest" : "Sword Master"
        const eFill = document.getElementById("srEnemyHpFill")
        if (eFill) eFill.style.width = `${Math.max(0, Math.min(100, (s.enemyHp / s.enemyMaxHp) * 100))}%`
        const eText = document.getElementById("srEnemyHpText")
        if (eText) eText.textContent = `HP ${format(s.enemyHp)} / ${format(s.enemyMaxHp)}`
        const eStatus = document.getElementById("srEnemyStatusTag")
        if (eStatus) {
            eStatus.textContent = s.enemyChargingUlt
                ? "Gathering Tempest!"
                : (s.enemyGuardTurns > 0 ? "Cloud Guard" : (s.enemyShatterTurns > 0 ? "Guard Shattered" : "Ready"))
        }

        const pRealm = document.getElementById("srPlayerRealmTag")
        if (pRealm) pRealm.textContent = s.realmName
        const pFill = document.getElementById("srPlayerHpFill")
        if (pFill) pFill.style.width = `${Math.max(0, Math.min(100, (s.playerHp / s.playerMaxHp) * 100))}%`
        const pText = document.getElementById("srPlayerHpText")
        if (pText) pText.textContent = `HP ${format(s.playerHp)} / ${format(s.playerMaxHp)}`
        const pStatus = document.getElementById("srPlayerStatusTag")
        if (pStatus) pStatus.textContent = s.playerGuard > 0 ? "Qi Guard" : "Focused"
        const mFill = document.getElementById("srPlayerMomentumFill")
        if (mFill) mFill.style.width = `${s.playerMomentum}%`
        const mText = document.getElementById("srPlayerMomentumText")
        if (mText) mText.textContent = `${s.playerMomentum}%`

        const logEl = document.getElementById("srBattleLogText")
        if (logEl) logEl.textContent = s.lastLog
        const nextEl = document.getElementById("srBattleNextText")
        if (nextEl) {
            const nextArt = s.actor === "player" ? getNextSeniorPlayerArt(s) : getNextSeniorEnemyArt(s)
            nextEl.textContent = s.actor === "player"
                ? `Next Monk Art: ${nextArt.name}`
                : (s.enemyChargingUlt ? "Incoming: Ten-Thousand Sword Tempest!" : `Incoming Sword Art: ${nextArt.name}`)
        }
    }

    function toggleSeniorBattleSpeed() {
        const idx = ENCOUNTER_BATTLE_SPEEDS.indexOf(seniorBattleSpeed)
        seniorBattleSpeed = ENCOUNTER_BATTLE_SPEEDS[(idx + 1) % ENCOUNTER_BATTLE_SPEEDS.length]
        const btn = document.getElementById("srBattleSpeedBtn")
        if (btn) btn.textContent = `Speed: ${seniorBattleSpeed}x`
    }

    function toggleSeniorBattleSubpanel(mode) {
        const panel = document.getElementById("srBattleSubPanel")
        if (!panel) return
        if (activeSeniorSubpanel === mode && !panel.classList.contains("hidden")) {
            activeSeniorSubpanel = null
            panel.classList.add("hidden")
            return
        }
        activeSeniorSubpanel = mode
        panel.replaceChildren()
        if (mode === "arts") {
            const heading = document.createElement("div")
            heading.innerHTML = "<strong>Monk Cultivation Arts:</strong>"
            panel.appendChild(heading)
            getMonkArtsList().forEach(art => {
                const line = document.createElement("div")
                line.textContent = `• ${art.name} (${art.tag}): ${art.description}`
                panel.appendChild(line)
            })
        } else if (seniorState) {
            const s = seniorState
            const defPct = Math.round((s.enemyDefense + (s.enemyGuardTurns > 0 ? 0.18 : 0) - (s.enemyShatterTurns > 0 ? 0.15 : 0)) * 100)
            ;[
                `Monk Strength: ${format(s.playerStrength)} · Dodge: ${Math.round(s.playerDodge * 100)}%`,
                `Monk Guard: ${Math.round(s.playerGuard * 100)}% · Dao Momentum: ${s.playerMomentum}%`,
                `Senior Defense: ${Math.max(0, defPct)}% · Mandatory Peak Duel`,
            ].forEach(txt => {
                const line = document.createElement("div")
                line.textContent = txt
                panel.appendChild(line)
            })
        }
        panel.classList.remove("hidden")
    }

    function finishSeniorVictory() {
        if (!seniorState) return
        const s = seniorState
        s.phase = "win"
        s.finished = true
        clearEncounterTimers()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("senior")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("senior-win")

        const ownedSeniorNames = new Set((gameData.inventory || []).map(inv => inv?.forged?.baseName || inv?.name).filter(Boolean))
        let picked = null
        if (typeof window.rollRandomRelic === "function") {
            picked = window.rollRandomRelic({ source: "senior-cultivator", excludeNames: ownedSeniorNames, staticChance: 0.05 })
        } else {
            const seniorItems = huntItemData.filter(item => item.eventSource === "senior-cultivator")
            const unowned = seniorItems.filter(item => !ownedSeniorNames.has(item.name))
            picked = unowned.length > 0 ? unowned[Math.floor(Math.random() * unowned.length)] : null
        }
        if (picked) {
            addInventoryItem(picked, false)
            s.victoryItem = picked
        } else {
            const bonusCoins = Math.max(50000, Math.round((gameData.currentJob?.getIncome() || 50) * 120))
            gameData.coins += bonusCoins
            addLifetimeCoins(bonusCoins)
            s.victoryItem = { name: `${format(bonusCoins)} Spirit Stones`, description: "You hold every Senior relic in the archive, so he rewards you in stones." }
        }
        s.stageResult = adjustStages(2)
        renderInventory()
        updateUI()
        addStoryEntry(`Defeated the Senior Cultivator! Gained ${s.victoryItem.name} and advanced 2 stages to ${s.stageResult.afterRealm} (Stage ${s.stageResult.afterStage}).`, "event")
        showToast(`Item Received: ${s.victoryItem.name} & +2 Stages!`)
        saveGameData()

        const battleShell = document.getElementById("seniorBattleShell")
        const stage = document.getElementById("seniorStage")
        const img = document.getElementById("seniorChallengeImg")
        if (battleShell) battleShell.classList.add("hidden")
        if (img) img.src = SR_SPRITES.dying
        if (stage) {
            stage.classList.remove("hidden")
            stage.className = "enc-scene sr-scene phase-win phase-dying"
            pulseReactionClass(stage, "enc-flash-right")
        }
        renderSeniorView()
    }

    function finishSeniorDefeat() {
        if (!seniorState) return
        const s = seniorState
        s.phase = "loss"
        s.finished = true
        clearEncounterTimers()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("senior")
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("senior-fail")

        const battleShell = document.getElementById("seniorBattleShell")
        const stage = document.getElementById("seniorStage")
        const img = document.getElementById("seniorChallengeImg")
        if (battleShell) battleShell.classList.add("hidden")
        if (img) img.src = SR_SPRITES.challenge
        if (stage) {
            stage.classList.remove("hidden")
            stage.className = "enc-scene sr-scene phase-loss"
            pulseReactionClass(stage, "enc-flash-wrong")
        }
        renderSeniorView()
    }

    function chooseSeniorPenalty(choice) {
        if (!seniorState || seniorState.phase !== "loss") return
        if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("senior-penalty")
        if (choice === "stages") {
            const res = adjustStages(-5)
            seniorState.lossText = `Cultivation crippled: ${res.beforeRealm} (Stage ${res.beforeStage}) to ${res.afterRealm} (Stage ${res.afterStage}).`
            addStoryEntry(`Lost to the Senior Cultivator and dropped 5 stages from ${res.beforeRealm} (Stage ${res.beforeStage}) to ${res.afterRealm} (Stage ${res.afterStage}).`, "event")
            showToast("Lost 5 cultivation stages.", true)
        } else {
            const count = gameData.inventory.length
            gameData.inventory = []
            renderInventory()
            seniorState.lossText = `Surrendered ${count} item${count === 1 ? "" : "s"} from your inventory to spare your realm.`
            addStoryEntry(`Lost to the Senior Cultivator and surrendered all ${count} inventory items.`, "event")
            showToast(`Surrendered all ${count} items.`, true)
        }
        seniorState.phase = "loss-done"
        updateUI()
        saveGameData()
        const img = document.getElementById("seniorChallengeImg")
        if (img) img.src = SR_SPRITES.challenge
        renderSeniorView()
    }

    function closeSeniorCultivator() {
        if (seniorState && (seniorState.phase === "intro" || seniorState.phase === "battle" || seniorState.phase === "loss")) {
            return
        }
        clearEncounterTimers()
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
        const battleShell = document.getElementById("seniorBattleShell")
        const stage = document.getElementById("seniorStage")
        if (battleShell) battleShell.classList.add("hidden")
        if (stage) stage.classList.remove("hidden")
        const dialog = document.getElementById("seniorDialog")
        if (dialog?.open) dialog.close()
        const srImgReset = document.getElementById("seniorChallengeImg")
        if (srImgReset) setEncounterImgSrc(srImgReset, SR_SPRITES.challenge)
        const srEnemyReset = document.getElementById("srEnemySprite")
        if (srEnemyReset) setEncounterImgSrc(srEnemyReset, SR_SPRITES.battleReady)
        const srPlayerReset = document.getElementById("srPlayerSprite")
        if (srPlayerReset) setEncounterImgSrc(srPlayerReset, PLAYER_READY_SRC)
        activeEncounter = null
        seniorState = null
        if (typeof window.startMinorEventEncounterCooldown === "function") window.startMinorEventEncounterCooldown()
        saveGameData()
    }

    function renderSeniorView() {
        const body = document.getElementById("seniorBody")
        if (!body || !seniorState) return
        const s = seniorState

        if (s.phase === "intro") {
            body.innerHTML = `
                <div class="sr-calligraphy-center">
                    <span class="sr-cal-hanzi">劍道前輩</span>
                    <span id="seniorTitle" class="sr-cal-sub">Senior Cultivator</span>
                </div>
                <p id="srChallengePrompt" class="sr-challenge-question">Will you fight me?</p>
                <div class="sr-challenge-actions">
                    <button type="button" class="enc-btn enc-btn-danger sr-btn-decline" id="seniorDeclineBtn">Decline</button>
                    <button type="button" class="enc-btn enc-btn-gold sr-btn-accept" id="seniorAcceptBtn">Accept</button>
                </div>
            `
            body.querySelector("#seniorDeclineBtn")?.addEventListener("click", handleSeniorDeclineClick)
            body.querySelector("#seniorAcceptBtn")?.addEventListener("click", startSeniorDuel)
        } else if (s.phase === "let-go") {
            body.innerHTML = `
                <div class="sr-calligraphy-center sr-cal-compact">
                    <span class="sr-cal-hanzi">劍道前輩</span>
                    <span id="seniorTitle" class="sr-cal-sub">Senior Cultivator</span>
                </div>
                <p class="sr-whisper">"Hmph... I mistook a timid sparrow for a dragon. Leave my sight."</p>
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-shadow" id="seniorDoneBtn">Walk Away</button>
                </div>
            `
            body.querySelector("#seniorDoneBtn")?.addEventListener("click", closeSeniorCultivator)
        } else if (s.phase === "win") {
            const item = s.victoryItem
            const itemHtml = item && item.tier ? `
                <div class="enc-reward-item-chip tier-${(item.tier || "common").toLowerCase().replace(/[^a-z]/g, "")}">
                    <span class="enc-reward-item-icon">${getRelicIconSvg(item.name, item.tier)}</span>
                    <div class="enc-reward-item-meta">
                        <strong>${item.name}</strong>
                        <span>${item.tier} · Senior Relic</span>
                    </div>
                </div>
            ` : (item ? `<div class="enc-float-result is-win"><strong>${item.name}</strong><span>${item.description || ""}</span></div>` : "")
            body.innerHTML = `
                <div class="sr-calligraphy-center sr-cal-compact">
                    <span id="seniorTitle" class="sr-cal-sub">Senior Cultivator</span>
                </div>
                <p class="sr-whisper sr-dying-quote">"Ugh... sixty years of sword intent, shattered by a junior's palm... Take this relic... and go."</p>
                ${itemHtml}
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-gold" id="seniorDoneBtn">Leave him</button>
                </div>
            `
            body.querySelector("#seniorDoneBtn")?.addEventListener("click", closeSeniorCultivator)
        } else if (s.phase === "loss") {
            body.innerHTML = `
                <div class="sr-calligraphy-center sr-cal-compact">
                    <span class="sr-cal-hanzi">劍道前輩</span>
                    <span id="seniorTitle" class="sr-cal-sub">Senior Cultivator</span>
                </div>
                <p class="sr-whisper">"You fall short, junior. Choose the toll you pay before I spare your life!"</p>
                <div class="sr-penalty-grid">
                    <button type="button" class="sr-penalty-seal" id="srLoseStagesBtn">
                        <strong>Deduct 5 Stages</strong>
                        <span>Rolls back into the previous realm if below Stage 1.</span>
                    </button>
                    <button type="button" class="sr-penalty-seal" id="srLoseItemsBtn">
                        <strong>Lose All Items</strong>
                        <span>Surrender all ${gameData.inventory.length} items from your inventory.</span>
                    </button>
                </div>
            `
            body.querySelector("#srLoseStagesBtn")?.addEventListener("click", () => chooseSeniorPenalty("stages"))
            body.querySelector("#srLoseItemsBtn")?.addEventListener("click", () => chooseSeniorPenalty("items"))
        } else if (s.phase === "loss-done") {
            body.innerHTML = `
                <div class="enc-float-result is-loss">
                    <strong>Defeat Settled</strong>
                    <span>${s.lossText}</span>
                </div>
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-danger" id="seniorDoneBtn">Return</button>
                </div>
            `
            body.querySelector("#seniorDoneBtn")?.addEventListener("click", closeSeniorCultivator)
        }
    }

    function bindEncounterDialogGuards() {
        // Predictive JIT loading is triggered on zone entry, event approach, and encounter open.

        const seniorDialog = document.getElementById("seniorDialog")
        if (seniorDialog) {
            seniorDialog.addEventListener("cancel", event => {
                if (seniorState && (seniorState.phase === "intro" || seniorState.phase === "battle" || seniorState.phase === "loss")) {
                    event.preventDefault()
                }
            })
        }
        document.getElementById("srBattleSpeedBtn")?.addEventListener("click", toggleSeniorBattleSpeed)
        document.getElementById("srBattleArtsBtn")?.addEventListener("click", () => toggleSeniorBattleSubpanel("arts"))
        document.getElementById("srBattleStatsBtn")?.addEventListener("click", () => toggleSeniorBattleSubpanel("stats"))

        document.getElementById("dmBattleSpeedBtn")?.addEventListener("click", toggleDmBattleSpeed)
        document.getElementById("dmBattleArtsBtn")?.addEventListener("click", () => toggleDmBattleSubpanel("arts"))
        document.getElementById("dmBattleStatsBtn")?.addEventListener("click", () => toggleDmBattleSubpanel("stats"))
        document.getElementById("dmEyesOverlay")?.addEventListener("click", closeDarkMerchantEyesOverlay)

        const dmDialog = document.getElementById("darkMerchantDialog")
        if (dmDialog) {
            dmDialog.addEventListener("cancel", event => {
                if (dmState?.phase === "battle" || dmEyesMode === "duel") {
                    event.preventDefault()
                }
            })
            dmDialog.addEventListener("close", () => {
                const wasDm = activeEncounter === "dark-merchant"
                if (wasDm) activeEncounter = null
                openPouchIndex = -1
                dmEyesMode = null
                dmState = null
                document.getElementById("darkMerchantStage")?.classList.remove("dm-is-peeking", "hidden")
                document.getElementById("dmEyesOverlay")?.classList.add("hidden")
                document.getElementById("darkMerchantBattleShell")?.classList.add("hidden")
                document.getElementById("dmDuelOutcome")?.classList.add("hidden")
                clearEncounterTimers()
                if (wasDm && typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
                if (typeof gameData !== "undefined" && gameData.pendingExtremeEncounter === "dark-merchant") {
                    gameData.pendingExtremeEncounter = null
                    if (typeof saveGameData === "function") saveGameData()
                }
                if (typeof window.startMinorEventEncounterCooldown === "function") window.startMinorEventEncounterCooldown()
                updateExtremeScheduleReadout()
            })
            const dmStage = document.getElementById("darkMerchantStage")
            dmStage?.addEventListener("click", ev => {
                if (openPouchIndex < 0) return
                if (ev.target.closest(".dm-pouch-slot") || ev.target.closest("#darkMerchantPopover") || ev.target.closest("#darkMerchantShop")) return
                openPouchIndex = -1
                setMerchantMood("scoff", "\"Keeping your Spirit Stones guarded? Smart... perhaps.\"", "dm-react-scoff")
                if (typeof window.playEncounterSfx === "function") window.playEncounterSfx("merchant-pouch-close")
                updatePouchOpenStates()
            })
        }
        const trDialog = document.getElementById("tricksterDialog")
        if (trDialog) {
            trDialog.addEventListener("close", () => {
                const wasTr = activeEncounter === "trickster-cultivator"
                if (wasTr) activeEncounter = null
                clearEncounterTimers()
                if (wasTr && typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
                if (typeof gameData !== "undefined" && gameData.pendingExtremeEncounter === "trickster-cultivator") {
                    gameData.pendingExtremeEncounter = null
                    if (typeof saveGameData === "function") saveGameData()
                }
                if (typeof window.startMinorEventEncounterCooldown === "function") window.startMinorEventEncounterCooldown()
                updateExtremeScheduleReadout()
            })
        }
        const srDialogClose = document.getElementById("seniorDialog")
        if (srDialogClose) {
            srDialogClose.addEventListener("close", () => {
                const wasSr = activeEncounter === "senior-cultivator"
                if (wasSr) activeEncounter = null
                clearEncounterTimers()
                if (wasSr && typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")
                if (typeof gameData !== "undefined" && gameData.pendingExtremeEncounter === "senior-cultivator") {
                    gameData.pendingExtremeEncounter = null
                    if (typeof saveGameData === "function") saveGameData()
                }
                if (typeof window.startMinorEventEncounterCooldown === "function") window.startMinorEventEncounterCooldown()
                updateExtremeScheduleReadout()
            })
        }
        updateExtremeScheduleReadout()
    }

    window.advanceExtremeEvents = advanceExtremeEvents
    window.triggerExtremeEvent = triggerExtremeEvent
    window.resumePendingEncounter = resumePendingEncounter
    window.isExtremeEncounterActive = isCurrentEncounterActive
    window.closeDarkMerchant = closeDarkMerchant
    window.closeDarkMerchantEyesOverlay = closeDarkMerchantEyesOverlay
    window.closeTricksterCultivator = closeTricksterCultivator
    window.closeSeniorCultivator = closeSeniorCultivator
    window.updateExtremeScheduleReadout = updateExtremeScheduleReadout
    window.getEncounterRelicIconSvg = getRelicIconSvg
    window.preloadEncounterPool = preloadEncounterPool
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bindEncounterDialogGuards)
    } else {
        bindEncounterDialogGuards()
    }
})()
