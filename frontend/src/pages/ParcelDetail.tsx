import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, User, FileText, AlertCircle, ArrowLeftRight } from 'lucide-react';
import api from '../api';

export default function ParcelDetail() {
  const { id } = useParams();
  const [parcel, setParcel] = useState<any>(null);

  useEffect(() => { api.get(`/api/parcels/${id}`).then(r => setParcel(r.data)); }, [id]);

  if (!parcel) return <div style={{ padding: '2rem', color: '#64748b' }}>Loading...</div>;

  function statusBadge(s: string) {
    const map: any = { active: 'badge-green', pending_transfer: 'badge-gold', disputed: 'badge-red', restricted: 'badge-gray', completed: 'badge-green', pending: 'badge-gold', rejected: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s.replace('_', ' ')}</span>;
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/parcels" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#1B3A6B', fontWeight: 600, fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Parcels
        </Link>
      </div>

      {/* Header */}
      <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '6px solid #1B3A6B' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontFamily: 'monospace', fontSize: '1.4rem', fontWeight: 800, color: '#1B3A6B' }}>{parcel.parcel_number}</span>
              {statusBadge(parcel.status)}
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>{parcel.address || 'No address on file'}</div>
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.88rem', color: '#64748b' }}>
              <span><strong>Parish:</strong> {parcel.parish}</span>
              {parcel.district && <span><strong>District:</strong> {parcel.district}</span>}
              <span><strong>Land Use:</strong> {parcel.land_use}</span>
              {parcel.area_acres && <span><strong>Area:</strong> {parcel.area_acres} acres ({parcel.area_sqm} sqm)</span>}
              {parcel.volume && <span><strong>Vol/Folio:</strong> {parcel.volume}/{parcel.folio}</span>}
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.82rem', color: '#94a3b8' }}>
            <div>Registered: {parcel.registered_date || '—'}</div>
            <div>Last Updated: {parcel.last_updated?.split('T')[0]}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Owner */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}><User size={18} color="#1B3A6B" /> Registered Owner</h2>
          <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{parcel.registered_owner}</div>
          {parcel.owner_trn && <div style={{ color: '#64748b', marginTop: 4, fontSize: '0.88rem' }}>TRN: <span style={{ fontFamily: 'monospace' }}>{parcel.owner_trn}</span></div>}
          {parcel.owner_phone && <div style={{ color: '#64748b', marginTop: 4, fontSize: '0.88rem' }}>📞 {parcel.owner_phone}</div>}
          {parcel.owner_email && <div style={{ color: '#64748b', marginTop: 4, fontSize: '0.88rem' }}>✉️ {parcel.owner_email}</div>}
          {parcel.owner_address && <div style={{ color: '#64748b', marginTop: 4, fontSize: '0.88rem' }}>📍 {parcel.owner_address}</div>}
        </div>

        {/* Encumbrances */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}><AlertCircle size={18} color="#c0392b" /> Encumbrances ({parcel.encumbrances?.length || 0})</h2>
          {parcel.encumbrances?.length === 0 && <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No encumbrances registered</p>}
          {parcel.encumbrances?.map((e: any) => (
            <div key={e.id} style={{ padding: '0.6rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{e.type}</span>
                <span className={`badge ${e.status === 'active' ? 'badge-red' : 'badge-gray'}`}>{e.status}</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: 2 }}>{e.holder} {e.amount ? `— J$${e.amount.toLocaleString()}` : ''}</div>
            </div>
          ))}
          {parcel.encumbrances && parcel.encumbrances.length === 0 && null}
        </div>
      </div>

      {/* Additional info */}
      {(parcel.covenants || parcel.easements) && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Legal Notes</h2>
          {parcel.covenants && <div style={{ marginBottom: '0.5rem' }}><strong style={{ fontSize: '0.85rem' }}>Covenants:</strong> <span style={{ color: '#64748b', fontSize: '0.88rem' }}>{parcel.covenants}</span></div>}
          {parcel.easements && <div><strong style={{ fontSize: '0.85rem' }}>Easements:</strong> <span style={{ color: '#64748b', fontSize: '0.88rem' }}>{parcel.easements}</span></div>}
        </div>
      )}

      {/* Transfer History */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><ArrowLeftRight size={18} color="#1B3A6B" /> Transfer History ({parcel.transfers?.length || 0})</h2>
          <Link to="/transfers" className="btn btn-sm btn-primary" style={{ background: '#1B3A6B' }}>+ New Transfer</Link>
        </div>
        <table>
          <thead><tr><th>Date</th><th>From</th><th>To</th><th>Consideration</th><th>Solicitor</th><th>Status</th></tr></thead>
          <tbody>
            {parcel.transfers?.map((t: any) => (
              <tr key={t.id}>
                <td style={{ fontSize: '0.85rem' }}>{t.transfer_date}</td>
                <td style={{ fontSize: '0.85rem' }}>{t.from_owner}</td>
                <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>{t.to_owner}</td>
                <td style={{ fontSize: '0.85rem' }}>{t.consideration_amount ? `J$${t.consideration_amount.toLocaleString()}` : '—'}</td>
                <td style={{ fontSize: '0.85rem', color: '#64748b' }}>{t.solicitor_name || '—'}</td>
                <td>{statusBadge(t.status)}</td>
              </tr>
            ))}
            {!parcel.transfers?.length && <tr><td colSpan={6} style={{ textAlign: 'center', color: '#94a3b8' }}>No transfers on record</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
