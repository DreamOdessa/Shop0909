import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/components/language-provider";
import { Loader2 } from "lucide-react";
import { useRef, useEffect } from "react";

interface Category {
  id: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  translations: {
    language: string;
    name: string;
    description: string | null;
  }[];
}

export default function CategoriesGallery() {
  const { language, t } = useLanguage();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Add wheel scroll support for desktop
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (scrollContainerRef.current && scrollContainerRef.current.contains(e.target as Node)) {
        e.preventDefault();
        const scrollAmount = e.deltaY * 2; // Increase sensitivity
        scrollContainerRef.current.scrollLeft += scrollAmount;
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      // Add event listener to the container itself and its parent
      container.addEventListener('wheel', handleWheel, { passive: false });
      container.parentElement?.addEventListener('wheel', handleWheel, { passive: false });
      
      return () => {
        container.removeEventListener('wheel', handleWheel);
        container.parentElement?.removeEventListener('wheel', handleWheel);
      };
    }
  }, []);

  if (isLoading || !categories) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              {t('categories')}
            </h2>
            <p className="text-lg text-gray-600">
              Оберіть категорію для перегляду товарів
            </p>
          </div>
          <div className="flex justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-orange-500" />
          </div>
        </div>
      </section>
    );
  }

  const activeCategories = categories
    .filter(cat => cat.translations.length > 0)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // Duplicate categories for infinite scroll effect
  const duplicatedCategories = [...activeCategories, ...activeCategories];

  return (
    <section className="py-16 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {t('categories')}
          </h2>
          <p className="text-lg text-gray-600">
            Оберіть категорію для перегляду товарів
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Прокрутіть мишкою або свайпніть, щоб переглянути всі категорії
          </p>
        </div>

        <div className="relative">
          {/* Animated version for desktop */}
          <div className="hidden md:block">
            <div className="categories-carousel flex gap-8">
              {duplicatedCategories.map((category, index) => {
                const translation = category.translations.find(t => t.language === language) || 
                                  category.translations.find(t => t.name) || 
                                  category.translations[0];
                
                return (
                  <div 
                    key={`${category.id}-${index}`}
                    className="group relative flex-shrink-0 w-80 h-96 overflow-hidden rounded-2xl bg-white shadow-xl cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl"
                    style={{
                      backgroundImage: `url(${category.imageUrl || '/api/placeholder/400/400'})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  >
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    {/* Content container that moves as one unit */}
                    <div className="absolute bottom-6 left-6 right-6 transform transition-all duration-500 ease-out group-hover:-translate-y-12">
                      {/* Title - always visible */}
                      <h3 className="text-2xl font-bold text-white mb-4">
                        {translation?.name || "Unnamed Category"}
                      </h3>
                      
                      {/* Description and button - hidden by default, appear on hover */}
                      <div className="opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-40 transition-all duration-500 ease-out">
                        {translation?.description && (
                          <p className="text-white/90 text-sm mb-4 leading-relaxed">
                            {translation.description}
                          </p>
                        )}
                        <button className="bg-secondary hover:bg-yellow-500 text-black px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg">
                          Переглянути
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scrollable version for mobile/tablet */}
          <div 
            ref={scrollContainerRef}
            className="md:hidden flex gap-8 overflow-x-auto scrollbar-hide pb-4"
            style={{
              scrollBehavior: 'smooth',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            {activeCategories.map((category) => {
              const translation = category.translations.find(t => t.language === language) || 
                                category.translations.find(t => t.name) || 
                                category.translations[0];
              
              return (
                <div 
                  key={category.id}
                  className="group relative flex-shrink-0 w-80 h-96 overflow-hidden rounded-2xl bg-white shadow-xl cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl"
                  style={{
                    backgroundImage: `url(${category.imageUrl || '/api/placeholder/400/400'})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Content container that moves as one unit */}
                  <div className="absolute bottom-6 left-6 right-6 transform transition-all duration-500 ease-out group-hover:-translate-y-12">
                    {/* Title - always visible */}
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {translation?.name || "Unnamed Category"}
                    </h3>
                    
                    {/* Description and button - hidden by default, appear on hover */}
                    <div className="opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-40 transition-all duration-500 ease-out">
                      {translation?.description && (
                        <p className="text-white/90 text-sm mb-4 leading-relaxed">
                          {translation.description}
                        </p>
                      )}
                      <button className="bg-secondary hover:bg-yellow-500 text-black px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg">
                        Переглянути
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}