import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  History,
  LayoutDashboard,
  Settings,
  Wrench,
  Calendar,
  DollarSign,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Home,
  ArrowUpRight,
  Menu,
  X
} from 'lucide-react';
import { clsx } from 'clsx';

const CATEGORIES = [
  { id: 'roof', name: 'Roof', icon: '🏠' },
  { id: 'windows', name: 'Windows', icon: '🪟' },
  { id: 'doors', name: 'Doors', icon: '🚪' },
  { id: 'plumbing', name: 'Plumbing', icon: '🚰' },
  { id: 'electrical', name: 'Electrical', icon: '⚡' },
  { id: 'hvac', name: 'HVAC', icon: '❄️' },
  { id: 'vehicles', name: 'Vehicles', icon: '🚗' },
  { id: 'lawn', name: 'Lawn & Garden', icon: '🌿' },
];

const SAMPLE_DATA = [
  {
    id: '1',
    title: 'HVAC Annual Service',
    category: 'hvac',
    cost: '250.00',
    date: '2024-01-15',
    description: 'General inspection and filter replacement for both units. Verified refrigerant levels.',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Roof Shingle Repair',
    category: 'roof',
    cost: '450.00',
    date: '2023-11-20',
    description: 'Replaced missing shingles on the south-east corner after the storm.',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Front Door Weatherstripping',
    category: 'doors',
    cost: '45.00',
    date: '2023-12-05',
    description: 'Replaced worn seals on the main entry door to improve energy efficiency.',
    createdAt: new Date().toISOString()
  }
];

