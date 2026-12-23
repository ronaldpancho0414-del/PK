// Adaptive procedural cultivation soundtrack (Web Audio API, zero external assets)
// - Loud, clear 100% default mix with warm soft limiter
// - 16 distinct synthesized instruments & atmospheric layers (koto, bamboo flute, bowed erhu,
//   choir pad, warm pad, bass, crystal bells, singing bowl, bronze gong, woodblock, shaker,
//   taiko, clapper, war horn, thunder rumble, rain/breeze ambience)
// - 7 rebirth tiers x 3 uniquely composed multi-bar songs (21 tracks) with distinct BPM,
//   time signatures (3/4 & 4/4), chord progressions, melodies, basslines, grooves, and reverb mix
// - 8-bar multi-section Patriarch Duel boss battle theme
(function() {
    "use strict"

    const MUSIC_ENABLED_KEY = "cultivationRebirthAmbientMusic"
    const MUSIC_VOLUME_KEY = "cultivationRebirthAmbientVolumeV2"
    const MUSIC_SELECTION_KEY = "cultivationRebirthMusicSelection"
    const DEFAULT_VOLUME = 1.0
    const VALID_THEMES = new Set(["normal", "awakening", "breakseal", "tribulation", "ascendant", "nirvana", "forbidden"])
    const REBIRTH_ORDER = ["forbidden", "nirvana", "ascendant", "tribulation", "breakseal", "awakening", "normal"]

    const NOTE = {
        C2: 65.41, Cs2: 69.30, D2: 73.42, Ds2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, As2: 116.54, B2: 123.47,
        C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, As3: 233.08, B3: 246.94,
        C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
        C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77,
        C6: 1046.50, Cs6: 1108.73, D6: 1174.66, Ds6: 1244.51, E6: 1318.51, Fs6: 1479.98, G6: 1567.98, A6: 1760.00,
    }

    // Helper shorthands for readable composed scores:
    // n(beat, noteKey, durBeats, extraGain)
    const n = (b, f, d = 1, g = 1) => [b, f, d, g]

    // 7 distinct rebirth tiers x 3 fully composed multi-bar pieces (21 total)
    const REBIRTH_THEMES = {
        normal: {
            label: "Mortal Bamboo",
            variations: [
                {
                    name: "Mist Over Bamboo",
                    bpm: 72,
                    beats: 4,
                    filterHz: 5400,
                    dry: 0.94,
                    wet: 0.34,
                    ambience: { type: "bamboo", gain: 0.065 },
                    padLevel: 0.14,
                    padCutoff: 680,
                    chords: [
                        [NOTE.D3, NOTE.A3, NOTE.Fs4],
                        [NOTE.B2, NOTE.Fs3, NOTE.D4],
                        [NOTE.G2, NOTE.D3, NOTE.B3],
                        [NOTE.A2, NOTE.E3, NOTE.Cs4],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 2.8, 0.9), n(3, NOTE.A2, 0.9, 0.55)],
                        [n(0, NOTE.B2, 2.8, 0.9), n(3, NOTE.Fs2, 0.9, 0.55)],
                        [n(0, NOTE.G2, 2.8, 0.9), n(3, NOTE.D2, 0.9, 0.55)],
                        [n(0, NOTE.A2, 2.8, 0.9), n(3, NOTE.E2, 0.9, 0.55)],
                    ],
                    bassStyle: "plucked",
                    // Gentle rolling guzheng accompaniment
                    koto: [
                        [n(0, NOTE.D4, 1.5, 0.8), n(0.5, NOTE.Fs4, 1.4, 0.65), n(1, NOTE.A4, 1.6, 0.75), n(2, NOTE.Fs4, 1.4, 0.65), n(2.5, NOTE.E4, 1.2, 0.6), n(3, NOTE.D4, 1.5, 0.7)],
                        [n(0, NOTE.B3, 1.5, 0.8), n(0.5, NOTE.D4, 1.4, 0.65), n(1, NOTE.Fs4, 1.6, 0.75), n(2, NOTE.B4, 1.4, 0.65), n(2.5, NOTE.A4, 1.2, 0.6), n(3, NOTE.Fs4, 1.5, 0.7)],
                        [n(0, NOTE.G3, 1.5, 0.8), n(0.5, NOTE.B3, 1.4, 0.65), n(1, NOTE.D4, 1.6, 0.75), n(2, NOTE.G4, 1.4, 0.65), n(2.5, NOTE.Fs4, 1.2, 0.6), n(3, NOTE.D4, 1.5, 0.7)],
                        [n(0, NOTE.A3, 1.5, 0.8), n(0.5, NOTE.Cs4, 1.4, 0.65), n(1, NOTE.E4, 1.6, 0.75), n(2, NOTE.A4, 1.4, 0.65), n(2.5, NOTE.E4, 1.2, 0.6), n(3, NOTE.Cs4, 1.5, 0.7)],
                    ],
                    // Signature airy bamboo flute melody
                    flute: [
                        [n(0.5, NOTE.A4, 1.4, 1.0), n(2, NOTE.B4, 0.9, 0.85), n(3, NOTE.A4, 1.1, 0.9)],
                        [n(0, NOTE.Fs4, 1.8, 0.95), n(2, NOTE.D4, 1.0, 0.8), n(3, NOTE.E4, 1.0, 0.85)],
                        [n(0, NOTE.G4, 1.5, 1.0), n(1.5, NOTE.A4, 0.7, 0.8), n(2.25, NOTE.B4, 1.4, 1.0)],
                        [n(0, NOTE.A4, 1.5, 0.9), n(1.75, NOTE.Fs4, 1.0, 0.8), n(2.75, NOTE.E4, 1.3, 0.85)],
                    ],
                    woodblock: [
                        [n(0, 620, 0.2, 0.45), n(2, 760, 0.2, 0.35)],
                        [n(0, 620, 0.2, 0.45), n(2, 760, 0.2, 0.35)],
                        [n(0, 620, 0.2, 0.45), n(2, 760, 0.2, 0.35)],
                        [n(0, 620, 0.2, 0.45), n(2.5, 720, 0.2, 0.3), n(3.5, 840, 0.2, 0.35)],
                    ],
                    chimeBars: { 0: NOTE.D6, 2: NOTE.A5 },
                },
                {
                    name: "Village Hearth",
                    bpm: 102,
                    beats: 3, // Distinct 3/4 cozy waltz!
                    filterHz: 5800,
                    dry: 0.98,
                    wet: 0.26,
                    ambience: { type: "warm", gain: 0.045 },
                    padLevel: 0.11,
                    padCutoff: 760,
                    chords: [
                        [NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                        [NOTE.G3, NOTE.B3, NOTE.D4],
                    ],
                    bass: [
                        [n(0, NOTE.G2, 1.2, 1.0), n(1, NOTE.D3, 0.5, 0.55), n(2, NOTE.B2, 0.5, 0.55)],
                        [n(0, NOTE.C3, 1.2, 1.0), n(1, NOTE.G3, 0.5, 0.55), n(2, NOTE.E3, 0.5, 0.55)],
                        [n(0, NOTE.D3, 1.2, 1.0), n(1, NOTE.A3, 0.5, 0.55), n(2, NOTE.Fs3, 0.5, 0.55)],
                        [n(0, NOTE.G2, 1.2, 1.0), n(1, NOTE.D3, 0.5, 0.55), n(2, NOTE.D2, 0.6, 0.65)],
                    ],
                    bassStyle: "plucked",
                    // Cheerful dancing koto waltz melody
                    koto: [
                        [n(0, NOTE.B4, 0.9, 1.0), n(1, NOTE.A4, 0.6, 0.8), n(1.5, NOTE.G4, 0.6, 0.75), n(2, NOTE.D5, 1.1, 1.0)],
                        [n(0, NOTE.E5, 0.9, 1.0), n(1, NOTE.C5, 0.6, 0.85), n(2, NOTE.G4, 0.9, 0.8)],
                        [n(0, NOTE.A4, 0.9, 0.95), n(1, NOTE.B4, 0.6, 0.85), n(1.5, NOTE.Cs5, 0.6, 0.8), n(2, NOTE.D5, 1.0, 0.95)],
                        [n(0, NOTE.B4, 1.2, 1.0), n(1.5, NOTE.A4, 0.6, 0.75), n(2, NOTE.G4, 1.2, 0.95)],
                    ],
                    flute: [
                        [],
                        [n(0, NOTE.G5, 1.2, 0.75), n(1.5, NOTE.E5, 1.2, 0.7)],
                        [n(0, NOTE.Fs5, 1.4, 0.75), n(2, NOTE.A4, 0.9, 0.65)],
                        [n(0, NOTE.G5, 2.1, 0.8)],
                    ],
                    shaker: [
                        [n(1, 0.08), n(2, 0.07)],
                        [n(1, 0.08), n(2, 0.07)],
                        [n(1, 0.09), n(2, 0.08)],
                        [n(1, 0.08), n(2, 0.09)],
                    ],
                    woodblock: [
                        [n(1, 900, 0.1, 0.35), n(2, 900, 0.1, 0.3)],
                        [n(1, 900, 0.1, 0.35), n(2, 900, 0.1, 0.3)],
                        [n(1, 940, 0.1, 0.4), n(2, 940, 0.1, 0.35)],
                        [n(1, 900, 0.1, 0.35), n(2, 1020, 0.1, 0.4)],
                    ],
                    chimeBars: { 0: NOTE.G5, 2: NOTE.D6 },
                },
                {
                    name: "Quiet Courtyard",
                    bpm: 58,
                    beats: 4,
                    filterHz: 4600,
                    dry: 0.85,
                    wet: 0.50,
                    ambience: { type: "rain", gain: 0.08 },
                    padLevel: 0.10,
                    padCutoff: 520,
                    chords: [
                        [NOTE.A2, NOTE.E3, NOTE.C4],
                        [NOTE.F2, NOTE.C3, NOTE.A3],
                        [NOTE.G2, NOTE.D3, NOTE.B3],
                        [NOTE.E2, NOTE.B2, NOTE.G3],
                    ],
                    bass: [
                        [n(0, NOTE.A2, 3.6, 0.7)],
                        [n(0, NOTE.F2, 3.6, 0.7)],
                        [n(0, NOTE.G2, 3.6, 0.7)],
                        [n(0, NOTE.E2, 3.6, 0.7)],
                    ],
                    bassStyle: "sub",
                    // Sparse contemplative raindrop koto plucks
                    koto: [
                        [n(0.5, NOTE.E4, 2.2, 0.65), n(2.5, NOTE.C4, 2.0, 0.55)],
                        [n(0, NOTE.F4, 2.2, 0.6), n(2, NOTE.A4, 2.4, 0.65)],
                        [n(1, NOTE.G4, 2.4, 0.6), n(3, NOTE.D4, 2.2, 0.55)],
                        [n(0, NOTE.B3, 2.4, 0.6), n(2, NOTE.E4, 2.6, 0.6)],
                    ],
                    // Low meditative xiao flute
                    flute: [
                        [n(0, NOTE.E4, 2.5, 0.9), n(2.75, NOTE.D4, 1.3, 0.75)],
                        [n(0.25, NOTE.C4, 3.2, 0.95)],
                        [n(0, NOTE.B3, 1.8, 0.85), n(2, NOTE.D4, 1.9, 0.9)],
                        [n(0, NOTE.E4, 3.4, 0.8)],
                    ],
                    woodblock: [
                        [n(0, 480, 0.15, 0.5), n(3, 520, 0.15, 0.35)],
                        [n(1, 480, 0.15, 0.45)],
                        [n(0, 480, 0.15, 0.5), n(2.5, 440, 0.15, 0.35)],
                        [n(0, 480, 0.15, 0.45), n(2, 540, 0.15, 0.35)],
                    ],
                    bowlBars: { 0: NOTE.A3, 2: NOTE.G3 },
                },
            ],
        },

        awakening: {
            label: "Dawn Awakening",
            variations: [
                {
                    name: "First Spirit Light",
                    bpm: 88,
                    beats: 4,
                    filterHz: 6200,
                    dry: 0.92,
                    wet: 0.42,
                    ambience: { type: "bamboo", gain: 0.045 },
                    padLevel: 0.16,
                    padCutoff: 900,
                    chords: [
                        [NOTE.G3, NOTE.B3, NOTE.D4, NOTE.Fs4],
                        [NOTE.E3, NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.C3, NOTE.E3, NOTE.G3, NOTE.B3],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.D4],
                    ],
                    bass: [
                        [n(0, NOTE.G2, 1.9, 0.85), n(2, NOTE.G2, 1.8, 0.7)],
                        [n(0, NOTE.E2, 1.9, 0.85), n(2, NOTE.B2, 1.8, 0.7)],
                        [n(0, NOTE.C2, 1.9, 0.85), n(2, NOTE.G2, 1.8, 0.7)],
                        [n(0, NOTE.D2, 1.9, 0.85), n(2, NOTE.A2, 1.8, 0.75)],
                    ],
                    bassStyle: "plucked",
                    // Sparkling rising sunrise arpeggio
                    crystal: [
                        [n(0, NOTE.G4, 1.8, 0.65), n(0.5, NOTE.B4, 1.6, 0.6), n(1, NOTE.D5, 1.6, 0.65), n(1.5, NOTE.Fs5, 1.8, 0.7), n(2.5, NOTE.D5, 1.4, 0.55), n(3, NOTE.B4, 1.4, 0.55)],
                        [n(0, NOTE.E4, 1.8, 0.65), n(0.5, NOTE.G4, 1.6, 0.6), n(1, NOTE.B4, 1.6, 0.65), n(1.5, NOTE.D5, 1.8, 0.7), n(2.5, NOTE.B4, 1.4, 0.55), n(3, NOTE.G4, 1.4, 0.55)],
                        [n(0, NOTE.C4, 1.8, 0.65), n(0.5, NOTE.E4, 1.6, 0.6), n(1, NOTE.G4, 1.6, 0.65), n(1.5, NOTE.B4, 1.8, 0.7), n(2.5, NOTE.E5, 1.4, 0.65), n(3, NOTE.G5, 1.6, 0.6)],
                        [n(0, NOTE.D4, 1.8, 0.65), n(0.5, NOTE.Fs4, 1.6, 0.6), n(1, NOTE.A4, 1.6, 0.65), n(1.5, NOTE.D5, 2.0, 0.75), n(3, NOTE.A4, 1.4, 0.6)],
                    ],
                    // Joyful ascending flute lead
                    flute: [
                        [n(0, NOTE.B4, 1.1, 0.95), n(1.25, NOTE.D5, 1.2, 1.0), n(2.5, NOTE.G5, 1.5, 1.0)],
                        [n(0, NOTE.Fs5, 1.1, 0.9), n(1.25, NOTE.E5, 1.2, 0.95), n(2.5, NOTE.B4, 1.5, 0.9)],
                        [n(0, NOTE.C5, 0.9, 0.95), n(1, NOTE.D5, 0.9, 0.95), n(2, NOTE.E5, 1.8, 1.0)],
                        [n(0, NOTE.Fs5, 1.4, 1.0), n(1.5, NOTE.D5, 1.0, 0.9), n(2.5, NOTE.A4, 1.5, 0.95)],
                    ],
                    shaker: [
                        [n(0.5, 0.06), n(1.5, 0.07), n(2.5, 0.06), n(3.5, 0.08)],
                        [n(0.5, 0.06), n(1.5, 0.07), n(2.5, 0.06), n(3.5, 0.08)],
                        [n(0.5, 0.06), n(1.5, 0.07), n(2.5, 0.06), n(3.5, 0.08)],
                        [n(0.5, 0.07), n(1.5, 0.08), n(2.5, 0.07), n(3, 0.06), n(3.5, 0.09)],
                    ],
                },
                {
                    name: "Jade Morning",
                    bpm: 114,
                    beats: 4, // Upbeat energetic training montage groove!
                    filterHz: 6500,
                    dry: 1.0,
                    wet: 0.28,
                    padLevel: 0.12,
                    padCutoff: 880,
                    chords: [
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                        [NOTE.A2, NOTE.E3, NOTE.Cs4],
                        [NOTE.B2, NOTE.D3, NOTE.Fs3],
                        [NOTE.G2, NOTE.B2, NOTE.D3],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 0.6, 1.0), n(0.75, NOTE.D2, 0.4, 0.7), n(1.5, NOTE.A2, 0.6, 0.85), n(2.5, NOTE.D2, 0.6, 0.9), n(3.5, NOTE.Fs2, 0.4, 0.7)],
                        [n(0, NOTE.A2, 0.6, 1.0), n(0.75, NOTE.A2, 0.4, 0.7), n(1.5, NOTE.E2, 0.6, 0.85), n(2.5, NOTE.A2, 0.6, 0.9), n(3.5, NOTE.Cs3, 0.4, 0.7)],
                        [n(0, NOTE.B2, 0.6, 1.0), n(0.75, NOTE.B2, 0.4, 0.7), n(1.5, NOTE.Fs2, 0.6, 0.85), n(2.5, NOTE.B2, 0.6, 0.9), n(3.5, NOTE.D3, 0.4, 0.7)],
                        [n(0, NOTE.G2, 0.6, 1.0), n(0.75, NOTE.G2, 0.4, 0.7), n(1.5, NOTE.D2, 0.6, 0.85), n(2.5, NOTE.G2, 0.6, 0.9), n(3.5, NOTE.A2, 0.4, 0.8)],
                    ],
                    bassStyle: "plucked",
                    // Catchy brisk koto riff
                    koto: [
                        [n(0, NOTE.D5, 0.6, 1.0), n(0.5, NOTE.E5, 0.5, 0.8), n(1, NOTE.Fs5, 0.7, 1.0), n(2, NOTE.A5, 0.8, 1.05), n(2.75, NOTE.Fs5, 0.5, 0.85), n(3.25, NOTE.E5, 0.6, 0.8)],
                        [n(0, NOTE.E5, 0.6, 0.95), n(0.5, NOTE.Cs5, 0.5, 0.8), n(1, NOTE.A4, 0.8, 0.9), n(2, NOTE.E5, 0.7, 0.95), n(3, NOTE.Fs5, 0.8, 0.9)],
                        [n(0, NOTE.D5, 0.6, 0.95), n(0.5, NOTE.Fs5, 0.5, 0.85), n(1, NOTE.B4, 0.9, 0.9), n(2, NOTE.D5, 0.7, 0.95), n(2.75, NOTE.E5, 0.5, 0.85), n(3.25, NOTE.Fs5, 0.6, 0.9)],
                        [n(0, NOTE.G5, 0.7, 1.05), n(1, NOTE.Fs5, 0.5, 0.9), n(1.5, NOTE.E5, 0.6, 0.85), n(2.25, NOTE.D5, 0.8, 0.95), n(3.25, NOTE.E5, 0.7, 0.9)],
                    ],
                    woodblock: [
                        [n(0, 740, 0.1, 0.55), n(1, 980, 0.1, 0.4), n(2, 740, 0.1, 0.55), n(3, 1080, 0.1, 0.45), n(3.5, 900, 0.1, 0.35)],
                        [n(0, 740, 0.1, 0.55), n(1, 980, 0.1, 0.4), n(2, 740, 0.1, 0.55), n(3, 1080, 0.1, 0.45)],
                        [n(0, 740, 0.1, 0.55), n(1, 980, 0.1, 0.4), n(2, 740, 0.1, 0.55), n(3, 1080, 0.1, 0.45), n(3.5, 900, 0.1, 0.35)],
                        [n(0, 740, 0.1, 0.55), n(1, 980, 0.1, 0.45), n(2, 860, 0.1, 0.5), n(2.5, 980, 0.1, 0.45), n(3, 1180, 0.1, 0.5)],
                    ],
                    shaker: [
                        [n(0, 0.05), n(0.5, 0.08), n(1, 0.05), n(1.5, 0.08), n(2, 0.05), n(2.5, 0.08), n(3, 0.05), n(3.5, 0.09)],
                        [n(0, 0.05), n(0.5, 0.08), n(1, 0.05), n(1.5, 0.08), n(2, 0.05), n(2.5, 0.08), n(3, 0.05), n(3.5, 0.09)],
                        [n(0, 0.05), n(0.5, 0.08), n(1, 0.05), n(1.5, 0.08), n(2, 0.05), n(2.5, 0.08), n(3, 0.05), n(3.5, 0.09)],
                        [n(0, 0.06), n(0.5, 0.09), n(1, 0.06), n(1.5, 0.09), n(2, 0.06), n(2.5, 0.09), n(3, 0.06), n(3.5, 0.1)],
                    ],
                    flute: [
                        [],
                        [n(2, NOTE.A5, 0.9, 0.7), n(3, NOTE.B5, 0.9, 0.75)],
                        [],
                        [n(0, NOTE.G5, 1.5, 0.8), n(2, NOTE.D5, 1.6, 0.75)],
                    ],
                },
                {
                    name: "Open Meridians",
                    bpm: 78,
                    beats: 4,
                    filterHz: 5600,
                    dry: 0.90,
                    wet: 0.45,
                    padLevel: 0.18,
                    padCutoff: 840,
                    chords: [
                        [NOTE.E3, NOTE.G3, NOTE.B3],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                    ],
                    bass: [
                        [n(0, NOTE.E2, 1.8, 0.9), n(2, NOTE.E2, 1.8, 0.75)],
                        [n(0, NOTE.C2, 1.8, 0.9), n(2, NOTE.C2, 1.8, 0.75)],
                        [n(0, NOTE.G2, 1.8, 0.9), n(2, NOTE.G2, 1.8, 0.75)],
                        [n(0, NOTE.D2, 1.8, 0.9), n(2, NOTE.A2, 1.8, 0.8)],
                    ],
                    bassStyle: "sub",
                    // Emotional singing erhu lead
                    erhu: [
                        [n(0, NOTE.B4, 1.6, 0.95, NOTE.A4), n(1.75, NOTE.E5, 1.1, 1.0, NOTE.D5), n(3, NOTE.D5, 1.1, 0.85)],
                        [n(0, NOTE.C5, 1.5, 0.95, NOTE.B4), n(1.6, NOTE.G5, 2.2, 1.05, NOTE.E5)],
                        [n(0, NOTE.D5, 1.5, 0.95), n(1.6, NOTE.B4, 1.1, 0.9, NOTE.A4), n(2.8, NOTE.G4, 1.3, 0.85)],
                        [n(0, NOTE.A4, 1.7, 0.95, NOTE.G4), n(1.8, NOTE.B4, 1.0, 0.9), n(2.9, NOTE.Fs4, 1.3, 0.85)],
                    ],
                    crystal: [
                        [n(0, NOTE.E5, 1.4, 0.45), n(2, NOTE.B5, 1.5, 0.4)],
                        [n(0, NOTE.G5, 1.4, 0.45), n(2, NOTE.E5, 1.5, 0.4)],
                        [n(0, NOTE.B5, 1.4, 0.45), n(2, NOTE.G5, 1.5, 0.4)],
                        [n(0, NOTE.A5, 1.4, 0.45), n(2, NOTE.D5, 1.5, 0.4)],
                    ],
                    taiko: [
                        [n(0, 110, 50, 0.35, 0.38)],
                        [n(0, 110, 50, 0.35, 0.38)],
                        [n(0, 116, 52, 0.38, 0.38)],
                        [n(0, 110, 48, 0.36, 0.38), n(3, 140, 68, 0.25, 0.24)],
                    ],
                },
            ],
        },

        breakseal: {
            label: "Shattered Seal",
            variations: [
                {
                    name: "Cracked Tablet",
                    bpm: 74,
                    beats: 4,
                    filterHz: 3900,
                    dry: 0.86,
                    wet: 0.56,
                    padLevel: 0.16,
                    padCutoff: 490,
                    chords: [
                        [NOTE.E2, NOTE.B2, NOTE.G3],
                        [NOTE.F2, NOTE.C3, NOTE.A3],
                        [NOTE.E2, NOTE.B2, NOTE.G3],
                        [NOTE.D2, NOTE.A2, NOTE.F3],
                    ],
                    bass: [
                        [n(0, NOTE.E2, 2.2, 1.0), n(2.5, NOTE.F2, 1.2, 0.8)],
                        [n(0, NOTE.F2, 2.2, 1.0), n(2.5, NOTE.E2, 1.2, 0.85)],
                        [n(0, NOTE.E2, 2.2, 1.0), n(2.5, NOTE.G2, 1.2, 0.8)],
                        [n(0, NOTE.D2, 2.2, 1.0), n(2.5, NOTE.E2, 1.2, 0.85)],
                    ],
                    bassStyle: "growl",
                    koto: [
                        [n(0, NOTE.E4, 1.4, 0.9), n(1, NOTE.F4, 1.1, 0.85), n(2, NOTE.B3, 1.4, 0.9), n(3, NOTE.E4, 1.2, 0.75)],
                        [n(0, NOTE.F4, 1.4, 0.9), n(1, NOTE.A4, 1.1, 0.85), n(2, NOTE.F4, 1.2, 0.85), n(3, NOTE.E4, 1.2, 0.85)],
                        [n(0, NOTE.G4, 1.4, 0.9), n(1, NOTE.F4, 1.1, 0.85), n(2, NOTE.E4, 1.4, 0.9), n(3, NOTE.B3, 1.2, 0.8)],
                        [n(0, NOTE.D4, 1.4, 0.9), n(1, NOTE.F4, 1.1, 0.85), n(2, NOTE.E4, 1.4, 0.9), n(3, NOTE.C4, 1.3, 0.8)],
                    ],
                    taiko: [
                        [n(0, 98, 38, 0.56, 0.55), n(2.5, 118, 48, 0.36, 0.35)],
                        [n(0, 96, 38, 0.52, 0.52), n(3, 128, 56, 0.32, 0.28)],
                        [n(0, 98, 38, 0.56, 0.55), n(2.5, 118, 48, 0.36, 0.35)],
                        [n(0, 92, 36, 0.60, 0.60), n(2, 110, 44, 0.42, 0.36), n(3.5, 134, 60, 0.32, 0.25)],
                    ],
                    gongBars: { 0: NOTE.E2 },
                    flute: [
                        [n(1, NOTE.B4, 2.4, 0.78)],
                        [n(0.5, NOTE.C5, 1.5, 0.78), n(2.2, NOTE.A4, 1.5, 0.75)],
                        [n(0.5, NOTE.G4, 2.0, 0.8), n(2.6, NOTE.F4, 1.3, 0.75)],
                        [n(0, NOTE.E4, 3.2, 0.78)],
                    ],
                },
                {
                    name: "Ashen Pulse",
                    bpm: 106,
                    beats: 4, // Driving underground tension pulse!
                    filterHz: 4200,
                    dry: 0.96,
                    wet: 0.38,
                    padLevel: 0.13,
                    padCutoff: 560,
                    chords: [
                        [NOTE.D2, NOTE.A2, NOTE.F3],
                        [NOTE.As2, NOTE.F3, NOTE.D3],
                        [NOTE.C2, NOTE.G2, NOTE.E3],
                        [NOTE.A2, NOTE.E3, NOTE.Cs3],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 0.45, 0.9), n(0.5, NOTE.D2, 0.4, 0.55), n(1, NOTE.D2, 0.45, 0.8), n(1.5, NOTE.D2, 0.4, 0.55), n(2, NOTE.D2, 0.45, 0.9), n(2.5, NOTE.F2, 0.4, 0.65), n(3, NOTE.E2, 0.45, 0.8), n(3.5, NOTE.D2, 0.4, 0.6)],
                        [n(0, NOTE.As2, 0.45, 0.9), n(0.5, NOTE.As2, 0.4, 0.55), n(1, NOTE.As2, 0.45, 0.8), n(1.5, NOTE.As2, 0.4, 0.55), n(2, NOTE.As2, 0.45, 0.9), n(2.5, NOTE.C3, 0.4, 0.65), n(3, NOTE.A2, 0.45, 0.8), n(3.5, NOTE.F2, 0.4, 0.6)],
                        [n(0, NOTE.C2, 0.45, 0.9), n(0.5, NOTE.C2, 0.4, 0.55), n(1, NOTE.C2, 0.45, 0.8), n(1.5, NOTE.C2, 0.4, 0.55), n(2, NOTE.C2, 0.45, 0.9), n(2.5, NOTE.D2, 0.4, 0.65), n(3, NOTE.E2, 0.45, 0.8), n(3.5, NOTE.C2, 0.4, 0.6)],
                        [n(0, NOTE.A2, 0.45, 0.9), n(0.5, NOTE.A2, 0.4, 0.55), n(1, NOTE.A2, 0.45, 0.8), n(1.5, NOTE.Cs2, 0.4, 0.65), n(2, NOTE.E2, 0.45, 0.9), n(2.5, NOTE.A2, 0.4, 0.7), n(3, NOTE.G2, 0.45, 0.8), n(3.5, NOTE.E2, 0.4, 0.6)],
                    ],
                    bassStyle: "growl",
                    erhu: [
                        [n(0, NOTE.A4, 1.4, 0.92, NOTE.G4), n(1.5, NOTE.As4, 0.8, 0.88), n(2.5, NOTE.A4, 1.4, 0.92)],
                        [n(0, NOTE.F4, 1.5, 0.92, NOTE.E4), n(1.6, NOTE.D4, 2.2, 0.95)],
                        [n(0, NOTE.G4, 1.4, 0.92), n(1.5, NOTE.A4, 0.9, 0.9), n(2.5, NOTE.C5, 1.4, 0.95, NOTE.As4)],
                        [n(0, NOTE.Cs5, 1.5, 0.95, NOTE.D5), n(1.75, NOTE.A4, 2.0, 0.9)],
                    ],
                    woodblock: [
                        [n(0, 560, 0.1, 0.45), n(1, 700, 0.1, 0.35), n(2, 560, 0.1, 0.45), n(3, 740, 0.1, 0.4)],
                        [n(0, 560, 0.1, 0.45), n(1, 700, 0.1, 0.35), n(2, 560, 0.1, 0.45), n(3, 740, 0.1, 0.4)],
                        [n(0, 560, 0.1, 0.45), n(1, 700, 0.1, 0.35), n(2, 560, 0.1, 0.45), n(3, 740, 0.1, 0.4)],
                        [n(0, 560, 0.1, 0.45), n(1, 700, 0.1, 0.4), n(2, 740, 0.1, 0.45), n(2.5, 820, 0.1, 0.4), n(3, 900, 0.1, 0.5)],
                    ],
                    shaker: [
                        [n(0.5, 0.08), n(1.5, 0.08), n(2.5, 0.08), n(3.5, 0.08)],
                        [n(0.5, 0.08), n(1.5, 0.08), n(2.5, 0.08), n(3.5, 0.08)],
                        [n(0.5, 0.08), n(1.5, 0.08), n(2.5, 0.08), n(3.5, 0.08)],
                        [n(0.5, 0.09), n(1.5, 0.09), n(2.5, 0.09), n(3.5, 0.1)],
                    ],
                },
                {
                    name: "Unbound Gate",
                    bpm: 64,
                    beats: 4, // Slow heavy ritual gate procession
                    filterHz: 3700,
                    dry: 0.85,
                    wet: 0.62,
                    padLevel: 0.20,
                    padCutoff: 460,
                    chords: [
                        [NOTE.C2, NOTE.G2, NOTE.Ds3],
                        [NOTE.Gs2, NOTE.Ds3, NOTE.C3],
                        [NOTE.As2, NOTE.F3, NOTE.D3],
                        [NOTE.G2, NOTE.D3, NOTE.B2],
                    ],
                    bass: [
                        [n(0, NOTE.C2, 3.6, 1.0)],
                        [n(0, NOTE.Gs2, 3.6, 1.0)],
                        [n(0, NOTE.As2, 3.6, 1.0)],
                        [n(0, NOTE.G2, 3.6, 1.0)],
                    ],
                    bassStyle: "growl",
                    hornBars: [
                        [n(0, NOTE.C3, 3.2, 0.65)],
                        [n(0, NOTE.Gs2, 3.2, 0.6)],
                        [n(0, NOTE.As2, 3.2, 0.68)],
                        [n(0, NOTE.G2, 3.4, 0.72)],
                    ],
                    taiko: [
                        [n(0, 88, 34, 0.68, 0.7), n(2, 92, 36, 0.48, 0.55)],
                        [n(0, 88, 34, 0.64, 0.65), n(2.5, 100, 40, 0.44, 0.5)],
                        [n(0, 88, 34, 0.68, 0.7), n(2, 92, 36, 0.48, 0.55)],
                        [n(0, 82, 32, 0.72, 0.75), n(1.5, 96, 38, 0.42, 0.45), n(3, 104, 42, 0.5, 0.5)],
                    ],
                    flute: [
                        [n(0.5, NOTE.G4, 2.2, 0.85), n(2.8, NOTE.Ds4, 1.3, 0.78)],
                        [n(0, NOTE.C4, 3.2, 0.85)],
                        [n(0.5, NOTE.F4, 2.0, 0.88), n(2.6, NOTE.D4, 1.4, 0.82)],
                        [n(0, NOTE.B3, 2.2, 0.85), n(2.3, NOTE.G4, 1.6, 0.82)],
                    ],
                    gongBars: { 0: NOTE.C2, 2: NOTE.G2 },
                },
            ],
        },

        tribulation: {
            label: "Cloud Tribulation",
            variations: [
                {
                    name: "Gathering Storm",
                    bpm: 94,
                    beats: 4,
                    filterHz: 5200,
                    dry: 0.90,
                    wet: 0.48,
                    ambience: { type: "rain", gain: 0.085 },
                    padLevel: 0.17,
                    padCutoff: 640,
                    chords: [
                        [NOTE.A2, NOTE.E3, NOTE.C4],
                        [NOTE.F2, NOTE.C3, NOTE.A3],
                        [NOTE.G2, NOTE.D3, NOTE.B3],
                        [NOTE.E2, NOTE.B2, NOTE.Gs3],
                    ],
                    bass: [
                        [n(0, NOTE.A2, 1.2, 0.95), n(1.5, NOTE.A2, 0.9, 0.75), n(2.5, NOTE.G2, 1.2, 0.85)],
                        [n(0, NOTE.F2, 1.2, 0.95), n(1.5, NOTE.F2, 0.9, 0.75), n(2.5, NOTE.E2, 1.2, 0.85)],
                        [n(0, NOTE.G2, 1.2, 0.95), n(1.5, NOTE.G2, 0.9, 0.75), n(2.5, NOTE.F2, 1.2, 0.85)],
                        [n(0, NOTE.E2, 1.2, 0.95), n(1.5, NOTE.Gs2, 0.9, 0.85), n(2.5, NOTE.B2, 1.2, 0.9)],
                    ],
                    bassStyle: "growl",
                    erhu: [
                        [n(0, NOTE.E5, 1.6, 1.0, NOTE.D5), n(1.75, NOTE.C5, 1.0, 0.92), n(2.85, NOTE.A4, 1.3, 0.88)],
                        [n(0, NOTE.C5, 1.5, 0.95, NOTE.B4), n(1.6, NOTE.A4, 2.2, 0.95)],
                        [n(0, NOTE.D5, 1.4, 0.98), n(1.5, NOTE.B4, 1.1, 0.92), n(2.7, NOTE.G4, 1.4, 0.9)],
                        [n(0, NOTE.B4, 1.8, 1.0, NOTE.A4), n(2, NOTE.Gs4, 1.8, 0.95)],
                    ],
                    taiko: [
                        [n(0, 108, 42, 0.56, 0.45), n(0.75, 130, 56, 0.34, 0.25), n(2, 108, 42, 0.5, 0.4)],
                        [n(0, 108, 42, 0.56, 0.45), n(2, 108, 42, 0.48, 0.4), n(3, 138, 60, 0.36, 0.26)],
                        [n(0, 114, 44, 0.58, 0.45), n(0.75, 132, 58, 0.36, 0.25), n(2, 112, 44, 0.52, 0.4)],
                        [n(0, 100, 38, 0.62, 0.5), n(2, 116, 46, 0.5, 0.38), n(2.75, 132, 56, 0.38, 0.28), n(3.5, 148, 64, 0.42, 0.26)],
                    ],
                    thunderBars: [0, 2],
                },
                {
                    name: "Thunder Veil",
                    bpm: 126,
                    beats: 4, // Fast crackling lightning storm!
                    filterHz: 6100,
                    dry: 0.98,
                    wet: 0.36,
                    ambience: { type: "rain", gain: 0.065 },
                    padLevel: 0.14,
                    padCutoff: 780,
                    chords: [
                        [NOTE.F2, NOTE.C3, NOTE.Gs3],
                        [NOTE.Ds2, NOTE.As2, NOTE.G3],
                        [NOTE.Cs2, NOTE.Gs2, NOTE.F3],
                        [NOTE.C2, NOTE.G2, NOTE.E3],
                    ],
                    bass: [
                        [n(0, NOTE.F2, 0.4, 0.95), n(0.5, NOTE.F2, 0.4, 0.65), n(1, NOTE.F2, 0.4, 0.85), n(1.5, NOTE.C3, 0.4, 0.7), n(2, NOTE.F2, 0.4, 0.95), n(2.5, NOTE.F2, 0.4, 0.65), n(3, NOTE.Gs2, 0.4, 0.85), n(3.5, NOTE.G2, 0.4, 0.7)],
                        [n(0, NOTE.Ds2, 0.4, 0.95), n(0.5, NOTE.Ds2, 0.4, 0.65), n(1, NOTE.Ds2, 0.4, 0.85), n(1.5, NOTE.As2, 0.4, 0.7), n(2, NOTE.Ds2, 0.4, 0.95), n(2.5, NOTE.Ds2, 0.4, 0.65), n(3, NOTE.G2, 0.4, 0.85), n(3.5, NOTE.F2, 0.4, 0.7)],
                        [n(0, NOTE.Cs2, 0.4, 0.95), n(0.5, NOTE.Cs2, 0.4, 0.65), n(1, NOTE.Cs2, 0.4, 0.85), n(1.5, NOTE.Gs2, 0.4, 0.7), n(2, NOTE.Cs2, 0.4, 0.95), n(2.5, NOTE.Cs2, 0.4, 0.65), n(3, NOTE.F2, 0.4, 0.85), n(3.5, NOTE.Ds2, 0.4, 0.7)],
                        [n(0, NOTE.C2, 0.4, 0.95), n(0.5, NOTE.C2, 0.4, 0.65), n(1, NOTE.C2, 0.4, 0.85), n(1.5, NOTE.G2, 0.4, 0.7), n(2, NOTE.C2, 0.4, 0.95), n(2.5, NOTE.E2, 0.4, 0.75), n(3, NOTE.G2, 0.4, 0.9), n(3.5, NOTE.As2, 0.4, 0.8)],
                    ],
                    bassStyle: "growl",
                    koto: [
                        [n(0, NOTE.F4, 0.5, 0.85), n(0.5, NOTE.Gs4, 0.4, 0.7), n(1, NOTE.C5, 0.5, 0.9), n(1.5, NOTE.Gs4, 0.4, 0.7), n(2, NOTE.F4, 0.5, 0.85), n(2.5, NOTE.C5, 0.4, 0.75), n(3, NOTE.Ds5, 0.5, 0.9), n(3.5, NOTE.C5, 0.4, 0.75)],
                        [n(0, NOTE.Ds4, 0.5, 0.85), n(0.5, NOTE.G4, 0.4, 0.7), n(1, NOTE.As4, 0.5, 0.9), n(1.5, NOTE.G4, 0.4, 0.7), n(2, NOTE.Ds4, 0.5, 0.85), n(2.5, NOTE.As4, 0.4, 0.75), n(3, NOTE.C5, 0.5, 0.9), n(3.5, NOTE.As4, 0.4, 0.75)],
                        [n(0, NOTE.Cs4, 0.5, 0.85), n(0.5, NOTE.F4, 0.4, 0.7), n(1, NOTE.Gs4, 0.5, 0.9), n(1.5, NOTE.F4, 0.4, 0.7), n(2, NOTE.Cs4, 0.5, 0.85), n(2.5, NOTE.Gs4, 0.4, 0.75), n(3, NOTE.As4, 0.5, 0.9), n(3.5, NOTE.Gs4, 0.4, 0.75)],
                        [n(0, NOTE.C4, 0.5, 0.9), n(0.5, NOTE.E4, 0.4, 0.75), n(1, NOTE.G4, 0.5, 0.9), n(1.5, NOTE.As4, 0.4, 0.8), n(2, NOTE.C5, 0.5, 0.95), n(2.5, NOTE.As4, 0.4, 0.8), n(3, NOTE.G4, 0.5, 0.9), n(3.5, NOTE.E4, 0.4, 0.8)],
                    ],
                    taiko: [
                        [n(0, 122, 46, 0.60, 0.4), n(1.5, 160, 72, 0.36, 0.22), n(2, 122, 46, 0.54, 0.38), n(3.5, 152, 68, 0.4, 0.22)],
                        [n(0, 122, 46, 0.60, 0.4), n(1.5, 160, 72, 0.36, 0.22), n(2, 122, 46, 0.54, 0.38), n(3, 154, 68, 0.42, 0.22)],
                        [n(0, 126, 48, 0.62, 0.4), n(1.5, 164, 74, 0.38, 0.22), n(2, 122, 46, 0.56, 0.38), n(3.5, 160, 72, 0.42, 0.22)],
                        [n(0, 118, 44, 0.64, 0.4), n(1, 148, 66, 0.42, 0.24), n(2, 124, 46, 0.58, 0.38), n(2.5, 164, 74, 0.38, 0.22), n(3, 130, 50, 0.52, 0.3), n(3.5, 168, 76, 0.46, 0.24)],
                    ],
                    clap: [
                        [n(1, 0.16), n(3, 0.17)],
                        [n(1, 0.16), n(3, 0.17)],
                        [n(1, 0.17), n(3, 0.18)],
                        [n(1, 0.17), n(3, 0.2)],
                    ],
                    flute: [
                        [n(0, NOTE.F5, 1.3, 0.9), n(1.5, NOTE.Gs5, 1.2, 0.95), n(3, NOTE.F5, 1.0, 0.85)],
                        [n(0, NOTE.G5, 1.5, 0.95), n(2, NOTE.Ds5, 1.6, 0.9)],
                        [n(0, NOTE.F5, 1.4, 0.95), n(1.5, NOTE.Gs5, 1.2, 1.0), n(3, NOTE.Cs5, 1.0, 0.88)],
                        [n(0, NOTE.E5, 1.6, 0.95), n(2, NOTE.G5, 1.8, 1.0)],
                    ],
                    thunderBars: [0],
                },
                {
                    name: "Lightning Tempering",
                    bpm: 138,
                    beats: 4, // Heroic blazing breakthrough gallop!
                    filterHz: 6600,
                    dry: 1.0,
                    wet: 0.34,
                    padLevel: 0.15,
                    padCutoff: 900,
                    chords: [
                        [NOTE.E3, NOTE.G3, NOTE.B3],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                        [NOTE.E3, NOTE.G3, NOTE.B3],
                    ],
                    bass: [
                        [n(0, NOTE.E2, 0.5, 1.0), n(1, NOTE.E2, 0.4, 0.75), n(1.5, NOTE.E2, 0.4, 0.75), n(2, NOTE.B2, 0.5, 0.95), n(3, NOTE.E2, 0.4, 0.75), n(3.5, NOTE.G2, 0.4, 0.8)],
                        [n(0, NOTE.C2, 0.5, 1.0), n(1, NOTE.C2, 0.4, 0.75), n(1.5, NOTE.C2, 0.4, 0.75), n(2, NOTE.G2, 0.5, 0.95), n(3, NOTE.C2, 0.4, 0.75), n(3.5, NOTE.E2, 0.4, 0.8)],
                        [n(0, NOTE.D2, 0.5, 1.0), n(1, NOTE.D2, 0.4, 0.75), n(1.5, NOTE.D2, 0.4, 0.75), n(2, NOTE.A2, 0.5, 0.95), n(3, NOTE.D2, 0.4, 0.75), n(3.5, NOTE.Fs2, 0.4, 0.8)],
                        [n(0, NOTE.E2, 0.5, 1.0), n(1, NOTE.E2, 0.4, 0.8), n(2, NOTE.B2, 0.5, 0.95), n(2.5, NOTE.A2, 0.4, 0.8), n(3, NOTE.G2, 0.4, 0.85), n(3.5, NOTE.Fs2, 0.4, 0.85)],
                    ],
                    bassStyle: "growl",
                    hornBars: [
                        [n(0, NOTE.E3, 1.5, 0.55), n(2, NOTE.B2, 1.5, 0.5)],
                        [n(0, NOTE.C3, 1.5, 0.55), n(2, NOTE.G2, 1.5, 0.5)],
                        [n(0, NOTE.D3, 1.5, 0.6), n(2, NOTE.A2, 1.5, 0.55)],
                        [n(0, NOTE.E3, 3.2, 0.65)],
                    ],
                    taiko: [
                        [n(0, 126, 48, 0.62, 0.36), n(1, 158, 72, 0.38, 0.2), n(1.5, 148, 66, 0.38, 0.2), n(2, 126, 48, 0.56, 0.34), n(3, 162, 74, 0.42, 0.2)],
                        [n(0, 126, 48, 0.62, 0.36), n(1, 158, 72, 0.38, 0.2), n(1.5, 148, 66, 0.38, 0.2), n(2, 126, 48, 0.56, 0.34), n(3, 162, 74, 0.42, 0.2)],
                        [n(0, 130, 50, 0.64, 0.36), n(1, 162, 74, 0.4, 0.2), n(1.5, 152, 68, 0.4, 0.2), n(2, 130, 50, 0.58, 0.34), n(3, 166, 76, 0.44, 0.2)],
                        [n(0, 126, 48, 0.68, 0.4), n(1, 158, 72, 0.45, 0.22), n(2, 126, 48, 0.62, 0.34), n(2.5, 150, 68, 0.45, 0.22), n(3, 168, 76, 0.5, 0.22), n(3.5, 178, 80, 0.54, 0.2)],
                    ],
                    flute: [
                        [n(0, NOTE.E5, 1.0, 0.95), n(1, NOTE.G5, 0.8, 0.9), n(2, NOTE.B5, 1.8, 1.05)],
                        [n(0, NOTE.C6, 1.2, 1.0), n(1.5, NOTE.B5, 0.8, 0.9), n(2.5, NOTE.G5, 1.4, 0.95)],
                        [n(0, NOTE.A5, 1.0, 0.95), n(1, NOTE.Fs5, 0.9, 0.9), n(2, NOTE.D5, 1.0, 0.9), n(3, NOTE.Fs5, 0.9, 0.95)],
                        [n(0, NOTE.G5, 1.2, 1.0), n(1.5, NOTE.Fs5, 0.8, 0.9), n(2.5, NOTE.E5, 1.5, 1.0)],
                    ],
                    clap: [
                        [n(1, 0.16), n(3, 0.18)],
                        [n(1, 0.16), n(3, 0.18)],
                        [n(1, 0.18), n(3, 0.2)],
                        [n(1, 0.2), n(3, 0.22)],
                    ],
                    thunderBars: [3],
                },
            ],
        },

        ascendant: {
            label: "Celestial Ascent",
            variations: [
                {
                    name: "Sea of Stars",
                    bpm: 68,
                    beats: 4,
                    filterHz: 7200,
                    dry: 0.82,
                    wet: 0.68,
                    choirLevel: 0.16,
                    padLevel: 0.16,
                    padCutoff: 1100,
                    chords: [
                        [NOTE.Fs3, NOTE.A3, NOTE.Cs4, NOTE.E4],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.Cs4],
                        [NOTE.A3, NOTE.Cs4, NOTE.E4, NOTE.Fs4],
                        [NOTE.E3, NOTE.Gs3, NOTE.B3, NOTE.E4],
                    ],
                    bass: [
                        [n(0, NOTE.Fs2, 3.6, 0.72)],
                        [n(0, NOTE.D2, 3.6, 0.72)],
                        [n(0, NOTE.A2, 3.6, 0.72)],
                        [n(0, NOTE.E2, 3.6, 0.72)],
                    ],
                    bassStyle: "sub",
                    // Cascading high celesta crystal arpeggio
                    crystal: [
                        [n(0, NOTE.Fs5, 1.8, 0.7), n(0.5, NOTE.A5, 1.8, 0.62), n(1, NOTE.Cs6, 2.0, 0.75), n(1.5, NOTE.E6, 2.2, 0.7), n(2.5, NOTE.Cs6, 1.8, 0.6), n(3, NOTE.A5, 1.8, 0.55)],
                        [n(0, NOTE.D5, 1.8, 0.7), n(0.5, NOTE.Fs5, 1.8, 0.62), n(1, NOTE.A5, 2.0, 0.75), n(1.5, NOTE.Cs6, 2.2, 0.7), n(2.5, NOTE.A5, 1.8, 0.6), n(3, NOTE.Fs5, 1.8, 0.55)],
                        [n(0, NOTE.E5, 1.8, 0.7), n(0.5, NOTE.A5, 1.8, 0.62), n(1, NOTE.Cs6, 2.0, 0.75), n(1.5, NOTE.Fs6, 2.2, 0.68), n(2.5, NOTE.E6, 1.8, 0.6), n(3, NOTE.Cs6, 1.8, 0.55)],
                        [n(0, NOTE.E5, 1.8, 0.7), n(0.5, NOTE.Gs5, 1.8, 0.62), n(1, NOTE.B5, 2.0, 0.75), n(1.5, NOTE.E6, 2.2, 0.7), n(2.5, NOTE.B5, 1.8, 0.6), n(3, NOTE.Gs5, 1.8, 0.55)],
                    ],
                    flute: [
                        [n(0.5, NOTE.Cs5, 2.0, 0.9), n(2.6, NOTE.E5, 1.6, 0.85)],
                        [n(0, NOTE.Fs5, 2.4, 0.95), n(2.6, NOTE.A5, 1.5, 0.85)],
                        [n(0, NOTE.E5, 2.0, 0.9), n(2.2, NOTE.Cs5, 1.8, 0.85)],
                        [n(0, NOTE.B4, 2.2, 0.9), n(2.4, NOTE.Gs5, 1.6, 0.8)],
                    ],
                },
                {
                    name: "Starlight Corridor",
                    bpm: 100,
                    beats: 4, // Shimmering floating upbeat celestial dance
                    filterHz: 7500,
                    dry: 0.88,
                    wet: 0.54,
                    padLevel: 0.14,
                    padCutoff: 1180,
                    chords: [
                        [NOTE.A3, NOTE.Cs4, NOTE.E4],
                        [NOTE.E3, NOTE.Gs3, NOTE.B3],
                        [NOTE.Fs3, NOTE.A3, NOTE.Cs4],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                    ],
                    bass: [
                        [n(0, NOTE.A2, 1.2, 0.78), n(2, NOTE.E2, 1.2, 0.7)],
                        [n(0, NOTE.E2, 1.2, 0.78), n(2, NOTE.B2, 1.2, 0.7)],
                        [n(0, NOTE.Fs2, 1.2, 0.78), n(2, NOTE.Cs3, 1.2, 0.7)],
                        [n(0, NOTE.D2, 1.2, 0.78), n(2, NOTE.A2, 1.2, 0.72)],
                    ],
                    bassStyle: "plucked",
                    crystal: [
                        [n(0, NOTE.A5, 0.8, 0.72), n(0.5, NOTE.E6, 0.8, 0.65), n(1, NOTE.Cs6, 0.8, 0.7), n(1.5, NOTE.E6, 0.8, 0.62), n(2, NOTE.A5, 0.8, 0.72), n(2.5, NOTE.B5, 0.8, 0.65), n(3, NOTE.Cs6, 0.9, 0.75)],
                        [n(0, NOTE.Gs5, 0.8, 0.72), n(0.5, NOTE.E6, 0.8, 0.65), n(1, NOTE.B5, 0.8, 0.7), n(1.5, NOTE.E6, 0.8, 0.62), n(2, NOTE.Gs5, 0.8, 0.72), n(2.5, NOTE.A5, 0.8, 0.65), n(3, NOTE.B5, 0.9, 0.75)],
                        [n(0, NOTE.Fs5, 0.8, 0.72), n(0.5, NOTE.Cs6, 0.8, 0.65), n(1, NOTE.A5, 0.8, 0.7), n(1.5, NOTE.Cs6, 0.8, 0.62), n(2, NOTE.Fs5, 0.8, 0.72), n(2.5, NOTE.Gs5, 0.8, 0.65), n(3, NOTE.A5, 0.9, 0.75)],
                        [n(0, NOTE.D5, 0.8, 0.72), n(0.5, NOTE.A5, 0.8, 0.65), n(1, NOTE.Fs5, 0.8, 0.7), n(1.5, NOTE.A5, 0.8, 0.62), n(2, NOTE.D6, 0.9, 0.78), n(3, NOTE.Cs6, 0.9, 0.72)],
                    ],
                    koto: [
                        [n(0, NOTE.E5, 1.0, 0.65), n(2, NOTE.A5, 1.0, 0.7)],
                        [n(0, NOTE.B4, 1.0, 0.65), n(2, NOTE.Gs5, 1.0, 0.7)],
                        [n(0, NOTE.Cs5, 1.0, 0.65), n(2, NOTE.Fs5, 1.0, 0.7)],
                        [n(0, NOTE.A4, 1.0, 0.65), n(2, NOTE.E5, 1.0, 0.7)],
                    ],
                    shaker: [
                        [n(0.5, 0.055), n(1.5, 0.065), n(2.5, 0.055), n(3.5, 0.065)],
                        [n(0.5, 0.055), n(1.5, 0.065), n(2.5, 0.055), n(3.5, 0.065)],
                        [n(0.5, 0.055), n(1.5, 0.065), n(2.5, 0.055), n(3.5, 0.065)],
                        [n(0.5, 0.06), n(1.5, 0.07), n(2.5, 0.06), n(3.5, 0.075)],
                    ],
                    chimeBars: { 0: NOTE.A6, 2: NOTE.Fs6 },
                },
                {
                    name: "Cloud Sovereign",
                    bpm: 82,
                    beats: 4, // Grand regal heavenly court anthem
                    filterHz: 6800,
                    dry: 0.86,
                    wet: 0.58,
                    choirLevel: 0.18,
                    padLevel: 0.18,
                    padCutoff: 980,
                    chords: [
                        [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.D4],
                        [NOTE.C3, NOTE.E3, NOTE.G3, NOTE.C4], // Mixolydian noble lift!
                        [NOTE.G2, NOTE.B2, NOTE.D3, NOTE.G3],
                        [NOTE.A2, NOTE.E3, NOTE.A3, NOTE.Cs4],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 3.2, 0.9)],
                        [n(0, NOTE.C2, 3.2, 0.9)],
                        [n(0, NOTE.G2, 3.2, 0.9)],
                        [n(0, NOTE.A2, 3.2, 0.9)],
                    ],
                    bassStyle: "sub",
                    hornBars: [
                        [n(0, NOTE.D3, 2.8, 0.42)],
                        [n(0, NOTE.C3, 2.8, 0.42)],
                        [n(0, NOTE.G2, 2.8, 0.42)],
                        [n(0, NOTE.A2, 3.0, 0.48)],
                    ],
                    erhu: [
                        [n(0, NOTE.A4, 1.8, 0.98, NOTE.G4), n(2, NOTE.D5, 1.9, 1.05, NOTE.Cs5)],
                        [n(0, NOTE.E5, 1.6, 1.0), n(1.75, NOTE.C5, 1.2, 0.92), n(3, NOTE.D5, 1.1, 0.9)],
                        [n(0, NOTE.B4, 1.8, 0.95, NOTE.A4), n(2, NOTE.G5, 1.9, 1.05, NOTE.Fs5)],
                        [n(0, NOTE.Fs5, 1.6, 0.98), n(1.75, NOTE.E5, 2.1, 0.95)],
                    ],
                    taiko: [
                        [n(0, 104, 42, 0.48, 0.48), n(2, 118, 48, 0.32, 0.3)],
                        [n(0, 104, 42, 0.46, 0.48), n(2, 118, 48, 0.32, 0.3)],
                        [n(0, 104, 42, 0.48, 0.48), n(2, 118, 48, 0.34, 0.3)],
                        [n(0, 104, 42, 0.52, 0.5), n(2, 112, 46, 0.38, 0.34), n(3, 134, 58, 0.34, 0.25)],
                    ],
                    chimeBars: { 0: NOTE.D6, 3: NOTE.A5 },
                },
            ],
        },

        nirvana: {
            label: "Timeless Nirvana",
            variations: [
                {
                    name: "Empty Mirror",
                    bpm: 48,
                    beats: 4, // Ultra-slow meditative temple bowls, zero drums
                    filterHz: 4800,
                    dry: 0.72,
                    wet: 0.78,
                    padLevel: 0.14,
                    padCutoff: 520,
                    chords: [
                        [NOTE.Cs3, NOTE.Gs3, NOTE.E4],
                        [NOTE.A2, NOTE.E3, NOTE.Cs4],
                        [NOTE.B2, NOTE.Fs3, NOTE.Ds4],
                        [NOTE.Gs2, NOTE.Ds3, NOTE.B3],
                    ],
                    bass: [
                        [n(0, NOTE.Cs2, 3.9, 0.65)],
                        [n(0, NOTE.A2, 3.9, 0.65)],
                        [n(0, NOTE.B2, 3.9, 0.65)],
                        [n(0, NOTE.Gs2, 3.9, 0.65)],
                    ],
                    bassStyle: "sub",
                    bowlBars: { 0: NOTE.Cs4, 1: NOTE.A3, 2: NOTE.B3, 3: NOTE.Gs3 },
                    flute: [
                        [n(1.2, NOTE.Gs4, 2.7, 0.85)],
                        [n(0.5, NOTE.E4, 3.2, 0.85)],
                        [n(1.2, NOTE.Fs4, 2.7, 0.85)],
                        [n(0.6, NOTE.Ds4, 3.2, 0.8)],
                    ],
                },
                {
                    name: "Still Samsara",
                    bpm: 64,
                    beats: 3, // Hypnotic cyclical 3/4 crystal pendulum
                    filterHz: 5600,
                    dry: 0.76,
                    wet: 0.74,
                    choirLevel: 0.12,
                    padLevel: 0.13,
                    padCutoff: 740,
                    chords: [
                        [NOTE.B2, NOTE.Fs3, NOTE.Ds4],
                        [NOTE.Gs2, NOTE.Ds3, NOTE.B3],
                        [NOTE.E2, NOTE.B2, NOTE.Gs3],
                        [NOTE.Fs2, NOTE.Cs3, NOTE.As3],
                    ],
                    bass: [
                        [n(0, NOTE.B2, 2.8, 0.68)],
                        [n(0, NOTE.Gs2, 2.8, 0.68)],
                        [n(0, NOTE.E2, 2.8, 0.68)],
                        [n(0, NOTE.Fs2, 2.8, 0.68)],
                    ],
                    bassStyle: "sub",
                    crystal: [
                        [n(0, NOTE.B5, 2.2, 0.68), n(1, NOTE.Ds5, 2.0, 0.52), n(2, NOTE.Fs5, 2.0, 0.58)],
                        [n(0, NOTE.Gs5, 2.2, 0.68), n(1, NOTE.B4, 2.0, 0.52), n(2, NOTE.Ds5, 2.0, 0.58)],
                        [n(0, NOTE.E5, 2.2, 0.68), n(1, NOTE.Gs4, 2.0, 0.52), n(2, NOTE.B4, 2.0, 0.58)],
                        [n(0, NOTE.Fs5, 2.2, 0.68), n(1, NOTE.As4, 2.0, 0.52), n(2, NOTE.Cs5, 2.0, 0.58)],
                    ],
                    bowlBars: { 0: NOTE.B3, 2: NOTE.E3 },
                },
                {
                    name: "Boundless Breath",
                    bpm: 54,
                    beats: 4, // Ethereal E Lydian cosmic wonder
                    filterHz: 6000,
                    dry: 0.78,
                    wet: 0.76,
                    choirLevel: 0.22,
                    padLevel: 0.16,
                    padCutoff: 880,
                    chords: [
                        [NOTE.E3, NOTE.Gs3, NOTE.B3, NOTE.Ds4],
                        [NOTE.Fs3, NOTE.As3, NOTE.Cs4, NOTE.E4], // Lydian II major glow!
                        [NOTE.Cs3, NOTE.E3, NOTE.Gs3, NOTE.B3],
                        [NOTE.A2, NOTE.Cs3, NOTE.E3, NOTE.Gs3],
                    ],
                    bass: [
                        [n(0, NOTE.E2, 3.8, 0.7)],
                        [n(0, NOTE.Fs2, 3.8, 0.7)],
                        [n(0, NOTE.Cs2, 3.8, 0.7)],
                        [n(0, NOTE.A2, 3.8, 0.7)],
                    ],
                    bassStyle: "sub",
                    erhu: [
                        [n(0.5, NOTE.B4, 3.2, 0.85, NOTE.Gs4)],
                        [n(0.4, NOTE.As4, 2.2, 0.88, NOTE.Gs4), n(2.7, NOTE.Cs5, 1.4, 0.82)],
                        [n(0.5, NOTE.Gs4, 3.2, 0.86)],
                        [n(0.4, NOTE.E5, 2.0, 0.85, NOTE.Ds5), n(2.5, NOTE.Cs5, 1.6, 0.82)],
                    ],
                    chimeBars: { 0: NOTE.E6, 1: NOTE.As4 * 2, 3: NOTE.Gs5 },
                },
            ],
        },

        forbidden: {
            label: "Forbidden Sovereign",
            variations: [
                {
                    name: "Obsidian Throne",
                    bpm: 68,
                    beats: 4, // Heavy dark imperial villain march
                    filterHz: 4200,
                    dry: 0.88,
                    wet: 0.60,
                    choirLevel: 0.18,
                    padLevel: 0.18,
                    padCutoff: 480,
                    chords: [
                        [NOTE.D2, NOTE.A2, NOTE.F3],
                        [NOTE.As2, NOTE.F3, NOTE.D3],
                        [NOTE.G2, NOTE.D3, NOTE.As3],
                        [NOTE.A2, NOTE.E3, NOTE.Cs3],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 3.6, 1.05)],
                        [n(0, NOTE.As2, 3.6, 1.05)],
                        [n(0, NOTE.G2, 3.6, 1.05)],
                        [n(0, NOTE.A2, 3.6, 1.05)],
                    ],
                    bassStyle: "growl",
                    hornBars: [
                        [n(0, NOTE.D3, 2.8, 0.68)],
                        [n(0, NOTE.As2, 2.8, 0.65)],
                        [n(0, NOTE.G2, 2.8, 0.68)],
                        [n(0, NOTE.A2, 3.2, 0.74)],
                    ],
                    taiko: [
                        [n(0, 90, 34, 0.70, 0.72), n(2.5, 108, 42, 0.44, 0.4)],
                        [n(0, 90, 34, 0.68, 0.70), n(2, 98, 38, 0.50, 0.45)],
                        [n(0, 90, 34, 0.70, 0.72), n(2.5, 108, 42, 0.44, 0.4)],
                        [n(0, 82, 32, 0.74, 0.76), n(1.5, 98, 38, 0.48, 0.4), n(3, 112, 44, 0.56, 0.48)],
                    ],
                    erhu: [
                        [n(0.5, NOTE.F4, 2.0, 0.92, NOTE.E4), n(2.6, NOTE.D4, 1.5, 0.9)],
                        [n(0, NOTE.As4, 1.9, 0.95), n(2, NOTE.A4, 1.9, 0.92)],
                        [n(0, NOTE.G4, 2.0, 0.92), n(2.2, NOTE.F4, 1.7, 0.9)],
                        [n(0, NOTE.Cs5, 1.8, 1.0, NOTE.D5), n(2, NOTE.A4, 2.0, 0.95)],
                    ],
                    gongBars: { 0: NOTE.D2 },
                },
                {
                    name: "Blood Eclipse",
                    bpm: 108,
                    beats: 4, // Sinister hypnotic C Phrygian Dominant groove!
                    filterHz: 4600,
                    dry: 0.96,
                    wet: 0.42,
                    padLevel: 0.14,
                    padCutoff: 540,
                    chords: [
                        [NOTE.C2, NOTE.G2, NOTE.E3],
                        [NOTE.Cs2, NOTE.Gs2, NOTE.F3],
                        [NOTE.C2, NOTE.G2, NOTE.E3],
                        [NOTE.As2, NOTE.F3, NOTE.Cs3],
                    ],
                    bass: [
                        [n(0, NOTE.C2, 0.6, 1.0), n(0.75, NOTE.C2, 0.4, 0.75), n(1.5, NOTE.G2, 0.6, 0.9), n(2.5, NOTE.C2, 0.6, 0.95), n(3.5, NOTE.Cs2, 0.4, 0.85)],
                        [n(0, NOTE.Cs2, 0.6, 1.0), n(0.75, NOTE.Cs2, 0.4, 0.75), n(1.5, NOTE.Gs2, 0.6, 0.9), n(2.5, NOTE.Cs2, 0.6, 0.95), n(3.5, NOTE.C2, 0.4, 0.85)],
                        [n(0, NOTE.C2, 0.6, 1.0), n(0.75, NOTE.C2, 0.4, 0.75), n(1.5, NOTE.G2, 0.6, 0.9), n(2.5, NOTE.C2, 0.6, 0.95), n(3.5, NOTE.As2, 0.4, 0.85)],
                        [n(0, NOTE.As2, 0.6, 1.0), n(0.75, NOTE.As2, 0.4, 0.75), n(1.5, NOTE.F2, 0.6, 0.9), n(2.5, NOTE.Gs2, 0.6, 0.95), n(3.5, NOTE.G2, 0.4, 0.9)],
                    ],
                    bassStyle: "growl",
                    koto: [
                        [n(0, NOTE.C4, 0.5, 0.95), n(0.5, NOTE.Cs4, 0.5, 0.85), n(1, NOTE.E4, 0.5, 0.95), n(1.5, NOTE.F4, 0.5, 0.85), n(2, NOTE.G4, 0.6, 1.0), n(2.75, NOTE.F4, 0.5, 0.85), n(3.25, NOTE.E4, 0.6, 0.9)],
                        [n(0, NOTE.Cs4, 0.5, 0.95), n(0.5, NOTE.F4, 0.5, 0.85), n(1, NOTE.Gs4, 0.6, 1.0), n(2, NOTE.G4, 0.6, 0.95), n(2.75, NOTE.F4, 0.5, 0.85), n(3.25, NOTE.E4, 0.6, 0.9)],
                        [n(0, NOTE.C4, 0.5, 0.95), n(0.5, NOTE.E4, 0.5, 0.85), n(1, NOTE.G4, 0.6, 1.0), n(2, NOTE.Gs4, 0.6, 1.0), n(2.75, NOTE.G4, 0.5, 0.9), n(3.25, NOTE.E4, 0.6, 0.9)],
                        [n(0, NOTE.As3, 0.5, 0.95), n(0.5, NOTE.Cs4, 0.5, 0.85), n(1, NOTE.F4, 0.6, 0.95), n(2, NOTE.E4, 0.6, 1.0), n(2.75, NOTE.Cs4, 0.5, 0.88), n(3.25, NOTE.C4, 0.6, 0.92)],
                    ],
                    erhu: [
                        [n(0, NOTE.E5, 1.4, 0.95, NOTE.F5), n(1.5, NOTE.Cs5, 1.0, 0.92), n(2.6, NOTE.C5, 1.4, 0.95)],
                        [n(0, NOTE.F5, 1.8, 1.0, NOTE.E5), n(2, NOTE.Gs5, 1.8, 1.0)],
                        [n(0, NOTE.G5, 1.3, 1.0), n(1.5, NOTE.Gs5, 0.9, 0.95), n(2.5, NOTE.E5, 1.5, 0.95)],
                        [n(0, NOTE.Cs5, 1.6, 0.98, NOTE.C5), n(1.8, NOTE.G4, 2.0, 0.95)],
                    ],
                    taiko: [
                        [n(0, 110, 42, 0.58, 0.42), n(1.5, 148, 66, 0.36, 0.24), n(2.5, 114, 44, 0.48, 0.36)],
                        [n(0, 110, 42, 0.58, 0.42), n(1.5, 148, 66, 0.36, 0.24), n(2.5, 114, 44, 0.48, 0.36), n(3.5, 160, 72, 0.38, 0.22)],
                        [n(0, 110, 42, 0.58, 0.42), n(1.5, 148, 66, 0.36, 0.24), n(2.5, 114, 44, 0.48, 0.36)],
                        [n(0, 102, 40, 0.62, 0.46), n(1, 142, 62, 0.4, 0.24), n(2, 110, 42, 0.56, 0.4), n(3, 162, 72, 0.46, 0.26)],
                    ],
                    clap: [
                        [n(1, 0.16), n(3, 0.18)],
                        [n(1, 0.16), n(3, 0.18)],
                        [n(1, 0.18), n(3, 0.2)],
                        [n(1, 0.18), n(3, 0.22)],
                    ],
                },
                {
                    name: "Immortal Dominion",
                    bpm: 92,
                    beats: 4, // Colossal dark sovereign overture
                    filterHz: 4800,
                    dry: 0.90,
                    wet: 0.54,
                    choirLevel: 0.22,
                    padLevel: 0.18,
                    padCutoff: 560,
                    chords: [
                        [NOTE.A2, NOTE.E3, NOTE.C4],
                        [NOTE.F2, NOTE.C3, NOTE.A3],
                        [NOTE.D2, NOTE.A2, NOTE.F3],
                        [NOTE.E2, NOTE.B2, NOTE.Gs3],
                    ],
                    bass: [
                        [n(0, NOTE.A2, 1.8, 1.05), n(2, NOTE.A2, 1.8, 0.9)],
                        [n(0, NOTE.F2, 1.8, 1.05), n(2, NOTE.F2, 1.8, 0.9)],
                        [n(0, NOTE.D2, 1.8, 1.05), n(2, NOTE.D2, 1.8, 0.9)],
                        [n(0, NOTE.E2, 1.8, 1.05), n(2, NOTE.Gs2, 1.8, 0.98)],
                    ],
                    bassStyle: "growl",
                    koto: [
                        [n(0, NOTE.A4, 0.5, 0.85), n(0.5, NOTE.E5, 0.4, 0.75), n(1, NOTE.C5, 0.5, 0.85), n(1.5, NOTE.A4, 0.4, 0.7), n(2, NOTE.E5, 0.5, 0.88), n(2.5, NOTE.C5, 0.4, 0.75), n(3, NOTE.A4, 0.5, 0.85), n(3.5, NOTE.E5, 0.4, 0.75)],
                        [n(0, NOTE.F4, 0.5, 0.85), n(0.5, NOTE.C5, 0.4, 0.75), n(1, NOTE.A4, 0.5, 0.85), n(1.5, NOTE.F4, 0.4, 0.7), n(2, NOTE.C5, 0.5, 0.88), n(2.5, NOTE.A4, 0.4, 0.75), n(3, NOTE.F4, 0.5, 0.85), n(3.5, NOTE.C5, 0.4, 0.75)],
                        [n(0, NOTE.D4, 0.5, 0.85), n(0.5, NOTE.A4, 0.4, 0.75), n(1, NOTE.F4, 0.5, 0.85), n(1.5, NOTE.D4, 0.4, 0.7), n(2, NOTE.A4, 0.5, 0.88), n(2.5, NOTE.F4, 0.4, 0.75), n(3, NOTE.D4, 0.5, 0.85), n(3.5, NOTE.A4, 0.4, 0.75)],
                        [n(0, NOTE.E4, 0.5, 0.9), n(0.5, NOTE.B4, 0.4, 0.8), n(1, NOTE.Gs4, 0.5, 0.9), n(1.5, NOTE.E4, 0.4, 0.75), n(2, NOTE.Gs4, 0.5, 0.95), n(2.5, NOTE.B4, 0.4, 0.85), n(3, NOTE.E5, 0.6, 1.0)],
                    ],
                    hornBars: [
                        [n(0, NOTE.A2, 2.0, 0.6)],
                        [n(0, NOTE.F2, 2.0, 0.6)],
                        [n(0, NOTE.D2, 2.0, 0.62)],
                        [n(0, NOTE.E2, 3.0, 0.72)],
                    ],
                    taiko: [
                        [n(0, 96, 36, 0.68, 0.55), n(0.5, 134, 58, 0.34, 0.25), n(2, 98, 38, 0.58, 0.48), n(3.5, 140, 62, 0.38, 0.26)],
                        [n(0, 96, 36, 0.68, 0.55), n(0.5, 134, 58, 0.34, 0.25), n(2, 98, 38, 0.58, 0.48), n(3.5, 140, 62, 0.38, 0.26)],
                        [n(0, 96, 36, 0.7, 0.55), n(0.5, 134, 58, 0.36, 0.25), n(2, 98, 38, 0.6, 0.48), n(3.5, 140, 62, 0.4, 0.26)],
                        [n(0, 90, 34, 0.72, 0.6), n(1, 128, 54, 0.46, 0.32), n(2, 96, 36, 0.64, 0.5), n(2.5, 134, 58, 0.46, 0.3), n(3, 148, 66, 0.52, 0.3), n(3.5, 160, 72, 0.56, 0.28)],
                    ],
                    flute: [
                        [n(0, NOTE.A5, 1.5, 0.9), n(2, NOTE.E5, 1.7, 0.88)],
                        [n(0, NOTE.F5, 1.5, 0.9), n(2, NOTE.C5, 1.7, 0.88)],
                        [n(0, NOTE.D5, 1.5, 0.92), n(2, NOTE.A5, 1.7, 0.95)],
                        [n(0, NOTE.Gs5, 1.8, 1.0), n(2, NOTE.E5, 1.9, 0.95)],
                    ],
                    gongBars: { 0: NOTE.A2 },
                },
            ],
        },
    }

    // Audio engine state
    let audioCtx = null
    let masterGain = null
    let dryGain = null
    let wetGain = null
    let reverbNode = null
    let masterFilter = null
    let noiseBuffer = null
    let ambienceNode = null
    let currentAmbienceType = null

    let musicEnabled = true
    let musicVolume = DEFAULT_VOLUME
    let selectedTrack = "auto"
    let nowPlayingText = "Auto (By Rebirth Status)"
    let isStarted = false
    let currentMode = "ambient" // "ambient" | "battle"
    let activeThemeKey = "normal"
    let activeVariationIdx = 0
    let barIndex = 0
    let battleBarIndex = 0
    let loopTimer = null
    let noteTimers = []
    let unlocked = false

    function clamp01(v) {
        return Math.min(1, Math.max(0, Number.isFinite(v) ? v : DEFAULT_VOLUME))
    }

    function detectRebirthThemeKey() {
        try {
            const completed = (typeof gameData !== "undefined" && Array.isArray(gameData?.majorRebirthsCompleted))
                ? gameData.majorRebirthsCompleted
                : []
            for (const tier of REBIRTH_ORDER) {
                if (tier !== "normal" && completed.includes(tier)) return tier
            }
        } catch (e) {
            // ignore before gameData ready
        }
        return "normal"
    }

    function parseTrackSelection(trackId) {
        if (typeof trackId !== "string" || !trackId || trackId === "auto") {
            return { id: "auto", type: "auto", themeKey: null, variationIndex: null }
        }
        if (trackId === "battle") {
            return { id: "battle", type: "battle", themeKey: null, variationIndex: null }
        }
        if (VALID_THEMES.has(trackId)) {
            return { id: trackId, type: "theme", themeKey: trackId, variationIndex: null }
        }
        const parts = trackId.split(":")
        if (parts.length === 2 && VALID_THEMES.has(parts[0])) {
            const theme = REBIRTH_THEMES[parts[0]]
            const idx = Number(parts[1])
            if (Number.isInteger(idx) && theme && idx >= 0 && idx < theme.variations.length) {
                return { id: `${parts[0]}:${idx}`, type: "variation", themeKey: parts[0], variationIndex: idx }
            }
        }
        return { id: "auto", type: "auto", themeKey: null, variationIndex: null }
    }

    function formatNowPlaying(parsed, themeKey, varIdx) {
        if (parsed.type === "battle") return "Patriarch Duel (Manual)"
        const theme = REBIRTH_THEMES[themeKey] || REBIRTH_THEMES.normal
        const variation = theme.variations[varIdx % theme.variations.length]
        const suffix = parsed.type === "auto" ? " (Auto)" : (parsed.type === "variation" ? " (Loop)" : " (Rotating)")
        return `${theme.label}: ${variation.name}${suffix}`
    }

    function loadMusicSettings() {
        try {
            const storedEnabled = window.localStorage.getItem(MUSIC_ENABLED_KEY)
            musicEnabled = !(storedEnabled === "0" || storedEnabled === "false")
            const storedVol = parseFloat(window.localStorage.getItem(MUSIC_VOLUME_KEY))
            musicVolume = Number.isFinite(storedVol) ? clamp01(storedVol) : DEFAULT_VOLUME
            const storedTrack = window.localStorage.getItem(MUSIC_SELECTION_KEY)
            selectedTrack = parseTrackSelection(storedTrack).id
        } catch (e) {
            musicEnabled = true
            musicVolume = DEFAULT_VOLUME
            selectedTrack = "auto"
        }
        const parsed = parseTrackSelection(selectedTrack)
        activeThemeKey = parsed.themeKey || detectRebirthThemeKey()
        activeVariationIdx = parsed.type === "variation" ? parsed.variationIndex : 0
        nowPlayingText = formatNowPlaying(parsed, activeThemeKey, activeVariationIdx)
        updateMusicUI()
    }

    function saveMusicSettings() {
        try {
            window.localStorage.setItem(MUSIC_ENABLED_KEY, musicEnabled ? "1" : "0")
            window.localStorage.setItem(MUSIC_VOLUME_KEY, String(musicVolume.toFixed(2)))
            window.localStorage.setItem(MUSIC_SELECTION_KEY, selectedTrack)
        } catch (e) {
            // ignore storage errors
        }
    }

    function updateMusicUI() {
        const btn = document.getElementById("ambientMusicToggleButton")
        if (btn) {
            btn.textContent = musicEnabled ? "Ambient Music: On" : "Ambient Music: Off"
            btn.setAttribute("aria-pressed", musicEnabled ? "true" : "false")
            btn.classList.toggle("fx-off", !musicEnabled)
        }
        const slider = document.getElementById("ambientMusicVolumeSlider")
        if (slider) {
            const pct = Math.round(musicVolume * 100)
            if (String(slider.value) !== String(pct)) slider.value = String(pct)
        }
        const label = document.getElementById("ambientMusicVolumeDisplay")
        if (label) label.textContent = `${Math.round(musicVolume * 100)}%`
        const select = document.getElementById("musicTrackSelect")
        if (select && select.value !== selectedTrack) select.value = selectedTrack
        const resetBtn = document.getElementById("musicAutoResetButton")
        if (resetBtn) resetBtn.disabled = selectedTrack === "auto"
        const nowEl = document.getElementById("musicNowPlaying")
        if (nowEl) nowEl.textContent = musicEnabled ? nowPlayingText : "Music Off"
    }

    // ---- Audio graph setup ----
    function createReverbImpulse(ctx, durationSec = 3.0, decay = 2.5) {
        const sampleRate = ctx.sampleRate
        const length = Math.floor(sampleRate * durationSec)
        const impulse = ctx.createBuffer(2, length, sampleRate)
        for (let ch = 0; ch < 2; ch++) {
            const data = impulse.getChannelData(ch)
            let lastOut = 0
            for (let i = 0; i < length; i++) {
                const env = Math.pow(1 - i / length, decay)
                const white = Math.random() * 2 - 1
                lastOut = (lastOut + 0.34 * white) / 1.34
                data[i] = lastOut * env * 1.45
            }
        }
        return impulse
    }

    function createNoiseBuffer(ctx) {
        const sampleRate = ctx.sampleRate
        const length = sampleRate * 3
        const buffer = ctx.createBuffer(1, length, sampleRate)
        const data = buffer.getChannelData(0)
        let b0 = 0, b1 = 0, b2 = 0
        for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1
            b0 = 0.997 * b0 + white * 0.029
            b1 = 0.985 * b1 + white * 0.032
            b2 = 0.950 * b2 + white * 0.048
            data[i] = (b0 + b1 + b2 + white * 0.03) * 0.65
        }
        return buffer
    }

    function ensureAudioGraph() {
        if (audioCtx) return true
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (!AudioCtx) return false
        audioCtx = new AudioCtx()

        const limiter = audioCtx.createDynamicsCompressor()
        limiter.threshold.value = -7
        limiter.knee.value = 10
        limiter.ratio.value = 6
        limiter.attack.value = 0.008
        limiter.release.value = 0.16

        masterFilter = audioCtx.createBiquadFilter()
        masterFilter.type = "lowpass"
        masterFilter.frequency.value = 5400
        masterFilter.Q.value = 0.55

        masterGain = audioCtx.createGain()
        masterGain.gain.value = 0

        dryGain = audioCtx.createGain()
        dryGain.gain.value = 0.92

        wetGain = audioCtx.createGain()
        wetGain.gain.value = 0.42

        reverbNode = audioCtx.createConvolver()
        reverbNode.buffer = createReverbImpulse(audioCtx, 3.0, 2.5)
        noiseBuffer = createNoiseBuffer(audioCtx)

        dryGain.connect(masterFilter)
        wetGain.connect(reverbNode)
        reverbNode.connect(masterFilter)
        masterFilter.connect(limiter)
        limiter.connect(masterGain)
        masterGain.connect(audioCtx.destination)
        return true
    }

    function connectVoice(node, panValue = 0, wetScale = 1) {
        if (!dryGain || !wetGain) return
        let target = node
        if (typeof audioCtx.createStereoPanner === "function") {
            const panner = audioCtx.createStereoPanner()
            panner.pan.value = Math.max(-0.85, Math.min(0.85, panValue))
            node.connect(panner)
            target = panner
        }
        target.connect(dryGain)
        if (wetScale > 0) {
            if (wetScale === 1) {
                target.connect(wetGain)
            } else {
                const send = audioCtx.createGain()
                send.gain.value = wetScale
                target.connect(send)
                send.connect(wetNodeOrFallback())
            }
        }
    }

    function wetNodeOrFallback() { return wetGain }

    function applyMixProfile(filterHz, dry, wet) {
        if (!audioCtx) return
        const now = audioCtx.currentTime
        if (masterFilter) {
            masterFilter.frequency.cancelScheduledValues(now)
            masterFilter.frequency.setTargetAtTime(filterHz, now, 0.35)
        }
        if (dryGain) dryGain.gain.setTargetAtTime(dry, now, 0.25)
        if (wetGain) wetGain.gain.setTargetAtTime(wet, now, 0.25)
    }

    // ---- Ambient wind/rain texture bed ----
    function setAmbience(spec) {
        if (!audioCtx || !noiseBuffer) return
        const nextType = spec ? spec.type : null
        const targetGain = spec ? spec.gain : 0
        const now = audioCtx.currentTime

        if (!nextType) {
            if (ambienceNode) {
                ambienceNode.gain.gain.setTargetAtTime(0, now, 0.45)
                const old = ambienceNode
                ambienceNode = null
                currentAmbienceType = null
                setTimeout(() => { try { old.src.stop(); old.lfo?.stop() } catch (e) {} }, 1200)
            }
            return
        }

        if (ambienceNode && currentAmbienceType === nextType) {
            ambienceNode.gain.gain.setTargetAtTime(targetGain, now, 0.6)
            return
        }

        if (ambienceNode) {
            const old = ambienceNode
            old.gain.gain.setTargetAtTime(0, now, 0.3)
            setTimeout(() => { try { old.src.stop(); old.lfo?.stop() } catch (e) {} }, 900)
            ambienceNode = null
        }

        const src = audioCtx.createBufferSource()
        src.buffer = noiseBuffer
        src.loop = true

        const filter = audioCtx.createBiquadFilter()
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(targetGain, now + 0.8)

        let lfo = null
        if (nextType === "rain") {
            filter.type = "bandpass"
            filter.frequency.value = 1850
            filter.Q.value = 0.65
        } else if (nextType === "warm") {
            filter.type = "lowpass"
            filter.frequency.value = 420
            filter.Q.value = 0.7
        } else {
            // Bamboo breeze: gently sweeping airy noise
            filter.type = "bandpass"
            filter.frequency.value = 680
            filter.Q.value = 1.4
            lfo = audioCtx.createOscillator()
            const lfoGain = audioCtx.createGain()
            lfo.type = "sine"
            lfo.frequency.value = 0.14
            lfoGain.gain.value = 280
            lfo.connect(lfoGain)
            lfoGain.connect(filter.frequency)
            lfo.start(now)
        }

        src.connect(filter)
        filter.connect(gain)
        connectVoice(gain, 0, nextType === "rain" ? 0.35 : 0.6)
        src.start(now)
        ambienceNode = { src, filter, gain, lfo }
        currentAmbienceType = nextType
    }

    // ---- 16 Tailored Instruments ----

    // 1. Warm evolving chord pad
    function playWarmPad(freqs, durSec, peakGain = 0.14, cutoffHz = 760) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const filter = audioCtx.createBiquadFilter()
        filter.type = "lowpass"
        filter.frequency.setValueAtTime(cutoffHz * 0.65, now)
        filter.frequency.linearRampToValueAtTime(cutoffHz * 1.15, now + durSec * 0.45)
        filter.frequency.linearRampToValueAtTime(cutoffHz * 0.75, now + durSec)
        filter.Q.value = 0.7

        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.9, durSec * 0.25))
        gain.gain.setValueAtTime(peakGain * 0.88, now + durSec * 0.72)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.55)

        filter.connect(gain)
        connectVoice(gain, 0, 0.9)

        freqs.forEach((f, idx) => {
            const osc = audioCtx.createOscillator()
            osc.type = idx % 2 === 0 ? "triangle" : "sine"
            osc.frequency.value = f
            osc.detune.value = (idx - (freqs.length - 1) / 2) * 5
            const vg = audioCtx.createGain()
            vg.gain.value = 1 / Math.max(2, freqs.length)
            osc.connect(vg)
            vg.connect(filter)
            osc.start(now)
            osc.stop(now + durSec + 0.65)
        })
    }

    // 2. Ethereal formant vocal choir ("Ahhh/Oohh")
    function playChorusChoir(freqs, durSec, peakGain = 0.16) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(1.1, durSec * 0.3))
        gain.gain.setValueAtTime(peakGain * 0.85, now + durSec * 0.72)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.7)

        const f1 = audioCtx.createBiquadFilter()
        f1.type = "bandpass"
        f1.frequency.value = 620
        f1.Q.value = 2.6

        const f2 = audioCtx.createBiquadFilter()
        f2.type = "bandpass"
        f2.frequency.value = 1220
        f2.Q.value = 3.2

        const g1 = audioCtx.createGain(); g1.gain.value = 0.75
        const g2 = audioCtx.createGain(); g2.gain.value = 0.45
        f1.connect(g1); g1.connect(gain)
        f2.connect(g2); g2.connect(gain)
        connectVoice(gain, 0, 1.0)

        freqs.slice(0, 3).forEach((f, idx) => {
            const osc = audioCtx.createOscillator()
            osc.type = "sawtooth"
            osc.frequency.value = f
            osc.detune.value = (idx - 1) * 7
            const vg = audioCtx.createGain()
            vg.gain.value = 0.42
            osc.connect(vg)
            vg.connect(f1)
            vg.connect(f2)
            osc.start(now)
            osc.stop(now + durSec + 0.8)
        })
    }

    // 3. Multi-style Bass ("sub" | "plucked" | "growl")
    function playBass(freq, durSec = 0.8, peakGain = 0.28, style = "plucked") {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        const filter = audioCtx.createBiquadFilter()
        filter.type = "lowpass"

        if (style === "growl") {
            osc.type = "sawtooth"
            osc.frequency.value = freq
            filter.frequency.setValueAtTime(Math.min(580, freq * 4.5), now)
            filter.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 1.6), now + Math.min(0.6, durSec))
            filter.Q.value = 1.6
            gain.gain.setValueAtTime(0.0001, now)
            gain.gain.linearRampToValueAtTime(peakGain * 0.9, now + 0.025)
            gain.gain.exponentialRampToValueAtTime(peakGain * 0.55, now + Math.min(0.18, durSec * 0.4))
            gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.12)
        } else if (style === "sub") {
            osc.type = "sine"
            osc.frequency.value = freq
            filter.frequency.value = 260
            gain.gain.setValueAtTime(0.0001, now)
            gain.gain.linearRampToValueAtTime(peakGain * 1.05, now + 0.18)
            gain.gain.setValueAtTime(peakGain * 0.8, now + durSec * 0.7)
            gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.25)
        } else {
            osc.type = "triangle"
            osc.frequency.setValueAtTime(freq * 1.006, now)
            osc.frequency.exponentialRampToValueAtTime(freq, now + 0.04)
            filter.frequency.setValueAtTime(520, now)
            filter.frequency.exponentialRampToValueAtTime(180, now + durSec * 0.8)
            gain.gain.setValueAtTime(0.0001, now)
            gain.gain.linearRampToValueAtTime(peakGain, now + 0.015)
            gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.08)
        }

        osc.connect(filter)
        filter.connect(gain)
        connectVoice(gain, 0, style === "growl" ? 0.28 : 0.22)
        osc.start(now)
        osc.stop(now + durSec + 0.3)
    }

    // 4. Crisp Guzheng / Koto pluck
    function playKoto(freq, peakGain = 0.28, decaySec = 1.8, pan = 0, brightness = 7.2) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.008)
        gain.gain.exponentialRampToValueAtTime(peakGain * 0.32, now + 0.16)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec)

        const filter = audioCtx.createBiquadFilter()
        filter.type = "lowpass"
        filter.frequency.setValueAtTime(Math.min(5800, freq * brightness), now)
        filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.4), now + Math.min(0.9, decaySec * 0.5))
        filter.Q.value = 1.25

        const body = audioCtx.createOscillator()
        body.type = "triangle"
        body.frequency.setValueAtTime(freq * 1.008, now)
        body.frequency.exponentialRampToValueAtTime(freq, now + 0.045)

        const harm = audioCtx.createOscillator()
        harm.type = "sawtooth"
        harm.frequency.value = freq * 2
        const hg = audioCtx.createGain()
        hg.gain.setValueAtTime(0.18, now)
        hg.gain.exponentialRampToValueAtTime(0.001, now + decaySec * 0.25)

        body.connect(filter)
        harm.connect(hg)
        hg.connect(filter)
        filter.connect(gain)
        connectVoice(gain, pan, 0.72)

        body.start(now); harm.start(now)
        body.stop(now + decaySec + 0.06); harm.stop(now + decaySec + 0.06)
    }

    // 5. Expressive Bamboo Flute (dizi / xiao)
    function playFlute(freq, durationSec = 1.5, peakGain = 0.15, pan = 0.1, sharp = false) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.18, durationSec * 0.22))
        gain.gain.setValueAtTime(peakGain * 0.88, now + durationSec * 0.72)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.12)

        const osc = audioCtx.createOscillator()
        osc.type = sharp ? "triangle" : "sine"
        osc.frequency.setValueAtTime(freq * (sharp ? 0.985 : 0.992), now)
        osc.frequency.linearRampToValueAtTime(freq, now + Math.min(0.14, durationSec * 0.2))

        const vib = audioCtx.createOscillator()
        const vibGain = audioCtx.createGain()
        vib.frequency.value = sharp ? 5.8 : 4.6
        vibGain.gain.setValueAtTime(0, now)
        vibGain.gain.linearRampToValueAtTime(freq * (sharp ? 0.009 : 0.006), now + Math.min(0.45, durationSec * 0.4))
        vib.connect(vibGain); vibGain.connect(osc.frequency)

        const filter = audioCtx.createBiquadFilter()
        filter.type = "lowpass"
        filter.frequency.value = freq * (sharp ? 3.8 : 2.8)
        osc.connect(filter); filter.connect(gain)

        if (noiseBuffer) {
            const breath = audioCtx.createBufferSource()
            breath.buffer = noiseBuffer; breath.loop = true
            const bp = audioCtx.createBiquadFilter()
            bp.type = "bandpass"; bp.frequency.value = freq * 1.2; bp.Q.value = 4.4
            const bg = audioCtx.createGain(); bg.gain.value = sharp ? 0.12 : 0.14
            breath.connect(bp); bp.connect(bg); bg.connect(gain)
            breath.start(now); breath.stop(now + durationSec + 0.16)
        }

        connectVoice(gain, pan, 0.85)
        osc.start(now); vib.start(now)
        osc.stop(now + durationSec + 0.16); vib.stop(now + durationSec + 0.16)
    }

    // 6. Bowed Singing Erhu (with emotional slide & nasal wooden resonance)
    function playErhu(freq, durationSec = 1.6, peakGain = 0.17, pan = -0.14, slideFrom = null) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.22, durationSec * 0.25))
        gain.gain.setValueAtTime(peakGain * 0.9, now + durationSec * 0.72)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.15)

        const bp1 = audioCtx.createBiquadFilter()
        bp1.type = "bandpass"; bp1.frequency.value = 720; bp1.Q.value = 2.0
        const bp2 = audioCtx.createBiquadFilter()
        bp2.type = "bandpass"; bp2.frequency.value = 1850; bp2.Q.value = 2.4
        const mix1 = audioCtx.createGain(); mix1.gain.value = 0.8
        const mix2 = audioCtx.createGain(); mix2.gain.value = 0.55
        bp1.connect(mix1); mix1.connect(gain)
        bp2.connect(mix2); mix2.connect(gain)

        const vib = audioCtx.createOscillator()
        const vibG = audioCtx.createGain()
        vib.frequency.value = 5.4
        vibG.gain.setValueAtTime(0, now)
        vibG.gain.linearRampToValueAtTime(freq * 0.011, now + Math.min(0.5, durationSec * 0.42))
        vib.connect(vibG)

        ;[-4, 4].forEach(det => {
            const osc = audioCtx.createOscillator()
            osc.type = "sawtooth"
            if (slideFrom) {
                osc.frequency.setValueAtTime(slideFrom, now)
                osc.frequency.exponentialRampToValueAtTime(freq, now + Math.min(0.18, durationSec * 0.2))
            } else {
                osc.frequency.value = freq
            }
            osc.detune.value = det
            vibG.connect(osc.frequency)
            const vg = audioCtx.createGain(); vg.gain.value = 0.52
            osc.connect(vg)
            vg.connect(bp1)
            vg.connect(bp2)
            osc.start(now)
            osc.stop(now + durationSec + 0.2)
        })
        vib.start(now); vib.stop(now + durationSec + 0.2)
        connectVoice(gain, pan, 0.9)
    }

    // 7. Sparkling FM Crystal Celesta / Glass Bell
    function playCrystal(freq, peakGain = 0.14, decaySec = 2.1, pan = 0) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const carrier = audioCtx.createOscillator()
        carrier.type = "sine"; carrier.frequency.value = freq

        const mod = audioCtx.createOscillator()
        mod.type = "sine"; mod.frequency.value = freq * 3.0
        const modGain = audioCtx.createGain()
        modGain.gain.setValueAtTime(freq * 1.4, now)
        modGain.gain.exponentialRampToValueAtTime(1, now + decaySec * 0.45)

        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.006)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec)

        mod.connect(modGain); modGain.connect(carrier.frequency)
        carrier.connect(gain)
        connectVoice(gain, pan, 1.0)
        carrier.start(now); mod.start(now)
        carrier.stop(now + decaySec + 0.08); mod.stop(now + decaySec + 0.08)
    }

    // 8. Shimmering Temple Chime
    function playChime(freq, peakGain = 0.11, decaySec = 4.2) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        ;[{ m: 1, a: 1, d: decaySec }, { m: 2, a: 0.4, d: decaySec * 0.7 }, { m: 2.98, a: 0.22, d: decaySec * 0.45 }].forEach((p, idx) => {
            const osc = audioCtx.createOscillator()
            osc.type = "sine"; osc.frequency.value = freq * p.m
            const g = audioCtx.createGain()
            g.gain.setValueAtTime(0.0001, now)
            g.gain.linearRampToValueAtTime(peakGain * p.a, now + 0.014)
            g.gain.exponentialRampToValueAtTime(0.0001, now + p.d)
            osc.connect(g)
            connectVoice(g, (idx - 1) * 0.25, 1.0)
            osc.start(now); osc.stop(now + p.d + 0.08)
        })
    }

    // 9. Tibetan Singing Bowl (beating hypnotic overtones)
    function playSingingBowl(freq, peakGain = 0.16, decaySec = 6.5) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        ;[{ m: 1.0, a: 1.0 }, { m: 1.006, a: 0.75 }, { m: 2.71, a: 0.35 }, { m: 4.82, a: 0.18 }].forEach((p, idx) => {
            const osc = audioCtx.createOscillator()
            osc.type = "sine"; osc.frequency.value = freq * p.m
            const g = audioCtx.createGain()
            g.gain.setValueAtTime(0.0001, now)
            g.gain.linearRampToValueAtTime(peakGain * p.a, now + 0.18)
            g.gain.exponentialRampToValueAtTime(0.0001, now + decaySec)
            osc.connect(g)
            connectVoice(g, (idx % 2 === 0 ? -0.22 : 0.22), 1.0)
            osc.start(now); osc.stop(now + decaySec + 0.15)
        })
    }

    // 10. Deep Bronze Gong
    function playGong(freq = NOTE.D2, peakGain = 0.24, decaySec = 5.4) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        ;[1.0, 1.49, 2.08, 2.91, 3.63].forEach((mult, idx) => {
            const osc = audioCtx.createOscillator()
            osc.type = idx === 0 ? "triangle" : "sine"
            osc.frequency.value = freq * mult
            const g = audioCtx.createGain()
            const amp = peakGain * Math.pow(0.68, idx)
            g.gain.setValueAtTime(0.0001, now)
            g.gain.linearRampToValueAtTime(amp, now + 0.02 + idx * 0.015)
            g.gain.exponentialRampToValueAtTime(0.0001, now + decaySec * (1 - idx * 0.12))
            osc.connect(g)
            connectVoice(g, (idx - 2) * 0.18, 1.0)
            osc.start(now); osc.stop(now + decaySec + 0.2)
        })
    }

    // 11. Wooden Temple Block (muyu)
    function playWoodblock(freq = 720, peakGain = 0.18, pan = 0.22) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const osc = audioCtx.createOscillator()
        osc.type = "sine"
        osc.frequency.setValueAtTime(freq * 1.15, now)
        osc.frequency.exponentialRampToValueAtTime(freq, now + 0.025)
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, now)
        g.gain.linearRampToValueAtTime(peakGain, now + 0.003)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095)
        osc.connect(g)
        connectVoice(g, pan, 0.35)
        osc.start(now); osc.stop(now + 0.11)
    }

    // 12. Bamboo Shaker / Brush
    function playShaker(peakGain = 0.08, pan = 0.3) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden || !noiseBuffer) return
        const now = audioCtx.currentTime
        const src = audioCtx.createBufferSource()
        src.buffer = noiseBuffer
        const hp = audioCtx.createBiquadFilter()
        hp.type = "highpass"; hp.frequency.value = 3800
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, now)
        g.gain.linearRampToValueAtTime(peakGain, now + 0.008)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
        src.connect(hp); hp.connect(g)
        connectVoice(g, pan, 0.2)
        src.start(now); src.stop(now + 0.08)
    }

    // 13. Taiko War Drum
    function playTaiko(freqStart = 122, freqEnd = 44, peakGain = 0.56, dur = 0.42, pan = 0) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const osc = audioCtx.createOscillator()
        osc.type = "sine"
        osc.frequency.setValueAtTime(freqStart, now)
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + 0.14)
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.007)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
        osc.connect(gain)
        connectVoice(gain, pan, 0.32)
        osc.start(now); osc.stop(now + dur + 0.06)

        if (noiseBuffer) {
            const hit = audioCtx.createBufferSource()
            hit.buffer = noiseBuffer
            const bp = audioCtx.createBiquadFilter()
            bp.type = "bandpass"; bp.frequency.value = 340; bp.Q.value = 1.6
            const ng = audioCtx.createGain()
            ng.gain.setValueAtTime(peakGain * 0.42, now)
            ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.085)
            hit.connect(bp); bp.connect(ng)
            connectVoice(ng, pan, 0.2)
            hit.start(now); hit.stop(now + 0.11)
        }
    }

    // 14. Wooden Frame Clapper
    function playClap(peakGain = 0.18, pan = 0.28) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden || !noiseBuffer) return
        const now = audioCtx.currentTime
        const src = audioCtx.createBufferSource()
        src.buffer = noiseBuffer
        const bp = audioCtx.createBiquadFilter()
        bp.type = "bandpass"; bp.frequency.value = 1720; bp.Q.value = 3.0
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(peakGain, now)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07)
        src.connect(bp); bp.connect(g)
        connectVoice(g, pan, 0.25)
        src.start(now); src.stop(now + 0.09)
    }

    // 15. Dark Brass War Horn
    function playWarHorn(freq, dur = 2.0, peakGain = 0.20, pan = 0) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden) return
        const now = audioCtx.currentTime
        const osc = audioCtx.createOscillator()
        osc.type = "sawtooth"
        osc.frequency.setValueAtTime(freq * 0.985, now)
        osc.frequency.linearRampToValueAtTime(freq, now + 0.22)
        const filter = audioCtx.createBiquadFilter()
        filter.type = "lowpass"
        filter.frequency.setValueAtTime(240, now)
        filter.frequency.linearRampToValueAtTime(860, now + dur * 0.42)
        filter.frequency.linearRampToValueAtTime(310, now + dur)
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.26)
        gain.gain.setValueAtTime(peakGain * 0.85, now + dur * 0.72)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.12)
        osc.connect(filter); filter.connect(gain)
        connectVoice(gain, pan, 0.65)
        osc.start(now); osc.stop(now + dur + 0.18)
    }

    // 16. Rolling Distant Thunder Rumble
    function playThunder(peakGain = 0.28, dur = 2.8) {
        if (!audioCtx || audioCtx.state !== "running" || !musicEnabled || document.hidden || !noiseBuffer) return
        const now = audioCtx.currentTime
        const src = audioCtx.createBufferSource()
        src.buffer = noiseBuffer; src.loop = true
        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"; lp.frequency.setValueAtTime(240, now)
        lp.frequency.exponentialRampToValueAtTime(85, now + dur)
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, now)
        g.gain.linearRampToValueAtTime(peakGain, now + 0.08)
        g.gain.exponentialRampToValueAtTime(peakGain * 0.35, now + dur * 0.45)
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
        src.connect(lp); lp.connect(g)
        connectVoice(g, -0.15, 0.85)
        src.start(now); src.stop(now + dur + 0.1)
    }

    // ---- Scheduler helpers ----
    function clearScheduledNotes() {
        noteTimers.forEach(id => clearTimeout(id))
        noteTimers = []
        if (loopTimer) {
            clearTimeout(loopTimer)
            loopTimer = null
        }
    }

    function scheduleLater(ms, fn) {
        if (ms <= 0) {
            fn()
            return
        }
        const id = setTimeout(() => {
            noteTimers = noteTimers.filter(t => t !== id)
            fn()
        }, ms)
        noteTimers.push(id)
    }

    // ---- Multi-bar composed ambient bar player ----
    function playAmbientBar() {
        if (!musicEnabled || !isStarted || document.hidden || !audioCtx || currentMode !== "ambient") return
        const parsed = parseTrackSelection(selectedTrack)
        const targetTheme = parsed.themeKey || detectRebirthThemeKey()
        if (targetTheme !== activeThemeKey) {
            activeThemeKey = targetTheme
            activeVariationIdx = 0
            barIndex = 0
        }
        const theme = REBIRTH_THEMES[activeThemeKey] || REBIRTH_THEMES.normal
        const isLockedVariation = parsed.type === "variation"
        const varIdx = isLockedVariation ? parsed.variationIndex : activeVariationIdx
        const song = theme.variations[varIdx % theme.variations.length]

        const beatMs = 60000 / song.bpm
        const barSec = (song.beats * beatMs) / 1000
        const barMs = song.beats * beatMs
        const bIdx = barIndex % song.chords.length

        // Update label & mix profile on start of phrase
        if (barIndex === 0) {
            nowPlayingText = formatNowPlaying(parsed, activeThemeKey, varIdx)
            updateMusicUI()
            applyMixProfile(song.filterHz, song.dry, song.wet)
            setAmbience(song.ambience || null)
        }

        // Chord pad & choir bed
        if (song.chords[bIdx]) {
            playWarmPad(song.chords[bIdx], barSec * 1.05, song.padLevel || 0.14, song.padCutoff || 720)
            if (song.choirLevel) {
                playChorusChoir(song.chords[bIdx], barSec * 1.06, song.choirLevel)
            }
        }

        // Special bar accents
        if (song.gongBars && song.gongBars[bIdx]) {
            playGong(song.gongBars[bIdx], 0.22, 5.2)
        }
        if (song.bowlBars && song.bowlBars[bIdx]) {
            playSingingBowl(song.bowlBars[bIdx], 0.17, barSec * 1.55)
        }
        if (song.chimeBars && song.chimeBars[bIdx]) {
            playChime(song.chimeBars[bIdx], 0.11, 4.2)
        }
        if (song.thunderBars && song.thunderBars.includes(bIdx)) {
            playThunder(0.30, 3.0)
        }

        // Bassline
        if (song.bass && song.bass[bIdx]) {
            song.bass[bIdx].forEach(([b, f, d, g]) => {
                scheduleLater(b * beatMs, () => playBass(f, d * (beatMs / 1000), 0.26 * g, song.bassStyle || "plucked"))
            })
        }

        // Horn swells
        if (song.hornBars && song.hornBars[bIdx]) {
            song.hornBars[bIdx].forEach(([b, f, d, g]) => {
                scheduleLater(b * beatMs, () => playWarHorn(f, d * (beatMs / 1000), 0.22 * g, bIdx % 2 === 0 ? -0.15 : 0.15))
            })
        }

        // Koto / guzheng part
        if (song.koto && song.koto[bIdx]) {
            song.koto[bIdx].forEach(([b, f, d, g], i) => {
                const pan = (i % 2 === 0 ? -0.34 : 0.34)
                scheduleLater(b * beatMs, () => playKoto(f, 0.26 * g, Math.max(0.55, d * (beatMs / 1000) * 1.15), pan))
            })
        }

        // Crystal bell arpeggios
        if (song.crystal && song.crystal[bIdx]) {
            song.crystal[bIdx].forEach(([b, f, d, g], i) => {
                const pan = -0.45 + ((i % 4) * 0.3)
                scheduleLater(b * beatMs, () => playCrystal(f, 0.15 * g, Math.max(0.9, d * (beatMs / 1000) * 1.25), pan))
            })
        }

        // Flute lead
        if (song.flute && song.flute[bIdx]) {
            song.flute[bIdx].forEach(([b, f, d, g]) => {
                scheduleLater(b * beatMs, () => playFlute(f, d * (beatMs / 1000) * 1.05, 0.16 * g, 0.18, song.bpm >= 115))
            })
        }

        // Bowed erhu lead
        if (song.erhu && song.erhu[bIdx]) {
            song.erhu[bIdx].forEach(([b, f, d, g, slide]) => {
                scheduleLater(b * beatMs, () => playErhu(f, d * (beatMs / 1000) * 1.05, 0.18 * g, -0.16, slide || null))
            })
        }

        // Woodblock groove
        if (song.woodblock && song.woodblock[bIdx]) {
            song.woodblock[bIdx].forEach(([b, freq, _d, g], i) => {
                scheduleLater(b * beatMs, () => playWoodblock(freq, 0.18 * g, i % 2 === 0 ? 0.28 : -0.22))
            })
        }

        // Shaker pulse
        if (song.shaker && song.shaker[bIdx]) {
            song.shaker[bIdx].forEach(([b, g], i) => {
                scheduleLater(b * beatMs, () => playShaker(g * 1.4, i % 2 === 0 ? 0.32 : -0.28))
            })
        }

        // Taiko war drums
        if (song.taiko && song.taiko[bIdx]) {
            song.taiko[bIdx].forEach(([b, f1, f2, g, d], i) => {
                scheduleLater(b * beatMs, () => playTaiko(f1, f2, g, d, i % 2 === 0 ? -0.12 : 0.14))
            })
        }

        // Clapper hits
        if (song.clap && song.clap[bIdx]) {
            song.clap[bIdx].forEach(([b, g], i) => {
                scheduleLater(b * beatMs, () => playClap(g, i % 2 === 0 ? -0.32 : 0.32))
            })
        }

        // Advance bar; if rotating theme or Auto, switch to next variation every 2 full cycles (8 bars)
        barIndex += 1
        const cyclesPerSong = 2
        if (!isLockedVariation && barIndex >= song.chords.length * cyclesPerSong) {
            barIndex = 0
            activeVariationIdx = (activeVariationIdx + 1) % theme.variations.length
        } else if (isLockedVariation && barIndex >= song.chords.length) {
            barIndex = 0
        }

        loopTimer = setTimeout(playAmbientBar, barMs)
    }

    // ---- 8-Bar Multi-Section Patriarch Duel Boss Battle Theme (128 BPM) ----
    function playBattleBar() {
        if (!musicEnabled || !isStarted || document.hidden || !audioCtx || currentMode !== "battle") return
        const beatMs = 468 // ~128 BPM
        const barSec = (beatMs * 4) / 1000
        const barMs = beatMs * 4
        const section = battleBarIndex % 8
        const isSurge = section >= 4
        battleBarIndex += 1

        if (section === 0) {
            applyMixProfile(6400, 1.0, 0.36)
            setAmbience(null)
            playGong(NOTE.D2, 0.28, 4.8)
        }

        const chords = [
            [NOTE.D2, NOTE.A2, NOTE.F3],
            [NOTE.As2, NOTE.F3, NOTE.D3],
            [NOTE.C2, NOTE.G2, NOTE.E3],
            [NOTE.A2, NOTE.E3, NOTE.Cs3],
            [NOTE.D2, NOTE.A2, NOTE.F3],
            [NOTE.G2, NOTE.D3, NOTE.As3],
            [NOTE.C2, NOTE.G2, NOTE.E3],
            [NOTE.A2, NOTE.E3, NOTE.Cs3],
        ]
        playWarmPad(chords[section], barSec * 1.02, isSurge ? 0.18 : 0.13, isSurge ? 900 : 620)
        if (isSurge) {
            playChorusChoir(chords[section], barSec * 1.04, 0.20)
            playWarHorn(section % 2 === 0 ? NOTE.D3 : NOTE.A2, barSec * 0.92, 0.22)
        }

        // Relentless driving boss bassline
        const bassRoots = [NOTE.D2, NOTE.As2, NOTE.C2, NOTE.A2, NOTE.D2, NOTE.G2, NOTE.C2, NOTE.A2]
        const root = bassRoots[section]
        for (let i = 0; i < 8; i++) {
            const octave = i % 4 === 2 ? root * 2 : root
            scheduleLater(i * (beatMs * 0.5), () => playBass(octave, beatMs * 0.00042, isSurge ? 0.27 : 0.22, "growl"))
        }

        // Heavy taiko war drums + rim claps
        const drumHits = isSurge
            ? [n(0, 130, 44, 0.72), n(0.75, 168, 74, 0.42), n(1, 126, 46, 0.54), n(1.5, 164, 72, 0.46), n(2, 130, 44, 0.68), n(2.5, 168, 76, 0.44), n(3, 132, 46, 0.62), n(3.5, 174, 78, 0.52)]
            : [n(0, 126, 44, 0.68), n(1, 160, 70, 0.44), n(1.5, 124, 46, 0.48), n(2, 126, 44, 0.64), n(3, 160, 72, 0.46), n(3.5, 132, 48, 0.52)]
        drumHits.forEach(([b, f1, f2, g]) => {
            scheduleLater(b * beatMs, () => playTaiko(f1, f2, g, 0.32, b % 2 === 0 ? -0.1 : 0.12))
        })
        ;[1, 3].forEach(b => scheduleLater(b * beatMs, () => playClap(isSurge ? 0.24 : 0.18, b === 1 ? -0.34 : 0.34)))

        // Blazing guzheng ostinato
        const ostinatos = [
            [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.F4, NOTE.D4, NOTE.G4, NOTE.F4, NOTE.E4],
            [NOTE.As3, NOTE.D4, NOTE.F4, NOTE.D4, NOTE.As3, NOTE.G4, NOTE.F4, NOTE.D4],
            [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.E4, NOTE.C4, NOTE.As4, NOTE.G4, NOTE.E4],
            [NOTE.A3, NOTE.Cs4, NOTE.E4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.Cs4],
        ]
        const ost = ostinatos[section % 4]
        for (let i = 0; i < 8; i++) {
            scheduleLater(i * (beatMs * 0.5), () => playKoto(ost[i], isSurge ? 0.28 : 0.24, 0.55, i % 2 === 0 ? -0.38 : 0.38, 8.6))
        }

        // Dual battle leads: soaring sharp flute + fierce erhu on surge bars
        const leads = [
            [n(0, NOTE.D5, 1.3, 1.0), n(1.5, NOTE.F5, 1.0, 0.95), n(2.5, NOTE.E5, 1.5, 1.0)],
            [n(0, NOTE.G5, 1.4, 1.0), n(1.5, NOTE.F5, 1.0, 0.95), n(2.5, NOTE.D5, 1.5, 0.95)],
            [n(0, NOTE.A5, 1.2, 1.05), n(1.25, NOTE.G5, 0.8, 0.95), n(2, NOTE.F5, 1.0, 0.95), n(3, NOTE.E5, 1.0, 1.0)],
            [n(0, NOTE.Cs5, 1.1, 1.0), n(1.25, NOTE.E5, 1.1, 1.0), n(2.5, NOTE.A5, 1.6, 1.1)],
            [n(0, NOTE.D5, 1.0, 1.1), n(1, NOTE.A5, 1.4, 1.1), n(2.5, NOTE.G5, 0.8, 1.0), n(3.25, NOTE.F5, 0.9, 1.0)],
            [n(0, NOTE.As5, 1.4, 1.1), n(1.5, NOTE.A5, 0.9, 1.0), n(2.5, NOTE.G5, 1.5, 1.05)],
            [n(0, NOTE.C6, 1.2, 1.1), n(1.5, NOTE.As5, 0.9, 1.0), n(2.5, NOTE.G5, 1.5, 1.05)],
            [n(0, NOTE.E5, 1.0, 1.05), n(1, NOTE.G5, 1.0, 1.05), n(2, NOTE.A5, 2.0, 1.15)],
        ]
        leads[section].forEach(([b, f, d, g]) => {
            scheduleLater(b * beatMs, () => {
                playFlute(f, d * (beatMs / 1000) * 1.1, isSurge ? 0.19 * g : 0.16 * g, 0.16, true)
                if (isSurge) playErhu(f * 0.5, d * (beatMs / 1000) * 1.1, 0.16 * g, -0.18)
            })
        })

        loopTimer = setTimeout(playBattleBar, barMs)
    }

    function applyMasterGain(target, fadeSec = 0.7) {
        if (!audioCtx || !masterGain) return
        const now = audioCtx.currentTime
        masterGain.gain.cancelScheduledValues(now)
        masterGain.gain.setValueAtTime(masterGain.gain.value, now)
        masterGain.gain.linearRampToValueAtTime(Math.max(0, target), now + fadeSec)
    }

    function startScheduler() {
        clearScheduledNotes()
        const parsed = parseTrackSelection(selectedTrack)
        if (currentMode === "battle" || parsed.type === "battle") {
            battleBarIndex = 0
            nowPlayingText = currentMode === "battle" && parsed.type !== "battle"
                ? "Patriarch Duel (Boss Battle)"
                : "Patriarch Duel (Manual)"
            updateMusicUI()
            currentMode = "battle"
            playBattleBar()
        } else {
            activeThemeKey = parsed.themeKey || detectRebirthThemeKey()
            barIndex = 0
            if (parsed.type === "variation") activeVariationIdx = parsed.variationIndex
            playAmbientBar()
        }
    }

    function startMusicPlayback() {
        if (!musicEnabled || document.hidden) return
        if (!ensureAudioGraph()) return
        if (audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => {})
        }
        isStarted = true
        applyMasterGain(musicVolume * 1.0, 0.9)
        startScheduler()
    }

    function pauseMusicPlayback(fadeSec = 0.45) {
        clearScheduledNotes()
        setAmbience(null)
        if (masterGain && audioCtx) applyMasterGain(0, fadeSec)
        isStarted = false
    }

    function setAmbientMusicMode(mode) {
        const nextMode = mode === "battle" ? "battle" : (selectedTrack === "battle" ? "battle" : "ambient")
        if (nextMode === currentMode && isStarted) return
        currentMode = nextMode
        if (!musicEnabled || document.hidden) return
        if (!unlocked) return
        if (!isStarted) {
            startMusicPlayback()
            return
        }
        applyMasterGain(musicVolume * 1.0, 0.35)
        startScheduler()
    }

    function setAmbientMusicTrack(trackId) {
        const parsed = parseTrackSelection(trackId)
        selectedTrack = parsed.id
        barIndex = 0
        battleBarIndex = 0
        saveMusicSettings()
        if (parsed.type === "battle") {
            currentMode = "battle"
            nowPlayingText = "Patriarch Duel (Manual)"
        } else {
            currentMode = "ambient"
            activeThemeKey = parsed.themeKey || detectRebirthThemeKey()
            activeVariationIdx = parsed.type === "variation" ? parsed.variationIndex : 0
            nowPlayingText = formatNowPlaying(parsed, activeThemeKey, activeVariationIdx)
        }
        updateMusicUI()
        unlocked = true
        if (musicEnabled && !document.hidden) {
            startMusicPlayback()
        }
        if (typeof showToast === "function") {
            let label = "Soundtrack set to Auto (By Rebirth Status)."
            if (parsed.type === "battle") {
                label = "Now playing Patriarch Duel theme."
            } else if (parsed.type === "variation") {
                const theme = REBIRTH_THEMES[parsed.themeKey]
                label = `Looping ${theme.label}: ${theme.variations[parsed.variationIndex].name}.`
            } else if (parsed.type === "theme") {
                label = `Now playing all 3 ${REBIRTH_THEMES[parsed.themeKey]?.label || parsed.themeKey} variations.`
            }
            showToast(label)
        }
    }

    function syncAmbientMusicTheme(forceRestart = false) {
        if (selectedTrack !== "auto") return
        const detected = detectRebirthThemeKey()
        if (detected !== activeThemeKey || forceRestart) {
            activeThemeKey = detected
            activeVariationIdx = 0
            barIndex = 0
            if (currentMode === "ambient" && musicEnabled && isStarted && !document.hidden) {
                startScheduler()
            }
        }
    }

    function toggleAmbientMusic() {
        musicEnabled = !musicEnabled
        saveMusicSettings()
        updateMusicUI()
        if (musicEnabled) {
            unlocked = true
            startMusicPlayback()
            if (typeof showToast === "function") showToast("Ambient music enabled.")
        } else {
            pauseMusicPlayback(0.4)
            if (typeof showToast === "function") showToast("Ambient music turned off.")
        }
    }

    function setAmbientMusicVolume(rawPercent) {
        const pct = Math.max(0, Math.min(100, Number(rawPercent) || 0))
        musicVolume = clamp01(pct / 100)
        saveMusicSettings()
        updateMusicUI()
        if (musicEnabled && isStarted && audioCtx && masterGain) {
            applyMasterGain(musicVolume * 1.0, 0.1)
        }
    }

    function initAmbientMusic() {
        loadMusicSettings()
        const tryUnlock = () => {
            if (unlocked) return
            unlocked = true
            if (musicEnabled && !document.hidden) startMusicPlayback()
        }
        ;["pointerdown", "touchstart", "click", "keydown"].forEach(evt => {
            document.addEventListener(evt, tryUnlock, { capture: true, passive: true, once: true })
        })
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) pauseMusicPlayback(0.35)
            else if (unlocked && musicEnabled) startMusicPlayback()
        })
    }

    window.toggleAmbientMusic = toggleAmbientMusic
    window.setAmbientMusicVolume = setAmbientMusicVolume
    window.setAmbientMusicMode = setAmbientMusicMode
    window.setAmbientMusicTrack = setAmbientMusicTrack
    window.syncAmbientMusicTheme = syncAmbientMusicTheme
    window.initAmbientMusic = initAmbientMusic
})()
