import { Link } from 'react-router-dom';
import { Landmark, CheckCircle, Mail, Phone, ArrowLeft } from 'lucide-react';

export default function Partner() {
  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ background: '#1B3A6B', color: 'white', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Landmark size={24} color="#FFB81C" />
        <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>LandRegistry JM</span>
        <span style={{ opacity: 0.6, margin: '0 0.5rem' }}>|</span>
        <span style={{ opacity: 0.85 }}>National Land Agency Partnership</span>
      </div>

      <div style={{ maxWidth: 860, margin: '3rem auto', padding: '0 1.5rem' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#1B3A6B', fontWeight: 600, fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          <ArrowLeft size={16} /> Back
        </Link>

        <div style={{ background: 'linear-gradient(135deg, #1B3A6B 0%, #0f2448 100%)', color: 'white', borderRadius: 16, padding: '3rem', marginBottom: '2rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,184,28,0.2)', border: '1px solid rgba(255,184,28,0.4)', borderRadius: 999, padding: '0.4rem 1rem', marginBottom: '1.25rem', fontSize: '0.85rem', color: '#FFB81C', fontWeight: 600 }}>
            🇯🇲 Partnership Proposal — National Land Agency Jamaica
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>Partner with LandRegistry JM</h1>
          <p style={{ opacity: 0.9, fontSize: '1.05rem', lineHeight: 1.7, maxWidth: 600, margin: '0 auto' }}>
            LandRegistry JM is a live, cloud-based land registry platform built for Jamaica. We are seeking the NLA's endorsement for a national pilot programme covering title search, transfers, and encumbrance management.
          </p>
        </div>

        <div style={{ background: 'white', borderRadius: 12, padding: '2rem', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1B3A6B', marginBottom: '1.25rem' }}>What LandRegistry JM Offers</h2>
          {[
            ['Public Title Search', 'Citizens, lawyers and developers search land titles by parcel number, owner, TRN or address — no login required.'],
            ['Digital Parcel Registry', 'Every parcel includes volume/folio reference, area, land use, registered owner, and full ownership history.'],
            ['Transfer Applications', 'Solicitors submit transfer applications digitally. NLA officers review, approve or reject with full audit trail.'],
            ['Encumbrance Management', 'Register and discharge mortgages, caveats, restrictions, and charges. NCB, JN Bank, Sagicor etc. can submit notices.'],
            ['NLA National Dashboard', 'Real-time view of parcels by parish, land use breakdown, pending transfers, active encumbrances, and search volume.'],
            ['CSV Reporting', 'Export parcel registry, transfer history, and revenue data for ministry reporting and audit.'],
            ['44 Parcels Pre-Loaded', 'Representative parcels across all 14 parishes — residential, commercial, agricultural, industrial, and recreational.'],
          ].map(([title, desc]) => (
            <div key={title} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
              <CheckCircle size={20} color="#1B3A6B" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{title}</div>
                <div style={{ color: '#64748b', fontSize: '0.88rem', marginTop: 2 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: 'white', borderRadius: 12, padding: '2rem', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1B3A6B', marginBottom: '1.25rem' }}>Pilot Programme — 3 Phases</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#1B3A6B' }}>
              {['Phase','Timeline','Scope','Cost to NLA'].map(h => <th key={h} style={{ padding: '0.75rem 1rem', color: 'white', fontSize: '0.85rem', fontWeight: 600, textAlign: 'left' }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {[
                ['Pilot', 'Month 1–2', '1 parish — pilot office', 'FREE (30-day trial)'],
                ['Expand', 'Month 3–6', '6 parishes — regional rollout', 'J$50,000/agency/month'],
                ['National', 'Month 7–12', 'All 14 parishes — full national rollout', 'Bulk rate negotiable'],
              ].map(([phase, time, scope, cost], i) => (
                <tr key={phase} style={{ background: i % 2 === 0 ? '#EAF1FB' : 'white' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, fontSize: '0.88rem' }}>{phase}</td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.88rem' }}>{time}</td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.88rem' }}>{scope}</td>
                  <td style={{ padding: '0.75rem 1rem', fontSize: '0.88rem', fontWeight: 600, color: '#1B3A6B' }}>{cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: '#EAF1FB', borderRadius: 12, padding: '2rem', marginBottom: '1.5rem', border: '1px solid #1B3A6B' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1B3A6B', marginBottom: '1rem' }}>Try the Live Demo</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>NLA Admin</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>admin@nla.gov.jm</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>LandReg#2026@</div>
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>Solicitor Demo</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>demo@landregistryjm.com</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>Demo2026!</div>
            </div>
          </div>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#1B3A6B', color: 'white', padding: '0.6rem 1.5rem', borderRadius: 8, fontWeight: 600, fontSize: '0.9rem' }}>Access Live Demo</Link>
          <Link to="/search" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#FFB81C', color: '#1a202c', padding: '0.6rem 1.5rem', borderRadius: 8, fontWeight: 600, fontSize: '0.9rem', marginLeft: '0.75rem' }}>Try Public Search</Link>
        </div>

        <div style={{ background: 'white', borderRadius: 12, padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1B3A6B', marginBottom: '0.5rem' }}>Get in Touch</h2>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1rem' }}>
            <a href="mailto:saqlain@schooltrackjm.com" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#1B3A6B', fontWeight: 600 }}><Mail size={18} /> saqlain@schooltrackjm.com</a>
            <a href="tel:+18768751969" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#1B3A6B', fontWeight: 600 }}><Phone size={18} /> +1 (876) 875-1969</a>
          </div>
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: 8, fontSize: '0.82rem', color: '#94a3b8' }}>
            Saqlain Senior | Founder, LandRegistry JM | Black River, St. Elizabeth, Jamaica 🇯🇲
          </div>
        </div>
      </div>
    </div>
  );
}
