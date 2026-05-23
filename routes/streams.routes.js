const express = require("express");

const router = express.Router();
const streamDao = require("../dao/streams.dao");

router.get("/games/:gameId/active", streamDao.getActiveStreamsByGame);
router.post("/games/:gameId/active", streamDao.createActiveStream);

router.get("/users/:userId/history", streamDao.getStreamHistoryByUser);
router.post("/users/:userId/history", streamDao.addStreamHistory);

module.exports = router;