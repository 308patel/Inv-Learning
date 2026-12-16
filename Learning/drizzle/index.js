import express from "express";
import * as dotenv from "dotenv";
import db from "./config/dbConfig.ts";
import userRoutes from "./routes/userRoutes.ts";
dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api', userRoutes);

app.listen(process.env.PORT || 3000, () => {
    console.log(`Server started on port ${process.env.PORT || 3000}`);
});