import React from "react";
import JobCards from "./JobCards";
import { useSelector } from "react-redux";

const LatestJobs = ({ loading, error }) => {
  const allJobs = useSelector((state) => state.job?.allJobs || []);

  return (
    <div className="max-w-7xl mx-auto my-16 px-4 md:px-8">
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="text-3xl md:text-4xl font-bold">
          <span className="text-[#6A38C2]">Latest &amp; Top </span>Job Openings
        </h2>
        <span className="text-sm text-gray-500">{allJobs.length} openings available</span>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          [1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="p-5 rounded-xl shadow-sm bg-white border border-gray-200 animate-pulse"
            >
              <div className="h-4 w-1/3 rounded bg-gray-200" />
              <div className="h-5 w-3/4 rounded bg-gray-200 my-3" />
              <div className="space-y-2">
                <div className="h-2 w-full rounded bg-gray-200" />
                <div className="h-2 w-5/6 rounded bg-gray-200" />
              </div>
              <div className="flex gap-2 mt-4">
                <div className="h-5 w-16 rounded bg-gray-200" />
                <div className="h-5 w-12 rounded bg-gray-200" />
                <div className="h-5 w-14 rounded bg-gray-200" />
              </div>
            </div>
          ))
        ) : allJobs.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            No job openings are currently available. Check back soon!
          </div>
        ) : (
          allJobs.slice(0, 6).map((job) =>
            job?._id ? <JobCards key={job._id} job={job} /> : null
          )
        )}
      </div>
    </div>
  );
};

export default LatestJobs;
