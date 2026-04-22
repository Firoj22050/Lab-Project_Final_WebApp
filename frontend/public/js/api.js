// ============ API Service ============
const API_BASE = '/api';

class ApiService {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    async request(method, endpoint, body = null) {
        try {
            const options = {
                method,
                headers: this.getHeaders()
            };

            if (body) {
                options.body = JSON.stringify(body);
            }

            const response = await fetch(`${API_BASE}${endpoint}`, options);
            const text = await response.text();
            let data;

            try {
                data = text ? JSON.parse(text) : {};
            } catch (parseError) {
                throw new Error(response.statusText || text || 'API Error');
            }

            if (!response.ok) {
                throw new Error(data.message || response.statusText || 'API Error');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth endpoints
    login(email, password) {
        return this.request('POST', '/auth/login', { email, password });
    }

    register(data) {
        return this.request('POST', '/auth/register', data);
    }

    // Student endpoints
    getStudents() {
        return this.request('GET', '/student');
    }

    addStudent(studentData) {
        return this.request('POST', '/student', studentData);
    }

    updateStudent(id, studentData) {
        return this.request('PUT', `/student/${id}`, studentData);
    }

    deleteStudent(id) {
        return this.request('DELETE', `/student/${id}`);
    }

    getMyProfile() {
        return this.request('GET', '/student/profile');
    }

    // Attendance endpoints
    markAttendance(date, attendanceList) {
        return this.request('POST', '/attendance/mark', { date, attendanceList });
    }

    getAttendanceByDate(date) {
        return this.request('GET', `/attendance/date/${date}`);
    }

    getMyAttendanceStats() {
        return this.request('GET', '/attendance/my-stats');
    }

    getTodayPresent() {
        return this.request('GET', '/attendance/today-present');
    }

    // Performance endpoints
    addMarks(studentId, subject, examCategory, fullMarks, obtainedMarks) {
        return this.request('POST', '/performance/marks', {
            student_id: studentId,
            subject_name: subject,
            exam_category: examCategory,
            full_marks: fullMarks,
            obtained_marks: obtainedMarks
        });
    }

    getMyAnalytics() {
        return this.request('GET', '/performance/my-analytics');
    }

    getClassStats() {
        return this.request('GET', '/performance/class-stats');
    }

    // New performance endpoints
    getAllMarks() {
        return this.request('GET', '/performance/all-marks');
    }

    getStudentMarks(studentId) {
        return this.request('GET', `/performance/student-marks/${studentId}`);
    }

    getStudentAnalytics(studentId) {
        return this.request('GET', `/student/analytics/${studentId}`);
    }

    // Analytics endpoints
    getToppersFailed() {
        return this.request('GET', '/student/analytics/toppers-failed');
    }

    getAverageAttendance() {
        return this.request('GET', '/student/analytics/avg-attendance');
    }

    // Export endpoints
    async exportToExcel() {
        try {
            const response = await fetch(`${API_BASE}/export/excel`, {
                method: 'GET',
                headers: this.getHeaders()
            });
            
            if (!response.ok) {
                throw new Error('Export failed');
            }
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'students_report.xlsx';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Export error:', error);
            throw error;
        }
    }

    async exportMarksheetPDF() {
        try {
            const response = await fetch(`${API_BASE}/export/pdf/marksheet`, {
                method: 'GET',
                headers: this.getHeaders()
            });
            
            if (!response.ok) {
                throw new Error('Export failed');
            }
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'marksheet.pdf';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Export error:', error);
            throw error;
        }
    }

    async exportAttendanceExcel() {
        try {
            const response = await fetch(`${API_BASE}/export/excel/attendance`, {
                method: 'GET',
                headers: this.getHeaders()
            });
            
            if (!response.ok) {
                throw new Error('Export failed');
            }
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'attendance_report.xlsx';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Export error:', error);
            throw error;
        }
    }
}

const api = new ApiService();
