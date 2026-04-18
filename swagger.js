const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '📘 Facebook Page Management API',
      version: '1.0.0',
      description: `
## Giới thiệu
API Backend tích hợp với **Meta Graph API** để quản lý Facebook Page.

Cho phép thực hiện các chức năng:
- Xem thông tin Page
- Đăng, xem và xóa bài viết
- Xem bình luận và lượt thích
- Xem thống kê (Insights) của Page

## Xác thực (Authentication)
Tất cả các API đều sử dụng **Page Access Token** được cấu hình sẵn trong file \`.env\`.
Token được lấy từ [Meta for Developers – Graph API Explorer](https://developers.facebook.com/tools/explorer/).

> **Lưu ý:** Token cần có các quyền: \`pages_show_list\`, \`pages_read_engagement\`, \`pages_manage_posts\`, \`pages_read_user_content\`.
      `,
      contact: {
        name: 'Developer Support',
        url: 'https://developers.facebook.com/docs/graph-api',
      },
      license: {
        name: 'Meta Platform Terms',
        url: 'https://developers.facebook.com/terms/',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: '🖥️ Local Development Server',
      },
    ],
    tags: [
      {
        name: 'Page',
        description: 'Các API liên quan đến thông tin Facebook Page',
      },
      {
        name: 'Posts',
        description: 'Các API quản lý bài viết (tạo, xem, xóa)',
      },
      {
        name: 'Interactions',
        description: 'Các API xem bình luận và lượt thích của bài viết',
      },
      {
        name: 'Insights',
        description: 'Các API thống kê và phân tích hiệu suất của Page',
      },
    ],
    components: {
      schemas: {
        // ─── Shared ─────────────────────────────────
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                message: { type: 'string', example: 'Invalid OAuth access token.' },
                type: { type: 'string', example: 'OAuthException' },
                code: { type: 'integer', example: 190 },
                fbtrace_id: { type: 'string', example: 'AZvVde9_iZetvtwQwXSiJqp' },
              },
            },
          },
        },
        // ─── Page ───────────────────────────────────
        PageInfo: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '123456789012345', description: 'ID duy nhất của Page' },
            name: { type: 'string', example: 'My Facebook Page', description: 'Tên của Page' },
            category: { type: 'string', example: 'Software', description: 'Danh mục của Page' },
            fan_count: { type: 'integer', example: 5200, description: 'Tổng số người đã thích Page' },
            followers_count: { type: 'integer', example: 5300, description: 'Tổng số người đang theo dõi Page' },
            about: { type: 'string', example: 'Trang thông tin về sản phẩm XYZ', description: 'Mô tả ngắn của Page' },
            website: { type: 'string', example: 'https://example.com', description: 'Website chính thức' },
            link: { type: 'string', example: 'https://www.facebook.com/MyPage', description: 'Đường dẫn Page trên Facebook' },
          },
        },
        // ─── Post ───────────────────────────────────
        Post: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '123456789_987654321', description: 'ID bài viết (pageId_postId)' },
            message: { type: 'string', example: 'Nội dung bài viết', description: 'Nội dung text của bài viết' },
            story: { type: 'string', example: 'Page đã chia sẻ một ảnh.', description: 'Mô tả hành động (nếu có)' },
            created_time: { type: 'string', format: 'date-time', example: '2024-06-01T08:30:00+0000', description: 'Thời điểm đăng bài' },
            full_picture: { type: 'string', example: 'https://...jpg', description: 'URL ảnh đầy đủ trong bài viết' },
            permalink_url: { type: 'string', example: 'https://www.facebook.com/permalink/...', description: 'Đường dẫn cố định đến bài viết' },
          },
        },
        // ─── Comment ────────────────────────────────
        Comment: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '987654321_111222333' },
            message: { type: 'string', example: 'Bình luận hay quá!' },
            from: {
              type: 'object',
              properties: {
                name: { type: 'string', example: 'Nguyen Van A' },
                id: { type: 'string', example: '111111111' },
              },
            },
            created_time: { type: 'string', format: 'date-time' },
            like_count: { type: 'integer', example: 5 },
          },
        },
        // ─── Like ───────────────────────────────────
        Like: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '222333444' },
            name: { type: 'string', example: 'Tran Thi B' },
            pic: { type: 'string', example: 'https://...jpg' },
          },
        },
        // ─── Create Post Body ────────────────────────
        CreatePostBody: {
          type: 'object',
          required: ['message'],
          properties: {
            message: {
              type: 'string',
              example: 'Xin chào! Đây là bài viết được đăng qua API 🚀',
              description: 'Nội dung bài viết muốn đăng lên Page (bắt buộc)',
            },
          },
        },
      },
    },
  },
  apis: ['./routes/*.js'],
};

module.exports = swaggerJsdoc(options);
