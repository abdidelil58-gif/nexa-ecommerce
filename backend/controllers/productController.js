
import Product from "../models/Product.js";
import StockMovement from "../models/StockMovement.js";
import Notification from "../models/Notification.js";
import { createNotification } from "./notificationController.js";

const LOW_STOCK_LIMIT = 5;

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).sort({ id: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      id: Number(req.params.id),
      isActive: true
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      oldPrice,
      image,
      images,
      rating,
      description,
      stock
    } = req.body;

    const stockValue = Number(stock ?? 0);

    if (!Number.isSafeInteger(stockValue) || stockValue < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number."
      });
    }

    const lastProduct = await Product.findOne()
      .sort({ id: -1 })
      .select("id");

    const newId = lastProduct ? lastProduct.id + 1 : 1;

    const product = await Product.create({
      id: newId,
      name,
      category,
      price,
      oldPrice,
      image,
      images,
      rating,
      description,
      stock: stockValue
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      oldPrice,
      image,
      images,
      rating,
      description,
      stock
    } = req.body;

    if (
      stock !== undefined &&
      (!Number.isSafeInteger(Number(stock)) || Number(stock) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number."
      });
    }

    const updateData = {
      name,
      category,
      price,
      oldPrice,
      image,
      images,
      rating,
      description
    };

    if (stock !== undefined) {
      updateData.stock = Number(stock);
    }

    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const product = await Product.findOneAndUpdate(
      { id: Number(req.params.id), isActive: true },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const adjustProductStock = async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const adjustment = Number(req.body.adjustment);

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    if (!Number.isSafeInteger(adjustment) || adjustment === 0) {
      return res.status(400).json({
        success: false,
        message: "Stock adjustment must be a non-zero whole number."
      });
    }

    const filter = {
      id: productId,
      isActive: true
    };

    if (adjustment < 0) {
      filter.stock = { $gte: Math.abs(adjustment) };
    }

    const product = await Product.findOneAndUpdate(
      filter,
      { $inc: { stock: adjustment } },
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      const existingProduct = await Product.findOne({
        id: productId,
        isActive: true
      });

      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: "Product not found."
        });
      }

      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available stock: ${existingProduct.stock}.`
      });
    }

    const previousStock = product.stock - adjustment;

    try {
      await StockMovement.create({
        productId: product.id,
        productName: product.name,
        action: adjustment > 0 ? "added" : "removed",
        quantity: Math.abs(adjustment),
        previousStock,
        newStock: product.stock,
        adjustedBy: req.customer?._id || null,
        adminName:
          req.customer?.fullName ||
          req.customer?.name ||
          "Administrator"
      });
    } catch (historyError) {
      await Product.updateOne(
        { _id: product._id },
        { $inc: { stock: -adjustment } }
      );

      throw historyError;
    }

    // Create inventory notification
    if (product.stock <= LOW_STOCK_LIMIT) {
      try {
        const type =
          product.stock === 0 ? "out-of-stock" : "low-stock";

        const existingNotification = await Notification.findOne({
          type,
          relatedId: String(product._id),
          isRead: false
        });

        if (!existingNotification) {
          await createNotification({
            title:
              type === "out-of-stock"
                ? "Product Out of Stock"
                : "Low Stock Alert",
            message:
              type === "out-of-stock"
                ? `${product.name} is out of stock.`
                : `${product.name} has only ${product.stock} units remaining.`,
            type,
            relatedId: String(product._id)
          });
        }
      } catch (notificationError) {
        console.error("Stock notification error:", notificationError);
      }
    }

    res.status(200).json({
      success: true,
      message: "Stock adjusted and history recorded successfully.",
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to adjust stock."
    });
  }
};

export const getStockMovements = async (req, res) => {
  try {
    const filter = {};

    if (req.query.productId) {
      const productId = Number(req.query.productId);

      if (!Number.isSafeInteger(productId) || productId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
      }

      filter.productId = productId;
    }

    const movements = await StockMovement.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: movements.length,
      movements
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch stock movement history."
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { id: Number(req.params.id), isActive: true },
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deactivated successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to deactivate product"
    });
  }
};

export const getInventoryAlerts = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      stock: { $lte: LOW_STOCK_LIMIT }
    }).sort({ stock: 1, name: 1 });

    const outOfStock = products.filter(
      (product) => product.stock === 0
    );

    const lowStock = products.filter(
      (product) => product.stock > 0
    );

    res.status(200).json({
      success: true,
      threshold: LOW_STOCK_LIMIT,
      totalAlerts: products.length,
      outOfStockCount: outOfStock.length,
      lowStockCount: lowStock.length,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory alerts"
    });
  }
};
