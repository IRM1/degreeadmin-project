# DegreeAdmin Docker Deployment Guide

## Quick Start for Team Members

**One-Command Deployment:**
```bash
git clone https://github.com/Luximo/degreeadmin-project.git
cd degreeadmin-project
git checkout feature/solo-auth-system
docker-compose up
```

**Access the application at:**
- Frontend: http://localhost:3002
- Backend API: http://localhost:3001
- Login with: `mydegree` / `TempPass123!`

---

## Complete Deployment Guide

### Prerequisites

#### System Requirements
- **Operating System**: Windows 10/11, macOS 10.14+, or Linux (Ubuntu 18.04+)
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk Space**: 2GB free space for Docker images and containers
- **Network**: Internet connection for Docker image downloads

#### Required Software Installation

**Docker Engine Installation:**

For **Windows**:
```bash
# Download Docker Desktop from https://docs.docker.com/desktop/install/windows/
# Run the installer and restart your computer
# Verify installation:
docker --version
docker-compose --version
```

For **macOS**:
```bash
# Download Docker Desktop from https://docs.docker.com/desktop/install/mac/
# Drag Docker.app to Applications folder
# Verify installation:
docker --version
docker-compose --version
```

For **Linux (Ubuntu/Debian)**:
```bash
# Update package index
sudo apt update

# Install Docker
sudo apt install docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker $USER

# Log out and log back in, then verify:
docker --version
docker-compose --version
```

**Git Installation:**
```bash
# Windows: Download from https://git-scm.com/download/win
# macOS: git --version (will prompt to install if missing)
# Linux: sudo apt install git
```

### Repository Setup

#### Step 1: Clone the Repository and Switch to Docker Branch
```bash
# Clone the project and checkout the Docker implementation branch
git clone -b feature/solo-auth-system https://github.com/Luximo/degreeadmin-project.git

# Navigate to project directory
cd degreeadmin-project

# Verify you're on the correct branch
git branch
# Should show: * feature/solo-auth-system

# Verify you're in the correct directory
ls -la
# You should see: docker-compose.yml, backend/, frontend/, database/
```

#### Step 2: Verify Docker Files
```bash
# Verify Docker files exist
ls -la
# Should include: docker-compose.yml, .dockerignore
ls backend/
# Should include: Dockerfile
ls frontend/
# Should include: Dockerfile, nginx.conf
ls database/
# Should include: export-local-db.sh, init/
```

### Docker Deployment Process

#### Step 3: Verify Docker Configuration
```bash
# Test Docker Compose configuration
docker-compose config

# Expected output: Parsed YAML configuration without errors
# Ignore the warning about 'version' attribute being obsolete
```

#### Step 4: Initial System Startup
```bash
# Start all services (will download images on first run)
docker-compose up

# Alternative: Run in background
docker-compose up -d
```

**First-time startup process:**
1. **Image Downloads** (2-3 minutes): PostgreSQL 15, Node.js 18-alpine, Nginx alpine
2. **Database Initialization** (30 seconds): Creates database with 8 weeks of development data
3. **Backend Startup** (15 seconds): Node.js server initialization and database connection
4. **Frontend Build & Serve** (45 seconds): React app compilation and nginx startup

**Expected Console Output:**
```
[+] Running 3/3
 ✔ Container degreeadmin_postgres_new   Healthy
 ✔ Container degreeadmin_backend_new    Started  
 ✔ Container degreeadmin_frontend_new   Started

degreeadmin_postgres_new  | database system is ready to accept connections
degreeadmin_backend_new   | Server running on port 5000
degreeadmin_backend_new   | Database: Connected and ready
degreeadmin_frontend_new  | [nginx started successfully]
```

#### Step 5: System Verification

**Check Container Status:**
```bash
# View running containers
docker-compose ps

# Expected output:
# NAME                        STATUS    PORTS
# degreeadmin_postgres_new    Up        0.0.0.0:5433->5432/tcp
# degreeadmin_backend_new     Up        0.0.0.0:3001->5000/tcp  
# degreeadmin_frontend_new    Up        0.0.0.0:3002->80/tcp
```

