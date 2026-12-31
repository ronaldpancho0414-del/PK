/* Settings & Display Preferences Module
   Extracted from js/main.js for cleaner separation of concerns.
   Handles Theme (Fancy, Classic), Breakthrough FX, Event Notices, Toast Notices,
   Mobile Sidebar Auto-Scroll, UI Zoom scaling, and Fullscreen controls. Zero em-dashes. */

const THEME_STORAGE_KEY = "cultivationRebirthTheme"
const VALID_THEMES = ["fancy", "classic"]
let currentTheme = "fancy"

function normalizeThemeName(theme) {
    const val = String(theme || "").trim().toLowerCase()
    if (val === "classic") return "classic"
    return "fancy"
}

function updateThemeToggleButtons() {
    document.querySelectorAll("[data-theme-option]").forEach(btn => {
        const isActive = btn.dataset.themeOption === currentTheme
        btn.classList.toggle("is-active", isActive)
        btn.classList.toggle("selected", isActive)
        btn.setAttribute("aria-pressed", isActive ? "true" : "false")
    })
}

function applyTheme(theme, persist = false) {
    const next = normalizeThemeName(theme)
    currentTheme = next
    const root = document.documentElement
    if (root) {
        root.dataset.theme = next
        root.style.colorScheme = "dark"
    }
    const body = document.body
    if (body) {
        body.classList.add("dark")
        body.classList.toggle("theme-fancy", next === "fancy")
        body.classList.toggle("theme-classic", next === "classic")
        body.classList.remove("theme-dark", "theme-light")
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
        metaTheme.setAttribute("content", next === "classic" ? "#17201c" : "#0b1411")
    }
    updateThemeToggleButtons()
    if (typeof updateItemRows === "function" && typeof gameData !== "undefined" && gameData?.itemData) {
        try {
            updateItemRows()
        } catch {
            // Item rows not rendered yet
        }
    }
    if (persist) {
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next)
        } catch {
            // ignore storage restrictions
        }
    }
}

function loadThemeSetting() {
    let saved = "fancy"
    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
        if (stored) saved = normalizeThemeName(stored)
    } catch {
        saved = "fancy"
    }
    applyTheme(saved, false)
}

function setTheme(theme) {
    const next = normalizeThemeName(theme)
    applyTheme(next, true)
    const labels = {
        fancy: "Fancy (Imperial Jade Scroll)",
        classic: "Classic (Original)",
    }
    if (typeof showToast === "function") {
        showToast(`Theme switched to ${labels[next] || next}.`)
    }
}

function cycleTheme() {
    const idx = VALID_THEMES.indexOf(currentTheme)
    const next = VALID_THEMES[(idx + 1) % VALID_THEMES.length]
    setTheme(next)
}

window.setTheme = setTheme
window.cycleTheme = cycleTheme
window.loadThemeSetting = loadThemeSetting
window.applyTheme = applyTheme

// Switch between "stage", "realm", "both", or "off" anytime.
const BREAKTHROUGH_FX_MODE = "realm"
const BREAKTHROUGH_FX_ENABLED_KEY = "cultivationRebirthBreakthroughFx"
let breakthroughFxEnabled = true
let breakthroughFxTimer = null
let breakthroughFxRaf = null
let lastBreakthroughFxAt = 0

function updateBreakthroughFxToggleButton() {
    const btn = document.getElementById("breakthroughFxToggleButton")
    if (!btn) return
    btn.textContent = breakthroughFxEnabled ? "Breakthrough FX: On" : "Breakthrough FX: Off"
    btn.setAttribute("aria-pressed", String(breakthroughFxEnabled))
    btn.classList.toggle("fx-off", !breakthroughFxEnabled)
}

function loadBreakthroughFxSetting() {
    try {
        const stored = window.localStorage.getItem(BREAKTHROUGH_FX_ENABLED_KEY)
        breakthroughFxEnabled = !(stored === "0" || stored === "false")
    } catch (e) {
        breakthroughFxEnabled = true
    }
    updateBreakthroughFxToggleButton()
}

