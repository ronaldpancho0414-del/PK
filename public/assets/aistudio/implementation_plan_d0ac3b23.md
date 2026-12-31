# Cultivation Rebirth: Foundation Overhaul & Manual Breakthrough System Blueprint

This document outlines the planned structural, visual, and gameplay design for the **Foundation System**, **Manual Breakthrough & Tribulation Engine**, and **Desktop UI / Map Polish**.

---

## Part 1: Foundation System Expansion (Body Tampering vs. Body Refinement)

To replace the simple 4-part foundation model with a deeper physiological system, we will split bodily cultivation into two distinct paths:

### 1. Body Tampering (Early-Game / Always Unlocked)
* **Purpose**: High-stress hardening of external and internal physique to gate early-game stat progression.
* **Parts**: Skin, Flesh, Bones, Sinew, Organs.
* **Mechanics**: Upgradable using Qi and basic physical catalysts right from the start of the game. Provides baseline attack power, damage mitigation, and recovery speed.

### 2. Body Refinement (Unlocked at Breakseal Ascension)
* **Purpose**: Deep internal transformation of spiritual anatomy, unlocking advanced realm tiers and profound passives.
* **Parts**:
  - **Crown (Shen / Consciousness)**: Boosts Epiphany gain and meditation efficiency.
  - **Meridians (Jingluo)**: Reduces skill/path cooldowns and increases maximum Qi capacity.
  - **Heart / Bloodline (XueMai)**: Boosts maximum health, combat lifesteal, and Qi guard.
  - **Dantian (Qi Sea Core)**: The core reactor boosting base Qi/day and Demonic/Blood Qi production.
  - **Marrow (GuSui)**: Deepens physical resilience and permanent stat multipliers.

### 3. Revamped Foundation Layout (Split-Panel Design)
* **Left Container**: Interactive anatomical diagram of the meditating cultivator with glowing meridian energy lines and clickable anchor buttons.
* **Right Container (`.foundation-inspect-sidebar`)**: A vertical scroll-looking parchment panel displaying real-time tool comparisons, part mastery percentages, active cultivation resonance bonuses, and upgrade action buttons.

---

## Part 2: Manual Breakthrough & Tribulation Engine

Replacing the automatic realm breakthrough system with an engaging, risk-and-reward ritual:

1. **Manual Breakthrough Prompt**:
   - When a realm bar reaches 100%, instead of instantly advancing, a notification and manual **Breakthrough Chamber** panel open.
   - The panel displays active passives (Insight, Qi Richness, Foundation tier bonuses) and calculates a **Base Success Rate (Default ~70%)**. Higher realms decrease success chance.

2. **Pill & Elixir Sacrifice**:
   - Players can sacrifice brewed pills or elixirs from their inventory to boost their breakthrough success chance (e.g., +5% to +15% per pill depending on rarity).

3. **Tribulation & Failure Mechanics**:
   - **On Success**: A brilliant ascension animation plays, displaying the realm breakthrough effect and granting new stat multipliers.
   - **On Failure**: A dramatic **Heavenly Tribulation** event triggers! Lightning strikes the cultivator's body foundation:
     - The screen flashes with thunder VFX.
     - The failure screen displays red shattered-foundation art.
     - The player suffers a realm stage setback (dropping 2, 4, or 5 stages depending on the severity of the failure).