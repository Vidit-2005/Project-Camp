import express from "express"
import cors from "cors"
import healthCheckRouter from "./routes/healthcheck.js"

export const app = express();

// basic config
app.use(express.json({
    limit: "16kb"
}))

app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}))

app.use(express.static("public"))

app.use("/api/v1/healthcheck", healthCheckRouter)
// cors config

app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true,
    methods: ["PUT", "POST", "DELETE", "GET", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

app.get("/", (req, res) => {
    res.send("Hello");
})



export default app;