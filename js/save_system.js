/* Save System, Validation, Normalization, & AES-256-GCM Backup Module
   Extracted from js/main.js. Includes compact tuple encoding for apothecaryHistory
   with full backward compatibility for legacy object-array saves. Zero em-dashes. */

const saveDatabaseName = "cultivation-chronicles"
const saveStoreName = "cultivation-saves"
const saveRecordKey = "main-save"
const saveFormatName = "cultivation-chronicles-save"
const saveFormatVersion = 1
let saveDatabasePromise
let saveBlocked = false

function resolveSaveRelicDefinition(refOrName) {
    if (!refOrName) return null
    if (typeof window !== "undefined" && typeof window.resolveRelicItem === "function") {
        const resolved = window.resolveRelicItem(refOrName)
        if (resolved) return resolved
    }
    if (typeof window !== "undefined" && typeof window.SOUTHERN_EXPANSION?.resolveItem === "function") {
        const southItem = window.SOUTHERN_EXPANSION.resolveItem(refOrName)
        if (southItem) return southItem
    }
    if (typeof window !== "undefined" && typeof window.WORLD_BOSSES?.resolveItem === "function") {
        const bossItem = window.WORLD_BOSSES.resolveItem(refOrName)
        if (bossItem) return bossItem
    }
    return typeof huntItemData !== "undefined"
        ? (huntItemData.find(item => item.name === refOrName) || null)
        : null
}

function openSaveDatabase() {
    if (!saveDatabasePromise) {
        saveDatabasePromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(saveDatabaseName, 1)

            request.onupgradeneeded = () => {
                if (!request.result.objectStoreNames.contains(saveStoreName)) {
                    request.result.createObjectStore(saveStoreName)
                }
            }
            request.onsuccess = () => resolve(request.result)
            request.onerror = () => reject(request.error || new Error("Unable to open the save database."))
        })
        saveDatabasePromise = saveDatabasePromise.catch(error => {
            saveDatabasePromise = undefined
            throw error
        })
    }

    return saveDatabasePromise
}

async function readSavedGameData() {
    const database = await openSaveDatabase()
    const savedData = await new Promise((resolve, reject) => {
        const request = database.transaction(saveStoreName, "readonly")
            .objectStore(saveStoreName)
            .get(saveRecordKey)

        request.onsuccess = () => resolve(request.result ?? null)
        request.onerror = () => reject(request.error || new Error("Unable to read the saved game."))
    })
    if (savedData !== null) return savedData

    return readLegacySavedGameData()
}

async function readLegacySavedGameData() {
    if (typeof indexedDB.databases !== "function") return null

    const databases = await indexedDB.databases()
    if (!databases.some(database => database.name === "progress-knight")) return null

    const legacyDatabase = await new Promise((resolve, reject) => {
        const request = indexedDB.open("progress-knight")
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error || new Error("Unable to open the previous save database."))
    })

    try {
        if (!legacyDatabase.objectStoreNames.contains("game-saves")) return null
        return await new Promise((resolve, reject) => {
            const request = legacyDatabase.transaction("game-saves", "readonly")
                .objectStore("game-saves")
                .get("current")

            request.onsuccess = () => resolve(request.result ?? null)
            request.onerror = () => reject(request.error || new Error("Unable to read the previous save."))
        })
    } finally {
        legacyDatabase.close()
    }
}

async function writeSavedGameData(saveData) {
    const encodedSave = await encodeSaveCode(saveData)
    const database = await openSaveDatabase()
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(saveStoreName, "readwrite")
        transaction.objectStore(saveStoreName).put(encodedSave, saveRecordKey)
        transaction.oncomplete = resolve
        transaction.onerror = () => reject(transaction.error || new Error("Unable to write the saved game."))
        transaction.onabort = () => reject(transaction.error || new Error("The save transaction was aborted."))
    })
}

async function deleteSavedGameData() {
    const database = await openSaveDatabase()
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(saveStoreName, "readwrite")
        transaction.objectStore(saveStoreName).delete(saveRecordKey)
        transaction.oncomplete = resolve
        transaction.onerror = () => reject(transaction.error || new Error("Unable to reset the saved game."))
        transaction.onabort = () => reject(transaction.error || new Error("The reset transaction was aborted."))
    })
}

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value)
}

