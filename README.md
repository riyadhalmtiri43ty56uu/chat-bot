# Real-Time Chat API with Google OAuth

A production-ready real-time chat application built with Node.js, TypeScript, PostgreSQL, Socket.IO, and Google OAuth authentication.

## 📋 Features

- ✅ **Google OAuth 2.0** authentication
- ✅ **Real-time messaging** using Socket.IO WebSockets
- ✅ **PostgreSQL database** with Prisma ORM
- ✅ **RESTful API** endpoints
- ✅ **Message pagination** (10 messages per page)
- ✅ **User-specific message filtering**
- ✅ **Soft delete** for messages
- ✅ **Security policies** (users can only delete their own messages)
- ✅ **92%+ test coverage** with Jest
- ✅ **TypeScript** for type safety
- ✅ **Session-based authentication**
- ✅ **Input validation and sanitization**

## 🚀 Quick Start

### Prerequisites

- Node.js v18+ 
- PostgreSQL 14+
- npm or yarn
- Google Cloud Console account (for OAuth credentials)

### Installation

1. **Clone the repository:**

```bash
git clone https://github.com/riyadhalmtiri43ty56uu/chat-bot.git
cd chat-bot

Install dependencies:
Bash

npm install

Set up environment variables:
Create a .env file in the root directory:

Bash

# Create .env file
touch .env
Add the following configuration to .env:

env

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/chat_test"

# Server
PORT=5001
NODE_ENV=development

# Google OAuth (Get these from Google Cloud Console)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# Session (Generate a random string)
SESSION_SECRET=your_secure_random_session_secret_here

Set up the database:
Bash

# Create database (if not exists)
createdb chat_test

# Run migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
Start the development server:
Bash

npm run dev
The server will start at http://localhost:5001

🔧 Google OAuth Setup
Go to Google Cloud Console
Create a new project or select existing one
Enable Google+ API
Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
Configure OAuth consent screen
Add authorized redirect URIs:
http://localhost:5001/auth/google/callback (for development)
https://yourdomain.com/auth/google/callback (for production)
Copy Client ID and Client Secret to your .env file
🧪 Testing the Application
Running Tests
Bash

# Run all tests with coverage
npm test

# Run tests in watch mode
npm run test:watch
Manual Testing
Open the application:

Navigate to http://localhost:5001/
Login with Google:

Click "Login with Google" button
Authorize the application
Test the chat:

After login, you'll be redirected to /chat.html
Send messages using the input form
Messages appear in real-time for all connected users
Delete your own messages
Test API endpoints using curl:

Bash

# Get current user (after login)
curl http://localhost:5001/auth/me --cookie "connect.sid=YOUR_SESSION_COOKIE"

# Get messages (paginated)
curl http://localhost:5001/messages?page=1 --cookie "connect.sid=YOUR_SESSION_COOKIE"

# Send a message
curl -X POST http://localhost:5001/messages \
  -H "Content-Type: application/json" \
  -d '{"content":"Hello World"}' \
  --cookie "connect.sid=YOUR_SESSION_COOKIE"

# Delete a message
curl -X DELETE http://localhost:5001/messages/{messageId} \
  --cookie "connect.sid=YOUR_SESSION_COOKIE"
📚 API Documentation
Authentication Endpoints
Method	Endpoint	Description
GET	/auth/google	Initiate Google OAuth login
GET	/auth/google/callback	Google OAuth callback
GET	/auth/me	Get current authenticated user
POST	/auth/logout	Logout current user
Message Endpoints
Method	Endpoint	Description	Query Params
GET	/messages	Get paginated messages	page (default: 1), userId (optional)
POST	/messages	Create new message	Body: { content: string }
DELETE	/messages/:id	Soft delete message	-

WebSocket Events
Server → Client:

newMessage - Broadcast when new message is created
messageDeleted - Broadcast when message is deleted
welcome - Sent when user connects
🏗️ Project Structure
text

├── src/
│   ├── config/           # Configuration files
│   │   └── passport.ts   # Passport Google OAuth strategy
│   ├── controllers/      # Request handlers
│   │   ├── auth.controller.ts
│   │   └── message.controller.ts
│   ├── middlewares/      # Custom middleware
│   │   ├── auth.middleware.ts
│   │   └── messagePolicy.ts
│   ├── routes/           # API routes
│   │   ├── auth.routes.ts
│   │   ├── message.routes.ts
│   │   └── user.routes.ts
│   ├── services/         # Business logic
│   │   ├── message.service.ts
│   │   └── user.service.ts
│   ├── utils/            # Utility functions
│   │   ├── prismaClient.ts
│   │   └── socket.ts
│   └── tests/            # Test files
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── migrations/       # Database migrations
├── public/               # Static files
│   ├── index.html        # Login page
│   └── chat.html         # Chat interface
├── server.ts             # Application entry point
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
📊 Database Schema
prisma

model User {
  id        String    @id @default(uuid())
  googleId  String    @unique
  name      String
  email     String    @unique
  phone     String?
  picture   String?
  created_at DateTime @default(now())
  messages  Message[]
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
Bash

# Development
npm run dev          # Start development server with nodemon

# Production
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server

# Database
npx prisma migrate dev    # Run database migrations
npx prisma generate       # Generate Prisma client
npx prisma studio        # Open Prisma Studio GUI

# Testing
npm test             # Run tests with coverage
npm run test:watch   # Run tests in watch mode
🔒 Security Features
Authentication: Google OAuth 2.0 with Passport.js
Session Management: Express-session with secure cookies
Input Validation: Content validation and sanitization
Authorization: Middleware protection for all chat endpoints
Policies: Users can only delete their own messages
CORS: Configured for production use
Helmet: Security headers middleware
Environment Variables: Sensitive data in .env file

📈 Test Coverage
text

------------------------|---------|----------|---------|---------|
File                    | % Stmts | % Branch | % Funcs | % Lines |
------------------------|---------|----------|---------|---------|
All files               |   92.76 |    77.77 |   95.83 |   91.66 |
controllers             |   95.23 |    76.19 |     100 |   94.11 |
middlewares             |     100 |      100 |     100 |     100 |
services                |   81.39 |    72.72 |     100 |   77.14 |
routes                  |      96 |        0 |      50 |      96 |
utils                   |     100 |      100 |     100 |     100 |
------------------------|---------|----------|---------|---------|
🚀 Deployment
Environment Variables Required for Production
env

DATABASE_URL=postgresql://user:pass@host:5432/dbname
GOOGLE_CLIENT_ID=your_production_client_id
GOOGLE_CLIENT_SECRET=your_production_client_secret
SESSION_SECRET=generate_strong_random_string
NODE_ENV=production
PORT=5001
Deployment Steps
Set up PostgreSQL database
Configure environment variables
Run database migrations: npx prisma migrate deploy
Build the application: npm run build
Start the server: npm start
⚠️ Important Notes
Never commit .env file to version control
Change SESSION_SECRET in production (use strong random string)
Use HTTPS in production for secure cookies
Configure proper CORS origins for production
Update Google OAuth redirect URI for production domain
Enable secure: true for cookies in production
🤝 Contributing
Fork the repository
Create your feature branch (git checkout -b feature/AmazingFeature)
Commit your changes (git commit -m 'Add some AmazingFeature')
Push to the branch (git push origin feature/AmazingFeature)
Open a Pull Request
📝 License
This project is licensed under the MIT License.

🐛 Troubleshooting
Common Issues
Database connection error:

Ensure PostgreSQL is running
Check DATABASE_URL in .env
Create database: createdb chatdb
Google OAuth error:

Verify Client ID and Secret
Check redirect URI matches exactly
Ensure Google+ API is enabled
Socket connection issues:

Check if port 5001 is available
Ensure cookies are enabled in browser
Check browser console for errors
Test failures:

Run npx prisma migrate reset to reset test database
Ensure .env file exists with valid configuration
📞 Support
For issues or questions, please open an issue in the GitHub repository.

Built with ❤️ using Node.js, TypeScript, and PostgreSQL
