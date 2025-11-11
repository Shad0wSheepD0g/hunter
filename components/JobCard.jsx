export default function JobCard({ job }) {
  return (
    <div className="p-4 border rounded-lg shadow">
      <h2 className="text-xl font-semibold">{job.title}</h2>
      <p className="text-gray-600">{job.company}</p>
      <p className="text-sm">{job.location}</p>
      <a
        href={job.url}
        target="_blank"
        className="text-blue-600 underline mt-2 block"
        rel="noopener noreferrer"
      >
        View Job
      </a>
    </div>
  );
}