const EVENT_NOTIFICATIONS_ENABLED_KEY = "cultivationRebirthEventNotifications"
let eventNotificationsEnabled = true
let suppressMajorEventCloseToast = false

function updateEventNotificationsToggleButton() {
    const btn = document.getElementById("eventNotificationsToggleButton")
    if (!btn) return
    btn.textContent = eventNotificationsEnabled ? "Event Notices: On" : "Event Notices: Off"
    btn.setAttribute("aria-pressed", String(eventNotificationsEnabled))
    btn.classList.toggle("fx-off", !eventNotificationsEnabled)
}

function loadEventNotificationsSetting() {
    try {
        const stored = window.localStorage.getItem(EVENT_NOTIFICATIONS_ENABLED_KEY)
        eventNotificationsEnabled = !(stored === "0" || stored === "false")
    } catch (e) {
        eventNotificationsEnabled = true
    }
    updateEventNotificationsToggleButton()
}

function hideActiveEventNotifications() {
    if (rewardBannerTimeout) {
        clearTimeout(rewardBannerTimeout)
        rewardBannerTimeout = null
    }
    const banner = document.getElementById("rewardEventBanner")
    if (banner) {
        banner.classList.remove("visible")
        banner.setAttribute("aria-hidden", "true")
    }
    closeMajorEvent(true)
}

function toggleEventNotifications() {
    eventNotificationsEnabled = !eventNotificationsEnabled
    try {
        window.localStorage.setItem(EVENT_NOTIFICATIONS_ENABLED_KEY, eventNotificationsEnabled ? "1" : "0")
    } catch (e) {
        // ignore storage restrictions
    }
    if (!eventNotificationsEnabled) {
        hideActiveEventNotifications()
    }
    updateEventNotificationsToggleButton()
    showToast(eventNotificationsEnabled ? "Event notifications enabled." : "Event notifications turned off.")
}

const TOAST_NOTIFICATIONS_ENABLED_KEY = "cultivationRebirthToastNotifications"
let toastNotificationsEnabled = true

function updateToastNotificationsToggleButton() {
    const btn = document.getElementById("toastNotificationsToggleButton")
    if (!btn) return
    btn.textContent = toastNotificationsEnabled ? "Toast Notices: On" : "Toast Notices: Off"
    btn.setAttribute("aria-pressed", String(toastNotificationsEnabled))
    btn.classList.toggle("fx-off", !toastNotificationsEnabled)
}

function loadToastNotificationsSetting() {
    try {
        const stored = window.localStorage.getItem(TOAST_NOTIFICATIONS_ENABLED_KEY)
        toastNotificationsEnabled = !(stored === "0" || stored === "false")
    } catch (e) {
        toastNotificationsEnabled = true
    }
    updateToastNotificationsToggleButton()
}

function toggleToastNotifications() {
    toastNotificationsEnabled = !toastNotificationsEnabled
    try {
        window.localStorage.setItem(TOAST_NOTIFICATIONS_ENABLED_KEY, toastNotificationsEnabled ? "1" : "0")
    } catch (e) {
        // ignore storage restrictions
    }
    if (!toastNotificationsEnabled) {
        const toast = document.getElementById("toast")
        clearTimeout(showToast.timeout)
        if (toast) toast.classList.remove("visible")
    }
    updateToastNotificationsToggleButton()
    if (toastNotificationsEnabled) {
        showToast("Toast notifications enabled.")
    }
}

const SIDEBAR_AUTO_SCROLL_KEY = "cultivationRebirthSidebarAutoScroll"
const SIDEBAR_AUTO_SCROLL_IDLE_MS = 30000
let sidebarAutoScrollEnabled = true
let sidebarLastInteractionAt = Date.now()
let sidebarAutoScrollRaf = null
let sidebarAutoScrollPauseTimer = null
let sidebarAutoScrollActive = false
let sidebarAutoScrollEl = null
let sidebarAutoScrollBaseTop = 0
let sidebarAutoScrollCurrentPos = 0
let sidebarAutoScrollChildren = []
let sidebarAutoScrollIgnoreScrollUntil = 0
let sidebarIdleCheckTimer = null
let sidebarHasOverflow = false
let sidebarResizeObserver = null

