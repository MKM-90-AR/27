// ==========================================
// 9. Dual-Mode Central Database Engine (Central SQLite/REST API + Local IndexedDB/localStorage)
// ==========================================
const DB_USERS_KEY = 'cyber_portal_db_users_table_v6';
const DB_P2P_CHATS_KEY = 'cyber_portal_db_p2p_chats_v6';
const AUTH_SESSION_KEY = 'cyber_portal_active_session_v6';
const OWNER_SECRET_KEY = 'ADMIN2026';

let usersDatabase = [];
let p2pConversationsDatabase = {};
let currentLoggedInUser = null;
let activeMemberThreadId = null;
let selectedOwnerThreadId = null;
let isCentralApiConnected = false;

const dbEngineStatusLabel = document.getElementById('dbEngineStatusLabel');
const refreshDbBtn = document.getElementById('refreshDbBtn');
const exportDbJsonBtn = document.getElementById('exportDbJsonBtn');

function normalizeUsername(rawVal) {
  return (rawVal || '').trim().toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9_.\-؀-ۿ]/g, '');
}

function makeThreadId(userA, userB) {
  const a = normalizeUsername(userA);
  const b = normalizeUsername(userB);
  return [a, b].sort().join('__');
}

function updateDbStatusBanner() {
  if (!dbEngineStatusLabel) return;
  const isAr = currentActiveLang === 'ar';
  if (isCentralApiConnected) {
    dbEngineStatusLabel.innerHTML = isAr
      ? '🟢 <strong>قاعدة البيانات المركزية متصلة (Central SQLite Server):</strong> جميع الحسابات (@username) والمحادثات محفوظة مركزياً وتعمل عبر أي جهاز.'
      : '🟢 <strong>Central SQLite Database Connected:</strong> All @username accounts & conversations sync across any device.';
  } else {
    dbEngineStatusLabel.innerHTML = isAr
      ? '🗄️ <strong>قاعدة بيانات المتصفح النشطة (IndexedDB + LocalStorage):</strong> عند تشغيل الخادم المرفق `server.py` يتصل الموقع تلقائياً بقاعدة بيانات SQLite المركزية.'
      : '🗄️ <strong>Browser Relational DB Active (IndexedDB):</strong> Run the included `server.py` to automatically connect to the central SQLite database across all devices.';
  }
}

function syncToIndexedDB(storeName, dataObj) {
  try {
    if (!window.indexedDB) return;
    const req = window.indexedDB.open('CybersecurityPortalDatabaseV6', 1);
    req.onupgradeneeded = function (e) {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('portal_kv')) {
        db.createObjectStore('portal_kv');
      }
    };
    req.onsuccess = function (e) {
      const db = e.target.result;
      const tx = db.transaction('portal_kv', 'readwrite');
      tx.objectStore('portal_kv').put(JSON.stringify(dataObj), storeName);
    };
  } catch (e) {}
}

function loadLocalFallbackDatabase() {
  try {
    const rawUsers = localStorage.getItem(DB_USERS_KEY);
    if (rawUsers) {
      const parsed = JSON.parse(rawUsers);
      if (Array.isArray(parsed)) usersDatabase = parsed;
    }
  } catch (e) {}

  try {
    const rawChats = localStorage.getItem(DB_P2P_CHATS_KEY);
    if (rawChats) {
      const parsed = JSON.parse(rawChats);
      if (parsed && typeof parsed === 'object') p2pConversationsDatabase = parsed;
    }
  } catch (e) {}
}

function saveLocalFallbackDatabase() {
  try {
    localStorage.setItem(DB_USERS_KEY, JSON.stringify(usersDatabase));
    localStorage.setItem(DB_P2P_CHATS_KEY, JSON.stringify(p2pConversationsDatabase));
  } catch (e) {}
  syncToIndexedDB('users', usersDatabase);
  syncToIndexedDB('p2p_chats', p2pConversationsDatabase);
}

async function apiFetchJson(url, options = {}) {
  if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
    throw new Error('Static file protocol');
  }
  const resp = await fetch(url, options);
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(errText || ('HTTP ' + resp.status));
  }
  return await resp.json();
}

async function detectAndSyncCentralDatabase() {
  loadLocalFallbackDatabase();
  try {
    const health = await apiFetchJson('/api/health');
    if (health && health.status === 'ok') {
      isCentralApiConnected = true;
      await syncFromCentralServer();
    }
  } catch (e) {
    isCentralApiConnected = false;
  }
  updateDbStatusBanner();
}

async function syncFromCentralServer() {
  if (!isCentralApiConnected || !currentLoggedInUser) return;
  try {
    if (currentLoggedInUser.isOwner) {
      const data = await apiFetchJson('/api/owner/monitor?key=' + encodeURIComponent(OWNER_SECRET_KEY));
      if (Array.isArray(data.users)) usersDatabase = data.users;
      if (data.threads && typeof data.threads === 'object') p2pConversationsDatabase = data.threads;
    } else {
      const data = await apiFetchJson('/api/p2p/threads?username=' + encodeURIComponent(currentLoggedInUser.username));
      if (data.threads && typeof data.threads === 'object') {
        Object.assign(p2pConversationsDatabase, data.threads);
      }
    }
    saveLocalFallbackDatabase();
  } catch (e) {}
}

if (refreshDbBtn) {
  refreshDbBtn.addEventListener('click', async function () {
    await detectAndSyncCentralDatabase();
    renderCommunicationSection();
  });
}

if (exportDbJsonBtn) {
  exportDbJsonBtn.addEventListener('click', function () {
    if (!currentLoggedInUser || !currentLoggedInUser.isOwner) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      users: usersDatabase,
      conversations: p2pConversationsDatabase
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portal_database_backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
}

