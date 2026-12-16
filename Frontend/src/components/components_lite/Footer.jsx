import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h2 className="text-2xl font-bold text-white">
            <span className="text-[#9D7BFF]">Job</span>{" "}
            <span className="text-[#FA4F09]">Hunt</span>
          </h2>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            A full-stack MERN recruitment portal connecting students and job seekers
            with hiring organizations through intelligent role matching and transparent
            application tracking.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/Home" className="hover:text-[#FA4F09] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/Browse" className="hover:text-[#FA4F09] transition-colors">
                Browse Jobs
              </Link>
            </li>
            <li>
              <Link to="/Jobs" className="hover:text-[#FA4F09] transition-colors">
                Search &amp; Filters
              </Link>
            </li>
            <li>
              <Link to="/saved-jobs" className="hover:text-[#FA4F09] transition-colors">
                Saved Jobs
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3">
            Legal &amp; Policies
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/PrivacyPolicy" className="hover:text-[#FA4F09] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/TermsofService" className="hover:text-[#FA4F09] transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-[#FA4F09] transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Job Hunt – MERN Job Portal. Built for MCA Web Development-II (CA222B).
      </div>
    </footer>
  );
};

export default Footer;
