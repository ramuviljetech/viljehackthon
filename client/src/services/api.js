import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Families
export const createFamily = (data) => api.post('/families', data);
export const getFamily = (id) => api.get(`/families/${id}`);
export const updateFamilyPreferences = (id, preferences) => 
  api.put(`/families/${id}/preferences`, preferences);

// Children
export const createChild = (data) => api.post('/children', data);
export const getChild = (id) => api.get(`/children/${id}`);
export const updateChildPreferences = (id, preferences) => 
  api.post(`/children/${id}/preferences`, preferences);
export const updateChildSizes = (id, sizes) => 
  api.put(`/children/${id}/sizes`, { sizes });

// Subscriptions
export const createSubscription = (data) => api.post('/subscriptions', data);
export const getSubscription = (id) => api.get(`/subscriptions/${id}`);
export const triggerSubscription = (id) => api.post(`/subscriptions/${id}/trigger`);

// Orders
export const createOrder = (data) => api.post('/orders', data);
export const getOrder = (id) => api.get(`/orders/${id}`);
export const getOrdersBySubscription = (subscriptionId) => 
  api.get(`/orders/by-subscription/${subscriptionId}`);
export const getOrdersByFamily = (familyId) => 
  api.get(`/orders/family/${familyId}`);
export const getPendingOrders = (familyId) => 
  api.get(`/orders/pending/${familyId}`);
export const selectBundle = (orderId, bundleId) => 
  api.post(`/orders/${orderId}/select-bundle`, { bundleId });
export const approveOrder = (orderId, approved) => 
  api.post(`/orders/${orderId}/approve`, { approved });

// Brands
export const getBrandProposals = (data) => api.post('/brands/proposals', data);
export const seedProducts = () => api.post('/brands/seed');
export const getProducts = (params) => api.get('/brands/products', { params });
export const getProductsByParentCriteria = (familyId, parentId) => 
  api.get('/brands/products/by-parent-criteria', { 
    params: { familyId, parentId } 
  });

// Agents
export const getClarifyingQuestions = (familyData) => 
  api.post('/agents/family/clarifying-questions', { familyData });

export default api;

