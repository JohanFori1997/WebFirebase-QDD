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

const addTrackToAlbum = async (req, res) => {
  try {
    const { albumId } = req.params;
    const {
      title,
      durationSeconds,
      trackNumber,
      artistId,
      artistName
    } = req.body;

    if (
      !title ||
      durationSeconds === undefined ||
      trackNumber === undefined ||
      !artistId ||
      !artistName
    ) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const trackData = {
      albumId,
      title,
      durationSeconds: Number(durationSeconds),
      trackNumber: Number(trackNumber),
      artistId,
      artistName
    };

    const documentRef = await db
      .collection("albums")
      .doc(albumId)
      .collection("tracks")
      .add(trackData);

    res.status(201).json({
      id: documentRef.id,
      ...trackData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTracksByAlbum = async (req, res) => {
  try {
    const { albumId } = req.params;

    const snapshot = await db
      .collection("albums")
      .doc(albumId)
      .collection("tracks")
      .orderBy("trackNumber", "asc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addFavoriteSong = async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      songId,
      title,
      artistId,
      artistName,
      albumId,
      albumTitle,
      albumCoverUrl,
      addedAt
    } = req.body;

    if (
      !songId ||
      !title ||
      !artistId ||
      !artistName ||
      !albumId ||
      !albumTitle ||
      !albumCoverUrl
    ) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const favoriteSongData = {
      userId,
      songId,
      title,
      artistId,
      artistName,
      albumId,
      albumTitle,
      albumCoverUrl,
      addedAt: addedAt ? new Date(addedAt) : new Date()
    };

    const documentRef = await db
      .collection("users")
      .doc(userId)
      .collection("favoriteSongs")
      .add(favoriteSongData);

    res.status(201).json({
      id: documentRef.id,
      ...serializeData(favoriteSongData)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getFavoriteSongsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const snapshot = await db
      .collection("users")
      .doc(userId)
      .collection("favoriteSongs")
      .orderBy("addedAt", "desc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  addTrackToAlbum,
  getTracksByAlbum,
  addFavoriteSong,
  getFavoriteSongsByUser
};