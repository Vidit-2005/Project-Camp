import { Project } from "../models/project.models.js";
import { TaskSchema } from "../models/task.model.js";
import { SubTaskSchema } from "../models/subtask.model.js";
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"
import mongoose from "mongoose";
import { userRoleEnum } from "../utils/constants.js";


const getTask = asyncHandler(async (req, res) => {
    const { projectId } = req.params
    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, "Project not Found")
    }
    const task = await TaskSchema.find({
        project: new mongoose.Types.ObjectId(projectId),
    }).populate("assignedTo", "avatar username fullname")
    return res.status(200).json(new ApiResponse(200, task, "Task fetched successfully"))
});
const getTaskById = asyncHandler(async (req, res) => {
    const { projectId, taskId } = req.params
    const task = await TaskSchema.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(taskId),
                project: new mongoose.Types.ObjectId(projectId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "assignedTo",
                foreignField: "_id",
                as: "assignedTo",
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
            }
        },
        {
            $lookup: {
                from: "subtasks",
                localField: "_id",
                foreignField: "task",
                as: "subtasks",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "createdBy",
                            foreignField: "_id",
                            as: "createdBy",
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
                        }
                    },
                    {
                        $addFields: {
                            createdBy: {
                                $arrayElemAt: ["$createdBy", 0]
                            }
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                assignedTo: {
                    $arrayElemAt: ["$assignedTo", 0]
                }
            }
        },
    ])

    if (!task || task.length === 0) {
        throw new ApiError(404, "Task not found")
    }
    return res.status(200).json(new ApiResponse(200, task[0], "Task fetched successfully"))
});
const createTask = asyncHandler(async (req, res) => {
    const { title, description, assignedTo, status } = req.body;
    const { projectId } = req.params
    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, "Project not Found")
    }

    const files = req.files || [];

    const attachment = files.map((file) => {
        return {
            url: `${process.env.SERVER_URL}/images/${file.filename}`,
            mimetype: file.mimetype,
            size: file.size
        };
    })

    const task = await TaskSchema.create({
        title,
        description,
        project: new mongoose.Types.ObjectId(projectId),
        assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined,
        status,
        assignedBy: new mongoose.Types.ObjectId(req.user._id),
        attachment
    })
    return res.status(201).json(new ApiResponse(201, task, "Task created successfully"))
});
const updateTask = asyncHandler(async (req, res) => {
    const { title, description, assignedTo, status } = req.body;
    const { projectId, taskId } = req.params
    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, "Project not Found")
    }
    const files = req.files || []
    const attachment = files.map((file) => ({
        url: `${process.env.SERVER_URL}/images/${file.filename}`,
        mimetype: file.mimetype,
        size: file.size
    }))
    const task = await TaskSchema.findOneAndUpdate(
        {
            _id: taskId,
            project: projectId
        },
        {
            $set: {
                title,
                description,
                status,
                assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined
            },
            ...(attachment.length > 0 && {
                $push: {
                    attachment: {
                        $each: attachment
                    }
                }
            })
        },
        {
            new: true,
            runValidators: true
        }
    )

    if (!task) {
        throw new ApiError(404, "Task not found")
    }
    return res.status(200).json(new ApiResponse(200, task, "Task updated Successfully"));
});
const deleteTask = asyncHandler(async (req, res) => {
    const { projectId, taskId } = req.params
    const task = await TaskSchema.findOneAndDelete({
        _id: taskId,
        project: projectId
    })

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    await SubTaskSchema.deleteMany({ task: task._id });

    return res.status(200).json(new ApiResponse(200, {}, "Task Deleted Successfully"))
});
const createSubTask = asyncHandler(async (req, res) => {
    const { title } = req.body;
    const { projectId, taskId } = req.params;

    const task = await TaskSchema.findOne({
        _id: taskId,
        project: projectId
    });
    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    const subtask = await SubTaskSchema.create({
        title,
        task: task._id,
        createdBy: new mongoose.Types.ObjectId(req.user._id)
    });

    return res.status(201).json(new ApiResponse(201, subtask, "Subtask created successfully"));
});
const updateSubTask = asyncHandler(async (req, res) => {
    const { title, isCompleted } = req.body;
    const { projectId, subTaskId } = req.params;

    const existingSubTask = await SubTaskSchema.findById(subTaskId).populate("task", "project");
    if (!existingSubTask || existingSubTask.task?.project.toString() !== projectId) {
        throw new ApiError(404, "Sub Task not found");
    }

    const updateData =
        req.user.role === userRoleEnum.MEMBER
            ? { isCompleted }
            : { title, isCompleted };

    const subtask = await SubTaskSchema.findByIdAndUpdate(
        subTaskId,
        updateData,
        { new: true, runValidators: true }
    );

    return res.status(200).json(new ApiResponse(200, subtask, "Sub Task Updated successfully"));
});
const deleteSubTask = asyncHandler(async (req, res) => {
    const { projectId, subTaskId } = req.params;

    const existingSubTask = await SubTaskSchema.findById(subTaskId).populate("task", "project");
    if (!existingSubTask || existingSubTask.task?.project.toString() !== projectId) {
        throw new ApiError(404, "Sub Task Not Found");
    }

    await SubTaskSchema.findByIdAndDelete(subTaskId);

    return res.status(200).json(new ApiResponse(200, {}, "Sub task Deleted Successfully"));
});

export {
    getTask,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    createSubTask,
    updateSubTask,
    deleteSubTask
}