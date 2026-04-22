// ============ Main App ============

// Register all routes
function registerRoutes() {
    // Public routes
    router.register('/login', async () => await loginPage());
    router.register('/register', async () => await registerPage());
    
    // Student routes
    router.register('/student-dashboard', requireAuth(async () => await studentDashboard(), 'student'));
    router.register('/my-profile', requireAuth(async () => await myProfilePage(), 'student'));
    router.register('/my-attendance', requireAuth(async () => await myAttendancePage(), 'student'));
    router.register('/my-marksheet', requireAuth(async () => await myMarksheetPage(), 'student'));
    router.register('/my-performance', requireAuth(async () => await myPerformancePage(), 'student'));
    
    // Teacher routes
    router.register('/teacher-dashboard', requireAuth(async () => await teacherDashboard(), 'teacher'));
    router.register('/manage-students', requireAuth(async () => await manageStudentsPage(), 'teacher'));
    router.register('/attendance', requireAuth(async () => await attendancePage(), 'teacher'));
    router.register('/manage-marks', requireAuth(async () => await manageMarksPage(), 'teacher'));
    router.register('/class-analytics', requireAuth(async () => await classAnalyticsPage(), 'teacher'));
}

// Authentication middleware
function requireAuth(component, role) {
    return async (params) => {
        if (!auth.isLoggedIn()) {
            router.navigate('/login');
            return '<p>Redirecting to login...</p>';
        }
        
        if (role && auth.getUser().role !== role) {
            if (auth.isTeacher()) {
                router.navigate('/teacher-dashboard');
            } else {
                router.navigate('/student-dashboard');
            }
            return '<p>Redirecting...</p>';
        }
        
        return await component(params);
    };
}

// Update navbar based on auth status
function updateNavbar() {
    const navbar = document.getElementById('navbar');
    
    if (!auth.isLoggedIn()) {
        navbar.innerHTML = `
            <div class="navbar-brand">📚 Smart SMS</div>
            <div></div>
        `;
    } else {
        const user = auth.getUser();
        let menuItems = '';
        
        if (auth.isTeacher()) {
            menuItems = `
                <a href="#" onclick="router.navigate('/teacher-dashboard'); return false;" class="nav-link">Dashboard</a>
                <a href="#" onclick="router.navigate('/manage-students'); return false;" class="nav-link">Students</a>
                <a href="#" onclick="router.navigate('/attendance'); return false;" class="nav-link">Attendance</a>
                <a href="#" onclick="router.navigate('/manage-marks'); return false;" class="nav-link">Marks</a>
                <a href="#" onclick="router.navigate('/class-analytics'); return false;" class="nav-link">Analytics</a>
            `;
        } else if (auth.isStudent()) {
            menuItems = `
                <a href="#" onclick="router.navigate('/student-dashboard'); return false;" class="nav-link">Dashboard</a>
                <a href="#" onclick="router.navigate('/my-profile'); return false;" class="nav-link">Profile</a>
                <a href="#" onclick="router.navigate('/my-marksheet'); return false;" class="nav-link">Marksheet</a>
                <a href="#" onclick="router.navigate('/my-performance'); return false;" class="nav-link">Performance</a>
            `;
        }
        
        navbar.innerHTML = `
            <div class="navbar-brand">📚 Smart SMS</div>
            <nav class="navbar-menu" id="navMenu">
                ${menuItems}
            </nav>
            <div class="navbar-user">
                <div class="user-info">
                    <div class="user-name">${user.name}</div>
                    <div class="user-role">${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</div>
                </div>
                <button class="btn-logout" onclick="handleLogout()">Logout</button>
            </div>
        `;
    }
}

// Handle logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        auth.logout();
        updateNavbar(); // Update navbar after logout
        router.navigate('/login');
    }
}

// Initialize app
async function initializeApp() {
    console.log('Initializing Smart SMS...');
    
    // Register all routes
    registerRoutes();
    
    // Update navbar
    updateNavbar();
    
    // Determine initial route
    let initialRoute = '/login';
    
    if (auth.isLoggedIn()) {
        if (auth.isTeacher()) {
            initialRoute = '/teacher-dashboard';
        } else if (auth.isStudent()) {
            initialRoute = '/student-dashboard';
        }
    }
    
    // Navigate to initial route
    await router.navigate(initialRoute);
    
    console.log('Smart SMS initialized successfully!');
}

// Listen for DOMContentLoaded and start app
document.addEventListener('DOMContentLoaded', initializeApp);

// Handle back button
window.addEventListener('popstate', async (event) => {
    if (event.state && event.state.route) {
        await router.navigate(event.state.route);
    }
});

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    showError('An unexpected error occurred');
});
