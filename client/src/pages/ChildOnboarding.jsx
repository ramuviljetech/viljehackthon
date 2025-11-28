import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSwipeable } from 'react-swipeable';
import { getChild, updateChildPreferences, getProductsByParentCriteria, getFamily } from '../services/api';
import '../App.css';

// Component for displaying product images with error handling
const ProductImage = ({ product }) => {
  const [imageError, setImageError] = useState(false);

  if (product.images && product.images.length > 0 && !imageError) {
    return (
      <img 
        src={product.images[0]} 
        alt={product.name || product.category}
        className="swipe-item-image"
        onError={() => setImageError(true)}
        loading="lazy"
      />
    );
  }

  return (
    <div 
      className="swipe-item-fallback" 
      style={{ 
        backgroundColor: product.colors && product.colors.length > 0 
          ? getColorHex(product.colors[0]) 
          : '#E5E7EB' 
      }}
    >
      <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>👕</div>
      <div style={{ fontSize: '0.75rem', lineHeight: '1', textAlign: 'center', padding: '0 0.5rem' }}>
        {product.name || product.category}
      </div>
    </div>
  );
};

// Helper function to get color hex
const getColorHex = (colorName) => {
  const colors = {
    red: '#FF6B6B',
    blue: '#4ECDC4',
    yellow: '#FFE66D',
    pink: '#FF6B9D',
    green: '#95E1D3',
    navy: '#4A90E2',
    black: '#2C3E50',
    gray: '#95A5A6',
    orange: '#FFA07A',
    purple: '#AA96DA'
  };
  return colors[colorName?.toLowerCase()] || '#E5E7EB';
};

