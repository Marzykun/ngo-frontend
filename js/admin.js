const app = document.getElementById("app");

const role = localStorage.getItem("role");
if (role !== "admin") window.location.href = "login.html";

app.innerHTML = loadSidebar(role) + `<div id="content"></div>`;

async function loadPage(page) {
  const content = document.getElementById("content");

  if (page === "dashboard") {
    content.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Admin Dashboard</h3></div>
        <div class="card-body">
          <p>Welcome to the admin panel. Manage donations, projects, and users from here.</p>
        </div>
      </div>
    `;
    return;
  }

  if (page === "donations") {
    try {
      const donations = await apiRequest("/donations");
      const projects = await apiRequest("/projects");

      const projectOptions = projects
        .map((p) => `<option value="${p.id}">${p.title}</option>`)
        .join("");

      const rows = (Array.isArray(donations) ? donations : [])
        .map((d) => {
          const project = projects.find((p) => p.id === d.projectId);
          return `
            <tr>
              <td>${d.id}</td>
              <td>${d.userEmail || '—'}</td>
              <td>$${d.amount.toFixed(2)}</td>
              <td>${new Date(d.date).toLocaleDateString()}</td>
              <td>${project ? project.title : 'Unassigned'}</td>
              <td>
                <select class="assign-select" data-id="${d.id}">
                  <option value="">Unassigned</option>
                  ${projectOptions}
                </select>
                <button class="secondary assign-btn" data-id="${d.id}">Assign</button>
              </td>
            </tr>`;
        })
        .join("");

      content.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3>All Donations</h3>
            <button class="primary" onclick="addDonation()">Add Donation</button>
          </div>
          <div class="card-body">
            ${rows.length === 0 ? `<div class="no-data">No donations found.</div>` : `
              <div class="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>User</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Project</th>
                      <th>Assign</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      `;

      // Pre-select project options based on donation assignment
      document.querySelectorAll('.assign-select').forEach((select) => {
        const id = Number(select.dataset.id);
        const donation = donations.find((d) => d.id === id);
        if (donation && donation.projectId) {
          select.value = donation.projectId;
        }
      });

      document.querySelectorAll('.assign-btn').forEach((btn) => {
        btn.addEventListener('click', async (event) => {
          const donationId = Number(event.currentTarget.dataset.id);
          const select = document.querySelector(`.assign-select[data-id='${donationId}']`);
          const projectId = select.value ? Number(select.value) : null;

          try {
            await apiRequest('/assign-donation', 'POST', { donationId, projectId });
            loadPage('donations');
          } catch (err) {
            alert('Unable to assign donation. Please try again.');
          }
        });
      });
    } catch (err) {
      content.innerHTML = `
        <div class="card">
          <div class="card-header"><h3>All Donations</h3></div>
          <div class="card-body">
            <div class="no-data">Unable to load donations. Please try again later.</div>
          </div>
        </div>
      `;
    }
  }

  if (page === 'projects') {
    try {
      const projects = await apiRequest('/projects');
      const donations = await apiRequest('/donations');

      const rows = projects
        .map((p) => {
          const total = donations
            .filter((d) => d.projectId === p.id)
            .reduce((sum, d) => sum + Number(d.amount), 0);
          const progress = Math.min(100, Math.round((total / p.goalAmount) * 100));

          return `
            <tr>
              <td>${p.id}</td>
              <td>${p.title}</td>
              <td>${p.description}</td>
              <td>$${p.goalAmount.toFixed(2)}</td>
              <td>$${total.toFixed(2)}</td>
              <td>
                <div class="progress">
                  <div class="progress-bar" style="width: ${progress}%"></div>
                </div>
                <small>${progress}%</small>
              </td>
            </tr>`;
        })
        .join('');

      content.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3>Projects</h3>
          </div>
          <div class="card-body">
            <form id="projectForm" class="form-grid">
              <div class="form-group">
                <label for="projectTitle">Project Title</label>
                <input id="projectTitle" type="text" placeholder="e.g. School Build" required />
              </div>
              <div class="form-group">
                <label for="projectGoal">Goal Amount</label>
                <input id="projectGoal" type="number" min="1" step="0.01" placeholder="10000" required />
              </div>
              <div class="form-group">
                <label for="projectDescription">Description</label>
                <input id="projectDescription" type="text" placeholder="Brief project summary" required />
              </div>
              <div class="form-group">
                <button type="submit" class="primary">Add Project</button>
              </div>
              <div id="projectMessage" class="message"></div>
            </form>

            <div class="table-wrapper" style="margin-top: 20px;">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Project</th>
                    <th>Description</th>
                    <th>Goal</th>
                    <th>Raised</th>
                    <th>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      document.getElementById('projectForm').addEventListener('submit', async (event) => {
        event.preventDefault();
        const title = document.getElementById('projectTitle').value.trim();
        const description = document.getElementById('projectDescription').value.trim();
        const goalAmount = Number(document.getElementById('projectGoal').value);
        const messageEl = document.getElementById('projectMessage');

        messageEl.textContent = '';
        messageEl.className = 'message';

        if (!title || !description || !goalAmount || goalAmount <= 0) {
          messageEl.textContent = 'Please fill in all fields and specify a valid goal amount.';
          messageEl.classList.add('error');
          return;
        }

        try {
          await apiRequest('/add-project', 'POST', { title, description, goalAmount });
          messageEl.textContent = 'Project created successfully!';
          messageEl.classList.add('success');
          setTimeout(() => loadPage('projects'), 800);
        } catch (err) {
          messageEl.textContent = 'Unable to create project. Please try again.';
          messageEl.classList.add('error');
        }
      });
    } catch (err) {
      content.innerHTML = `
        <div class="card">
          <div class="card-header"><h3>Projects</h3></div>
          <div class="card-body">
            <div class="no-data">Unable to load projects. Please try again later.</div>
          </div>
        </div>
      `;
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  go('dashboard');
});

// Simple helper for admins to add a donation on behalf of a user
async function addDonation() {
  const email = prompt('Enter the user email who made the donation (e.g. user@ngo.com):');
  if (!email) return;

  const amountText = prompt('Enter donation amount (e.g. 50):');
  const amount = Number(amountText);
  if (!amount || amount <= 0) {
    alert('Invalid amount provided.');
    return;
  }

  try {
    await apiRequest('/add-donation', 'POST', { amount, projectId: null, userEmail: email });
    alert('Donation added successfully!');
    loadPage('donations');
  } catch (err) {
    alert('Unable to add donation. Please try again.');
  }
}
