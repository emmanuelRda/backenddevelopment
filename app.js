// 1. Load modules
const express = require('express');
require('dotenv').config();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// 2. Configure EJS View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 3. Application-level & Built-in Middleware (Order matters!)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method}  ${req.url}`);
  res.locals.appName = 'Student System';
  res.locals.currentYear = new Date().getFullYear();
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// 4. In-memory student data (matches your HTML fields)
let students = [
  { id: 1, fullName: 'Alice Uwase', email: 'alice@example.com', phone: '0788000001', dob: '2003-05-14', level: 2, gender: 'Female', address: 'Kigali, Rwanda' },
  { id: 2, fullName: 'Eric Mugabo', email: 'eric@example.com', phone: '0788000002', dob: '2002-09-20', level: 3, gender: 'Male', address: 'Huye, Rwanda' }
];
let nextId = 3;

// Validation helper
function validateStudent(data, ignoreId = null) {
  const errors = [];
  if (!data.fullName || data.fullName.trim().length < 2) errors.push('Full name must be at least 2 characters.');
  if (!data.email || !data.email.includes('@')) errors.push('A valid email is required.');
  const dup = students.find(s => s.email.toLowerCase() === (data.email || '').trim().toLowerCase() && s.id !== ignoreId);
  if (dup) errors.push('This email is already registered.');
  const lvl = Number(data.level);
  if (![1, 2, 3, 4].includes(lvl)) errors.push('Please choose a valid year (1 to 4).');
  return errors;
}

// 5. Routes

// Home page
app.get('/', (req, res) => {
  res.render('index', { title: 'Home', active: 'home', totalStudents: students.length });
});

// List & Search students
app.get('/students', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  const list = q
    ? students.filter(s => s.fullName.toLowerCase().includes(q) || s.email.toLowerCase().includes(q))
    : students;

  res.render('students', {
    title: 'Students',
    active: 'students',
    students: list,
    q: req.query.q || '',
    success: req.query.saved ? 'Student saved successfully.' : null,
    error: null
  });
});

// Show Register form
app.get('/register', (req, res) => {
  res.render('register', { title: 'Register', active: 'register', form: {}, error: null });
});

// Handle Register form submission (CREATE)
app.post('/students', (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length > 0) {
    return res.status(400).render('register', {
      title: 'Register',
      active: 'register',
      form: req.body,
      error: errors.join(' ')
    });
  }

  students.push({
    id: nextId++,
    fullName: req.body.fullName.trim(),
    email: req.body.email.trim(),
    phone: (req.body.phone || '').trim(),
    dob: req.body.dob || '',
    level: Number(req.body.level),
    gender: req.body.gender || '',
    address: (req.body.address || '').trim()
  });

  res.redirect('/students?saved=1');
});

// Show Edit form
app.get('/students/:id/edit', (req, res, next) => {
  const student = students.find(s => s.id === Number(req.params.id));
  if (!student) return next(); // Passes to 404 handler if student not found
  res.render('edit', { title: 'Edit Student', active: 'students', student, error: null });
});

// Handle Edit form submission (UPDATE)
app.post('/students/:id', (req, res, next) => {
  const id = Number(req.params.id);
  const index = students.findIndex(s => s.id === id);
  if (index === -1) return next();

  const errors = validateStudent(req.body, id);
  if (errors.length > 0) {
    return res.status(400).render('edit', {
      title: 'Edit Student',
      active: 'students',
      student: { ...req.body, id },
      error: errors.join(' ')
    });
  }

  students[index] = {
    id,
    fullName: req.body.fullName.trim(),
    email: req.body.email.trim(),
    phone: (req.body.phone || '').trim(),
    dob: req.body.dob || '',
    level: Number(req.body.level),
    gender: req.body.gender || '',
    address: (req.body.address || '').trim()
  };

  res.redirect('/students?saved=1');
});

// Handle Delete action (DELETE)
app.post('/students/:id/delete', (req, res) => {
  students = students.filter(s => s.id !== Number(req.params.id));
  res.redirect('/students?saved=1');
});

// 6. 404 Handler (After all routes)
app.use((req, res) => {
  res.status(404).render('404', { title: 'Not Found', active: '' });
});

// 7. Error Handler (Always last)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('<h1>500</h1><p>Something went wrong on the server.</p>');
});

// 8. Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