function ChildOnboarding() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [family, setFamily] = useState(null);
  const [products, setProducts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedProducts, setLikedProducts] = useState([]);
  const [dislikedProducts, setDislikedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch child data
        const childResponse = await getChild(childId);
        const childData = childResponse.data;
        setChild(childData);
        
        // Get family ID from child or localStorage
        const familyId = childData.familyId?._id || childData.familyId;
        const savedFamilyId = localStorage.getItem('familyId');
        const savedParentId = localStorage.getItem('parentId');
        const idToUse = familyId || savedFamilyId || savedParentId;
        
        if (!idToUse) {
          setError('Family information not found. Please set up your family profile first.');
          setLoading(false);
          return;
        }
        
        // Fetch family to get parent criteria
        try {
          const familyResponse = await getFamily(idToUse);
          setFamily(familyResponse.data);
        } catch (err) {
          console.error('Error fetching family:', err);
        }
        
        // Fetch products based on parent criteria
        const productsResponse = await getProductsByParentCriteria(
          savedFamilyId || familyId,
          savedParentId
        );
        
        if (productsResponse.data && productsResponse.data.length > 0) {
          // Shuffle products for variety
          const shuffled = [...productsResponse.data].sort(() => Math.random() - 0.5);
          setProducts(shuffled.slice(0, 15)); // Show 15 products max
        } else if (productsResponse.data?.needsSeeding) {
          setError('No products found in database. Please seed products first by calling the /api/brands/seed endpoint.');
        } else {
          // Try to fetch any products as fallback
          try {
            const fallbackResponse = await getProducts({});
            if (fallbackResponse.data && fallbackResponse.data.length > 0) {
              const shuffled = [...fallbackResponse.data].sort(() => Math.random() - 0.5);
              setProducts(shuffled.slice(0, 15));
            } else {
              setError('No products found in database. Please seed products first.');
            }
          } catch (fallbackError) {
            setError('No products found matching your parent\'s criteria. Please ask your parent to update their preferences or seed products in the database.');
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(`Error loading products: ${error.response?.data?.error || error.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (childId) {
      fetchData();
    }
  }, [childId]);

  const handlers = useSwipeable({
    onSwipedLeft: () => handleDislike(),
    onSwipedRight: () => handleLike(),
    trackMouse: true
  });

  const handleLike = () => {
    if (currentIndex < products.length) {
      const currentProduct = products[currentIndex];
      setLikedProducts(prev => [...prev, currentProduct._id || currentProduct.id]);
      nextProduct();
    }
  };

  const handleDislike = () => {
    if (currentIndex < products.length) {
      const currentProduct = products[currentIndex];
      setDislikedProducts(prev => [...prev, currentProduct._id || currentProduct.id]);
      nextProduct();
    }
  };

  const nextProduct = () => {
    if (currentIndex < products.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      // Extract preferences from liked products
      const colorPreferences = [];
      const likedProductIds = [];
      const brandPreferences = [];
      
      likedProducts.forEach(productId => {
        const product = products.find(p => (p._id || p.id) === productId);
        if (product) {
          likedProductIds.push(productId);
          
          // Collect colors from liked products
          if (product.colors && Array.isArray(product.colors)) {
            colorPreferences.push(...product.colors.map(c => c.toLowerCase()));
          }
          
          // Collect brand preferences
          if (product.brandId) {
            brandPreferences.push(product.brandId);
          }
        }
      });

      await updateChildPreferences(childId, {
        likedProducts: likedProductIds,
        dislikedProducts: dislikedProducts,
        colorPreferences: [...new Set(colorPreferences)],
        brandPreferences: [...new Set(brandPreferences)]
      });

      alert('Great! Your preferences have been saved! 🎉\n\nYour parent will use these preferences when selecting products for you.');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving preferences:', error);
      alert('Error saving preferences. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !child) {
    return <div className="container">Loading products...</div>;
  }

  if (error) {
    const needsSeeding = error.includes('seed') || error.includes('database');
    return (
      <div className="container">
        <div className="card">
          <h2>Oops! 😔</h2>
          <p style={{ color: '#6B7280', marginBottom: '1rem' }}>{error}</p>
          {needsSeeding && (
            <div style={{ 
              marginBottom: '1rem', 
              padding: '1rem', 
              background: '#FEF3C7', 
              borderRadius: '8px',
              fontSize: '0.875rem'
            }}>
              <p style={{ margin: 0, fontWeight: '500' }}>
                💡 To fix this, seed products in the database:
              </p>
              <p style={{ margin: '0.5rem 0 0 0', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                POST http://localhost:3000/api/brands/seed
              </p>
            </div>
          )}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
              Go to Dashboard
            </button>
            {needsSeeding && (
              <button 
                onClick={async () => {
                  try {
                    setLoading(true);
                    setError(null);
                    // Try to seed products
                    const response = await fetch('http://localhost:3000/api/brands/seed', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' }
                    });
                    if (response.ok) {
                      alert('Products seeded successfully! Refreshing...');
                      window.location.reload();
                    } else {
                      alert('Error seeding products. Please check the server.');
                    }
                  } catch (err) {
                    alert('Error: ' + err.message);
                  } finally {
                    setLoading(false);
                  }
                }}
                className="btn btn-secondary"
              >
                Try to Seed Products
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="container">
        <div className="card">
          <h2>No Products Available</h2>
          <p style={{ color: '#6B7280' }}>
            No products found matching your parent's criteria. Please ask your parent to update their preferences.
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentProduct = products[currentIndex];
  const progress = ((currentIndex + 1) / products.length) * 100;

  return (
    <div className="container">
      <div className="card">
        <h1>Hi {child?.name || 'there'}! 👋</h1>
        <p style={{ color: '#6B7280', marginBottom: '1rem' }}>
          Swipe right if you like this product, left if you don't!
        </p>
        {family && family.preferences && (
          <div style={{ 
            marginBottom: '1.5rem', 
            padding: '0.75rem', 
            background: '#EFF6FF', 
            borderRadius: '8px',
            fontSize: '0.875rem',
            color: '#1E40AF'
          }}>
            <p style={{ margin: 0, fontWeight: '500' }}>
              📋 Showing products based on your parent's preferences:
            </p>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem' }}>
              Budget: {family.preferences.budget} SEK • 
              {family.preferences.colorPreferences?.length > 0 && (
                <> Colors: {family.preferences.colorPreferences.join(', ')} •</>
              )}
              {family.preferences.materialPreferences?.includes('sustainable') && (
                <> Sustainable materials</>
              )}
            </p>
          </div>
        )}

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ 
            width: '100%', 
            height: '8px', 
            backgroundColor: '#E5E7EB', 
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              backgroundColor: '#4F46E5',
              transition: 'width 0.3s'
            }} />
          </div>
          <p style={{ textAlign: 'center', marginTop: '0.5rem', color: '#6B7280' }}>
            {currentIndex + 1} of {products.length}
          </p>
        </div>

        {currentProduct && (
          <div {...handlers} className="swipe-container">
            <div className="swipe-item">
              <ProductImage product={currentProduct} />
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
                padding: '1rem',
                color: 'white'
              }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
                  {currentProduct.name}
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', opacity: 0.9 }}>
                  {currentProduct.brandName} • {currentProduct.price} SEK
                </p>
                {currentProduct.colors && currentProduct.colors.length > 0 && (
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', opacity: 0.8 }}>
                    Colors: {currentProduct.colors.join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="swipe-actions">
          <button
            onClick={handleDislike}
            className="swipe-btn dislike"
            disabled={currentIndex >= products.length}
          >
            ✕
          </button>
          <button
            onClick={handleLike}
            className="swipe-btn like"
            disabled={currentIndex >= products.length}
          >
            ♥
          </button>
        </div>

        {currentIndex >= products.length && (
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <p style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
              All done! 🎉
            </p>
            <p style={{ color: '#6B7280', marginBottom: '1rem', fontSize: '0.9rem' }}>
              You liked {likedProducts.length} out of {products.length} products!
            </p>
            <button onClick={handleComplete} className="btn btn-primary">
              Save Preferences
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChildOnboarding;

