import { setAllJobs } from "@/redux/jobSlice";
import { JOB_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const useGetAllJobs = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { searchedQuery } = useSelector((store) => store.job);

  const keywordParam = typeof searchedQuery === "string" ? searchedQuery.trim() : "";

  useEffect(() => {
    const fetchAllJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = keywordParam
          ? `${JOB_API_ENDPOINT}/get?keyword=${encodeURIComponent(keywordParam)}`
          : `${JOB_API_ENDPOINT}/get`;
        const res = await axios.get(url, {
          withCredentials: true,
        });
        if (res.data.status || res.data.success) {
          dispatch(setAllJobs(res.data.jobs || []));
        } else {
          setError("Failed to fetch jobs.");
        }
      } catch (err) {
        console.error("Fetch Jobs Error:", err);
        setError(err.message || "An error occurred while loading jobs.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllJobs();
  }, [dispatch, keywordParam]);

  return { loading, error };
};

export default useGetAllJobs;
