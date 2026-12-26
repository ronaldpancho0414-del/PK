function getDiminishingBonusUnits(level) {
    const lvl = Math.max(0, Number(level) || 0)
    if (lvl <= 10) return lvl
    // Past stage 10: derivative is 10 / lvl, so at stage 50 it takes 5 stages per +1 unit, at 100 it takes 10 stages, etc.
    return 10 + 10 * Math.log(lvl / 10)
}

class Task {
    constructor(baseData) {
        this.baseData = baseData
        this.name = baseData.name
        this.level = 0
        this.maxLevel = 0
        this.xp = 0
        this.isSkipped = false

        this.xpMultipliers = []
        this.xpSkillBonusFns = []
        this.xpItemBonusFns = []
    }

    getMaxXp() {
        const level = Math.max(0, this.level || 0)
        const scale = level <= 60
            ? Math.pow(1.015, level)
            : Math.pow(1.015, 60) * Math.pow(1.010, Math.min(level - 60, 40000))
        const maxXp = Math.round(this.baseData.maxXp * (level + 1) * scale)
        if (!Number.isFinite(maxXp) || maxXp <= 0) return 1e300
        return Math.min(1e300, maxXp)
    }

    getXpLeft() {
        return Math.max(0, Math.round(this.getMaxXp() - this.xp))
    }

    getMaxLevelMultiplier() {
        var maxLevelMultiplier = 1 + (3 * this.maxLevel) / (this.maxLevel + 80)
        return maxLevelMultiplier
    }

    getXpGain() {
        const eventMultiplier = this instanceof Job
            ? getMajorEventMultiplier("jobXpMultiplier")
            : getMajorEventMultiplier("skillXpMultiplier")
        const skillPool = Array.isArray(this.xpSkillBonusFns) && this.xpSkillBonusFns.length
            ? Math.max(0.1, 1 + this.xpSkillBonusFns.reduce((sum, fn) => sum + ((fn() || 1) - 1), 0))
            : 1
        const itemPool = Array.isArray(this.xpItemBonusFns) && this.xpItemBonusFns.length
            ? Math.max(0.1, 1 + this.xpItemBonusFns.reduce((sum, fn) => sum + ((fn() || 1) - 1), 0))
            : 1
        return applyMultipliers(10, this.xpMultipliers) * skillPool * itemPool * eventMultiplier
    }

    increaseXp() {
        this.xp += applySpeed(this.getXpGain())
        let maxXp = this.getMaxXp()
        if (!Number.isFinite(maxXp) || maxXp <= 0) return
        if (this.xp >= maxXp) {
            var excess = this.xp - maxXp
            let safety = 0
            while (excess >= 0 && safety < 1000) {
                this.level += 1
                maxXp = this.getMaxXp()
                if (!Number.isFinite(maxXp) || maxXp <= 0) {
                    this.xp = 0
                    return
                }
                excess -= maxXp
                safety += 1
            }
            this.xp = excess >= 0 ? Math.max(0, maxXp - 1) : Math.max(0, maxXp + excess)
        }
    }
}

class Job extends Task {
    constructor(baseData) {
        super(baseData)
        this.incomeMultipliers = [
        ]
    }

    getLevelMultiplier() {
        var levelMultiplier = 1 + Math.log10(this.level + 1)
        return levelMultiplier
    }

    getIncome() {
        return applyMultipliers(this.baseData.income, this.incomeMultipliers)
            * spiritStoneEarningsMultiplier
            * getMajorEventMultiplier("jobIncomeMultiplier")
    }
}

class Skill extends Task {
    constructor(baseData) {
        super(baseData)
    }

    getEffect() {
        const units = getDiminishingBonusUnits(this.level)
        if (this.baseData.qiBonus) {
            return 1 + this.baseData.qiBonus + 0.01 * units
        }
        if (this.baseData.effect < 0) {
            return 1 / (1 + Math.abs(this.baseData.effect) * 3 * units)
        }
        return 1 + this.baseData.effect * units
    }

