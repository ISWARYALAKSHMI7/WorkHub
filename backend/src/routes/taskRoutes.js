const express = require("express");

const {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
    "/",
    authenticate,
    getTasks
);

router.get(
    "/:id",
    authenticate,
    getTaskById
);

router.post(
    "/",
    authenticate,
    authorize("ADMIN", "MANAGER"),
    createTask
);

router.put(
    "/:id",
    authenticate,
    authorize("ADMIN", "MANAGER"),
    updateTask
);

router.delete(
    "/:id",
    authenticate,
    authorize("ADMIN", "MANAGER"),
    deleteTask
);

module.exports = router;