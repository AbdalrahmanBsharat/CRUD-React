import axios from "axios";
import { toast } from "react-toastify";

export const client = axios.create({
    baseURL: "https://dummyjson.com",
    headers: { "Content-Type": "application/json" },
    timeout: 10000,
});

client.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.message ||
            error.message ||
            "Something went wrong";

        toast.error(message);
        return Promise.reject(error);
    }
);

export const productsAPI = {
    getAll: (params) => client.get("/products", { params }),
    search: (query, params) =>
        client.get("/products/search", { params: { q: query, ...params } }),
    getCategories: () => client.get("/products/categories"),
    filterByCategory: (category, params) =>
        client.get(`/products/category/${category}`, { params }),
    create: (data) => client.post("/products/add", data),
    update: (id, data) => client.put(`/products/${id}`, data),
    delete: (id) => client.delete(`/products/${id}`),
};

// Optional helper functions (return data directly)
export const getProducts = async (params) => {
    const res = await productsAPI.getAll(params);
    return res.data;
};

export const searchProducts = async (query, params) => {
    const res = await productsAPI.search(query, params);
    return res.data;
};

export const getCategories = async () => {
    const res = await productsAPI.getCategories();
    return res.data;
};

export const filterByCategory = async (category, params) => {
    const res = await productsAPI.filterByCategory(category, params);
    return res.data;
};

export const createProduct = async (data) => {
    const res = await productsAPI.create(data);
    return res.data;
};

export const updateProduct = async (id, data) => {
    const res = await productsAPI.update(id, data);
    return res.data;
};

export const deleteProduct = async (id) => {
    const res = await productsAPI.delete(id);
    return res.data;
};
