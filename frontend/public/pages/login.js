// ============ Login Page ============

async function loginPage() {
    const savedEmail = localStorage.getItem('registeredEmail') || '';
    localStorage.removeItem('registeredEmail');

    return `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <h1>📚 Smart SMS</h1>
                    <p>Student Management System</p>
                </div>
                
                <form id="loginForm">
                    <div id="loginError"></div>
                    
                    <div class="form-group-login">
                        <label>Email</label>
                        <input type="email" id="email" value="${savedEmail}" placeholder="Enter your email" required>
                    </div>
                    
                    <div class="form-group-login">
                        <label>Password</label>
                        <input type="password" id="password" placeholder="Enter your password" required>
                    </div>
                    
                    <button type="submit" class="login-btn">Login</button>
                    
                    <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                        <p style="font-size: 14px; color: #666; margin-bottom: 0;">Don't have an account?</p>
                        <a href="#" id="goRegister" class="link-button" style="margin-top: 10px; display: inline-block;">Register here</a>
                    </div>
                </form>
            </div>
        </div>
    `;
}

document.body.addEventListener('submit', function(e) {
    if (e.target && e.target.id === 'loginForm') {
        handleLogin(e);
    }
});

document.body.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'goRegister') {
        e.preventDefault();
        router.navigate('/register');
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    try {
        await auth.login(email, password);
        showSuccess('Logged in successfully');

        setTimeout(() => {
            if (auth.isTeacher()) {
                router.navigate('/teacher-dashboard');
            } else if (auth.isStudent()) {
                router.navigate('/student-dashboard');
            }
        }, 700);
    } catch (error) {
        errorDiv.innerHTML = `<div class="error-msg">${error.message}</div>`;
    }
}

