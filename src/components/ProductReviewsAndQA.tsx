"use client";

import { useState } from "react";
import { Star, MessageSquare, Send } from "lucide-react";

type ReviewItem = {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerified: boolean;
  user: { name: string };
};

type QuestionItem = {
  id: string;
  question: string;
  answer: string | null;
  user: { name: string };
};

export default function ProductReviewsAndQA({
  productId,
  initialReviews,
  initialQuestions,
}: {
  productId: string;
  initialReviews: ReviewItem[];
  initialQuestions: QuestionItem[];
}) {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [questions, setQuestions] = useState<QuestionItem[]>(initialQuestions);

  const [revForm, setRevForm] = useState({ name: "", rating: 5, title: "", comment: "" });
  const [revLoading, setRevLoading] = useState(false);
  const [revMsg, setRevMsg] = useState<string | null>(null);

  const [qForm, setQForm] = useState({ name: "", question: "" });
  const [qLoading, setQLoading] = useState(false);
  const [qMsg, setQMsg] = useState<string | null>(null);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevLoading(true);
    setRevMsg(null);
    try {
      const res = await fetch("/api/products/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, ...revForm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review");
      setReviews((prev) => [data, ...prev]);
      setRevForm({ name: "", rating: 5, title: "", comment: "" });
      setRevMsg("Review submitted! Thank you.");
    } catch (err: unknown) {
      setRevMsg(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setRevLoading(false);
    }
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQLoading(true);
    setQMsg(null);
    try {
      const res = await fetch("/api/products/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, ...qForm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post question");
      setQuestions((prev) => [data, ...prev]);
      setQForm({ name: "", question: "" });
      setQMsg("Question posted!");
    } catch (err: unknown) {
      setQMsg(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setQLoading(false);
    }
  };

  return (
    <>
      {/* Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 py-6 mt-4 bg-white border border-gray-200 rounded-lg">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
          Customer Reviews ({reviews.length})
        </h2>

        <form onSubmit={handleReviewSubmit} className="bg-gray-50 border rounded-lg p-4 mb-6 space-y-3">
          <p className="text-sm font-semibold text-gray-800">Write a Review</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Your Name"
              value={revForm.name}
              onChange={(e) => setRevForm({ ...revForm, name: e.target.value })}
              className="border rounded-md px-3 py-2 text-sm bg-white"
            />
            <select
              value={revForm.rating}
              onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
              className="border rounded-md px-3 py-2 text-sm bg-white"
            >
              <option value={5}>5 ★ - Excellent</option>
              <option value={4}>4 ★ - Good</option>
              <option value={3}>3 ★ - Average</option>
              <option value={2}>2 ★ - Poor</option>
              <option value={1}>1 ★ - Very Bad</option>
            </select>
            <input
              required
              placeholder="Review Title"
              value={revForm.title}
              onChange={(e) => setRevForm({ ...revForm, title: e.target.value })}
              className="border rounded-md px-3 py-2 text-sm bg-white"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Share your experience with this product..."
            value={revForm.comment}
            onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
            className="w-full border rounded-md px-3 py-2 text-sm bg-white"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={revLoading}
              className="inline-flex items-center gap-1.5 bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-md"
            >
              <Send className="w-3.5 h-3.5" />
              {revLoading ? "Submitting..." : "Submit Review"}
            </button>
            {revMsg && <span className="text-xs font-medium text-green-700">{revMsg}</span>}
          </div>
        </form>

        {reviews.length === 0 ? (
          <p className="text-sm text-gray-500">No reviews yet. Be the first to review this product!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="border-b pb-4 last:border-b-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-green-700 text-white text-xs font-bold px-2 py-0.5 rounded">
                    {rev.rating} ★
                  </span>
                  <span className="font-semibold text-sm text-gray-900">{rev.title}</span>
                </div>
                <p className="text-sm text-gray-700">{rev.comment}</p>
                <p className="text-xs text-gray-500 mt-1">
                  By {rev.user.name} {rev.isVerified && "• Verified Buyer"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Questions & Answers Section */}
      <section className="max-w-7xl mx-auto px-4 py-6 mt-4 bg-white border border-gray-200 rounded-lg">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-pink-600" />
          Questions & Answers ({questions.length})
        </h2>

        <form onSubmit={handleQuestionSubmit} className="bg-gray-50 border rounded-lg p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <input
            required
            placeholder="Your Name"
            value={qForm.name}
            onChange={(e) => setQForm({ ...qForm, name: e.target.value })}
            className="sm:w-48 border rounded-md px-3 py-2 text-sm bg-white"
          />
          <input
            required
            placeholder="Ask a question about size, fabric, delivery..."
            value={qForm.question}
            onChange={(e) => setQForm({ ...qForm, question: e.target.value })}
            className="flex-1 border rounded-md px-3 py-2 text-sm bg-white"
          />
          <button
            type="submit"
            disabled={qLoading}
            className="bg-gray-900 hover:bg-gray-800 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-md"
          >
            {qLoading ? "Posting..." : "Ask Question"}
          </button>
        </form>
        {qMsg && <p className="text-xs font-medium text-green-700 -mt-4 mb-4">{qMsg}</p>}

        {questions.length === 0 ? (
          <p className="text-sm text-gray-500">No questions asked yet.</p>
        ) : (
          <div className="space-y-3">
            {questions.map((q) => (
              <div key={q.id} className="border-b pb-3 last:border-b-0 text-sm">
                <p className="font-semibold text-gray-900">Q: {q.question}</p>
                <p className="text-gray-700 mt-1">
                  A: {q.answer || "Seller will answer soon."}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}