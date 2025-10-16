const request = require('supertest');
const app = require('../app');
const { sequelize, User, FavoriteCharacter } = require('../models');
const { queryInterface } = sequelize;
const { signToken } = require('../helpers/jwt');

let tokenUser1;
let tokenUser2;
let favCharacterId = 1; // pretend character id from external API

beforeAll(async () => {
  // create two users
  await queryInterface.bulkInsert('Users', [
    {
      username: 'fav1',
      email: 'fav1@mail.com',
      password: '12345',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      username: 'fav2',
      email: 'fav2@mail.com',
      password: '12345',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ], {});

  const u1 = await User.findOne({ where: { email: 'fav1@mail.com' } });
  const u2 = await User.findOne({ where: { email: 'fav2@mail.com' } });

  tokenUser1 = signToken({ id: u1.id, email: u1.email });
  tokenUser2 = signToken({ id: u2.id, email: u2.email });
});

afterAll(async () => {
  await queryInterface.bulkDelete('FavoriteCharacters', null, {
    truncate: true,
    cascade: true,
    restartIdentity: true
  });
  await queryInterface.bulkDelete('Users', null, {
    truncate: true,
    cascade: true,
    restartIdentity: true
  });
  await sequelize.close();
});

describe('FAVORITES endpoints', () => {
  describe('GET /favorite-characters (empty)', () => {
    it('200 - returns empty array when none', async () => {
      const res = await request(app)
        .get('/favorite-characters')
        .set('Authorization', `Bearer ${tokenUser1}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('401 - unauthorized without token', async () => {
      const res = await request(app).get('/favorite-characters');
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('POST /favorite-characters/:characterId', () => {
    it('201 - add favorite successfully', async () => {
      const res = await request(app)
        .post(`/favorite-characters/${favCharacterId}`)
        .set('Authorization', `Bearer ${tokenUser1}`);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('UserId');
      expect(res.body).toHaveProperty('CharacterId', favCharacterId);

      favCharacterId = res.body.id;
    });

    it('409 - duplicate favorite should be rejected', async () => {
      // pastikan favorite pertama sudah dibuat
      await request(app)
        .post(`/favorite-characters/${favCharacterId}`)
        .set('Authorization', `Bearer ${tokenUser1}`);

      // coba POST lagi dengan favorite yang sama
      const res = await request(app)
        .post(`/favorite-characters/${favCharacterId}`)
        .set('Authorization', `Bearer ${tokenUser1}`);

      expect(res.status).toBe(409);  // fixed: langsung cek 409
      expect(res.body).toHaveProperty('message');
    });


    it('401 - unauthorized with invalid token', async () => {
      const res = await request(app)
        .post(`/favorite-characters/999`)
        .set('Authorization', 'Bearer invalidtoken');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('PATCH /favorite-characters/:characterId', () => {
    it('200 - update level successfully', async () => {
      const res = await request(app)
        .patch(`/favorite-characters/${favCharacterId}`)
        .set('Authorization', `Bearer ${tokenUser1}`)
        .send({ level: 80 });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('level');
      expect(res.body.level).toBe(80);
    });

    it('400 - missing level', async () => {
      const res = await request(app)
        .patch(`/favorite-characters/${favCharacterId}`)
        .set('Authorization', `Bearer ${tokenUser1}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('404 - not found when other user tries to update', async () => {
      const res = await request(app)
        .patch(`/favorite-characters/${9999}`)
        .set('Authorization', `Bearer ${tokenUser1}`)
        .send({ level: 50 });

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('DELETE /favorite-characters/:characterId', () => {
    it('200 - delete favorite successfully', async () => {
      const res = await request(app)
        .delete(`/favorite-characters/${favCharacterId}`)
        .set('Authorization', `Bearer ${tokenUser1}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('message');
    });

    it('404 - delete not found', async () => {
      const res = await request(app)
        .delete(`/favorite-characters/9999`)
        .set('Authorization', `Bearer ${tokenUser1}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('message');
    });

    it('401 - unauthorized without token', async () => {
      const res = await request(app)
        .delete(`/favorite-characters/${favCharacterId}`);

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });
  });
});
