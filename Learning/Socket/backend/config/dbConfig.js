import { Sequelize } from "sequelize";
import "dotenv/config";

const sequelize = new Sequelize({
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  dialect: process.env.DB_DIALECT,
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Failed to connect to database", error);
  }
};

const syncModels = async () => {
  try {
    console.log(sequelize.models);
    await sequelize.sync({ alter: true });
    console.log("Database synchronized successfully");
  } catch (error) {
    console.error("Failed to sync database", error);
  }
};

export { connectDB, syncModels, sequelize };
