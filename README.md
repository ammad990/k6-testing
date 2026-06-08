# RCM K6 Testing Framework

Enhanced K6 testing framework with 2-step authentication, environment support, and comprehensive API endpoint testing for RCM.

## ✨ Features

- **🔐 2-Step Authentication**: Login + company selection flow
- **🌍 Multi-Environment Support**: Development, staging, and production configurations
- **🛡️ Safety Features**: Confirmation prompts for non-development environments
- **🧪 Comprehensive Testing**: Tests 18 working API endpoints across all modules
- **🚀 CORS Support**: Automatic header handling for HTTPS environments

## 🚀 Quick Start

### 1. Setup the Project

Run the setup script to install K6 and configure the project:

```bash
./scripts/setup.sh
```

### 2. Configure Environment

Copy the environment template and update with your credentials:

```bash
cp .env.example .env
```

Edit `.env` with your actual credentials:
```env
BASE_URL=http://api.local.rcm.org
TEST_USER_EMAIL=your-email@domain.com
TEST_USER_PASSWORD=your_actual_password
COMPANY_NAME=Your Company Name
```

### 3. Run Your First Test

```bash
# Development environment (default, no warnings)
./scripts/run-tests.sh

# Staging environment (with safety confirmation)
./scripts/run-tests.sh --env staging

# Production environment (with safety confirmation)
./scripts/run-tests.sh -e production

# Skip confirmation for CI/CD
./scripts/run-tests.sh --env staging --yes
```

## 📋 Command Reference

### Basic Usage

```bash
# Run on development (default)
./scripts/run-tests.sh

# Run on specific environment
./scripts/run-tests.sh --env staging
./scripts/run-tests.sh -e production

# Skip confirmation prompts
./scripts/run-tests.sh --env staging -y
./scripts/run-tests.sh --env production --yes

# Show help
./scripts/run-tests.sh --help
```

### Command Line Options

| Option | Short | Description |
|--------|-------|-------------|
| `--env` | `-e` | Environment selection (development, staging, production) |
| `--yes` | `-y` | Skip confirmation prompts for non-dev environments |
| `--help` | `-h` | Show usage information |

## 🌍 Environment Configuration

The framework supports three environments with automatic configuration loading:

### Development (Default)
- **Config**: `.env` file
- **URL**: `http://api.local.rcm.org`
- **Headers**: Basic headers only
- **Safety**: No confirmation prompts

### Staging
- **Config**: `.env.staging` file (falls back to `.env`)
- **URL**: `https://api.staging.rcm.com`
- **Headers**: Full CORS headers included
- **Safety**: Requires confirmation or `-y` flag

### Production
- **Config**: `.env.production` file (falls back to `.env`)
- **URL**: `https://api.rcm.com`
- **Headers**: Full CORS headers included
- **Safety**: Requires confirmation or `-y` flag

### Creating Environment-Specific Files

```bash
# For staging
cp .env.example .env.staging
# Edit .env.staging with staging-specific settings

# For production
cp .env.example .env.production
# Edit .env.production with production-specific settings
```

## 🔐 Authentication Flow

The framework implements a realistic 2-step authentication process:

1. **Initial Login**: Authenticate with email/password to get JWT token
2. **Company Selection**: Use token to select specific company context
3. **API Testing**: Execute tests with authenticated company context

### Environment Variables

```env
# API Configuration
BASE_URL=http://api.local.rcm.org
API_TIMEOUT=30000

# Authentication
TEST_USER_EMAIL=your-email@example.com
TEST_USER_PASSWORD=your_secure_password_here
COMPANY_NAME=Your Company Name

# Test Configuration
TEST_ENVIRONMENT=development
LOG_LEVEL=info

# Performance Test Settings
DEFAULT_VUS=10
DEFAULT_DURATION=30s
DEFAULT_RAMP_UP=10s
DEFAULT_RAMP_DOWN=10s
```

## 🧪 API Endpoints Tested

The comprehensive test suite covers 18 working API endpoints:

### 📊 Dashboard/Analytics (5 endpoints)
- AR Total Sum (`/api/ar-total-sum`)
- AR Per Payer (`/api/ar-per-payer`) 
- AR Per Facility (`/api/ar-per-facility`)
- Incomplete Tasks Per Staff (`/api/incomplete-tasks-per-staff`)
- Count Notifications (`/api/count-notifications`)

