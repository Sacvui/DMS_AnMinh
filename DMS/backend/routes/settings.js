import express from 'express';
import { prisma } from '../lib/prisma.js';
import adminAuth from '../middleware/adminAuth.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get settings (Key-Value map) - Public/Authenticated read
// Used by frontend to load configs
router.get('/', async (req, res) => {
    try {
        const settings = await prisma.systemSetting.findMany({
            where: { isActive: true }
        });

        const result = {};
        settings.forEach(s => result[s.key] = s.value);

        res.json(result);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy cấu hình' });
    }
});

// Admin: Get all settings with details
router.get('/admin/list', adminAuth, async (req, res) => {
    try {
        const settings = await prisma.systemSetting.findMany({
            orderBy: [
                { group: 'asc' },
                { key: 'asc' }
            ]
        });
        res.json(settings);
    } catch (error) {
        console.error('Error fetching settings list:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// Admin: Bulk Update settings
router.post('/', adminAuth, async (req, res) => {
    try {
        const data = req.body;
        if (!data) return res.status(400).json({ message: 'No data provided' });

        const keys = Object.keys(data);
        const updates = [];

        await prisma.$transaction(async (tx) => {
            for (const key of keys) {
                const value = String(data[key]);

                // Try to find existing setting
                const existing = await tx.systemSetting.findUnique({
                    where: { key }
                });

                if (existing) {
                    await tx.systemSetting.update({
                        where: { key },
                        data: { value }
                    });
                } else {
                    // Create new setting with default group "GENERAL"
                    // Try to infer type
                    let type = 'STRING';
                    if (value === 'true' || value === 'false') type = 'BOOLEAN';
                    else if (!isNaN(Number(value))) type = 'NUMBER';

                    await tx.systemSetting.create({
                        data: {
                            key,
                            value,
                            type,
                            group: 'GENERAL'
                        }
                    });
                }
            }
        });

        res.json({ message: 'Cấu hình đã được lưu thành công' });
    } catch (error) {
        console.error('Error saving settings:', error);
        res.status(500).json({ message: 'Lỗi server: ' + error.message });
    }
});

// Admin: Update specific setting detail
router.put('/:key', adminAuth, async (req, res) => {
    try {
        const { key } = req.params;
        const { value, description, group, type, isActive } = req.body;

        const setting = await prisma.systemSetting.upsert({
            where: { key },
            update: {
                value: value !== undefined ? String(value) : undefined,
                description,
                group,
                type,
                isActive
            },
            create: {
                key,
                value: String(value || ''),
                description,
                group: group || 'GENERAL',
                type: type || 'STRING',
                isActive: isActive ?? true
            }
        });

        res.json(setting);
    } catch (error) {
        console.error('Error updating setting:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// Initialize default settings (Internal use or called once)
router.post('/init-defaults', adminAuth, async (req, res) => {
    try {
        const defaults = [
            { key: 'companyName', value: 'An Minh Medtech', group: 'GENERAL', description: 'Tên công ty hiển thị' },
            { key: 'companyAddress', value: 'TP. Hồ Chí Minh, Việt Nam', group: 'GENERAL', description: 'Địa chỉ công ty' },
            { key: 'companyPhone', value: '0909123456', group: 'GENERAL', description: 'Số điện thoại liên hệ' },
            { key: 'companyEmail', value: 'contact@ammedtech.com', group: 'GENERAL', description: 'Email liên hệ chính' },
            { key: 'taxCode', value: '0312345678', group: 'GENERAL', description: 'Mã số thuế' },
            { key: 'currency', value: 'VND', group: 'SYSTEM', description: 'Đơn vị tiền tệ chính' },
            { key: 'dateFormat', value: 'DD/MM/YYYY', group: 'SYSTEM', description: 'Định dạng ngày tháng' },
            { key: 'orderPrefix', value: 'DH-', group: 'ORDER', description: 'Tiền tố mã đơn hàng' },
            { key: 'vatRate', value: '8', group: 'ORDER', type: 'NUMBER', description: 'Thuế suất VAT mặc định (%)' },
            { key: 'allowNegativeStock', value: 'false', group: 'INVENTORY', type: 'BOOLEAN', description: 'Cho phép xuất kho âm' },
            { key: 'smtpHost', value: 'smtp.gmail.com', group: 'EMAIL', description: 'SMTP Server' },
            { key: 'smtpPort', value: '587', group: 'EMAIL', type: 'NUMBER', description: 'SMTP Port' }
        ];

        let createdCount = 0;
        for (const def of defaults) {
            const exists = await prisma.systemSetting.findUnique({ where: { key: def.key } });
            if (!exists) {
                await prisma.systemSetting.create({ data: def });
                createdCount++;
            }
        }

        res.json({ message: `Đã khởi tạo ${createdCount} cấu hình mặc định` });
    } catch (error) {
        console.error('Error init settings:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
});

export default router;
