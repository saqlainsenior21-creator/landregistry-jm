const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { authenticate, requireRole } = require('../auth');

router.get('/', authenticate, requireRole('nla_admin', 'parish_officer'), (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, parish, organisation, active, created_at FROM users ORDER BY role, name').all();
  res.json(users);
});

router.post('/', authenticate, requireRole('nla_admin'), (req, res) => {
  const { name, email, password, role, parish, organisation } = req.body;
  if (!name || !email || !password || !role) return res.status(400).json({ error: 'All fields required' });
  const hash = bcrypt.hashSync(password, 10);
  try {
    const result = db.prepare('INSERT INTO users (name, email, password, role, parish, organisation) VALUES (?,?,?,?,?,?)').run(name, email.toLowerCase(), hash, role, parish || null, organisation || null);
    db.prepare(`INSERT INTO audit_log (user_id, action, details) VALUES (?, 'USER_CREATED', ?)`).run(req.user.id, `User: ${email}`);
    res.json({ id: result.lastInsertRowid, message: 'User created' });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: 'Email already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id/toggle', authenticate, requireRole('nla_admin'), (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  db.prepare('UPDATE users SET active = ? WHERE id = ?').run(user.active ? 0 : 1, req.params.id);
  res.json({ success: true });
});

module.exports = router;
