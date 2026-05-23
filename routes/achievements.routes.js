const express = require("express");

const router = express.Router();
const achievementDao = require("../dao/achievements.dao");

router.post("/", achievementDao.createAchievement);
router.get("/combat", achievementDao.getCombatAchievements);

router.post("/players/:playerId/unlocked", achievementDao.addUnlockedAchievement);
router.get("/players/:playerId/unlocked", achievementDao.getUnlockedAchievementsByPlayer);

module.exports = router;