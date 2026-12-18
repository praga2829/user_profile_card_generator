const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data", "profiles.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readProfiles() {
  try { return JSON.parse(fs.readFileSync(DATA, "utf8")); }
  catch { return []; }
}
function saveProfiles(rows) {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA, JSON.stringify(rows, null, 2));
}
function clean(value, max) {
  return String(value || "").trim().replace(/\\s+/g, " ").slice(0, max);
}
function safeUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(clean(value, 250));
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}
function buildProfile(body) {
  const name = clean(body.name, 50);
  const bio = clean(body.bio, 240);
  const skills = clean(body.skills, 180).split(",").map(s => s.trim()).filter(Boolean).slice(0, 10);
  const socialLinks = {
    github: safeUrl(body.github),
    linkedin: safeUrl(body.linkedin),
    website: safeUrl(body.website)
  };
  if (name.length < 2) return { error: "Name must contain at least 2 characters." };
  if (!bio) return { error: "Please enter a short bio." };
  if (!skills.length) return { error: "Enter at least one skill, separated by commas." };
  for (const key of ["github", "linkedin", "website"]) {
    if (body[key] && !socialLinks[key]) return { error: key + " must be a valid http:// or https:// link." };
  }
  return { profile: {
    id: crypto.randomUUID(), name, bio, skills, socialLinks,
    initials: name.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase(),
    createdAt: new Date().toISOString()
  }};
}
function renderCard(p) {
  const skills = p.skills.map(s => `<span class="skill">${escapeHtml(s)}</span>`).join("");
  const links = Object.entries(p.socialLinks).filter(([,u]) => u)
    .map(([k,u]) => `<a href="${escapeHtml(u)}" target="_blank" rel="noopener noreferrer">${escapeHtml(k)}</a>`).join("");
  return `<article class="profile-card"><div class="avatar">${escapeHtml(p.initials)}</div>
    <h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.bio)}</p><h3>Skills</h3>
    <div class="skills">${skills}</div><div class="social-links">${links}</div>
    <small>Created ${new Date(p.createdAt).toLocaleString()}</small></article>`;
}

app.post("/api/profiles", (req, res) => {
  const result = buildProfile(req.body);
  if (result.error) return res.status(400).json({ message: result.error });
  const rows = readProfiles();
  rows.unshift(result.profile);
  saveProfiles(rows);
  res.status(201).json({
    message: "Profile created and saved successfully.",
    profile: result.profile,
    cardHtml: renderCard(result.profile)
  });
});
app.get("/api/profiles", (req, res) => res.json({ profiles: readProfiles() }));
app.get("/api/profiles/:id", (req, res) => {
  const profile = readProfiles().find(p => p.id === req.params.id);
  if (!profile) return res.status(404).json({ message: "Profile not found." });
  res.json({ profile, cardHtml: renderCard(profile) });
});
app.get("/api/health", (req, res) => res.json({ status: "ok", savedProfiles: readProfiles().length }));

app.listen(PORT, () => console.log(`User Profile Card Generator running at http://localhost:${PORT}`));
