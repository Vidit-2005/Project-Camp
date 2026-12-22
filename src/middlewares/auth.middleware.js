import { User } from "../models/user.model.js"
import { asyncHandler } from "../utils/async-handler.js"
import { ApiError } from "../utils/api-error.js"
import jwt from "jsonwebtoken"
import { ProjectMember } from "../models/projectmember.model.js"
import mongoose from "mongoose"


export const verifyJwt = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")

    if (!token) {
        throw new ApiError(401, "Unauthorized Request")
    }

    try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id).select("-password -emailVerificationToken -emailVerificationExpire -refreshToken")
        if (!user) {
            throw new ApiError(401, "InValid access token")
        }
        req.user = user
        next()
    }
    catch (error) {
        throw new ApiError(401, "InValid access token")
    }
})

export const validateProjectPermission = (role = []) => {
    return asyncHandler(async (req, res, next) => {
        const { projectId } = req.params

        if (!projectId) {
            throw new ApiError(404, "Project id missing")
        }
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            throw new ApiError(400, "Invalid project id")
        }
        const project = await ProjectMember.findOne({
            project: new mongoose.Types.ObjectId(projectId),
            user: new mongoose.Types.ObjectId(req.user._id)
        })

        if (!project) {
            throw new ApiError(404, "Project not found")
        }
        const givenRole = project?.role
        req.user.role = givenRole

        if (!role.includes(givenRole)) {
            throw new ApiError(403, "YOu dont have permission to perform this action")
        }
        next()
    })
}