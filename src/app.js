import express from "express"
import cors from "cors"
import healthCheckRouter from "./routes/healthcheck.js"
import projectRouter from "./routes/project.routes.js"
import authRouter from "./routes/auth.routes.js"
import cookieParser from "cookie-parser"
import { ApiError } from "./utils/api-error.js"
import taskRouter from "./routes/task.routes.js"
import noteRouter from "./routes/notes.routes.js"

export const app = express();

// basic config
app.use(express.json({
    limit: "16kb"
}))

app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}))
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true,
    methods: ["PUT", "POST", "DELETE", "GET", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))
app.use(cookieParser())

app.use(express.static("public"))

app.use("/api/v1/healthcheck", healthCheckRouter)
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/projects", projectRouter)
app.use("/api/v1/tasks", taskRouter)
app.use("/api/v1/notes", noteRouter)

// cors config


app.get("/", (req, res) => {
    res.send("Hello");
})

app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }
    if (err instanceof ApiError) {
        return res.status(err.statuscode).json({
            statuscode: err.statuscode,
            data: err.data,
            message: err.message,
            success: err.success,
            error: err.error,
        });
    }
    const statusCode = err.statusCode || err.status || 500;
    return res.status(statusCode).json({
        statuscode: statusCode,
        data: null,
        message: err.message || "Internal Server Error",
        success: false,
        error: [],
    });
});

export default app;