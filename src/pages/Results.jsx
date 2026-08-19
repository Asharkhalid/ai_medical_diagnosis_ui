import { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, FileText, ArrowLeft, Loader2 } from 'lucide-react';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    // If someone visits /results without submitting the form
    if (!location.state || !location.state.symptoms) {
      navigate('/');
      return;
    }

    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchDiagnosis = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('You must be logged in to save and view diagnosis results. Please login and try again.');
        }

        const response = await fetch('http://localhost:8000/api/diagnose', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            input_text: location.state.symptoms,
            severity: location.state.severity,
            duration: location.state.duration
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to process diagnosis. Backend might not be running or initialized.');
        }

        const data = await response.json();
        setResults(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchDiagnosis();
  }, [location.state, navigate]);

  if (loading) {
    return (
      <div className="container flex-center" style={{ minHeight: '60vh', flexDirection: 'column' }}>
        <Loader2 size={48} className="spin" color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '1.5rem' }}>Analyzing Symptoms...</h2>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Our ML model is generating Explainable AI insights.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <div className="card glass" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <AlertTriangle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Connection Error</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>{error}</p>
          <Link to="/" className="btn btn-primary">Try Again</Link>
        </div>
      </div>
    );
  }

  const { predictions, extracted_symptoms } = results;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', marginBottom: '2rem', textDecoration: 'none' }}>
        <ArrowLeft size={18} /> Back to Home
      </Link>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card glass">
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle size={24} color="var(--color-secondary)" />
          Diagnosis Results
        </h3>
        
        {results.spell_corrections && Object.keys(results.spell_corrections).length > 0 && (
          <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(234, 179, 8, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(234, 179, 8, 0.2)' }}>
            <h4 style={{ fontSize: '1rem', color: '#eab308', marginBottom: '0.5rem' }}>Auto-Corrected Terms:</h4>
            <ul style={{ margin: 0, paddingLeft: '1.5rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              {Object.entries(results.spell_corrections).map(([original, corrected]) => (
                <li key={original}><em>"{original}"</em> was understood as <strong>{corrected.replace('_', ' ')}</strong></li>
              ))}
            </ul>
          </div>
        )}
        
        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
          <div style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Predicted Condition</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{predictions.disease}</div>
          <div style={{ marginTop: '0.5rem', fontSize: '1.1rem', fontWeight: 600 }}>Confidence Score: {predictions.confidence}%</div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--color-text-muted)' }}>Extracted Symptoms</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {extracted_symptoms && extracted_symptoms.length > 0 ? extracted_symptoms.map((sym, i) => (
              <span key={i} style={{ padding: '0.35rem 1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', fontSize: '0.9rem', border: '1px solid var(--color-border)', textTransform: 'capitalize' }}>
                {sym.replace('_', ' ')}
              </span>
            )) : <span style={{ color: 'var(--color-text-muted)' }}>No standard symptoms matched.</span>}
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Explainable AI (Influencing Factors)</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {predictions.influentialFactors && predictions.influentialFactors.length > 0 ? predictions.influentialFactors.map((factor, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                  <span style={{ textTransform: 'capitalize' }}>{factor.name.replace('_', ' ')}</span>
                  <span style={{ fontWeight: 600 }}>{factor.impact} Impact Score</span>
                </div>
                <div style={{ height: '8px', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${factor.impact}%`, background: 'var(--gradient-primary)' }}></div>
                </div>
              </div>
            )) : <span style={{ color: 'var(--color-text-muted)' }}>No features to explain for this model state.</span>}
          </div>
        </div>

        <button className="btn btn-secondary" style={{ width: '100%', padding: '1rem' }}>
          <FileText size={18} />
          Save & Download PDF Report
        </button>
      </motion.div>
    </div>
  );
};

export default Results;
