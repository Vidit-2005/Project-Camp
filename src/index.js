import dotenv from "dotenv";
import app from "./app.js"
dotenv.config({
    path: "./.env"
})
const port = process.env.PORT || 3001;

app.listen(port, () => {
    console.log(`App is Listening to the port http://localhost:${port}`);
})