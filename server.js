const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const os = require('os');
const SampleData = require('./public/js/sampleData');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'data', 'database.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Database helper functions
function initDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = SampleData.getInitialDataset();
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    console.log('Seeded database.json with sample JSS 1 broadsheet data.');
  }
}

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      initDatabase();
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading database file:', err);
    return SampleData.getInitialDataset();
  }
}

function saveDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing database file:', err);
    return false;
  }
}

// Ensure database exists on launch
initDatabase();

// --- REST API ENDPOINTS ---

// GET full state
app.get('/api/data', (req, res) => {
  const db = readDb();
  res.json({ success: true, data: db });
});

// Update school settings
app.post('/api/school', (req, res) => {
  const db = readDb();
  db.school = { ...db.school, ...req.body };
  saveDb(db);
  res.json({ success: true, school: db.school });
});

// Create or update class
app.post('/api/classes', (req, res) => {
  const db = readDb();
  const classItem = req.body;
  if (!classItem.id) {
    classItem.id = 'class-' + Date.now();
    classItem.createdDate = new Date().toISOString();
    db.classes.push(classItem);
  } else {
    const idx = db.classes.findIndex(c => c.id === classItem.id);
    if (idx !== -1) {
      db.classes[idx] = { ...db.classes[idx], ...classItem };
    } else {
      db.classes.push(classItem);
    }
  }
  saveDb(db);
  res.json({ success: true, class: classItem });
});

// Delete class
app.delete('/api/classes/:id', (req, res) => {
  const db = readDb();
  const classId = req.params.id;
  db.classes = db.classes.filter(c => c.id !== classId);
  db.students = db.students.filter(s => s.classId !== classId);
  saveDb(db);
  res.json({ success: true });
});

// Add or update student
app.post('/api/students', (req, res) => {
  const db = readDb();
  const payload = req.body;

  if (Array.isArray(payload)) {
    // Bulk add
    payload.forEach(item => {
      if (!item.id) item.id = 'stu-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
      const existingIdx = db.students.findIndex(s => s.id === item.id);
      if (existingIdx !== -1) {
        db.students[existingIdx] = { ...db.students[existingIdx], ...item };
      } else {
        db.students.push(item);
      }
    });
  } else {
    // Single add
    if (!payload.id) payload.id = 'stu-' + Date.now();
    const existingIdx = db.students.findIndex(s => s.id === payload.id);
    if (existingIdx !== -1) {
      db.students[existingIdx] = { ...db.students[existingIdx], ...payload };
    } else {
      db.students.push(payload);
    }
  }

  saveDb(db);
  res.json({ success: true, students: db.students });
});

// Delete student
app.delete('/api/students/:id', (req, res) => {
  const db = readDb();
  const studentId = req.params.id;
  db.students = db.students.filter(s => s.id !== studentId);
  if (db.scores && db.scores[studentId]) {
    delete db.scores[studentId];
  }
  saveDb(db);
  res.json({ success: true });
});

// Save scores batch or single
app.post('/api/scores', (req, res) => {
  const db = readDb();
  const { studentId, subjectId, scores, batch } = req.body;

  if (!db.scores) db.scores = {};

  if (batch && typeof batch === 'object') {
    // Format: { [studentId]: { [subjectId]: { ca1, ca2, exam, isExempt } } }
    Object.keys(batch).forEach(sId => {
      if (!db.scores[sId]) db.scores[sId] = {};
      Object.keys(batch[sId]).forEach(subId => {
        db.scores[sId][subId] = batch[sId][subId];
      });
    });
  } else if (studentId && subjectId && scores) {
    if (!db.scores[studentId]) db.scores[studentId] = {};
    db.scores[studentId][subjectId] = scores;
  }

  saveDb(db);
  res.json({ success: true });
});

// Add or update subjects
app.post('/api/subjects', (req, res) => {
  const db = readDb();
  const subject = req.body;
  if (!subject.id) subject.id = 'subj-' + Date.now();
  const idx = db.subjects.findIndex(s => s.id === subject.id);
  if (idx !== -1) {
    db.subjects[idx] = { ...db.subjects[idx], ...subject };
  } else {
    db.subjects.push(subject);
  }
  saveDb(db);
  res.json({ success: true, subjects: db.subjects });
});

// Reset to authentic sample broadsheet data
app.post('/api/reset-sample', (req, res) => {
  const freshData = SampleData.getInitialDataset();
  saveDb(freshData);
  res.json({ success: true, data: freshData });
});

function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Look for IPv4 and non-internal (skip 127.0.0.1 and APIPA 169.254.x.x)
      if (iface.family === 'IPv4' && !iface.internal && !iface.address.startsWith('169.254.')) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

app.listen(PORT, '0.0.0.0', () => {
  const localIp = getLocalIpAddress();
  console.log(`====================================================`);
  console.log(`CardSheet Server Active!`);
  console.log(`💻 Laptop:  http://localhost:${PORT}`);
  console.log(`📱 Phone:   http://${localIp}:${PORT}  (on same Wi-Fi)`);
  console.log(`====================================================`);
});
