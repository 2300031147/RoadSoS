const prisma = require('../config/database');
const redis = require('../config/redis');

/**
 * GET /api/services/nearby
 * Find services nearest to a lat/lng within a radius.
 * Query params: lat, lng, radius (meters, default 5000), type (optional)
 */
async function getNearby(req, res, next) {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const radius = parseInt(req.query.radius) || 5000;
    const type = req.query.type || null;

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ error: 'lat and lng are required numeric query parameters.' });
    }

    // Check cache
    const cacheKey = `services:nearby:${lat.toFixed(4)}:${lng.toFixed(4)}:${radius}:${type || 'all'}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({ services: JSON.parse(cached), cached: true });
    }

    // Build the raw query with optional type filter
    let typeFilter = '';
    const params = [lng, lat, lng, lat, radius];

    if (type && ['hospital', 'ambulance', 'police', 'rescue'].includes(type)) {
      typeFilter = 'AND s.type = ?';
      params.push(type);
    }

    const services = await prisma.$queryRawUnsafe(
      `
      SELECT
        s.id, s.name, s.type, s.phone, s.address,
        s.lat, s.lng, s.is_available AS isAvailable,
        ST_Distance_Sphere(
          ST_SRID(POINT(s.lng, s.lat), 4326),
          ST_SRID(POINT(?, ?), 4326)
        ) AS distanceMeters
      FROM services s
      WHERE
        s.is_available = TRUE
        AND ST_Distance_Sphere(
          ST_SRID(POINT(s.lng, s.lat), 4326),
          ST_SRID(POINT(?, ?), 4326)
        ) <= ?
        ${typeFilter}
      ORDER BY distanceMeters ASC
      LIMIT 20
      `,
      ...params
    );

    // Convert Decimal types to numbers for JSON
    const formatted = services.map((s) => ({
      ...s,
      lat: Number(s.lat),
      lng: Number(s.lng),
      distanceMeters: Math.round(Number(s.distanceMeters)),
      isAvailable: Boolean(s.isAvailable),
      etaMinutes: Math.round(Number(s.distanceMeters) / 500), // rough ETA: ~500m/min avg
    }));

    // Cache for 60 seconds
    await redis.setex(cacheKey, 60, JSON.stringify(formatted));

    res.json({ services: formatted, cached: false });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/services
 * List all services (paginated).
 */
async function listAll(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const type = req.query.type || undefined;

    const where = {};
    if (type) where.type = type;

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      prisma.service.count({ where }),
    ]);

    res.json({
      services: services.map((s) => ({
        ...s,
        lat: Number(s.lat),
        lng: Number(s.lng),
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getNearby, listAll };
