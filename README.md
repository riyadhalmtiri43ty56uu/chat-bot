# Real-Time Chat API with Google OAuth

A production-ready real-time chat application built with **Node.js**, **TypeScript**, **PostgreSQL**, **Socket.IO**, and **Google OAuth** authentication.

---

## 📋 Features

- ✅ Google OAuth 2.0 authentication
- ✅ Real-time messaging using Socket.IO WebSockets
- ✅ PostgreSQL database with Prisma ORM
- ✅ RESTful API endpoints
- ✅ Message pagination (10 messages per page)
- ✅ User-specific message filtering
- ✅ Soft delete for messages
- ✅ Security policies (users can only delete their own messages)
- ✅ 92%+ test coverage with Jest
- ✅ TypeScript for type safety
- ✅ Session-based authentication
- ✅ Input validation and sanitization

---

## 🚀 Quick Start

### Prerequisites

- Node.js v18+
- PostgreSQL 14+
- npm or yarn
- Google Cloud Console account (for OAuth credentials)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/riyadhalmtiri43ty56uu/chat-bot.git
cd chat-bot

npm install


Set up environment variables:

Create a .env file in the root directory:

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/chat_test"

# Server
PORT=5001
NODE_ENV=development

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# Session (random secure string)
SESSION_SECRET=your_secure_random_session_secret_here


Set up the database:

createdb chat_test
npx prisma migrate dev
npx prisma generate


Start the development server:

npm run dev


Server runs at: http://localhost:5001

🔧 Google OAuth Setup

Go to Google Cloud Console

Create a new project or select an existing one

Enable Google+ API

Go to Credentials → Create Credentials → OAuth 2.0 Client IDs

Configure OAuth consent screen

Add authorized redirect URIs:

http://localhost:5001/auth/google/callback (development)

https://yourdomain.com/auth/google/callback (production)

Copy Client ID and Client Secret to your .env file

🧪 Testing the Application
Running Tests
# Run all tests with coverage
npm test

# Run tests in watch mode
npm run test:watch

Manual Testing with Postman

Open Postman

Set your base URL to http://localhost:5001

Authentication Endpoints:

Method	Endpoint	Description
GET	/auth/google	Initiate Google OAuth login
GET	/auth/google/callback	OAuth callback
GET	/auth/me	Get current authenticated user
POST	/auth/logout	Logout current user

Message Endpoints:

Method	Endpoint	Description	Body / Query Params
GET	/messages	Get paginated messages	page (default 1), userId (optional)
POST	/messages	Create new message	{ content: string }
DELETE	/messages/:id	Soft delete message	-

WebSocket Events:

newMessage → Broadcast when a new message is created

messageDeleted → Broadcast when a message is deleted

welcome → Sent when user connects

🏗️ Project Structure
src/
├── config/        # OAuth configuration (Google)
├── controllers/   # Request handlers
├── middlewares/   # Middleware for authentication & policies
├── routes/        # API routes
├── services/      # Business logic
├── utils/         # Utility functions
└── tests/         # Test files
prisma/             # Database schema & migrations
public/             # HTML pages (login and chat)
server.ts           # Application entry point
package.json
tsconfig.json
jest.config.js

📊 Database Schema (Prisma)
model User {
  id         String    @id @default(uuid())
  googleId   String    @unique
  name       String
  email      String    @unique
  phone      String?
  picture    String?
  created_at DateTime  @default(now())
  messages   Message[]
}

model Message {
  id         String    @id @default(uuid())
  content    String
  user_id    String
  created_at DateTime  @default(now())
  deleted_at DateTime?
  user       User      @relation(fields: [user_id], references: [id])
}

🛠️ Available Scripts
# Development
npm run dev          # Start server with nodemon

# Production
npm run build        # Build TypeScript
npm start            # Start production server

# Database
npx prisma migrate dev    # Run migrations
npx prisma generate       # Generate Prisma client
npx prisma studio         # Open Prisma Studio GUI

# Testing
npm test             # Run tests with coverage
npm run test:watch   # Run tests in watch mode

🔒 Security Features

Authentication: Google OAuth 2.0

Session Management: Express-session with secure cookies

Input Validation & Sanitization

Authorization: Users can only delete their own messages

CORS: Configured for production

Helmet: Security headers

📈 Deployment Steps

Set environment variables for production

Run database migrations:

npx prisma migrate deploy


Build the project:

npm run build


Start the server:

npm start


Important: Use HTTPS in production, strong SESSION_SECRET, proper CORS origins, and update OAuth redirect URI.

🤝 Contributing

Fork the repository

Create a feature branch

git checkout -b feature/AmazingFeature


Commit your changes

git commit -m 'Add some AmazingFeature'


Push to the branch

git push origin feature/AmazingFeature


Open a Pull Request

🐛 Troubleshooting

Database connection error: Ensure PostgreSQL is running and DATABASE_URL is correct.

Google OAuth error: Verify Client ID, Secret, redirect URI, and enable Google+ API.

Socket connection issues: Ensure port 5001 is free, cookies enabled, and check browser console.

Test failures: Reset test DB with npx prisma migrate reset and ensure .env exists.

📞 Support

For issues or questions, open an issue on the GitHub repository.

Built with ❤️ using Node.js, TypeScript, and PostgreSQL.

```
