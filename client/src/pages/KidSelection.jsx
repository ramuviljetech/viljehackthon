import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrder, selectBundle, getFamily } from '../services/api';
import '../App.css';

// Component for product image with error handling
const ProductImage = ({ item }) => {
  const [imageError, setImageError] = useState(false);

  // Check for image in multiple possible locations
  const imageUrl = item.image || item.images?.[0] || '';
  
  if (imageUrl && !imageError) {
    return (
      <img 
        src={imageUrl} 
        alt={item.name || item.category || 'Product'}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
        onError={() => setImageError(true)}
        loading="lazy"
      />
    );
  }

  // Color-based fallback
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
      purple: '#AA96DA',
      white: '#FFFFFF'
    };
    return colors[colorName?.toLowerCase()] || '#E5E7EB';
  };

  const backgroundColor = item.colors?.[0] 
    ? getColorHex(item.colors[0]) 
    : '#E5E7EB';

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center',
      width: '100%',
      height: '100%',
      backgroundColor: backgroundColor,
      color: '#6B7280',
      fontSize: '1.5rem',
      padding: '0.5rem',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>
        {item.category === 'jacket' ? '🧥' :
         item.category === 'pants' ? '👖' :
         item.category === 'boots' ? '👢' :
         item.category === 'gloves' ? '🧤' :
         item.category === 'hat' ? '🧢' :
         item.category === 'baseLayer' ? '👕' :
         '📦'}
      </div>
      <div style={{ fontSize: '0.65rem', lineHeight: '1', fontWeight: '500' }}>
        {item.name || item.category || 'item'}
      </div>
      {item.size && (
        <div style={{ fontSize: '0.6rem', marginTop: '0.25rem', opacity: 0.7 }}>
          Size: {item.size}
        </div>
      )}
    </div>
  );
};

