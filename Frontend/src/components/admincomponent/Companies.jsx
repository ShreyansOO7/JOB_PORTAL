import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import CompaniesTable from "./CompaniesTable";
import { useNavigate } from "react-router-dom";
import useGetAllCompanies from "@/hooks/usegetAllCompanies";
import useGetAllAdminJobs from "@/hooks/useGetAllJAdminobs";
import { useDispatch, useSelector } from "react-redux";
import { setSearchCompanyByText } from "@/redux/companyslice";
import { Building2, Briefcase, Users } from "lucide-react";

const Companies = () => {
  const navigate = useNavigate();
  useGetAllCompanies();
  useGetAllAdminJobs();

  const [input, setInput] = useState("");
  const dispatch = useDispatch();
  const { companies } = useSelector((store) => store.company);
  const { allAdminJobs } = useSelector((store) => store.job);

  const totalApplicants = (allAdminJobs || []).reduce(
    (sum, j) => sum + (j?.applications?.length || 0),
    0
  );

  useEffect(() => {
    dispatch(setSearchCompanyByText(input));
  }, [input, dispatch]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto py-8 px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Recruiter Dashboard</h1>
          <p className="text-sm text-gray-500">
            Manage your registered companies, active job postings, and incoming applicants.
          </p>
        </div>

        {/* Summary Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-purple-50 text-[#6B3AC2] flex items-center justify-center">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">Companies</p>
              <p className="text-2xl font-bold text-gray-900">{companies?.length || 0}</p>
            </div>
          </div>

          <div
            onClick={() => navigate("/admin/jobs")}
            className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 cursor-pointer hover:border-purple-200 transition-colors"
          >
            <div className="h-12 w-12 rounded-lg bg-orange-50 text-[#FA4F09] flex items-center justify-center">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">Jobs Posted</p>
              <p className="text-2xl font-bold text-gray-900">{allAdminJobs?.length || 0}</p>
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
              placeholder="Filter companies by name..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button
              className="w-full sm:w-auto bg-[#6B3AC2] hover:bg-[#552d9b] text-white"
              onClick={() => navigate("/admin/companies/create")}
            >
              Add Company
            </Button>
          </div>
          <div className="overflow-x-auto">
            <CompaniesTable />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Companies;
