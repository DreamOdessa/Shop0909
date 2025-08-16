import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogIn, Shield } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { t } = useLanguage();

  const handleReplitAuth = () => {
    window.location.href = '/api/login';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-primary">
            Вхід в акаунт
          </DialogTitle>
          <p className="text-center text-gray-600 mt-2">
            Увійдіть або зареєструйтесь в Dream
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Replit Auth Button */}
          <Button 
            onClick={handleReplitAuth}
            size="lg"
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          >
            <LogIn className="mr-2 h-5 w-5" />
            Увійти через Replit
          </Button>
          
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Безпечна авторизація через Replit Account
            </p>
          </div>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="font-semibold text-orange-800 mb-2 flex items-center">
              <Shield className="mr-2 h-4 w-4" />
              Ваші переваги з акаунтом:
            </h3>
            <ul className="text-sm text-orange-700 space-y-1">
              <li>• Швидке оформлення замовлень</li>
              <li>• Збереження улюблених товарів</li>
              <li>• Історія покупок</li>
              <li>• Персоналізовані рекомендації</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}