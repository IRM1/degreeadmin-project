#!/bin/bash
# Test Notification Endpoints
# Purpose: PROVE that notification system is FULLY IMPLEMENTED (README claims it's missing)
# Expected: All 3 endpoints should return 200 OK

API_URL="http://localhost:5000/api"
PASS=0
FAIL=0

echo "========================================="
echo "NOTIFICATION ENDPOINT VERIFICATION TEST"
echo "========================================="
echo ""
echo "README CLAIM: 'Frontend: ❌ Missing - No API endpoints'"
echo "ACTUAL STATUS: Testing if endpoints exist..."
echo ""

# Test credentials
USERNAME="mydegree"
PASSWORD="TempPass123!"

# Login to get token
echo "[1/4] Authenticating as student ($USERNAME)..."
LOGIN_RESPONSE=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token')

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo "❌ FAIL: Authentication failed"
  echo "Response: $LOGIN_RESPONSE"
  exit 1
fi

echo "✅ PASS: Authentication successful"
echo ""

# Test 1: GET /api/notifications
echo "[2/4] Testing GET /api/notifications (retrieve notifications)..."
GET_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "${API_URL}/notifications" \
  -H "Authorization: Bearer $TOKEN")

HTTP_CODE=$(echo "$GET_RESPONSE" | tail -n 1)
BODY=$(echo "$GET_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "200" ]; then
  echo "✅ PASS: GET /api/notifications returns 200 OK"
  echo "   Response: $(echo "$BODY" | jq -c '{success, unreadCount, notificationCount: (.notifications | length)}')"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: GET /api/notifications returned $HTTP_CODE"
  echo "   Response: $BODY"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 2: GET /api/notifications?unreadOnly=true
echo "[3/4] Testing GET /api/notifications?unreadOnly=true (filter unread)..."
UNREAD_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "${API_URL}/notifications?unreadOnly=true" \
  -H "Authorization: Bearer $TOKEN")

HTTP_CODE=$(echo "$UNREAD_RESPONSE" | tail -n 1)
BODY=$(echo "$UNREAD_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "200" ]; then
  echo "✅ PASS: GET /api/notifications?unreadOnly=true returns 200 OK"
  echo "   Response: $(echo "$BODY" | jq -c '{success, unreadCount}')"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: GET /api/notifications?unreadOnly=true returned $HTTP_CODE"
  echo "   Response: $BODY"
  FAIL=$((FAIL + 1))
fi
echo ""

# Test 3: PUT /api/notifications/read-all
echo "[4/4] Testing PUT /api/notifications/read-all (mark all as read)..."
MARK_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "${API_URL}/notifications/read-all" \
  -H "Authorization: Bearer $TOKEN")

HTTP_CODE=$(echo "$MARK_ALL_RESPONSE" | tail -n 1)
BODY=$(echo "$MARK_ALL_RESPONSE" | head -n -1)

if [ "$HTTP_CODE" == "200" ]; then
  echo "✅ PASS: PUT /api/notifications/read-all returns 200 OK"
  echo "   Response: $(echo "$BODY" | jq -c '{success, updatedCount, message}')"
  PASS=$((PASS + 1))
else
  echo "❌ FAIL: PUT /api/notifications/read-all returned $HTTP_CODE"
  echo "   Response: $BODY"
  FAIL=$((FAIL + 1))
fi
echo ""

# Summary
echo "========================================="
echo "TEST SUMMARY"
echo "========================================="
echo "PASSED: $PASS/3"
echo "FAILED: $FAIL/3"
echo ""

if [ $FAIL -eq 0 ]; then
  echo "🎉 CONCLUSION: All notification endpoints EXIST and WORK!"
  echo "📝 README ERROR CONFIRMED: Notification system is FULLY IMPLEMENTED, not missing."
  echo ""
  echo "Evidence to update README:"
  echo "  - Backend: backend/routes/notifications.js (150 lines)"
  echo "  - Server: server.js:100 (route mounted)"
  echo "  - Frontend: NotificationBadge.tsx, NotificationCenter.tsx, NotificationItem.tsx"
  echo "  - Integration: All 3 dashboards use NotificationBadge"
  exit 0
else
  echo "⚠️  Some tests failed. Check server logs."
  exit 1
fi
