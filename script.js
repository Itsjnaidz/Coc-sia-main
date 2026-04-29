// IMPORTANT: Replace this with your own deployed API URL
const API_URL = 'https://clash-of-clans-backend.onrender.com';
const API_BASE_PATH = `${API_URL}/api/troops`;

// --- DOM Elements ---
const troopContainer = document.getElementById('troop-container');
const statsContainer = document.getElementById('stats-container');
const addTroopForm = document.getElementById('add-troop-form');
const searchInput = document.getElementById('search-input');
const editModal = document.getElementById('edit-modal');
const editTroopForm = document.getElementById('edit-troop-form');
const closeModalBtn = document.getElementById('close-modal-btn');

// --- Helper: Make API requests ---
const apiRequest = async (url, method = 'GET', body = null) => {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) {
      options.body = JSON.stringify(body);
    }
    const response = await fetch(url, options);

    if (response.status === 204) {
      return { success: true };
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error (${method} ${url}):`, error);
    return null;
  }
};

// --- Render Troops to the Page ---
const renderTroops = (troops) => {
  troopContainer.innerHTML = '';

  if (!troops || troops.length === 0) {
    troopContainer.innerHTML =
      '<p style="text-align:center; width:100%; font-size:1.2rem;">No troops found.</p>';
    return;
  }

  if (!Array.isArray(troops)) {
    troops = [troops];
  }

  troops.forEach((troop) => {
    const troopId = troop._id || troop.id || 'N/A';

    const troopCard = document.createElement('div');
    troopCard.className = 'troop-card';
    troopCard.innerHTML = `
      <p class="id-tag">ID: ${troopId}</p>
      <h3>${troop.name}</h3>
      <div class="troop-info">
        <p><strong>Type:</strong> <span>${troop.type}</span></p>
        <p><strong>HP:</strong> <span>${troop.hp}</span></p>
        <p><strong>DPS:</strong> <span>${troop.dps ?? 'N/A'}</span></p>
        <p><strong>Housing Space:</strong> <span>${
          troop.housingSpace ?? 'N/A'
        }</span></p>
      </div>
      <div class="card-actions">
        <button class="edit-btn" data-id="${troopId}">Edit</button>
        <button class="delete-btn" data-id="${troopId}">Delete</button>
      </div>
    `;
    troopContainer.appendChild(troopCard);
  });
};

// --- Fetch & Display Stats (GET /stats) ---
const fetchAndDisplayStats = async () => {
  const stats = await apiRequest(`${API_URL}/api/stats`);
  if (stats) {
    statsContainer.innerHTML = `
      Total Troops: <strong>${stats.totalTroops ?? 0}</strong> |
      Avg HP: <strong>${
        stats.averageHp ? stats.averageHp.toFixed(0) : 0
      }</strong> |
      Elixir: <strong>${stats.elixirTroopCount ?? 0}</strong> |
      Dark Elixir: <strong>${stats.darkElixirTroopCount ?? 0}</strong>
    `;
  } else {
    statsContainer.innerHTML = 'Could not load stats.';
  }
};

// --- ENDPOINT 1: GET /troops (Fetch All) ---
const fetchAllTroops = async () => {
  const troops = await apiRequest(API_BASE_PATH);
  renderTroops(troops);
};

// --- ENDPOINT 2: GET /troops/:id (Fetch One) ---
const fetchTroopById = async (id) => {
  const troop = await apiRequest(`${API_BASE_PATH}/${id}`);
  return troop;
};

// --- ENDPOINT 3: POST /troops (Add Troop) ---
const handleAddTroop = async (event) => {
  event.preventDefault();

  const customId = document.getElementById('add-id').value;
  const name = document.getElementById('name').value;
  const type = document.getElementById('type').value;
  const hp = parseInt(document.getElementById('hp').value, 10);
  const dps = parseInt(document.getElementById('dps').value, 10) || null;
  const housingSpace =
    parseInt(document.getElementById('housingSpace').value, 10) || null;

  const newTroopData = { name, type, hp, dps, housingSpace };

  if (customId) {
    newTroopData.id = parseInt(customId, 10);
  }

  const result = await apiRequest(API_BASE_PATH, 'POST', newTroopData);
  if (result) {
    addTroopForm.reset();
    await fetchAllTroops();
    await fetchAndDisplayStats();
    alert('Troop added successfully!');
  } else {
    alert('Failed to add troop. Check your inputs.');
  }
};

// --- ENDPOINT 4: PUT /troops/:id (Update Troop) ---
const handleUpdateTroop = async (event) => {
  event.preventDefault();

  const id = document.getElementById('edit-id').value;
  if (!id) {
    alert('Error: No troop ID found. Please close and try again.');
    return;
  }

  const updatedData = {
    name: document.getElementById('edit-name').value,
    type: document.getElementById('edit-type').value,
    hp: parseInt(document.getElementById('edit-hp').value, 10),
    dps: parseInt(document.getElementById('edit-dps').value, 10) || null,
    housingSpace:
      parseInt(document.getElementById('edit-housingSpace').value, 10) || null,
  };

  const result = await apiRequest(`${API_BASE_PATH}/${id}`, 'PUT', updatedData);
  if (result) {
    closeEditModal();
    await fetchAllTroops();
    await fetchAndDisplayStats();
    alert('Troop updated successfully!');
  }
};

// --- ENDPOINT 5: DELETE /troops/:id ---
const handleDeleteTroop = async (id) => {
  if (!confirm('Are you sure you want to delete this troop?')) return;

  const result = await apiRequest(`${API_BASE_PATH}/${id}`, 'DELETE');
  if (result) {
    await fetchAllTroops();
    await fetchAndDisplayStats();
    alert('Troop deleted successfully!');
  }
};

// --- ENDPOINT 6: GET /troops/type/:type (Filter by Type) ---
const handleFilter = async (type) => {
  const troops = await apiRequest(`${API_BASE_PATH}/type/${type}`);
  renderTroops(troops);
};

// --- ENDPOINT 7: GET /top-characters (Top 5 by HP) ---
const fetchTopTroops = async () => {
  const possibleEndpoints = [
    `${API_URL}/api/top-characters`,
    `${API_URL}/api/troops/top`,
    `${API_URL}/api/top-troops`,
    `${API_BASE_PATH}/top`,
  ];

  for (const endpoint of possibleEndpoints) {
    console.log('Trying top troops endpoint:', endpoint);
    const troops = await apiRequest(endpoint);
    if (troops && Array.isArray(troops) && troops.length > 0) {
      console.log('Top troops loaded from:', endpoint);
      renderTroops(troops);
      return;
    }
  }

  // FALLBACK: client-side sorting
  console.log('No top endpoint found. Falling back to client-side sorting.');
  const allTroops = await apiRequest(API_BASE_PATH);
  if (allTroops && Array.isArray(allTroops)) {
    const topFive = allTroops.sort((a, b) => b.hp - a.hp).slice(0, 5);
    renderTroops(topFive);
  } else {
    troopContainer.innerHTML =
      '<p style="text-align:center; width:100%;">Could not load top troops.</p>';
  }
};

// --- ENDPOINT 8: GET /search?name=... (NOW SEARCHES BY ID OR NAME) ---
const handleSearch = async () => {
  const searchTerm = searchInput.value.trim();

  if (!searchTerm) {
    await fetchAllTroops();
    return;
  }

  // Check if the search term looks like an ID (MongoDB ObjectId or a number)
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(searchTerm);
  const isNumericId = /^\d+$/.test(searchTerm);

  // --- STRATEGY 1: If it looks like an ID, try fetching by ID first ---
  if (isMongoId || isNumericId) {
    console.log('Search term looks like an ID. Trying GET /troops/:id ...');
    const troopById = await fetchTroopById(searchTerm);

    if (troopById) {
      console.log('Found troop by ID:', troopById);
      renderTroops([troopById]);
      return;
    }
    console.log('No troop found by ID. Trying name search...');
  }

  // --- STRATEGY 2: Try the backend search endpoint ---
  console.log('Searching by name:', searchTerm);
  const troopsByName = await apiRequest(
    `${API_URL}/api/search?name=${encodeURIComponent(searchTerm)}`
  );

  if (troopsByName && Array.isArray(troopsByName) && troopsByName.length > 0) {
    console.log('Found troops by name:', troopsByName.length);
    renderTroops(troopsByName);
    return;
  }

  // --- STRATEGY 3: Fallback — fetch all and filter client-side ---
  console.log('Backend search returned nothing. Trying client-side filter...');
  const allTroops = await apiRequest(API_BASE_PATH);

  if (allTroops && Array.isArray(allTroops)) {
    const lowerSearch = searchTerm.toLowerCase();

    const filtered = allTroops.filter((troop) => {
      const troopId = String(troop._id || troop.id || '').toLowerCase();
      const troopName = (troop.name || '').toLowerCase();

      return troopId.includes(lowerSearch) || troopName.includes(lowerSearch);
    });

    if (filtered.length > 0) {
      console.log('Found troops client-side:', filtered.length);
      renderTroops(filtered);
    } else {
      troopContainer.innerHTML =
        '<p style="text-align:center; width:100%; font-size:1.2rem;">No troops found matching "' +
        searchTerm +
        '"</p>';
    }
  } else {
    troopContainer.innerHTML =
      '<p style="text-align:center; width:100%;">Search failed.</p>';
  }
};

// --- ENDPOINT 9: GET /stats (handled in fetchAndDisplayStats above) ---

// --- ENDPOINT 10: GET /random ---
const fetchRandomTroop = async () => {
  const troop = await apiRequest(`${API_URL}/api/random`);
  if (troop) {
    renderTroops([troop]);
  } else {
    const allTroops = await apiRequest(API_BASE_PATH);
    if (allTroops && allTroops.length > 0) {
      const randomIndex = Math.floor(Math.random() * allTroops.length);
      renderTroops([allTroops[randomIndex]]);
    }
  }
};

// --- Modal Functions ---
const openEditModal = (troop) => {
  const troopId = troop._id || troop.id || '';

  document.getElementById('edit-id').value = troopId;
  document.getElementById('edit-name').value = troop.name || '';
  document.getElementById('edit-type').value = troop.type || 'Elixir';
  document.getElementById('edit-hp').value = troop.hp || '';
  document.getElementById('edit-dps').value = troop.dps || '';
  document.getElementById('edit-housingSpace').value = troop.housingSpace || '';

  editModal.classList.add('active');
  editModal.style.display = 'flex';
};

const closeEditModal = () => {
  editModal.classList.remove('active');
  editModal.style.display = 'none';
  editTroopForm.reset();
};

// --- Event Delegation: Edit & Delete buttons inside troop cards ---
troopContainer.addEventListener('click', async (e) => {
  const target = e.target;
  if (!target.dataset.id) return;

  const id = target.dataset.id;

  if (target.classList.contains('delete-btn')) {
    await handleDeleteTroop(id);
  }

  if (target.classList.contains('edit-btn')) {
    const troopToEdit = await fetchTroopById(id);
    if (troopToEdit) {
      openEditModal(troopToEdit);
    } else {
      alert('Could not fetch troop data for editing.');
    }
  }
});

// --- Event Listeners ---

// Page load
document.addEventListener('DOMContentLoaded', () => {
  fetchAllTroops();
  fetchAndDisplayStats();
});

// Add form
addTroopForm.addEventListener('submit', handleAddTroop);

// Edit form
editTroopForm.addEventListener('submit', handleUpdateTroop);

// Close modal
closeModalBtn.addEventListener('click', closeEditModal);

// Close modal by clicking outside
editModal.addEventListener('click', (e) => {
  if (e.target === editModal) {
    closeEditModal();
  }
});

// Search
document.getElementById('search-btn').addEventListener('click', handleSearch);

// Enter key to search
searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') handleSearch();
});

// Show All
document.getElementById('show-all-btn').addEventListener('click', async () => {
  searchInput.value = '';
  await fetchAllTroops();
});

// Random
document
  .getElementById('random-btn')
  .addEventListener('click', fetchRandomTroop);

// Filter buttons
document
  .getElementById('filter-elixir-btn')
  .addEventListener('click', () => handleFilter('Elixir'));
document
  .getElementById('filter-dark-elixir-btn')
  .addEventListener('click', () => handleFilter('Dark Elixir'));

// Top troops
document
  .getElementById('top-troops-btn')
  .addEventListener('click', fetchTopTroops);
