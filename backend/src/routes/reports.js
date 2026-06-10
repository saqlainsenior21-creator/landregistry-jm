const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { authenticate } = require('../auth');

function toCSV(rows, fields) {
  const header = fields.join(',');
  const lines = rows.map(r => fields.map(f => {
    const v = r[f] ?? '';
    return typeof v === 'string' && (v.includes(',') || v.includes('"')) ? `"${v.replace(/"/g, '""')}"` : v;
  }).join(','));
  return [header, ...lines].join('\n');
}

// Parcels report
router.get('/parcels', authenticate, (req, res) => {
  const { format, parish, land_use, status } = req.query;
  let query = `SELECT id, parcel_number, parish, district, locality, address, land_use, area_sqm, area_acres, registered_owner, owner_trn, volume, folio, registered_date, status FROM parcels WHERE 1=1`;
  const params = [];
  if (parish) { query += ' AND parish = ?'; params.push(parish); }
  if (land_use) { query += ' AND land_use = ?'; params.push(land_use); }
  if (status) { query += ' AND status = ?'; params.push(status); }
  query += ' ORDER BY parish, parcel_number';
  const rows = db.prepare(query).all(...params);

  if (format === 'csv') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="landregistry-parcels.csv"');
    return res.send(toCSV(rows, ['parcel_number','parish','district','address','land_use','area_acres','registered_owner','owner_trn','volume','folio','registered_date','status']));
  }
  res.json(rows);
});

// Transfers report
router.get('/transfers', authenticate, (req, res) => {
  const { format, status } = req.query;
  let query = `SELECT t.id, t.parcel_number, t.from_owner, t.to_owner, t.to_owner_trn, t.consideration_amount, t.solicitor_name, t.stamp_duty_paid, t.transfer_tax_paid, t.registration_fee, t.transfer_date, t.status, p.parish FROM transfers t JOIN parcels p ON t.parcel_id = p.id WHERE 1=1`;
  const params = [];
  if (status) { query += ' AND t.status = ?'; params.push(status); }
  query += ' ORDER BY t.created_at DESC';
  const rows = db.prepare(query).all(...params);

  if (format === 'csv') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="landregistry-transfers.csv"');
    return res.send(toCSV(rows, ['parcel_number','parish','from_owner','to_owner','consideration_amount','solicitor_name','stamp_duty_paid','transfer_tax_paid','transfer_date','status']));
  }
  res.json(rows);
});

// Summary stats
router.get('/summary', authenticate, (req, res) => {
  const byParish = db.prepare('SELECT parish, COUNT(*) as count FROM parcels GROUP BY parish ORDER BY count DESC').all();
  const byLandUse = db.prepare('SELECT land_use, COUNT(*) as count FROM parcels GROUP BY land_use ORDER BY count DESC').all();
  const byStatus = db.prepare('SELECT status, COUNT(*) as count FROM parcels GROUP BY status').all();
  const transferStats = db.prepare('SELECT status, COUNT(*) as count, COALESCE(SUM(consideration_amount),0) as total FROM transfers GROUP BY status').all();
  const encumbranceStats = db.prepare('SELECT type, COUNT(*) as count, COALESCE(SUM(amount),0) as total FROM encumbrance_notices WHERE status = "active" GROUP BY type').all();
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(stamp_duty_paid + transfer_tax_paid + registration_fee), 0) as total FROM transfers WHERE status = 'completed'").get().total;
  res.json({ byParish, byLandUse, byStatus, transferStats, encumbranceStats, totalRevenue });
});

module.exports = router;
