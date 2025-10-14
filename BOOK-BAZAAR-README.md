# Book Bazaar - Peer-to-Peer Book Exchange Platform

Book Bazaar is a modern web application that allows users to list, browse, and exchange used books with fellow book enthusiasts. Built with React, TypeScript, and Supabase, it provides a seamless experience for book lovers to save costs while finding their next great read.

## 🚀 Features

### Core Features (MVP)
- ✅ **User Authentication** - Email/password registration and login with Supabase Auth
- ✅ **Book Listings** - CRUD operations for book listings with image support
- ✅ **Search & Filter** - Search by title/author and filter by genre, condition, and price range
- ✅ **Contact Sellers** - WhatsApp integration with pre-filled messages
- ✅ **Responsive Design** - Mobile-friendly interface with TailwindCSS
- ✅ **Protected Routes** - Role-based access control for users and admins

### In Development
- 🔄 **Wishlist System** - Save books for later reference
- 🔄 **Admin Dashboard** - Moderation tools and basic analytics
- 🔄 **User Profiles** - Enhanced profile management

## 🛠️ Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: TailwindCSS with custom components
- **Backend**: Supabase (Database, Auth, Storage)
- **Routing**: React Router DOM
- **Forms**: React Hook Form
- **Icons**: Lucide React

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account

### 1. Clone and Install Dependencies
```bash
# Dependencies are already installed
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your credentials
3. Update the `.env` file with your Supabase credentials:

```env
VITE_SUPABASE_URL=your-supabase-url-here
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

### 3. Database Schema Setup

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase-schema.sql`
4. Run the SQL commands to set up the database schema

### 4. Storage Setup (for book images)

1. In your Supabase dashboard, go to Storage
2. Create a new bucket called `book-images`
3. Make sure it's set to public access

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🗄️ Database Schema

### Tables
- **profiles** - User profiles with role management
- **books** - Book listings with all details
- **wishlist** - User wishlist items
- **activity_log** - Admin analytics and activity tracking

### Key Features
- Row Level Security (RLS) enabled
- Automatic profile creation on user signup
- Activity logging for admin analytics
- Optimized indexes for performance

## 🔐 Authentication & Authorization

### User Roles
- **User** - Can create, edit, delete own books; add to wishlist; contact sellers
- **Admin** - All user permissions + delete any book + view admin dashboard

### Protected Routes
- `/books/new` - Create new book listing (authenticated users)
- `/books/:id/edit` - Edit book (owner only)
- `/profile` - User profile management
- `/my-books` - User's book listings
- `/wishlist` - User's saved books
- `/admin` - Admin dashboard (admin role only)

## 📱 Key Components

### Authentication
- `AuthContext` - Global authentication state management
- `LoginForm` - User login with validation
- `SignupForm` - User registration with email confirmation
- `ProtectedRoute` - Route protection wrapper

### Book Management
- `BookCard` - Individual book display component
- `SearchAndFilters` - Search and filtering functionality
- `HomePage` - Main book browsing interface
- `BookDetailsPage` - Detailed book view with actions
- `CreateBookPage` - New book listing form

### Layout
- `Navigation` - Header navigation with user menu
- `Layout` - Main application layout wrapper

## 🔗 WhatsApp Integration

The app includes seamless WhatsApp integration for contacting sellers:
- Pre-filled messages with book details
- Direct link opening to WhatsApp web/app
- Includes book title, author, and price in message

## 🎨 UI/UX Features

- Clean, modern design with Tailwind CSS
- Responsive grid layouts for book listings
- Image upload and preview functionality
- Loading states and error handling
- Intuitive search and filter interface
- Dropdown menus and modal interactions

## 📈 Admin Features

### Analytics Dashboard (Planned)
- Total users and books count
- Recent activity feed
- User registration trends
- Popular book genres

### Moderation Tools
- Delete inappropriate listings
- View all user activity
- Role management

## 🚀 Deployment

### Frontend Deployment (Vercel)
```bash
npm run build
# Deploy to Vercel or any static hosting service
```

### Environment Variables for Production
Make sure to set these in your deployment platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 🔮 Future Enhancements

### Phase 2 Features
- In-app messaging system
- Payment integration
- Enhanced admin analytics
- Mobile app (React Native)

### Phase 3 Features
- Geolocation-based search
- Book recommendations
- User ratings and reviews
- Bulk import functionality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the GitHub issues page
2. Review the Supabase documentation
3. Check the React and TailwindCSS documentation

## 🔧 Development Notes

### Code Structure
```
src/
├── components/           # Reusable UI components
│   ├── auth/            # Authentication components
│   ├── books/           # Book-related components
│   └── layout/          # Layout components
├── contexts/            # React contexts (AuthContext)
├── lib/                 # Utilities and configurations
├── pages/               # Page components
└── types/               # TypeScript type definitions
```

### Best Practices Followed
- TypeScript for type safety
- Component-based architecture
- Responsive design principles
- Secure authentication patterns
- Database optimization with indexes
- Error handling and loading states

---

**Built with ❤️ for the book-loving community**