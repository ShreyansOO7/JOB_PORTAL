import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 md:px-8 py-10 bg-white my-8 rounded-2xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center text-[#6B3AC2]">
          Privacy Policy — Job Hunt
        </h1>

        <h2 className="text-xl font-semibold mt-6 mb-3">1. Introduction</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          This Privacy Policy outlines how Job Hunt collects, uses, and protects your personal
          information when you use our job portal platform.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-3">2. Information We Collect</h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
          <li>
            <strong>Account &amp; Profile Information:</strong> Full name, email address, phone number,
            profile photo, skills, biography, and uploaded resume or portfolio links.
          </li>
          <li>
            <strong>Recruiter &amp; Company Information:</strong> Company name, description, website,
            location, logo, and job postings.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-6 mb-3">3. How We Use Your Information</h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
          <li>To authenticate Students and Recruiters securely using encrypted passwords and httpOnly JWT cookies.</li>
          <li>To connect job seekers with employers during job applications and status tracking.</li>
          <li>To provide relevant AI-assisted job recommendations and email OTP verification.</li>
        </ul>

        <h2 className="text-xl font-semibold mt-6 mb-3">4. Data Security</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Passwords are salted and hashed with bcryptjs before database persistence, and we never sell
          or rent your personal information to third parties.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-3">5. Contact</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          For privacy questions regarding Job Hunt, contact the platform administrator at{" "}
          <span className="font-semibold text-[#6B3AC2]">support@jobhunt.local</span>.
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
