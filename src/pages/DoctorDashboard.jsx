import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Plus, Edit2, ShieldAlert } from 'lucide-react';

const DoctorDashboard = () => {
  const [activeTab, setActiveTab] = useState('validations');

  const pendingDiagnoses = [
    { id: '1', patient: 'John Doe', symptoms: 'Severe headache, nausea', prediction: 'Acute Migraine', confidence: 92.5, date: '2026-07-15' },
    { id: '2', patient: 'Jane Smith', symptoms: 'Fever, cough, shortness of breath', prediction: 'Pneumonia', confidence: 85.0, date: '2026-07-14' },
  ];

  const expertRules = [
    { id: 'R1', condition: 'fever + rash', target: 'Measles', action: 'Increase Priority', priority: 1 },
    { id: 'R2', condition: 'chest pain + left arm pain', target: 'Heart Attack', action: 'Flag Critical', priority: 5 },
  ];

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Doctor Dashboard</h2>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => setActiveTab('validations')} className={`btn ${activeTab === 'validations' ? 'btn-primary' : 'btn-secondary'}`}>
          Pending Validations
        </button>
        <button onClick={() => setActiveTab('rules')} className={`btn ${activeTab === 'rules' ? 'btn-primary' : 'btn-secondary'}`}>
          Expert Rules
        </button>
      </div>

      {activeTab === 'validations' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Pending Validations & Feedback</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pendingDiagnoses.map((diag) => (
              <div key={diag.id} style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{diag.prediction} ({diag.confidence}%)</div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Patient: {diag.patient} | Symptoms: {diag.symptoms}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--color-secondary)' }} title="Validate">
                    <CheckCircle size={20} />
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '0.5rem', color: '#ef4444' }} title="Reject">
                    <XCircle size={20} />
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                    Give Feedback
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === 'rules' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Manage Expert Rules (Hybrid Engine)</h3>
            <button className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
              <Plus size={18} /> Add Rule
            </button>
          </div>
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
                <tr key={rule.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '1rem' }}>{rule.condition}</td>
                  <td style={{ padding: '1rem' }}>{rule.target}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
                      {rule.action.includes('Critical') && <ShieldAlert size={14} color="#ef4444" />}
                      {rule.action}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>{rule.priority}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                      <Edit2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
};

export default DoctorDashboard;
