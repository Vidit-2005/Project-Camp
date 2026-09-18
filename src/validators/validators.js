import { body } from "express-validator";

const userRegistorValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is Required")
            .isEmail()
            .withMessage("Email is not valid"),
        body("username")
            .trim()
            .notEmpty()
            .withMessage("Username must not be empty")
            .isLowercase()
            .withMessage("Username must be in Lowercase")
            .isLength({ min: 3, max: 10 })
            .withMessage("Username must be of min 3 char and max 10"),
        body("password")
            .notEmpty()
            .withMessage("Password is Required"),
        body("fullname")
            .optional()
            .trim()
    ]
}

const loginUserValidator = () => {
    return [
        body("email").optional().isEmail().withMessage("Email is Invalid"),
        body("username").optional().isLowercase().withMessage("Username is Invalid"),
        body("password").notEmpty().withMessage("Password is required")
    ]
}

export { userRegistorValidator, loginUserValidator }