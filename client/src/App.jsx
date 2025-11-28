import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import ParentSetup from './pages/ParentSetup';
import ChildOnboarding from './pages/ChildOnboarding';
import SubscriptionManagement from './pages/SubscriptionManagement';
import KidSelection from './pages/KidSelection';
import ParentApproval from './pages/ParentApproval';
import OrdersHistory from './pages/OrdersHistory';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/setup" element={<ParentSetup />} />
          <Route path="/child-onboarding/:childId" element={<ChildOnboarding />} />
          <Route path="/subscriptions" element={<SubscriptionManagement />} />
          <Route path="/select/:orderId" element={<KidSelection />} />
          <Route path="/approve/:orderId" element={<ParentApproval />} />
          <Route path="/orders" element={<OrdersHistory />} />
          <Route path="/orders/:orderId" element={<ParentApproval />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

