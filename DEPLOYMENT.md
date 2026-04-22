# Deployment Guide

## Prerequisites

- Docker & Docker Compose installed
- Server with at least 2GB RAM
- Domain name (optional, but recommended)
- SSL certificate (self-signed or Let's Encrypt)
- Cloudinary account (for video storage)

## Pre-Deployment Checklist

- [ ] Generate strong SECRET_KEY: `openssl rand -hex 32`
- [ ] Setup production database (managed or self-hosted PostgreSQL)
- [ ] Setup Redis (managed or self-hosted)
- [ ] Create Cloudinary account and get credentials
- [ ] Generate SSL certificates
- [ ] Prepare environment variables
- [ ] Setup domain DNS records
- [ ] Prepare backup strategy

## Environment Setup

### 1. Generate SSL Certificate

**Self-signed (Development/Testing):**
```bash
mkdir -p certs
openssl req -x509 -newkey rsa:4096 -nodes -out certs/server.crt \
  -keyout certs/server.key -days 365 -subj "/CN=localhost"
```

**Let's Encrypt (Production):**
```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com

# Copy to certs directory
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem certs/server.crt
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem certs/server.key
sudo chown $USER:$USER certs/*
```

### 2. Create Production .env

```bash
cp backend/.env.example backend/.env

# Edit backend/.env:
# - Change SECRET_KEY to secure random value
# - Update DATABASE_URL to production database
# - Update CLOUDINARY credentials
# - Set DEBUG=False
# - Update ALLOWED_ORIGINS
```

**Example production .env:**
```env
# Production Settings
APP_NAME=StreamingPlatform
APP_VERSION=1.0.0
DEBUG=False
SECRET_KEY=<random_secure_key_from_openssl>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Production Database
DATABASE_URL=postgresql+asyncpg://user:password@db.example.com:5432/streamdb

# Redis
REDIS_URL=redis://:password@redis.example.com:6379

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# CORS - Update for your domain
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# File Upload Limits
MAX_UPLOAD_SIZE=5368709120
```

## Deployment Methods

### Option 1: Docker Compose on VPS

1. **SSH to server:**
```bash
ssh user@your-server.com
```

2. **Clone repository:**
```bash
git clone https://github.com/yourusername/streaming-platform.git
cd streaming-platform
```

3. **Setup environment:**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with production values
nano backend/.env
```

4. **Create SSL certificates:**
```bash
mkdir -p certs
# For self-signed: See section above
# For Let's Encrypt: See section above
```

5. **Update nginx.conf:**
```bash
# Edit nginx.conf and set your domain
nano nginx.conf
```

6. **Deploy:**
```bash
docker-compose -f docker-compose.yml up -d
```

7. **Verify:**
```bash
docker-compose ps
docker-compose logs -f
```

### Option 2: Docker with External Database

Update `docker-compose.yml`:
```yaml
# Remove postgres service and update backend environment:
services:
  backend:
    environment:
      DATABASE_URL: postgresql+asyncpg://user:pass@prod-db:5432/streamdb
      REDIS_URL: redis://:password@prod-redis:6379
```

### Option 3: Kubernetes Deployment

Create Helm chart or Kubernetes manifests:
```bash
# Example structure:
k8s/
├── configmap.yaml
├── secret.yaml
├── backend-deployment.yaml
├── frontend-deployment.yaml
├── postgres-statefulset.yaml
├── redis-deployment.yaml
└── nginx-ingress.yaml
```

## Post-Deployment

### 1. Initialize Database

```bash
# Connect to backend container
docker-compose exec backend bash

# Run migrations (if alembic is configured)
alembic upgrade head

# Or create tables
python -c "from app.database import engine, Base; from app.models import *; asyncio.run(engine.begin().run_sync(Base.metadata.create_all))"
```

### 2. Verify Services

```bash
# Check health
curl https://yourdomain.com/health

# Check API docs
curl https://yourdomain.com/docs

# Test frontend
curl https://yourdomain.com/
```

### 3. Setup Monitoring

```bash
# Enable logging to file
docker-compose logs --tail=100 > deploy.log

# Monitor resource usage
docker stats

# Setup log rotation
sudo apt-get install logrotate
```

### 4. Backup Strategy

```bash
# Database backup script
#!/bin/bash
BACKUP_DIR="/backups/database"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T postgres pg_dump -U postgres streamdb | \
  gzip > "$BACKUP_DIR/streamdb_$DATE.sql.gz"

# Schedule with cron
# 0 2 * * * /path/to/backup.sh
```

## Scaling Strategies

### 1. Horizontal Scaling
```yaml
services:
  backend:
    deploy:
      replicas: 3
  
  # Add load balancer in front
```

### 2. Database Optimization
- Enable read replicas
- Add connection pooling (PgBouncer)
- Optimize slow queries
- Add database indices

### 3. Redis Optimization
- Enable persistence
- Configure eviction policy
- Monitor memory usage
- Consider Redis Cluster

### 4. CDN Integration
- Configure Cloudinary CDN
- Cache static assets
- Use CloudFlare or similar
- Implement browser caching

## Security Hardening

### 1. Nginx Security
```nginx
# Already configured in nginx.conf:
- SSL/TLS with strong ciphers
- Security headers
- HSTS
- X-Frame-Options
- X-Content-Type-Options
- X-XSS-Protection
```

### 2. Application Security
- [ ] Regular dependency updates: `pip install --upgrade -r requirements.txt`
- [ ] SQL injection prevention (SQLAlchemy parameterized queries)
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] HTTPS enforced
- [ ] Secure password hashing (bcrypt)

### 3. Infrastructure Security
- [ ] Firewall rules configured
- [ ] SSH key-based authentication
- [ ] Disable root login
- [ ] Regular security updates
- [ ] Intrusion detection
- [ ] VPN for database access

### 4. Data Protection
- [ ] Regular backups
- [ ] Backup encryption
- [ ] Database encryption at rest
- [ ] SSL/TLS for all connections
- [ ] Secrets management

## Troubleshooting Deployment

### Container won't start
```bash
docker-compose logs backend
docker-compose build --no-cache backend
docker-compose up backend
```

### Database connection error
```bash
# Test connection
docker-compose exec backend python -c "from app.database import engine; print(engine)"

# Check DATABASE_URL in .env
echo $DATABASE_URL
```

### High memory usage
```bash
# Check which service
docker stats

# Limit resources in docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M
```

### SSL certificate issues
```bash
# Verify certificate
openssl x509 -in certs/server.crt -text -noout

# Test SSL
curl -I https://yourdomain.com

# Check nginx config
docker-compose exec nginx nginx -t
```

## Monitoring & Maintenance

### 1. Health Checks
```bash
# Setup regular monitoring
curl -f https://yourdomain.com/health || alert

# Monitor logs
tail -f /var/log/docker/stream_backend.log
```

### 2. Performance Monitoring
```bash
# Resource usage
docker stats streaming-platform_backend_1

# Database statistics
docker-compose exec postgres psql -U postgres -d streamdb -c "SELECT * FROM pg_stat_statements;"

# Redis memory
docker-compose exec redis redis-cli INFO memory
```

### 3. Regular Maintenance
- [ ] Weekly: Check logs, monitor resource usage
- [ ] Monthly: Update dependencies, run security scan
- [ ] Quarterly: Test backup/restore, capacity planning
- [ ] Annually: Security audit, disaster recovery drill

## Rollback Procedure

```bash
# Save current state
docker-compose ps > current_state.txt

# If problems occur:
docker-compose down
docker-compose pull
docker-compose up -d

# Or rollback to previous image
docker-compose up -d --force-recreate backend:previous-tag
```

## Support & Documentation

- **Issues**: Check Docker logs first
- **Performance**: Use `docker stats` and database slow query logs
- **Security**: Regular security audits and dependency updates
- **Scaling**: Monitor metrics and adjust resources

## Production Readiness Checklist

- [ ] SSL/TLS certificates installed
- [ ] Database backups working
- [ ] Monitoring and alerting set up
- [ ] Logging to persistent storage
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Security headers in nginx
- [ ] Database optimization done
- [ ] Load testing completed
- [ ] Disaster recovery plan created
- [ ] Team trained on operations
- [ ] Documentation updated
- [ ] Runbooks created for common tasks
