import { useState, useEffect, useCallback } from 'react';
import {
  getProducts,
  searchProducts,
  getCategories,
  filterByCategory,
} from '../services/api';

/**
 * Custom hook to manage products data
 * @param {Object} options - Configuration
 * @param {number} options.limit - Products per page (default: 10)
 * @param {number} options.skip - Products to skip (default: 0)
 * @param {string} options.searchQuery - Search term (optional)
 * @param {string} options.category - Category filter (optional)
 */
export const useProducts = ({
  limit = 10,
  skip = 0,
  searchQuery = '',
  category = '',
} = {}) => {
  // State variables
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);

  // Function to fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let response;

      // Decide which API to call based on filters
      if (searchQuery.trim()) {
        // User is searching
        response = await searchProducts(searchQuery, { limit, skip });
      } else if (category) {
        // User filtered by category
        response = await filterByCategory(category, { limit, skip });
      } else {
        // Default: get all products with pagination
        response = await getProducts({ limit, skip });
      }

      // Update state with the data
      setProducts(response.products || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to fetch products');
      setProducts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [limit, skip, searchQuery, category]);

  // Function to fetch categories (called once on mount)
  const fetchCategories = useCallback(async () => {
    try {
      const categoriesList = await getCategories();
      // Ensure categories is always an array
      const safeCategories = Array.isArray(categoriesList) ? categoriesList : [];
      setCategories(safeCategories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setCategories([]); // Set empty array on error
    }
  }, []);

  // Function to manually refetch products
  const refetch = useCallback(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Automatically fetch products when filters change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Fetch categories once when component mounts
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Return everything the component needs
  return {
    products,      // Array of products
    categories,    // Array of categories
    loading,       // true/false
    error,         // Error message or null
    refetch,       // Function to refresh data
    total,         // Total number of products
  };
};