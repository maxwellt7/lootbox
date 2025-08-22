"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  X,
  Plus,
  Minus,
  Shield,
  Droplets,
  Target,
  ChevronDown,
  ChevronUp,
  Lock,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useShopifyProduct } from "@/hooks/useShopifyProduct";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";
import { useShopifyCart } from "@/hooks/useShopifyCart";

interface CartCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartCheckout({ isOpen, onClose }: CartCheckoutProps) {
  const [step, setStep] = useState<
    "cart" | "shipping" | "payment" | "confirmation"
  >("cart");
  const [isSubscription, setIsSubscription] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [shippingOption, setShippingOption] = useState("standard");
  const [discountCode, setDiscountCode] = useState("");

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Initialize Shopify cart
  const {
    cart,
    loading: cartLoading,
    error: cartError,
    addToCart,
    removeFromCart,
    updateQuantity,
    applyDiscountCode,
    getCartTotals,
    getCartItems,
    getCheckoutUrl,
  } = useShopifyCart();

  const { loading, error, product } = useShopifyProduct(
    "lootbox-premium-formula"
  );

  const {
    loading: loadingProducts,
    error: errorProducts,
    products,
  } = useShopifyProducts();

  // Add product to cart when found
  useEffect(() => {
    if (
      product &&
      product.variants?.edges?.length > 0 &&
      !cartLoading &&
      !cart
    ) {
      const variantId = product.variants.edges[0].node.id;
      addToCart(variantId, 1);
    }
  }, [product, cart, cartLoading]);

  // Get cart items
  const cartItems = getCartItems();
  const mainProduct = cartItems.find(
    (item: any) =>
      item.handle === "lootbox-premium-formula" ||
      (product && item.productId === product.id)
  );
  const quantity = mainProduct?.quantity || 1;

  // Calculate prices including subscription discount
  const { subtotal, total } = getCartTotals();
  const cartCurrencyCode = getCartTotals().currencyCode;
  const basePrice = product?.priceRange?.minVariantPrice?.amount
    ? parseFloat(Number(product.priceRange.minVariantPrice.amount).toFixed(2))
    : 39;
  const subscriptionPrice = Number((basePrice * 0.85).toFixed(2)); // 15% discount

  // Get currency code from product if available, otherwise use cart currency
  const displayCurrency =
    product?.priceRange?.minVariantPrice?.currencyCode ||
    cartCurrencyCode ||
    "USD";

  // Helper function to find a specific product by handle
  const findProductByHandle = (handle: string) => {
    return products?.find((p: any) => p.handle === handle);
  };

  // Render an accessory product card with data from Shopify
  const renderAccessoryProduct = (
    handle: string,
    fallbackTitle: string,
    fallbackDescription: string
  ) => {
    const accessoryProduct = findProductByHandle(handle);

    const title = accessoryProduct?.title || fallbackTitle;
    const description =
      accessoryProduct?.description?.substring(0, 50) || fallbackDescription;
    const price = accessoryProduct?.priceRange?.minVariantPrice?.amount
      ? `$${Number(accessoryProduct.priceRange.minVariantPrice.amount).toFixed(
          2
        )}`
      : "";

    return (
      <Card className="bg-[#2C2C2C] border-gray-600">
        <CardContent className="p-3 sm:p-4 text-center">
          <h4 className="font-bold text-sm mb-2 text-white">{title}</h4>
          {price && <p className="text-xs text-red-500 mb-1">{price}</p>}
          <p className="text-xs text-gray-400 mb-3">{description}</p>
          <Button
            variant="outline"
            size="sm"
            className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white bg-transparent text-xs sm:text-sm py-1 sm:py-2"
            disabled={loading || loadingProducts || cartLoading}
            onClick={() => {
              const accessoryProduct = findProductByHandle(handle);
              if (accessoryProduct?.variants?.edges?.length > 0) {
                const variantId = accessoryProduct.variants.edges[0].node.id;
                addToCart(variantId, 1);
              }
            }}
          >
            Add to Cart
          </Button>
        </CardContent>
      </Card>
    );
  };

