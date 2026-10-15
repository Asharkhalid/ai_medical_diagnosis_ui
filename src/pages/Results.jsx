import { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, FileText, ArrowLeft, Loader2, HelpCircle, ShieldAlert, Scale } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import { apiRequest, downloadFile, ApiError } from '../utils/api';
import { useToast } from '../context/ToastContext';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const fetchedRef = useRef(false);

  const handleDownloadReport = async () => {
    setDownloading(true);
    try {
      await downloadFile(`/api/diagnosis/${results.diagnosis_id}/report`, `diagnosis-report-${results.diagnosis_id}.pdf`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to download the report.');
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    // If someone visits /results without submitting the form
    if (!location.state || !location.state.symptoms) {
      navigate('/');
      return;
    }

    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const { symptoms, severity, duration } = location.state;

    const fetchDiagnosis = async () => {
      try {
        const data = await apiRequest('/api/diagnose', {
          method: 'POST',
          body: { input_text: symptoms, severity, duration },
        });

        setResults(data);
        // Clear the submitted symptoms from history state so a manual
        // refresh on this page doesn't silently resubmit the same request.
        navigate(location.pathname, { replace: true, state: null });
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchDiagnosis();
    // Runs once on mount only — location.state is intentionally excluded
    // since we clear it ourselves after a successful fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>We couldn't complete your diagnosis</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>{error}</p>
          <Link to="/" className="btn btn-primary">Try Again</Link>
        </div>
      </div>
    );
  }

  if (results?.insufficient_confidence) {
    return (
      <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <div className="card glass" style={{ maxWidth: '540px', margin: '0 auto' }}>
          <HelpCircle size={48} color="var(--color-primary)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>We need a bit more detail</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>{results.message}</p>
          {results.appliedRule && (
            <div style={{ display: 'flex', gap: '0.65rem', padding: '1rem 1.25rem', marginBottom: '1.5rem', textAlign: 'left', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)', borderRadius: 'var(--radius-md)' }}>
              <Scale size={20} color="var(--color-primary)" style={{ flex: 'none', marginTop: '0.1rem' }} />
              <span style={{ fontSize: '0.9rem' }}><strong>Expert rule applied:</strong> "{results.appliedRule.condition}" → {results.appliedRule.action} (priority {results.appliedRule.priority}).</span>
            </div>
          )}
          {results.extracted_symptoms && results.extracted_symptoms.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginBottom: '2rem' }}>
              {results.extracted_symptoms.map((sym, i) => (
                <span key={i} style={{ padding: '0.35rem 1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-full)', fontSize: '0.9rem', border: '1px solid var(--color-border)', textTransform: 'capitalize' }}>
                  {sym.replace('_', ' ')}
                </span>
              ))}
            </div>
          )}
          <Link to="/" className="btn btn-primary">Add More Detail</Link>
        </div>
      </div>
    );
  }

  if (!results?.predictions) {
    return (
      <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <div className="card glass" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <AlertTriangle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>We couldn't complete your diagnosis</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>We didn't get a usable result back. Please try again.</p>
          <Link to="/" className="btn btn-primary">Try Again</Link>
        </div>
      </div>
    );
  }

  const { predictions, extracted_symptoms, recommendation } = results;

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

        {predictions.rankedPredictions && predictions.rankedPredictions.length > 1 && (
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--color-text-muted)' }}>Other Possible Conditions</h4>
            <div style={{ width: '100%', height: 40 * predictions.rankedPredictions.length + 20 }}>
              <ResponsiveContainer>
                <BarChart data={predictions.rankedPredictions} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <XAxis type="number" domain={[0, 100]} unit="%" stroke="var(--color-text-muted)" />
                  <YAxis type="category" dataKey="disease" width={140} stroke="var(--color-text-muted)" />
                  <Tooltip formatter={(value) => `${value}%`} contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }} />
                  <Bar dataKey="confidence" radius={[0, 4, 4, 0]}>
                    {predictions.rankedPredictions.map((entry, i) => (
                      <Cell key={i} fill={i === 0 ? 'var(--color-secondary)' : 'var(--color-primary)'} fillOpacity={i === 0 ? 1 : 0.5} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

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
          {predictions.explanationText && (
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text)', marginBottom: '1.25rem', lineHeight: 1.6 }}>{predictions.explanationText}</p>
          )}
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

        {results.appliedRule && (
          <div style={{ display: 'flex', gap: '0.65rem', padding: '1rem 1.25rem', marginBottom: '2rem', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)', borderRadius: 'var(--radius-md)' }}>
            <Scale size={20} color="var(--color-primary)" style={{ flex: 'none', marginTop: '0.1rem' }} />
            <span style={{ fontSize: '0.95rem' }}><strong>Adjusted by expert rule:</strong> "{results.appliedRule.condition}" → {results.appliedRule.action} (priority {results.appliedRule.priority}).</span>
          </div>
        )}

        {recommendation && (
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Recommendations</h4>
            {recommendation.is_critical && (
              <div style={{ display: 'flex', gap: '0.65rem', padding: '1rem 1.25rem', marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 'var(--radius-md)' }}>
                <ShieldAlert size={20} color="#ef4444" style={{ flex: 'none', marginTop: '0.1rem' }} />
                <span style={{ fontSize: '0.95rem' }}><strong>This may be serious.</strong> Please consult a doctor promptly.</span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>Precautions</div>
                <div style={{ fontSize: '0.95rem' }}>{recommendation.precautions}</div>
              </div>
              <div style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>Basic Remedies</div>
                <div style={{ fontSize: '0.95rem' }}>{recommendation.remedies}</div>
              </div>
            </div>
          </div>
        )}

        <button className="btn btn-secondary" style={{ width: '100%', padding: '1rem' }} onClick={handleDownloadReport} disabled={downloading}>
          <FileText size={18} />
          {downloading ? 'Preparing PDF...' : 'Save & Download PDF Report'}
        </button>
      </motion.div>
    </div>
  );
};

export default Results;
