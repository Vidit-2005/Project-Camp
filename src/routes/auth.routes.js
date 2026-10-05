import { Router } from "express";
import { login, registerUser, logout, getCurrentUser, verifyEmail, refreshAccessToken, forgotPassword, resetForgotPassword, changePassword, resendEmailVerification, resentEmailVerification } from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import { userRegisterValidator, userRegistorValidator, loginUserValidator, forgotPasswordValidator, resetPasswordValidator, changePasswordValidator } from "../validators/validators.js";
import { verifyJwt } from "../middlewares/auth.middleware.js"

const router = Router()



router.route("/register").post(userRegisterValidator(), validate, registerUser)
router.route("/login").post(loginUserValidator(), validate, login)
router.route("/verify-email/:emailVerification").get(verifyEmail)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/forgot-password").post(forgotPasswordValidator(), validate, forgotPassword)
router.route("/reset-password/:resetToken").post(resetPasswordValidator(), validate, resetForgotPassword)

// secure
router.route("/logout").post(verifyJwt, logout)
router.route("/current-user").get(verifyJwt, getCurrentUser)
router.route("/change-password").post(verifyJwt, changePasswordValidator(), validate, changePassword)
router.route("/resend-email-verification").post(verifyJwt, resendEmailVerification)

export default router;