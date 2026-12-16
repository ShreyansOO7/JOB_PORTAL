import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { uploadMedia } from "../utils/uploadMedia.js";
import { sendOtpEmail, sendPasswordResetEmail } from "../utils/mailer.js";

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds rate limit
const MAX_OTP_ATTEMPTS = 5;

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

const hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp).trim()).digest("hex");

const verifyOtpHash = (submittedOtp, storedHash) => {
  if (!submittedOtp || !storedHash) return false;
  const candidateHash = hashOtp(submittedOtp);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const buildSafeUser = (user) => ({
  _id: user._id,
  fullname: user.fullname,
  email: user.email,
  phoneNumber: user.phoneNumber,
  role: user.role,
  isVerified: user.isVerified,
  profile: user.profile,
});

const setAuthCookie = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
  res.cookie("token", token, {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "Strict",
    secure: process.env.NODE_ENV === "production",
  });
  return token;
};

// ==========================================
// REGISTER USER (with Real Gmail OTP Delivery)
// ==========================================
export const register = async (req, res) => {
  try {
    const {
      fullname,
      email,
      phoneNumber,
      password,
      role,
      termsAcceptedAt,
    } = req.body;

    if (!fullname?.trim() || !email?.trim() || !phoneNumber?.trim() || !password || !role) {
      return res.status(400).json({
        message: "All required fields must be filled",
        success: false,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
        success: false,
      });
    }

    const normalizedPhone = phoneNumber.trim();
    if (!/^[+\d][\d\s-]{7,15}$/.test(normalizedPhone)) {
      return res.status(400).json({
        message: "Please provide a valid phone number",
        success: false,
      });
    }

    if (!["Student", "Recruiter"].includes(role)) {
      return res.status(400).json({
        message: "Role must be either Student or Recruiter",
        success: false,
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
        success: false,
      });
    }

    if (!termsAcceptedAt) {
      return res.status(400).json({
        message: "You must accept the Terms and Conditions to register",
        success: false,
      });
    }

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(400).json({
        message: "Email already exists",
        success: false,
      });
    }

    const existingPhone = await User.findOne({ phoneNumber: normalizedPhone });
    if (existingPhone) {
      return res.status(400).json({
        message: "Phone number already exists",
        success: false,
      });
    }

    let profilePhoto = "";
    let uploadWarning = null;
    if (req.file) {
      const uploaded = await uploadMedia(req.file, "avatars");
      profilePhoto = uploaded.url;
      uploadWarning = uploaded.warning;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const now = new Date();

    const newUser = new User({
      fullname: fullname.trim(),
      email: normalizedEmail,
      phoneNumber: normalizedPhone,
      password: hashedPassword,
      role,
      termsAcceptedAt,
      isVerified: false,
      otp: otpHash,
      otpExpiry: new Date(now.getTime() + OTP_EXPIRY_MS),
      lastOtpSentAt: now,
      otpAttempts: 0,
      profile: {
        profilePhoto,
      },
    });

    await newUser.save();

    try {
      await sendOtpEmail(normalizedEmail, otp);
      return res.status(201).json({
        message: "An OTP has been sent to your registered email address.",
        otpSent: true,
        warning: uploadWarning,
        success: true,
      });
    } catch (mailError) {
      // Prevent inconsistent unverified user record if initial email delivery fails
      await User.findByIdAndDelete(newUser._id);
      console.error("Registration OTP delivery failed:", mailError.message);
      return res.status(503).json({
        message: "Unable to send verification OTP email. Please try again later.",
        success: false,
      });
    }
  } catch (error) {
    console.error("Registration Error:", error);
    return res.status(500).json({
      message: "Server error registering user",
      success: false,
    });
  }
};

