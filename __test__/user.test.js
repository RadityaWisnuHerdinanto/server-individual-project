const request = require('supertest');
const app = require('../app');
const { sequelize, User } = require('../models');
const { queryInterface } = sequelize;

afterAll(async () => {
  // Hapus semua data user setelah testing
  await queryInterface.bulkDelete('Users', null, {
    truncate: true,
    cascade: true,
    restartIdentity: true,
  });
  await sequelize.close();
});

describe('AUTH - /register & /login', () => {
  describe('POST /register', () => {
    it('201 - success register', async () => {
      const res = await request(app)
        .post('/register')
        .send({
          username: 'tester',
          email: 'tester@mail.com',
          password: '12345'
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id', expect.any(Number));
      expect(res.body).toHaveProperty('email', 'tester@mail.com');
    });

    it('400 - Username required', async () => {
      const res = await request(app)
        .post('/register')
        .send({
          username: '',
          email: 'a@mail.com',
          password: '12345'
        });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('400 - Invalid email format', async () => {
      const res = await request(app)
        .post('/register')
        .send({
          username: 'u',
          email: 'invalid-email',
          password: '12345'
        });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('400/409 - Email already taken (duplicate)', async () => {
      // coba register email yang sama lagi
      const res = await request(app)
        .post('/register')
        .send({
          username: 'tester2',
          email: 'tester@mail.com',
          password: '12345'
        });

      const okStatuses = [400, 409];
      expect(okStatuses).toContain(res.status);
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('POST /login', () => {
    it('200 - success login', async () => {
      const res = await request(app)
        .post('/login')
        .send({
          email: 'tester@mail.com',
          password: '12345'
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('access_token', expect.any(String));
    });

    it('400 - missing email or password', async () => {
      const res = await request(app)
        .post('/login')
        .send({ email: '', password: '' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('401 - invalid email', async () => {
      const res = await request(app)
        .post('/login')
        .send({ email: 'notexists@mail.com', password: 'whatever' });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });

    it('401 - invalid password', async () => {
      const res = await request(app)
        .post('/login')
        .send({ email: 'tester@mail.com', password: 'wrongpass' });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });
  });
});
