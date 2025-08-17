import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useEffect, useState } from "react";
import { getCachedImageUrl } from "@/utils/cache-buster";

interface HeroSectionProps {
  onShopNow: () => void;
}

export function HeroSection({ onShopNow }: HeroSectionProps) {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  // Debug log for admin issue
  console.log('HeroSection rendering:', { scrollY, isVisible });

  useEffect(() => {
    setIsVisible(true);
    
    // Parallax scroll effect with throttling for better performance
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image with parallax effect extended to cover navbar area */}
      <div className="absolute inset-0 z-[-1]" style={{ top: '-200px', height: 'calc(100% + 400px)' }}>
        <img 
          src={getCachedImageUrl("/attached_assets/IMG_6939 (3)_1755061636856.PNG")}
          alt="Cocktails background"
          className="w-full h-full object-cover will-change-transform"
          style={{
            transform: `translate3d(0, ${scrollY * 0.3}px, 0)`,
          }}
          onLoad={() => console.log('Background image loaded successfully')}
          onError={() => console.log('Background image failed to load')}
        />
        <div className="absolute inset-0 bg-white/30 backdrop-blur-[1px]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-white/10 to-white/30"></div>
      </div>
      
      {/* Additional decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-4">
        <div className="text-center">
          {/* Logo */}
          <div className={`mb-8 ${isVisible ? 'animate-scale-in' : 'opacity-0'}`}>
            <img 
              src={getCachedImageUrl("/attached_assets/лого_1755062314440.png")}
              alt="Dream Logo" 
              className="h-32 md:h-40 lg:h-48 w-auto mx-auto drop-shadow-xl"
            />
          </div>

          {/* Main heading */}
          <div className={`mb-6 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-primary mb-4 drop-shadow-lg">
              натуральные
            </h1>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-light text-secondary drop-shadow-md">
              Декоративные чипсы
            </h2>
          </div>

          {/* Subtitle */}
          <div className={`mb-12 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
            <p className="text-xl md:text-2xl text-gray-800 max-w-3xl mx-auto font-light leading-relaxed drop-shadow-sm bg-white/20 backdrop-blur-sm px-8 py-4 rounded-2xl">
              Бренд натуральних декоративних елементів для коктейлів та страв, 
              натхненний сучасною культурою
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
