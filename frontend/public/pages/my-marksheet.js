// ============ Student Marksheet Page ============

async function myMarksheetPage() {
    try {
        const analytics = await api.getMyAnalytics();
        
        let marksheetRows = '';
        if (analytics.marksheet && analytics.marksheet.length > 0) {
            marksheetRows = analytics.marksheet.map((subject, idx) => `
                <tr>
                    <td>${idx + 1}</td>
                    <td><strong>${subject.subject}</strong></td>
                    <td>${subject.obtained}/${subject.total}</td>
                    <td>${subject.percentage}%</td>
                    <td><strong>${subject.grade}</strong></td>
                    <td>${subject.gpa}</td>
                </tr>
            `).join('');
        } else {
            marksheetRows = '<tr><td colspan="6" class="text-center">No marks available yet</td></tr>';
        }
        
        const overallGrade = analytics.overall ? analytics.overall.grade : 'N/A';
        const overallGradeColor = overallGrade === 'A+' || overallGrade === 'A' ? '#10b981' : 
                                  overallGrade.includes('B') ? '#3b82f6' :
                                  overallGrade === 'C' ? '#f59e0b' : '#ef4444';
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>📊 My Marksheet</h2>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
                    <div style="background: ${overallGradeColor}; color: white; padding: 20px; border-radius: 10px; text-align: center;">
                        <div style="font-size: 14px; opacity: 0.9;">Overall Grade</div>
                        <div style="font-size: 40px; font-weight: bold; margin: 10px 0;">${overallGrade}</div>
                    </div>
                    <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                        <div style="font-size: 14px; opacity: 0.9;">Overall Percentage</div>
                        <div style="font-size: 40px; font-weight: bold; margin: 10px 0;">${analytics.overall ? analytics.overall.percentage : 0}%</div>
                    </div>
                    <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                        <div style="font-size: 14px; opacity: 0.9;">Total Marks</div>
                        <div style="font-size: 40px; font-weight: bold; margin: 10px 0;">${analytics.overall ? `${analytics.overall.obtainedMarks}/${analytics.overall.totalMarks}` : '0/0'}</div>
                    </div>
                    <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                        <div style="font-size: 14px; opacity: 0.9;">GPA</div>
                        <div style="font-size: 40px; font-weight: bold; margin: 10px 0;">${analytics.overall ? analytics.overall.gpa : 0}</div>
                    </div>
                </div>
                
                <h3>📋 Subject-wise Marks</h3>
                <div style="overflow-x: auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Subject</th>
                                <th>Marks</th>
                                <th>Percentage</th>
                                <th>Grade</th>
                                <th>GPA</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${marksheetRows}
                        </tbody>
                    </table>
                </div>
                
                <div style="margin-top: 20px;">
                    <button class="btn btn-primary" onclick="downloadMarksheetPDF()">📥 Download PDF</button>
                    <button class="btn btn-secondary" onclick="router.navigate('/student-dashboard')">Back to Dashboard</button>
                </div>
            </div>
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

// ============ Student Performance Page ============

async function myPerformancePage() {
    try {
        const analytics = await api.getMyAnalytics();
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>📈 Performance Analysis</h2>
                </div>
                
                <div class="card-stats">
                    <div class="stat-box">
                        <div class="stat-label">Strongest Subject</div>
                        <div class="stat-value">${analytics.analytics ? analytics.analytics.strongest || 'N/A' : 'N/A'}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Weakest Subject</div>
                        <div class="stat-value">${analytics.analytics ? analytics.analytics.weakest || 'N/A' : 'N/A'}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Prediction</div>
                        <div class="stat-value">${analytics.analytics ? analytics.analytics.prediction || 'Safe Zone' : 'Safe Zone'}</div>
                    </div>
                </div>
            </div>
            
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
                    <h3>📊 Subject Performance</h3>
                    <div class="chart-container">
                        <canvas id="subjectChart"></canvas>
                    </div>
                </div>
                
                <div class="card">
                    <h3>📈 Performance Trend</h3>
                    <div class="chart-container">
                        <canvas id="trendChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="card">
                <h3>💡 Detailed Analysis</h3>
                <div style="background: var(--light); padding: 20px; border-radius: 10px;">
                    <p><strong>Strongest Subject:</strong> ${analytics.analytics ? analytics.analytics.strongest : 'N/A'}</p>
                    <p style="margin-top: 10px;"><strong>Weakest Subject:</strong> ${analytics.analytics ? analytics.analytics.weakest : 'N/A'}</p>
                    <p style="margin-top: 10px;"><strong>Overall Performance:</strong> ${analytics.analytics ? analytics.analytics.predictionMsg : 'No data available'}</p>
                </div>
                
                <div style="margin-top: 20px;">
                    <button class="btn btn-secondary" onclick="router.navigate('/student-dashboard')">Back to Dashboard</button>
                </div>
            </div>
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

// Load charts after rendering
window.addEventListener('pageRendered', function(event) {
    if (event.detail.route === '/my-marksheet') {
        setTimeout(async () => {
            try {
                const analytics = await api.getMyAnalytics();
                createSubjectChart(analytics);
                createTrendChart(analytics);
            } catch (error) {
                console.error('Error loading charts for marksheet:', error);
            }
        }, 100);
    } else if (event.detail.route === '/my-performance') {
        setTimeout(async () => {
            try {
                console.log('Loading performance charts...');
                const analytics = await api.getMyAnalytics();
                console.log('Analytics loaded for performance:', analytics);
                createSubjectChart(analytics);
                createTrendChart(analytics);
            } catch (error) {
                console.error('Error loading performance charts:', error);
            }
        }, 100);
    }
});

function createSubjectChart(analytics) {
    const ctx = document.getElementById('subjectChart');
    if (!ctx) {
        console.log('subjectChart canvas not found');
        return;
    }
    if (!analytics.marksheet || analytics.marksheet.length === 0) {
        console.log('No marksheet data available');
        ctx.parentElement.innerHTML = '<div class="alert alert-info">No marks data available yet. Complete some exams to see your performance.</div>';
        return;
    }
    
    const subjects = analytics.marksheet.map(s => s.subject);
    const scores = analytics.marksheet.map(s => parseFloat(s.percentage));
    const classAverages = analytics.marksheet.map(() => 75); // Placeholder, could be from class stats
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjects,
            datasets: [{
                label: 'Your Score (%)',
                data: scores,
                backgroundColor: '#667eea',
                borderRadius: 5
            },
            {
                label: 'Class Average (%)',
                data: classAverages,
                backgroundColor: '#ccc',
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

function createTrendChart(analytics) {
    const ctx = document.getElementById('trendChart');
    if (!ctx) {
        console.log('trendChart canvas not found');
        return;
    }
    if (!analytics.marksheet || analytics.marksheet.length === 0) {
        console.log('No marksheet data for trend chart');
        return;
    }
    
    // For trend chart, we'll use the marksheet data as different assessments
    const labels = analytics.marksheet.map((_, idx) => `Assessment ${idx + 1}`);
    const scores = analytics.marksheet.map(s => parseFloat(s.percentage));
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Your Marks (%)',
                data: scores,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

function downloadMarksheetPDF() {
    api.exportMarksheetPDF();
}
