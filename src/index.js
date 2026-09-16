import dotenv from "dotenv";
import app from "./app.js"
import connectdb from "./db/db.js";

dotenv.config({
    path: "./.env"
})
const port = process.env.PORT || 3001;

connectdb()
    .then(() => {
        app.listen(port, () => {
            console.log(`App is Listening to the port http://localhost:${port}`);
        })
    })
    .catch((err) => {
        console.error("Mongodb connection error :- ", err);
        process.exit(1)
    })