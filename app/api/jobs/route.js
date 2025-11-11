import fetch from "node-fetch";

// app/api/jobs/route.js

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title") || "";
  const exclude = (searchParams.get("exclude") || "")
    .split(",")
    .map(w => w.trim().toLowerCase())
    .filter(Boolean);

  // 🔹 Helpers to filter jobs
  const filterJobs = (jobs, getTitle) =>
    jobs.filter(job => {
      const txt = getTitle(job)?.toLowerCase() || "";
      return (
        txt.includes(title.toLowerCase()) &&
        !exclude.some(word => txt.includes(word))
      );
    });

  // 🔹 Fetch from RemoteOK
  async function fetchRemoteOK() {
    try {
      const res = await fetch("https://remoteok.io/api");
      const data = await res.json();
      const jobs = filterJobs(data, j => j.position).map(j => ({
        source: "RemoteOK",
        title: j.position,
        company: j.company,
        location: j.location || "Remote",
        url: j.url,
      }));
      return jobs;
    } catch (err) {
      console.error("RemoteOK error:", err);
      return [];
    }
  }

  // 🔹 Fetch from Remotive
  async function fetchRemotive() {
    try {
      const res = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(title)}`);
      const { jobs } = await res.json();
      const filtered = filterJobs(jobs, j => j.title).map(j => ({
        source: "Remotive",
        title: j.title,
        company: j.company_name,
        location: j.candidate_required_location || "Remote",
        url: j.url,
      }));
      return filtered;
    } catch (err) {
      console.error("Remotive error:", err);
      return [];
    }
  }

  // 🔹 Fetch from Indeed (via RapidAPI)
  async function fetchIndeed() {
    try {
      const res = await fetch("https://indeed12.p.rapidapi.com/", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "X-RapidAPI-Key": "bdd83abe87msh6b062a143bab9fap1aba5djsn64828960adf3",
          "X-RapidAPI-Host": "indeed12.p.rapidapi.com",
        },
        body: JSON.stringify({ search_terms: title, location: "remote" }),
      });
      const data = await res.json();
      const filtered = filterJobs(data?.results || [], j => j.title).map(j => ({
        source: "Indeed",
        title: j.title,
        company: j.company,
        location: j.location,
        url: j.url,
      }));
      return filtered;
    } catch (err) {
      console.error("Indeed error:", err);
      return [];
    }
  }

  // 🔹 Fetch from Adzuna
  async function fetchAdzuna() {
    try {
      const url = `https://api.adzuna.com/v1/api/jobs/us/search/1?app_id=${"288ef71c"}&app_key=${"8f62f28a8e6d8fe3ffeaf27960592cab"}&what=${encodeURIComponent(title)}&where=remote&content-type=application/json`;
      const res = await fetch(url);
      const data = await res.json();
      const filtered = filterJobs(data?.results || [], j => j.title).map(j => ({
        source: "Adzuna",
        title: j.title,
        company: j.company.display_name,
        location: j.location.display_name,
        url: j.redirect_url,
      }));
      return filtered;
    } catch (err) {
      console.error("Adzuna error:", err);
      return [];
    }
  }

  // 🔹 Fetch all sources in parallel
  const [remoteok, remotive, indeed, adzuna] = await Promise.all([
    fetchRemoteOK(),
    fetchRemotive(),
    fetchIndeed(),
    fetchAdzuna(),
  ]);

  const jobs = [...remoteok, ...remotive, ...indeed, ...adzuna];

  return new Response(JSON.stringify({ jobs }), {
    headers: { "Content-Type": "application/json" },
  });
}
