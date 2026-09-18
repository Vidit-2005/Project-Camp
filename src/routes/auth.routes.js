import { Router } from "express";
import { login, registerUser, logout, getCurrentUser } from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import { userRegistorValidator, loginUserValidator } from "../validators/validators.js";
import { verifyJwt } from "../middlewares/auth.middleware.js"

const router = Router()



router.route("/register").post(userRegistorValidator(), validate, registerUser)
router.route("/login").post(loginUserValidator(), validate, login)
router.route("/logout").post(verifyJwt, logout)
router.route("/current-user").get(verifyJwt, getCurrentUser)

export default router;