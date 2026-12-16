import React, { useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { useSelector } from "react-redux";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import axios from "axios";
import { JOB_API_ENDPOINT } from "@/utils/data";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";

const PostJob = () => {
  const [input, setInput] = useState({
    title: "",
    description: "",
    requirements: "",
    salary: "",
    location: "",
    jobType: "",
    experience: "",
    position: 1,
    companyId: "",
  });
  const navigate = useNavigate();
  const { companies } = useSelector((store) => store.company);
  const [loading, setLoading] = useState(false);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const selectChangeHandler = (companyId) => {
    setInput({ ...input, companyId });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!input.companyId) {
      toast.error("Please select a company.");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(`${JOB_API_ENDPOINT}/post`, input, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      if (res.data?.success || res.data?.status) {
        toast.success(res.data.message);
        navigate("/admin/jobs");
      } else {
        toast.error(res.data?.message || "Could not post job");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <form
          onSubmit={submitHandler}
          className="p-6 sm:p-8 bg-white border border-gray-200 shadow-sm rounded-xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/admin/jobs")}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <h1 className="text-xl font-bold text-gray-900">Post a New Job</h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label>Job Title</Label>
              <Input
                type="text"
                name="title"
                value={input.title}
                placeholder="e.g. Full Stack MERN Developer"
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                type="text"
                name="location"
                value={input.location}
                placeholder="e.g. Bengaluru"
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Input
                name="description"
                value={input.description}
                placeholder="Describe responsibilities and stack"
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Salary (INR LPA)</Label>
              <Input
                type="number"
                step="0.1"
                min="0"
                name="salary"
                value={input.salary}
                placeholder="e.g. 12"
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Open Positions</Label>
              <Input
                type="number"
                min="1"
                name="position"
                value={input.position}
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Requirements (comma separated)</Label>
              <Input
                type="text"
                name="requirements"
                value={input.requirements}
                placeholder="React.js, Node.js, MongoDB"
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Experience (Years)</Label>
              <Input
                type="number"
                min="0"
                name="experience"
                value={input.experience}
                placeholder="e.g. 2"
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Job Type</Label>
              <Input
                type="text"
                name="jobType"
                value={input.jobType}
                placeholder="Full-Time / Internship / Part-Time"
                onChange={changeEventHandler}
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label className="block mb-1">Company</Label>
              {companies?.length > 0 && (
                <Select onValueChange={selectChangeHandler} value={input.companyId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a Company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {companies.map((company) => (
                        <SelectItem key={company._id} value={company._id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading || companies?.length === 0}
            className="w-full mt-6 bg-[#6B3AC2] hover:bg-[#552d9b] text-white"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Posting...
              </>
            ) : (
              "Post Job"
            )}
          </Button>

          {(!companies || companies.length === 0) && (
            <p className="text-sm font-semibold mt-3 text-center text-red-600">
              *Please register a company before posting jobs.*
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default PostJob;