function validateGameSave(data) {
    if (!isRecord(data) || !isRecord(data.taskData) || !isRecord(data.itemData)) {
        throw new Error("This is not a valid cultivation save state.")
    }
    if (!isRecord(data.requirements)) {
        throw new Error("The save is missing its unlock data.")
    }
    for (const [name, requirement] of Object.entries(data.requirements)) {
        if (!isRecord(requirement) || typeof requirement.completed !== "boolean"
            || !["task", "coins", "age", "evil", "cultivation", "rebirth"].includes(requirement.type)) {
            throw new Error(`The save has invalid unlock data for ${name}.`)
        }
    }

    for (const field of ["coins", "days", "evil", "daoEssence", "rebirthOneCount", "rebirthTwoCount"]) {
        if (!Number.isFinite(data[field])) {
            throw new Error(`The save has an invalid ${field} value.`)
        }
        if (data[field] < 0) throw new Error(`The save has an invalid ${field} value.`)
    }
    for (const field of ["paused", "timeWarpingEnabled"]) {
        if (typeof data[field] !== "boolean") {
            throw new Error(`The save has an invalid ${field} setting.`)
        }
    }
    for (const field of ["qi", "totalQi", "lifespanBonus", "lifespanStagesGranted", "lifespanPenalty", "huntCount",
        "lifetimeCoinsGained", "lifetimeQiGained", "lifetimeEvilGained", "lifetimeDays", "lifetimePlaySeconds", "minorEventCooldownDays"]) {
        if (field in data && (!Number.isFinite(data[field]) || data[field] < 0)) {
            throw new Error(`The save has an invalid ${field} value.`)
        }
    }
    for (const [field, minimum, maximum] of [
        ["stage", 1, 12],
        ["realmIndex", 0, cultivationRealms.length - 1],
    ]) {
        if (field in data && (!Number.isInteger(data[field]) || data[field] < minimum || data[field] > maximum)) {
            throw new Error(`The save has an invalid ${field} value.`)
        }
    }
    if ("playerHp" in data && (!Number.isFinite(data.playerHp) || data.playerHp < 0)) {
        throw new Error("The save has invalid player health.")
    }
    if ("recoveryUntil" in data && (!Number.isFinite(data.recoveryUntil) || data.recoveryUntil < 0)) {
        throw new Error("The save has an invalid recovery timer.")
    }
    if ("activeEventId" in data && data.activeEventId !== null
        && !majorEventData.some(event => event.id === data.activeEventId)) {
        throw new Error("The save has an invalid major event.")
    }
    for (const field of ["eventStartedAtDay", "eventEndsAtDay"]) {
        if (field in data && (!Number.isInteger(data[field]) || data[field] < 0)) {
            throw new Error(`The save has an invalid ${field} value.`)
        }
    }
    if (data.activeEventId
        && ![majorEventInterval, legacyMajorEventInterval]
            .includes(data.eventEndsAtDay - data.eventStartedAtDay)) {
        throw new Error("The save has an invalid major event duration.")
    }
    if ("autoSellDuplicates" in data && typeof data.autoSellDuplicates !== "boolean") {
        throw new Error("The save has an invalid duplicate-sale setting.")
    }
    if ("autoActivities" in data && typeof data.autoActivities !== "boolean") {
        throw new Error("The save has an invalid auto-repeat activity setting.")
    }
    if ("selectedEnemy" in data && data.selectedEnemy !== null
        && !enemyData.some(enemy => enemy.name === data.selectedEnemy)) {
        throw new Error("The save has an invalid hunting target.")
    }
    if ("currentCity" in data && !worldCityData.some(city => city.id === data.currentCity)) {
        throw new Error("The save has an invalid current region.")
    }
    const isValidTravelId = (id) =>
        worldCityData.some(city => city.id === id)
        || (Array.isArray(window.PROVINCE_META) && window.PROVINCE_META.some(p => p.id === id))
        || (Array.isArray(window.SECT_DATA) && window.SECT_DATA.some(s => s.id === id))
        || Boolean(window.UnifiedWorldMap?.getLocationById?.(id))
    if ("travelOriginId" in data && data.travelOriginId !== null && typeof data.travelOriginId !== "string") {
        throw new Error("The save has an invalid travel origin.")
    }
    if ("travelDestination" in data && data.travelDestination !== null
        && !isValidTravelId(data.travelDestination)) {
        throw new Error("The save has an invalid travel destination.")
    }
    if ("travelDaysRemaining" in data && (!Number.isFinite(data.travelDaysRemaining)
        || data.travelDaysRemaining < 0
        || data.travelDestination === null && data.travelDaysRemaining !== 0
        || data.travelDestination && data.travelDaysRemaining > data.travelDaysTotal)) {
        throw new Error("The save has an invalid travel duration.")
    }
    if ("travelDaysTotal" in data && (!Number.isFinite(data.travelDaysTotal)
        || data.travelDaysTotal < 0
        || data.travelDaysTotal > 2000
        || data.travelDestination === null && data.travelDaysTotal !== 0
        || data.travelDestination && data.travelDaysTotal < data.travelDaysRemaining)) {
        throw new Error("The save has an invalid total travel duration.")
    }
    if ("cityProgress" in data && (!isRecord(data.cityProgress)
        || Object.entries(data.cityProgress).some(([cityId, progress]) =>
            !worldCityData.some(city => city.id === cityId)
            || !Number.isInteger(progress) || progress < 0 || progress > 3))) {
        throw new Error("The save has invalid region exploration progress.")
    }
    if ("enemyDefeats" in data && (!isRecord(data.enemyDefeats)
        || Object.entries(data.enemyDefeats).some(([enemyName, count]) =>
            !enemyData.some(enemy => enemy.name === enemyName)
            || !Number.isInteger(count) || count < 0))) {
        throw new Error("The save has invalid enemy defeat counts.")
    }
    if ("majorRebirthsCompleted" in data && (!Array.isArray(data.majorRebirthsCompleted)
        || data.majorRebirthsCompleted.some(id => !majorRebirthTiers.some(tier => tier.id === id && !tier.repeatable)))) {
        throw new Error("The save has invalid major rebirth records.")
    }
    if ("foundation" in data && (!isRecord(data.foundation)
        || foundationPartData.some(part => {
            const val = data.foundation[part.id]
            return val !== undefined && (!Number.isInteger(val) || val < 0 || val > maxFoundationTier)
        }))) {
        throw new Error("The save has invalid Foundation records.")
    }
    if ("activeWorldMap" in data && !["mortal", "sects", "sanctum"].includes(data.activeWorldMap)) {
        throw new Error("The save has an invalid active world map.")
    }
    if ("sectMerit" in data && (!Number.isFinite(data.sectMerit) || data.sectMerit < 0)) {
        throw new Error("The save has an invalid sect merit value.")
    }
    if ("sectMeritBySect" in data && !isRecord(data.sectMeritBySect)) {
        throw new Error("The save has invalid per-sect merit records.")
    }
    if ("sectLeaveCooldownUntilDay" in data && (!Number.isFinite(data.sectLeaveCooldownUntilDay) || data.sectLeaveCooldownUntilDay < 0)) {
        throw new Error("The save has an invalid sect leave cooldown.")
    }
    if ("sectRejoinCooldowns" in data && !isRecord(data.sectRejoinCooldowns)) {
        throw new Error("The save has invalid sect rejoin cooldowns.")
    }
    if ("currentSectId" in data && data.currentSectId !== null && typeof data.currentSectId !== "string") {
        throw new Error("The save has an invalid sect selection.")
    }
    if ("currentSectLocationId" in data && typeof data.currentSectLocationId !== "string") {
        throw new Error("The save has an invalid sect location.")
    }
    if ("materials" in data && (!isRecord(data.materials))) {
        throw new Error("The save has invalid material records.")
    }
    if ("activeQuests" in data && !Array.isArray(data.activeQuests)) {
        throw new Error("The save has invalid active quests.")
    }
    if ("completedQuestIds" in data && !isRecord(data.completedQuestIds)) {
        throw new Error("The save has invalid completed quest records.")
    }
    if ("dialogueTipsClaimed" in data && !isRecord(data.dialogueTipsClaimed)) {
        throw new Error("The save has invalid dialogue tip records.")
    }
    if ("mainQuest" in data && !isRecord(data.mainQuest)) {
        throw new Error("The save has invalid main quest progress.")
    }
    if ("currentProvinceId" in data && typeof data.currentProvinceId !== "string") {
        throw new Error("The save has an invalid current province.")
    }
    if ("bossDefeated" in data && typeof data.bossDefeated !== "boolean") {
        throw new Error("The save has an invalid boss defeat record.")
    }
    if ("bossCooldownUntil" in data && (!Number.isFinite(data.bossCooldownUntil) || data.bossCooldownUntil < 0)) {
        throw new Error("The save has an invalid boss cooldown timer.")
    }
    if ("southernHerbs" in data && !isRecord(data.southernHerbs)) {
        throw new Error("The save has invalid Southern herb records.")
    }
    if ("southernPills" in data && !isRecord(data.southernPills)) {
        throw new Error("The save has invalid Southern pill records.")
    }
    if ("southernOwnedItems" in data && !Array.isArray(data.southernOwnedItems)) {
        throw new Error("The save has invalid Southern relic records.")
    }
    if ("sunWispQuestAccepted" in data && typeof data.sunWispQuestAccepted !== "boolean") {
        throw new Error("The save has an invalid Sun Wisp quest record.")
    }
    if ("sunWispDefeated" in data && typeof data.sunWispDefeated !== "boolean") {
        throw new Error("The save has an invalid Sun Wisp defeat record.")
    }
    for (const flagKey of ["malacorDefeated", "orochiDefeated", "mantaRayDefeated", "demonicLionNorthDefeated", "demonicLionSouthDefeated"]) {
        if (flagKey in data && typeof data[flagKey] !== "boolean") {
            throw new Error("The save has an invalid world boss defeat record.")
        }
    }
    if ("bossCooldowns" in data && !isRecord(data.bossCooldowns)) {
        throw new Error("The save has invalid world boss cooldown records.")
    }
    if ("sunWispCooldownUntil" in data && (!Number.isFinite(data.sunWispCooldownUntil) || data.sunWispCooldownUntil < 0)) {
        throw new Error("The save has an invalid Sun Wisp cooldown timer.")
    }
    if ("southernHuntWins" in data && (!Number.isFinite(data.southernHuntWins) || data.southernHuntWins < 0)) {
        throw new Error("The save has an invalid Southern hunt count.")
    }
    if ("discoveredCombinations" in data && !isRecord(data.discoveredCombinations)) {
        throw new Error("The save has invalid discovered combination records.")
    }
    if ("gameCompleted" in data && typeof data.gameCompleted !== "boolean") {
        throw new Error("The save has an invalid completion state.")
    }
    if ("rebirthUpgrades" in data && (!isRecord(data.rebirthUpgrades)
        || rebirthUpgradeData.some(upgrade => !Number.isInteger(data.rebirthUpgrades[upgrade.id])
            || data.rebirthUpgrades[upgrade.id] < 0
            || data.rebirthUpgrades[upgrade.id] > maxRebirthUpgradeLevel))) {
        throw new Error("The save has invalid permanent upgrades.")
    }
    if ("marketRefreshAt" in data && (!Number.isFinite(data.marketRefreshAt) || data.marketRefreshAt < 0)) {
        throw new Error("The save has an invalid market refresh time.")
    }
    if ("marketOffers" in data && (!Array.isArray(data.marketOffers) || data.marketOffers.length > maxMarketOffers
        || data.marketOffers.some(offer => !isRecord(offer) || typeof offer.id !== "string"
            || !resolveSaveRelicDefinition(offer.procRef || offer.itemName)
            || ("purchased" in offer && typeof offer.purchased !== "boolean"))
        || new Set(data.marketOffers.map(offer => offer.itemName)).size !== data.marketOffers.length)) {
        throw new Error("The save has invalid market offers.")
    }
    const attributeNames = [
        "strength",
        "vitality",
        "dodge",
        "maxAge",
        "practiceMultiplier",
        "xpMultiplier",
        "epiphany",
        "flatQiPerSec",
        "flatQiPerSecPerAge",
        "hpRegen",
    ]
    if ("inventory" in data && (!Array.isArray(data.inventory)
        || data.inventory.filter(item => item?.equipped === true).length > maxEquippedItems
        || data.inventory.some(item =>
            !isRecord(item) || !resolveSaveRelicDefinition(item.forged?.baseName || item.procRef || item.name)
            || typeof item.id !== "string" || typeof item.equipped !== "boolean"
            || !isRecord(item.stats) || typeof item.description !== "string"
            || Object.entries(item.stats).some(([name, value]) =>
                !attributeNames.includes(name) || !Number.isFinite(value))
            || ("sellPrice" in item && (!Number.isFinite(item.sellPrice) || item.sellPrice < 0))))) {
        throw new Error("The save has invalid inventory data.")
    }
    for (const field of ["storyLog", "battleLog"]) {
        if (field in data && (!Array.isArray(data[field]) || data[field].some(entry =>
            !isRecord(entry) || !Number.isFinite(entry.year) || typeof entry.message !== "string"))) {
            throw new Error(`The save has invalid ${field} entries.`)
        }
    }
    if ("battleLog" in data && data.battleLog.some(entry =>
        !["victory", "defeat"].includes(entry.result)
        || !(entry.item === null || typeof entry.item === "string"))) {
        throw new Error("The save has invalid battle results.")
    }

    for (const [name, task] of Object.entries(data.taskData)) {
        if (!isRecord(task) || task.name !== name
            || !(Object.hasOwn(jobBaseData, name) || Object.hasOwn(skillBaseData, name))) {
            throw new Error("The save contains an unknown job or skill.")
        }
        for (const field of ["level", "maxLevel", "xp"]) {
            if (!Number.isFinite(task[field]) || task[field] < 0) {
                throw new Error(`The save has invalid ${field} data for ${name}.`)
            }
        }
    }
    for (const [name, item] of Object.entries(data.itemData)) {
        if (!isRecord(item) || item.name !== name || !Object.hasOwn(itemBaseData, name)) {
            throw new Error("The save contains an unknown shop item.")
        }
    }

    const currentTaskNames = [
        data.currentJob && data.currentJob.name,
        data.currentSkill && data.currentSkill.name,
    ]
    if (!currentTaskNames[0] || !Object.hasOwn(jobBaseData, currentTaskNames[0])
        || !currentTaskNames[1] || !Object.hasOwn(skillBaseData, currentTaskNames[1])) {
        throw new Error("The save has an invalid current job or skill.")
    }
    if (!data.currentProperty || !Object.hasOwn(itemBaseData, data.currentProperty.name)
        || !Array.isArray(data.currentMisc)
        || data.currentMisc.some(item => !item || !Object.hasOwn(itemBaseData, item.name))) {
        throw new Error("The save has invalid equipped items.")
    }
}

