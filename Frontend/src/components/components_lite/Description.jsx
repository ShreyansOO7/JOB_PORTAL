import React, { useEffect, useState } from "react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useParams, useNavigate } from "react-router-dom";
import { JOB_API_ENDPOINT, APPLICATION_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setSingleJob, saveJob } from "@/redux/jobSlice";
import { toast } from "sonner";
import { ArrowLeft, Bookmark } from "lucide-react";
import RecommendedJobs from "./RecommendedJobs";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Description = () => {
  const navigate = useNavigate();
  const params = useParams();
  const jobId = params.id;

  const { singleJob, savedJobs } = useSelector((store) => store.job);
  const { user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isApplied, setIsApplied] = useState(false);
  const isSaved = savedJobs?.some((j) => j._id === singleJob?._id);

  const handleSaveJob = () => {
    if (!user) {
      toast.error("Please login to save jobs");
      navigate("/login");
      return;
    }
    dispatch(saveJob(singleJob));
    toast.success(isSaved ? "Removed from Saved Jobs" : "Job saved for later");
  };

  const applyJobHandler = async () => {
    if (!user) {
      toast.error("Please login to apply for this job");
      navigate("/login");
      return;
    }
    if (user.role !== "Student") {
      toast.error("Only students/job seekers can apply for jobs");
      return;
    }
    try {
      const res = await axios.get(
        `${APPLICATION_API_ENDPOINT}/apply/${jobId}`,
        { withCredentials: true }
      );
      if (res.data.success) {
        setIsApplied(true);
        const updateSingleJob = {
          ...singleJob,
          applications: [...(singleJob.applications || []), { applicant: user?._id }],
        };
        dispatch(setSingleJob(updateSingleJob));
        toast.success(res.data.message);
      }
    } catch (err) {
      console.error("Apply Error:", err);
      toast.error(err?.response?.data?.message || "Failed to submit application");
    }
  };

  useEffect(() => {
    const fetchSingleJob = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${JOB_API_ENDPOINT}/get/${jobId}`, {
          withCredentials: true,
        });
        if (res.data.status || res.data.success) {
          dispatch(setSingleJob(res.data.job));
          const applied = (res.data.job?.applications || []).some(
            (application) =>
              (application.applicant?._id || application.applicant) === user?._id
          );
          setIsApplied(applied);
        } else {
          setError("Failed to fetch job details.");
        }
      } catch (err) {
        console.error("Fetch Job Detail Error:", err);
        setError(err?.response?.data?.message || "Could not load job details.");
      } finally {
        setLoading(false);
      }
    };

    fetchSingleJob();
  }, [jobId, dispatch, user?._id]);

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="max-w-5xl mx-auto my-12 px-4 text-gray-500">
          Loading job details...
        </div>
      </div>
    );
  }

  if (error || !singleJob) {
    return (
      <div>
        <Navbar />
        <div className="max-w-5xl mx-auto my-12 px-4">
          <Button onClick={() => navigate(-1)} variant="ghost" className="mb-4 gap-2">
            <ArrowLeft size={18} /> Back
          </Button>
          <div className="p-6 rounded-xl bg-red-50 border border-red-200 text-red-700">
            {error || "Job not found."}
          </div>
        </div>
      </div>
    );
  }

  const companyName = singleJob?.company?.name || "Hiring Organization";
  const initials = companyName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto py-8 px-4 md:px-8">
        <Button
          onClick={() => navigate(-1)}
          variant="ghost"
          className="mb-4 flex items-center gap-2 text-gray-600"
        >
          <ArrowLeft size={18} />
          Back
        </Button>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <Avatar className="h-14 w-14 border border-gray-200">
                <AvatarImage src={singleJob?.company?.logo} alt={companyName} />
                <AvatarFallback className="bg-purple-50 text-[#6B3AC2] font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-bold text-2xl text-gray-900">{singleJob?.title}</h1>
                <p className="text-sm text-gray-600 font-medium mt-0.5">
                  {companyName} • {singleJob?.location}
                </p>
                <div className="flex flex-wrap gap-2 items-center mt-3">
                  <Badge className="text-blue-600 bg-blue-50 font-bold" variant="ghost">
                    {singleJob?.position} Open Positions
                  </Badge>
                  <Badge className="text-[#FA4F09] bg-orange-50 font-bold" variant="ghost">
                    {singleJob?.salary} LPA
                  </Badge>
                  <Badge className="text-[#6B3AC2] bg-purple-50 font-bold" variant="ghost">
                    {singleJob?.location}
                  </Badge>
                  <Badge className="text-gray-800 bg-gray-100 font-bold" variant="ghost">
                    {singleJob?.jobType}
                  </Badge>
                </div>
              </div>
            </div>

            {user?.role !== "Recruiter" && (
              <div className="w-full md:w-auto flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSaveJob}
                  className="gap-2"
                >
                  <Bookmark className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} />
                  {isSaved ? "Saved" : "Save"}
                </Button>
                <Button
                  onClick={isApplied ? undefined : applyJobHandler}
                  disabled={isApplied}
                  className={`rounded-lg flex-1 md:flex-none px-6 ${
                    isApplied
                      ? "bg-gray-500 cursor-not-allowed text-white"
                      : "bg-[#6B3AC2] hover:bg-[#552d9b] text-white"
                  }`}
                >
                  {isApplied ? "Already Applied" : "Apply Now"}
                </Button>
              </div>
            )}
          </div>

          <div className="border-t border-b border-gray-200 py-5 my-6">
            <h2 className="font-bold text-base text-gray-900 mb-2">Job Description</h2>
            <p className="text-gray-700 leading-relaxed">{singleJob?.description}</p>
          </div>

          {singleJob?.requirements?.length > 0 && (
            <div className="mb-6">
              <h2 className="font-bold text-base text-gray-900 mb-2">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {singleJob.requirements.map((req, idx) => (
                  <Badge key={idx} variant="secondary" className="px-3 py-1">
                    {req}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm bg-gray-50 p-4 rounded-xl">
            <div>
              <span className="font-bold text-gray-700">Openings: </span>
              <span className="text-gray-800">{singleJob?.position} Positions</span>
            </div>
            <div>
              <span className="font-bold text-gray-700">Location: </span>
              <span className="text-gray-800">{singleJob?.location}</span>
            </div>
            <div>
              <span className="font-bold text-gray-700">Salary: </span>
              <span className="text-gray-800">{singleJob?.salary} LPA</span>
            </div>
            <div>
              <span className="font-bold text-gray-700">Experience: </span>
              <span className="text-gray-800">{singleJob?.experienceLevel} Year(s)</span>
            </div>
            <div>
              <span className="font-bold text-gray-700">Total Applicants: </span>
              <span className="text-gray-800">{singleJob?.applications?.length || 0}</span>
            </div>
            <div>
              <span className="font-bold text-gray-700">Posted On: </span>
              <span className="text-gray-800">
                {singleJob?.createdAt ? singleJob.createdAt.split("T")[0] : "N/A"}
              </span>
            </div>
          </div>
        </div>

        <RecommendedJobs jobId={jobId} />
      </div>
      <Footer />
    </div>
  );
};

export default Description;
