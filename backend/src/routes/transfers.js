const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticate, requireRole } = require('../auth');

// GET all transfers
router.get('/', authenticate, (req, res) => {
  const { status } = req.query;
  let query = `SELECT t.*, p.address, p.parish FROM transfers t JOIN parcels p ON t.parcel_id = p.id WHERE 1=1`;
  const params = [];
  if (status) { query += ' AND t.status = ?'; params.push(status); }
  query += ' ORDER BY t.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

// POST submit transfer application
router.post('/', authenticate, (req, res) => {
  const { parcel_id, parcel_number, to_owner, to_owner_trn, to_owner_address, to_owner_phone, consideration_amount, solicitor_name, stamp_duty_paid, transfer_tax_paid, registration_fee, notes } = req.body;
  if (!parcel_id || !to_owner) return res.status(400).json({ error: 'Parcel and new owner required' });

  const parcel = db.prepare('SELECT * FROM parcels WHERE id = ?').get(parcel_id);
  if (!parcel) return res.status(404).json({ error: 'Parcel not found' });
  if (parcel.status === 'pending_transfer') return res.status(400).json({ error: 'Transfer already pending for this parcel' });

  const result = db.prepare(`
    INSERT INTO transfers (parcel_id, parcel_number, from_owner, to_owner, to_owner_trn, to_owner_address, to_owner_phone, consideration_amount, solicitor_name, solicitor_id, stamp_duty_paid, transfer_tax_paid, registration_fee, notes)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(parcel_id, parcel_number || parcel.parcel_number, parcel.registered_owner, to_owner, to_owner_trn, to_owner_address, to_owner_phone, consideration_amount, solicitor_name, req.user.id, stamp_duty_paid, transfer_tax_paid, registration_fee, notes);

  db.prepare("UPDATE parcels SET status = 'pending_transfer' WHERE id = ?").run(parcel_id);
  db.prepare(`INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?, 'TRANSFER_SUBMITTED', 'transfer', ?, ?)`).run(req.user.id, result.lastInsertRowid, `Transfer of ${parcel.parcel_number} to ${to_owner}`);

  res.json({ id: result.lastInsertRowid, message: 'Transfer application submitted' });
});

// PUT approve/reject transfer (NLA admin only)
router.put('/:id/review', authenticate, requireRole('nla_admin', 'parish_officer'), (req, res) => {
  const { status, notes } = req.body;
  if (!['approved', 'rejected', 'completed'].includes(status)) return res.status(400).json({ error: 'Invalid status' });

  const transfer = db.prepare('SELECT * FROM transfers WHERE id = ?').get(req.params.id);
  if (!transfer) return res.status(404).json({ error: 'Transfer not found' });

  db.prepare(`UPDATE transfers SET status=?, reviewed_by=?, reviewed_at=datetime('now'), notes=? WHERE id=?`).run(status, req.user.id, notes || transfer.notes, req.params.id);

  if (status === 'completed') {
    db.prepare(`UPDATE parcels SET registered_owner=?, owner_trn=?, owner_address=?, owner_phone=?, status='active', last_updated=datetime('now') WHERE id=?`)
      .run(transfer.to_owner, transfer.to_owner_trn, transfer.to_owner_address, transfer.to_owner_phone, transfer.parcel_id);
  } else if (status === 'rejected') {
    db.prepare("UPDATE parcels SET status='active' WHERE id=?").run(transfer.parcel_id);
  }

  db.prepare(`INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?, 'TRANSFER_REVIEWED', 'transfer', ?, ?)`).run(req.user.id, req.params.id, `Status: ${status}`);
  res.json({ success: true });
});

module.exports = router;
