# Toy Station Admin Dashboard

A complete admin dashboard for managing the Toy Station e-commerce platform. Built with React, TypeScript, Vite, and Tailwind CSS.

## Project Structure

```
admin/
├── src/
│   ├── components/
│   │   ├── ProtectedRoute.tsx    # Route protection for authenticated pages
│   │   └── Sidebar.tsx           # Navigation sidebar
│   ├── context/
│   │   └── AuthContext.tsx       # JWT authentication context
│   ├── pages/
│   │   ├── Login.tsx             # Admin login page
│   │   ├── Dashboard.tsx         # Main dashboard with statistics
│   │   ├── Brands.tsx            # Brand management (CRUD)
│   │   ├── Categories.tsx        # Category management (CRUD)
│   │   ├── Products.tsx          # Product management (CRUD)
│   │   └── Orders.tsx            # Order viewing and status management
│   ├── types/
│   │   └── index.ts              # TypeScript type definitions
│   ├── App.tsx                   # Main app component with routing
│   ├── main.tsx                  # React entry point
│   ├── index.css                 # Global styles with Tailwind
│   └── vite-env.d.ts             # Vite environment types
├── public/                       # Static assets
├── package.json                  # Dependencies and scripts
├── vite.config.ts                # Vite configuration
├── tsconfig.json                 # TypeScript configuration
├── tailwind.config.js            # Tailwind CSS configuration
├── postcss.config.js             # PostCSS configuration
├── index.html                    # HTML entry point
├── .env                          # Environment variables
├── .env.example                  # Example environment variables
└── README.md                     # This file
```

## Features

✅ **Admin Authentication** - JWT-based login system
✅ **Dashboard** - Order statistics and overview
✅ **Brand Management** - Create, read, update, delete brands
✅ **Category Management** - Manage product categories
✅ **Product Management** - Full CRUD for products with categories and brands
✅ **Order Management** - View orders and update their status
✅ **Responsive Design** - Works on desktop, tablet, and mobile
✅ **Protected Routes** - Admin-only access to all pages
✅ **State Management** - Context API for authentication

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3
- **Routing**: React Router DOM 6
- **HTTP Client**: Fetch API
- **State Management**: React Context + localStorage
- **Node Version**: 16+ recommended

## Installation

### Prerequisites

- Node.js 16 or higher
- npm or yarn
- Backend server running on http://localhost:4242

### Steps

1. Navigate to admin directory:
```bash
cd admin
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your backend API URL:
```
VITE_API_URL=http://localhost:4242/api
```

## Running the Admin Dashboard

### Development Mode

```bash
npm run dev
```

The admin dashboard will be available at `http://localhost:5174`

### Production Build

```bash
npm run build
```

This creates optimized files in the `dist/` directory ready for deployment.

### Preview Production Build

```bash
npm run preview
```

## Authentication

### Default Admin Credentials

When you first set up the system, create an admin user:

```bash
curl -X POST http://localhost:4242/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@example.com",
    "password":"Admin@123",
    "full_name":"Admin User"
  }'
```

Then login with:
- **Email**: admin@example.com
- **Password**: Admin@123

### How Authentication Works

1. Admin enters email and password on login page
2. Frontend sends POST request to `/api/admin/login`
3. Backend validates credentials and returns JWT token
4. Frontend stores token in localStorage and Context
5. Token is sent with all subsequent API requests
6. Protected routes check authentication status before rendering

## API Integration

The admin dashboard communicates with the backend API at `/api`:

### Endpoints Used

**Authentication:**
- `POST /api/admin/register` - Register new admin
- `POST /api/admin/login` - Login admin
- `GET /api/admin/profile` - Get admin profile (with token)

**Brands:**
- `GET /api/brands` - List all brands
- `POST /api/brands` - Create brand
- `PUT /api/brands/:id` - Update brand
- `DELETE /api/brands/:id` - Delete brand

**Categories:**
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

**Products:**
- `GET /api/products` - List all products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `POST /api/products/:id/images` - Upload product image
- `POST /api/products/:id/videos` - Upload product video

**Orders:**
- `GET /api/orders` - List all orders
- `PUT /api/orders/:id` - Update order status
- `GET /api/orders/statistics` - Get order statistics

## Environment Variables

Create `.env` file in the admin directory:

```env
# API Configuration
VITE_API_URL=http://localhost:4242/api

# For production deployment
# VITE_API_URL=https://your-backend-domain.com/api
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Connect to Vercel
3. Set environment variables
4. Deploy

```bash
# Or deploy via CLI
vercel
```

### Other Platforms

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist/` folder to your hosting platform

**Note**: Update `VITE_API_URL` environment variable to point to your production backend.

## Development Notes

### Adding a New Page

1. Create component in `src/pages/YourPage.tsx`:
```tsx
export const YourPage: React.FC = () => {
  const { token } = useAuth()
  // Your component code
  return <div>Your Page</div>
}
```

2. Add route in `src/App.tsx`:
```tsx
<Route path="/your-page" element={<YourPage />} />
```

3. Add navigation link in `src/components/Sidebar.tsx`:
```tsx
<Link to="/your-page" className="...">Your Page</Link>
```

### API Calls Pattern

```typescript
const response = await fetch(
  `${import.meta.env.VITE_API_URL}/endpoint`,
  {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }
)

if (response.ok) {
  const data = await response.json()
  // Handle success
} else {
  // Handle error
}
```

## Troubleshooting

### Cannot connect to backend

- Check backend is running on port 4242
- Verify `VITE_API_URL` in `.env` is correct
- Check browser console for CORS errors

### Login not working

- Ensure admin user exists in database
- Verify credentials are correct
- Check backend is responding to login endpoint

### Port 5174 already in use

```bash
# macOS/Linux
lsof -i :5174
kill -9 <PID>

# Windows
netstat -ano | findstr :5174
taskkill /PID <PID> /F
```

### Build fails

- Clear node_modules: `rm -rf node_modules && npm install`
- Clear cache: `rm -rf dist .cache`
- Check Node version: `node --version`

## Performance

The admin dashboard is optimized for performance:

- Code splitting with React Router
- Lazy loading of pages
- Efficient re-renders with React hooks
- Minified CSS with Tailwind CSS
- Optimized bundle size (~50KB gzipped)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is part of the Toy Station platform.

## Support

For issues or questions, please contact the development team.

---

**Made with ❤️ for The Painted Canvas Toy Store**
