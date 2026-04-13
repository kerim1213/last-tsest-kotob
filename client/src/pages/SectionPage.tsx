import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { ArrowLeft, Package, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import PriceActivationModal from "@/components/PriceActivationModal";

export default function SectionPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { user } = useAuth();
  const [activateModalOpen, setActivateModalOpen] = useState(false);
  const [activateCategoryId, setActivateCategoryId] = useState<number | undefined>();

  const { data: section, isLoading: sectionLoading } = trpc.sectionPages.getBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  const { data: products, isLoading: productsLoading } = trpc.products.listWithImages.useQuery(
    section?.categoryId ? { categoryId: section.categoryId } : undefined,
    { enabled: !!section?.categoryId }
  );

  const { data: approvals } = trpc.priceAccess.myApprovals.useQuery(undefined, {
    enabled: !!user,
  });

  const approvedCategoryIds: number[] = approvals ?? [];

  if (sectionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!section) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" dir="rtl">
        <h2 className="text-2xl font-bold text-gray-800">الصفحة غير موجودة</h2>
        <Link href="/">
          <Button variant="outline">العودة للرئيسية</Button>
        </Link>
      </div>
    );
  }

  const activeProducts = (products ?? []).filter((p) => p.isActive === 1);

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Hero */}
      <section className="relative min-h-[50vh] flex items-end overflow-hidden">
        {section.heroImageUrl ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${section.heroImageUrl}')` }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-blue-700" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1628]/90 via-[#0a1628]/50 to-transparent" />

        <div className="relative z-10 container max-w-7xl mx-auto px-6 py-16">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-white/60 text-sm mb-6">
            <Link href="/" className="hover:text-white transition-colors">الرئيسية</Link>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-white">{section.pageTitle}</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {section.heroTitle ?? section.pageTitle}
          </h1>
          {section.heroSubtitle && (
            <p className="text-white/75 text-lg max-w-2xl">{section.heroSubtitle}</p>
          )}
        </div>
      </section>

      {/* Description */}
      {section.description && (
        <section className="py-12 bg-gray-50 border-b border-gray-100">
          <div className="container max-w-7xl mx-auto px-6">
            <p className="text-gray-600 text-lg leading-relaxed max-w-3xl">{section.description}</p>
          </div>
        </section>
      )}

      {/* Products */}
      <section className="py-16">
        <div className="container max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">منتجات {section.pageTitle}</h2>
              {!productsLoading && (
                <p className="text-gray-500 text-sm mt-1">{activeProducts.length} منتج متاح</p>
              )}
            </div>
            <Link href={`/category/${section.categorySlug}`}>
              <Button variant="outline" className="border-gray-200 text-gray-700 hover:border-blue-300">
                عرض في المتجر
                <ArrowLeft className="w-4 h-4 mr-1" />
              </Button>
            </Link>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-72 animate-pulse" />
              ))}
            </div>
          ) : activeProducts.length === 0 ? (
            <div className="text-center py-20">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">لا توجد منتجات في هذا القسم حالياً</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {activeProducts.map((product) => {
                const catId = product.categoryId ? Number(product.categoryId) : undefined;
                const catLocked = !!(product as any).categoryPriceLocked;
                const hasApproval = catId ? approvedCategoryIds.includes(catId) : false;
                const isPriceLocked = catLocked && !hasApproval;
                return (
                  <ProductCard
                    key={product.id}
                    product={product as any}
                    isPriceLocked={isPriceLocked}
                    onActivatePrice={() => {
                      setActivateCategoryId(catId);
                      setActivateModalOpen(true);
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {activateModalOpen && (
        <PriceActivationModal
          onClose={() => setActivateModalOpen(false)}
        />
      )}
    </div>
  );
}
