import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSubscription, createChild, getFamily } from '../services/api';
import '../App.css';

function SubscriptionManagement() {
  const navigate = useNavigate();
  const [familyId, setFamilyId] = useState('');
  const [parentId, setParentId] = useState('');
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState({
    type: 'winter_gear',
    targetDate: '',
    items: [
      { category: 'jacket', required: true },
      { category: 'pants', required: true },
      { category: 'boots', required: true },
      { category: 'gloves', required: true },
      { category: 'hat', required: true },
      { category: 'baseLayer', required: true }
    ],
    rules: {
      autoOrder: false,
      requiresApproval: true
    }
  });

  useEffect(() => {
    const fetchFamilyData = async () => {
      const savedFamilyId = localStorage.getItem('familyId');
      const savedParentId = localStorage.getItem('parentId');
      
      if (savedFamilyId || savedParentId) {
        const id = savedFamilyId || savedParentId;
        setFamilyId(id);
        setParentId(savedParentId || id);
        
        // Fetch family data to get existing children
        try {
          const response = await getFamily(id);
          const family = response.data;
          if (family.children && family.children.length > 0) {
            setChildren(family.children);
          }
        } catch (error) {
          console.error('Error fetching family:', error);
        }
      } else {
        alert('Please set up your family profile first!');
        navigate('/setup');
        return;
      }
      setLoading(false);
    };

    fetchFamilyData();
  }, [navigate]);

  const handleAddChild = async () => {
    const name = prompt('Child name:');
    if (!name) return;
    
    const age = prompt('Child age:');
    if (!age) return;
    
    try {
      const savedParentId = localStorage.getItem('parentId');
      const response = await createChild({
        parentId: savedParentId || parentId || familyId,
        name,
        age: Number(age),
        currentSizes: {},
        measurements: {}
      });
      setChildren(prev => [...prev, response.data]);
      alert(`Child ${name} added successfully!`);
    } catch (error) {
      console.error('Error adding child:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
      alert(`Error adding child: ${errorMessage}`);
    }
  };

  const handleCreateSubscription = async (childId) => {
    if (!subscriptionData.targetDate) {
      alert('Please select a target date');
      return;
    }

    try {
      const response = await createSubscription({
        parentId: parentId || familyId, // Use parentId for lookup
        childId,
        type: subscriptionData.type,
        targetDate: subscriptionData.targetDate,
        items: subscriptionData.items.filter(item => item.required),
        rules: subscriptionData.rules
      });

      console.log('Subscription created:', response.data);
      alert(`Subscription created successfully for ${subscriptionData.type.replace('_', ' ')}!`);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating subscription:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
      alert(`Error creating subscription: ${errorMessage}\n\nPlease check:\n1. Family is set up\n2. Child exists\n3. Target date is valid`);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Create Subscription</h1>
        <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
          Set up a recurring subscription for your child's needs
        </p>

        <div className="form-group">
          <label>Subscription Type</label>
          <select
            value={subscriptionData.type}
            onChange={(e) => setSubscriptionData(prev => ({ ...prev, type: e.target.value }))}
          >
            <option value="winter_gear">Winter Gear</option>
            <option value="back_to_school">Back to School</option>
            <option value="sports_kit">Sports Kit</option>
            <option value="work_wardrobe">Work Wardrobe</option>
            <option value="vacation">Vacation</option>
          </select>
        </div>

        <div className="form-group">
          <label>Target Date</label>
          <input
            type="date"
            value={subscriptionData.targetDate}
            onChange={(e) => setSubscriptionData(prev => ({ ...prev, targetDate: e.target.value }))}
            required
          />
        </div>

        <div className="form-group">
          <label>Items Included</label>
          {subscriptionData.items.map((item, idx) => (
            <div key={idx} style={{ marginBottom: '0.5rem' }}>
              <label style={{ fontWeight: 'normal' }}>
                <input
                  type="checkbox"
                  checked={item.required}
                  onChange={(e) => {
                    const newItems = [...subscriptionData.items];
                    newItems[idx].required = e.target.checked;
                    setSubscriptionData(prev => ({ ...prev, items: newItems }));
                  }}
                  style={{ marginRight: '0.5rem' }}
                />
                {item.category}
              </label>
            </div>
          ))}
        </div>

        <div className="form-group">
          <label>Rules</label>
          <div>
            <label style={{ fontWeight: 'normal' }}>
              <input
                type="checkbox"
                checked={subscriptionData.rules.autoOrder}
                onChange={(e) => setSubscriptionData(prev => ({
                  ...prev,
                  rules: { ...prev.rules, autoOrder: e.target.checked }
                }))}
                style={{ marginRight: '0.5rem' }}
              />
              Auto-order if within budget and child approves
            </label>
          </div>
        </div>

        <div style={{ marginTop: '2rem' }}>
          <h3>Select Child</h3>
          {children.length === 0 ? (
            <div>
              <p style={{ color: '#6B7280', marginBottom: '1rem' }}>
                No children found. Add a child first.
              </p>
              <button onClick={handleAddChild} className="btn btn-secondary">
                Add Child
              </button>
            </div>
          ) : (
            <div>
              <p style={{ color: '#6B7280', marginBottom: '1rem' }}>
                Select a child to create subscription for:
              </p>
              {children.map(child => (
                <div key={child._id} style={{ marginBottom: '1rem', padding: '1rem', background: '#F9FAFB', borderRadius: '8px' }}>
                  <p><strong>{child.name}</strong> (Age: {child.age})</p>
                  <button
                    onClick={() => handleCreateSubscription(child._id)}
                    className="btn btn-primary"
                    style={{ marginTop: '0.5rem' }}
                  >
                    Create Subscription for {child.name}
                  </button>
                </div>
              ))}
              <button onClick={handleAddChild} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                Add Another Child
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubscriptionManagement;

