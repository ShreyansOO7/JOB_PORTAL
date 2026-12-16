import mongoose from "mongoose";
import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { Application } from "../models/application.model.js";
import askAI from "../utils/aiClient.js";

// Recruiter: post a new job
export const postJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experience,
      position,
      companyId,
    } = req.body;
    const userId = req.id;

    if (
      !title?.trim() ||
      !description?.trim() ||
      requirements === undefined ||
      requirements === "" ||
      salary === undefined ||
      salary === "" ||
      !location?.trim() ||
      !jobType?.trim() ||
      experience === undefined ||
      experience === "" ||
      position === undefined ||
      position === "" ||
      !companyId
    ) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return res.status(400).json({
        message: "Invalid company ID",
        success: false,
      });
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({
        message: "Selected company not found",
        success: false,
      });
    }

    if (company.userId.toString() !== userId) {
      return res.status(403).json({
        message: "You can only post jobs for your own registered companies",
        success: false,
      });
    }

    const parsedSalary = Number(salary);
    const parsedExp = Number(experience);
    const parsedPos = Number(position);
    if (Number.isNaN(parsedSalary) || parsedSalary < 0 || Number.isNaN(parsedExp) || parsedExp < 0 || Number.isNaN(parsedPos) || parsedPos < 1) {
      return res.status(400).json({
        message: "Salary, experience, and positions must be valid positive numbers",
        success: false,
      });
    }

    const reqArray = Array.isArray(requirements)
      ? requirements.map((r) => String(r).trim()).filter(Boolean)
      : String(requirements)
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean);

    const job = await Job.create({
      title: title.trim(),
      description: description.trim(),
      requirements: reqArray,
      salary: String(parsedSalary),
      location: location.trim(),
      jobType: jobType.trim(),
      experienceLevel: parsedExp,
      position: parsedPos,
      company: companyId,
      created_by: userId,
    });

    return res.status(201).json({
      message: "Job posted successfully.",
      job,
      success: true,
      status: true,
    });
  } catch (error) {
    console.error("Post Job Error:", error);
    return res.status(500).json({ message: "Server Error", success: false, status: false });
  }
};

// Public: list/search/filter jobs (with optional pagination)
export const getAllJobs = async (req, res) => {
  try {
    const keyword = (req.query.keyword || "").trim();
    const location = (req.query.location || "").trim();
    const jobType = (req.query.jobType || "").trim();
    const minExp = req.query.minExp !== undefined ? Number(req.query.minExp) : null;
    const maxExp = req.query.maxExp !== undefined ? Number(req.query.maxExp) : null;

    const query = {};
    if (keyword) {
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } },
        { location: { $regex: escaped, $options: "i" } },
        { requirements: { $elemMatch: { $regex: escaped, $options: "i" } } },
      ];
    }
    if (location) {
      query.location = { $regex: location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    }
    if (jobType) {
      query.jobType = { $regex: jobType.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    }
    if (minExp !== null && !Number.isNaN(minExp)) {
      query.experienceLevel = { ...(query.experienceLevel || {}), $gte: minExp };
    }
    if (maxExp !== null && !Number.isNaN(maxExp)) {
      query.experienceLevel = { ...(query.experienceLevel || {}), $lte: maxExp };
    }

    const page = Number(req.query.page) || 0;
    const limit = Number(req.query.limit) || 0;

    let cursor = Job.find(query)
      .populate({ path: "company" })
      .sort({ createdAt: -1 });

    if (page > 0 && limit > 0) {
      cursor = cursor.skip((page - 1) * limit).limit(limit);
    }

    const jobs = await cursor;
    const total = page > 0 && limit > 0 ? await Job.countDocuments(query) : jobs.length;

    return res.status(200).json({
      jobs,
      total,
      page: page || 1,
      success: true,
      status: true,
    });
  } catch (error) {
    console.error("Get All Jobs Error:", error);
    return res.status(500).json({ message: "Server Error", success: false, status: false });
  }
};

// Public: single job detail
export const getJobById = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid job ID", success: false, status: false });
    }

    const job = await Job.findById(jobId)
      .populate({ path: "company" })
      .populate({ path: "applications" });

    if (!job) {
      return res.status(404).json({ message: "Job not found", success: false, status: false });
    }
    return res.status(200).json({ job, success: true, status: true });
  } catch (error) {
    console.error("Get Job By Id Error:", error);
    return res.status(500).json({ message: "Server Error", success: false, status: false });
  }
};

