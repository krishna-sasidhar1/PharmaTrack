/* ================================================================
   PHARMATRACK — scripts.js
   All functionality: search, auth, map, dashboard, dark mode, etc.
   ================================================================ */

// ─── DATA ───────────────────────────────────────────────────────

const initialMedicines = [
    { id: 1,  name: "Paracetamol 500mg",   type: "Tablet",      pharmacy: "Apollo Pharmacy",   address: "Road 12, Banjara Hills, Hyderabad",   stock: "In Stock",    stockLevel: "high", price: "₹30.00",  distance: "0.5 km" },
    { id: 2,  name: "Dolo 650",            type: "Tablet",      pharmacy: "MedPlus",           address: "KPHB Colony, Kukatpally, Hyderabad",  stock: "Low Stock",   stockLevel: "low",  price: "₹35.00",  distance: "1.2 km" },
    { id: 3,  name: "Cetirizine 10mg",     type: "Tablet",      pharmacy: "Wellness Forever",  address: "Road 36, Jubilee Hills, Hyderabad",   stock: "In Stock",    stockLevel: "high", price: "₹25.00",  distance: "2.1 km" },
    { id: 4,  name: "Azithromycin 500mg",  type: "Antibiotic",  pharmacy: "Apollo Pharmacy",   address: "Road 12, Banjara Hills, Hyderabad",   stock: "Out of Stock",stockLevel: "out",  price: "₹120.00", distance: "0.5 km" },
    { id: 5,  name: "Vitamin C Chewable",  type: "Supplement",  pharmacy: "Health & Glow",     address: "Somajiguda Circle, Hyderabad",         stock: "In Stock",    stockLevel: "high", price: "₹150.00", distance: "1.5 km" },
    { id: 6,  name: "Paracetamol 650mg",   type: "Tablet",      pharmacy: "Trust Chemists",    address: "Ameerpet Rd, Hyderabad",               stock: "In Stock",    stockLevel: "high", price: "₹40.00",  distance: "3.0 km" },
    { id: 7,  name: "Digene Gel",          type: "Syrup",       pharmacy: "MedPlus",           address: "KPHB Colony, Kukatpally, Hyderabad",  stock: "In Stock",    stockLevel: "high", price: "₹110.00", distance: "1.2 km" },
    { id: 8,  name: "Shelcal 500",         type: "Supplement",  pharmacy: "Apollo Pharmacy",   address: "Gachibowli Main Rd, Hyderabad",        stock: "Low Stock",   stockLevel: "low",  price: "₹130.00", distance: "0.8 km" }
];

let storedMeds = localStorage.getItem('pharmaMedicines');
let medicines   = storedMeds ? JSON.parse(storedMeds) : initialMedicines;

function saveMedicines() {
    localStorage.setItem('pharmaMedicines', JSON.stringify(medicines));
}

// ─── SHOPKEEPER AUTH ──────────────────────────────────────────

const DEFAULT_SHOPKEEPERS = [
    { username: 'admin', password: 'password', shop: 'Apollo Pharmacy',
      name: 'Admin User', address: 'Road 12, Banjara Hills, Hyderabad', phone: '' }
];

function getShopkeepers() {
    const s = localStorage.getItem('pharmaShopkeepers');
    if (!s) { saveShopkeepers(DEFAULT_SHOPKEEPERS); return DEFAULT_SHOPKEEPERS; }
    return JSON.parse(s);
}
function saveShopkeepers(list) {
    localStorage.setItem('pharmaShopkeepers', JSON.stringify(list));
}

let currentShopkeeper = null;

// Search history
const MAX_HISTORY = 10;
function getHistory() {
    return JSON.parse(localStorage.getItem('pharmaHistory') || '[]');
}
function addToHistory(query) {
    if (!query || query.length < 2) return;
    let h = getHistory().filter(q => q !== query);
    h.unshift(query);
    if (h.length > MAX_HISTORY) h = h.slice(0, MAX_HISTORY);
    localStorage.setItem('pharmaHistory', JSON.stringify(h));
}

// ─── DOM ELEMENTS ─────────────────────────────────────────────

const $  = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

// Search
const searchInput    = $('searchInput');
const resultsSection = $('resultsSection');
const searchSpinner  = $('searchSpinner');
const searchClearBtn = $('searchClearBtn');
const searchBox      = $('searchBox');

