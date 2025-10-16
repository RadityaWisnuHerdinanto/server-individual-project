process.env.SECRET_KEY = 'testing-secret'
const authentication = require('../middlewares/auth');
const authorization = require('../middlewares/authZ');
const { User, FavoriteCharacter } = require('../models');
const errorHandler = require('../middlewares/errorHandler');
const { signToken } = require('../helpers/jwt');
// const { User, FavoriteCharacter } = require('../models');

describe('Authentication Middleware', () => {
  it('should call next if token valid', async () => {
    const user = await User.create({ username: 'testAuth', email: 'auth@mail.com', password: '12345' });
    const token = signToken({ id: user.id, email: user.email });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {};
    const next = jest.fn();

    await authentication(req, res, next);
    expect(req.loginInfo).toMatchObject({ id: user.id, email: user.email });
    expect(next).toHaveBeenCalled();
  });

  it('should throw Unauthorized if no token', async () => {
    const req = { headers: {} };
    const res = {};
    const next = jest.fn();

    await authentication(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ name: 'Unauthorized' }));
  });
});

describe('Authorization Middleware', () => {
  let user, otherUser, favChar;

  beforeAll(async () => {
    user = await User.create({ username: 'user1', email: 'user1@mail.com', password: '12345' });
    otherUser = await User.create({ username: 'user2', email: 'user2@mail.com', password: '12345' });
    favChar = await FavoriteCharacter.create({ UserId: user.id, CharacterId: 1, level: 10 });
  });

  it('should call next if user owns favorite', async () => {
    const req = { loginInfo: { id: user.id }, params: { characterId: favChar.CharacterId } };
    const res = {};
    const next = jest.fn();

    await authorization(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('should throw NotFound if favorite does not exist', async () => {
    const req = { loginInfo: { id: user.id }, params: { characterId: 9999 } };
    const res = {};
    const next = jest.fn();

    await authorization(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ name: 'NotFound' }));
  });

  it('should throw Forbidden if user does not own favorite', async () => {
    const req = { loginInfo: { id: otherUser.id }, params: { characterId: favChar.CharacterId } };
    const res = {};
    const next = jest.fn();

    await authorization(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ name: 'Forbidden' }));
  });
});

describe('Error Handler Middleware', () => {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const next = jest.fn();

  it.each([
    ['Level can not be undefined', 400],
    ['Conflict', 409],
    ['SequelizeValidationError', 400],
    ['SequelizeUniqueConstraintError', 400],
    ['SequelizeDatabaseError', 400],
    ['BadRequest', 400],
    ['LoginError', 401],
    ['Unauthorized', 401],
    ['JsonWebTokenError', 401],
    ['Forbidden', 403],
    ['NotFound', 404],
    ['RandomError', 500]
  ])('handles %s error', (name, status) => {
    errorHandler({ name }, {}, res, next);
    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: expect.any(String) }));
  });
});
