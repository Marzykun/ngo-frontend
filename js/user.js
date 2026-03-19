const app = document.getElementById("app");

const role = localStorage.getItem("role");
if (role !== "user") window.location.href = "login.html";

app.innerHTML = loadSidebar(role) + `<div id="content"></div>`;

async function loadPage(page) {
  const content = document.getElementById("content");

  if (page === "dashboard") {
    content.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>My Dashboard</h3></div>
        <div class="card-body">
          <p>Welcome back! Use the sidebar to browse donations and see how your contributions are making a difference.</p>
        </div>
      </div>
    `;
    return;
  }

  if (page === "donations") {
    try {
      const donations = await apiRequest("/my-donations");
      const projects = await apiRequest("/projects");

      const projectOptions = projects
        .map((p) => `<option value="${p.id}">${p.title}</option>`)
        .join("");

      const donationRows = (Array.isArray(donations) ? donations : [])
        .map(
          (d, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>$${d.amount.toFixed(2)}</td>
              <td>${new Date(d.date).toLocaleDateString()}</td>
              <td>${
                d.projectId
                  ? projects.find((p) => p.id === d.projectId)?.title || '—'
                  : 'Unassigned'
              }</td>
            </tr>`
        )
        .join("");

      content.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3>Make a Donation</h3>
          </div>
          <div class="card-body">
            <form id="donationForm" class="form-grid">
              <div class="form-group">
                <label for="donationAmount">Amount</label>
                <input id="donationAmount" type="number" min="1" step="0.01" placeholder="Enter amount" required />
              </div>
              <div class="form-group">
                <label for="donationProject">Project (optional)</label>
                <select id="donationProject">
                  <option value="">-- Select a project --</option>
                  ${projectOptions}
                </select>
              </div>
              <div class="form-group">
                <button type="submit" class="primary">Donate</button>
              </div>
              <div id="donationMessage" class="message"></div>
            </form>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>My Donations</h3>
          </div>
          <div class="card-body">
            ${donationRows.length === 0 ? `<div class="no-data">You haven't made any donations yet.</div>` : `
              <div class="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Project</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${donationRows}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      `;

      document.getElementById('donationForm').addEventListener('submit', async (event) => {
        event.preventDefault();
        const amount = Number(document.getElementById('donationAmount').value);
        const projectId = document.getElementById('donationProject').value;
        const messageEl = document.getElementById('donationMessage');

        messageEl.textContent = '';
        messageEl.className = 'message';

        if (!amount || amount <= 0) {
          messageEl.textContent = 'Please enter a valid donation amount.';
          messageEl.classList.add('error');
          return;
        }

        try {
          await apiRequest('/add-donation', 'POST', {
            amount,
            projectId: projectId ? Number(projectId) : null,
          });

          messageEl.textContent = 'Thank you! Your donation has been recorded.';
          messageEl.classList.add('success');
          setTimeout(() => loadPage('donations'), 800);
        } catch (err) {
          messageEl.textContent = 'Unable to record donation. Please try again.';
          messageEl.classList.add('error');
        }
      });
    } catch (err) {
      content.innerHTML = `<div class="no-data">Unable to load donations. Please try again later.</div>`;
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  go('dashboard');
});