import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { BookOpen, Calendar, Eye, Tag, ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function BlogPage() {
  const { data: posts, isLoading } = trpc.blog.listPublished.useQuery();

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0a1628] to-blue-900 py-20">
        <div className="container max-w-7xl mx-auto px-6 text-center">
          <Badge variant="outline" className="mb-4 text-blue-300 border-blue-700 bg-blue-900/30">المدونة</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">مقالات ومحتوى صناعي</h1>
          <p className="text-white/60 text-lg max-w-xl mx-auto">
            مقالات متخصصة في المواد الأولية الصناعية والعبوات والقطاعات التي نخدمها
          </p>
        </div>
      </section>

      {/* Posts */}
      <section className="py-16">
        <div className="container max-w-7xl mx-auto px-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : !posts || posts.length === 0 ? (
            <div className="text-center py-24">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">لا توجد مقالات بعد</h3>
              <p className="text-gray-400">سيتم نشر مقالات قريباً</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <article className="group cursor-pointer bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-blue-50 hover:border-blue-100 transition-all duration-300">
                    {/* Cover */}
                    {post.coverImageUrl ? (
                      <div className="h-52 overflow-hidden">
                        <img
                          src={post.coverImageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="h-52 bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-blue-200" />
                      </div>
                    )}

                    <div className="p-6">
                      {/* Tags */}
                      {post.tags && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {post.tags.split(",").slice(0, 2).map((tag) => (
                            <span key={tag} className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                              <Tag className="w-3 h-3" />
                              {tag.trim()}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Title */}
                      <h2 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                        {post.title}
                      </h2>

                      {/* Excerpt */}
                      {post.excerpt && (
                        <p className="text-gray-500 text-sm leading-relaxed line-clamp-2 mb-4">
                          {post.excerpt}
                        </p>
                      )}

                      {/* Meta */}
                      <div className="flex items-center justify-between text-gray-400 text-xs pt-4 border-t border-gray-50">
                        <div className="flex items-center gap-3">
                          {post.authorName && <span>{post.authorName}</span>}
                          {post.publishedAt && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(post.publishedAt).toLocaleDateString("ar-SY")}
                            </span>
                          )}
                        </div>
                        {post.viewCount != null && (
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {post.viewCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