function updateSidebarAutoScrollToggleButton() {
    const btn = document.getElementById("sidebarAutoScrollToggleButton")
    if (!btn) return
    btn.textContent = sidebarAutoScrollEnabled ? "Sidebar Auto-Scroll: On" : "Sidebar Auto-Scroll: Off"
    btn.setAttribute("aria-pressed", sidebarAutoScrollEnabled ? "true" : "false")
    btn.classList.toggle("fx-off", !sidebarAutoScrollEnabled)
}

function loadSidebarAutoScrollSetting() {
    try {
        const stored = window.localStorage.getItem(SIDEBAR_AUTO_SCROLL_KEY)
        sidebarAutoScrollEnabled = !(stored === "0" || stored === "false")
    } catch (e) {
        sidebarAutoScrollEnabled = true
    }
    updateSidebarAutoScrollToggleButton()
}

function clearSidebarAutoScrollTransforms(commitScrollTop) {
    const sidebar = sidebarAutoScrollEl
    if (sidebarAutoScrollChildren.length) {
        for (let i = 0; i < sidebarAutoScrollChildren.length; i++) {
            const child = sidebarAutoScrollChildren[i]
            child.style.transform = ""
            child.style.willChange = ""
        }
        sidebarAutoScrollChildren = []
    }
    if (sidebar && commitScrollTop !== null && commitScrollTop !== undefined) {
        sidebarAutoScrollIgnoreScrollUntil = performance.now() + 120
        sidebar.scrollTop = Math.max(0, Math.round(commitScrollTop))
    }
    sidebarAutoScrollActive = false
}

function stopSidebarAutoScroll(commitCurrentPos = true) {
    if (sidebarAutoScrollRaf) {
        cancelAnimationFrame(sidebarAutoScrollRaf)
        sidebarAutoScrollRaf = null
    }
    if (sidebarAutoScrollPauseTimer) {
        clearTimeout(sidebarAutoScrollPauseTimer)
        sidebarAutoScrollPauseTimer = null
    }
    if (sidebarAutoScrollActive || sidebarAutoScrollChildren.length) {
        clearSidebarAutoScrollTransforms(commitCurrentPos ? sidebarAutoScrollCurrentPos : null)
    }
}

function toggleSidebarAutoScroll() {
    sidebarAutoScrollEnabled = !sidebarAutoScrollEnabled
    try {
        window.localStorage.setItem(SIDEBAR_AUTO_SCROLL_KEY, sidebarAutoScrollEnabled ? "1" : "0")
    } catch (e) {
        // ignore storage restrictions
    }
    if (!sidebarAutoScrollEnabled) {
        stopSidebarAutoScroll(true)
        if (sidebarIdleCheckTimer) {
            clearTimeout(sidebarIdleCheckTimer)
            sidebarIdleCheckTimer = null
        }
    } else {
        sidebarLastInteractionAt = Date.now()
        if (typeof scheduleSidebarIdleCheck === "function") scheduleSidebarIdleCheck()
    }
    updateSidebarAutoScrollToggleButton()
    showToast(sidebarAutoScrollEnabled ? "Sidebar auto-scroll enabled." : "Sidebar auto-scroll turned off.")
}