function fallbackUnpackApothecaryHistory(rawList) {
    if (!Array.isArray(rawList)) return []
    const dedup = new Map()
    const out = []
    for (let i = 0; i < rawList.length; i++) {
        const raw = rawList[i]
        let entry = null
        if (Array.isArray(raw)) {
            const recipeId = Number(raw[0])
            if (!Number.isFinite(recipeId) || recipeId < 0) continue
            entry = {
                recipeId,
                herbIds: Array.isArray(raw[1]) ? raw[1].filter(id => typeof id === "string" && id.length > 0) : [],
                brewCount: Math.max(1, Math.floor(Number(raw[2]) || 1)),
                pinned: Boolean(raw[3]),
                lastBrewedAt: Number.isFinite(Number(raw[4])) ? Number(raw[4]) : 0,
                provId: typeof raw[5] === "string" && raw[5] ? raw[5] : null,
                name: "",
                tierIdx: Number.isInteger(Number(raw[6])) ? Math.max(0, Math.min(5, Number(raw[6]))) : 0,
                statType: typeof raw[8] === "string" ? raw[8] : "",
                value: Number.isFinite(Number(raw[7])) && Number(raw[7]) > 0 ? Number(raw[7]) : 0,
            }
        } else if (isRecord(raw)) {
            const recipeId = Number(raw.recipeId)
            if (!Number.isFinite(recipeId) || recipeId < 0) continue
            entry = {
                recipeId,
                herbIds: Array.isArray(raw.herbIds) ? raw.herbIds.filter(id => typeof id === "string" && id.length > 0) : [],
                brewCount: Math.max(1, Math.floor(Number(raw.brewCount) || 1)),
                pinned: Boolean(raw.pinned),
                lastBrewedAt: Number.isFinite(Number(raw.lastBrewedAt)) ? Number(raw.lastBrewedAt) : 0,
                provId: typeof raw.provId === "string" && raw.provId ? raw.provId : null,
                name: typeof raw.name === "string" ? raw.name : "",
                tierIdx: Number.isInteger(Number(raw.tierIdx)) ? Math.max(0, Math.min(5, Number(raw.tierIdx))) : 0,
                statType: typeof raw.statType === "string" ? raw.statType : "",
                value: Number.isFinite(Number(raw.value)) && Number(raw.value) > 0 ? Number(raw.value) : 0,
            }
        }
        if (!entry) continue
        const prev = dedup.get(entry.recipeId)
        if (prev) {
            prev.brewCount = Math.max(prev.brewCount, entry.brewCount)
            prev.pinned = prev.pinned || entry.pinned
            prev.lastBrewedAt = Math.max(prev.lastBrewedAt, entry.lastBrewedAt)
            prev.tierIdx = Math.max(prev.tierIdx || 0, entry.tierIdx || 0)
            prev.value = Math.max(prev.value || 0, entry.value || 0)
            if (!prev.statType && entry.statType) prev.statType = entry.statType
            if (!prev.provId && entry.provId) prev.provId = entry.provId
            if (!prev.herbIds.length && entry.herbIds.length) prev.herbIds = entry.herbIds
        } else {
            dedup.set(entry.recipeId, entry)
            out.push(entry)
        }
    }
    return out
}

function fallbackPackApothecaryHistory(historyList) {
    if (!Array.isArray(historyList)) return []
    const packed = []
    for (let i = 0; i < historyList.length; i++) {
        const raw = historyList[i]
        if (!raw) continue
        if (Array.isArray(raw)) {
            packed.push(raw)
            continue
        }
        const recipeId = Number(raw.recipeId)
        if (!Number.isFinite(recipeId) || recipeId < 0) continue
        packed.push([
            recipeId,
            Array.isArray(raw.herbIds) ? raw.herbIds.slice() : [],
            Math.max(1, Math.floor(Number(raw.brewCount) || 1)),
            raw.pinned ? 1 : 0,
            Number.isFinite(Number(raw.lastBrewedAt)) ? Math.floor(Number(raw.lastBrewedAt)) : 0,
            raw.provId || null,
            Number.isInteger(Number(raw.tierIdx)) ? Math.max(0, Math.min(5, Number(raw.tierIdx))) : 0,
            Number.isFinite(Number(raw.value)) && Number(raw.value) > 0 ? Number(raw.value) : 0,
            typeof raw.statType === "string" ? raw.statType : "",
        ])
    }
    return packed
}

function serializeGameData(source = gameData) {
    const saveData = JSON.parse(JSON.stringify(source))
    for (const requirement of Object.values(saveData.requirements || {})) {
        delete requirement.elements
    }
    if (Array.isArray(saveData.apothecaryHistory)) {
        saveData.apothecaryHistory = typeof window.packApothecaryHistory === "function"
            ? window.packApothecaryHistory(saveData.apothecaryHistory)
            : fallbackPackApothecaryHistory(saveData.apothecaryHistory)
    }
    return saveData
}

