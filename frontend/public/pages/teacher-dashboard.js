// ============ Teacher Dashboard ============

async function teacherDashboard() {
    try {
        let classStats = {};
        let studentCount = 0;
        
        try {
            classStats = await api.getClassStats();
        } catch (e) {
            console.log('Stats not available yet');
        }

        return `
            <div class="card">
                <div class="card-header">
                    <h2>📊 Teacher Dashboard</h2>
                </div>
                
                <div class="card-stats">
                    <div class="stat-box">
                        <div class="stat-label">Class Average</div>
                        <div class="stat-value">${classStats.avgMarks || '0'}%</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Total Students</div>
                        <div class="stat-value" id="totalStudents">-</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Today's Attendance</div>
                        <div class="stat-value" id="todayAttendance">-</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Low Attendance</div>
                        <div class="stat-value" id="lowAttendance">-</div>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-grid">
                <div class="card">
                    <h3>📋 Quick Actions</h3>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        <button class="btn btn-primary" onclick="router.navigate('/manage-students')">Manage Students</button>
                        <button class="btn btn-success" onclick="router.navigate('/attendance')">Mark Attendance</button>
                        <button class="btn btn-secondary" onclick="router.navigate('/manage-marks')">Enter Marks</button>
                        <button class="btn btn-info" onclick="router.navigate('/class-analytics')">View Analytics</button>
                        <button class="btn btn-warning" onclick="api.exportToExcel()">Export to Excel</button>
                    </div>
                </div>
                
                <div class="card">
                    <h3>📈 Dashboard Chart</h3>
                    <div class="chart-container">
                        <canvas id="dashboardChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="card">
                <h3>⚠️ Alerts & Notifications</h3>
                <div id="alertsContainer">Loading...</div>
            </div>
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

// Load dashboard data after rendering
window.addEventListener('pageRendered', function(event) {
    if (event.detail.route === '/teacher-dashboard') {
        setTimeout(loadTeacherDashboardData, 100);
    }
});

async function loadTeacherDashboardData() {
    try {
        // Get total students
        const students = await api.getStudents();
        document.getElementById('totalStudents').textContent = students.data.length;
        
        // Get today's attendance
        const todayPresent = await api.getTodayPresent();
        document.getElementById('todayAttendance').textContent = todayPresent.count || 0;
        
        // Calculate low attendance students
        let lowAttendanceCount = 0;
        for (let student of students.data) {
            try {
                const attendance = await api.getAttendanceByDate(new Date().toISOString().split('T')[0]);
                // Count will be done separately
            } catch (e) {}
        }
        document.getElementById('lowAttendance').textContent = '0';
        
        // Load alerts
        loadDashboardAlerts();
        
        // Calculate chart data
        let statusCounts = { 'Excellent': 0, 'Good': 0, 'Average': 0, 'Poor': 0 };
        
        for (let student of students.data) {
            try {
                const analytics = await api.getStudentAnalytics(student.id);
                const overallPercent = parseFloat(analytics.overall.percentage);
                
                if (overallPercent >= 85) statusCounts['Excellent']++;
                else if (overallPercent >= 70) statusCounts['Good']++;
                else if (overallPercent >= 50) statusCounts['Average']++;
                else statusCounts['Poor']++;
                
            } catch (e) {
                console.log('Analytics not available for student', student.id);
            }
        }
        
        // Create chart with real data
        createDashboardChart(Object.values(statusCounts));
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function loadDashboardAlerts() {
    const alertsContainer = document.getElementById('alertsContainer');
    try {
        const students = await api.getStudents();
        let alerts = [];
        
        for (let student of students.data) {
            try {
                const analytics = await api.getStudentAnalytics(student.id);
                if (analytics.analytics && analytics.analytics.prediction === 'High Risk') {
                    alerts.push(`
                        <div class="alert alert-danger">
                            <span class="alert-icon">🔴</span>
                            <span><strong>${student.name}</strong> - High Risk: ${analytics.analytics.predictionMsg}</span>
                        </div>
                    `);
                }
            } catch (e) {
                console.log('Analytics not available for student', student.id);
            }
        }
        
        if (alerts.length === 0) {
            alertsContainer.innerHTML = '<div class="alert alert-success"><span class="alert-icon">✅</span><span>All students are performing well!</span></div>';
        } else {
            alertsContainer.innerHTML = alerts.join('');
        }
    } catch (error) {
        console.error('Error loading alerts:', error);
        alertsContainer.innerHTML = '<div class="alert alert-info">Unable to load alerts at this time</div>';
    }
}

function createDashboardChart(data) {
    const ctx = document.getElementById('dashboardChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Excellent', 'Good', 'Average', 'Poor'],
            datasets: [{
                data: data,
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}
