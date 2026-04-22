// ============ Student Dashboard ============

async function studentDashboard() {
    try {
        console.log('Loading student dashboard...');
        const profile = await api.getMyProfile();
        console.log('Profile loaded:', profile);
        const attendance = await api.getMyAttendanceStats();
        console.log('Attendance loaded:', attendance);
        const analytics = await api.getMyAnalytics();
        console.log('Analytics loaded:', analytics);
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>🎓 Welcome, ${profile.data && profile.data[0] ? profile.data[0].name : 'Student'}!</h2>
                </div>
                
                <div class="card-stats">
                    <div class="stat-box">
                        <div class="stat-label">Attendance</div>
                        <div class="stat-value">${attendance.percentage || 0}%</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Overall Grade</div>
                        <div class="stat-value">${analytics.overall ? analytics.overall.grade : 'N/A'}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Overall Marks</div>
                        <div class="stat-value">${analytics.overall ? analytics.overall.percentage : 0}%</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">GPA</div>
                        <div class="stat-value">${analytics.overall ? analytics.overall.gpa : 0}</div>
                    </div>
                </div>
            </div>
            
            ${attendance.warning ? `
                <div class="alert alert-warning">
                    <span class="alert-icon">⚠️</span>
                    <span>${attendance.warning}</span>
                </div>
            ` : ''}
            
            ${analytics.analytics && analytics.analytics.prediction === 'High Risk' ? `
                <div class="alert alert-danger">
                    <span class="alert-icon">🔴</span>
                    <span><strong>High Risk:</strong> ${analytics.analytics.predictionMsg}</span>
                </div>
            ` : analytics.analytics && analytics.analytics.prediction === 'Moderate Risk' ? `
                <div class="alert alert-warning">
                    <span class="alert-icon">🟡</span>
                    <span><strong>Moderate Risk:</strong> ${analytics.analytics.predictionMsg}</span>
                </div>
            ` : `
                <div class="alert alert-success">
                    <span class="alert-icon">✅</span>
                    <span>${analytics.analytics.predictionMsg}</span>
                </div>
            `}
            
            <div class="dashboard-grid">
                <div class="card">
                    <h3>🎯 Quick Actions</h3>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        <button class="btn btn-primary" onclick="router.navigate('/my-profile')">View Profile</button>
                        <button class="btn btn-success" onclick="router.navigate('/my-attendance')">Attendance Details</button>
                        <button class="btn btn-secondary" onclick="router.navigate('/my-marksheet')">View Marksheet</button>
                        <button class="btn btn-info" onclick="router.navigate('/my-performance')">Performance Analysis</button>
                        <button class="btn btn-warning" onclick="downloadMarksheetPDF()">📥 Download Marksheet</button>
                    </div>
                </div>
                
                <div class="card">
                    <h3>📊 Performance Chart</h3>
                    <div class="chart-container">
                        <canvas id="studentChart"></canvas>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

// Load chart after rendering
window.addEventListener('pageRendered', function(event) {
    if (event.detail.route === '/student-dashboard') {
        setTimeout(async () => {
            try {
                const analytics = await api.getMyAnalytics();
                createStudentChart(analytics);
            } catch (error) {
                console.error('Error loading student chart:', error);
            }
        }, 100);
    }
});

function createStudentChart(analytics) {
    const ctx = document.getElementById('studentChart');
    if (!ctx || !analytics.marksheet || analytics.marksheet.length === 0) {
        if (ctx) {
            ctx.parentElement.innerHTML = '<div class="alert alert-info">No marks data available yet. Complete some exams to see your performance chart.</div>';
        }
        return;
    }
    
    const labels = analytics.marksheet.map(s => s.subject);
    const data = analytics.marksheet.map(s => parseFloat(s.percentage));
    
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Your Scores (%)',
                data: data,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 2,
                pointBackgroundColor: '#667eea',
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
            scales: { r: { beginAtZero: true, max: 100 } }
        }
    });
}

function downloadMarksheetPDF() {
    api.exportMarksheetPDF();
}
