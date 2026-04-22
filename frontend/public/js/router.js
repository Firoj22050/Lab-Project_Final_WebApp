// ============ Router ============

class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = null;
        this.currentParams = {};
    }

    register(path, component) {
        this.routes[path] = component;
    }

    async navigate(path, params = {}) {
        this.currentRoute = path;
        this.currentParams = params;

        const component = this.routes[path];
        if (!component) {
            console.error(`Route not found: ${path}`);
            this.navigate('/login');
            return;
        }

        try {
            const content = await component(params);
            this.render(content);
        } catch (error) {
            console.error('Navigation error:', error);
            showError('Failed to load page');
        }
    }

    render(content) {
        const contentDiv = document.getElementById('content');
        contentDiv.innerHTML = content;
        window.scrollTo(0, 0);
        
        // Dispatch custom event for page initialization
        window.dispatchEvent(new CustomEvent('pageRendered', { detail: { route: this.currentRoute } }));
    }

    getCurrentRoute() {
        return this.currentRoute;
    }

    getCurrentParams() {
        return this.currentParams;
    }
}

const router = new Router();

// ============ UI Helper Functions ============

function showError(message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-danger';
    alert.innerHTML = `<span class="alert-icon">❌</span><span>${message}</span>`;
    
    const container = document.getElementById('content');
    container.insertBefore(alert, container.firstChild);
    
    setTimeout(() => alert.remove(), 5000);
}

function showSuccess(message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-success';
    alert.innerHTML = `<span class="alert-icon">✅</span><span>${message}</span>`;
    
    const container = document.getElementById('content');
    container.insertBefore(alert, container.firstChild);
    
    setTimeout(() => alert.remove(), 5000);
}

function showWarning(message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-warning';
    alert.innerHTML = `<span class="alert-icon">⚠️</span><span>${message}</span>`;
    
    const container = document.getElementById('content');
    container.insertBefore(alert, container.firstChild);
    
    setTimeout(() => alert.remove(), 5000);
}

function showLoading() {
    return '<div class="loading"><div class="spinner"></div></div>';
}

// Modal Helper
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function createModal(id, title, content, footer = '') {
    return `
        <div id="${id}" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="modal-close" onclick="closeModal('${id}')">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
            </div>
        </div>
    `;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Format time
function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// Check if string is valid email
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}
