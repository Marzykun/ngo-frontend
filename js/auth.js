async function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const messageEl = document.getElementById("loginMessage");

  messageEl.textContent = "";
  messageEl.className = "message";

  if (!email || !password) {
    messageEl.textContent = "Please enter both email and password.";
    messageEl.classList.add("error");
    return;
  }

  // Dummy login for demo purposes (no backend yet)
  if (email === "admin@ngo.com" && password === "admin") {
    localStorage.setItem("token", "dummy-token");
    localStorage.setItem("role", "admin");
    localStorage.setItem("userEmail", email);
    window.location.href = "admin.html";
  } else if (email === "user@ngo.com" && password === "user") {
    localStorage.setItem("token", "dummy-token");
    localStorage.setItem("role", "user");
    localStorage.setItem("userEmail", email);
    window.location.href = "user.html";
  } else {
    messageEl.textContent = "Invalid email or password.";
    messageEl.classList.add("error");
  }
}