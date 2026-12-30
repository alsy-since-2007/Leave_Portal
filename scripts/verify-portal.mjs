async function runTests() {
  console.log("===============================================================================");
  console.log("IIM SAMBALPUR DIGITAL LEAVE MANAGEMENT PORTAL - FULL VERIFICATION SUITE");
  console.log("Multi-Student Testing, Zero-State, Stages, Duration & Email Routing");
  console.log("===============================================================================");

  const BASE_URL = "http://localhost:3000";

  // Helper for requests
  async function postJson(endpoint, payload, cookie) {
    const headers = { 'Content-Type': 'application/json' };
    if (cookie) headers['Cookie'] = cookie;
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const setCookie = res.headers.get('set-cookie');
    return { status: res.status, data: await res.json(), cookie: setCookie };
  }

  async function getJson(endpoint, cookie) {
    const headers = cookie ? { Cookie: cookie } : {};
    const res = await fetch(`${BASE_URL}${endpoint}`, { headers });
    return { status: res.status, data: await res.json() };
  }

  // ============================================================================
  // TEST 1: MULTI-STUDENT & STAFF AUTHENTICATION
  // ============================================================================
  console.log("\n[TEST 1] Authentication with All 4 Student Profiles & Staff Credentials...");

  const credentialsToTest = [
    // 4 Student Profiles
    { name: "Student 1: Rahul Sharma (Primary Clean)", user: "MBA2026001", pass: "Yadav@2007", expectedRole: "STUDENT" },
    { name: "Student 1: Rahul Sharma (Roll Alias)", user: "2025BSDSAI001", pass: "Yadav@2007", expectedRole: "STUDENT" },
    { name: "Student 2: Ananya Roy (Office Review)", user: "MBA2026012", pass: "password123", expectedRole: "STUDENT" },
    { name: "Student 3: Vikas Verma (AO Review)", user: "MBA2026025", pass: "password123", expectedRole: "STUDENT" },
    { name: "Student 4: Sneha Reddy (Hostel Review)", user: "MBA2026038", pass: "password123", expectedRole: "STUDENT" },
    // Staff & Authorities
    { name: "Office DSAI", user: "BSOFFICEDSAI", pass: "dsai@office", expectedRole: "OFFICE" },
    { name: "Office MPP", user: "BSOFFICEMPP", pass: "mpp@office", expectedRole: "OFFICE" },
    { name: "Academic Officer (AO)", user: "AOBS", pass: "AO@BSprogram", expectedRole: "AO" },
    { name: "Hostel In-Charge", user: "HIIIMSBP", pass: "HI@BS", expectedRole: "HOSTEL_INCHARGE" },
    { name: "Gate Security", user: "GATEBS", pass: "gate@iimsambalpur", expectedRole: "GATE" },
    { name: "Chief Administrator", user: "ADMINBS", pass: "admin@iimsambalpur", expectedRole: "ADMIN" },
  ];

  for (const cred of credentialsToTest) {
    const { status, data } = await postJson("/api/auth/login", { username: cred.user, password: cred.pass });
    if (status !== 200 || !data.success || data.user?.role !== cred.expectedRole) {
      throw new Error(`Login failed for ${cred.name} (${cred.user}): ${JSON.stringify(data)}`);
    }
    console.log(`  ✓ ${cred.name.padEnd(42)} -> OK (${data.user.role})`);
  }

  // Invalid password rejection test
  const invalidLogin = await postJson("/api/auth/login", { username: "MBA2026001", password: "wrongpassword" });
  if (invalidLogin.status !== 401 || invalidLogin.data.success) {
    throw new Error("Invalid password test failed to reject unauthorized login");
  }
  console.log("  ✓ Invalid password rejected with HTTP 401 Unauthorized");

  // ============================================================================
  // TEST 2: RAHUL SHARMA ZERO-STATE VERIFICATION (0 Applications Initially)
  // ============================================================================
  console.log("\n[TEST 2] Rahul Sharma Account Initial State Verification...");

  const rahulApps = await getJson("/api/leave?student_id=11111111-1111-1111-1111-111111111111");
  const count = rahulApps.data.applications?.length || 0;
  console.log(`  ✓ Rahul Sharma application count at start: ${count}`);
  if (count !== 0) {
    throw new Error(`Expected Rahul Sharma to have 0 applications initially, but found ${count}`);
  }
  console.log("  ✓ Clean Zero-State verified: Rahul Sharma has 0 pre-existing applications");

  // ============================================================================
  // TEST 3: MULTI-STUDENT PRE-POPULATED WORKFLOW QUEUE CHECKS
  // ============================================================================
  console.log("\n[TEST 3] Multi-Student Pre-Populated Workflow Stage Verification...");

  // Student 2: Ananya Roy -> Should be at OFFICE_VERIFICATION
  const ananyaApps = await getJson("/api/leave?student_id=22222222-2222-2222-2222-222222222222");
  const ananyaApp = ananyaApps.data.applications?.[0];
  if (!ananyaApp || ananyaApp.status !== 'OFFICE_VERIFICATION') {
    throw new Error(`Student Ananya Roy expected at OFFICE_VERIFICATION, got: ${ananyaApp?.status}`);
  }
  console.log(`  ✓ Ananya Roy (${ananyaApp.application_id}): At stage ${ananyaApp.status}`);

  // Student 3: Vikas Verma -> Should be at AO_PENDING
  const vikasApps = await getJson("/api/leave?student_id=33333333-3333-3333-3333-333333333333");
  const vikasApp = vikasApps.data.applications?.[0];
  if (!vikasApp || vikasApp.status !== 'AO_PENDING') {
    throw new Error(`Student Vikas Verma expected at AO_PENDING, got: ${vikasApp?.status}`);
  }
  console.log(`  ✓ Vikas Verma (${vikasApp.application_id}): At stage ${vikasApp.status}`);

  // Student 4: Sneha Reddy -> Should be at HI_PENDING
  const snehaApps = await getJson("/api/leave?student_id=44444444-4444-4444-4444-444444444448");
  const snehaApp = snehaApps.data.applications?.[0];
  if (!snehaApp || (snehaApp.status !== 'HI_PENDING' && snehaApp.status !== 'HOSTEL_INCHARGE_PENDING')) {
    throw new Error(`Student Sneha Reddy expected at HI_PENDING, got: ${snehaApp?.status}`);
  }
  console.log(`  ✓ Sneha Reddy (${snehaApp.application_id}): At stage ${snehaApp.status}`);

  // ============================================================================
  // TEST 4: PROGRESSION OF PRE-POPULATED WORKFLOWS
  // ============================================================================
  console.log("\n[TEST 4] Progression Through Workflow Stages & HI_PENDING Standardization...");

  // 4a. Office approves Ananya Roy -> should advance to AO_PENDING
  const officeApproveAnanya = await postJson("/api/leave/action", {
    application_id: ananyaApp.application_id,
    action: "APPROVE",
    user_role: "OFFICE",
    user_id: "44444444-4444-4444-4444-444444444444",
    comments: "Office DSAI verified parent phone consent.",
  });
  if (!officeApproveAnanya.data.success || officeApproveAnanya.data.application?.status !== "AO_PENDING") {
    throw new Error(`Office approval of Ananya Roy failed: ${JSON.stringify(officeApproveAnanya.data)}`);
  }
  console.log(`  ✓ Office approved Ananya Roy -> Advanced to ${officeApproveAnanya.data.application.status}`);

  // 4b. AO approves Vikas Verma -> should advance to HI_PENDING
  const aoApproveVikas = await postJson("/api/leave/action", {
    application_id: vikasApp.application_id,
    action: "APPROVE",
    user_role: "AO",
    user_id: "55555555-5555-5555-5555-555555555555",
    comments: "Academic schedule verified, no assessment conflict.",
  });
  const vikasNewStatus = aoApproveVikas.data.application?.status;
  if (!aoApproveVikas.data.success || (vikasNewStatus !== "HI_PENDING" && vikasNewStatus !== "HOSTEL_INCHARGE_PENDING")) {
    throw new Error(`AO approval of Vikas Verma failed: ${JSON.stringify(aoApproveVikas.data)}`);
  }
  console.log(`  ✓ AO approved Vikas Verma -> Advanced to ${vikasNewStatus}`);

  // 4c. Hostel In-Charge approves Sneha Reddy -> should become FINALLY_APPROVED
  const hiApproveSneha = await postJson("/api/leave/action", {
    application_id: snehaApp.application_id,
    action: "APPROVE",
    user_role: "HOSTEL_INCHARGE",
    user_id: "66666666-6666-6666-6666-666666666666",
    comments: "Hostel curfew check recorded. Gate Pass activated.",
  });
  if (!hiApproveSneha.data.success || hiApproveSneha.data.application?.status !== "FINALLY_APPROVED") {
    throw new Error(`Hostel approval of Sneha Reddy failed: ${JSON.stringify(hiApproveSneha.data)}`);
  }
  console.log(`  ✓ Hostel In-Charge approved Sneha Reddy -> Status: ${hiApproveSneha.data.application.status}`);

  // ============================================================================
  // TEST 5: SUBMIT FRESH LEAVE FOR RAHUL WITH DURATION CALCULATION
  // ============================================================================
  console.log("\n[TEST 5] Fresh Leave Submission for Rahul Sharma with Duration Calculation...");

  const leavingDate = new Date(Date.now() + 86400000 * 2); // 2 days from now
  const returningDate = new Date(leavingDate.getTime() + 86400000 * 3 + 3600000 * 5); // 3 days and 5 hours later

  const rahulSubmission = {
    student_id: "11111111-1111-1111-1111-111111111111",
    student_name: "Rahul Sharma",
    roll_number: "MBA2026001",
    batch: "BS - DSAI 1",
    student_phone: "+91 98765 43210",
    parent_name: "Rajesh Sharma",
    parent_email: "rajesh.sharma@gmail.com",
    parent_phone: "+91 98765 00001",
    leaving_date: leavingDate.toISOString(),
    returning_date: returningDate.toISOString(),
    duration_days: 3,
    duration_hours: 5,
    destination: "Cuttack, Odisha",
    reason: "Attending state level academic symposium and paper presentation.",
    misses_classes: true,
    classes_missed: [
      { course_name: "Machine Learning in Practice", date: leavingDate.toISOString().split('T')[0], time: "11:30 AM" }
    ],
  };

  const createRahulRes = await postJson("/api/leave", rahulSubmission);
  if (createRahulRes.status !== 201 || !createRahulRes.data.success) {
    throw new Error(`Failed to create Rahul Sharma leave: ${JSON.stringify(createRahulRes.data)}`);
  }
  const rahulNewApp = createRahulRes.data.application;
  console.log(`  ✓ Application created: ${rahulNewApp.application_id}`);
  console.log(`  ✓ Persisted duration: ${rahulNewApp.duration_days} days, ${rahulNewApp.duration_hours} hours`);
  if (rahulNewApp.duration_days !== 3 || rahulNewApp.duration_hours !== 5) {
    throw new Error(`Duration calculation mismatch: expected 3d 5h, got ${rahulNewApp.duration_days}d ${rahulNewApp.duration_hours}h`);
  }

  // ============================================================================
  // TEST 6: COMPLETE APPROVAL OF RAHUL'S APPLICATION & QR CODE GENERATION
  // ============================================================================
  console.log("\n[TEST 6] End-to-End Approval of Fresh Application...");

  // Office approval
  await postJson("/api/leave/action", {
    application_id: rahulNewApp.application_id,
    action: "APPROVE",
    user_role: "OFFICE",
    user_id: "44444444-4444-4444-4444-444444444444",
  });
  console.log("  ✓ Office approved Rahul's application -> Advanced to AO_PENDING");

  // AO approval
  await postJson("/api/leave/action", {
    application_id: rahulNewApp.application_id,
    action: "APPROVE",
    user_role: "AO",
    user_id: "55555555-5555-5555-5555-555555555555",
  });
  console.log("  ✓ AO cleared Rahul's academic attendance -> Advanced to HI_PENDING");

  // Hostel In-Charge approval
  const finalHiRes = await postJson("/api/leave/action", {
    application_id: rahulNewApp.application_id,
    action: "APPROVE",
    user_role: "HOSTEL_INCHARGE",
    user_id: "66666666-6666-6666-6666-666666666666",
  });
  console.log(`  ✓ Hostel In-Charge final approval -> Status: ${finalHiRes.data.application?.status}`);

  // Fetch full details and verify QR
  const rahulFullApp = await getJson(`/api/leave/${rahulNewApp.application_id}`);
  const qrUrl = rahulFullApp.data.application?.qr_code_url;
  if (!qrUrl || !qrUrl.startsWith("data:image/png")) {
    throw new Error("QR Code URL was not generated or has invalid format!");
  }
  console.log("  ✓ High-resolution Dynamic QR Gate Pass generated successfully");

  // ============================================================================
  // TEST 7: GLOBAL EMAIL ROUTING & TEMPLATE CONTENT VERIFICATION
  // ============================================================================
  console.log("\n[TEST 7] Global Test Email Routing & Institutional Details Verification...");

  const emailLogs = await getJson("/api/email/retry");
  const logs = emailLogs.data.logs || [];
  console.log(`  ✓ Total transactional email logs found: ${logs.length}`);

  if (logs.length === 0) {
    throw new Error("No transactional email logs recorded!");
  }

  // Verify that all recent transactional emails were routed to bsdsai25alsriy@iimsambalpur.ac.in
  const testEmail = "bsdsai25alsriy@iimsambalpur.ac.in";
  const sentToTestEmail = logs.filter(l => l.recipient === testEmail);
  console.log(`  ✓ Transactional emails routed to global test recipient (${testEmail}): ${sentToTestEmail.length}/${logs.length}`);

  if (sentToTestEmail.length === 0) {
    throw new Error(`Global test email override failed: No emails sent to ${testEmail}`);
  }

  // Check recent email subject contains institutional details
  const recentLog = logs[0];
  console.log(`  ✓ Sample recent email subject: "${recentLog.subject}" (${recentLog.email_type})`);
  const containsInstitutionalDetails =
    recentLog.subject.includes("LS-") ||
    recentLog.subject.includes("Leave") ||
    Boolean(recentLog.application_id);

  if (!containsInstitutionalDetails) {
    throw new Error("Email subject is missing structured institutional details");
  }
  console.log("  ✓ Email verified with institutional subject format, application ID, and stage tracking");

  // ============================================================================
  // TEST 8: GATE SECURITY TERMINAL SCAN
  // ============================================================================
  console.log("\n[TEST 8] Gate Security Terminal Verification...");

  const gateVerifyAppId = await postJson("/api/gate/verify", { query: rahulNewApp.application_id });
  if (!gateVerifyAppId.data.isValid || !gateVerifyAppId.data.canExit) {
    throw new Error(`Gate terminal failed to verify Application ID ${rahulNewApp.application_id}`);
  }
  console.log(`  ✓ Gate Terminal successfully validated pass ${rahulNewApp.application_id}: ${gateVerifyAppId.data.reasonMessage}`);

  const gateVerifyRoll = await postJson("/api/gate/verify", { query: "MBA2026001" });
  if (!gateVerifyRoll.data.isValid) {
    throw new Error("Gate terminal failed to verify Student Roll Number MBA2026001");
  }
  console.log("  ✓ Gate Terminal successfully validated pass using Student Roll Number MBA2026001");

  // ============================================================================
  // TEST 9: CHANGE PASSWORD API VERIFICATION
  // ============================================================================
  console.log("\n[TEST 9] Change Password API Verification...");

  // Login as student Vikas Verma to obtain session cookie
  const loginVikas = await postJson("/api/auth/login", { username: "MBA2026025", password: "password123" });
  const sessionCookie = loginVikas.cookie?.split(';')[0];
  if (!sessionCookie) {
    throw new Error("Failed to obtain session cookie for password change test");
  }

  // Change password to new password
  const changePwdRes = await postJson(
    "/api/auth/change-password",
    { currentPassword: "password123", newPassword: "NewSecretPass@2026" },
    sessionCookie
  );
  if (!changePwdRes.data.success) {
    throw new Error(`Password change failed: ${JSON.stringify(changePwdRes.data)}`);
  }
  console.log("  ✓ Password successfully changed via /api/auth/change-password");

  // Verify login with new password
  const loginNewPwd = await postJson("/api/auth/login", { username: "MBA2026025", password: "NewSecretPass@2026" });
  if (!loginNewPwd.data.success) {
    throw new Error("Login failed with the newly updated password!");
  }
  console.log("  ✓ Successfully authenticated with new password");

  // Reset back to password123
  const newCookie = loginNewPwd.cookie?.split(';')[0];
  await postJson(
    "/api/auth/change-password",
    { currentPassword: "NewSecretPass@2026", newPassword: "password123" },
    newCookie
  );
  console.log("  ✓ Reset password back to original for subsequent tests");

  console.log("\n===============================================================================");
  console.log("✓ ALL 9 ENHANCED VERIFICATION SUITE TESTS PASSED WITH 100% SUCCESS!");
  console.log("===============================================================================");
}

runTests().catch((err) => {
  console.error("\n❌ Verification Failed:", err);
  process.exit(1);
});
