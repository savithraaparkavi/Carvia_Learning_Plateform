(function () {
  const API_BASE = window.APP_API_BASE || 'http://localhost:5000/api';
  const STORAGE = {
    token: 'carvia_token',
    user: 'carvia_user',
    userId: 'carvia_user_id'
  };

  function getAuthToken() {
    return localStorage.getItem(STORAGE.token);
  }

  function getUser() {
    const userText = localStorage.getItem(STORAGE.user);
    if (!userText) return null;
    try {
      return JSON.parse(userText);
    } catch (error) {
      console.warn('Failed to parse stored user:', error);
      return null;
    }
  }

  function saveAuthSession(token, user) {
    if (!token || !user) return;
    localStorage.setItem(STORAGE.token, token);
    localStorage.setItem(STORAGE.user, JSON.stringify(user));
    if (user.id) localStorage.setItem(STORAGE.userId, user.id);
    if (user._id) localStorage.setItem(STORAGE.userId, user._id);
  }

  function clearAuthSession() {
    localStorage.removeItem(STORAGE.token);
    localStorage.removeItem(STORAGE.user);
    localStorage.removeItem(STORAGE.userId);
  }

  function getAuthHeaders() {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async function authFetch(path, options = {}) {
    const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
    const init = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
        ...(options.headers || {})
      },
      body: options.body
    };

    if (init.method === 'GET' || init.method === 'HEAD') {
      delete init.body;
    }

    const response = await fetch(url, init);
    if (response.status === 401) {
      clearAuthSession();
    }
    return response;
  }

  async function fetchJson(path, options = {}) {
    try {
      const response = await authFetch(path, options);
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        return { response, data, error: null };
      }
      return { response, data: null, error: null };
    } catch (err) {
      console.error('Fetch error:', err);
      return { response: null, data: null, error: err };
    }
  }

  async function registerUser({ name, email, password, userType }) {
    return authFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, userType })
    });
  }

  async function loginUser({ email, password }) {
    return authFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async function loadCurrentUser() {
    const token = getAuthToken();
    if (!token) return null;
    const { response, data } = await fetchJson('/auth/me');
    return response.ok ? data.data : null;
  }

  function isAuthenticated() {
    return Boolean(getAuthToken());
  }

  function redirectToDashboard(userType) {
    const destinations = {
      school: 'dashboardschool.html',
      college: 'dashboardcollege.html',
      fresher: 'dashboardfreshers.html',
      worker: 'dashboardworkers.html'
    };
    const target = destinations[userType];
    if (target) {
      window.location.href = target;
    } else {
      // Fallback to homepage if userType not found
      console.warn('Unknown userType:', userType, 'redirecting to homepage');
      window.location.href = 'homepage.html';
    }
  }

  function logout() {
    clearAuthSession();
    window.location.href = 'signuplogin.html';
  }

  function initPageUserName() {
    const user = getUser();
    if (!user) return;
    const userNameNodes = document.querySelectorAll('[data-user-name]');
    userNameNodes.forEach(node => {
      node.textContent = user.name || user.email || 'User';
    });
  }

  window.apiBackend = {
    apiBase: API_BASE,
    getAuthToken,
    getUser,
    saveAuthSession,
    clearAuthSession,
    getAuthHeaders,
    authFetch,
    fetchJson,
    registerUser,
    loginUser,
    loadCurrentUser,
    isAuthenticated,
    redirectToDashboard,
    logout,
    initPageUserName
  };
})();
