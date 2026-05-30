import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BookOpen, Search, Home, Loader2, Star } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function CatalogPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const { data: books, isLoading: booksLoading } = trpc.books.list.useQuery({
    limit: 30,
    offset: 0,
  });

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: reviews } = trpc.reviews.getByBook.useQuery({ bookId: 1 });

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      // Trigger search
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
            >
              <Home className="w-5 h-5" />
            </Button>
            <BookOpen className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Book Catalog</h1>
          </div>
          {user && (
            <Button
              onClick={() => navigate("/student/dashboard")}
              variant="outline"
            >
              My Dashboard
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search Section */}
        <div className="mb-12">
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by title, author, or ISBN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              onClick={handleSearch}
              className="bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              Search
            </Button>
          </div>

          {/* Category Filter */}
          {categories && categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(null)}
              >
                All Categories
              </Button>
              {categories.map((cat: any) => (
                <Button
                  key={cat.id}
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* Books Grid */}
        {booksLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : books && books.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book: any) => (
              <Card
                key={book.id}
                className="overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer"
                onClick={() => navigate(`/books/${book.id}`)}
              >
                <div className="bg-gradient-to-br from-blue-100 to-indigo-100 h-48 flex items-center justify-center group-hover:from-blue-200 group-hover:to-indigo-200 transition-colors">
                  <BookOpen className="w-20 h-20 text-blue-300" />
                </div>
                <div className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-1">
                    ISBN: {book.isbn || "N/A"}
                  </p>
                  <p className="text-xs text-gray-500 mb-4">
                    {book.publicationYear ? `Published: ${book.publicationYear}` : ""}
                  </p>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 text-yellow-400 fill-yellow-400"
                      />
                    ))}
                    <span className="text-xs text-gray-600 ml-2">(12 reviews)</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${
                      book.availableCopies > 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}>
                      {book.availableCopies > 0
                        ? `${book.availableCopies} available`
                        : "Out of stock"}
                    </span>
                  </div>

                  {user && (
                    <Button
                      className="w-full mt-4"
                      disabled={book.availableCopies === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate("/student/borrowing");
                      }}
                    >
                      Request Book
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No books found</p>
          </Card>
        )}
      </main>
    </div>
  );
}