function App() {
  const [items, setItems] = useState([]);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'history' | 'add' | 'edit'
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Initial load from flat file
  useEffect(() => {
    fetch('http://localhost:3001/api/maintenance')
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error('Error fetching data:', err));
  }, []);

  // Save to flat file whenever items change
  useEffect(() => {
    if (items.length > 0) {
      fetch('http://localhost:3001/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items),
      }).catch(err => console.error('Error saving data:', err));
    }
  }, [items]);

  const stats = {
    totalSpent: items.reduce((acc, item) => acc + (parseFloat(item.cost) || 0), 0),
    tasksCompleted: items.length,
    recentTasks: items.slice(-5).reverse(),
  };

  const filteredItems = items
    .filter(item =>
      (filterCategory === 'all' || item.category === filterCategory) &&
      (item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const addItem = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newItem = {
      id: crypto.randomUUID(),
      title: formData.get('title'),
      category: formData.get('category'),
      cost: formData.get('cost'),
      date: formData.get('date'),
      description: formData.get('description'),
      createdAt: new Date().toISOString()
    };
    setItems([...items, newItem]);
    setView('dashboard');
  };

  const updateItem = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const updated = items.map(item => item.id === editingItem.id ? {
      ...item,
      title: formData.get('title'),
      category: formData.get('category'),
      cost: formData.get('cost'),
      date: formData.get('date'),
      description: formData.get('description'),
    } : item);
    setItems(updated);
    setEditingItem(null);
    setView('history');
  };

  const deleteItem = (id) => {
    if (confirm('Are you sure you want to delete this maintenance record?')) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className={clsx("sidebar", !isSidebarOpen && "sidebar-collapsed")}>
        <div className="logo">
          <Home className="logo-icon" />
          <span className="logo-text">HomeSync</span>
        </div>

        <nav className="nav">
          <button
            className={clsx("nav-item", view === 'dashboard' && "active")}
            onClick={() => setView('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          <button
            className={clsx("nav-item", view === 'history' && "active")}
            onClick={() => setView('history')}
          >
            <History size={20} />
            <span>History</span>
          </button>
          <button
            className={clsx("nav-item", view === 'add' && "active")}
            onClick={() => setView('add')}
          >
            <Plus size={20} />
            <span>Add Record</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">AD</div>
            <div className="user-info">
              <p className="user-name">Andrew Derse</p>
              <p className="user-email">Home Owner</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="content-header">
          <button className="menu-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <X /> : <Menu />}
          </button>
          <div className="header-search">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="header-actions">
            <button className="btn-primary" onClick={() => setView('add')}>
              <Plus size={20} />
              <span>New Record</span>
            </button>
          </div>
        </header>

        <div className="content-body animate-fade-in">
          {view === 'dashboard' && (
            <div className="dashboard-view">
              <div className="dashboard-grid">
                <div className="stat-card glass-panel">
                  <div className="stat-header">
                    <DollarSign className="stat-icon purple" />
                    <span className="stat-label">Total Investment</span>
                  </div>
                  <div className="stat-value">${stats.totalSpent.toLocaleString()}</div>
                  <div className="stat-change positive">
                    <ArrowUpRight size={16} />
                    <span>2.4% this year</span>
                  </div>
                </div>
                <div className="stat-card glass-panel">
                  <div className="stat-header">
                    <CheckCircle2 className="stat-icon green" />
                    <span className="stat-label">Tasks Completed</span>
                  </div>
                  <div className="stat-value">{stats.tasksCompleted}</div>
                  <div className="stat-change">Check history for details</div>
                </div>
                <div className="stat-card glass-panel">
                  <div className="stat-header">
                    <AlertCircle className="stat-icon yellow" />
                    <span className="stat-label">Active Systems</span>
                  </div>
                  <div className="stat-value">{CATEGORIES.length}</div>
                  <div className="stat-change">All systems healthy</div>
                </div>
              </div>

              <div className="section-container">
                <h2 className="section-title">Recent Maintenance</h2>
                <div className="recent-list">
                  {stats.recentTasks.length > 0 ? (
                    stats.recentTasks.map(item => (
                      <div key={item.id} className="item-card glass-panel">
                        <div className="item-category-tag">
                          {CATEGORIES.find(c => c.id === item.category)?.icon} {item.category}
                        </div>
                        <h3>{item.title}</h3>
                        <p className="item-meta">
                          <Calendar size={14} /> {item.date}
                          <DollarSign size={14} /> {item.cost}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <Wrench size={48} />
                      <p>No maintenance records yet. Start by adding one!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {(view === 'add' || view === 'edit') && (
            <div className="form-container glass-panel">
              <h2>{view === 'add' ? 'Add Maintenance Record' : 'Edit Record'}</h2>
              <form onSubmit={view === 'add' ? addItem : updateItem} className="maintenance-form">
                <div className="form-group">
                  <label>Title</label>
                  <input name="title" required defaultValue={editingItem?.title} placeholder="e.g. Annual HVAC Inspection" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <select name="category" required defaultValue={editingItem?.category || 'hvac'}>
                      {CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Cost ($)</label>
                    <input name="cost" type="number" step="0.01" required defaultValue={editingItem?.cost} placeholder="0.00" />
                  </div>
                  <div className="form-group">
                    <label>Date Completed</label>
                    <input name="date" type="date" required defaultValue={editingItem?.date || new Date().toISOString().split('T')[0]} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea name="description" rows="4" defaultValue={editingItem?.description} placeholder="Describe the work done..."></textarea>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setView('dashboard')}>Cancel</button>
                  <button type="submit" className="btn-primary">
                    {view === 'add' ? 'Save Record' : 'Update Record'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {view === 'history' && (
            <div className="history-view">
              <div className="history-header">
                <h2>Maintenance History</h2>
                <div className="filters">
                  <Filter size={18} />
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="filter-select"
                  >
                    <option value="all">All Categories</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="history-table-container glass-panel">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Title</th>
                      <th>Cost</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map(item => (
                      <tr key={item.id}>
                        <td>{item.date}</td>
                        <td>
                          <span className="category-badge">
                            {CATEGORIES.find(c => c.id === item.category)?.icon} {item.category}
                          </span>
                        </td>
                        <td>
                          <div className="title-cell">
                            <strong>{item.title}</strong>
                            <p className="description-preview">{item.description}</p>
                          </div>
                        </td>
                        <td>${parseFloat(item.cost).toFixed(2)}</td>
                        <td>
                          <div className="action-buttons">
                            <button onClick={() => {
                              setEditingItem(item);
                              setView('edit');
                            }} className="icon-btn edit">
                              <Edit2 size={16} />
                            </button>
                            <button onClick={() => deleteItem(item.id)} className="icon-btn delete">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredItems.length === 0 && (
                      <tr>
                        <td colSpan="5" className="empty-table">No records found matching your filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      <style dangerouslySetInnerHTML={{
        __html: `
        .app-container {
          display: flex;
          min-height: 100vh;
        }

        /* Sidebar Styles */
        .sidebar {
          width: 280px;
          background: #0f0f12;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          padding: 2rem 1.5rem;
          height: 100vh;
          position: sticky;
          top: 0;
          transition: width 0.3s ease;
        }

        .sidebar-collapsed {
          width: 80px;
          padding: 2rem 1rem;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 3rem;
          color: var(--primary);
        }

        .logo-icon {
          width: 32px;
          height: 32px;
        }

        .logo-text {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.5rem;
          letter-spacing: -0.5px;
        }

        .sidebar-collapsed .logo-text,
        .sidebar-collapsed .nav-item span,
        .sidebar-collapsed .user-info {
          display: none;
        }

        .nav {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.875rem 1rem;
          color: var(--text-secondary);
          border-radius: 12px;
          font-weight: 500;
        }

        .nav-item:hover {
          background: var(--bg-card);
          color: var(--text-primary);
        }

        .nav-item.active {
          background: var(--primary);
          color: white;
        }

        .sidebar-footer {
          margin-top: auto;
          padding-top: 2rem;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: var(--bg-card);
          border-radius: 12px;
        }

        .avatar {
          width: 40px;
          height: 40px;
          background: var(--primary);
          color: white;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .user-name {
          font-weight: 600;
          font-size: 0.9rem;
        }

        .user-email {
          font-size: 0.8rem;
          color: var(--text-tertiary);
        }

        /* Main Content Styles */
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow-x: hidden;
        }

        .content-header {
          height: 80px;
          border-bottom: 1px solid var(--border);
          padding: 0 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(10, 10, 12, 0.8);
          backdrop-filter: blur(10px);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .header-search {
          position: relative;
          width: 400px;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-tertiary);
        }

        .header-search input {
          padding-left: 2.5rem;
          background: #141417;
          border-color: transparent;
        }

        .content-body {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }

        /* Dashboard Styles */
        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .stat-card {
          padding: 1.5rem;
        }

        .stat-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          color: var(--text-secondary);
        }

        .stat-icon {
          width: 40px;
          height: 40px;
          padding: 8px;
          border-radius: 10px;
        }

        .stat-icon.purple { background: rgba(99, 102, 241, 0.1); color: #6366f1; }
        .stat-icon.green { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .stat-icon.yellow { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }

        .stat-value {
          font-size: 2.5rem;
          font-family: var(--font-heading);
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .stat-change {
          font-size: 0.875rem;
          color: var(--text-tertiary);
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .stat-change.positive { color: var(--success); }

        .section-title {
          font-size: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .recent-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1rem;
        }

        .item-card {
          padding: 1.25rem;
        }

        .item-category-tag {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          color: var(--primary);
          margin-bottom: 0.5rem;
        }

        .item-meta {
          margin-top: 1rem;
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: var(--text-tertiary);
          align-items: center;
        }

        /* History Table Styles */
        .history-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .filters {
          display: flex;
          align-items: center;
          gap: 1rem;
          color: var(--text-secondary);
        }

        .filter-select {
          width: 200px;
        }

        .history-table-container {
          overflow-x: auto;
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .history-table th {
          padding: 1rem 1.5rem;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-tertiary);
          border-bottom: 1px solid var(--border);
        }

        .history-table td {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--border);
        }

        .category-badge {
          background: rgba(255, 255, 255, 0.05);
          padding: 0.4rem 0.75rem;
          border-radius: 20px;
          font-size: 0.875rem;
          text-transform: capitalize;
        }

        .description-preview {
          font-size: 0.875rem;
          color: var(--text-tertiary);
          margin-top: 0.25rem;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .icon-btn {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
        }

        .icon-btn:hover {
          background: var(--bg-card-hover);
          color: var(--text-primary);
        }

        .icon-btn.delete:hover {
          color: var(--error);
          background: rgba(239, 68, 68, 0.1);
        }

        /* Form Styles */
        .form-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 2.5rem;
        }

        .maintenance-form {
          margin-top: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 1rem;
        }

        .empty-state {
          text-align: center;
          padding: 4rem;
          color: var(--text-tertiary);
        }

        @media (max-width: 768px) {
          .sidebar { position: fixed; transform: translateX(-100%); z-index: 100; }
          .sidebar-active { transform: translateX(0); }
          .form-row { grid-template-columns: 1fr; }
          .header-search { width: 100%; }
        }
      ` }} />
    </div>
  );
}

export default App;
