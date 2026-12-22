import { Router } from "express";
import { getNote, getNoteById, createNote, updateNote, deleteNote } from "../controllers/notes.controllers.js"
import { validate } from "../middlewares/validator.middleware.js";
import { verifyJwt, validateProjectPermission } from "../middlewares/auth.middleware.js"
import { AvailableUserRole, userRoleEnum } from "../utils/constants.js";
import {
    createNoteValidator,
    updateNoteValidator,
} from "../validators/validators.js";

const router = Router()

router.use(verifyJwt)

router
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRole), getNote)
    .post(validateProjectPermission([userRoleEnum.ADMIN]), createNoteValidator(), validate, createNote)

router
    .route("/:projectId/n/:noteId")
    .get(validateProjectPermission(AvailableUserRole), getNoteById)
    .put(
        validateProjectPermission([userRoleEnum.ADMIN]),
        updateNoteValidator(),
        validate,
        updateNote
    )
    .delete(validateProjectPermission([userRoleEnum.ADMIN]), deleteNote);

export default router