const normalizeSkill = (skill) => {
  if (typeof skill !== "string") return "";
  return skill.trim().replace(/\s+/g, " ").toLowerCase();
};

const cleanSkillLabel = (skill) => {
  if (typeof skill !== "string") return "";
  return skill.trim().replace(/\s+/g, " ");
};

const sanitizeSkills = (skills, fieldName = "skills") => {
  if (!Array.isArray(skills)) {
    const error = new Error(`${fieldName} must be an array of strings.`);
    error.statusCode = 400;
    throw error;
  }

  const seen = new Set();
  const cleaned = [];

  for (const rawSkill of skills) {
    if (typeof rawSkill !== "string") {
      const error = new Error(`Every item in ${fieldName} must be a string.`);
      error.statusCode = 400;
      throw error;
    }

    const label = cleanSkillLabel(rawSkill);
    if (!label) {
      const error = new Error(`${fieldName} cannot contain blank values.`);
      error.statusCode = 400;
      throw error;
    }

    const normalized = normalizeSkill(label);
    if (seen.has(normalized)) {
      const error = new Error(`Duplicate skill "${label}" in ${fieldName}.`);
      error.statusCode = 400;
      throw error;
    }

    seen.add(normalized);
    cleaned.push(label);
  }

  return cleaned;
};

module.exports = {
  normalizeSkill,
  cleanSkillLabel,
  sanitizeSkills,
};
