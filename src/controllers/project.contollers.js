import { User } from "../models/user.model.js";
import { Project } from "../models/project.models.js";
import { ProjectMember } from "../models/projectmember.model.js";
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"
import mongoose from "mongoose";
import { AvailableUserRole, userRoleEnum } from "../utils/constants.js";
import { projectInviteMail, sendEmail } from "../utils/mail.js";

const getProject = asyncHandler(async (req, res) => {
    const project = await ProjectMember.aggregate([
        {
            $match: {
                user: new mongoose.Types.ObjectId(req.user._id),
            },
        },
        {
            $lookup: {
                from: "projects",
                localField: "project",
                foreignField: "_id",
                as: "project",
                pipeline: [
                    {
                        $lookup: {
                            from: "projectmembers",
                            localField: "_id",
                            foreignField: "project",
                            as: "projectmembers"
                        }
                    },
                    {
                        $addFields: {
                            members: {
                                $size: "$projectmembers"
                            }
                        }
                    }
                ]
            }
        },
        {
            $unwind: "$project"
        },
        {
            $project: {
                project: {
                    _id: 1,
                    name: 1,
                    description: 1,
                    members: 1,
                    createdAt: 1,
                    createdBy: 1
                },
                role: 1,
                _id: 0
            }
        }
    ])
    return res.status(200).json(new ApiResponse(200, project, "Projects fetched successfully"))
})


const createProject = asyncHandler(async (req, res) => {
    const { name, description } = req.body
    const project = await Project.create({
        name,
        description,
        createdBy: new mongoose.Types.ObjectId(req.user._id)
    })
    await ProjectMember.create({
        user: new mongoose.Types.ObjectId(req.user._id),
        project: new mongoose.Types.ObjectId(project._id),
        role: userRoleEnum.ADMIN
    })
    return res
        .status(201)
        .json(
            new ApiResponse(201, project, "Project created SuccessFully")
        )
})

const deleteProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params
    const project = await Project.findByIdAndDelete(projectId)
    if (!project) {
        throw new ApiError(404, "Project not Found");
    }
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                project,
                "Project Deleted SuccessFully"
            )
        )
})

const getProjectById = asyncHandler(async (req, res) => {
    const { projectId } = req.params
    const project = await Project.findById(projectId)
    if (!project) {
        throw new ApiError(404, "Project not Found");
    }
    return res.status(200).json(new ApiResponse(200, project, "Project fetched Successfully"))
})

const updateProject = asyncHandler(async (req, res) => {
    const { name, description } = req.body;
    const { projectId } = req.params
    const project = await Project.findByIdAndUpdate(
        projectId, {
        name,
        description
    },
        { new: true }
    )
    if (!project) {
        throw new ApiError(404, "Project not Found")
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200, project, "Project Updated Successfully")
        )
})

const getProjectMember = asyncHandler(async (req, res) => {
    const { projectId } = req.params
    const project = await Project.findById(projectId)
    if (!project) {
        throw new ApiError(404, "Project not Found")
    }
    const projectMembers = await ProjectMember.aggregate([
        {
            $match: {
                project: new mongoose.Types.ObjectId(projectId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            username: 1,
                            fullname: 1,
                            avatar: 1
                        }
                    }
                ]
            },
        },
        {
            $addFields: {
                user: {
                    $arrayElemAt: ["$user", 0]
                }
            }
        },
        {
            $project: {
                project: 1,
                user: 1,
                role: 1,
                createdAt: 1,
                updatedAt: 1,
                _id: 0
            }
        }
    ])
    return res.status(200).json(new ApiResponse(200, projectMembers, "Project Member Fetched"))
})

const addProjectMembers = asyncHandler(async (req, res) => {
    const { email, role } = req.body
    const { projectId } = req.params
    const user = await User.findOne({ email })
    if (!user) {
        throw new ApiError(404, "User not Found");
    }
    await ProjectMember.findOneAndUpdate(
        {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId)
        },
        {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId),
            role: role
        },
        {
            new: true,
            upsert: true
        }
    )
    const projectUrl = `${process.env.SERVER_URL}/api/v1/projects/${projectId}`
    await sendEmail({
        email: user.email,
        subject: `You were added to ${project.name}`,
        mailgenContent: projectInviteMail(user.username, project.name, role, projectUrl)
    })
    return res.status(200).json(new ApiResponse(200, {}, "Project member added successfully"))
})

const updateProjectMembers = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params
    const { newRole } = req.body
    if (!AvailableUserRole.includes(newRole)) {
        throw new ApiError(400, "Invalid Role")
    }

    let projectmembers = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    })

    if (!projectmembers) {
        throw new ApiError(404, "Project Member Not Found")
    }
    projectmembers = await ProjectMember.findByIdAndUpdate(
        projectmembers._id,
        {
            role: newRole
        },
        { new: true }
    )
    if (!projectmembers) {
        throw new ApiError(404, "Project Member Not Found")
    }
    return res.status(200).json(new ApiResponse(200, projectmembers, "Project member role Updated successfully"))
})
const deleteProjectMembers = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params

    let projectmembers = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    })

    if (!projectmembers) {
        throw new ApiError(404, "Project Member Not Found")
    }
    projectmembers = await ProjectMember.findByIdAndDelete(
        projectmembers._id,
    )
    if (!projectmembers) {
        throw new ApiError(404, "Project Member Not Found")
    }
    return res.status(200).json(new ApiResponse(200, projectmembers, "Project member Deleted successfully"))
})

export { getProject, createProject, deleteProject, getProjectById, updateProject, getProjectMember, addProjectMembers, updateProjectMembers, deleteProjectMembers };