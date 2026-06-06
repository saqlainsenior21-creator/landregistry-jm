const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db } = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'landregistry-dev-secret';

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role, parish: user.parish }, JWT_SECRET, { expiresIn: '12h' });
}

function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

function setupAuthRoutes(app) {
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND active = 1').get(email.toLowerCase().trim());
    if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });
    db.prepare(`INSERT INTO audit_log (user_id, action, details) VALUES (?, 'LOGIN', ?)`).run(user.id, `Login: ${user.email}`);
    res.json({ token: generateToken(user), user: { id: user.id, name: user.name, email: user.email, role: user.role, parish: user.parish, organisation: user.organisation } });
  });

  app.get('/api/auth/me', authenticate, (req, res) => {
    const user = db.prepare('SELECT id, name, email, role, parish, organisation FROM users WHERE id = ?').get(req.user.id);
    res.json(user);
  });

  app.post('/api/auth/change-password', authenticate, (req, res) => {
    const { current_password, new_password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!bcrypt.compareSync(current_password, user.password)) return res.status(400).json({ error: 'Incorrect current password' });
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(bcrypt.hashSync(new_password, 10), req.user.id);
    res.json({ success: true });
  });
}

module.exports = { authenticate, requireRole, setupAuthRoutes };
