# Deployment Guide

This guide covers different deployment options for CMT Analyzer.

## Table of Contents

- [Local Deployment](#local-deployment)
- [Docker Deployment](#docker-deployment)
- [Cloud Deployment](#cloud-deployment)
- [Production Checklist](#production-checklist)

## Local Deployment

### Prerequisites

- Node.js 14.x or higher
- npm or yarn
- Git

### Steps

1. Clone the repository:
```bash
git clone https://github.com/yourusername/cmt-analyzer.git
cd cmt-analyzer
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the server:
```bash
npm start
```

5. Access the application:
```
http://localhost:3000
```

## Docker Deployment

### Using Docker Compose (Recommended)

1. Build and start:
```bash
docker-compose up -d
```

2. View logs:
```bash
docker-compose logs -f
```

3. Stop:
```bash
docker-compose down
```

### Using Docker CLI

1. Build image:
```bash
docker build -t cmt-analyzer .
```

2. Run container:
```bash
docker run -d \
  -p 3000:3000 \
  -v $(pwd)/uploads:/app/uploads \
  -v $(pwd)/reports:/app/reports \
  --name cmt-analyzer \
  cmt-analyzer
```

## Cloud Deployment

### Heroku

1. Create Heroku app:
```bash
heroku create your-app-name
```

2. Set environment variables:
```bash
heroku config:set NODE_ENV=production
heroku config:set SESSION_SECRET=your-secret-key
```

3. Deploy:
```bash
git push heroku main
```

### AWS EC2

1. Launch EC2 instance (Ubuntu 20.04 LTS recommended)

2. SSH into instance:
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

3. Install Node.js:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

4. Clone and setup:
```bash
git clone https://github.com/yourusername/cmt-analyzer.git
cd cmt-analyzer
npm install --production
```

5. Use PM2 for process management:
```bash
sudo npm install -g pm2
pm2 start server.js --name cmt-analyzer
pm2 startup
pm2 save
```

6. Setup nginx as reverse proxy:
```bash
sudo apt-get install nginx
```

Create nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### DigitalOcean App Platform

1. Connect repository to DigitalOcean

2. Configure build settings:
   - Build Command: `npm install`
   - Run Command: `npm start`

3. Set environment variables in dashboard

4. Deploy

### Google Cloud Platform (GCP)

1. Install Google Cloud SDK

2. Create project:
```bash
gcloud projects create cmt-analyzer
gcloud config set project cmt-analyzer
```

3. Deploy to App Engine:
```bash
gcloud app deploy
```

## Production Checklist

### Security

- [ ] Change default SESSION_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Use environment variables for secrets
- [ ] Implement proper authentication
- [ ] Add security headers (helmet.js)
- [ ] Regular security audits

### Performance

- [ ] Enable compression
- [ ] Implement caching
- [ ] Optimize images and assets
- [ ] Use CDN for static files
- [ ] Database indexing
- [ ] Load balancing for high traffic

### Monitoring

- [ ] Setup error tracking (Sentry, Rollbar)
- [ ] Application monitoring (New Relic, DataDog)
- [ ] Logging (Winston, Morgan)
- [ ] Uptime monitoring
- [ ] Performance monitoring

### Backup & Recovery

- [ ] Database backups
- [ ] File storage backups
- [ ] Disaster recovery plan
- [ ] Regular backup testing

### Documentation

- [ ] API documentation
- [ ] Deployment procedures
- [ ] Troubleshooting guide
- [ ] User manual

### Testing

- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] Load testing
- [ ] Security testing
- [ ] Cross-browser testing

### Scaling

- [ ] Horizontal scaling ready
- [ ] Database replication
- [ ] Session management (Redis)
- [ ] File storage (S3, Cloud Storage)
- [ ] Queue system for heavy tasks

## Environment Variables

Required environment variables for production:

```env
NODE_ENV=production
PORT=3000
SESSION_SECRET=your-production-secret-key
MAX_FILE_SIZE=10485760
COMPANY_NAME=Your Company Name
```

## Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9
```

**Permission denied:**
```bash
# Fix permissions
sudo chown -R $USER:$USER /path/to/app
```

**Out of memory:**
```bash
# Increase Node.js memory limit
NODE_OPTIONS=--max-old-space-size=4096 npm start
```

## Support

For deployment issues:
- Check logs: `npm run logs`
- Open GitHub issue
- Contact support team

## Updates

To update to latest version:

```bash
git pull origin main
npm install
npm start
```

## Rollback

To rollback to previous version:

```bash
git log  # Find commit hash
git checkout <commit-hash>
npm install
npm start
```
