require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const pool = require("./config/db");

const reportRoutes =
    require("./routes/reportRoutes");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");

const errorHandler = require("./middleware/errorMiddleware");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});

app.use(limiter);


app.get("/", (req, res) => {
    res.json({
        message: "WorkHub API is running!"
    });
});


app.get("/db-test", async (req, res, next) => {

    try {

        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "Database connected!",
            time: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
});

app.use(
    "/api/reports",
    reportRoutes
);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);


app.use(errorHandler);


app.listen(process.env.PORT, () => {
    console.log(
        `WorkHub server running on port ${process.env.PORT}`
    );
});