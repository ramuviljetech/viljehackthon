import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createFamily, getClarifyingQuestions } from '../services/api';
import '../App.css';

function ParentSetup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    parentId: '',
    parentName: '',
    email: '',
    budget: '',
    colorPreferences: [],
    materialPreferences: [],
    qualityTolerance: 'balanced',
    location: '',
    weatherSeverity: '',
    activities: []
  });
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (name, value) => {
    setFormData(prev => {
      const current = prev[name] || [];
      const updated = current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value];
      return { ...prev, [name]: updated };
    });
  };

  const handleSubmitBasic = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await createFamily({
        parentId: formData.parentId || `parent-${Date.now()}`,
        parentName: formData.parentName,
        email: formData.email,
        preferences: {
          budget: Number(formData.budget),
          colorPreferences: formData.colorPreferences,
          materialPreferences: formData.materialPreferences,
          qualityTolerance: formData.qualityTolerance
        }
      });

      // Store family ID for later use
      const familyId = response.data.family._id || response.data.family.parentId;
      localStorage.setItem('familyId', familyId);
      localStorage.setItem('parentId', response.data.family.parentId);

      // Get clarifying questions
      const questionsResponse = await getClarifyingQuestions({
        preferences: response.data.family.preferences
      });

      setQuestions(questionsResponse.data.questions || []);
      setStep(2);
    } catch (error) {
      console.error('Error creating family:', error);
      alert('Error setting up family profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerQuestion = (question, answer) => {
    setAnswers(prev => ({ ...prev, [question]: answer }));
  };

  const handleCompleteSetup = async () => {
    setLoading(true);

    try {
      // Update family with answers
      const response = await createFamily({
        parentId: formData.parentId || `parent-${Date.now()}`,
        parentName: formData.parentName,
        email: formData.email,
        preferences: {
          ...formData,
          budget: Number(formData.budget),
          location: answers[questions[0]] || formData.location,
          weatherSeverity: answers[questions[1]] || formData.weatherSeverity,
          activities: answers[questions[2]] ? answers[questions[2]].split(',').map(a => a.trim()) : formData.activities
        }
      });

      // Store family ID for later use
      const familyId = response.data.family._id || response.data.family.parentId;
      localStorage.setItem('familyId', familyId);
      localStorage.setItem('parentId', response.data.family.parentId);

      navigate('/subscriptions');
    } catch (error) {
      console.error('Error completing setup:', error);
      alert('Error completing setup. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Parent Setup</h1>
        <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
          Let's set up your family profile and preferences
        </p>

        {step === 1 && (
          <form onSubmit={handleSubmitBasic}>
            <div className="form-group">
              <label>Parent Name</label>
              <input
                type="text"
                name="parentName"
                value={formData.parentName}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Budget per Child (SEK)</label>
              <input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleInputChange}
                required
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Color Preferences</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'orange', 'black', 'white'].map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleArrayChange('colorPreferences', color)}
                    className="btn"
                    style={{
                      backgroundColor: formData.colorPreferences.includes(color) ? '#4F46E5' : '#E5E7EB',
                      color: formData.colorPreferences.includes(color) ? 'white' : '#374151'
                    }}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Material Preferences</label>
              <div>
                <label style={{ fontWeight: 'normal' }}>
                  <input
                    type="checkbox"
                    checked={formData.materialPreferences.includes('sustainable')}
                    onChange={() => handleArrayChange('materialPreferences', 'sustainable')}
                    style={{ marginRight: '0.5rem' }}
                  />
                  Sustainable materials
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Price vs Quality</label>
              <select
                name="qualityTolerance"
                value={formData.qualityTolerance}
                onChange={handleInputChange}
              >
                <option value="price">Prioritize Price</option>
                <option value="balanced">Balanced</option>
                <option value="quality">Prioritize Quality</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Loading...' : 'Continue'}
            </button>
          </form>
        )}

        {step === 2 && (
          <div>
            <h2>A Few Quick Questions</h2>
            <p style={{ color: '#6B7280', marginBottom: '2rem' }}>
              Help us understand your needs better
            </p>

            {questions.map((question, idx) => (
              <div key={idx} className="form-group">
                <label>{question}</label>
                <input
                  type="text"
                  value={answers[question] || ''}
                  onChange={(e) => handleAnswerQuestion(question, e.target.value)}
                  placeholder="Your answer..."
                />
              </div>
            ))}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={() => setStep(1)}
                className="btn btn-secondary"
              >
                Back
              </button>
              <button
                onClick={handleCompleteSetup}
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Completing...' : 'Complete Setup'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ParentSetup;