### 📋 Task Management (1 endpoint)
- Get Tasks (POST) (`/api/get-tasks`)

### 👥 Resident Management (1 endpoint)
- Residents List (`/api/residents`)

### 💰 Balance Management (2 endpoints)
- Balances List (`/api/balances`)
- Get Balances (POST) (`/api/get-balances`)

### ⚙️ System/Configuration (9 endpoints)
- Users (all) (`/api/users?all=1`)
- Users (`/api/users`)
- Payers (`/api/payers`)
- Workflows Name (`/api/workflows-name?api=true`)
- Color Label (`/api/color-label`)
- Imports (`/api/imports`)
- Main Tasks Admin (`/api/user/main-tasks-admin`)
- Filters (AR Aging) (`/api/filters?type=ar-aging`)
- Company 24 Buckets (`/api/company-24-buckets`)

## 🛡️ Safety Features

### Non-Development Environment Warnings

When running tests against staging or production, you'll see a prominent warning:

```
████████████████████████████████████████████████████████████████
█                                                              █
█  WARNING: YOU ARE GOING TO RUN IT IN NON-DEV ENV!!!         █
█                                                              █
█  Environment: STAGING                                        █
█                                                              █
█  This will run tests against a live environment!            █
█                                                              █
████████████████████████████████████████████████████████████████

Do you want to continue? [y/N]: 
```

### Bypass Options

For CI/CD automation, use the `-y` flag:

```bash
./scripts/run-tests.sh --env staging -y
```

## 📁 Project Structure

```
workflows-k6/
├── README.md                 # This documentation
├── CLAUDE.md                # AI assistant instructions
├── tests/                   # Test files
│   ├── auth.js             # 2-step authentication helper
│   └── auth-demo-test.js   # Comprehensive API endpoint tests
├── scripts/                # Utility scripts
│   ├── run-tests.sh        # Enhanced test runner with environment support
│   ├── setup.sh            # Project setup script
│   └── setup-direnv.sh     # direnv configuration script
├── config/                 # Configuration files
│   └── k6-config.json      # K6 test configuration
├── results/                # Test output files (auto-generated)
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules (excludes .env files)
└── .envrc                  # direnv configuration
```

## 🔧 Technical Details

### CORS Header Support

The framework automatically includes necessary CORS headers for HTTPS environments:

- `Accept: application/json`
- `Origin: https://staging.rcm.com`
- `Referer: https://staging.rcm.com/`
- `User-Agent: Mozilla/5.0...`
- Standard security headers (`Sec-Fetch-*`)

### Test Results

Both development and staging environments achieve **100% success rates**:

- **Development**: 18/18 endpoints ✅
- **Staging**: 18/18 endpoints ✅  
- **Authentication**: 2-step flow works on all environments

## 📈 Performance Metrics

The test runner provides comprehensive metrics:

- HTTP request duration (avg, p90, p95)
- Request success/failure rates
- Check pass/fail status
- Iteration timing
- Data sent/received

## 🤝 Contributing

1. Create feature branches from `master`
2. Follow the existing code patterns
3. Update tests for new functionality
4. Ensure all environments work correctly
5. Update documentation as needed

## 📝 Commitizen & Version Management

