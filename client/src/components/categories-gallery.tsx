import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/components/language-provider";

interface CategoryItem {
  id: string;
  name: string;
  imageUrl: string;
  pos: number;
}

export function CategoriesGallery() {
  const { language, t } = useLanguage();
  const [categoryItems, setCategoryItems] = useState<CategoryItem[]>([]);

  const { data: categories } = useQuery({
    queryKey: ["/api/categories", { lang: language }],
  });

  useEffect(() => {
    if (Array.isArray(categories) && categories.length >= 3) {
      // Берем до 7 категорий, но минимум 3 для нормального отображения
      const maxItems = Math.min(categories.length, 7);
      const items = categories.slice(0, maxItems).map((category: any, index: number) => ({
        id: category.id,
        name: category.translations?.find((t: any) => t.language === language)?.name || category.slug,
        imageUrl: category.imageUrl || '/attached_assets/лого_1755062314440.png',
        pos: index,
      }));
      setCategoryItems(items);
    }
  }, [categories, language]);

  const handleShuffle = (clickedItem: CategoryItem) => {
    const heroPos = Math.floor(categoryItems.length / 2); // Position 2 (center)
    const heroIndex = categoryItems.findIndex(item => item.pos === heroPos);
    const clickedIndex = categoryItems.findIndex(item => item.id === clickedItem.id);
    
    if (heroIndex !== -1 && clickedIndex !== -1) {
      const updatedItems = [...categoryItems];
      // Swap positions
      [updatedItems[clickedIndex].pos, updatedItems[heroIndex].pos] = 
      [updatedItems[heroIndex].pos, updatedItems[clickedIndex].pos];
      
      setCategoryItems(updatedItems);
    }
  };

  const getScaleByPosition = (pos: number, totalItems: number) => {
    // Как в оригинале CodePen - фиксированные значения для позиций
    switch (pos) {
      case 0: return 1;
      case 1: return 1.4;
      case 2: return 1.8;
      case 3: return 2.0; // Центр для 7 элементов
      case 4: return 1.8;
      case 5: return 1.4;
      case 6: return 1;
      default: return 1;
    }
  };

  const getZIndexByPosition = (pos: number, totalItems: number) => {
    // Как в оригинале CodePen
    switch (pos) {
      case 0: return 1;
      case 1: return 5;
      case 2: return 10;
      case 3: return 15; // Центр - максимальный z-index
      case 4: return 10;
      case 5: return 5;
      case 6: return 1;
      default: return 1;
    }
  };

  const getOverlayOpacity = (pos: number, totalItems: number) => {
    // Как в оригинале CodePen
    switch (pos) {
      case 0: return 'rgba(0,0,0,0.6)';
      case 1: return 'rgba(0,0,0,0.4)';
      case 2: return 'rgba(0,0,0,0.4)';
      case 3: return 'transparent'; // Центр
      case 4: return 'rgba(0,0,0,0.4)';
      case 5: return 'rgba(0,0,0,0.4)';
      case 6: return 'rgba(0,0,0,0.6)';
      default: return 'rgba(0,0,0,0.6)';
    }
  };

  if (!categoryItems.length) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-8">{t('categories')}</h2>
          <div className="animate-pulse">Завантаження категорій...</div>
        </div>
      </section>
    );
  }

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

        <div className="categories-gallery">
          <ul className="gallery-list">
            {categoryItems.map((item) => (
              <li
                key={item.id}
                className="gallery-item"
                data-pos={item.pos}
                style={{
                  translate: `calc(var(--gallery-width) * 0.2 * ${item.pos})`,
                  scale: getScaleByPosition(item.pos, categoryItems.length),
                  zIndex: getZIndexByPosition(item.pos, categoryItems.length),
                  backgroundImage: `url(${item.imageUrl})`,
                } as React.CSSProperties}
                onClick={() => handleShuffle(item)}
              >
                <div 
                  className="gallery-overlay"
                  style={{ backgroundColor: getOverlayOpacity(item.pos, categoryItems.length) }}
                />
                <div className="gallery-content">
                  <h3 className="gallery-title">{item.name}</h3>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}