function normalizeGameSave(data) {
    if (!isRecord(data)) throw new Error("This is not a valid cultivation save state.")

    const defaults = serializeGameData(freshGameData || gameData)
    let repaired = false
    const markRepaired = () => { repaired = true }
    const normalized = {...defaults, ...data}
    const sourceTasks = isRecord(data.taskData) ? data.taskData : {}
    const sourceItems = isRecord(data.itemData) ? data.itemData : {}
    const sourceRequirements = isRecord(data.requirements) ? data.requirements : {}
    if (!isRecord(data.taskData) || !isRecord(data.itemData) || !isRecord(data.requirements)) markRepaired()

    normalized.taskData = {}
    for (const [name, defaultTask] of Object.entries(defaults.taskData)) {
        const savedTask = sourceTasks[name]
        const task = isRecord(savedTask) ? {...defaultTask, ...savedTask, name} : {...defaultTask}
        if (!isRecord(savedTask)) markRepaired()
        for (const field of ["level", "maxLevel", "xp"]) {
            if (!Number.isFinite(task[field]) || task[field] < 0) {
                task[field] = defaultTask[field]
                markRepaired()
            }
        }
        task.isSkipped = Boolean(task.isSkipped)
        normalized.taskData[name] = task
    }

    normalized.itemData = {}
    for (const [name, defaultItem] of Object.entries(defaults.itemData)) {
        const savedItem = sourceItems[name]
        normalized.itemData[name] = isRecord(savedItem) ? {...defaultItem, ...savedItem, name} : {...defaultItem}
        if (!isRecord(savedItem)) markRepaired()
    }

    normalized.requirements = {}
    for (const [name, defaultRequirement] of Object.entries(defaults.requirements)) {
        const savedRequirement = sourceRequirements[name]
        const savedCompleted = isRecord(savedRequirement) && savedRequirement.completed === true
        normalized.requirements[name] = {
            ...defaultRequirement,
            type: defaultRequirement.type,
            completed: permanentUnlocks.includes(name) && savedCompleted,
        }
        if (!isRecord(savedRequirement) || savedRequirement.type !== defaultRequirement.type) markRepaired()
        if (savedCompleted && !permanentUnlocks.includes(name)) markRepaired()
    }

    const validCurrentTask = (task, baseData) =>
        isRecord(task) && typeof task.name === "string" && Object.hasOwn(baseData, task.name)
    if (!validCurrentTask(data.currentJob, jobBaseData)) {
        normalized.currentJob = defaults.currentJob
        markRepaired()
    }
    if (!validCurrentTask(data.currentSkill, skillBaseData)) {
        normalized.currentSkill = defaults.currentSkill
        markRepaired()
    }
    if (!isRecord(data.currentProperty) || !Object.hasOwn(itemBaseData, data.currentProperty.name)) {
        normalized.currentProperty = defaults.currentProperty
        markRepaired()
    }
    normalized.currentMisc = Array.isArray(data.currentMisc)
        ? data.currentMisc.filter(item => isRecord(item) && Object.hasOwn(itemBaseData, item.name))
        : []
    if (!Array.isArray(data.currentMisc) || normalized.currentMisc.length !== data.currentMisc.length) markRepaired()

    for (const field of ["coins", "days", "evil", "daoEssence", "rebirthOneCount", "rebirthTwoCount", "qi", "totalQi",
        "lifespanBonus", "lifespanStagesGranted", "lifespanPenalty", "huntCount", "marketRefreshAt", "playerHp", "recoveryUntil",
        "lifetimeCoinsGained", "lifetimeQiGained", "lifetimeEvilGained", "lifetimeDays", "lifetimePlaySeconds"]) {
        if (!Number.isFinite(normalized[field]) || normalized[field] < 0) {
            normalized[field] = defaults[field]
            markRepaired()
        }
    }
    if (!("lifetimeCoinsGained" in data)) normalized.lifetimeCoinsGained = Math.max(0, normalized.coins || 0)
    if (!("lifetimeQiGained" in data)) normalized.lifetimeQiGained = Math.max(0, normalized.totalQi || 0)
    if (!("lifetimeEvilGained" in data)) normalized.lifetimeEvilGained = Math.max(0, normalized.evil || 0)
    if (!("lifetimeDays" in data)) normalized.lifetimeDays = Math.max(0, (normalized.days || 0) - 365 * 14)
    for (const field of ["paused", "timeWarpingEnabled"]) {
        if (typeof normalized[field] !== "boolean") {
            normalized[field] = defaults[field]
            markRepaired()
        }
    }
    if (!Number.isInteger(normalized.stage) || normalized.stage < 1 || normalized.stage > 12) {
        normalized.stage = defaults.stage
        markRepaired()
    }
    if (!Number.isInteger(normalized.realmIndex) || normalized.realmIndex < 0
        || normalized.realmIndex >= cultivationRealms.length) {
        normalized.realmIndex = defaults.realmIndex
        markRepaired()
    }
    if (!worldCityData.some(city => city.id === normalized.currentCity)) {
        normalized.currentCity = worldCityData[0].id
        markRepaired()
    }
    const isValidTravelDest = (id) =>
        worldCityData.some(city => city.id === id)
        || (Array.isArray(window.PROVINCE_META) && window.PROVINCE_META.some(p => p.id === id))
        || (Array.isArray(window.SECT_DATA) && window.SECT_DATA.some(s => s.id === id))
        || Boolean(window.UnifiedWorldMap?.getLocationById?.(id))
    if (normalized.travelOriginId !== null && typeof normalized.travelOriginId !== "string") {
        normalized.travelOriginId = null
        markRepaired()
    }
    if (normalized.travelDestination !== null
        && !isValidTravelDest(normalized.travelDestination)) {
        normalized.travelDestination = null
        normalized.travelOriginId = null
        markRepaired()
    }
    if (!Number.isFinite(normalized.travelDaysRemaining) || normalized.travelDaysRemaining < 0
        || !normalized.travelDestination && normalized.travelDaysRemaining !== 0) {
        normalized.travelDaysRemaining = 0
        normalized.travelDestination = null
        normalized.travelOriginId = null
        markRepaired()
    }
    if (!normalized.travelDestination) {
        if (normalized.travelDaysTotal !== 0) markRepaired()
        normalized.travelDaysTotal = 0
        normalized.travelOriginId = null
        normalized.travelOriginX = null
        normalized.travelOriginY = null
    } else {
        if (!Number.isFinite(normalized.travelDaysTotal) || normalized.travelDaysTotal < 1 || normalized.travelDaysTotal > 2000) {
            const originId = normalized.travelOriginId || normalized.currentProvinceId || normalized.currentCity || "mortal-village"
            const routeDuration = typeof window.getDynamicTravelDays === "function"
                ? window.getDynamicTravelDays(originId, normalized.travelDestination)
                : getTravelDays(
                    getCity(normalized.currentCity),
                    getCity(normalized.travelDestination),
                )
            normalized.travelDaysTotal = routeDuration
            normalized.travelDaysRemaining = Math.min(normalized.travelDaysRemaining, routeDuration)
            markRepaired()
        } else if (normalized.travelDaysRemaining > normalized.travelDaysTotal) {
            normalized.travelDaysRemaining = normalized.travelDaysTotal
            markRepaired()
        }
    }
    if (!isRecord(data.cityProgress)) {
        normalized.cityProgress = {...defaults.cityProgress}
        markRepaired()
    } else {
        normalized.cityProgress = {...defaults.cityProgress}
        worldCityData.forEach(city => {
            const progress = data.cityProgress[city.id]
            if (Number.isInteger(progress) && progress >= 0) {
                normalized.cityProgress[city.id] = Math.min(3, progress)
                if (progress > 3) markRepaired()
            } else if (progress !== undefined) {
                markRepaired()
            }
        })
    }
    if (!isRecord(data.enemyDefeats)) {
        normalized.enemyDefeats = {}
        if ("enemyDefeats" in data) markRepaired()
    } else {
        normalized.enemyDefeats = {}
        Object.entries(data.enemyDefeats).forEach(([enemyName, count]) => {
            if (enemyData.some(enemy => enemy.name === enemyName) && Number.isInteger(count) && count >= 0) {
                normalized.enemyDefeats[enemyName] = count
            } else {
                markRepaired()
            }
        })
    }
    if (!Array.isArray(data.majorRebirthsCompleted)) {
        normalized.majorRebirthsCompleted = []
        if ("majorRebirthsCompleted" in data) markRepaired()
    } else {
        const validIds = new Set(majorRebirthTiers.filter(tier => !tier.repeatable).map(tier => tier.id))
        normalized.majorRebirthsCompleted = [...new Set(data.majorRebirthsCompleted.filter(id => validIds.has(id)))]
        if (normalized.majorRebirthsCompleted.length !== data.majorRebirthsCompleted.length) markRepaired()
    }
    const forbiddenDone = normalized.majorRebirthsCompleted.includes("forbidden")
    const maxAllowedRealm = forbiddenDone ? cultivationRealms.length - 1 : 7
    if (normalized.realmIndex > maxAllowedRealm) {
        normalized.realmIndex = maxAllowedRealm
        markRepaired()
    }
    if (!isRecord(data.foundation)) {
        normalized.foundation = {}
        foundationPartData.forEach(part => { normalized.foundation[part.id] = 0 })
        if ("foundation" in data) markRepaired()
    } else {
        normalized.foundation = {}
        foundationPartData.forEach(part => {
            const tier = data.foundation[part.id]
            if (Number.isInteger(tier) && tier >= 0) {
                normalized.foundation[part.id] = Math.min(maxFoundationTier, tier)
                if (tier > maxFoundationTier) markRepaired()
            } else {
                normalized.foundation[part.id] = 0
                if (tier !== undefined) markRepaired()
            }
        })
    }
    if (!["mortal", "sects", "sanctum"].includes(data.activeWorldMap)) {
        normalized.activeWorldMap = "mortal"
        if ("activeWorldMap" in data) markRepaired()
    }
    if (!Number.isFinite(normalized.sectMerit) || normalized.sectMerit < 0) {
        normalized.sectMerit = 0
        if ("sectMerit" in data) markRepaired()
    }
    if (!isRecord(normalized.sectMeritBySect)) {
        normalized.sectMeritBySect = {}
        if ("sectMeritBySect" in data) markRepaired()
    }
    if (!Number.isFinite(normalized.sectLeaveCooldownUntilDay) || normalized.sectLeaveCooldownUntilDay < 0) {
        normalized.sectLeaveCooldownUntilDay = 0
        if ("sectLeaveCooldownUntilDay" in data) markRepaired()
    }
    if (!isRecord(normalized.sectRejoinCooldowns)) {
        normalized.sectRejoinCooldowns = {}
        if ("sectRejoinCooldowns" in data) markRepaired()
    }
    if (normalized.currentSectId !== null && typeof normalized.currentSectId !== "string") {
        normalized.currentSectId = null
        markRepaired()
    }
    if (typeof normalized.currentSectLocationId !== "string") {
        normalized.currentSectLocationId = "lotus-pavilion"
        if ("currentSectLocationId" in data) markRepaired()
    }
    if (!isRecord(normalized.materials)) {
        normalized.materials = {}
        if ("materials" in data) markRepaired()
    }
    if (!Array.isArray(normalized.activeQuests)) {
        normalized.activeQuests = []
        if ("activeQuests" in data) markRepaired()
    }
    if (!isRecord(normalized.completedQuestIds)) {
        normalized.completedQuestIds = {}
        if ("completedQuestIds" in data) markRepaired()
    }
    if (!isRecord(normalized.dialogueTipsClaimed)) {
        normalized.dialogueTipsClaimed = {}
        if ("dialogueTipsClaimed" in data) markRepaired()
    }
    if (!isRecord(normalized.mainQuest)) {
        const isFresh = (normalized.realmIndex || 0) === 0 && (normalized.stage || 1) <= 1 && (normalized.currentCity || "mortal-village") === "mortal-village"
        normalized.mainQuest = {
            missionIndex: 0,
            missionId: "t1-q1",
            stepIndex: 0,
            chainIndex: 0,
            clearedNodeIds: [],
            activeNodeId: null,
            actOneComplete: false,
            actFiveComplete: false,
            mortalVillageRevealed: !isFresh,
            ashenDaoLearned: false,
            playerX: isFresh ? 14.5 : 16.5,
            playerY: isFresh ? 22.8 : 22.0,
            playerProvinceId: "mortal-village",
            atQuestPin: false,
            travel: null
        }
    } else {
        const mq = normalized.mainQuest
        const missionList = (typeof window !== "undefined" && Array.isArray(window.MQ_ACT1_MISSIONS)) ? window.MQ_ACT1_MISSIONS : null
        const maxMission = missionList && missionList.length ? missionList.length : 286
        let rawIdx = Number.isInteger(mq.missionIndex) && mq.missionIndex >= 0
            ? mq.missionIndex
            : (Number.isInteger(mq.chapterIndex) && mq.chapterIndex > 0 ? Math.min(maxMission - 1, mq.chapterIndex) : 0)
        let repairedMissionId = typeof mq.missionId === "string" ? mq.missionId : null
        if (typeof mq.missionId === "string" && missionList) {
            const foundIdx = missionList.findIndex(m => m.id === mq.missionId)
            if (foundIdx >= 0) {
                rawIdx = foundIdx
            } else {
                const cutMatch = mq.missionId.match(/^t\d+-q(\d+)$/)
                const cutNum = cutMatch ? Number(cutMatch[1]) : 0
                if (cutNum > 0) {
                    const nextValidIdx = missionList.findIndex(m => m.num > cutNum)
                    rawIdx = nextValidIdx >= 0 ? nextValidIdx : (maxMission - 1)
                    repairedMissionId = missionList[rawIdx]?.id || mq.missionId
                    markRepaired()
                }
            }
        }
        let actOneSkipRepaired = Boolean(mq.actOneSkipRepaired)
        const m361Idx = missionList ? missionList.findIndex(m => m.num === 361) : 343
        const looksLikeM361Skip = rawIdx === 360 || (m361Idx >= 0 && rawIdx === m361Idx)
        const hasM360Log = Array.isArray(normalized.storyLog)
            && normalized.storyLog.some(e => typeof e?.message === "string" && /Quest #360 Complete/i.test(e.message))
        if (!actOneSkipRepaired && mq.actOneComplete && !mq.actFiveComplete && looksLikeM361Skip && !hasM360Log) {
            let restoreIdx = 70
            if (Array.isArray(normalized.storyLog)) {
                let highestDone = 0
                for (const entry of normalized.storyLog) {
                    const match = typeof entry?.message === "string"
                        ? entry.message.match(/Quest #(\d+) Complete/i)
                        : null
                    if (match) {
                        const qNum = Number(match[1])
                        if (Number.isInteger(qNum) && qNum >= 1 && qNum < 360 && qNum > highestDone) {
                            highestDone = qNum
                        }
                    }
                }
                if (highestDone >= 1) {
                    const nextIdx = missionList ? missionList.findIndex(m => m.num > highestDone) : -1
                    restoreIdx = nextIdx >= 0 ? nextIdx : Math.min(maxMission - 1, highestDone)
                }
            }
            rawIdx = restoreIdx
            repairedMissionId = (missionList && missionList[rawIdx]?.id)
                ? missionList[rawIdx].id
                : `t2-q${rawIdx + 1}`
            actOneSkipRepaired = true
            markRepaired()
        } else if (!actOneSkipRepaired && !looksLikeM361Skip) {
            actOneSkipRepaired = true
        }
        if (rawIdx > maxMission && !mq.actFiveComplete) {
            rawIdx = Math.min(maxMission - 1, rawIdx)
        }
        const mIdx = Math.min(maxMission, rawIdx)
        const stIdx = Number.isInteger(mq.stepIndex) && mq.stepIndex >= 0 && mq.stepIndex <= 4 ? mq.stepIndex : 0
        const chIdx = Number.isInteger(mq.chainIndex) && mq.chainIndex >= -2 ? mq.chainIndex : 0
        const clearedNodes = Array.isArray(mq.clearedNodeIds) ? mq.clearedNodeIds.filter(x => typeof x === "string") : []
        const actFiveDone = Boolean(mq.actFiveComplete || mIdx >= maxMission)
        const actDone = Boolean(actFiveDone || mIdx >= 70)
        const isFresh = mIdx === 0 && !actFiveDone && (normalized.realmIndex || 0) === 0 && (normalized.stage || 1) <= 1 && (normalized.currentCity || "mortal-village") === "mortal-village"
        const mvRevealed = Boolean(
            mq.mortalVillageRevealed
            || mIdx >= 1
            || actFiveDone
            || (normalized.realmIndex || 0) > 0
            || (normalized.currentCity && normalized.currentCity !== "mortal-village")
            || (typeof mq.mortalVillageRevealed !== "boolean" && !isFresh)
        )
        const ashenLearned = Boolean(mq.ashenDaoLearned || mIdx >= 58 || actFiveDone)
        const pX = Number.isFinite(mq.playerX) ? mq.playerX : (mvRevealed ? 16.5 : 14.5)
        const pY = Number.isFinite(mq.playerY) ? mq.playerY : (mvRevealed ? 22.0 : 22.8)
        const pProv = mq.playerProvinceId === null
            ? null
            : (typeof mq.playerProvinceId === "string" ? mq.playerProvinceId : (normalized.currentProvinceId || "mortal-village"))
        let trav = null
        if (isRecord(mq.travel) && Number.isFinite(mq.travel.fromX) && Number.isFinite(mq.travel.fromY) && Number.isFinite(mq.travel.toX) && Number.isFinite(mq.travel.toY) && Number.isFinite(mq.travel.daysRemaining) && mq.travel.daysRemaining > 0) {
            trav = {
                fromX: mq.travel.fromX,
                fromY: mq.travel.fromY,
                toX: mq.travel.toX,
                toY: mq.travel.toY,
                locId: typeof mq.travel.locId === "string" ? mq.travel.locId : "mortal-village",
                pinName: typeof mq.travel.pinName === "string" ? mq.travel.pinName : "Quest Pin",
                daysTotal: Number.isFinite(mq.travel.daysTotal) && mq.travel.daysTotal > 0 ? mq.travel.daysTotal : mq.travel.daysRemaining,
                daysRemaining: mq.travel.daysRemaining,
                missionNum: Number.isInteger(mq.travel.missionNum) ? mq.travel.missionNum : (mIdx + 1)
            }
        }
        const defeatedInfiltrators = Array.isArray(mq.defeatedInfiltrators)
            ? [...new Set(mq.defeatedInfiltrators.filter(x => typeof x === "string" && x.trim()))]
            : []
        const rescuedKidnapIds = Array.isArray(mq.rescuedKidnapIds)
            ? [...new Set(mq.rescuedKidnapIds.filter(x => typeof x === "string" && x.trim()))]
            : []
        normalized.mainQuest = {
            missionIndex: mIdx,
            missionId: repairedMissionId,
            stepIndex: stIdx,
            chainIndex: chIdx,
            clearedNodeIds: clearedNodes,
            activeNodeId: typeof mq.activeNodeId === "string" ? mq.activeNodeId : null,
            defeatedInfiltrators,
            rescuedKidnapIds,
            actOneComplete: actDone,
            actFiveComplete: actFiveDone,
            actOneSkipRepaired,
            mortalVillageRevealed: mvRevealed,
            ashenDaoLearned: ashenLearned,
            playerX: pX,
            playerY: pY,
            playerProvinceId: pProv,
            atQuestPin: Boolean(mq.atQuestPin && !trav),
            travel: trav
        }
    }
    if (typeof normalized.currentProvinceId !== "string") {
        normalized.currentProvinceId = normalized.currentCity || "mortal-village"
        if ("currentProvinceId" in data) markRepaired()
    }
    if (!isRecord(normalized.activeHerbExpedition)) {
        normalized.activeHerbExpedition = null
    }
    if (!isRecord(normalized.activeApothecaryBrew)) {
        normalized.activeApothecaryBrew = null
    }
    if (!isRecord(normalized.consumables)) {
        normalized.consumables = {}
    }
    if (!isRecord(normalized.consumablesConsumed)) {
        normalized.consumablesConsumed = {}
    }
    if (!isRecord(normalized.consumableBonuses)) {
        normalized.consumableBonuses = {...defaults.consumableBonuses}
    } else {
        normalized.consumableBonuses = {...defaults.consumableBonuses, ...normalized.consumableBonuses}
        for (const k of Object.keys(defaults.consumableBonuses)) {
            if (!Number.isFinite(normalized.consumableBonuses[k]) || normalized.consumableBonuses[k] < 0) {
                normalized.consumableBonuses[k] = 0
            }
        }
    }
    if (!Array.isArray(normalized.apothecaryHistory)) {
        normalized.apothecaryHistory = []
    } else {
        normalized.apothecaryHistory = typeof window.unpackApothecaryHistory === "function"
            ? window.unpackApothecaryHistory(normalized.apothecaryHistory)
            : fallbackUnpackApothecaryHistory(normalized.apothecaryHistory)
    }
    if (!isRecord(normalized.broker)) {
        normalized.broker = { standingXp: 0, cratesOpened: 0, salesCompleted: 0, bartersCompleted: 0, cities: {} }
    } else {
        const bSrc = normalized.broker
        const standingXp = Number.isFinite(Number(bSrc.standingXp)) && Number(bSrc.standingXp) >= 0 ? Math.floor(Number(bSrc.standingXp)) : 0
        const cratesOpened = Number.isFinite(Number(bSrc.cratesOpened)) && Number(bSrc.cratesOpened) >= 0 ? Math.floor(Number(bSrc.cratesOpened)) : 0
        const salesCompleted = Number.isFinite(Number(bSrc.salesCompleted)) && Number(bSrc.salesCompleted) >= 0 ? Math.floor(Number(bSrc.salesCompleted)) : 0
        const bartersCompleted = Number.isFinite(Number(bSrc.bartersCompleted)) && Number(bSrc.bartersCompleted) >= 0 ? Math.floor(Number(bSrc.bartersCompleted)) : 0
        const cities = isRecord(bSrc.cities) ? bSrc.cities : {}
        normalized.broker = { standingXp, cratesOpened, salesCompleted, bartersCompleted, cities }
    }
    ["blacksmithForges", "apothecaryBrewsCount", "shrineBlessingsCount", "shrineRerollsCount", "sectDeliveriesCompleted", "villagerQuestsCompleted"].forEach(key => {
        const val = Number(data[key])
        normalized[key] = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0
    })
    const cleanPop = {}
    if (isRecord(data.popularity)) {
        for (const [cityId, villagersObj] of Object.entries(data.popularity)) {
            if (!isRecord(villagersObj)) continue
            const cleanCity = {}
            for (const [vName, entry] of Object.entries(villagersObj)) {
                if (!isRecord(entry)) continue
                const rawFavor = Number(entry.favor)
                const favor = Number.isFinite(rawFavor)
                    ? Math.max(0, Math.min(100, Math.round(rawFavor * 100) / 100))
                    : 0
                const rawNext = Number(entry.next100GiftDay)
                const next100GiftDay = Number.isFinite(rawNext) && rawNext >= 0 ? Math.floor(rawNext) : 0
                let questSlots = null
                if (Array.isArray(entry.questSlots) && entry.questSlots.length === 3) {
                    const parsedSlots = entry.questSlots.map(s => {
                        if (!isRecord(s) || typeof s.questId !== "string") return null
                        const qIdx = Number.isInteger(s.qIdx) && s.qIdx >= 0 && s.qIdx < 1000 ? s.qIdx : 0
                        const qWin = Number.isFinite(Number(s.questWindow)) ? Math.floor(Number(s.questWindow)) : 0
                        const compWin = s.completedAtWindow !== null && s.completedAtWindow !== undefined && Number.isFinite(Number(s.completedAtWindow))
                            ? Math.floor(Number(s.completedAtWindow))
                            : null
                        return { questId: s.questId, qIdx, questWindow: qWin, completedAtWindow: compWin }
                    })
                    if (parsedSlots.every(Boolean)) questSlots = parsedSlots
                }
                cleanCity[vName] = {
                    favor,
                    claimed25Gift: Boolean(entry.claimed25Gift),
                    claimed50Gift: Boolean(entry.claimed50Gift),
                    claimed75Gift: Boolean(entry.claimed75Gift),
                    next100GiftDay,
                    questSlots,
                }
            }
            cleanPop[cityId] = cleanCity
        }
    }
    normalized.popularity = cleanPop
    normalized.tutorialCompleted = Boolean(data.tutorialCompleted)
    if (!isRecord(normalized.shrine)) {
        normalized.shrine = {
            bloodlineId: null,
            talentId: null,
            bloodlineRerolledThisLife: false,
            talentRerolledThisLife: false,
            pendingChoice: null,
            blessings: {},
        }
    } else {
        const sh = normalized.shrine
        const blId = Number.isInteger(sh.bloodlineId) && sh.bloodlineId >= 0 && sh.bloodlineId < 700 ? sh.bloodlineId : null
        const tlId = Number.isInteger(sh.talentId) && sh.talentId >= 0 && sh.talentId < 1000 ? sh.talentId : null
        const pending = isRecord(sh.pendingChoice)
            && ["bloodline", "talent"].includes(sh.pendingChoice.kind)
            && Number.isInteger(sh.pendingChoice.candidateId)
            && sh.pendingChoice.candidateId >= 0
            && ((sh.pendingChoice.kind === "bloodline" && sh.pendingChoice.candidateId < 700)
                || (sh.pendingChoice.kind === "talent" && sh.pendingChoice.candidateId < 1000))
            ? { kind: sh.pendingChoice.kind, candidateId: sh.pendingChoice.candidateId }
            : null
        const blessings = {}
        if (isRecord(sh.blessings)) {
            for (const [bId, rem] of Object.entries(sh.blessings)) {
                if (Number.isFinite(Number(rem)) && Number(rem) > 0) {
                    blessings[bId] = Number(rem)
                }
            }
        }
        normalized.shrine = {
            bloodlineId: blId,
            talentId: tlId,
            bloodlineRerolledThisLife: Boolean(sh.bloodlineRerolledThisLife),
            talentRerolledThisLife: Boolean(sh.talentRerolledThisLife),
            pendingChoice: pending,
            blessings,
        }
    }
    if (typeof data.bossDefeated !== "boolean") {
        normalized.bossDefeated = false
        if ("bossDefeated" in data) markRepaired()
    }
    if (!Number.isFinite(data.bossCooldownUntil) || data.bossCooldownUntil < 0) {
        normalized.bossCooldownUntil = 0
        if ("bossCooldownUntil" in data) markRepaired()
    }
    normalized.southernHerbs = {}
    if (isRecord(data.southernHerbs)) {
        for (const [key, val] of Object.entries(data.southernHerbs)) {
            if (Number.isFinite(val) && val > 0) normalized.southernHerbs[key] = Math.floor(val)
        }
    }
    normalized.southernPills = {}
    if (isRecord(data.southernPills)) {
        for (const [key, val] of Object.entries(data.southernPills)) {
            if (Number.isFinite(val) && val > 0) normalized.southernPills[key] = Math.floor(val)
        }
    }
    normalized.southernOwnedItems = Array.isArray(data.southernOwnedItems)
        ? data.southernOwnedItems.filter(name => typeof name === "string")
        : []
    normalized.sunWispQuestAccepted = data.sunWispQuestAccepted === true
    normalized.sunWispDefeated = data.sunWispDefeated === true
    normalized.malacorDefeated = data.malacorDefeated === true
    normalized.orochiDefeated = data.orochiDefeated === true
    normalized.mantaRayDefeated = data.mantaRayDefeated === true
    normalized.demonicLionNorthDefeated = data.demonicLionNorthDefeated === true
    normalized.demonicLionSouthDefeated = data.demonicLionSouthDefeated === true
    normalized.bossCooldowns = {}
    if (isRecord(data.bossCooldowns)) {
        for (const [k, v] of Object.entries(data.bossCooldowns)) {
            if (Number.isFinite(v) && v >= 0) normalized.bossCooldowns[k] = v
        }
    }
    normalized.sunWispCooldownUntil = (Number.isFinite(data.sunWispCooldownUntil) && data.sunWispCooldownUntil >= 0)
        ? data.sunWispCooldownUntil
        : 0
    normalized.southernHuntWins = (Number.isFinite(data.southernHuntWins) && data.southernHuntWins >= 0)
        ? Math.floor(data.southernHuntWins)
        : 0
    normalized.discoveredCombinations = isRecord(data.discoveredCombinations)
        ? data.discoveredCombinations
        : {}
    if (typeof data.gameCompleted !== "boolean") {
        normalized.gameCompleted = false
        if ("gameCompleted" in data) markRepaired()
    }
    if (!Number.isInteger(data.extremeEventWindow) || data.extremeEventWindow < -1) {
        normalized.extremeEventWindow = -1
    }
    if (!Array.isArray(data.extremeEventQueue)) {
        normalized.extremeEventQueue = []
    } else {
        normalized.extremeEventQueue = data.extremeEventQueue
            .filter(entry => isRecord(entry) && Number.isFinite(entry.day) && typeof entry.fired === "boolean")
            .slice(0, 4)
    }
    if (!["dark-merchant", "trickster-cultivator", "senior-cultivator"].includes(data.pendingExtremeEncounter)) {
        normalized.pendingExtremeEncounter = null
    } else {
        normalized.pendingExtremeEncounter = data.pendingExtremeEncounter
    }
    if (!Number.isFinite(data.extremeGapDaysRemaining) || data.extremeGapDaysRemaining < 0) {
        normalized.extremeGapDaysRemaining = 0
    }
    if (!Number.isFinite(data.minorEventCooldownDays) || data.minorEventCooldownDays < 0) {
        normalized.minorEventCooldownDays = 0
    }
    if (!isRecord(data.extremeEventCooldowns)) {
        normalized.extremeEventCooldowns = {}
    } else {
        normalized.extremeEventCooldowns = {}
        for (const [key, val] of Object.entries(data.extremeEventCooldowns)) {
            if (Number.isFinite(val) && val >= 0) normalized.extremeEventCooldowns[key] = val
        }
    }
    for (const key of ["tricksterXpBonus", "tricksterStrengthBonus", "tricksterVitalityBonus", "tricksterDodgeBonus"]) {
        if (!Number.isFinite(data[key]) || data[key] < 0) normalized[key] = 0
    }
    if (!Array.isArray(data.tricksterAnsweredRiddles)) {
        normalized.tricksterAnsweredRiddles = []
    } else {
        const seen = new Set()
        normalized.tricksterAnsweredRiddles = data.tricksterAnsweredRiddles
            .filter(idx => Number.isInteger(idx) && idx >= 0 && idx < 5000 && !seen.has(idx) && seen.add(idx))
    }
    if (!Number.isInteger(data.tricksterRiddleLoopCount) || data.tricksterRiddleLoopCount < 0) {
        normalized.tricksterRiddleLoopCount = 0
    }
    if (!Number.isInteger(data.darkMerchantDeclineCount) || data.darkMerchantDeclineCount < 0) {
        normalized.darkMerchantDeclineCount = 0
    } else if (data.darkMerchantDeclineCount > 7) {
        normalized.darkMerchantDeclineCount = 7
    }
    if (!isRecord(data.rebirthUpgrades)) {
        normalized.rebirthUpgrades = {...defaults.rebirthUpgrades}
        markRepaired()
    } else {
        normalized.rebirthUpgrades = {}
        rebirthUpgradeData.forEach(upgrade => {
            const level = data.rebirthUpgrades[upgrade.id]
            if (Number.isInteger(level) && level >= 0) {
                normalized.rebirthUpgrades[upgrade.id] = Math.min(maxRebirthUpgradeLevel, level)
                if (level > maxRebirthUpgradeLevel) markRepaired()
            } else {
                normalized.rebirthUpgrades[upgrade.id] = 0
                if (level !== undefined) markRepaired()
            }
        })
    }
    if (!Number.isInteger(data.lifespanStagesGranted) || data.lifespanStagesGranted < 0) {
        normalized.lifespanStagesGranted = normalized.realmIndex * 11 + normalized.stage - 1
        normalized.lifespanBonus += normalized.lifespanStagesGranted * 2
        if (normalized.lifespanStagesGranted > 0) markRepaired()
    }
    if (!Array.isArray(data.inventory)) {
        normalized.inventory = []
        markRepaired()
    } else {
        normalized.inventory = data.inventory.flatMap((item, index) => {
            const baseLookupRef = (isRecord(item) && isRecord(item.forged) && typeof item.forged.baseName === "string")
                ? item.forged.baseName
                : (item?.procRef || item?.name)
            const definition = isRecord(item) && resolveSaveRelicDefinition(baseLookupRef)
            if (!definition) {
                markRepaired()
                return []
            }
            const stats = isRecord(item.stats) ? item.stats : {}
            const isForged = isRecord(item.forged) && Number.isFinite(item.forged.level) && item.forged.level >= 1
            return [{
                ...item,
                procRef: typeof item.procRef === "string" ? item.procRef : definition.procRef,
                id: typeof item.id === "string" ? item.id : `${definition.name}-${index}-${Date.now()}`,
                equipped: item.equipped === true,
                description: typeof item.description === "string" ? item.description : definition.description,
                stats: {
                    strength: Number.isFinite(stats.strength) ? stats.strength : 0,
                    vitality: Number.isFinite(stats.vitality) ? stats.vitality : 0,
                    dodge: isForged && Number.isFinite(stats.dodge) ? stats.dodge : (definition.dodge || 0),
                    maxAge: Number.isFinite(stats.maxAge) ? stats.maxAge : 0,
                    xpMultiplier: isForged && Number.isFinite(stats.xpMultiplier) ? stats.xpMultiplier : (definition.xpMultiplier || 0),
                    epiphany: isForged && Number.isFinite(stats.epiphany) ? stats.epiphany : (definition.epiphany || 0),
                    flatQiPerSec: Number.isFinite(stats.flatQiPerSec) ? stats.flatQiPerSec : 0,
                    flatQiPerSecPerAge: Number.isFinite(stats.flatQiPerSecPerAge) ? stats.flatQiPerSecPerAge : 0,
                    hpRegen: isForged && Number.isFinite(stats.hpRegen) ? stats.hpRegen : (definition.hpRegen || 0),
                },
                tier: typeof item.tier === "string" ? item.tier : definition.tier,
                sellPrice: Number.isFinite(item.sellPrice) && item.sellPrice >= 0 ? item.sellPrice : definition.sellPrice,
            }]
        })
    }
    let equippedCount = 0
    normalized.inventory.forEach(item => {
        if (!item.equipped) return
        equippedCount += 1
        if (equippedCount > maxEquippedItems) {
            item.equipped = false
            markRepaired()
        }
    })
    for (const field of ["storyLog", "battleLog"]) {
        const entries = Array.isArray(data[field]) ? data[field] : []
        const filtered = entries.filter(entry => isRecord(entry) && Number.isFinite(entry.year)
            && typeof entry.message === "string"
            && (field !== "battleLog" || ["victory", "defeat"].includes(entry.result)))
            .map(entry => field === "battleLog" ? {...entry, item: typeof entry.item === "string" ? entry.item : null} : entry)
        normalized[field] = filtered.slice(0, maxLogEntries)
        if (normalized[field].length !== entries.length) markRepaired()
    }
    if (!Number.isFinite(data.nextRewardEventDay) || data.nextRewardEventDay < 0) {
        normalized.nextRewardEventDay = 0
        if ("nextRewardEventDay" in data) markRepaired()
    }
    if (!Array.isArray(data.marketOffers)) {
        normalized.marketOffers = []
        markRepaired()
    } else {
        const offeredItems = new Set()
        normalized.marketOffers = data.marketOffers.filter(offer => {
            if (!isRecord(offer) || typeof offer.id !== "string"
                || !resolveSaveRelicDefinition(offer.procRef || offer.itemName)
                || ("purchased" in offer && typeof offer.purchased !== "boolean")
                || offeredItems.has(offer.itemName)) return false
            offeredItems.add(offer.itemName)
            return true
        }).map(offer => ({...offer, purchased: offer.purchased === true})).slice(0, maxMarketOffers)
        if (normalized.marketOffers.length !== data.marketOffers.length) markRepaired()
    }
    if (normalized.days < firstMajorEventDay) {
        if (normalized.activeEventId || normalized.eventStartedAtDay || normalized.eventEndsAtDay) {
            normalized.activeEventId = null
            normalized.eventStartedAtDay = 0
            normalized.eventEndsAtDay = 0
            markRepaired()
        }
    } else if (normalized.activeEventId !== null
        && !majorEventData.some(event => event.id === normalized.activeEventId)) {
        normalized.activeEventId = null
        normalized.eventStartedAtDay = 0
        normalized.eventEndsAtDay = 0
        markRepaired()
    } else if (normalized.activeEventId) {
        if (!Number.isInteger(normalized.eventStartedAtDay)
            || !Number.isInteger(normalized.eventEndsAtDay)
            || normalized.eventStartedAtDay < 0
            || ![majorEventInterval, legacyMajorEventInterval]
                .includes(normalized.eventEndsAtDay - normalized.eventStartedAtDay)) {
            normalized.activeEventId = null
            normalized.eventStartedAtDay = 0
            normalized.eventEndsAtDay = 0
            markRepaired()
        } else if (normalized.eventEndsAtDay - normalized.eventStartedAtDay === legacyMajorEventInterval) {
            normalized.eventEndsAtDay = normalized.eventStartedAtDay + majorEventInterval
            markRepaired()
        }
    } else {
        normalized.eventStartedAtDay = 0
        normalized.eventEndsAtDay = 0
    }
    if (typeof normalized.autoSellDuplicates !== "boolean") {
        normalized.autoSellDuplicates = defaults.autoSellDuplicates
        markRepaired()
    }
    if (typeof normalized.autoActivities !== "boolean") {
        normalized.autoActivities = defaults.autoActivities
        markRepaired()
    }
    if (normalized.selectedEnemy !== null
        && (!enemyData.some(enemy => enemy.name === normalized.selectedEnemy)
            || !getCity(normalized.currentCity)?.enemies.includes(normalized.selectedEnemy)
            || normalized.travelDestination)) {
        normalized.selectedEnemy = null
        markRepaired()
    }
    delete normalized.activePath
    delete normalized.autoRecover

    return {data: normalized, repaired}
}

const SAVE_AES_PREFIX = "CR-AES1:"
const SAVE_AES_KEY_SEED = "CultivationRebirth::AshenSovereign::SaveKey::v1"
let saveCryptoKeyPromise = null

function bytesToBase64(bytes) {
    let binary = ""
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000))
    }
    return btoa(binary)
}