// ==========================================
// VERIFY EMAIL OTP (auto-logs in on success)
// ==========================================
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email?.trim() || !otp?.trim()) {
      return res.status(400).json({
        message: "Email and 6-digit OTP are required",
        success: false,
      });
    }

    const trimmedOtp = otp.trim();
    if (!/^\d{6}$/.test(trimmedOtp)) {
      return res.status(400).json({
        message: "Please enter a valid 6-digit numeric OTP",
        success: false,
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        message: "Email is already verified. Please login.",
        success: false,
      });
    }

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({
        message: "No active OTP found. Please click Resend OTP.",
        success: false,
      });
    }

    if (user.otpExpiry < new Date()) {
      user.otp = undefined;
      user.otpExpiry = undefined;
      user.otpAttempts = 0;
      await user.save();
      return res.status(400).json({
        message: "OTP has expired. Please request a new OTP.",
        success: false,
      });
    }

    if ((user.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.otp = undefined;
      user.otpExpiry = undefined;
      await user.save();
      return res.status(429).json({
        message: "Too many failed OTP attempts. Please request a new OTP.",
        success: false,
      });
    }

    if (!verifyOtpHash(trimmedOtp, user.otp)) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({
        message: "Incorrect OTP. Please check your email and try again.",
        success: false,
      });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpAttempts = 0;
    await user.save();

    setAuthCookie(res, user._id);
    return res.status(200).json({
      message: "Email verified successfully. Welcome to Job Hunt!",
      user: buildSafeUser(user),
      success: true,
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return res.status(500).json({
      message: "Server error verifying OTP",
      success: false,
    });
  }
};

// ==========================================
// RESEND OTP (rate-limited, invalidates old OTP)
// ==========================================
export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email?.trim()) {
      return res.status(400).json({
        message: "Email is required",
        success: false,
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        message: "Email is already verified. Please login.",
        success: false,
      });
    }

    const now = new Date();
    if (user.lastOtpSentAt && now.getTime() - user.lastOtpSentAt.getTime() < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil(
        (RESEND_COOLDOWN_MS - (now.getTime() - user.lastOtpSentAt.getTime())) / 1000
      );
      return res.status(429).json({
        message: `Please wait ${waitSec} seconds before requesting a new OTP.`,
        success: false,
      });
    }

    const prevOtp = user.otp;
    const prevExpiry = user.otpExpiry;
    const prevSentAt = user.lastOtpSentAt;

    const newOtp = generateOtp();
    user.otp = hashOtp(newOtp);
    user.otpExpiry = new Date(now.getTime() + OTP_EXPIRY_MS);
    user.lastOtpSentAt = now;
    user.otpAttempts = 0;
    await user.save();

    try {
      await sendOtpEmail(user.email, newOtp);
      return res.status(200).json({
        message: "A new OTP has been sent to your registered email address.",
        success: true,
      });
    } catch (mailError) {
      user.otp = prevOtp;
      user.otpExpiry = prevExpiry;
      user.lastOtpSentAt = prevSentAt;
      await user.save();
      console.error("Resend OTP delivery failed:", mailError.message);
      return res.status(503).json({
        message: "Failed to send OTP email. Please try again later.",
        success: false,
      });
    }
  } catch (error) {
    console.error("Resend OTP Error:", error);
    return res.status(500).json({
      message: "Server error resending OTP",
      success: false,
    });
  }
};

// ==========================================
// FORGOT PASSWORD (send reset OTP via Gmail SMTP)
// ==========================================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email?.trim()) {
      return res.status(400).json({
        message: "Email is required",
        success: false,
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({
        message: "No account found with that email address",
        success: false,
      });
    }

    const now = new Date();
    if (user.lastOtpSentAt && now.getTime() - user.lastOtpSentAt.getTime() < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil(
        (RESEND_COOLDOWN_MS - (now.getTime() - user.lastOtpSentAt.getTime())) / 1000
      );
      return res.status(429).json({
        message: `Please wait ${waitSec} seconds before requesting another OTP.`,
        success: false,
      });
    }

    const prevOtp = user.otp;
    const prevExpiry = user.otpExpiry;
    const prevSentAt = user.lastOtpSentAt;

    const otp = generateOtp();
    user.otp = hashOtp(otp);
    user.otpExpiry = new Date(now.getTime() + OTP_EXPIRY_MS);
    user.lastOtpSentAt = now;
    user.otpAttempts = 0;
    await user.save();

    try {
      await sendPasswordResetEmail(user.email, otp);
      return res.status(200).json({
        message: "An OTP has been sent to your registered email address.",
        success: true,
      });
    } catch (mailError) {
      user.otp = prevOtp;
      user.otpExpiry = prevExpiry;
      user.lastOtpSentAt = prevSentAt;
      await user.save();
      console.error("Forgot password OTP delivery failed:", mailError.message);
      return res.status(503).json({
        message: "Unable to send password reset email. Please try again later.",
        success: false,
      });
    }
  } catch (error) {
    console.error("Forgot Password Error:", error);
    return res.status(500).json({
      message: "Server error sending reset OTP",
      success: false,
    });
  }
};

