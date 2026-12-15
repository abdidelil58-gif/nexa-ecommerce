import axios from "axios";

const API_URL = "https://nexa-ecommerce.onrender.com/api/orders";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("nexa-token")}`
});

export const createOrder = async (orderData) => {
  const response = await axios.post(
    API_URL,
    orderData,
    { headers: getAuthHeaders() }
  );

  return response.data;
};

export const getOrders = async () => {
  const response = await axios.get(API_URL, {
    headers: getAuthHeaders()
  });

  return response.data;
};

export const getMyOrders = async () => {
  const response = await axios.get(`${API_URL}/my-orders`, {
    headers: getAuthHeaders()
  });

  return response.data;
};
export const getMyOrderById = async (orderId) => {
  const response = await axios.get(
    `${API_URL}/my-orders/${orderId}`,
    { headers: getAuthHeaders() }
  );

  return response.data;
};