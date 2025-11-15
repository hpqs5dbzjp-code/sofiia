"use client";

import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Trash2, Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next"; // Fixed import syntax

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowLoginRegister: () => void;
}

const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose, onShowLoginRegister }) => {
  const { cartItems, removeItem, updateItemQuantity, clearCart, cartTotal } = useCart();
  const { isLoggedIn } = useAuth();
  const { t } = useTranslation();

  const handleCheckout = () => {
    if (!isLoggedIn) {
      onShowLoginRegister();
      toast.info(t("purchase_login_info_toast"));
      onClose();
    } else {
      toast.success(t("proceeding_to_checkout_toast"));
      clearCart();
      onClose();
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[80vh] rounded-t-2xl p-0 flex flex-col">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="text-center">{t("cart_modal_title")}</SheetTitle>
          <SheetDescription className="text-center">
            {t("cart_modal_description")}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-grow p-4">
          {cartItems.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              {t("cart_empty")}
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b pb-4 last:border-b-0">
                  <div className="flex-1 pr-2">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">{item.name}</h4>
                    <p className="text-sm text-muted-foreground">${item.price.toFixed(2)} {t("each")}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="default" // Changed to default variant
                      size="icon"
                      onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label={t("decrease_quantity", { itemName: item.name })}
                      className="bg-primary text-primary-foreground hover:bg-primary/90" // Added accent color
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <Button
                      variant="default" // Changed to default variant
                      size="icon"
                      onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                      aria-label={t("increase_quantity", { itemName: item.name })}
                      className="bg-primary text-primary-foreground hover:bg-primary/90" // Added accent color
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => removeItem(item.id)}
                      className="ml-4"
                      aria-label={t("remove_item", { itemName: item.name })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        {cartItems.length > 0 && (
          <div className="flex flex-col gap-4 p-4 border-t border-border">
            <div className="flex justify-between text-lg font-semibold">
              <span>{t("total")}:</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <Button onClick={handleCheckout} className="w-full" aria-label={t("proceed_to_checkout")}>
              {t("proceed_to_checkout")}
            </Button>
            <Button variant="outline" onClick={clearCart} className="w-full" aria-label={t("clear_cart")}>
              {t("clear_cart")}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartModal;