import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AdminJobsTable from "./AdminJobsTable";
import useGetAllAdminJobs from "@/hooks/useGetAllJAdminobs";
import useGetAllCompanies from "@/hooks/usegetAllCompanies";
import { setSearchJobByText } from "@/redux/jobSlice";
import { Briefcase, Users, CheckCircle2 } from "lucide-react";

const AdminJobs = () => {
  useGetAllAdminJobs();
  useGetAllCompanies();

  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const dispatch = useDispatch();
  const { allAdminJobs } = useSelector((store) => store.job);

  const totalApplicants = (allAdminJobs || []).reduce(
    (sum, j) => sum + (j?.applications?.length || 0),
    0
  );
  const openPositions = (allAdminJobs || []).reduce(
    (sum, j) => sum + (Number(j?.position) || 0),
    0
  );

  useEffect(() => {
    dispatch(setSearchJobByText(input));
  }, [input, dispatch]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto py-8 px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Manage Posted Jobs</h1>
          <p className="text-sm text-gray-500">
            Create, edit, delete job openings and review candidate applications.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-purple-50 text-[#6B3AC2] flex items-center justify-center">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">Posted Jobs</p>
              <p className="text-2xl font-bold text-gray-900">{allAdminJobs?.length || 0}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">Open Positions</p>
              <p className="text-2xl font-bold text-gray-900">{openPositions}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">Total Applicants</p>
              <p className="text-2xl font-bold text-gray-900">{totalApplicants}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-5 gap-4">
            <Input
              className="w-full sm:w-72"
              placeholder="Filter by role or company..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button
              className="w-full sm:w-auto bg-[#6B3AC2] hover:bg-[#552d9b] text-white"
              onClick={() => navigate("/admin/jobs/create")}
            >
              Post New Job
            </Button>
          </div>
          <div className="overflow-x-auto">
            <AdminJobsTable />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminJobs;
