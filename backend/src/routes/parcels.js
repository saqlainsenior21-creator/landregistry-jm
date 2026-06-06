const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticate } = require('../auth');

// PUBLIC search
router.get('/search', (req, res) => {
  const { q, parish, land_use } = req.query;
  if (!q && !parish) return res.json([]);

  let query = 'SELECT id, parcel_number, parish, district, address, land_use, area_acres, registered_owner, status FROM parcels WHERE 1=1';
  const params = [];

  if (q) {
    query += ' AND (parcel_number LIKE ? OR registered_owner LIKE ? OR address LIKE ? OR owner_trn LIKE ?)';
    const s = `%${q}%`;
    params.push(s, s, s, s);
  }
  if (parish) { query += ' AND parish = ?'; params.push(parish); }
  if (land_use) { query += ' AND land_use = ?'; params.push(land_use); }

  query += ' ORDER BY parcel_number LIMIT 50';
  const results = db.prepare(query).all(...params);

  // Log search
  db.prepare(`INSERT INTO searches (search_type, query, result_count, ip_address) VALUES ('public', ?, ?, ?)`).run(q || parish, results.length, req.ip);

  res.json(results);
});

// GET all parcels (authenticated)
router.get('/', authenticate, (req, res) => {
  const { parish, status, land_use } = req.query;
  let query = 'SELECT * FROM parcels WHERE 1=1';
  const params = [];
  if (parish) { query += ' AND parish = ?'; params.push(parish); }
  if (status) { query += ' AND status = ?'; params.push(status); }
  if (land_use) { query += ' AND land_use = ?'; params.push(land_use); }
  query += ' ORDER BY parish, parcel_number';
  res.json(db.prepare(query).all(...params));
});

// GET single parcel with full details
router.get('/:id', (req, res) => {
  const parcel = db.prepare('SELECT * FROM parcels WHERE id = ? OR parcel_number = ?').get(req.params.id, req.params.id);
  if (!parcel) return res.status(404).json({ error: 'Parcel not found' });
  const transfers = db.prepare('SELECT * FROM transfers WHERE parcel_id = ? ORDER BY created_at DESC').all(parcel.id);
  const encumbrances = db.prepare('SELECT * FROM encumbrance_notices WHERE parcel_id = ? ORDER BY created_at DESC').all(parcel.id);
  res.json({ ...parcel, transfers, encumbrances });
});

// POST register new parcel (NLA admin only)
router.post('/', authenticate, (req, res) => {
  const { parcel_number, parish, district, locality, address, land_use, area_sqm, area_acres, registered_owner, owner_trn, owner_address, owner_phone, owner_email, volume, folio, registered_date } = req.body;
  if (!parcel_number || !parish || !registered_owner) return res.status(400).json({ error: 'Parcel number, parish and owner required' });
  try {
    const result = db.prepare(`
      INSERT INTO parcels (parcel_number, parish, district, locality, address, land_use, area_sqm, area_acres, registered_owner, owner_trn, owner_address, owner_phone, owner_email, volume, folio, registered_date)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(parcel_number, parish, district, locality, address, land_use || 'Residential', area_sqm, area_acres, registered_owner, owner_trn, owner_address, owner_phone, owner_email, volume, folio, registered_date || new Date().toISOString().split('T')[0]);
    db.prepare(`INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?, 'PARCEL_REGISTERED', 'parcel', ?, ?)`).run(req.user.id, result.lastInsertRowid, `Parcel: ${parcel_number}`);
    res.json({ id: result.lastInsertRowid, message: 'Parcel registered successfully' });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: 'Parcel number already exists' });
    res.status(500).json({ error: e.message });
  }
});

// PUT update parcel
router.put('/:id', authenticate, (req, res) => {
  const { address, land_use, area_sqm, area_acres, owner_phone, owner_email, owner_address, encumbrances, covenants, easements, status } = req.body;
  db.prepare(`UPDATE parcels SET address=?, land_use=?, area_sqm=?, area_acres=?, owner_phone=?, owner_email=?, owner_address=?, encumbrances=?, covenants=?, easements=?, status=?, last_updated=datetime('now') WHERE id=?`)
    .run(address, land_use, area_sqm, area_acres, owner_phone, owner_email, owner_address, encumbrances, covenants, easements, status, req.params.id);
  res.json({ success: true });
});

// GET stats for NLA dashboard
router.get('/stats/overview', authenticate, (req, res) => {
  const totalParcels = db.prepare('SELECT COUNT(*) as c FROM parcels').get().c;
  const byParish = db.prepare('SELECT parish, COUNT(*) as count FROM parcels GROUP BY parish ORDER BY count DESC').all();
  const byLandUse = db.prepare('SELECT land_use, COUNT(*) as count FROM parcels GROUP BY land_use ORDER BY count DESC').all();
  const byStatus = db.prepare('SELECT status, COUNT(*) as count FROM parcels GROUP BY status').all();
  const pendingTransfers = db.prepare("SELECT COUNT(*) as c FROM transfers WHERE status = 'pending'").get().c;
  const recentParcels = db.prepare('SELECT * FROM parcels ORDER BY created_at DESC LIMIT 5').all();
  const totalTransfers = db.prepare('SELECT COUNT(*) as c FROM transfers').get().c;
  const totalSearches = db.prepare('SELECT COUNT(*) as c FROM searches').get().c;
  res.json({ totalParcels, byParish, byLandUse, byStatus, pendingTransfers, recentParcels, totalTransfers, totalSearches });
});

module.exports = router;