function base64ToBytes(base64) {
    const binary = atob(base64)
    return Uint8Array.from(binary, character => character.charCodeAt(0))
}

async function getSaveCryptoKey() {
    if (!globalThis.crypto?.subtle) {
        throw new Error("AES-256-GCM encryption requires a secure browser context (HTTPS or localhost).")
    }
    if (!saveCryptoKeyPromise) {
        const seedBytes = new TextEncoder().encode(SAVE_AES_KEY_SEED)
        saveCryptoKeyPromise = globalThis.crypto.subtle.digest("SHA-256", seedBytes)
            .then(hash => globalThis.crypto.subtle.importKey(
                "raw",
                hash,
                {name: "AES-GCM", length: 256},
                false,
                ["encrypt", "decrypt"],
            ))
    }
    return saveCryptoKeyPromise
}

async function encodeSaveCode(saveData) {
    const envelope = {
        format: saveFormatName,
        version: saveFormatVersion,
        data: saveData,
    }
    const plaintext = new TextEncoder().encode(JSON.stringify(envelope))
    const key = await getSaveCryptoKey()
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12))
    const ciphertext = new Uint8Array(await globalThis.crypto.subtle.encrypt(
        {name: "AES-GCM", iv},
        key,
        plaintext,
    ))
    const payload = new Uint8Array(iv.length + ciphertext.length)
    payload.set(iv, 0)
    payload.set(ciphertext, iv.length)
    return `${SAVE_AES_PREFIX}${bytesToBase64(payload)}`
}

