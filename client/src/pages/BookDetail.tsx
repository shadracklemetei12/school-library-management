import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, ArrowLeft, Loader2, Star, Heart } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { toast } from "sonner";

export default function BookDetail() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  // Get book ID from URL - simplified for now
  const bookId = 1;

  const { data: book, isLoading } = trpc.books.getById.useQuery({ bookId });
  const { data: bookReviews } = trpc.reviews.getByBook.useQuery({ bookId });

  const createReview = trpc.reviews.create.useMutation({
    onSuccess: () => {
      toast.success("Review submitted successfully!");
      setRating(0);
      setComment("");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit review");
    },
  });

  const requestBorrow = trpc.borrows.request.useMutation({
    onSuccess: () => {
      toast.success("Book request submitted!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to request book");
    },
  });

  const handleSubmitReview = () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    createReview.mutate({
      bookId,
      rating,
      comment,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Button
            variant="ghost"
            onClick={() => navigate("/catalog")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Catalog
          </Button>
          <Card className="p-12 text-center">
            <p className="text-gray-600">Book not found</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/catalog")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Catalog
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Book Cover & Actions */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg h-80 flex items-center justify-center mb-6">
              <BookOpen className="w-24 h-24 text-blue-300" />
            </div>

            {user && (
              <div className="space-y-3">
                <Button
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600"
                  disabled={book.availableCopies === 0 || requestBorrow.isPending}
                  onClick={() => requestBorrow.mutate({ bookId })}
                >
                  {requestBorrow.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Requesting...
                    </>
                  ) : (
                    "Request Book"
                  )}
                </Button>
                <Button variant="outline" className="w-full">
                  <Heart className="w-4 h-4 mr-2" />
                  Add to Favorites
                </Button>
              </div>
            )}
          </div>

          {/* Book Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title & Basic Info */}
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{book.title}</h1>
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 text-yellow-400 fill-yellow-400"
                    />
                  ))}
                </div>
                <span className="text-gray-600">(12 reviews)</span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">ISBN</p>
                  <p className="font-semibold text-gray-900">{book.isbn || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Published</p>
                  <p className="font-semibold text-gray-900">
                    {book.publicationYear || "Unknown"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Availability</p>
                  <p className={`font-semibold ${
                    book.availableCopies > 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}>
                    {book.availableCopies} of {book.totalCopies} available
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            {book.description && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-600 leading-relaxed">{book.description}</p>
              </div>
            )}

            {/* Reviews Section */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Reviews</h2>

              {user && (
                <Card className="p-6 mb-8">
                  <h3 className="font-semibold text-gray-900 mb-4">Write a Review</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Your Rating</p>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setRating(star)}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`w-8 h-8 transition-colors ${
                                star <= rating
                                  ? "text-yellow-400 fill-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Your Comment</p>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your thoughts about this book..."
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={4}
                      />
                    </div>
                    <Button
                      onClick={handleSubmitReview}
                      disabled={createReview.isPending}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600"
                    >
                      {createReview.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Review"
                      )}
                    </Button>
                  </div>
                </Card>
              )}

              {/* Existing Reviews */}
              <div className="space-y-4">
                {bookReviews && bookReviews.length > 0 ? (
                  bookReviews.map((review: any) => (
                    <Card key={review.id} className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4 text-yellow-400 fill-yellow-400"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </Card>
                  ))
                ) : (
                  <p className="text-gray-600 text-center py-8">No reviews yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
