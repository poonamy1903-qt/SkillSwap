export const normalizeSkill = (skill) =>
  typeof skill === "string" ? skill.trim().replace(/\s+/g, " ").toLowerCase() : "";

export const cleanSkillLabel = (skill) =>
  typeof skill === "string" ? skill.trim().replace(/\s+/g, " ") : "";

export const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";
