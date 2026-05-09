const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { generateToken } = require('../middleware/auth');

/**
 * POST /api/auth/register
 * Register a new user.
 */
async function register(req, res, next) {
  try {
    const { name, phone, password, bloodGroup, allergies, insuranceInfo, role, serviceId } = req.body;

    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      return res.status(409).json({ error: 'Phone number already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        phone,
        passwordHash,
        bloodGroup: bloodGroup || null,
        allergies: allergies || null,
        insuranceInfo: insuranceInfo || null,
        role: role || 'user',
        serviceId: serviceId ? parseInt(serviceId) : null,
      },
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        bloodGroup: user.bloodGroup,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 * Login with phone + password.
 */
async function login(req, res, next) {
  try {
    const { phone, password } = req.body;

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid phone number or password.' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid phone number or password.' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        bloodGroup: user.bloodGroup,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
