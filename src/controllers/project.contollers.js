import { User } from "../models/user.model.js";
import { Project } from "../models/project.models.js";
import { projectMembers } from "../models/projectmember.model.js";
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"
import { mailVerification, sendEmail, forgotPassword as forgotPasswordMail, forgortPassword } from "../utils/mail.js"

const getProject = asyncHandler(async (req, res) => {

})

const createProject = asyncHandler(async (req, res) => {

})

const deleteProject = asyncHandler(async (req, res) => {

})

const getProjectById = asyncHandler(async (req, res) => {

})

const updateProject = asyncHandler(async (req, res) => {

})

const getProjectMember = asyncHandler(async (req, res) => {

})

const addProjectMembers = asyncHandler(async (req, res) => {

})
const updateProjectMembers = asyncHandler(async (req, res) => {

})
const deleteProjectMembers = asyncHandler(async (req, res) => {

})

export { getProject, createProject, deleteProject, getProjectById, updateProject, getProjectMember, addProjectMembers, updateProjectMembers, deleteProjectMembers };