import express from 'express';
import { prisma } from '../lib/prisma.js';

const router = express.Router();

// Get routes
router.get('/', async (req, res) => {
    try {
        const { userId, dayOfWeek } = req.query;
        const where = { isActive: true };
        if (userId) where.userId = userId;
        if (dayOfWeek) {
            const dayMap = {
                'T2': 2, 'MONDAY': 2, 'THỨ 2': 2,
                'T3': 3, 'TUESDAY': 3, 'THỨ 3': 3,
                'T4': 4, 'WEDNESDAY': 4, 'THỨ 4': 4,
                'T5': 5, 'THURSDAY': 5, 'THỨ 5': 5,
                'T6': 6, 'FRIDAY': 6, 'THỨ 6': 6,
                'T7': 7, 'SATURDAY': 7, 'THỨ 7': 7,
                'CN': 8, 'SUNDAY': 8, 'CHỦ NHẬT': 8
            };
            const val = dayMap[dayOfWeek.toString().toUpperCase()] || parseInt(dayOfWeek);
            if (!isNaN(val)) where.dayOfWeek = val;
        }

        const routes = await prisma.route.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, employeeCode: true } },
                pharmacy: { select: { id: true, name: true, code: true, address: true, territory: true, latitude: true, longitude: true } }
            },
            orderBy: { dayOfWeek: 'asc' }
        });
        res.json(routes);
    } catch (error) {
        console.error('Error fetching routes:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create/Update Route
router.post('/', async (req, res) => {
    try {
        const { userId, pharmacyId, dayOfWeek, visitOrder, frequency } = req.body;

        // Check if exists
        const existing = await prisma.route.findFirst({
            where: { userId, pharmacyId, dayOfWeek }
        });

        let route;
        if (existing) {
            route = await prisma.route.update({
                where: { id: existing.id },
                data: { isActive: true, visitOrder, frequency: req.body.frequency }
            });
        } else {
            route = await prisma.route.create({
                data: { userId, pharmacyId, dayOfWeek, visitOrder, frequency: req.body.frequency }
            });
        }
        res.json(route);
    } catch (error) {
        console.error('Error saving route:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get Route Detail
router.get('/:id', async (req, res) => {
    try {
        console.log(`Getting route detail for ID: ${req.params.id}`);
        const route = await prisma.route.findUnique({
            where: { id: req.params.id },
            include: {
                user: { select: { id: true, name: true, employeeCode: true } },
                pharmacy: { select: { id: true, name: true, code: true, address: true, territory: true, latitude: true, longitude: true } }
            }
        });
        if (!route) {
            console.log(`Route not found for ID: ${req.params.id}`);
            return res.status(404).json({ message: 'Route not found' });
        }
        res.json(route);
    } catch (error) {
        console.error('Error fetching route detail:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete Route
router.delete('/:id', async (req, res) => {
    try {
        await prisma.route.delete({ where: { id: req.params.id } });
        res.json({ message: 'Deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Import Routes
router.post('/import', async (req, res) => {
    try {
        const { data } = req.body;
        let success = 0;
        let errors = [];

        for (const item of data) {
            try {
                const user = await prisma.user.findUnique({ where: { employeeCode: item.employeeCode } });
                if (!user) throw new Error(`User not found: ${item.employeeCode}`);

                const pharmacy = await prisma.pharmacy.findFirst({ where: { code: item.customerCode } });
                if (!pharmacy) throw new Error(`Customer not found: ${item.customerCode}`);

                // Parse day
                const dayMap = {
                    'T2': 2, 'MONDAY': 2, 'THỨ 2': 2,
                    'T3': 3, 'TUESDAY': 3, 'THỨ 3': 3,
                    'T4': 4, 'WEDNESDAY': 4, 'THỨ 4': 4,
                    'T5': 5, 'THURSDAY': 5, 'THỨ 5': 5,
                    'T6': 6, 'FRIDAY': 6, 'THỨ 6': 6,
                    'T7': 7, 'SATURDAY': 7, 'THỨ 7': 7,
                    'CN': 8, 'SUNDAY': 8, 'CHỦ NHẬT': 8
                };
                const dayInt = dayMap[item.dayOfWeek?.toString().toUpperCase()] || parseInt(item.dayOfWeek);

                await prisma.route.upsert({
                    where: {
                        userId_pharmacyId_dayOfWeek: {
                            userId: user.id,
                            pharmacyId: pharmacy.id,
                            dayOfWeek: dayInt
                        }
                    },
                    update: { isActive: true, frequency: item.frequency },
                    create: {
                        userId: user.id,
                        pharmacyId: pharmacy.id,
                        dayOfWeek: dayInt,
                        frequency: item.frequency
                    }
                });
                success++;
            } catch (err) {
                errors.push(err.message);
            }
        }
        res.json({ success, errors });
    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
