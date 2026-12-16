import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { LogOut, User2, Menu, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import axios from "axios";
import { setUser } from "@/redux/authSlice";
import { setAllAppliedJobs, setAllAdminJobs } from "@/redux/jobSlice";
import { setCompanies } from "@/redux/companyslice";
import { USER_API_ENDPOINT } from "@/utils/data";

const Navbar = () => {
  const { user } = useSelector((store) => store.auth);
  const { savedJobs } = useSelector((store) => store.job);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const initials = (user?.fullname || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const logoutHandler = async () => {
    try {
      const res = await axios.post(
        `${USER_API_ENDPOINT}/logout`,
        {},
        { withCredentials: true }
      );
      if (res?.data?.success) {
        dispatch(setUser(null));
        dispatch(setAllAppliedJobs([]));
        dispatch(setAllAdminJobs([]));
        dispatch(setCompanies([]));
        navigate("/");
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error("Logout error:", error);
      dispatch(setUser(null));
      navigate("/");
      toast.error(error?.response?.data?.message || "Session cleared.");
    }
  };

  return (
    <div className="bg-white sticky top-0 z-50 shadow-sm border-b border-gray-100">
      <div className="flex items-center justify-between mx-auto max-w-7xl h-16 px-4 md:px-8">
        <div>
          <Link to="/">
            <h1 className="text-2xl font-bold cursor-pointer">
              <span className="text-[#6B3AC2]">Job</span>{" "}
              <span className="text-[#FA4F09]">Hunt</span>
            </h1>
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-700 hover:text-gray-900 focus:outline-none"
            aria-label="Toggle Menu"
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-10">
          <ul className="flex font-medium items-center gap-6">
            {user && user.role === "Recruiter" ? (
              <>
                <li>
                  <Link to="/admin/companies" className="hover:text-[#FA4F09] transition-colors">
                    Companies
                  </Link>
                </li>
                <li>
                  <Link to="/admin/jobs" className="hover:text-[#FA4F09] transition-colors">
                    Jobs
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/Home" className="hover:text-[#FA4F09] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/Browse" className="hover:text-[#FA4F09] transition-colors">
                    Browse
                  </Link>
                </li>
                <li>
                  <Link to="/Jobs" className="hover:text-[#FA4F09] transition-colors">
                    Jobs
                  </Link>
                </li>
                <li>
                  <Link
                    to="/saved-jobs"
                    className="hover:text-[#FA4F09] transition-colors flex items-center gap-1"
                  >
                    Saved Jobs
                    {savedJobs && savedJobs.length > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                        {savedJobs.length}
                      </span>
                    )}
                  </Link>
                </li>
              </>
            )}
          </ul>

          {!user ? (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="outline">Login</Button>
              </Link>
              <Link to="/register">
                <Button className="bg-[#6B3AC2] hover:bg-[#552d9b] text-white">
                  Register
                </Button>
              </Link>
            </div>
          ) : (
            <Popover>
              <PopoverTrigger asChild>
                <Avatar className="cursor-pointer border border-purple-200">
                  <AvatarImage src={user?.profile?.profilePhoto} alt={user?.fullname} />
                  <AvatarFallback className="bg-purple-100 text-[#6B3AC2] font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="flex items-center gap-4">
                  <Avatar className="cursor-pointer">
                    <AvatarImage src={user?.profile?.profilePhoto} alt={user?.fullname} />
                    <AvatarFallback className="bg-purple-100 text-[#6B3AC2] font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{user?.fullname}</h3>
                    <p className="text-xs text-muted-foreground">{user?.role}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {user?.profile?.bio}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col my-3 text-gray-600 gap-1">
                  {user && user.role === "Student" && (
                    <Link
                      to="/Profile"
                      className="flex w-full items-center gap-2 cursor-pointer hover:bg-gray-50 px-2 py-1.5 rounded-md transition-colors text-sm font-medium"
                    >
                      <User2 className="h-4 w-4" />
                      <span>View Profile</span>
                    </Link>
                  )}

                  <button
                    onClick={logoutHandler}
                    className="flex w-full items-center gap-2 cursor-pointer hover:bg-red-50 text-red-600 px-2 py-1.5 rounded-md transition-colors text-sm font-medium text-left"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 absolute w-full shadow-lg left-0 z-50">
          <ul className="flex flex-col font-medium gap-3">
            {user && user.role === "Recruiter" ? (
              <>
                <li>
                  <Link to="/admin/companies" onClick={() => setIsMenuOpen(false)} className="block py-2 hover:text-[#FA4F09]">
                    Companies
                  </Link>
                </li>
                <li>
                  <Link to="/admin/jobs" onClick={() => setIsMenuOpen(false)} className="block py-2 hover:text-[#FA4F09]">
                    Jobs
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/Home" onClick={() => setIsMenuOpen(false)} className="block py-2 hover:text-[#FA4F09]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/Browse" onClick={() => setIsMenuOpen(false)} className="block py-2 hover:text-[#FA4F09]">
                    Browse
                  </Link>
                </li>
                <li>
                  <Link to="/Jobs" onClick={() => setIsMenuOpen(false)} className="block py-2 hover:text-[#FA4F09]">
                    Jobs
                  </Link>
                </li>
                <li>
                  <Link to="/saved-jobs" onClick={() => setIsMenuOpen(false)} className="py-2 hover:text-[#FA4F09] flex items-center gap-2">
                    Saved Jobs
                    {savedJobs && savedJobs.length > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                        {savedJobs.length}
                      </span>
                    )}
                  </Link>
                </li>
              </>
            )}

            <li className="pt-4 border-t border-gray-100 flex flex-col gap-3">
              {!user ? (
                <>
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w-full">
                    <Button variant="outline" className="w-full justify-center">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsMenuOpen(false)} className="w-full">
                    <Button className="w-full justify-center bg-[#6B3AC2] hover:bg-[#552d9b] text-white">
                      Register
                    </Button>
                  </Link>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                    <Avatar>
                      <AvatarImage src={user?.profile?.profilePhoto} alt={user?.fullname} />
                      <AvatarFallback className="bg-purple-100 text-[#6B3AC2] font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium text-sm">{user?.fullname}</h3>
                      <p className="text-xs text-gray-500">{user?.role}</p>
                    </div>
                  </div>

                  {user && user.role === "Student" && (
                    <Link to="/Profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2 text-gray-700 py-2">
                      <User2 size={18} />
                      <span>Profile</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logoutHandler();
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center gap-2 text-red-600 py-2 font-medium text-left"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default Navbar;
