const express = require('express');
const router = express.Router();
const axios = require('axios');

const graphUrl = (path) => {
  const version = process.env.GRAPH_API_VERSION || 'v19.0';
  return `https://graph.facebook.com/${version}${path}`;
};

const TOKEN = () => process.env.PAGE_ACCESS_TOKEN;

// =========================================================

/**
 * @openapi
 * /api/page/{pageId}:
 *   get:
 *     summary: Lấy thông tin của Facebook Page
 *     description: |
 *       Trả về thông tin chi tiết của một Facebook Page theo `pageId` (có thể dùng tên người dùng hoặc số ID của Page).
 *
 *       **Dữ liệu trả về gồm:**
 *       - Tên (`name`), ID (`id`), danh mục (`category`)
 *       - Số lượt thích (`fan_count`) và người theo dõi (`followers_count`)
 *       - Mô tả (`about`), website và đường dẫn đến Page
 *
 *       **Yêu cầu quyền:** `pages_show_list`, `pages_read_engagement`
 *     tags: [Page]
 *     parameters:
 *       - in: path
 *         name: pageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID số hoặc username của Facebook Page
 *         example: "me"
 *     responses:
 *       200:
 *         description: Lấy thông tin Page thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/PageInfo'
 *       400:
 *         description: pageId không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Token không hợp lệ hoặc đã hết hạn
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi phía server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:pageId', async (req, res) => {
  const { pageId } = req.params;
  try {
    const response = await axios.get(graphUrl(`/${pageId}`), {
      params: {
        fields: 'id,name,category,fan_count,followers_count,picture,about,website,link',
        access_token: TOKEN(),
      },
    });
    res.json({ success: true, data: response.data });
  } catch (error) {
    const fbError = error.response?.data?.error || error.message;
    res.status(error.response?.status || 500).json({ success: false, error: fbError });
  }
});

// =========================================================

/**
 * @openapi
 * /api/page/{pageId}/posts:
 *   get:
 *     summary: Lấy danh sách bài viết của Page
 *     description: |
 *       Lấy danh sách các bài viết gần nhất được đăng trên Page.
 *
 *       **Dữ liệu trả về gồm:**
 *       - ID bài viết (`id`), nội dung (`message`), tiêu đề hành động (`story`)
 *       - Thời gian đăng (`created_time`), ảnh đại diện bài viết (`full_picture`)
 *       - Đường dẫn cố định đến bài viết (`permalink_url`)
 *
 *       **Phân trang:** Kết quả hỗ trợ `data` và `paging` (cursor-based) theo chuẩn Graph API.
 *
 *       **Yêu cầu quyền:** `pages_read_engagement`
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: pageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID hoặc username của Facebook Page
 *         example: "me"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 100
 *         description: Số lượng bài viết tối đa trả về (mặc định 10)
 *     responses:
 *       200:
 *         description: Lấy danh sách bài viết thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Post'
 *                     paging:
 *                       type: object
 *                       description: Thông tin phân trang (cursor-based)
 *       401:
 *         description: Token không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi phía server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:pageId/posts', async (req, res) => {
  const { pageId } = req.params;
  const { limit = 10 } = req.query;
  try {
    const response = await axios.get(graphUrl(`/${pageId}/posts`), {
      params: {
        fields: 'id,message,story,created_time,full_picture,permalink_url',
        limit,
        access_token: TOKEN(),
      },
    });
    res.json({ success: true, data: response.data });
  } catch (error) {
    const fbError = error.response?.data?.error || error.message;
    res.status(error.response?.status || 500).json({ success: false, error: fbError });
  }
});

// =========================================================

/**
 * @openapi
 * /api/page/{pageId}/posts:
 *   post:
 *     summary: Đăng bài viết mới lên Page
 *     description: |
 *       Tạo và đăng một bài viết mới lên tường (feed) của Facebook Page.
 *
 *       **Yêu cầu:**
 *       - Trường `message` trong body là **bắt buộc** (nội dung text của bài viết)
 *       - Token phải có quyền `pages_manage_posts`
 *
 *       **Kết quả trả về:** ID của bài viết vừa được tạo (`id`).
 *
 *       **Yêu cầu quyền:** `pages_manage_posts`
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: pageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID hoặc username của Facebook Page
 *         example: "me"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePostBody'
 *     responses:
 *       201:
 *         description: Bài viết được đăng thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "123456789_987654321"
 *                       description: ID của bài viết vừa được tạo
 *       400:
 *         description: Thiếu trường `message` trong body
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: 'Trường "message" là bắt buộc.'
 *       403:
 *         description: Token thiếu quyền pages_manage_posts
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi phía server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/:pageId/posts', async (req, res) => {
  const { pageId } = req.params;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, error: 'Trường "message" là bắt buộc.' });
  }

  try {
    const response = await axios.post(graphUrl(`/${pageId}/feed`), null, {
      params: { message, access_token: TOKEN() },
    });
    res.status(201).json({ success: true, data: response.data });
  } catch (error) {
    const fbError = error.response?.data?.error || error.message;
    res.status(error.response?.status || 500).json({ success: false, error: fbError });
  }
});

// =========================================================

/**
 * @openapi
 * /api/page/post/{postId}:
 *   delete:
 *     summary: Xóa một bài viết của Page
 *     description: |
 *       Xóa vĩnh viễn một bài viết trên Facebook Page theo `postId`.
 *
 *       **Lưu ý quan trọng:**
 *       - `postId` có định dạng `{pageId}_{postId}`, ví dụ: `123456789_987654321`
 *       - Hành động này **không thể hoàn tác** sau khi thực hiện
 *       - Kết quả trả về từ Facebook là `{ "success": true }` nếu xóa thành công
 *
 *       **Yêu cầu quyền:** `pages_manage_posts`
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID đầy đủ của bài viết (định dạng pageId_postId)
 *         example: "123456789_987654321"
 *     responses:
 *       200:
 *         description: Bài viết đã được xóa thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                       description: Kết quả từ Meta Graph API
 *       403:
 *         description: Không có quyền xóa bài viết này
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Không tìm thấy bài viết với postId cung cấp
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi phía server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/post/:postId', async (req, res) => {
  const { postId } = req.params;
  try {
    const response = await axios.delete(graphUrl(`/${postId}`), {
      params: { access_token: TOKEN() },
    });
    res.json({ success: true, data: response.data });
  } catch (error) {
    const fbError = error.response?.data?.error || error.message;
    res.status(error.response?.status || 500).json({ success: false, error: fbError });
  }
});

// =========================================================

/**
 * @openapi
 * /api/page/post/{postId}/comments:
 *   get:
 *     summary: Lấy danh sách bình luận của bài viết
 *     description: |
 *       Lấy danh sách các bình luận (comments) trên một bài viết của Page.
 *
 *       **Dữ liệu trả về gồm:**
 *       - ID bình luận (`id`), nội dung (`message`)
 *       - Thông tin người bình luận (`from.name`, `from.id`)
 *       - Thời gian bình luận (`created_time`) và số lượt thích bình luận (`like_count`)
 *
 *       **Yêu cầu quyền:** `pages_read_engagement`
 *     tags: [Interactions]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID đầy đủ của bài viết (định dạng pageId_postId)
 *         example: "123456789_987654321"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 100
 *         description: Số lượng bình luận tối đa trả về (mặc định 10)
 *     responses:
 *       200:
 *         description: Lấy danh sách bình luận thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Comment'
 *                     paging:
 *                       type: object
 *       401:
 *         description: Token không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi phía server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/post/:postId/comments', async (req, res) => {
  const { postId } = req.params;
  const { limit = 10 } = req.query;
  try {
    const response = await axios.get(graphUrl(`/${postId}/comments`), {
      params: {
        fields: 'id,message,from,created_time,like_count',
        limit,
        access_token: TOKEN(),
      },
    });
    res.json({ success: true, data: response.data });
  } catch (error) {
    const fbError = error.response?.data?.error || error.message;
    res.status(error.response?.status || 500).json({ success: false, error: fbError });
  }
});

// =========================================================

/**
 * @openapi
 * /api/page/post/{postId}/likes:
 *   get:
 *     summary: Lấy danh sách người đã like bài viết
 *     description: |
 *       Lấy danh sách những người đã nhấn "Thích" (Like) trên một bài viết của Page.
 *
 *       **Dữ liệu trả về gồm:**
 *       - ID người dùng (`id`), tên (`name`), ảnh đại diện (`pic`)
 *
 *       **Lưu ý:** Do chính sách quyền riêng tư của Meta, danh sách người like có thể bị hạn chế
 *       và chỉ trả về những người đã đồng ý chia sẻ thông tin với ứng dụng.
 *
 *       **Yêu cầu quyền:** `pages_read_engagement`
 *     tags: [Interactions]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID đầy đủ của bài viết (định dạng pageId_postId)
 *         example: "123456789_987654321"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           minimum: 1
 *           maximum: 100
 *         description: Số lượng lượt thích tối đa trả về (mặc định 10)
 *     responses:
 *       200:
 *         description: Lấy danh sách like thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Like'
 *                     paging:
 *                       type: object
 *       401:
 *         description: Token không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi phía server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/post/:postId/likes', async (req, res) => {
  const { postId } = req.params;
  const { limit = 10 } = req.query;
  try {
    const response = await axios.get(graphUrl(`/${postId}/likes`), {
      params: {
        fields: 'id,name,pic',
        limit,
        access_token: TOKEN(),
      },
    });
    res.json({ success: true, data: response.data });
  } catch (error) {
    const fbError = error.response?.data?.error || error.message;
    res.status(error.response?.status || 500).json({ success: false, error: fbError });
  }
});

// =========================================================

/**
 * @openapi
 * /api/page/{pageId}/insights:
 *   get:
 *     summary: Lấy thống kê (Insights) của Page
 *     description: |
 *       Lấy dữ liệu thống kê và phân tích hiệu suất của Facebook Page theo ngày.
 *
 *       **Các chỉ số (metrics) được trả về:**
 *       | Metric | Mô tả |
 *       |---|---|
 *       | `page_impressions` | Tổng số lần nội dung Page được hiển thị |
 *       | `page_impressions_unique` | Số người dùng duy nhất đã thấy nội dung Page |
 *       | `page_engaged_users` | Số người tương tác với Page (like, comment, share, click) |
 *       | `page_fans` | Tổng số người đã thích Page tính đến cuối ngày |
 *       | `page_views_total` | Tổng số lượt xem trang Profile của Page |
 *       | `page_post_engagements` | Tổng tương tác trên tất cả bài viết của Page |
 *
 *       **Chu kỳ:** Dữ liệu theo đơn vị ngày (`period: day`), thường có độ trễ 24-48 giờ.
 *
 *       **Yêu cầu quyền:** `pages_read_engagement`, `read_insights`
 *     tags: [Insights]
 *     parameters:
 *       - in: path
 *         name: pageId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID hoặc username của Facebook Page
 *         example: "me"
 *     responses:
 *       200:
 *         description: Lấy thống kê Page thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       description: Mảng các metric insights
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "123456789/insights/page_fans/day"
 *                           name:
 *                             type: string
 *                             example: "page_fans"
 *                           period:
 *                             type: string
 *                             example: "day"
 *                           values:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 value:
 *                                   type: integer
 *                                   example: 5320
 *                                 end_time:
 *                                   type: string
 *                                   format: date-time
 *                           title:
 *                             type: string
 *                             example: "Lifetime Likes"
 *                           description:
 *                             type: string
 *       403:
 *         description: Token thiếu quyền read_insights
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi phía server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:pageId/insights', async (req, res) => {
  const { pageId } = req.params;
  const metrics = [
    'page_impressions',
    'page_impressions_unique',
    'page_engaged_users',
    'page_fans',
    'page_views_total',
    'page_post_engagements',
  ].join(',');

  try {
    const response = await axios.get(graphUrl(`/${pageId}/insights`), {
      params: {
        metric: metrics,
        period: 'day',
        access_token: TOKEN(),
      },
    });
    res.json({ success: true, data: response.data });
  } catch (error) {
    const fbError = error.response?.data?.error || error.message;
    res.status(error.response?.status || 500).json({ success: false, error: fbError });
  }
});

module.exports = router;
