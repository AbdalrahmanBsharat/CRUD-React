import { useState, useEffect } from 'react';
import { createProduct, updateProduct } from '../../services/api';
import './ProductForm.css'; // We'll create this for styling

/**
 * ProductForm Component
 * Handles both creating and editing products
 * 
 * @param {Object} props
 * @param {Object|null} props.product - Product to edit (null for create mode)
 * @param {Array} props.categories - List of available categories
 * @param {Function} props.onClose - Function to close the form
 * @param {Function} props.onSuccess - Function called after successful submit
 */
const ProductForm = ({ product, categories, onClose, onSuccess }) => {
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
  });

  // Validation errors
  const [errors, setErrors] = useState({});

  // Loading state for form submission
  const [submitting, setSubmitting] = useState(false);

  // Check if we're in edit mode (product exists) or create mode
  const isEditMode = !!product;

  // When product changes (edit mode), populate the form
  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        category: product.category || '',
      });
    } else {
      // Reset form for create mode
      setFormData({
        title: '',
        description: '',
        price: '',
        category: '',
      });
    }
    // Clear errors when form opens/closes
    setErrors({});
  }, [product]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    // Description validation
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    // Price validation
    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Price must be a positive number';
    }

    // Category validation
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0; // Returns true if no errors
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page refresh

    // Validate before submitting
    if (!validateForm()) {
      return; // Stop if validation fails
    }

    setSubmitting(true);

    try {
      // Prepare data for API
      const productData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: formData.category,
      };

      if (isEditMode) {
        // Update existing product
        await updateProduct(product.id, productData);
      } else {
        // Create new product
        await createProduct(productData);
      }

      // Success! Call the onSuccess callback
      onSuccess();
    } catch (error) {
      // Error is already handled by API interceptor (toast notification)
      console.error('Form submission error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="form-header">
          <h2>{isEditMode ? 'Edit Product' : 'Create New Product'}</h2>
          <button className="btn-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          {/* Title Field */}
          <div className="form-group">
            <label htmlFor="title">
              Title <span className="required">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={errors.title ? 'input-error' : ''}
              placeholder="Enter product title"
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          {/* Description Field */}
          <div className="form-group">
            <label htmlFor="description">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className={errors.description ? 'input-error' : ''}
              placeholder="Enter product description"
              rows="4"
            />
            {errors.description && (
              <span className="error-message">{errors.description}</span>
            )}
          </div>

          {/* Price Field */}
          <div className="form-group">
            <label htmlFor="price">
              Price <span className="required">*</span>
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className={errors.price ? 'input-error' : ''}
              placeholder="0.00"
              step="0.01"
              min="0"
            />
            {errors.price && <span className="error-message">{errors.price}</span>}
          </div>

          {/* Category Field */}
          <div className="form-group">
            <label htmlFor="category">
              Category <span className="required">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={errors.category ? 'input-error' : ''}
            >
              <option value="">Select a category</option>
              {Array.isArray(categories) && categories.map((category) => {
                // Handle both object format (from API) and string format (for compatibility)
                const categorySlug = typeof category === 'string' ? category : (category?.slug || '');
                const categoryName = typeof category === 'string' ? category : (category?.name || categorySlug);
                return (
                  <option key={categorySlug} value={categorySlug}>
                    {categoryName}
                  </option>
                );
              })}
            </select>
            {errors.category && (
              <span className="error-message">{errors.category}</span>
            )}
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn-cancel"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : isEditMode
                ? 'Update Product'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;