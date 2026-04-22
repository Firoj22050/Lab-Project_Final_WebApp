// ============ Class Analytics Page ============

async function classAnalyticsPage() {
    try {
        const students = await api.getStudents();
        const classStats = await api.getClassStats();
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>📈 Class Analytics & Statistics</h2>
                </div>
                
                <div class="card-stats">
                    <div class="stat-box">
                        <div class="stat-label">Total Students</div>
                        <div class="stat-value">${students.data.length}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Class Average</div>
                        <div class="stat-value">${classStats.avgMarks || '0'}%</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Pass Rate</div>
                        <div class="stat-value" id="passRate">-</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Avg Attendance</div>
                        <div class="stat-value" id="avgAttendance">-</div>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-grid">
                <div class="card">
                    <h3>📊 Performance Distribution</h3>
                    <div class="chart-container">
                        <canvas id="performanceChart"></canvas>
                    </div>
                </div>
                
                <div class="card">
                    <h3>👥 Student Status</h3>
                    <div class="chart-container">
                        <canvas id="statusChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="card">
                <h3>⭐ Top Performers</h3>
                <div id="toppers" class="loading"><div class="spinner"></div></div>
            </div>
            
            <div class="card">
                <h3>⚠️ At-Risk Students</h3>
                <div id="atRisk" class="loading"><div class="spinner"></div></div>
            </div>
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

// Load analytics data after rendering
window.addEventListener('pageRendered', function(event) {
    if (event.detail.route === '/class-analytics') {
        console.log('pageRendered fired for class-analytics');
        setTimeout(() => {
            console.log('Calling loadAnalyticsData');
            loadAnalyticsData();
        }, 100);
    }
});

async function loadAnalyticsData() {
    console.log('loadAnalyticsData called');
    try {
        console.log('Fetching students...');
        const students = await api.getStudents();
        console.log('Students fetched:', students.data ? students.data.length : 'no data');
        
        if (!students.data || students.data.length === 0) {
            console.log('No students found');
            document.getElementById('passRate').textContent = '0%';
            document.getElementById('avgAttendance').textContent = '0%';
            document.getElementById('toppers').innerHTML = '<div class="alert alert-info">No students enrolled yet</div>';
            document.getElementById('atRisk').innerHTML = '<div class="alert alert-info">No students enrolled yet</div>';
            createPerformanceChart([0, 0, 0, 0]);
            createStatusChart([0, 0, 0, 0]);
            return;
        }
        
        console.log('Fetching toppersFailed...');
        const toppersFailed = await api.getToppersFailed();
        console.log('ToppersFailed:', toppersFailed);
        
        console.log('Fetching avgAttendance...');
        const avgAttendance = await api.getAverageAttendance();
        console.log('AvgAttendance:', avgAttendance);
        
        // Calculate pass rate (students with >= 40% or not in failed list)
        const totalStudentsWithMarks = toppersFailed.toppers.length + toppersFailed.failed.length;
        const passedStudents = toppersFailed.toppers.length + toppersFailed.failed.filter(f => parseFloat(f.percentage) >= 40).length;
        const passRate = totalStudentsWithMarks > 0 ? ((passedStudents / totalStudentsWithMarks) * 100).toFixed(1) : '0';
        
        // Update stats
        document.getElementById('passRate').textContent = passRate + '%';
        document.getElementById('avgAttendance').textContent = avgAttendance.avgAttendance + '%';
        
        // Display toppers
        const toppersDiv = document.getElementById('toppers');
        if (toppersFailed.toppers && toppersFailed.toppers.length > 0) {
            toppersDiv.innerHTML = toppersFailed.toppers.map(t => `
                <div style="padding: 10px; border-bottom: 1px solid #eee;">
                    <strong>${t.name}</strong> (${t.roll}) - <span style="color: var(--success); font-weight: bold;">${t.percentage}%</span>
                </div>
            `).join('');
        } else {
            toppersDiv.innerHTML = '<div class="alert alert-info">No performance data available yet</div>';
        }
        
        // Display at-risk students
        const atRiskDiv = document.getElementById('atRisk');
        if (toppersFailed.failed && toppersFailed.failed.length > 0) {
            atRiskDiv.innerHTML = toppersFailed.failed.map(a => `
                <div class="alert alert-warning">
                    <strong>${a.name}</strong> (${a.roll}) - ${a.percentage}%<br>
                    <small>Needs improvement</small>
                </div>
            `).join('');
        } else {
            atRiskDiv.innerHTML = '<div class="alert alert-success">No at-risk students detected</div>';
        }
        
        // Calculate chart data
        let performanceRanges = { '80-100': 0, '60-80': 0, '40-60': 0, '0-40': 0 };
        let statusCounts = { 'Excellent': 0, 'Good': 0, 'Average': 0, 'Poor': 0 };
        
        console.log('Calculating chart data for', students.data.length, 'students');
        
        for (let student of students.data) {
            try {
                const analytics = await api.getStudentAnalytics(student.id);
                const overallPercent = parseFloat(analytics.overall.percentage);
                
                console.log('Student', student.name, 'percentage:', overallPercent);
                
                // Performance ranges
                if (overallPercent >= 80) performanceRanges['80-100']++;
                else if (overallPercent >= 60) performanceRanges['60-80']++;
                else if (overallPercent >= 40) performanceRanges['40-60']++;
                else performanceRanges['0-40']++;
                
                // Status based on percentage
                if (overallPercent >= 85) statusCounts['Excellent']++;
                else if (overallPercent >= 70) statusCounts['Good']++;
                else if (overallPercent >= 50) statusCounts['Average']++;
                else statusCounts['Poor']++;
                
            } catch (e) {
                console.log('Analytics not available for student', student.id, e);
            }
        }
        
        console.log('Chart data:', performanceRanges, statusCounts);
        
        // Create charts with real data
        createPerformanceChart(Object.values(performanceRanges));
        createStatusChart(Object.values(statusCounts));
        
    } catch (error) {
        console.error('Error loading analytics:', error);
        // Fallback to empty data
        document.getElementById('passRate').textContent = '0%';
        document.getElementById('avgAttendance').textContent = '0%';
        document.getElementById('toppers').innerHTML = '<div class="alert alert-info">No data available</div>';
        document.getElementById('atRisk').innerHTML = '<div class="alert alert-info">No data available</div>';
        createPerformanceChart([0, 0, 0, 0]);
        createStatusChart([0, 0, 0, 0]);
    }
}

function createPerformanceChart(data) {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) {
        console.error('Performance chart canvas not found');
        return;
    }
    
    try {
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['80-100%', '60-80%', '40-60%', '0-40%'],
                datasets: [{
                    label: 'Number of Students',
                    data: data,
                    backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    } catch (error) {
        console.error('Error creating performance chart:', error);
    }
}

function createStatusChart(data) {
    const ctx = document.getElementById('statusChart');
    if (!ctx) {
        console.error('Status chart canvas not found');
        return;
    }
    
    try {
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
                plugins: { legend: { position: 'bottom' } }
            }
        });
    } catch (error) {
        console.error('Error creating status chart:', error);
    }
}
