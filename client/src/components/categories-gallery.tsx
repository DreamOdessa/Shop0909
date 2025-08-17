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
    const centerPos = Math.floor(totalItems / 2);
    if (pos === centerPos) return 1.8; // Center (hero)
    if (pos === centerPos - 1 || pos === centerPos + 1) return 1.4; // Adjacent to center
    return 1; // Outer items
  };

  const getZIndexByPosition = (pos: number, totalItems: number) => {
    const centerPos = Math.floor(totalItems / 2);
    if (pos === centerPos) return 10; // Center (highest)
    if (pos === centerPos - 1 || pos === centerPos + 1) return 5; // Adjacent to center
    return 1; // Outer items
  };

  const getOverlayOpacity = (pos: number, totalItems: number) => {
    const centerPos = Math.floor(totalItems / 2);
    if (pos === centerPos) return 'transparent'; // No overlay for center
    if (pos === centerPos - 1 || pos === centerPos + 1) return 'rgba(0,0,0,0.4)'; // Adjacent to center
    return 'rgba(0,0,0,0.6)'; // Outer items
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
                  transform: `translateX(calc(var(--gallery-width) * ${0.8 / (categoryItems.length - 1)} * ${item.pos})) scale(${getScaleByPosition(item.pos, categoryItems.length)})`,
                  zIndex: getZIndexByPosition(item.pos, categoryItems.length),
                  backgroundImage: `url(${item.imageUrl})`,
                }}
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