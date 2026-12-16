import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Contact, FileText, Mail, Pen } from "lucide-react";
import { Badge } from "../ui/badge";
import AppliedJob from "./AppliedJob";
import EditProfileModal from "./EditProfileModal";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useGetAppliedJobs from "@/hooks/useGetAllAppliedJobs";

const Profile = () => {
  useGetAppliedJobs();
  const [open, setOpen] = useState(false);
  const { user } = useSelector((store) => store.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (user.role === "Recruiter") {
      navigate("/admin/companies");
    }
  }, [user, navigate]);

  if (!user) return null;

  const isResume = Boolean(user?.profile?.resume);

  const initials = (user?.fullname || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl my-6 p-6 sm:p-8 shadow-sm w-[95%] sm:w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 sm:gap-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 w-full sm:w-auto text-center sm:text-left">
            <Avatar className="h-24 w-24 border border-purple-200">
              <AvatarImage src={user?.profile?.profilePhoto} alt={user?.fullname} />
              <AvatarFallback className="bg-purple-100 text-[#6B3AC2] text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="font-bold text-2xl text-gray-900 mt-2 sm:mt-0">
                {user?.fullname}
              </h1>
              <p className="text-gray-600 mt-1">
                {user?.profile?.bio || "Add a short bio to stand out to recruiters."}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setOpen(true)}
            className="self-end sm:self-auto gap-2"
            variant="outline"
          >
            <Pen className="h-4 w-4" />
            Edit Profile
          </Button>
        </div>

        <div className="my-6 space-y-2 text-gray-700">
          <div className="flex items-center gap-3 break-all">
            <Mail className="h-4 w-4 shrink-0 text-[#6B3AC2]" />
            <a href={`mailto:${user?.email}`} className="hover:underline">
              {user?.email}
            </a>
          </div>
          <div className="flex items-center gap-3 break-all">
            <Contact className="h-4 w-4 shrink-0 text-[#6B3AC2]" />
            <a href={`tel:${user?.phoneNumber}`} className="hover:underline">
              {user?.phoneNumber}
            </a>
          </div>
        </div>

        <div className="my-5">
          <h2 className="font-bold text-gray-900 mb-2">Skills</h2>
          <div className="flex flex-wrap items-center gap-2">
            {user?.profile?.skills?.length > 0 ? (
              user.profile.skills.map((item, index) => (
                <Badge key={index} className="bg-purple-50 text-[#6B3AC2] hover:bg-purple-100">
                  {item}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-gray-500">No skills added yet.</span>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <label className="text-sm font-bold text-gray-900 block mb-1">
            Resume / Portfolio
          </label>
          {isResume ? (
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={user?.profile?.resume}
              className="inline-flex items-center gap-2 text-blue-600 hover:underline font-medium text-sm"
            >
              <FileText className="h-4 w-4" />
              {user?.profile?.resumeOriginalName || "View Resume / Portfolio"}
            </a>
          ) : (
            <span className="text-sm text-gray-500">No resume uploaded or linked yet.</span>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl p-6 shadow-sm w-[95%] sm:w-full">
        <h2 className="text-xl mb-4 font-bold text-gray-900">Applied Jobs</h2>
        <AppliedJob />
      </div>

      <EditProfileModal open={open} setOpen={setOpen} />
      <Footer />
    </div>
  );
};

export default Profile;
