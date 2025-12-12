"use server";

import { revalidatePath } from "next/cache";
import {
    addItemToCart,
    updateCartItemQuantity,
    removeCartItem,
    clearCart,
} from "@/lib/cart";

export async function addToCartAction(formData: FormData) {
    const productId = formData.get("productId") as string;
    const variantId = formData.get("variantId") as string | null;
    const quantity = parseInt(formData.get("quantity") as string || "1", 10);

    if (!productId) {
        return { error: "Product ID is required" };
    }

    try {
        await addItemToCart(productId, variantId, quantity);
        revalidatePath("/"); // optimize revalidation path as needed
        revalidatePath("/cart");
        return { success: true };
    } catch (error) {
        console.error("Failed to add item to cart:", error);
        return { error: "Failed to add item to cart" };
    }
}

export async function updateCartItemQuantityAction(formData: FormData) {
    const cartItemId = formData.get("cartItemId") as string;
    const quantity = parseInt(formData.get("quantity") as string, 10);

    if (!cartItemId || isNaN(quantity)) {
        return { error: "Invalid input" };
    }

    try {
        await updateCartItemQuantity(cartItemId, quantity);
        revalidatePath("/cart");
        return { success: true };
    } catch (error) {
        console.error("Failed to update cart item quantity:", error);
        return { error: "Failed to update quantity" };
    }
}

export async function removeCartItemAction(formData: FormData) {
    const cartItemId = formData.get("cartItemId") as string;

    if (!cartItemId) {
        return { error: "Cart Item ID is required" };
    }

    try {
        await removeCartItem(cartItemId);
        revalidatePath("/cart");
        return { success: true };
    } catch (error) {
        console.error("Failed to remove cart item:", error);
        return { error: "Failed to remove item" };
    }
}

export async function clearCartAction() {
    try {
        await clearCart();
        revalidatePath("/cart");
        return { success: true };
    } catch (error) {
        console.error("Failed to clear cart:", error);
        return { error: "Failed to clear cart" };
    }
}
