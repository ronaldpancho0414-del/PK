class Task {
    constructor(baseData) {
        this.baseData = baseData
        this.name = baseData.name
        this.level = 0
        this.maxLevel = 0
        this.xp = 0

        this.xpMultipliers = [
        ]
    }

    getMaxXp() {
        var maxXp = Math.round(this.baseData.maxXp * (this.level + 1) * Math.pow(1.01, this.level))
        return maxXp
    }

    getXpLeft() {
        return Math.round(this.getMaxXp() - this.xp)
    }

    getMaxLevelMultiplier() {
        var maxLevelMultiplier = 1 + (5 * this.maxLevel) / (this.maxLevel + 50)
        return maxLevelMultiplier
    }

    getXpGain() {
        const eventMultiplier = this instanceof Job
            ? getMajorEventMultiplier("jobXpMultiplier")
            : getMajorEventMultiplier("skillXpMultiplier")
        return applyMultipliers(10, this.xpMultipliers) * eventMultiplier
    }

    increaseXp() {
        const maxLvl = ["Bargaining", "Intimidation"].includes(this.name) ? 65 : Infinity
        if (this.level >= maxLvl) {
            this.level = maxLvl
            this.xp = this.getMaxXp()
            return
        }
        this.xp += applySpeed(this.getXpGain())
        if (this.xp >= this.getMaxXp()) {
            var excess = this.xp - this.getMaxXp()
            while (excess >= 0) {
                this.level += 1
                if (this.level >= maxLvl) {
                    this.level = maxLvl
                    excess = 0
                    break
                }
                excess -= this.getMaxXp()
            }
            this.xp = this.level >= maxLvl ? this.getMaxXp() : (this.getMaxXp() + excess)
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
        var effect = 1 + this.baseData.effect * this.level
        return effect
    }

    getEffectDescription() {
        const fmt = val => (typeof format === "function" ? format(val) : val)
        if (this.baseData.qiBonus) {
            return `Qi +${fmt(Math.round(this.baseData.qiBonus * 100))}%`
        }
        if (this.baseData.regionalPassiveText) {
            const pct = Math.round((this.getEffect() - 1) * 100)
            return this.baseData.regionalPassiveText(this.level, pct)
        }
        const effect = this.getEffect()
        const percent = Math.round(Math.abs(effect - 1) * 100)
        if (this.name === "Strength") {
            return `Strength +${fmt(this.level)} · Sect-job income +${fmt(this.level)}%`
        }
        if (this.name === "Time warping") {
            return `Time Array ×${effect >= 1000 ? fmt(effect) : effect.toFixed(2)}`
        }
        if (this.baseData.description === "Expenses" || ["Bargaining", "Intimidation"].includes(this.name)) {
            return `Upkeep −${fmt(percent)}%`
        }
        if (["Immortality", "Super immortality", "Golden Elixir Craft", "Starlight Marrow"].includes(this.name)) {
            return `Max Age ×${effect >= 1000 ? fmt(effect) : effect.toFixed(2)}`
        }
        if (["Evil control", "Blood meditation"].includes(this.name)) {
            return `Demonic Qi ×${effect >= 1000 ? fmt(effect) : effect.toFixed(2)}`
        }
        if (this.name === "Demon's wealth") {
            const pct = this.level * 0.2
            return `Job income +${pct >= 1000 ? fmt(pct) : pct.toFixed(1)}%`
        }
        return `${this.baseData.description}: +${fmt(percent)}%`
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
        return applyMultipliers(this.baseData.expense, this.expenseMultipliers)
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