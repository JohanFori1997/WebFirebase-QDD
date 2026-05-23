const db = require("../services/firebase.service");

const mapSnapshot = (snapshot) => {
  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data()
  }));
};

const createAchievement = async (req, res) => {
  try {
    const { name, description, category, rarity, rarityRank } = req.body;

    if (!name || !description || !category || !rarity || rarityRank === undefined) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const achievementData = {
      name,
      description,
      category,
      rarity,
      rarityRank: Number(rarityRank)
    };

    const documentRef = await db
      .collection("achievements")
      .add(achievementData);

    res.status(201).json({
      id: documentRef.id,
      ...achievementData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getCombatAchievements = async (req, res) => {
  try {
    const snapshot = await db
      .collection("achievements")
      .where("category", "==", "combat")
      .orderBy("rarityRank", "desc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addUnlockedAchievement = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { achievementId, achievementName, rarity, rarityRank, unlockedAt, category } = req.body;

    if (!achievementId || !achievementName || !rarity || rarityRank === undefined || !category) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const unlockedAchievementData = {
      achievementId,
      achievementName,
      playerId,
      rarity,
      rarityRank: Number(rarityRank),
      category,
      unlockedAt: unlockedAt ? new Date(unlockedAt) : new Date()
    };

    const documentRef = await db
      .collection("players")
      .doc(playerId)
      .collection("unlockedAchievements")
      .add(unlockedAchievementData);

    res.status(201).json({
      id: documentRef.id,
      ...unlockedAchievementData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUnlockedAchievementsByPlayer = async (req, res) => {
  try {
    const { playerId } = req.params;

    const snapshot = await db
      .collection("players")
      .doc(playerId)
      .collection("unlockedAchievements")
      .orderBy("unlockedAt", "desc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createAchievement,
  getCombatAchievements,
  addUnlockedAchievement,
  getUnlockedAchievementsByPlayer
};