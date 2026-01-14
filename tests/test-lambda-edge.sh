#!/bin/bash

################################################################################
# Lambda@Edge SEO Test Script
#
# This script tests the Lambda@Edge deployment by simulating bot and human
# requests and verifying that meta tags are injected appropriately.
#
# Usage: ./test-lambda-edge.sh <cloudfront-domain>
################################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check arguments
if [ $# -eq 0 ]; then
  echo -e "${RED}Error: No CloudFront domain provided${NC}"
  echo "Usage: $0 <cloudfront-domain>"
  echo "Example: $0 d1234abcd5678.cloudfront.net"
  exit 1
fi

DOMAIN="$1"
URL="https://$DOMAIN"
PASSED=0
FAILED=0

echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Lambda@Edge SEO/OGP Testing Suite                     ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "Testing domain: ${YELLOW}$DOMAIN${NC}"
echo ""

################################################################################
# Test 1: Facebook Bot
################################################################################
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 1: Facebook Bot (facebookexternalhit)${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"

RESPONSE=$(curl -s -H "User-Agent: facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)" "$URL/")

if echo "$RESPONSE" | grep -q 'og:title'; then
  echo -e "${GREEN}✓ PASS${NC}: Meta tags found in response"
  ((PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: No meta tags found"
  ((FAILED++))
fi

if echo "$RESPONSE" | grep -q 'og:image'; then
  echo -e "${GREEN}✓ PASS${NC}: OG image tag present"
  ((PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: OG image tag missing"
  ((FAILED++))
fi

################################################################################
# Test 2: Googlebot
################################################################################
echo ""
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 2: Googlebot${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"

RESPONSE=$(curl -s -H "User-Agent: Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" "$URL/")

if echo "$RESPONSE" | grep -q 'og:title'; then
  echo -e "${GREEN}✓ PASS${NC}: Meta tags injected for Googlebot"
  ((PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: Meta tags not found for Googlebot"
  ((FAILED++))
fi

################################################################################
# Test 3: Twitter Bot
################################################################################
echo ""
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 3: Twitter Bot${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"

RESPONSE=$(curl -s -H "User-Agent: Twitterbot/1.0" "$URL/")

if echo "$RESPONSE" | grep -q 'twitter:card'; then
  echo -e "${GREEN}✓ PASS${NC}: Twitter Card tags present"
  ((PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: Twitter Card tags missing"
  ((FAILED++))
fi

################################################################################
# Test 4: Human Browser (should NOT have injected tags in SPA shell)
################################################################################
echo ""
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 4: Human Browser (Chrome)${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"

RESPONSE=$(curl -s -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" "$URL/")

# For SPA, human should get original HTML without injected OGP tags
# (The SPA will have generic meta tags, but not the injected og:title with specific content)
if echo "$RESPONSE" | grep -q 'og:title.*Example SPA'; then
  echo -e "${YELLOW}⚠ WARNING${NC}: Unexpected meta tags for human browser"
  echo -e "  This might indicate caching issue or incorrect bot detection"
else
  echo -e "${GREEN}✓ PASS${NC}: Original SPA shell returned (no injected tags)"
  ((PASSED++))
fi

################################################################################
# Test 5: Dynamic Route (Blog Post)
################################################################################
echo ""
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"
echo -e "${BLUE}Test 5: Dynamic Route (/blog/test-post)${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────────────${NC}"

RESPONSE=$(curl -s -H "User-Agent: facebookexternalhit/1.1" "$URL/blog/test-post")

if echo "$RESPONSE" | grep -q 'og:title'; then
  echo -e "${GREEN}✓ PASS${NC}: Meta tags injected for dynamic route"
  ((PASSED++))
else
  echo -e "${RED}✗ FAIL${NC}: Meta tags missing for dynamic route"
  ((FAILED++))
fi

################################################################################
# Summary
################################################################################
echo ""
echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Test Results Summary                                   ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

TOTAL=$((PASSED + FAILED))
echo -e "Total Tests: ${BLUE}$TOTAL${NC}"
echo -e "Passed:      ${GREEN}$PASSED${NC}"
echo -e "Failed:      ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║   ✓ All Tests Passed!                                    ║${NC}"
  echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}"
  exit 0
else
  echo -e "${RED}╔══════════════════════════════════════════════════════════╗${NC}"
  echo -e "${RED}║   ✗ Some Tests Failed                                    ║${NC}"
  echo -e "${RED}╚══════════════════════════════════════════════════════════╝${NC}"
  echo ""
  echo "Troubleshooting:"
  echo "1. Check CloudFront forwards User-Agent header"
  echo "2. Verify Lambda@Edge function is published"
  echo "3. Wait 15-30 minutes for Lambda@Edge replication"
  echo "4. Invalidate CloudFront cache if needed"
  exit 1
fi