// ==========================================
// RESET PASSWORD (verify OTP & update password)
// ==========================================
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email?.trim() || !otp?.trim() || !newPassword) {
      return res.status(400).json({
        message: "Email, OTP, and new password are required",
        success: false,
      });
    }

    const trimmedOtp = otp.trim();
    if (!/^\d{6}$/.test(trimmedOtp)) {
      return res.status(400).json({
        message: "Please enter a valid 6-digit numeric OTP",
        success: false,
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters",
        success: false,
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({
        message: "No active password reset OTP found. Please request a new OTP.",
        success: false,
      });
    }

    if (user.otpExpiry < new Date()) {
      user.otp = undefined;
      user.otpExpiry = undefined;
      user.otpAttempts = 0;
      await user.save();
      return res.status(400).json({
        message: "OTP has expired. Please request a new OTP.",
        success: false,
      });
    }

    if ((user.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.otp = undefined;
      user.otpExpiry = undefined;
      await user.save();
      return res.status(429).json({
        message: "Too many failed OTP attempts. Please request a new OTP.",
        success: false,
      });
    }

    if (!verifyOtpHash(trimmedOtp, user.otp)) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({
        message: "Incorrect OTP. Please try again.",
        success: false,
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpAttempts = 0;
    await user.save();

    return res.status(200).json({
      message: "Password reset successfully. Please login with your new password.",
      success: true,
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({
      message: "Server error resetting password",
      success: false,
    });
  }
};

// ==========================================
// LOGIN USER
// ==========================================
export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email?.trim() || !password || !role) {
      return res.status(400).json({
        message: "Email, password and role are required",
        success: false,
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    if (user.role !== role) {
      return res.status(403).json({
        message: "You don't have the necessary role to access this resource",
        success: false,
      });
    }

    if (user.isVerified === false) {
      const now = new Date();
      if (!user.lastOtpSentAt || now.getTime() - user.lastOtpSentAt.getTime() >= RESEND_COOLDOWN_MS) {
        const otp = generateOtp();
        user.otp = hashOtp(otp);
        user.otpExpiry = new Date(now.getTime() + OTP_EXPIRY_MS);
        user.lastOtpSentAt = now;
        user.otpAttempts = 0;
        await user.save();
        try {
          await sendOtpEmail(user.email, otp);
        } catch (mailErr) {
          console.error("Login verification OTP email failed:", mailErr.message);
        }
      }
      return res.status(403).json({
        message: "Please verify your email via OTP before logging in.",
        needVerification: true,
        success: false,
      });
    }

    setAuthCookie(res, user._id);

    return res.status(200).json({
      message: `Welcome back ${user.fullname}`,
      user: buildSafeUser(user),
      success: true,
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      message: "Server error login failed",
      success: false,
    });
  }
};

// ==========================================
// LOGOUT USER
// ==========================================
export const logout = async (req, res) => {
  try {
    return res
      .status(200)
      .cookie("token", "", {
        maxAge: 0,
        httpOnly: true,
        sameSite: "Strict",
        secure: process.env.NODE_ENV === "production",
      })
      .json({
        message: "Logged out successfully.",
        success: true,
      });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({
      message: "Server error during logout",
      success: false,
    });
  }
};

// ==========================================
// GET CURRENT LOGGED-IN USER
// ==========================================
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.id).select("-password -otp -otpExpiry -otpAttempts");
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }
    return res.status(200).json({ user: buildSafeUser(user), success: true });
  } catch (error) {
    console.error("GetMe Error:", error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};

// ==========================================
// UPDATE PROFILE (Photo + Resume File / URL + Skills)
// ==========================================
export const updateProfile = async (req, res) => {
  try {
    const {
      fullname,
      email,
      phoneNumber,
      bio,
      skills,
      resume,
    } = req.body;

    const userId = req.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    if (!user.profile) {
      user.profile = {};
    }

    const warnings = [];
    const photoFile = req.file || req.files?.file?.[0];
    const resumeFile = req.files?.resumeFile?.[0];

    if (photoFile) {
      const uploadedPhoto = await uploadMedia(photoFile, "avatars");
      user.profile.profilePhoto = uploadedPhoto.url;
      if (uploadedPhoto.warning) warnings.push(uploadedPhoto.warning);
    }

    if (resumeFile) {
      const uploadedResume = await uploadMedia(resumeFile, "resumes");
      user.profile.resume = uploadedResume.url;
      user.profile.resumeOriginalName = resumeFile.originalname;
      if (uploadedResume.warning) warnings.push(uploadedResume.warning);
    } else if (resume !== undefined) {
      user.profile.resume = resume.trim();
      if (!resume.trim()) {
        user.profile.resumeOriginalName = "";
      }
    }

    if (email && email.trim().toLowerCase() !== user.email) {
      const normalizedEmail = email.trim().toLowerCase();
      if (!isValidEmail(normalizedEmail)) {
        return res.status(400).json({ message: "Invalid email format", success: false });
      }
      const dupEmail = await User.findOne({ email: normalizedEmail, _id: { $ne: userId } });
      if (dupEmail) {
        return res.status(400).json({ message: "Email is already in use", success: false });
      }
      user.email = normalizedEmail;
    }

    if (phoneNumber && phoneNumber.trim() !== user.phoneNumber) {
      const normalizedPhone = phoneNumber.trim();
      const dupPhone = await User.findOne({ phoneNumber: normalizedPhone, _id: { $ne: userId } });
      if (dupPhone) {
        return res.status(400).json({ message: "Phone number is already in use", success: false });
      }
      user.phoneNumber = normalizedPhone;
    }

    if (fullname?.trim()) user.fullname = fullname.trim();
    if (bio !== undefined) user.profile.bio = bio;

    if (skills !== undefined) {
      if (Array.isArray(skills)) {
        user.profile.skills = skills.map((s) => String(s).trim()).filter(Boolean);
      } else {
        user.profile.skills = String(skills)
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean);
      }
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      warning: warnings.length > 0 ? warnings.join(" ") : null,
      user: buildSafeUser(user),
      success: true,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return res.status(500).json({
      message: "Server error updating profile",
      success: false,
    });
  }
};
