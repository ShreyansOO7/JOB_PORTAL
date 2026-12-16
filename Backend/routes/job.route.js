import express from "express";
import authenticateToken, { authorizeRoles } from "../middleware/isAuthenticated.js";
import {
  deleteJob,
  getAdminJobs,
  getAllJobs,
  getJobById,
  getRecommendedJobs,
  postJob,
  updateJob,
} from "../controllers/job.controller.js";

const router = express.Router();

router.route("/post").post(authenticateToken, authorizeRoles("Recruiter"), postJob);
router.route("/update/:id").put(authenticateToken, authorizeRoles("Recruiter"), updateJob);
router.route("/delete/:id").delete(authenticateToken, authorizeRoles("Recruiter"), deleteJob);
router.route("/get").get(getAllJobs);
router.route("/getadminjobs").get(authenticateToken, authorizeRoles("Recruiter"), getAdminJobs);
router.route("/get/:id").get(getJobById);
router.route("/recommendations/:id").get(getRecommendedJobs);

export default router;
