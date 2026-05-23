const express = require("express");

const router = express.Router();
const tournamentDao = require("../dao/tournaments.dao");

router.post("/games/:gameId", tournamentDao.createTournament);
router.get("/games/:gameId/in-progress", tournamentDao.getInProgressTournamentsByGame);

router.post("/teams/:teamId/history", tournamentDao.addTeamTournamentParticipation);
router.get("/teams/:teamId/history", tournamentDao.getTournamentHistoryByTeam);

module.exports = router;