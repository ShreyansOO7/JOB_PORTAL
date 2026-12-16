import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Bookmark } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { saveJob } from "@/redux/jobSlice";
import { toast } from "sonner";

const Job1 = ({ job }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { savedJobs } = useSelector((store) => store.job);
  const { user } = useSelector((store) => store.auth);

  const isSaved = savedJobs?.some((savedJob) => savedJob._id === job._id);

  const daysAgoFunction = (mongodbTime) => {
    if (!mongodbTime) return 0;
    const createdAt = new Date(mongodbTime);
    const currentTime = new Date();
    const diff = currentTime - createdAt;
    return Math.max(0, Math.floor(diff / (1000 * 24 * 60 * 60)));
  };

  const handleSaveJob = () => {
    if (!user) {
      toast.error("Please login to save jobs");
      navigate("/login");
      return;
    }
    dispatch(saveJob(job));
    toast.success(isSaved ? "Removed from Saved Jobs" : "Job saved for later");
  };

  const companyName = job?.company?.name || "Company";
  const initials = companyName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const days = daysAgoFunction(job?.createdAt);

  return (
    <div className="p-5 rounded-xl shadow-sm bg-white border border-gray-200 hover:shadow-md transition-shadow w-full h-full flex flex-col">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          {days === 0 ? "Today" : `${days} days ago`}
        </p>
        <Button
          variant="outline"
          className="rounded-full h-8 w-8"
          size="icon"
          onClick={handleSaveJob}
          aria-label="Save Job"
        >
          <Bookmark className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} />
        </Button>
      </div>

      <div className="flex items-center gap-3 my-3">
        <Avatar className="h-11 w-11 border border-gray-100 shrink-0">
          <AvatarImage src={job?.company?.logo} alt={companyName} />
          <AvatarFallback className="bg-purple-50 text-[#6B3AC2] font-bold text-xs">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="font-semibold text-base text-gray-900">{companyName}</h2>
          <p className="text-xs text-gray-500">{job?.location || "India"}</p>
        </div>
      </div>

      <div className="flex-1">
        <h1 className="font-bold text-lg text-gray-900 mb-1">{job?.title}</h1>
        <p className="text-sm text-gray-600 line-clamp-2">{job?.description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <Badge className="text-blue-700 bg-blue-50 font-semibold" variant="ghost">
          {job?.position} Positions
        </Badge>
        <Badge className="text-[#F83002] bg-orange-50 font-semibold" variant="ghost">
          {job?.jobType}
        </Badge>
        <Badge className="text-[#7209b7] bg-purple-50 font-semibold" variant="ghost">
          {job?.salary} LPA
        </Badge>
      </div>

      <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-50">
        <Button
          onClick={() => navigate(`/description/${job?._id}`)}
          variant="outline"
          className="flex-1"
        >
          Details
        </Button>
        <Button
          className={
            isSaved
              ? "bg-gray-500 hover:bg-gray-600 flex-1 text-white"
              : "bg-[#6B3AC2] hover:bg-[#552d9b] flex-1 text-white"
          }
          onClick={handleSaveJob}
        >
          {isSaved ? "Saved" : "Save For Later"}
        </Button>
      </div>
    </div>
  );
};

export default Job1;
