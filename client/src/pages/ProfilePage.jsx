import { useEffect, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import api, { getErrorMessage } from "../api/axios";
import ErrorMessage from "../components/ErrorMessage";
import RatingStars from "../components/RatingStars";
import SkillTag from "../components/SkillTag";
import { useAuth } from "../context/AuthContext";
import { cleanSkillLabel, normalizeSkill } from "../utils/format";

export default function ProfilePage() {
  const { user, reviewSummary, setUser, refreshProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [teachSkills, setTeachSkills] = useState(user?.teachSkills || []);
  const [learnSkills, setLearnSkills] = useState(user?.learnSkills || []);

  const [teachInput, setTeachInput] = useState("");
  const [learnInput, setLearnInput] = useState("");
  const [skillError, setSkillError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refreshProfile().catch(() => {});
  }, [refreshProfile]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBio(user.bio || "");
      setTeachSkills(user.teachSkills || []);
      setLearnSkills(user.learnSkills || []);
    }
  }, [user]);

  const addSkill = (rawValue, list, setList, clearInput, label) => {
    setSkillError("");
    setSuccess("");
    const cleaned = cleanSkillLabel(rawValue);
    if (!cleaned) {
      setSkillError(`Please enter a valid ${label} skill.`);
      return;
    }

    const exists = list.some((skill) => normalizeSkill(skill) === normalizeSkill(cleaned));
    if (exists) {
      setSkillError(`"${cleaned}" is already in your ${label} list.`);
      return;
    }

    setList([...list, cleaned]);
    clearInput("");
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setSkillError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put("/users/me", {
        name: name.trim(),
        bio: bio.trim(),
        teachSkills,
        learnSkills,
      });
      setUser(data.user);
      setSuccess("Profile saved successfully. Your matches will update automatically.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your bio and skills updated so SkillSwap finds accurate matches.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-right">
          <p className="text-xs font-medium text-slate-500">Your Rating</p>
          <div className="mt-0.5">
            <RatingStars
              value={reviewSummary.averageRating}
              count={reviewSummary.totalReviews}
              showValue
            />
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <ErrorMessage message={error || skillError} />

        {success && (
          <div
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            role="status"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={80}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700">
              Email <span className="font-normal text-slate-400">(read-only)</span>
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user?.email || ""}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2 text-sm text-slate-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-bio" className="block text-sm font-medium text-slate-700">
            Short bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={400}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your background, goals, or preferred learning style..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          <p className="mt-1 text-right text-xs text-slate-400">{bio.length}/400</p>
        </div>

        {/* Skills I can teach */}
        <div>
          <label htmlFor="teach-skill-input" className="block text-sm font-semibold text-slate-800">
            Skills I can teach
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="teach-skill-input"
              type="text"
              value={teachInput}
              onChange={(e) => setTeachInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill(teachInput, teachSkills, setTeachSkills, setTeachInput, "teach");
                }
              }}
              placeholder="e.g. React, Python, SQL"
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <button
              type="button"
              onClick={() =>
                addSkill(teachInput, teachSkills, setTeachSkills, setTeachInput, "teach")
              }
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {teachSkills.length === 0 ? (
              <p className="text-xs text-slate-500">No teaching skills added yet.</p>
            ) : (
              teachSkills.map((skill) => (
                <SkillTag
                  key={skill}
                  label={skill}
                  variant="teach"
                  onRemove={() =>
                    setTeachSkills(teachSkills.filter((item) => item !== skill))
                  }
                />
              ))
            )}
          </div>
        </div>

        {/* Skills I want to learn */}
        <div>
          <label htmlFor="learn-skill-input" className="block text-sm font-semibold text-slate-800">
            Skills I want to learn
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="learn-skill-input"
              type="text"
              value={learnInput}
              onChange={(e) => setLearnInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill(learnInput, learnSkills, setLearnSkills, setLearnInput, "learn");
                }
              }}
              placeholder="e.g. Node.js, UI Design, Docker"
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <button
              type="button"
              onClick={() =>
                addSkill(learnInput, learnSkills, setLearnSkills, setLearnInput, "learn")
              }
              className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {learnSkills.length === 0 ? (
              <p className="text-xs text-slate-500">No learning skills added yet.</p>
            ) : (
              learnSkills.map((skill) => (
                <SkillTag
                  key={skill}
                  label={skill}
                  variant="learn"
                  onRemove={() =>
                    setLearnSkills(learnSkills.filter((item) => item !== skill))
                  }
                />
              ))
            )}
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
