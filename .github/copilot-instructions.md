# AI Coding Agent Instructions - Cooperative Backend API

This is a TypeScript/Express cooperative e-commerce backend using Prisma ORM and MySQL.

## Architecture Overview

**Modular Structure**: The codebase follows a module-per-feature pattern in `src/modules/`:
- Each module has four layers: **routes** → **controller** → **service** → **database**
- Example: `auth/` handles registration, login, token refresh, password reset
- Modules: `auth`, `product`, `cart`, `order`, `review`, `category`, `payment`

**Core Components**:
- `src/app.ts`: Express app setup with middleware chain (helmet, cors, morgan, rate-limiter, error handler)
- `src/server.ts`: Server startup on `$PORT`
- `prisma/schema.prisma`: MySQL data model with enums (Role, OrderStatus, PaymentStatus)
- `src/config/`: Environment variables and database connection
- `src/middleware/`: Auth, validation, rate-limiting, error handling, role-based access
- `src/utils/`: JWT, password hashing, email, response formatting

## Key Patterns & Conventions

### Request-Response Flow
1. **Routes** (`*.routes.ts`): Define endpoints with middleware chain
   - Example: `POST /auth/register` uses `authLimiter` → `validate(registerSchema)` → `authController.register`
2. **Controllers** (`*.controller.ts`): Handle HTTP logic, call service, return `{success, message, data, errors?}`
3. **Services** (`*.service.ts`): Pure business logic, database queries via Prisma
4. **Schemas** (`*.schema.ts`): Zod validation objects (imported in routes)

**Response Format**:
```json
{
  "success": true|false,
  "message": "Human-readable message",
  "data": {...},
  "errors": [{"field": "email", "message": "Invalid format"}]
}
```

### Middleware Chains (Applied in `app.ts`)
- **Security**: `helmet()` (headers), `cors()`, `express.json()`
- **Logging**: `morgan('dev')`
- **Rate Limiting**: `generalLimiter` (global), `authLimiter` (auth endpoints)
- **File Serving**: Static `/uploads` directory
- **Error Handling**: `errorMiddleware` catches all errors, logs, returns 500 with stack trace in dev

### Authentication & Authorization
- **JWT**: Tokens use `JWT_SECRET`, expire in 7d (access) or 30d (refresh)
- **Auth Middleware**: Extracts `Bearer <token>` from header, populates `req.user` with `JwtPayload {userId, email, role}`
- **Token Blacklist**: In-memory Set, reset on server restart (use persistent store in production)
- **Roles**: Enum `Role.CUSTOMER | Role.ADMIN`, checked via `roleMiddleware(...roles)`

### Database Patterns
- **Prisma Client**: `import { prisma } from '../../config/db'`
- **Relationships**: Handled via Prisma relations, use `include` for eager loading
- **Stock Management**: `Order` creation decrements `Product.stock`; must validate sufficient stock before creating items
- **Cascading Deletes**: Most models cascade to dependent records (e.g., deleting User deletes Cart, Orders, Reviews)

### Validation
- **Zod Schemas**: Define input/output validation in `*.schema.ts`
- **Validation Middleware**: `validate(schema)` parses `req.body`, returns 400 with detailed field errors if invalid
- **Per-Schema Consistency**: Example from auth: `registerSchema` requires email (valid format), password (min 6), name (non-empty)

### Email & Password
- **Password Hashing**: `bcryptjs` with salt rounds via `hashPassword()`, compare via `comparePassword()`
- **Email Sending**: Nodemailer configured from `.env` (EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS)
- **Use Case**: Password reset flow generates crypto token, sends reset link, validates token on reset

## Critical Developer Workflows

### Setup & Development
```bash
npm install
cp .env.example .env              # Configure DATABASE_URL, JWT_SECRET, EMAIL_* vars
npx prisma generate              # Generate Prisma client
npx prisma db push               # Sync schema to MySQL
npm run dev                       # Start ts-node-dev (auto-restart on changes)
```

### Build & Deployment
```bash
npm run build                     # Compile TypeScript to dist/
npm start                         # Run compiled JavaScript
```

### Database Migrations (if using migrate instead of db push)
```bash
npx prisma migrate dev --name <migration_name>
```

## Common Development Tasks

