import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useLocation } from "wouter";

interface ProductCardProps {
  product: any;
  onOrderClick: (productId: string, availablePackages?: string[]) => void;
}

export function ProductCard({ product, onOrderClick }: ProductCardProps) {
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const translation = product.translations?.find((t: any) => t.language === language) || 
                     product.translations?.[0];

  const { data: likedProducts } = useQuery({
    queryKey: ["/api/users/liked-products", { lang: language }],
    enabled: isAuthenticated,
  });

  const isLiked = Array.isArray(likedProducts) && likedProducts.some((p: any) => p.id === product.id) || false;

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

  const handleQuickView = () => {
    navigate(`/product/${product.slug}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow group">
      <div className="relative">
        <img
          src={product.imageUrl || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300"}
          alt={translation?.name || "Product"}
          className="w-full h-48 object-cover rounded-t-xl"
        />
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLikeClick}
          disabled={likeMutation.isPending}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white rounded-full p-0 flex items-center justify-center transition-colors"
        >
          <Heart 
            className={`h-4 w-4 transition-colors ${
              isLiked ? 'fill-accent text-accent' : 'text-gray-600 hover:text-accent'
            }`}
          />
        </Button>

        <button
          onClick={handleQuickView}
          className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors opacity-0 group-hover:opacity-100 flex items-center justify-center"
        >
          <span className="bg-white text-primary px-4 py-2 rounded-lg font-medium">
            {t('quick_view')}
          </span>
        </button>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-primary mb-2">
          {translation?.name || "Product"}
        </h3>
        <p className="text-sm text-gray-600 mb-3">
          {translation?.shortDescription || translation?.description || ""}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary">
            ₴{product.price}
          </span>
          <Button
            onClick={() => onOrderClick(product.id, product.availablePackages)}
            className="bg-secondary hover:bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {t('order_now')}
          </Button>
        </div>
      </div>
    </div>
  );
}
