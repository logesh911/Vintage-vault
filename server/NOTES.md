# Backend implementation notes

## Included
- JWT registration/login and current-user endpoint
- Product CRUD foundations with seller ownership checks
- Order creation and buyer order history
- Offers with seller accept/reject/counter responses
- Conversation creation and persistent message endpoints
- Socket.IO room/message event foundation

## Before production
1. Add schema validation (Zod/Joi), request rate limiting, Helmet, secure cookie/token strategy, and structured logging.
2. Add role-based admin routes and admin bootstrap process.
3. Add seller verification, product moderation, reporting, reviews and wishlist models/routes.
4. Add robust transaction/stock reservation logic to prevent race conditions and duplicate purchases.
5. Authenticate Socket.IO handshakes and verify conversation membership before room joins and emits. The current room-join event is intentionally a starter only.
6. Add image upload endpoint using Cloudinary with file type/size validation.
7. Add pagination and query limits to message endpoints.
8. Add order status transitions and seller order-management endpoints.
9. Add automated tests and deployment configuration.
10. Configure real payment provider only when requested; never store card data.
