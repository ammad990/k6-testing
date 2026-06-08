# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a K6 performance testing project for API endpoints. It includes smoke tests, load tests, and authentication handling for testing REST APIs with JWT tokens.

## Common Commands

### Running Tests
```bash
# Authentication demo test (18 working endpoints)
./scripts/run-tests.sh auth-demo
./scripts/run-tests.sh demo

# Converted K6 Studio test (47 endpoints from recorded user actions)
./scripts/run-tests.sh converted

# Run with specific environment
./scripts/run-tests.sh auth-demo development
./scripts/run-tests.sh converted staging
./scripts/run-tests.sh converted production
```

### Converting K6 Studio Scripts
```bash
# Convert a K6 Studio generated script into clean, reusable test
node scripts/convert-k6-script.js tests-to-convert/my-script.js tests/converted-test.js

# Then run the converted test
./scripts/run-tests.sh converted
```

### Project Setup
```bash
# Initial setup (installs K6 and configures project)
./scripts/setup.sh

# Setup environment variables with direnv
./scripts/setup-direnv.sh
```

## Architecture

### Test Structure
- **Authentication Flow**: `tests/auth.js` handles login and JWT token retrieval
- **Test Files**: Tests import auth module for authentication, then make authenticated API calls
- **Environment Variables**: Tests use `__ENV` object to access configuration (BASE_URL, TEST_USER_EMAIL, etc.)

### Key Components
- `tests/auth.js`: Centralized authentication logic that returns { baseUrl, token }
- `tests/smoke-test.js`: Basic functionality verification with single VU
- `config/k6-config.json`: K6 configuration for test execution
- `scripts/run-tests.sh`: Test runner with environment-specific configuration

### Environment Configuration
Tests require these environment variables (typically set in `.env` file):
- `BASE_URL`: API base URL (default: http://api.local.arpdev.org)
- `TEST_USER_EMAIL`: Login email (default: workflowsadmin@arproactive.com)  
- `TEST_USER_PASSWORD`: Login password (must be set in .env)

### AR Proactive API Test Coverage
The repository includes comprehensive tests for the AR Proactive API:
- **auth-demo-test.js**: Tests 18 verified working endpoints across all modules (authentication, analytics, task management, balance operations)
- **converted-studio-test.js**: Tests 47 endpoints extracted from K6 Studio recordings (covers extensive user workflows including filters, reports, and admin functions)

### K6 Studio Script Converter
The `scripts/convert-k6-script.js` tool automatically converts K6 Studio generated scripts into clean, maintainable tests:
- **Removes hardcoded credentials** and replaces with our authentication framework
- **Eliminates OPTIONS preflight requests** (reduces noise)
- **Categorizes endpoints** by functionality (AR & Billing, Tasks & Workflows, etc.)
- **Preserves request methods and payloads** while cleaning up headers
- **Generates organized, readable test code** that integrates with our environment system

### API Testing Pattern
1. Setup phase calls `auth()` to get token
2. Default function receives { baseUrl, token } from setup
3. All API requests use `Authorization: Bearer ${token}` header
4. Tests validate HTTP status codes, content types, and response structure

## File Organization
- `tests/`: K6 test scripts
  - `auth.js`: 2-step authentication helper (login + company selection)
  - `auth-demo-test.js`: Curated test of 18 working endpoints
  - `converted-studio-test.js`: Generated test from K6 Studio script (47 endpoints)
- `tests-to-convert/`: K6 Studio generated scripts ready for conversion
- `scripts/`: Shell scripts for setup and test execution
  - `run-tests.sh`: Enhanced test runner with environment support
  - `convert-k6-script.js`: K6 Studio script converter tool
- `config/`: K6 configuration files
- `results/`: Test output files (JSON format with timestamps)