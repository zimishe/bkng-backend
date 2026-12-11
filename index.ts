import "dotenv/config";
import { Server } from "http";
import { app } from "./app";
import { sequelize } from "./src/common/services/sequelize";
import { redis } from "./src/common/services/redis";

const port = process.env.PORT || 3000;
let server: Server;

// Not awaited: the app must start even if Redis is down (it keeps retrying in the background)
redis.connect().catch((err) => console.error("Unable to connect to Redis:", err));

sequelize
  .authenticate()
  .then(() => {
    console.log("Connection has been established successfully.");

    server = app.listen(port, () => {
      console.log(`App listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

process.on("SIGTERM", () => {
  server.close(async () => {
    await sequelize.close();
    redis.destroy();
    process.exit(0);
  });
});
