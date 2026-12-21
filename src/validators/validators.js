import { body } from "express-validator";
import { AvailableUserRole } from "../utils/constants.js";

const userRegisterValidator = () => {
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
const userRegistorValidator = userRegisterValidator;

const loginUserValidator = () => {
    return [
        body("email").optional().isEmail().withMessage("Email is Invalid"),
        body("username").optional().isLowercase().withMessage("Username is Invalid"),
        body("password").notEmpty().withMessage("Password is required")
    ]
}
const changePasswordValidator = () => {
    return [
        body("oldPassword").notEmpty().withMessage("Password is required"),
        body("newPassword").notEmpty().withMessage("Password is required"),
    ]
}
const resetPasswordValidator = () => {
    return [
        body("newPassword").notEmpty().withMessage("New Password is required"),
    ]
}
const forgotPasswordValidator = () => {
    return [
        body("email").notEmpty().withMessage("Email is required").isEmail().withMessage("Email is Invalid"),
    ]
}
const createProjectValidator = () => {
    return [
        body("name")
            .notEmpty()
            .withMessage("Name Can not be empty"),
        body("description")
            .optional()
    ]
}

const addMemberToProjectValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email can not be Empty")
            .isEmail()
            .withMessage("Enter a Valid Email"),
        body("role")
            .notEmpty()
            .withMessage("Role is Required")
            .isIn(AvailableUserRole)
            .withMessage("Role is Invalid")

    ]
}
export { userRegisterValidator, userRegistorValidator, loginUserValidator, changePasswordValidator, resetPasswordValidator, forgotPasswordValidator, createProjectValidator, addMemberToProjectValidator }