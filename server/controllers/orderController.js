import asyncHandler from "express-async-handler";
import Order from "../models/orderModel.js";
import Cart from "../models/cartModel.js";

// @desc    Get all orders for a user
// @route   GET /api/orders
// @access  Private
export const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).populate(
    "items.productId"
  );
  res.json(orders);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("items.productId");

  if (
    order &&
    (req.user.role === "admin" ||
      order.userId.toString() === req.user._id.toString())
  ) {
    res.json(order);
  } else {
    res.status(404);
    throw new Error("Order not found");
  }
});

// @desc    Create order from cart
// @route   POST /api/orders
// @access  Private
export const createOrderFromCart = asyncHandler(async (req, res) => {
  const { items, shippingAddress } = req.body;

  // Validate that items are provided
  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error("Cart items are required");
  }

  // Validate shipping address
  if (
    !shippingAddress ||
    !shippingAddress.street ||
    !shippingAddress.city ||
    !shippingAddress.country ||
    !shippingAddress.postalCode
  ) {
    res.status(400);
    throw new Error(
      "Shipping address is required with all fields (street, city, country, postalCode)"
    );
  }

  // Validate each item structure
  const validItems = items.map((item) => {
    if (!item._id || !item.name || !item.price || !item.quantity) {
      res.status(400);
      throw new Error("Invalid item structure");
    }
    return {
      productId: item._id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    };
  });

  // Calculate total
  const total = validItems.reduce((acc, item) => {
    return acc + item.price * item.quantity;
  }, 0);

  // Create order with "pending" status (will be updated to "paid" after successful payment)
  const order = await Order.create({
    userId: req.user._id,
    items: validItems,
    total,
    status: "pending",
    shippingAddress,
  });

  res.status(201).json({
    success: true,
    order,
    message: "Order created successfully",
  });
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
export const updateOrderStatus = asyncHandler(async (req, res) => {
  console.log("📋 Order status update - Request body:", req.body);
  console.log("📋 Order status update - Body type:", typeof req.body);

  if (!req.body) {
    return res.status(400).json({
      success: false,
      message: "Request body is missing",
    });
  }

  const { status, paymentIntentId, stripeSessionId } = req.body;

  // Validate status
  const validStatuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];
  if (!status || !validStatuses.includes(status)) {
    res.status(400);
    throw new Error(
      "Invalid status. Must be one of: pending, confirmed, processing, shipped, delivered, cancelled"
    );
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  // Log order details for debugging
  console.log("Order before update:", {
    id: order._id,
    status: order.status,
    hasShippingAddress: !!order.shippingAddress,
    shippingAddress: order.shippingAddress,
  });

  // Check authorization based on order status and user role
  // - Users can only update their own orders when status is "pending"
  // - Admins can update any order at any time
  // - Webhook calls (no req.user) are always allowed
  if (req.user) {
    const isOwner = order.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    const isPending = order.status === "pending";

    // If user is not admin and (not owner OR order is not pending), deny access
    if (!isAdmin && (!isOwner || !isPending)) {
      res.status(403);
      throw new Error(
        isPending
          ? "Not authorized to update this order"
          : "Order status can only be updated by admin after payment"
      );
    }
  }

  // Prepare update object
  const updateData = {
    status,
    updatedAt: new Date(),
  };

  // If marking as paid, store payment information and timestamp
  if (status === "paid") {
    if (paymentIntentId) {
      updateData.paymentIntentId = paymentIntentId;
    }
    if (stripeSessionId) {
      updateData.stripeSessionId = stripeSessionId;
    }
    updateData.paidAt = new Date();
  }

  // Use findByIdAndUpdate to avoid full document validation
  const updatedOrder = await Order.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: false, // Disable validation to avoid shipping address issues
    }
  );

  res.json({
    success: true,
    order: updatedOrder,
    message: `Order status updated to ${status}`,
  });
});