**Test System Health:**
```bash
# Test backend API
curl http://localhost:3001/api/health

# Expected response:
# {"success":true,"message":"API is healthy","timestamp":"...","status":"OK"}

# Test frontend (should return HTML)
curl http://localhost:3002

# Test database connection
docker exec degreeadmin_postgres_new pg_isready -U postgres
# Expected: accepting connections
```

### Application Access and Testing

#### Access Points
- **Main Application**: http://localhost:3002
- **Backend API Documentation**: http://localhost:3001/api/health
- **Database**: `localhost:5433` (for debugging only)

#### Test User Accounts

**Student Accounts:**
```
Username: mydegree    | Password: TempPass123!  | Role: Student (1 major)
Username: planacad    | Password: TempPass124!  | Role: Student (1 major, 1 minor)
Username: coursest    | Password: TempPass126!  | Role: Student (2 majors, 1 minor)
```

**Faculty Accounts:**
```
Username: facultad    | Password: FacPass123!@  | Role: Faculty (3 advisees)
Username: advising    | Password: FacPass124!@  | Role: Faculty (2 advisees)
```

**Administrator Accounts:**
```
Username: mainsyst    | Password: AdminPass1!@  | Role: Administrator
Username: sysmaint    | Password: AdminPass2!@  | Role: Administrator
```

#### Verification Workflow

**1. Frontend Access Test:**
```bash
# Navigate to http://localhost:3002
# Should see DegreeAdmin login page
# API Connection Status should show all green indicators
```

**2. Authentication Test:**
```bash
# Login with: mydegree / TempPass123!
# Should redirect to student dashboard
# Should display program enrollment and course options
```

**3. Role-Based Access Test:**
```bash
# Logout and login with: facultad / FacPass123!@
# Should display faculty dashboard with advisee management
# Should show approval queue and student oversight tools
```

**4. Database Integrity Test:**
```bash
# Connect to database
psql -h localhost -p 5433 -U postgres -d degreeadmin_docker
# Password: docker_password_2024

# Verify data
SELECT COUNT(*) FROM users;      -- Should return 13
SELECT COUNT(*) FROM courses;    -- Should return 52
SELECT COUNT(*) FROM programs;   -- Should return 4
\q
```

### Troubleshooting Common Issues

## Local Development Setup (Hybrid Docker + NPM)

The recommended workflow for active development (making frequent code changes) is to run the database via Docker for consistency, but run the frontend and backend directly with NPM for the fastest feedback loop.

This guide addresses the common `ECONNREFUSED 127.0.0.1:5432` error that occurs when mixing these environments.

### 1. Initial Setup (One-Time)

You must first run the full `docker-compose up` at least once. This step creates the persistent database volume, runs all Sequelize migrations, and seeds the academic data (52 courses, users, etc.).

1. **Run Full Stack (First Time Only):**
    ```bash
    docker-compose up -d
    ```

2. **Shut Down Containers:** Stop the temporary backend and frontend containers, keeping the database persistent volume:
    ```bash
    docker-compose down
    ```

3. **Install Dependencies:** Install all required Node packages for both the backend and frontend locally.
    ```bash
    cd backend
    npm install
    cd ../frontend
    npm install
    cd .. # Return to project root
    ```

---

### 2. Configure Local Environment Variables

To allow your local NPM backend to connect to the Docker-managed PostgreSQL database, you must update your local `backend/.env` file to use the credentials and port exposed by Docker.

Create/update your **`backend/.env`** file with the following values (matching the `docker-compose.yml` configuration):

```env
NODE_ENV=development
PORT=5000

# --- Docker Database Credentials ---

DB_HOST=localhost
DB_PORT=5433                # CRITICAL: Must match the host port exposed in docker-compose.yml (5433:5432)
DB_NAME=degreeadmin_docker  # CRITICAL: Must match the POSTGRES_DB in docker-compose.yml
DB_USER=postgres
DB_PASSWORD=docker_password_2024  # CRITICAL: Must match the POSTGRES_PASSWORD in docker-compose.yml

# -----------------------------------

JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_random
FRONTEND_URL=http://localhost:3000
```

---

### 3. Day-to-Day Hybrid Workflow

Once the database is initialized and your local `.env` is updated, follow this sequence for daily development:

