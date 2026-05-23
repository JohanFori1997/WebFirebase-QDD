const express = require("express");

const router = express.Router();
const reviewDao = require("../dao/reviews.dao");

router.post("/games/:gameId", reviewDao.addGameReview);
router.get("/games/:gameId/platform/pc", reviewDao.getRecentPcReviewsByGame);

router.post("/users/:userId", reviewDao.addUserReview);
router.get("/users/:userId", reviewDao.getReviewsByUser);

module.exports = router;