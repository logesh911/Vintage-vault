# API roadmap

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user |
| GET | /api/products | Search/filter products |
| GET | /api/products/:id | Product detail |
| POST | /api/products | Create listing |
| PATCH | /api/products/:id | Update own listing |
| DELETE | /api/products/:id | Remove own listing |
| POST | /api/orders | Create order request |
| GET | /api/orders/mine | Buyer order history |
| POST | /api/offers | Make offer |
| GET | /api/offers/mine | Offers as buyer/seller |
| PATCH | /api/offers/:id/respond | Seller response |
| POST | /api/messages/conversations | Start product conversation |
| GET | /api/messages/conversations | List conversations |
| GET | /api/messages/:conversationId | Read messages |
| POST | /api/messages/:conversationId | Send message |

Planned next:
- Wishlist, notification, review, report and category APIs
- Admin moderation and analytics
- Seller listing/order management
- Cloudinary uploads
- Socket.IO authenticated rooms and typing/read receipts
