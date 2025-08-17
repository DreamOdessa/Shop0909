import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/components/language-provider";
import { ProductCard } from "./product-card";
import { Skeleton } from "@/components/ui/skeleton";
import backgroundImage from "@assets/photo_2025-08-13_08-48-21_1755451735134.jpg";

interface FeaturedProductsProps {
  onOrderClick: (productId: string, availablePackages?: string[]) => void;
}

export function FeaturedProducts({ onOrderClick }: FeaturedProductsProps) {
  const { language, t } = useLanguage();

  const { data: productsData, isLoading } = useQuery({
    queryKey: ["/api/products", { featured: "true", lang: language, limit: "4" }],
  });

  if (isLoading) {
    return (
      <section 
        className="py-16 bg-gray-50 relative overflow-hidden"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <Skeleton className="h-10 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-48 mx-auto" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm">
                <Skeleton className="w-full h-48 rounded-t-xl" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                  <div className="flex justify-between items-center pt-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-9 w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const products = productsData && Array.isArray((productsData as any).products) ? (productsData as any).products : [];

  return (
    <section 
      className="py-16 bg-gray-50 relative overflow-hidden"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-white/70 backdrop-blur-sm"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
            {t('featured_products')}
          </h2>
          <p className="text-lg text-gray-600">
            {t('featured_subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product: any) => (
            <ProductCard
              key={product.id}
              product={product}
              onOrderClick={onOrderClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
