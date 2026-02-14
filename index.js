import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";        
import dotenv from "dotenv";
import connectDB from "./utils/db.js"; //add the file extension i.e. .js
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js"; //import company routes
import jobRoute from "./routes/job.route.js"; //import job routes
import applicationRoute from "./routes/application.route.js"; //import application routes

dotenv.config({});

const app = express();

// test route
app.get("/home", (req, res) => {
  return res.status(200).json({
    message: "I am coming from backend",
    success: true,
  });
});

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};
app.use(cors(corsOptions));

const PORT = process.env.PORT || 3000;

//api's
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute); //use company routes
app.use("/api/v1/job", jobRoute); //use job routes
app.use("/api/v1/application", applicationRoute); //use application routes

app.listen(PORT, () => {
    connectDB();
  console.log(`Server is running on port ${PORT}`);
});
