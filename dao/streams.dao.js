const db = require("../services/firebase.service");

const mapSnapshot = (snapshot) => {
  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data()
  }));
};

const getActiveStreamsByGame = async (req, res) => {
  try {
    const { gameId } = req.params;

    const snapshot = await db
      .collection("games")
      .doc(gameId)
      .collection("activeStreams")
      .orderBy("viewerCount", "desc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createActiveStream = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { title, userId, userName, viewerCount, startedAt } = req.body;

    if (!title || !userId || !userName) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const streamData = {
      title,
      gameId,
      userId,
      userName,
      viewerCount: Number(viewerCount || 0),
      startedAt: startedAt ? new Date(startedAt) : new Date(),
      status: "active"
    };

    const documentRef = await db
      .collection("games")
      .doc(gameId)
      .collection("activeStreams")
      .add(streamData);

    res.status(201).json({
      id: documentRef.id,
      ...streamData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getStreamHistoryByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const snapshot = await db
      .collection("users")
      .doc(userId)
      .collection("streamHistory")
      .orderBy("streamedAt", "desc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addStreamHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { title, durationSeconds, streamedAt, gameId, gameName } = req.body;

    if (!title || durationSeconds === undefined || !gameId || !gameName) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const historyData = {
      title,
      userId,
      gameId,
      gameName,
      durationSeconds: Number(durationSeconds),
      streamedAt: streamedAt ? new Date(streamedAt) : new Date()
    };

    const documentRef = await db
      .collection("users")
      .doc(userId)
      .collection("streamHistory")
      .add(historyData);

    res.status(201).json({
      id: documentRef.id,
      ...historyData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getActiveStreamsByGame,
  createActiveStream,
  getStreamHistoryByUser,
  addStreamHistory
};