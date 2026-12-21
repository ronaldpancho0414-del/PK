# Cultivation Rebirth

A build-free cultivation idle game made with HTML, CSS, and vanilla JavaScript. It keeps the original age, progression, economy, skill, and rebirth mechanics while presenting them through sect paths, Dao arts, spirit stones, qi, and cultivation realms.

## Run locally

Serve this directory with any static web server:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. IndexedDB requires a browser origin, so serve the directory rather than opening `index.html` directly.

The responsive interface supports portrait and landscape mobile screens, with an optional fullscreen landscape mode on phones. Hunt creatures and market treasures use the locally bundled Font Awesome Free 7.3.1 solid webfont; its license is included in `assets/fontawesome/LICENSE.txt`.

## Cultivation and combat

Dao arts and meditation generate qi for the current stage. Qi/day is based on Meditation level and the selected skill's level and Qi bonus. Each realm has 12 stages; each stage gained adds two lifespan years. Breakthrough attempts happen automatically at stage 12 and succeed 65% of the time. Success grants seven additional lifespan years; a failed tribulation drops three stages (minimum stage 1) and shortens the lifespan limit by three years. Realm-gated path progress appears in the Foundational Dao, Body & Sword Arts, and Qi & Longevity tables. Story Log records major events and breakthroughs, while Battle Log records hunt victories, defeats, spirit-stone rewards, and item drops.

The World tab appears when hunting unlocks at age 18 and the first beast's realm, stage, and strength requirements are met. Its illustrated, clickable SVG realm map places five regions in a connected landscape; selecting a marker shows its requirements, travel option, and local hunts. Each region has four beasts, with a compact two-column hunt panel on mobile and scrollable details as needed. Mobile drop lists open beside each beast's Drops button. Each region requires three hunt victories to reveal the next route, as well as meeting that destination's realm and stage requirement. Journeys take active in-game time (5 to 40 days); there is no offline progress. Traveling suspends hunts and reduces Qi generation by 15%. Travel encounters may grant Qi or spirit stones, cost spirit stones, or reduce health. Each region's Qi richness changes with age and stays between 70% and 130% of base. Selecting a beast at your current location starts an automatic hunt cycle; the map's fight progress indicator advances from 1% to 100% over that beast's listed duration and repeats each battle. Each battle takes longer for stronger enemies, and combat health persists between fights. Defeat starts a 15-second real-time revival countdown, then restores health automatically. Job income and hunt rewards are quartered; item sale prices are reduced to a quarter with a 1-stone minimum, and travel caches retain a 10-stone minimum. Item drops are individually below 2.5%, and duplicate loot can be sold automatically. Inventory also supports manual item sales. Realm-gated cultivation Paths replace the old purchased path upgrades and grant a qi bonus while selected.

The Spirit Market has separate equipment and rotating Items panes. Items are offered once per refresh cycle, refresh hourly, and use Common-to-Mythical tiers with higher prices for stronger treasures. Item descriptions and effects open in a details panel on mobile. Up to 10 hunt items can be equipped at once. The Story and Battle Logs appear side by side on desktop and switch between views on mobile. On phones, the game follows the device orientation without forcing a rotated screen; the fullscreen control requests landscape orientation when the browser supports it. Task tables support both vertical and horizontal scrolling.

The status-panel Insight value is the combined level of Meditation and Concentration; it is informational and does not grant a separate bonus. Meditation contributes to Qi/day and the practice multiplier, while Concentration boosts skill XP. The practice multiplier increases job and skill XP, not Qi directly; selected Qi paths separately increase Qi/day. Any selected skill also adds 0.01 base Qi/day per level. Job rows show SS gains, red daily upkeep, and XP gained per day as distinct values; `SS` means Spiritual Stone. Job upkeep scales with income, while every path has the same daily upkeep, reduced by Bargaining and Intimidation. Major random events begin at age 17 and change every seven years. They can affect job income, job or path XP, Qi generation, hunt rewards, and upkeep; the current event and its duration appear below Qi Richness. Effect help appears once in each table header and summarizes the effect types. Stage Qi requirements start at 500, then 3,500 for the following stage, increasing by 3,000 per stage and scaling by 1.5 for each realm.

The mortal life ends when age reaches the current lifespan; ordinary progress then stops, with no automatic death reward or resurrection. Combat defeat is separate and only prevents further hunting until recovery. The **Asc** button opens the rebirth panel on desktop and mobile; before confirming, it lists the selected path's resets, what carries over, and the estimated Dao Essence reward. At age 65, ascension starts a new life at age 14, resetting current-life progression and non-permanent unlock requirements while preserving inventory and hunt gear, exploration, Demonic Qi, Dao Essence, permanent upgrades, and peak job/skill levels. The current residence and ordinary property setup reset, but equipped hunt-gear bonuses remain active. Peak-level practice bonuses have diminishing returns and approach, but never exceed, 6x. At age 200, forbidden rebirth grants Demonic Qi and resets recorded task peaks. Both paths award persistent Dao Essence based on age, realm, and stage. Spend it on three permanent upgrade tracks for Qi generation, combat strength, or job/skill practice; each has five ranks and grants 8% per rank. Demonic Qi remains the currency for forbidden arts and is separate from Dao Essence.

## Save states

Autosaves are stored only in this browser's `cultivation-chronicles` IndexedDB database. Settings can export or import a portable `.txt` backup containing the versioned `cultivation-chronicles-save` data encoded as Base64. Base64 is an encoding, not encryption; anyone with the file can decode its save contents. Importing validates the save and asks before replacing the current browser save. A testing control in Settings advances the current age by one year without modifying other game progress. Existing IndexedDB saves from earlier game versions are migrated when possible.

## Source

The original progression systems are based on the [2021 vanilla HTML/CSS/JavaScript snapshot](https://github.com/ihtasham42/progress-knight/tree/f6dd0c3c444d838f80325bbdca918160b99e89e5) of Progress Knight. The source is released under the Unlicense; see [LICENSE](LICENSE).
