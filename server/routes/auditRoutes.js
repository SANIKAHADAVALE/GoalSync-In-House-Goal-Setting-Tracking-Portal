const express = require("express");
const { getAllLogs } = require("../controllers/auditController");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;

const router = express.Router();

router.get("/", authMiddleware, authorizeRoles("Admin", "Manager"), getAllLogs);

module.exports = router;