    getEffectDescription() {
        const fmt = val => (typeof format === "function" ? format(val) : val)
        const fmtPct = pct => {
            if (pct >= 1000) return fmt(pct)
            if (this.level >= 150) return pct.toFixed(2)
            return pct.toFixed(1)
        }
        const effect = this.getEffect()
        const percent = Math.abs(effect - 1) * 100
        if (this.baseData.qiBonus) {
            return `Qi +${fmtPct(percent)}%`
        }
        if (this.baseData.regionalPassiveText) {
            return this.baseData.regionalPassiveText(this.level, percent, fmtPct)
        }
        if (this.name === "Strength") {
            return `Strength +${fmt(this.level)} · Sect-job income +${fmtPct(percent)}%`
        }
        if (this.name === "Time warping") {
            return `Time Array ×${effect >= 1000 ? fmt(effect) : effect.toFixed(2)}`
        }
        if (this.baseData.description === "Expenses" || ["Bargaining", "Intimidation"].includes(this.name)) {
            return `Upkeep −${fmtPct(percent)}%`
        }
        if (["Immortality", "Super immortality", "Golden Elixir Craft", "Starlight Marrow"].includes(this.name)) {
            return `Max Age ×${effect >= 1000 ? fmt(effect) : effect.toFixed(2)}`
        }
        if (["Evil control", "Blood meditation"].includes(this.name)) {
            return `Demonic Qi ×${effect >= 1000 ? fmt(effect) : effect.toFixed(2)}`
        }
        if (this.name === "Demon's wealth") {
            return `Job income +${fmtPct(percent)}%`
        }
        return `${this.baseData.description}: +${fmtPct(percent)}%`
    }
}

class Item {
    constructor(baseData) {
        this.baseData = baseData
        this.name = baseData.name
        this.expenseMultipliers = [

        ]
    }

    getEffect() {
        if (gameData.currentProperty != this && !gameData.currentMisc.includes(this)) return 1
        var effect = this.baseData.effect
        return effect
    }

    getEffectDescription() {
        const fmt = val => (typeof format === "function" ? format(val) : val)
        var description = this.baseData.description
        if (itemCategories["Properties"].includes(this.name)) description = "All XP"
        const percent = Math.round((this.baseData.effect - 1) * 100)
        return `${description}: +${fmt(percent)}% while equipped`
    }

    getExpense() {
        const reduction = typeof getCombinedUpkeepMultiplier === "function"
            ? getCombinedUpkeepMultiplier(false)
            : 1
        return Math.max(0, this.baseData.expense * reduction)
    }
}

class Requirement {
    constructor(elements, requirements) {
        this.elements = elements
        this.requirements = requirements
        this.completed = false
    }

    isCompleted() {
        if (this.completed) {return true}
        for (var requirement of this.requirements) {
            if (!this.getCondition(requirement)) {
                return false
            }
        }
        this.completed = true
        return true
    }
}

class TaskRequirement extends Requirement {
    constructor(elements, requirements) {
        super(elements, requirements)
        this.type = "task"
    }

    getCondition(requirement) {
        return gameData.taskData[requirement.task].level >= requirement.requirement
    }
}

class CoinRequirement extends Requirement {
    constructor(elements, requirements) {
        super(elements, requirements)
        this.type = "coins"
    }

    getCondition(requirement) {
        return gameData.coins >= requirement.requirement
    }
}

class AgeRequirement extends Requirement {
    constructor(elements, requirements) {
        super(elements, requirements)
        this.type = "age"
    }

    getCondition(requirement) {
        return daysToYears(gameData.days) >= requirement.requirement
    }
}

class EvilRequirement extends Requirement {
    constructor(elements, requirements) {
        super(elements, requirements)
        this.type = "evil"
    }

    getCondition(requirement) {
        return gameData.evil >= requirement.requirement
    }
}

class CultivationRequirement extends Requirement {
    constructor(elements, requirements) {
        super(elements, requirements)
        this.type = "cultivation"
    }

    getCondition(requirement) {
        return gameData.realmIndex > requirement.realm
            || (gameData.realmIndex === requirement.realm && gameData.stage >= requirement.stage)
    }
}

class RebirthRequirement extends Requirement {
    constructor(elements, requirements) {
        super(elements, requirements)
        this.type = "rebirth"
    }

    getCondition(requirement) {
        if ("majorRebirth" in requirement) {
            return Array.isArray(gameData.majorRebirthsCompleted)
                && gameData.majorRebirthsCompleted.includes(requirement.majorRebirth)
        }
        if ("task" in requirement) {
            return (gameData.taskData[requirement.task]?.level || 0) >= requirement.requirement
        }
        if ("realm" in requirement) {
            return gameData.realmIndex > requirement.realm
                || (gameData.realmIndex === requirement.realm && gameData.stage >= (requirement.stage || 1))
        }
        if ("coins" in requirement) {
            return gameData.coins >= requirement.coins
        }
        return false
    }
}