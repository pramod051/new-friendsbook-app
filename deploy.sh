#!/bin/bash

# Friendbook Deployment Script
echo "🌟 Starting Friendbook deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_warning ".env file not found. Creating from template..."
    cp .env.example .env 2>/dev/null || {
        cat > .env << EOF
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://admin:friendbook123@mongodb:27017/friendbook?authSource=admin
JWT_SECRET=your_super_secret_jwt_key_change_in_production_$(date +%s)
CLIENT_URL=http://localhost:5000
REDIS_URL=redis://redis:6379
EOF
    }
    print_success ".env file created. Please review and update the configuration."
fi

# Stop existing containers
print_status "Stopping existing containers..."
docker-compose down

# Build and start containers
print_status "Building and starting containers..."
docker-compose up -d --build

# Wait for services to be healthy
print_status "Waiting for services to be healthy..."
sleep 30

# Check if all services are running
if docker-compose ps | grep -q "Up (healthy)"; then
    print_success "All services are running and healthy!"
else
    print_warning "Some services might not be fully ready yet. Checking status..."
    docker-compose ps
fi

# Display access information
echo ""
echo "🎉 Friendbook deployment completed!"
echo ""
echo "📱 Access your application:"
echo "   • Main Application: http://localhost"
echo "   • Direct Backend: http://localhost:5000"
echo "   • Health Check: http://localhost:5000/api/health"
echo ""
echo "🔧 Demo Accounts:"
echo "   • Email: demo@friendbook.com | Password: demo123"
echo "   • Email: user@friendbook.com | Password: user123"
echo ""
echo "📊 Monitoring:"
echo "   • View logs: docker-compose logs -f friendbook-app"
echo "   • Check status: docker-compose ps"
echo "   • Stop services: docker-compose down"
echo ""
echo "🚀 Happy socializing with Friendbook!"
