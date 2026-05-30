import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MessageSquare, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function StudentFeedback() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    feedbackType: "suggestion" as const,
    subject: "",
    message: "",
  });

  const submitFeedback = trpc.feedback.create.useMutation({
    onSuccess: () => {
      toast.success("Feedback submitted successfully!");
      setSubmitted(true);
      setTimeout(() => {
        navigate("/student/dashboard");
      }, 2000);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit feedback");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subject || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }
    submitFeedback.mutate(formData);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <Card className="p-12 text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
          <p className="text-gray-600 mb-6">
            Your feedback has been submitted successfully. We appreciate your input!
          </p>
          <Button
            onClick={() => navigate("/student/dashboard")}
            className="bg-gradient-to-r from-blue-600 to-indigo-600"
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/student/dashboard")}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <MessageSquare className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Send Feedback</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Help Us Improve Your Library Experience
          </h2>
          <p className="text-gray-600 mb-8">
            Your feedback is valuable and helps us provide better library services. Please share
            your thoughts, suggestions, or concerns below.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Feedback Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Feedback Type
              </label>
              <select
                value={formData.feedbackType}
                onChange={(e) =>
                  setFormData({ ...formData, feedbackType: e.target.value as any })
                }
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="suggestion">Suggestion</option>
                <option value="complaint">Complaint</option>
                <option value="praise">Praise</option>
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <Input
                type="text"
                value={formData.subject}
                onChange={(e) =>
                  setFormData({ ...formData, subject: e.target.value })
                }
                placeholder="Brief subject of your feedback"
              />
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message *
              </label>
              <textarea
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                placeholder="Please provide detailed feedback..."
                rows={6}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={submitFeedback.isPending}
                className="bg-gradient-to-r from-blue-600 to-indigo-600"
              >
                {submitFeedback.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Feedback"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/student/dashboard")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>

        {/* Tips */}
        <Card className="p-6 mt-8 bg-blue-50 border border-blue-200">
          <h3 className="font-bold text-gray-900 mb-3">Tips for Better Feedback</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• Be specific and provide examples when possible</li>
            <li>• Focus on one topic per feedback submission</li>
            <li>• Include suggestions for improvement</li>
            <li>• Be respectful and constructive</li>
          </ul>
        </Card>
      </main>
    </div>
  );
}
