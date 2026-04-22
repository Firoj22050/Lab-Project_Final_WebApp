// ============ Student Profile Page ============

async function myProfilePage() {
    try {
        console.log('Loading my profile...');
        const profile = await api.getMyProfile();
        console.log('Profile data:', profile);
        
        if (!profile.data || !profile.data[0]) {
            return `<div class="alert alert-danger">Failed to load profile data. Please refresh the page.</div>`;
        }
        
        const student = profile.data[0];
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>👤 My Profile</h2>
                </div>
                
                <div class="form-grid">
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" value="${student.name}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" value="${student.email}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Roll Number</label>
                        <input type="text" value="${student.roll_number}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Registration Number</label>
                        <input type="text" value="${student.registration_number}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Department</label>
                        <input type="text" value="${student.department}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Semester</label>
                        <input type="text" value="${student.semester}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="text" value="${student.phone || 'N/A'}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Address</label>
                        <textarea disabled>${student.address || 'N/A'}</textarea>
                    </div>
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

// ============ Student Attendance Page ============

async function myAttendancePage() {
    try {
        console.log('Loading my attendance...');
        const attendance = await api.getMyAttendanceStats();
        console.log('Attendance data:', attendance);
        
        if (!attendance || !attendance.history) {
            return `<div class="alert alert-info">No attendance records found yet.</div>`;
        }
        
        let historyRows = attendance.history.map((record, idx) => `
            <tr>
                <td>${idx + 1}</td>
                <td>${formatDate(record.date)}</td>
                <td>
                    <span class="badge ${record.status === 'present' ? 'badge-success' : 'badge-danger'}">
                        ${record.status.toUpperCase()}
                    </span>
                </td>
            </tr>
        `).join('');
        
        const attendanceColor = attendance.percentage >= 75 ? '#10b981' : '#ef4444';
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>✅ My Attendance</h2>
                </div>
                
                <div class="card-stats">
                    <div class="stat-box">
                        <div class="stat-label">Total Days</div>
                        <div class="stat-value">${attendance.totalDays}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Present Days</div>
                        <div class="stat-value">${attendance.presentDays}</div>
                    </div>
                    <div style="background: linear-gradient(135deg, ${attendanceColor}, ${attendanceColor}dd); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                        <div class="stat-label" style="color: rgba(255,255,255,0.9);">Attendance %</div>
                        <div class="stat-value">${attendance.percentage}%</div>
                    </div>
                </div>
                
                ${attendance.warning ? `
                    <div class="alert alert-warning">
                        <span class="alert-icon">⚠️</span>
                        <span>${attendance.warning}</span>
                    </div>
                ` : ''}
                
                <h3 style="margin-top: 30px;">📋 Attendance History</h3>
                <div style="overflow-x: auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${historyRows}
                        </tbody>
                    </table>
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

// Add badge styles
window.addEventListener('pageRendered', function(event) {
    if (event.detail.route === '/my-profile') {
        if (!document.querySelector('style[data-badges]')) {
            const style = document.createElement('style');
            style.setAttribute('data-badges', 'true');
            style.textContent = `
                .badge {
                    display: inline-block;
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    font-weight: 600;
                }
                .badge-success { background: #ecfdf5; color: #059669; }
                .badge-danger { background: #fee; color: #dc2626; }
            `;
            document.head.appendChild(style);
        }
    }
});
