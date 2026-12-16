import express from "express";
import authenticateToken, { authorizeRoles } from "../middleware/isAuthenticated.js";
import {
  getAllCompanies,
  getCompanyById,
  registerCompany,
  updateCompany,
} from "../controllers/company.controller.js";
import { singleUpload } from "../middleware/multer.js";

const router = express.Router();

router.route("/register").post(authenticateToken, authorizeRoles("Recruiter"), registerCompany);
router.route("/get").get(authenticateToken, authorizeRoles("Recruiter"), getAllCompanies);
router.route("/get/:id").get(authenticateToken, authorizeRoles("Recruiter"), getCompanyById);
router.route("/update/:id").put(authenticateToken, authorizeRoles("Recruiter"), singleUpload, updateCompany);

export default router;
