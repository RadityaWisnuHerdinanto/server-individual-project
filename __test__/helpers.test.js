require('dotenv').config();
const { hash, compare } = require('../helpers/bcrypt');
const { signToken, verifyToken } = require('../helpers/jwt');

describe('Bcrypt Helper', () => {
  it('should hash a password and compare successfully', () => {
    const password = '12345';
    const hashed = hash(password);

    // pastiin hasil hash-nya string dan beda dari password mentah
    expect(typeof hashed).toBe('string');
    expect(hashed).not.toBe(password);

    // compare true untuk password benar
    expect(compare(password, hashed)).toBe(true);

    // compare false untuk password salah
    expect(compare('salah', hashed)).toBe(false);
  });
});

describe('JWT Helper', () => {
  it('should sign and verify token correctly', () => {
    const payload = { id: 1, email: 'a@mail.com' };

    const token = signToken(payload);
    expect(typeof token).toBe('string');

    const decoded = verifyToken(token);
    expect(decoded).toMatchObject(payload);
  });

  it('should throw error for invalid token', () => {
    expect(() => verifyToken('invalidtoken')).toThrow();
  });
});