// Nav
const navbar             = $('navbar');
const navHomeLink        = $('navHomeLink');
const navPharmaciesLink  = $('navPharmaciesLink');
const navDashboardLink   = $('navDashboardLink');
const mobileNavHome      = $('mobileNavHome');
const mobileNavPharmacies= $('mobileNavPharmacies');
const mobileNavDashboard = $('mobileNavDashboard');
const hamburger          = $('hamburger');
const mobileNav          = $('mobileNav');

// Views
const searchView    = $('searchView');
const dashboardView = $('dashboardView');
const pharmaciesView= $('pharmaciesView');

// Auth
const loginBtn              = $('loginBtn');
const logoutBtn             = $('logoutBtn');
const loginModal            = $('loginModal');
const closeModalBtn         = $('closeModalBtn');
const customerLoginBtn      = $('customerLoginBtn');
const showShopkeeperFormBtn = $('showShopkeeperFormBtn');
const roleSelectionArea     = $('roleSelectionArea');
const shopkeeperLoginForm   = $('shopkeeperLoginForm');
const skLoginForm           = $('skLoginForm');
const backToRolesBtn        = $('backToRolesBtn');
const loginError            = $('loginError');

// Register modal
const registerModal      = $('registerModal');
const closeRegisterModal = $('closeRegisterModal');
const registerForm       = $('registerForm');
const openRegisterBtn    = $('openRegisterBtn');
const backToLoginBtn     = $('backToLoginBtn');
const registerError      = $('registerError');
const registerErrorMsg   = $('registerErrorMsg');

// Dashboard
const addNewMedBtn       = $('addNewMedBtn');
const addMedFormContainer= $('addMedFormContainer');
const cancelAddMedBtn    = $('cancelAddMedBtn');
const addMedForm         = $('addMedForm');
const inventoryGrid      = $('inventoryGrid');

// Quick actions
const qaCheckInteraction  = $('qaCheckInteraction');
const qaScanPrescription  = $('qaScanPrescription');
const qaViewHistory       = $('qaViewHistory');

// Interaction modal
const interactionModal  = $('interactionModal');
const closeInteractionModal = $('closeInteractionModal');
const checkInteractionBtn   = $('checkInteractionBtn');
const interactionResult     = $('interactionResult');

// History modal
const historyModal       = $('historyModal');
const closeHistoryModal  = $('closeHistoryModal');
const historyList        = $('historyList');

// Theme
const themeToggle = $('themeToggle');
const themeIcon   = $('themeIcon');

// Toast
const toastContainer = $('toastContainer');

let currentUserRole = null;

// ─── DARK MODE ────────────────────────────────────────────────

function applyTheme(dark) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    themeIcon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    localStorage.setItem('pharmaTheme', dark ? 'dark' : 'light');
}

const savedTheme = localStorage.getItem('pharmaTheme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(savedTheme ? savedTheme === 'dark' : prefersDark);

themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(!isDark);
});

// ─── NAVBAR SCROLL ────────────────────────────────────────────

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ─── HAMBURGER MENU ───────────────────────────────────────────

hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileNav.setAttribute('aria-hidden', !isOpen);
    mobileNav.style.display = isOpen ? 'flex' : 'none';
});

// ─── TOAST ────────────────────────────────────────────────────

