import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, MessageSquareText, Star } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import LoadingState from "../components/LoadingState";
import RatingStars from "../components/RatingStars";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

export default function ReviewsPage() {
  const { user, refreshProfile } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [completedRequests, setCompletedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError("");
    try {
      const [reviewsRes, requestsRes] = await Promise.all([
        api.get(`/users/${user._id}/reviews`),
        api.get("/requests", { params: { status: "completed" } }),
      ]);
      setReviews(reviewsRes.data.reviews || []);
      setSummary(reviewsRes.data.summary || { averageRating: 0, totalReviews: 0 });
      const completed = requestsRes.data.requests || [];
      setCompletedRequests(completed);
      setSelectedRequestId((prev) => prev || completed[0]?._id || "");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load reviews."));
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedRequestId) {
      setError("Please select a completed exchange to review.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/reviews", {
        requestId: selectedRequestId,
        rating: Number(rating),
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      setSuccess("Review submitted successfully. Thank you for your feedback!");
      await Promise.all([loadData(), refreshProfile()]);
    } catch (err) {
      setError(getErrorMessage(err, "Could not submit review."));
    } finally {
      setSubmitting(false);
    }
  };

  const getPartner = (reqItem) => {
    const isSender =
      (reqItem.fromUser?._id || reqItem.fromUser)?.toString() === user?._id?.toString();
    return isSender ? reqItem.toUser : reqItem.fromUser;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reviews & Ratings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review completed exchanges and see feedback from your skill-swap partners.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Average Rating</p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : "—"}
              </span>
              <RatingStars value={summary.averageRating} />
            </div>
          </div>
          <div className="h-9 w-px bg-slate-200" />
          <div>
            <p className="text-xs font-medium text-slate-500">Received</p>
            <p className="text-2xl font-bold text-slate-900">{summary.totalReviews}</p>
          </div>
        </div>
      </div>

      {success && (
        <div
          className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      <div className="mt-5">
        <ErrorMessage message={error} onRetry={loadData} />
      </div>

      {loading ? (
        <div className="mt-6">
          <LoadingState label="Loading reviews..." />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          {/* Review Form */}
          <section className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                Submit a Review
              </h2>

              {completedRequests.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">
                  Reviews unlock after an exchange reaches <strong>completed</strong> status via
                  mutual confirmation.{" "}
                  <Link to="/requests" className="font-semibold text-brand-700 hover:underline">
                    Go to Requests
                  </Link>
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="review-request"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Completed exchange
                    </label>
                    <select
                      id="review-request"
                      value={selectedRequestId}
                      onChange={(e) => setSelectedRequestId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    >
                      {completedRequests.map((reqItem) => {
                        const partner = getPartner(reqItem);
                        return (
                          <option key={reqItem._id} value={reqItem._id}>
                            {partner?.name || "User"} ({reqItem.offeredSkill} ↔{" "}
                            {reqItem.wantedSkill})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-slate-700">Rating</span>
                    <div className="mt-1.5">
                      <RatingStars value={rating} onChange={setRating} size="lg" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Comment <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <textarea
                      id="review-comment"
                      rows={4}
                      maxLength={1000}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How was the learning experience?"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                    <p className="mt-1 text-right text-xs text-slate-400">
                      {comment.length}/1000
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit Review"}
                  </button>
                  <p className="text-xs text-slate-500">
                    Each participant can submit one review per completed exchange.
                  </p>
                </form>
              )}
            </div>
          </section>

          {/* Received Reviews */}
          <section className="lg:col-span-3">
            <h2 className="mb-3 text-base font-bold text-slate-900">Reviews You Received</h2>
            {reviews.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="No reviews received yet"
                description="Complete a skill swap and your partner's feedback will appear here."
              />
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {review.reviewer?.name || "Peer"}
                        </h3>
                        {review.request && (
                          <p className="text-xs text-slate-500">
                            Exchange: {review.request.offeredSkill} ↔{" "}
                            {review.request.wantedSkill}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <RatingStars value={review.rating} />
                        <p className="mt-0.5 text-xs text-slate-400">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    {review.comment && (
                      <p className="mt-3 text-sm text-slate-700">{review.comment}</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
