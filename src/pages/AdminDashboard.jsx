import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, Users, LineChart, Upload, Book, Trash2, Plus, ScrollText, UserPlus, CheckCircle2, Activity } from 'lucide-react';
import { BarChart, Bar, LineChart as RLineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { apiRequest, ApiError } from '../utils/api';
import { useToast } from '../context/ToastContext';

const AdminDashboard = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('datasets');
  const [synonyms, setSynonyms] = useState({});
  const [datasets, setDatasets] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [modelList, setModelList] = useState([]);
  const [activatingId, setActivatingId] = useState(null);
  const [usageStats, setUsageStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);
  const [sectionError, setSectionError] = useState(null);

  // Form State
  const [newPhrase, setNewPhrase] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [editingPhrase, setEditingPhrase] = useState(null);
  const [editPhrase, setEditPhrase] = useState('');
  const [editTarget, setEditTarget] = useState('');
  const [creatingUser, setCreatingUser] = useState(false);
  const [newUser, setNewUser] = useState({ full_name: '', email: '', password: '', role: '2' });
  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserForm, setEditUserForm] = useState({ full_name: '', email: '' });

  useEffect(() => {
    if (activeTab === 'synonyms') {
      fetchSynonyms();
    } else if (activeTab === 'datasets') {
      fetchDatasets();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'audit') {
      fetchAuditLogs();
    } else if (activeTab === 'performance') {
      fetchModels();
    } else if (activeTab === 'stats') {
      fetchUsageStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchUsageStats = async () => {
    setLoading(true);
    setSectionError(null);
    try {
      const data = await apiRequest('/api/admin/stats');
      setUsageStats(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load usage statistics.';
      setSectionError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchModels = async () => {
    setLoading(true);
    setSectionError(null);
    try {
      const data = await apiRequest('/api/admin/models');
      setModelList(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load model performance data.';
      setSectionError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleActivateModel = async (modelId) => {
    setActivatingId(modelId);
    try {
      const result = await apiRequest(`/api/admin/models/${modelId}/activate`, { method: 'PUT' });
      toast.success(result?.message || 'Model activated.');
      fetchModels();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to activate model.');
    } finally {
      setActivatingId(null);
    }
  };

  const fetchSynonyms = async () => {
    setLoading(true);
    setSectionError(null);
    try {
      const data = await apiRequest('/api/admin/synonyms');
      setSynonyms(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load the medical ontology.';
      setSectionError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDatasets = async () => {
    setLoading(true);
    setSectionError(null);
    try {
      const data = await apiRequest('/api/admin/datasets');
      setDatasets(data.datasets);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load datasets.';
      setSectionError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setSectionError(null);
    try {
      const data = await apiRequest('/api/admin/users');
      setUsers(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load users.';
      setSectionError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    setLoading(true);
    setSectionError(null);
    try {
      const data = await apiRequest('/api/admin/audit-logs');
      setAuditLogs(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load audit logs.';
      setSectionError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUser.full_name || !newUser.email || !newUser.password) return;

    setCreatingUser(true);
    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        body: { ...newUser, role: parseInt(newUser.role) },
      });
      toast.success(`Account created for ${newUser.email}.`);
      setNewUser({ full_name: '', email: '', password: '', role: '2' });
      fetchUsers();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to create account.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        body: { role: parseInt(newRole) },
      });
      toast.success('User role updated successfully.');
      fetchUsers();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to update role.');
    }
  };

  const handleToggleUserStatus = async (userId, makeActive) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        body: { is_active: makeActive },
      });
      toast.success(makeActive ? 'User activated.' : 'User deactivated.');
      fetchUsers();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to update user status.');
    }
  };

  const startEditUser = (user) => {
    setEditingUserId(user.user_id);
    setEditUserForm({ full_name: user.full_name, email: user.email });
  };

  const handleSaveUserEdit = async (userId) => {
    try {
      await apiRequest(`/api/admin/users/${userId}`, {
        method: 'PUT',
        body: editUserForm,
      });
      toast.success('User details updated.');
      setEditingUserId(null);
      fetchUsers();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to update user.');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await apiRequest('/api/admin/datasets/upload', {
        method: 'POST',
        isFormData: true,
        body: formData,
      });
      toast.success('Dataset uploaded successfully.');
      fetchDatasets();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Upload failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleTrainModel = async () => {
    setTraining(true);
    try {
      const data = await apiRequest('/api/admin/datasets/train', { method: 'POST' });
      toast.success(data?.message || 'Model retrained successfully.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Training failed.');
    } finally {
      setTraining(false);
    }
  };

  const handleAddSynonym = async (e) => {
    e.preventDefault();
    if (!newPhrase || !newTarget) return;

    try {
      const result = await apiRequest('/api/admin/synonyms', {
        method: 'POST',
        body: { phrase: newPhrase, target: newTarget },
      });
      toast.success(result?.message || 'Synonym added.');
      setNewPhrase('');
      setNewTarget('');
      fetchSynonyms();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to add synonym.');
    }
  };

  const handleDeleteSynonym = async (phrase) => {
    try {
      await apiRequest(`/api/admin/synonyms/${phrase}`, { method: 'DELETE' });
      toast.success(`Synonym "${phrase}" removed.`);
      fetchSynonyms();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete synonym.');
    }
  };

  const handleSaveEdit = async (originalPhrase) => {
    if (!editPhrase || !editTarget) return;

    try {
      if (originalPhrase !== editPhrase) {
        try {
          await apiRequest(`/api/admin/synonyms/${originalPhrase}`, { method: 'DELETE' });
        } catch {
          // Non-fatal: the create below still runs, and refetching will
          // reveal if the rename is out of sync.
        }
      }

      await apiRequest('/api/admin/synonyms', {
        method: 'POST',
        body: { phrase: editPhrase, target: editTarget },
      });

      toast.success(`Synonym "${editPhrase}" updated.`);
      setEditingPhrase(null);
      fetchSynonyms();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to update synonym.');
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Admin Console</h2>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('synonyms')} className={`btn ${activeTab === 'synonyms' ? 'btn-primary' : 'btn-secondary'}`}>
          <Book size={18} /> Medical Ontology (Synonyms)
        </button>
        <button onClick={() => setActiveTab('datasets')} className={`btn ${activeTab === 'datasets' ? 'btn-primary' : 'btn-secondary'}`}>
          <Database size={18} /> Datasets
        </button>
        <button onClick={() => setActiveTab('users')} className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}>
          <Users size={18} /> Users
        </button>
        <button onClick={() => setActiveTab('performance')} className={`btn ${activeTab === 'performance' ? 'btn-primary' : 'btn-secondary'}`}>
          <LineChart size={18} /> Model Performance
        </button>
        <button onClick={() => setActiveTab('audit')} className={`btn ${activeTab === 'audit' ? 'btn-primary' : 'btn-secondary'}`}>
          <ScrollText size={18} /> Audit Logs
        </button>
        <button onClick={() => setActiveTab('stats')} className={`btn ${activeTab === 'stats' ? 'btn-primary' : 'btn-secondary'}`}>
          <Activity size={18} /> Usage Statistics
        </button>
      </div>

      {activeTab === 'synonyms' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Book size={20} color="var(--color-primary)" />
            Manage Medical Ontology Synonyms
          </h3>

          <form onSubmit={handleAddSynonym} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem', padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
            <div className="input-group" style={{ flex: 1, margin: 0 }}>
              <label className="input-label">Patient Phrase (Typo or Synonym)</label>
              <input type="text" className="input-field" value={newPhrase} onChange={(e) => setNewPhrase(e.target.value)} placeholder="e.g. tummy hurt" required />
            </div>
            <div className="input-group" style={{ flex: 1, margin: 0 }}>
              <label className="input-label">Standard Medical Target</label>
              <input type="text" className="input-field" value={newTarget} onChange={(e) => setNewTarget(e.target.value)} placeholder="e.g. abdominal_pain" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              <Plus size={18} /> Add
            </button>
          </form>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading ontology data...</div>
          ) : sectionError ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{sectionError}</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem' }}>Patient Phrase</th>
                  <th style={{ padding: '1rem' }}>Target Extracted Term</th>
                  <th style={{ padding: '1rem', width: '100px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(synonyms).map(([phrase, target]) => (
                  <tr key={phrase} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontStyle: 'italic' }}>
                      {editingPhrase === phrase ? (
                        <input
                          type="text"
                          className="input-field"
                          value={editPhrase}
                          onChange={(e) => setEditPhrase(e.target.value)}
                          style={{ padding: '0.35rem', margin: 0, width: '100%' }}
                        />
                      ) : (
                        `"${phrase}"`
                      )}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                      {editingPhrase === phrase ? (
                        <input
                          type="text"
                          className="input-field"
                          value={editTarget}
                          onChange={(e) => setEditTarget(e.target.value)}
                          style={{ padding: '0.35rem', margin: 0, width: '100%' }}
                        />
                      ) : (
                        target
                      )}
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      {editingPhrase === phrase ? (
                        <>
                          <button onClick={() => handleSaveEdit(phrase)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Save</button>
                          <button onClick={() => setEditingPhrase(null)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => { setEditingPhrase(phrase); setEditPhrase(phrase); setEditTarget(target); }} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', padding: '0.5rem' }} title="Edit mapping">
                            Edit
                          </button>
                          <button onClick={() => handleDeleteSynonym(phrase)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }} title="Remove mapping">
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      )}

      {activeTab === 'datasets' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Dataset Validation & Import</h3>

          <div style={{ border: '2px dashed var(--color-border)', padding: '3rem', textAlign: 'center', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
            <Upload size={48} color="var(--color-text-muted)" style={{ margin: '0 auto 1rem' }} />
            <p style={{ marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Upload a new CSV dataset for ML training</p>

            <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'inline-block' }}>
              Browse Files
              <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} disabled={loading || training} />
            </label>
            {loading && <div style={{ marginTop: '1rem', color: 'var(--color-primary)' }}>Uploading...</div>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2.5rem', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '1.1rem', margin: 0 }}>Active Datasets</h4>
            <button onClick={handleTrainModel} disabled={training || datasets.length === 0} className="btn btn-primary">
              {training ? 'Training Model...' : 'Retrain Random Forest Model'}
            </button>
          </div>

          {sectionError ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{sectionError}</div>
          ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: '1rem' }}>Dataset Name</th>
                <th style={{ padding: '1rem' }}>Records</th>
                <th style={{ padding: '1rem' }}>Last Updated</th>
                <th style={{ padding: '1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {datasets.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No datasets found on server.</td>
                </tr>
              ) : (
                datasets.map(ds => (
                  <tr key={ds.name} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>{ds.name}</td>
                    <td style={{ padding: '1rem' }}>{ds.records.toLocaleString()} rows</td>
                    <td style={{ padding: '1rem' }}>{ds.last_updated}</td>
                    <td style={{ padding: '1rem', color: 'var(--color-secondary)', fontWeight: 600 }}>{ds.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          )}
        </motion.div>
      )}

      {activeTab === 'performance' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Model Performance (FR-07 / UC-15)</h3>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading model metrics...</div>
          ) : sectionError ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{sectionError}</div>
          ) : modelList.length === 0 ? (
            <div style={{ padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-muted)' }}>
              No trained models found yet. Run "Retrain Random Forest Model" from the Datasets tab to train
              Decision Tree, Naive Bayes, and Random Forest together.
            </div>
          ) : (
            <>
              <div style={{ width: '100%', height: 300, marginBottom: '2rem' }}>
                <ResponsiveContainer>
                  <BarChart data={modelList.map(m => ({
                    name: m.model_name,
                    Accuracy: Number(m.accuracy.toFixed(1)),
                    Precision: Number(m.precision_score.toFixed(1)),
                    Recall: Number(m.recall_score.toFixed(1)),
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="name" stroke="var(--color-text-muted)" />
                    <YAxis stroke="var(--color-text-muted)" domain={[0, 100]} />
                    <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }} />
                    <Legend />
                    <Bar dataKey="Accuracy" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Precision" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Recall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                    <th style={{ padding: '1rem' }}>Model</th>
                    <th style={{ padding: '1rem' }}>Version</th>
                    <th style={{ padding: '1rem' }}>Accuracy</th>
                    <th style={{ padding: '1rem' }}>Precision</th>
                    <th style={{ padding: '1rem' }}>Recall</th>
                    <th style={{ padding: '1rem' }}>Trained</th>
                    <th style={{ padding: '1rem' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {modelList.map(m => (
                    <tr key={m.model_id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {m.model_name}
                        {m.is_active && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.15rem 0.5rem', fontSize: '0.7rem', color: 'var(--color-secondary)', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-sm)' }}>
                            <CheckCircle2 size={12} /> Active
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '1rem' }}>{m.model_version}</td>
                      <td style={{ padding: '1rem' }}>{m.accuracy.toFixed(2)}%</td>
                      <td style={{ padding: '1rem' }}>{m.precision_score.toFixed(2)}%</td>
                      <td style={{ padding: '1rem' }}>{m.recall_score.toFixed(2)}%</td>
                      <td style={{ padding: '1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{new Date(m.trained_at).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
                          disabled={m.is_active || activatingId === m.model_id}
                          onClick={() => handleActivateModel(m.model_id)}
                        >
                          {activatingId === m.model_id ? 'Activating...' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </motion.div>
      )}

      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} color="var(--color-primary)" />
            User Management & Roles
          </h3>

          <form onSubmit={handleCreateUser} style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem', padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
            <div className="input-group" style={{ flex: '1 1 160px', margin: 0 }}>
              <label className="input-label">Full Name</label>
              <input type="text" className="input-field" value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} placeholder="Jane Doe" required />
            </div>
            <div className="input-group" style={{ flex: '1 1 200px', margin: 0 }}>
              <label className="input-label">Email</label>
              <input type="email" className="input-field" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="doctor@example.com" required />
            </div>
            <div className="input-group" style={{ flex: '1 1 160px', margin: 0 }}>
              <label className="input-label">Password</label>
              <input type="password" className="input-field" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} placeholder="At least 8 characters" minLength={8} required />
            </div>
            <div className="input-group" style={{ flex: '0 1 140px', margin: 0 }}>
              <label className="input-label">Role</label>
              <select className="input-field" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                <option value="1">Patient</option>
                <option value="2">Doctor</option>
                <option value="3">Admin</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }} disabled={creatingUser}>
              <UserPlus size={18} /> {creatingUser ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          {loading && users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading users...</div>
          ) : sectionError ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{sectionError}</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                    <th style={{ padding: '1rem' }}>Full Name</th>
                    <th style={{ padding: '1rem' }}>Email Address</th>
                    <th style={{ padding: '1rem' }}>Registered On</th>
                    <th style={{ padding: '1rem' }}>Access Role</th>
                    <th style={{ padding: '1rem' }}>Status</th>
                    <th style={{ padding: '1rem' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.user_id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      {editingUserId === user.user_id ? (
                        <>
                          <td style={{ padding: '1rem' }}>
                            <input type="text" className="input-field" style={{ margin: 0, padding: '0.35rem' }} value={editUserForm.full_name} onChange={(e) => setEditUserForm({ ...editUserForm, full_name: e.target.value })} />
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <input type="email" className="input-field" style={{ margin: 0, padding: '0.35rem' }} value={editUserForm.email} onChange={(e) => setEditUserForm({ ...editUserForm, email: e.target.value })} />
                          </td>
                        </>
                      ) : (
                        <>
                          <td style={{ padding: '1rem', fontWeight: 500 }}>{user.full_name}</td>
                          <td style={{ padding: '1rem' }}>{user.email}</td>
                        </>
                      )}
                      <td style={{ padding: '1rem' }}>
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.user_id, e.target.value)}
                          style={{
                            padding: '0.35rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-border)',
                            background: 'var(--color-surface)',
                            color: 'var(--color-text)',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="1">Patient</option>
                          <option value="2">Doctor</option>
                          <option value="3">Admin</option>
                        </select>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)',
                          background: user.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: user.is_active ? 'var(--color-secondary)' : '#ef4444',
                        }}>
                          {user.is_active ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem', whiteSpace: 'nowrap' }}>
                        {editingUserId === user.user_id ? (
                          <>
                            <button onClick={() => handleSaveUserEdit(user.user_id)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Save</button>
                            <button onClick={() => setEditingUserId(null)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => startEditUser(user)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Edit</button>
                            <button onClick={() => handleToggleUserStatus(user.user_id, !user.is_active)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', color: user.is_active ? '#ef4444' : 'var(--color-secondary)' }}>
                              {user.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      {activeTab === 'audit' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ScrollText size={20} color="var(--color-primary)" />
            Audit Logs
          </h3>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading audit logs...</div>
          ) : sectionError ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{sectionError}</div>
          ) : auditLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No activity has been logged yet.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                    <th style={{ padding: '1rem' }}>Time</th>
                    <th style={{ padding: '1rem' }}>Event</th>
                    <th style={{ padding: '1rem' }}>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => (
                    <tr key={log.log_id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{new Date(log.created_at).toLocaleString()}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                          {log.event_type.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{log.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      {activeTab === 'stats' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card glass">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={20} color="var(--color-primary)" />
            Usage Statistics (FR-14 / UC-16)
          </h3>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>Loading usage statistics...</div>
          ) : sectionError ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{sectionError}</div>
          ) : !usageStats ? null : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Total Diagnoses</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{usageStats.total_diagnoses}</div>
                </div>
                <div style={{ padding: '1.25rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Total Users</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{usageStats.total_users}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Diagnoses Per Day (Last 30 Days)</h4>
                  <div style={{ width: '100%', height: 240 }}>
                    <ResponsiveContainer>
                      <RLineChart data={usageStats.diagnoses_per_day}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                        <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={11} />
                        <YAxis allowDecimals={false} stroke="var(--color-text-muted)" fontSize={11} />
                        <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }} />
                        <Line type="monotone" dataKey="count" stroke="var(--color-primary)" strokeWidth={2} dot={false} />
                      </RLineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Most Common Predicted Diseases</h4>
                  <div style={{ width: '100%', height: 240 }}>
                    <ResponsiveContainer>
                      <BarChart data={usageStats.top_diseases} layout="vertical" margin={{ left: 10, right: 20 }}>
                        <XAxis type="number" allowDecimals={false} stroke="var(--color-text-muted)" fontSize={11} />
                        <YAxis type="category" dataKey="disease" width={110} stroke="var(--color-text-muted)" fontSize={11} />
                        <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }} />
                        <Bar dataKey="count" fill="var(--color-secondary)" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Users by Role</h4>
                  <div style={{ width: '100%', height: 240 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={Object.entries(usageStats.users_by_role).map(([name, value]) => ({ name, value }))} dataKey="value" nameKey="name" outerRadius={80} label>
                          {Object.keys(usageStats.users_by_role).map((_, i) => (
                            <Cell key={i} fill={['#6366f1', '#10b981', '#f59e0b'][i % 3]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--color-text-muted)' }}>Diagnosis Validation Status</h4>
                  <div style={{ width: '100%', height: 240 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={Object.entries(usageStats.validation_by_status).map(([name, value]) => ({ name, value }))} dataKey="value" nameKey="name" outerRadius={80} label>
                          {Object.keys(usageStats.validation_by_status).map((_, i) => (
                            <Cell key={i} fill={['#eab308', '#10b981', '#ef4444'][i % 3]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
