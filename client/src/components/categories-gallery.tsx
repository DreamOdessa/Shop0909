import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/components/language-provider";
import { Loader2 } from "lucide-react";

interface Category {
  id: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  translations: {
    name: string;
    description: string | null;
  }[];
}

export default function CategoriesGallery() {
  const { language, t } = useLanguage();

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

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

        <main className="page-content">
          {activeCategories.map((category) => {
            const translation = category.translations.find(t => t.name) || category.translations[0];
            return (
              <div 
                key={category.id} 
                className="card"
                style={{
                  backgroundImage: `url(${category.imageUrl || '/api/placeholder/400/400'})`
                }}
              >
                <div className="content">
                  <h2 className="title">{translation.name}</h2>
                  <p className="copy">{translation.description || 'Переглянути всі товари цієї категорії'}</p>
                  <button className="btn">Переглянути</button>
                </div>
              </div>
            );
          })}
        </main>
      </div>
    </section>
  );
}