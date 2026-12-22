import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"
import { mailVerification, sendEmail, forgotPassword as forgotPasswordMail, forgortPassword } from "../utils/mail.js"
import jwt from "jsonwebtoken";
import crypto from "crypto"

const generateAccessandRefreshToken = async (user) => {
    try {
        // const user = await User.findById(userid)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })
        return { accessToken, refreshToken }
    }
    catch (error) {
        throw new ApiError(500, "Something went wrong while generating access token")
    }
}

const registerUser = asyncHandler(async (req, res) => {
    const { email, username, password, fullname } = req.body
    const existingUser = await User.findOne({
        $or: [{ email }, { username }]
    })
    if (existingUser) {
        throw new ApiError(409, "User with similar email or user name already exist!!!!", [])
    }

    const user = await User.create({
        email: email,
        username: username,
        password: password,
        fullname: fullname,
        isEmailVerified: false
    })

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken()

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpire = tokenExpiry

    await user.save({ validateBeforeSave: false })

    await sendEmail({
        email: user?.email,
        subject: "Please verify the email",
        mailgenContent: mailVerification(user.username, `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unHashedToken}`),
    })

    const createdUser = await User.findById(user._id).select("-password -emailVerificationToken -emailVerificationExpire -refreshToken",)

    if (!createdUser) {
        throw new ApiError(500, "Something went Wrong!!!")
    }
    return res.status(201).json(new ApiResponse(
        201,
        { user: createdUser },
        "User registered successfully and verification email has been sent to your email")
    )
})

const login = asyncHandler(async (req, res) => {
    const { email, password, username } = req.body
    if (!email && !username) {
        throw new ApiError(400, "Username or email is required")
    }
    let user
    if (email) {
        user = await User.findOne({ email })
    }
    else if (username) {
        user = await User.findOne({ username })
    }
    if (!user) {
        throw new ApiError(400, "User does not exist")
    }

    const isPassword = await user.isPasswordCorrect(password)
    if (!isPassword) {
        throw new ApiError(400, "Invalid credentials")
    }

    const { accessToken, refreshToken } = await generateAccessandRefreshToken(user)
    const loggedInUser = await User.findById(user._id).select("-password -emailVerificationToken -emailVerificationExpire -refreshToken",)

    const option = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, option)
        .cookie("refreshToken", refreshToken, option)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User logged in successfully"
            )
        )
})

const logout = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: ""
            }
        },
        {
            new: true
        }
    )

    const option = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    }

    return res.status(200).clearCookie("accessToken", option).clearCookie("refreshToken", option).json(new ApiResponse(200, {}, "User logged out"))
})

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user, "Current User fetched SuccessFully"))
})

const verifyEmail = asyncHandler(async (req, res) => {
    const { emailVerification } = req.params
    if (!emailVerification) {
        throw new ApiError(400, "Email verification token is missing")
    }

    const hashedToken = crypto.createHash("sha256").update(emailVerification).digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpire: { $gt: Date.now() }
    })

    if (!user) {
        throw new ApiError(400, "Token is invalid or expired")
    }

    user.emailVerificationToken = undefined
    user.emailVerificationExpire = undefined

    user.isEmailVerified = true;
    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new ApiResponse(200, {
        isEmailVerified: true
    },
        "Email is verified"
    ))
})

const resendEmailVerification = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user?._id)
    if (!user) {
        throw new ApiError(404, "User does not exist")
    }

    if (user.isEmailVerified) {
        throw new ApiError(409, "Email is already verified ")
    }

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken()

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpire = tokenExpiry

    await user.save({ validateBeforeSave: false })

    await sendEmail({
        email: user?.email,
        subject: "Please verify the email",
        mailgenContent: mailVerification(user.username, `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${unHashedToken}`),
    })

    return res.status(200).json(new ApiResponse(200, {}, "Mail has been sent to the registered email"))

})
const resentEmailVerification = resendEmailVerification;

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken
    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized access")
    }
    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id)
        if (!user) {
            throw new ApiError(401, "Invalid refresh Token")
        }
        if (incomingRefreshToken !== user.refreshToken) {
            throw new ApiError(401, "Invalid refresh Token")
        }
        const option = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production"
        }
        const { accessToken, refreshToken } = await generateAccessandRefreshToken(user)

        return res.status(200).cookie("accessToken", accessToken, option).cookie("refreshToken", refreshToken, option).json(new ApiResponse(200, { accessToken, refreshToken }, "Access Token Refreshed"))

    } catch (error) {
        throw new ApiError(401, "Invalid refresh Token")
    }
})

const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body
    const user = await User.findOne({ email })
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken()

    user.forgotPasswordToken = hashedToken
    user.forgotPasswordExpire = tokenExpiry

    await user.save({ validateBeforeSave: false })

    await sendEmail({
        email: user?.email,
        subject: "Reset your password",
        mailgenContent: (forgotPasswordMail || forgortPassword)(user.username, `${process.env.FORGOT_PASSWORD_REDIRECT}/${unHashedToken}`),
    })
    return res.status(200).json(new ApiResponse(200, {}, "Password reset mail has been sent"))
})

const resetForgotPassword = asyncHandler(async (req, res) => {
    const { resetToken } = req.params
    const { newPassword } = req.body
    let hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex")
    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpire: { $gt: Date.now() }
    })
    if (!user) {
        throw new ApiError(400, "Token is Invalid or Expired")
    }

    user.forgotPasswordToken = undefined
    user.forgotPasswordExpire = undefined
    user.password = newPassword
    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new ApiResponse(200, {}, "Password reset successfully"))
})

const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body
    const user = await User.findById(req.user?._id)
    const isPasswordValid = await user.isPasswordCorrect(oldPassword)
    if (!isPasswordValid) {
        throw new ApiError(400, "Old password is Incorrect")
    }
    user.password = newPassword;
    await user.save()
    return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"))
})

export { registerUser, login, logout, getCurrentUser, verifyEmail, resendEmailVerification, resentEmailVerification, refreshAccessToken, forgotPassword, resetForgotPassword, changePassword }