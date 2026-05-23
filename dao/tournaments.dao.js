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

const createTournament = async (req, res) => {
  try {
    const { gameId } = req.params;
    const {
      name,
      gameName,
      startDate,
      status,
      maxTeams
    } = req.body;

    if (!name || !gameName || !startDate || !status || maxTeams === undefined) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const tournamentData = {
      name,
      gameId,
      gameName,
      startDate: new Date(startDate),
      status,
      maxTeams: Number(maxTeams)
    };

    const documentRef = await db
      .collection("tournaments")
      .add(tournamentData);

    res.status(201).json({
      id: documentRef.id,
      ...serializeData(tournamentData)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getInProgressTournamentsByGame = async (req, res) => {
  try {
    const { gameId } = req.params;

    const snapshot = await db
      .collection("tournaments")
      .where("gameId", "==", gameId)
      .where("status", "==", "in_progress")
      .orderBy("startDate", "asc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addTeamTournamentParticipation = async (req, res) => {
  try {
    const { teamId } = req.params;
    const {
      tournamentId,
      tournamentName,
      gameId,
      gameName,
      startDate,
      finalResult,
      placement
    } = req.body;

    if (
      !tournamentId ||
      !tournamentName ||
      !gameId ||
      !gameName ||
      !startDate ||
      !finalResult ||
      placement === undefined
    ) {
      return res.status(400).json({ error: "Bad Request" });
    }

    const participationData = {
      teamId,
      tournamentId,
      tournamentName,
      gameId,
      gameName,
      startDate: new Date(startDate),
      finalResult,
      placement: Number(placement)
    };

    const documentRef = await db
      .collection("teams")
      .doc(teamId)
      .collection("tournamentParticipations")
      .add(participationData);

    res.status(201).json({
      id: documentRef.id,
      ...serializeData(participationData)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTournamentHistoryByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;

    const snapshot = await db
      .collection("teams")
      .doc(teamId)
      .collection("tournamentParticipations")
      .orderBy("startDate", "desc")
      .get();

    res.json(mapSnapshot(snapshot));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createTournament,
  getInProgressTournamentsByGame,
  addTeamTournamentParticipation,
  getTournamentHistoryByTeam
};