function showToast(message, type = 'info', duration = 3000) {
    const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="fa-solid ${icons[type]} toast-icon"></i><span>${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ─── CARD BUILDING ────────────────────────────────────────────

function buildStockClass(level) {
    if (level === 'high') return 'in-stock';
    if (level === 'low')  return 'low-stock';
    return 'out-of-stock';
}

function buildMedicineCard(med, isDashboard = false) {
    const stockClass = buildStockClass(med.stockLevel);
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(med.pharmacy + ', ' + med.address)}`;

    if (isDashboard) {
        return `
        <div class="medicine-card" role="listitem">
            <div class="card-accent-bar"></div>
            <div class="card-body">
                <div class="card-header">
                    <div class="card-title-group">
                        <div class="medicine-name">${med.name}</div>
                        <span class="medicine-type"><i class="fa-solid fa-capsules" style="font-size:.6rem;"></i> ${med.type}</span>
                    </div>
                    <span class="stock-badge ${stockClass}" id="badge-${med.id}">${med.stock}</span>
                </div>
                <div class="price" style="margin-bottom:8px;">${med.price}</div>
                <div class="dashboard-toggle">
                    <label>Stock:</label>
                    <select class="toggle-stock-select" onchange="changeStock(${med.id}, this.value)">
                        <option value="high" ${med.stockLevel === 'high' ? 'selected' : ''}>In Stock</option>
                        <option value="low"  ${med.stockLevel === 'low'  ? 'selected' : ''}>Low Stock</option>
                        <option value="out"  ${med.stockLevel === 'out'  ? 'selected' : ''}>Out of Stock</option>
                    </select>
                    <button class="delete-btn" onclick="deleteStock(${med.id})" title="Delete Medicine">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </div>
        </div>`;
    }

    return `
    <div class="medicine-card" role="listitem">
        <div class="card-accent-bar"></div>
        <div class="card-body">
            <div class="card-header">
                <div class="card-title-group">
                    <div class="medicine-name">${med.name}</div>
                    <span class="medicine-type"><i class="fa-solid fa-capsules" style="font-size:.6rem;"></i> ${med.type}</span>
                </div>
                <span class="stock-badge ${stockClass}">${med.stock}</span>
            </div>
            <div class="pharmacy-info">
                <div class="pharmacy-name">
                    <i class="fa-solid fa-house-medical-circle-check"></i>
                    ${med.pharmacy}
                </div>
                <p class="pharmacy-address">${med.address}</p>
                <span class="pharmacy-distance">
                    <i class="fa-solid fa-location-dot"></i> ${med.distance} away
                </span>
            </div>
        </div>
        <div class="card-footer">
            <div class="price">${med.price}</div>
            <button class="btn btn-primary btn-sm" onclick="window.open('${mapsUrl}', '_blank')" aria-label="Get directions to ${med.pharmacy}">
                <i class="fa-solid fa-diamond-turn-right"></i> Directions
            </button>
        </div>
    </div>`;
}

// ─── SEARCH ───────────────────────────────────────────────────

let searchDebounce = null;

function renderMedicines(items) {
    if (items.length === 0) {
        resultsSection.innerHTML = `
        <div class="empty-state">
            <div class="empty-illustration"><i class="fa-solid fa-pills"></i></div>
            <h3>No medicines found</h3>
            <p>Try a different name or check for spelling errors.</p>
        </div>`;
        return;
    }
    resultsSection.innerHTML = `<div class="results-grid" role="list">${items.map(m => buildMedicineCard(m)).join('')}</div>`;
}

function showEmptyHero() {
    resultsSection.innerHTML = `
    <div class="empty-state" id="emptyState">
        <div class="empty-illustration"><i class="fa-solid fa-magnifying-glass-plus"></i></div>
        <h3>Start your search</h3>
        <p>Type a medicine name or pharmacy to see real-time availability.</p>
    </div>`;
}

searchInput.addEventListener('input', e => {
    const query = e.target.value.trim();
    searchClearBtn.style.display = query ? 'flex' : 'none';

    clearTimeout(searchDebounce);

    if (!query) {
        showEmptyHero();
        searchSpinner.classList.remove('visible');
        return;
    }

    // Show spinner
    searchSpinner.classList.add('visible');

    searchDebounce = setTimeout(() => {
        const filtered = medicines.filter(m =>
            m.name.toLowerCase().includes(query.toLowerCase()) ||
            m.pharmacy.toLowerCase().includes(query.toLowerCase()) ||
            m.type.toLowerCase().includes(query.toLowerCase())
        );
        renderMedicines(filtered);
        searchSpinner.classList.remove('visible');
        addToHistory(query);
    }, 350);
});

searchClearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchClearBtn.style.display = 'none';
    searchSpinner.classList.remove('visible');
    showEmptyHero();
    searchInput.focus();
});

// ─── NAVIGATION ───────────────────────────────────────────────

function setActiveNav(activeLinks) {
    $$('.nav-item').forEach(el => el.classList.remove('active'));
    activeLinks.forEach(el => el && el.classList.add('active'));
}

function showView(viewName) {
    searchView.style.display    = 'none';
    dashboardView.style.display = 'none';
    pharmaciesView.style.display= 'none';

    // Close mobile nav
    mobileNav.style.display = 'none';
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'search') {
        searchView.style.display = 'block';
    } else if (viewName === 'dashboard') {
        dashboardView.style.display = 'block';
    } else if (viewName === 'pharmacies') {
        pharmaciesView.style.display = 'block';
    }
}

navHomeLink.addEventListener('click', e => {
    e.preventDefault();
    setActiveNav([navHomeLink, mobileNavHome]);
    showView('search');
});

navPharmaciesLink.addEventListener('click', e => {
    e.preventDefault();
    setActiveNav([navPharmaciesLink, mobileNavPharmacies]);
    showView('pharmacies');
    initPharmaciesView();
});

navDashboardLink.addEventListener('click', e => {
    e.preventDefault();
    setActiveNav([navDashboardLink, mobileNavDashboard]);
    showView('dashboard');
    renderDashboard();
});

mobileNavHome.addEventListener('click', e => { e.preventDefault(); navHomeLink.click(); });
mobileNavPharmacies.addEventListener('click', e => { e.preventDefault(); navPharmaciesLink.click(); });
mobileNavDashboard.addEventListener('click', e => { e.preventDefault(); navDashboardLink.click(); });

// Also: NavHome (logo) click
$('navHome').addEventListener('click', e => {
    e.preventDefault();
    navHomeLink.click();
});

// ─── AUTH ─────────────────────────────────────────────────────

function openModal(modal)  { modal.classList.add('active'); }
function closeModal(modal) { modal.classList.remove('active'); }

function handleOverlayClick(modal) {
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(modal); });
}

handleOverlayClick(loginModal);
handleOverlayClick(interactionModal);
handleOverlayClick(historyModal);
handleOverlayClick(registerModal);

// Login
loginBtn.addEventListener('click',      () => openModal(loginModal));
closeModalBtn.addEventListener('click', () => closeModal(loginModal));

customerLoginBtn.addEventListener('click', () => {
    currentUserRole = 'user';
    closeModal(loginModal);
    updateAuthUI();
    showToast('Signed in as Customer 👋', 'success');
});

showShopkeeperFormBtn.addEventListener('click', () => {
    roleSelectionArea.style.display    = 'none';
    shopkeeperLoginForm.style.display  = 'block';
});

backToRolesBtn.addEventListener('click', () => {
    roleSelectionArea.style.display    = 'block';
    shopkeeperLoginForm.style.display  = 'none';
    loginError.style.display           = 'none';
    skLoginForm.reset();
});

skLoginForm.addEventListener('submit', e => {
    e.preventDefault();
    const uname = $('skUsername').value;
    const pass  = $('skPassword').value;

    if (uname === 'admin' && pass === 'password') {
        currentUserRole = 'shopkeeper';
        closeModal(loginModal);
        updateAuthUI();
        skLoginForm.reset();
        showToast('Signed in as Shopkeeper 🏪', 'success');
        setTimeout(() => {
            roleSelectionArea.style.display   = 'block';
            shopkeeperLoginForm.style.display = 'none';
            loginError.style.display          = 'none';
        }, 300);
    } else {
        loginError.style.display = 'flex';
        $('skPassword').value = '';
    }
});

logoutBtn.addEventListener('click', () => {
    currentUserRole    = null;
    currentShopkeeper  = null;
    updateAuthUI();
    setActiveNav([navHomeLink, mobileNavHome]);
    showView('search');
    showToast('Signed out successfully', 'info');
});

function updateAuthUI() {
    if (currentUserRole) {
        loginBtn.style.display  = 'none';
        logoutBtn.style.display = 'inline-flex';
        if (currentUserRole === 'shopkeeper') {
            navDashboardLink.style.display  = 'inline-flex';
            mobileNavDashboard.style.display= 'flex';
        } else {
            navDashboardLink.style.display  = 'none';
            mobileNavDashboard.style.display= 'none';
        }
    } else {
        loginBtn.style.display  = 'inline-flex';
        logoutBtn.style.display = 'none';
        navDashboardLink.style.display  = 'none';
        mobileNavDashboard.style.display= 'none';
    }
}

// ─── REGISTER FLOW ──────────────────────────────────────────

// Open register modal from login
openRegisterBtn.addEventListener('click', () => {
    closeModal(loginModal);
    openModal(registerModal);
    registerForm.reset();
    registerError.style.display = 'none';
});

// Close register modal
closeRegisterModal.addEventListener('click', () => closeModal(registerModal));

// Back to login from register
backToLoginBtn.addEventListener('click', () => {
    closeModal(registerModal);
    openModal(loginModal);
    roleSelectionArea.style.display   = 'block';
    shopkeeperLoginForm.style.display = 'none';
});

function showRegisterError(msg) {
    registerErrorMsg.textContent = msg;
    registerError.style.display  = 'flex';
}

registerForm.addEventListener('submit', e => {
    e.preventDefault();
    registerError.style.display = 'none';

    const name     = $('regName').value.trim();
    const shop     = $('regShop').value.trim();
    const address  = $('regAddress').value.trim();
    const username = $('regUsername').value.trim();
    const phone    = $('regPhone').value.trim();
    const password = $('regPassword').value;
    const confirm  = $('regConfirm').value;

    if (!name || !shop || !address || !username || !password) {
        showRegisterError('Please fill in all required fields.');
        return;
    }
    if (password.length < 6) {
        showRegisterError('Password must be at least 6 characters.');
        return;
    }
    if (password !== confirm) {
        showRegisterError('Passwords do not match.');
        return;
    }
    const shopkeepers = getShopkeepers();
    if (shopkeepers.find(s => s.username.toLowerCase() === username.toLowerCase())) {
        showRegisterError('Username already taken. Please choose another.');
        return;
    }

    const newSK = { username, password, shop, name, address, phone };
    shopkeepers.push(newSK);
    saveShopkeepers(shopkeepers);
    registerForm.reset();
    closeModal(registerModal);
    showToast(`\uD83C\uDF89 Pharmacy registered! You can now log in as "${username}".`, 'success');
    setTimeout(() => openModal(loginModal), 600);
});

// ─── QUICK ACTIONS ────────────────────────────────────────────

qaCheckInteraction.addEventListener('click', () => {
    openModal(interactionModal);
    interactionResult.style.display = 'none';
    $('drug1').value = '';
    $('drug2').value = '';
});

qaScanPrescription.addEventListener('click', () => {
    showToast('Prescription scanner coming soon! 📋', 'info');
});

qaViewHistory.addEventListener('click', () => {
    renderHistory();
    openModal(historyModal);
});

// ─── INTERACTION CHECKER ──────────────────────────────────────

// Simple rule-based interaction lookup for demo
const knownInteractions = [
    { drugs: ['aspirin', 'ibuprofen'], level: 'moderate', note: 'Both NSAIDs — increased risk of GI bleeding and reduced efficacy of aspirin.' },
    { drugs: ['aspirin', 'warfarin'],  level: 'dangerous', note: 'High risk of serious bleeding. Avoid combination without doctor supervision.' },
    { drugs: ['paracetamol', 'alcohol'], level: 'dangerous', note: 'Combining paracetamol with alcohol increases risk of liver damage.' },
    { drugs: ['cetirizine', 'alcohol'], level: 'moderate', note: 'May increase drowsiness. Avoid operating heavy machinery.' },
    { drugs: ['metformin', 'alcohol'], level: 'moderate', note: 'Risk of lactic acidosis. Limit alcohol consumption.' },
    { drugs: ['azithromycin', 'antacids'], level: 'moderate', note: 'Antacids may reduce azithromycin absorption. Take 2 hours apart.' },
    { drugs: ['dolo', 'paracetamol'], level: 'dangerous', note: 'Dolo 650 contains paracetamol — double dosing is dangerous.' },
];

closeInteractionModal.addEventListener('click', () => closeModal(interactionModal));

checkInteractionBtn.addEventListener('click', () => {
    const d1 = $('drug1').value.trim().toLowerCase();
    const d2 = $('drug2').value.trim().toLowerCase();

    if (!d1 || !d2) {
        showToast('Please enter both medicine names.', 'error');
        return;
    }

    // Simulate loading
    checkInteractionBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Checking...';
    checkInteractionBtn.disabled = true;

    setTimeout(() => {
        checkInteractionBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Check Interaction';
        checkInteractionBtn.disabled = false;

        const match = knownInteractions.find(r =>
            (r.drugs[0].includes(d1) || d1.includes(r.drugs[0])) &&
            (r.drugs[1].includes(d2) || d2.includes(r.drugs[1])) ||
            (r.drugs[0].includes(d2) || d2.includes(r.drugs[0])) &&
            (r.drugs[1].includes(d1) || d1.includes(r.drugs[1]))
        );

        interactionResult.style.display = 'block';

        if (match) {
            const icons = { safe: '✅', moderate: '⚠️', dangerous: '🚨' };
            interactionResult.className = `interaction-result ${match.level}`;
            interactionResult.innerHTML = `
                <div class="interaction-result-title">
                    ${icons[match.level]} ${match.level.charAt(0).toUpperCase() + match.level.slice(1)} Interaction
                </div>
                <div class="interaction-result-desc">${match.note}</div>`;
        } else {
            interactionResult.className = 'interaction-result safe';
            interactionResult.innerHTML = `
                <div class="interaction-result-title">✅ No Known Interaction</div>
                <div class="interaction-result-desc">No significant interaction found between <strong>${d1}</strong> and <strong>${d2}</strong>. Always consult your doctor or pharmacist.</div>`;
        }
    }, 800);
});

// ─── SEARCH HISTORY ───────────────────────────────────────────

closeHistoryModal.addEventListener('click', () => closeModal(historyModal));

function renderHistory() {
    const h = getHistory();
    if (h.length === 0) {
        historyList.innerHTML = `
        <div class="empty-state" style="padding:32px 0;">
            <div class="empty-illustration" style="font-size:2rem;"><i class="fa-solid fa-clock-rotate-left"></i></div>
            <p>No search history yet.</p>
        </div>`;
        return;
    }

    historyList.innerHTML = h.map(q => `
    <button class="history-item" onclick="applyHistorySearch('${q.replace(/'/g, "\\'")}')">
        <i class="fa-solid fa-clock-rotate-left" style="color:var(--text-faint);font-size:.8rem;"></i>
        <span>${q}</span>
        <i class="fa-solid fa-arrow-up-left" style="color:var(--text-faint);font-size:.75rem;margin-left:auto;"></i>
    </button>
    `).join('');
}

window.applyHistorySearch = function(query) {
    closeModal(historyModal);
    setActiveNav([navHomeLink, mobileNavHome]);
    showView('search');
    searchInput.value = query;
    searchClearBtn.style.display = 'flex';
    searchInput.dispatchEvent(new Event('input'));
};

// History items style (injected dynamically)
const historyStyle = document.createElement('style');
historyStyle.textContent = `
.history-item {
    display: flex; align-items: center; gap: 10px;
    width: 100%; padding: 12px 4px;
    background: none; border: none; border-bottom: 1px solid var(--border-dark);
    color: var(--text-body); font-size: .9rem; font-weight: 500; cursor: pointer;
    font-family: inherit; text-align: left;
    transition: color .2s;
}
.history-item:hover { color: var(--primary); }
.history-item:last-child { border-bottom: none; }
`;
document.head.appendChild(historyStyle);

// ─── DASHBOARD ────────────────────────────────────────────────

addNewMedBtn.addEventListener('click', () => {
    addMedFormContainer.style.display = 'block';
    addMedFormContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

cancelAddMedBtn.addEventListener('click', () => {
    addMedFormContainer.style.display = 'none';
    addMedForm.reset();
});

addMedForm.addEventListener('submit', e => {
    e.preventDefault();
    const priceVal = parseFloat($('medPrice').value).toFixed(2);
    const level = $('medStock').value;

    const stockLabels = { high: 'In Stock', low: 'Low Stock', out: 'Out of Stock' };

    const newMed = {
        id: Date.now(),
        name:       $('medName').value,
        type:       $('medType').value,
        pharmacy:   currentShopkeeper ? currentShopkeeper.shop    : 'My Pharmacy',
        address:    currentShopkeeper ? currentShopkeeper.address : 'General Bazar, Hyderabad',
        price:      '₹' + priceVal,
        stockLevel: level,
        stock:      stockLabels[level],
        distance:   '0.0 km'
    };

    medicines.push(newMed);
    saveMedicines();
    addMedForm.reset();
    addMedFormContainer.style.display = 'none';
    renderDashboard();
    showToast(`${newMed.name} added to inventory ✓`, 'success');
});

window.changeStock = function(id, newLevel) {
    const med = medicines.find(m => m.id === id);
    if (!med) return;
    const labels = { high: 'In Stock', low: 'Low Stock', out: 'Out of Stock' };
    med.stockLevel = newLevel;
    med.stock = labels[newLevel];
    saveMedicines();

    const badge = $(`badge-${id}`);
    if (badge) {
        badge.className = `stock-badge ${newLevel === 'high' ? 'in-stock' : newLevel === 'low' ? 'low-stock' : 'out-of-stock'}`;
        badge.textContent = med.stock;
    }
    showToast('Stock updated', 'success');
};

function renderDashboard() {
    const myShop = currentShopkeeper ? currentShopkeeper.shop : 'My Pharmacy';
    const myMeds = medicines.filter(m => m.pharmacy === myShop || m.pharmacy === 'My Pharmacy');
    if (myMeds.length === 0) {
        inventoryGrid.innerHTML = `
        <div class="empty-state">
            <div class="empty-illustration"><i class="fa-solid fa-boxes-stacked"></i></div>
            <h3>No medicines yet</h3>
            <p>Click "Add Medicine" to get started.</p>
        </div>`;
        return;
    }
    inventoryGrid.innerHTML = myMeds.map(m => buildMedicineCard(m, true)).join('');
}

window.deleteStock = function(id) {
    if (confirm('Are you sure you want to delete this medicine?')) {
        medicines = medicines.filter(m => m.id !== id);
        saveMedicines();
        renderDashboard();
        showToast('Medicine deleted', 'info');
    }
};

// ─── MAP & LOCATION ───────────────────────────────────────────

let map             = null;
let userMarker      = null;
let pharmacyMarkers = [];

// Decide what to show when pharmacies tab opens
function initPharmaciesView() {
    const stored = localStorage.getItem('pharmaLocation');
    if (stored) {
        showMapSection(JSON.parse(stored));
    } else {
        showLocationPrompt();
    }
}

function showLocationPrompt() {
    $('locationPrompt').style.display = 'flex';
    $('mapSection').style.display     = 'none';
}

function showMapSection(loc) {
    $('locationPrompt').style.display = 'none';
    $('mapSection').style.display     = 'block';
    loadMap(loc);
}

// ── Geolocation button
$('useMyLocationBtn').addEventListener('click', () => {
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser.', 'error');
        return;
    }
    const btn = $('useMyLocationBtn');
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Locating...';
    btn.disabled  = true;

    navigator.geolocation.getCurrentPosition(
        pos => {
            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            localStorage.setItem('pharmaLocation', JSON.stringify(loc));
            btn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use My Location';
            btn.disabled  = false;
            showMapSection(loc);
        },
        () => {
            btn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use My Location';
            btn.disabled  = false;
            showToast('Location access denied. Try entering your address below.', 'error');
        },
        { timeout: 10000 }
    );
});

// ── Address search button
$('searchAddressBtn').addEventListener('click', searchByAddress);
$('addressInput').addEventListener('keydown', e => { if (e.key === 'Enter') searchByAddress(); });

async function searchByAddress() {
    const address = $('addressInput').value.trim();
    if (!address) { showToast('Please enter an address first.', 'error'); return; }

    const btn = $('searchAddressBtn');
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>';
    btn.disabled  = true;
    $('addressError').style.display = 'none';

    try {
        const url  = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&addressdetails=1`;
        const resp = await fetch(url, { headers: { 'Accept-Language': 'en' } });
        const data = await resp.json();

        if (!data.length) {
            $('addressError').style.display = 'flex';
            btn.innerHTML = '<i class="fa-solid fa-arrow-right"></i>';
            btn.disabled  = false;
            return;
        }
        const loc = {
            lat:   parseFloat(data[0].lat),
            lng:   parseFloat(data[0].lon),
            label: data[0].display_name
        };
        localStorage.setItem('pharmaLocation', JSON.stringify(loc));
        btn.innerHTML = '<i class="fa-solid fa-arrow-right"></i>';
        btn.disabled  = false;
        showMapSection(loc);
    } catch {
        showToast('Network error. Please try again.', 'error');
        btn.innerHTML = '<i class="fa-solid fa-arrow-right"></i>';
        btn.disabled  = false;
    }
}

