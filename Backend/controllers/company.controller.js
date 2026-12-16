import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import { uploadMedia } from "../utils/uploadMedia.js";

export const registerCompany = async (req, res) => {
  try {
    const { companyName } = req.body;
    if (!companyName || !companyName.trim()) {
      return res.status(400).json({
        message: "Company name is required",
        success: false,
      });
    }

    const trimmedName = companyName.trim();
    const existingCompany = await Company.findOne({
      name: { $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });

    if (existingCompany) {
      return res.status(400).json({
        message: "Company already exists",
        success: false,
      });
    }

    const company = await Company.create({
      name: trimmedName,
      userId: req.id,
    });

    return res.status(201).json({
      message: "Company registered successfully.",
      company,
      success: true,
    });
  } catch (error) {
    console.error("Register Company Error:", error);
    return res.status(500).json({
      message: "Server error registering company",
      success: false,
    });
  }
};

export const getAllCompanies = async (req, res) => {
  try {
    const userId = req.id;
    const companies = await Company.find({ userId }).sort({ createdAt: -1 });
    return res.status(200).json({
      companies,
      success: true,
    });
  } catch (error) {
    console.error("Get All Companies Error:", error);
    return res.status(500).json({
      message: "Server error fetching companies",
      success: false,
    });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const companyId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return res.status(400).json({ message: "Invalid company ID", success: false });
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Company not found", success: false });
    }
    return res.status(200).json({ company, success: true });
  } catch (error) {
    console.error("Get Company By Id Error:", error);
    return res.status(500).json({
      message: "Server error fetching company",
      success: false,
    });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const companyId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return res.status(400).json({ message: "Invalid company ID", success: false });
    }

    const existingCompany = await Company.findById(companyId);
    if (!existingCompany) {
      return res.status(404).json({ message: "Company not found", success: false });
    }

    if (existingCompany.userId.toString() !== req.id) {
      return res.status(403).json({
        message: "You are not authorized to update this company",
        success: false,
      });
    }

    const { name, description, website, location } = req.body;
    const updateData = {};

    if (name !== undefined && name.trim()) {
      const duplicate = await Company.findOne({
        name: name.trim(),
        _id: { $ne: companyId },
      });
      if (duplicate) {
        return res.status(400).json({
          message: "Another company with this name already exists",
          success: false,
        });
      }
      updateData.name = name.trim();
    }
    if (description !== undefined) updateData.description = description;
    if (website !== undefined) updateData.website = website;
    if (location !== undefined) updateData.location = location;

    let warning = null;
    if (req.file) {
      const uploaded = await uploadMedia(req.file, "company-logos");
      updateData.logo = uploaded.url;
      warning = uploaded.warning;
    }

    const company = await Company.findByIdAndUpdate(companyId, updateData, {
      returnDocument: "after",
    });

    return res.status(200).json({
      message: "Company information updated successfully",
      warning,
      company,
      success: true,
    });
  } catch (error) {
    console.error("Update Company Error:", error);
    return res.status(500).json({
      message: "Server error updating company",
      success: false,
    });
  }
};
