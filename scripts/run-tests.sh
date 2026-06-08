#!/bin/bash

# K6 Test Runner Script
# Usage: ./scripts/run-tests.sh [test-type] [--env|-e environment]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
TEST_TYPE=""
ENVIRONMENT="development"
BYPASS_CONFIRMATION=false
OUTPUT_DIR="./results"
CONFIG_FILE="./config/k6-config.json"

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

# Function to check if K6 is installed
check_k6_installation() {
    if ! command -v k6 &> /dev/null; then
        print_error "K6 is not installed. Please install K6 first."
        echo "Visit https://k6.io/docs/getting-started/installation/ for installation instructions."
        exit 1
    fi
    
    K6_VERSION=$(k6 version | head -n 1)
    print_success "K6 is installed: $K6_VERSION"
}

# Function to create output directory
create_output_dir() {
    if [ ! -d "$OUTPUT_DIR" ]; then
        mkdir -p "$OUTPUT_DIR"
        print_status "Created output directory: $OUTPUT_DIR"
    fi
}

# Function to validate test type
validate_test_type() {
    case $TEST_TYPE in
        "auth-demo"|"demo"|"converted")
            print_status "Test type: $TEST_TYPE"
            ;;
        *)
            # Check if it's a dynamic test file in tests/ directory
            local test_file="./tests/${TEST_TYPE}-test.js"
            if [ -f "$test_file" ]; then
                print_status "Test type: $TEST_TYPE (dynamic)"
            else
                print_error "Invalid test type: $TEST_TYPE"
                echo "Valid test types: auth-demo (or demo), converted"
                echo "Or any test file in tests/ directory (e.g., color-filter for color-filter-test.js)"
                # List available test files
                echo "Available test files:"
                for file in ./tests/*-test.js; do
                    if [ -f "$file" ]; then
                        basename=$(basename "$file" -test.js)
                        echo "  $basename"
                    fi
                done
                exit 1
            fi
            ;;
    esac
}

# Function to validate environment
validate_environment() {
    case $ENVIRONMENT in
        "development"|"staging"|"production")
            print_status "Environment: $ENVIRONMENT"
            ;;
        *)
            print_error "Invalid environment: $ENVIRONMENT"
            echo "Valid environments: development, staging, production"
            exit 1
            ;;
    esac
}

# Function to get test file
get_test_file() {
    case $TEST_TYPE in
        "auth-demo"|"demo")
            echo "./tests/auth-demo-test.js"
            ;;
        "converted")
            echo "./tests/converted-studio-test.js"
            ;;
        *)
            # For dynamic test types, look for corresponding test file
            local test_file="./tests/${TEST_TYPE}-test.js"
            if [ -f "$test_file" ]; then
                echo "$test_file"
            else
                echo "./tests/auth-demo-test.js"
            fi
            ;;
    esac
}

# Function to run test
run_test() {
    local test_file=$1
    local timestamp=$(date +"%Y%m%d_%H%M%S")
    local output_file="$OUTPUT_DIR/${TEST_TYPE}_${ENVIRONMENT}_${timestamp}.json"
    
    print_status "Running $TEST_TYPE test for $ENVIRONMENT environment..."
    print_status "Test file: $test_file"
    print_status "Output file: $output_file"
    
    # Load environment variables from environment-specific .env file
    local env_file=".env.${ENVIRONMENT}"
    local default_env_file=".env"
    
    if [ -f "$env_file" ]; then
        print_status "Loading environment variables from $env_file..."
        # Use source to properly handle quoted values and special characters
        set -a  # automatically export all variables
        source "$env_file"
        set +a  # turn off automatic export
    elif [ -f "$default_env_file" ]; then
        print_status "Loading environment variables from $default_env_file..."
        # Use source to properly handle quoted values and special characters
        set -a  # automatically export all variables
        source "$default_env_file"
        set +a  # turn off automatic export
    else
        print_warning "No .env file found for environment: $ENVIRONMENT"
    fi
    
    # Set environment variables based on environment (only if not already set)
    case $ENVIRONMENT in
        "development")
            # Only set defaults if variables are not already set from .env or environment
            if [ -z "$BASE_URL" ]; then
                export BASE_URL="http://api.local.arpdev.org"
                print_warning "BASE_URL not set, using default: $BASE_URL"
            fi
            if [ -z "$API_KEY" ]; then
                export API_KEY=""
            fi
            if [ -z "$TEST_USER_EMAIL" ]; then
                export TEST_USER_EMAIL="workflowsadmin@arproactive.com"
                print_warning "TEST_USER_EMAIL not set, using default: $TEST_USER_EMAIL"
            fi
            if [ -z "$TEST_USER_PASSWORD" ]; then
                export TEST_USER_PASSWORD="XXXXXXX"
                print_warning "TEST_USER_PASSWORD not set, using placeholder. Please set in .env file or environment."
            fi
            
            # Check if password is still the placeholder
            if [ "$TEST_USER_PASSWORD" = "XXXXXXX" ]; then
                print_warning "Using placeholder password. Please set TEST_USER_PASSWORD in .env file or environment."
                print_warning "Create a .env file with your actual credentials:"
                echo "BASE_URL=http://localhost:8000"
                echo "TEST_USER_EMAIL=workflowsadmin@arproactive.com"
                echo "TEST_USER_PASSWORD=your_actual_password"
            fi
            ;;
        "staging")
            if [ -z "$BASE_URL" ]; then
                export BASE_URL="https://staging-api.example.com"
            fi
            if [ -z "$API_KEY" ]; then
                export API_KEY="staging-api-key"
            fi
            if [ -z "$TEST_USER_EMAIL" ]; then
                export TEST_USER_EMAIL="test@example.com"
            fi
            if [ -z "$TEST_USER_PASSWORD" ]; then
                export TEST_USER_PASSWORD="testpassword"
            fi
            ;;
        "production")
            if [ -z "$BASE_URL" ]; then
                export BASE_URL="https://api.example.com"
            fi
            if [ -z "$API_KEY" ]; then
                export API_KEY="prod-api-key"
            fi
            if [ -z "$TEST_USER_EMAIL" ]; then
                export TEST_USER_EMAIL="test@example.com"
            fi
            if [ -z "$TEST_USER_PASSWORD" ]; then
                export TEST_USER_PASSWORD="testpassword"
            fi
            ;;
    esac
    
    # Run K6 test
    k6 run \
        --out json="$output_file" \
        --config "$CONFIG_FILE" \
        "$test_file"
    
    if [ $? -eq 0 ]; then
        print_success "Test completed successfully!"
        print_status "Results saved to: $output_file"
    else
        print_error "Test failed!"
        exit 1
    fi
}

# Function to confirm non-development environment
confirm_non_dev_environment() {
    if [ "$ENVIRONMENT" != "development" ] && [ "$BYPASS_CONFIRMATION" != "true" ]; then
        echo ""
        echo -e "${RED}████████████████████████████████████████████████████████████████${NC}"
        echo -e "${RED}█                                                              █${NC}"
        echo -e "${RED}█  WARNING: YOU ARE GOING TO RUN IT IN NON-DEV ENV!!!         █${NC}"
        echo -e "${RED}█                                                              █${NC}"
        echo -e "${RED}█  Environment: $(echo $ENVIRONMENT | tr '[:lower:]' '[:upper:]')                                        █${NC}"
        echo -e "${RED}█                                                              █${NC}"
        echo -e "${RED}█  This will run tests against a live environment!            █${NC}"
        echo -e "${RED}█                                                              █${NC}"
        echo -e "${RED}████████████████████████████████████████████████████████████████${NC}"
        echo ""
        echo -e "${YELLOW}Do you want to continue? [y/N]:${NC} "
        
        read -r response
        case "$response" in
            [yY]|[yY][eE][sS])
                print_status "Proceeding with $ENVIRONMENT environment..."
                ;;
            *)
                print_status "Operation cancelled by user."
                exit 0
                ;;
        esac
        echo ""
    elif [ "$ENVIRONMENT" != "development" ] && [ "$BYPASS_CONFIRMATION" = "true" ]; then
        print_warning "Running in $ENVIRONMENT environment (confirmation bypassed with -y flag)"
    fi
}

# Function to list available tests
list_available_tests() {
    echo "Available Test Types:"
    echo ""
    echo "Built-in tests:"
    echo -e "  ${GREEN}auth-demo${NC}    - Comprehensive API authentication and endpoint test"
    echo -e "  ${GREEN}demo${NC}         - Alias for auth-demo"
    echo -e "  ${GREEN}converted${NC}    - Test converted from K6 Studio recording (47 endpoints)"
    echo ""
    
    # Check for dynamic test files
    local has_dynamic_tests=false
    echo "Dynamic tests (from converted K6 Studio scripts):"
    for file in ./tests/*-test.js; do
        if [ -f "$file" ]; then
            local basename=$(basename "$file" -test.js)
            # Skip the built-in tests
            case $basename in
                "auth-demo"|"converted-studio"|"converted")
                    continue
                    ;;
                *)
                    echo -e "  ${YELLOW}$basename${NC}         - $(basename "$file")"
                    has_dynamic_tests=true
                    ;;
            esac
        fi
    done
    
    if [ "$has_dynamic_tests" = false ]; then
        echo -e "  ${YELLOW}(none)${NC}        - No dynamic tests found. Convert K6 Studio scripts to create them."
    fi
    
    echo ""
    echo "Usage: $0 [test-type] [--env|-e environment]"
    echo "Example: $0 auth-demo"
    echo "         $0 color-filter --env staging"
    echo ""
    echo "For more options, use: $0 --help"
}

# Function to show help
show_help() {
    echo "K6 Test Runner"
    echo ""
    echo "Usage: $0 [test-type] [--env|-e environment]"
    echo ""
    echo "Test Types:"
    echo "  auth-demo    - Comprehensive API authentication and endpoint test"
    echo "  demo         - Alias for auth-demo"
    echo "  converted    - Test converted from K6 Studio recording (47 endpoints)"
    echo "  <test-name>  - Any test file matching tests/<test-name>-test.js"
    echo ""
    echo "Options:"
    echo "  -e, --env    - Environment (development, staging, production)"
    echo "  -y, --yes    - Skip confirmation prompt for non-development environments"
    echo "  -h, --help   - Show this help message"
    echo ""
    echo "Environments:"
    echo "  development - Local development (default)"
    echo "  staging     - Staging environment"
    echo "  production  - Production environment"
    echo ""
    echo "Examples:"
    echo "  $0                           # Show available tests"
    echo "  $0 auth-demo                 # Run auth-demo test on development"
    echo "  $0 --env staging             # Show available tests (environment ignored without test)"
    echo "  $0 demo -e production        # Run demo test on production (with confirmation)"
    echo "  $0 auth-demo --env staging -y # Run auth-demo test on staging (skip confirmation)"
    echo "  $0 color-filter              # Run color-filter-test.js on development"
}

# Function to parse command line arguments
parse_arguments() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -e|--env)
                ENVIRONMENT="$2"
                shift 2
                ;;
            -y|--yes)
                BYPASS_CONFIRMATION=true
                shift
                ;;
            -h|--help)
                show_help
                exit 0
                ;;
            -*)
                print_error "Unknown option $1"
                show_help
                exit 1
                ;;
            *)
                # First positional argument is test type
                if [ -z "$TEST_TYPE_SET" ]; then
                    TEST_TYPE="$1"
                    TEST_TYPE_SET=true
                else
                    print_error "Too many positional arguments: $1"
                    show_help
                    exit 1
                fi
                shift
                ;;
        esac
    done
}

# Main script
main() {
    # Parse command line arguments
    parse_arguments "$@"
    
    # If no test type provided, show available tests and exit
    if [ -z "$TEST_TYPE" ]; then
        list_available_tests
        exit 0
    fi
    
    print_status "Starting K6 test runner..."
    
    # Validate inputs
    validate_test_type
    validate_environment
    
    # Confirm non-development environment
    confirm_non_dev_environment
    
    # Check prerequisites
    check_k6_installation
    create_output_dir
    
    # Get test file
    TEST_FILE=$(get_test_file)
    
    if [ ! -f "$TEST_FILE" ]; then
        print_error "Test file not found: $TEST_FILE"
        exit 1
    fi
    
    # Run the test
    run_test "$TEST_FILE"
    
    print_success "All done!"
}

# Run main function
main "$@" 