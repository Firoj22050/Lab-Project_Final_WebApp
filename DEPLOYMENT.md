# 🚀 Deployment Guide

## Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Environment variables configured
- [ ] Database backed up
- [ ] SSL certificate obtained
- [ ] Domain configured
- [ ] Server environment prepared

---

## Deployment Options

## Option 1: Deploy on Localhost (Development)

### What You Did
```bash
npm install
npm start
# Application runs on http://localhost:3000
```

### Suitable For
- Development and testing
- Educational purposes
- Single user/small team
- Learning and experimentation

---

## Option 2: Deploy on Linux Server

### Prerequisites
```bash
# Ubuntu 20.04+ or similar
Node.js v14+
MySQL v5.7+
nginx (optional, for reverse proxy)
```

### Step-by-Step Deployment

#### 1. SSH into Your Server
```bash
ssh user@your-server-ip
cd /var/www/
```

#### 2. Clone/Upload Project
```bash
# Option A: Git clone
git clone <your-repo-url> sms
cd sms

# Option B: Upload via SFTP
# Use FileZilla or similar to upload files
```

#### 3. Install Dependencies
```bash
npm install --production
```

#### 4. Configure Environment
```bash
cp .env.example .env
nano .env

# Edit with your production settings:
# - Change DB credentials
# - Set JWT_SECRET to strong random string
# - Set NODE_ENV=production
# - Configure PORT
```

#### 5. Setup MySQL
```bash
mysql -u root -p
source schema.sql
```

Or create database and import:
```bash
mysql -u root -p < schema.sql
```

#### 6. Start Application with PM2
```bash
# Install PM2 (process manager)
npm install -g pm2

# Start application
pm2 start backend/server.js --name "sms"

# Auto-restart on reboot
pm2 startup
pm2 save

# Check status
pm2 status
pm2 logs sms
```

#### 7. Setup Nginx Reverse Proxy (Optional but Recommended)
```bash
# Install nginx
sudo apt-get install nginx

# Create config file
sudo nano /etc/nginx/sites-available/sms

# Add configuration:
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

# Enable site
sudo ln -s /etc/nginx/sites-available/sms /etc/nginx/sites-enabled/

# Test nginx config
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

#### 8. Setup SSL with Let's Encrypt
```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renew
sudo systemctl enable certbot.timer
```

---

## Option 3: Deploy on Heroku

### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed

### Steps

#### 1. Create Heroku App
```bash
heroku login
heroku create your-app-name
```

#### 2. Add MySQL Database
```bash
# Using ClearDB MySQL add-on
heroku addons:create cleardb:ignite
```

#### 3. Set Environment Variables
```bash
heroku config:set JWT_SECRET="your-strong-secret"
heroku config:set NODE_ENV="production"
```

#### 4. Create Procfile
```bash
# In project root, create file: Procfile
web: node backend/server.js
```

#### 5. Deploy
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

#### 6. View Logs
```bash
heroku logs --tail
```

---

## Option 4: Deploy on Docker

### Create Dockerfile
```dockerfile
FROM node:16

WORKDIR /app

# Copy files
COPY package*.json ./
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# Install dependencies
RUN npm install --production

# Expose port
EXPOSE 3000

# Start app
CMD ["npm", "start"]
```

### Create docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DB_HOST: db
      DB_USER: root
      DB_PASSWORD: password
      DB_NAME: student_management_system
    depends_on:
      - db

  db:
    image: mysql:5.7
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: student_management_system
    volumes:
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql
      - db_data:/var/lib/mysql

volumes:
  db_data:
```

### Build and Run
```bash
docker-compose up -d
```

Application runs on: http://localhost:3000

---

## Option 5: Deploy on AWS EC2

### Prerequisites
- AWS Account
- EC2 instance (Ubuntu 20.04)
- Security group configured (ports 80, 443, 3000)

### Steps

#### 1. Connect to Instance
```bash
ssh -i your-key.pem ubuntu@ec2-instance-ip
```

#### 2. Install Requirements
```bash
sudo apt-get update
sudo apt-get install nodejs npm mysql-server
```

#### 3. Setup Application (Same as Linux Server)
```bash
# Follow steps from "Deploy on Linux Server" section
```

#### 4. Setup Elastic IP (Optional)
- Allocate Elastic IP for consistent address
- Associate with your EC2 instance

---

## Option 6: Deploy on DigitalOcean

### Prerequisites
- DigitalOcean Account
- Droplet created (Ubuntu 20.04)

### Steps
```bash
# SSH into droplet
ssh root@your-droplet-ip

# Follow the Linux Server deployment steps above
```

---

## Production Best Practices

