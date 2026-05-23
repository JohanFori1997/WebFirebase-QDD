const db = require("../services/firebase.service");

const serializeValue = (value) => {
  if (value && typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return value;
};

const serializeData = (data) => {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, serializeValue(value)])
  );
};

const mapSnapshot = (snapshot) => {
  return snapshot.docs.map((document) => ({
    id: document.id,
    ...serializeData(document.data())
  }));
};

const addGameReview = async (req, res) => {
  try {
    const { gameId } = req.params;
    const {
      gameName,
      userId,
      userName,
      score,
      text,
      platform,
      createdAt
    } = req.body;

    if (
      !gameName ||
      !userId ||
      !userName ||
      score === undefined ||
      !text ||
      !platform
    ) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const reviewData = {
      gameId,
      gameName,
      userId,
      userName,
      score: Number(score),
      text,
      platform,
      createdAt: createdAt ? new Date(createdAt) : new Date()
    };

    const documentRef = await db
      .collection("reviews")
      .add(reviewData);

    res.status(201).json({
      id: documentRef.id,
      ...serializeData(reviewData)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getRecentPcReviewsByGame = async (req, res) => {
  try {
    const { gameId } = req.params;

    const snapshot = await db
      .collection("reviews")
      .where("gameId", "==", gameId)
      .where("platform", "==", "PC")
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addUserReview = async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      reviewId,
      gameId,
      gameName,
      platform,
      score,
      textPreview,
      createdAt
    } = req.body;

    if (
      !reviewId ||
      !gameId ||
      !gameName ||
      !platform ||
      score === undefined ||
      !textPreview
    ) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const userReviewData = {
      reviewId,
      userId,
      gameId,
      gameName,
      platform,
      score: Number(score),
      textPreview,
      createdAt: createdAt ? new Date(createdAt) : new Date()
    };

    const documentRef = await db
      .collection("users")
      .doc(userId)
      .collection("reviews")
      .add(userReviewData);

    res.status(201).json({
      id: documentRef.id,
      ...serializeData(userReviewData)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getReviewsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const snapshot = await db
      .collection("users")
      .doc(userId)
      .collection("reviews")
      .orderBy("score", "desc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  addGameReview,
  getRecentPcReviewsByGame,
  addUserReview,
  getReviewsByUser
};