// Three Extreme Major Events (randomly triggered twice every 20 years starting at age 15)
// 1. Dark Merchant: True living-shadow sumi-e sprite + right-side Chinese calligraphy + live mood reactions + floating openable pouches
// 2. Trickster Cultivator: Monochrome sumi-e sprite + right-side Chinese calligraphy + 3 rotating VFX entrances + live face swaps + "to" stage text
// 3. Senior Cultivator: Stretched full-height challenge intro (no stats, Decline reaction, Accept -> automatic Boss-style duel)
(function() {
    "use strict"

    const START_AGE = 15
    const WINDOW_YEARS = 20
    const WINDOW_DAYS = WINDOW_YEARS * 365
    const EVENTS_PER_WINDOW = 2
    const EVENT_GAP_YEARS = 5
    const EVENT_GAP_DAYS = EVENT_GAP_YEARS * 365
    const PER_TYPE_GAP_YEARS = 10
    const PER_TYPE_GAP_DAYS = PER_TYPE_GAP_YEARS * 365
    const EXTREME_TYPES = ["dark-merchant", "trickster-cultivator", "senior-cultivator"]

    const DM_SPRITES = {
        idle: "assets/images/dm_idle_v3.png?v=3",
        open: "assets/images/dm_open_v3.png?v=3",
        pleased: "assets/images/dm_open_v3.png?v=3",
        scoff: "assets/images/dm_idle_v3.png?v=3",
        peek: "assets/images/dm_peek_v3.png?v=3",
    }

    const TR_SPRITES = {
        smirk: "assets/images/tr_smirk_v2.png?v=2",
        laugh: "assets/images/tr_laugh_v2.png?v=2",
        impressed: "assets/images/tr_bow_v2.png?v=2",
        bow: "assets/images/tr_bow_v2.png?v=2",
    }

    const SR_SPRITES = {
        challenge: "assets/images/sr_challenge_v2.png?v=2",
        angry: "assets/images/sr_angry_v3.png?v=4",
        disappointed: "assets/images/sr_disappointed_v3.png?v=3",
        strike: "assets/images/sr_strike_v3.png?v=3",
        throw: "assets/images/sr_throw_v3.png?v=3",
        intent: "assets/images/sr_intent_v3.png?v=3",
        hurt: "assets/images/sr_challenge_v2.png?v=2",
        dying: "assets/images/sr_dying_v3.png?v=3",
        defeat: "assets/images/sr_dying_v3.png?v=3",
    }

    const DM_PEEK_MODES = [
        {
            cls: "peek-left-grip",
            lines: [
                "\"You're not stealing them, right?\"",
                "\"Easy with those mortal fingers, junior.\"",
                "\"Eyes only until Spirit Stones hit the pouch!\"",
            ],
        },
        {
            cls: "peek-right-grip",
            lines: [
                "\"Counting every stat twice? Looking isn't buying!\"",
                "\"You're not planning to slip that up your sleeve, are you?\"",
                "\"Touch lightly... that relic has sharp teeth.\"",
            ],
        },
        {
            cls: "peek-low-crouch",
            lines: [
                "\"Psst... take it before Heaven notices it exists.\"",
                "\"You're staring mighty hard... planning a heist on a ghost?\"",
                "\"A fair price for a forbidden thing, don't you think?\"",
            ],
        },
    ]

    const DM_IDLE_WHISPERS = [
        "\"Still window-shopping in the mist, junior?\"",
        "\"Four pouches, four secrets... and my patience thins.\"",
        "\"My shadow arms grow stiff holding these bags for you.\"",
        "\"Tap a pouch before the night wind claims them back.\"",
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

    const PLAYER_READY_SRC = typeof MONK_READY_IMG !== "undefined" ? MONK_READY_IMG : "assets/images/monk_player_ready.png"
    const PLAYER_STRIKE_SRC = typeof MONK_STRIKE_IMG !== "undefined" ? MONK_STRIKE_IMG : "assets/images/monk_player_strike.png"
    const PLAYER_KICK_SRC = typeof MONK_KICK_IMG !== "undefined" ? MONK_KICK_IMG : "assets/images/monk_player_kick.png"
    const PLAYER_MUDRA_SRC = typeof MONK_MUDRA_IMG !== "undefined" ? MONK_MUDRA_IMG : "assets/images/monk_player_mudra.png"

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
            poseSrc: SR_SPRITES.strike,
            anim: "anim-enemy-lunge",
            vfx: "vfx-burst-obsidian",
            multiplier: 0.98,
        },
        {
            id: "gale-step-thrust",
            name: "Flying Jian Cast",
            tag: "Thrown Sword",
            description: "Hurls a spinning spirit jian trailing fierce qi across the arena (1.12x).",
            poseSrc: SR_SPRITES.throw,
            anim: "anim-enemy-echo",
            fx: "fx-cleave",
            multiplier: 1.12,
            pierce: true,
        },
        {
            id: "crosswind-slash",
            name: "Crosswind Double Slash",
            tag: "2-Strike Flurry",
            description: "Twin diagonal sword arcs (0.58x each, dodged per slash).",
            poseSrc: SR_SPRITES.strike,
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
            poseSrc: SR_SPRITES.intent,
            anim: "anim-guard-pulse",
            fx: "fx-shield",
            multiplier: 0.78,
            guardTurns: 1,
        },
        {
            id: "crimson-peak-cleft",
            name: "Sky-Splitting Jian Throw",
            tag: "Heavy Piercing Arc",
            description: "Sends his blade arcing downward like a falling star to split stone and Qi (1.28x, pierces guard).",
            poseSrc: SR_SPRITES.throw,
            anim: "anim-enemy-descend",
            vfx: "vfx-burst-crimson",
            fx: "fx-slam",
            multiplier: 1.28,
            pierce: true,
        },
        {
            id: "nine-heaven-sword-chains",
            name: "Nine-Heaven Sword Array",
            tag: "3-Blade Formation",
            description: "Summons 3 phantom blades hovering behind his shoulder (0.44x each).",
            poseSrc: SR_SPRITES.intent,
            anim: "anim-enemy-chains",
            fx: "fx-chains",
            hits: 3,
            multiplier: 0.44,
        },
        {
            id: "ten-thousand-sword-tempest",
            name: "Ten-Thousand Sword Tempest",
            tag: "Grandmaster Finale",
            description: "Looses a full storm of conjured sword intent across the mountain peak (1.58x, pierces guard).",
            poseSrc: SR_SPRITES.throw,
            anim: "anim-enemy-ult",
            vfx: "vfx-burst-gold",
            fx: "fx-slam",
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
        {
            q: "A cultivator climbs ten thousand steps with a full gourd. Each morning he pours half away to lighten his burden, yet the gourd never empties. What does the gourd hold?",
            options: ["Patience and Dao intent", "Spirit spring water", "Stolen demon ash", "Golden elixir pills"],
            correct: 0,
            winLine: "Sharp mind! True cultivation grows lighter the more greed you empty from the heart.",
            loseLine: "Too greedy, little cultivator. You clung to matter and missed the Dao."
        },
        {
            q: "Two elders meditate beside a frozen stream. One strikes the ice to force it to flow; the other waits for spring. Which reaches the ocean first?",
            options: ["The one who strikes hardest", "Neither leaves the bank", "The one who waits in stillness", "The elder who sells the ice"],
            correct: 2,
            winLine: "Haha! Forcing the river breaks your own fist. Harmony flows farther than pride.",
            loseLine: "Hah! Shattering ice only gives you cold hands and a cracked foundation."
        },
        {
            q: "I shine brightest inside the darkest cave, burn without firewood, and fade the moment you try to lock me in a jade box. What am I?",
            options: ["A Spirit Lantern", "A sudden Epiphany", "Thunderfire Ore", "Blood Qi"],
            correct: 1,
            winLine: "Bravo! Insight cannot be hoarded or caged; it lives only in the moment you awaken.",
            loseLine: "Wrong! Lock fire in jade and you only keep warm dust."
        },
        {
            q: "A thief steals a hundred spirit stones from a master, yet the master thanks him and laughs. Why?",
            options: ["The stones were fake", "The thief dropped a relic", "The master shed a worldly attachment", "The thief was weaker"],
            correct: 2,
            winLine: "Delightful! Losing stones weighs nothing against unburdening the spirit.",
            loseLine: "No, no! A master doesn't count copper while crossing the sky."
        },
        {
            q: "Between the sword that never misses and the step that is never struck, which survives ten centuries of tribulation?",
            options: ["The sword that never misses", "Both shatter in year ten", "The step that is never struck", "Whichever is forged of gold"],
            correct: 2,
            winLine: "Clever eyes! Victory without taking a blow outlives the sharpest steel.",
            loseLine: "Even immortal blades dull under lightning; avoiding the blow endures."
        },
        {
            q: "Which is heavier on a cultivator's shoulders: a mountain of bronze armor, or a single unspoken regret?",
            options: ["The mountain of bronze", "An unspoken regret", "Ten thousand spirit beasts", "Both weigh nothing at Foundation"],
            correct: 1,
            winLine: "Well spoken! You can drop bronze in a breath, but regret steals a thousand years.",
            loseLine: "Muscles can lift bronze; only clarity lifts the heart."
        },
        {
            q: "A phoenix burns to ash only to rise stronger. What must a cultivator burn before every true breakthrough?",
            options: ["Their alchemy furnace", "Their old limits and doubt", "Their sect robes", "Their entire city"],
            correct: 1,
            winLine: "Yes! Every stage is a small rebirth where yesterday's limits turn to ash.",
            loseLine: "Burn your robes and you'll only catch a cold on the summit."
        },
        {
            q: "When thunder clouds gather above your head, the sky strikes without hatred or mercy. Why does heaven test cultivators?",
            options: ["To steal their spirit stones", "To refine what is impure", "Because it hates mortals", "To entertain passing gods"],
            correct: 1,
            winLine: "Exactly! Lightning hammers dross from jade so only the true core remains.",
            loseLine: "Heaven holds no grudge against ants. It simply burns away what is weak."
        },
        {
            q: "What grows wider every time you share it with a rival, yet shrinks whenever you hide it in silence?",
            options: ["A spirit stone treasury", "Understanding of the Dao", "A secret treasure map", "Your enemy's army"],
            correct: 1,
            winLine: "Aha! Sparring with ideas sharpens both blades. You earned my favor.",
            loseLine: "Hoarding only shrinks your horizon into a tiny dark well."
        },
        {
            q: "A mortal asks for immortality in a single day. The hermit hands him a broom and tells him to sweep fallen leaves. What lesson lies in the broom?",
            options: ["Cleanliness earns spirit stones", "Small daily discipline builds eternity", "Leaves hide rare herbs", "Immortals love chores"],
            correct: 1,
            winLine: "Hahaha! Every grand Dao stands upon ten thousand quiet sweeps.",
            loseLine: "Hmph, you looked for treasure in the dirt and missed the hand holding the broom."
        },
        {
            q: "A blind swordsman crosses a bamboo bridge in howling gale while four sighted youths tumble below. How did he cross?",
            options: ["He tied himself to a crane", "He listened to the wind instead of his fear", "His sword dragged him across", "The youths pushed him over first"],
            correct: 1,
            winLine: "Precisely! Sight deceives when terror fills your eyes; stillness hears the path.",
            loseLine: "No crane rescues an unsteady heart on narrow bamboo."
        },
        {
            q: "Three alchemists brew the same pill. The first counts every breath, the second prays to ancestors, and the third watches the flame turn azure. Who succeeds?",
            options: ["The one who reads the flame's timing", "The one praying loudest", "All three explode together", "The one with the costliest cauldron"],
            correct: 0,
            winLine: "Clever! Alchemy answers truth in the fire, not flattery on the tongue.",
            loseLine: "Flames don't care how loud your prayers are when the pill scorches!"
        },
        {
            q: "You stand before a sealed bronze gate with no lock, no keyhole, and no hinges. How does a true cultivator open it?",
            options: ["Shatter it with blood qi", "Walk around and see there are no walls", "Dig beneath it for a decade", "Bribe the gate spirit with pills"],
            correct: 1,
            winLine: "Hoho! Half the cages mortals weep before have no walls on either side.",
            loseLine: "Banging your forehead on bronze when the sky is wide open!"
        },
        {
            q: "A river bends around every boulder without cursing the stone, yet after a thousand years the boulder vanishes. Why?",
            options: ["A giant swallowed the rock", "Patient softness wears down rigid force", "Sunlight melted the granite", "The river dried up first"],
            correct: 1,
            winLine: "Good! Unyielding steel snaps; patient water reshapes valleys.",
            loseLine: "A rock doesn't flee from thunder, yet rain turns it to sand."
        },
        {
            q: "An apprentice asks how many bowls of qi fit inside a human dantian. His master places an empty cup in the rain. What is the master showing?",
            options: ["Buy a larger ceramic cup", "Stop measuring and keep receiving", "Rainwater ruins purity", "Cultivators shouldn't drink tea"],
            correct: 1,
            winLine: "Well read! A petty gauge cannot measure an ocean that keeps pouring.",
            loseLine: "If you stare at the rim, you spill the rain right beside you."
        },
        {
            q: "What belongs entirely to you at birth, is stolen bit by bit by worry, and can only be lengthened through mastery of self?",
            options: ["Your sect crest", "Your mortal lifespan", "Your storage ring", "Your master's robe"],
            correct: 1,
            winLine: "Indeed! Breath squandered in panic buys nothing, while serene years bloom.",
            loseLine: "A ring stays in your pocket long after your hair turns white!"
        },
        {
            q: "A demon offers to double your strength tonight if you surrender tomorrow's memories. Why does a wise sage walk away?",
            options: ["Without memory, victory belongs to a stranger", "Demons forge dull weapons", "Tomorrow has better weather", "Demons charge too many stones"],
            correct: 0,
            winLine: "Sharp! Power without knowing who you are makes you the demon's puppet.",
            loseLine: "What use is a mountain of muscle to a puppet with an empty skull?"
        },
        {
            q: "Which burns away faster in a duel: armor forged from star-iron, or a stance built on borrowed arrogance?",
            options: ["Star-iron armor", "Borrowed arrogance", "Both last equally long", "Silk sleeves burn first"],
            correct: 1,
            winLine: "Haha! Pride folds at the first true strike; earn every inch yourself.",
            loseLine: "Star-iron endures flames, while false confidence cracks at the first spark."
        },
        {
            q: "Two monks argue whether the temple banner moves or the wind moves. What would the wandering Daoist answer?",
            options: ["Only your restless minds are moving", "The silk banner pulls the wind", "Neither moves without stones", "Burn the banner and sleep"],
            correct: 0,
            winLine: "Splendid! When the mind is still, banners and gales sit neatly in their place.",
            loseLine: "Arguing about wind while letting your thoughts blow away!"
        },
        {
            q: "You plant a spirit seed in ash and water it with patience; your rival plants his in gold dust and waters it with rage. Whose tree bears fruit?",
            options: ["Yours, from patient ash", "Your rival's gold-fed tree", "Neither grows in soil", "Whoever shouts louder"],
            correct: 0,
            winLine: "True! Ash nourishes roots, while rage poisons every spring.",
            loseLine: "Gold gleams brightly above dead roots!"
        },
        {
            q: "If ten masters agree on the same lie and one novice whispers the quiet truth, how many steps are needed to reach the Dao?",
            options: ["Follow the ten loud masters", "Follow the single quiet truth", "Invent a twelfth lie", "Flip a spirit coin"],
            correct: 1,
            winLine: "Fearless answer! Crowds cannot bend the heavens with applause.",
            loseLine: "Following nine blind elders only ensures a grander fall off the cliff."
        },
        {
            q: "A bell hung in an empty hall rings clearly; stuffed with gold coins, it barely sighs. What lesson is hidden in the bronze?",
            options: ["Sell the coins for a flute", "Emptiness lets true resonance ring", "Iron bells beat bronze ones", "Close the hall windows"],
            correct: 1,
            winLine: "Haha! Clutter inside the spirit muffles heaven's clear note.",
            loseLine: "Stuff a bell with treasure and all you hear is a dull thud."
        },
        {
            q: "A fox and a crane race up Jade Peak. The fox sprints from shadow to shadow; the crane glides on one steady wind. Why does the crane arrive unharmed?",
            options: ["It wore heavier boots", "Rhythm beats frantic bursts over long journeys", "The fox got lost buying herbs", "Peak winds hate fur"],
            correct: 1,
            winLine: "Well judged! Steady breath climbs higher than desperate leaps.",
            loseLine: "Sprinting up a mountain only leaves you breathless halfway to the clouds!"
        },
        {
            q: "What blade becomes sharper the more it is sheathed in restraint, yet turns brittle every time it is swung in vanity?",
            options: ["Bronze cleaver", "Disciplined will", "Fire crystal spear", "Iron sickle"],
            correct: 1,
            winLine: "Sharp indeed! Tempered will shines brightest before it ever leaves the scabbard.",
            loseLine: "Steel chips on bone; only disciplined spirit sharpens in silence."
        },
        {
            q: "An immortal fisherman casts a straight barbless needle into the cloud sea. Why do wise dragons still swim toward him?",
            options: ["He uses gilded bait", "He forces nothing, so only willing fates draw near", "Dragons have poor eyesight", "The needle smells of blood"],
            correct: 1,
            winLine: "Haha! A barbless hook catches no greedy fool, only destined clarity.",
            loseLine: "Dragons aren't fooled by shinier worms; they honor unforced truth."
        },
        {
            q: "When you look into a deep well by moonlight, do you see the moon above, the water below, or the stillness between?",
            options: ["Only black mud", "The stillness between that reflects both", "Ten sunken silver coins", "Nothing without a torch"],
            correct: 1,
            winLine: "Clear sight! Ripple-free stillness holds heaven and earth in a single palm.",
            loseLine: "Stir the water searching for the sky and both moon and mirror shatter."
        },
        {
            q: "A beggar owns one cracked bowl and sleeps soundly; an emperor owns ten realms and sleeps with a dagger under his pillow. Who is richer in Dao?",
            options: ["The emperor's guard", "The beggar at peace", "The blacksmith", "Neither sleeps well"],
            correct: 1,
            winLine: "True! Peace of mind cannot be bought with ten provinces of tax.",
            loseLine: "Sleep guarded by dread is poverty dressed in silk!"
        },
        {
            q: "Why does the mountain pine stay green beneath winter frost while proud summer blossoms vanish overnight?",
            options: ["It hides underground", "Deep roots endure cold seasons gracefully", "Snow fears pine needles", "Blossoms migrate south"],
            correct: 1,
            winLine: "Wise! Quiet foundations mock blizzards that strip fleeting glory.",
            loseLine: "No blossom outruns winter just by strutting in July!"
        },
        {
            q: "One lamp lights a thousand others without losing a flicker of its flame. What in cultivation behaves the same way?",
            options: ["Spirit stone ore", "Wisdom passed from teacher to disciple", "A finite healing pill", "Stolen demon blood"],
            correct: 1,
            winLine: "Radiant answer! Sharing wisdom only fills the night with brighter dawns.",
            loseLine: "Divide a healing pill a thousand times and only dust remains!"
        },
        {
            q: "A hermit carves away useless stone until a dragon appears inside the cliff. Was the dragon sculpted, or merely uncovered?",
            options: ["Glued onto the mountain", "Already dwelling there beneath excess weight", "Painted after sunset", "Summoned by spirit tax"],
            correct: 1,
            winLine: "Brilliant! Refinement adds no fake wings; it peels away what hid your true form.",
            loseLine: "No chisel invents beauty that silence wasn't already holding!"
        },
        {
            q: "You stand at a forked trail in thick fog: one path smells of roasting meat and easy gold, the other of steep pine and cold rain. Which leads to the summit?",
            options: ["The steep pine and cold rain", "The banquet stall", "Walk in circles forever", "Build an inn at the fork"],
            correct: 0,
            winLine: "Haha! No mountain summit smells of lazy gravy. Onward you climb!",
            loseLine: "Stop at the warm soup stall and watch the summit disappear in the mist."
        },
        {
            q: "Before striking a drum, silence waits inside. After the beat fades, where does the thunder return?",
            options: ["Into your neighbor's barn", "Back into the same endless stillness", "Into the mallet handle", "It escapes to the moon"],
            correct: 1,
            winLine: "Cleanly answered! Power rises from quietude and rests right back within it.",
            loseLine: "Sound cannot be trapped in wood; it folds back into silence."
        },
    ]

    const POUCH_PALETTES = [
        { body: "#351d4d", shade: "#1b0e29", trim: "#e7b95f", glow: "#b374ff", gem: "#ffe296" },
        { body: "#1d3545", shade: "#0d1b26", trim: "#e5c372", glow: "#5ed6ff", gem: "#a4f0ff" },
        { body: "#4b1f2c", shade: "#250d16", trim: "#f0be67", glow: "#ff6d91", gem: "#ffd1dc" },
        { body: "#1c3d35", shade: "#0c201b", trim: "#e7c16a", glow: "#5ce8b3", gem: "#c4ffe8" },
    ]

    function getRelicIconSvg(name) {
        const key = String(name || "").toLowerCase()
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
                    ${getRelicIconSvg(item.name)}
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
        if (def.flatQiPerSec) rows.push({ label: "Passive Qi", value: `+${def.flatQiPerSec}/s` })
        if (def.flatQiPerSecPerAge) rows.push({ label: "Age Qi Scaling", value: `+${def.flatQiPerSecPerAge}/s per yr` })
        return rows
    }

    function buildFoundationStyleCard(item, opts = {}) {
        const rows = getItemStatsRows(item)
            .map(r => `<li><span class="enc-pop-label">${r.label}</span><span class="enc-pop-val">${r.value}</span></li>`)
            .join("")
        const footerHtml = opts.footerHtml || ""
        return `
            <div class="enc-pop-head">
                <div class="enc-pop-icon">${getRelicIconSvg(item.name)}</div>
                <div class="enc-pop-title-wrap">
                    <div class="enc-pop-title-row">
                        <h3 class="enc-pop-name">${item.name}</h3>
                        <span class="enc-pop-rarity">Mythical</span>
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
    let tricksterState = null
    let seniorState = null
    let seniorBattleTimer = null
    let seniorBattleSpeed = 1
    let activeSeniorSubpanel = null
    let lastTricksterRiddleIdx = -1
    const srPoseTimeouts = new Map()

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
        srPoseTimeouts.forEach(id => clearTimeout(id))
        srPoseTimeouts.clear()
    }

    function startIdleReactivityLoop(type) {
        if (idleLiveInterval) {
            clearInterval(idleLiveInterval)
            idleLiveInterval = null
        }
        idleStepTick = 0
        idleLiveInterval = setInterval(() => {
            if (activeEncounter !== type) return
            idleStepTick += 1
            if (type === "dark-merchant") {
                if (openPouchIndex >= 0) {
                    const bubble = document.getElementById("dmPeekBubble")
                    if (bubble && activePeekMode?.lines?.length) {
                        bubble.textContent = activePeekMode.lines[idleStepTick % activePeekMode.lines.length]
                    }
                } else {
                    const shopVisible = !document.getElementById("darkMerchantShop")?.classList.contains("hidden")
                    const introEl = document.getElementById("darkMerchantIntroText")
                    if (shopVisible && introEl) {
                        introEl.textContent = DM_IDLE_WHISPERS[idleStepTick % DM_IDLE_WHISPERS.length]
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
        }, 7000)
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

    function isAnyMajorDialogOpen() {
        if (isCurrentEncounterActive()) return true
        const openDialog = document.querySelector("dialog[open]")
        return Boolean(openDialog)
    }

    function ensureCooldownState() {
        if (typeof gameData === "undefined") return
        if (!Number.isFinite(gameData.extremeGapDaysRemaining) || gameData.extremeGapDaysRemaining < 0) {
            gameData.extremeGapDaysRemaining = 0
        }
        if (!gameData.extremeEventCooldowns || typeof gameData.extremeEventCooldowns !== "object") {
            gameData.extremeEventCooldowns = {}
        }
        for (const t of EXTREME_TYPES) {
            const val = gameData.extremeEventCooldowns[t]
            if (!Number.isFinite(val) || val < 0) gameData.extremeEventCooldowns[t] = 0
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
            el.textContent = `Starts randomly between age 15 and 35 (2 per 20 years, ${EVENT_GAP_YEARS}y min gap).${gapNote}${typeNote}`
            return
        }
        const upcoming = gameData.extremeEventQueue.find(e => !e.fired)
        if (upcoming) {
            const effectiveDay = Math.max(upcoming.day, gameData.days + gapDays)
            const yr = Math.floor(effectiveDay / 365)
            const day = Math.floor(effectiveDay - yr * 365)
            el.textContent = `Next encounter window: ~Age ${yr}, Day ${day} (2 per 20 yrs, ${EVENT_GAP_YEARS}y gap).${gapNote}${typeNote}`
        } else {
            const startDay = START_AGE * 365
            const nextWin = Math.max(0, gameData.extremeEventWindow) + 1
            const nextAge = START_AGE + nextWin * WINDOW_YEARS
            if (gameData.days < startDay) {
                el.textContent = `First 20-year window opens at Age 15 (${EVENT_GAP_YEARS}y gap between events).`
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
        if (!isAlive()) return
        ensureCooldownState()

        let stepDays = 0
        if (Number.isFinite(deltaDays) && deltaDays >= 0) {
            stepDays = deltaDays
        } else if (lastExtremeTickDay !== null && Number.isFinite(gameData.days)) {
            stepDays = Math.max(0, gameData.days - lastExtremeTickDay)
        }
        lastExtremeTickDay = gameData.days

        // Pause all gap cooldown counting while an event/encounter dialog is currently open
        if (isCurrentEncounterActive()) {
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
        if (!nextEntry) return
        nextEntry.fired = true
        const pickedType = pickEligibleEventType()
        triggerExtremeEvent(pickedType)
    }

    function triggerExtremeEvent(type) {
        if (typeof window.unlockAmbientMusic === "function") window.unlockAmbientMusic()
        clearEncounterTimers()
        startExtremeCooldowns(type)
        if (type === "dark-merchant") openDarkMerchant()
        else if (type === "trickster-cultivator") openTricksterCultivator()
        else if (type === "senior-cultivator") openSeniorCultivator()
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

    function openDarkMerchant() {
        const dialog = document.getElementById("darkMerchantDialog")
        if (!dialog) return
        activeEncounter = "dark-merchant"
        openPouchIndex = -1
        merchantPurchasedAny = false

        const allMerchantItems = huntItemData.filter(item => item.eventSource === "dark-merchant")
        const unowned = allMerchantItems
            .filter(item => !gameData.inventory.some(inv => inv.name === item.name))
            .sort(() => Math.random() - 0.5)
        const ownedPool = allMerchantItems
            .filter(item => gameData.inventory.some(inv => inv.name === item.name))
            .sort(() => Math.random() - 0.5)
        merchantStock = [...unowned, ...ownedPool].slice(0, 4).sort(() => Math.random() - 0.5)

        const stageEl = document.getElementById("darkMerchantStage")
        const shopEl = document.getElementById("darkMerchantShop")
        const arcEl = document.getElementById("darkMerchantBag")
        const popEl = document.getElementById("darkMerchantPopover")
        const introEl = document.getElementById("darkMerchantIntroText")
        const img = document.getElementById("darkMerchantImg")

        if (stageEl) stageEl.className = "enc-scene dm-scene phase-enter"
        if (arcEl) arcEl.classList.remove("is-ready")
        if (shopEl) shopEl.classList.add("hidden")
        if (popEl) {
            popEl.className = "enc-item-popover dm-peek-popover hidden"
            popEl.innerHTML = ""
        }
        if (img) img.src = DM_SPRITES.idle
        if (introEl) introEl.textContent = "Cold ink smoke gathers before your eyes..."

        renderDarkMerchantStock()
        if (!dialog.open) dialog.showModal()

        scheduleEnc(760, () => {
            if (activeEncounter !== "dark-merchant") return
            if (stageEl) stageEl.classList.add("phase-awake")
            if (arcEl) arcEl.classList.add("is-ready")
            if (shopEl) {
                shopEl.classList.remove("hidden")
                shopEl.classList.add("enc-reveal-up")
            }
            if (introEl && openPouchIndex < 0) {
                introEl.textContent = "\"Four shadow pouches await. Touch one to unseal its secret.\""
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

    function selectDarkMerchantPouch(idx) {
        if (activeEncounter !== "dark-merchant") return
        const opening = openPouchIndex !== idx
        openPouchIndex = opening ? idx : -1
        if (opening) {
            activePeekMode = pickNextPeekMode()
            const item = merchantStock[idx]
            const peekLine = activePeekMode.lines[0]
            setMerchantMood("open", peekLine || (item ? `\"Curious about the ${item.name}? Look closer...\"` : "\"Look inside, cultivator.\""), "dm-react-lean")
        } else {
            setMerchantMood("scoff", "\"Returning the seal already? Everything here demands a price.\"", "dm-react-scoff")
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
        const price = item.shadowPrice || 50000
        const canAfford = gameData.coins >= price
        const mode = activePeekMode || DM_PEEK_MODES[0]
        const peekText = owned
            ? "\"You already wear that shadow... putting it back?\""
            : mode.lines[Math.floor(Math.random() * mode.lines.length)]
        const footerHtml = `
            <div class="enc-pop-foot">
                <span class="enc-pop-price">${format(price)} SS</span>
                <button type="button" class="enc-btn enc-btn-shadow enc-pop-buy" ${owned ? "disabled" : ""}>
                    ${owned ? "Owned" : (canAfford ? "Buy Relic" : "Need More SS")}
                </button>
            </div>
        `
        const cardInner = buildFoundationStyleCard(item, {
            closable: true,
            subtitle: "Black Market Relic",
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
        void popEl.offsetWidth
        popEl.classList.add("enc-pop-in")

        popEl.querySelector(".enc-pop-close")?.addEventListener("click", ev => {
            ev.stopPropagation()
            openPouchIndex = -1
            setMerchantMood("scoff", "\"Closing the bag so soon?\"", "dm-react-scoff")
            updatePouchOpenStates()
        })
        const buyBtn = popEl.querySelector(".enc-pop-buy")
        if (buyBtn && !owned) {
            buyBtn.addEventListener("mouseenter", () => {
                const actor = document.getElementById("darkMerchantPeekActor")
                const bubble = document.getElementById("dmPeekBubble")
                if (actor) pulseReactionClass(actor, "dm-peek-twitch")
                if (bubble) {
                    bubble.textContent = canAfford
                        ? "\"Ooh, actually reaching for your coin purse?\""
                        : "\"Short on Spirit Stones? Don't tease a shadow!\""
                }
            })
            buyBtn.addEventListener("click", ev => {
                ev.stopPropagation()
                buyDarkMerchantItem(item.name)
            })
        }
    }

    function renderDarkMerchantStock() {
        const listEl = document.getElementById("darkMerchantGrid")
        const balanceEl = document.getElementById("darkMerchantBalance")
        if (balanceEl) balanceEl.textContent = format(gameData.coins)
        if (!listEl) return
        listEl.innerHTML = ""

        merchantStock.forEach((item, idx) => {
            const owned = gameData.inventory.some(inv => inv.name === item.name)
            const price = item.shadowPrice || 50000
            const canAfford = gameData.coins >= price
            const slot = document.createElement("div")
            slot.className = `dm-pouch-slot${owned ? " is-owned" : ""}${idx === openPouchIndex ? " is-open" : ""}${!owned && !canAfford ? " is-pricey" : ""}`
            slot.dataset.idx = String(idx)
            slot.style.setProperty("--bob-delay", `${(idx * -0.75).toFixed(2)}s`)
            slot.style.setProperty("--slot-idx", String(idx))

            slot.innerHTML = `
                <button type="button" class="dm-pouch-trigger" aria-expanded="${idx === openPouchIndex}" aria-label="Inspect pouch ${idx + 1}">
                    ${buildPouchSvg(item, idx)}
                </button>
                <button type="button" class="dm-buy-chip${owned ? " is-owned" : ""}" ${owned ? "disabled" : ""}>
                    ${owned ? "Owned" : `Buy &middot; ${format(price)}`}
                </button>
            `

            const trigger = slot.querySelector(".dm-pouch-trigger")
            trigger?.addEventListener("click", ev => {
                ev.stopPropagation()
                selectDarkMerchantPouch(idx)
            })
            trigger?.addEventListener("mouseenter", () => {
                if (activeEncounter !== "dark-merchant" || openPouchIndex >= 0) return
                setMerchantMood("open", `\"Touch the seal to inspect pouch ${idx + 1}...\"`, "dm-react-lean")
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

    function buyDarkMerchantItem(itemName) {
        const item = merchantStock.find(i => i.name === itemName)
        if (!item) return
        const price = item.shadowPrice || 50000
        if (gameData.inventory.some(inv => inv.name === item.name)) return
        if (gameData.coins < price) {
            const actor = document.getElementById("darkMerchantPeekActor")
            const bubble = document.getElementById("dmPeekBubble")
            if (actor) pulseReactionClass(actor, "dm-peek-twitch")
            if (bubble) bubble.textContent = "\"Empty pockets?! Put that back before I bite!\""
            setMerchantMood("scoff", "\"Empty pockets? Come back when your Spirit Stones weigh more.\"", "dm-react-scoff")
            showToast("Not enough Spirit Stones for this shadow relic.", true)
            return
        }
        gameData.coins -= price
        merchantPurchasedAny = true
        addInventoryItem(item, false)
        addStoryEntry(`Purchased ${item.name} from the Dark Merchant for ${format(price)} Spirit Stones.`, "event")
        showToast(`Acquired ${item.name}! Check Inventory to equip it.`)
        renderInventory()
        openPouchIndex = -1
        renderDarkMerchantStock()
        setMerchantMood("pleased", `\"Heheh... the ${item.name} leaves a cold shadow behind.\"`, "dm-react-pleased")
        updateUI()
        saveGameData()
    }

    function closeDarkMerchant() {
        const dialog = document.getElementById("darkMerchantDialog")
        const finishClose = () => {
            clearEncounterTimers()
            openPouchIndex = -1
            const popEl = document.getElementById("darkMerchantPopover")
            const stageEl = document.getElementById("darkMerchantStage")
            if (stageEl) stageEl.classList.remove("dm-is-peeking")
            if (popEl) {
                popEl.className = "enc-item-popover dm-peek-popover hidden"
                popEl.innerHTML = ""
            }
            if (dialog?.open) dialog.close()
            activeEncounter = null
            saveGameData()
        }
        if (activeEncounter === "dark-merchant" && !merchantPurchasedAny && dialog?.open) {
            clearEncounterTimers()
            setMerchantMood("scoff", "\"Leaving empty-handed? Then drift back into the mist...\"", "dm-react-scoff")
            scheduleEnc(320, finishClose)
            return
        }
        finishClose()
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

    function openTricksterCultivator() {
        const dialog = document.getElementById("tricksterDialog")
        if (!dialog) return
        activeEncounter = "trickster-cultivator"
        const entrance = TRICKSTER_ENTRANCES[Math.floor(Math.random() * TRICKSTER_ENTRANCES.length)]
        let riddleIdx = Math.floor(Math.random() * TRICKSTER_RIDDLES.length)
        if (TRICKSTER_RIDDLES.length > 1 && riddleIdx === lastTricksterRiddleIdx) {
            riddleIdx = (riddleIdx + 1 + Math.floor(Math.random() * (TRICKSTER_RIDDLES.length - 1))) % TRICKSTER_RIDDLES.length
        }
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
            answeredCorrect: false,
            rewards: { xpPct, qiMode, qiMult, attrStr, attrVit, attrDodge },
        }

        const stage = document.getElementById("tricksterStage")
        if (stage) stage.className = `enc-scene tr-scene ${entrance.cls}`
        const tag = document.getElementById("tricksterEntranceTag")
        if (tag) tag.textContent = entrance.label
        const img = document.getElementById("tricksterImg")
        if (img) img.src = TR_SPRITES.smirk
        const fig = document.getElementById("tricksterFigure")
        if (fig) fig.className = "tr-figure"
        renderTricksterStep()
        if (!dialog.open) dialog.showModal()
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
                    <button type="button" class="enc-btn enc-btn-jade" id="tricksterAskBtn">Hear His Riddle</button>
                </div>
            `
            body.querySelector("#tricksterAskBtn")?.addEventListener("click", () => {
                s.step = "question"
                setTricksterMood("smirk", "tr-react-lean")
                renderTricksterStep()
            })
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
            body.innerHTML = `
                <p class="tr-whisper tr-right">"Enjoy your blessing before the wind turns!"</p>
                <div class="enc-float-result is-win">
                    <strong>${s.rewardTitle}</strong>
                    <span>${s.rewardDetail}</span>
                </div>
                <div class="enc-actions">
                    <button type="button" class="enc-btn enc-btn-gold" id="tricksterCloseBtn">Accept &amp; Close</button>
                </div>
            `
            body.querySelector("#tricksterCloseBtn")?.addEventListener("click", closeTricksterCultivator)
        }
    }

    function answerTrickster(idx) {
        if (!tricksterState || tricksterState.step !== "question") return
        const stage = document.getElementById("tricksterStage")
        if (idx === tricksterState.riddle.correct) {
            tricksterState.answeredCorrect = true
            tricksterState.step = "choose-hand"
            if (stage) {
                stage.classList.remove("enc-flash-wrong")
                stage.classList.add("enc-flash-right")
            }
        } else {
            tricksterState.answeredCorrect = false
            tricksterState.penalty = declineRealmByOne()
            tricksterState.step = "wrong"
            if (stage) {
                stage.classList.remove("enc-flash-right")
                stage.classList.add("enc-flash-wrong")
            }
            const res = tricksterState.penalty
            addStoryEntry(`Failed the Trickster Cultivator's riddle and fell from ${res.beforeRealm} (Stage ${res.beforeStage}) to ${res.afterRealm} (Stage ${res.afterStage}).`, "event")
            showToast(`Wrong answer! Realm fell to ${res.afterRealm}.`, true)
            saveGameData()
        }
        renderTricksterStep()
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
        tricksterState.step = "rewarded"
        renderTricksterStep()
        updateUI()
        saveGameData()
    }

    function closeTricksterCultivator() {
        clearEncounterTimers()
        const dialog = document.getElementById("tricksterDialog")
        if (dialog?.open) dialog.close()
        activeEncounter = null
        tricksterState = null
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
        if (img) img.src = SR_SPRITES.challenge
        Object.values(SR_SPRITES).forEach(src => {
            const preload = new Image()
            preload.src = src
        })

        renderSeniorView()
        if (!dialog.open) dialog.showModal()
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
            return
        }

        seniorState.phase = "let-go"
        clearEncounterTimers()
        const img = document.getElementById("seniorChallengeImg")
        if (img) img.src = SR_SPRITES.disappointed
        if (stage) {
            stage.className = "enc-scene sr-scene phase-let-go"
        }
        addStoryEntry("Refused the Senior Cultivator twice. Disappointed, he sheathed his blade and let you depart.", "event")
        renderSeniorView()
    }

    function startSeniorDuel() {
        if (!seniorState || seniorState.phase !== "intro") return
        clearEncounterTimers()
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
            pSprite.src = PLAYER_READY_SRC
            pSprite.className = "battle-sprite-img"
        }
        if (eSprite) {
            eSprite.src = SR_SPRITES.challenge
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
                enemyDefeated ? SR_SPRITES.dying : SR_SPRITES.hurt,
                enemyDefeated ? SR_SPRITES.dying : SR_SPRITES.challenge,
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
                SR_SPRITES.intent,
                SR_SPRITES.challenge,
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
            art.poseSrc || SR_SPRITES.strike,
            SR_SPRITES.challenge,
            "battle-sprite-img sr-duel-sprite"
        )
        if (art.guardTurns) {
            triggerSeniorBattleVfx("srEnemyVfxOverlay", "srEnemyVfxFx", { fx: "fx-shield" })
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
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")

        const seniorItems = huntItemData.filter(item => item.eventSource === "senior-cultivator")
        const unowned = seniorItems.filter(item => !gameData.inventory.some(inv => inv.name === item.name))
        if (unowned.length > 0) {
            const picked = unowned[Math.floor(Math.random() * unowned.length)]
            addInventoryItem(picked, false)
            s.victoryItem = picked
        } else {
            const bonusCoins = Math.max(50000, Math.round((gameData.currentJob?.getIncome() || 50) * 120))
            gameData.coins += bonusCoins
            addLifetimeCoins(bonusCoins)
            s.victoryItem = { name: `${format(bonusCoins)} Spirit Stones`, description: "You already hold all 3 Senior relics, so he rewards you in stones." }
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
        if (typeof window.setAmbientMusicMode === "function") window.setAmbientMusicMode("ambient")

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
        activeEncounter = null
        seniorState = null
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
            body.innerHTML = `
                <div class="sr-calligraphy-center sr-cal-compact">
                    <span id="seniorTitle" class="sr-cal-sub">Senior Cultivator</span>
                </div>
                <p class="sr-whisper sr-dying-quote">"Ugh... sixty years of sword intent, shattered by a junior's palm... Take this relic... and go."</p>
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

        const dmDialog = document.getElementById("darkMerchantDialog")
        if (dmDialog) {
            dmDialog.addEventListener("close", () => {
                if (activeEncounter === "dark-merchant") activeEncounter = null
                openPouchIndex = -1
                document.getElementById("darkMerchantStage")?.classList.remove("dm-is-peeking")
                clearEncounterTimers()
                updateExtremeScheduleReadout()
            })
            const dmStage = document.getElementById("darkMerchantStage")
            dmStage?.addEventListener("click", ev => {
                if (openPouchIndex < 0) return
                if (ev.target.closest(".dm-pouch-slot") || ev.target.closest("#darkMerchantPopover") || ev.target.closest("#darkMerchantShop")) return
                openPouchIndex = -1
                setMerchantMood("scoff", "\"Keeping your Spirit Stones guarded? Smart... perhaps.\"", "dm-react-scoff")
                updatePouchOpenStates()
            })
        }
        const trDialog = document.getElementById("tricksterDialog")
        if (trDialog) {
            trDialog.addEventListener("close", () => {
                if (activeEncounter === "trickster-cultivator") activeEncounter = null
                clearEncounterTimers()
                updateExtremeScheduleReadout()
            })
        }
        const srDialogClose = document.getElementById("seniorDialog")
        if (srDialogClose) {
            srDialogClose.addEventListener("close", () => {
                if (activeEncounter === "senior-cultivator") activeEncounter = null
                clearEncounterTimers()
                updateExtremeScheduleReadout()
            })
        }
        updateExtremeScheduleReadout()
    }

    window.advanceExtremeEvents = advanceExtremeEvents
    window.triggerExtremeEvent = triggerExtremeEvent
    window.closeDarkMerchant = closeDarkMerchant
    window.closeTricksterCultivator = closeTricksterCultivator
    window.closeSeniorCultivator = closeSeniorCultivator
    window.updateExtremeScheduleReadout = updateExtremeScheduleReadout
    window.getEncounterRelicIconSvg = getRelicIconSvg
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bindEncounterDialogGuards)
    } else {
        bindEncounterDialogGuards()
    }
})()
