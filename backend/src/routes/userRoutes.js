const express = require("express");

const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} = require("../controllers/userController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
    "/",
    authenticate,
    authorize("ADMIN", "MANAGER"),
    getUsers
);

router.get(
    "/:id",
    authenticate,
    getUserById
);

router.post(
    "/",
    authenticate,
    authorize("ADMIN"),
    createUser
);

router.put(
    "/:id",
    authenticate,
    authorize("ADMIN"),
    updateUser
);

router.delete(
    "/:id",
    authenticate,
    authorize("ADMIN"),
    deleteUser
);

module.exports = router;