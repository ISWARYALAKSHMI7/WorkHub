const express = require("express");

const {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addMember,
    getProjectMembers
} = require("../controllers/projectController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
    "/",
    authenticate,
    getProjects
);

router.get(
    "/:id",
    authenticate,
    getProjectById
);

router.post(
    "/",
    authenticate,
    authorize("ADMIN", "MANAGER"),
    createProject
);

router.put(
    "/:id",
    authenticate,
    authorize("ADMIN", "MANAGER"),
    updateProject
);

router.delete(
    "/:id",
    authenticate,
    authorize("ADMIN"),
    deleteProject
);

router.post(
    "/:id/members",
    authenticate,
    authorize("ADMIN", "MANAGER"),
    addMember
);

router.get(
    "/:id/members",
    authenticate,
    getProjectMembers
);

module.exports = router;