import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { Cart, CartItem, Prisma } from "@prisma/client";

// Helper to get cart with items included
export type CartWithItems = Prisma.CartGetPayload<{
    include: { items: true };
}>;

export async function getOrCreateCart(): Promise<CartWithItems | null> {
    const cookieStore = await cookies();
    const cartId = cookieStore.get("cartId")?.value;

    if (cartId) {
        // Try to find existing cart
        const cart = await prisma.cart.findUnique({
            where: { id: cartId },
            include: { items: true },
        });

        if (cart) {
            return cart;
        }
    }

    // Create new cart if none exists or found
    try {
        const newCart = await prisma.cart.create({
            data: {},
            include: { items: true },
        });

        // Set cookie
        cookieStore.set("cartId", newCart.id, {
            path: "/",
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24 * 30, // 30 days
        });

        return newCart;
    } catch (error) {
        console.error("Error creating cart:", error);
        return null;
    }
}

export async function getCart(): Promise<CartWithItems | null> {
    const cookieStore = await cookies();
    const cartId = cookieStore.get("cartId")?.value;

    if (!cartId) {
        return null;
    }

    try {
        const cart = await prisma.cart.findUnique({
            where: { id: cartId },
            include: { items: true },
        });

        return cart;
    } catch (error) {
        console.error("Error fetching cart:", error);
        return null;
    }
}

export async function addItemToCart(
    productId: string,
    variantId: string | null,
    quantity: number
) {
    const cart = await getOrCreateCart();

    if (!cart) {
        throw new Error("Failed to retrieve or create cart");
    }

    const existingItem = await prisma.cartItem.findFirst({
        where: {
            cartId: cart.id,
            productId: productId,
            variantId: variantId,
        },
    });

    if (existingItem) {
        return await prisma.cartItem.update({
            where: { id: existingItem.id },
            data: {
                quantity: existingItem.quantity + quantity,
            },
        });
    } else {
        return await prisma.cartItem.create({
            data: {
                cartId: cart.id,
                productId,
                variantId,
                quantity,
            },
        });
    }
}

export async function updateCartItemQuantity(
    cartItemId: string,
    quantity: number
) {
    const cart = await getCart();

    if (!cart) {
        throw new Error("Cart not found");
    }

    // Verify item belongs to current cart
    const item = await prisma.cartItem.findUnique({
        where: { id: cartItemId },
    });

    if (!item || item.cartId !== cart.id) {
        throw new Error("Item not found or does not belong to this cart");
    }

    if (quantity <= 0) {
        return await prisma.cartItem.delete({
            where: { id: cartItemId },
        });
    }

    return await prisma.cartItem.update({
        where: { id: cartItemId },
        data: { quantity },
    });
}

export async function removeCartItem(cartItemId: string) {
    const cart = await getCart();

    if (!cart) {
        throw new Error("Cart not found");
    }

    // Verify item belongs to current cart
    const item = await prisma.cartItem.findUnique({
        where: { id: cartItemId },
    });

    if (!item || item.cartId !== cart.id) {
        // If item doesn't exist or isn't in this cart, just return (idempotent)
        return;
    }

    return await prisma.cartItem.delete({
        where: { id: cartItemId },
    });
}

export async function clearCart() {
    const cart = await getCart();

    if (!cart) return;

    return await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
    });
}
