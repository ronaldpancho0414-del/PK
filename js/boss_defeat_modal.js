
function showBossDefeatModal({ bossName, kicker, title, portraitSrc, lead, stats, tip, onInspect }) {
    const dialog = document.getElementById("bossDefeatDialog")
    const portrait = document.getElementById("bossDefeatPortrait")
    const kickerEl = document.getElementById("bossDefeatKicker")
    const titleEl = document.getElementById("bossDefeatTitle")
    const leadEl = document.getElementById("bossDefeatLead")
    const tipEl = document.getElementById("bossDefeatTip")
    const grid = document.getElementById("bossDefeatSummaryGrid")
    const inspectBtn = document.getElementById("bossDefeatInspectBtn")
    if (!dialog || !grid) return

    if (portrait && portraitSrc) portrait.src = portraitSrc
    if (kickerEl) kickerEl.textContent = kicker || "SANCTUM DEFEAT"
    if (titleEl) titleEl.textContent = title || `Defeated by ${bossName}`
    if (leadEl) leadEl.textContent = lead || `Your mortal cultivation could not withstand ${bossName}'s dao arts. Recover your strength and challenge them again after 15 minutes.`
    if (tipEl) tipEl.textContent = tip || "Tip: Refine higher tier pills, enhance equipment at the blacksmith, or breakthrough to a higher realm before challenging again."

    grid.replaceChildren()
    ;(stats || []).forEach(([label, value]) => {
        const card = document.createElement("div")
        card.className = "game-complete-stat-card"
        const labelEl = document.createElement("span")
        labelEl.textContent = label
        const valueEl = document.createElement("strong")
        valueEl.textContent = value
        card.append(labelEl, valueEl)
        grid.appendChild(card)
    })

    if (inspectBtn) {
        inspectBtn.onclick = () => {
            dialog.close()
            if (typeof onInspect === "function") onInspect()
        }
    }

    if (!dialog.open) dialog.showModal()
}
window.showBossDefeatModal = showBossDefeatModal
