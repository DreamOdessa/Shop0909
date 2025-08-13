import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
interface CategoryWithTranslations {
  id: string;
  slug: string;
  translations?: Array<{
    language: string;
    name: string;
    description?: string;
  }>;
}

export function BurgerMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const { data: categories = [] } = useQuery<CategoryWithTranslations[]>({
    queryKey: ['/api/categories'],
  });

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      {/* Burger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`burger-menu fixed top-6 right-6 z-50 w-12 h-12 rounded-full transition-all duration-300 ${
          isOpen ? 'bg-white shadow-lg' : 'bg-white/90 backdrop-blur-sm shadow-md hover:shadow-lg'
        }`}
        aria-label="Меню категорій"
      >
        <div className="burger-lines relative w-6 h-6 mx-auto">
          <span className={`burger-line absolute left-0 w-6 h-0.5 bg-gray-800 transition-all duration-300 ${
            isOpen ? 'top-3 rotate-45' : 'top-1'
          }`}></span>
          <span className={`burger-line absolute left-0 w-6 h-0.5 bg-gray-800 transition-all duration-300 ${
            isOpen ? 'opacity-0' : 'top-2.5'
          }`}></span>
          <span className={`burger-line absolute left-0 w-6 h-0.5 bg-gray-800 transition-all duration-300 ${
            isOpen ? 'top-3 -rotate-45' : 'top-4'
          }`}></span>
        </div>
      </button>

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Slide-out Menu */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-40 transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 h-full overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Категорії</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Закрити меню"
            >
              <X size={20} />
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            {categories.map((category, index) => (
              <div
                key={category.id}
                className={`category-item opacity-0 transform translate-x-4 ${
                  isOpen ? 'animate-slide-in' : ''
                }`}
                style={{ 
                  animationDelay: `${index * 100}ms`,
                  animationFillMode: 'forwards'
                }}
              >
                <a
                  href={`#category-${category.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="block p-4 rounded-lg bg-gradient-to-r from-orange-50 to-red-50 hover:from-orange-100 hover:to-red-100 transition-all duration-200 border border-orange-100 hover:border-orange-200 group"
                >
                  <h3 className="font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">
                    {category.translations?.find((t: any) => t.language === 'uk')?.name || 
                     category.translations?.find((t: any) => t.language === 'ru')?.name || 
                     category.translations?.find((t: any) => t.language === 'en')?.name || 
                     category.slug}
                  </h3>
                  {category.translations?.find((t: any) => t.language === 'uk')?.description && (
                    <p className="text-sm text-gray-600 mt-1 group-hover:text-gray-700">
                      {category.translations.find((t: any) => t.language === 'uk')?.description}
                    </p>
                  )}
                </a>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-auto pt-8 border-t border-gray-200">
            <p className="text-center text-sm text-gray-500">
              Dream - Декоративні чіпси та прикраси
            </p>
          </div>
        </div>
      </div>
    </>
  );
}