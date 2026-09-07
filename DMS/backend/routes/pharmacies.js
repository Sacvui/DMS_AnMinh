import express from 'express';
import { prisma } from '../lib/prisma.js';
import auth from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';
import cache from '../lib/cache.js';

const router = express.Router();

// ─── HELPERS ────────────────────────────────────────────────────────────────

// Lấy danh sách pharmacyId được phép xem (dùng cache)
async function getAllowedPharmacyIds(userId) {
  const cacheKey = `pharmacy:allowed:${userId}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const assignments = await prisma.customerAssignment.findMany({
    where: { userId, isActive: true },
    select: { pharmacyId: true },
  });
  const ids = assignments.map(a => a.pharmacyId);
  await cache.set(cacheKey, ids, 120); // cache 2 phút
  return ids;
}

// ─── SUMMARY ────────────────────────────────────────────────────────────────

router.get('/summary', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cacheKey = `pharmacy:summary:${userId}:${req.user.role}`;
    const cached = await cache.get(cacheKey);
    if (cached) return res.json(cached);

    let where = {};
    if (req.user.role === 'TDV') {
      const ids = await getAllowedPharmacyIds(userId);
      where.id = { in: ids };
    }

    const count = await prisma.pharmacy.count({ where });
    const result = { count };
    await cache.set(cacheKey, result, 60); // cache 1 phút
    res.json(result);
  } catch (error) {
    console.error('Error fetching pharmacy summary:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ─── LIST ────────────────────────────────────────────────────────────────────

router.get('/', auth, async (req, res) => {
  try {
    const { search, territoryId, page = 1, limit = 50 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;
    const userId = req.user.id;

    // Cache key bao gồm tất cả params
    const cacheKey = `pharmacy:list:${userId}:${req.user.role}:${search||''}:${territoryId||''}:${pageNum}:${limitNum}`;
    const cached = await cache.get(cacheKey);
    if (cached) return res.json(cached);

    let where = {};

    // TDV: chỉ thấy KH được phân công
    if (req.user.role === 'TDV') {
      const ids = await getAllowedPharmacyIds(userId);
      where.id = { in: ids };
    }

    if (territoryId) where.territoryId = territoryId;

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ];
    }

    // Chạy song song: lấy data + count
    const [pharmacies, total] = await Promise.all([
      prisma.pharmacy.findMany({
        where,
        // Chỉ select fields cần thiết cho list view (không lấy hết 50+ fields)
        select: {
          id: true,
          name: true,
          code: true,
          phone: true,
          address: true,
          province: true,
          district: true,
          ward: true,
          latitude: true,
          longitude: true,
          type: true,
          channel: true,
          segment: true,
          status: true,
          isActive: true,
          lastVisitDate: true,
          lastOrderDate: true,
          territoryId: true,
          // Minimal relations — chỉ lấy những gì cần hiển thị
          territory: {
            select: { id: true, name: true, code: true }
          },
          customerAssignments: {
            where: { isActive: true },
            select: {
              user: { select: { id: true, name: true, employeeCode: true } }
            },
            take: 1, // Chỉ lấy TDV phụ trách chính
          },
        },
        orderBy: { name: 'asc' },
        skip,
        take: limitNum,
      }),
      prisma.pharmacy.count({ where }),
    ]);

    const result = {
      data: pharmacies,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };

    // Cache 30 giây (dữ liệu list thay đổi ít)
    await cache.set(cacheKey, result, 30);
    res.json(result);
  } catch (error) {
    console.error('Error fetching pharmacies:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ─── ADMIN ALL ───────────────────────────────────────────────────────────────

router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 100, search, territoryId, status } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    let where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { province: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (territoryId) where.territoryId = territoryId;
    if (status) where.status = status;

    const [pharmacies, total] = await Promise.all([
      prisma.pharmacy.findMany({
        where,
        select: {
          id: true, name: true, code: true, phone: true,
          address: true, province: true, district: true,
          latitude: true, longitude: true,
          type: true, channel: true, segment: true,
          status: true, isActive: true,
          lastVisitDate: true, lastOrderDate: true,
          territory: { select: { id: true, name: true, code: true } },
          customerSegment: { select: { id: true, name: true } },
          customerAssignments: {
            where: { isActive: true },
            select: { user: { select: { id: true, name: true, employeeCode: true } } },
            take: 1,
          },
        },
        orderBy: { name: 'asc' },
        skip,
        take: limitNum,
      }),
      prisma.pharmacy.count({ where }),
    ]);

    res.json({ data: pharmacies, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (error) {
    console.error('Error fetching all pharmacies:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ─── DETAIL ──────────────────────────────────────────────────────────────────

router.get('/:id', auth, async (req, res) => {
  try {
    const cacheKey = `pharmacy:detail:${req.params.id}`;
    const cached = await cache.get(cacheKey);
    if (cached) return res.json(cached);

    const pharmacy = await prisma.pharmacy.findUnique({
      where: { id: req.params.id },
      include: {
        territory: { include: { region: true } },
        customerSegment: true,
        customerAssignments: {
          where: { isActive: true },
          include: {
            user: { select: { id: true, name: true, phone: true, email: true, employeeCode: true } }
          }
        },
        // Chỉ lấy 5 visit/order gần nhất
        visitPlans: {
          take: 5,
          orderBy: { visitDate: 'desc' },
          select: { id: true, visitDate: true, status: true, checkInTime: true, checkOutTime: true }
        },
        orders: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: { id: true, orderNumber: true, status: true, totalAmount: true, createdAt: true }
        }
      },
    });

    if (!pharmacy) return res.status(404).json({ error: 'Không tìm thấy nhà thuốc' });

    await cache.set(cacheKey, pharmacy, 60); // cache 1 phút
    res.json(pharmacy);
  } catch (error) {
    console.error('Error fetching pharmacy:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ─── CREATE ──────────────────────────────────────────────────────────────────

router.post('/', auth, async (req, res) => {
  try {
    const {
      name, ownerName, phone, email, address, province, district, ward,
      latitude, longitude, territoryId, customerSegmentId,
      type, description, code, classification, channel, rawRegion,
      organizationType, pharmacistName, staffName, orderPhone,
      orderFrequency, linkCode, isChain
    } = req.body;

    const pharmacy = await prisma.pharmacy.create({
      data: {
        name, code, ownerName, phone, email, address, province, district, ward,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        territoryId: territoryId || null,
        customerSegmentId: customerSegmentId || null,
        type: type || 'PHARMACY',
        description, classification, channel, rawRegion,
        organizationType, pharmacistName, staffName, orderPhone,
        orderFrequency, linkCode, isChain: isChain || false,
      },
    });

    // Auto-assign to TDV who created it
    if (req.user.role === 'TDV') {
      await prisma.customerAssignment.create({
        data: { userId: req.user.id, pharmacyId: pharmacy.id, territoryId: territoryId || null, isActive: true }
      });
      // Invalidate allowed list cache
      await cache.del(`pharmacy:allowed:${req.user.id}`);
    }

    // Invalidate list caches
    await cache.delPattern(`pharmacy:list:*`);
    await cache.delPattern(`pharmacy:summary:*`);

    res.json(pharmacy);
  } catch (error) {
    console.error('Error creating pharmacy:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ─── UPDATE ──────────────────────────────────────────────────────────────────

router.put('/:id', auth, async (req, res) => {
  try {
    const {
      name, ownerName, phone, email, address, province, district, ward,
      latitude, longitude, territoryId, customerSegmentId,
      type, description, code, classification, channel, rawRegion,
      organizationType, pharmacistName, staffName, orderPhone,
      orderFrequency, linkCode, isChain
    } = req.body;

    const pharmacy = await prisma.pharmacy.update({
      where: { id: req.params.id },
      data: {
        name, code, ownerName, phone, email, address, province, district, ward,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        territoryId: territoryId || null,
        customerSegmentId: customerSegmentId || null,
        type, description, classification, channel, rawRegion,
        organizationType, pharmacistName, staffName, orderPhone,
        orderFrequency, linkCode, isChain,
      },
    });

    // Invalidate caches
    await cache.del(`pharmacy:detail:${req.params.id}`);
    await cache.delPattern(`pharmacy:list:*`);

    res.json(pharmacy);
  } catch (error) {
    console.error('Error updating pharmacy:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ─── DELETE ──────────────────────────────────────────────────────────────────

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await prisma.pharmacy.delete({ where: { id: req.params.id } });

    await cache.del(`pharmacy:detail:${req.params.id}`);
    await cache.delPattern(`pharmacy:list:*`);
    await cache.delPattern(`pharmacy:summary:*`);

    res.json({ message: 'Xóa nhà thuốc thành công' });
  } catch (error) {
    console.error('Error deleting pharmacy:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

export default router;
