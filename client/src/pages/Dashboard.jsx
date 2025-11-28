import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getFamily, triggerSubscription, getOrdersBySubscription, getPendingOrders, getOrdersByFamily } from '../services/api';
import '../App.css';

// Subscription Card Component
function SubscriptionCard({ sub, triggering, onTrigger, onRefresh }) {
  const navigate = useNavigate();
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      if (sub.status === 'proposal_sent') {
        try {
          const response = await getOrdersBySubscription(sub._id);
          if (response.data && response.data.length > 0) {
            // Get the most recent pending order
            const pendingOrder = response.data.find(o => o.status === 'pending');
            if (pendingOrder) {
              setOrderId(pendingOrder._id);
            }
          }
        } catch (error) {
          console.error('Error fetching orders:', error);
        }
      }
    };
    fetchOrder();
  }, [sub._id, sub.status]);

  const handleTrigger = async () => {
    if (!confirm('Trigger this subscription? This will generate proposals and create an order.')) {
      return;
    }
    await onTrigger(sub._id);
  };

  return (
    <div style={{ marginBottom: '1rem', padding: '1rem', background: '#F9FAFB', borderRadius: '8px' }}>
      <p><strong>Type:</strong> {sub.type?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
      <p><strong>Target Date:</strong> {new Date(sub.targetDate).toLocaleDateString()}</p>
      <p><strong>Status:</strong> <span style={{
        color: sub.status === 'active' ? '#10B981' : 
               sub.status === 'proposal_sent' ? '#3B82F6' : 
               sub.status === 'order_placed' ? '#8B5CF6' : 
               sub.status === 'fulfilled' ? '#059669' :
               sub.status === 'cancelled' ? '#EF4444' : '#6B7280'
      }}>{sub.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span></p>
      {sub.childId && typeof sub.childId === 'object' && (
        <p><strong>Child:</strong> {sub.childId.name}</p>
      )}
      <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={handleTrigger}
              className="btn btn-primary"
              disabled={triggering === sub._id || sub.status === 'proposal_sent' || sub.status === 'order_placed'}
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
            >
              {triggering === sub._id ? 'Triggering...' : 
               sub.status === 'order_placed' ? 'Order Placed' :
               sub.status === 'proposal_sent' ? 'Proposal Sent' :
               'Trigger Subscription'}
            </button>
        {sub.status === 'proposal_sent' && orderId && (
          <>
            <Link
              to={`/approve/${orderId}`}
              className="btn btn-success"
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
            >
              Review & Approve
            </Link>
            <Link
              to={`/select/${orderId}`}
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
            >
              View Selection
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [family, setFamily] = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(null);
  const [showAllOrders, setShowAllOrders] = useState(false);

  const fetchFamilyData = async () => {
    const familyId = localStorage.getItem('familyId');
    const parentId = localStorage.getItem('parentId');
    const id = familyId || parentId;
    
    if (id) {
      try {
        const response = await getFamily(id);
        setFamily(response.data);
        
        // Fetch pending orders and all orders (real-time)
        const familyIdForOrders = response.data._id || response.data.parentId || id;
        if (familyIdForOrders) {
          try {
            const pendingOrdersResponse = await getPendingOrders(familyIdForOrders);
            setPendingOrders(pendingOrdersResponse.data || []);
            
            // Also fetch all orders for display
            const allOrdersResponse = await getOrdersByFamily(familyIdForOrders);
            setAllOrders(allOrdersResponse.data || []);
          } catch (error) {
            console.error('Error fetching orders:', error);
          }
        }
      } catch (error) {
        console.error('Error fetching family:', error);
        alert('Error loading family data. Please try refreshing the page.');
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFamilyData();
    
    // Auto-refresh every 30 seconds to show real-time orders
    const interval = setInterval(() => {
      fetchFamilyData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleTrigger = async (subscriptionId) => {
    setTriggering(subscriptionId);
    try {
      const response = await triggerSubscription(subscriptionId);
      const message = response.data.checkInMessage 
        ? `Subscription triggered!\n\n${response.data.checkInMessage}` 
        : 'Proposals generated successfully!';
      alert(message);
      
      // Refresh family data to show updated subscription status
      await fetchFamilyData();
      
      // If an order was created, navigate to kid selection
      if (response.data.orderId) {
        setTimeout(() => {
          navigate(`/select/${response.data.orderId}`);
        }, 1000);
      }
    } catch (error) {
      console.error('Error triggering subscription:', error);
      alert(`Error: ${error.response?.data?.error || error.message}`);
    } finally {
      setTriggering(null);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Family Dashboard</h1>
        <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
          Manage your subscriptions and orders
        </p>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <Link to="/setup" className="btn btn-primary">
            Setup Family
          </Link>
          <Link to="/subscriptions" className="btn btn-primary">
            Create Subscription
          </Link>
          <Link to="/orders" className="btn btn-primary">
            View All Orders
          </Link>
          <button 
            onClick={fetchFamilyData} 
            className="btn btn-secondary"
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {!family && !loading && (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: '#6B7280', marginBottom: '1rem' }}>
              No family data found. Please set up your family profile first.
            </p>
            <Link to="/setup" className="btn btn-primary">
              Go to Setup
            </Link>
          </div>
        )}

        {family && (
          <div>
            <h2>Family Information</h2>
            <p><strong>Parent:</strong> {family.parentName}</p>
            <p><strong>Email:</strong> {family.email}</p>
            <p><strong>Budget:</strong> {family.preferences?.budget} SEK per child</p>

            {family.children && family.children.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <h3>Children</h3>
                {family.children.map(child => (
                  <div key={child._id} style={{ marginBottom: '1rem', padding: '1rem', background: '#F9FAFB', borderRadius: '8px' }}>
                    <p><strong>{child.name}</strong> (Age: {child.age})</p>
                    <Link 
                      to={`/child-onboarding/${child._id}`}
                      className="btn btn-secondary"
                      style={{ marginTop: '0.5rem' }}
                    >
                      Update Preferences
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {family.subscriptions && family.subscriptions.length > 0 ? (
              <div style={{ marginTop: '2rem' }}>
                <h3>Active Subscriptions ({family.subscriptions.length})</h3>
                {family.subscriptions.map(sub => (
                  <SubscriptionCard
                    key={sub._id}
                    sub={sub}
                    triggering={triggering}
                    onTrigger={handleTrigger}
                    onRefresh={fetchFamilyData}
                  />
                ))}
              </div>
            ) : (
              <div style={{ marginTop: '2rem' }}>
                <h3>Active Subscriptions</h3>
                <p style={{ color: '#6B7280' }}>No subscriptions yet. Create one to get started!</p>
              </div>
            )}

            {/* All Orders Section */}
            {family && allOrders.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3>All Orders ({allOrders.length})</h3>
                  <button
                    onClick={() => setShowAllOrders(!showAllOrders)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                  >
                    {showAllOrders ? 'Hide' : 'Show All Orders'}
                  </button>
                </div>
                {showAllOrders && (
                  <div style={{ marginTop: '1rem' }}>
                    {allOrders.map(order => {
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
                      const statusColor = getStatusColor(order.status);
                      const selectedBundle = order.brandProposals?.find(
                        b => b.bundleId === order.selectedBundle
                      );

                      return (
                        <div 
                          key={order._id} 
                          style={{ 
                            marginBottom: '1rem', 
                            padding: '1rem', 
                            background: order.status === 'cancelled' ? '#FEE2E2' : 
                                       order.status === 'ordered' || order.status === 'approved' ? '#D1FAE5' : '#F9FAFB',
                            borderRadius: '8px',
                            border: `1px solid ${statusColor}`
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <p style={{ fontWeight: 'bold', margin: 0 }}>
                                  {order.childId?.name || 'Child'}'s Order
                                </p>
                                <span style={{
                                  fontSize: '0.75rem',
                                  color: statusColor,
                                  backgroundColor: statusColor + '20',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  fontWeight: 'bold'
                                }}>
                                  {order.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </span>
                              </div>
                              <p style={{ color: '#6B7280', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                                {order.subscriptionId?.type?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Subscription'} • 
                                Total: {order.totalPrice} SEK
                              </p>
                              {selectedBundle && (
                                <p style={{ color: '#6B7280', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                                  Bundle: {selectedBundle.name} by {selectedBundle.brandName}
                                </p>
                              )}
                              <p style={{ color: '#6B7280', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <Link
                              to={`/approve/${order._id}`}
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
            )}

            {/* Pending Orders Section */}
            {family && (
              <div style={{ marginTop: '2rem' }}>
                <h3>Pending Orders ({pendingOrders.length})</h3>
                {pendingOrders.length > 0 ? (
                  <div style={{ marginTop: '1rem' }}>
                    {pendingOrders.map(order => {
                      // Check if order matches parent criteria
                      const selectedBundle = order.brandProposals?.find(
                        b => b.bundleId === order.selectedBundle
                      );
                      const matchesBudget = !family.preferences?.budget || 
                        (order.totalPrice <= family.preferences.budget);
                      const matchesColors = !family.preferences?.colorPreferences?.length || 
                        !selectedBundle || 
                        selectedBundle.colors?.some(color =>
                          family.preferences.colorPreferences.some(pref =>
                            color.toLowerCase().includes(pref.toLowerCase()) ||
                            pref.toLowerCase().includes(color.toLowerCase())
                          )
                        );
                      const matchesSustainability = !family.preferences?.materialPreferences?.includes('sustainable') ||
                        selectedBundle?.attributes?.sustainability === 'high';
                      const matchesCriteria = matchesBudget && matchesColors && matchesSustainability;

                      return (
                        <div 
                          key={order._id} 
                          style={{ 
                            marginBottom: '1rem', 
                            padding: '1rem', 
                            background: matchesCriteria ? '#F0FDF4' : '#FEF3C7', 
                            borderRadius: '8px',
                            border: `1px solid ${matchesCriteria ? '#86EFAC' : '#FCD34D'}`
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <p style={{ fontWeight: 'bold', margin: 0 }}>
                                  {order.childId?.name || 'Child'}'s Order
                                </p>
                                {matchesCriteria && (
                                  <span style={{ 
                                    fontSize: '0.75rem', 
                                    color: '#059669', 
                                    backgroundColor: '#D1FAE5',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px'
                                  }}>
                                    ✓ Matches Criteria
                                  </span>
                                )}
                              </div>
                              <p style={{ color: matchesCriteria ? '#065F46' : '#92400E', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                                {order.subscriptionId?.type?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Subscription'} • 
                                Total: {order.totalPrice} SEK
                                {family.preferences?.budget && (
                                  <span style={{ 
                                    color: matchesBudget ? '#059669' : '#DC2626',
                                    fontWeight: 'bold',
                                    marginLeft: '0.5rem'
                                  }}>
                                    ({matchesBudget ? '✓' : '✗'} Budget: {family.preferences.budget} SEK)
                                  </span>
                                )}
                              </p>
                              {selectedBundle && (
                                <p style={{ color: matchesCriteria ? '#065F46' : '#92400E', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                                  Bundle: {selectedBundle.name} by {selectedBundle.brandName}
                                </p>
                              )}
                              <p style={{ color: matchesCriteria ? '#065F46' : '#92400E', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                                Created: {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <Link
                              to={`/approve/${order._id}`}
                              className="btn btn-success"
                              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                            >
                              Review & Approve
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ 
                    padding: '1rem', 
                    background: '#F3F4F6', 
                    borderRadius: '8px',
                    marginTop: '1rem'
                  }}>
                    <p style={{ color: '#6B7280', margin: 0 }}>
                      No pending orders. Orders will appear here after a child selects a bundle.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
