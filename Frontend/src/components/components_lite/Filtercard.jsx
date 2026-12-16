import React from "react";
import { Button } from "../ui/button";

export const FILTER_GROUPS = [
  {
    key: "locations",
    filterType: "Location",
    array: [
      "Bengaluru",
      "Hyderabad",
      "Noida",
      "Delhi",
      "Pune",
      "Mumbai",
      "Gurugram",
      "Remote",
    ],
  },
  {
    key: "jobTypes",
    filterType: "Job Type",
    array: ["Full-Time", "Part-Time", "Internship"],
  },
  {
    key: "experience",
    filterType: "Experience",
    array: ["0-1 years", "1-3 years", "3-5 years", "5+ years"],
  },
  {
    key: "salary",
    filterType: "Salary (INR)",
    array: ["0-6 LPA", "6-12 LPA", "12-20 LPA", "20+ LPA"],
  },
];

const Filter = ({ filters, onToggle, onClear }) => {
  const activeCount = Object.values(filters).reduce((acc, arr) => acc + arr.length, 0);

  return (
    <div className="w-full bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg text-gray-900">Filter Jobs</h1>
        {activeCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-xs text-[#FA4F09] hover:text-orange-700 px-2 h-7"
          >
            Clear ({activeCount})
          </Button>
        )}
      </div>
      <hr className="mt-3" />
      <div className="mt-4 space-y-5">
        {FILTER_GROUPS.map((group, index) => (
          <div key={group.key}>
            <h2 className="font-semibold text-sm uppercase tracking-wide text-gray-700 mb-2">
              {group.filterType}
            </h2>
            <div className="space-y-1.5">
              {group.array.map((item, indx) => {
                const itemId = `filter-${index}-${indx}`;
                const checked = filters[group.key]?.includes(item) || false;
                return (
                  <div key={itemId} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={itemId}
                      checked={checked}
                      onChange={() => onToggle(group.key, item)}
                      className="w-4 h-4 accent-[#6B3AC2] rounded cursor-pointer"
                    />
                    <label
                      htmlFor={itemId}
                      className="cursor-pointer text-sm text-gray-700 hover:text-gray-900"
                    >
                      {item}
                    </label>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Filter;
