// ============ Registration Page ============

async function registerPage() {
    return `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <h1>📝 Register</h1>
                    <p>Create a teacher or student account</p>
                </div>

                <form id="registerForm">
                    <div id="registerError"></div>

                    <div class="form-group-login">
                        <label>Name</label>
                        <input type="text" id="name" placeholder="Enter your name" required>
                    </div>

                    <div class="form-group-login">
                        <label>Email</label>
                        <input type="email" id="email" placeholder="Enter your email" required>
                    </div>

                    <div class="form-group-login">
                        <label>Password</label>
                        <input type="password" id="password" placeholder="Enter your password" required>
                    </div>

                    <div class="form-group-login">
                        <label>Confirm Password</label>
                        <input type="password" id="confirmPassword" placeholder="Confirm your password" required>
                    </div>

                    <div class="form-group-login">
                        <label>Role</label>
                        <select id="role" required>
                            <option value="teacher">Teacher</option>
                            <option value="student">Student</option>
                        </select>
                    </div>

                    <div id="studentFields" style="display: none;">
                        <div class="form-group-login">
                            <label>Roll Number</label>
                            <input type="text" id="rollNumber" placeholder="Enter roll number">
                        </div>
                        <div class="form-group-login">
                            <label>Registration Number</label>
                            <input type="text" id="registrationNumber" placeholder="Enter registration number">
                        </div>
                        <div class="form-group-login">
                            <label>Department</label>
                            <select id="department">
                                <option value="Computer Science">Computer Science</option>
                                <option value="Information Technology">Information Technology</option>
                                <option value="Mathematics">Mathematics</option>
                                <option value="Physics">Physics</option>
                                <option value="Biology">Biology</option>
                            </select>
                        </div>
                        <div class="form-group-login">
                            <label>Semester</label>
                            <input type="text" id="semester" placeholder="Enter semester">
                        </div>
                        <div class="form-group-login">
                            <label>Phone</label>
                            <input type="text" id="phone" placeholder="Enter phone number">
                        </div>
                        <div class="form-group-login">
                            <label>Address</label>
                            <textarea id="address" placeholder="Enter address" rows="3"></textarea>
                        </div>
                        <div class="form-group-login">
                            <label>Guardian Name</label>
                            <input type="text" id="guardianName" placeholder="Enter guardian name">
                        </div>
                    </div>

                    <button type="submit" class="login-btn">Register</button>

                    <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                        <p style="font-size: 14px; color: #666; margin-bottom: 0;">Already have an account?</p>
                        <a href="#" id="goLogin" class="link-button" style="margin-top: 10px; display: inline-block;">Login here</a>
                    </div>
                </form>
            </div>
        </div>
    `;
}

function setRegisterFormVisibility() {
    const roleElement = document.getElementById('role');
    const studentFields = document.getElementById('studentFields');

    if (!roleElement || !studentFields) return;

    studentFields.style.display = roleElement.value === 'student' ? 'block' : 'none';
}

async function handleRegister(e) {
    e.preventDefault();

    const errorDiv = document.getElementById('registerError');
    if (errorDiv) errorDiv.innerHTML = '';

    const name = document.getElementById('name')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const password = document.getElementById('password')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;
    const role = document.getElementById('role')?.value;

    if (!name || !email || !password || !confirmPassword || !role) {
        if (errorDiv) errorDiv.innerHTML = `<div class="error-msg">Please fill in all required fields.</div>`;
        return;
    }

    if (password !== confirmPassword) {
        if (errorDiv) errorDiv.innerHTML = `<div class="error-msg">Passwords do not match.</div>`;
        return;
    }

    const payload = { name, email, password, role };

    if (role === 'student') {
        const roll_number = document.getElementById('rollNumber')?.value.trim();
        const registration_number = document.getElementById('registrationNumber')?.value.trim();
        const department = document.getElementById('department')?.value;
        const semester = document.getElementById('semester')?.value.trim();
        const phone = document.getElementById('phone')?.value.trim();
        const address = document.getElementById('address')?.value.trim();
        const guardian_name = document.getElementById('guardianName')?.value.trim();

        if (!roll_number || !registration_number || !department || !semester || !phone || !address || !guardian_name) {
            if (errorDiv) errorDiv.innerHTML = `<div class="error-msg">Please fill in all student information.</div>`;
            return;
        }

        Object.assign(payload, {
            roll_number,
            registration_number,
            department,
            semester,
            phone,
            address,
            guardian_name
        });
    }

    try {
        const result = await api.register(payload);
        localStorage.setItem('registeredEmail', email);
        showSuccess(result.message || 'Registration successful. Please login.');
        setTimeout(() => {
            router.navigate('/login');
        }, 800);
    } catch (error) {
        if (errorDiv) {
            errorDiv.innerHTML = `<div class="error-msg">${error.message}</div>`;
        } else {
            showError(error.message);
        }
    }
}

// Global event listeners for registration interactions
document.body.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'goLogin') {
        e.preventDefault();
        router.navigate('/login');
    }
});

document.body.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'role') {
        setRegisterFormVisibility();
    }
});

document.body.addEventListener('submit', function(e) {
    if (e.target && e.target.id === 'registerForm') {
        handleRegister(e);
    }
});
