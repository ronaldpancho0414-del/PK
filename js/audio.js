// Adaptive chill cultivation soundtrack (Web Audio API, zero external assets)
// - Inspired by calm nostalgic piano/ambient game soundtracks blended with gentle Eastern timbres
// - Seamless crossfaded noise buffer, soft limiter + clean headroom (zero crackles/clipping)
// - Hardware AudioContext clock lookahead scheduling (zero mobile setTimeout jitter)
// - Bulletproof autoplay unlock on Play Game & any gesture until AudioContext is running
// - 7 rebirth tiers x 3 uniquely composed chill ambient pieces (21 tracks) + Patriarch Duel battle theme
(function() {
    "use strict"

    const MUSIC_ENABLED_KEY = "cultivationRebirthAmbientMusic"
    const SFX_ENABLED_KEY = "cultivationRebirthSfxEnabled"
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

    // Score helper: [beat, freq, durationBeats, velocity]
    const n = (b, f, d = 1.5, g = 1) => [b, f, d, g]

    // All 21 ambient tracks are calm, spacious, nostalgic & non-combat (46-82 BPM)
    const REBIRTH_THEMES = {
        normal: {
            label: "Mortal Bamboo",
            variations: [
                {
                    name: "Mist Over Bamboo",
                    bpm: 64, beats: 4, filterHz: 3900, dry: 0.68, wet: 0.34,
                    ambience: { type: "bamboo", gain: 0.032 },
                    padLevel: 0.075, padCutoff: 580,
                    chords: [
                        [NOTE.D3, NOTE.A3, NOTE.Fs4],
                        [NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.B2, NOTE.Fs3, NOTE.D4],
                        [NOTE.A2, NOTE.E3, NOTE.Cs4],
                    ],
                    // Felt piano nostalgic motif (Sweden-style breathing chords + sparse melody)
                    piano: [
                        [n(0, NOTE.Fs4, 2.8, 0.85), n(1.5, NOTE.A4, 2.4, 0.72), n(3, NOTE.E4, 1.8, 0.6)],
                        [n(0, NOTE.D4, 2.6, 0.82), n(2, NOTE.G4, 2.4, 0.75)],
                        [n(0.5, NOTE.Fs4, 2.8, 0.8), n(2.5, NOTE.D4, 2.0, 0.68)],
                        [n(0, NOTE.E4, 3.0, 0.78), n(2.5, NOTE.Cs4, 1.8, 0.62)],
                    ],
                    flute: [
                        [],
                        [n(0.5, NOTE.B4, 2.8, 0.62)],
                        [],
                        [n(0.25, NOTE.A4, 3.2, 0.58)],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 3.8, 0.7)],
                        [n(0, NOTE.G2, 3.8, 0.68)],
                        [n(0, NOTE.B2, 3.8, 0.68)],
                        [n(0, NOTE.A2, 3.8, 0.68)],
                    ],
                },
                {
                    name: "Village Hearth",
                    bpm: 76, beats: 3, filterHz: 4200, dry: 0.70, wet: 0.28,
                    ambience: { type: "warm", gain: 0.022 },
                    padLevel: 0.065, padCutoff: 640,
                    chords: [
                        [NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.E3, NOTE.G3, NOTE.B3],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                    ],
                    // Cozy gentle 3/4 music-box waltz
                    koto: [
                        [n(0, NOTE.B4, 1.8, 0.78), n(1, NOTE.D5, 1.4, 0.62), n(2, NOTE.G4, 1.5, 0.6)],
                        [n(0, NOTE.G4, 1.8, 0.75), n(1, NOTE.B4, 1.4, 0.6), n(2, NOTE.E4, 1.5, 0.58)],
                        [n(0, NOTE.E4, 1.8, 0.76), n(1, NOTE.G4, 1.4, 0.62), n(2, NOTE.C5, 1.5, 0.65)],
                        [n(0, NOTE.A4, 2.0, 0.76), n(2, NOTE.Fs4, 1.5, 0.6)],
                    ],
                    piano: [
                        [n(0, NOTE.G3, 2.6, 0.55)],
                        [n(0, NOTE.E3, 2.6, 0.52)],
                        [n(0, NOTE.C3, 2.6, 0.55)],
                        [n(0, NOTE.D3, 2.6, 0.55)],
                    ],
                    bass: [
                        [n(0, NOTE.G2, 2.8, 0.66)],
                        [n(0, NOTE.E2, 2.8, 0.62)],
                        [n(0, NOTE.C2, 2.8, 0.66)],
                        [n(0, NOTE.D2, 2.8, 0.66)],
                    ],
                },
                {
                    name: "Quiet Courtyard",
                    bpm: 54, beats: 4, filterHz: 3500, dry: 0.64, wet: 0.44,
                    ambience: { type: "rain", gain: 0.042 },
                    padLevel: 0.06, padCutoff: 470,
                    chords: [
                        [NOTE.A2, NOTE.E3, NOTE.C4],
                        [NOTE.F2, NOTE.C3, NOTE.A3],
                        [NOTE.C3, NOTE.G3, NOTE.E4],
                        [NOTE.G2, NOTE.D3, NOTE.B3],
                    ],
                    // Rainy solo felt piano + occasional soft bowl
                    piano: [
                        [n(0.25, NOTE.E4, 3.2, 0.8), n(2.5, NOTE.C4, 2.2, 0.62)],
                        [n(0.5, NOTE.A4, 3.0, 0.76), n(2.75, NOTE.F4, 2.0, 0.58)],
                        [n(0, NOTE.G4, 2.8, 0.78), n(2, NOTE.E4, 2.4, 0.6)],
                        [n(0.5, NOTE.D4, 3.4, 0.74)],
                    ],
                    bowlBars: { 0: NOTE.A3, 2: NOTE.G3 },
                    bass: [
                        [n(0, NOTE.A2, 3.8, 0.62)],
                        [n(0, NOTE.F2, 3.8, 0.62)],
                        [n(0, NOTE.C3, 3.8, 0.58)],
                        [n(0, NOTE.G2, 3.8, 0.62)],
                    ],
                },
            ],
        },

        awakening: {
            label: "Dawn Awakening",
            variations: [
                {
                    name: "First Spirit Light",
                    bpm: 70, beats: 4, filterHz: 4600, dry: 0.68, wet: 0.36,
                    ambience: { type: "bamboo", gain: 0.025 },
                    padLevel: 0.08, padCutoff: 690,
                    chords: [
                        [NOTE.G3, NOTE.B3, NOTE.D4, NOTE.Fs4],
                        [NOTE.C3, NOTE.E3, NOTE.G3, NOTE.B3],
                        [NOTE.E3, NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.C4],
                    ],
                    musicBox: [
                        [n(0, NOTE.B4, 2.0, 0.78), n(1, NOTE.D5, 2.0, 0.68), n(2, NOTE.Fs5, 2.2, 0.72)],
                        [n(0, NOTE.E5, 2.0, 0.76), n(1, NOTE.G5, 2.0, 0.68), n(2.5, NOTE.B4, 2.0, 0.6)],
                        [n(0, NOTE.G5, 2.0, 0.72), n(1.5, NOTE.E5, 2.0, 0.65), n(2.5, NOTE.D5, 2.0, 0.62)],
                        [n(0, NOTE.Fs5, 2.4, 0.76), n(2, NOTE.A4, 2.2, 0.6)],
                    ],
                    piano: [
                        [n(0.5, NOTE.G4, 2.8, 0.6)],
                        [n(0.5, NOTE.C4, 2.8, 0.6)],
                        [n(0.5, NOTE.E4, 2.8, 0.6)],
                        [n(0.5, NOTE.D4, 2.8, 0.6)],
                    ],
                    bass: [
                        [n(0, NOTE.G2, 3.8, 0.65)],
                        [n(0, NOTE.C2, 3.8, 0.65)],
                        [n(0, NOTE.E2, 3.8, 0.65)],
                        [n(0, NOTE.D2, 3.8, 0.65)],
                    ],
                },
                {
                    name: "Jade Morning",
                    bpm: 82, beats: 4, filterHz: 4800, dry: 0.72, wet: 0.30,
                    padLevel: 0.07, padCutoff: 700,
                    chords: [
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                        [NOTE.A2, NOTE.E3, NOTE.Cs4],
                        [NOTE.G2, NOTE.B2, NOTE.D3],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                    ],
                    // Light sunlit Wet-Hands-style alternating piano arpeggio
                    piano: [
                        [n(0, NOTE.D4, 1.5, 0.74), n(0.5, NOTE.Fs4, 1.5, 0.64), n(1, NOTE.A4, 1.6, 0.72), n(2, NOTE.Fs4, 1.5, 0.62), n(2.5, NOTE.A4, 1.5, 0.68), n(3, NOTE.D5, 1.8, 0.74)],
                        [n(0, NOTE.A3, 1.5, 0.72), n(0.5, NOTE.Cs4, 1.5, 0.62), n(1, NOTE.E4, 1.6, 0.7), n(2, NOTE.Cs4, 1.5, 0.6), n(2.5, NOTE.E4, 1.5, 0.66), n(3, NOTE.A4, 1.8, 0.72)],
                        [n(0, NOTE.G3, 1.5, 0.74), n(0.5, NOTE.B3, 1.5, 0.64), n(1, NOTE.D4, 1.6, 0.72), n(2, NOTE.B3, 1.5, 0.62), n(2.5, NOTE.D4, 1.5, 0.68), n(3, NOTE.G4, 1.8, 0.74)],
                        [n(0, NOTE.D4, 1.8, 0.76), n(1, NOTE.A4, 1.8, 0.66), n(2, NOTE.Fs4, 2.2, 0.7)],
                    ],
                    flute: [
                        [],
                        [n(1, NOTE.E5, 2.4, 0.56)],
                        [],
                        [n(0, NOTE.Fs5, 2.8, 0.6)],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 3.6, 0.65)],
                        [n(0, NOTE.A2, 3.6, 0.62)],
                        [n(0, NOTE.G2, 3.6, 0.65)],
                        [n(0, NOTE.D2, 3.6, 0.65)],
                    ],
                },
                {
                    name: "Open Meridians",
                    bpm: 60, beats: 4, filterHz: 4300, dry: 0.66, wet: 0.42,
                    padLevel: 0.085, padCutoff: 620,
                    chords: [
                        [NOTE.E3, NOTE.G3, NOTE.B3],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                        [NOTE.E3, NOTE.G3, NOTE.B3],
                    ],
                    softString: [
                        [n(0, NOTE.B4, 3.4, 0.72)],
                        [n(0, NOTE.C5, 2.2, 0.72), n(2.2, NOTE.G4, 1.8, 0.62)],
                        [n(0, NOTE.A4, 3.2, 0.7)],
                        [n(0, NOTE.B4, 3.6, 0.68)],
                    ],
                    crystal: [
                        [n(1.5, NOTE.E5, 2.6, 0.48)],
                        [n(2, NOTE.G5, 2.6, 0.45)],
                        [n(1.5, NOTE.Fs5, 2.6, 0.48)],
                        [n(2.5, NOTE.B5, 2.8, 0.42)],
                    ],
                    bass: [
                        [n(0, NOTE.E2, 3.8, 0.68)],
                        [n(0, NOTE.C2, 3.8, 0.68)],
                        [n(0, NOTE.D2, 3.8, 0.68)],
                        [n(0, NOTE.E2, 3.8, 0.68)],
                    ],
                },
            ],
        },

        breakseal: {
            label: "Shattered Seal",
            variations: [
                {
                    name: "Cracked Tablet",
                    bpm: 56, beats: 4, filterHz: 3400, dry: 0.64, wet: 0.48,
                    ambience: { type: "bamboo", gain: 0.025 },
                    padLevel: 0.085, padCutoff: 440,
                    chords: [
                        [NOTE.E2, NOTE.B2, NOTE.G3],
                        [NOTE.C3, NOTE.G3, NOTE.E3],
                        [NOTE.D3, NOTE.A3, NOTE.Fs3],
                        [NOTE.B2, NOTE.Fs3, NOTE.D3],
                    ],
                    // Deep mysterious cavern piano notes
                    piano: [
                        [n(0, NOTE.E3, 3.2, 0.78), n(1.5, NOTE.B3, 2.8, 0.66), n(3, NOTE.G3, 2.2, 0.6)],
                        [n(0, NOTE.C4, 3.0, 0.74), n(2, NOTE.G3, 2.6, 0.62)],
                        [n(0.5, NOTE.A3, 2.8, 0.72), n(2.5, NOTE.Fs3, 2.2, 0.6)],
                        [n(0, NOTE.B3, 3.4, 0.72)],
                    ],
                    bowlBars: { 0: NOTE.E3, 3: NOTE.B2 },
                    bass: [
                        [n(0, NOTE.E2, 3.8, 0.72)],
                        [n(0, NOTE.C2, 3.8, 0.7)],
                        [n(0, NOTE.D2, 3.8, 0.7)],
                        [n(0, NOTE.B2, 3.8, 0.7)],
                    ],
                },
                {
                    name: "Ashen Pulse",
                    bpm: 66, beats: 4, filterHz: 3700, dry: 0.66, wet: 0.44,
                    padLevel: 0.08, padCutoff: 500,
                    chords: [
                        [NOTE.D3, NOTE.F3, NOTE.A3],
                        [NOTE.As2, NOTE.F3, NOTE.D3],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.A2, NOTE.E3, NOTE.C3],
                    ],
                    // Slow gentle rhythmic guzheng meditation in D minor
                    koto: [
                        [n(0, NOTE.D4, 2.2, 0.76), n(1, NOTE.A3, 1.8, 0.6), n(2, NOTE.F4, 2.2, 0.72), n(3, NOTE.E4, 1.8, 0.6)],
                        [n(0, NOTE.D4, 2.2, 0.74), n(1, NOTE.F4, 1.8, 0.62), n(2, NOTE.As3, 2.2, 0.68), n(3, NOTE.D4, 1.8, 0.6)],
                        [n(0, NOTE.C4, 2.2, 0.74), n(1, NOTE.G3, 1.8, 0.6), n(2, NOTE.E4, 2.2, 0.72), n(3, NOTE.D4, 1.8, 0.6)],
                        [n(0, NOTE.C4, 2.2, 0.72), n(1.5, NOTE.A3, 2.4, 0.62)],
                    ],
                    softString: [
                        [n(0, NOTE.A4, 3.2, 0.56)],
                        [],
                        [n(0, NOTE.G4, 3.2, 0.56)],
                        [n(0, NOTE.E4, 3.4, 0.54)],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 3.8, 0.7)],
                        [n(0, NOTE.As2, 3.8, 0.68)],
                        [n(0, NOTE.C2, 3.8, 0.68)],
                        [n(0, NOTE.A2, 3.8, 0.68)],
                    ],
                },
                {
                    name: "Unbound Gate",
                    bpm: 52, beats: 4, filterHz: 3300, dry: 0.62, wet: 0.52,
                    ambience: { type: "warm", gain: 0.024 },
                    padLevel: 0.09, padCutoff: 420,
                    chords: [
                        [NOTE.C3, NOTE.Ds3, NOTE.G3],
                        [NOTE.Gs2, NOTE.Ds3, NOTE.C3],
                        [NOTE.As2, NOTE.F3, NOTE.D3],
                        [NOTE.G2, NOTE.D3, NOTE.B2],
                    ],
                    flute: [
                        [n(0.5, NOTE.G4, 3.0, 0.68)],
                        [n(0, NOTE.Ds4, 3.4, 0.66)],
                        [n(0.5, NOTE.F4, 2.8, 0.66)],
                        [n(0, NOTE.D4, 3.4, 0.64)],
                    ],
                    crystal: [
                        [n(0, NOTE.C5, 3.0, 0.42)],
                        [n(2, NOTE.Gs4, 3.0, 0.4)],
                        [n(1.5, NOTE.As4, 3.0, 0.42)],
                        [n(2.5, NOTE.G4, 3.2, 0.4)],
                    ],
                    bass: [
                        [n(0, NOTE.C2, 3.9, 0.7)],
                        [n(0, NOTE.Gs2, 3.9, 0.68)],
                        [n(0, NOTE.As2, 3.9, 0.68)],
                        [n(0, NOTE.G2, 3.9, 0.68)],
                    ],
                },
            ],
        },

        tribulation: {
            label: "Cloud Tribulation",
            variations: [
                {
                    name: "Gathering Storm",
                    bpm: 62, beats: 4, filterHz: 3800, dry: 0.64, wet: 0.46,
                    ambience: { type: "rain", gain: 0.052 },
                    padLevel: 0.085, padCutoff: 500,
                    chords: [
                        [NOTE.A2, NOTE.E3, NOTE.C4],
                        [NOTE.F2, NOTE.C3, NOTE.A3],
                        [NOTE.D2, NOTE.A2, NOTE.F3],
                        [NOTE.E2, NOTE.B2, NOTE.G3],
                    ],
                    // Moody rainy cloud-peak piano (chill overcast mood, not fighting!)
                    piano: [
                        [n(0, NOTE.E4, 2.8, 0.8), n(1.5, NOTE.C4, 2.2, 0.64), n(3, NOTE.A3, 1.8, 0.62)],
                        [n(0, NOTE.F4, 2.6, 0.78), n(2, NOTE.A4, 2.4, 0.7)],
                        [n(0, NOTE.D4, 2.8, 0.78), n(2, NOTE.F4, 2.2, 0.66)],
                        [n(0, NOTE.E4, 3.2, 0.74)],
                    ],
                    softString: [
                        [n(0.5, NOTE.A4, 3.2, 0.56)],
                        [n(0.5, NOTE.C5, 3.2, 0.56)],
                        [n(0.5, NOTE.A4, 3.2, 0.52)],
                        [n(0.5, NOTE.G4, 3.2, 0.54)],
                    ],
                    thunderBars: [0],
                    bass: [
                        [n(0, NOTE.A2, 3.8, 0.68)],
                        [n(0, NOTE.F2, 3.8, 0.68)],
                        [n(0, NOTE.D2, 3.8, 0.68)],
                        [n(0, NOTE.E2, 3.8, 0.68)],
                    ],
                },
                {
                    name: "Thunder Veil",
                    bpm: 74, beats: 4, filterHz: 4200, dry: 0.66, wet: 0.42,
                    ambience: { type: "rain", gain: 0.044 },
                    padLevel: 0.075, padCutoff: 560,
                    chords: [
                        [NOTE.F2, NOTE.C3, NOTE.Gs3],
                        [NOTE.Ds2, NOTE.As2, NOTE.G3],
                        [NOTE.Cs2, NOTE.Gs2, NOTE.F3],
                        [NOTE.C2, NOTE.G2, NOTE.E3],
                    ],
                    // Misty rooftop raindrop music box + low flute
                    musicBox: [
                        [n(0, NOTE.C5, 1.8, 0.68), n(1, NOTE.Gs4, 1.8, 0.58), n(2, NOTE.F4, 2.0, 0.62)],
                        [n(0, NOTE.As4, 1.8, 0.66), n(1, NOTE.G4, 1.8, 0.58), n(2, NOTE.Ds4, 2.0, 0.6)],
                        [n(0, NOTE.Gs4, 1.8, 0.66), n(1, NOTE.F4, 1.8, 0.58), n(2, NOTE.Cs4, 2.0, 0.6)],
                        [n(0, NOTE.G4, 2.2, 0.66), n(2, NOTE.E4, 2.0, 0.58)],
                    ],
                    flute: [
                        [n(0.5, NOTE.F5, 2.6, 0.52)],
                        [],
                        [n(0.5, NOTE.Gs4, 2.8, 0.52)],
                        [],
                    ],
                    bass: [
                        [n(0, NOTE.F2, 3.8, 0.66)],
                        [n(0, NOTE.Ds2, 3.8, 0.64)],
                        [n(0, NOTE.Cs2, 3.8, 0.64)],
                        [n(0, NOTE.C2, 3.8, 0.64)],
                    ],
                },
                {
                    name: "Lightning Tempering",
                    bpm: 68, beats: 4, filterHz: 4400, dry: 0.68, wet: 0.40,
                    ambience: { type: "bamboo", gain: 0.03 },
                    padLevel: 0.08, padCutoff: 600,
                    chords: [
                        [NOTE.E3, NOTE.G3, NOTE.B3],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                    ],
                    // Clear crisp mountain-peak arpeggio after the storm
                    koto: [
                        [n(0, NOTE.B4, 1.6, 0.72), n(0.75, NOTE.E5, 1.6, 0.62), n(1.5, NOTE.G4, 1.6, 0.6), n(2.5, NOTE.B4, 1.8, 0.66)],
                        [n(0, NOTE.G4, 1.6, 0.72), n(0.75, NOTE.C5, 1.6, 0.62), n(1.5, NOTE.E4, 1.6, 0.6), n(2.5, NOTE.G4, 1.8, 0.66)],
                        [n(0, NOTE.B4, 1.6, 0.72), n(0.75, NOTE.D5, 1.6, 0.62), n(1.5, NOTE.G4, 1.6, 0.6), n(2.5, NOTE.B4, 1.8, 0.66)],
                        [n(0, NOTE.A4, 1.6, 0.72), n(0.75, NOTE.D5, 1.6, 0.62), n(1.5, NOTE.Fs4, 1.6, 0.6), n(2.5, NOTE.A4, 1.8, 0.66)],
                    ],
                    piano: [
                        [n(0, NOTE.E4, 3.0, 0.6)],
                        [n(0, NOTE.C4, 3.0, 0.6)],
                        [n(0, NOTE.G3, 3.0, 0.6)],
                        [n(0, NOTE.D4, 3.0, 0.6)],
                    ],
                    bass: [
                        [n(0, NOTE.E2, 3.8, 0.66)],
                        [n(0, NOTE.C2, 3.8, 0.66)],
                        [n(0, NOTE.G2, 3.8, 0.66)],
                        [n(0, NOTE.D2, 3.8, 0.66)],
                    ],
                },
            ],
        },

        ascendant: {
            label: "Celestial Ascent",
            variations: [
                {
                    name: "Sea of Stars",
                    bpm: 56, beats: 4, filterHz: 5200, dry: 0.62, wet: 0.50,
                    padLevel: 0.085, padCutoff: 880,
                    chords: [
                        [NOTE.Fs3, NOTE.A3, NOTE.Cs4, NOTE.E4],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3, NOTE.Cs4],
                        [NOTE.A3, NOTE.Cs4, NOTE.E4],
                        [NOTE.E3, NOTE.Gs3, NOTE.B3],
                    ],
                    // Dreamy weightless stargazing crystal chimes + soft piano
                    crystal: [
                        [n(0, NOTE.Cs5, 2.8, 0.56), n(1.5, NOTE.E5, 2.8, 0.5), n(3, NOTE.A5, 2.6, 0.52)],
                        [n(0, NOTE.Fs5, 2.8, 0.56), n(2, NOTE.Cs5, 2.8, 0.48)],
                        [n(0.5, NOTE.E5, 2.8, 0.54), n(2.5, NOTE.A4, 2.6, 0.48)],
                        [n(0, NOTE.Gs4, 3.2, 0.52), n(2.2, NOTE.B4, 2.6, 0.48)],
                    ],
                    piano: [
                        [n(0, NOTE.A3, 3.6, 0.58)],
                        [n(0, NOTE.Fs3, 3.6, 0.58)],
                        [n(0, NOTE.E3, 3.6, 0.58)],
                        [n(0, NOTE.B3, 3.6, 0.56)],
                    ],
                    bass: [
                        [n(0, NOTE.Fs2, 3.9, 0.6)],
                        [n(0, NOTE.D2, 3.9, 0.6)],
                        [n(0, NOTE.A2, 3.9, 0.6)],
                        [n(0, NOTE.E2, 3.9, 0.6)],
                    ],
                },
                {
                    name: "Starlight Corridor",
                    bpm: 72, beats: 4, filterHz: 5400, dry: 0.66, wet: 0.46,
                    padLevel: 0.08, padCutoff: 920,
                    chords: [
                        [NOTE.A3, NOTE.Cs4, NOTE.E4],
                        [NOTE.E3, NOTE.Gs3, NOTE.B3],
                        [NOTE.Fs3, NOTE.A3, NOTE.Cs4],
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                    ],
                    // Floating twinkling music-box lullaby
                    musicBox: [
                        [n(0, NOTE.A4, 1.8, 0.68), n(1, NOTE.Cs5, 1.8, 0.6), n(2, NOTE.E5, 2.0, 0.65), n(3, NOTE.Cs5, 1.8, 0.55)],
                        [n(0, NOTE.B4, 1.8, 0.66), n(1, NOTE.Gs4, 1.8, 0.58), n(2, NOTE.E5, 2.0, 0.62), n(3, NOTE.B4, 1.8, 0.55)],
                        [n(0, NOTE.Cs5, 1.8, 0.66), n(1, NOTE.A4, 1.8, 0.58), n(2, NOTE.Fs5, 2.0, 0.62), n(3, NOTE.Cs5, 1.8, 0.55)],
                        [n(0, NOTE.D5, 1.8, 0.68), n(1, NOTE.A4, 1.8, 0.58), n(2, NOTE.Fs4, 2.4, 0.6)],
                    ],
                    softString: [
                        [],
                        [n(0.5, NOTE.Gs4, 3.0, 0.46)],
                        [],
                        [n(0.5, NOTE.A4, 3.0, 0.48)],
                    ],
                    bass: [
                        [n(0, NOTE.A2, 3.8, 0.58)],
                        [n(0, NOTE.E2, 3.8, 0.58)],
                        [n(0, NOTE.Fs2, 3.8, 0.58)],
                        [n(0, NOTE.D2, 3.8, 0.58)],
                    ],
                },
                {
                    name: "Cloud Sovereign",
                    bpm: 60, beats: 4, filterHz: 4900, dry: 0.66, wet: 0.48,
                    padLevel: 0.09, padCutoff: 780,
                    chords: [
                        [NOTE.D3, NOTE.Fs3, NOTE.A3],
                        [NOTE.C3, NOTE.E3, NOTE.G3],
                        [NOTE.G3, NOTE.B3, NOTE.D4],
                        [NOTE.A3, NOTE.Cs4, NOTE.E4],
                    ],
                    // Noble peaceful high-cloud felt piano + soft flute
                    piano: [
                        [n(0, NOTE.D4, 2.4, 0.72), n(1.5, NOTE.A4, 2.2, 0.64), n(3, NOTE.Fs4, 2.0, 0.58)],
                        [n(0, NOTE.C4, 2.4, 0.72), n(1.5, NOTE.G4, 2.2, 0.64), n(3, NOTE.E4, 2.0, 0.58)],
                        [n(0, NOTE.B3, 2.4, 0.7), n(1.5, NOTE.D4, 2.2, 0.62), n(3, NOTE.G4, 2.0, 0.62)],
                        [n(0, NOTE.A3, 2.4, 0.7), n(2, NOTE.E4, 2.4, 0.6)],
                    ],
                    flute: [
                        [n(0.5, NOTE.Fs5, 2.8, 0.5)],
                        [n(0.5, NOTE.E5, 2.8, 0.5)],
                        [n(0.5, NOTE.D5, 2.8, 0.5)],
                        [n(0.5, NOTE.E5, 3.0, 0.48)],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 3.8, 0.62)],
                        [n(0, NOTE.C2, 3.8, 0.62)],
                        [n(0, NOTE.G2, 3.8, 0.62)],
                        [n(0, NOTE.A2, 3.8, 0.62)],
                    ],
                },
            ],
        },

        nirvana: {
            label: "Timeless Nirvana",
            variations: [
                {
                    name: "Empty Mirror",
                    bpm: 46, beats: 4, filterHz: 3900, dry: 0.58, wet: 0.52,
                    padLevel: 0.08, padCutoff: 480,
                    chords: [
                        [NOTE.Cs3, NOTE.Gs3, NOTE.E4],
                        [NOTE.A2, NOTE.E3, NOTE.Cs4],
                        [NOTE.B2, NOTE.Fs3, NOTE.Ds4],
                        [NOTE.Gs2, NOTE.Ds3, NOTE.B3],
                    ],
                    // Ultra-calm Tibetan singing bowls + sparse solitary flute
                    bowlBars: { 0: NOTE.Cs4, 1: NOTE.A3, 2: NOTE.B3, 3: NOTE.Gs3 },
                    flute: [
                        [n(1.2, NOTE.Gs4, 2.6, 0.55)],
                        [],
                        [n(1.2, NOTE.Fs4, 2.6, 0.55)],
                        [],
                    ],
                    bass: [
                        [n(0, NOTE.Cs2, 3.9, 0.58)],
                        [n(0, NOTE.A2, 3.9, 0.58)],
                        [n(0, NOTE.B2, 3.9, 0.58)],
                        [n(0, NOTE.Gs2, 3.9, 0.58)],
                    ],
                },
                {
                    name: "Still Samsara",
                    bpm: 56, beats: 3, filterHz: 4500, dry: 0.60, wet: 0.50,
                    padLevel: 0.075, padCutoff: 620,
                    chords: [
                        [NOTE.B2, NOTE.Fs3, NOTE.Ds4],
                        [NOTE.Gs2, NOTE.Ds3, NOTE.B3],
                        [NOTE.E2, NOTE.B2, NOTE.Gs3],
                        [NOTE.Fs2, NOTE.Cs3, NOTE.As3],
                    ],
                    crystal: [
                        [n(0, NOTE.B4, 2.4, 0.52), n(1.5, NOTE.Fs5, 2.4, 0.44)],
                        [n(0, NOTE.Gs4, 2.4, 0.5), n(1.5, NOTE.Ds5, 2.4, 0.44)],
                        [n(0, NOTE.E4, 2.4, 0.5), n(1.5, NOTE.B4, 2.4, 0.44)],
                        [n(0, NOTE.Fs4, 2.4, 0.5), n(1.5, NOTE.Cs5, 2.4, 0.44)],
                    ],
                    bowlBars: { 0: NOTE.B3, 2: NOTE.E3 },
                    bass: [
                        [n(0, NOTE.B2, 2.9, 0.58)],
                        [n(0, NOTE.Gs2, 2.9, 0.58)],
                        [n(0, NOTE.E2, 2.9, 0.58)],
                        [n(0, NOTE.Fs2, 2.9, 0.58)],
                    ],
                },
                {
                    name: "Boundless Breath",
                    bpm: 48, beats: 4, filterHz: 4700, dry: 0.60, wet: 0.52,
                    padLevel: 0.09, padCutoff: 740,
                    chords: [
                        [NOTE.E3, NOTE.Gs3, NOTE.B3, NOTE.Ds4],
                        [NOTE.Fs3, NOTE.As3, NOTE.Cs4, NOTE.E4],
                        [NOTE.Cs3, NOTE.E3, NOTE.Gs3, NOTE.B3],
                        [NOTE.A2, NOTE.Cs3, NOTE.E3, NOTE.Gs3],
                    ],
                    // Dreamy E Lydian floating soft strings + sparse felt piano
                    softString: [
                        [n(0.4, NOTE.B4, 3.2, 0.58)],
                        [n(0.4, NOTE.As4, 3.2, 0.56)],
                        [n(0.4, NOTE.Gs4, 3.2, 0.56)],
                        [n(0.4, NOTE.E4, 3.2, 0.54)],
                    ],
                    piano: [
                        [n(2, NOTE.Ds4, 2.6, 0.52)],
                        [n(2, NOTE.Cs4, 2.6, 0.5)],
                        [n(2, NOTE.B3, 2.6, 0.5)],
                        [n(2, NOTE.Gs3, 2.6, 0.5)],
                    ],
                    bass: [
                        [n(0, NOTE.E2, 3.9, 0.56)],
                        [n(0, NOTE.Fs2, 3.9, 0.56)],
                        [n(0, NOTE.Cs2, 3.9, 0.56)],
                        [n(0, NOTE.A2, 3.9, 0.56)],
                    ],
                },
            ],
        },

        forbidden: {
            label: "Forbidden Sovereign",
            variations: [
                {
                    name: "Obsidian Throne",
                    bpm: 56, beats: 4, filterHz: 3300, dry: 0.64, wet: 0.48,
                    ambience: { type: "warm", gain: 0.028 },
                    padLevel: 0.095, padCutoff: 410,
                    chords: [
                        [NOTE.D2, NOTE.A2, NOTE.F3],
                        [NOTE.As2, NOTE.F3, NOTE.D3],
                        [NOTE.G2, NOTE.D3, NOTE.As3],
                        [NOTE.A2, NOTE.E3, NOTE.Cs3],
                    ],
                    // Dark melancholic gothic piano nocturne (haunting, NOT loud combat)
                    piano: [
                        [n(0, NOTE.D4, 2.8, 0.78), n(1.5, NOTE.F4, 2.4, 0.66), n(3, NOTE.A3, 2.0, 0.6)],
                        [n(0, NOTE.As3, 2.8, 0.76), n(2, NOTE.D4, 2.4, 0.64)],
                        [n(0, NOTE.G3, 2.6, 0.74), n(2, NOTE.As3, 2.4, 0.64)],
                        [n(0, NOTE.A3, 2.8, 0.76), n(2.2, NOTE.Cs4, 2.2, 0.62)],
                    ],
                    softString: [
                        [n(0, NOTE.F4, 3.4, 0.54)],
                        [n(0, NOTE.D4, 3.4, 0.52)],
                        [n(0, NOTE.As3, 3.4, 0.52)],
                        [n(0, NOTE.Cs4, 3.4, 0.54)],
                    ],
                    bass: [
                        [n(0, NOTE.D2, 3.9, 0.72)],
                        [n(0, NOTE.As2, 3.9, 0.7)],
                        [n(0, NOTE.G2, 3.9, 0.7)],
                        [n(0, NOTE.A2, 3.9, 0.72)],
                    ],
                },
                {
                    name: "Blood Eclipse",
                    bpm: 64, beats: 4, filterHz: 3600, dry: 0.66, wet: 0.44,
                    padLevel: 0.085, padCutoff: 450,
                    chords: [
                        [NOTE.C2, NOTE.G2, NOTE.E3],
                        [NOTE.Cs2, NOTE.Gs2, NOTE.F3],
                        [NOTE.C2, NOTE.G2, NOTE.E3],
                        [NOTE.As2, NOTE.F3, NOTE.Cs3],
                    ],
                    // Mysterious moonlight koto Phrygian Dominant lullaby
                    koto: [
                        [n(0, NOTE.C4, 1.8, 0.72), n(1, NOTE.E4, 1.6, 0.64), n(2, NOTE.G4, 2.0, 0.7), n(3, NOTE.F4, 1.6, 0.6)],
                        [n(0, NOTE.Cs4, 1.8, 0.72), n(1, NOTE.F4, 1.6, 0.64), n(2, NOTE.Gs4, 2.0, 0.68), n(3, NOTE.G4, 1.6, 0.6)],
                        [n(0, NOTE.E4, 1.8, 0.72), n(1.5, NOTE.Cs4, 1.8, 0.62), n(2.75, NOTE.C4, 2.0, 0.66)],
                        [n(0, NOTE.As3, 1.8, 0.72), n(1.5, NOTE.Cs4, 2.0, 0.64), n(2.75, NOTE.C4, 2.2, 0.64)],
                    ],
                    bowlBars: { 0: NOTE.C3, 2: NOTE.C3 },
                    bass: [
                        [n(0, NOTE.C2, 3.8, 0.7)],
                        [n(0, NOTE.Cs2, 3.8, 0.7)],
                        [n(0, NOTE.C2, 3.8, 0.7)],
                        [n(0, NOTE.As2, 3.8, 0.68)],
                    ],
                },
                {
                    name: "Immortal Dominion",
                    bpm: 58, beats: 4, filterHz: 3900, dry: 0.64, wet: 0.48,
                    padLevel: 0.095, padCutoff: 500,
                    chords: [
                        [NOTE.A2, NOTE.E3, NOTE.C4],
                        [NOTE.F2, NOTE.C3, NOTE.A3],
                        [NOTE.D2, NOTE.A2, NOTE.F3],
                        [NOTE.E2, NOTE.B2, NOTE.Gs3],
                    ],
                    // Slow regal eerie night music box + deep cello line
                    musicBox: [
                        [n(0, NOTE.A4, 2.2, 0.66), n(1.5, NOTE.E5, 2.2, 0.56), n(3, NOTE.C5, 2.0, 0.56)],
                        [n(0, NOTE.F4, 2.2, 0.66), n(1.5, NOTE.C5, 2.2, 0.56), n(3, NOTE.A4, 2.0, 0.56)],
                        [n(0, NOTE.D4, 2.2, 0.66), n(1.5, NOTE.A4, 2.2, 0.56), n(3, NOTE.F4, 2.0, 0.56)],
                        [n(0, NOTE.E4, 2.4, 0.66), n(2, NOTE.Gs4, 2.4, 0.58)],
                    ],
                    softString: [
                        [n(0, NOTE.C4, 3.6, 0.5)],
                        [n(0, NOTE.A3, 3.6, 0.5)],
                        [n(0, NOTE.F3, 3.6, 0.5)],
                        [n(0, NOTE.Gs3, 3.6, 0.52)],
                    ],
                    bass: [
                        [n(0, NOTE.A2, 3.8, 0.7)],
                        [n(0, NOTE.F2, 3.8, 0.68)],
                        [n(0, NOTE.D2, 3.8, 0.68)],
                        [n(0, NOTE.E2, 3.8, 0.7)],
                    ],
                },
            ],
        },
    }

    const EVENT_MODES = new Set(["dark-merchant", "trickster", "senior"])

    // Event-specific ambience themes played automatically when encountering each cultivator
    const EVENT_THEMES = {
        "dark-merchant": {
            nowPlaying: "Dark Merchant: Ledger of Souls",
            bpm: 56, beats: 4, filterHz: 3200, dry: 0.60, wet: 0.50,
            ambience: { type: "souls", gain: 0.048 },
            padLevel: 0.085, padCutoff: 410,
            chords: [
                [NOTE.D2, NOTE.F2, NOTE.Gs2],
                [NOTE.Cs2, NOTE.E2, NOTE.G2],
                [NOTE.D2, NOTE.Gs2, NOTE.C3],
                [NOTE.C2, NOTE.Ds2, NOTE.Gs2],
            ],
            bowlBars: { 0: NOTE.D3, 2: NOTE.Gs2 },
            thunderBars: [1, 3],
            soulGrowls: [
                [[0.15, 62, 3.1, 0.145, -0.26], [2.2, 54, 2.3, 0.11, 0.24]],
                [[0.4, 74, 2.7, 0.13, 0.28], [2.6, 58, 2.4, 0.12, -0.18]],
                [[0.1, 56, 3.3, 0.15, 0.18], [1.9, 68, 2.5, 0.12, -0.3]],
                [[0.35, 70, 2.8, 0.135, -0.24], [2.15, 52, 2.9, 0.14, 0.22]],
            ],
            koto: [
                [n(0, NOTE.D4, 2.1, 0.72), n(1.5, NOTE.F4, 1.8, 0.64), n(3, NOTE.Gs4, 2.2, 0.66)],
                [n(0.5, NOTE.G4, 1.9, 0.65), n(2.25, NOTE.E4, 2.0, 0.60), n(3.25, NOTE.Cs4, 1.8, 0.58)],
                [n(0, NOTE.D3, 2.2, 0.70), n(1.25, NOTE.Gs3, 2.0, 0.62), n(2.75, NOTE.C4, 2.0, 0.64)],
                [n(0, NOTE.Gs4, 2.0, 0.66), n(1.5, NOTE.Ds4, 1.8, 0.60), n(3, NOTE.D4, 2.4, 0.66)],
            ],
            musicBox: [
                [n(2.5, NOTE.D5, 2.2, 0.52)],
                [n(1.0, NOTE.Gs5, 2.0, 0.50), n(2.75, NOTE.G5, 2.0, 0.46)],
                [n(2.25, NOTE.F5, 2.2, 0.50)],
                [n(1.25, NOTE.Ds5, 2.2, 0.50), n(3.0, NOTE.D5, 2.4, 0.48)],
            ],
            crystal: [
                [n(1.25, NOTE.Gs5, 2.8, 0.48)],
                [],
                [n(0.75, NOTE.C6, 2.6, 0.46)],
                [],
            ],
            bass: [
                [n(0, NOTE.D2, 3.8, 0.78)],
                [n(0, NOTE.Cs2, 3.8, 0.74)],
                [n(0, NOTE.D2, 3.8, 0.78)],
                [n(0, NOTE.C2, 3.8, 0.76)],
            ],
        },
        "trickster": {
            nowPlaying: "Trickster: Mocking Jade Fan",
            bpm: 108, beats: 4, filterHz: 4600, dry: 0.74, wet: 0.28,
            ambience: { type: "bamboo", gain: 0.018 },
            padLevel: 0.05, padCutoff: 640,
            chords: [
                [NOTE.E3, NOTE.B3, NOTE.G4],
                [NOTE.D3, NOTE.A3, NOTE.F4],
                [NOTE.E3, NOTE.As3, NOTE.G4],
                [NOTE.B2, NOTE.Fs3, NOTE.D4],
            ],
            // Playful, sly off-kilter mocking bounce + chromatic smirk notes
            koto: [
                [n(0, NOTE.E4, 0.7, 0.86), n(0.75, NOTE.G4, 0.65, 0.74), n(1.5, NOTE.As4, 0.75, 0.82), n(2.5, NOTE.A4, 0.65, 0.76), n(3.25, NOTE.G4, 0.7, 0.72)],
                [n(0, NOTE.D4, 0.7, 0.84), n(1.0, NOTE.A4, 0.65, 0.74), n(1.75, NOTE.Gs4, 0.7, 0.78), n(2.5, NOTE.G4, 0.65, 0.74), n(3.5, NOTE.E4, 0.6, 0.76)],
                [n(0, NOTE.E4, 0.7, 0.86), n(0.5, NOTE.B4, 0.65, 0.80), n(1.5, NOTE.As4, 0.75, 0.84), n(2.25, NOTE.G4, 0.65, 0.74), n(3.0, NOTE.E4, 0.7, 0.78)],
                [n(0, NOTE.B3, 0.7, 0.82), n(0.75, NOTE.D4, 0.65, 0.76), n(1.5, NOTE.Fs4, 0.75, 0.80), n(2.5, NOTE.G4, 0.65, 0.76), n(3.25, NOTE.Ds4, 0.7, 0.78)],
            ],
            musicBox: [
                [n(0.5, NOTE.E5, 0.9, 0.68), n(2.0, NOTE.B5, 0.8, 0.64), n(3.5, NOTE.As5, 0.7, 0.60)],
                [n(0.75, NOTE.A5, 0.85, 0.66), n(2.25, NOTE.F5, 0.85, 0.62), n(3.25, NOTE.D5, 0.8, 0.58)],
                [n(0.25, NOTE.G5, 0.8, 0.68), n(1.75, NOTE.Cs6, 0.75, 0.62), n(3.0, NOTE.B5, 0.85, 0.66)],
                [n(0.5, NOTE.Fs5, 0.8, 0.66), n(1.5, NOTE.G5, 0.7, 0.68), n(2.5, NOTE.E5, 0.7, 0.66), n(3.5, NOTE.B4, 0.7, 0.62)],
            ],
            mockingFlute: [
                [[0.25, NOTE.B4, 0.65, 0.095, 0.16, "up"], [2.25, NOTE.E5, 0.75, 0.095, -0.14, "down"]],
                [[1.0, NOTE.D5, 0.70, 0.095, 0.18, "trill"], [2.75, NOTE.As4, 0.75, 0.09, -0.16, "down"]],
                [[0.5, NOTE.E5, 0.65, 0.10, 0.14, "up"], [2.0, NOTE.G5, 0.60, 0.095, 0.2, "trill"], [3.25, NOTE.E5, 0.60, 0.09, -0.18, "down"]],
                [[0.75, NOTE.D5, 0.65, 0.095, 0.12, "down"], [2.25, NOTE.B4, 0.85, 0.09, -0.15, "trill"]],
            ],
            bass: [
                [n(0, NOTE.E2, 0.7, 0.66), n(1.5, NOTE.B2, 0.7, 0.56), n(2.5, NOTE.E2, 0.7, 0.64)],
                [n(0, NOTE.D2, 0.7, 0.66), n(1.5, NOTE.A2, 0.7, 0.56), n(2.5, NOTE.D2, 0.7, 0.64)],
                [n(0, NOTE.E2, 0.7, 0.66), n(1.5, NOTE.As2, 0.7, 0.62), n(2.5, NOTE.G2, 0.7, 0.60)],
                [n(0, NOTE.B2, 0.7, 0.66), n(1.5, NOTE.Fs2, 0.7, 0.58), n(3.0, NOTE.B2, 0.7, 0.62)],
            ],
        },
        "senior": {
            nowPlaying: "Senior Cultivator: Sword Peak Hymn",
            bpm: 56, beats: 4, filterHz: 4100, dry: 0.64, wet: 0.44,
            ambience: { type: "mountain", gain: 0.024 },
            padLevel: 0.095, padCutoff: 760,
            // Reverent traditional Chinese D-Gong pentatonic hymn (D E Fs A B)
            chords: [
                [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4],
                [NOTE.G2, NOTE.D3, NOTE.B3, NOTE.G4],
                [NOTE.E3, NOTE.B3, NOTE.E4, NOTE.A4],
                [NOTE.A2, NOTE.E3, NOTE.A3, NOTE.Fs4],
            ],
            gongBars: { 0: NOTE.D2 },
            bowlBars: { 2: NOTE.A2 },
            koto: [
                [n(0, NOTE.D3, 2.2, 0.76), n(0.12, NOTE.A3, 2.2, 0.72), n(0.24, NOTE.D4, 2.4, 0.82), n(2.0, NOTE.Fs4, 2.2, 0.76), n(3.0, NOTE.A4, 1.8, 0.70)],
                [n(0, NOTE.G3, 2.2, 0.74), n(0.14, NOTE.B3, 2.2, 0.72), n(1.5, NOTE.D4, 2.0, 0.76), n(2.75, NOTE.B3, 2.0, 0.68)],
                [n(0, NOTE.E3, 2.2, 0.74), n(0.14, NOTE.B3, 2.2, 0.70), n(1.5, NOTE.E4, 2.2, 0.76), n(3.0, NOTE.Fs4, 1.8, 0.70)],
                [n(0, NOTE.A2, 2.4, 0.76), n(0.14, NOTE.E3, 2.2, 0.72), n(0.28, NOTE.A3, 2.4, 0.78), n(2.0, NOTE.Fs4, 2.2, 0.72), n(3.25, NOTE.E4, 1.8, 0.64)],
            ],
            flute: [
                [n(0.5, NOTE.Fs4, 2.0, 0.82), n(2.5, NOTE.A4, 1.8, 0.78)],
                [n(0, NOTE.B4, 2.0, 0.86), n(2.0, NOTE.D5, 1.4, 0.84), n(3.25, NOTE.B4, 1.2, 0.72)],
                [n(0.25, NOTE.A4, 2.0, 0.82), n(2.25, NOTE.E4, 1.8, 0.74)],
                [n(0, NOTE.Fs4, 2.4, 0.82), n(2.5, NOTE.D4, 2.0, 0.72)],
            ],
            softString: [
                [n(0, NOTE.A4, 3.8, 0.62)],
                [n(0, NOTE.G4, 3.8, 0.60)],
                [n(0, NOTE.E4, 3.8, 0.60)],
                [n(0, NOTE.D4, 3.8, 0.62)],
            ],
            bass: [
                [n(0, NOTE.D2, 3.8, 0.72)],
                [n(0, NOTE.G2, 3.8, 0.70)],
                [n(0, NOTE.E2, 3.8, 0.68)],
                [n(0, NOTE.A2, 3.8, 0.72)],
            ],
        },
    }

    // Audio state
    let audioCtx = null
    let masterGain = null
    let dryGain = null
    let wetGain = null
    let reverbNode = null
    let masterFilter = null
    let noiseBuffer = null
    let whiteNoiseBuffer = null
    let sfxGain = null
    let sfxReverbNode = null
    let ambienceNode = null
    let currentAmbienceType = null
    let currentTrackBus = null

    let musicEnabled = true
    let sfxEnabled = true
    let musicVolume = DEFAULT_VOLUME
    let selectedTrack = "auto"
    let nowPlayingText = "Auto (By Rebirth Status)"
    let isStarted = false
    let currentMode = "ambient" // "ambient" | "battle" | "dark-merchant" | "trickster" | "senior"
    let activeThemeKey = "normal"
    let activeVariationIdx = 0
    let barIndex = 0
    let battleBarIndex = 0
    let eventBarIndex = 0
    let nextBarTime = 0
    let schedulerTimer = null
    let unlockBound = false

    const LOOKAHEAD_MS = 220
    const SCHEDULE_AHEAD_SEC = 1.4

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
        } catch (e) {}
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
            const storedSfx = window.localStorage.getItem(SFX_ENABLED_KEY)
            sfxEnabled = !(storedSfx === "0" || storedSfx === "false")
            const storedVol = parseFloat(window.localStorage.getItem(MUSIC_VOLUME_KEY))
            musicVolume = Number.isFinite(storedVol) ? clamp01(storedVol) : DEFAULT_VOLUME
            const storedTrack = window.localStorage.getItem(MUSIC_SELECTION_KEY)
            selectedTrack = parseTrackSelection(storedTrack).id
        } catch (e) {
            musicEnabled = true
            sfxEnabled = true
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
            window.localStorage.setItem(SFX_ENABLED_KEY, sfxEnabled ? "1" : "0")
            window.localStorage.setItem(MUSIC_VOLUME_KEY, String(musicVolume.toFixed(2)))
            window.localStorage.setItem(MUSIC_SELECTION_KEY, selectedTrack)
        } catch (e) {}
    }

    function updateMusicUI() {
        const btn = document.getElementById("ambientMusicToggleButton")
        if (btn) {
            btn.textContent = musicEnabled ? "Ambient Music: On" : "Ambient Music: Off"
            btn.setAttribute("aria-pressed", musicEnabled ? "true" : "false")
            btn.classList.toggle("fx-off", !musicEnabled)
        }
        const sfxBtn = document.getElementById("sfxToggleButton")
        if (sfxBtn) {
            sfxBtn.textContent = sfxEnabled ? "SFX: On" : "SFX: Off"
            sfxBtn.setAttribute("aria-pressed", sfxEnabled ? "true" : "false")
            sfxBtn.classList.toggle("fx-off", !sfxEnabled)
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

    // ---- Seamless crossfaded noise buffer (zero 3-second loop click!) ----
    function createNoiseBuffer(ctx) {
        const sampleRate = ctx.sampleRate
        const duration = 4
        const length = sampleRate * duration
        const fadeLen = Math.floor(sampleRate * 0.45)
        const raw = new Float32Array(length + fadeLen)
        let b0 = 0, b1 = 0, b2 = 0
        for (let i = 0; i < raw.length; i++) {
            const white = Math.random() * 2 - 1
            b0 = 0.997 * b0 + white * 0.029
            b1 = 0.985 * b1 + white * 0.032
            b2 = 0.950 * b2 + white * 0.048
            raw[i] = (b0 + b1 + b2 + white * 0.025) * 0.45
        }
        const buffer = ctx.createBuffer(1, length, sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < length; i++) {
            data[i] = raw[i]
        }
        // Equal-power crossfade tail into head so looping is completely click-free
        for (let i = 0; i < fadeLen; i++) {
            const t = i / fadeLen
            const gainIn = Math.sin(t * Math.PI * 0.5)
            const gainOut = Math.cos(t * Math.PI * 0.5)
            data[i] = raw[length + i] * gainOut + raw[i] * gainIn
        }
        return buffer
    }

    // Crisp full-spectrum white/pink noise buffer for tactile paper/parchment/blade SFX
    function createWhiteNoiseBuffer(ctx) {
        const sampleRate = ctx.sampleRate
        const duration = 3
        const length = sampleRate * duration
        const fadeLen = Math.floor(sampleRate * 0.25)
        const raw = new Float32Array(length + fadeLen)
        let pink = 0
        for (let i = 0; i < raw.length; i++) {
            const white = Math.random() * 2 - 1
            pink = 0.72 * pink + white * 0.28
            raw[i] = white * 0.78 + pink * 0.22
        }
        const buffer = ctx.createBuffer(1, length, sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < length; i++) {
            data[i] = raw[i]
        }
        for (let i = 0; i < fadeLen; i++) {
            const t = i / fadeLen
            data[i] = raw[length + i] * Math.cos(t * Math.PI * 0.5) + raw[i] * Math.sin(t * Math.PI * 0.5)
        }
        return buffer
    }

    // Lightweight warm hall reverb impulse (2.2s, soft gentle tail, easy on mobile CPU)
    function createReverbImpulse(ctx, durationSec = 2.2, decay = 2.8) {
        const sampleRate = ctx.sampleRate
        const length = Math.floor(sampleRate * durationSec)
        const impulse = ctx.createBuffer(2, length, sampleRate)
        for (let ch = 0; ch < 2; ch++) {
            const data = impulse.getChannelData(ch)
            let lastOut = 0
            for (let i = 0; i < length; i++) {
                const env = Math.pow(1 - i / length, decay)
                const white = Math.random() * 2 - 1
                lastOut = (lastOut + 0.36 * white) / 1.36
                data[i] = lastOut * env * 0.92
            }
        }
        return impulse
    }

    // Smooth tanh soft-clipper curve prevents harsh digital cracks even on dense transient peaks
    function createSoftClipCurve(samples = 1024, drive = 1.15) {
        const curve = new Float32Array(samples)
        const norm = Math.tanh(drive)
        for (let i = 0; i < samples; i++) {
            const x = (i * 2) / (samples - 1) - 1
            curve[i] = Math.tanh(x * drive) / norm * 0.94
        }
        return curve
    }

    // Lightweight warm pre-damped stereo feedback delay reverb tank (zero FFT stalls, zero transient crackle)
    function createLightweightReverbTank(ctx, tapTimes, feedbackGain, dampHz, outputLevel) {
        const input = ctx.createGain()
        input.gain.value = 1
        const output = ctx.createGain()
        output.gain.value = outputLevel

        const preDamp = ctx.createBiquadFilter()
        preDamp.type = "lowpass"
        preDamp.frequency.value = dampHz
        preDamp.Q.value = 0.45
        input.connect(preDamp)

        const fbDamp = ctx.createBiquadFilter()
        fbDamp.type = "lowpass"
        fbDamp.frequency.value = Math.max(900, dampHz * 0.72)
        fbDamp.Q.value = 0.4

        const merger = typeof ctx.createChannelMerger === "function" ? ctx.createChannelMerger(2) : null
        const tapNodes = tapTimes.map((timeSec, idx) => {
            const delay = ctx.createDelay(Math.max(0.5, timeSec + 0.1))
            delay.delayTime.value = timeSec
            const tapGain = ctx.createGain()
            tapGain.gain.value = Math.max(0.18, 0.58 - idx * 0.12)
            preDamp.connect(delay)
            delay.connect(fbDamp)
            if (merger) {
                delay.connect(tapGain)
                tapGain.connect(merger, 0, idx % 2)
            } else {
                delay.connect(tapGain)
                tapGain.connect(output)
            }
            return delay
        })

        if (merger) {
            merger.connect(output)
        }

        // Gentle cross-feedback loop back into the first two taps (clamped well below self-oscillation)
        const fb = ctx.createGain()
        fb.gain.value = Math.min(0.36, Math.max(0, feedbackGain))
        fbDamp.connect(fb)
        if (tapNodes.length > 0) fb.connect(tapNodes[0])
        if (tapNodes.length > 1) {
            const fb2 = ctx.createGain()
            fb2.gain.value = fb.gain.value * 0.6
            fbDamp.connect(fb2)
            fb2.connect(tapNodes[1])
        }

        return { input, output }
    }

    function rotateTrackBus(fadeOutSec = 0.16) {
        if (!audioCtx || !dryGain || !wetGain) return null
        const now = audioCtx.currentTime
        if (currentTrackBus) {
            const oldBus = currentTrackBus
            try {
                oldBus.dry.gain.cancelScheduledValues(now)
                oldBus.dry.gain.setValueAtTime(oldBus.dry.gain.value, now)
                oldBus.dry.gain.setTargetAtTime(0, now, Math.max(0.025, fadeOutSec * 0.28))
                oldBus.wet.gain.cancelScheduledValues(now)
                oldBus.wet.gain.setValueAtTime(oldBus.wet.gain.value, now)
                oldBus.wet.gain.setTargetAtTime(0, now, Math.max(0.025, fadeOutSec * 0.28))
            } catch (e) {}
            setTimeout(() => {
                try { oldBus.dry.disconnect(); oldBus.wet.disconnect() } catch (e) {}
            }, Math.max(220, Math.round(fadeOutSec * 1000) + 180))
        }
        const dry = audioCtx.createGain()
        const wet = audioCtx.createGain()
        dry.gain.setValueAtTime(0.0001, now)
        dry.gain.linearRampToValueAtTime(1, now + 0.045)
        wet.gain.setValueAtTime(0.0001, now)
        wet.gain.linearRampToValueAtTime(1, now + 0.045)
        dry.connect(dryGain)
        wet.connect(wetGain)
        currentTrackBus = { dry, wet }
        return currentTrackBus
    }

    function ensureAudioGraph() {
        if (audioCtx) return true
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (!AudioCtx) return false
        try {
            audioCtx = new AudioCtx({ latencyHint: "playback" })
        } catch (e) {
            audioCtx = new AudioCtx()
        }

        const limiter = audioCtx.createDynamicsCompressor()
        limiter.threshold.value = -12
        limiter.knee.value = 24
        limiter.ratio.value = 3.2
        limiter.attack.value = 0.015
        limiter.release.value = 0.22

        // Balanced headroom so dense boss passages never overload the compressor or clip
        const bgmMakeup = audioCtx.createGain()
        bgmMakeup.gain.value = 1.45

        const softClip = audioCtx.createWaveShaper()
        softClip.curve = createSoftClipCurve(1024, 1.12)
        softClip.oversample = "none"

        const safetyCeiling = audioCtx.createGain()
        safetyCeiling.gain.value = 0.92

        masterFilter = audioCtx.createBiquadFilter()
        masterFilter.type = "lowpass"
        masterFilter.frequency.value = 4200
        masterFilter.Q.value = 0.5

        masterGain = audioCtx.createGain()
        masterGain.gain.value = 0

        dryGain = audioCtx.createGain()
        dryGain.gain.value = 0.68

        wetGain = audioCtx.createGain()
        wetGain.gain.value = 0.34

        const bgmReverb = createLightweightReverbTank(audioCtx, [0.071, 0.119, 0.183], 0.3, 2100, 0.36)
        reverbNode = bgmReverb.input
        noiseBuffer = createNoiseBuffer(audioCtx)
        whiteNoiseBuffer = createWhiteNoiseBuffer(audioCtx)

        dryGain.connect(masterFilter)
        wetGain.connect(bgmReverb.input)
        bgmReverb.output.connect(masterFilter)
        masterFilter.connect(bgmMakeup)
        bgmMakeup.connect(limiter)
        limiter.connect(softClip)
        softClip.connect(safetyCeiling)
        safetyCeiling.connect(masterGain)
        masterGain.connect(audioCtx.destination)

        // Dedicated full-bandwidth SFX bus (bypasses ambient music lowpass & mute toggle)
        sfxGain = audioCtx.createGain()
        sfxGain.gain.value = (sfxEnabled && musicVolume > 0.005) ? musicVolume : 0

        const sfxLimiter = audioCtx.createDynamicsCompressor()
        sfxLimiter.threshold.value = -10
        sfxLimiter.knee.value = 18
        sfxLimiter.ratio.value = 4
        sfxLimiter.attack.value = 0.008
        sfxLimiter.release.value = 0.16

        const sfxClip = audioCtx.createWaveShaper()
        sfxClip.curve = createSoftClipCurve(1024, 1.1)
        sfxClip.oversample = "none"

        const sfxReverb = createLightweightReverbTank(audioCtx, [0.053, 0.097], 0.22, 2400, 0.32)
        sfxReverbNode = sfxReverb.input

        sfxReverb.output.connect(sfxLimiter)
        sfxLimiter.connect(sfxClip)
        sfxClip.connect(sfxGain)
        sfxGain.connect(audioCtx.destination)
        // Store sfxLimiter reference on sfxGain for direct dry routing into compressor
        sfxGain._limiter = sfxLimiter
        return true
    }

    function connectVoice(node, panValue = 0, wetScale = 1) {
        if (!dryGain || !wetGain) return
        const bus = currentTrackBus || rotateTrackBus(0.05)
        const dryTarget = bus ? bus.dry : dryGain
        const wetTarget = bus ? bus.wet : wetGain
        let target = node
        if (Math.abs(panValue) >= 0.005 && typeof audioCtx.createStereoPanner === "function") {
            const panner = audioCtx.createStereoPanner()
            panner.pan.value = Math.max(-0.8, Math.min(0.8, panValue))
            node.connect(panner)
            target = panner
        }
        target.connect(dryTarget)
        if (wetScale > 0) {
            if (wetScale === 1) {
                target.connect(wetTarget)
            } else {
                const send = audioCtx.createGain()
                send.gain.value = wetScale
                target.connect(send)
                send.connect(wetTarget)
            }
        }
    }

    function connectSfxVoice(node, panValue = 0, wetScale = 0.35) {
        if (!sfxGain || !sfxGain._limiter) {
            connectVoice(node, panValue, wetScale)
            return
        }
        let target = node
        if (Math.abs(panValue) >= 0.005 && typeof audioCtx.createStereoPanner === "function") {
            const panner = audioCtx.createStereoPanner()
            panner.pan.value = Math.max(-0.8, Math.min(0.8, panValue))
            node.connect(panner)
            target = panner
        }
        target.connect(sfxGain._limiter)
        if (wetScale > 0 && sfxReverbNode) {
            const send = audioCtx.createGain()
            send.gain.value = wetScale * 0.28
            target.connect(send)
            send.connect(sfxReverbNode)
        }
    }

    function applyMixProfile(filterHz, dry, wet, atTime) {
        if (!audioCtx) return
        const t = Math.max(audioCtx.currentTime, atTime || audioCtx.currentTime)
        if (masterFilter) masterFilter.frequency.setTargetAtTime(filterHz, t, 0.45)
        if (dryGain) dryGain.gain.setTargetAtTime(dry, t, 0.35)
        if (wetGain) wetGain.gain.setTargetAtTime(wet, t, 0.35)
    }

    function setAmbience(spec) {
        if (!audioCtx || !noiseBuffer) return
        const nextType = spec ? spec.type : null
        const targetGain = spec ? spec.gain : 0
        const now = audioCtx.currentTime

        if (!nextType) {
            if (ambienceNode) {
                const old = ambienceNode
                ambienceNode = null
                currentAmbienceType = null
                old.gain.gain.setTargetAtTime(0, now, 0.35)
                setTimeout(() => { try { old.src.stop(); old.lfo?.stop(); old.lfo2?.stop() } catch (e) {} }, 1200)
            }
            return
        }
        if (ambienceNode && currentAmbienceType === nextType) {
            ambienceNode.gain.gain.setTargetAtTime(targetGain, now, 0.6)
            return
        }
        if (ambienceNode) {
            const old = ambienceNode
            old.gain.gain.setTargetAtTime(0, now, 0.28)
            setTimeout(() => { try { old.src.stop(); old.lfo?.stop(); old.lfo2?.stop() } catch (e) {} }, 1000)
            ambienceNode = null
        }
        const src = audioCtx.createBufferSource()
        src.buffer = noiseBuffer
        src.loop = true

        const filter = audioCtx.createBiquadFilter()
        const gain = audioCtx.createGain()
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(targetGain, now + 0.9)

        let lfo = null
        let lfo2 = null
        if (nextType === "rain") {
            filter.type = "bandpass"; filter.frequency.value = 1650; filter.Q.value = 0.6
            src.connect(filter); filter.connect(gain)
            connectVoice(gain, 0, 0.25)
        } else if (nextType === "warm") {
            filter.type = "lowpass"; filter.frequency.value = 380; filter.Q.value = 0.6
            src.connect(filter); filter.connect(gain)
            connectVoice(gain, 0, 0.45)
        } else if (nextType === "souls") {
            // Dual formant bandpass sweep creating whispering, cavernous underworld wind & soul groans
            filter.type = "bandpass"; filter.frequency.value = 215; filter.Q.value = 3.1
            lfo = audioCtx.createOscillator()
            const lfoGain = audioCtx.createGain()
            lfo.type = "sine"; lfo.frequency.value = 0.095; lfoGain.gain.value = 95
            lfo.connect(lfoGain); lfoGain.connect(filter.frequency)
            lfo.start(now)

            const upperFormant = audioCtx.createBiquadFilter()
            upperFormant.type = "bandpass"; upperFormant.frequency.value = 540; upperFormant.Q.value = 2.5
            lfo2 = audioCtx.createOscillator()
            const lfo2Gain = audioCtx.createGain()
            lfo2.type = "sine"; lfo2.frequency.value = 0.14; lfo2Gain.gain.value = 165
            lfo2.connect(lfo2Gain); lfo2Gain.connect(upperFormant.frequency)
            lfo2.start(now)

            const upperMix = audioCtx.createGain()
            upperMix.gain.value = 0.45
            src.connect(filter); filter.connect(gain)
            src.connect(upperFormant); upperFormant.connect(upperMix); upperMix.connect(gain)
            connectVoice(gain, 0, 0.72)
        } else if (nextType === "mountain") {
            filter.type = "bandpass"; filter.frequency.value = 480; filter.Q.value = 0.95
            lfo = audioCtx.createOscillator()
            const lfoGain = audioCtx.createGain()
            lfo.type = "sine"; lfo.frequency.value = 0.08; lfoGain.gain.value = 140
            lfo.connect(lfoGain); lfoGain.connect(filter.frequency)
            lfo.start(now)
            src.connect(filter); filter.connect(gain)
            connectVoice(gain, 0, 0.56)
        } else {
            filter.type = "bandpass"; filter.frequency.value = 620; filter.Q.value = 1.2
            lfo = audioCtx.createOscillator()
            const lfoGain = audioCtx.createGain()
            lfo.type = "sine"; lfo.frequency.value = 0.12; lfoGain.gain.value = 240
            lfo.connect(lfoGain); lfoGain.connect(filter.frequency)
            lfo.start(now)
            src.connect(filter); filter.connect(gain)
            connectVoice(gain, 0, 0.45)
        }
        src.start(now)
        ambienceNode = { src, filter, gain, lfo, lfo2 }
        currentAmbienceType = nextType
    }

    // ---- Hardware-timed soft instruments (all attacks >= 14ms, zero clicks!) ----
    function playPiano(time, freq, durSec = 2.4, peakGain = 0.16, pan = 0) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.022)
        g.gain.exponentialRampToValueAtTime(peakGain * 0.45, time + 0.35)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec)

        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"
        lp.frequency.setValueAtTime(Math.min(3400, freq * 4.8), time)
        lp.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.4), time + durSec * 0.7)

        const fundamental = audioCtx.createOscillator()
        fundamental.type = "triangle"
        fundamental.frequency.value = freq

        const overtone = audioCtx.createOscillator()
        overtone.type = "sine"
        overtone.frequency.value = freq * 2.0
        const og = audioCtx.createGain()
        og.gain.value = 0.24

        fundamental.connect(lp)
        overtone.connect(og); og.connect(lp)
        lp.connect(g)
        connectVoice(g, pan, 0.85)
        fundamental.start(time); overtone.start(time)
        fundamental.stop(time + durSec + 0.12); overtone.stop(time + durSec + 0.12)
    }

    function playMusicBox(time, freq, durSec = 2.2, peakGain = 0.11, pan = 0) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.016)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec)

        const o1 = audioCtx.createOscillator()
        o1.type = "sine"; o1.frequency.value = freq
        const o2 = audioCtx.createOscillator()
        o2.type = "sine"; o2.frequency.value = freq * 3.0
        const g2 = audioCtx.createGain()
        g2.gain.setValueAtTime(peakGain * 0.22, time)
        g2.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 0.35)

        o1.connect(g); o2.connect(g2); g2.connect(g)
        connectVoice(g, pan, 0.9)
        o1.start(time); o2.start(time)
        o1.stop(time + durSec + 0.12); o2.stop(time + durSec + 0.12)
    }

    function playWarmPad(time, freqs, durSec, peakGain = 0.075, cutoffHz = 600) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"
        lp.frequency.setValueAtTime(cutoffHz * 0.72, time)
        lp.frequency.linearRampToValueAtTime(cutoffHz * 1.1, time + durSec * 0.45)
        lp.frequency.linearRampToValueAtTime(cutoffHz * 0.72, time + durSec)
        lp.Q.value = 0.55

        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + Math.min(1.1, durSec * 0.3))
        g.gain.setValueAtTime(peakGain * 0.85, time + durSec * 0.7)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.5)

        lp.connect(g)
        connectVoice(g, 0, 0.85)
        freqs.forEach((f, i) => {
            const osc = audioCtx.createOscillator()
            osc.type = i % 2 === 0 ? "triangle" : "sine"
            osc.frequency.value = f
            osc.detune.value = (i - (freqs.length - 1) / 2) * 4.5
            const vg = audioCtx.createGain()
            vg.gain.value = 1 / Math.max(2, freqs.length)
            osc.connect(vg); vg.connect(lp)
            osc.start(time); osc.stop(time + durSec + 0.6)
        })
    }

    function playSoftString(time, freq, durSec = 2.6, peakGain = 0.095, pan = -0.1) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"; lp.frequency.value = Math.min(1400, freq * 3.1); lp.Q.value = 0.7
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + Math.min(0.45, durSec * 0.28))
        g.gain.setValueAtTime(peakGain * 0.85, time + durSec * 0.68)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.35)

        ;[-3.5, 3.5].forEach(det => {
            const osc = audioCtx.createOscillator()
            osc.type = "triangle"
            osc.frequency.value = freq
            osc.detune.value = det
            const vg = audioCtx.createGain(); vg.gain.value = 0.5
            osc.connect(vg); vg.connect(lp)
            osc.start(time); osc.stop(time + durSec + 0.45)
        })
        lp.connect(g)
        connectVoice(g, pan, 0.95)
    }

    function playSubBass(time, freq, durSec = 3.6, peakGain = 0.14) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const osc = audioCtx.createOscillator()
        osc.type = "sine"; osc.frequency.value = freq
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.25)
        g.gain.setValueAtTime(peakGain * 0.78, time + durSec * 0.65)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.3)
        osc.connect(g)
        connectVoice(g, 0, 0.18)
        osc.start(time); osc.stop(time + durSec + 0.4)
    }

    function playKoto(time, freq, durSec = 1.9, peakGain = 0.14, pan = 0, brightness = 4.6) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.015)
        g.gain.exponentialRampToValueAtTime(peakGain * 0.34, time + 0.22)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec)

        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"
        lp.frequency.setValueAtTime(Math.min(4000, freq * brightness), time)
        lp.frequency.exponentialRampToValueAtTime(Math.max(280, freq * 1.4), time + Math.min(1.0, durSec * 0.5))

        const o1 = audioCtx.createOscillator()
        o1.type = "triangle"; o1.frequency.value = freq
        const o2 = audioCtx.createOscillator()
        o2.type = "sine"; o2.frequency.value = freq * 2.0
        const g2 = audioCtx.createGain()
        g2.gain.setValueAtTime(0.22, time)
        g2.gain.exponentialRampToValueAtTime(0.001, time + durSec * 0.35)

        o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g)
        connectVoice(g, pan, 0.72)
        o1.start(time); o2.start(time)
        o1.stop(time + durSec + 0.12); o2.stop(time + durSec + 0.12)
    }

    function playFlute(time, freq, durSec = 2.4, peakGain = 0.095, pan = 0.12, sharp = false) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + Math.min(0.26, durSec * 0.25))
        g.gain.setValueAtTime(peakGain * 0.85, time + durSec * 0.7)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.2)

        const osc = audioCtx.createOscillator()
        osc.type = sharp ? "triangle" : "sine"
        osc.frequency.setValueAtTime(freq * 0.994, time)
        osc.frequency.linearRampToValueAtTime(freq, time + Math.min(0.16, durSec * 0.2))

        const vib = audioCtx.createOscillator()
        const vibG = audioCtx.createGain()
        vib.frequency.value = 4.4
        vibG.gain.setValueAtTime(0, time)
        vibG.gain.linearRampToValueAtTime(freq * 0.005, time + Math.min(0.5, durSec * 0.4))
        vib.connect(vibG); vibG.connect(osc.frequency)

        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"; lp.frequency.value = freq * (sharp ? 3.2 : 2.3)
        osc.connect(lp); lp.connect(g)
        connectVoice(g, pan, 0.88)
        osc.start(time); vib.start(time)
        osc.stop(time + durSec + 0.3); vib.stop(time + durSec + 0.3)
    }

    function playCrystal(time, freq, durSec = 2.6, peakGain = 0.085, pan = 0) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const carrier = audioCtx.createOscillator()
        carrier.type = "sine"; carrier.frequency.value = freq
        const mod = audioCtx.createOscillator()
        mod.type = "sine"; mod.frequency.value = freq * 2.0
        const mg = audioCtx.createGain()
        mg.gain.setValueAtTime(freq * 0.55, time)
        mg.gain.exponentialRampToValueAtTime(1, time + durSec * 0.4)
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.018)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec)

        mod.connect(mg); mg.connect(carrier.frequency); carrier.connect(g)
        connectVoice(g, pan, 0.95)
        carrier.start(time); mod.start(time)
        carrier.stop(time + durSec + 0.12); mod.stop(time + durSec + 0.12)
    }

    function playSingingBowl(time, freq, durSec = 5.4, peakGain = 0.095) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        ;[{ m: 1.0, a: 1.0 }, { m: 1.005, a: 0.7 }, { m: 2.71, a: 0.28 }].forEach((p, idx) => {
            const osc = audioCtx.createOscillator()
            osc.type = "sine"; osc.frequency.value = freq * p.m
            const g = audioCtx.createGain()
            g.gain.setValueAtTime(0.0001, time)
            g.gain.linearRampToValueAtTime(peakGain * p.a, time + 0.22)
            g.gain.exponentialRampToValueAtTime(0.0001, time + durSec)
            osc.connect(g)
            connectVoice(g, idx % 2 === 0 ? -0.2 : 0.2, 1.0)
            osc.start(time); osc.stop(time + durSec + 0.2)
        })
    }

    function playThunder(time, durSec = 3.2, peakGain = 0.12) {
        if (!audioCtx || !musicEnabled || document.hidden || !noiseBuffer) return
        const src = audioCtx.createBufferSource()
        src.buffer = noiseBuffer; src.loop = true
        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"
        lp.frequency.setValueAtTime(200, time)
        lp.frequency.exponentialRampToValueAtTime(75, time + durSec)
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.22)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec)
        src.connect(lp); lp.connect(g)
        connectVoice(g, -0.1, 0.7)
        src.start(time); src.stop(time + durSec + 0.15)
    }

    // Battle-only instruments (Patriarch Duel & Senior Cultivator Duel)
    function playTaiko(time, f1 = 122, f2 = 46, peakGain = 0.34, dur = 0.34, pan = 0) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const osc = audioCtx.createOscillator()
        osc.type = "sine"
        osc.frequency.setValueAtTime(f1, time)
        osc.frequency.exponentialRampToValueAtTime(f2, time + 0.13)
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.014)
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
        osc.connect(g)
        connectVoice(g, pan, 0.22)
        osc.start(time); osc.stop(time + dur + 0.08)
    }

    function playBattleBass(time, freq, dur = 0.2, peakGain = 0.11) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const osc = audioCtx.createOscillator()
        osc.type = "sawtooth"; osc.frequency.value = freq
        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"; lp.frequency.value = Math.min(390, freq * 3.5); lp.Q.value = 0.65
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + 0.018)
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
        osc.connect(lp); lp.connect(g)
        connectVoice(g, 0, 0.16)
        osc.start(time); osc.stop(time + dur + 0.08)
    }

    function playGong(time, freq = NOTE.D2, peakGain = 0.14, dur = 4.6) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        ;[1.0, 1.49, 2.08, 2.91].forEach((m, idx) => {
            const osc = audioCtx.createOscillator()
            osc.type = idx === 0 ? "triangle" : "sine"
            osc.frequency.value = freq * m
            const g = audioCtx.createGain()
            g.gain.setValueAtTime(0.0001, time)
            g.gain.linearRampToValueAtTime(peakGain * Math.pow(0.65, idx), time + 0.028)
            g.gain.exponentialRampToValueAtTime(0.0001, time + dur * (1 - idx * 0.12))
            osc.connect(g)
            connectVoice(g, (idx - 1.5) * 0.18, 0.9)
            osc.start(time); osc.stop(time + dur + 0.2)
        })
    }

    // Spectral "growls of souls" for Dark Merchant ambience & decline SFX
    function playSoulGrowl(time, baseFreq = 66, durSec = 2.8, peakGain = 0.14, pan = 0, ignoreMusicFlag = false) {
        if (!audioCtx || document.hidden) return
        if (!ignoreMusicFlag && !musicEnabled) return

        const mix = audioCtx.createGain()
        mix.gain.setValueAtTime(0.0001, time)
        mix.gain.linearRampToValueAtTime(peakGain, time + Math.min(0.45, durSec * 0.22))
        mix.gain.setValueAtTime(peakGain * 0.84, time + durSec * 0.62)
        mix.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.25)

        const formant = audioCtx.createBiquadFilter()
        formant.type = "bandpass"
        formant.Q.value = 3.1
        formant.frequency.setValueAtTime(Math.max(150, baseFreq * 3.8), time)
        formant.frequency.exponentialRampToValueAtTime(Math.max(115, baseFreq * 2.1), time + durSec * 0.85)

        const bodyLp = audioCtx.createBiquadFilter()
        bodyLp.type = "lowpass"
        bodyLp.frequency.setValueAtTime(420, time)
        bodyLp.frequency.exponentialRampToValueAtTime(190, time + durSec)

        const vib = audioCtx.createOscillator()
        const vibGain = audioCtx.createGain()
        vib.frequency.value = 4.3
        vibGain.gain.value = baseFreq * 0.036
        vib.connect(vibGain)

        ;[
            { type: "sawtooth", mult: 1.0, endMult: 0.89, amp: 0.55 },
            { type: "sawtooth", mult: 1.018, endMult: 0.87, amp: 0.45 },
            { type: "triangle", mult: 1.498, endMult: 1.38, amp: 0.34 },
        ].forEach(cfg => {
            const osc = audioCtx.createOscillator()
            osc.type = cfg.type
            osc.frequency.setValueAtTime(baseFreq * cfg.mult, time)
            osc.frequency.exponentialRampToValueAtTime(Math.max(36, baseFreq * cfg.endMult), time + durSec)
            vibGain.connect(osc.frequency)
            const vg = audioCtx.createGain()
            vg.gain.value = cfg.amp
            osc.connect(vg)
            vg.connect(formant)
            vg.connect(bodyLp)
            osc.start(time)
            osc.stop(time + durSec + 0.3)
        })

        // Breathy spectral rasp overlay from crossfaded noise
        if (noiseBuffer) {
            const nSrc = audioCtx.createBufferSource()
            nSrc.buffer = noiseBuffer
            nSrc.loop = true
            const nBp = audioCtx.createBiquadFilter()
            nBp.type = "bandpass"
            nBp.Q.value = 2.8
            nBp.frequency.setValueAtTime(360, time)
            nBp.frequency.exponentialRampToValueAtTime(210, time + durSec)
            const nGain = audioCtx.createGain()
            nGain.gain.value = 0.42
            nSrc.connect(nBp); nBp.connect(nGain); nGain.connect(mix)
            nSrc.start(time); nSrc.stop(time + durSec + 0.25)
        }

        const fGain = audioCtx.createGain()
        fGain.gain.value = 0.72
        const lGain = audioCtx.createGain()
        lGain.gain.value = 0.36
        formant.connect(fGain); fGain.connect(mix)
        bodyLp.connect(lGain); lGain.connect(mix)

        connectVoice(mix, pan, 0.92)
        vib.start(time)
        vib.stop(time + durSec + 0.3)
    }

    // Mischievous, teasing pitch-bent flute for Trickster Cultivator mocking theme
    function playMockingFlute(time, freq, durSec = 0.65, peakGain = 0.095, pan = 0.14, bend = "up", ignoreMusicFlag = false) {
        if (!audioCtx || document.hidden) return
        if (!ignoreMusicFlag && !musicEnabled) return

        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + Math.min(0.08, durSec * 0.18))
        g.gain.setValueAtTime(peakGain * 0.85, time + durSec * 0.68)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.12)

        const osc = audioCtx.createOscillator()
        osc.type = "triangle"
        if (bend === "down") {
            osc.frequency.setValueAtTime(freq * 1.07, time)
            osc.frequency.exponentialRampToValueAtTime(freq * 0.86, time + durSec)
        } else if (bend === "trill") {
            osc.frequency.setValueAtTime(freq, time)
            const trillOsc = audioCtx.createOscillator()
            const trillGain = audioCtx.createGain()
            trillOsc.type = "sine"
            trillOsc.frequency.value = 10.5
            trillGain.gain.value = freq * 0.055
            trillOsc.connect(trillGain); trillGain.connect(osc.frequency)
            trillOsc.start(time); trillOsc.stop(time + durSec + 0.15)
        } else {
            osc.frequency.setValueAtTime(freq * 0.84, time)
            osc.frequency.exponentialRampToValueAtTime(freq * 1.03, time + durSec * 0.45)
            osc.frequency.exponentialRampToValueAtTime(freq, time + durSec)
        }

        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"
        lp.frequency.value = Math.min(3400, freq * 3.0)
        osc.connect(lp); lp.connect(g)
        connectVoice(g, pan, 0.72)
        osc.start(time)
        osc.stop(time + durSec + 0.18)
    }

    // Reverent warm hymn choir-organ pad for Senior Cultivator Chinese hymn theme
    function playHymnChoirPad(time, freqs, durSec, peakGain = 0.095, cutoffHz = 760) {
        if (!audioCtx || !musicEnabled || document.hidden) return
        const lp = audioCtx.createBiquadFilter()
        lp.type = "lowpass"
        lp.frequency.setValueAtTime(cutoffHz * 0.78, time)
        lp.frequency.linearRampToValueAtTime(cutoffHz * 1.08, time + durSec * 0.45)
        lp.frequency.linearRampToValueAtTime(cutoffHz * 0.80, time + durSec)
        lp.Q.value = 0.7

        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(peakGain, time + Math.min(1.0, durSec * 0.28))
        g.gain.setValueAtTime(peakGain * 0.88, time + durSec * 0.72)
        g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.45)

        lp.connect(g)
        connectVoice(g, 0, 0.90)
        freqs.forEach((f, i) => {
            const osc = audioCtx.createOscillator()
            osc.type = i === 0 ? "sine" : "triangle"
            osc.frequency.value = f
            osc.detune.value = (i % 2 === 0 ? -3.2 : 3.2)
            const vg = audioCtx.createGain()
            vg.gain.value = 1 / Math.max(2, freqs.length)
            osc.connect(vg); vg.connect(lp)
            osc.start(time); osc.stop(time + durSec + 0.55)
        })
    }

    // ---- Hardware-clock bar scheduler (zero setTimeout note jitter!) ----
    function scheduleAmbientBar(startTime) {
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

        const beatSec = 60 / song.bpm
        const barSec = song.beats * beatSec
        const bIdx = barIndex % song.chords.length

        if (barIndex === 0) {
            nowPlayingText = formatNowPlaying(parsed, activeThemeKey, varIdx)
            updateMusicUI()
            applyMixProfile(song.filterHz, song.dry, song.wet, startTime)
            setAmbience(song.ambience || null)
        }

        if (song.chords[bIdx]) {
            playWarmPad(startTime, song.chords[bIdx], barSec * 1.06, song.padLevel || 0.075, song.padCutoff || 600)
        }
        if (song.bowlBars && song.bowlBars[bIdx]) {
            playSingingBowl(startTime, song.bowlBars[bIdx], barSec * 1.4, 0.095)
        }
        if (song.thunderBars && song.thunderBars.includes(bIdx)) {
            playThunder(startTime, 3.2, 0.12)
        }
        if (song.bass && song.bass[bIdx]) {
            song.bass[bIdx].forEach(([b, f, d, g]) => playSubBass(startTime + b * beatSec, f, d * beatSec, 0.14 * g))
        }
        if (song.piano && song.piano[bIdx]) {
            song.piano[bIdx].forEach(([b, f, d, g], i) => {
                playPiano(startTime + b * beatSec, f, Math.max(1.2, d * beatSec * 1.15), 0.16 * g, i % 2 === 0 ? -0.18 : 0.18)
            })
        }
        if (song.musicBox && song.musicBox[bIdx]) {
            song.musicBox[bIdx].forEach(([b, f, d, g], i) => {
                playMusicBox(startTime + b * beatSec, f, Math.max(1.2, d * beatSec * 1.2), 0.11 * g, -0.3 + (i % 3) * 0.3)
            })
        }
        if (song.koto && song.koto[bIdx]) {
            song.koto[bIdx].forEach(([b, f, d, g], i) => {
                playKoto(startTime + b * beatSec, f, Math.max(1.0, d * beatSec * 1.15), 0.14 * g, i % 2 === 0 ? -0.26 : 0.26)
            })
        }
        if (song.crystal && song.crystal[bIdx]) {
            song.crystal[bIdx].forEach(([b, f, d, g], i) => {
                playCrystal(startTime + b * beatSec, f, Math.max(1.4, d * beatSec * 1.2), 0.085 * g, i % 2 === 0 ? -0.32 : 0.32)
            })
        }
        if (song.flute && song.flute[bIdx]) {
            song.flute[bIdx].forEach(([b, f, d, g]) => {
                playFlute(startTime + b * beatSec, f, Math.max(1.2, d * beatSec * 1.08), 0.095 * g, 0.14, false)
            })
        }
        if (song.softString && song.softString[bIdx]) {
            song.softString[bIdx].forEach(([b, f, d, g]) => {
                playSoftString(startTime + b * beatSec, f, Math.max(1.4, d * beatSec * 1.06), 0.09 * g, -0.14)
            })
        }

        barIndex += 1
        if (!isLockedVariation && barIndex >= song.chords.length * 2) {
            barIndex = 0
            activeVariationIdx = (activeVariationIdx + 1) % theme.variations.length
        } else if (isLockedVariation && barIndex >= song.chords.length) {
            barIndex = 0
        }
        return barSec
    }

    function scheduleBattleBar(startTime) {
        const beatSec = 60 / 122
        const barSec = beatSec * 4
        const section = battleBarIndex % 8
        const isSurge = section >= 4
        battleBarIndex += 1

        if (section === 0) {
            applyMixProfile(4600, 0.68, 0.26, startTime)
            setAmbience(null)
            playGong(startTime, NOTE.D2, 0.095, 4.4)
        }
        const chords = [
            [NOTE.D2, NOTE.A2, NOTE.F3], [NOTE.As2, NOTE.F3, NOTE.D3],
            [NOTE.C2, NOTE.G2, NOTE.E3], [NOTE.A2, NOTE.E3, NOTE.Cs3],
            [NOTE.D2, NOTE.A2, NOTE.F3], [NOTE.G2, NOTE.D3, NOTE.As3],
            [NOTE.C2, NOTE.G2, NOTE.E3], [NOTE.A2, NOTE.E3, NOTE.Cs3],
        ]
        playWarmPad(startTime, chords[section], barSec * 1.02, isSurge ? 0.072 : 0.056, isSurge ? 720 : 520)

        const roots = [NOTE.D2, NOTE.As2, NOTE.C2, NOTE.A2, NOTE.D2, NOTE.G2, NOTE.C2, NOTE.A2]
        for (let i = 0; i < 8; i++) {
            playBattleBass(startTime + i * beatSec * 0.5, i % 4 === 2 ? roots[section] * 2 : roots[section], beatSec * 0.42, isSurge ? 0.11 : 0.085)
        }
        const drumBeats = isSurge ? [0, 0.75, 1.5, 2, 2.5, 3, 3.5] : [0, 1.5, 2, 3, 3.5]
        drumBeats.forEach(b => playTaiko(startTime + b * beatSec, b % 2 === 0 ? 118 : 152, b % 2 === 0 ? 44 : 68, b % 2 === 0 ? 0.22 : 0.14, 0.3, b % 2 === 0 ? -0.1 : 0.1))

        const osts = [
            [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.F4, NOTE.D4, NOTE.G4, NOTE.F4, NOTE.E4],
            [NOTE.As3, NOTE.D4, NOTE.F4, NOTE.D4, NOTE.As3, NOTE.G4, NOTE.F4, NOTE.D4],
            [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.E4, NOTE.C4, NOTE.As4, NOTE.G4, NOTE.E4],
            [NOTE.A3, NOTE.Cs4, NOTE.E4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.Cs4],
        ]
        osts[section % 4].forEach((f, i) => playKoto(startTime + i * beatSec * 0.5, f, 0.48, isSurge ? 0.095 : 0.08, i % 2 === 0 ? -0.28 : 0.28, 5.4))

        const leads = [
            [n(0, NOTE.D5, 1.3), n(1.5, NOTE.F5, 1.0), n(2.5, NOTE.E5, 1.5)],
            [n(0, NOTE.G5, 1.4), n(1.5, NOTE.F5, 1.0), n(2.5, NOTE.D5, 1.5)],
            [n(0, NOTE.A5, 1.2), n(1.25, NOTE.G5, 0.8), n(2, NOTE.F5, 1.0), n(3, NOTE.E5, 1.0)],
            [n(0, NOTE.Cs5, 1.1), n(1.25, NOTE.E5, 1.1), n(2.5, NOTE.A5, 1.5)],
            [n(0, NOTE.D5, 1.0), n(1, NOTE.A5, 1.4), n(2.5, NOTE.G5, 0.8), n(3.25, NOTE.F5, 0.85)],
            [n(0, NOTE.As5, 1.4), n(1.5, NOTE.A5, 0.9), n(2.5, NOTE.G5, 1.4)],
            [n(0, NOTE.C6, 1.2), n(1.5, NOTE.As5, 0.9), n(2.5, NOTE.G5, 1.4)],
            [n(0, NOTE.E5, 1.0), n(1, NOTE.G5, 1.0), n(2, NOTE.A5, 2.0)],
        ]
        leads[section].forEach(([b, f, d]) => {
            playFlute(startTime + b * beatSec, f, d * beatSec * 1.08, isSurge ? 0.09 : 0.075, 0.12, true)
        })
        return barSec
    }

    function scheduleEventBar(startTime, mode) {
        const song = EVENT_THEMES[mode]
        if (!song) return scheduleAmbientBar(startTime)

        const beatSec = 60 / song.bpm
        const barSec = song.beats * beatSec
        const bIdx = eventBarIndex % song.chords.length

        if (eventBarIndex === 0) {
            nowPlayingText = song.nowPlaying
            updateMusicUI()
            applyMixProfile(song.filterHz, song.dry, song.wet, startTime)
            setAmbience(song.ambience || null)
        }

        if (song.chords[bIdx]) {
            if (mode === "senior") {
                playHymnChoirPad(startTime, song.chords[bIdx], barSec * 1.08, song.padLevel || 0.095, song.padCutoff || 760)
            } else {
                playWarmPad(startTime, song.chords[bIdx], barSec * 1.05, song.padLevel || 0.075, song.padCutoff || 540)
            }
        }
        if (song.gongBars && song.gongBars[bIdx]) {
            playGong(startTime, song.gongBars[bIdx], 0.145, barSec * 1.45)
        }
        if (song.bowlBars && song.bowlBars[bIdx]) {
            playSingingBowl(startTime, song.bowlBars[bIdx], barSec * 1.4, 0.095)
        }
        if (song.thunderBars && song.thunderBars.includes(bIdx)) {
            playThunder(startTime, 3.0, 0.10)
        }
        if (song.soulGrowls && song.soulGrowls[bIdx]) {
            song.soulGrowls[bIdx].forEach(([b, f, d, g, pan]) => {
                playSoulGrowl(startTime + b * beatSec, f, d, g, pan)
            })
        }
        if (song.bass && song.bass[bIdx]) {
            song.bass[bIdx].forEach(([b, f, d, g]) => playSubBass(startTime + b * beatSec, f, d * beatSec, 0.14 * g))
        }
        if (song.koto && song.koto[bIdx]) {
            song.koto[bIdx].forEach(([b, f, d, g], i) => {
                playKoto(startTime + b * beatSec, f, Math.max(0.55, d * beatSec * 1.1), 0.14 * g, i % 2 === 0 ? -0.26 : 0.26, mode === "trickster" ? 5.6 : 4.2)
            })
        }
        if (song.musicBox && song.musicBox[bIdx]) {
            song.musicBox[bIdx].forEach(([b, f, d, g], i) => {
                playMusicBox(startTime + b * beatSec, f, Math.max(0.65, d * beatSec * 1.15), 0.11 * g, -0.3 + (i % 3) * 0.3)
            })
        }
        if (song.crystal && song.crystal[bIdx]) {
            song.crystal[bIdx].forEach(([b, f, d, g], i) => {
                playCrystal(startTime + b * beatSec, f, Math.max(1.4, d * beatSec * 1.2), 0.08 * g, i % 2 === 0 ? -0.32 : 0.32)
            })
        }
        if (song.flute && song.flute[bIdx]) {
            song.flute[bIdx].forEach(([b, f, d, g]) => {
                playFlute(startTime + b * beatSec, f, Math.max(1.2, d * beatSec * 1.08), 0.105 * g, 0.12, false)
            })
        }
        if (song.mockingFlute && song.mockingFlute[bIdx]) {
            song.mockingFlute[bIdx].forEach(([b, f, d, g, pan, bend]) => {
                playMockingFlute(startTime + b * beatSec, f, Math.max(0.38, d * beatSec), g, pan, bend)
            })
        }
        if (song.softString && song.softString[bIdx]) {
            song.softString[bIdx].forEach(([b, f, d, g]) => {
                playSoftString(startTime + b * beatSec, f, Math.max(1.4, d * beatSec * 1.06), 0.09 * g, -0.14)
            })
        }

        eventBarIndex += 1
        return barSec
    }

    function schedulerTick() {
        if (!musicEnabled || !isStarted || document.hidden || !audioCtx || audioCtx.state !== "running") return
        const now = audioCtx.currentTime
        if (nextBarTime < now - 0.08) {
            nextBarTime = now + 0.14
        }
        let scheduled = 0
        while (nextBarTime < now + SCHEDULE_AHEAD_SEC && scheduled < 2) {
            let dur
            if (currentMode === "battle") {
                dur = scheduleBattleBar(nextBarTime)
            } else if (EVENT_MODES.has(currentMode)) {
                dur = scheduleEventBar(nextBarTime, currentMode)
            } else {
                dur = scheduleAmbientBar(nextBarTime)
            }
            nextBarTime += Math.max(1.0, dur)
            scheduled += 1
        }
    }

    function stopSchedulerLoop() {
        if (schedulerTimer) {
            clearInterval(schedulerTimer)
            schedulerTimer = null
        }
    }

    function applyMasterGain(target, fadeSec = 0.5) {
        if (!audioCtx || !masterGain) return
        const now = audioCtx.currentTime
        try {
            masterGain.gain.cancelScheduledValues(now)
            masterGain.gain.setValueAtTime(masterGain.gain.value, now)
        } catch (e) {}
        masterGain.gain.setTargetAtTime(Math.max(0, target), now, Math.max(0.06, fadeSec * 0.35))
    }

    function startScheduler() {
        stopSchedulerLoop()
        if (!audioCtx) return
        // Cleanly fade out any previously scheduled bar before starting the new mode/track
        rotateTrackBus(0.16)
        const parsed = parseTrackSelection(selectedTrack)
        if (EVENT_MODES.has(currentMode)) {
            eventBarIndex = 0
            nowPlayingText = EVENT_THEMES[currentMode]?.nowPlaying || "Special Encounter"
        } else if (currentMode === "battle" || parsed.type === "battle") {
            battleBarIndex = 0
            nowPlayingText = currentMode === "battle" && parsed.type !== "battle"
                ? "Patriarch Duel (Boss Battle)"
                : "Patriarch Duel (Manual)"
            currentMode = "battle"
        } else {
            activeThemeKey = parsed.themeKey || detectRebirthThemeKey()
            barIndex = 0
            if (parsed.type === "variation") activeVariationIdx = parsed.variationIndex
            nowPlayingText = formatNowPlaying(parsed, activeThemeKey, activeVariationIdx)
        }
        updateMusicUI()
        nextBarTime = audioCtx.currentTime + 0.14
        schedulerTick()
        schedulerTimer = setInterval(schedulerTick, LOOKAHEAD_MS)
    }

    function startMusicPlayback() {
        if (!musicEnabled || document.hidden) return
        if (!ensureAudioGraph()) return
        const boot = () => {
            if (!musicEnabled || document.hidden) return
            isStarted = true
            applyMasterGain(musicVolume * 1.0, 0.7)
            startScheduler()
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume().then(boot).catch(() => {})
        } else {
            boot()
        }
    }

    function unlockAmbientMusic() {
        if (!musicEnabled || document.hidden) return
        if (!ensureAudioGraph()) return
        if (audioCtx.state === "running" && isStarted) return
        audioCtx.resume().then(() => {
            if (audioCtx && audioCtx.state === "running" && musicEnabled && !document.hidden && !isStarted) {
                isStarted = true
                applyMasterGain(musicVolume * 1.0, 0.7)
                startScheduler()
            }
        }).catch(() => {})
    }

    function pauseMusicPlayback(fadeSec = 0.4) {
        stopSchedulerLoop()
        setAmbience(null)
        if (masterGain && audioCtx) applyMasterGain(0, fadeSec)
        isStarted = false
    }

    function setAmbientMusicMode(mode) {
        let nextMode
        if (EVENT_MODES.has(mode)) {
            nextMode = mode
        } else if (mode === "battle") {
            nextMode = "battle"
        } else {
            nextMode = selectedTrack === "battle" ? "battle" : "ambient"
        }
        if (nextMode === currentMode && isStarted) return
        currentMode = nextMode
        if (!musicEnabled || document.hidden) return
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
        if (musicEnabled && !document.hidden) {
            startMusicPlayback()
        }
        if (typeof showToast === "function") {
            let label = "Soundtrack set to Auto (By Rebirth Status)."
            if (parsed.type === "battle") label = "Now playing Patriarch Duel theme."
            else if (parsed.type === "variation") {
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
            startMusicPlayback()
            if (typeof showToast === "function") showToast("Ambient music enabled.")
        } else {
            pauseMusicPlayback(0.35)
            if (typeof showToast === "function") showToast("Ambient music turned off.")
        }
    }

    function toggleSfx() {
        sfxEnabled = !sfxEnabled
        saveMusicSettings()
        updateMusicUI()
        if (audioCtx && sfxGain) {
            sfxGain.gain.setTargetAtTime((sfxEnabled && musicVolume > 0.005) ? musicVolume : 0, audioCtx.currentTime, 0.02)
        }
        if (sfxEnabled) {
            playUiSfx("resume")
            if (typeof showToast === "function") showToast("Sound effects enabled.")
        } else {
            if (typeof showToast === "function") showToast("Sound effects turned off.")
        }
    }

    function setAmbientMusicVolume(rawPercent) {
        const pct = Math.max(0, Math.min(100, Number(rawPercent) || 0))
        musicVolume = clamp01(pct / 100)
        saveMusicSettings()
        updateMusicUI()
        if (audioCtx) {
            const now = audioCtx.currentTime
            if (sfxGain) sfxGain.gain.setTargetAtTime((sfxEnabled && musicVolume > 0.005) ? musicVolume : 0, now, 0.04)
            if (musicEnabled && isStarted && masterGain) {
                applyMasterGain(musicVolume * 1.0, 0.12)
            }
        }
    }

    // ---- Distinct Encounter SFX Helpers ----
    function sfxTone(time, freqStart, freqEnd, dur, gainPeak, type = "sine", pan = 0, wetScale = 0.45) {
        if (!audioCtx) return
        const osc = audioCtx.createOscillator()
        osc.type = type
        osc.frequency.setValueAtTime(Math.max(24, freqStart), time)
        if (freqEnd && freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), time + dur)
        }
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(gainPeak, time + Math.min(0.022, dur * 0.25))
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
        osc.connect(g)
        connectSfxVoice(g, pan, wetScale)
        osc.start(time)
        osc.stop(time + dur + 0.06)
    }

    function sfxNoiseBurst(time, filterType, freqStart, freqEnd, Q, dur, gainPeak, pan = 0, wetScale = 0.45, useWhiteNoise = false) {
        const chosenBuffer = useWhiteNoise && whiteNoiseBuffer ? whiteNoiseBuffer : noiseBuffer
        if (!audioCtx || !chosenBuffer) return
        const src = audioCtx.createBufferSource()
        src.buffer = chosenBuffer
        src.loop = true
        const bp = audioCtx.createBiquadFilter()
        bp.type = filterType
        bp.Q.value = Q
        bp.frequency.setValueAtTime(freqStart, time)
        if (freqEnd && freqEnd !== freqStart) {
            bp.frequency.exponentialRampToValueAtTime(freqEnd, time + dur)
        }
        const g = audioCtx.createGain()
        g.gain.setValueAtTime(0.0001, time)
        g.gain.linearRampToValueAtTime(gainPeak, time + Math.min(0.03, dur * 0.25))
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
        src.connect(bp); bp.connect(g)
        connectSfxVoice(g, pan, wetScale)
        src.start(time)
        src.stop(time + dur + 0.06)
    }

    function dispatchEncounterSfx(type, opts = {}) {
        const isScrollUiSfx = type === "scroll-open" || type === "scroll-close"
        if (!audioCtx || document.hidden || !sfxEnabled || musicVolume <= 0.005) return
        if (!isScrollUiSfx && !musicEnabled) return
        const t = audioCtx.currentTime + 0.012

        switch (type) {
            // ---- Dark Merchant SFX ----
            case "merchant-enter":
                sfxNoiseBurst(t, "bandpass", 640, 220, 2.2, 0.55, 0.12, 0, 0.65)
                playSoulGrowl(t + 0.05, 68, 1.4, 0.15, -0.15, true)
                sfxTone(t + 0.16, NOTE.D5, NOTE.Cs5, 0.9, 0.08, "sine", 0.18, 0.8)
                break
            case "merchant-pouch-open": {
                const idx = Number(opts.index) || 0
                const notes = [NOTE.D5, NOTE.F5, NOTE.Gs5, NOTE.A5]
                const baseNote = notes[idx % notes.length]
                sfxNoiseBurst(t, "bandpass", 1500, 700, 1.6, 0.18, 0.08, -0.15, 0.35)
                sfxTone(t + 0.03, baseNote * 0.75, baseNote, 0.22, 0.09, "triangle", 0.12, 0.55)
                sfxTone(t + 0.10, baseNote, baseNote, 0.48, 0.075, "sine", 0.18, 0.72)
                break
            }
            case "merchant-pouch-close":
                sfxNoiseBurst(t, "bandpass", 720, 260, 1.4, 0.16, 0.07, 0, 0.3)
                sfxTone(t, NOTE.G3, NOTE.D3, 0.18, 0.09, "triangle", 0, 0.3)
                break
            case "merchant-buy":
                sfxTone(t, NOTE.A5, NOTE.A5, 0.36, 0.11, "sine", -0.15, 0.6)
                sfxTone(t + 0.08, NOTE.E6, NOTE.E6, 0.52, 0.12, "sine", 0.15, 0.72)
                sfxTone(t + 0.04, 110, 56, 0.22, 0.16, "triangle", 0, 0.25)
                break
            case "merchant-surcharge-warn":
                sfxTone(t, NOTE.Gs4, NOTE.G4, 0.32, 0.11, "sawtooth", -0.12, 0.45)
                sfxTone(t + 0.06, NOTE.D5, NOTE.D5, 0.45, 0.10, "triangle", 0.14, 0.6)
                sfxTone(t, 136, 92, 0.24, 0.15, "sine", 0, 0.3)
                break
            case "merchant-decline": {
                const count = Math.max(1, Math.min(7, Number(opts.declineCount) || 1))
                if (count >= 7 || opts.triggersDuel) {
                    // Ledger slam + roaring collector soul chorus
                    sfxTone(t, 145, 40, 0.48, 0.26, "sine", 0, 0.4)
                    playSoulGrowl(t, 54, 1.85, 0.18, -0.25, true)
                    playSoulGrowl(t + 0.12, 74, 1.75, 0.16, 0.25, true)
                    sfxTone(t + 0.05, NOTE.D5, NOTE.Gs4, 0.75, 0.10, "sawtooth", 0, 0.75)
                } else if (count >= 5) {
                    // Crimson eyes intense snarl + tense tritone chime
                    playSoulGrowl(t, 60, 1.45, 0.165, -0.2, true)
                    sfxTone(t + 0.04, 128, 52, 0.34, 0.19, "sine", 0, 0.35)
                    sfxTone(t + 0.14, NOTE.Gs5, NOTE.D5, 0.55, 0.085, "sine", 0.2, 0.7)
                } else if (count >= 3) {
                    // Displeased double growl + dissonant whisper
                    playSoulGrowl(t, 68, 1.25, 0.145, 0.18, true)
                    sfxTone(t + 0.1, NOTE.F4, NOTE.Ds4, 0.42, 0.08, "triangle", -0.15, 0.65)
                } else {
                    // First/second cold glance growl
                    playSoulGrowl(t, 76, 1.05, 0.125, -0.12, true)
                    sfxNoiseBurst(t + 0.06, "bandpass", 520, 260, 2.5, 0.48, 0.075, 0.1, 0.6)
                }
                break
            }
            case "merchant-win":
                [NOTE.D5, NOTE.F5, NOTE.A5, NOTE.D6].forEach((f, idx) => {
                    sfxTone(t + idx * 0.09, f, f, 0.55, 0.11, idx % 2 === 0 ? "triangle" : "sine", -0.2 + idx * 0.13, 0.75)
                })
                sfxTone(t, NOTE.D3, NOTE.D3, 0.9, 0.13, "sine", 0, 0.45)
                break
            case "merchant-fail":
                sfxTone(t, 128, 42, 0.5, 0.24, "sine", 0, 0.45)
                playSoulGrowl(t + 0.04, 62, 1.8, 0.17, 0, true)
                sfxTone(t + 0.18, NOTE.D4, NOTE.Gs3, 0.85, 0.10, "triangle", 0, 0.7)
                break

            // ---- Trickster Cultivator SFX ----
            case "trickster-enter":
                playMockingFlute(t, NOTE.E5, 0.34, 0.11, 0.16, "up", true)
                sfxTone(t + 0.22, NOTE.B5, NOTE.B5, 0.38, 0.08, "sine", -0.16, 0.65)
                break
            case "trickster-riddle":
                sfxNoiseBurst(t, "bandpass", 1800, 900, 2.0, 0.16, 0.07, -0.12, 0.35)
                ;[NOTE.E5, NOTE.G5, NOTE.As5].forEach((f, idx) => {
                    sfxTone(t + 0.06 + idx * 0.08, f, f, 0.32, 0.085, "triangle", -0.15 + idx * 0.15, 0.55)
                })
                break
            case "trickster-decline":
                // Fan snap + sarcastic fluttering mocking chuckle
                sfxNoiseBurst(t, "bandpass", 2200, 1100, 1.8, 0.11, 0.10, 0.1, 0.35)
                playMockingFlute(t + 0.04, NOTE.E5, 0.42, 0.11, -0.14, "trill", true)
                sfxTone(t + 0.24, NOTE.D5, NOTE.As4, 0.14, 0.095, "triangle", 0.15, 0.4)
                sfxTone(t + 0.37, NOTE.B4, NOTE.G4, 0.28, 0.095, "triangle", -0.12, 0.5)
                break
            case "trickster-right":
                [NOTE.E5, NOTE.G5, NOTE.B5, NOTE.E6].forEach((f, idx) => {
                    sfxTone(t + idx * 0.07, f, f, 0.42, 0.105, "sine", -0.22 + idx * 0.15, 0.68)
                })
                break
            case "trickster-wrong":
            case "trickster-fail":
                // Cheeky mocking downward slide + teasing 3-note "ha-ha-ha" laugh
                playMockingFlute(t, NOTE.G5, 0.32, 0.12, 0.12, "down", true)
                sfxTone(t + 0.18, NOTE.E5, NOTE.C5, 0.11, 0.10, "triangle", -0.14, 0.35)
                sfxTone(t + 0.30, NOTE.Ds5, NOTE.B4, 0.11, 0.10, "triangle", 0.14, 0.35)
                sfxTone(t + 0.42, NOTE.D5, NOTE.As4, 0.28, 0.11, "triangle", 0, 0.45)
                sfxTone(t + 0.16, 110, 58, 0.28, 0.14, "sine", 0, 0.25)
                break
            case "trickster-hand-pick":
                sfxTone(t, NOTE.B4, NOTE.Fs5, 0.28, 0.095, "sine", -0.15, 0.72)
                sfxTone(t + 0.11, NOTE.B5, NOTE.E6, 0.42, 0.09, "sine", 0.15, 0.8)
                break
            case "trickster-win":
                ;[NOTE.E5, NOTE.G5, NOTE.B5, NOTE.D6, NOTE.E6].forEach((f, idx) => {
                    sfxTone(t + idx * 0.075, f, f, 0.50, 0.10, idx === 4 ? "triangle" : "sine", -0.24 + idx * 0.12, 0.72)
                })
                break

            // ---- Senior Cultivator SFX ----
            case "senior-enter":
                sfxNoiseBurst(t, "bandpass", 520, 320, 1.1, 0.65, 0.08, 0, 0.6)
                sfxTone(t, NOTE.D2, NOTE.D2, 1.4, 0.15, "triangle", 0, 0.85)
                sfxTone(t + 0.18, NOTE.A4, NOTE.A4, 0.55, 0.075, "sine", 0.16, 0.75)
                break
            case "senior-decline-1":
                // First refusal: sharp angry sword-scabbard rattle & stern warning chord
                sfxTone(t, 138, 62, 0.24, 0.19, "sine", -0.12, 0.3)
                sfxTone(t + 0.04, NOTE.A4, NOTE.Gs4, 0.45, 0.10, "sawtooth", 0.14, 0.55)
                sfxTone(t + 0.06, NOTE.As4, NOTE.A4, 0.42, 0.09, "triangle", -0.16, 0.55)
                break
            case "senior-decline-2":
                // Second refusal (let go): disappointed heavy sigh + somber muted temple bowl
                sfxTone(t, NOTE.A4, NOTE.D4, 0.68, 0.10, "sine", 0.12, 0.72)
                sfxNoiseBurst(t + 0.05, "bandpass", 620, 260, 2.2, 0.62, 0.075, 0, 0.65)
                sfxTone(t + 0.16, NOTE.D3, NOTE.D3, 1.1, 0.11, "sine", -0.15, 0.85)
                break
            case "senior-accept":
                // Jian sword unsheathe ring + deep taiko drum
                sfxNoiseBurst(t, "bandpass", 1400, 3600, 3.2, 0.32, 0.095, 0.12, 0.65)
                sfxTone(t + 0.03, NOTE.D6, NOTE.D6, 0.65, 0.085, "sine", 0.15, 0.78)
                sfxTone(t, 128, 46, 0.34, 0.22, "sine", 0, 0.35)
                break
            case "senior-win":
                ;[NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.D5].forEach((f, idx) => {
                    sfxTone(t + idx * 0.09, f, f, 0.65, 0.11, "triangle", -0.2 + idx * 0.14, 0.78)
                })
                sfxTone(t + 0.12, NOTE.D2, NOTE.D2, 1.35, 0.14, "sine", 0, 0.85)
                break
            case "senior-fail":
                // Shattered pride crack + sorrowful descending cadence
                sfxNoiseBurst(t, "highpass", 1800, 620, 1.0, 0.22, 0.12, 0, 0.5)
                sfxTone(t, 118, 44, 0.42, 0.21, "sine", 0, 0.4)
                sfxTone(t + 0.14, NOTE.A4, NOTE.D4, 0.82, 0.10, "triangle", -0.1, 0.75)
                break
            case "senior-penalty":
                sfxTone(t, 108, 38, 0.40, 0.23, "sine", 0, 0.4)
                sfxTone(t + 0.08, NOTE.A2, NOTE.D2, 0.95, 0.13, "triangle", 0, 0.7)
                break

            // ---- Chronicle Scroll Open / Close SFX ----
            case "scroll-open":
                // Crisp wooden roller unlatch + full-spectrum parchment unfurl + gentle jade chime
                sfxTone(t, 285, 132, 0.08, 0.36, "triangle", -0.08, 0.25)
                sfxTone(t, 640, 340, 0.055, 0.22, "sine", 0.06, 0.3)
                sfxNoiseBurst(t + 0.02, "bandpass", 750, 2400, 1.1, 0.42, 0.42, -0.14, 0.35, true)
                sfxNoiseBurst(t + 0.09, "bandpass", 2600, 1350, 1.3, 0.28, 0.26, 0.14, 0.3, true)
                sfxTone(t + 0.22, NOTE.D5, NOTE.D5, 0.46, 0.18, "sine", 0.1, 0.65)
                sfxTone(t + 0.31, NOTE.A5, NOTE.A5, 0.44, 0.14, "sine", 0.18, 0.7)
                break
            case "scroll-close":
                // Crisp inward parchment roll-up + solid wooden roller clasp thud
                sfxNoiseBurst(t, "bandpass", 2300, 620, 1.15, 0.26, 0.42, 0.12, 0.28, true)
                sfxNoiseBurst(t + 0.04, "bandpass", 1600, 480, 1.4, 0.17, 0.24, -0.1, 0.25, true)
                sfxTone(t + 0.14, 230, 88, 0.11, 0.42, "triangle", 0, 0.25)
                sfxTone(t + 0.145, 520, 240, 0.075, 0.24, "sine", 0, 0.3)
                break
        }
    }

    function playEncounterSfx(type, opts = {}) {
        const isScrollUiSfx = type === "scroll-open" || type === "scroll-close"
        if (document.hidden || !sfxEnabled || musicVolume <= 0.005) return
        if (!isScrollUiSfx && !musicEnabled) return
        if (!ensureAudioGraph()) return
        if (sfxGain) {
            sfxGain.gain.setTargetAtTime((sfxEnabled && musicVolume > 0.005) ? musicVolume : 0, audioCtx.currentTime, 0.02)
        }
        if (musicEnabled && masterGain && masterGain.gain.value < musicVolume * 0.5) {
            applyMasterGain(musicVolume * 1.0, 0.15)
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume().then(() => dispatchEncounterSfx(type, opts)).catch(() => {})
        } else {
            dispatchEncounterSfx(type, opts)
        }
    }

    function initAmbientMusic() {
        loadMusicSettings()
        // Attempt immediate start in case browser permits autoplay
        if (musicEnabled && !document.hidden) {
            startMusicPlayback()
        }
        // Keep persistent gesture listeners active until AudioContext actually reaches "running"
        if (!unlockBound) {
            unlockBound = true
            const events = ["pointerdown", "touchstart", "click", "keydown"]
            const onGesture = () => {
                if (!musicEnabled || document.hidden) return
                unlockAmbientMusic()
                if (audioCtx && audioCtx.state === "running" && isStarted) {
                    events.forEach(evt => document.removeEventListener(evt, onGesture, true))
                }
            }
            events.forEach(evt => document.addEventListener(evt, onGesture, { capture: true, passive: true }))
        }
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) pauseMusicPlayback(0.3)
            else if (musicEnabled) startMusicPlayback()
        })
    }

    let lastUiSfxAt = 0
    let lastSpecificUiSfxAt = 0

    function dispatchUiSfx(type) {
        if (!audioCtx || document.hidden || !sfxEnabled || musicVolume <= 0.005) return
        const t = audioCtx.currentTime + 0.006

        switch (type) {
            case "inventory-open":
                // Satchel silk rustle + jade clasp click + warm rising bell pair
                sfxNoiseBurst(t, "bandpass", 1100, 2200, 1.3, 0.14, 0.18, -0.1, 0.25, true)
                sfxTone(t + 0.015, 520, 310, 0.06, 0.2, "triangle", -0.06, 0.2)
                sfxTone(t + 0.06, NOTE.D5, NOTE.D5, 0.26, 0.14, "sine", 0.08, 0.52)
                sfxTone(t + 0.11, NOTE.A5, NOTE.A5, 0.32, 0.12, "sine", 0.14, 0.62)
                break
            case "tab":
                // Crisp bamboo block tap + airy brush
                sfxTone(t, 410, 265, 0.055, 0.22, "triangle", 0, 0.18)
                sfxNoiseBurst(t, "bandpass", 1800, 1000, 2.0, 0.06, 0.1, 0.06, 0.15, true)
                break
            case "subtab":
                // Lighter jade tick
                sfxTone(t, 640, 480, 0.045, 0.15, "sine", 0.05, 0.22)
                break
            case "buy":
                // Bright spirit stone chime cascade + coin snap
                sfxTone(t, 920, 720, 0.045, 0.16, "triangle", -0.12, 0.25)
                sfxTone(t + 0.025, NOTE.A5, NOTE.A5, 0.22, 0.18, "sine", -0.1, 0.5)
                sfxTone(t + 0.075, NOTE.Cs6 || 1108.73, NOTE.Cs6 || 1108.73, 0.28, 0.16, "sine", 0.06, 0.55)
                sfxTone(t + 0.125, NOTE.E6, NOTE.E6, 0.42, 0.16, "sine", 0.15, 0.68)
                break
            case "sell":
                // Falling pouch clink + soft low confirmation pluck
                sfxTone(t, NOTE.E6, NOTE.E6, 0.14, 0.14, "sine", 0.12, 0.45)
                sfxTone(t + 0.055, NOTE.B5, NOTE.B5, 0.18, 0.15, "sine", -0.05, 0.42)
                sfxTone(t + 0.11, NOTE.G4, NOTE.D4, 0.22, 0.2, "triangle", 0, 0.35)
                break
            case "equip":
                // Firm metallic clasp lock + rising jade glint
                sfxNoiseBurst(t, "highpass", 2200, 1400, 1.5, 0.05, 0.14, -0.08, 0.18, true)
                sfxTone(t, 330, 520, 0.075, 0.22, "triangle", -0.06, 0.22)
                sfxTone(t + 0.045, NOTE.G5, NOTE.G5, 0.28, 0.15, "sine", 0.1, 0.58)
                break
            case "unequip":
                // Soft unlatch release + gentle descending tone
                sfxNoiseBurst(t, "bandpass", 1400, 720, 1.6, 0.06, 0.12, 0.05, 0.15, true)
                sfxTone(t, NOTE.F5, NOTE.C5, 0.14, 0.18, "triangle", 0, 0.32)
                break
            case "ascension-open":
                // Deep bronze singing bowl + shimmering celestial fifth
                sfxTone(t, NOTE.D3, NOTE.D3, 0.95, 0.22, "sine", 0, 0.65)
                sfxTone(t + 0.03, NOTE.A3, NOTE.A3, 0.85, 0.13, "triangle", -0.1, 0.58)
                sfxTone(t + 0.09, NOTE.D5, NOTE.D5, 0.72, 0.13, "sine", 0.12, 0.72)
                sfxTone(t + 0.17, NOTE.A5, NOTE.A5, 0.78, 0.12, "sine", 0.2, 0.78)
                break
            case "pause":
                // Soft muted stop block + gentle falling sigh
                sfxTone(t, 390, 220, 0.14, 0.2, "triangle", 0, 0.28)
                sfxTone(t + 0.04, 290, 195, 0.18, 0.12, "sine", 0, 0.35)
                break
            case "resume":
                // Crisp awakening snap + bright rising double note
                sfxTone(t, 280, 440, 0.08, 0.18, "triangle", -0.06, 0.25)
                sfxTone(t + 0.05, NOTE.D5, NOTE.D5, 0.2, 0.15, "sine", 0.08, 0.48)
                sfxTone(t + 0.105, NOTE.Fs5, NOTE.Fs5, 0.26, 0.14, "sine", 0.14, 0.58)
                break
            case "time-array-on":
                // Quick arcane spin-up arpeggio
                sfxTone(t, NOTE.D5, NOTE.A5, 0.14, 0.13, "sine", -0.12, 0.5)
                sfxTone(t + 0.07, NOTE.A5, NOTE.D6, 0.22, 0.13, "sine", 0.12, 0.65)
                sfxNoiseBurst(t, "bandpass", 900, 3200, 2.2, 0.2, 0.09, 0, 0.45, true)
                break
            case "time-array-off":
                // Soft spin-down settle
                sfxTone(t, NOTE.A5, NOTE.D5, 0.22, 0.13, "sine", 0, 0.45)
                sfxNoiseBurst(t, "bandpass", 2400, 620, 1.8, 0.2, 0.08, 0, 0.3, true)
                break
            case "task-select":
                // Warm guzheng-like pluck
                sfxTone(t, NOTE.A4, NOTE.A4, 0.22, 0.2, "triangle", -0.04, 0.45)
                sfxTone(t, NOTE.E5, NOTE.E5, 0.16, 0.08, "sine", 0.06, 0.35)
                break
            case "upgrade":
                // Resonant refinement chord + bright top bell
                sfxTone(t, NOTE.D4, NOTE.D4, 0.36, 0.18, "triangle", -0.1, 0.48)
                sfxTone(t + 0.045, NOTE.A4, NOTE.A4, 0.36, 0.16, "triangle", 0.05, 0.52)
                sfxTone(t + 0.09, NOTE.D5, NOTE.D5, 0.44, 0.16, "sine", 0.12, 0.62)
                sfxTone(t + 0.145, NOTE.Fs5, NOTE.Fs5, 0.52, 0.14, "sine", 0.18, 0.72)
                break
            case "travel":
                // Wind departure swoosh + wooden carriage double-step
                sfxNoiseBurst(t, "bandpass", 480, 1650, 1.2, 0.34, 0.16, -0.15, 0.45, true)
                sfxTone(t + 0.02, 220, 118, 0.09, 0.24, "triangle", -0.08, 0.2)
                sfxTone(t + 0.14, 195, 102, 0.11, 0.2, "triangle", 0.08, 0.22)
                break
            case "travelArrive":
                // Gentle halt step + calm jade arrival chime
                sfxNoiseBurst(t, "lowpass", 620, 260, 0.9, 0.14, 0.13, 0, 0.24, true)
                sfxTone(t + 0.02, 160, 92, 0.09, 0.16, "triangle", 0, 0.2)
                sfxTone(t + 0.08, NOTE.D5, NOTE.D5, 0.3, 0.11, "sine", -0.08, 0.42)
                sfxTone(t + 0.16, NOTE.A5, NOTE.A5, 0.38, 0.1, "sine", 0.08, 0.48)
                break
            case "details":
                // Gentle paper flick + tiny crystalline ping
                sfxNoiseBurst(t, "bandpass", 1500, 2600, 1.4, 0.08, 0.11, 0, 0.2, true)
                sfxTone(t + 0.02, NOTE.E6, NOTE.E6, 0.18, 0.09, "sine", 0.08, 0.4)
                break
            case "close":
                // Soft silk fold + low muted tap
                sfxNoiseBurst(t, "bandpass", 1700, 720, 1.5, 0.09, 0.1, 0, 0.18, true)
                sfxTone(t + 0.015, 295, 190, 0.075, 0.18, "triangle", 0, 0.2)
                break
            case "error":
                // Damped double wooden knock
                sfxTone(t, 190, 128, 0.075, 0.22, "triangle", 0, 0.15)
                sfxTone(t + 0.09, 165, 108, 0.09, 0.2, "triangle", 0, 0.15)
                break
            case "bsHammer":
                // Crisp metallic hammer-on-anvil clang (sharp click + inharmonic steel ring + iron body)
                sfxNoiseBurst(t, "highpass", 4600, 7800, 1.8, 0.028, 0.2, 0, 0.14, true)
                sfxTone(t, 1046, 1018, 0.28, 0.16, "triangle", 0.02, 0.34)
                sfxTone(t, 1592, 1560, 0.26, 0.12, "sine", -0.02, 0.28)
                sfxTone(t, 2418, 2380, 0.2, 0.095, "sine", 0.03, 0.22)
                sfxTone(t, 3690, 3620, 0.11, 0.065, "sine", -0.03, 0.15)
                sfxTone(t, 215, 118, 0.085, 0.18, "triangle", 0, 0.22)
                break
            case "bsSuccess":
                // Quench steam hiss + bright forged chime chord
                sfxNoiseBurst(t, "bandpass", 1900, 3800, 0.9, 0.24, 0.14, 0, 0.26, true)
                sfxTone(t + 0.05, 1046.5, 1046.5, 0.36, 0.14, "sine", -0.06, 0.34)
                sfxTone(t + 0.11, 1318.5, 1318.5, 0.4, 0.13, "sine", 0.06, 0.36)
                sfxTone(t + 0.18, 1567.98, 1567.98, 0.5, 0.14, "triangle", 0, 0.4)
                break
            case "bsFail":
                // Dull metal fracture crack + low iron thud
                sfxNoiseBurst(t, "bandpass", 1250, 380, 1.8, 0.2, 0.2, 0, 0.26, true)
                sfxTone(t, 280, 92, 0.22, 0.25, "sawtooth", 0, 0.2)
                sfxTone(t + 0.1, 165, 62, 0.28, 0.22, "triangle", 0, 0.22)
                break
            case "broker-box-open":
                // Wooden chest latch click + soft cedar lid lift + brass clasp ring
                sfxTone(t, 360, 510, 0.05, 0.18, "triangle", -0.06, 0.22)
                sfxNoiseBurst(t + 0.015, "bandpass", 620, 1450, 1.4, 0.14, 0.18, 0.04, 0.25, true)
                sfxTone(t + 0.055, NOTE.D5, NOTE.D5, 0.18, 0.11, "sine", 0.08, 0.42)
                sfxTone(t + 0.1, NOTE.A5, NOTE.A5, 0.22, 0.09, "sine", 0.12, 0.48)
                break
            case "broker-box-close":
                // Muffled wooden chest lid thump + iron latch snap
                sfxNoiseBurst(t, "bandpass", 1200, 420, 1.5, 0.11, 0.14, 0, 0.2, true)
                sfxTone(t + 0.02, 240, 118, 0.09, 0.22, "triangle", 0, 0.22)
                break
            case "broker-crate-unseal":
                // Wax seal snap + hollow wooden crate pry knock
                sfxNoiseBurst(t, "highpass", 2400, 950, 1.5, 0.08, 0.22, -0.08, 0.2, true)
                sfxTone(t, 280, 145, 0.085, 0.26, "triangle", -0.08, 0.22)
                sfxNoiseBurst(t + 0.06, "bandpass", 520, 1320, 1.3, 0.15, 0.15, 0.08, 0.3, true)
                break
            case "broker-crate-check":
                // Curious first rummage through straw/cloth + wood rattle
                sfxNoiseBurst(t, "bandpass", 950, 2100, 1.6, 0.13, 0.18, -0.1, 0.26, true)
                sfxTone(t + 0.02, 340, 290, 0.065, 0.16, "triangle", -0.06, 0.24)
                sfxTone(t + 0.07, NOTE.E5, NOTE.Fs5, 0.11, 0.085, "sine", 0.06, 0.36)
                break
            case "broker-crate-check-2":
                // Deeper second inspect shift + soft jade glint tap
                sfxNoiseBurst(t, "bandpass", 1350, 2600, 1.7, 0.12, 0.16, 0.1, 0.26, true)
                sfxTone(t + 0.02, 390, 440, 0.065, 0.15, "triangle", 0.08, 0.24)
                sfxTone(t + 0.075, NOTE.G5, NOTE.A5, 0.12, 0.09, "sine", 0.1, 0.4)
                break
            case "broker-crate-reveal":
                // Clean crate reward reveal chime + light pouch clink
                sfxNoiseBurst(t, "bandpass", 1500, 3200, 1.2, 0.14, 0.12, 0, 0.28, true)
                sfxTone(t + 0.02, NOTE.D5, NOTE.D5, 0.24, 0.15, "sine", -0.08, 0.45)
                sfxTone(t + 0.075, NOTE.A5, NOTE.A5, 0.32, 0.14, "sine", 0.08, 0.55)
                sfxTone(t + 0.13, NOTE.D6, NOTE.D6, 0.38, 0.12, "triangle", 0.14, 0.62)
                break
            case "broker-crate-jackpot":
                // Rich high-tier ecstatic crate pull arpeggio
                sfxNoiseBurst(t, "bandpass", 1800, 4400, 1.1, 0.22, 0.16, 0, 0.35, true)
                ;[NOTE.D5, NOTE.Fs5, NOTE.A5, NOTE.D6, NOTE.Fs6 || 1479.98].forEach((f, idx) => {
                    sfxTone(t + 0.02 + idx * 0.055, f, f, 0.44, 0.14, idx === 4 ? "triangle" : "sine", -0.18 + idx * 0.09, 0.62)
                })
                break
            case "arc-start":
                // Serene Genshin Archon-Quest style guzheng & celesta entrance (~3.2s)
                sfxNoiseBurst(t, "bandpass", 420, 1650, 0.85, 1.4, 0.095, 0, 0.48, true)
                sfxTone(t + 0.02, NOTE.D3, NOTE.D3, 2.2, 0.16, "sine", 0, 0.45)
                sfxTone(t + 0.04, NOTE.A3, NOTE.A3, 2.0, 0.11, "triangle", -0.08, 0.42)
                ;[
                    [0.08, NOTE.A4, 0.95, 0.11, "triangle", -0.12],
                    [0.34, NOTE.D5, 1.05, 0.12, "sine", -0.05],
                    [0.62, NOTE.E5, 1.05, 0.12, "sine", 0.04],
                    [0.92, NOTE.Fs5, 1.35, 0.13, "sine", 0.10],
                    [1.26, NOTE.A5, 1.45, 0.13, "sine", 0.15],
                    [1.64, NOTE.D6, 1.55, 0.11, "triangle", 0.08],
                    [1.66, NOTE.Fs5, 1.50, 0.08, "sine", -0.10]
                ].forEach(([off, f, dur, gain, wave, pan]) => {
                    sfxTone(t + off, f, f, dur, gain, wave, pan, 0.72)
                })
                break
            case "arc-complete":
                // Peaceful luminous Act Completed chime resolution (~3.6s)
                sfxNoiseBurst(t, "bandpass", 700, 2400, 0.9, 1.5, 0.11, 0, 0.52, true)
                sfxTone(t + 0.02, NOTE.D3, NOTE.D3, 2.6, 0.18, "sine", 0, 0.48)
                sfxTone(t + 0.04, NOTE.A3, NOTE.A3, 2.4, 0.12, "triangle", -0.08, 0.45)
                sfxTone(t + 0.06, NOTE.D4, NOTE.D4, 2.2, 0.10, "sine", 0.08, 0.45)
                ;[
                    [0.12, NOTE.Fs5, 1.1, 0.12, "sine", -0.14],
                    [0.38, NOTE.A5, 1.1, 0.13, "sine", 0.06],
                    [0.66, NOTE.D6, 1.35, 0.13, "triangle", 0.16],
                    [1.04, NOTE.A5, 1.15, 0.11, "sine", -0.06],
                    [1.36, NOTE.Fs5, 1.45, 0.12, "sine", 0.08],
                    [1.72, NOTE.D5, 1.80, 0.13, "sine", 0],
                    [1.74, NOTE.A4, 1.75, 0.09, "triangle", -0.1],
                    [1.76, NOTE.Fs5, 1.75, 0.08, "sine", 0.12]
                ].forEach(([off, f, dur, gain, wave, pan]) => {
                    sfxTone(t + off, f, f, dur, gain, wave, pan, 0.76)
                })
                break
            case "act2-start":
                // Brooding Dorian ember prelude for Act II (~3.5s)
                sfxNoiseBurst(t, "bandpass", 340, 1280, 0.8, 1.6, 0.11, 0, 0.5, true)
                sfxTone(t + 0.02, NOTE.E3, NOTE.E3, 2.5, 0.17, "sine", 0, 0.44)
                sfxTone(t + 0.05, NOTE.B3, NOTE.B3, 2.3, 0.11, "triangle", -0.1, 0.4)
                ;[
                    [0.14, NOTE.E4, 1.1, 0.11, "triangle", -0.1],
                    [0.46, NOTE.G4, 1.1, 0.12, "sine", -0.04],
                    [0.78, NOTE.B4, 1.2, 0.12, "sine", 0.06],
                    [1.12, NOTE.D5, 1.35, 0.12, "sine", 0.12],
                    [1.48, NOTE.Fs5, 1.55, 0.12, "triangle", 0.14],
                    [1.86, NOTE.E5, 1.65, 0.12, "sine", 0]
                ].forEach(([off, f, dur, gain, wave, pan]) => {
                    sfxTone(t + off, f, f, dur, gain, wave, pan, 0.74)
                })
                break
            case "button":
            default:
                // Refined micro wooden/jade tap
                sfxTone(t, 490, 325, 0.042, 0.15, "triangle", 0, 0.16)
                break
        }
    }

    function playUiSfx(type = "button") {
        if (document.hidden || !sfxEnabled || musicVolume <= 0.005) return
        const now = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now()
        const isGeneric = type === "button" || type === "close"
        // Prevent double-triggering when a specific handler SFX already fired on this click
        if (isGeneric && now - lastSpecificUiSfxAt < 65) return
        if (!isGeneric && now - lastUiSfxAt < 25) return
        if (!isGeneric) lastSpecificUiSfxAt = now
        lastUiSfxAt = now
        if (!ensureAudioGraph()) return
        if (sfxGain) {
            sfxGain.gain.setTargetAtTime((sfxEnabled && musicVolume > 0.005) ? musicVolume : 0, audioCtx.currentTime, 0.015)
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume().then(() => dispatchUiSfx(type)).catch(() => {})
        } else {
            dispatchUiSfx(type)
        }
    }

    let travelSfxTimer = null
    let travelStepSide = 0

    function getTravelMoveMode() {
        const realm = Number(window.gameData?.realmIndex) || 0
        if (realm >= 4) return "fly"
        if (realm >= 2) return "run"
        return "walk"
    }

    function playTravelStepSfx() {
        const isTraveling = Boolean(window.gameData?.travelDestination)
        if (!isTraveling) {
            syncTravelSfx(false)
            return
        }
        if (document.hidden || !sfxEnabled || musicVolume <= 0.005 || window.gameData?.paused) return
        if (!ensureAudioGraph()) return
        if (audioCtx.state !== "running") return

        const t = audioCtx.currentTime + 0.01
        const mode = getTravelMoveMode()
        const pan = travelStepSide === 0 ? -0.14 : 0.14
        travelStepSide = 1 - travelStepSide
        const pitchJitter = 0.94 + Math.random() * 0.12

        if (mode === "fly") {
            // Soft aerial sword-flight wind glide
            sfxNoiseBurst(t, "bandpass", 360 * pitchJitter, 980 * pitchJitter, 0.95, 0.46, 0.095, pan * 0.6, 0.42, true)
            sfxTone(t + 0.04, 240 * pitchJitter, 310 * pitchJitter, 0.28, 0.032, "sine", pan * 0.4, 0.35)
        } else if (mode === "run") {
            // Brisk running footsteps on packed dirt/stone
            sfxTone(t, 150 * pitchJitter, 68 * pitchJitter, 0.065, 0.14, "triangle", pan, 0.16)
            sfxNoiseBurst(t + 0.004, "bandpass", 920 * pitchJitter, 520 * pitchJitter, 1.15, 0.075, 0.095, pan, 0.18, true)
        } else {
            // Steady walking footsteps on gravel path
            sfxTone(t, 128 * pitchJitter, 58 * pitchJitter, 0.075, 0.13, "triangle", pan, 0.14)
            sfxNoiseBurst(t + 0.006, "bandpass", 720 * pitchJitter, 410 * pitchJitter, 1.1, 0.09, 0.085, pan, 0.16, true)
        }
    }

    function scheduleNextTravelStep() {
        if (travelSfxTimer) {
            clearTimeout(travelSfxTimer)
            travelSfxTimer = null
        }
        if (!window.gameData?.travelDestination) return
        const mode = getTravelMoveMode()
        const baseMs = mode === "fly" ? 600 : (mode === "run" ? 280 : 470)
        const jitterMs = Math.round((Math.random() - 0.5) * 40)
        travelSfxTimer = setTimeout(() => {
            playTravelStepSfx()
            scheduleNextTravelStep()
        }, Math.max(200, baseMs + jitterMs))
    }

    function syncTravelSfx(forceState) {
        const shouldPlay = typeof forceState === "boolean"
            ? forceState
            : Boolean(window.gameData?.travelDestination)
        if (!shouldPlay) {
            if (travelSfxTimer) {
                clearTimeout(travelSfxTimer)
                travelSfxTimer = null
            }
            return
        }
        if (travelSfxTimer) return
        playTravelStepSfx()
        scheduleNextTravelStep()
    }

    window.toggleAmbientMusic = toggleAmbientMusic
    window.toggleSfx = toggleSfx
    window.setAmbientMusicVolume = setAmbientMusicVolume
    window.setAmbientMusicMode = setAmbientMusicMode
    window.setAmbientMusicTrack = setAmbientMusicTrack
    window.syncAmbientMusicTheme = syncAmbientMusicTheme
    window.unlockAmbientMusic = unlockAmbientMusic
    window.playEncounterSfx = playEncounterSfx
    window.playUiSfx = playUiSfx
    window.syncTravelSfx = syncTravelSfx
    window.initAmbientMusic = initAmbientMusic
})()
