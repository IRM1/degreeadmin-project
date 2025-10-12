#!/bin/bash
# Test Missing Endpoints
# Purpose: Verify that frontend calls to non-existent backend endpoints return 404
# Expected: Both endpoints should return 404 Not Found

API_URL="http://localhost:5000/api"
PASS=0
FAIL=0

echo "================================================"
echo "MISSING ENDPOINT VERIFICATION TEST"
echo "================================================"
echo ""
echo "Frontend calls these endpoints but backend doesn't implement them:"
echo "  1. GET /api/student/academic-progress (studentService.ts:164)"
echo "  2. POST /api/student/graduation-feasibility (studentService.ts:168)"
echo ""
echo "Expected: Both should return 404 Not Found"
echo ""

# Test credentials
USERNAME="mydegree"
PASSWORD="TempPass123!"

# Login to get token
echo "[1/3] Authenticating as student ($USERNAME)..."
LOGIN_RESPONSE=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token')

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo "❌ FAIL: Authentication failed"
  exit 1
fi

echo "✅ PASS: Authentication successful"
echo ""

# Test 1: GET /api/student/academic-progress
echo "[2/3] Testing GET /api/student/academic-progress..."
PROGRESS_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "${API_URL}/student/academic-progress" \
  -H "Authorization: Bearer $TOKEN")

HTTP_CODE=$(echo "$PROGRESS_RESPONSE" | tail -n 1)
BODY=$(echo "$PROGRESS_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "404" ]; then
  echo "✅ PASS: GET /api/student/academic-progress returns 404 (as expected)"
  echo "   Response: $(echo "$BODY" | jq -c '.')"
  PASS=$((PASS + 1))
elif [ "$HTTP_CODE" == "200" ]; then
  echo "⚠️  UNEXPECTED: Endpoint exists! Returns 200 OK"
  echo "   Response: $(echo "$BODY" | jq -c '.')"
  echo "   Note: README may be outdated - endpoint was implemented"
  FAIL=$((FAIL + 1))
else
  echo "❌ FAIL: Unexpected status code $HTTP_CODE"
  echo "   Response: $BODY"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 2: POST /api/student/graduation-feasibility
echo "[3/3] Testing POST /api/student/graduation-feasibility..."
FEASIBILITY_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/student/graduation-feasibility" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"targetGraduationDate":"2026-05-15"}')

HTTP_CODE=$(echo "$FEASIBILITY_RESPONSE" | tail -n 1)
BODY=$(echo "$FEASIBILITY_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "404" ]; then
  echo "✅ PASS: POST /api/student/graduation-feasibility returns 404 (as expected)"
  echo "   Response: $(echo "$BODY" | jq -c '.')"
  PASS=$((PASS + 1))
elif [ "$HTTP_CODE" == "200" ]; then
  echo "⚠️  UNEXPECTED: Endpoint exists! Returns 200 OK"
  echo "   Response: $(echo "$BODY" | jq -c '.')"
  echo "   Note: README may be outdated - endpoint was implemented"
  FAIL=$((FAIL + 1))
else
  echo "❌ FAIL: Unexpected status code $HTTP_CODE"
  echo "   Response: $BODY"
  FAIL=$((FAIL + 1))
fi
echo ""

# Summary
echo "================================================"
echo "TEST SUMMARY"
echo "================================================"
echo "PASSED: $PASS/2"
echo "FAILED: $FAIL/2"
echo ""

if [ $PASS -eq 2 ]; then
  echo "✅ CONCLUSION: Both endpoints confirmed missing"
  echo "📝 INTEGRATION GAP VERIFIED:"
  echo "   - Frontend calls: studentService.ts lines 164-172"
  echo "   - Backend status: Routes do not exist"
  echo "   - Recommendation: Either implement backends or remove frontend calls"
  echo ""
  echo "Alternative: GET /api/student/graduation-timeline provides similar functionality"
  exit 0
elif [ $FAIL -eq 2 ]; then
  echo "⚠️  Both endpoints unexpectedly exist!"
  echo "    Documentation may be outdated. Endpoints were likely implemented after Week 10."
  exit 0
else
  echo "⚠️  Mixed results. Check implementation status."
  exit 1
fi
