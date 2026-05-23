const express = require("express");

const router = express.Router();
const musicDao = require("../dao/music.dao");

router.post("/albums/:albumId/tracks", musicDao.addTrackToAlbum);
router.get("/albums/:albumId/tracks", musicDao.getTracksByAlbum);

router.post("/users/:userId/favorites", musicDao.addFavoriteSong);
router.get("/users/:userId/favorites", musicDao.getFavoriteSongsByUser);

module.exports = router;