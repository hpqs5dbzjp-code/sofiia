"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { ShoppingCart, X, Trash2, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface FloatingCartWidgetProps {
  onShowLoginRegister: () => void;
}

const FloatingCartWidget: React.FC<FloatingCartWidgetProps> = ({ onShowLoginRegister }) => {
  const { cartItems, removeItem, updateItemQuantity, clearCart, cartTotal, cartItemCount } = useCart();
  const { isLoggedIn } = useAuth();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleToggleCart = () => {
    setIsOpen((prev) => !prev);
  };

  const handleCheckout = () => {
    if (!isLoggedIn) {
      onShowLoginRegister();
      toast.info(t("purchase_login_info_toast"));
      setIsOpen(false);
    } else {
      toast.success(t("proceeding_to_checkout_toast"));
      clearCart();
      setIsOpen(false);
    }
  };

  // Click-away listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(event.target as Node) && buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // ESC key listener
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.removeEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={widgetRef}
      className={cn(
        "fixed right-4 z-50 flex flex-col items-end transition-all duration-500 ease-in-out",
        isOpen ? "top-4" : "top-4"
      )}
    >
      <Button
        ref={buttonRef}
        variant="default"
        size="icon"
        className={cn(
          "relative rounded-full h-11 w-11 shadow-sm transition-all duration-300 ease-in-out",
          "bg-primary text-primary-foreground hover:bg-primary/90",
          isOpen ? "rotate-180" : ""
        )}
        onClick={handleToggleCart}
        aria-label={isOpen ? t("close_cart") : t("cart")}
        aria-expanded={isOpen}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <ShoppingCart
            className={cn(
              "h-5 w-5 transition-all duration-300 ease-in-out",
              isOpen ? "opacity-0 scale-50 rotate-90" : "opacity-100 scale-100 rotate-0"
            )}
          />
          <X
            className={cn(
              "h-5 w-5 absolute transition-all duration-300 ease-in-out",
              isOpen ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 -rotate-90"
            )}
          />
        </div>
        {!isOpen && cartItemCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
            {cartItemCount}
          </span>
        )}
        <span className="sr-only">{t("cart")}</span>
      </Button>

      <div
        className={cn(
          "mt-2 bg-cart-background rounded-3xl shadow-lg overflow-hidden",
          "transform-gpu transition-all duration-500 ease-in-out",
          "w-[380px]",
          isOpen
            ? "max-h-[70vh] opacity-100 scale-y-100"
            : "max-h-0 opacity-0 scale-y-0 pointer-events-none"
        )}
        style={{ transformOrigin: 'top right' }}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">{t("cart_modal_title")}</h2>
          </div>
          <ScrollArea className="flex-grow p-4">
            {cartItems.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                {t("cart_empty")}
              </div>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-border pb-4 last:border-b-0">
                    <div className="flex-1 pr-2">
                      <h4 className="font-medium text-foreground">{item.name}</h4>
                      <p className="text-sm text-muted-foreground">${item.price.toFixed(2)} {t("each")}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="secondary"
                        size="icon"
                        onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label={t("decrease_quantity", { itemName: item.name })}
                        className="bg-secondary hover:bg-accent text-secondary-foreground rounded-md"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium text-foreground">{item.quantity}</span>
                      <Button
                        variant="secondary"
                        size="icon"
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        aria-label={t("increase_quantity", { itemName: item.name })}
                        className="bg-secondary hover:bg-accent text-secondary-foreground rounded-md"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="ml-4 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-md"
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
              <div className="flex justify-between text-lg font-semibold text-foreground">
                <span>{t("total")}:</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <Button onClick={handleCheckout} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-md" aria-label={t("proceed_to_checkout")}>
                {t("proceed_to_checkout")}
              </Button>
              <Button variant="outline" onClick={clearCart} className="w-full border-border bg-secondary hover:bg-accent text-secondary-foreground rounded-md" aria-label={t("clear_cart")}>
                {t("clear_cart")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FloatingCartWidget;