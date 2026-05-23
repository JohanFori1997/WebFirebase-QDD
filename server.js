const express = require("express");

const streamRoutes = require("./routes/streams.routes");
const achievementRoutes = require("./routes/achievements.routes");
const musicRoutes = require("./routes/music.routes");
const reviewRoutes = require("./routes/reviews.routes");
const tournamentRoutes = require("./routes/tournaments.routes");

const PORT = 5000;
const api = express();

api.use(express.json());
api.use(express.static("public"));

api.use("/streams", streamRoutes);
api.use("/achievements", achievementRoutes);
api.use("/music", musicRoutes);
api.use("/reviews", reviewRoutes);
api.use("/tournaments", tournamentRoutes);

api.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});