/**
 * Resolve Dashboard - Logic Controller
 * Uses Vanilla JS for DOM manipulation and state management.
 */

// --- STATE ---
let complaints = [
    { id: 'INC-001', title: 'Main Server Offline', desc: 'Node A unresponsive', category: 'Hardware', priority: 'High', status: 'In Progress' },
    { id: 'INC-002', title: 'Data Sync Failure', desc: 'API throwing 500 errors', category: 'Software', priority: 'High', status: 'Pending' },
    { id: 'INC-003', title: 'Intranet Latency', desc: 'High ping times on local net', category: 'Network', priority: 'Medium', status: 'Pending' },
    { id: 'INC-004', title: 'Email Relay Stuck', desc: 'Queue building up', category: 'Software', priority: 'Low', status: 'Resolved' },
];

// --- DOM ELEMENTS ---
const viewLogin = document.getElementById('login-view');
const viewApp = document.getElementById('app-container');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');

const navBtns = document.querySelectorAll('.nav-links .nav-btn');
const panels = document.querySelectorAll('.panel');

const tbody = document.getElementById('complaints-tbody');
const addComplaintBtn = document.getElementById('add-complaint-btn');
const formCancelTop = document.getElementById('form-cancel-top');
const formCancelBottom = document.getElementById('form-cancel-bottom');
const complaintForm = document.getElementById('complaint-form');

const searchInput = document.getElementById('search-input');
const catFilter = document.getElementById('category-filter');
const priFilter = document.getElementById('priority-filter');

// Chat elements
const chatToggleBtn = document.getElementById('chat-toggle');
const chatbotWindow = document.getElementById('chatbot-window');
const closeChatBtn = document.getElementById('close-chat');
const sendChatBtn = document.getElementById('send-chat');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

// --- INIT ---
function init() {
    setupEventListeners();
    renderTable(); // render initial dummy data
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
    // Auth Flow
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);

    // Navigation
    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = btn.getAttribute('data-target');
            if(targetId) switchPanel(btn, targetId);
        });
    });

    // Form Navigation
    addComplaintBtn.addEventListener('click', () => switchPanelFromScript('new-complaint-panel'));
    formCancelTop.addEventListener('click', () => switchPanelFromScript('dashboard-panel'));
    formCancelBottom.addEventListener('click', () => switchPanelFromScript('dashboard-panel'));

    // Form Submission
    complaintForm.addEventListener('submit', handleNewComplaint);

    // Filtering
    searchInput.addEventListener('input', renderTable);
    catFilter.addEventListener('change', renderTable);
    priFilter.addEventListener('change', renderTable);

    // Chatbot
    chatToggleBtn.addEventListener('click', toggleChat);
    closeChatBtn.addEventListener('click', toggleChat);
    sendChatBtn.addEventListener('click', handleChatSubmit);
    chatInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') handleChatSubmit();
    });
}

// --- LOGIC FUNCTIONS ---

function handleLogin(e) {
    e.preventDefault();
    // Simulate auth delay for premium feel
    const btn = loginForm.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="ph ph-spinner-gap"></i> Authenticating...';
    
    setTimeout(() => {
        viewLogin.classList.add('hidden');
        viewLogin.classList.remove('active');
        viewApp.classList.remove('hidden');
        btn.innerHTML = originalText;
    }, 600);
}

function handleLogout() {
    viewApp.classList.add('hidden');
    viewLogin.classList.remove('hidden');
    viewLogin.classList.add('active');
    // reset panel to dashboard
    switchPanelFromScript('dashboard-panel');
}

function switchPanel(clickedBtn, targetId) {
    // Update nav states
    navBtns.forEach(b => b.classList.remove('active'));
    clickedBtn.classList.add('active');

    // Update panel visibility
    panels.forEach(p => p.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');
}

function switchPanelFromScript(targetId) {
    // find matching nav btn
    const btn = Array.from(navBtns).find(b => b.getAttribute('data-target') === targetId);
    if(btn) {
        switchPanel(btn, targetId);
    }
}

// --- DATA RENDERING ---

function getBadgeClass(type, value) {
    if(type === 'priority') {
        const p = value.toLowerCase();
        return `pri-${p}`;
    }
    if(type === 'status') {
        const s = value.toLowerCase().replace(' ', '-');
        return `stat-${s}`;
    }
    return '';
}

function renderTable() {
    const searchTerm = searchInput.value.toLowerCase();
    const sfCat = catFilter.value;
    const sfPri = priFilter.value;

    // Filter logic
    const filtered = complaints.filter(c => {
        const matchSearch = c.title.toLowerCase().includes(searchTerm) || c.id.toLowerCase().includes(searchTerm);
        const matchCat = sfCat === 'all' || c.category === sfCat;
        const matchPri = sfPri === 'all' || c.priority === sfPri;
        return matchSearch && matchCat && matchPri;
    });

    // Render HTML
    tbody.innerHTML = '';
    
    if(filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 32px; color: var(--text-muted);">No incidents found matching criteria.</td></tr>`;
        return;
    }

    filtered.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="cell-id">${c.id}</td>
            <td class="cell-title">${c.title}</td>
            <td>${c.category}</td>
            <td><span class="badge ${getBadgeClass('priority', c.priority)}">${c.priority}</span></td>
            <td><span class="badge ${getBadgeClass('status', c.status)}">${c.status}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function handleNewComplaint(e) {
    e.preventDefault();
    
    const title = document.getElementById('c-title').value;
    const desc = document.getElementById('c-desc').value; // stored but not shown in table
    const cat = document.getElementById('c-category').value;
    const pri = document.getElementById('c-priority').value;

    const newId = `INC-00${complaints.length + 1}`;
    
    // Add to state
    complaints.unshift({
        id: newId,
        title: title,
        desc: desc,
        category: cat,
        priority: pri,
        status: 'Pending'
    });

    // Reset form and switch views
    complaintForm.reset();
    renderTable();
    switchPanelFromScript('dashboard-panel');
}

// --- CHATBOT WIDGET ---

function toggleChat() {
    chatbotWindow.classList.toggle('hidden');
    if(!chatbotWindow.classList.contains('hidden')) {
        chatInput.focus();
    }
}

function handleChatSubmit() {
    const text = chatInput.value.trim();
    if(!text) return;

    // Append User Message
    addChatMessage(text, 'user-msg');
    chatInput.value = '';

    // Scroll to bottom
    scrollToChatBottom();

    // Simulate bot thinking
    setTimeout(() => {
        const responses = [
            "Logging query. I will route this to the appropriate sub-routine.",
            "Understood. Anomaly noted in sector 7G.",
            "I require more telemetry to process that request.",
            "System status is nominal. Proceed with caution."
        ];
        const res = responses[Math.floor(Math.random() * responses.length)];
        addChatMessage(res, 'bot-msg');
        scrollToChatBottom();
    }, 800 + Math.random() * 1000);
}

function addChatMessage(text, className) {
    const el = document.createElement('div');
    el.className = `msg ${className}`;
    el.textContent = text;
    chatMessages.appendChild(el);
}

function scrollToChatBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// FIRE ON LOAD
document.addEventListener('DOMContentLoaded', init);
