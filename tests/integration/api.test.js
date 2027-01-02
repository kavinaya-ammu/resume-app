// Integration test: exercises the actual Express app against a real MySQL
// instance (the test container the Jenkinsfile spins up on port 3307).
// Uses the real routes from app.js: GET /, GET /profiles, POST /api/submit,
// GET /api/profiles, DELETE /api/profiles/:id.

const request = require('supertest');
const app = require('../../app');

describe('Resume app integration', () => {
  test('GET / returns the resume form page', async () => {
    const res = await request(app).get('/');
    if (res.status >= 400) {
      console.error('API error:', res.status, res.body.message);
    }
    expect(res.status).toBe(200);
  });

  test('GET /profiles returns the profiles list page', async () => {
    const res = await request(app).get('/profiles');
    if (res.status >= 400) {
      console.error('API error:', res.status, res.body.message);
    }
    expect(res.status).toBe(200);
  });

  test('POST /api/submit rejects a request missing name and email', async () => {
    const res = await request(app)
      .post('/api/submit')
      .send({ phone: '5551234567' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  let insertedId;

  test('POST /api/submit stores a new profile in MySQL', async () => {
    const res = await request(app)
      .post('/api/submit')
      .send({
        full_name: 'Charles Integration Test',
        email: 'charles.integration@example.com',
        phone: '5551234567',
        location: 'Chennai',
        job_title: 'DevOps Engineer',
        summary: 'Integration test profile',
        skills: 'Jenkins, ArgoCD, Kubernetes',
        experience: '5 years',
        education: 'B.Tech',
        linkedin: 'linkedin.com/in/example',
        github: 'github.com/example'
      });
    if (res.status >= 400) {
      console.error('API error:', res.status, res.body.message);
    }
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    insertedId = res.body.id;
  });

  test('GET /api/profiles includes the newly created profile', async () => {
    const res = await request(app).get('/api/profiles');
    if (res.status >= 400) {
      console.error('API error:', res.status, res.body.message);
    }
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const found = res.body.data.find((p) => p.id === insertedId);
    expect(found).toBeDefined();
    expect(found.email).toBe('charles.integration@example.com');
  });

  test('DELETE /api/profiles/:id removes the test profile', async () => {
    const res = await request(app).delete(`/api/profiles/${insertedId}`);
    if (res.status >= 400) {
      console.error('API error:', res.status, res.body.message);
    }
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

const db = require('../../db');

afterAll((done) => {
  db.end(done);
});
