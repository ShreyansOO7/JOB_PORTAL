import React from "react";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";

const JobCards = ({ job }) => {
  const navigate = useNavigate();
  const companyName = job?.company?.name || "Hiring Company";
  const initials = companyName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      onClick={() => navigate(`/description/${job._id}`)}
      className="p-5 rounded-xl shadow-sm bg-white border border-gray-200 cursor-pointer hover:shadow-xl hover:border-purple-200 transition-all flex flex-col justify-between w-full h-full"
    >
      <div>
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-10 w-10 border border-gray-100">
            <AvatarImage src={job?.company?.logo} alt={companyName} />
            <AvatarFallback className="bg-purple-50 text-[#6B3AC2] font-bold text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-base font-semibold text-gray-900">{companyName}</h3>
            <p className="text-xs text-gray-500">{job?.location || "India"}</p>
          </div>
        </div>
        <h2 className="font-bold text-lg text-gray-900 mb-1">{job?.title}</h2>
        <p className="text-sm text-gray-600 line-clamp-2">{job?.description}</p>
      </div>

      <div className="flex flex-wrap gap-2 items-center mt-4 pt-3 border-t border-gray-50">
        <Badge className="text-blue-600 bg-blue-50 font-semibold" variant="ghost">
          {job?.position} Positions
        </Badge>
        <Badge className="text-[#FA4F09] bg-orange-50 font-semibold" variant="ghost">
          {job?.salary} LPA
        </Badge>
        <Badge className="text-[#6B3AC2] bg-purple-50 font-semibold" variant="ghost">
          {job?.jobType}
        </Badge>
      </div>
    </div>
  );
};

export default JobCards;
