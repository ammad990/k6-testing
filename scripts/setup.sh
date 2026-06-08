#!/bin/bash

# K6 Project Setup Script
# This script sets up the K6 testing environment

set -e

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

# Function to detect OS
detect_os() {
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo "linux"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        echo "macos"
    elif [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
        echo "windows"
    else
        echo "unknown"
    fi
}

# Function to install K6 on macOS
install_k6_macos() {
    print_status "Installing K6 on macOS..."
    
    if command -v brew &> /dev/null; then
        print_status "Using Homebrew to install K6..."
        brew install k6
    elif command -v port &> /dev/null; then
        print_status "Using MacPorts to install K6..."
        sudo port install k6
    else
        print_error "Neither Homebrew nor MacPorts found. Please install one of them first."
        echo "Homebrew: https://brew.sh/"
        echo "MacPorts: https://www.macports.org/"
        exit 1
    fi
}

# Function to install K6 on Linux
install_k6_linux() {
    print_status "Installing K6 on Linux..."
    
    # Detect Linux distribution
    if [ -f /etc/debian_version ]; then
        print_status "Detected Debian/Ubuntu system..."
        sudo gpg -k
        sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
        echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
        sudo apt-get update
        sudo apt-get install k6
    elif [ -f /etc/redhat-release ]; then
        print_status "Detected RHEL/CentOS/Fedora system..."
        sudo dnf install https://github.com/grafana/k6/releases/download/v0.47.0/k6-v0.47.0-linux-amd64.rpm
    else
        print_warning "Unknown Linux distribution. Please install K6 manually."
        echo "Visit: https://k6.io/docs/getting-started/installation/"
        exit 1
    fi
}

# Function to install K6 on Windows
install_k6_windows() {
    print_status "Installing K6 on Windows..."
    
    if command -v choco &> /dev/null; then
        print_status "Using Chocolatey to install K6..."
        choco install k6
    elif command -v scoop &> /dev/null; then
        print_status "Using Scoop to install K6..."
        scoop install k6
    else
        print_warning "Neither Chocolatey nor Scoop found. Please install K6 manually."
        echo "Chocolatey: https://chocolatey.org/"
        echo "Scoop: https://scoop.sh/"
        echo "Manual installation: https://k6.io/docs/getting-started/installation/"
        exit 1
    fi
}

# Function to install K6
install_k6() {
    local os=$(detect_os)
    
    if command -v k6 &> /dev/null; then
        K6_VERSION=$(k6 version | head -n 1)
        print_success "K6 is already installed: $K6_VERSION"
        return 0
    fi
    
    print_status "K6 not found. Installing..."
    
    case $os in
        "macos")
            install_k6_macos
            ;;
        "linux")
            install_k6_linux
            ;;
        "windows")
            install_k6_windows
            ;;
        *)
            print_error "Unsupported operating system: $os"
            echo "Please install K6 manually from: https://k6.io/docs/getting-started/installation/"
            exit 1
            ;;
    esac
    
    # Verify installation
    if command -v k6 &> /dev/null; then
        K6_VERSION=$(k6 version | head -n 1)
        print_success "K6 installed successfully: $K6_VERSION"
    else
        print_error "K6 installation failed!"
        exit 1
    fi
}

# Function to create project structure
create_project_structure() {
    print_status "Creating project structure..."
    
    # Create directories
    mkdir -p tests config data scripts results
    
    print_success "Project structure created"
}

# Function to create environment file
create_env_file() {
    print_status "Creating environment file..."
    
    if [ ! -f .env ]; then
        cat > .env << EOF
# K6 Test Environment Variables
BASE_URL=https://httpbin.org
API_KEY=your-api-key-here
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=testpassword

# Development Environment
DEV_BASE_URL=http://localhost:8000
DEV_API_KEY=dev-api-key

# Staging Environment
STAGING_BASE_URL=https://staging-api.example.com
STAGING_API_KEY=staging-api-key

# Production Environment
PROD_BASE_URL=https://api.example.com
PROD_API_KEY=prod-api-key
EOF
        print_success "Created .env file"
    else
        print_warning ".env file already exists"
    fi
}

# Function to create .gitignore
create_gitignore() {
    print_status "Creating .gitignore file..."
    
    if [ ! -f .gitignore ]; then
        cat > .gitignore << EOF
# K6 Test Results
results/
*.json

# Environment files
.env
.env.local
.env.*.local

# Logs
*.log
logs/

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# IDE files
.vscode/
.idea/
*.swp
*.swo
*~

# Temporary files
tmp/
temp/
EOF
        print_success "Created .gitignore file"
    else
        print_warning ".gitignore file already exists"
    fi
}

# Function to make scripts executable
make_scripts_executable() {
    print_status "Making scripts executable..."
    
    chmod +x scripts/*.sh
    
    print_success "Scripts made executable"
}

# Function to run initial test
run_initial_test() {
    print_status "Running initial smoke test to verify setup..."
    
    if k6 run tests/smoke-test.js; then
        print_success "Initial test completed successfully!"
    else
        print_warning "Initial test failed. This might be expected if no API is running."
    fi
}

# Function to show next steps
show_next_steps() {
    echo ""
    print_success "K6 project setup completed!"
    echo ""
    echo "Next steps:"
    echo "1. Update the .env file with your actual API endpoints and credentials"
    echo "2. Modify test files in the tests/ directory to match your API"
    echo "3. Run tests using: ./scripts/run-tests.sh [test-type] [environment]"
    echo ""
    echo "Example commands:"
    echo "  ./scripts/run-tests.sh smoke development"
    echo "  ./scripts/run-tests.sh load staging"
    echo "  ./scripts/run-tests.sh stress production"
    echo ""
    echo "For more information, see the README.md file."
}

# Main setup function
main() {
    print_status "Setting up K6 project..."
    
    # Install K6
    install_k6
    
    # Create project structure
    create_project_structure
    
    # Create configuration files
    create_env_file
    create_gitignore
    
    # Make scripts executable
    make_scripts_executable
    
    # Run initial test
    run_initial_test
    
    # Show next steps
    show_next_steps
}

# Run main function
main "$@" 