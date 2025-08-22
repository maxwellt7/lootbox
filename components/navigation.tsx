"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import CartCheckout from "./cart-checkout";
import { useShopifyCart } from "@/hooks/useShopifyCart";

export default function Navigation() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { getCartItems } = useShopifyCart();

  const cartItems = getCartItems();
  const itemCount = cartItems.reduce(
    (acc: number, item: any) => acc + item.quantity,
    0
  );

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-2xl font-bold text-red-500 font-[Orbitron]"
            >
              LOOTBOX
            </Link>

            <div className="flex items-center gap-2 md:gap-4">
              {/* Mobile menu button */}
              <div className="md:hidden mt-2">
                <button
                  type="button"
                  className="text-gray-300 hover:text-white focus:outline-none"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                  {isMenuOpen ? (
                    <X className="h-6 w-6" />
                  ) : (
                    <Menu className="h-6 w-6" />
                  )}
                </button>
              </div>
              <button
                className="text-gray-300 hover:text-white focus:outline-none relative md:hidden"
                onClick={() => setIsCartOpen(true)}
              >
                <ShoppingCart className="h-5 w-5 md:h-6 md:w-6" />
                {itemCount > 0 && (
                  <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center text-xs">
                    {itemCount}
                  </div>
                )}
              </button>
            </div>

            {/* Desktop navigation */}
            <div className="hidden md:flex items-center gap-6">
              <Link
                href="/"
                className={`text-sm font-semibold transition-colors ${
                  pathname === "/"
                    ? "text-red-500"
                    : "text-gray-300 hover:text-red-500"
                }`}
              >
                Home
              </Link>
              <Link
                href="/product"
                className={`text-sm font-semibold transition-colors ${
                  pathname === "/product"
                    ? "text-red-500"
                    : "text-gray-300 hover:text-red-500"
                }`}
              >
                Join The Protocol
              </Link>
              <Link
                href="/protocol"
                className={`text-sm font-semibold transition-colors ${
                  pathname === "/protocol"
                    ? "text-red-500"
                    : "text-gray-300 hover:text-red-500"
                }`}
              >
                Protocol Page
              </Link>
              <Link
                href="/chat"
                className={`text-sm font-semibold transition-colors ${
                  pathname === "/chat"
                    ? "text-[#00A3FF]"
                    : "text-gray-300 hover:text-[#00A3FF]"
                }`}
              >
                Chat with NOVA
              </Link>
              <button
                className="text-gray-300 hover:text-white focus:outline-none relative"
                onClick={() => setIsCartOpen(true)}
              >
                <ShoppingCart className="h-5 w-5 md:h-6 md:w-6" />
                {itemCount > 0 && (
                  <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center text-xs">
                    {itemCount}
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Mobile menu dropdown */}
          {isMenuOpen && (
            <div className="md:hidden py-4 px-2 space-y-3 border-t border-gray-800 mt-4">
              <Link
                href="/"
                className={cn(
                  "block text-sm font-semibold transition-colors py-2",
                  pathname === "/"
                    ? "text-red-500"
                    : "text-gray-300 hover:text-red-500"
                )}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/product"
                className={cn(
                  "block text-sm font-semibold transition-colors py-2",
                  pathname === "/product"
                    ? "text-red-500"
                    : "text-gray-300 hover:text-red-500"
                )}
                onClick={() => setIsMenuOpen(false)}
              >
                Join The Protocol
              </Link>
              <Link
                href="/protocol"
                className={cn(
                  "block text-sm font-semibold transition-colors py-2",
                  pathname === "/protocol"
                    ? "text-red-500"
                    : "text-gray-300 hover:text-red-500"
                )}
                onClick={() => setIsMenuOpen(false)}
              >
                Protocol Page
              </Link>
              <Link
                href="/chat"
                className={cn(
                  "block text-sm font-semibold transition-colors py-2",
                  pathname === "/chat"
                    ? "text-[#00A3FF]"
                    : "text-gray-300 hover:text-[#00A3FF]"
                )}
                onClick={() => setIsMenuOpen(false)}
              >
                Chat with NOVA
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Cart Modal */}
      <CartCheckout isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
