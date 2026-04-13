import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Calendar, Eye, Tag, ChevronLeft, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const { data: post, isLoading } = trpc.blog.getBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" dir="rtl">
        <h2 className="text-2xl font-bold text-gray-800">المقال غير موجود</h2>
        <Link href="/blog">
          <Button variant="outline">العودة للمدونة</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Cover */}
      {post.coverImageUrl && (
        <div className="h-72 md:h-96 overflow-hidden">
          <img src={post.coverImageUrl} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="container max-w-3xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-gray-400 text-sm mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">الرئيسية</Link>
          <ChevronLeft className="w-4 h-4" />
          <Link href="/blog" className="hover:text-blue-600 transition-colors">المدونة</Link>
          <ChevronLeft className="w-4 h-4" />
          <span className="text-gray-700 line-clamp-1">{post.title}</span>
        </div>

        {/* Tags */}
        {post.tags && (
          <div className="flex flex-wrap gap-2 mb-5">
            {post.tags.split(",").map((tag) => (
              <span key={tag} className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                <Tag className="w-3 h-3" />
                {tag.trim()}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
          {post.title}
        </h1>

        {/* Meta */}
        <div className="flex items-center gap-4 text-gray-400 text-sm mb-8 pb-8 border-b border-gray-100">
          {post.authorName && (
            <span className="font-medium text-gray-600">{post.authorName}</span>
          )}
          {post.publishedAt && (
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {new Date(post.publishedAt).toLocaleDateString("ar-SY", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          )}
          {post.viewCount != null && (
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {post.viewCount} مشاهدة
            </span>
          )}
        </div>

        {/* Content */}
        <div className="prose prose-lg prose-gray max-w-none text-right leading-relaxed">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

        {/* Back */}
        <div className="mt-16 pt-8 border-t border-gray-100">
          <Link href="/blog">
            <Button variant="outline" className="border-gray-200">
              <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
              العودة للمدونة
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
