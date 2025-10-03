#!/bin/bash
# Week 10 Monday - Notification Endpoints Testing Script
# Tests all 3 notification endpoints with curl

echo "=========================================="
echo "Week 10 Monday: Testing Notification Endpoints"
echo "=========================================="
echo ""

# Get JWT tokens for test users
echo "Step 1: Getting JWT tokens..."
echo ""

# Login as student (mydegree)
echo "Logging in as student (mydegree)..."
STUDENT_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"mydegree","password":"TempPass123!"}')

STUDENT_TOKEN=$(echo $STUDENT_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$STUDENT_TOKEN" ]; then
  echo "❌ Failed to get student token"
  echo "Response: $STUDENT_RESPONSE"
  exit 1
fi
echo "✅ Student token obtained"
echo ""

# Login as faculty (facultad)
echo "Logging in as faculty (facultad)..."
FACULTY_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"facultad","password":"FacPass123!@"}')

FACULTY_TOKEN=$(echo $FACULTY_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$FACULTY_TOKEN" ]; then
  echo "❌ Failed to get faculty token"
  echo "Response: $FACULTY_RESPONSE"
  exit 1
fi
echo "✅ Faculty token obtained"
echo ""

# Test 1: GET /api/notifications - Retrieve all notifications
echo "=========================================="
echo "Test 1: GET /api/notifications (Student - All)"
echo "=========================================="
curl -s -X GET "http://localhost:5000/api/notifications" \
  -H "Authorization: Bearer $STUDENT_TOKEN" | json_pp
echo ""
echo ""

# Test 2: GET /api/notifications?unreadOnly=true - Retrieve unread only
echo "=========================================="
echo "Test 2: GET /api/notifications?unreadOnly=true (Student)"
echo "=========================================="
curl -s -X GET "http://localhost:5000/api/notifications?unreadOnly=true" \
  -H "Authorization: Bearer $STUDENT_TOKEN" | json_pp
echo ""
echo ""

# Test 3: GET /api/notifications with pagination
echo "=========================================="
echo "Test 3: GET /api/notifications?limit=2&offset=0 (Student - Pagination)"
echo "=========================================="
curl -s -X GET "http://localhost:5000/api/notifications?limit=2&offset=0" \
  -H "Authorization: Bearer $STUDENT_TOKEN" | json_pp
echo ""
echo ""

# Test 4: GET /api/notifications for faculty
echo "=========================================="
echo "Test 4: GET /api/notifications (Faculty - All)"
echo "=========================================="
curl -s -X GET "http://localhost:5000/api/notifications" \
  -H "Authorization: Bearer $FACULTY_TOKEN" | json_pp
echo ""
echo ""

# Test 5: Mark single notification as read
echo "=========================================="
echo "Test 5: PUT /api/notifications/:id/read (Mark single as read)"
echo "=========================================="
echo "First, get the first unread notification ID..."

# Get first unread notification for student
FIRST_UNREAD=$(curl -s -X GET "http://localhost:5000/api/notifications?unreadOnly=true&limit=1" \
  -H "Authorization: Bearer $STUDENT_TOKEN")

echo "Unread notifications response:"
echo "$FIRST_UNREAD" | json_pp
echo ""

# Extract notification ID (this is a bit hacky but works)
NOTIFICATION_ID=$(echo "$FIRST_UNREAD" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)

if [ -z "$NOTIFICATION_ID" ]; then
  echo "⚠️  No unread notifications found to mark as read"
  echo "This is okay if all notifications are already read"
else
  echo "Marking notification ID $NOTIFICATION_ID as read..."
  curl -s -X PUT "http://localhost:5000/api/notifications/$NOTIFICATION_ID/read" \
    -H "Authorization: Bearer $STUDENT_TOKEN" | json_pp
  echo ""
  echo ""
  
  # Verify it was marked as read
  echo "Verifying notification $NOTIFICATION_ID is now marked as read..."
  curl -s -X GET "http://localhost:5000/api/notifications" \
    -H "Authorization: Bearer $STUDENT_TOKEN" | json_pp | grep -A 5 "\"id\" : $NOTIFICATION_ID"
  echo ""
fi
echo ""

# Test 6: Mark all notifications as read
echo "=========================================="
echo "Test 6: PUT /api/notifications/read-all (Bulk mark as read)"
echo "=========================================="
echo "Checking unread count before..."
curl -s -X GET "http://localhost:5000/api/notifications?unreadOnly=true&limit=1" \
  -H "Authorization: Bearer $STUDENT_TOKEN" | grep -o '"unreadCount":[0-9]*'
echo ""
echo ""

echo "Marking all as read..."
curl -s -X PUT "http://localhost:5000/api/notifications/read-all" \
  -H "Authorization: Bearer $STUDENT_TOKEN" | json_pp
echo ""
echo ""

echo "Checking unread count after (should be 0)..."
curl -s -X GET "http://localhost:5000/api/notifications?unreadOnly=true&limit=1" \
  -H "Authorization: Bearer $STUDENT_TOKEN" | grep -o '"unreadCount":[0-9]*'
echo ""
echo ""

# Test 7: Verify 403 when trying to read someone else's notification
echo "=========================================="
echo "Test 7: Security - Verify 403 for unauthorized access"
echo "=========================================="
if [ ! -z "$NOTIFICATION_ID" ]; then
  echo "Attempting to mark student's notification as faculty (should fail)..."
  curl -s -X PUT "http://localhost:5000/api/notifications/$NOTIFICATION_ID/read" \
    -H "Authorization: Bearer $FACULTY_TOKEN" | json_pp
  echo ""
else
  echo "⚠️  Skipping security test (no notification ID available)"
fi
echo ""

echo "=========================================="
echo "Monday Testing Complete!"
echo "=========================================="
echo ""
echo "✅ Checklist:"
echo "- GET /api/notifications (all)"
echo "- GET /api/notifications?unreadOnly=true"
echo "- GET /api/notifications (pagination)"
echo "- PUT /api/notifications/:id/read"
echo "- PUT /api/notifications/read-all"
echo "- Security verification (403 test)"
echo ""
echo "Review the output above to verify all endpoints work correctly."