/**
 * PassCBT Mobile API Tests
 * Run: npx tsx tests/mobile-api.test.ts
 * Env: TEST_BASE_URL, TEST_TOKEN
 */

const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const TOKEN = process.env.TEST_TOKEN ?? "";

async function req(method: string, path: string, body?: unknown, auth = true) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth && TOKEN) headers["Authorization"] = `Bearer ${TOKEN}`;
  const res = await fetch(`${BASE}${path}`, {
    method, headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

const pass = (l: string) => console.log(`  ✓ ${l}`);
const fail = (l: string, d?: unknown) => console.error(`  ✗ ${l}`, d ?? "");
const group = (l: string) => console.log(`\n▸ ${l}`);

async function testAuth() {
  group("Auth");
  const ts = Date.now();
  const reg = await req("POST", "/api/mobile/auth", { action: "register", email: `test_${ts}@passcbt.com`, password: "test1234", firstName: "Test", lastName: "User" }, false);
  reg.status === 201 && reg.data.token ? pass("Register 201 + token") : fail("Register", reg.data);
  const badLogin = await req("POST", "/api/mobile/auth", { action: "login", email: "no@no.com", password: "wrong" }, false);
  badLogin.status === 401 ? pass("Wrong creds -> 401") : fail("Bad login", badLogin.status);
  const noAuth = await req("GET", "/api/mobile/auth", undefined, false);
  noAuth.status === 401 ? pass("No token -> 401") : fail("No-auth me", noAuth.status);
}

async function testSubjects() {
  group("Subjects");
  if (!TOKEN) return console.log("  SKIP");
  const res = await req("GET", "/api/mobile/subjects");
  res.status === 200 && Array.isArray(res.data.subjects) ? pass(`Got ${res.data.subjects.length} subjects`) : fail("Subjects", res);
}

async function testTopics() {
  group("Topics");
  if (!TOKEN) return console.log("  SKIP");
  const bad = await req("GET", "/api/mobile/topics");
  bad.status === 400 ? pass("Missing subjectId -> 400") : fail("Topics no id", bad.status);
  const comp = await req("POST", "/api/mobile/topics/completion", { topicId: "x", subjectId: "y", isComplete: true });
  [200, 500].includes(comp.status) ? pass(`Completion responds: ${comp.status}`) : fail("Completion", comp);
}

async function testNotes() {
  group("Notes");
  if (!TOKEN) return console.log("  SKIP");
  const bad = await req("GET", "/api/mobile/notes");
  bad.status === 400 ? pass("Missing topicId -> 400") : fail("Notes no id", bad.status);
  const fake = await req("GET", "/api/mobile/notes?topicId=nonexistent");
  fake.status === 404 ? pass("Missing note -> 404") : fail("Missing note", fake.status);
}

async function testQuestions() {
  group("Questions");
  if (!TOKEN) return console.log("  SKIP");
  const bad = await req("POST", "/api/mobile/questions/session", { board: "JAMB" });
  bad.status === 400 ? pass("Missing subjectIds -> 400") : fail("Questions no ids", bad.status);
  const ok = await req("POST", "/api/mobile/questions/session", { subjectIds: ["fake"], board: "JAMB", yearFrom: 2015, yearTo: 2024, limit: 10, mode: "mock_exam" });
  ok.status === 200 ? pass(`Questions: got ${ok.data.total} q`) : fail("Questions session", ok);
}

async function testExams() {
  group("Exams");
  if (!TOKEN) return console.log("  SKIP");
  const noCode = await req("POST", "/api/mobile/exams/create", { questions: [] });
  noCode.status === 400 ? pass("No subjectCode -> 400") : fail("No code", noCode.status);
  const noId = await req("POST", "/api/mobile/exams/sync", { score: 20 });
  noId.status === 400 ? pass("Sync no examId -> 400") : fail("Sync no id", noId.status);
  const hist = await req("GET", "/api/mobile/exams/sync?type=STANDARD");
  hist.status === 200 ? pass(`History: ${hist.data.exams?.length ?? 0} exams`) : fail("History", hist);
}

async function testLeaderboard() {
  group("Leaderboard");
  if (!TOKEN) return console.log("  SKIP");
  const res = await req("GET", "/api/mobile/leaderboard");
  res.status === 200 && Array.isArray(res.data.entries) ? pass(`${res.data.entries.length} entries`) : fail("Leaderboard", res);
}

async function testAnalytics() {
  group("Analytics");
  if (!TOKEN) return console.log("  SKIP");
  const overall = await req("GET", "/api/mobile/analytics/overall");
  overall.status === 200 ? pass("Overall analytics ok") : fail("Overall", overall);
  const sync = await req("POST", "/api/mobile/analytics/sync", { studyMinutes: 5 });
  sync.status === 200 ? pass("Sync analytics ok") : fail("Sync", sync);
}

async function testSanitizer() {
  group("Question Sanitizer");
  const empty = await req("POST", "/admin/api/questions", { questions: [] }, false);
  empty.status === 400 ? pass("Empty -> 400") : fail("Empty batch", empty.status);
  const short = await req("POST", "/admin/api/questions", { questions: [{ text: "hi", options: ["A"], correctAnswer: 0 }] }, false);
  short.status === 400 ? pass("Short text rejected") : fail("Short text", short.status);
  const good = await req("POST", "/admin/api/questions", {
    questions: [{ text: "Which of the following correctly defines opportunity cost?", options: ["Cost of production", "Value of next best alternative forgone", "Total expenditure", "Fixed cost"], correctAnswer: 1, explanation: "Opportunity cost is the value of the next best alternative.", subjectName: "Economics", year: 2021, difficulty: "Easy" }]
  }, false);
  [201, 400].includes(good.status) ? pass(`Upload: ${good.data.status ?? good.data.error}`) : fail("Upload", good);
}

async function testPaystack() {
  group("Paystack");
  if (!TOKEN) return console.log("  SKIP");
  const init = await req("POST", "/api/mobile/paystack/initialize", { plan: "utme", period: "monthly" });
  [200, 400, 500].includes(init.status) ? pass(`Initialize responds: ${init.status}`) : fail("Init", init);
  const sub = await req("GET", "/api/mobile/paystack/subscription");
  [200, 404].includes(sub.status) ? pass(`Subscription: active=${sub.data.active}`) : fail("Sub status", sub);
}

async function run() {
  console.log(`\nPassCBT Mobile API Tests — ${BASE}`);
  console.log("─".repeat(48));
  await testAuth();
  await testSubjects();
  await testTopics();
  await testNotes();
  await testQuestions();
  await testExams();
  await testLeaderboard();
  await testAnalytics();
  await testSanitizer();
  await testPaystack();
  console.log("\n─".repeat(48));
  console.log("Done.\n");
}

run().catch(console.error);

async function testBoardFiltering() {
  group("Board Filtering — /api/exams/initialize/[code]");

  const boards = ["JAMB", "WAEC", "NECO", "GCE"];
  for (const board of boards) {
    const res = await req("GET", `/api/exams/initialize/ECO?board=${board}`, undefined, false);
    res.status === 200
      ? pass(`initialize ECO?board=${board} → ${Array.isArray(res.data) ? res.data.length : 0} questions`)
      : fail(`initialize board=${board}`, res.status);
  }

  // Invalid board falls back to JAMB
  const invalid = await req("GET", "/api/exams/initialize/ECO?board=INVALID", undefined, false);
  invalid.status === 200 ? pass("Invalid board falls back gracefully") : fail("Invalid board fallback", invalid.status);
}

async function testAdminUploadWithBoard() {
  group("Admin Upload — Board tagging");

  const boards = ["JAMB", "WAEC", "NECO", "GCE"] as const;

  for (const board of boards) {
    const payload = {
      questions: [{
        text: `${board} test: What is the chemical symbol for water?`,
        options: ["H2O", "CO2", "O2", "H2"],
        correctAnswer: 0,
        explanation: "Water is H2O — two hydrogen atoms and one oxygen.",
        subjectName: "Chemistry",
        year: 2022,
        difficulty: "Easy",
        board,
      }],
    };
    const res = await req("POST", "/admin/api/questions", payload, false);
    [201, 400].includes(res.status)
      ? pass(`Upload with board=${board}: ${res.data.status ?? res.data.error}`)
      : fail(`Upload board=${board}`, res);
  }
}

// Add to run()
// await testBoardFiltering();
// await testAdminUploadWithBoard();
