async function testPages() {
  const pages = ["/", "/student", "/office", "/ao", "/shukla", "/gate", "/admin"];
  console.log("\nTesting all Frontend Page Routes:");
  for (const p of pages) {
    const res = await fetch(`http://localhost:3000${p}`);
    console.log(`-> Route ${p.padEnd(10)} : Status ${res.status} ${res.statusText}`);
    if (res.status !== 200) throw new Error(`Page ${p} returned ${res.status}`);
  }
  console.log("✓ All 7 page routes responded with HTTP 200 OK!\n");
}
testPages().catch(console.error);
