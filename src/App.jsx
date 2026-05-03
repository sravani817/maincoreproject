import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { Shield, FileText, Users, AlertCircle, LogOut } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  
  const handleLogin = (newToken, newUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <div className="main-content">
        <Routes>
          <Route path="/login" element={!token ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
          <Route path="/" element={token ? <Dashboard token={token} /> : <Navigate to="/login" />} />
          <Route path="/firs" element={token ? <FIRs token={token} /> : <Navigate to="/login" />} />
          <Route path="/complaints" element={token ? <Complaints token={token} /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </>
  );
}

function Navbar({ user, onLogout }) {
  if (!user) return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Shield color="var(--accent-color)" size={28} />
        <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>Crime Records System</span>
      </div>
    </nav>
  );
  
  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Shield color="var(--accent-color)" size={28} />
        <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>Crime Records System</span>
      </div>
      <div className="nav-links" style={{ alignItems: 'center' }}>
        <Link to="/" className="nav-link">Dashboard</Link>
        <Link to="/firs" className="nav-link">FIRs</Link>
        <Link to="/complaints" className="nav-link">Complaints</Link>
        <button onClick={onLogout} style={{ background: 'transparent', width: 'auto', padding: '8px', color: 'var(--text-secondary)' }}>
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submitLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data.token, data.user);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Connection refused. Is the backend running?');
    }
  };

  const setupDefault = async () => {
    await fetch(`${API_URL}/setup`, { method: 'POST' });
    alert("Backend initialized. You can now login with admin/admin123");
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <Shield color="var(--accent-color)" size={48} style={{ marginBottom: '16px' }} />
        <h2>Officer Login</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Secure access strictly for law enforcement.</p>
        
        {error && <div style={{ color: 'var(--danger)', marginBottom: '16px' }}>{error}</div>}
        
        <form onSubmit={submitLogin}>
          <div className="input-group">
            <label>Username</label>
            <input type="text" value={username} onChange={e=>setUsername(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn-primary">Sign In to Dashboard</button>
        </form>
        
        <button onClick={setupDefault} style={{ background: 'transparent', color: 'var(--text-secondary)', marginTop: '16px', fontSize: '0.8rem' }}>Run DB Setup Script</button>
      </div>
    </div>
  );
}

function Dashboard({ token }) {
  const [stats, setStats] = useState({ total_firs: 0, open_firs: 0, total_complaints: 0, pending_complaints: 0 });
  
  useEffect(() => {
    fetch(`${API_URL}/stats`, { headers: { Authorization: `Bearer ${token}` }})
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(e => console.error(e));
  }, [token]);

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>System Overview</h2>
      
      <div className="stats-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon"><FileText size={24} /></div>
          <div className="stat-info">
            <h3>{stats.total_firs}</h3>
            <p>Total FIRs Issued</p>
          </div>
        </div>
        <div className="glass-panel stat-card" style={{ '--accent-color': 'var(--warning)' }}>
          <div className="stat-icon" style={{ color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.1)' }}><AlertCircle size={24} /></div>
          <div className="stat-info">
            <h3>{stats.open_firs}</h3>
            <p>Open Investigations</p>
          </div>
        </div>
        <div className="glass-panel stat-card" style={{ '--accent-color': '#8b5cf6' }}>
          <div className="stat-icon" style={{ color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.1)' }}><Users size={24} /></div>
          <div className="stat-info">
            <h3>{stats.total_complaints}</h3>
            <p>Total Complaints</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FIRs({ token }) {
  const [firs, setFirs] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const fetchFirs = () => {
    fetch(`${API_URL}/firs`, { headers: { Authorization: `Bearer ${token}` }})
      .then(r => r.json())
      .then(data => setFirs(data))
      .catch(e => console.error(e));
  };

  useEffect(() => { fetchFirs(); }, [token]);

  const submitFir = async (e) => {
    e.preventDefault();
    await fetch(`${API_URL}/firs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, description })
    });
    setTitle(''); setDescription('');
    fetchFirs();
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px' }}>
      <div>
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px' }}>File New FIR</h3>
          <form onSubmit={submitFir}>
            <div className="input-group">
              <label>Incident Title</label>
              <input value={title} onChange={e=>setTitle(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea value={description} onChange={e=>setDescription(e.target.value)} rows={4} required />
            </div>
            <button className="btn-primary">Submit Report</button>
          </form>
        </div>
      </div>
      <div>
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px' }}>Recent Reports</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {firs.map(fir => (
                <tr key={fir.id}>
                  <td>#{fir.id}</td>
                  <td>{fir.title}</td>
                  <td><span className={`badge ${fir.status.toLowerCase()}`}>{fir.status}</span></td>
                  <td>{new Date(fir.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {firs.length === 0 && <tr><td colSpan="4">No records found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Complaints({ token }) {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/complaints`, { headers: { Authorization: `Bearer ${token}` }})
      .then(r => r.json())
      .then(data => Array.isArray(data) ? setComplaints(data) : setComplaints([]))
      .catch(e => console.error(e));
  }, [token]);

  return (
    <div className="glass-panel">
      <h3 style={{ marginBottom: '16px' }}>Public Complaints Registry</h3>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Applicant</th>
            <th>Description</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {complaints.length > 0 ? complaints.map(c => (
            <tr key={c.id}>
              <td>#{c.id}</td>
              <td>{c.applicant_name}<br/><small style={{color:'var(--text-secondary)'}}>{c.applicant_contact}</small></td>
              <td>{c.description}</td>
              <td><span className="badge pending">{c.status}</span></td>
              <td>{new Date(c.created_at).toLocaleDateString()}</td>
            </tr>
          )) : <tr><td colSpan="5">No complaints registered yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default App;
