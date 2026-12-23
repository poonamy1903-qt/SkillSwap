const { findMatches, getCompatibility } = require("../services/matchingService");

describe("matchingService", () => {
  const currentUser = {
    _id: "current-user",
    teachSkills: [" Java   Script ", "React"],
    learnSkills: ["  SQL "],
  };

  test("normalizes whitespace and casing and preserves explicit match direction", () => {
    const compatibility = getCompatibility(currentUser, {
      _id: "candidate",
      teachSkills: ["  sql"],
      learnSkills: [" java   script "],
    });

    expect(compatibility).toEqual({
      type: "perfect",
      direction: "both",
      aCanTeachB: ["Java Script"],
      bCanTeachA: ["sql"],
    });
  });

  test("sorts reciprocal matches before one-way matches", () => {
    const matches = findMatches(currentUser, [
      {
        _id: "partial",
        teachSkills: [],
        learnSkills: ["react"],
      },
      {
        _id: "perfect",
        teachSkills: ["sql"],
        learnSkills: ["react"],
      },
    ]);

    expect(matches.map(({ candidate, type, direction }) => ({
      id: candidate._id,
      type,
      direction,
    }))).toEqual([
      { id: "perfect", type: "perfect", direction: "both" },
      { id: "partial", type: "partial", direction: "you_teach" },
    ]);
  });

  test("excludes self, blank skills, non-strings, and candidates without overlap", () => {
    const matches = findMatches(currentUser, [
      { _id: "current-user", teachSkills: ["sql"], learnSkills: ["react"] },
      { _id: "blank", teachSkills: ["  "], learnSkills: [null] },
      { _id: "unmatched", teachSkills: ["Python"], learnSkills: ["Go"] },
    ]);

    expect(matches).toEqual([]);
  });

  test("labels a single reverse-direction overlap as they_teach", () => {
    expect(
      getCompatibility(currentUser, {
        _id: "candidate",
        teachSkills: ["sql"],
        learnSkills: [],
      })
    ).toEqual({
      type: "partial",
      direction: "they_teach",
      aCanTeachB: [],
      bCanTeachA: ["sql"],
    });
  });
});