// @desc    Update complete order (admin only)
// @route   PUT /api/orders/:id
// @access  Private (Admin)
export const updateOrder = asyncHandler(async (req, res) => {
  const { status, paymentStatus, totalAmount, items, shippingAddress } =
    req.body;

  // Check if user is admin
  if (req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized. Admin access required.");
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  // Validate status if provided
  if (status) {
    const validStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];
    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error(
        "Invalid status. Must be one of: pending, confirmed, processing, shipped, delivered, cancelled"
      );
    }
  }

  // Validate payment status if provided
  if (paymentStatus) {
    const validPaymentStatuses = ["pending", "paid", "failed", "refunded"];
    if (!validPaymentStatuses.includes(paymentStatus)) {
      res.status(400);
      throw new Error(
        "Invalid payment status. Must be one of: pending, paid, failed, refunded"
      );
    }
  }

  // Calculate total if items are provided
  let calculatedTotal = totalAmount;
  if (items && Array.isArray(items)) {
    calculatedTotal = items.reduce((total, item) => {
      return total + item.quantity * item.price;
    }, 0);
  }

  // Prepare update object
  const updateData = {
    updatedAt: new Date(),
  };

  // Update fields if provided
  if (status !== undefined) updateData.status = status;
  if (paymentStatus !== undefined) updateData.paymentStatus = paymentStatus;
  if (calculatedTotal !== undefined) updateData.total = calculatedTotal;
  if (items !== undefined) updateData.items = items;
  if (shippingAddress !== undefined)
    updateData.shippingAddress = shippingAddress;

  // Use findByIdAndUpdate with new populated data
  const updatedOrder = await Order.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  ).populate("userId", "name email");

  res.json({
    success: true,
    order: updatedOrder,
    message: "Order updated successfully",
  });
});

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  // Check if user owns this order or is an admin
  if (
    req.user.role !== "admin"
    // && order.userId.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to delete this order");
  }

  // Only allow deletion if order is still pending
  // if (order.status !== "pending") {
  //   res.status(400);
  //   throw new Error("Cannot delete order that has been processed");
  // }

  await Order.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: "Order deleted successfully",
  });
});

// @desc    Get all orders for admin
// @route   GET /api/orders/admin
// @access  Private/Admin
export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const perPage = parseInt(req.query.perPage) || 10;
  const sortOrder = req.query.sortOrder === "desc" ? -1 : 1;
  const status = req.query.status;
  const paymentStatus = req.query.paymentStatus;

  // Build filter object
  const filter = {};
  if (status && status !== "all") {
    filter.status = status;
  }
  if (paymentStatus && paymentStatus !== "all") {
    // Map payment status to actual status values
    if (paymentStatus === "paid") {
      filter.status = { $in: ["paid", "completed"] };
    } else if (paymentStatus === "pending") {
      filter.status = "pending";
    } else if (paymentStatus === "failed") {
      filter.status = "cancelled";
    }
  }

  const skip = (page - 1) * perPage;

  const orders = await Order.find(filter)
    .populate("userId", "name email")
    .populate("items.productId", "name price image")
    .sort({ createdAt: sortOrder })
    .skip(skip)
    .limit(perPage);

  // Log any orders with missing data for debugging
  orders.forEach((order, index) => {
    if (!order.userId) {
      console.warn(`Order ${order._id} has missing userId`);
    }
    if (order.items) {
      order.items.forEach((item, itemIndex) => {
        if (!item.productId) {
          console.warn(
            `Order ${order._id}, item ${itemIndex} has missing productId`
          );
        }
      });
    }
  });

  const total = await Order.countDocuments(filter);
  const totalPages = Math.ceil(total / perPage);

  // Transform data to match frontend expectations
  const transformedOrders = orders.map((order) => ({
    _id: order._id,
    orderId: `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
    user: {
      _id: order.userId?._id || null,
      name: order.userId?.name || "Unknown User",
      email: order.userId?.email || "No Email",
    },
    items:
      order.items
        ?.filter((item) => item && item.productId) // Filter out items with missing products
        .map((item) => ({
          product: {
            _id: item.productId._id,
            name: item.productId.name || "Unknown Product",
            price: item.productId.price || 0,
            image: item.productId.image || "/placeholder-image.jpg",
          },
          quantity: item.quantity || 1,
          price: item.price || 0,
        })) || [], // Fallback to empty array if items is undefined
    totalAmount: order.total,
    status: order.status,
    paymentStatus: order.paymentStatus || "pending", // Use the actual paymentStatus field
    shippingAddress: order.shippingAddress || {
      street: "N/A",
      city: "N/A",
      state: "N/A",
      zipCode: "N/A",
      country: "N/A",
    },
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  }));

  res.json({
    orders: transformedOrders,
    total,
    totalPages,
    currentPage: page,
  });
});

// @desc    Search products for adding to orders
// @route   GET /api/orders/search-products
// @access  Private (Admin)
export const searchProductsForOrders = asyncHandler(async (req, res) => {
  // Check if user is admin
  if (req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized. Admin access required.");
  }

  const { search, limit = 10 } = req.query;

  if (!search || search.trim() === "") {
    res.status(400);
    throw new Error("Search query is required");
  }

  // Import Product model (assuming it exists)
  const Product = (await import("../models/productModel.js")).default;

  const products = await Product.find({
    $or: [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ],
    isActive: true, // Only active products
  })
    .select("_id name price image description category")
    .limit(parseInt(limit));

  res.json({
    success: true,
    products: products.map((product) => ({
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    })),
  });
});
