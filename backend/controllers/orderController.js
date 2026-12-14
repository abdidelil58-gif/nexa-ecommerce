
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Notification from "../models/Notification.js";
import { createNotification } from "./notificationController.js";

const LOW_STOCK_LIMIT = 5;

// APPLY INVENTORY CHANGES
// direction: -1 = deduct stock, 1 = restore stock
const applyStockChanges = async (items, direction) => {
  const updatedProducts = [];

  try {
    for (const item of items) {
      const quantity = Number(item.quantity);
      const filter = { _id: item.productId };

      if (direction === -1) {
        filter.stock = { $gte: quantity };
        filter.isActive = true;
      }

      const result = await Product.updateOne(
        filter,
        {
          $inc: { stock: direction * quantity }
        }
      );

      if (result.modifiedCount !== 1) {
        for (const updated of updatedProducts.reverse()) {
          await Product.updateOne(
            { _id: updated.productId },
            {
              $inc: {
                stock: -direction * updated.quantity
              }
            }
          );
        }

        return {
          success: false,
          failedProductId: item.productId
        };
      }

      updatedProducts.push({
        productId: item.productId,
        quantity
      });
    }

    return { success: true };
  } catch (error) {
    for (const updated of updatedProducts.reverse()) {
      await Product.updateOne(
        { _id: updated.productId },
        {
          $inc: {
            stock: -direction * updated.quantity
          }
        }
      );
    }

    throw error;
  }
};

// CREATE ORDER
export const createOrder = async (req, res) => {
  let stockDeducted = false;
  let verifiedItems = [];

  try {
    const { customer, items } = req.body;

    if (!customer || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Customer information and order items are required."
      });
    }

    const requiredFields = [
      "fullName",
      "email",
      "phone",
      "address",
      "city"
    ];

    for (const field of requiredFields) {
      if (
        typeof customer[field] !== "string" ||
        !customer[field].trim()
      ) {
        return res.status(400).json({
          success: false,
          message: `Customer ${field} is required.`
        });
      }
    }

    if (
      customer.email.trim().toLowerCase() !==
      req.customer.email.toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: "Order email must match your account email."
      });
    }

    const productQuantities = new Map();

    for (const item of items) {
      if (
        !item.productId ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity in your order."
        });
      }

      const productId = String(item.productId).trim();

      const currentQuantity =
        productQuantities.get(productId) || 0;

      productQuantities.set(
        productId,
        currentQuantity + Number(item.quantity)
      );
    }

    let totalAmount = 0;

    for (const [productId, quantity] of productQuantities) {
      const selectors = [];

      if (mongoose.isValidObjectId(productId)) {
        selectors.push({ _id: productId });
      }

      if (/^\d+$/.test(productId)) {
        const numericId = Number(productId);

        if (Number.isSafeInteger(numericId)) {
          selectors.push({ id: numericId });
        }
      }

      if (selectors.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
      }

      const product = await Product.findOne({
        $or: selectors,
        isActive: true
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "One of the products is unavailable."
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${product.name}.`
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available stock: ${product.stock}.`
        });
      }

      verifiedItems.push({
        productId: String(product._id),
        name: product.name,
        price,
        quantity
      });

      totalAmount += price * quantity;
    }

    // Deduct stock before creating the order.
    const stockResult = await applyStockChanges(
      verifiedItems,
      -1
    );

    if (!stockResult.success) {
      const failedProduct = await Product.findById(
        stockResult.failedProductId
      );

      return res.status(400).json({
        success: false,
        message: failedProduct
          ? `Insufficient stock for ${failedProduct.name}. Please refresh your cart.`
          : "A product is no longer available."
      });
    }

    stockDeducted = true;

    const order = await Order.create({
      customerId: req.customer._id,
      customer: {
        fullName: customer.fullName.trim(),
        email: req.customer.email,
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        city: customer.city.trim()
      },
      items: verifiedItems,
      totalAmount
    });

    // Create new order notification.
    try {
      await createNotification({
        title: "New Order Received",
        message: `New order from ${order.customer.fullName}. Order #${String(order._id).slice(-8).toUpperCase()}.`,
        type: "order",
        relatedId: String(order._id)
      });
    } catch (notificationError) {
      console.error("Order notification error:", notificationError);
    }

    // Check stock after successful order creation.
    for (const item of verifiedItems) {
      try {
        const product = await Product.findById(item.productId);

        if (!product || product.stock > LOW_STOCK_LIMIT) {
          continue;
        }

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
        console.error(
          "Stock notification error:",
          notificationError
        );
      }
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully. Product stock updated.",
      order
    });
  } catch (error) {
    // Restore stock if order creation failed after deduction.
    if (stockDeducted && verifiedItems.length > 0) {
      try {
        await applyStockChanges(verifiedItems, 1);
      } catch (rollbackError) {
        console.error("Stock rollback error:", rollbackError);
      }
    }

    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create your order."
    });
  }
};

// GET LOGGED-IN CUSTOMER ORDERS
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customerId: req.customer._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error("Get customer orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders."
    });
  }
};

// GET ALL ORDERS - ADMIN
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders."
    });
  }
};

// GET SINGLE ORDER - ADMIN
export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    return res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve the order."
    });
  }
};

// UPDATE ORDER STATUS - ADMIN
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status."
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    const wasCancelled = order.status === "cancelled";
    const willBeCancelled = status === "cancelled";

    let inventoryDirection = 0;

    if (!wasCancelled && willBeCancelled) {
      inventoryDirection = 1;
    } else if (wasCancelled && !willBeCancelled) {
      inventoryDirection = -1;
    }

    if (inventoryDirection !== 0) {
      const stockResult = await applyStockChanges(
        order.items,
        inventoryDirection
      );

      if (!stockResult.success) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock to reopen this cancelled order."
        });
      }
    }

    const previousStatus = order.status;
    order.status = status;

    try {
      await order.save();
    } catch (saveError) {
      if (inventoryDirection !== 0) {
        await applyStockChanges(
          order.items,
          -inventoryDirection
        );
      }

      order.status = previousStatus;
      throw saveError;
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status."
    });
  }
};

// DELETE ORDER - ADMIN
export const deleteOrder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    if (order.status !== "cancelled") {
      const stockResult = await applyStockChanges(
        order.items,
        1
      );

      if (!stockResult.success) {
        return res.status(500).json({
          success: false,
          message: "Unable to restore product stock."
        });
      }
    }

    try {
      await Order.findByIdAndDelete(req.params.id);
    } catch (deleteError) {
      if (order.status !== "cancelled") {
        await applyStockChanges(order.items, -1);
      }

      throw deleteError;
    }

    return res.status(200).json({
      success: true,
      message: "Order deleted and inventory updated successfully."
    });
  } catch (error) {
    console.error("Delete order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete order."
    });
  }
};

// GET SINGLE ORDER FOR LOGGED-IN CUSTOMER
export const getMyOrderById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      customerId: req.customer._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    return res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error("Get customer order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your order."
    });
  }
};