// ── Change location
$('changeLocationBtn').addEventListener('click', () => {
    localStorage.removeItem('pharmaLocation');
    if (map) {
        pharmacyMarkers.forEach(m => map.removeLayer(m));
        pharmacyMarkers = [];
        if (userMarker) { map.removeLayer(userMarker); userMarker = null; }
    }
    $('pharmacyCountBar').style.display = 'none';
    $('addressInput').value             = '';
    $('addressError').style.display     = 'none';
    showLocationPrompt();
});

// ── Load / refresh the Leaflet map with real Overpass data
async function loadMap(loc) {
    // Update subtitle
    if (loc.label) {
        const short = loc.label.split(',').slice(0, 3).join(',');
        $('locationLabel').textContent = `Showing pharmacies near ${short}`;
    } else {
        $('locationLabel').textContent = 'Showing pharmacies near your current location.';
    }

    // Initialise Leaflet once, then reuse
    if (!map) {
        map = L.map('map').setView([loc.lat, loc.lng], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
    } else {
        map.setView([loc.lat, loc.lng], 15);
    }
    setTimeout(() => map.invalidateSize(), 150);

    // Clear previous markers
    pharmacyMarkers.forEach(m => map.removeLayer(m));
    pharmacyMarkers = [];
    if (userMarker) { map.removeLayer(userMarker); userMarker = null; }

    // Pulsing "You are here" marker
    const userIcon = L.divIcon({
        className:  'user-loc-icon',
        html:       '<div class="user-loc-ring"></div><div class="user-loc-dot"></div>',
        iconSize:   [40, 40],
        iconAnchor: [20, 20]
    });
    userMarker = L.marker([loc.lat, loc.lng], { icon: userIcon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup('<b>📍 You are here</b>');

    // Fetch real pharmacies via Overpass API
    $('mapLoader').style.display        = 'flex';
    $('pharmacyCountBar').style.display = 'none';

    try {
        const pharmacies = await fetchNearbyPharmacies(loc.lat, loc.lng);
        $('mapLoader').style.display = 'none';

        if (pharmacies.length === 0) {
            $('pharmacyCountBar').style.display = 'flex';
            $('pharmacyCountIcon').className    = 'fa-solid fa-store-slash';
            $('pharmacyCountText').textContent  =
                'No pharmacies found within 2 km. Try a different location.';
            return;
        }

        $('pharmacyCountBar').style.display = 'flex';
        $('pharmacyCountIcon').className    = 'fa-solid fa-store';
        $('pharmacyCountText').textContent  = `${pharmacies.length} pharmacies found nearby`;

        // Custom pharmacy pin
        const pharmIcon = L.divIcon({
            className:  'pharm-icon',
            html:       '<div class="pharm-marker"><i class="fa-solid fa-plus"></i></div>',
            iconSize:   [34, 34],
            iconAnchor: [17, 17]
        });

        pharmacies.forEach(p => {
            const t       = p.tags || {};
            const name    = t.name || t['name:en'] || 'Pharmacy';
            const street  = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
            const city    = t['addr:city'] || t['addr:suburb'] || '';
            const addrStr = [street, city].filter(Boolean).join(', ');
            const phone   = t.phone || t['contact:phone'] || '';
            const hours   = t.opening_hours || '';
            const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;

            const popup = `
                <div class="map-popup">
                    <div class="map-popup-name">${name}</div>
                    ${addrStr ? `<div class="map-popup-row"><i class="fa-solid fa-location-dot"></i>&nbsp;${addrStr}</div>` : ''}
                    ${phone   ? `<div class="map-popup-row"><i class="fa-solid fa-phone"></i>&nbsp;${phone}</div>`           : ''}
                    ${hours   ? `<div class="map-popup-row"><i class="fa-regular fa-clock"></i>&nbsp;${hours}</div>`         : ''}
                    <a href="${mapsUrl}" target="_blank" rel="noopener" class="map-popup-btn">
                        <i class="fa-solid fa-diamond-turn-right"></i> Get Directions
                    </a>
                </div>`;

            const mk = L.marker([p.lat, p.lon], { icon: pharmIcon })
                .addTo(map)
                .bindPopup(popup, { maxWidth: 280 });
            pharmacyMarkers.push(mk);
        });

        // Fit map bounds to include user + all pharmacy markers
        const group = L.featureGroup([userMarker, ...pharmacyMarkers]);
        map.fitBounds(group.getBounds().pad(0.12));

    } catch (err) {
        $('mapLoader').style.display = 'none';
        console.error('Map load error:', err);
        showToast('Could not load pharmacies. Check your connection and try again.', 'error');
    }
}

// ── Overpass QL query — finds real pharmacies from OpenStreetMap
async function fetchNearbyPharmacies(lat, lng, radius = 2000) {
    const query = `[out:json][timeout:25];node[amenity=pharmacy](around:${radius},${lat},${lng});out tags;`;
    const url   = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
    const resp  = await fetch(url);
    if (!resp.ok) throw new Error(`Overpass ${resp.status}`);
    const data  = await resp.json();
    return data.elements || [];
}