async function decodeSaveCode(saveCode) {
    if (typeof saveCode !== "string" || !saveCode.trim()) {
        throw new Error("Select or paste a save backup first.")
    }

    const trimmed = saveCode.replace(/^\uFEFF/, "").trim()
    let decoded
    if (trimmed.startsWith(SAVE_AES_PREFIX)) {
        try {
            const payload = base64ToBytes(trimmed.slice(SAVE_AES_PREFIX.length).replace(/\s/g, ""))
            if (payload.length <= 12) {
                throw new Error("Corrupted AES payload.")
            }
            const iv = payload.subarray(0, 12)
            const ciphertext = payload.subarray(12)
            const key = await getSaveCryptoKey()
            const decrypted = await globalThis.crypto.subtle.decrypt(
                {name: "AES-GCM", iv},
                key,
                ciphertext,
            )
            decoded = JSON.parse(new TextDecoder().decode(new Uint8Array(decrypted)))
        } catch (error) {
            throw new Error("Unable to decrypt this AES-256-GCM save backup.")
        }
    } else if (trimmed.startsWith("{")) {
        try {
            decoded = JSON.parse(trimmed)
        } catch (error) {
            throw new Error("This is not a valid JSON save backup.")
        }
    } else {
        const base64 = trimmed.replace(/\s/g, "")
        try {
            const bytes = base64ToBytes(base64)
            decoded = JSON.parse(new TextDecoder().decode(bytes))
        } catch (error) {
            throw new Error("This is not a valid encrypted or legacy Base64 save backup.")
        }
    }

    if (isRecord(decoded) && decoded.format === saveFormatName) {
        if (decoded.version !== saveFormatVersion) {
            throw new Error(`Unsupported save format version: ${decoded.version}.`)
        }
        const normalized = normalizeGameSave(decoded.data)
        validateGameSave(normalized.data)
        return normalized.data
    }

    const normalized = normalizeGameSave(decoded)
    validateGameSave(normalized.data)
    return normalized.data
}

