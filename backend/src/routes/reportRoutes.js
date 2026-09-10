const express = require("express");

const {
    getProjectReport
} = require("../controllers/reportController");

const authenticate =
    require("../middleware/authMiddleware");

const router = express.Router();


router.get(
    "/projects/:id",
    authenticate,
    getProjectReport
);


module.exports = router;