import { Link } from 'react-router-dom';
import '../App.css';

function Home() {
  return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#1F2937' }}>
          Proxify Family Agent
        </h1>
        <p style={{ fontSize: '1.25rem', color: '#6B7280', marginBottom: '3rem' }}>
          Your AI-powered assistant for managing recurring family purchases
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/setup" className="btn btn-primary">
            Get Started
          </Link>
          <Link to="/dashboard" className="btn btn-secondary">
            Dashboard
          </Link>
        </div>
      </div>

      <div className="grid grid-3">
        <div className="card">
          <h2>🎯 Parent Setup</h2>
          <p>Configure your preferences, budget, and subscription rules for your family's recurring purchases.</p>
        </div>
        <div className="card">
          <h2>👶 Child Onboarding</h2>
          <p>Let your kids train their style preferences through a fun, kid-friendly interface.</p>
        </div>
        <div className="card">
          <h2>🔄 Smart Subscriptions</h2>
          <p>Automated planning, size prediction, and brand collaboration for seamless purchases.</p>
        </div>
      </div>
    </div>
  );
}

export default Home;