// AI-based "related jobs" recommendation for a single job
export const getRecommendedJobs = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid job ID", success: false, status: false });
    }

    const currentJob = await Job.findById(jobId).populate("company");
    if (!currentJob) {
      return res.status(404).json({ message: "Job not found", success: false, status: false });
    }

    const candidates = await Job.find({ _id: { $ne: jobId } })
      .populate("company")
      .sort({ createdAt: -1 })
      .limit(12);

    if (candidates.length === 0) {
      return res.status(200).json({ jobs: [], success: true, status: true });
    }

    const candidateList = candidates.map((job) => ({
      id: job._id.toString(),
      title: job.title,
      location: job.location,
      jobType: job.jobType,
      salary: job.salary,
      experienceLevel: job.experienceLevel,
      requirements: job.requirements,
    }));

    let recommendedIds = [];

    try {
      const systemPrompt =
        "You are a job recommendation engine. From the candidate jobs, pick the ones most related to the target job (similar role, skills, location or type). Reply ONLY with a JSON array of the matching candidate ids, ordered best first. No extra text.";

      const userPrompt = `Target job:\n${JSON.stringify({
        title: currentJob.title,
        location: currentJob.location,
        jobType: currentJob.jobType,
        salary: currentJob.salary,
        experienceLevel: currentJob.experienceLevel,
        requirements: currentJob.requirements,
      })}\n\nCandidate jobs:\n${JSON.stringify(candidateList)}`;

      const aiText = await askAI(systemPrompt, userPrompt);
      const match = aiText.match(/\[[\s\S]*\]/);
      if (match) {
        recommendedIds = JSON.parse(match[0]);
      }
    } catch (aiError) {
      console.warn("AI recommendation fallback used:", aiError.message);
    }

    let recommendedJobs = [];
    if (Array.isArray(recommendedIds) && recommendedIds.length > 0) {
      const candidateMap = new Map(candidates.map((job) => [job._id.toString(), job]));
      recommendedJobs = recommendedIds.map((id) => candidateMap.get(id)).filter(Boolean);
    }

    if (recommendedJobs.length === 0) {
      const currentSkills = new Set(
        (currentJob.requirements || []).map((s) => s.toLowerCase().trim())
      );
      recommendedJobs = [...candidates]
        .sort((a, b) => {
          const score = (job) => {
            let pts = 0;
            if (job.jobType === currentJob.jobType) pts += 2;
            if (job.location === currentJob.location) pts += 2;
            for (const reqSkill of job.requirements || []) {
              if (currentSkills.has(reqSkill.toLowerCase().trim())) pts += 3;
            }
            return pts;
          };
          return score(b) - score(a);
        });
    }

    return res.status(200).json({
      jobs: recommendedJobs.slice(0, 6),
      success: true,
      status: true,
    });
  } catch (error) {
    console.error("Recommended Jobs Error:", error);
    return res.status(500).json({ message: "Server Error", success: false, status: false });
  }
};

// Recruiter: fetch jobs posted by logged-in recruiter
export const getAdminJobs = async (req, res) => {
  try {
    const adminId = req.id;
    const jobs = await Job.find({ created_by: adminId })
      .populate({ path: "company" })
      .populate({ path: "applications" })
      .sort({ createdAt: -1 });

    return res.status(200).json({ jobs, success: true, status: true });
  } catch (error) {
    console.error("Get Admin Jobs Error:", error);
    return res.status(500).json({ message: "Server Error", success: false, status: false });
  }
};

// Recruiter: update an existing job (owner only)
export const updateJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid job ID", success: false });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found", success: false });
    }

    if (job.created_by.toString() !== req.id) {
      return res.status(403).json({
        message: "You are not authorized to edit this job",
        success: false,
      });
    }

    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experience,
      position,
      companyId,
    } = req.body;

    if (title?.trim()) job.title = title.trim();
    if (description?.trim()) job.description = description.trim();
    if (location?.trim()) job.location = location.trim();
    if (jobType?.trim()) job.jobType = jobType.trim();

    if (requirements !== undefined) {
      job.requirements = Array.isArray(requirements)
        ? requirements.map((r) => String(r).trim()).filter(Boolean)
        : String(requirements)
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean);
    }

    if (salary !== undefined && salary !== "") {
      const parsedSalary = Number(salary);
      if (Number.isNaN(parsedSalary) || parsedSalary < 0) {
        return res.status(400).json({ message: "Invalid salary value", success: false });
      }
      job.salary = String(parsedSalary);
    }

    if (experience !== undefined && experience !== "") {
      const parsedExp = Number(experience);
      if (Number.isNaN(parsedExp) || parsedExp < 0) {
        return res.status(400).json({ message: "Invalid experience level", success: false });
      }
      job.experienceLevel = parsedExp;
    }

    if (position !== undefined && position !== "") {
      const parsedPos = Number(position);
      if (Number.isNaN(parsedPos) || parsedPos < 1) {
        return res.status(400).json({ message: "Position count must be at least 1", success: false });
      }
      job.position = parsedPos;
    }

    if (companyId) {
      if (!mongoose.Types.ObjectId.isValid(companyId)) {
        return res.status(400).json({ message: "Invalid company ID", success: false });
      }
      const company = await Company.findById(companyId);
      if (!company || company.userId.toString() !== req.id) {
        return res.status(403).json({ message: "Invalid or unauthorized company", success: false });
      }
      job.company = companyId;
    }

    await job.save();
    const populatedJob = await Job.findById(job._id).populate("company");

    return res.status(200).json({
      message: "Job updated successfully",
      job: populatedJob,
      success: true,
    });
  } catch (error) {
    console.error("Update Job Error:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

// Recruiter: delete an existing job and its applications (owner only)
export const deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid job ID", success: false });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found", success: false });
    }

    if (job.created_by.toString() !== req.id) {
      return res.status(403).json({
        message: "You are not authorized to delete this job",
        success: false,
      });
    }

    await Application.deleteMany({ job: jobId });
    await Job.findByIdAndDelete(jobId);

    return res.status(200).json({
      message: "Job deleted successfully",
      success: true,
    });
  } catch (error) {
    console.error("Delete Job Error:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};
