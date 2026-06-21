// Integration test: exercises the actual Express app against a real MySQL
// instance (the test container the Jenkinsfile spins up on port 3307).
//
// IMPORTANT -- one required refactor in server.js for this to work:
// server.js currently (per package.json) both defines routes AND calls
// app.listen(). Split that into two files so the app object is importable
// without binding a port during tests:
//
//   app.js:                              server.js:
//   const express = require('express');  const app = require('./app');
//   const app = express();                const PORT = process.env.PORT || 3000;
//   // ...your existing routes...          app.listen(PORT, () => {
//   module.exports = app;                    console.log(`Listening on ${PORT}`);
//                                          });
//
// Swap the route path below ('/') and assertions for whatever your real
// resume form route actually is -- I didn't have visibility into the exact
// server.js contents when writing this.

const request = require('supertest');
const app = require('../../app'); // see refactor note above

describe('Resume app integration', () => {
  test('GET / returns the resume form page', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
  });

  // Example for a form submission route -- adjust path/fields to match yours
  test.skip('POST /submit-resume stores a new resume in MySQL', async () => {
    const res = await request(app)
      .post('/submit-resume')
      .send({ name: 'Charles', email: 'charles@example.com' });
    expect(res.status).toBe(200);
    // Optionally query mysql2 directly here to assert the row was inserted
  });
});
