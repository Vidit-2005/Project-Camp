import { Router } from "express";
import { getProject, createProject, deleteProject, getProjectById, updateProject, getProjectMember, addProjectMembers, updateProjectMembers, deleteProjectMembers } from "../controllers/project.contollers.js";
import { validate } from "../middlewares/validator.middleware.js";
import { createProjectValidator, addMemberToProjectValidator } from "../validators/validators.js";
import { verifyJwt, validateProjectPermission } from "../middlewares/auth.middleware.js"
import { AvailableUserRole, userRoleEnum } from "../utils/constants.js";

const router = Router()

router.use(verifyJwt)
router.route("/").get(getProject).post(createProjectValidator(), validate, createProject)
router
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRole), getProjectById)
    .put(validateProjectPermission([userRoleEnum.ADMIN]), createProjectValidator(), validate, updateProject)
    .delete(validateProjectPermission([userRoleEnum.ADMIN]), deleteProject)

router
    .route("/:projectId/members")
    .get(getProjectMember)
    .post(validateProjectPermission([userRoleEnum.ADMIN]), addMemberToProjectValidator(), validate, addProjectMembers)
router
    .route("/:projectId/members/:userId")
    .put(validateProjectPermission([userRoleEnum.ADMIN]), updateProjectMembers)
    .delete(validateProjectPermission([userRoleEnum.ADMIN]), deleteProjectMembers)
export default router;