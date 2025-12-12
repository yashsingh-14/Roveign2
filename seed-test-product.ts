import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const existingProduct = await prisma.product.findFirst();
    if (existingProduct) {
        console.log(`PRODUCT_ID=${existingProduct.id}`);
        return;
    }

    const product = await prisma.product.create({
        data: {
            name: 'Test Product',
            slug: 'test-product-' + Date.now(),
            description: 'A product for testing the cart',
            price: 100.00,
            images: ['https://placehold.co/600x400']
        }
    })
    console.log(`PRODUCT_ID=${product.id}`)
}

main()
    .catch(async (e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
