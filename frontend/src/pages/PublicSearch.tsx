import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Landmark, ArrowRight } from 'lucide-react';
import api from '../api';

const PARISHES = ['Kingston','St. Andrew','St. Thomas','Portland','St. Mary','St. Ann','Trelawny','St. James','Hanover','Westmoreland','St. Elizabeth','Manchester','Clarendon','St. Catherine'];

export default function PublicSearch() {
  const [query, setQuery] = useState('');
  const [parish, setParish] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    try {
      const { data } = await api.get(`/api/parcels/search?q=${query}&parish=${parish}`);
      setResults(data); setSearched(true);
    } catch { setResults([]); }
    finally { setLoading(false); }
  }

  function statusBadge(s: string) {
    const map: any = { active: 'badge-green', pending_transfer: 'badge-gold', disputed: 'badge-red', restricted: 'badge-gray' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s.replace('_', ' ')}</span>;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: '#1B3A6B', color: 'white', padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Landmark size={28} color="#FFB81C" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>LandRegistry JM</div>
            <div style={{ fontSize: '0.78rem', opacity: 0.75 }}>National Land Agency — Public Title Search</div>
          </div>
        </div>
        <Link to="/login" style={{ background: '#FFB81C', color: '#1a202c', padding: '0.5rem 1.25rem', borderRadius: 8, fontWeight: 600, fontSize: '0.9rem' }}>Staff Login</Link>
      </div>

      <div style={{ maxWidth: 900, margin: '3rem auto', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1B3A6B', marginBottom: '0.5rem' }}>Jamaica Land Title Search</h1>
          <p style={{ color: '#64748b', fontSize: '1rem' }}>Search by parcel number, owner name, TRN, or address</p>
        </div>

        <div className="card" style={{ marginBottom: '2rem' }}>
          <form onSubmit={handleSearch}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '0.75rem', alignItems: 'end' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Search Query</label>
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Parcel number, owner name, address, or TRN..." style={{ fontSize: '1rem' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Parish</label>
                <select value={parish} onChange={e => setParish(e.target.value)}>
                  <option value="">All Parishes</option>
                  {PARISHES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', background: '#1B3A6B' }} disabled={loading}>
                <Search size={16} /> {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>
        </div>

        {searched && (
          <div className="card">
            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>{results.length} result{results.length !== 1 ? 's' : ''} found</h2>
              {results.length > 0 && <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Click a parcel for full details</span>}
            </div>

            {results.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <MapPin size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                <p>No parcels found. Try a different search term.</p>
              </div>
            ) : (
              <table>
                <thead><tr><th>Parcel Number</th><th>Registered Owner</th><th>Parish</th><th>Address</th><th>Land Use</th><th>Area</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {results.map(p => (
                    <tr key={p.id}>
                      <td><span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1B3A6B', fontSize: '0.85rem' }}>{p.parcel_number}</span></td>
                      <td style={{ fontWeight: 600 }}>{p.registered_owner}</td>
                      <td>{p.parish}</td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.address || '—'}</td>
                      <td><span className="badge badge-blue">{p.land_use}</span></td>
                      <td style={{ fontSize: '0.85rem' }}>{p.area_acres ? `${p.area_acres} ac` : '—'}</td>
                      <td>{statusBadge(p.status)}</td>
                      <td><Link to={`/parcels/${p.id}`} className="btn btn-sm btn-secondary"><ArrowRight size={14} /></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '3rem', color: '#94a3b8', fontSize: '0.82rem' }}>
          🇯🇲 LandRegistry JM — National Land Agency Jamaica<br />
          landregistryjm.com | saqlain@schooltrackjm.com
        </div>
      </div>
    </div>
  );
}
