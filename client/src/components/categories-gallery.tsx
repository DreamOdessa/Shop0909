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
    if (Array.isArray(categories) && categories.length >= 5) {
      const items = categories.slice(0, 5).map((category: any, index: number) => ({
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

  const getScaleByPosition = (pos: number) => {
    switch (pos) {
      case 0: return 1;
      case 1: return 1.4;
      case 2: return 1.8; // Center (hero)
      case 3: return 1.4;
      case 4: return 1;
      default: return 1;
    }
  };

  const getZIndexByPosition = (pos: number) => {
    switch (pos) {
      case 0: return 1;
      case 1: return 5;
      case 2: return 10; // Center (highest)
      case 3: return 5;
      case 4: return 1;
      default: return 1;
    }
  };

  const getOverlayOpacity = (pos: number) => {
    switch (pos) {
      case 1: return 'rgba(0,0,0,0.4)';
      case 2: return 'transparent'; // No overlay for center
      case 3: return 'rgba(0,0,0,0.4)';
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
                  transform: `translateX(calc(var(--gallery-width) * 0.2 * ${item.pos})) scale(${getScaleByPosition(item.pos)})`,
                  zIndex: getZIndexByPosition(item.pos),
                  backgroundImage: `url(${item.imageUrl})`,
                }}
                onClick={() => handleShuffle(item)}
              >
                <div 
                  className="gallery-overlay"
                  style={{ backgroundColor: getOverlayOpacity(item.pos) }}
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