import React, { useEffect, useState } from "react";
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
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { companies } = useSelector((store) => store.company);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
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

  useEffect(() => {
    const loadJob = async () => {
      try {
        setFetching(true);
        const res = await axios.get(`${JOB_API_ENDPOINT}/get/${id}`, {
          withCredentials: true,
        });
        const job = res.data?.job;
        if (job) {
          setInput({
            title: job.title || "",
            description: job.description || "",
            requirements: Array.isArray(job.requirements)
              ? job.requirements.join(", ")
              : "",
            salary: job.salary || "",
            location: job.location || "",
            jobType: job.jobType || "",
            experience: job.experienceLevel ?? "",
            position: job.position ?? 1,
            companyId: job.company?._id || job.company || "",
          });
        }
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load job");
      } finally {
        setFetching(false);
      }
    };
    loadJob();
  }, [id]);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.put(`${JOB_API_ENDPOINT}/update/${id}`, input, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      if (res.data?.success) {
        toast.success(res.data.message);
        navigate("/admin/jobs");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update job");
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
            <h1 className="text-xl font-bold text-gray-900">Edit Job Listing</h1>
          </div>

          {fetching ? (
            <p className="text-gray-500 py-8 text-center">Loading job data...</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label>Job Title</Label>
                  <Input name="title" value={input.title} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input name="location" value={input.location} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div className="sm:col-span-2">
                  <Label>Description</Label>
                  <Input name="description" value={input.description} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div>
                  <Label>Salary (INR LPA)</Label>
                  <Input type="number" step="0.1" min="0" name="salary" value={input.salary} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div>
                  <Label>Open Positions</Label>
                  <Input type="number" min="1" name="position" value={input.position} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div>
                  <Label>Requirements (comma separated)</Label>
                  <Input name="requirements" value={input.requirements} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div>
                  <Label>Experience (Years)</Label>
                  <Input type="number" min="0" name="experience" value={input.experience} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div>
                  <Label>Job Type</Label>
                  <Input name="jobType" value={input.jobType} onChange={changeEventHandler} required className="mt-1" />
                </div>
                <div>
                  <Label className="block mb-1">Company</Label>
                  {companies?.length > 0 && (
                    <Select
                      onValueChange={(val) => setInput({ ...input, companyId: val })}
                      value={input.companyId}
                    >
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
                disabled={loading}
                className="w-full mt-6 bg-[#6B3AC2] hover:bg-[#552d9b] text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Job Changes"
                )}
              </Button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default EditJob;