| Step | Command | Result | Notes |
| :--- | :--- | :--- | :--- |
| **A. Start Database** | `docker-compose up -d postgres` | Starts the PostgreSQL container on `localhost:5433`. | **Only needed if the machine was shut down or the container was stopped.** |
| **B. Start Backend** | `cd backend` <br> `npm start` | Runs the Express server locally, connecting to `localhost:5433`. | Fast feedback loop for backend logic changes (e.g., co-op workflow fixes). |
| **C. Start Frontend** | `cd frontend` <br> `npm start` | Runs the React app locally. | Connects to the local backend on `http://localhost:5000` (or your configured port). |
| **D. Stop** | `Ctrl+C` in both terminals | Stops the local NPM processes. | The **PostgreSQL container remains running** for the next session. |
| **E. Full Shutdown** | `docker-compose down` | Stops and removes all containers (only used at end of day or for full cleanup). | All persistent data is safe in the Docker volume. |

#### Port Conflicts

**Symptoms:** 
```
Error: bind: address already in use
```

**Diagnosis:**
```bash
# Check what's using the ports
lsof -i :3001  # Backend port
lsof -i :3002  # Frontend port  
lsof -i :5433  # Database port
```

**Solutions:**
```bash
# Option 1: Kill conflicting processes
sudo kill -9 [PID]

# Option 2: Change ports in docker-compose.yml
# Edit docker-compose.yml and change port mappings:
# "3003:5000" instead of "3001:5000"
# "3004:80" instead of "3002:80"
```

#### Docker Permission Issues (Linux)

**Symptoms:**
```
permission denied while trying to connect to Docker daemon
```

**Solution:**
```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Log out and log back in, or run:
newgrp docker

# Test access
docker ps
```

#### Container Startup Failures

**Symptoms:** Containers exit immediately or fail to start

**Diagnostic Steps:**
```bash
# Check container logs
docker-compose logs postgres
docker-compose logs backend
docker-compose logs frontend

# Check system resources
docker system df
docker stats
```

**Common Solutions:**
```bash
# Clean restart
docker-compose down --remove-orphans
docker-compose up --build

# Clear Docker cache if needed
docker system prune -f
```

#### Database Connection Issues

**Symptoms:** Backend shows database connection errors

**Diagnosis:**
```bash
# Check PostgreSQL container status
docker-compose logs postgres

# Test database directly
docker exec degreeadmin_postgres_new pg_isready -U postgres

# Verify database exists
docker exec degreeadmin_postgres_new psql -U postgres -l
```

**Solutions:**
```bash
# Restart database container
docker-compose restart postgres

# If database is corrupted, rebuild:
docker-compose down
docker volume rm degreeadmin3_postgres_data
docker-compose up
```

#### Frontend Build Failures

**Symptoms:** Frontend container exits or shows build errors

**Diagnosis:**
```bash
# Check frontend build logs
docker-compose logs frontend

# Rebuild frontend with verbose output
docker-compose build --no-cache frontend
```

**Solutions:**
```bash
# Common fix: Clear npm cache in build
# Edit frontend/Dockerfile and add:
# RUN npm cache clean --force

# Rebuild container
docker-compose build frontend
docker-compose up
```

### Development Workflow

#### Making Code Changes

**Backend Changes:**
```bash
# After modifying backend code
docker-compose build backend
docker-compose restart backend

# Or rebuild everything
docker-compose up --build
```

**Frontend Changes:**
```bash
# After modifying frontend code
docker-compose build frontend
docker-compose restart frontend

# Or rebuild everything  
docker-compose up --build
```

**Database Schema Changes:**
```bash
# If local database has been updated
./database/export-local-db.sh
docker-compose down
docker volume rm degreeadmin3_postgres_data
docker-compose up --build
```

#### Viewing Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs postgres
docker-compose logs frontend

# Follow logs in real-time
docker-compose logs -f backend

# View last 50 lines
docker-compose logs --tail=50 backend
```

#### Container Management

```bash
# Stop all services
docker-compose down

# Stop and remove containers, networks, volumes
docker-compose down --volumes --remove-orphans

# Restart specific service
docker-compose restart backend

# Scale services (if needed)
docker-compose up --scale backend=2

