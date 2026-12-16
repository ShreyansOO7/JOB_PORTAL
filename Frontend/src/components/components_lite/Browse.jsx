import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Job1 from "./Job1";
import { useDispatch, useSelector } from "react-redux";
import { setSearchedQuery } from "@/redux/jobSlice";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { Search } from "lucide-react";
import { Button } from "../ui/button";

const Browse = () => {
  const { loading } = useGetAllJobs();
  const { allJobs, searchedQuery } = useSelector((store) => store.job);
  const dispatch = useDispatch();
  const [localKeyword, setLocalKeyword] = useState(
    typeof searchedQuery === "string" ? searchedQuery : ""
  );

  useEffect(() => {
    return () => {
      dispatch(setSearchedQuery(""));
    };
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setSearchedQuery(localKeyword.trim()));
  };

  const handleClear = () => {
    setLocalKeyword("");
    dispatch(setSearchedQuery(""));
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto py-8 px-4 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="font-bold text-2xl text-gray-900">
            Browse Jobs ({allJobs.length})
          </h1>
          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={localKeyword}
                onChange={(e) => setLocalKeyword(e.target.value)}
                placeholder="Search keyword..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B3AC2]"
              />
            </div>
            <Button type="submit" className="bg-[#6B3AC2] hover:bg-[#552d9b] text-white">
              Search
            </Button>
            {localKeyword && (
              <Button type="button" variant="outline" onClick={handleClear}>
                Reset
              </Button>
            )}
          </form>
        </div>

        {loading ? (
          <p className="text-gray-500 py-8">Loading jobs...</p>
        ) : allJobs.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-xl border border-dashed border-gray-300 text-gray-500">
            No jobs matched your search query.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allJobs.map((job) => (
              <Job1 key={job._id} job={job} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Browse;
