function loadSidebar(role) {
  return `
    <div class="sidebar">
      <h3>NGO</h3>
      <button data-page="dashboard" onclick="go('dashboard')">Dashboard</button>
      <button data-page="donations" onclick="go('donations')">Donations</button>
      ${role === "admin" ? `<button data-page="projects" onclick="go('projects')">Projects</button>` : ""}
      <button onclick="logout()">Logout</button>
    </div>
  `;
}

function go(page) {
  loadPage(page);
  setActive(page);
}

function setActive(page) {
  document.querySelectorAll('.sidebar button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.page === page);
  });
}

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}