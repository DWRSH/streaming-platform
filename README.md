# StreamHub - Video Streaming Platform

A modern, full-stack video streaming platform built with FastAPI, React, PostgreSQL, Redis, and Cloudinary.

## Features

- ✅ User authentication (register, login, JWT tokens)
- ✅ Video upload with automatic transcoding
- ✅ Multi-quality video streaming (360p, 720p, 1080p)
- ✅ Channel management and subscriptions
- ✅ Video likes, views, and comments support
- ✅ Responsive UI with React + TypeScript
- ✅ Docker deployment ready
- ✅ Nginx reverse proxy with SSL support
- ✅ Redis caching
- ✅ PostgreSQL database

## Project Structure

```
streaming-platform/
├── backend/              # FastAPI application
│   ├── app/
│   │   ├── models/      # SQLAlchemy models
│   │   ├── routes/      # API endpoints
│   │   ├── services/    # Business logic
│   │   ├── schemas/     # Pydantic models
│   │   ├── workers/     # Celery tasks
│   │   ├── main.py      # FastAPI app
│   │   ├── config.py    # Configuration
│   │   ├── database.py  # Database setup
│   │   ├── exceptions.py # Error handling
│   │   └── logger.py    # Logging setup
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/            # React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── store/       # Zustand store
│   │   ├── api/         # API client
│   │   ├── types/       # TypeScript types
│   │   └── App.tsx      # Main app
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   └── index.html
├── docker-compose.yml   # Docker services
├── nginx.conf          # Nginx config
└── README.md           # This file
```

## Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

## Quick Start (Docker)

1. **Clone and navigate to project:**
   ```bash
   cd streaming-platform
   ```

2. **Create backend .env file:**
   ```bash
   cp backend/.env.example backend/.env
   ```

3. **Update backend/.env with your settings:**
   - Change `SECRET_KEY` to a secure random key
   - Add Cloudinary credentials (optional)
   - Update database URL if needed

4. **Start all services:**
   ```bash
   docker-compose up -d
   ```

5. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs
   - Nginx: http://localhost (redirects to https, requires self-signed cert)

## Local Development

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Run server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### Database Setup

```bash
# Run Postgres locally
docker run -d \
  --name stream_postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=streamdb \
  -p 5432:5432 \
  postgres:15-alpine

# Run Redis locally
docker run -d \
  --name stream_redis \
  -p 6379:6379 \
  redis:7-alpine
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Videos
- `GET /api/videos/` - List videos
- `GET /api/videos/{video_id}` - Get video details
- `POST /api/videos/` - Create video
- `POST /api/videos/{video_id}/upload` - Upload video file
- `PUT /api/videos/{video_id}` - Update video
- `DELETE /api/videos/{video_id}` - Delete video
- `POST /api/videos/{video_id}/like` - Like video
- `POST /api/videos/{video_id}/dislike` - Dislike video

### Channels
- `GET /api/channels/` - List channels
- `GET /api/channels/{channel_id}` - Get channel details
- `GET /api/channels/{channel_id}/videos` - Get channel videos
- `PUT /api/channels/{channel_id}` - Update channel
- `POST /api/channels/{channel_id}/subscribe` - Subscribe
- `POST /api/channels/{channel_id}/unsubscribe` - Unsubscribe

## Configuration

### Backend Configuration (backend/.env)

```env
# Security
SECRET_KEY=your-random-secret-key
DEBUG=False

# Database
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/streamdb

# Redis
REDIS_URL=redis://localhost:6379

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Frontend Configuration (frontend/.env.local)

```env
VITE_API_URL=http://localhost:8000/api
```

## Frontend Environment Variables

```env
VITE_API_URL=http://localhost:8000/api  # Backend API URL
```

## Database Migrations

```bash
# Using Alembic (if migrations are set up)
alembic upgrade head
```

## Deployment

### Production Docker Compose

1. Update `.env` with production settings
2. Generate SSL certificates:
   ```bash
   mkdir certs
   openssl req -x509 -newkey rsa:4096 -nodes -out certs/server.crt -keyout certs/server.key -days 365
   ```
3. Update `nginx.conf` with your domain
4. Deploy:
   ```bash
   docker-compose -f docker-compose.yml up -d
   ```

### Environment Variables for Production

- Set `DEBUG=False`
- Use strong `SECRET_KEY`
- Update `DATABASE_URL` to production database
- Add Cloudinary credentials
- Update `ALLOWED_ORIGINS`

## Technologies Used

### Backend
- FastAPI - Modern Python web framework
- SQLAlchemy - ORM
- PostgreSQL - Database
- Redis - Caching
- Cloudinary - Video storage & transcoding
- JWT - Authentication
- Pydantic - Data validation

### Frontend
- React 18 - UI library
- TypeScript - Type safety
- Tailwind CSS - Styling
- Zustand - State management
- Vite - Build tool
- React Router - Navigation
- Axios - HTTP client

### Infrastructure
- Docker - Containerization
- Docker Compose - Orchestration
- Nginx - Reverse proxy
- PostgreSQL - Database
- Redis - Cache

## Security Features

- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ CORS protection
- ✅ SQL injection prevention (SQLAlchemy)
- ✅ XSS protection (React)
- ✅ HTTPS/SSL support
- ✅ Secure headers (Nginx)
- ✅ Rate limiting ready

## Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Rebuild
docker-compose build --no-cache
```

### Database connection error
```bash
# Check if postgres is running
docker-compose ps

# View postgres logs
docker-compose logs postgres
```

### Port already in use
```bash
# Find process on port
lsof -i :8000  # Linux/Mac
netstat -ano | findstr :8000  # Windows

# Kill process
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on GitHub.

## Future Enhancements

- [ ] Comments/Replies system
- [ ] Playlist creation
- [ ] Video recommendations
- [ ] Live streaming support
- [ ] Advanced search & filters
- [ ] Analytics dashboard
- [ ] Monetization features
- [ ] Mobile app
- [ ] Social features (DM, follows)
- [ ] Admin panel
