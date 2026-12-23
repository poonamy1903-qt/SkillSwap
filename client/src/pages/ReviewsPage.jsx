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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#292936]">
            Reviews & Ratings
          </h1>
          <p className="mt-1 text-sm text-[#777782]">
            Review completed exchanges and see feedback from your skill-swap partners.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-[#E9E7E2] bg-white px-5 py-3 shadow-[0_1px_2px_rgba(41,41,54,0.04)]">
          <div>
            <p className="text-xs font-medium text-[#777782]">Average Rating</p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="text-2xl font-bold text-[#292936]">
                {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : "—"}
              </span>
              <RatingStars value={summary.averageRating} />
            </div>
          </div>
          <div className="h-9 w-px bg-[#E9E7E2]" />
          <div>
            <p className="text-xs font-medium text-[#777782]">Received</p>
            <p className="text-2xl font-bold text-[#292936]">{summary.totalReviews}</p>
          </div>
        </div>
      </div>

      {success && (
        <div
          className="mt-5 flex items-center gap-2 rounded-xl border border-[#DCD5F4] bg-[#E9E5F8] px-4 py-3 text-sm text-[#453B9E]"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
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
            <div className="rounded-xl border border-[#E9E7E2] bg-white p-6 shadow-[0_1px_2px_rgba(41,41,54,0.04)]">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#292936]">
                <Star className="h-4 w-4 fill-[#F2D98D] text-[#D4A72C]" aria-hidden="true" />
                Submit a Review
              </h2>

              {completedRequests.length === 0 ? (
                <p className="mt-3 text-sm text-[#777782]">
                  Reviews unlock after an exchange reaches <strong>completed</strong> status via
                  mutual confirmation.{" "}
                  <Link to="/requests" className="font-semibold text-[#6257C8] hover:underline">
                    Go to My Exchanges
                  </Link>
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="review-request"
                      className="block text-sm font-medium text-[#292936]"
                    >
                      Completed exchange
                    </label>
                    <select
                      id="review-request"
                      value={selectedRequestId}
                      onChange={(e) => setSelectedRequestId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E9E7E2] bg-white px-3 py-2 text-sm text-[#292936] focus:border-[#6257C8] focus:outline-none focus:ring-2 focus:ring-[#6257C8]/20"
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
                    <span className="block text-sm font-medium text-[#292936]">Rating</span>
                    <div className="mt-1.5">
                      <RatingStars value={rating} onChange={setRating} size="lg" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-sm font-medium text-[#292936]"
                    >
                      Comment <span className="font-normal text-[#777782]">(optional)</span>
                    </label>
                    <textarea
                      id="review-comment"
                      rows={4}
                      maxLength={1000}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How was the learning experience?"
                      className="mt-1 w-full rounded-lg border border-[#E9E7E2] px-3 py-2 text-sm text-[#292936] focus:border-[#6257C8] focus:outline-none focus:ring-2 focus:ring-[#6257C8]/20"
                    />
                    <p className="mt-1 text-right text-xs text-[#777782]">
                      {comment.length}/1000
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-[#6257C8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5146B5] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit Review"}
                  </button>
                  <p className="text-xs text-[#777782]">
                    Each participant can submit one review per completed exchange.
                  </p>
                </form>
              )}
            </div>
          </section>

          {/* Received Reviews */}
          <section className="lg:col-span-3">
            <h2 className="mb-3 text-base font-bold text-[#292936]">Reviews You Received</h2>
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
                    className="rounded-xl border border-[#E9E7E2] bg-white p-5 shadow-[0_1px_2px_rgba(41,41,54,0.04)]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#292936]">
                          {review.reviewer?.name || "Peer"}
                        </h3>
                        {review.request && (
                          <p className="text-xs text-[#777782]">
                            Exchange: {review.request.offeredSkill} ↔{" "}
                            {review.request.wantedSkill}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <RatingStars value={review.rating} />
                        <p className="mt-0.5 text-xs text-[#777782]">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    {review.comment && (
                      <p className="mt-3 text-sm text-[#292936]">{review.comment}</p>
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
