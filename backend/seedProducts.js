
import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    category: "Electronics",
    price: 89.99,
    oldPrice: 120,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=900",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=900"
    ],
    description: "Experience high-quality sound with these premium wireless headphones. Designed for comfort and everyday listening.",
    stock: 20
  },
  {
    id: 2,
    name: "Classic Men's Jacket",
    category: "Fashion",
    price: 65,
    oldPrice: 85,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900",
    description: "A modern classic jacket designed for everyday comfort and style.",
    stock: 20
  },
  {
    id: 3,
    name: "Modern Running Shoes",
    category: "Shoes",
    price: 75,
    oldPrice: 99,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",
    description: "Comfortable running shoes designed for everyday movement and active lifestyles.",
    stock: 20
  },
  {
    id: 4,
    name: "Luxury Wrist Watch",
    category: "Accessories",
    price: 110,
    oldPrice: 140,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
    description: "A stylish wrist watch that combines a clean design with everyday functionality.",
    stock: 20
  },
  {
    id: 5,
    name: "Modern Laptop",
    category: "Electronics",
    price: 850,
    oldPrice: 0,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900",
    description: "A modern laptop suitable for productivity, learning, and everyday computing.",
    stock: 10
  },
  {
    id: 6,
    name: "Casual Fashion Outfit",
    category: "Fashion",
    price: 55,
    oldPrice: 0,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900",
    description: "A casual fashion collection for comfortable everyday wear.",
    stock: 20
  },
  {
    id: 7,
    name: "Classic Sneakers",
    category: "Shoes",
    price: 95,
    oldPrice: 0,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900",
    description: "Classic sneakers with a versatile design for everyday use.",
    stock: 20
  },
  {
    id: 8,
    name: "Designer Sunglasses",
    category: "Accessories",
    price: 45,
    oldPrice: 0,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900",
    description: "Designer sunglasses with a stylish everyday look.",
    stock: 20
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const product of products) {
      await Product.updateOne(
        { id: product.id },
        { $setOnInsert: product },
        { upsert: true }
      );
    }

    const count = await Product.countDocuments();

    console.log("Product migration completed.");
    console.log("Products in database:", count);
  } catch (error) {
    console.error("Product migration failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
