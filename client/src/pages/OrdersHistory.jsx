import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getOrdersByFamily, getFamily } from '../services/api';
import '../App.css';

// Component for product image
const ProductImage = ({ item }) => {
  const [imageError, setImageError] = useState(false);

  if (item.image && !imageError) {
    return (
      <img 
        src={item.image} 
        alt={item.name || item.category}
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

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      width: '100%',
      height: '100%',
      color: '#9CA3AF',
      fontSize: '1.5rem'
    }}>
      📦
    </div>
  );
};

function OrdersHistory() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, approved, ordered, cancelled
  const [family, setFamily] = useState(null);
  const [parentCriteria, setParentCriteria] = useState({
    maxBudget: null,
    colorPreferences: [],
    sustainability: false
  });

  const fetchOrders = async () => {
    const familyId = localStorage.getItem('familyId');
    const parentId = localStorage.getItem('parentId');
    const id = familyId || parentId;

    if (id) {
      try {
        const response = await getOrdersByFamily(id);
        const ordersData = response.data || [];
        setOrders(ordersData);
        
        // Fetch family data for parent criteria
        try {
          const familyResponse = await getFamily(id);
          const familyData = familyResponse.data;
          setFamily(familyData);
          if (familyData.preferences) {
            setParentCriteria({
              maxBudget: familyData.preferences.budget || null,
              colorPreferences: familyData.preferences.colorPreferences || [],
              sustainability: familyData.preferences.materialPreferences?.includes('sustainable') || false
            });
          }
        } catch (err) {
          console.error('Error fetching family:', err);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
        alert('Error loading orders. Please try again.');
      }
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchOrders();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      setRefreshing(true);
      fetchOrders();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'approved': return '#10B981';
      case 'ordered': return '#3B82F6';
      case 'shipped': return '#8B5CF6';
      case 'delivered': return '#059669';
      case 'cancelled': return '#EF4444';
      case 'returned': return '#6B7280';
      default: return '#6B7280';
    }
  };

  // Filter orders by status and parent criteria
  const filteredOrders = orders.filter(order => {
    // Status filter
    if (filter !== 'all' && order.status !== filter) {
      return false;
    }
    
    // Parent criteria filters
    if (parentCriteria.maxBudget && order.totalPrice > parentCriteria.maxBudget) {
      return false;
    }
    
    // Check if bundle matches color preferences (if specified)
    if (parentCriteria.colorPreferences.length > 0 && order.selectedBundle) {
      const selectedBundle = order.brandProposals?.find(
        b => b.bundleId === order.selectedBundle
      );
      if (selectedBundle && selectedBundle.colors) {
        const hasMatchingColor = selectedBundle.colors.some(color =>
          parentCriteria.colorPreferences.some(pref =>
            color.toLowerCase().includes(pref.toLowerCase()) ||
            pref.toLowerCase().includes(color.toLowerCase())
          )
        );
        if (!hasMatchingColor) {
          return false;
        }
      }
    }
    
    // Check sustainability preference
    if (parentCriteria.sustainability && order.selectedBundle) {
      const selectedBundle = order.brandProposals?.find(
        b => b.bundleId === order.selectedBundle
      );
      if (selectedBundle && selectedBundle.attributes?.sustainability !== 'high') {
        return false;
      }
    }
    
    return true;
  });

  if (loading) {
    return <div className="container">Loading orders...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h1>Order History {refreshing && <span style={{ fontSize: '0.875rem', color: '#6B7280' }}>(Refreshing...)</span>}</h1>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button 
              onClick={() => {
                setRefreshing(true);
                fetchOrders();
              }}
              className="btn btn-secondary"
              disabled={refreshing}
            >
              {refreshing ? 'Refreshing...' : '🔄 Refresh'}
            </button>
            <Link to="/dashboard" className="btn btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Parent Criteria Display */}
        {family && family.preferences && (
          <div style={{ 
            marginBottom: '2rem', 
            padding: '1rem', 
            background: '#EFF6FF', 
            borderRadius: '8px',
            border: '1px solid #BFDBFE'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Parent Criteria Applied:</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.875rem' }}>
              <span><strong>Budget:</strong> {family.preferences.budget} SEK</span>
              {family.preferences.colorPreferences?.length > 0 && (
                <span><strong>Colors:</strong> {family.preferences.colorPreferences.join(', ')}</span>
              )}
              {family.preferences.materialPreferences?.includes('sustainable') && (
                <span><strong>Sustainability:</strong> High Priority</span>
              )}
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '0.5rem', 
          marginBottom: '2rem',
          flexWrap: 'wrap'
        }}>
          {['all', 'pending', 'approved', 'ordered', 'shipped', 'delivered', 'cancelled', 'returned'].map(status => {
            const count = status === 'all' 
              ? orders.length 
              : orders.filter(o => o.status === status).length;
            
            return (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className="btn"
              style={{
                backgroundColor: filter === status ? '#4F46E5' : '#E5E7EB',
                color: filter === status ? 'white' : '#374151',
                fontSize: '0.875rem',
                padding: '0.5rem 1rem',
                textTransform: 'capitalize'
              }}
            >
              {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} ({count})
            </button>
            );
          })}
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div style={{ 
            padding: '3rem', 
            textAlign: 'center', 
            background: '#F9FAFB', 
            borderRadius: '8px' 
          }}>
            <p style={{ color: '#6B7280', fontSize: '1.1rem' }}>
              {filter === 'all' 
                ? 'No orders yet. Create a subscription and trigger it to generate orders.' 
                : `No ${filter} orders.`}
            </p>
          </div>
        ) : (
          <div>
            {filteredOrders.map(order => {
              const selectedBundle = order.brandProposals?.find(
                b => b.bundleId === order.selectedBundle
              );
              const child = order.childId;

              return (
                <div 
                  key={order._id} 
                  style={{ 
                    marginBottom: '2rem', 
                    padding: '1.5rem', 
                    background: '#F9FAFB', 
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB'
                  }}
                >
                  {/* Order Header */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    marginBottom: '1rem',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}>
                    <div>
                      <h3 style={{ margin: 0 }}>
                        Order #{order._id.toString().slice(-8).toUpperCase()}
                      </h3>
                      <p style={{ color: '#6B7280', margin: '0.5rem 0 0 0' }}>
                        {child?.name || 'Child'}'s {order.subscriptionId?.type?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Order'}
                      </p>
                      <p style={{ color: '#6B7280', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{
                        display: 'inline-block',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        backgroundColor: getStatusColor(order.status) + '20',
                        color: getStatusColor(order.status),
                        fontWeight: 'bold',
                        fontSize: '0.875rem'
                      }}>
                        {order.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                      <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0.5rem 0 0 0', color: '#1F2937' }}>
                        {order.totalPrice} SEK
                      </p>
                    </div>
                  </div>

                  {/* Selected Bundle Preview */}
                  {selectedBundle ? (
                    <div style={{ 
                      marginTop: '1rem', 
                      padding: '1rem', 
                      background: 'white', 
                      borderRadius: '8px' 
                    }}>
                      <h4 style={{ margin: '0 0 1rem 0' }}>
                        Selected: {selectedBundle.name || 'Bundle'} 
                        {selectedBundle.brandName && (
                          <span style={{ color: '#6B7280', fontSize: '0.9rem', fontWeight: 'normal' }}>
                            {' '}by {selectedBundle.brandName}
                          </span>
                        )}
                      </h4>
                      
                      {/* Product Images */}
                      {selectedBundle.items && selectedBundle.items.length > 0 && (
                        <div style={{ 
                          display: 'flex', 
                          gap: '0.5rem', 
                          overflowX: 'auto',
                          padding: '0.5rem 0'
                        }}>
                          {selectedBundle.items.map((item, idx) => (
                            <div key={idx} style={{ 
                              minWidth: '100px', 
                              height: '100px',
                              borderRadius: '8px',
                              overflow: 'hidden',
                              backgroundColor: '#F3F4F6',
                              border: '1px solid #E5E7EB',
                              flexShrink: 0
                            }}>
                              <ProductImage item={item} />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Items List */}
                      <div style={{ marginTop: '1rem' }}>
                        <p style={{ fontWeight: '500', marginBottom: '0.5rem' }}>Items:</p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
                          {selectedBundle.items?.map((item, idx) => (
                            <div key={idx} style={{ 
                              padding: '0.5rem', 
                              background: '#F9FAFB', 
                              borderRadius: '4px',
                              fontSize: '0.875rem'
                            }}>
                              {item.name || item.category} - Size {item.size}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ 
                      padding: '1rem', 
                      background: '#FEF3C7', 
                      borderRadius: '8px',
                      color: '#92400E'
                    }}>
                      No bundle selected yet
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div style={{ 
                    display: 'flex', 
                    gap: '0.5rem', 
                    marginTop: '1rem',
                    flexWrap: 'wrap'
                  }}>
                    {order.status === 'pending' && (
                      <Link
                        to={`/approve/${order._id}`}
                        className="btn btn-success"
                        style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                      >
                        Review & Approve
                      </Link>
                    )}
                    <Link
                      to={`/orders/${order._id}`}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrdersHistory;

