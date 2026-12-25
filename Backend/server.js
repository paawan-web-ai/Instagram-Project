require("dotenv").config();
const app = require("./src/app");
const connectToDB = require("./src/config/database");

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await connectToDB();
    app.listen(port, "0.0.0.0", () => {
      console.log(`server:${port} is running...`);
    });
  } catch (error) {
    console.error("Unable to connect to MongoDB", error);
    process.exit(1);
  }
}

startServer();
