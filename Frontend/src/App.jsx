import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Users, UserPlus, Search, RefreshCw, CalendarClock, LogOut,
  LayoutDashboard, ClipboardList, Building2, Clock3, CheckCircle2,
  AlertCircle, Pencil, Trash2, X, Menu, ChevronRight
} from 'lucide-react'
import { visitorApi, getErrorMessage } from './api'

const emptyForm = {
  visitorName: '', mobileNumber: '', personToMeet: '',
  department: '', purpose: '', checkInTime: '', checkOutTime: '', status: 'CHECKED_IN'
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'visitors', label: 'Visitor records', icon: ClipboardList },
  { id: 'register', label: 'Register visitor', icon: UserPlus }
]

function toLocalInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16)
}

function toApiDate(value) {
  return value ? `${value}:00` : null
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], {
    dateStyle: 'medium', timeStyle: 'short'
  })
}

function StatusBadge({ status }) {
  const normalized = (status || 'UNKNOWN').toUpperCase()
  return <span className={`status status-${normalized.toLowerCase()}`}>{normalized.replaceAll('_', ' ')}</span>
}

function App() {
  const [visitors, setVisitors] = useState([])
  const [page, setPage] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [search, setSearch] = useState({ visitorName: '', mobileNumber: '', department: '' })
  const [searchActive, setSearchActive] = useState(false)

  const loadVisitors = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await visitorApi.getAll()
      setVisitors(Array.isArray(response.data) ? response.data : [])
      setSearchActive(false)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadVisitors() }, [loadVisitors])

  const checkedIn = useMemo(
    () => visitors.filter(v => (v.status || '').toUpperCase() === 'CHECKED_IN').length,
    [visitors]
  )
  const checkedOut = useMemo(
    () => visitors.filter(v => (v.status || '').toUpperCase() === 'CHECKED_OUT').length,
    [visitors]
  )

  function changePage(next) {
    setPage(next)
    setMobileNav(false)
    setNotice('')
    setError('')
    if (next === 'register') {
      setEditingId(null)
      setForm(emptyForm)
    }
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
  }

  async function submitVisitor(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      visitorName: form.visitorName.trim(),
      mobileNumber: form.mobileNumber.trim(),
      personToMeet: form.personToMeet.trim(),
      department: form.department.trim(),
      purpose: form.purpose.trim(),
      checkInTime: toApiDate(form.checkInTime),
      checkOutTime: toApiDate(form.checkOutTime),
      status: form.status
    }
    // New records normally get checkInTime and CHECKED_IN from the entity's @PrePersist.
    if (!editingId && !payload.checkInTime) delete payload.checkInTime
    if (!payload.checkOutTime) payload.checkOutTime = null
    try {
      if (editingId) {
        await visitorApi.update(editingId, payload)
        setNotice('Visitor details updated successfully.')
      } else {
        await visitorApi.create(payload)
        setNotice('Visitor registered successfully.')
      }
      setForm(emptyForm)
      setEditingId(null)
      await loadVisitors()
      setPage('visitors')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  function startEdit(visitor) {
    setEditingId(visitor.id)
    setForm({
      visitorName: visitor.visitorName || '',
      mobileNumber: visitor.mobileNumber || '',
      personToMeet: visitor.personToMeet || '',
      department: visitor.department || '',
      purpose: visitor.purpose || '',
      checkInTime: toLocalInput(visitor.checkInTime),
      checkOutTime: toLocalInput(visitor.checkOutTime),
      status: visitor.status || 'CHECKED_IN'
    })
    setPage('register')
    setError('')
    setNotice('')
  }

  async function deleteVisitor(visitor) {
    const confirmed = window.confirm(`Delete the visitor record for ${visitor.visitorName || 'this visitor'}?`)
    if (!confirmed) return
    setError('')
    setNotice('')
    try {
      await visitorApi.remove(visitor.id)
      setNotice('Visitor record deleted.')
      await loadVisitors()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  async function searchVisitors(event) {
    event.preventDefault()
    if (!search.visitorName.trim() || !search.mobileNumber.trim() || !search.department.trim()) {
      setError('Enter visitor name, mobile number and department. The search API requires all three parameters.')
      return
    }
    setLoading(true)
    setError('')
    setNotice('')
    try {
      const response = await visitorApi.search({
        visitorName: search.visitorName.trim(),
        mobileNumber: search.mobileNumber.trim(),
        department: search.department.trim()
      })
      setVisitors(Array.isArray(response.data) ? response.data : [])
      setSearchActive(true)
      setPage('visitors')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const pageTitle = page === 'dashboard' ? 'Dashboard' : page === 'register' ? (editingId ? 'Edit visitor' : 'Register visitor') : 'Visitor records'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Building2 size={22} /></div>
          <div><strong>VisitDesk</strong><span>OFFICE MANAGEMENT</span></div>
          <button className="mobile-close icon-button" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon
            return <button key={item.id} className={`nav-item ${page === item.id || (item.id === 'visitors' && page === 'visitors') ? 'active' : ''}`} onClick={() => changePage(item.id)}>
              <Icon size={18}/><span>{item.label}</span>{page === item.id && <ChevronRight className="nav-arrow" size={16}/>}
            </button>
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CalendarClock size={18}/></div>
            <strong>Visitor activity</strong>
            <p>Keep track of guests entering and leaving your office.</p>
          </div>
          <div className="sidebar-foot"><span className="online-dot"/> Backend connection configured</div>
        </div>
      </aside>

      {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button icon-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div><div className="breadcrumb">Workspace <span>/</span> {pageTitle}</div><h1>{pageTitle}</h1></div>
          </div>
          <div className="topbar-right">
            <div className="today"><Clock3 size={16}/><span>{new Date().toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
            <div className="avatar">A</div>
          </div>
        </header>

        <section className="content">
          {error && <div className="alert alert-error"><AlertCircle size={18}/><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss"><X size={16}/></button></div>}
          {notice && <div className="alert alert-success"><CheckCircle2 size={18}/><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}

          {page === 'dashboard' && <Dashboard visitors={visitors} loading={loading} checkedIn={checkedIn} checkedOut={checkedOut} onRegister={() => changePage('register')} onView={() => changePage('visitors')} onRefresh={loadVisitors} />}
          {page === 'visitors' && <VisitorList visitors={visitors} loading={loading} search={search} setSearch={setSearch} onSearch={searchVisitors} onClear={() => { setSearch({ visitorName: '', mobileNumber: '', department: '' }); loadVisitors() }} searchActive={searchActive} onEdit={startEdit} onDelete={deleteVisitor} onRegister={() => changePage('register')} onRefresh={loadVisitors} />}
          {page === 'register' && <VisitorForm form={form} onChange={updateField} onSubmit={submitVisitor} saving={saving} editingId={editingId} onCancel={() => { setEditingId(null); setForm(emptyForm); setPage('visitors') }} />}
        </section>
        <footer className="footer"><span>VisitDesk <span className="footer-dot">·</span> Office Visitor Pass Management</span><span>Powered by Spring Boot REST API</span></footer>
      </main>
    </div>
  )
}

function Dashboard({ visitors, loading, checkedIn, checkedOut, onRegister, onView, onRefresh }) {
  const recent = [...visitors].sort((a, b) => new Date(b.checkInTime || 0) - new Date(a.checkInTime || 0)).slice(0, 5)
  return <>
    <div className="welcome-row">
      <div><p className="eyebrow">OVERVIEW</p><h2>Good to see you.</h2><p className="subheading">Here's what's happening with your office visitors.</p></div>
      <button className="button button-primary" onClick={onRegister}><UserPlus size={17}/> Register visitor</button>
    </div>
    <div className="stats-grid">
      <StatCard label="Total visitors" value={visitors.length} icon={Users} tone="blue" note="All recorded visitor entries"/>
      <StatCard label="Currently inside" value={checkedIn} icon={Clock3} tone="green" note="Visitors checked in"/>
      <StatCard label="Checked out" value={checkedOut} icon={LogOut} tone="amber" note="Completed visits"/>
    </div>
    <div className="panel recent-panel">
      <div className="panel-heading"><div><h3>Recent visitor activity</h3><p>Latest visitor records from your office</p></div><div className="heading-actions"><button className="button button-light button-small" onClick={onRefresh}><RefreshCw size={15}/> Refresh</button><button className="text-button" onClick={onView}>View all <ChevronRight size={15}/></button></div></div>
      <VisitorTable visitors={recent} loading={loading} compact/>
    </div>
    <div className="tip-strip"><div className="tip-icon"><ClipboardList size={19}/></div><div><strong>Keep your visitor log up to date</strong><p>Register each guest when they arrive and update their status when they leave.</p></div></div>
  </>
}

function StatCard({ label, value, icon: Icon, tone, note }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>
}

function VisitorList({ visitors, loading, search, setSearch, onSearch, onClear, searchActive, onEdit, onDelete, onRegister, onRefresh }) {
  return <>
    <div className="list-intro"><div><p className="eyebrow">DIRECTORY</p><h2>Visitor directory</h2><p className="subheading">Search, review and manage office visitor records.</p></div><button className="button button-primary" onClick={onRegister}><UserPlus size={17}/> Add visitor</button></div>
    <form className="search-panel" onSubmit={onSearch}>
      <div className="search-heading"><div className="search-title"><Search size={17}/><strong>Find a visitor</strong></div>{searchActive && <span className="filter-tag">Search results</span>}</div>
      <div className="search-fields">
        <label>Visitor name<input value={search.visitorName} onChange={e => setSearch(s => ({...s, visitorName: e.target.value}))} placeholder="e.g. Rahul Sharma"/></label>
        <label>Mobile number<input value={search.mobileNumber} onChange={e => setSearch(s => ({...s, mobileNumber: e.target.value}))} placeholder="e.g. 9876543210"/></label>
        <label>Department<input value={search.department} onChange={e => setSearch(s => ({...s, department: e.target.value}))} placeholder="e.g. Human Resources"/></label>
      </div>
      <div className="search-actions"><span className="search-hint">All three fields are required by the current search endpoint.</span><div><button type="button" className="button button-light" onClick={onClear}>Clear</button><button className="button button-primary" type="submit"><Search size={16}/> Search visitors</button></div></div>
    </form>
    <div className="panel">
      <div className="panel-heading table-heading"><div><h3>{searchActive ? 'Matching visitors' : 'All visitors'} <span className="count-pill">{visitors.length}</span></h3><p>Visitor information and check-in status</p></div><button className="button button-light button-small" onClick={onRefresh}><RefreshCw size={15}/> Refresh</button></div>
      <VisitorTable visitors={visitors} loading={loading} onEdit={onEdit} onDelete={onDelete}/>
    </div>
  </>
}

function VisitorTable({ visitors, loading, onEdit, onDelete, compact = false }) {
  if (loading) return <div className="table-state"><div className="spinner"/><span>Loading visitor records…</span></div>
  if (!visitors.length) return <div className="empty-state"><div className="empty-icon"><Users size={24}/></div><strong>No visitor records found</strong><p>New visitor registrations will appear here.</p></div>
  return <div className="table-wrap"><table><thead><tr><th>VISITOR</th><th>PERSON TO MEET</th><th>DEPARTMENT</th><th>CHECK-IN</th><th>STATUS</th>{!compact && <th className="align-right">ACTIONS</th>}</tr></thead><tbody>
    {visitors.map(v => <tr key={v.id}>
      <td><div className="visitor-cell"><div className="visitor-avatar">{(v.visitorName || 'V').trim().charAt(0).toUpperCase()}</div><div><strong>{v.visitorName || '—'}</strong><span>{v.mobileNumber || 'No mobile number'}</span></div></div></td>
      <td>{v.personToMeet || '—'}</td><td>{v.department || '—'}</td><td className="date-cell">{formatDate(v.checkInTime)}</td><td><StatusBadge status={v.status}/></td>
      {!compact && <td><div className="row-actions"><button className="action-button edit" onClick={() => onEdit(v)} title="Edit visitor"><Pencil size={15}/></button><button className="action-button delete" onClick={() => onDelete(v)} title="Delete visitor"><Trash2 size={15}/></button></div></td>}
    </tr>)}
  </tbody></table></div>
}

function VisitorForm({ form, onChange, onSubmit, saving, editingId, onCancel }) {
  return <div className="form-layout">
    <div className="form-intro"><p className="eyebrow">{editingId ? 'UPDATE RECORD' : 'NEW ENTRY'}</p><h2>{editingId ? 'Update visitor details' : 'Register a visitor'}</h2><p className="subheading">Enter the visitor's information below. Fields marked with * are required.</p></div>
    <form className="panel visitor-form" onSubmit={onSubmit}>
      <div className="form-section-title"><span className="section-number">01</span><div><strong>Visitor information</strong><p>Basic details about the person visiting</p></div></div>
      <div className="form-grid">
        <label>Visitor name <em>*</em><input name="visitorName" value={form.visitorName} onChange={onChange} placeholder="Enter full name" required maxLength="100"/></label>
        <label>Mobile number <em>*</em><input name="mobileNumber" value={form.mobileNumber} onChange={onChange} placeholder="Enter mobile number" required pattern="[0-9+() -]{7,20}" title="Enter a valid mobile number" maxLength="20"/></label>
        <label>Person to meet <em>*</em><input name="personToMeet" value={form.personToMeet} onChange={onChange} placeholder="Employee name" required maxLength="100"/></label>
        <label>Department <em>*</em><input name="department" value={form.department} onChange={onChange} placeholder="e.g. Human Resources" required maxLength="100"/></label>
        <label className="full-field">Purpose of visit <em>*</em><textarea name="purpose" value={form.purpose} onChange={onChange} placeholder="Briefly describe the reason for the visit" rows="3" required maxLength="500"/></label>
      </div>
      <div className="form-divider"/>
      <div className="form-section-title"><span className="section-number">02</span><div><strong>Visit tracking</strong><p>Check-in, check-out and current visit status</p></div></div>
      <div className="form-grid">
        <label>Check-in time<input type="datetime-local" name="checkInTime" value={form.checkInTime} onChange={onChange}/><small>Leave blank for a new visitor to use the server's current time.</small></label>
        <label>Check-out time<input type="datetime-local" name="checkOutTime" value={form.checkOutTime} onChange={onChange}/></label>
        <label className="status-field">Visit status<select name="status" value={form.status} onChange={onChange}><option value="CHECKED_IN">Checked in</option><option value="CHECKED_OUT">Checked out</option></select></label>
      </div>
      <div className="form-footer"><span><span className="required-dot">*</span> Required information</span><div><button type="button" className="button button-light" onClick={onCancel}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? <><CheckCircle2 size={16}/> Save changes</> : <><UserPlus size={16}/> Register visitor</>}</button></div></div>
    </form>
  </div>
}

export default App
