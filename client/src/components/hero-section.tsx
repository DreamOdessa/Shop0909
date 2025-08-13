import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

interface HeroSectionProps {
  onShopNow: () => void;
}

export function HeroSection({ onShopNow }: HeroSectionProps) {
  const { t } = useLanguage();

  return (
    <section className="relative h-96 md:h-[500px] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent z-10"></div>
      <img
        src="https://images.unsplash.com/photo-1551024601-bec78aea704b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=1080"
        alt="Elegant cocktail garnishes and decorative elements"
        className="w-full h-full object-cover"
      />
      
      <div className="absolute inset-0 z-20 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-lg">
            <div className="flex items-center mb-6">
              <img 
                src="/attached_assets/IMG_4533 (2)_1755060182602.PNG" 
                alt="Dream Logo" 
                className="h-20 md:h-24 w-auto mr-4"
              />
            </div>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-4">
              {t('hero_title')}
            </h2>
            <p className="text-xl text-gray-200 mb-8">
              {t('hero_subtitle')}
            </p>
            <Button
              onClick={onShopNow}
              className="bg-secondary hover:bg-yellow-500 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              {t('shop_now')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
