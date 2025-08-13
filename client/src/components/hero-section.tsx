import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useEffect, useState } from "react";

interface HeroSectionProps {
  onShopNow: () => void;
}

export function HeroSection({ onShopNow }: HeroSectionProps) {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center">
          {/* Logo */}
          <div className={`mb-8 ${isVisible ? 'animate-scale-in' : 'opacity-0'}`}>
            <img 
              src="/attached_assets/IMG_4533 (2)_1755060182602.PNG" 
              alt="Dream Logo" 
              className="h-24 md:h-32 w-auto mx-auto"
            />
          </div>

          {/* Main heading */}
          <div className={`mb-6 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-primary mb-4">
              натуральные
            </h1>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-light text-secondary">
              Декоративные чипсы
            </h2>
          </div>

          {/* Subtitle */}
          <div className={`mb-12 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto font-light leading-relaxed">
              Бренд натуральных декоративных элементов для коктейлей и блюд, 
              вдохновленный современной культурой
            </p>
          </div>

          {/* Call to action */}
          <div className={`${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.6s' }}>
            <Button
              onClick={onShopNow}
              className="btn-modern bg-primary hover:bg-primary/90 text-white px-12 py-4 text-lg rounded-full font-medium"
            >
              перейти к товарам
            </Button>
          </div>

          {/* Features list */}
          <div className={`mt-16 flex flex-col md:flex-row justify-center items-center space-y-4 md:space-y-0 md:space-x-12 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.8s' }}>
            <div className="flex items-center space-x-2 text-gray-600">
              <div className="w-2 h-2 bg-secondary rounded-full"></div>
              <span className="text-sm font-medium">Без добавленного сахара</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <div className="w-2 h-2 bg-secondary rounded-full"></div>
              <span className="text-sm font-medium">Без красителей</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <div className="w-2 h-2 bg-secondary rounded-full"></div>
              <span className="text-sm font-medium">Без консервантов</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
