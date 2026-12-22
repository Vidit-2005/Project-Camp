import { Router } from "express";
import {
    getTask,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    createSubTask,
    updateSubTask,
    deleteSubTask
} from "../controllers/task.controllers.js"
import { validate } from "../middlewares/validator.middleware.js";
import { verifyJwt, validateProjectPermission } from "../middlewares/auth.middleware.js"
import { AvailableUserRole, userRoleEnum } from "../utils/constants.js";
import { upload } from "../middlewares/multer.fileupload.middleware.js";
import {
    createTaskValidator,
    updateTaskValidator,
    createSubTaskValidator,
    updateSubTaskValidator,
} from "../validators/validators.js";

const router = Router()
router.use(verifyJwt)

router
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRole), getTask)
    .post(validateProjectPermission([userRoleEnum.ADMIN, userRoleEnum.PROJECT_ADMIN]), upload.array("attachment", 5), createTaskValidator(), validate, createTask);

router
    .route("/:projectId/t/:taskId")
    .get(validateProjectPermission(AvailableUserRole), getTaskById)
    .put(validateProjectPermission([userRoleEnum.ADMIN, userRoleEnum.PROJECT_ADMIN]), upload.array("attachment", 5), updateTaskValidator(), validate, updateTask)
    .delete(validateProjectPermission([userRoleEnum.ADMIN, userRoleEnum.PROJECT_ADMIN]), deleteTask)

router
    .route("/:projectId/t/:taskId/subtasks")
    .post(validateProjectPermission([userRoleEnum.ADMIN, userRoleEnum.PROJECT_ADMIN]), createSubTaskValidator(), validate, createSubTask)

router
    .route("/:projectId/st/:subTaskId")
    .put(validateProjectPermission(AvailableUserRole), updateSubTaskValidator(), validate, updateSubTask)
    .delete(validateProjectPermission([userRoleEnum.ADMIN, userRoleEnum.PROJECT_ADMIN]), deleteSubTask)

export default router;