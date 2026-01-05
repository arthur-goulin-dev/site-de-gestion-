// Gestion session
const userData = JSON.parse(localStorage.getItem('connectedUser'));
if (!userData) {
  window.location.href = "login.html";
}

// Variables
const navLinks = document.querySelectorAll('.nav-link[data-section]');
const sections = document.querySelectorAll('.section');
const menuToggle = document.getElementById('menuToggle');
const drawer = document.getElementById('drawer');

const welcomeUser = document.getElementById('welcomeUser');
const userInfo = document.getElementById('userInfo');
const profileFullname = document.getElementById('profileFullname');
const profileUsername = document.getElementById('profileUsername');
const profileEmail = document.getElementById('profileEmail');

welcomeUser.textContent = userData.fullname;
userInfo.textContent = userData.username;
profileFullname.textContent = userData.fullname;
profileUsername.textContent = userData.username;
profileEmail.textContent = userData.email;

// Navigation menu déroulant
document.querySelectorAll('.dropdown-toggle').forEach(button => {
  button.addEventListener('click', () => {
    const dropdown = button.nextElementSibling;
    const isOpen = dropdown.style.display === 'block';
    document.querySelectorAll('.dropdown-content').forEach(d => d.style.display = 'none');
    if (!isOpen) dropdown.style.display = 'block';
  });
});

// Navigation entre sections
document.querySelectorAll('.nav-link[data-section], .nav-link.sub-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();

    // Si dropdown toggle, ignore
    if(link.classList.contains('dropdown-toggle')) return;

    // Masquer menu sur mobile après sélection
    if (window.innerWidth <= 900) drawer.classList.remove('open');

    // Toggle active class sur liens
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    // Active le lien parent si sous-lien
    if(link.classList.contains('sub-link')) {
      link.classList.add('active');
      link.closest('.nav-dropdown').querySelector('.dropdown-toggle').classList.add('active');
    } else {
      link.classList.add('active');
    }

    // Affichage section correspondante
    const target = link.dataset.section;
    sections.forEach(section => {
      section.classList.toggle('active', section.id === `section-${target}`);
    });
  });
});

// Responsive menu toggle
menuToggle.addEventListener('click', () => {
  drawer.classList.toggle('open');
});

// Déconnexion
document.getElementById('logout').addEventListener('click', () => {
  localStorage.removeItem('connectedUser');
  window.location.href = "login.html";
});

// Données fictives pour tâches et stocks
let tasks = [
  { id: 1, title: "Préparer rapport", desc: "Préparer le rapport annuel", assigned: "Arthur", deadline: "2025-11-01", status: "En cours" },
  { id: 2, title: "Mise à jour stock", desc: "Actualiser quantités", assigned: "Aude", deadline: "2025-10-15", status: "Terminé" }
];
let stocks = [
  { id: 1, name: "Pommes", qty: 100, price: 250 },
  { id: 2, name: "Mangues", qty: 0, price: 300 },
  { id: 3, name: "Oranges", qty: 50, price: 150 }
];

// Formulaire tâches
const taskForm = document.getElementById('taskForm');
const tasksContainer = document.getElementById('tasksContainer');
const searchTask = document.getElementById('searchTask');
const filterTaskStatus = document.getElementById('filterTaskStatus');

taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  const desc = document.getElementById('taskDesc').value.trim();
  const assigned = document.getElementById('taskAssigned').value.trim();
  const deadline = document.getElementById('taskDeadline').value;
  if(!title) return alert("Le titre est obligatoire.");

  const newTask = {
    id: Date.now(),
    title,
    desc,
    assigned,
    deadline,
    status: "En cours"
  };
  tasks.push(newTask);
  taskForm.reset();
  renderTasks();
  updateKpis();
});

