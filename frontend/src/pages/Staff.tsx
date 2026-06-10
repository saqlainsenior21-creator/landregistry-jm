import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../api';

const PARISHES = ['Kingston','St. Andrew','St. Thomas','Portland','St. Mary','St. Ann','Trelawny','St. James','Hanover','Westmoreland','St. Elizabeth','Manchester','Clarendon','St. Catherine'];
const ROLES = ['parish_officer','solicitor'];

export default function Staff() {
  const [users, setUsers] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<any>({ role: 'parish_officer' });
  const [error, setError] = useState('');

  function load() { api.get('/api/users').then(r => setUsers(r.data)); }
  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    try { await api.post('/api/users', form); setShowModal(false); setForm({ role: 'parish_officer' }); load(); }
    catch (err: any) { setError(err.response?.data?.error || 'Failed'); }
  }
  const f = (k: string, v: string) => setForm((p: any) => ({ ...p, [k]: v }));

  function roleBadge(r: string) {
    const map: any = { nla_admin: 'badge-red', parish_officer: 'badge-blue', solicitor: 'badge-green', public: 'badge-gray' };
    return <span className={`badge ${map[r] || 'badge-gray'}`}>{r.replace('_', ' ')}</span>;
  }

  return (
    <div>
      <div className="page-header">
        <div><h1>Staff Management</h1><p style={{ color: '#64748b', marginTop: 4 }}>{users.length} users in the system</p></div>
        <button className="btn btn-primary" style={{ background: '#1B3A6B' }} onClick={() => setShowModal(true)}><Plus size={16} /> Add User</button>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Parish</th><th>Organisation</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600 }}>{u.name}</td>
                <td style={{ fontSize: '0.85rem', color: '#64748b' }}>{u.email}</td>
                <td>{roleBadge(u.role)}</td>
                <td style={{ fontSize: '0.85rem' }}>{u.parish || '—'}</td>
                <td style={{ fontSize: '0.85rem' }}>{u.organisation || '—'}</td>
                <td><span className={`badge ${u.active ? 'badge-green' : 'badge-red'}`}>{u.active ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <button className={`btn btn-sm ${u.active ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={async () => { await api.put(`/api/users/${u.id}/toggle`); load(); }}>
                    {u.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Add User</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Full Name *</label><input required value={form.name || ''} onChange={e => f('name', e.target.value)} /></div>
              <div className="form-group"><label>Email *</label><input type="email" required value={form.email || ''} onChange={e => f('email', e.target.value)} /></div>
              <div className="form-group"><label>Password *</label><input type="password" required value={form.password || ''} onChange={e => f('password', e.target.value)} /></div>
              <div className="form-row">
                <div className="form-group"><label>Role *</label>
                  <select value={form.role} onChange={e => f('role', e.target.value)}>
                    {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Parish</label>
                  <select value={form.parish || ''} onChange={e => f('parish', e.target.value)}>
                    <option value="">— Any —</option>{PARISHES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Organisation</label><input value={form.organisation || ''} onChange={e => f('organisation', e.target.value)} placeholder="NLA, Law firm, etc." /></div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: '#1B3A6B' }}>Add User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
