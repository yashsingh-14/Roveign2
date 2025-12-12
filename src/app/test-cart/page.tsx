import { prisma } from "@/lib/prisma";
import { getCart } from "@/lib/cart";
import { addToCartAction, removeCartItemAction, clearCartAction } from "@/app/actions/cart-actions";

export default async function TestCartPage() {
    // 1. Ensure we have a product to test with
    let product = await prisma.product.findFirst();

    if (!product) {
        product = await prisma.product.create({
            data: {
                name: "Test Product",
                slug: `test-product-${Date.now()}`,
                description: "Auto-generated test product",
                price: 99.99,
                // No sku required by schema? Check schema.
                // Schema says: sku String @unique is on ProductVariant, not Product directly?
                // Wait, schema has: 
                // model Product { ... }
                // model ProductVariant { ... }
                // Product doesn't have SKU. Variant has SKU.
                // CartItem refers to Product AND optional Variant.
                // So we can add Product without Variant.
            }
        });
    }

    // 2. Get current cart
    const cart = await getCart();

    return (
        <div className="p-10 font-sans max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Cart Logic Test</h1>

            <div className="mb-8 p-4 border rounded bg-gray-50 border-gray-200 text-black">
                <h2 className="font-semibold mb-2">Test Product</h2>
                <p>ID: <code className="bg-gray-200 p-1 rounded">{product.id}</code></p>
                <p>Name: {product.name}</p>
                <p>Price: {product.price.toString()}</p>

                <form action={async (formData) => {
                    "use server"
                    await addToCartAction(formData)
                }} className="mt-4">
                    <input type="hidden" name="productId" value={product.id} />
                    <input type="hidden" name="quantity" value="1" />
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Add to Cart (Qty: 1)
                    </button>
                </form>
            </div>

            <div className="mb-8">
                <h2 className="text-xl font-semibold mb-2">Current Cart</h2>
                {!cart || cart.items.length === 0 ? (
                    <p className="text-gray-500">Cart is empty or does not exist.</p>
                ) : (
                    <ul className="space-y-4">
                        {cart.items.map((item: any) => (
                            <li key={item.id} className="border p-4 rounded flex justify-between items-center text-black">
                                <div>
                                    <p className="font-medium">Product ID: {item.productId}</p>
                                    <p>Quantity: {item.quantity}</p>
                                    <p>Item ID: {item.id}</p>
                                </div>
                                <form action={async (formData) => {
                                    "use server"
                                    await removeCartItemAction(formData)
                                }}>
                                    <input type="hidden" name="cartItemId" value={item.id} />
                                    <button type="submit" className="text-red-500 hover:underline">
                                        Remove
                                    </button>
                                </form>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {cart && cart.items.length > 0 && (
                <form action={async () => {
                    "use server"
                    await clearCartAction()
                }}>
                    <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
                        Clear Cart
                    </button>
                </form>
            )}
        </div>
    );
}
