// Achievements: `stat` reads a number from the game state, `target` is the goal.
// Reward: `coins` is expressed as a multiple of the current boss loot, `dmgPct` is a permanent damage bonus.

const s = (path) => (state) => path.split('.').reduce((o, k) => o?.[k], state) ?? 0

export const ACHIEVEMENTS = [
  { id: 'first_blood', icon: 'skull', name: 'First Blood', desc: 'Defeat your first boss.', stat: s('stats.bossesDefeated'), target: 1, reward: { coins: 3, dmgPct: 1 } },
  { id: 'slayer_10', icon: 'skull', name: 'Apprentice Slayer', desc: 'Defeat 10 bosses.', stat: s('stats.bossesDefeated'), target: 10, reward: { coins: 6, dmgPct: 2 } },
  { id: 'slayer_50', icon: 'sword', name: 'Veteran Slayer', desc: 'Defeat 50 bosses.', stat: s('stats.bossesDefeated'), target: 50, reward: { coins: 10, dmgPct: 4 } },
  { id: 'slayer_250', icon: 'crown', name: 'Legendary Slayer', desc: 'Defeat 250 bosses.', stat: s('stats.bossesDefeated'), target: 250, reward: { coins: 20, dmgPct: 8 } },

  { id: 'click_100', icon: 'pointer', name: 'Warming Up', desc: 'Click 100 times.', stat: s('stats.totalClicks'), target: 100, reward: { coins: 2, dmgPct: 1 } },
  { id: 'click_1000', icon: 'pointer', name: 'Finger Workout', desc: 'Click 1,000 times.', stat: s('stats.totalClicks'), target: 1000, reward: { coins: 6, dmgPct: 2 } },
  { id: 'click_10000', icon: 'pointer', name: 'Carpal Tunnel', desc: 'Click 10,000 times.', stat: s('stats.totalClicks'), target: 10000, reward: { coins: 15, dmgPct: 5 } },

  { id: 'stage_5', icon: 'flag', name: 'Rising Hero', desc: 'Defeat the 5th boss.', stat: s('stats.highestStage'), target: 5, reward: { coins: 4, dmgPct: 2 } },
  { id: 'stage_10', icon: 'trophy', name: 'Overlord Slain', desc: 'Defeat The Final Overlord.', stat: s('stats.highestStage'), target: 10, reward: { coins: 10, dmgPct: 5 } },
  { id: 'stage_25', icon: 'crown', name: 'Into the Endless', desc: 'Defeat boss level 25.', stat: s('stats.highestStage'), target: 25, reward: { coins: 15, dmgPct: 6 } },
  { id: 'stage_50', icon: 'crown', name: 'Beyond Mortality', desc: 'Defeat boss level 50.', stat: s('stats.highestStage'), target: 50, reward: { coins: 25, dmgPct: 10 } },

  { id: 'crit_50', icon: 'burst', name: 'Critical Thinker', desc: 'Land 50 critical hits.', stat: s('stats.crits'), target: 50, reward: { coins: 3, dmgPct: 1 } },
  { id: 'crit_500', icon: 'burst', name: 'Crit Machine', desc: 'Land 500 critical hits.', stat: s('stats.crits'), target: 500, reward: { coins: 10, dmgPct: 4 } },

  { id: 'coins_1k', icon: 'coin', name: 'Pocket Change', desc: 'Earn 1,000 coins in total.', stat: s('stats.totalCoins'), target: 1000, reward: { coins: 2, dmgPct: 1 } },
  { id: 'coins_100k', icon: 'gem', name: 'Dragon Hoard', desc: 'Earn 100,000 coins in total.', stat: s('stats.totalCoins'), target: 100000, reward: { coins: 6, dmgPct: 3 } },
  { id: 'coins_10m', icon: 'gem', name: 'Kingdom Treasury', desc: 'Earn 10,000,000 coins in total.', stat: s('stats.totalCoins'), target: 10000000, reward: { coins: 12, dmgPct: 6 } },

  { id: 'combo_25', icon: 'chain', name: 'On a Roll', desc: 'Reach a 25-hit combo.', stat: s('stats.maxCombo'), target: 25, reward: { coins: 3, dmgPct: 1 } },
  { id: 'combo_100', icon: 'chain', name: 'Unstoppable', desc: 'Reach a 100-hit combo.', stat: s('stats.maxCombo'), target: 100, reward: { coins: 8, dmgPct: 4 } },

  { id: 'abilities_10', icon: 'wand', name: 'Apprentice Mage', desc: 'Cast abilities 10 times.', stat: s('stats.abilitiesUsed'), target: 10, reward: { coins: 4, dmgPct: 2 } },
  { id: 'abilities_100', icon: 'wand', name: 'Archmage', desc: 'Cast abilities 100 times.', stat: s('stats.abilitiesUsed'), target: 100, reward: { coins: 10, dmgPct: 5 } },

  { id: 'level_5', icon: 'star', name: 'Seasoned', desc: 'Reach player level 5.', stat: (st) => st.level, target: 5, reward: { coins: 3, dmgPct: 1 } },
  { id: 'level_15', icon: 'star', name: 'Champion', desc: 'Reach player level 15.', stat: (st) => st.level, target: 15, reward: { coins: 8, dmgPct: 4 } },
  { id: 'level_30', icon: 'star', name: 'Mythbreaker', desc: 'Reach player level 30.', stat: (st) => st.level, target: 30, reward: { coins: 15, dmgPct: 8 } },

  { id: 'damage_10k', icon: 'sword', name: 'Heavy Hitter', desc: 'Deal 10,000 total damage.', stat: s('stats.totalDamage'), target: 10000, reward: { coins: 3, dmgPct: 1 } },
  { id: 'damage_1m', icon: 'sword', name: 'Cataclysm', desc: 'Deal 1,000,000 total damage.', stat: s('stats.totalDamage'), target: 1000000, reward: { coins: 8, dmgPct: 3 } },
  { id: 'damage_1b', icon: 'sword', name: 'World Ender', desc: 'Deal 1,000,000,000 total damage.', stat: s('stats.totalDamage'), target: 1000000000, reward: { coins: 16, dmgPct: 7 } },

  { id: 'shopper_30', icon: 'shop', name: 'Armory Regular', desc: 'Buy 30 upgrades.', stat: s('stats.upgradesBought'), target: 30, reward: { coins: 4, dmgPct: 2 } },
  { id: 'shopper_150', icon: 'shop', name: 'Master Blacksmith', desc: 'Buy 150 upgrades.', stat: s('stats.upgradesBought'), target: 150, reward: { coins: 10, dmgPct: 5 } },
  {
    id: 'all_abilities',
    icon: 'book',
    name: 'Spellbook Complete',
    desc: 'Unlock all three special abilities.',
    stat: (st) => Object.values(st.abilities).filter((a) => a.unlocked).length,
    target: 3,
    reward: { coins: 8, dmgPct: 4 },
  },
]

export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]))
