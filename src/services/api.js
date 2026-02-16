import axios from 'axios';
import { toast } from 'react-toastify';

export const client = axios.create({
    baseURL: "https://dummyjson.com",
    headers: {
      "Content-Type": "application/json",
    },
    timeout: 10000,
  });
  client.interceptors.response.use(
    (response) => response,
    (error) => {
        massage=error.response.data.message || "Something went wrong";
      toast.error(massage);
      return Promise.reject(error);
    }
  );
  export const productsAPI = {
    getAll: (params) => client.get("/products", { params }),
    search: (query) => client.get(`/products/search?q=${query}`),
    getCategories: () => client.get("/products/categories"),
    create: (data) => client.post("/products/add", data),
    update: (id, data) => client.put(`/products/${id}`, data),
    delete: (id) => client.delete(`/products/${id}`),
  };
  
  export const getProducts = async () => {
    try {
        const response = await productsAPI.getAll();
        return response.data;
    } catch (error) {
        throw error;
    }
  };
  export const searchProducts = async (query) => {
    try {
        const response = await productsAPI.search(query);
        return response.data;
    } catch (error) {
        throw error;
    }
  };
  export const getCategories = async () => {
    try {
        const response = await productsAPI.getCategories();
        return response.data;
    } catch (error) {
        throw error;
    }
  };
  export const createProduct = async (data) => {
    try {
        const response = await productsAPI.create(data);
        return response.data;
    } catch (error) {
            throw error;
    }
  };
  export const updateProduct = async (id, data) => {
    try {
        const response = await productsAPI.update(id, data);
        return response.data;
    } catch (error) {
        throw error;
    }
  };
  export const deleteProduct = async (id) => {
    try {
        const response = await productsAPI.delete(id);
        return response.data;
    } catch (error) {
        throw error;
    }
  };