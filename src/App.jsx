import { useState } from 'react'
import { useProducts } from './hooks/useProducts'
import { useDebounce } from './hooks/useDebounce'
import { deleteProduct } from './services/api'
import './App.css'
import ProductForm from './components/ProductFrom/ProductForm'
function App() {
    const [searchInput, setSearchInput] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const [editingProduct, setEditingProduct] = useState(null)
    const [showForm, setShowForm] = useState(false)

    const PRODUCTS_PER_PAGE = 12
    const skip = (currentPage - 1) * PRODUCTS_PER_PAGE
    const debouncedSearch = useDebounce(searchInput, 300)

    const { products, categories, loading, error, total, refetch } = useProducts({
        limit: PRODUCTS_PER_PAGE,
        skip,
        searchQuery: debouncedSearch,
        category: selectedCategory,
    })
    const totalPages = Math.ceil(total / PRODUCTS_PER_PAGE);

    const handleSearch = (e) => {
        setSearchInput(e.target.value)
        setCurrentPage(1)
    }

    const handleCategoryChange = (e) => {
        setSelectedCategory(e.target.value)
        setCurrentPage(1)
    }

    const handlePageChange = (page) => {
        setCurrentPage(page)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    const handleCreate = () => {
      setEditingProduct(null)
      setShowForm(true)
  }
    const handleEdit = (product) => {
        setEditingProduct(product)
        setShowForm(true)
    }
    const handelFormClose = () => {
        setEditingProduct(null)
        setShowForm(false)
    }
    const handleFormSuccess = () => {
      refetch(); // Refresh the products list
      handelFormClose();
    };
    const handleDeleteProduct = async (id) => {
      if (window.confirm('Are you sure you want to delete this product?')) {
        try {
          await deleteProduct(id);
          refetch(); // Refresh the list
        } catch (error) {
          console.error('Failed to delete product:', error);
        }
      }
    };

    return (
      <div className="app">
        <header className="app-header">
          <h1>Products CRUD Application</h1>
        </header>
  
        <main className="app-main">
          {/* Search and Filter Section */}
          <div className="controls-section">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={handleSearch}
                className="search-input"
              />
            </div>
  
            <div className="filters">
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="category-filter"
              >
                <option value="">All Categories</option>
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
  
              <button onClick={handleCreate} className="btn-create">
                + Create Product
              </button>
            </div>
          </div>
  
          {/* Loading State */}
          {loading && (
            <div className="loading">
              <p>Loading products...</p>
            </div>
          )}
  
          {/* Error State */}
          {error && (
            <div className="error">
              <p>Error: {error}</p>
            </div>
          )}
  
          {/* Products List */}
          {!loading && !error && (
            <>
              <div className="products-grid">
                {products.length === 0 ? (
                  <p>No products found.</p>
                ) : (
                  products.map((product) => (
                    <div key={product.id} className="product-card">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="product-image"
                      />
                      <div className="product-info">
                        <h3>{product.title}</h3>
                        <p className="product-description">{product.description}</p>
                        <div className="product-details">
                          <span className="product-price">${product.price}</span>
                          <span className="product-category">{product.category}</span>
                          <span className="product-rating">⭐ {product.rating}</span>
                        </div>
                        <div className="product-actions">
                          <button
                            onClick={() => handleEdit(product)}
                            className="btn-edit"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="btn-delete"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
  
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-pagination"
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="btn-pagination"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
        {showForm && (
          <ProductForm
            product={editingProduct}
            categories={categories}
            onClose={handelFormClose}
            onSuccess={handleFormSuccess}
          />
        )}
      </div>
    );

    
}

export default App
