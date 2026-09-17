import { Router } from "express";
import { registerUser } from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import { userRegistorValidator } from "../validators/validators.js";

const router = Router()



router.route("/register").post(userRegistorValidator(), validate, registerUser)

export default router;