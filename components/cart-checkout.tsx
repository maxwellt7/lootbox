"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  X,
  Plus,
  Minus,
  Shield,
  Zap,
  Droplets,
  Target,
  ChevronDown,
  ChevronUp,
  Check,
  Lock,
  CreditCard,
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
        <CardContent className="p-4 text-center">
          <h4 className="font-bold text-sm mb-2 text-white">{title}</h4>
          {price && <p className="text-xs text-red-500 mb-1">{price}</p>}
          <p className="text-xs text-gray-400 mb-3">{description}</p>
          <Button
            variant="outline"
            size="sm"
            className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white bg-transparent"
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
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
      <div className="fixed right-0 top-0 h-full w-full max-w-4xl bg-gradient-to-b from-[#0A0A0A] to-[#1B1B1B] shadow-2xl overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-[#0A0A0A]/95 backdrop-blur-sm border-b border-gray-700 p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Progress Tracker */}
            <div className="flex items-center gap-2 text-sm">
              <div
                className={`flex items-center gap-2 ${
                  step === "cart" ? "text-red-500" : "text-gray-400"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    step === "cart" ? "bg-red-500 text-white" : "bg-gray-700"
                  }`}
                >
                  🛒
                </div>
                <span>Cart</span>
              </div>
              <div className="w-8 h-px bg-gray-600"></div>
              <div
                className={`flex items-center gap-2 ${
                  step === "shipping" ? "text-red-500" : "text-gray-400"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    step === "shipping"
                      ? "bg-red-500 text-white"
                      : "bg-gray-700"
                  }`}
                >
                  🚚
                </div>
                <span>Shipping</span>
              </div>
              <div className="w-8 h-px bg-gray-600"></div>
              <div
                className={`flex items-center gap-2 ${
                  step === "payment" ? "text-red-500" : "text-gray-400"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    step === "payment" ? "bg-red-500 text-white" : "bg-gray-700"
                  }`}
                >
                  ✅
                </div>
                <span>Review & Pay</span>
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
          <div className="p-6">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Left: Cart Items */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Loadout locked.</h2>
                  <p className="text-gray-300">
                    Performance you can feel—without the crash, fog, or
                    mid-match slump.
                  </p>
                </div>

                {/* Cart Items */}
                {loading ? (
                  <Card className="bg-[#2C2C2C] border-gray-600">
                    <CardContent className="p-6 flex items-center justify-center h-32">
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
                          <CardContent className="p-6">
                            <div className="flex gap-4">
                              <img
                                src={item.imageUrl || "/lootbox-supplement.png"}
                                alt={item.title}
                                className="w-20 h-20 object-contain"
                              />
                              <div className="flex-1">
                                <h3 className="text-xl font-bold text-red-500 mb-2">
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
                              <div className="text-right">
                                <div className="text-2xl font-bold text-red-500 mb-2">
                                  {displayCurrency === "USD" ? "$" : ""}
                                  {(item.price * item.quantity).toFixed(2)}{" "}
                                  {displayCurrency !== "USD"
                                    ? displayCurrency
                                    : ""}
                                </div>
                                <div className="flex items-center gap-2 mb-2">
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
                    <Card className="bg-[#1B1B1B] border border-red-500/50 mb-6">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <img
                            src="/lootbox-supplement.png"
                            alt="LOOTBOX Premium Formula"
                            className="w-20 h-20 object-contain"
                          />
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-red-500">
                              {product?.title}
                            </h3>
                            <p className="text-sm text-gray-300 mb-2">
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
                              className="mt-2 bg-red-500 hover:bg-red-600 text-white text-sm"
                              disabled={cartLoading}
                            >
                              Add Core Product
                            </Button>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-red-500 mb-2">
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
                <div className="bg-[#1B1B1B] p-6 rounded-lg border border-gray-700">
                  <h3 className="text-xl font-bold mb-4 text-red-500">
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
                    <div className="grid md:grid-cols-3 gap-4">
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
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <Shield className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>No Crash Guarantee</strong> — built for smooth,
                      steady energy.
                    </p>
                  </div>
                  <div className="text-center">
                    <Droplets className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>Hydration Engineered</strong> — electrolytes for
                      marathon sessions.
                    </p>
                  </div>
                  <div className="text-center">
                    <Target className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>Focused & Calm Control</strong> — no jitters,
                      hands stay steady.
                    </p>
                  </div>
                  <div className="text-center">
                    <Lock className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <p className="text-xs text-gray-300">
                      <strong>Secure Checkout</strong> — encrypted payments.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Order Summary */}
              <div className="space-y-6">
                <Card className="bg-[#2C2C2C] border-gray-600">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-4 text-white">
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
                      className="w-full bg-red-500 hover:bg-red-600 text-white p-2 text-base font-semibold shadow-lg shadow-red-500/25 py-5 px-10"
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

        {/* Shipping Step */}
        {step === "shipping" && (
          <div className="p-6 max-w-2xl mx-auto">
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">Shipping Details</h2>
              <p className="text-gray-300">
                Speed + clarity. Your edge ships fast.
              </p>
            </div>

            {/* Express Options */}
            <Card className="bg-[#2C2C2C] border-gray-600 mb-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4">Express Checkout</h3>
                <div className="grid grid-cols-3 gap-4">
                  <Button
                    variant="outline"
                    className="border-gray-600 bg-black text-white hover:bg-gray-800"
                  >
                    Apple Pay
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gray-600 bg-black text-white hover:bg-gray-800"
                  >
                    Shop Pay
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gray-600 bg-black text-white hover:bg-gray-800"
                  >
                    Google Pay
                  </Button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Fastest checkout—encrypted & private.
                </p>
              </CardContent>
            </Card>

            {/* Shipping Form */}
            <Card className="bg-[#2C2C2C] border-gray-600 mb-6">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <input
                    type="text"
                    placeholder="First Name"
                    className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="text"
                    placeholder="Last Name"
                    className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    className="md:col-span-2 p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="text"
                    placeholder="Address"
                    className="md:col-span-2 p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="text"
                    placeholder="Apt/Suite"
                    className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="text"
                    placeholder="State"
                    className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="text"
                    placeholder="ZIP"
                    className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                  <input
                    type="tel"
                    placeholder="Phone (delivery updates)"
                    className="md:col-span-2 p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                  />
                </div>

                {/* Delivery Options */}
                <div className="space-y-3">
                  <h4 className="font-semibold">Delivery Options</h4>
                  {[
                    {
                      id: "standard",
                      name: "Standard (3-5 business days)",
                      price: "FREE",
                    },
                    {
                      id: "expedited",
                      name: "Expedited (2-day)",
                      price: "$12",
                    },
                    { id: "founder", name: "Founder Priority", price: "$18" },
                  ].map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center justify-between p-3 bg-[#1B1B1B] rounded-lg cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping"
                          value={option.id}
                          checked={shippingOption === option.id}
                          onChange={(e) => setShippingOption(e.target.value)}
                          className="text-red-500"
                        />
                        <span>{option.name}</span>
                      </div>
                      <span className="text-red-500 font-semibold">
                        {option.price}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Trackable shipping. XP earned when your order ships.
                </p>
              </CardContent>
            </Card>

            {/* Reassurance Bar */}
            <div className="grid grid-cols-3 gap-4 mb-8 text-center">
              <div>
                <Zap className="w-6 h-6 text-red-500 mx-auto mb-2" />
                <p className="text-xs text-gray-300">
                  <strong>No Crash Energy</strong> for long sessions.
                </p>
              </div>
              <div>
                <Droplets className="w-6 h-6 text-red-500 mx-auto mb-2" />
                <p className="text-xs text-gray-300">
                  <strong>Better Hydration = Better Performance.</strong>
                </p>
              </div>
              <div>
                <Target className="w-6 h-6 text-red-500 mx-auto mb-2" />
                <p className="text-xs text-gray-300">
                  <strong>Focus Under Pressure</strong>—stay locked in.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setStep("cart")}
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Return to Cart
              </Button>
              <Button
                onClick={() => setStep("payment")}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
              >
                Continue to Review & Pay
              </Button>
            </div>
          </div>
        )}

        {/* Payment Step */}
        {step === "payment" && (
          <div className="p-6">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Left: Payment */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Review & Pay</h2>
                  <p className="text-gray-300">
                    Remove last-minute friction. Your edge is almost here.
                  </p>
                </div>

                {/* Payment Methods */}
                <Card className="bg-[#2C2C2C] border-gray-600">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold mb-4">Payment Method</h3>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <Button
                        variant="outline"
                        className="border-gray-600 bg-black text-white hover:bg-gray-800"
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Credit/Debit
                      </Button>
                      <Button
                        variant="outline"
                        className="border-gray-600 bg-black text-white hover:bg-gray-800"
                      >
                        PayPal
                      </Button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Card Number"
                        className="md:col-span-2 p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                      />
                      <input
                        type="text"
                        placeholder="MM/YY"
                        className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                      />
                      <input
                        type="text"
                        placeholder="CVC"
                        className="p-3 bg-[#1B1B1B] border border-gray-600 rounded-lg text-white placeholder-gray-400"
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-4 text-xs text-gray-400">
                      <Lock className="w-4 h-4" />
                      <span>256-bit SSL • PCI compliant • Encrypted</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Final Assurance */}
                <Card className="bg-[#1B1B1B] border-red-500/30">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold mb-4 text-red-500">
                      Why gamers choose LOOTBOX
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span>
                          <strong>Energy without the crash</strong>—no yo-yo
                          spikes.
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span>
                          <strong>Sharper reaction time</strong> & mental
                          clarity.
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span>
                          <strong>Hydration for marathons</strong>—stay steady
                          deeper into the grind.
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span>
                          <strong>No jitters</strong>—hands stay precise.
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Guarantee */}
                <div className="text-center p-4 bg-[#1B1B1B] rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-300 mb-2">
                    If you don't feel smoother energy and clearer focus in your
                    first session, we'll make it right.
                  </p>
                  <p className="text-xs text-gray-400">
                    Hassle-free support. Real people.
                  </p>
                </div>

                <Button
                  onClick={() => {
                    const checkoutUrl = getCheckoutUrl();
                    if (checkoutUrl) {
                      // Redirect to Shopify checkout
                      window.location.href = checkoutUrl;
                    } else {
                      setStep("confirmation");
                    }
                  }}
                  className="w-full bg-red-500 hover:bg-red-600 text-white py-4 text-xl font-semibold shadow-lg shadow-red-500/25"
                  disabled={cartLoading || cartItems.length === 0}
                >
                  {cartLoading ? "Processing..." : "Complete My Order"}
                </Button>
                <p className="text-xs text-gray-400 text-center">
                  Your edge ships fast. XP updates sent by email.
                </p>
              </div>

              {/* Right: Order Summary */}
              <div>
                <Card className="bg-[#2C2C2C] border-gray-600">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold mb-4">Order Summary</h3>
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between">
                        <span className="text-white">
                          {loading ? "Product" : product?.title || "LOOTBOX"} x
                          {quantity}
                        </span>
                        <span className="text-white">
                          {displayCurrency === "USD" ? "$" : ""}
                          {subtotal.toFixed(2)}{" "}
                          {displayCurrency !== "USD" ? displayCurrency : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white">
                          Shipping ({shippingOption})
                        </span>
                        <span className="text-white">
                          {!cart?.cost?.totalDuties?.amount ||
                          cart?.cost?.totalDuties?.amount === "0.0" ||
                          cart?.cost?.totalDuties?.amount === 0
                            ? "FREE"
                            : `${
                                displayCurrency === "USD" ? "$" : ""
                              }${parseFloat(
                                cart?.cost?.totalDuties?.amount
                              ).toFixed(2)} ${
                                displayCurrency !== "USD" ? displayCurrency : ""
                              }`}
                        </span>
                      </div>
                      {isSubscription && (
                        <div className="flex justify-between text-green-400">
                          <span>Subscription Discount (15%)</span>
                          <span>
                            -{displayCurrency === "USD" ? "$" : ""}
                            {Number(
                              (
                                (basePrice - subscriptionPrice) *
                                quantity
                              ).toFixed(2)
                            ).toFixed(2)}{" "}
                            {displayCurrency !== "USD" ? displayCurrency : ""}
                          </span>
                        </div>
                      )}
                      <div className="border-t border-gray-600 pt-3">
                        <div className="flex justify-between text-xl font-bold">
                          <span className="text-white">Total</span>
                          <span className="text-red-500">
                            {displayCurrency === "USD" ? "$" : ""}
                            {total.toFixed(2)}{" "}
                            {displayCurrency !== "USD" ? displayCurrency : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Step */}
        {step === "confirmation" && (
          <div className="p-6 max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-4xl font-bold mb-4">Mission accepted.</h2>
              <p className="text-xl text-gray-300 mb-2">
                Your LOOTBOX is en route.
              </p>
              <p className="text-gray-400">
                Watch for an email with tracking. In the meantime,{" "}
                <strong>ask NOVA</strong> how to time your first packet for your
                next session—and join the community to share your wins.
              </p>
            </div>

            <div className="space-y-4 mb-8">
              <Button className="w-full bg-[#00A3FF] hover:bg-[#0088CC] text-white">
                Ask NOVA
              </Button>
              <Button
                variant="outline"
                className="w-full border-red-500 text-red-500 hover:bg-red-500 hover:text-white bg-transparent"
              >
                Join the Community
              </Button>
              <Button
                variant="ghost"
                className="w-full text-gray-400 hover:text-white"
              >
                View Order
              </Button>
            </div>

            {/* XP Bar */}
            <div className="max-w-md mx-auto">
              <div className="flex items-center justify-between mb-2 text-sm">
                <span className="text-gray-400">Mission Progress</span>
                <span className="text-[#00A3FF]">100% Complete</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-3">
                <div className="bg-gradient-to-r from-[#00A3FF] to-[#0088CC] h-3 rounded-full w-full animate-pulse"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
