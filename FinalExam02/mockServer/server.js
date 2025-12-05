
const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// --- In-memory store for registered users (for demo only) ---
const users = new Map(); // key: username, value: { id, username, email }


app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
// 1. Register Endpoint (REQUIRED by your k6 test)
app.post('/user/register/', (req, res) => {
  const { username, password, email } = req.body || {};

  // Basic validation
  if (!username || !password || !email) {
    return res.status(400).json({ error: 'Missing username, password, or email' });
  }

  // Conflict if user already exists
  if (users.has(username)) {
    return res.status(409).json({ error: 'User already exists' });
  }

  // Create user
  const id = users.size + 1;
  users.set(username, { id, username, email });

  console.log(`Registered user: ${username} (id=${id})`);
  // Mimic test-api.k6.io style: 201 + id
  return res.status(201).json({ id, username, email });
});

// 2. Mock Login Endpoint
app.post('/auth/token/login/', (req, res) => {
  const { username, password } = req.body || {};
  if (username && password) {
    console.log(`User ${username} logged in.`);
    return res.status(200).json({ access: 'fake-jwt-token-12345' });
  } else {
    return res.status(400).json({ error: 'Missing credentials' });
  }
});

// 3. Mock Create Crocodile Endpoint
app.post('/my/crocodiles/', (req, res) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    console.log('New crocodile created!');
    return res.status(201).json({
      id: Math.floor(Math.random() * 1000),
      name: req.body.name || 'New Croc',
      sex: req.body.sex || 'M',
      date_of_birth: req.body.date_of_birth || '2020-01-01',
    });
  } else {
    return res.status(401).json({ detail: 'Authentication credentials were not provided.' });
  }
});

// 4. Mock Logout
app.post('/auth/token/logout/', (req, res) => {
  console.log('User logged out.');
  return res.status(200).json({ message: 'Successfully logged out' });
});

app.listen(PORT, () => {
  console.log(`Mock API Server running at http://localhost:${PORT}`);
});