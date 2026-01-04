# MindSupport - Mental Health Support Platform

A comprehensive mental health support platform that provides AI-powered chatbot assistance, mood tracking, mental health assessments, mindful activities, and medical records management.

## 🌟 Features

### Core Features
- **AI-Powered Chatbot**: Intelligent mental health support using Groq LLM with patient context awareness
- **Mood Tracker**: Daily mood logging with visual trends, statistics, and streak tracking
- **Mental Health Quizzes**: Comprehensive assessments for stress, anxiety, depression, and mindfulness
- **Self-Care Section**: 
  - Mindful Activities (8 guided practices including breathing exercises, meditation, and grounding techniques)
  - Bedtime Stories (5 calming narratives with text-to-speech support)
- **Medical Records**: Secure access to patient medical records with chatbot integration
- **User Authentication**: Secure JWT-based authentication system
- **Patient Context**: AI chatbot has access to user's medical history for personalized responses

### Technical Features
- Real-time mood data updates
- Interactive charts and visualizations
- Voice narration for bedtime stories
- Responsive design with dark mode support
- RESTful API architecture
- MongoDB database integration

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui
- **Charts**: Recharts
- **State Management**: React Context API
- **TypeScript**: Full type safety

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **AI/LLM**: Groq API (LangChain integration)
- **Search**: Tavily API (optional)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB Atlas account (or local MongoDB instance)

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd mini-projj-main
```

### 2. Install dependencies
```bash
# Install all dependencies (backend and frontend)
npm run install:all

# Or install separately
npm run install:backend
npm run install:frontend
```

### 3. Environment Configuration

#### Backend Environment Variables
Create a `.env` file in the `backend/` directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name

# JWT Configuration
JWT_SECRET=your-secret-key-here-change-in-production
JWT_EXPIRE=30d

# API Keys (Optional)
GROQ_API_KEY=your-groq-api-key
TAVILY_API_KEY=your-tavily-api-key

# Server Configuration
PORT=5001
NODE_ENV=development
```

#### Frontend Environment Variables
Create a `.env.local` file in the `frontend/` directory (optional):

```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

## 🏃 Running the Application

### Development Mode

Run both backend and frontend concurrently:
```bash
npm run dev
```

Or run separately:
```bash
# Backend only (runs on http://localhost:5001)
npm run dev:backend

# Frontend only (runs on http://localhost:3000)
npm run dev:frontend
```

### Production Mode

```bash
# Build frontend
npm run build

# Start both services
npm start
```

## 📁 Project Structure

```
mini-projj-main/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   │   ├── auth.js
│   │   ├── chatbot.js
│   │   ├── mood.js
│   │   └── quiz.js
│   ├── middleware/      # Authentication middleware
│   ├── models/          # Mongoose models
│   │   ├── User.js
│   │   ├── Patient.js
│   │   ├── Mood.js
│   │   ├── Quiz.js
│   │   └── QuizResult.js
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   │   ├── groqLLM.js
│   │   ├── patientContext.js
│   │   └── tavilySearch.js
│   ├── seeder/          # Database seeders
│   ├── scripts/         # Utility scripts
│   └── server.js        # Express server
│
├── frontend/
│   ├── app/             # Next.js app directory
│   │   ├── dashboard/   # Dashboard pages
│   │   │   ├── chatbot/
│   │   │   ├── medical-records/
│   │   │   ├── self-care/
│   │   │   └── profile/
│   │   ├── login/
│   │   └── signup/
│   ├── components/      # React components
│   │   ├── ui/          # shadcn/ui components
│   │   └── dashboard-sidebar.tsx
│   ├── contexts/        # React contexts
│   ├── services/        # API services
│   └── lib/             # Utilities
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/medical-records` - Get user's medical records
- `POST /api/auth/link-patient` - Link user to patient record

### Mood Tracking
- `POST /api/mood` - Log a mood entry
- `GET /api/mood` - Get user's mood entries
- `GET /api/mood/stats` - Get mood statistics

### Quizzes
- `GET /api/quizzes` - Get all quizzes
- `GET /api/quizzes/:id` - Get quiz by ID
- `POST /api/quizzes/:id/submit` - Submit quiz answers

### Chatbot
- `POST /api/chatbot` - Send message to AI chatbot

## 🎯 Key Features Explained

### Mood Tracker
- Log daily moods on a scale of 1-10
- View trends with interactive charts
- Track streaks and statistics
- Real-time updates when logging moods
- Historical data visualization

### Self-Care Section
- **Mindful Activities**: 8 guided practices including:
  - Breathing exercises (4-7-8 technique)
  - Body scan meditation
  - Mindful walking
  - Gratitude practice
  - Progressive muscle relaxation
  - Loving-kindness meditation
  - 5-4-3-2-1 grounding technique
  - Mindful eating

- **Bedtime Stories**: 5 calming narratives with:
  - Text-to-speech support
  - Voice customization (speed, pitch, volume)
  - Multiple voice options
  - Reading time estimates

### AI Chatbot
- Powered by Groq LLM
- Access to patient medical records
- Context-aware responses
- Conversation history
- Mental health support and guidance

### Medical Records
- Secure access to patient records
- Integration with chatbot for personalized advice
- Link user accounts to patient records
- View treatment history and diagnoses

## 🗄️ Database Seeding

### Seed Quiz Data
```bash
cd backend
npm run seed
```

### Seed Patient Data
```bash
cd backend
npm run seed:patients
```

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Protected API routes
- CORS configuration
- Environment variable protection
- Input validation

## 🧪 Testing

### Test User Account
Default test credentials (if seeded):
- Email: `vibhagothe4@gmail.com`
- Password: `test123`

## 📝 Scripts

### Backend Scripts
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm run seed` - Seed quiz data
- `npm run seed:patients` - Seed patient data

### Frontend Scripts
- `npm run dev` - Start Next.js development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🌐 Environment Setup

### Required Environment Variables

**Backend (.env)**
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRE` - JWT expiration time
- `PORT` - Server port (default: 5001)

**Optional**
- `GROQ_API_KEY` - For AI chatbot functionality
- `TAVILY_API_KEY` - For web search functionality

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Verify `MONGODB_URI` in `.env` file
   - Check network connectivity
   - Ensure MongoDB Atlas IP whitelist is configured

2. **Port Already in Use**
   - Change `PORT` in backend `.env`
   - Update `NEXT_PUBLIC_API_URL` in frontend if needed

3. **Authentication Issues**
   - Clear browser cookies/localStorage
   - Verify JWT_SECRET is set
   - Check token expiration settings

4. **Build Errors**
   - Clear `.next` directory: `rm -rf frontend/.next`
   - Reinstall dependencies: `npm run install:all`

## 📄 License

This project is private and proprietary.

## 👥 Contributing

This is a private project. For contributions or questions, please contact the project maintainers.

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code documentation
3. Contact the development team

---

**Built with ❤️ for mental health support**
# mini-project
# mini-project
