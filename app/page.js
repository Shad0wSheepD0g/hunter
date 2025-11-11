"use client";
import { useState } from "react";
import JobCard from "../components/JobCard";

export default function Home() {
  const [title, setTitle] = useState("");
  const [exclude, setExclude] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    const res = await fetch(`/api/jobs?title=${encodeURIComponent(title)}&exclude=${encodeURIComponent(exclude)}`);
    const data = await res.json();
    setJobs(data.jobs || []);
    setLoading(false);
  };

  return (
    <main className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Job Hunting App</h1>

      <div className="flex gap-2 mb-4">
        <input
          className="border p-2 rounded w-1/2"
          placeholder="Search job title (e.g. Software Engineer)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="border p-2 rounded w-1/2"
          placeholder="Exclude keywords (comma separated)"
          value={exclude}
          onChange={(e) => setExclude(e.target.value)}
        />
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={handleSearch}
        >
          Search
        </button>
      </div>

      {loading && <p>Loading...</p>}

      <div className="grid gap-4">
          {jobs.length === 0 && !loading ? (
            <p className="text-gray-500">No jobs found. Try a different search.</p>
          ) : (
            jobs.map((job, idx) => (
              <JobCard key={idx} job={job} />
            ))
          )}
      </div>
    </main>
  );
}