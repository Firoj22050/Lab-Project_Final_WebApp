// ============ Authentication Service ============

class AuthService {
    constructor() {
        this.user = this.loadUser();
        this.token = localStorage.getItem('token');
    }

    loadUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    async login(email, password) {
        try {
            const response = await api.login(email, password);
            
            this.user = response.user;
            this.token = response.token;
            
            localStorage.setItem('user', JSON.stringify(this.user));
            localStorage.setItem('token', response.token);
            api.token = response.token;
            
            return response;
        } catch (error) {
            throw error;
        }
    }

    logout() {
        this.user = null;
        this.token = null;
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        api.token = null;
    }

    isLoggedIn() {
        return this.user && this.token;
    }

    isTeacher() {
        return this.user && this.user.role === 'teacher';
    }

    isStudent() {
        return this.user && this.user.role === 'student';
    }

    getUser() {
        return this.user;
    }

    getToken() {
        return this.token;
    }
}

const auth = new AuthService();
