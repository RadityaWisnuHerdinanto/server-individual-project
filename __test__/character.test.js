jest.mock('axios');
const axios = require('axios');

const request = require('supertest');
const app = require('../app');
const { sequelize } = require('../models');

// mock data for characters
const mockCharacters = [
  { id: 1, name: 'Diluc', vision: 'Pyro' },
  { id: 2, name: 'Klee', vision: 'Pyro' },
];

beforeAll(() => {
  // axios.get will resolve with { data: mockCharacters }
  axios.get.mockResolvedValue({ data: mockCharacters });
});

afterAll(async () => {
  await sequelize.close();
});

describe('GET /characters', () => {
  it('200 - success get characters (mocked axios)', async () => {
    // create a dummy user and token to bypass auth in other tests if needed
    // but /characters requires authentication in your router -> so we need a valid token
    // instead of creating a user here, we can create one quickly
    const { queryInterface } = require('../models').sequelize;
    // insertion of user for token creation (optional here)
    // But simpler: create user via model to get a token from /login flow is already tested.
    // We'll just register and then login to get token:
    await request(app).post('/register').send({
      username: 'charTester',
      email: 'char@test.com',
      password: '12345'
    });

    const login = await request(app).post('/login').send({
      email: 'char@test.com',
      password: '12345'
    });

    const token = login.body.access_token;

    const res = await request(app)
      .get('/characters')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'All Genshin characters');
    expect(res.body).toHaveProperty('data');
    // since axios returns array, data should equal mockCharacters
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('401 - unauthorized when no token', async () => {
    const res = await request(app).get('/characters');
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('message');
  });

  it('500 - internal server error (mock axios failure)', async () => {
    // make axios.get reject to simulate external API error
    axios.get.mockRejectedValueOnce(new Error('gsi down'));

    // login to get token
    await request(app).post('/register').send({
      username: 'charTester2',
      email: 'char2@test.com',
      password: '12345'
    });
    const login = await request(app).post('/login').send({
      email: 'char2@test.com',
      password: '12345'
    });
    const token = login.body.access_token;

    const res = await request(app)
      .get('/characters')
      .set('Authorization', `Bearer ${token}`);

    // depending on controller error -> next(error) -> errorHandler -> 500
    expect([500, 502, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('message');
  });
});
