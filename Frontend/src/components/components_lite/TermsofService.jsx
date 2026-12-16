import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const TermsOfService = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 md:px-8 py-10 bg-white my-8 rounded-2xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center text-[#6B3AC2]">
          Terms of Service — Job Hunt
        </h1>

        <h2 className="text-xl font-semibold mt-6 mb-3">1. Introduction</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Welcome to Job Hunt. These Terms of Service govern your access to and use of the Job Hunt
          MERN recruitment platform. By accessing or using Job Hunt, you agree to comply with these terms.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-3">2. Acceptance of Terms</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          By registering an account or browsing listings on Job Hunt, you confirm that you accept
          these Terms of Service and our Privacy Policy.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-3">3. User Responsibilities</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Job seekers must provide accurate profile and resume details. Recruiters must publish
          truthful, non-discriminatory job listings and evaluate applicants fairly.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-3">4. Limitation of Liability</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Job Hunt is provided on an &quot;as is&quot; basis as a recruitment facilitation portal and is not
          liable for indirect or consequential damages arising from third-party hiring decisions.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-3">5. Governing Law &amp; Contact</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          These terms are governed by the laws of India. Questions may be directed to{" "}
          <span className="font-semibold text-[#6B3AC2]">support@jobhunt.local</span>.
        </p>
      </main>
      <Footer />
    </div>
  );
};

export default TermsOfService;
