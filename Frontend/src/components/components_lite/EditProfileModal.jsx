import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { USER_API_ENDPOINT } from "@/utils/data";
import { setUser } from "@/redux/authSlice";
import { Loader2, KeyRound } from "lucide-react";

const EditProfileModal = ({ open, setOpen }) => {
  const [loading, setLoading] = useState(false);
  const { user } = useSelector((store) => store.auth);

  const [input, setInput] = useState({
    fullname: "",
    email: "",
    phoneNumber: "",
    bio: "",
    skills: "",
    resume: "",
    photoFile: null,
    resumeFile: null,
  });

  useEffect(() => {
    if (user) {
      setInput({
        fullname: user.fullname || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        bio: user.profile?.bio || "",
        skills: Array.isArray(user.profile?.skills)
          ? user.profile.skills.join(", ")
          : "",
        resume: user.profile?.resume || "",
        photoFile: null,
        resumeFile: null,
      });
    }
  }, [user, open]);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const changePasswordHandler = () => {
    setOpen(false);
    navigate("/forgot-password", {
      state: { email: user?.email, fromProfile: true },
    });
  };

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("fullname", input.fullname);
    formData.append("email", input.email);
    formData.append("phoneNumber", input.phoneNumber);
    formData.append("bio", input.bio);
    formData.append("skills", input.skills);
    formData.append("resume", input.resume);

    if (input.photoFile) {
      formData.append("file", input.photoFile);
    }
    if (input.resumeFile) {
      formData.append("resumeFile", input.resumeFile);
    }

    try {
      setLoading(true);
      const res = await axios.post(
        `${USER_API_ENDPOINT}/profile/update`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        dispatch(setUser(res.data.user));
        toast.success(res.data.message);
        if (res.data.warning) {
          toast.warning(res.data.warning);
        }
        setOpen(false);
      }
    } catch (error) {
      console.error("Update Profile Error:", error);
      toast.error(error?.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="sm:max-w-[540px] w-[95vw] rounded-xl max-h-[90vh] overflow-y-auto"
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>

        <form onSubmit={submitHandler}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="name" className="text-left sm:text-right">
                Name
              </Label>
              <input
                type="text"
                id="name"
                value={input.fullname}
                name="fullname"
                onChange={changeEventHandler}
                required
                className="col-span-1 sm:col-span-3 border border-gray-300 rounded-md p-2 w-full text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="email" className="text-left sm:text-right">
                Email
              </Label>
              <input
                type="email"
                id="email"
                value={input.email}
                name="email"
                onChange={changeEventHandler}
                required
                className="col-span-1 sm:col-span-3 border border-gray-300 rounded-md p-2 w-full text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="phone" className="text-left sm:text-right">
                Phone
              </Label>
              <input
                type="tel"
                id="phone"
                value={input.phoneNumber}
                name="phoneNumber"
                onChange={changeEventHandler}
                required
                className="col-span-1 sm:col-span-3 border border-gray-300 rounded-md p-2 w-full text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="bio" className="text-left sm:text-right">
                Bio
              </Label>
              <input
                type="text"
                id="bio"
                value={input.bio}
                name="bio"
                onChange={changeEventHandler}
                className="col-span-1 sm:col-span-3 border border-gray-300 rounded-md p-2 w-full text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="skills" className="text-left sm:text-right">
                Skills
              </Label>
              <input
                id="skills"
                name="skills"
                value={input.skills}
                onChange={changeEventHandler}
                placeholder="React, Node.js, MongoDB"
                className="col-span-1 sm:col-span-3 border border-gray-300 rounded-md p-2 w-full text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="photoFile" className="text-left sm:text-right">
                Profile Photo
              </Label>
              <input
                type="file"
                id="photoFile"
                accept="image/*"
                onChange={(e) =>
                  setInput({ ...input, photoFile: e.target.files?.[0] || null })
                }
                className="col-span-1 sm:col-span-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="resumeFile" className="text-left sm:text-right">
                Upload Resume
              </Label>
              <input
                type="file"
                id="resumeFile"
                accept=".pdf,.doc,.docx,application/pdf"
                onChange={(e) =>
                  setInput({ ...input, resumeFile: e.target.files?.[0] || null })
                }
                className="col-span-1 sm:col-span-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
              <Label htmlFor="resume" className="text-left sm:text-right">
                Or Resume URL
              </Label>
              <input
                type="url"
                id="resume"
                name="resume"
                value={input.resume}
                onChange={changeEventHandler}
                placeholder="https://..."
                className="col-span-1 sm:col-span-3 border border-gray-300 rounded-md p-2 w-full text-sm"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="w-full my-2 bg-[#6B3AC2] hover:bg-[#552d9b] text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>

        <div className="border-t pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={changePasswordHandler}
            className="w-full flex items-center gap-2"
          >
            <KeyRound className="h-4 w-4" />
            Change Password
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileModal;
