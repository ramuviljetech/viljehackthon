import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrder, approveOrder, getFamily } from '../services/api';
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

function ParentApproval() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedBundle, setSelectedBundle] = useState(null);
  const [family, setFamily] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await getOrder(orderId);
        const orderData = response.data;
        setOrder(orderData);
        
        // Fetch family data to check parent preferences
        if (orderData.familyId) {
          try {
            const familyId = typeof orderData.familyId === 'object' 
              ? orderData.familyId._id 
              : orderData.familyId;
            const familyResponse = await getFamily(familyId);
            setFamily(familyResponse.data);
          } catch (err) {
            console.error('Error fetching family:', err);
            // Try to get family from populated order
            if (orderData.familyId && typeof orderData.familyId === 'object' && orderData.familyId.preferences) {
              setFamily(orderData.familyId);
            }
          }
        }
        
        // Find the selected bundle from brandProposals
        if (orderData.selectedBundle && orderData.brandProposals) {
          const bundle = orderData.brandProposals.find(
            b => b.bundleId === orderData.selectedBundle
          );
          if (bundle) {
            console.log('Selected bundle found:', bundle);
            console.log('Bundle items:', bundle.items);
            setSelectedBundle(bundle);
          } else {
            console.error('Selected bundle not found in brandProposals', {
              selectedBundleId: orderData.selectedBundle,
              availableBundleIds: orderData.brandProposals.map(b => b.bundleId)
            });
          }
        } else {
          console.warn('Missing data for selected bundle:', {
            hasSelectedBundle: !!orderData.selectedBundle,
            hasBrandProposals: !!orderData.brandProposals,
            brandProposalsCount: orderData.brandProposals?.length || 0
          });
        }
      } catch (error) {
        console.error('Error fetching order:', error);
        alert('Error loading order. Please try again.');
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

  const handleApprove = async () => {
    if (!confirm('Approve this order? The items will be ordered and subscription status will be updated.')) {
      return;
    }

    setProcessing(true);
    try {
      const response = await approveOrder(orderId, true);
      // Update local order state to reflect new status
      setOrder(response.data);
      alert('Order approved successfully! ✅\n\nSubscription status has been updated to "Order Placed".');
      
      // Small delay to show the updated status before navigating
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (error) {
      console.error('Error approving order:', error);
      alert(`Error: ${error.response?.data?.error || error.message}`);
      setProcessing(false);
    }
  };

  const handleDeny = async () => {
    if (!confirm('Deny this order? The order will be cancelled and subscription will be reset to active so you can trigger it again.')) {
      return;
    }

    setProcessing(true);
    try {
      const response = await approveOrder(orderId, false);
      // Update local order state to reflect new status
      setOrder(response.data);
      alert('Order cancelled. ✅\n\nSubscription has been reset to "Active" and can be triggered again.');
      
      // Small delay to show the updated status before navigating
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (error) {
      console.error('Error denying order:', error);
      alert(`Error: ${error.response?.data?.error || error.message}`);
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="container">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="container">
        <div className="card">
          <h2>Order not found</h2>
          <p>The order you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const child = order.childId;
  const subscription = order.subscriptionId;

  return (
    <div className="container">
      <div className="card">
        <h1>Review Order 📋</h1>
        <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
          {child?.name ? `${child.name} has selected a bundle. Please review and approve.` : 'Please review the selected bundle and approve the order.'}
        </p>

        {/* Order Summary */}
        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#F9FAFB', borderRadius: '8px' }}>
          <h3>Order Summary</h3>
          <div style={{ marginTop: '1rem' }}>
            <p><strong>Child:</strong> {child?.name || 'N/A'} (Age: {child?.age || 'N/A'})</p>
            {subscription && (
              <p><strong>Subscription Type:</strong> {subscription.type?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
            )}
            <p><strong>Order Status:</strong> <span style={{
              color: order.status === 'pending' ? '#F59E0B' : 
                     order.status === 'approved' ? '#10B981' : 
                     order.status === 'ordered' ? '#3B82F6' : '#6B7280'
            }}>{order.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span></p>
            <p><strong>Created:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Selected Bundle */}
        {selectedBundle ? (
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>Selected Bundle: {selectedBundle.name || 'Bundle'}</h3>
              {family && (() => {
                const criteriaCheck = checkBundleCriteria(selectedBundle);
                return criteriaCheck.matches ? (
                  <div style={{
                    backgroundColor: '#10B981',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    fontWeight: 'bold'
                  }}>
                    ✓ Matches Your Preferences
                  </div>
                ) : (
                  <div style={{
                    backgroundColor: '#FEF2F2',
                    color: '#DC2626',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    fontWeight: 'bold'
                  }}>
                    ⚠ Doesn't Match: {criteriaCheck.reasons.join(', ')}
                  </div>
                );
              })()}
            </div>
            <div style={{ 
              padding: '1.5rem', 
              background: '#EEF2FF', 
              borderRadius: '8px',
              border: '2px solid #4F46E5'
            }}>
              {/* Bundle Images */}
              {selectedBundle.items && selectedBundle.items.length > 0 && (
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  marginBottom: '1rem',
                  overflowX: 'auto',
                  padding: '0.5rem 0'
                }}>
                  {selectedBundle.items.map((item, itemIdx) => (
                    <div key={itemIdx} style={{ 
                      minWidth: '120px', 
                      height: '120px',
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
                </div>
              )}

              <div style={{ marginTop: '1rem' }}>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1F2937' }}>
                  {selectedBundle.totalPrice ? `${selectedBundle.totalPrice} SEK` : 'Price TBD'}
                </p>
                <p style={{ color: '#6B7280', marginTop: '0.5rem' }}>
                  <strong>Brand:</strong> {selectedBundle.brandName || 'Mixed'}
                </p>
                <p style={{ color: '#6B7280' }}>
                  <strong>Items:</strong> {selectedBundle.items?.length || 0} pieces
                </p>
                {selectedBundle.loyaltyRewards && selectedBundle.loyaltyRewards.points > 0 && (
                  <div style={{ 
                    marginTop: '0.5rem', 
                    padding: '0.5rem', 
                    background: '#FEF3C7', 
                    borderRadius: '4px',
                    fontSize: '0.85rem'
                  }}>
                    <p style={{ margin: 0, fontWeight: '500' }}>
                      🎁 {selectedBundle.loyaltyRewards.points} loyalty points
                    </p>
                    {selectedBundle.loyaltyRewards.perks?.length > 0 && (
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem' }}>
                        {selectedBundle.loyaltyRewards.perks.join(', ')}
                      </p>
                    )}
                  </div>
                )}
                
                {selectedBundle.attributes && (
                  <div style={{ marginTop: '1rem', padding: '1rem', background: 'white', borderRadius: '8px' }}>
                    <p><strong>Warmth:</strong> {'⭐'.repeat(selectedBundle.attributes.totalWarmth || 0)}</p>
                    <p><strong>Waterproof:</strong> {'💧'.repeat(selectedBundle.attributes.totalWaterproof || 0)}</p>
                    {selectedBundle.attributes.sustainability && (
                      <p><strong>Sustainability:</strong> {selectedBundle.attributes.sustainability}</p>
                    )}
                  </div>
                )}

                {/* Item Details */}
                {selectedBundle.items && selectedBundle.items.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <h4>Items Included:</h4>
                    <div style={{ marginTop: '0.5rem' }}>
                      {selectedBundle.items.map((item, idx) => {
                        // Get product details - check if productId is populated
                        const product = item.productId && typeof item.productId === 'object' 
                          ? item.productId 
                          : null;
                        const itemName = item.name || product?.name || item.category || 'Unknown Item';
                        const itemPrice = item.price || product?.price || 0;
                        const itemBrand = item.brandName || product?.brandName || selectedBundle.brandName || 'Unknown Brand';
                        const itemColors = item.colors || product?.colors || [];
                        const itemImage = item.image || item.images?.[0] || product?.images?.[0] || '';
                        
                        return (
                          <div key={idx} style={{ 
                            padding: '1rem', 
                            marginBottom: '0.75rem', 
                            background: 'white', 
                            borderRadius: '8px',
                            border: '1px solid #E5E7EB'
                          }}>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                              {/* Item Image */}
                              <div style={{ 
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
                                <ProductImage item={{ ...item, image: itemImage, images: itemImage ? [itemImage] : [] }} />
                              </div>
                              
                              {/* Item Details */}
                              <div style={{ flex: 1 }}>
                                <p style={{ fontWeight: '600', margin: 0, fontSize: '1rem' }}>
                                  {itemName}
                                </p>
                                <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: '0.25rem 0' }}>
                                  <strong>Brand:</strong> {itemBrand}
                                </p>
                                <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: '0.25rem 0' }}>
                                  <strong>Category:</strong> {item.category || 'N/A'} • <strong>Size:</strong> {item.size || 'N/A'}
                                </p>
                                {itemColors.length > 0 && (
                                  <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: '0.25rem 0' }}>
                                    <strong>Colors:</strong> {itemColors.join(', ')}
                                  </p>
                                )}
                                {family?.preferences?.colorPreferences?.length > 0 && (
                                  <div style={{ marginTop: '0.5rem' }}>
                                    {itemColors.some(c => 
                                      family.preferences.colorPreferences.some(p => 
                                        c.toLowerCase().includes(p.toLowerCase()) ||
                                        p.toLowerCase().includes(c.toLowerCase())
                                      )
                                    ) ? (
                                      <span style={{ 
                                        fontSize: '0.75rem', 
                                        color: '#10B981', 
                                        fontWeight: '500',
                                        padding: '0.25rem 0.5rem',
                                        background: '#D1FAE5',
                                        borderRadius: '4px'
                                      }}>
                                        ✓ Matches color preference
                                      </span>
                                    ) : (
                                      <span style={{ 
                                        fontSize: '0.75rem', 
                                        color: '#DC2626', 
                                        fontWeight: '500',
                                        padding: '0.25rem 0.5rem',
                                        background: '#FEE2E2',
                                        borderRadius: '4px'
                                      }}>
                                        ⚠ Color doesn't match preference
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                              
                              {/* Price */}
                              <div style={{ textAlign: 'right', minWidth: '100px' }}>
                                <p style={{ fontWeight: 'bold', margin: 0, fontSize: '1.125rem', color: '#1F2937' }}>
                                  {itemPrice ? `${itemPrice} SEK` : 'Price TBD'}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#FEF3C7', borderRadius: '8px' }}>
            <p style={{ color: '#92400E' }}>
              ⚠️ No bundle selected yet. Waiting for child to make a selection.
            </p>
          </div>
        )}

        {/* All Available Bundles (for reference) */}
        {order.brandProposals && order.brandProposals.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <h3>All Available Bundles ({order.brandProposals.length})</h3>
            <div className="grid grid-3" style={{ marginTop: '1rem' }}>
              {order.brandProposals.map((bundle, idx) => (
                <div
                  key={bundle.bundleId}
                  style={{
                    padding: '1rem',
                    background: bundle.bundleId === order.selectedBundle ? '#EEF2FF' : 'white',
                    border: bundle.bundleId === order.selectedBundle ? '2px solid #4F46E5' : '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }}
                >
                  <p style={{ fontWeight: 'bold' }}>{bundle.name || `Bundle ${idx + 1}`}</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#4F46E5' }}>
                    {bundle.totalPrice ? `${bundle.totalPrice} SEK` : 'Price TBD'}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: '#6B7280' }}>
                    {bundle.items?.length || 0} items
                  </p>
                  {bundle.brandName && (
                    <p style={{ fontSize: '0.75rem', color: '#9CA3AF', marginTop: '0.25rem' }}>
                      {bundle.brandName}
                    </p>
                  )}
                  {bundle.bundleId === order.selectedBundle && (
                    <p style={{ color: '#10B981', fontWeight: 'bold', marginTop: '0.5rem' }}>
                      ✓ Selected by {child?.name || 'child'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {selectedBundle && order.status === 'pending' && (
          <div style={{ 
            display: 'flex', 
            gap: '1rem', 
            marginTop: '2rem',
            paddingTop: '2rem',
            borderTop: '2px solid #E5E7EB'
          }}>
            <button
              onClick={handleApprove}
              className="btn btn-success"
              disabled={processing}
              style={{ flex: 1, padding: '1rem', fontSize: '1.1rem' }}
            >
              {processing ? 'Processing...' : '✓ Approve Order'}
            </button>
            <button
              onClick={handleDeny}
              className="btn btn-secondary"
              disabled={processing}
              style={{ flex: 1, padding: '1rem', fontSize: '1.1rem' }}
            >
              {processing ? 'Processing...' : '✕ Deny Order'}
            </button>
          </div>
        )}

        {order.status !== 'pending' && (
          <div style={{ 
            marginTop: '2rem',
            padding: '1rem',
            background: order.status === 'approved' || order.status === 'ordered' ? '#D1FAE5' : '#FEE2E2',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <p style={{ 
              fontWeight: 'bold',
              color: order.status === 'approved' || order.status === 'ordered' ? '#065F46' : '#991B1B'
            }}>
              Order Status: {order.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </p>
          </div>
        )}

        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default ParentApproval;