  const goToCheckoutUrl = () => {
    const checkoutUrl = getCheckoutUrl();
    if (checkoutUrl) {
      window.open(checkoutUrl, "_blank");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm overflow-hidden">
      <div className="fixed right-0 top-0 h-full w-full sm:max-w-[90%] md:max-w-[85%] lg:max-w-4xl bg-gradient-to-b from-[#0A0A0A] to-[#1B1B1B] shadow-2xl overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-[#0A0A0A]/95 backdrop-blur-sm border-b border-gray-700 p-3 sm:p-4 md:p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Progress Tracker */}
            <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
              <div
                className={`flex items-center gap-2 ${
                  step === "cart" ? "text-red-500" : "text-gray-400"
                }`}
              >
                <div
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    step === "cart" ? "bg-red-500 text-white" : "bg-gray-700"
                  }`}
                >
                  🛒
                </div>
                <span>Cart</span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Cart Step */}
        {step === "cart" && (
          <div className="p-3 sm:p-4 md:p-6">
            <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {/* Left: Cart Items */}
              <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">
                    Loadout locked.
                  </h2>
                  <p className="text-sm sm:text-base text-gray-300">
                    Performance you can feel—without the crash, fog, or
                    mid-match slump.
                  </p>
                </div>

                {/* Cart Items */}
                {loading ? (
                  <Card className="bg-[#2C2C2C] border-gray-600">
                    <CardContent className="p-4 sm:p-6 flex items-center justify-center h-24 sm:h-32">
                      <div className="animate-pulse text-gray-400">
                        Loading cart data...
                      </div>
                    </CardContent>
                  </Card>
                ) : error ? (
                  <Card className="bg-[#2C2C2C] border-gray-600">
                    <CardContent className="p-6">
                      <div className="text-red-400">
                        <p>
                          Unable to load product data. Please try again later.
                        </p>
                        <p className="text-xs mt-2">
                          Using default product information.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ) : !cart || cartItems.length === 0 ? (
                  <Card className="bg-[#2C2C2C] border-gray-600">
                    <CardContent className="p-6 text-center">
                      <div className="text-gray-400">
                        <p>Your cart is empty</p>
                        <p className="text-xs mt-2">Add products to continue</p>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {cartItems.map((item: any) => {
                      // Check if this is the main lootbox product that can't be removed
                      const isMainProduct =
                        item.handle === "lootbox-premium-formula";

                      return (
                        <Card
                          key={item.id}
                          className="bg-[#2C2C2C] border-gray-600"
                        >
                          <CardContent className="p-3 sm:p-4 md:p-6">
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                              <img
                                src={item.imageUrl || "/lootbox-supplement.png"}
                                alt={item.title}
                                className="w-16 h-16 sm:w-20 sm:h-20 object-contain mx-auto sm:mx-0"
                              />
                              <div className="flex-1 text-center sm:text-left mt-2 sm:mt-0">
                                <h3 className="text-lg sm:text-xl font-bold text-red-500 mb-1 sm:mb-2">
                                  {item.title}
                                </h3>
                                {item.variantTitle &&
                                  item.variantTitle !== "Default Title" && (
                                    <p className="text-sm text-gray-400 mb-2">
                                      {item.variantTitle}
                                    </p>
                                  )}
                                {isMainProduct && (
                                  <p className="text-xs text-gray-300 mt-2">
                                    {product?.description}
                                  </p>
                                )}
                              </div>
                              <div className="text-center sm:text-right mt-2 sm:mt-0">
                                <div className="text-xl sm:text-2xl font-bold text-red-500 mb-1 sm:mb-2">
                                  {displayCurrency === "USD" ? "$" : ""}
                                  {(item.price * item.quantity).toFixed(2)}{" "}
                                  {displayCurrency !== "USD"
                                    ? displayCurrency
                                    : ""}
                                </div>
                                <div className="flex items-center justify-center sm:justify-end gap-2 mb-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      if (item.quantity > 1) {
                                        updateQuantity(
                                          item.id,
                                          item.quantity - 1
                                        );
                                      } else {
                                        removeFromCart(item.id);
                                      }
                                    }}
                                    className="w-8 h-8 p-0 border-gray-600"
                                    disabled={cartLoading}
                                  >
                                    <Minus className="w-4 h-4" />
                                  </Button>
                                  <span className="w-8 text-center">
                                    {item.quantity}
                                  </span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      updateQuantity(
                                        item.id,
                                        item.quantity + 1
                                      );
                                    }}
                                    className="w-8 h-8 p-0 border-gray-600"
                                    disabled={cartLoading}
                                  >
                                    <Plus className="w-4 h-4" />
                                  </Button>
                                </div>
                                <Button
                                  variant={"ghost"}
                                  size="sm"
                                  className="text-gray-400 hover:text-red-500 text-xs"
                                  disabled={cartLoading}
                                  onClick={() => {
                                    removeFromCart(item.id);
                                  }}
                                >
                                  Remove
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                {/* Missing Main Product Highlight */}
                {cart &&
                  !cartItems.some(
                    (item: any) => item.handle === "lootbox-premium-formula"
                  ) && (
                    <Card className="bg-[#1B1B1B] border border-red-500/50 mb-4 sm:mb-6">
                      <CardContent className="p-3 sm:p-4 md:p-6">
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
                          <img
                            src="/lootbox-supplement.png"
                            alt="LOOTBOX Premium Formula"
                            className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                          />
                          <div className="flex-1 text-center sm:text-left mt-2 sm:mt-0">
                            <h3 className="text-base sm:text-lg font-bold text-red-500">
                              {product?.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-300 mb-1 sm:mb-2">
                              {product?.description}
                            </p>
                            <Button
                              onClick={() => {
                                // Find the product in products array
                                const mainProduct = products?.find(
                                  (p: any) =>
                                    p.handle === "lootbox-premium-formula"
                                );
                                if (mainProduct) {
                                  addToCart(
                                    mainProduct.variants.edges[0].node.id,
                                    1
                                  );
                                }
                              }}
                              className="mt-2 bg-red-500 hover:bg-red-600 text-white text-xs sm:text-sm py-1 sm:py-2 px-2 sm:px-3 h-auto"
                              disabled={cartLoading}
                            >
                              Add Core Product
                            </Button>
                          </div>
                          <div className="text-center sm:text-right mt-2 sm:mt-0">
                            <div className="text-lg sm:text-xl font-bold text-red-500 mb-1 sm:mb-2">
                              $
                              {Number(
                                product?.priceRange?.minVariantPrice?.amount
                              ).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                {/* Smart Upsells */}
                <div className="bg-[#1B1B1B] p-3 sm:p-4 md:p-6 rounded-lg border border-gray-700">
                  <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-4 text-red-500">
                    {loading
                      ? "Boost Your Protocol"
                      : `Enhance Your ${
                          product?.title?.split(" ")[0] || "LOOTBOX"
                        } Experience`}
                  </h3>

                  {loadingProducts ? (
                    <div className="grid md:grid-cols-3 gap-4">
                      {[1, 2, 3].map((i) => (
                        <Card key={i} className="bg-[#2C2C2C] border-gray-600">
                          <CardContent className="p-4 text-center h-32 flex items-center justify-center">
                            <div className="animate-pulse text-gray-400 text-xs">
                              Loading accessory...
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : errorProducts ? (
                    <div className="text-red-400 text-sm p-4">
                      Unable to load accessories. Please try again later.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                      {/* Founder's Card */}
                      {renderAccessoryProduct(
                        "founders-card",
                        "Founder's Card",
                        "Member pricing, loot drop priority, NOVA messages."
                      )}

                      {/* Two-Box Bundle */}
                      {renderAccessoryProduct(
                        "two-box-bundle",
                        "Two-Box Bundle",
                        "Save more. Never break your stack."
                      )}

                      {/* Shaker + Scoop Kit */}
                      {renderAccessoryProduct(
                        "shaker-scoop-kit",
                        "Shaker + Scoop Kit",
                        "Dialed-in mixing for smoother absorption."
                      )}
                    </div>
                  )}
                </div>

                {/* Trust & Guarantees */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                  <div className="text-center">
                    <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 mx-auto mb-1 sm:mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>No Crash Guarantee</strong> — built for smooth,
                      steady energy.
                    </p>
                  </div>
                  <div className="text-center">
                    <Droplets className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 mx-auto mb-1 sm:mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>Hydration Engineered</strong> — electrolytes for
                      marathon sessions.
                    </p>
                  </div>
                  <div className="text-center">
                    <Target className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 mx-auto mb-1 sm:mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>Focused & Calm Control</strong> — no jitters,
                      hands stay steady.
                    </p>
                  </div>
                  <div className="text-center">
                    <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 mx-auto mb-1 sm:mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>Secure Checkout</strong> — encrypted payments.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Order Summary */}
              <div className="space-y-4 sm:space-y-6">
                <Card className="bg-[#2C2C2C] border-gray-600">
                  <CardContent className="p-3 sm:p-4 md:p-6">
                    <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-4 text-white">
                      Order Summary
                    </h3>

                    {/* Free Shipping Progress */}
                    <div className="mb-6">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-white">
                          Free Shipping Progress
                        </span>
                        <span className="text-red-500">
                          {subtotal >= 50 ||
                          cart?.estimatedCost?.totalAmount?.amount ===
                            cart?.estimatedCost?.subtotalAmount?.amount ||
                          cart?.cost?.totalShippingPrice?.amount === "0.0" ||
                          cart?.cost?.totalShippingPrice?.amount === 0
                            ? "FREE SHIPPING!"
                            : `$${(50 - subtotal).toFixed(2)} away`}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-red-500 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, (subtotal / 50) * 100)}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Subscription Toggle */}
                    <div className="mb-6 p-4 bg-[#1B1B1B] rounded-lg border border-red-500/30">
                      <div className="flex flex-col items-center justify-between mb-2">
                        <span className="font-semibold text-white">
                          Subscribe & Save 15%
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">
                        Auto-ship every 30 days. Cancel anytime.
                      </p>
                      <button
                        onClick={() => setIsSubscription(!isSubscription)}
                        className={`w-12 h-6 rounded-full transition-colors mt-2 ${
                          isSubscription ? "bg-red-500" : "bg-gray-600"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full transition-transform ${
                            isSubscription ? "translate-x-4" : "translate-x-0.5"
                          }`}
                        ></div>
                      </button>
                    </div>

                    {/* Discount Input or Applied Discount */}
                    <div className="mb-6">
                      {cart?.discountCodes?.length > 0 &&
                      cart.discountCodes.some(
                        (code: { applicable: boolean }) => code.applicable
                      ) ? (
                        <div className="p-3 bg-[#1B1B1B] border border-green-500 rounded-lg">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-green-400 font-semibold">
                                Coupon Applied
                              </p>
                              <p className="text-xs text-gray-400">
                                {cart.discountCodes
                                  .filter(
                                    (code: { applicable: boolean }) =>
                                      code.applicable
                                  )
                                  .map((code: { code: string }) => code.code)
                                  .join(", ")}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-gray-400 hover:text-red-500"
                              onClick={() => {
                                applyDiscountCode("");
                                setDiscountCode("");
                              }}
                              disabled={cartLoading}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col">
                          <input
                            type="text"
                            placeholder="Enter code / founder card"
                            className="flex-1 p-3 bg-[#1B1B1B] border border-gray-600 rounded text-white placeholder-gray-400 mb-2"
                            value={discountCode}
                            onChange={(e) => setDiscountCode(e.target.value)}
                          />
                          <div className="flex flex-col w-full">
                            <Button
                              className="rounded bg-red-500 hover:bg-red-600"
                              disabled={!discountCode || cartLoading}
                              onClick={async () => {
                                if (discountCode) {
                                  await applyDiscountCode(discountCode);
                                }
                              }}
                            >
                              {cartLoading ? "Applying..." : "Apply"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Totals */}
                    <div className="space-y-2 mb-6">
                      <div className="flex justify-between">
                        <span className="text-white">Subtotal</span>
                        <span className="text-white">
                          ${Number(subtotal).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white">Shipping</span>
                        <span className="text-white">
                          {subtotal >= 50 ? "FREE" : "TBD"}
                        </span>
                      </div>
                      <div className="border-t border-gray-600 pt-2">
                        <div className="flex justify-between text-xl font-bold">
                          <span className="text-white">Total</span>
                          <span className="text-red-500">
                            ${Number(subtotal).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 text-center">
                        Taxes and Shipping Calculated At Checkout
                      </p>
                    </div>
                    <Button
                      onClick={() => goToCheckoutUrl()}
                      className="w-full bg-red-500 hover:bg-red-600 text-white p-2 text-sm sm:text-base font-semibold shadow-lg shadow-red-500/25 py-4 sm:py-5 px-6 sm:px-10"
                      disabled={
                        loading || cartLoading || cartItems.length === 0
                      }
                    >
                      {loading || cartLoading
                        ? "Loading Cart Data..."
                        : cartItems.length === 0
                        ? "Add Products to Cart"
                        : "Checkout"}
                    </Button>

                    <Button
                      variant="ghost"
                      className="w-full mt-2 text-gray-400"
                      onClick={onClose}
                    >
                      Continue Shopping
                    </Button>
                  </CardContent>
                </Card>

                {/* Mini FAQ */}
                <Card className="bg-[#2C2C2C] border-gray-600">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold mb-4 text-white">
                      Quick Questions
                    </h3>
                    <div className="space-y-3">
                      {[
                        {
                          q: "Will I crash or feel jittery?",
                          a: "No. The stack is designed for smooth, steady energy—no shakiness, no sudden drop.",
                        },
                        {
                          q: "Good for long marathons?",
                          a: "Yes—hydration + focus support helps you stay sharp for extended play.",
                        },
                        {
                          q: "What will I actually feel?",
                          a: "More consistent stamina, clearer focus, faster reflexes—without the yo-yo fatigue.",
                        },
                      ].map((faq, index) => (
                        <div key={index}>
                          <button
                            onClick={() => toggleFaq(index)}
                            className="w-full text-left flex justify-between items-center text-sm font-semibold text-red-500"
                          >
                            {faq.q}
                            {openFaq === index ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                          {openFaq === index && (
                            <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                              {faq.a}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
