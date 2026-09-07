import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import { config } from 'dotenv';
import logger from './lib/logger.js';
import path from 'path';

// Routes imports
import authRoutes from './routes/auth.js';
import stationsRoutes from './routes/stations.js';
import usersRoutes from './routes/users.js';
import pharmaciesRoutes from './routes/pharmacies.js';
import productsRoutes from './routes/products.js';
import ordersRoutes from './routes/orders.js';
import regionsRoutes from './routes/regions.js';
import businessUnitsRoutes from './routes/businessUnits.js';
import territoriesRoutes from './routes/territories.js';
import customerAssignmentsRoutes from './routes/customerAssignments.js';
import visitPlansRoutes from './routes/visitPlans.js';
import promotionsRoutes from './routes/promotions.js';
import loyaltyRoutes from './routes/loyalty.js';
import customerSegmentsRoutes from './routes/customerSegments.js';
import tradeActivitiesRoutes from './routes/tradeActivities.js';
import kpiRoutes from './routes/kpi.js';
import approvalsRoutes from './routes/approvals.js';
import revenueRoutes from './routes/revenue.js';
import messagesRoutes from './routes/messages.js';
import permissionsRoutes from './routes/permissions.js';
import routesRoutes from './routes/routes.js';
import inventoryRoutes from './routes/inventory.js';
import uploadRoutes from './routes/upload.js';
import reportsRoutes from './routes/reports.js';
import systemRoutes from './routes/system.js';
import settingRoutes from './routes/settings.js';
import routeManagementRoutes from './routes/routeManagement.js';
import excelTemplatesRoutes from './routes/excelTemplates.js';
import excelImportRoutes from './routes/excelImport.js';
import orgStructureRoutes from './routes/orgStructure.js';
import roleHierarchyRoutes from './routes/roleHierarchy.js';
import territoryKpiRoutes from './routes/territoryKpi.js';
import assignmentRulesRoutes from './routes/assignmentRules.js';
import reportingLineRoutes from './routes/reportingLine.js';
// import dashboardRoutes from './routes/dashboard.js'; // Disabled - causing import errors

config();

// Validate critical environment variables
if (!process.env.JWT_SECRET) {
  logger.error('CRITICAL: JWT_SECRET environment variable is not set!');
  throw new Error('JWT_SECRET is required for security. Please set it in .env file');
}

import analyticsRoutes from './routes/analytics.js';

const app = express();

// ...

app.use('/api/analytics', analyticsRoutes);


// Trust proxy - chỉ trust 1 lớp (Nginx/Cloudflare)
// Dùng số thay vì true để tránh lỗi express-rate-limit ERR_ERL_PERMISSIVE_TRUST_PROXY
app.set('trust proxy', 1);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Compression
app.use(compression());

// Serve static uploads
app.use('/uploads', express.static('uploads'));

// CORS
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3599',
    'https://dms.ammedtech.com',
    'https://ammedtech.com'
  ],
  credentials: true
}));

// HTTPS Redirect - chỉ bật khi ENFORCE_HTTPS=true
// Mặc định TẮT vì backend chạy sau Cloudflare/Nginx (chúng đã xử lý HTTPS rồi)
if (process.env.ENFORCE_HTTPS === 'true') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      logger.warn(`HTTP request redirected to HTTPS: ${req.url}`);
      return res.redirect(`https://${req.header('host')}${req.url}`);
    }
    next();
  });
}

// Helmet
app.use(helmet({
  crossOriginResourcePolicy: false,
}));

// Rate limiting - Adjusted for production security
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
  message: 'Quá nhiều requests từ IP này, vui lòng thử lại sau 15 phút',
  standardHeaders: true,
  legacyHeaders: false,
  // Tắt validation warning cho trust proxy (đã set app.set('trust proxy', 1) ở trên)
  validate: { trustProxy: false },
});
app.use(limiter);

// Logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/stations', stationsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/pharmacies', pharmaciesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/regions', regionsRoutes);
app.use('/api/business-units', businessUnitsRoutes);
app.use('/api/territories', territoriesRoutes);
app.use('/api/customer-assignments', customerAssignmentsRoutes);
app.use('/api/visit-plans', visitPlansRoutes);
app.use('/api/promotions', promotionsRoutes);
app.use('/api/loyalty', loyaltyRoutes);
app.use('/api/customer-segments', customerSegmentsRoutes);
app.use('/api/trade-activities', tradeActivitiesRoutes);
app.use('/api/kpi', kpiRoutes);
app.use('/api/approvals', approvalsRoutes);
app.use('/api/revenue', revenueRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/permissions', permissionsRoutes);
app.use('/api/routes', routesRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/route-management', routeManagementRoutes);
app.use('/api/excel', excelTemplatesRoutes);
app.use('/api/excel', excelImportRoutes);
app.use('/api/org-structure', orgStructureRoutes);
app.use('/api/role-hierarchy', roleHierarchyRoutes);
app.use('/api/territory-kpi', territoryKpiRoutes);
app.use('/api/assignment-rules', assignmentRulesRoutes);
app.use('/api/reporting-line', reportingLineRoutes);
// app.use('/api/dashboard', dashboardRoutes); // Temporarily disabled - causing crashes

// Root endpoint
app.get('/api', (req, res) => {
  res.json({ message: 'An Minh Business System API', version: '1.0.0' });
});

// Error handling
app.use((err, req, res, next) => {
  logger.error('Server error:', err);
  // Never expose error details in production
  res.status(500).json({ message: 'Lỗi server' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Server running on port ${PORT}`);
});

export default app;