function setSaveStatus(message, isError = false) {
    const status = document.getElementById("saveStatus")
    if (!status) return
    status.textContent = message
    status.classList.toggle("error", isError)
}

function reportSaveError(action, error) {
    console.error(`Cultivation Rebirth could not ${action}:`, error)
    const message = error.message || "An unexpected storage error occurred."
    setSaveStatus(`Save error: ${message}`, true)
    showToast(`Save error: ${message}`, true)
}

async function saveGameData() {
    if (saveBlocked) return

    try {
        await writeSavedGameData(serializeGameData())
        setSaveStatus("Saved in this browser.")
    } catch (error) {
        reportSaveError("save your game", error)
    }
}

async function loadGameData() {
    try {
        const savedGameData = await readSavedGameData()
        if (savedGameData === null) {
            assignMethods()
            setSaveStatus("New game. Progress autosaves in this browser.")
            return
        }

        let parsedGameData
        if (typeof savedGameData === "string" && savedGameData.trimStart().startsWith("{")) {
            parsedGameData = JSON.parse(savedGameData)
        } else if (isRecord(savedGameData)) {
            parsedGameData = savedGameData
        } else {
            parsedGameData = await decodeSaveCode(savedGameData)
        }
        const normalized = normalizeGameSave(parsedGameData)
        validateGameSave(normalized.data)
        restoreGameData(normalized.data)
        if (typeof window.initBlacksmithState === "function") window.initBlacksmithState()
        if (normalized.repaired) {
            showToast("Recovered an older save and recalculated its unlock requirements.")
        }
        if (typeof savedGameData !== "string" || !savedGameData.trimStart().startsWith(SAVE_AES_PREFIX)) {
            await writeSavedGameData(serializeGameData())
        }
        setSaveStatus("Encrypted save loaded from this browser.")
    } catch (error) {
        saveBlocked = true
        if (freshGameData) gameData = JSON.parse(JSON.stringify(freshGameData))
        assignMethods()
        reportSaveError("load the saved game; import a valid save or reset the game to continue saving", error)
    }
}