// Rendu tâches avec filtre et recherche
function renderTasks() {
  const search = searchTask.value.toLowerCase();
  const status = filterTaskStatus.value;
  tasksContainer.innerHTML = "";

  const filtered = tasks.filter(task =>
    (task.title.toLowerCase().includes(search) || task.desc.toLowerCase().includes(search)) &&
    (!status || task.status === status)
  );

  if(filtered.length === 0){
    tasksContainer.innerHTML = `<p>Aucune tâche trouvée.</p>`;
    return;
  }

  filtered.forEach(task => {
    const div = document.createElement('div');
    div.className = 'card task-card';
    div.innerHTML = `
      <h4>${task.title}</h4>
      <p>${task.desc || "<i>Pas de description</i>"}</p>
      <small>Assigné à: <strong>${task.assigned || "N/A"}</strong></small><br>
      <small>Deadline: ${task.deadline || "Non définie"}</small><br>
      <small>Status: <em>${task.status}</em></small>
      <div class="task-actions">
        <button class="btn btn-edit" data-id="${task.id}">Modifier</button>
        <button class="btn btn-delete" data-id="${task.id}">Supprimer</button>
      </div>
    `;
    tasksContainer.appendChild(div);
  });

  // Ajouter événements pour modifier/supprimer
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      tasks = tasks.filter(t => t.id !== id);
      renderTasks();
      updateKpis();
    });
  });

  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      document.getElementById('taskTitle').value = task.title;
      document.getElementById('taskDesc').value = task.desc;
      document.getElementById('taskAssigned').value = task.assigned;
      document.getElementById('taskDeadline').value = task.deadline;
      
      // Changer bouton ajouter en modifier
      const submitBtn = taskForm.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Modifier';
      
      // Retirer listener précédent
      taskForm.removeEventListener('submit', onAddTaskSubmit);

      // Ajouter un listener temporaire pour modifier la tâche
      taskForm.addEventListener('submit', function onEdit(e) {
        e.preventDefault();
        task.title = document.getElementById('taskTitle').value.trim();
        task.desc = document.getElementById('taskDesc').value.trim();
        task.assigned = document.getElementById('taskAssigned').value.trim();
        task.deadline = document.getElementById('taskDeadline').value;
        submitBtn.textContent = 'Ajouter';
        taskForm.reset();
        renderTasks();
        updateKpis();

        // Réactiver le listener original
        taskForm.removeEventListener('submit', onEdit);
        taskForm.addEventListener('submit', onAddTaskSubmit);
      }, { once: true });
    });
  });
}
// Listener original pour ajout tâche
function onAddTaskSubmit(e) {
  e.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  const desc = document.getElementById('taskDesc').value.trim();
  const assigned = document.getElementById('taskAssigned').value.trim();
  const deadline = document.getElementById('taskDeadline').value;
  if(!title) return alert("Le titre est obligatoire.");

  tasks.push({ id: Date.now(), title, desc, assigned, deadline, status: "En cours" });
  taskForm.reset();
  renderTasks();
  updateKpis();
}
taskForm.removeEventListener('submit', onAddTaskSubmit); // éviter doublon
taskForm.addEventListener('submit', onAddTaskSubmit);

renderTasks();

// Formulaire stocks
const stockForm = document.getElementById('stockForm');
const stockContainer = document.getElementById('stockContainer');
const searchProd = document.getElementById('searchProd');
const filterProdAvail = document.getElementById('filterProdAvail');

stockForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('prodName').value.trim();
  const qty = parseInt(document.getElementById('prodQty').value, 10);
  const price = parseFloat(document.getElementById('prodPrice').value);
  if(!name) return alert("Le nom du produit est obligatoire.");
  if(isNaN(qty) || qty < 0) return alert("Quantité invalide.");
  if(isNaN(price) || price < 0) return alert("Prix invalide.");

  stocks.push({ id: Date.now(), name, qty, price });
  stockForm.reset();
  renderStocks();
  updateKpis();
});

// Rendu stocks avec filtre et recherche
function renderStocks() {
  const search = searchProd.value.toLowerCase();
  const filter = filterProdAvail.value;
  stockContainer.innerHTML = "";

  const filtered = stocks.filter(prod =>
    prod.name.toLowerCase().includes(search) &&
    (!filter || (filter === "Disponible" && prod.qty > 0) || (filter === "Rupture" && prod.qty <= 0))
  );

  if(filtered.length === 0){
    stockContainer.innerHTML = `<p>Aucun produit trouvé.</p>`;
    return;
  }

  filtered.forEach(prod => {
    const div = document.createElement('div');
    div.className = 'card stock-card';
    div.innerHTML = `
      <h4>${prod.name}</h4>
      <p>Quantité: ${prod.qty}</p>
      <p>Prix: ${prod.price.toFixed(2)} FCFA</p>
      <p>Status: <strong>${prod.qty > 0 ? 'Disponible' : 'Rupture'}</strong></p>
      <div class="stock-actions">
        <button class="btn btn-edit-stock" data-id="${prod.id}">Modifier</button>
        <button class="btn btn-delete-stock" data-id="${prod.id}">Supprimer</button>
      </div>
    `;
    stockContainer.appendChild(div);
  });

  // Ajouter événements pour modifier/supprimer
  document.querySelectorAll('.btn-delete-stock').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      stocks = stocks.filter(s => s.id !== id);
      renderStocks();
      updateKpis();
    });
  });

  document.querySelectorAll('.btn-edit-stock').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const prod = stocks.find(s => s.id === id);
      if (!prod) return;

      document.getElementById('prodName').value = prod.name;
      document.getElementById('prodQty').value = prod.qty;
      document.getElementById('prodPrice').value = prod.price;

      // Changer bouton ajouter en modifier
      const submitBtn = stockForm.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Modifier';

      stockForm.removeEventListener('submit', onAddStockSubmit);

      stockForm.addEventListener('submit', function onEditStock(e) {
        e.preventDefault();
        prod.name = document.getElementById('prodName').value.trim();
        prod.qty = parseInt(document.getElementById('prodQty').value, 10);
        prod.price = parseFloat(document.getElementById('prodPrice').value);
        submitBtn.textContent = 'Ajouter';
        stockForm.reset();
        renderStocks();
        updateKpis();

        stockForm.removeEventListener('submit', onEditStock);
        stockForm.addEventListener('submit', onAddStockSubmit);
      }, { once: true });
    });
  });
}
// Listener original pour ajout stock
function onAddStockSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('prodName').value.trim();
  const qty = parseInt(document.getElementById('prodQty').value, 10);
  const price = parseFloat(document.getElementById('prodPrice').value);
  if(!name) return alert("Le nom du produit est obligatoire.");
  if(isNaN(qty) || qty < 0) return alert("Quantité invalide.");
  if(isNaN(price) || price < 0) return alert("Prix invalide.");

  stocks.push({ id: Date.now(), name, qty, price });
  stockForm.reset();
  renderStocks();
  updateKpis();
}
stockForm.removeEventListener('submit', onAddStockSubmit); // éviter doublon
stockForm.addEventListener('submit', onAddStockSubmit);

