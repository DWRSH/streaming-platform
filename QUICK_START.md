# Quick Reference Guide

## Development Commands

### Backend

```bash
# Setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# Run locally
uvicorn app.main:app --reload --port 8000

# Run with Docker
docker build -t stream_backend .
docker run -p 8000:8000 --env-file .env stream_backend

# Database setup
docker run -d \
  --name stream_postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=streamdb \
  -p 5432:5432 \
  postgres:15-alpine

# Redis
docker run -d \
  --name stream_redis \
  -p 6379:6379 \
  redis:7-alpine
```

### Frontend

```bash
# Setup
cd frontend
npm install

# Development
npm run dev

# Build
npm run build

# Preview
npm run preview

# Linting
npm run lint

# Type check
npm run type-check

# Docker
docker build -t stream_frontend .
docker run -p 3000:3000 stream_frontend
```

### Full Stack (Docker Compose)

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Rebuild and restart
docker-compose up -d --build

# Remove volumes (careful!)
docker-compose down -v
```

## Important URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health
- **Nginx**: http://localhost (redirects to https, needs SSL cert)

## Key Configuration Files

- `backend/.env` - Backend environment variables
- `frontend/src/api/client.ts` - API client configuration
- `nginx.conf` - Reverse proxy configuration
- `docker-compose.yml` - Docker services configuration

## Environment Variables

### Backend (.env)
```
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/streamdb
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:8000/api
```

## Database Operations

```bash
# Access database
psql -h localhost -U postgres -d streamdb

# Common queries
\dt  # List tables
\d users  # Describe table

# Alembic migrations (if setup)
alembic upgrade head
alembic downgrade -1
```

## API Examples

### Authentication
```bash
# Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "myuser",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=myuser&password=password123"

# Get current user
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/auth/me
```

### Videos
```bash
# List videos
curl http://localhost:8000/api/videos/?skip=0&limit=20

# Get video
curl http://localhost:8000/api/videos/VIDEO_ID

# Upload video
curl -X POST http://localhost:8000/api/videos/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@video.mp4" \
  -F "title=My Video"
```

### Channels
```bash
# List channels
curl http://localhost:8000/api/channels/

# Get channel
curl http://localhost:8000/api/channels/CHANNEL_ID

# Subscribe to channel
curl -X POST http://localhost:8000/api/channels/CHANNEL_ID/subscribe \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Debugging

### Logs
```bash
# Backend logs
docker-compose logs backend

# Frontend logs (browser console)
F12 -> Console tab

# Full logs with timestamps
docker-compose logs --timestamps

# Tail logs
docker-compose logs -f
```

### Database Debugging
```bash
# Check connection
docker-compose exec postgres psql -U postgres -d streamdb

# List tables
\dt

# Check users
SELECT id, email, username FROM users;
```

### Common Issues

**Port already in use:**
```bash
# Find and kill process
lsof -i :8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows
kill -9 <PID>
```

**Database connection failed:**
- Check postgres is running: `docker-compose ps`
- Check .env DATABASE_URL
- Wait for postgres to start: `docker-compose logs postgres`

**Frontend can't reach API:**
- Check backend is running
- Check VITE_API_URL in .env or vite.config.ts
- Check CORS settings in backend/app/config.py

## Production Checklist

- [ ] Update SECRET_KEY to random secure value
- [ ] Set DEBUG=False in backend/.env
- [ ] Generate SSL certificates for nginx
- [ ] Update ALLOWED_ORIGINS for your domain
- [ ] Setup Cloudinary account and add credentials
- [ ] Configure production database
- [ ] Setup Redis persistence
- [ ] Enable rate limiting
- [ ] Setup monitoring/alerting
- [ ] Backup database regularly
- [ ] Setup CDN for video delivery
- [ ] Enable HTTPS only
- [ ] Setup automated SSL renewal

## Performance Tips

1. Enable Nginx compression (already configured)
2. Use CDN for static assets
3. Enable Redis caching
4. Optimize database indexes
5. Use async/await properly
6. Implement pagination (already done)
7. Add request timeouts
8. Monitor database queries
9. Use connection pooling
10. Cache API responses

## Testing (Optional - to be added)

```bash
# Backend tests
pytest backend/tests/

# Frontend tests
npm run test

# E2E tests
npm run test:e2e
```

## Support & Maintenance

- Check logs regularly
- Monitor resource usage
- Update dependencies periodically
- Backup database
- Test disaster recovery
- Review security settings
- Monitor API performance
