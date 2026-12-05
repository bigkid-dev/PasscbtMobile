# PassCBT Mobile API

All mobile routes live under `/api/mobile/*`. Every protected route accepts auth via:
- `Authorization: Bearer <token>` header (preferred for mobile)
- `auth_token` cookie (fallback)

---

## Auth

### `POST /api/mobile/auth`
**Register**
```json
{ "action": "register", "email": "...", "password": "...", "firstName": "...", "lastName": "...", "plan": "utme", "period": "monthly" }
```
Returns `{ user, token }`

**Login**
```json
{ "action": "login", "email": "...", "password": "..." }
```
Returns `{ user, token }`

**Logout**
```json
{ "action": "logout" }
```

### `GET /api/mobile/auth`
Returns current user from JWT. Requires auth.

---

## Subjects

### `GET /api/mobile/subjects`
Returns user's enrolled subjects with progress.

### `POST /api/mobile/subjects`
```json
{ "subjectId": "..." }
```
Adds a subject to the user's profile.

---

## Topics

### `GET /api/mobile/topics?subjectId=xxx`
Returns all topics for a subject with completion status.

### `POST /api/mobile/topics/completion`
```json
{ "topicId": "...", "subjectId": "...", "isComplete": true }
```

### `GET /api/mobile/topics/completion`
Returns all topic completions for current user.

---

## Notes

### `GET /api/mobile/notes?topicId=xxx`
Returns note as block array for the mobile renderer.

Response shape:
```json
{
  "topicId": "...",
  "subject": "Economics",
  "title": "Supply and Demand",
  "content": [
    { "type": "paragraph", "data": { "markdown": "..." } },
    { "type": "definition", "data": { "term": "...", "markdown": "..." } },
    { "type": "exam_tip", "data": { "board": "JAMB", "markdown": "..." } },
    { "type": "summary", "data": { "items": ["..."] } }
  ]
}
```

---

## Questions

### `POST /api/mobile/questions/session`
```json
{
  "subjectIds": ["..."],
  "board": "JAMB",
  "yearFrom": 2015,
  "yearTo": 2024,
  "limit": 40,
  "mode": "mock_exam | speed_test | topic_quiz | weak_areas",
  "topicId": "..." 
}
```

---

## Exams

### `POST /api/mobile/exams/create`
```json
{ "subjectCode": "ECO", "questions": [...], "testType": "STANDARD", "timeLimitMinutes": 40 }
```

### `POST /api/mobile/exams/sync`
```json
{ "examId": "...", "score": 72, "answers": {...}, "timeTaken": 2400, "isCompleted": true }
```

### `GET /api/mobile/exams/sync?type=STANDARD`
Returns exam history for current user.

---

## Leaderboard

### `GET /api/mobile/leaderboard`
Returns national leaderboard with current user highlighted.

---

## Analytics

### `GET /api/mobile/analytics/overall`
Returns overall stats, week activity, subject performance.

### `POST /api/mobile/analytics/sync`
```json
{ "studyMinutes": 10 }
```

---

## Payments (Paystack)

### `POST /api/mobile/paystack/initialize`
```json
{ "plan": "utme | waec", "period": "monthly | annual", "coupon": "..." }
```
Returns `{ authorization_url, reference, access_code }` — open `authorization_url` in WebView.

### `POST /api/mobile/paystack/verify`
```json
{ "reference": "..." }
```
Call after WebView redirect. Activates plan on user.

### `GET /api/mobile/paystack/subscription`
Returns active subscription status.

### `DELETE /api/mobile/paystack/subscription`
```json
{ "code": "SUB_xxx", "token": "xxx" }
```
Cancels active subscription.

### `POST /api/mobile/paystack/webhook`
Paystack sends subscription lifecycle events here.
Set this URL in your Paystack dashboard webhook settings.

---

## Subscription Plans

Paystack does not have built-in mobile recurring billing via SDK — you use their **Plans** feature:

1. Create plans in Paystack dashboard (or via API):
   - UTME Monthly: ₦3,000/month
   - UTME Annual: ₦28,800/year  
   - WAEC Monthly: ₦8,000/month
   - WAEC Annual: ₦76,800/year

2. Copy plan codes into `.env` as `PAYSTACK_PLAN_UTME_MONTHLY` etc.

3. When initializing, pass the plan code — Paystack auto-charges every month.

4. Listen to `subscription.disable` and `invoice.payment_failed` webhooks to deactivate access.

---

## Admin Question Upload

`POST /admin/api/questions`

Upload JSON questions array. Validated and sanitized before insert.

**Format:**
```json
{
  "questions": [
    {
      "text": "Which of the following defines opportunity cost?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 1,
      "explanation": "...",
      "subjectName": "Economics",
      "year": 2021,
      "difficulty": "Easy",
      "topicName": "Basic Economic Concepts",
      "subTopic": "Opportunity Cost",
      "instruction": "",
      "html": ""
    }
  ]
}
```

**Validation rules:**
- `text` min 3 characters
- `options` 2–6 items
- `correctAnswer` 0-based index OR letter A/B/C/D
- `year` integer 1900–2100
- `difficulty` Easy | Medium | Hard
- Max 500 questions per batch
- Duplicate batch detection (checks first question)

**Admin pages are in `.gitignore` and not deployed.**

---

## Running Tests

```bash
# Local
npm run test:api:local

# Against staging
TEST_BASE_URL=https://staging.passcbt.com TEST_TOKEN=xxx npm run test:api
```
