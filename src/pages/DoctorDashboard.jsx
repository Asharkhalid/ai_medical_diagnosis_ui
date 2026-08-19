import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Plus, Edit2, ShieldAlert, Trash2 } from 'lucide-react';

const DoctorDashboard = () => {
  const [activeTab, setActiveTab] = useState('validations');
  const [pendingDiagnoses, setPendingDiagnoses] = useState([]);
  const [expertRules, setExpertRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [ruleForm, setRuleForm] = useState({ condition: '', target: '', action: 'Increase Priority', priority: 1 });
  const [feedbackDiagnosisId, setFeedbackDiagnosisId] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');

  const fetchValidations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/doctor/validations', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
        cache: 'no-store'
      });
      if (response.ok) {
        const data = await response.json();
        setPendingDiagnoses(data);
      } else {
        throw new Error('Failed to fetch validations');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRules = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/doctor/rules', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setExpertRules(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'validations') {
      fetchValidations();
    } else if (activeTab === 'rules') {
      fetchRules();
    }
  }, [activeTab]);

  const handleUpdateStatus = async (diagnosisId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/doctor/validations/${diagnosisId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        fetchValidations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!feedbackText) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/doctor/validations/${feedbackDiagnosisId}/feedback`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ comments: feedbackText })
      });
      if (response.ok) {
        setFeedbackDiagnosisId(null);
        setFeedbackText('');
        fetchValidations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveRule = async () => {
    if (!ruleForm.condition || !ruleForm.target) return;
    try {
      const token = localStorage.getItem('token');
      const url = editingRuleId 
        ? `http://localhost:8000/api/doctor/rules/${editingRuleId}`
        : 'http://localhost:8000/api/doctor/rules';
      const method = editingRuleId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(ruleForm)
      });
      
      if (response.ok) {
        setIsAddingRule(false);
        setEditingRuleId(null);
        setRuleForm({ condition: '', target: '', action: 'Increase Priority', priority: 1 });
        fetchRules();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/doctor/rules/${ruleId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchRules();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEditRule = (rule) => {
    setEditingRuleId(rule.rule_id);
    setRuleForm({
      condition: rule.condition,
      target: rule.target,
      action: rule.action,
      priority: rule.priority
    });
    setIsAddingRule(true);
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Doctor Dashboard</h2>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => setActiveTab('validations')} className={`btn ${activeTab === 'validations' ? 'btn-primary' : 'btn-secondary'}`}>
          Validations & Feedback
        </button>
        <button onClick={() => setActiveTab('rules')} className={`btn ${activeTab === 'rules' ? 'btn-primary' : 'btn-secondary'}`}>
          Expert Rules
        </button>
      </div>

      {activeTab === 'validations' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>All Diagnoses (Validations & Feedback)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading diagnoses...</div>
            ) : pendingDiagnoses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No diagnoses found!</div>
            ) : (
              pendingDiagnoses.map((diag) => (
                <div key={diag.diagnosis_id} style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{diag.prediction} ({diag.confidence}%)</div>
                        <span style={{ 
                          padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)', 
                          background: diag.status === 0 ? 'rgba(234, 179, 8, 0.1)' : diag.status === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: diag.status === 0 ? '#eab308' : diag.status === 1 ? 'var(--color-secondary)' : '#ef4444'
                        }}>
                          {diag.status === 0 ? 'Pending' : diag.status === 1 ? 'Validated' : 'Rejected'}
                        </span>
                      </div>
                      <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Patient: {diag.patient} | Symptoms: {diag.symptoms}</div>
                      <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>Date: {new Date(diag.date).toLocaleDateString()}</div>
                      
                      {diag.feedback && (
                        <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', borderLeft: '3px solid var(--color-primary)' }}>
                          <strong>Feedback:</strong> {diag.feedback}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                      <button onClick={() => handleUpdateStatus(diag.diagnosis_id, 1)} className={`btn ${diag.status === 1 ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.5rem', color: diag.status === 1 ? '#fff' : 'var(--color-secondary)' }} title="Mark as Validated">
                        <CheckCircle size={20} />
                      </button>
                      <button onClick={() => handleUpdateStatus(diag.diagnosis_id, 2)} className={`btn ${diag.status === 2 ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.5rem', color: diag.status === 2 ? '#fff' : '#ef4444', backgroundColor: diag.status === 2 ? '#ef4444' : '' }} title="Mark as Rejected">
                        <XCircle size={20} />
                      </button>
                      <button onClick={() => { setFeedbackDiagnosisId(diag.diagnosis_id); setFeedbackText(diag.feedback || ''); }} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', whiteSpace: 'nowrap' }}>
                        {diag.feedback ? 'Edit Feedback' : 'Add Feedback'}
                      </button>
                    </div>
                  </div>
                  {feedbackDiagnosisId === diag.diagnosis_id && (
                    <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={feedbackText} 
                        onChange={(e) => setFeedbackText(e.target.value)} 
                        placeholder="Enter feedback for this diagnosis..."
                        style={{ flex: 1, margin: 0 }}
                      />
                      <button onClick={handleFeedbackSubmit} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Submit</button>
                      <button onClick={() => { setFeedbackDiagnosisId(null); setFeedbackText(''); }} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Cancel</button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </motion.div>
      )}

      {activeTab === 'rules' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Manage Expert Rules (Hybrid Engine)</h3>
            <button onClick={() => { setIsAddingRule(true); setEditingRuleId(null); setRuleForm({ condition: '', target: '', action: 'Increase Priority', priority: 1 }); }} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
              <Plus size={18} /> Add Rule
            </button>
          </div>
          
          {isAddingRule && (
            <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ marginBottom: '1rem' }}>{editingRuleId ? 'Edit Rule' : 'Create New Rule'}</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label">Condition (Symptoms)</label>
                  <input type="text" className="input-field" value={ruleForm.condition} onChange={(e) => setRuleForm({...ruleForm, condition: e.target.value})} placeholder="e.g. fever + rash" />
                </div>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label">Target Disease</label>
                  <input type="text" className="input-field" value={ruleForm.target} onChange={(e) => setRuleForm({...ruleForm, target: e.target.value})} placeholder="e.g. Measles" />
                </div>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label">Action</label>
                  <select className="input-field" value={ruleForm.action} onChange={(e) => setRuleForm({...ruleForm, action: e.target.value})}>
                    <option value="Increase Priority">Increase Priority</option>
                    <option value="Flag Critical">Flag Critical</option>
                    <option value="Require Tests">Require Tests</option>
                  </select>
                </div>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label">Priority (1-10)</label>
                  <input type="number" min="1" max="10" className="input-field" value={ruleForm.priority} onChange={(e) => setRuleForm({...ruleForm, priority: parseInt(e.target.value) || 1})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={handleSaveRule} className="btn btn-primary">Save Rule</button>
                <button onClick={() => setIsAddingRule(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </div>
          )}

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: '1rem' }}>Condition / Symptoms</th>
                <th style={{ padding: '1rem' }}>Target Disease</th>
                <th style={{ padding: '1rem' }}>Action</th>
                <th style={{ padding: '1rem' }}>Priority</th>
                <th style={{ padding: '1rem' }}></th>
              </tr>
            </thead>
            <tbody>
              {expertRules.map((rule) => (
                <tr key={rule.rule_id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '1rem' }}>{rule.condition}</td>
                  <td style={{ padding: '1rem' }}>{rule.target}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
                      {rule.action.includes('Critical') && <ShieldAlert size={14} color="#ef4444" />}
                      {rule.action}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>{rule.priority}</td>
                  <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button onClick={() => startEditRule(rule)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Edit">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDeleteRule(rule.rule_id)} className="btn btn-secondary" style={{ padding: '0.5rem', color: '#ef4444' }} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {expertRules.length === 0 && !isAddingRule && (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No expert rules defined.</td>
                </tr>
              )}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
};

export default DoctorDashboard;
