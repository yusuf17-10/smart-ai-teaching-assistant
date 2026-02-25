const API_BASE = 'http://localhost:5500/api';

const getToken = () => localStorage.getItem('token');

const saveToken = (token) => {
  localStorage.setItem('token', token);
};

const clearToken = () => {
  localStorage.removeItem('token');
};

const redirectIfAuthenticated = () => {
  const token = getToken();
  if (token) {
    window.location.href = 'home.html';
  }
};

const requireAuth = () => {
  const token = getToken();
  const isAuthPage =
    window.location.pathname.endsWith('login.html') ||
    window.location.pathname.endsWith('signup.html');

  if (!token && !isAuthPage) {
    window.location.href = 'login.html';
  }

  if (token && isAuthPage) {
    window.location.href = 'home.html';
  }
};

const attachLogout = () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (!logoutBtn) return;
  logoutBtn.addEventListener('click', () => {
    clearToken();
    window.location.href = 'login.html';
  });
};

const authorizedFetch = async (url, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearToken();
    window.location.href = 'login.html';
    return Promise.reject(new Error('Unauthorized'));
  }

  return response;
};

window.Auth = {
  API_BASE,
  getToken,
  saveToken,
  clearToken,
  redirectIfAuthenticated,
  requireAuth,
  attachLogout,
  authorizedFetch,
};
