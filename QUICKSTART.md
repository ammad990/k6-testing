# K6 Quick Start Guide

This guide will help you get started with K6 performance testing in under 5 minutes.

## Prerequisites

- macOS, Linux, or Windows
- Internet connection for downloading K6

## Step 1: Setup the Project

Run the setup script to install K6 and configure the project:

```bash
./scripts/setup.sh
```

This script will:
- Install K6 automatically
- Create the project structure
- Set up configuration files
- Make scripts executable

## Step 2: Run Your First Test

Test that everything is working with a simple smoke test:

```bash
# Using the script
./scripts/run-tests.sh smoke

# Or directly with K6
k6 run tests/smoke-test.js
```

## Step 3: Explore the Tests

The project includes several test types:

### Smoke Test (30 seconds)
```bash
k6 run tests/smoke-test.js
```
- Quick verification of basic functionality
- Single user, short duration
- Perfect for CI/CD pipelines

### Simple Test (4 minutes)
```bash
k6 run tests/simple-test.js
```
- Basic API testing with multiple endpoints
- Ramp-up, steady load, ramp-down phases
- Good for development testing

### Load Test (9 minutes)
```bash
k6 run tests/load-test.js
```
- Multiple scenarios: smoke, load, stress
- Comprehensive performance testing
- Different load patterns

## Step 4: Customize for Your API

1. **Update environment variables** in `.env`:
```env
BASE_URL=https://your-api-url.com
API_KEY=your-api-key
```

2. **Modify test files** in `tests/` directory:
   - Update endpoints to match your API
   - Adjust request payloads
   - Modify assertions

3. **Run tests against your API**:
```bash
# Development
./scripts/run-tests.sh smoke development

# Staging
./scripts/run-tests.sh load staging

# Production
./scripts/run-tests.sh stress production
```

## Common Commands

### Using Scripts
```bash
# Quick smoke test
./scripts/run-tests.sh smoke

# Load test with specific environment
./scripts/run-tests.sh load staging

# Stress test
./scripts/run-tests.sh stress production

# Show help
./scripts/run-tests.sh --help
```

### Using K6 Directly
```bash
# Basic test run
k6 run tests/smoke-test.js

# With custom options
k6 run --vus 10 --duration 30s tests/load-test.js

# With environment variables
k6 run -e BASE_URL=https://api.example.com tests/simple-test.js

# With configuration file
k6 run --config config/k6-config.json tests/simple-test.js
```

### Using npm Scripts
```bash
# Setup project
npm run setup

# Run specific test types
npm run test:smoke
npm run test:load
npm run test:stress

# Run with environments
npm run test:dev
npm run test:staging
npm run test:prod
```

## Understanding Test Results

K6 provides comprehensive metrics:

- **HTTP Request Duration**: Response time percentiles
- **HTTP Request Rate**: Requests per second
- **HTTP Request Failed**: Error rate
- **Virtual Users**: Number of concurrent users
- **Data Received/Sent**: Network usage

### Example Output
```
     ✓ GET request status is 200
     ✓ GET response time < 300ms
     ✓ GET returns JSON
     ✓ POST endpoint is accessible
     ✓ POST response time < 300ms
     ✓ POST returns posted data

     checks.........................: 100.00% ✓ 6        ✗ 0
     data_received..................: 2.1 kB  1.4 kB/s
     data_sent......................: 1.1 kB  728 B/s
     http_req_duration..............: avg=45.12ms   min=23.45ms   med=42.11ms   max=89.23ms   p(90)=67.89ms   p(95)=78.45ms
     http_req_failed...............: 0.00%   ✓ 0        ✗ 6
     http_reqs......................: 6      4.0/s
     iteration_duration.............: avg=1.05s     min=1.00s     med=1.02s     max=1.09s     p(90)=1.08s     p(95)=1.09s
     iterations.....................: 6      4.0/s
     vus............................: 1      min=1      max=1
     vus_max........................: 1      min=1      max=1
```

## Next Steps

1. **Read the full documentation**: Check `README.md` for detailed information
2. **Explore test examples**: Study the test files in `tests/` directory
3. **Customize for your needs**: Modify tests to match your API structure
4. **Set up CI/CD**: Integrate K6 tests into your deployment pipeline
5. **Monitor performance**: Use K6 Cloud for advanced monitoring and reporting

## Troubleshooting

### K6 Installation Issues
- **macOS**: Try `brew install k6` or `sudo port install k6`
- **Linux**: Follow the installation guide at https://k6.io/docs/getting-started/installation/
- **Windows**: Use Chocolatey (`choco install k6`) or Scoop (`scoop install k6`)

### Test Failures
- Check your API is running and accessible
- Verify environment variables in `.env` file
- Ensure network connectivity
- Check API endpoints match your implementation

### Performance Issues
- Start with smoke tests to verify basic functionality
- Gradually increase load in load tests
- Monitor system resources during stress tests
- Use appropriate thresholds for your use case

## Support

- **K6 Documentation**: https://k6.io/docs/
- **K6 Community**: https://community.k6.io/
- **GitHub Issues**: Report bugs and request features
- **Stack Overflow**: Search for K6-related questions

Happy testing! 🚀 