const { normalizeSkill, cleanSkillLabel } = require("../utils/skillUtils");

const getSkillLabels = (skills) => {
  if (!Array.isArray(skills)) return new Map();

  const labels = new Map();
  for (const skill of skills) {
    const normalized = normalizeSkill(skill);
    if (normalized && !labels.has(normalized)) {
      labels.set(normalized, cleanSkillLabel(skill));
    }
  }
  return labels;
};

const getUserId = (user) => {
  if (!user || user._id === undefined || user._id === null) return null;
  return user._id.toString();
};

const getCompatibility = (currentUser, candidate) => {
  const currentUserId = getUserId(currentUser);
  const candidateId = getUserId(candidate);
  if (currentUserId && candidateId && currentUserId === candidateId) return null;

  const currentUserTeaches = getSkillLabels(currentUser.teachSkills);
  const currentUserLearns = getSkillLabels(currentUser.learnSkills);
  const candidateTeaches = getSkillLabels(candidate.teachSkills);
  const candidateLearns = getSkillLabels(candidate.learnSkills);

  const aCanTeachB = [...currentUserTeaches]
    .filter(([skill]) => candidateLearns.has(skill))
    .map(([, label]) => label);
  const bCanTeachA = [...candidateTeaches]
    .filter(([skill]) => currentUserLearns.has(skill))
    .map(([, label]) => label);

  if (aCanTeachB.length === 0 && bCanTeachA.length === 0) return null;

  const direction =
    aCanTeachB.length > 0 && bCanTeachA.length > 0
      ? "both"
      : aCanTeachB.length > 0
        ? "you_teach"
        : "they_teach";

  return {
    type: direction === "both" ? "perfect" : "partial",
    direction,
    aCanTeachB,
    bCanTeachA,
  };
};

const findMatches = (currentUser, candidates) =>
  candidates
    .map((candidate) => ({
      candidate,
      compatibility: getCompatibility(currentUser, candidate),
    }))
    .filter(({ compatibility }) => compatibility !== null)
    .sort(
      (a, b) =>
        (a.compatibility.type === "perfect" ? 0 : 1) -
        (b.compatibility.type === "perfect" ? 0 : 1)
    )
    .map(({ candidate, compatibility }) => ({
      candidate,
      ...compatibility,
    }));

module.exports = {
  getCompatibility,
  findMatches,
};
