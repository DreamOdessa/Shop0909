import { useState } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AuthModal } from "@/components/auth-modal";
import { OrderModal } from "@/components/order-modal";
import { BurgerMenu } from "@/components/burger-menu";
import { useLanguage } from "@/components/language-provider";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [favoritesModalOpen, setFavoritesModalOpen] = useState(false);
  const [burgerMenuOpen, setBurgerMenuOpen] = useState(false);
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data: product, isLoading } = useQuery({
    queryKey: ["/api/products", slug, { lang: language }],
    queryFn: async () => {
      const response = await fetch(`/api/products/${slug}?lang=${language}`);
      if (!response.ok) {
        throw new Error("Product not found");
      }
      return response.json();
    },
  });

  const { data: likedProducts } = useQuery({
    queryKey: ["/api/users/liked-products", { lang: language }],
    enabled: isAuthenticated,
  });

  const isLiked = Array.isArray(likedProducts) && likedProducts.some((p: any) => p.id === product?.id) || false;

  const likeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/products/${product.id}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/liked-products"] });
      toast({
        title: isLiked ? t('remove_from_favorites') : t('add_to_favorites'),
        description: isLiked ? "Product removed from favorites" : "Product added to favorites",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t('error'),
        description: "Failed to update favorites",
        variant: "destructive",
      });
    },
  });

  const handleLikeClick = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to add products to favorites",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
    likeMutation.mutate();
  };

  const handleOrderClick = () => {
    setOrderModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <BurgerMenu isOpen={burgerMenuOpen} setIsOpen={setBurgerMenuOpen} />
        <Navbar 
          onAuthOpen={() => setAuthModalOpen(true)}
          onFavoritesOpen={() => setFavoritesModalOpen(true)}
          onMenuToggle={() => setBurgerMenuOpen(!burgerMenuOpen)}
        />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square rounded-xl" />
            
            <div className="space-y-6">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-20 w-full" />
              <div className="flex gap-4">
                <Skeleton className="h-12 w-32" />
                <Skeleton className="h-12 w-12" />
              </div>
            </div>
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <BurgerMenu isOpen={burgerMenuOpen} setIsOpen={setBurgerMenuOpen} />
        <Navbar 
          onAuthOpen={() => setAuthModalOpen(true)}
          onFavoritesOpen={() => setFavoritesModalOpen(true)}
          onMenuToggle={() => setBurgerMenuOpen(!burgerMenuOpen)}
        />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-2xl font-bold text-primary mb-4">Product Not Found</h1>
          <Button onClick={() => navigate('/')}>
            Go Back Home
          </Button>
        </div>
        
        <Footer />
      </div>
    );
  }

  const translation = product.translations?.find((t: any) => t.language === language) || 
                     product.translations?.[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <BurgerMenu isOpen={burgerMenuOpen} setIsOpen={setBurgerMenuOpen} />
      <Navbar 
        onAuthOpen={() => setAuthModalOpen(true)}
        onFavoritesOpen={() => setFavoritesModalOpen(true)}
        onMenuToggle={() => setBurgerMenuOpen(!burgerMenuOpen)}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-8 flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="relative">
            <img
              src={product.imageUrl || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=800"}
              alt={translation?.name || "Product"}
              className="w-full aspect-square object-cover rounded-xl shadow-lg"
            />
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">
                {translation?.name || "Product"}
              </h1>
              <p className="text-xl text-gray-600">
                {product.category?.translations?.find((t: any) => t.language === language)?.name || 
                 product.category?.translations?.[0]?.name || "Category"}
              </p>
            </div>

            <div className="text-3xl font-bold text-primary">
              ₴{product.price}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-primary mb-2">{t('description')}</h3>
              <p className="text-gray-600 leading-relaxed">
                {translation?.description || "No description available"}
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleOrderClick}
                className="flex-1 bg-secondary hover:bg-yellow-500 text-white py-3 px-6 text-lg font-semibold"
              >
                {t('order_now')}
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={handleLikeClick}
                disabled={likeMutation.isPending}
                className="p-3"
              >
                <Heart 
                  className={`h-5 w-5 ${
                    isLiked ? 'fill-accent text-accent' : 'text-gray-600'
                  }`}
                />
              </Button>
            </div>

            {product.likesCount > 0 && (
              <p className="text-sm text-gray-500">
                {product.likesCount} people liked this product
              </p>
            )}
          </div>
        </div>
      </div>

      <Footer />

      <AuthModal 
        open={authModalOpen} 
        onOpenChange={setAuthModalOpen} 
      />

      <OrderModal
        open={orderModalOpen}
        onOpenChange={setOrderModalOpen}
        productId={product?.id}
        availablePackages={product?.availablePackages}
      />
    </div>
  );
}
