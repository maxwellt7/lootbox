import { useState, useEffect } from "react";
import { useMutation, useLazyQuery } from "@apollo/client";
import {
  CART_CREATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  CART_DISCOUNT_CODES_UPDATE,
} from "./mutation";
import { GET_CART } from "./query";

export function useShopifyCart() {
  const [cartId, setCartId] = useState<string | null>(null);
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load cart ID from localStorage on mount
  useEffect(() => {
    const storedCartId = localStorage.getItem("shopifyCartId");
    if (storedCartId) {
      setCartId(storedCartId);
    }
  }, []);

  // Mutations
  const [createCart] = useMutation(CART_CREATE);
  const [addCartLines] = useMutation(CART_LINES_ADD);
  const [removeCartLines] = useMutation(CART_LINES_REMOVE);
  const [updateCartLines] = useMutation(CART_LINES_UPDATE);
  const [updateDiscountCodes] = useMutation(CART_DISCOUNT_CODES_UPDATE);

  // Query
  const [fetchCart, { loading: cartLoading }] = useLazyQuery(GET_CART, {
    onCompleted: (data) => {
      setCart(data.cart);
      console.log(data.cart);
      setLoading(false);
    },
    onError: (err) => {
      console.error("Error fetching cart:", err);
      setError("Failed to fetch cart");
      setLoading(false);
    },
  });

  // Fetch cart if we have a cartId
  useEffect(() => {
    if (cartId) {
      setLoading(true);
      fetchCart({ variables: { cartId } });
    }
  }, [cartId, fetchCart]);

  // Initialize a new cart
  const initializeCart = async (lines?: any[]) => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await createCart({
        variables: {
          input: lines ? { lines } : {},
        },
      });

      if (data?.cartCreate?.cart?.id) {
        const newCartId = data.cartCreate.cart.id;
        localStorage.setItem("shopifyCartId", newCartId);
        setCartId(newCartId);
        setCart(data.cartCreate.cart);
      } else if (data?.cartCreate?.userErrors?.length) {
        setError(data.cartCreate.userErrors[0].message);
      }
    } catch (err: any) {
      console.error("Error creating cart:", err);
      setError(err.message || "Failed to create cart");
    }

    setLoading(false);
  };

  // Add items to cart
  const addToCart = async (
    merchandiseId: string,
    quantity: number = 1,
    attributes?: any[]
  ) => {
    setLoading(true);
    setError(null);

    try {
      // If no cart exists yet, create one with the item
      if (!cartId) {
        return initializeCart([{ merchandiseId, quantity, attributes }]);
      }

      // Otherwise add to existing cart
      const { data } = await addCartLines({
        variables: {
          cartId,
          lines: [{ merchandiseId, quantity, attributes }],
        },
      });

      if (data?.cartLinesAdd?.cart) {
        setCart(data.cartLinesAdd.cart);
      } else if (data?.cartLinesAdd?.userErrors?.length) {
        setError(data.cartLinesAdd.userErrors[0].message);
      }
    } catch (err: any) {
      console.error("Error adding to cart:", err);
      setError(err.message || "Failed to add item to cart");
    }

    setLoading(false);
  };

  // Remove items from cart
  const removeFromCart = async (lineId: string) => {
    if (!cartId) return;

    // Get current items to check if trying to remove the main product
    const currentItems = getCartItems();
    const itemToRemove = currentItems.find((item: any) => item.id === lineId);

    // Prevent removing the main lootbox product
    if (itemToRemove && itemToRemove.handle === "lootbox-premium-formula") {
      console.warn("Cannot remove the main Lootbox product");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data } = await removeCartLines({
        variables: {
          cartId,
          lineIds: [lineId],
        },
      });

      if (data?.cartLinesRemove?.cart) {
        setCart(data.cartLinesRemove.cart);

        // Fetch the complete cart to ensure discount codes are preserved
        await fetchCart({ variables: { cartId } });
      } else if (data?.cartLinesRemove?.userErrors?.length) {
        setError(data.cartLinesRemove.userErrors[0].message);
      }
    } catch (err: any) {
      console.error("Error removing from cart:", err);
      setError(err.message || "Failed to remove item from cart");
    }

    setLoading(false);
  };

  // Update cart item quantity
  const updateQuantity = async (lineId: string, quantity: number) => {
    if (!cartId) return;

    setLoading(true);
    setError(null);

    try {
      const { data } = await updateCartLines({
        variables: {
          cartId,
          lines: [{ id: lineId, quantity }],
        },
      });

      if (data?.cartLinesUpdate?.cart) {
        setCart(data.cartLinesUpdate.cart);

        // Fetch the complete cart to ensure discount codes are preserved
        await fetchCart({ variables: { cartId } });
      } else if (data?.cartLinesUpdate?.userErrors?.length) {
        setError(data.cartLinesUpdate.userErrors[0].message);
      }
    } catch (err: any) {
      console.error("Error updating cart:", err);
      setError(err.message || "Failed to update cart");
    }

    setLoading(false);
  };

  // Apply or remove discount code
  const applyDiscountCode = async (discountCode: string) => {
    if (!cartId) return;

    setLoading(true);
    setError(null);

    try {
      const { data } = await updateDiscountCodes({
        variables: {
          cartId,
          discountCodes: discountCode ? [discountCode] : [],
        },
      });

      if (data?.cartDiscountCodesUpdate?.cart) {
        // First update with the response data
        setCart(data.cartDiscountCodesUpdate.cart);

        // Check if there were any actual errors before refreshing the cart
        if (data?.cartDiscountCodesUpdate?.userErrors?.length > 0) {
          // Invalid discount code - don't refresh cart and show error
          setError(data.cartDiscountCodesUpdate.userErrors[0].message);
        } else {
          // Only fetch the cart again if the operation was successful
          await fetchCart({ variables: { cartId } });
        }
      } else if (data?.cartDiscountCodesUpdate?.userErrors?.length) {
        setError(data.cartDiscountCodesUpdate.userErrors[0].message);
      }
    } catch (err: any) {
      console.error("Error applying discount code:", err);
      setError(err.message || "Failed to apply discount code");
    }

    setLoading(false);
  };

  // Clear cart (by removing all items)
  const clearCart = async () => {
    if (!cartId || !cart) return;

    const lineIds = cart.lines.edges.map((edge: any) => edge.node.id);
    if (lineIds.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const { data } = await removeCartLines({
        variables: {
          cartId,
          lineIds,
        },
      });

      if (data?.cartLinesRemove?.cart) {
        setCart(data.cartLinesRemove.cart);
      } else if (data?.cartLinesRemove?.userErrors?.length) {
        setError(data.cartLinesRemove.userErrors[0].message);
      }
    } catch (err: any) {
      console.error("Error clearing cart:", err);
      setError(err.message || "Failed to clear cart");
    }

    setLoading(false);
  };

  // Get cart totals
  const getCartTotals = () => {
    if (!cart) return { subtotal: 0, total: 0, currencyCode: "USD" };

    const subtotal = cart.estimatedCost?.subtotalAmount?.amount
      ? parseFloat(cart.estimatedCost.subtotalAmount.amount)
      : 0;

    const total = cart.estimatedCost?.totalAmount?.amount
      ? parseFloat(cart.estimatedCost.totalAmount.amount)
      : 0;

    const currencyCode = cart.estimatedCost?.totalAmount?.currencyCode || "USD";

    return { subtotal, total, currencyCode };
  };

  // Get checkout URL
  const getCheckoutUrl = () => {
    return cart?.checkoutUrl || null;
  };

  // Get number of items in cart
  const getCartCount = () => {
    if (!cart?.lines?.edges) return 0;

    return cart.lines.edges.reduce((acc: number, edge: any) => {
      return acc + edge.node.quantity;
    }, 0);
  };

  // Get cart lines in a simplified format
  const getCartItems = () => {
    if (!cart?.lines?.edges) return [];

    return cart.lines.edges.map((edge: any) => {
      const { node } = edge;
      const merchandise = node.merchandise;
      const product = merchandise.product;
      const image = product.images.edges[0]?.node || null;

      return {
        id: node.id,
        variantId: merchandise.id,
        productId: product.id,
        title: product.title,
        variantTitle: merchandise.title,
        handle: product.handle,
        quantity: node.quantity,
        price: parseFloat(merchandise.priceV2.amount),
        currencyCode: merchandise.priceV2.currencyCode,
        imageUrl: image?.url || null,
        imageAlt: image?.altText || product.title,
      };
    });
  };

  return {
    cart,
    cartId,
    loading: loading || cartLoading,
    error,
    initializeCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    applyDiscountCode,
    clearCart,
    getCartTotals,
    getCheckoutUrl,
    getCartCount,
    getCartItems,
  };
}
