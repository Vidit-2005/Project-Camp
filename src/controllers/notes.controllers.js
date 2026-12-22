import { Project } from "../models/project.models.js";
import { ProjectNote } from "../models/note.model.js";
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"

const getNote = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, "Project not Found")
    }
    const note = await ProjectNote.find({ project: projectId }).populate("createdBy", "avatar username fullname");

    return res.status(200).json(new ApiResponse(200, notes, "Note fetched SuccessFully"))
})

const getNoteById = asyncHandler(async (req, res) => {
    const { projectId, noteId } = req.params;
    const note = await ProjectNote.findOne({
        _id: noteId,
        project: projectId,
    }).populate("createdBy", "avatar username fullname");

    if (!note) {
        throw new ApiError(404, "Note not Found");
    }
    return res
        .status(200)
        .json(new ApiResponse(200, note, "Note fetched Successfully"));
})

const createNote = asyncHandler(async (req, res) => {
    const { content } = req.body;
    const { projectId } = req.params
    const project = await Project.findById(projectId)
    if (!project) {
        throw new ApiError(404, "Project Not Found")
    }
    const note = await ProjectNote.create({
        project: projectId,
        createdBy: req.user._id,
        content
    });
    return res.status(201).json(new ApiResponse(201, note, "Note Created Successfully"))
})

const updateNote = asyncHandler(async (req, res) => {
    const { content } = req.body;
    const { projectId, noteId } = req.params
    const project = await Project.findById(projectId)
    if (!project) {
        throw new ApiError(404, "Project Not Found")
    }
    const note = await ProjectNote.findOneAndUpdate({
        _id: noteId,
        project: projectId
    },
        {
            content
        },
        {
            new: true, runValidators: true
        }
    )
    if (!note) {
        throw new ApiError(404, "Note not Found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, note, "Note updated Successfully"));
})

const deleteNote = asyncHandler(async (req, res) => {
    const { projectId, noteId } = req.params;

    const note = await ProjectNote.findOneAndDelete({
        _id: noteId,
        project: projectId,
    });

    if (!note) {
        throw new ApiError(404, "Note not Found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Note deleted Successfully"));
})

export { getNote, getNoteById, createNote, updateNote, deleteNote }