import express from "express";
import authenticateToken, { authorizeRoles } from "../middleware/isAuthenticated.js";
import {
  applyJob,
  getApplicants,
  getAppliedJobs,
  updateStatus,
} from "../controllers/application.controller.js";

const router = express.Router();

router.route("/apply/:id").get(authenticateToken, authorizeRoles("Student"), applyJob);
router.route("/get").get(authenticateToken, authorizeRoles("Student"), getAppliedJobs);
router.route("/:id/applicants").get(authenticateToken, authorizeRoles("Recruiter"), getApplicants);
router.route("/status/:id/update").post(authenticateToken, authorizeRoles("Recruiter"), updateStatus);

export default router;
