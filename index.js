require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const pageRoutes = require('./routes/page.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Swagger UI ───────────────────────────────────────────
const swaggerUiOptions = {
  customSiteTitle: 'Facebook Page API – Docs',
  customCss: `
    .swagger-ui .topbar { background: linear-gradient(135deg, #1877F2 0%, #42B72A 100%); }
    .swagger-ui .topbar-wrapper .link { display: none; }
    .swagger-ui .topbar::before {
      content: '📘 Facebook Page Management API';
      color: white;
      font-size: 1.2rem;
      font-weight: bold;
      padding: 12px 20px;
      display: block;
    }
    .swagger-ui .info .title { color: #1877F2; }
  `,
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    deepLinking: true,
  },
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

// Endpoint trả về raw OpenAPI JSON spec
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// ─── Health check ─────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '✅ Facebook Page API Server đang chạy!',
    docs: `http://localhost:${PORT}/api-docs`,
    version: process.env.GRAPH_API_VERSION || 'v19.0',
    endpoints: [
      'GET  /api/page/:pageId',
      'GET  /api/page/:pageId/posts',
      'POST /api/page/:pageId/posts',
      'DELETE /api/page/post/:postId',
      'GET  /api/page/post/:postId/comments',
      'GET  /api/page/post/:postId/likes',
      'GET  /api/page/:pageId/insights',
    ],
  });
});

// ─── Routes ───────────────────────────────────────────────
app.use('/api/page', pageRoutes);

// ─── 404 handler ──────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route không tồn tại: ${req.method} ${req.url}` });
});

// ─── Global error handler ─────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ success: false, error: 'Lỗi server nội bộ.' });
});

// ─── Start server ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại:    http://localhost:${PORT}`);
  console.log(`📖 Swagger UI tại:          http://localhost:${PORT}/api-docs`);
  console.log(`📘 Graph API Version:       ${process.env.GRAPH_API_VERSION || 'v19.0'}`);
});
