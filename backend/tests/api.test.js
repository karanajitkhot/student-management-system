process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_minimum_32_characters_long_12345';
process.env.COOKIE_NAME = 'sms_token';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_DB_NAME = 'studentDB';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const Student = require('../models/Student');
const User = require('../models/User');

let mongoServer;

const aliceAgent = request.agent(app);
const bobAgent = request.agent(app);

let aliceStudentId;
let bobStudentId;

describe('Student Management System API Integration Tests', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'studentDB',
        launchTimeout: 60000,
      },
    });
    await connectDB(mongoServer.getUri());
    await Promise.all([User.init(), Student.init()]);
  });

  after(async () => {
    await disconnectDB();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns ok and connected database status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.database, 'connected');
  });

  it('blocks unauthenticated access to private endpoints', async () => {
    const meRes = await request(app).get('/api/auth/me');
    const studentsRes = await request(app).get('/api/students');
    const statsRes = await request(app).get('/api/dashboard/stats');

    assert.equal(meRes.status, 401);
    assert.equal(studentsRes.status, 401);
    assert.equal(statsRes.status, 401);
  });

  it('rejects weak password and mismatched confirmPassword on registration', async () => {
    const weakRes = await request(app).post('/api/auth/register').send({
      name: 'Weak User',
      email: 'weak@example.com',
      password: 'weak',
      confirmPassword: 'weak',
    });
    assert.equal(weakRes.status, 400);

    const mismatchRes = await request(app).post('/api/auth/register').send({
      name: 'Mismatch User',
      email: 'mismatch@example.com',
      password: 'Password123',
      confirmPassword: 'Password456',
    });
    assert.equal(mismatchRes.status, 400);
  });

  it('registers Alice and sets HTTP-only JWT cookie without exposing password', async () => {
    const res = await aliceAgent.post('/api/auth/register').send({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'alice@example.com');
    assert.equal(res.body.data.user.password, undefined);
    assert.equal(res.body.data.token, undefined);

    const cookies = res.headers['set-cookie'];
    assert.ok(cookies && cookies.length > 0);
    assert.match(cookies[0], /HttpOnly/i);
    assert.match(cookies[0], /sms_token=/);
  });

  it('prevents duplicate email registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Duplicate',
      email: 'alice@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('returns current user on GET /api/auth/me', async () => {
    const res = await aliceAgent.get('/api/auth/me');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.name, 'Alice Johnson');
    assert.equal(res.body.data.user.password, undefined);
  });

  it('rejects expired JWT cookie on protected route', async () => {
    const expiredToken = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString() },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`sms_token=${expiredToken}`]);
    assert.equal(res.status, 401);
    assert.match(res.body.message, /expired/i);
  });

  it('logs out Alice and clears cookie', async () => {
    const res = await aliceAgent.post('/api/auth/logout');
    assert.equal(res.status, 200);

    const meRes = await aliceAgent.get('/api/auth/me');
    assert.equal(meRes.status, 401);
  });

  it('rejects invalid login credentials', async () => {
    const res = await aliceAgent.post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword1',
    });
    assert.equal(res.status, 401);
  });

  it('logs in Alice with valid credentials', async () => {
    const res = await aliceAgent.post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, 'alice@example.com');
  });

  it('creates student records for Alice and blocks duplicate roll numbers', async () => {
    const createRes = await aliceAgent.post('/api/students').send({
      fullName: 'Aarav Sharma',
      email: 'aarav@university.edu',
      rollNumber: 'cs-101',
      phone: '+91 9876543210',
      course: 'B.Tech',
      department: 'Computer Science',
      academicYear: '2025-2026',
      semester: 'Semester 4',
      status: 'Active',
    });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.student.rollNumber, 'CS-101');
    aliceStudentId = createRes.body.data.student._id;

    // Duplicate roll number for same owner
    const dupRes = await aliceAgent.post('/api/students').send({
      fullName: 'Duplicate Student',
      email: 'dup@university.edu',
      rollNumber: 'CS-101',
      phone: '+91 9876543219',
      course: 'B.Tech',
      department: 'Computer Science',
      academicYear: '2025-2026',
      semester: 'Semester 2',
      status: 'Active',
    });
    assert.equal(dupRes.status, 409);

    // Add second student (Inactive, different department)
    const secondRes = await aliceAgent.post('/api/students').send({
      fullName: 'Priya Nair',
      email: 'priya@university.edu',
      rollNumber: 'EC-201',
      phone: '+91 9123456780',
      course: 'M.Sc',
      department: 'Data Science',
      academicYear: '2025-2026',
      semester: 'Semester 2',
      status: 'Inactive',
    });
    assert.equal(secondRes.status, 201);
  });

  it('registers Bob and allows same roll number for a different owner', async () => {
    const regRes = await bobAgent.post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    assert.equal(regRes.status, 201);

    const createRes = await bobAgent.post('/api/students').send({
      fullName: 'Bob Student',
      email: 'bobstudent@university.edu',
      rollNumber: 'CS-101',
      phone: '+91 9999999999',
      course: 'BCA',
      department: 'Computer Applications',
      academicYear: '2025-2026',
      semester: 'Semester 1',
      status: 'Active',
    });
    assert.equal(createRes.status, 201);
    bobStudentId = createRes.body.data.student._id;
  });

  it('enforces strict cross-user ownership isolation', async () => {
    const getBobAsAlice = await aliceAgent.get(`/api/students/${bobStudentId}`);
    const updateBobAsAlice = await aliceAgent
      .put(`/api/students/${bobStudentId}`)
      .send({ fullName: 'Hacked' });
    const deleteBobAsAlice = await aliceAgent.delete(`/api/students/${bobStudentId}`);

    assert.equal(getBobAsAlice.status, 404);
    assert.equal(updateBobAsAlice.status, 404);
    assert.equal(deleteBobAsAlice.status, 404);

    // Ensure Bob's student record is completely unchanged
    const bobRead = await bobAgent.get(`/api/students/${bobStudentId}`);
    assert.equal(bobRead.status, 200);
    assert.equal(bobRead.body.data.student.fullName, 'Bob Student');
  });

  it('handles invalid MongoDB ID cleanly', async () => {
    const res = await aliceAgent.get('/api/students/not-a-valid-id');
    assert.equal(res.status, 400);
  });

  it('supports search, filtering, sorting and pagination', async () => {
    const searchRes = await aliceAgent.get('/api/students?search=aarav');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.students.length, 1);
    assert.equal(searchRes.body.data.students[0].rollNumber, 'CS-101');

    const statusRes = await aliceAgent.get('/api/students?status=Inactive');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.students.length, 1);
    assert.equal(statusRes.body.data.students[0].fullName, 'Priya Nair');

    const courseRes = await aliceAgent.get('/api/students?course=B.Tech&sortBy=fullName&sortOrder=asc');
    assert.equal(courseRes.status, 200);
    assert.equal(courseRes.body.meta.total, 1);

    const pageRes = await aliceAgent.get('/api/students?page=1&limit=1');
    assert.equal(pageRes.status, 200);
    assert.equal(pageRes.body.data.students.length, 1);
    assert.equal(pageRes.body.meta.total, 2);
    assert.equal(pageRes.body.meta.totalPages, 2);
    assert.equal(pageRes.body.meta.hasNextPage, true);
  });

  it('returns accurate owner-scoped dashboard statistics', async () => {
    const res = await aliceAgent.get('/api/dashboard/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.summary.totalStudents, 2);
    assert.equal(res.body.data.summary.activeStudents, 1);
    assert.equal(res.body.data.summary.inactiveStudents, 1);
    assert.equal(res.body.data.courseDistribution.length, 2);
    assert.equal(res.body.data.departmentDistribution.length, 2);
    assert.ok(Array.isArray(res.body.data.semesterDistribution));
    assert.equal(res.body.data.recentStudents.length, 2);
  });

  it('exports CSV and enforces owner-scoped bulk status/delete operations', async () => {
    const csvRes = await aliceAgent.get('/api/students/export');
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers['content-type'], /text\/csv/i);
    assert.match(csvRes.text, /Aarav Sharma/);
    assert.doesNotMatch(csvRes.text, /Bob Student/);

    // Attempt bulk status update including Bob's student ID (must ignore Bob's record)
    const bulkStatusRes = await aliceAgent.patch('/api/students/bulk-status').send({
      ids: [aliceStudentId, bobStudentId],
      status: 'Inactive',
    });
    assert.equal(bulkStatusRes.status, 200);
    assert.equal(bulkStatusRes.body.data.modifiedCount, 1);

    const bobCheck = await bobAgent.get(`/api/students/${bobStudentId}`);
    assert.equal(bobCheck.body.data.student.status, 'Active');

    // Restore Alice's student back to Active
    await aliceAgent.patch('/api/students/bulk-status').send({
      ids: [aliceStudentId],
      status: 'Active',
    });

    // Bulk delete ignores Bob's record
    const tempRes = await aliceAgent.post('/api/students').send({
      fullName: 'Temp Student',
      email: 'temp@university.edu',
      rollNumber: 'TMP-999',
      phone: '+91 9000000000',
      course: 'BCA',
      department: 'Computer Applications',
      academicYear: '2025-2026',
      semester: 'Semester 1',
      status: 'Active',
    });
    const tempId = tempRes.body.data.student._id;

    const bulkDelRes = await aliceAgent.post('/api/students/bulk-delete').send({
      ids: [tempId, bobStudentId],
    });
    assert.equal(bulkDelRes.status, 200);
    assert.equal(bulkDelRes.body.data.deletedCount, 1);

    const bobStillExists = await bobAgent.get(`/api/students/${bobStudentId}`);
    assert.equal(bobStillExists.status, 200);
  });

  it('updates and deletes student records', async () => {
    const updateRes = await aliceAgent.put(`/api/students/${aliceStudentId}`).send({
      status: 'Inactive',
      semester: 'Semester 5',
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.student.status, 'Inactive');
    assert.equal(updateRes.body.data.student.semester, 'Semester 5');

    const deleteRes = await aliceAgent.delete(`/api/students/${aliceStudentId}`);
    assert.equal(deleteRes.status, 200);

    const checkRes = await aliceAgent.get(`/api/students/${aliceStudentId}`);
    assert.equal(checkRes.status, 404);

    const statsRes = await aliceAgent.get('/api/dashboard/stats');
    assert.equal(statsRes.body.data.summary.totalStudents, 1);
  });
});

