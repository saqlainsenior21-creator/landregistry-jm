const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticate } = require('../auth');

router.get('/', authenticate, (req, res) => {
  const enc = db.prepare(`SELECT e.*, p.address, p.parish FROM encumbrance_notices e JOIN parcels p ON e.parcel_id = p.id ORDER BY e.created_at DESC`).all();
  res.json(enc);
});

router.post('/', authenticate, (req, res) => {
  const { parcel_id, parcel_number, type, holder, amount, registered_date, expiry_date, notes } = req.body;
  if (!parcel_id || !type || !holder) return res.status(400).json({ error: 'Parcel, type, and holder required' });
  const result = db.prepare(`INSERT INTO encumbrance_notices (parcel_id, parcel_number, type, holder, amount, registered_date, expiry_date, notes, created_by) VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(parcel_id, parcel_number, type, holder, amount, registered_date, expiry_date, notes, req.user.id);
  // Update parcel encumbrances text
  const existing = db.prepare('SELECT encumbrances FROM parcels WHERE id = ?').get(parcel_id);
  const enc = existing.encumbrances ? `${existing.encumbrances}; ${type} - ${holder}` : `${type} - ${holder}`;
  db.prepare('UPDATE parcels SET encumbrances = ? WHERE id = ?').run(enc, parcel_id);
  res.json({ id: result.lastInsertRowid, message: 'Encumbrance registered' });
});

router.put('/:id/discharge', authenticate, (req, res) => {
  db.prepare("UPDATE encumbrance_notices SET status = 'discharged' WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
