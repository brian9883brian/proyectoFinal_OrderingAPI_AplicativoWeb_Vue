import axios from "axios";

const API_URL = "http://localhost:5000/api/v1/Order";

export const getOrdersByUser = async (username) => {
  const response = await axios.get(`${API_URL}/${username}`);
  return response.data;
};

export const createOrder = async (order) => {
  const response = await axios.post(API_URL, order);
  return response.data;
};

export const updateOrder = async (order) => {
  const response = await axios.put(API_URL, order);
  return response.status; // 204 si fue exitoso
};

export const deleteOrder = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.status; // 204 si fue exitoso
};
