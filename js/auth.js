// ============================================================
// auth.js — Firebase Authentication + Session Management
// ============================================================

const isLoginPage    = window.location.pathname.includes("login.html") || document.getElementById("loginForm") !== null;
const isDashboardPage = window.location.pathname.includes("dashboard.html") || document.getElementById("alertsPanel") !== null;

let auth;
try {
  // Ensure Firebase is initialized
  auth = firebase.auth();
} catch (e) {
  console.error("Firebase Auth Init Error:", e);
  if (isLoginPage) {
    document.addEventListener("DOMContentLoaded", () => {
      const errorMsg = document.getElementById("loginError");
      if (errorMsg) {
        errorMsg.innerText = "Firebase Error: " + e.message;
        errorMsg.style.display = "block";
      }
    });
  }
}

// ============================================================
// LOGIN PAGE LOGIC
// ============================================================
if (isLoginPage) {
  const form       = document.getElementById("loginForm");
  const errorMsg   = document.getElementById("loginError");
  const adminIdIn  = document.getElementById("adminId");
  const passwordIn = document.getElementById("password");
  const loginBtn   = form.querySelector(".login-btn");

  if (auth) {
    // If user is already logged in, redirect them to dashboard
    auth.onAuthStateChanged((user) => {
      if (user) {
        window.location.href = "dashboard.html";
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault(); // prevent page refresh on submit

      const enteredId = adminIdIn.value.trim();
      const enteredPw = passwordIn.value.trim();

      // Show loading state
      const originalBtnText = loginBtn.innerText;
      loginBtn.innerText = "Authenticating...";
      loginBtn.disabled = true;

      // Authenticate with Firebase
      auth.signInWithEmailAndPassword(enteredId, enteredPw)
        .then((userCredential) => {
          // Success — onAuthStateChanged will handle the redirect
        })
        .catch((error) => {
          // Wrong credentials — show error message
          console.error("Auth Error:", error.code, error.message);
          errorMsg.innerText = "Login Failed: " + error.message;
          errorMsg.style.display = "block";
          passwordIn.value = "";
          passwordIn.focus();
          
          loginBtn.innerText = originalBtnText;
          loginBtn.disabled = false;

          // Hide error after 4 seconds
          setTimeout(() => { errorMsg.style.display = "none"; }, 4000);
        });
    });
  } else {
    // Firebase failed to load, prevent form submission
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorMsg.innerText = "System Offline: Cannot connect to authentication server.";
      errorMsg.style.display = "block";
    });
  }
}

// ============================================================
// DASHBOARD PAGE GUARD
// ============================================================
if (isDashboardPage) {
  // Listen for auth state changes
  auth.onAuthStateChanged((user) => {
    if (!user) {
      // Not logged in or token expired — redirect to login
      window.location.replace("login.html");
    } else {
      console.log("Authenticated as:", user.email);
    }
  });
}

// ============================================================
// LOGOUT FUNCTION
// Called by the Logout button in dashboard.html
// ============================================================
function logout() {
  auth.signOut().then(() => {
    window.location.href = "login.html";
  }).catch((error) => {
    console.error("Logout Error:", error);
  });
}
