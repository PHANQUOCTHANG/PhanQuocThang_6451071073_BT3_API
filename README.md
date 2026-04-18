# Facebook Page API – Backend

Backend Node.js/Express để tương tác với Meta Graph API.

## Cấu trúc dự án

```
LTAPI_Facebooks_2/
├── .env                  # Biến môi trường (Token, Port...)
├── .gitignore
├── package.json
├── index.js              # Entry point – khởi tạo server
└── routes/
    └── page.routes.js    # Định nghĩa tất cả các routes API
```

## Cài đặt

```bash
npm install
```

## Cấu hình

Mở file `.env` và điền các giá trị:

```env
PAGE_ACCESS_TOKEN=<Token lấy từ Graph API Explorer>
GRAPH_API_VERSION=v19.0
PORT=3000
```

## Chạy server

```bash
# Development (tự động restart khi thay đổi file)
npm run dev

# Production
npm start
```

## Danh sách API

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/page/:pageId` | Lấy thông tin của Page |
| GET | `/api/page/:pageId/posts` | Lấy danh sách bài viết của Page |
| POST | `/api/page/:pageId/posts` | Đăng bài viết mới lên Page |
| DELETE | `/api/page/post/:postId` | Xóa một bài viết |
| GET | `/api/page/post/:postId/comments` | Lấy danh sách bình luận của bài viết |
| GET | `/api/page/post/:postId/likes` | Lấy danh sách like của bài viết |
| GET | `/api/page/:pageId/insights` | Lấy thông số thống kê của Page |

### Ví dụ POST /api/page/:pageId/posts

**Request Body (JSON):**
```json
{
  "message": "Nội dung bài viết của bạn"
}
```