This project uses [Commitizen](https://commitizen-tools.github.io/commitizen/) for standardized commit messages and automated version bumping. This ensures consistent commit history and automated semantic versioning.

### 🚀 Getting Started with Commitizen

#### Installation

Commitizen is configured to use `cz_conventional_commits`:

```bash
pip install commitizen
```

For macOS you can install it with `homebrew`

```bash
brew install commitizen
```

Or install locally in the project:

```bash
pip install -e .
```

#### Making Commits

Instead of using `git commit`, use Commitizen:

```bash
# Interactive commit creation
cz commit

# Or use the shorthand
cz c
```

This will prompt you through:
1. **Type of change**: feat, fix, docs, style, refactor, test, chore
2. **Scope**: What part of the codebase is affected
3. **Description**: Brief description of the change
4. **Body**: Detailed explanation (optional)
5. **Breaking changes**: Any breaking changes (optional)
6. **Jira ticket**: Associated Jira issue (optional)

#### Commit Message Format

Commitizen generates standardized commit messages:

```
feat(auth): add 2-step authentication flow

- Implement login + company selection
- Add JWT token handling
- Support multiple environments

Closes: PROJ-123
```

### 🔄 Version Bumping

#### Automatic Version Bumping

Commitizen automatically bumps versions based on commit types:

- **feat**: Minor version bump (new features)
- **fix**: Patch version bump (bug fixes)
- **BREAKING CHANGE**: Major version bump (breaking changes)

#### Manual Version Bumping

You can manually bump versions:

```bash
# Bump patch version (0.0.1 → 0.0.2)
cz bump --patch

# Bump minor version (0.0.1 → 0.1.0)
cz bump --minor

# Bump major version (0.0.1 → 1.0.0)
cz bump --major

# Bump to specific version
cz bump --version 1.2.3
```

#### Version Bump Process

When you run `cz bump`:

1. **Version Detection**: Analyzes commit history since last tag
2. **Changelog Update**: Automatically updates CHANGELOG.md
3. **Git Operations**: Creates version tag and pushes changes
4. **Configuration Update**: Updates version in `cz.json`

#### Pre-bump Checks

Before bumping, ensure:

```bash
# Check current version
cz version

# Check what changes will trigger a bump
cz check

# See what version would be bumped to
cz bump --dry-run
```

### 🏷️ Git Tags

Version bumps automatically create git tags:

```bash
# List all version tags
git tag --list

# See tag details
git show v1.2.3

# Push tags to remote
git push --tags
```

### 📋 Commit Types

| Type | Description | Version Impact |
|------|-------------|----------------|
| `feat` | New feature | Minor bump |
| `fix` | Bug fix | Patch bump |
| `docs` | Documentation changes | No bump |
| `style` | Code style changes | No bump |
| `refactor` | Code refactoring | No bump |
| `test` | Adding/updating tests | No bump |
| `chore` | Maintenance tasks | No bump |
| `BREAKING CHANGE` | Breaking changes | Major bump |

### 🔧 Configuration

The project's Commitizen configuration (`cz.json`):

```json
{
  "commitizen": {
    "name": "cz_conventional_commits",
    "tag_format": "$version",
    "version_scheme": "semver",
    "version": "0.0.1",
    "update_changelog_on_bump": true,
    "major_version_zero": true
  }
}
```

**Key Settings:**
- **`name`**: Uses `cz_conventional_commits` for conventional commits
- **`tag_format`**: Creates tags like `v1.2.3`
- **`version_scheme`**: Follows semantic versioning
- **`update_changelog_on_bump`**: Auto-updates CHANGELOG.md
- **`major_version_zero`**: Allows 0.x.x versions

### 🚨 Breaking Changes

To indicate breaking changes, include `BREAKING CHANGE:` in your commit body:

```
feat(auth): redesign authentication API

BREAKING CHANGE: The login endpoint now requires company_id parameter.
Previous versions will no longer work.

Migration guide:
- Update login calls to include company_id
- Handle new response format
```

### 📚 Additional Resources

- [Commitizen Documentation](https://commitizen-tools.github.io/commitizen/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)
- [Jira Integration Guide](https://commitizen-tools.github.io/commitizen/backends/jira/)

## 🛠️ Troubleshooting

### Authentication Issues

If authentication fails:
1. Verify credentials in `.env` file
2. Check that both email and password are correct
3. Ensure the company name exists and is accessible
4. Verify API URL is correct for the environment

### Environment Issues

If environment loading fails:
1. Check that environment-specific `.env` files exist
2. Verify environment variables are properly formatted
3. Ensure no spaces around `=` in `.env` files
4. Check file permissions on `.env` files

### CORS Issues

If staging/production requests fail with 401/403:
1. The framework automatically handles CORS headers
2. Verify the API accepts requests from the test domain
3. Check that authentication tokens are being passed correctly

## 📚 Resources
- [K6 Official Documentation](https://k6.io/docs/)
- [K6 JavaScript API](https://k6.io/docs/javascript-api/)
- [K6 Performance Testing Best Practices](https://k6.io/docs/testing-guides/)
---
*This framework was enhanced with 2-step authentication, environment support, and comprehensive safety features for production-ready API testing.*
