
import Review from "../models/Review.js";

// GET REVIEWS FOR A PRODUCT
export const getProductReviews = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const reviews = await Review.find({ productId }).sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// CREATE REVIEW
export const createReview = async (req, res) => {
  try {
    const productId = Number(req.body.productId);
    const rating = Number(req.body.rating);
    const { comment } = req.body;

    if (
      !Number.isInteger(productId) ||
      productId < 1 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      typeof comment !== "string" ||
      !comment.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid review information"
      });
    }

    const review = await Review.create({
      productId,
      customerId: req.customer._id,
      name: req.customer.fullName,
      rating,
      comment: comment.trim()
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET MY REVIEWS
export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      customerId: req.customer._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE MY REVIEW
export const updateMyReview = async (req, res) => {
  try {
    const rating = Number(req.body.rating);
    const { comment } = req.body;

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      typeof comment !== "string" ||
      !comment.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid rating and comment"
      });
    }

    const review = await Review.findOneAndUpdate(
      {
        _id: req.params.id,
        customerId: req.customer._id
      },
      {
        rating,
        comment: comment.trim()
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you are not authorized to edit it"
      });
    }

    res.status(200).json({
      success: true,
      message: "Review updated successfully",
      review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE MY REVIEW
export const deleteMyReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({
      _id: req.params.id,
      customerId: req.customer._id
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you are not authorized to delete it"
      });
    }

    res.status(200).json({
      success: true,
      message: "Review deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL REVIEWS (ADMIN)
export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE REVIEW (ADMIN)
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Review deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