### 1. Environment Configuration
```bash
# .env (Never commit to git!)
NODE_ENV=production
DB_HOST=database-server
DB_USER=prod_user
DB_PASSWORD=strong_password_here
JWT_SECRET=very_long_random_string_minimum_32_chars
PORT=3000
CORS_ORIGIN=https://yourdomain.com
```

### 2. Database Optimization
```sql
-- Add indexes for faster queries
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_student_user_id ON students(user_id);
CREATE INDEX idx_student_roll ON students(roll_number);
CREATE INDEX idx_attendance_student_date ON attendance(student_id, date);
CREATE INDEX idx_marks_student_subject ON marks(student_id, subject_name);
```

### 3. Security Hardening
```bash
# Update all packages
sudo apt-get update && sudo apt-get upgrade

# Disable root SSH login
# Use SSH keys instead of passwords
# Configure firewall (UFW)
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

### 4. Backup Strategy
```bash
# Daily database backup
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u root -p database_name > /backups/sms_backup_$DATE.sql
```

### 5. Monitoring & Logging
```bash
# PM2 monitoring
pm2 monit

# View logs
pm2 logs sms

# Setup log rotation
sudo apt-get install logrotate
```

---

## Performance Optimization

### Frontend Optimization
```bash
# Minify CSS and JS
# Use CDN for external libraries
# Enable compression
# Cache static assets
```

### Backend Optimization
```javascript
// Use connection pooling (already implemented)
// Add database query indexes
// Implement response caching
// Use compression middleware
```

### Database Optimization
```sql
-- Regularly run OPTIMIZE TABLE
OPTIMIZE TABLE users;
OPTIMIZE TABLE students;
OPTIMIZE TABLE attendance;
OPTIMIZE TABLE marks;

-- Monitor table sizes
SELECT 
    table_name, 
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS "Size in MB"
FROM information_schema.TABLES;
```

---

## Monitoring & Maintenance

### Uptime Monitoring
- Use UptimeRobot
- Configure alerts for downtime
- Monitor error rates

### Performance Monitoring
```bash
# CPU and Memory
top

# Disk Space
df -h

# Network
netstat -i
```

### Database Monitoring
```sql
-- Check active connections
SHOW PROCESSLIST;

-- Check table sizes
SELECT table_name, table_rows 
FROM information_schema.tables 
WHERE table_schema = 'student_management_system';
```

---

## Rollback Plan

If something goes wrong:

```bash
# Stop application
pm2 stop sms

# Revert to previous version
git revert <commit-hash>

# Restore database backup
mysql -u root -p database_name < backup.sql

# Restart
pm2 start sms
```

---

## SSL Certificate Configuration

### Self-Signed Certificate (Testing)
```bash
openssl req -x509 -newkey rsa:4096 -nodes -out cert.pem -keyout key.pem -days 365
```

### Let's Encrypt (Production)
```bash
sudo apt-get install certbot
sudo certbot certonly --standalone -d yourdomain.com
```

### Configure in Node
```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('path/to/key.pem'),
  cert: fs.readFileSync('path/to/cert.pem')
};

https.createServer(options, app).listen(443);
```

---

## Scaling Considerations

### Horizontal Scaling
- Multiple app instances behind load balancer
- Shared database server
- Session storage (Redis)

### Vertical Scaling
- Larger server instances
- More CPU/RAM
- Faster disk (SSD)

### Database Optimization
- Read replicas for reporting
- Caching layer (Redis)
- Query optimization

---

## Troubleshooting Production Issues

### Application Won't Start
```bash
pm2 logs sms
# Check database connection
# Verify environment variables
# Check port availability
```

### High Memory Usage
```bash
pm2 monit
# Implement pagination
# Add caching
# Optimize queries
```

### Slow Queries
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SHOW GLOBAL VARIABLES LIKE 'long_query_time';
```

### Database Connection Errors
```bash
# Check MySQL status
sudo systemctl status mysql

# Verify credentials
# Check max connections limit
```

---

## Post-Deployment Checklist

- [ ] Application running smoothly
- [ ] Database backups working
- [ ] SSL certificate installed
- [ ] Monitoring setup complete
- [ ] Error logging enabled
- [ ] Admin account secured
- [ ] Demo accounts changed or disabled
- [ ] Email notifications configured
- [ ] Regular maintenance scheduled
- [ ] Disaster recovery plan documented

---

## Support & Maintenance

### Regular Tasks
- Weekly: Check backups, monitor logs
- Monthly: Database optimization, security updates
- Quarterly: Performance review, scaling assessment

### Emergency Contacts
- Database Admin
- System Administrator
- Security Team

---

## Documentation for Team

Create these docs for your team:
- Database backup procedures
- Deployment procedures
- Troubleshooting guide
- Rollback procedures
- Password management policy

---

**Happy Deploying!** 🚀
