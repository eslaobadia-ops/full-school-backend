/**
 * Jaycrest Group of School - Development Backend (server.js)
 * - Serves static frontend from /public
 * - Simple JSON DB using lowdb (db.json)
 * - Auth: register/login with bcrypt + JWT
 * - Endpoints: /api/register, /api/login, /api/profile, /api/students (admin), /api/results, /api/payment (mock)
 *
 * IMPORTANT: This is a scaffold for development. Replace JWT secret and run behind HTTPS in production.
 */
const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Low, JSONFile } = require('lowdb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';

// LowDB setup
const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter);

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize DB if empty
async function initDB(){
  await db.read();
  db.data = db.data || { users: [], students: [], results: [], payments: [] };
  // create default admin if not exists
  if(!db.data.users.find(u => u.role === 'admin')){
    const hashed = bcrypt.hashSync('Admin@123', 10);
    db.data.users.push({ id: nanoid(), name: 'Admin', email: 'admin@jaycrest.edu', password: hashed, role: 'admin' });
  }
  await db.write();
}
initDB();

// Helper: authenticate middleware
function authMiddleware(req, res, next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ error: 'Missing Authorization header' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch(e){
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Register
app.post('/api/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if(!name || !email || !password) return res.status(400).json({ error: 'name, email and password required' });
  await db.read();
  const exists = db.data.users.find(u => u.email === email);
  if(exists) return res.status(400).json({ error: 'User already exists' });
  const hashed = bcrypt.hashSync(password, 10);
  const newUser = { id: nanoid(), name, email, password: hashed, role: role || 'student' };
  db.data.users.push(newUser);
  await db.write();
  res.json({ message: 'Registered', user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
});

// Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  await db.read();
  const user = db.data.users.find(u => u.email === email);
  if(!user) return res.status(400).json({ error: 'Invalid credentials' });
  const ok = bcrypt.compareSync(password, user.password);
  if(!ok) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// Profile
app.get('/api/profile', authMiddleware, async (req, res) => {
  await db.read();
  const user = db.data.users.find(u => u.id === req.user.id);
  if(!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

// Admin: list students
app.get('/api/students', authMiddleware, async (req, res) => {
  if(req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access only' });
  await db.read();
  res.json(db.data.students);
});

// Admin: create student
app.post('/api/students', authMiddleware, async (req, res) => {
  if(req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access only' });
  const { admissionNumber, name, class: studentClass } = req.body;
  if(!admissionNumber || !name) return res.status(400).json({ error: 'admissionNumber and name required' });
  await db.read();
  const student = { id: nanoid(), admissionNumber, name, class: studentClass || 'N/A' };
  db.data.students.push(student);
  await db.write();
  res.json(student);
});

// Results: public checker by admissionNumber & dob
app.get('/api/results/:admissionNumber', async (req, res) => {
  const adm = req.params.admissionNumber;
  await db.read();
  const results = db.data.results.filter(r => r.admissionNumber === adm);
  if(results.length === 0) return res.status(404).json({ error: 'No results found' });
  res.json(results);
});

// Payment (mock): record a payment and return a mock receipt
app.post('/api/payment', authMiddleware, async (req, res) => {
  const { amount, purpose } = req.body;
  if(!amount || !purpose) return res.status(400).json({ error: 'amount and purpose required' });
  await db.read();
  const payment = { id: nanoid(), userId: req.user.id, amount, purpose, timestamp: Date.now(), status: 'success', reference: 'JAYCREST-' + nanoid(6).toUpperCase() };
  db.data.payments.push(payment);
  await db.write();
  res.json({ message: 'Payment recorded (mock)', payment });
});

// Add sample result (admin)
app.post('/api/results', authMiddleware, async (req, res) => {
  if(req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const { admissionNumber, term, year, grades } = req.body;
  if(!admissionNumber || !grades) return res.status(400).json({ error: 'admissionNumber and grades required' });
  await db.read();
  const entry = { id: nanoid(), admissionNumber, term: term||'First', year: year||new Date().getFullYear(), grades };
  db.data.results.push(entry);
  await db.write();
  res.json(entry);
});

// Fallback: serve index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('Jaycrest backend running on port', PORT);
  console.log('Default admin credentials -> email: admin@jaycrest.edu | password: Admin@123');
});