### Adding a New Endpoint
1. Define Zod schema in `src/modules/{feature}/{feature}.schema.ts`
2. Add handler function to `src/modules/{feature}/{feature}.service.ts`
3. Add controller method to `src/modules/{feature}/{feature}.controller.ts`
4. Define route in `src/modules/{feature}/{feature}.routes.ts` with validation middleware
5. Import and mount route in `src/app.ts`

### Querying with Pagination
Most list endpoints use pagination pattern:
```typescript
const { page, limit, categoryId, search } = req.query;
const skip = (page - 1) * limit;
const [items, total] = await Promise.all([
  prisma.model.findMany({ where: {...}, skip, take: limit }),
  prisma.model.count({ where: {...} }),
]);
```

### Role-Based Endpoints
Apply `roleMiddleware(Role.ADMIN)` to routes requiring admin privileges:
```typescript
router.delete('/products/:id', authMiddleware, roleMiddleware(Role.ADMIN), productController.delete);
```

### Error Handling
Services throw plain `Error('message')` → Controllers catch → respond with `{success: false, message: error.message}`
For custom status codes, use `createError(message, statusCode)` from error middleware.

## Important Gotchas & Warnings

1. **Token Blacklist**: In-memory Set is lost on restart. Before production, implement Redis/DB persistence.
2. **CORS**: Currently open (`cors()` with no options). Restrict origins in production via `cors({origin: process.env.FRONTEND_URL})`.
3. **Stock Validation**: Check sufficient stock **before** decrementing; race conditions possible under high load (consider transactions).
4. **Email Configuration**: Must configure `.env` with valid SMTP credentials for password reset flow.
5. **Rate Limiting**: Global limiter applied to all routes; auth endpoints have stricter `authLimiter`.
6. **File Uploads**: Multer configured in `upload.middleware.ts`; files stored in `/uploads/` directory.
7. **Unique Constraints**: CartItem (cartId + productId), Review (userId + productId), Category name, User email must remain unique.

## File Structure Quick Reference

```
src/
├── app.ts                           # Express app, middleware setup
├── server.ts                        # Port listener
├── config/
│   ├── db.ts                        # Prisma client
│   └── env.ts                       # Validated env vars
├── middleware/                      # Reusable middleware
│   ├── auth.middleware.ts           # JWT extraction & blacklist check
│   ├── validate.middleware.ts       # Zod validation
│   ├── role.middleware.ts           # Role-based access
│   ├── error.middleware.ts          # Error catching & formatting
│   ├── rate-limiter.middleware.ts   # Rate limiting
│   └── upload.middleware.ts         # File upload handling
├── modules/
│   ├── auth/                        # Login, register, token refresh
│   ├── product/                     # Product CRUD
│   ├── cart/                        # Shopping cart management
│   ├── order/                       # Order creation & tracking
│   ├── payment/                     # Payment status
│   ├── review/                      # Product reviews
│   └── category/                    # Product categories
└── utils/
    ├── jwt.util.ts                  # Token generation/verification
    ├── hash.util.ts                 # Password hashing
    ├── email.util.ts                # Nodemailer setup
    └── response.util.ts             # Response formatting
```

## Environment Variables Required

```
PORT=5000
DATABASE_URL=mysql://user:password@localhost:3306/cooperative
JWT_SECRET=your-secure-secret-key
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

---

**Last Updated**: April 2026 | TypeScript 6.0.2, Express 5.2, Prisma 5.22, MySQL

## Recent Improvements ✅

The following critical issues have been addressed:

1. **Database Transactions** - Order creation and cancellation now use `prisma.$transaction()` for atomicity
2. **Logger System** - Structured logging utility added in `src/utils/logger.util.ts` with file rotation
3. **Email Verification** - User registration now includes email verification flow with token expiry
4. **User Management Module** - Complete CRUD operations for admin user management at `/api/users`
5. **Type Safety** - Replaced `any` types with proper Prisma types (e.g., `Prisma.ProductWhereInput`)
6. **CORS Configuration** - Restricted to `FRONTEND_URL` environment variable instead of `*`
7. **Testing Framework** - Jest + Supertest configured with sample tests in `__tests__/` directory
8. **Logging Integration** - Server and error middleware now use centralized logger
9. **Environment Variables** - Added `.env.example` template and `FRONTEND_URL`, `NODE_ENV` to config

### Testing
Run tests with:
```bash
npm test              # Run all tests
npm run test:watch   # Watch mode for development
npm run test:coverage # Coverage report
```

Tests are located in `__tests__/` folder with examples for utilities.
