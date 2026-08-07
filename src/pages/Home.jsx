import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ActivitySquare, AlertCircle } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [symptoms, setSymptoms] = useState('');
  const [severity, setSeverity] = useState('2');
  const [duration, setDuration] = useState('2');
  const [error, setError] = useState('');

  const handleDiagnose = (e) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setError('Please enter your symptoms before continuing.');
      return;
    }
    setError('');
    
    // Redirect to results page and pass the input state
    navigate('/results', { 
      state: { 
        symptoms, 
        severity: parseInt(severity), 
        duration: parseInt(duration) 
      } 
    });
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '4rem 2rem' }}>
      <section style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ fontSize: '3.5rem', fontWeight: 700, marginBottom: '1.5rem', lineHeight: 1.1 }}
        >
          Intelligent Healthcare, <br/>
          <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Powered by Explainable AI.
          </span>
        </motion.h1>
      </section>

      <section style={{ maxWidth: '700px', margin: '0 auto' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="card glass"
        >
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
            <ActivitySquare size={24} color="var(--color-primary)" />
            Instant Symptom Checker
          </h3>
          
          <form onSubmit={handleDiagnose}>
            <div className="input-group">
              <label className="input-label" style={{ fontSize: '1.1rem' }}>What are you experiencing?</label>
              <textarea 
                className="input-field" 
                rows="4" 
                placeholder="Type your symptoms here (e.g., fever, headache, body pain)"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
              />
              {error && (
                <div style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <AlertCircle size={16} /> {error}
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Severity</label>
                <select className="input-field" value={severity} onChange={(e) => setSeverity(e.target.value)}>
                  <option value="1">Low</option>
                  <option value="2">Medium</option>
                  <option value="3">High</option>
                </select>
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Duration</label>
                <select className="input-field" value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option value="1">Hours (Short)</option>
                  <option value="2">Days (Medium)</option>
                  <option value="3">Weeks (Long)</option>
                </select>
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem', fontSize: '1.125rem' }}>
              Diagnose Me
            </button>
          </form>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
