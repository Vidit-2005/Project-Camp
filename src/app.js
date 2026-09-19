import express from "express"
import cors from "cors"
import healthCheckRouter from "./routes/healthcheck.js"
import authrouter from "../src/routes/auth.routes.js"
import cookieParser from "cookie-parser"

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
app.use("/api/v1/auth", authrouter)

// cors config


app.get("/", (req, res) => {
    res.send("Hello");
})



export default app;