renderStocks();

// KPI et Chart.js chart pour overview
const kpiBudget = document.getElementById('kpiBudget');
const kpiStocks = document.getElementById('kpiStocks');
const kpiSales = document.getElementById('kpiSales');
const kpiReturns = document.getElementById('kpiReturns');

function updateKpis() {
  const totalStockQty = stocks.reduce((acc, p) => acc + p.qty, 0);
  const totalStockValue = stocks.reduce((acc, p) => acc + p.qty * p.price, 0);
  // Chiffres fictifs de ventes et retours
  const sales = 1250000;
  const returns = 32000;

  kpiBudget.textContent = totalStockValue.toLocaleString() + " FCFA";
  kpiStocks.textContent = totalStockQty.toLocaleString();
  kpiSales.textContent = sales.toLocaleString() + " FCFA";
  kpiReturns.textContent = returns.toLocaleString() + " FCFA";
}
updateKpis();

const ctx = document.getElementById('overviewChart').getContext('2d');
const overviewChart = new Chart(ctx, {
  type: 'line',
  data: {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept'],
    datasets: [{
      label: 'Ventes (en FCFA)',
      backgroundColor: 'rgba(54, 162, 235, 0.2)',
      borderColor: '#367BCA',
      data: [300000, 350000, 400000, 450000, 420000, 480000, 510000, 470000, 530000],
      fill: true,
      tension: 0.3,
      pointRadius: 5,
    }]
  },
  options: {
    responsive: true,
    plugins: { legend: { display: true }},
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }
});

// Recherche globale
const globalSearch = document.getElementById('globalSearch');
const searchResultsContainer = document.getElementById('searchResultsContainer');

globalSearch.addEventListener('input', function () {
  const query = this.value.toLowerCase().trim();

  if (!query) {
    // Réinitialiser vue
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelector('.nav-link.active')?.click(); // revenir à la section active
    return;
  }

  // Afficher la section résultats
  sections.forEach(s => s.classList.remove('active'));
  document.getElementById('section-searchResults').classList.add('active');

  // Filtrer tâches et produits
  const taskMatches = tasks.filter(task =>
    task.title.toLowerCase().includes(query) ||
    task.desc.toLowerCase().includes(query)
  );

  const stockMatches = stocks.filter(stock =>
    stock.name.toLowerCase().includes(query)
  );

  // Afficher résultats
  searchResultsContainer.innerHTML = "";

  if (taskMatches.length > 0) {
    const taskGroup = document.createElement('div');
    taskGroup.innerHTML = `<h3>Tâches</h3>`;
    taskMatches.forEach(task => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <h4>${task.title}</h4>
        <p>${task.desc || "Sans description"}</p>
        <p><strong>Assigné :</strong> ${task.assigned || "N/A"}</p>
      `;
      taskGroup.appendChild(div);
    });
    searchResultsContainer.appendChild(taskGroup);
  }

  if (stockMatches.length > 0) {
    const stockGroup = document.createElement('div');
    stockGroup.innerHTML = `<h3>Produits en stock</h3>`;
    stockMatches.forEach(prod => {
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = `
        <h4>${prod.name}</h4>
        <p>Quantité: ${prod.qty}</p>
        <p>Prix: ${prod.price.toFixed(2)} FCFA</p>
      `;
      stockGroup.appendChild(div);
    });
    searchResultsContainer.appendChild(stockGroup);
  }

  if (taskMatches.length === 0 && stockMatches.length === 0) {
    searchResultsContainer.innerHTML = `<p>Aucun résultat pour <strong>"${query}"</strong>.</p>`;
  }
});