function KidSelection() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [family, setFamily] = useState(null);
  const [selectedBundle, setSelectedBundle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await getOrder(orderId);
        setOrder(response.data);
        
        // Fetch family data to check parent criteria
        if (response.data.familyId) {
          try {
            const familyId = typeof response.data.familyId === 'object' 
              ? response.data.familyId._id 
              : response.data.familyId;
            const familyResponse = await getFamily(familyId);
            setFamily(familyResponse.data);
          } catch (err) {
            console.error('Error fetching family:', err);
          }
        }
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  // Check if bundle matches parent criteria
  const checkBundleCriteria = (bundle) => {
    if (!family?.preferences) return { matches: true, reasons: [] };
    
    const matchesBudget = !family.preferences.budget || bundle.totalPrice <= family.preferences.budget;
    const matchesColors = !family.preferences.colorPreferences?.length || 
      bundle.colors?.some(color =>
        family.preferences.colorPreferences.some(pref =>
          color.toLowerCase().includes(pref.toLowerCase()) ||
          pref.toLowerCase().includes(color.toLowerCase())
        )
      );
    const matchesSustainability = !family.preferences.materialPreferences?.includes('sustainable') ||
      bundle.attributes?.sustainability === 'high';
    
    const matches = matchesBudget && matchesColors && matchesSustainability;
    const reasons = [];
    if (!matchesBudget) reasons.push('Budget');
    if (!matchesColors) reasons.push('Color preferences');
    if (!matchesSustainability) reasons.push('Sustainability');
    
    return { matches, reasons };
  };

  const handleSelectBundle = async (bundleId) => {
    setSelectedBundle(bundleId);
    
    try {
      const response = await selectBundle(orderId, bundleId);
      alert('Great choice! Your selection has been saved! 🎉\n\nYour parent will review and approve the order.');
      
      // Optionally redirect to parent approval page (if parent is viewing)
      // Or just go to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Error selecting bundle:', error);
      alert('Error saving selection. Please try again.');
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!order || !order.brandProposals || order.brandProposals.length === 0) {
    return (
      <div className="container">
        <div className="card">
          <h2>No bundles available yet</h2>
          <p>Please check back later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Choose Your Favorite Outfit! 🎨</h1>
        <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
          Pick the winter gear bundle you like the most!
        </p>

        <div className="grid grid-3">
          {order.brandProposals.map((bundle, idx) => {
            const criteriaCheck = checkBundleCriteria(bundle);
            return (
            <div
              key={bundle.bundleId}
              className={`bundle-card ${selectedBundle === bundle.bundleId ? 'selected' : ''}`}
              onClick={() => handleSelectBundle(bundle.bundleId)}
              style={{ 
                cursor: 'pointer',
                border: criteriaCheck.matches ? '2px solid #10B981' : '1px solid #E5E7EB',
                position: 'relative'
              }}
            >
              {criteriaCheck.matches && (
                <div style={{
                  position: 'absolute',
                  top: '0.5rem',
                  right: '0.5rem',
                  backgroundColor: '#10B981',
                  color: 'white',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  zIndex: 10
                }}>
                  ✓ Parent Approved
                </div>
              )}
              {/* Bundle Image Gallery */}
              {bundle.items && bundle.items.length > 0 && (
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  marginBottom: '1rem',
                  overflowX: 'auto',
                  padding: '0.5rem 0',
                  minHeight: '100px'
                }}>
                  {bundle.items.slice(0, 4).map((item, itemIdx) => (
                    <div key={itemIdx} style={{ 
                      minWidth: '100px', 
                      height: '100px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      backgroundColor: '#F3F4F6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      border: '1px solid #E5E7EB'
                    }}>
                      <ProductImage item={item} />
                    </div>
                  ))}
                  {bundle.items.length > 4 && (
                    <div style={{
                      minWidth: '100px',
                      height: '100px',
                      borderRadius: '8px',
                      backgroundColor: '#E5E7EB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#6B7280',
                      fontSize: '0.875rem',
                      fontWeight: 'bold',
                      flexShrink: 0
                    }}>
                      +{bundle.items.length - 4}
                    </div>
                  )}
                </div>
              )}

              <h3>{bundle.name || `Bundle ${idx + 1}`}</h3>
              <div style={{ marginTop: '1rem' }}>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1F2937', margin: '0.5rem 0' }}>
                  {bundle.totalPrice ? `${bundle.totalPrice} SEK` : 'Price TBD'}
                </p>
                <p style={{ color: '#6B7280', marginTop: '0.5rem' }}>
                  <strong>Items:</strong> {bundle.items?.length || 0} pieces
                </p>
                {bundle.brandName && (
                  <p style={{ color: '#6B7280', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                    <strong>Brand:</strong> {bundle.brandName}
                  </p>
                )}
                {bundle.attributes && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#6B7280' }}>
                    <p>Warmth: {'⭐'.repeat(Math.min(bundle.attributes.totalWarmth || 0, 5))}</p>
                    <p>Waterproof: {'💧'.repeat(Math.min(bundle.attributes.totalWaterproof || 0, 5))}</p>
                    {bundle.attributes.sustainability === 'high' && (
                      <p style={{ color: '#10B981', marginTop: '0.25rem' }}>🌱 Sustainable</p>
                    )}
                  </div>
                )}
                {bundle.loyaltyRewards && bundle.loyaltyRewards.points > 0 && (
                  <div style={{ 
                    marginTop: '0.5rem', 
                    padding: '0.5rem', 
                    background: '#FEF3C7', 
                    borderRadius: '4px',
                    fontSize: '0.85rem'
                  }}>
                    <p style={{ margin: 0, fontWeight: '500' }}>
                      🎁 {bundle.loyaltyRewards.points} loyalty points
                    </p>
                    {bundle.loyaltyRewards.perks?.length > 0 && (
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem' }}>
                        {bundle.loyaltyRewards.perks.join(', ')}
                      </p>
                    )}
                  </div>
                )}
              </div>
              {bundle.items && bundle.items.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <p style={{ fontSize: '0.9rem', color: '#6B7280' }}>
                    Includes: {bundle.items.map(i => i.category || 'item').join(', ')}
                  </p>
                </div>
              )}
              {!criteriaCheck.matches && criteriaCheck.reasons.length > 0 && (
                <div style={{ 
                  marginTop: '0.5rem', 
                  padding: '0.5rem', 
                  background: '#FEF2F2', 
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  color: '#DC2626'
                }}>
                  ⚠ Doesn't match: {criteriaCheck.reasons.join(', ')}
                </div>
              )}
            </div>
            );
          })}
        </div>

        {selectedBundle && (
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <p style={{ fontSize: '1.25rem', color: '#10B981' }}>
              ✓ Selection saved! Parent will review your choice.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default KidSelection;
