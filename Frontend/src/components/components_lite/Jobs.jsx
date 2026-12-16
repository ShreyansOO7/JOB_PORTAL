import React, { useMemo, useState } from "react";
import Navbar from "./Navbar";
import FilterCard from "./Filtercard";
import Job1 from "./Job1";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Search } from "lucide-react";

const INITIAL_FILTERS = {
  locations: [],
  jobTypes: [],
  experience: [],
  salary: [],
};

const matchesExperience = (expLevel, ranges) => {
  if (ranges.length === 0) return true;
  const yrs = Number(expLevel) || 0;
  return ranges.some((r) => {
    if (r === "0-1 years") return yrs <= 1;
    if (r === "1-3 years") return yrs >= 1 && yrs <= 3;
    if (r === "3-5 years") return yrs >= 3 && yrs <= 5;
    if (r === "5+ years") return yrs >= 5;
    return false;
  });
};

const matchesSalary = (salaryStr, ranges) => {
  if (ranges.length === 0) return true;
  const val = Number(salaryStr) || 0;
  return ranges.some((r) => {
    if (r === "0-6 LPA") return val <= 6;
    if (r === "6-12 LPA") return val > 6 && val <= 12;
    if (r === "12-20 LPA") return val > 12 && val <= 20;
    if (r === "20+ LPA") return val > 20;
    return false;
  });
};

const Jobs = () => {
  const { loading } = useGetAllJobs();
  const { allJobs } = useSelector((store) => store.job);
  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const toggleFilter = (groupKey, value) => {
    setFilters((prev) => {
      const current = prev[groupKey] || [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [groupKey]: next };
    });
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSearchText("");
  };

  const filteredJobs = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return (allJobs || []).filter((job) => {
      const matchesKeyword =
        !q ||
        job.title?.toLowerCase().includes(q) ||
        job.description?.toLowerCase().includes(q) ||
        job.location?.toLowerCase().includes(q) ||
        job.company?.name?.toLowerCase().includes(q) ||
        job.requirements?.some((req) => req.toLowerCase().includes(q));

      const matchesLoc =
        filters.locations.length === 0 ||
        filters.locations.some((loc) =>
          job.location?.toLowerCase().includes(loc.toLowerCase())
        );

      const matchesType =
        filters.jobTypes.length === 0 ||
        filters.jobTypes.some(
          (jt) => job.jobType?.toLowerCase() === jt.toLowerCase()
        );

      const matchesExp = matchesExperience(job.experienceLevel, filters.experience);
      const matchesSal = matchesSalary(job.salary, filters.salary);

      return matchesKeyword && matchesLoc && matchesType && matchesExp && matchesSal;
    });
  }, [allJobs, searchText, filters]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 px-4 md:px-8">
        {/* Search bar */}
        <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by title, skill, company, or city..."
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B3AC2]"
            />
          </div>
          <p className="text-sm text-gray-600 font-medium">
            Showing <span className="font-bold text-gray-900">{filteredJobs.length}</span> of{" "}
            {allJobs?.length || 0} jobs
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-1/4 md:min-w-[240px]">
            <FilterCard
              filters={filters}
              onToggle={toggleFilter}
              onClear={clearFilters}
            />
          </div>

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-60 rounded-xl bg-white border border-gray-200 p-5 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
                <h3 className="text-lg font-semibold text-gray-800">No matching jobs found</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Try clearing some filters or adjusting your search keywords.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredJobs.map((job) => (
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default Jobs;
