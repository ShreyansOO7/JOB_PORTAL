import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Edit2, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { JOB_API_ENDPOINT } from "@/utils/data";
import { setAllAdminJobs } from "@/redux/jobSlice";
import { toast } from "sonner";

const AdminJobsTable = () => {
  const { allAdminJobs, searchJobByText } = useSelector((store) => store.job);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [filterJobs, setFilterJobs] = useState(allAdminJobs || []);

  useEffect(() => {
    const list = allAdminJobs || [];
    const filteredJobs = list.filter((job) => {
      if (!searchJobByText) return true;
      return (
        job.title?.toLowerCase().includes(searchJobByText.toLowerCase()) ||
        job?.company?.name?.toLowerCase().includes(searchJobByText.toLowerCase())
      );
    });
    setFilterJobs(filteredJobs);
  }, [allAdminJobs, searchJobByText]);

  const deleteJobHandler = async (jobId) => {
    try {
      const res = await axios.delete(`${JOB_API_ENDPOINT}/delete/${jobId}`, {
        withCredentials: true,
      });
      if (res.data?.success) {
        dispatch(
          setAllAdminJobs((allAdminJobs || []).filter((j) => j._id !== jobId))
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete job");
    }
  };

  return (
    <div>
      <Table>
        <TableCaption>Your posted jobs</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Company Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Applicants</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filterJobs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                No jobs posted yet. Click &quot;Post New Job&quot; to publish an opening.
              </TableCell>
            </TableRow>
          ) : (
            filterJobs.map((job) => (
              <TableRow key={job._id}>
                <TableCell className="font-medium">{job?.company?.name || "—"}</TableCell>
                <TableCell>{job.title}</TableCell>
                <TableCell className="text-gray-600">{job.location}</TableCell>
                <TableCell>{job?.applications?.length || 0}</TableCell>
                <TableCell>{job.createdAt?.split("T")[0]}</TableCell>
                <TableCell className="text-right">
                  <Popover>
                    <PopoverTrigger className="p-1.5 rounded hover:bg-gray-100">
                      <MoreHorizontal className="h-4 w-4" />
                    </PopoverTrigger>
                    <PopoverContent className="w-40 p-2 space-y-1">
                      <div
                        onClick={() => navigate(`/admin/jobs/${job._id}/edit`)}
                        className="flex items-center gap-2 w-full cursor-pointer px-2 py-1.5 rounded hover:bg-gray-100 text-sm"
                      >
                        <Edit2 className="w-4 h-4" />
                        <span>Edit Job</span>
                      </div>
                      <div
                        onClick={() => navigate(`/admin/jobs/${job._id}/applicants`)}
                        className="flex items-center gap-2 w-full cursor-pointer px-2 py-1.5 rounded hover:bg-gray-100 text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Applicants</span>
                      </div>
                      <hr />
                      <div
                        onClick={() => deleteJobHandler(job._id)}
                        className="flex items-center gap-2 w-full cursor-pointer px-2 py-1.5 rounded hover:bg-red-50 text-red-600 text-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Job</span>
                      </div>
                    </PopoverContent>
                  </Popover>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default AdminJobsTable;