function runSidebarAutoScrollCycle(sidebar) {
    if (!sidebarAutoScrollEnabled || !isMobileViewport()) return
    const maxScroll = Math.max(0, sidebar.scrollHeight - sidebar.clientHeight)
    if (maxScroll <= 8) return
    stopSidebarAutoScroll(false)

    sidebarAutoScrollEl = sidebar
    const startFromBottom = sidebar.scrollTop >= maxScroll - 4

    const animateLeg = (fromPos, toPos, speedPxPerSec, onDone) => {
        const distance = Math.abs(toPos - fromPos)
        if (distance <= 2) {
            sidebarAutoScrollCurrentPos = toPos
            onDone()
            return
        }
        sidebarAutoScrollBaseTop = fromPos
        sidebarAutoScrollCurrentPos = fromPos
        sidebarAutoScrollIgnoreScrollUntil = performance.now() + 120
        sidebar.scrollTop = Math.max(0, Math.round(fromPos))
        sidebarAutoScrollChildren = Array.from(sidebar.children)
        for (let i = 0; i < sidebarAutoScrollChildren.length; i++) {
            const child = sidebarAutoScrollChildren[i]
            child.style.willChange = "transform"
            child.style.transform = "translate3d(0, 0px, 0)"
        }
        sidebarAutoScrollActive = true

        const durationMs = Math.min(9000, Math.max(1400, (distance / speedPxPerSec) * 1000))
        let startTime = null

        const tick = (now) => {
            if (!sidebarAutoScrollEnabled || !isMobileViewport() || !sidebarAutoScrollActive) {
                stopSidebarAutoScroll(true)
                return
            }
            if (startTime === null) startTime = now
            const elapsed = now - startTime
            const t = Math.min(1, elapsed / durationMs)
            // Smooth ease-in-out sine curve for fluid 60/120fps motion
            const eased = 0.5 - Math.cos(Math.PI * t) * 0.5
            const pos = fromPos + (toPos - fromPos) * eased
            const shiftY = sidebarAutoScrollBaseTop - pos
            sidebarAutoScrollCurrentPos = pos

            const transformStr = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`
            for (let i = 0; i < sidebarAutoScrollChildren.length; i++) {
                sidebarAutoScrollChildren[i].style.transform = transformStr
            }

            if (t >= 1) {
                sidebarAutoScrollRaf = null
                clearSidebarAutoScrollTransforms(toPos)
                sidebarAutoScrollCurrentPos = toPos
                onDone()
                return
            }
            sidebarAutoScrollRaf = requestAnimationFrame(tick)
        }
        sidebarAutoScrollRaf = requestAnimationFrame(tick)
    }

    const startTop = Math.min(maxScroll, Math.max(0, sidebar.scrollTop))
    if (startFromBottom) {
        animateLeg(startTop, 0, 46, () => {
            sidebarLastInteractionAt = Date.now()
        })
    } else {
        animateLeg(startTop, maxScroll, 42, () => {
            sidebarAutoScrollPauseTimer = setTimeout(() => {
                sidebarAutoScrollPauseTimer = null
                if (!sidebarAutoScrollEnabled || !isMobileViewport()) return
                if (Date.now() - sidebarLastInteractionAt < SIDEBAR_AUTO_SCROLL_IDLE_MS) return
                animateLeg(maxScroll, 0, 46, () => {
                    sidebarLastInteractionAt = Date.now()
                })
            }, 1400)
        })
    }
}

function initSidebarAutoScroll() {
    const sidebar = document.querySelector(".sidebar-panel")
    if (!sidebar) return
    sidebarAutoScrollEl = sidebar
    sidebarLastInteractionAt = Date.now()

    const refreshOverflowFlag = () => {
        if (!sidebar) return
        sidebarHasOverflow = sidebar.scrollHeight > sidebar.clientHeight + 8
    }

    const scheduleIdleCheck = (delayMs = SIDEBAR_AUTO_SCROLL_IDLE_MS) => {
        if (sidebarIdleCheckTimer) {
            clearTimeout(sidebarIdleCheckTimer)
            sidebarIdleCheckTimer = null
        }
        if (!sidebarAutoScrollEnabled || !isMobileViewport() || document.hidden) return
        sidebarIdleCheckTimer = setTimeout(() => {
            sidebarIdleCheckTimer = null
            if (!sidebarAutoScrollEnabled || !isMobileViewport() || document.hidden) return
            if (sidebarAutoScrollActive || sidebarAutoScrollRaf || sidebarAutoScrollPauseTimer) return
            if (document.querySelector("dialog[open]")) {
                sidebarLastInteractionAt = Date.now()
                scheduleIdleCheck(SIDEBAR_AUTO_SCROLL_IDLE_MS)
                return
            }
            refreshOverflowFlag()
            if (!sidebarHasOverflow) return
            const elapsed = Date.now() - sidebarLastInteractionAt
            if (elapsed >= SIDEBAR_AUTO_SCROLL_IDLE_MS) {
                runSidebarAutoScrollCycle(sidebar)
            } else {
                scheduleIdleCheck(Math.max(250, SIDEBAR_AUTO_SCROLL_IDLE_MS - elapsed))
            }
        }, delayMs)
    }
    window.scheduleSidebarIdleCheck = scheduleIdleCheck

    const markUserActive = () => {
        sidebarLastInteractionAt = Date.now()
        if (sidebarAutoScrollActive || sidebarAutoScrollRaf || sidebarAutoScrollPauseTimer) {
            stopSidebarAutoScroll(true)
        }
        if (sidebarAutoScrollEnabled && isMobileViewport() && !document.hidden) {
            scheduleIdleCheck(SIDEBAR_AUTO_SCROLL_IDLE_MS)
        }
    }

    // Any click, tap, wheel, or key press anywhere resets the 30s idle countdown
    ["pointerdown", "touchstart", "mousedown", "click", "wheel", "keydown"].forEach(evt => {
        document.addEventListener(evt, markUserActive, { capture: true, passive: true })
    })

    // Any real manual scroll in the sidebar or main panel resets the 30s idle countdown
    sidebar.addEventListener("scroll", () => {
        if (performance.now() < sidebarAutoScrollIgnoreScrollUntil) return
        markUserActive()
    }, { passive: true })

    const contentPanel = document.querySelector(".content-panel")
    if (contentPanel) {
        contentPanel.addEventListener("scroll", markUserActive, { passive: true })
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            stopSidebarAutoScroll(true)
            if (sidebarIdleCheckTimer) {
                clearTimeout(sidebarIdleCheckTimer)
                sidebarIdleCheckTimer = null
            }
        } else {
            sidebarLastInteractionAt = Date.now()
            scheduleIdleCheck(SIDEBAR_AUTO_SCROLL_IDLE_MS)
        }
    })

    window.addEventListener("resize", () => {
        if (sidebarAutoScrollActive || sidebarAutoScrollRaf || sidebarAutoScrollPauseTimer) {
            stopSidebarAutoScroll(true)
        }
        sidebarLastInteractionAt = Date.now()
        refreshOverflowFlag()
        scheduleIdleCheck(SIDEBAR_AUTO_SCROLL_IDLE_MS)
    }, { passive: true })

    if (typeof ResizeObserver === "function") {
        sidebarResizeObserver = new ResizeObserver(() => {
            refreshOverflowFlag()
        })
        sidebarResizeObserver.observe(sidebar)
    }
    refreshOverflowFlag()
    scheduleIdleCheck(SIDEBAR_AUTO_SCROLL_IDLE_MS)
}

function toggleBreakthroughFx() {
    breakthroughFxEnabled = !breakthroughFxEnabled
    try {
        window.localStorage.setItem(BREAKTHROUGH_FX_ENABLED_KEY, breakthroughFxEnabled ? "1" : "0")
    } catch (e) {
        // ignore storage restrictions
    }
    if (!breakthroughFxEnabled) {
        stopBreakthroughFx()
    }
    updateBreakthroughFxToggleButton()
    showToast(breakthroughFxEnabled ? "Breakthrough FX enabled." : "Breakthrough FX turned off.")
}

const UI_ZOOM_KEY_DESKTOP = "cultivationRebirthUiZoomDesktop"
const UI_ZOOM_KEY_MOBILE = "cultivationRebirthUiZoomMobileV4"
const UI_ZOOM_MIN = 0.5
const UI_ZOOM_MAX = 1.5
const UI_ZOOM_DEFAULT_DESKTOP = 1.2
const UI_ZOOM_DEFAULT_MOBILE = 0.7
let currentUiZoom = UI_ZOOM_DEFAULT_DESKTOP
let hasCustomUiZoom = false

let mobileLayoutMql = null
let cachedMobileLayoutMatches = null

function initMobileViewportCache() {
    if (mobileLayoutMql || typeof window === "undefined" || typeof window.matchMedia !== "function") return
    const query = typeof mobileLayoutQuery === "string"
        ? mobileLayoutQuery
        : "(max-width: 760px), (orientation: landscape) and (max-height: 500px) and (max-width: 1100px)"
    mobileLayoutMql = window.matchMedia(query)
    cachedMobileLayoutMatches = mobileLayoutMql.matches
    const onChange = (event) => {
        cachedMobileLayoutMatches = Boolean(event.matches)
    }
    if (typeof mobileLayoutMql.addEventListener === "function") {
        mobileLayoutMql.addEventListener("change", onChange)
    } else if (typeof mobileLayoutMql.addListener === "function") {
        mobileLayoutMql.addListener(onChange)
    }
}

function isMobileViewport() {
    if (!mobileLayoutMql) initMobileViewportCache()
    return cachedMobileLayoutMatches !== null
        ? cachedMobileLayoutMatches
        : Boolean(window.matchMedia && window.matchMedia(typeof mobileLayoutQuery === "string" ? mobileLayoutQuery : "(max-width: 760px)").matches)
}

function getDefaultUiZoom() {
    if (isMobileViewport()) {
        return UI_ZOOM_DEFAULT_MOBILE
    }
    const w = window.innerWidth
    const h = window.innerHeight
    if (w >= 1920 && h >= 1200) return 1.2
    if (w >= 1920 && h >= 1080) return 1.1
    return 1.0
}

function getUiZoomStorageKey() {
    return isMobileViewport() ? UI_ZOOM_KEY_MOBILE : UI_ZOOM_KEY_DESKTOP
}

function clampUiZoom(value) {
    if (!Number.isFinite(value)) return getDefaultUiZoom()
    const rounded = Math.round(value * 20) / 20
    return Math.min(UI_ZOOM_MAX, Math.max(UI_ZOOM_MIN, rounded))
}

function formatUiZoomLabel(value) {
    const rounded = Math.round(value * 100) / 100
    return Number.isInteger(Math.round(rounded * 100) / 10)
        ? `${rounded.toFixed(1)}x`
        : `${rounded.toFixed(2)}x`
}

function applyUiZoom(value, persist = true) {
    currentUiZoom = clampUiZoom(value)
    document.documentElement.style.setProperty("--ui-zoom", String(currentUiZoom))
    document.documentElement.style.setProperty("--ui-inv-zoom", String(1 / (currentUiZoom || 1)))
    document.documentElement.style.zoom = String(currentUiZoom)
    const display = document.getElementById("uiZoomDisplay")
    if (display) display.textContent = formatUiZoomLabel(currentUiZoom)
    const outButton = document.getElementById("zoomOutButton")
    if (outButton) outButton.disabled = currentUiZoom <= UI_ZOOM_MIN
    const inButton = document.getElementById("zoomInButton")
    if (inButton) inButton.disabled = currentUiZoom >= UI_ZOOM_MAX
    if (persist) {
        hasCustomUiZoom = true
        try {
            localStorage.setItem(getUiZoomStorageKey(), String(currentUiZoom))
        } catch {
            // Ignore storage errors in restricted contexts.
        }
    }
}

function loadUiZoom() {
    let saved = getDefaultUiZoom()
    hasCustomUiZoom = false
    try {
        const raw = localStorage.getItem(getUiZoomStorageKey())
        if (raw !== null && Number.isFinite(Number(raw))) {
            saved = Number(raw)
            hasCustomUiZoom = true
        }
    } catch {
        // Ignore storage errors in restricted contexts.
    }
    applyUiZoom(saved, false)
}

function syncAutoUiZoomIfUnset() {
    if (hasCustomUiZoom) return
    try {
        if (localStorage.getItem(getUiZoomStorageKey()) !== null) {
            hasCustomUiZoom = true
            return
        }
    } catch {
        // Ignore storage errors in restricted contexts.
    }
    const target = getDefaultUiZoom()
    if (Math.abs(target - currentUiZoom) >= 0.01) {
        applyUiZoom(target, false)
    }
}

function stepUiZoom(delta) {
    applyUiZoom(currentUiZoom + delta, true)
}

function resetUiZoom() {
    hasCustomUiZoom = false
    try {
        localStorage.removeItem(getUiZoomStorageKey())
    } catch {
        // Ignore storage errors in restricted contexts.
    }
    applyUiZoom(getDefaultUiZoom(), false)
}

let fileTransferAt = 0
let fileTransferPreWidth = 0
let fileTransferPreHeight = 0

function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null
}

function resetFileTransferTracking() {
    fileTransferAt = 0
    fileTransferPreWidth = 0
    fileTransferPreHeight = 0
}

function isStaleFullscreenAfterFileTransfer() {
    if (!getFullscreenElement()) return false
    if (!fileTransferAt || Date.now() - fileTransferAt >= 300000) return false
    if (fileTransferPreHeight <= 0) return false
    const preLandscape = fileTransferPreWidth >= fileTransferPreHeight
    const currentLandscape = window.innerWidth >= window.innerHeight
    return preLandscape === currentLandscape && window.innerHeight < fileTransferPreHeight - 24
}

function scheduleStaleFullscreenCheck() {
    if (!fileTransferAt) return
    window.setTimeout(clearStaleFullscreenIfNeeded, 300)
    window.setTimeout(clearStaleFullscreenIfNeeded, 850)
    window.setTimeout(clearStaleFullscreenIfNeeded, 1600)
}

async function exitDocumentFullscreenQuietly() {
    if (!getFullscreenElement()) return
    try {
        if (document.exitFullscreen) {
            await document.exitFullscreen()
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen()
        }
    } catch {
        // Ignore stale fullscreen exit errors.
    }
}

function clearStaleFullscreenIfNeeded() {
    if (!isStaleFullscreenAfterFileTransfer()) return
    resetFileTransferTracking()
    exitDocumentFullscreenQuietly().finally(() => {
        updateFullscreenButtonLabel()
    })
}

function updateFullscreenButtonLabel() {
    const fullscreenButton = document.getElementById("fullscreenButton")
    if (!fullscreenButton) return
    if (getFullscreenElement() && !isStaleFullscreenAfterFileTransfer()) {
        fullscreenButton.textContent = "Exit fullscreen"
    } else {
        fullscreenButton.textContent = isMobileViewport() ? "Fullscreen · landscape" : "Fullscreen"
    }
}

async function requestDocumentFullscreen() {
    const root = document.documentElement
    if (root.requestFullscreen) {
        try {
            await root.requestFullscreen({navigationUI: "hide"})
            return
        } catch (error) {
            if (error?.name !== "TypeError") throw error
        }
        await root.requestFullscreen()
        return
    }
    if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen()
        return
    }
    throw new Error("Fullscreen is unavailable in this browser.")
}

async function toggleFullscreen() {
    try {
        const currentFs = getFullscreenElement()
        const staleFs = isStaleFullscreenAfterFileTransfer()
        if (!currentFs || staleFs) {
            if (staleFs) {
                resetFileTransferTracking()
                await exitDocumentFullscreenQuietly()
            }
            await requestDocumentFullscreen()
            if (window.matchMedia("(max-width: 1100px)").matches) {
                if (typeof screen.orientation?.lock === "function") {
                    try {
                        await screen.orientation.lock("landscape")
                    } catch {
                        showToast("Fullscreen is on. Rotate your phone to landscape if it did not rotate automatically.")
                    }
                } else {
                    showToast("Fullscreen is on. Rotate your phone to landscape to use the wide layout.")
                }
            }
        } else if (document.exitFullscreen) {
            await document.exitFullscreen()
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen()
        }
    } catch (error) {
        const message = String(error?.message || "")
        if (error?.name === "SecurityError" || /permission|disallow/i.test(message)) {
            showToast("Embedded view blocked fullscreen. Press F11 on desktop or open in a standalone tab.", true)
        } else {
            reportSaveError("change display mode", error)
        }
    }
}

function handleFullscreenChange() {
    resetFileTransferTracking()
    updateFullscreenButtonLabel()
    syncAutoUiZoomIfUnset()
    if (!getFullscreenElement()) {
        try {
            screen.orientation?.unlock?.()
        } catch {
            // Ignore unlock errors.
        }
    }
}
