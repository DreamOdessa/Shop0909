import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/components/language-provider";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export function CategoriesGrid() {
  const { language, t } = useLanguage();
  const [, navigate] = useLocation();

  const { data: categories, isLoading } = useQuery({
    queryKey: ["/api/categories", { lang: language }],
  });

  const handleCategoryClick = (slug: string) => {
    navigate(`/category/${slug}`);
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Skeleton className="h-10 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
            {t('shop_by_category')}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('category_subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.isArray(categories) && categories.map((category: any) => {
            const translation = category.translations?.find((t: any) => t.language === language) || 
                              category.translations?.[0];
            
            return (
              <div
                key={category.id}
                className="group cursor-pointer"
                onClick={() => handleCategoryClick(category.slug)}
              >
                <div className="relative overflow-hidden rounded-xl bg-gray-100 aspect-square">
                  <img
                    src={category.imageUrl || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=800"}
                    alt={translation?.name || "Category"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-xl font-semibold mb-1">
                      {translation?.name || "Category"}
                    </h3>
                    <p className="text-sm opacity-90">
                      {/* This would come from a products count query in real implementation */}
                      24 {t('products_count')}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
