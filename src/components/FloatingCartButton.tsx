"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTranslation } from "react-i18next";

interface FloatingCartButtonProps {
  onShowCart: () => void;
}

const FloatingCartButton: React.FC<FloatingCartButtonProps> = ({ onShowCart }) => {
  const { cartItemCount } = useCart();
  const { t } = useTranslation();

  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <Button
          variant="default"
          size="icon"
          className="fixed right-4 top-1/2 -translate-y-1/2 z-50 rounded-full h-12 w-12 shadow-lg transition-all duration-200 hover:scale-105 bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={onShowCart}
        >
          <ShoppingCart className="h-5 w-5" />
          {cartItemCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {cartItemCount}
            </span>
          )}
          <span className="sr-only">{t("cart")}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">{t("cart")}</TooltipContent>
    </Tooltip>
  );
};

export default FloatingCartButton;