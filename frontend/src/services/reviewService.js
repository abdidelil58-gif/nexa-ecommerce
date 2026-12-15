
import axios from "axios";

const API_URL = "https://nexa-ecommerce.onrender.com/api/reviews";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("nexa-token")}`
});

// GET REVIEWS FOR A PRODUCT
export const getProductReviews = async (productId) => {
  const response = await axios.get(`${API_URL}/${productId}`);
  return response.data;
};

// CREATE REVIEW
export const createReview = async (reviewData) => {
  const response = await axios.post(
    API_URL,
    reviewData,
    { headers: getAuthHeaders() }
  );

  return response.data;
};

// GET MY REVIEWS
export const getMyReviews = async () => {
  const response = await axios.get(`${API_URL}/my`, {
    headers: getAuthHeaders()
  });

  return response.data;
};

// UPDATE MY REVIEW
export const updateMyReview = async (reviewId, reviewData) => {
  const response = await axios.patch(
    `${API_URL}/my/${reviewId}`,
    reviewData,
    { headers: getAuthHeaders() }
  );

  return response.data;
};

// DELETE MY REVIEW
export const deleteMyReview = async (reviewId) => {
  const response = await axios.delete(
    `${API_URL}/my/${reviewId}`,
    { headers: getAuthHeaders() }
  );

  return response.data;
};
