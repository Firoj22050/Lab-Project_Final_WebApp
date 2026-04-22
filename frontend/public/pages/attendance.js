// ============ Attendance Page ============

async function attendancePage() {
    try {
        const students = await api.getStudents();
        const today = new Date().toISOString().split('T')[0];
        
        let studentRows = students.data.map(student => `
            <tr>
                <td>${student.roll_number}</td>
                <td>${student.name}</td>
                <td>
                    <select class="attendance-select" data-student-id="${student.id}">
                        <option value="">Select Status</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                    </select>
                </td>
            </tr>
        `).join('');
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>✅ Mark Attendance</h2>
                </div>
                
                <div class="form-group">
                    <label>Date *</label>
                    <input type="date" id="attendanceDate" value="${today}">
                </div>
                
                <div style="overflow-x: auto;">
                    <table>
                        <thead>
                            <tr>
                                <th>Roll No</th>
                                <th>Student Name</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${studentRows}
                        </tbody>
                    </table>
                </div>
                
                <div style="margin-top: 20px;">
                    <button class="btn btn-success" onclick="submitAttendance()">Submit Attendance</button>
                    <button class="btn btn-secondary" onclick="router.navigate('/teacher-dashboard')">Cancel</button>
                </div>
            </div>
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

async function submitAttendance() {
    const date = document.getElementById('attendanceDate').value;
    const selects = document.querySelectorAll('.attendance-select');
    const attendanceList = [];
    
    selects.forEach(select => {
        if (select.value) {
            attendanceList.push({
                student_id: parseInt(select.dataset.studentId),
                status: select.value
            });
        }
    });
    
    if (attendanceList.length === 0) {
        showWarning('Please mark attendance for at least one student');
        return;
    }
    
    try {
        await api.markAttendance(date, attendanceList);
        showSuccess('Attendance marked successfully!');
        setTimeout(() => router.navigate('/teacher-dashboard'), 1500);
    } catch (error) {
        showError(error.message);
    }
}