async function resetGameData() {
    const previousSaveBlocked = saveBlocked
    saveBlocked = true
    try {
        await deleteSavedGameData()
        try {
            window.localStorage.removeItem(INTRO_STORY_SEEN_KEY)
            window.localStorage.removeItem("cultivationIntroStorySeen_v1")
        } catch (e) {
            // ignore storage restrictions
        }
        applyFreshResetInPlace()
    } catch (error) {
        saveBlocked = previousSaveBlocked
        reportSaveError("reset your game", error)
    }
}

let pendingImportSaveData = null

function configureSaveImport() {
    const fileInput = document.getElementById("saveFileInput")
    if (!fileInput) return
    fileInput.addEventListener("change", async () => {
        const [file] = fileInput.files || []
        try {
            if (file) await importGameData(file)
        } finally {
            fileInput.value = ""
            scheduleStaleFullscreenCheck()
        }
    })
    fileInput.addEventListener("cancel", () => {
        scheduleStaleFullscreenCheck()
    })
    const dialog = document.getElementById("importConfirmDialog")
    if (dialog) {
        dialog.addEventListener("close", () => {
            pendingImportSaveData = null
        })
    }
}

function openImportConfirmDialog(importedGameData) {
    pendingImportSaveData = importedGameData
    const dialog = document.getElementById("importConfirmDialog")
    const summary = document.getElementById("importConfirmSummary")
    if (!dialog || !summary) {
        confirmPendingImport()
        return
    }
    const realmName = cultivationRealms[importedGameData.realmIndex]?.name || "Qi Gathering"
    const ageYears = Math.max(0, Math.floor((importedGameData.days || 0) / 365))
    const rows = [
        ["Realm", realmName],
        ["Stage", `${importedGameData.stage || 1} / 12`],
        ["Mortal Age", `${format(ageYears)} yrs`],
        ["Dao Essence", format(Math.floor(importedGameData.daoEssence || 0))],
    ]
    summary.replaceChildren()
    rows.forEach(([label, value]) => {
        const cell = document.createElement("div")
        cell.className = "import-summary-cell"
        const labelEl = document.createElement("span")
        labelEl.className = "import-summary-label"
        labelEl.textContent = label
        const valueEl = document.createElement("span")
        valueEl.className = "import-summary-value"
        valueEl.textContent = value
        cell.append(labelEl, valueEl)
        summary.appendChild(cell)
    })
    if (typeof dialog.showModal === "function") {
        dialog.showModal()
    } else {
        dialog.setAttribute("open", "")
    }
}

function cancelPendingImport() {
    pendingImportSaveData = null
    const dialog = document.getElementById("importConfirmDialog")
    if (dialog?.open) dialog.close()
}

async function confirmPendingImport() {
    if (!pendingImportSaveData) return
    const importedGameData = pendingImportSaveData
    pendingImportSaveData = null
    const dialog = document.getElementById("importConfirmDialog")
    if (dialog?.open) dialog.close()
    const previousSaveBlocked = saveBlocked
    try {
        saveBlocked = true
        await writeSavedGameData(importedGameData)
        setSaveStatus("Save imported. Reloading…")
        showToast("Save imported. Reloading…")
        location.reload()
    } catch (error) {
        saveBlocked = previousSaveBlocked
        reportSaveError("import this save backup", error)
    }
}

async function importGameData(file) {
    const previousSaveBlocked = saveBlocked
    try {
        const saveCode = await file.text()
        const importedGameData = await decodeSaveCode(saveCode)
        openImportConfirmDialog(importedGameData)
    } catch (error) {
        saveBlocked = previousSaveBlocked
        reportSaveError("import this save backup", error)
    }
}

function recordFileTransferStart() {
    if (!getFullscreenElement()) return
    fileTransferAt = Date.now()
    fileTransferPreWidth = window.innerWidth
    fileTransferPreHeight = window.innerHeight
}

function openSaveFileImport() {
    recordFileTransferStart()
    document.getElementById("saveFileInput")?.click()
    scheduleStaleFullscreenCheck()
}

async function exportGameData() {
    recordFileTransferStart()
    try {
        const saveData = serializeGameData()
        await writeSavedGameData(saveData)
        const encryptedSave = await encodeSaveCode(saveData)
        const saveFile = new Blob([encryptedSave], {type: "text/plain"})
        const fileUrl = URL.createObjectURL(saveFile)
        const download = document.createElement("a")
        download.href = fileUrl
        download.download = `cultivation-rebirth-save-${new Date().toISOString().slice(0, 10)}.txt`
        document.body.appendChild(download)
        download.click()
        download.remove()
        setTimeout(() => URL.revokeObjectURL(fileUrl), 1000)
        setSaveStatus("Save exported successfully as a .txt backup.")
        scheduleStaleFullscreenCheck()
    } catch (error) {
        reportSaveError("export your game", error)
    }
}
