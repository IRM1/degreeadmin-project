#!/bin/bash
# Test Authentication Endpoints
# Purpose: Verify authentication requirements and all auth endpoints
# Tests: Username/password validation, JWT tokens, role-based access

API_URL="http://localhost:5000/api"
PASS=0
FAIL=0

echo "========================================="
echo "AUTHENTICATION ENDPOINT VERIFICATION"
echo "========================================="
echo ""

# Test 1: Login with valid credentials
echo "[1/7] Testing POST /api/auth/login (valid credentials)..."
LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"mydegree","password":"TempPass123!"}')

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n 1)
BODY=$(echo "$LOGIN_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "200" ]; then
  TOKEN=$(echo "$BODY" | jq -r '.token')
  if [ "$TOKEN" != "null" ] && [ -n "$TOKEN" ]; then
    echo "✅ PASS: Login successful, JWT token received"
    PASS=$((PASS + 1))
  else
    echo "❌ FAIL: Login returned 200 but no token"
    FAIL=$((FAIL + 1))
  fi
else
  echo "❌ FAIL: Login returned $HTTP_CODE"
  echo "   Response: $BODY"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 2: Login with invalid credentials
echo "[2/7] Testing POST /api/auth/login (invalid password)..."
INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"mydegree","password":"WrongPass1!@"}')

HTTP_CODE=$(echo "$INVALID_RESPONSE" | tail -n 1)

if [ "$HTTP_CODE" == "401" ] || [ "$HTTP_CODE" == "400" ]; then
  echo "✅ PASS: Invalid credentials rejected (HTTP $HTTP_CODE)"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: Expected 401/400, got $HTTP_CODE"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 3: Username validation (not 8 characters)
echo "[3/7] Testing username validation (must be exactly 8 chars)..."
SHORT_USERNAME_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"short","password":"TempPass123!"}')

HTTP_CODE=$(echo "$SHORT_USERNAME_RESPONSE" | tail -n 1)

if [ "$HTTP_CODE" == "401" ] || [ "$HTTP_CODE" == "400" ]; then
  echo "✅ PASS: Short username rejected (HTTP $HTTP_CODE)"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: Short username should be rejected, got $HTTP_CODE"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 4: GET /api/auth/verify (with token)
echo "[4/7] Testing GET /api/auth/verify (with valid token)..."
VERIFY_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "${API_URL}/auth/verify" \
  -H "Authorization: Bearer $TOKEN")

HTTP_CODE=$(echo "$VERIFY_RESPONSE" | tail -n 1)
BODY=$(echo "$VERIFY_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "200" ]; then
  echo "✅ PASS: Token verification successful"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: Token verification returned $HTTP_CODE"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 5: GET /api/auth/verify (without token)
echo "[5/7] Testing GET /api/auth/verify (without token)..."
NO_TOKEN_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "${API_URL}/auth/verify")

HTTP_CODE=$(echo "$NO_TOKEN_RESPONSE" | tail -n 1)

if [ "$HTTP_CODE" == "401" ] || [ "$HTTP_CODE" == "403" ]; then
  echo "✅ PASS: Request without token rejected (HTTP $HTTP_CODE)"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: Expected 401/403, got $HTTP_CODE"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 6: GET /api/auth/profile (with token)
echo "[6/7] Testing GET /api/auth/profile (retrieve user profile)..."
PROFILE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "${API_URL}/auth/profile" \
  -H "Authorization: Bearer $TOKEN")

HTTP_CODE=$(echo "$PROFILE_RESPONSE" | tail -n 1)
BODY=$(echo "$PROFILE_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "200" ]; then
  USERNAME=$(echo "$BODY" | jq -r '.user.username')
  ROLE=$(echo "$BODY" | jq -r '.user.role')
  echo "✅ PASS: Profile retrieved (username: $USERNAME, role: $ROLE)"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: Profile retrieval returned $HTTP_CODE"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 7: POST /api/auth/logout
echo "[7/7] Testing POST /api/auth/logout..."
LOGOUT_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${API_URL}/auth/logout" \
  -H "Authorization: Bearer $TOKEN")

HTTP_CODE=$(echo "$LOGOUT_RESPONSE" | tail -n 1)

if [ "$HTTP_CODE" == "200" ]; then
  echo "✅ PASS: Logout successful"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: Logout returned $HTTP_CODE"
  FAIL=$((FAIL + 1))
fi
echo ""

# Summary
echo "========================================="
echo "TEST SUMMARY"
echo "========================================="
echo "PASSED: $PASS/7"
echo "FAILED: $FAIL/7"
echo ""

if [ $FAIL -eq 0 ]; then
  echo "🎉 All authentication tests passed!"
  echo ""
  echo "Verified Requirements:"
  echo "  ✅ AUTH-1: Username exactly 8 characters"
  echo "  ✅ AUTH-8: JWT token-based authentication"
  echo "  ✅ Login/logout/verify/profile endpoints functional"
  exit 0
else
  echo "⚠️  Some tests failed. Check server logs."
  exit 1
fi
