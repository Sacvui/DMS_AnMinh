import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedSettings() {
    console.log('⚙️  Seeding System Settings...');

    const defaults = [
        // GENERAL
        { key: 'companyName', value: 'An Minh Medtech', group: 'GENERAL', description: 'Tên công ty hiển thị', type: 'STRING' },
        { key: 'companyAddress', value: '123 Nguyễn Văn Cừ, Quận 5, TP.HCM', group: 'GENERAL', description: 'Địa chỉ công ty', type: 'STRING' },
        { key: 'companyPhone', value: '(028) 3838 3838', group: 'GENERAL', description: 'Số điện thoại liên hệ', type: 'STRING' },
        { key: 'companyEmail', value: 'contact@ammedtech.com', group: 'GENERAL', description: 'Email liên hệ chính', type: 'STRING' },
        { key: 'taxCode', value: '0312345678', group: 'GENERAL', description: 'Mã số thuế', type: 'STRING' },
        { key: 'website', value: 'https://ammedtech.com', group: 'GENERAL', description: 'Website', type: 'STRING' },

        // SYSTEM
        { key: 'currency', value: 'VND', group: 'SYSTEM', description: 'Đơn vị tiền tệ chính', type: 'STRING' },
        { key: 'dateFormat', value: 'DD/MM/YYYY', group: 'SYSTEM', description: 'Định dạng ngày tháng', type: 'STRING' },
        { key: 'timezone', value: 'Asia/Ho_Chi_Minh', group: 'SYSTEM', description: 'Múi giờ hệ thống', type: 'STRING' },
        { key: 'itemsPerPage', value: '20', group: 'SYSTEM', description: 'Số dòng hiển thị trên bảng', type: 'NUMBER' },

        // ORDER
        { key: 'orderPrefix', value: 'DH', group: 'ORDER', description: 'Tiền tố mã đơn hàng', type: 'STRING' },
        { key: 'vatRate', value: '8', group: 'ORDER', description: 'Thuế suất VAT mặc định (%)', type: 'NUMBER' },
        { key: 'lowStockThreshold', value: '10', group: 'INVENTORY', description: 'Cảnh báo tồn kho thấp', type: 'NUMBER' },
        { key: 'allowNegativeStock', value: 'false', group: 'INVENTORY', description: 'Cho phép xuất kho âm', type: 'BOOLEAN' },

        // EMAIL
        { key: 'smtpHost', value: 'smtp.gmail.com', group: 'EMAIL', description: 'SMTP Server', type: 'STRING' },
        { key: 'smtpPort', value: '587', group: 'EMAIL', description: 'SMTP Port', type: 'NUMBER' },
        { key: 'smtpSecure', value: 'true', group: 'EMAIL', description: 'Sử dụng SSL/TLS', type: 'BOOLEAN' },
        { key: 'senderName', value: 'An Minh System', group: 'EMAIL', description: 'Tên người gửi email', type: 'STRING' }
    ];

    let created = 0;
    let updated = 0;

    for (const def of defaults) {
        const existing = await prisma.systemSetting.findUnique({ where: { key: def.key } });

        if (existing) {
            // Optional: Update description or type if missing
            await prisma.systemSetting.update({
                where: { key: def.key },
                data: {
                    group: def.group,
                    description: def.description,
                    type: def.type
                }
            });
            updated++;
        } else {
            await prisma.systemSetting.create({ data: def });
            created++;
        }
    }

    console.log(`✅ Settings seeded: ${created} created, ${updated} updated`);
}

seedSettings()
    .catch((e) => {
        console.error('❌ Error seeding settings:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
