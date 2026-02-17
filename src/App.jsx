import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  History,
  LayoutDashboard,
  Settings,
  Wrench,
  Calendar as CalendarIcon,
  DollarSign,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Home,
  ArrowUpRight,
  Menu,
  X,
  Bell,
  Clock,
  ChevronLeft,
  ChevronRight,
  Repeat
} from 'lucide-react';
import { clsx } from 'clsx';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addDays,
  parseISO,
  isAfter,
  isBefore,
  addWeeks,
  addYears
} from 'date-fns';

const CATEGORIES = [
  { id: 'roof', name: 'Roof', icon: '🏠' },
  { id: 'windows', name: 'Windows', icon: '🪟' },
  { id: 'doors', name: 'Doors', icon: '🚪' },
  { id: 'plumbing', name: 'Plumbing', icon: '🚰' },
  { id: 'electrical', name: 'Electrical', icon: '⚡' },
  { id: 'hvac', name: 'HVAC', icon: '❄️' },
  { id: 'vehicles', name: 'Vehicles', icon: '🚗' },
  { id: 'lawn', name: 'Lawn & Garden', icon: '🌿' },
  { id: 'pets', name: 'Pet Care', icon: '🐾' },
];

function App() {
  const [items, setItems] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'history' | 'calendar' | 'reminders' | 'add' | 'edit' | 'add-reminder'
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Initial load from flat file
  useEffect(() => {
    fetch('http://localhost:3001/api/data')
      .then(res => res.json())
      .then(data => {
        setItems(data.maintenance || []);
        setReminders(data.reminders || []);
      })
      .catch(err => console.error('Error fetching data:', err));
  }, []);

  // Save to flat file whenever items or reminders change
  useEffect(() => {
    // Only save if we have items or reminders (to avoid overwriting with empty defaults on slow load)
    if (items.length > 0 || reminders.length > 0) {
      fetch('http://localhost:3001/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maintenance: items, reminders }),
      }).catch(err => console.error('Error saving data:', err));
    }
  }, [items, reminders]);

  const stats = useMemo(() => ({
    totalSpent: items.reduce((acc, item) => acc + (parseFloat(item.cost) || 0), 0),
    tasksCompleted: items.length,
    recentTasks: items.slice(-5).reverse(),
    upcomingReminders: reminders.filter(r => {
      const due = parseISO(r.nextDue);
      return isBefore(due, addMonths(new Date(), 1));
    }).sort((a, b) => parseISO(a.nextDue) - parseISO(b.nextDue)),
    overdueTasks: reminders.filter(r => isBefore(parseISO(r.nextDue), new Date()))
  }), [items, reminders]);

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

  const addReminder = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const frequency = parseInt(formData.get('frequency'), 10);
    const unit = formData.get('frequencyUnit');
    const startDate = formData.get('startDate');

    const newReminder = {
      id: crypto.randomUUID(),
      title: formData.get('title'),
      category: formData.get('category'),
      frequency,
      frequencyUnit: unit,
      lastCompleted: null,
      nextDue: startDate
    };
    setReminders([...reminders, newReminder]);
    setView('reminders');
  };

  const deleteReminder = (id) => {
    if (confirm('Are you sure you want to delete this reminder?')) {
      setReminders(reminders.filter(r => r.id !== id));
    }
  };

  const completeReminder = (reminder) => {
    const today = format(new Date(), 'yyyy-MM-dd');

    // Add to maintenance history
    const newItem = {
      id: crypto.randomUUID(),
      title: reminder.title,
      category: reminder.category,
      cost: '0.00',
      date: today,
      description: 'Completed from reminder.',
      createdAt: new Date().toISOString()
    };

    // Update reminder next due
    const nextDate = calculateNextDue(today, reminder.frequency, reminder.frequencyUnit);
    const updatedReminders = reminders.map(r => r.id === reminder.id ? {
      ...r,
      lastCompleted: today,
      nextDue: format(nextDate, 'yyyy-MM-dd')
    } : r);

    setItems([...items, newItem]);
    setReminders(updatedReminders);
  };

  const calculateNextDue = (baseDate, frequency, unit) => {
    const date = parseISO(baseDate);
    const f = parseInt(frequency, 10) || 1;
    if (unit === 'days') return addDays(date, f);
    if (unit === 'weeks') return addWeeks(date, f);
    if (unit === 'months') return addMonths(date, f);
    if (unit === 'years') return addYears(date, f);
    return date;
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

  // Calendar Helpers
  const renderHeader = () => {
    return (
      <div className="calendar-header">
        <div className="calendar-nav">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="icon-btn"><ChevronLeft /></button>
          <h2>{format(currentDate, 'MMMM yyyy')}</h2>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="icon-btn"><ChevronRight /></button>
        </div>
        <button className="btn-secondary" onClick={() => setCurrentDate(new Date())}>Today</button>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const dateNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 0; i < 7; i++) {
      days.push(<div className="day-name" key={i}>{dateNames[i]}</div>);
    }
    return <div className="days-row">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, "d");
        const cloneDay = day;
        const dayItems = items.filter(item => isSameDay(parseISO(item.date), cloneDay));
        const dayReminders = reminders.filter(rem => isSameDay(parseISO(rem.nextDue), cloneDay));

        days.push(
          <div
            className={clsx(
              "calendar-cell",
              !isSameMonth(day, monthStart) && "disabled",
              isSameDay(day, new Date()) && "today"
            )}
            key={day.toString()}
          >
            <span className="number">{formattedDate}</span>
            <div className="cell-content">
              {dayItems.map(item => (
                <div key={item.id} className="calendar-event maintenance">
                  {CATEGORIES.find(c => c.id === item.category)?.icon} {item.title}
                </div>
              ))}
              {dayReminders.map(rem => (
                <div key={rem.id} className="calendar-event reminder">
                  <Bell size={10} /> {rem.title}
                </div>
              ))}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="calendar-row" key={day.toString()}>{days}</div>);
      days = [];
    }
    return <div className="calendar-body">{rows}</div>;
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
            className={clsx("nav-item", view === 'calendar' && "active")}
            onClick={() => setView('calendar')}
          >
            <CalendarIcon size={20} />
            <span>Calendar</span>
          </button>
          <button
            className={clsx("nav-item", view === 'history' && "active")}
            onClick={() => setView('history')}
          >
            <History size={20} />
            <span>History</span>
          </button>
          <button
            className={clsx("nav-item", view === 'reminders' && "active")}
            onClick={() => setView('reminders')}
          >
            <Bell size={20} />
            <span>Reminders</span>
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
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="header-actions">
            <button className="btn-success" onClick={() => setView('add')}>
              <Plus size={20} />
              <span>Add Record</span>
            </button>
            <button className="btn-primary" onClick={() => setView('add-reminder')}>
              <Bell size={20} />
              <span>New Reminder</span>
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
                    <span className="stat-label">Overdue Reminders</span>
                  </div>
                  <div className={clsx("stat-value", stats.overdueTasks.length > 0 && "text-error")}>
                    {stats.overdueTasks.length}
                  </div>
                  <div className="stat-change">Needs attention</div>
                </div>
              </div>

              <div className="dashboard-sections-grid">
                <div className="section-container">
                  <h2 className="section-title">Upcoming Reminders</h2>
                  <div className="reminders-mini-list">
                    {stats.upcomingReminders.length > 0 ? (
                      stats.upcomingReminders.map(rem => (
                        <div key={rem.id} className="mini-card glass-panel">
                          <div className="mini-card-header">
                            <span className="category-tag">{CATEGORIES.find(c => c.id === rem.category)?.icon} {rem.category}</span>
                            <span className={clsx("due-tag", isBefore(parseISO(rem.nextDue), new Date()) && "overdue")}>
                              {rem.nextDue}
                            </span>
                          </div>
                          <h4>{rem.title}</h4>
                          <button onClick={() => completeReminder(rem)} className="btn-tiny">
                            <CheckCircle2 size={14} /> Complete
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="empty-state-mini">All caught up!</div>
                    )}
                  </div>
                </div>

                <div className="section-container">
                  <h2 className="section-title">Recent Activity</h2>
                  <div className="recent-list">
                    {stats.recentTasks.length > 0 ? (
                      stats.recentTasks.map(item => (
                        <div key={item.id} className="item-card glass-panel">
                          <div className="item-category-tag">
                            {CATEGORIES.find(c => c.id === item.category)?.icon} {item.category}
                          </div>
                          <h3>{item.title}</h3>
                          <p className="item-meta">
                            <CalendarIcon size={14} /> {item.date}
                            <DollarSign size={14} /> {item.cost}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="empty-state">
                        <Wrench size={48} />
                        <p>No records found.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'calendar' && (
            <div className="calendar-view glass-panel">
              {renderHeader()}
              {renderDays()}
              {renderCells()}
            </div>
          )}

          {view === 'reminders' && (
            <div className="reminders-view">
              <div className="history-header">
                <h2>Maintenance Reminders</h2>
                <button className="btn-primary" onClick={() => setView('add-reminder')}>
                  <Plus size={20} /> Add Reminder
                </button>
              </div>
              <div className="reminders-grid">
                {reminders.map(rem => (
                  <div key={rem.id} className="reminder-card glass-panel">
                    <div className="reminder-icon-box">
                      {CATEGORIES.find(c => c.id === rem.category)?.icon}
                    </div>
                    <div className="reminder-main">
                      <h3>{rem.title}</h3>
                      <div className="reminder-meta">
                        <span className="flex"><Repeat size={14} /> Every {rem.frequency} {rem.frequencyUnit}</span>
                        <span className={clsx("flex", isBefore(parseISO(rem.nextDue), new Date()) && "text-error")}>
                          <Clock size={14} /> Next due: {rem.nextDue}
                        </span>
                      </div>
                    </div>
                    <div className="reminder-actions">
                      <button onClick={() => completeReminder(rem)} title="Complete Task" className="icon-btn success">
                        <CheckCircle2 size={20} />
                      </button>
                      <button onClick={() => deleteReminder(rem.id)} title="Delete Reminder" className="icon-btn delete">
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))}
                {reminders.length === 0 && (
                  <div className="empty-state full-width">
                    <Bell size={48} />
                    <p>No reminders set. Add recurring tasks here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {view === 'add-reminder' && (
            <div className="form-container glass-panel">
              <h2>Add Recurring Reminder</h2>
              <form onSubmit={addReminder} className="maintenance-form">
                <div className="form-group">
                  <label>Task Title</label>
                  <input name="title" required placeholder="e.g. Change HVAC Filters" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <select name="category" required defaultValue="hvac">
                      {CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Frequency</label>
                    <input name="frequency" type="number" defaultValue="3" required />
                  </div>
                  <div className="form-group">
                    <label>Unit</label>
                    <select name="frequencyUnit" defaultValue="months">
                      <option value="days">Days</option>
                      <option value="weeks">Weeks</option>
                      <option value="months">Months</option>
                      <option value="years">Years</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Next Due Date</label>
                  <input name="startDate" type="date" required defaultValue={format(new Date(), 'yyyy-MM-dd')} />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setView('dashboard')}>Cancel</button>
                  <button type="submit" className="btn-primary">Set Reminder</button>
                </div>
              </form>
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
                    <input name="date" type="date" required defaultValue={editingItem?.date || format(new Date(), 'yyyy-MM-dd')} />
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
        .app-container { display: flex; min-height: 100vh; background: var(--bg-main); color: var(--text-primary); }
        .sidebar { width: 280px; background: #0f0f12; border-right: 1px solid var(--border); display: flex; flex-direction: column; padding: 2rem 1.5rem; height: 100vh; position: sticky; top: 0; transition: all 0.3s ease; z-index: 100; }
        .sidebar-collapsed { width: 80px; padding: 2rem 1rem; }
        .sidebar-collapsed .logo-text, .sidebar-collapsed .user-info, .sidebar-collapsed span { display: none; }
        .logo { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 3rem; color: var(--primary); }
        .logo-icon { color: var(--primary); }
        .logo-text { font-family: var(--font-heading); font-weight: 700; font-size: 1.5rem; letter-spacing: -0.5px; }
        .nav { display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
        .nav-item { display: flex; align-items: center; gap: 1rem; padding: 0.875rem 1rem; color: var(--text-secondary); border-radius: 12px; transition: all 0.2s ease; width: 100%; text-align: left; }
        .nav-item:hover { background: var(--glass); color: var(--text-primary); }
        .nav-item.active { background: var(--primary); color: white; box-shadow: 0 4px 12px var(--primary-glow); }
        .sidebar-footer { margin-top: auto; padding-top: 2rem; border-top: 1px solid var(--border); }
        .user-profile { display: flex; align-items: center; gap: 1rem; }
        .avatar { width: 40px; height: 40px; background: var(--primary); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 700; color: white; }
        .user-name { font-weight: 600; font-size: 0.9rem; margin: 0; }
        .user-email { font-size: 0.75rem; color: var(--text-tertiary); margin: 0; }

        .main-content { flex: 1; display: flex; flex-direction: column; overflow-x: hidden; min-width: 0; }
        .content-header { height: 80px; border-bottom: 1px solid var(--border); padding: 0 2rem; display: flex; align-items: center; justify-content: space-between; background: rgba(10,10,12,0.8); backdrop-filter: blur(10px); position: sticky; top: 0; z-index: 50; }
        .header-search { display: flex; align-items: center; gap: 0.75rem; background: var(--bg-card); padding: 0.6rem 1rem; border-radius: 10px; border: 1px solid var(--border); width: 300px; }
        .header-search input { background: transparent; border: none; padding: 0; width: 100%; font-size: 0.9rem; color: var(--text-primary); }
        .header-search input:focus { box-shadow: none; }
        .search-icon { color: var(--text-tertiary); }
        .header-actions { display: flex; gap: 1rem; align-items: center; }
        .content-body { padding: 2rem; max-width: 1400px; margin: 0 auto; width: 100%; }

        /* Dashboard Styles */
        .dashboard-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-bottom: 2rem; }
        .stat-card { padding: 1.5rem; position: relative; overflow: hidden; }
        .stat-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
        .stat-icon { padding: 8px; border-radius: 8px; background: var(--glass); }
        .stat-icon.purple { color: #818cf8; background: rgba(129, 140, 248, 0.1); }
        .stat-icon.green { color: #34d399; background: rgba(52, 211, 153, 0.1); }
        .stat-icon.yellow { color: #fbbf24; background: rgba(251, 191, 36, 0.1); }
        .stat-label { color: var(--text-secondary); font-size: 0.875rem; font-weight: 500; }
        .stat-value { font-size: 1.875rem; font-weight: 700; margin-bottom: 0.5rem; font-family: var(--font-heading); }
        .stat-change { font-size: 0.8rem; color: var(--text-tertiary); display: flex; align-items: center; gap: 4px; }
        .stat-change.positive { color: var(--success); }
        .stat-change.negative { color: var(--error); }

        .dashboard-sections-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        .section-title { font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; }
        .mini-card { padding: 1.25rem; margin-bottom: 1rem; transition: transform 0.2s ease; }
        .mini-card:hover { transform: translateX(4px); }
        .mini-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
        .category-tag { font-size: 0.75rem; color: var(--primary); font-weight: 600; background: var(--primary-glow); padding: 2px 8px; border-radius: 6px; }
        .due-tag { font-size: 0.75rem; color: var(--text-secondary); font-weight: 500; }
        .due-tag.overdue { color: var(--error); }
        .mini-card h4 { margin: 0; font-size: 1rem; }
        .btn-tiny { margin-top: 1rem; width: 100%; justify-content: center; background: rgba(16, 185, 129, 0.1); color: var(--success); padding: 8px; border-radius: 8px; font-weight: 600; font-size: 0.85rem; }
        .btn-tiny:hover { background: var(--success); color: white; }

        .recent-list { display: flex; flex-direction: column; gap: 1rem; }
        .item-card { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; }
        .item-category-tag { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-tertiary); font-weight: 700; }
        .item-card h3 { font-size: 1rem; margin: 0; }
        .item-meta { display: flex; align-items: center; gap: 1rem; color: var(--text-tertiary); font-size: 0.85rem; }
        .item-meta span { display: flex; align-items: center; gap: 4px; }

        /* Calendar Styles */
        .calendar-view { padding: 2rem; }
        .calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem; }
        .calendar-nav { display: flex; align-items: center; gap: 2rem; }
        .calendar-nav h2 { font-size: 1.75rem; margin: 0; min-width: 250px; text-align: center; }
        .days-row { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-weight: 700; color: var(--text-tertiary); text-transform: uppercase; font-size: 0.75rem; letter-spacing: 1px; margin-bottom: 1rem; }
        .calendar-body { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: var(--bg-card); }
        .calendar-row { display: grid; grid-template-columns: repeat(7, 1fr); border-bottom: 1px solid var(--border); }
        .calendar-row:last-child { border-bottom: none; }
        .calendar-cell { min-height: 140px; border-right: 1px solid var(--border); padding: 12px; position: relative; transition: background 0.2s ease; }
        .calendar-cell:last-child { border-right: none; }
        .calendar-cell:hover { background: rgba(255, 255, 255, 0.01); }
        .calendar-cell.disabled { opacity: 0.3; }
        .calendar-cell.today { background: rgba(99, 102, 241, 0.05); }
        .calendar-cell.today::after { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--primary); }
        .number { font-size: 0.875rem; font-weight: 600; color: var(--text-secondary); }
        .calendar-cell.today .number { color: var(--primary); }
        .cell-content { display: flex; flex-direction: column; gap: 6px; margin-top: 1.5rem; }
        .calendar-event { font-size: 0.7rem; padding: 4px 8px; border-radius: 6px; font-weight: 600; }
        .calendar-event.maintenance { background: var(--primary-glow); color: var(--primary); border: 1px solid var(--border-focus); }
        .calendar-event.reminder { background: rgba(245, 158, 11, 0.1); color: var(--warning); border: 1px solid rgba(245, 158, 11, 0.2); }

        /* History Table Styles */
        .history-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .filters { display: flex; align-items: center; gap: 1rem; background: var(--bg-card); padding: 0.5rem 1rem; border-radius: 10px; border: 1px solid var(--border); }
        .filter-select { background: transparent; border: none; padding: 0; width: auto; font-size: 0.9rem; }
        .history-table-container { border-radius: 16px; overflow: hidden; }
        .history-table { width: 100%; border-collapse: collapse; }
        .history-table th { text-align: left; padding: 1.25rem 1.5rem; background: rgba(255,255,255,0.02); color: var(--text-secondary); font-weight: 600; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid var(--border); }
        .history-table td { padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border); vertical-align: middle; }
        .category-badge { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; font-weight: 600; color: var(--text-primary); }
        .title-cell strong { display: block; margin-bottom: 4px; }
        .description-preview { font-size: 0.8rem; color: var(--text-tertiary); margin: 0; max-width: 400px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .action-buttons { display: flex; gap: 0.5rem; }
        .icon-btn { padding: 8px; border-radius: 8px; color: var(--text-tertiary); transition: all 0.2s ease; }
        .icon-btn:hover { background: var(--glass); color: var(--text-primary); }
        .icon-btn.delete:hover { color: var(--error); background: rgba(239, 68, 68, 0.1); }
        .icon-btn.edit:hover { color: var(--primary); background: var(--primary-glow); }

        /* Reminders Styles */
        .reminders-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 1.5rem; }
        .reminder-card { padding: 1.5rem; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .reminder-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px -10px rgba(0,0,0,0.5); }
        .reminder-icon-box { font-size: 2rem; width: 64px; height: 64px; background: var(--bg-card); border-radius: 16px; border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; }
        .reminder-main h3 { font-size: 1.15rem; margin-bottom: 0.5rem; }
        .reminder-meta span { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; }

        /* Forms */
        .form-container { max-width: 600px; margin: 0 auto; padding: 2.5rem; }
        .form-container h2 { margin-bottom: 2rem; font-size: 1.75rem; text-align: center; }
        .maintenance-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label { font-size: 0.9rem; font-weight: 600; color: var(--text-secondary); }
        .form-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }
        .form-actions { display: flex; gap: 1rem; margin-top: 1rem; }
        .form-actions button { flex: 1; justify-content: center; }

        /* Generic Helpers */
        .empty-state { padding: 4rem; text-align: center; color: var(--text-tertiary); display: flex; flex-direction: column; align-items: center; gap: 1.5rem; }
        .empty-state p { font-size: 1.1rem; }
        .text-error { color: var(--error) !important; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }

        @media (max-width: 1200px) { .dashboard-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 992px) { .dashboard-sections-grid { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .dashboard-grid { grid-template-columns: 1fr; } .sidebar { width: 80px; } .logo-text, .user-info, .nav-item span { display: none; } }
      ` }} />
    </div>
  );
}

export default App;
