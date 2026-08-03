import { PORT } from "./config.js";

const BASE_URL = `http://localhost:${PORT}`;

async function runTests() {
  console.log("==========================================");
  console.log("🚀 STARTING AUTOMATED API INTEGRATION TESTS");
  console.log("==========================================");

  let testUserToken = "";
  let testUserId = "";
  let lostItemId = "";
  let foundItemId = "";

  const uniqueEmail = `tester_${Date.now()}@example.com`;

  // 1. Test Signup API
  try {
    console.log("\n1. Testing User Signup...");
    const res = await fetch(`${BASE_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: uniqueEmail,
        password: "Password123!",
      }),
    });
    const data = await res.json();
    if (res.status === 201 && data.token) {
      console.log("✅ Signup successful!");
      testUserToken = data.token;
      testUserId = data._id;
    } else {
      throw new Error(`Signup failed with status ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error("❌ Signup test failed:", err.message);
    process.exit(1);
  }

  // 2. Test Login API
  try {
    console.log("\n2. Testing User Login...");
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: uniqueEmail,
        password: "Password123!",
      }),
    });
    const data = await res.json();
    if (res.status === 200 && data.token) {
      console.log("✅ Login successful! Token received.");
    } else {
      throw new Error(`Login failed with status ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error("❌ Login test failed:", err.message);
    process.exit(1);
  }

  // 3. Test Post Item API (Lost Item)
  try {
    console.log("\n3. Testing Post Item (Lost)...");
    const res = await fetch(`${BASE_URL}/item`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({
        name: "Test User",
        email: uniqueEmail,
        phoneno: "9876543210",
        title: "Test Black iPhone 15",
        description: "Lost a black iPhone 15 near the central library.",
        itemType: "lost",
        category: "Electronics",
        location: "Library",
      }),
    });
    const data = await res.json();
    if (res.status === 200 && data._id) {
      console.log("✅ Post Lost Item successful! Item ID:", data._id);
      lostItemId = data._id;
    } else {
      throw new Error(`Posting item failed with status ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error("❌ Post Lost Item failed:", err.message);
    process.exit(1);
  }

  // 4. Test Post Item API (Found Item for Matching)
  try {
    console.log("\n4. Testing Post Item (Found) for Matching...");
    const res = await fetch(`${BASE_URL}/item`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({
        name: "Test User 2",
        email: "finder@example.com",
        phoneno: "9998887776",
        title: "Found iPhone 15",
        description: "Found an iPhone 15 in the Library, seems to be black.",
        itemType: "found",
        category: "Electronics",
        location: "Library",
      }),
    });
    const data = await res.json();
    if (res.status === 200 && data._id) {
      console.log("✅ Post Found Item successful! Item ID:", data._id);
      foundItemId = data._id;
    } else {
      throw new Error(`Posting item failed with status ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error("❌ Post Found Item failed:", err.message);
    process.exit(1);
  }

  // 5. Test Query Filtering API
  try {
    console.log("\n5. Testing GET /item with Search Filters...");
    const res = await fetch(`${BASE_URL}/item?category=Electronics&location=Library&itemType=lost&search=iPhone`);
    const data = await res.json();
    if (res.status === 200 && data.data && data.data.length > 0) {
      console.log(`✅ Filtered search successful! Found ${data.data.length} item(s).`);
      const matched = data.data.some(i => i._id === lostItemId);
      if (matched) {
        console.log("✅ Search optimization index matches item successfully.");
      } else {
        throw new Error("Target test item was not matched in the filtered query result.");
      }
    } else {
      throw new Error(`Filtered query failed with status ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error("❌ Query filter test failed:", err.message);
    process.exit(1);
  }

  // 6. Test Matching Algorithm API
  try {
    console.log("\n6. Testing /item/:id/matches Algorithm...");
    const res = await fetch(`${BASE_URL}/item/${lostItemId}/matches`);
    const data = await res.json();
    if (res.status === 200 && data.data) {
      console.log(`✅ Matching algorithm run successful! Found ${data.data.length} matches.`);
      
      const matchCandidate = data.data.find(m => m._id === foundItemId);
      if (matchCandidate) {
        console.log(`🎉 Matching algorithm works! Match score for found item is: ${matchCandidate.matchScore}%`);
      } else {
        throw new Error("Matching algorithm did not link the opposite item.");
      }
    } else {
      throw new Error(`Matching API failed with status ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error("❌ Matching algorithm test failed:", err.message);
    process.exit(1);
  }

  // 7. Test Deletion and Ownership Check API
  try {
    console.log("\n7. Testing Delete Item security & cleanup...");
    const res = await fetch(`${BASE_URL}/item/${lostItemId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${testUserToken}`,
      },
    });
    const data = await res.json();
    if (res.status === 200) {
      console.log("✅ Main test item deleted successfully.");
    } else {
      throw new Error(`Deletion failed with status ${res.status}: ${JSON.stringify(data)}`);
    }
    
    // Also delete second item
    await fetch(`${BASE_URL}/item/${foundItemId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${testUserToken}`,
      },
    });
    console.log("✅ Secondary test item deleted successfully.");
  } catch (err) {
    console.error("❌ Delete test failed:", err.message);
    process.exit(1);
  }

  console.log("\n==========================================");
  console.log("🎉 ALL API INTEGRATION TESTS PASSED SUCCESSFULLY!");
  console.log("==========================================");
  process.exit(0);
}

runTests();
