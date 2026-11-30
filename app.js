// 1. Load Express
const express = require('express');

require('dotenv').config(); // Load environment variables from .env file

const path = require('path');


// 2. Create the application (this IS your server)
const app = express();

// 3. Choose the port (the "door number")
const PORT = process.env.PORT || 3001;

app.use(express.static(path.join(__dirname, 'public'))); // Middleware to serve static files from the "public" directory
app.use(express.urlencoded({ extended: true }));  // Middleware to parse URL-encoded bodies (for form submissions)

// 4. Define a route: what to do when someone asks for the home page
app.get('/', (req, res) => {
  res.send('<h1>Hello from my Express server!</h1>');
});

// //1. Show the form
app.get('/register', (req, res) => {

    res.sendFile(path.join(__dirname, 'register.html'));
});

// // 2. Receive the form
// app.post('/students', (req, res) => {
//   console.log(req.body);                   // { fullName: 'Alice', email: 'alice@example.com' }

//   const { fullName, email } = req.body;    // take the values out of the object

//   res.send(`<h1>Thank you, ${fullName}!</h1><p>We will write to ${email}.</p>`);
// });




const students = [];                       // data kept in memory for now

app.post('/students', (req, res) => {
  const { fullName, email } = req.body;
  students.push({ id: students.length + 1, fullName, email });
  res.redirect('/students');               // 2. redirect instead of showing a page
});

app.get('/students', (req, res) => {       // 3-4. the browser asks for the list
  let html = '<h1>Students</h1><ul>';
  for (const s of students) {
    html += `<li>${s.fullName} (${s.email})</li>`;
  }
  html += '</ul><a href="/register">Add another</a>';
  res.send(html);
});


app.use((req, res) => {
    res.status(404).send('<h1>404</h1><p>Sorry, this page does not exist.</p>');
});

// 5. Start listening for requests
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
