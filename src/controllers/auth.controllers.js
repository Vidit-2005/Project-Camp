import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"
import { mailVerification, sendEmail } from "../utils/mail.js"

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
    const { email, username, password, role } = req.body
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
        isEmailVerified: false
    })

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken()

    user.emailVerificationToken = hashedToken
    user.emailVerificationExpire = tokenExpiry

    await user.save({ validateBeforeSave: false })

    await sendEmail({
        email: user?.email,
        subject: "Please verify the email",
        mailgenContent: mailVerification(user.username, `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`),
    })

    const createdUser = await User.findById(user._id).select("-password -emailVerificationToken -emailVerificationExpire -refreshToken",)

    if (!createdUser) {
        throw new ApiError(500, "Something went Wrong!!!")
    }
    return res.status(201).json(new ApiResponse(
        200,
        { user: createdUser },
        "User registered Successfuly and verification email has been send on you email")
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
        secure: true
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
                "User logged in sccessfully"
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
        secure: true
    }

    return res.status(200).clearCookie("accessToken", option).clearCookie("refreshToken", option).json(new ApiResponse(200, {}, "User logged out"))
})

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user, "Current User fetched SuccessFully"))
})
export { registerUser, login, logout, getCurrentUser }