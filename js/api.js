const API_URL = "http://localhost:5000/api";

// Local demo storage helper
function getDemoData() {
  const raw = localStorage.getItem('ngo_demo_data');
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to parse demo data; resetting.', e);
    }
  }

  const initial = {
    users: [
      { email: 'admin@ngo.com', role: 'admin' },
      { email: 'user@ngo.com', role: 'user' },
    ],
    projects: [
      {
        id: 1,
        title: 'Clean Water Initiative',
        description: 'Providing clean drinking water to rural communities',
        goalAmount: 50000,
      },
      {
        id: 2,
        title: 'Education for All',
        description: 'Building schools and providing educational materials',
        goalAmount: 75000,
      },
      {
        id: 3,
        title: 'Healthcare Access',
        description: 'Mobile clinics for underserved areas',
        goalAmount: 30000,
      },
    ],
    donations: [
      {
        id: 1,
        userEmail: 'user@ngo.com',
        amount: 50,
        date: new Date('2024-01-15').toISOString(),
        projectId: 1,
      },
      {
        id: 2,
        userEmail: 'user@ngo.com',
        amount: 25,
        date: new Date('2024-02-02').toISOString(),
        projectId: null,
      },
      {
        id: 3,
        userEmail: 'user@ngo.com',
        amount: 100,
        date: new Date('2024-03-05').toISOString(),
        projectId: 2,
      },
    ],
  };

  localStorage.setItem('ngo_demo_data', JSON.stringify(initial));
  return initial;
}

function saveDemoData(data) {
  localStorage.setItem('ngo_demo_data', JSON.stringify(data));
}

function getCurrentUserEmail() {
  return localStorage.getItem('userEmail');
}

async function apiRequest(endpoint, method = 'GET', body = null) {
  // If backend exists, use it
  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : null,
    });

    if (!res.ok) {
      throw new Error(await res.text());
    }

    return await res.json();
  } catch {
    // Fallback to demo mode when backend is not available
  }

  const data = getDemoData();

  if (endpoint === '/my-donations') {
    const userEmail = getCurrentUserEmail();
    return data.donations.filter((d) => d.userEmail === userEmail);
  }

  if (endpoint === '/donations') {
    return data.donations;
  }

  if (endpoint === '/projects') {
    return data.projects;
  }

  if (endpoint === '/add-donation' && method === 'POST') {
    const { amount, projectId, userEmail: providedEmail } = body;
    const currentUserEmail = getCurrentUserEmail();
    const userEmail = providedEmail || currentUserEmail;
    if (!userEmail) throw new Error('Not logged in');

    const newDonation = {
      id: Date.now(),
      userEmail,
      amount: Number(amount),
      date: new Date().toISOString(),
      projectId: projectId || null,
    };

    data.donations.unshift(newDonation);
    saveDemoData(data);
    return newDonation;
  }

  if (endpoint === '/assign-donation' && method === 'POST') {
    const { donationId, projectId } = body;
    const donation = data.donations.find((d) => d.id === donationId);
    if (!donation) throw new Error('Donation not found');

    donation.projectId = projectId || null;
    saveDemoData(data);
    return donation;
  }

  if (endpoint === '/add-project' && method === 'POST') {
    const { title, description, goalAmount } = body;
    const newProject = {
      id: Date.now(),
      title,
      description,
      goalAmount: Number(goalAmount),
    };

    data.projects.unshift(newProject);
    saveDemoData(data);
    return newProject;
  }

  throw new Error('Endpoint not implemented in demo mode: ' + endpoint);
}