# Execute commands in running containers
docker exec -it degreeadmin_backend_new bash
docker exec -it degreeadmin_postgres_new psql -U postgres
```

### Performance Optimization

#### Resource Monitoring
```bash
# Monitor resource usage
docker stats

# Check disk usage
docker system df

# View container processes
docker-compose top
```

#### Optimization Tips
- **Build Performance**: Use `docker-compose build --parallel` for faster builds
- **Memory Usage**: Current setup uses ~200MB total RAM
- **Disk Space**: Clean unused images with `docker image prune -f`
- **Network Performance**: Containers communicate via internal Docker network

### Security Considerations

#### Production Deployment Checklist
- [ ] Change default passwords in `docker-compose.yml`
- [ ] Remove database port exposure (`5433:5432` mapping)
- [ ] Use environment variables for sensitive configuration
- [ ] Implement SSL/TLS termination
- [ ] Configure proper firewall rules
- [ ] Use specific Docker image versions (not `latest`)

#### Development Security
- [ ] Database access restricted to application containers
- [ ] JWT secrets are environment-specific
- [ ] No sensitive data in container logs
- [ ] Regular security updates for base images

### Backup and Recovery

#### Database Backup
```bash
# Create database backup
docker exec degreeadmin_postgres_new pg_dump -U postgres degreeadmin_docker > backup_$(date +%Y%m%d).sql

# Automated backup script
echo '#!/bin/bash
docker exec degreeadmin_postgres_new pg_dump -U postgres degreeadmin_docker > backup_$(date +%Y%m%d_%H%M%S).sql
find . -name "backup_*.sql" -mtime +7 -delete
' > backup.sh && chmod +x backup.sh
```

#### System Recovery
```bash
# Restore from backup
docker exec -i degreeadmin_postgres_new psql -U postgres degreeadmin_docker < backup_20250925.sql

# Complete system reset
docker-compose down --volumes
docker system prune -f
git pull origin feature/solo-auth-system
docker-compose up --build
```

### Advanced Configuration

#### Environment Customization

Create `.env` file for custom configuration:
```env
# Custom port mappings
BACKEND_PORT=3001
FRONTEND_PORT=3002
DB_PORT=5433

# Custom database configuration  
DB_PASSWORD=your_secure_password_here
JWT_SECRET=your_custom_jwt_secret_key

# Custom build arguments
REACT_APP_API_URL=http://localhost:3001/api
```

Update `docker-compose.yml` to use environment variables:
```yaml
environment:
  DB_PASSWORD: ${DB_PASSWORD:-docker_password_2024}
ports:
  - "${BACKEND_PORT:-3001}:5000"
```

#### Production Deployment

For production deployment, create `docker-compose.prod.yml`:
```yaml
version: '3.8'
services:
  postgres:
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
    
  backend:
    environment:
      NODE_ENV: production
      DB_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password

secrets:
  db_password:
    external: true
```

Deploy with:
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Support and Documentation

#### Additional Resources
- **Project Documentation**: See `DOCKER_IMPLEMENTATION_README.md` for technical details
- **Development Logs**: Weeks 1-8 development documentation in repository
- **Issue Reporting**: Create GitHub issues for bugs or feature requests

#### Getting Help
1. **Check Logs**: Use `docker-compose logs [service]` for error details
2. **Verify Configuration**: Run `docker-compose config` to validate setup
3. **System Health**: Check `docker-compose ps` and `docker stats` for container status
4. **Database State**: Connect to database and verify data integrity
5. **Network Connectivity**: Test API endpoints with curl commands

#### Common Commands Quick Reference
```bash
# Essential commands
docker-compose up -d              # Start in background
docker-compose down               # Stop all services
docker-compose logs -f backend    # Follow backend logs
docker-compose restart frontend   # Restart frontend only
docker-compose build --no-cache   # Rebuild without cache
docker system prune -f            # Clean up resources
```

## Conclusion

This deployment guide provides complete instructions for team members to access and run the DegreeAdmin system using Docker. The containerized environment preserves 8 weeks of development work and provides immediate access to a fully functional academic planning system.

The Docker implementation eliminates complex setup procedures, ensures consistent environments across different machines, and enables rapid deployment for development, testing, and demonstration purposes.

For technical details about the Docker implementation process, refer to `DOCKER_IMPLEMENTATION_README.md` in the repository.