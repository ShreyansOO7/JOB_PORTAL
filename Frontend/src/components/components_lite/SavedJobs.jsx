import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Job1 from "./Job1";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { motion } from "framer-motion";

const SavedJobs = () => {
  const { savedJobs } = useSelector((store) => store.job);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto py-8 px-4 md:px-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">
          Saved Jobs ({savedJobs?.length || 0})
        </h1>
        {!savedJobs || savedJobs.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
            <p className="text-gray-600 mb-4">You haven&apos;t saved any jobs yet.</p>
            <Link to="/Jobs">
              <Button className="bg-[#6B3AC2] hover:bg-[#552d9b] text-white">
                Explore Jobs
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedJobs.map((job) => (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                key={job._id}
                className="h-full"
              >
                <Job1 job={job} />
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default SavedJobs;
