const prisma = require('../config/database');

/**
 * GET /api/user/profile
 * Get the current user's profile with emergency contacts.
 */
async function getProfile(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        phone: true,
        bloodGroup: true,
        allergies: true,
        insuranceInfo: true,
        role: true,
        createdAt: true,
        contacts: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/user/profile
 * Update the current user's profile.
 */
async function updateProfile(req, res, next) {
  try {
    const { name, bloodGroup, allergies, insuranceInfo, contacts } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: name || undefined,
        bloodGroup: bloodGroup || undefined,
        allergies: allergies || undefined,
        insuranceInfo: insuranceInfo || undefined,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        bloodGroup: true,
        allergies: true,
        insuranceInfo: true,
        role: true,
      },
    });

    // If contacts provided, replace all emergency contacts
    if (contacts && Array.isArray(contacts)) {
      await prisma.emergencyContact.deleteMany({
        where: { userId: req.user.id },
      });

      if (contacts.length > 0) {
        await prisma.emergencyContact.createMany({
          data: contacts.map((c) => ({
            userId: req.user.id,
            name: c.name,
            phone: c.phone,
            relation: c.relation || null,
          })),
        });
      }
    }

    const updatedUser = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        phone: true,
        bloodGroup: true,
        allergies: true,
        insuranceInfo: true,
        role: true,
        contacts: true,
      },
    });

    res.json({ message: 'Profile updated.', user: updatedUser });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile };
