
import Customer from "../models/Customer.js";
import Order from "../models/Order.js";
import bcrypt from "bcryptjs";

// GET ALL CUSTOMERS
export const getCustomers = async (req, res) => {
  try {
    const search = req.query.search?.trim() || "";

    const filter = search
      ? {
          $or: [
            { fullName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } }
          ]
        }
      : {};

    const [
      customers,
      totalCustomers,
      activeCustomers,
      inactiveCustomers
    ] = await Promise.all([
      Customer.find(filter)
        .select("fullName email phone createdAt isActive role")
        .sort({ createdAt: -1 }),

      Customer.countDocuments(),

      Customer.countDocuments({
        isActive: { $ne: false }
      }),

      Customer.countDocuments({
        isActive: false
      })
    ]);

    res.status(200).json({
      success: true,
      count: customers.length,
      statistics: {
        totalCustomers,
        activeCustomers,
        inactiveCustomers
      },
      customers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch customers"
    });
  }
};

// GET CUSTOMER DETAILS AND ORDER HISTORY
export const getCustomerDetails = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .select("fullName email phone createdAt isActive role");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const orders = await Order.find({
      $or: [
        { customerId: customer._id },
        { "customer.email": customer.email }
      ]
    }).sort({ createdAt: -1 });

    const totalOrderValue = orders
      .filter(order => order.status !== "cancelled")
      .reduce((total, order) => total + order.totalAmount, 0);

    const orderStatusSummary = {
      pending: orders.filter(order => order.status === "pending").length,
      processing: orders.filter(order => order.status === "processing").length,
      shipped: orders.filter(order => order.status === "shipped").length,
      delivered: orders.filter(order => order.status === "delivered").length,
      cancelled: orders.filter(order => order.status === "cancelled").length
    };

    res.status(200).json({
      success: true,
      customer,
      orders,
      totalOrders: orders.length,
      totalOrderValue,
      orderStatusSummary
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch customer details"
    });
  }
};

// ACTIVATE OR DEACTIVATE CUSTOMER
export const updateCustomerStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    if (
      req.customer._id.toString() === req.params.id &&
      isActive === false
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot deactivate your own administrator account."
      });
    }

    const targetCustomer = await Customer.findById(req.params.id)
      .select("email role");

    if (!targetCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    if (
      isActive === false &&
      targetCustomer.role === "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Administrator accounts cannot be deactivated here."
      });
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { returnDocument: "after", runValidators: true }
    ).select("fullName email isActive role");

    res.status(200).json({
      success: true,
      message: `Customer ${isActive ? "activated" : "deactivated"} successfully`,
      customer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update customer status"
    });
  }
};

// UPDATE CUSTOMER INFORMATION BY ADMIN
export const updateCustomer = async (req, res) => {
  try {
    const { fullName, phone } = req.body;

    if (!fullName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required"
      });
    }

    const targetCustomer = await Customer.findById(req.params.id)
      .select("email role");

    if (!targetCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    if (targetCustomer.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "The administrator profile cannot be edited here."
      });
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      {
        fullName: fullName.trim(),
        phone: phone?.trim() || ""
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    ).select("fullName email phone createdAt isActive role");

    res.status(200).json({
      success: true,
      message: "Customer information updated successfully",
      customer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update customer information"
    });
  }
};

// CUSTOMER UPDATES OWN PROFILE
export const updateMyProfile = async (req, res) => {
  try {
    const { fullName, email, phone } = req.body;

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await Customer.findOne({
      email: normalizedEmail,
      _id: { $ne: req.customer._id }
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered"
      });
    }

    const oldEmail = req.customer.email;

    const customer = await Customer.findByIdAndUpdate(
      req.customer._id,
      {
        fullName: fullName.trim(),
        email: normalizedEmail,
        phone: typeof phone === "string" ? phone.trim() : ""
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    ).select("fullName email phone createdAt isActive role");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found"
      });
    }

    await Order.updateMany(
      {
        $or: [
          { customerId: customer._id },
          { "customer.email": oldEmail }
        ]
      },
      {
        $set: {
          "customer.email": normalizedEmail
        }
      }
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      customer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.code === 11000
        ? "This email is already registered"
        : "Failed to update profile"
    });
  }
};

// CUSTOMER CHANGES OWN PASSWORD
export const changeMyPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Both passwords are required"
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters"
      });
    }

    const customer = await Customer.findById(
      req.customer._id
    ).select("+password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found"
      });
    }

    const validPassword = await bcrypt.compare(
      currentPassword,
      customer.password
    );

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    customer.password = await bcrypt.hash(newPassword, 12);
    await customer.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to change password"
    });
  }
};
