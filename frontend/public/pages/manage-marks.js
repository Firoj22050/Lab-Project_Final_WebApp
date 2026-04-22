// ============ Manage Marks Page ============

async function manageMarksPage() {
    try {
        const students = await api.getStudents();
        
        const studentOptions = students.data.map(s => 
            `<option value="${s.id}">${s.name} (${s.roll_number})</option>`
        ).join('');
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>📝 Enter Student Marks</h2>
                </div>
                
                <form id="marksForm">
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Select Student *</label>
                            <select id="marksStudent" required>
                                <option value="">Select Student</option>
                                ${studentOptions}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Subject Name *</label>
                            <input type="text" id="marksSubject" placeholder="e.g., Mathematics" required>
                        </div>
                        <div class="form-group">
                            <label>Exam Category *</label>
                            <select id="marksCategory" required>
                                <option value="">Select Category</option>
                                <option value="Quiz">Quiz</option>
                                <option value="Assignment">Assignment</option>
                                <option value="Midterm">Midterm</option>
                                <option value="Final">Final Exam</option>
                                <option value="Practical">Practical</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Full Marks *</label>
                            <input type="number" id="marksTotal" placeholder="e.g., 100" step="0.01" required>
                        </div>
                        <div class="form-group">
                            <label>Obtained Marks *</label>
                            <input type="number" id="marksObtained" placeholder="e.g., 85" step="0.01" required>
                        </div>
                    </div>
                    
                    <div style="margin-top: 20px;">
                        <button type="submit" class="btn btn-success">Add Marks</button>
                        <button type="button" class="btn btn-secondary" onclick="router.navigate('/teacher-dashboard')">Back</button>
                    </div>
                </form>
                
                <div class="mt-20">
                    <h3>📋 Marks Summary</h3>
                    <div id="marksSummary" class="loading">
                        <div class="spinner"></div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

// Initialize form after rendering
window.addEventListener('pageRendered', function(event) {
    if (event.detail.route === '/manage-marks') {
        const form = document.getElementById('marksForm');
        if (form) {
            form.addEventListener('submit', submitMarks);
        }
        loadMarksSummary();
    }
});

async function submitMarks(e) {
    e.preventDefault();
    
    const studentId = document.getElementById('marksStudent').value;
    const subject = document.getElementById('marksSubject').value;
    const category = document.getElementById('marksCategory').value;
    const fullMarks = parseFloat(document.getElementById('marksTotal').value);
    const obtainedMarks = parseFloat(document.getElementById('marksObtained').value);
    
    if (!studentId || !subject || !category || !fullMarks || obtainedMarks === undefined) {
        showError('Please fill all required fields');
        return;
    }
    
    if (obtainedMarks > fullMarks) {
        showError('Obtained marks cannot be more than full marks');
        return;
    }
    
    try {
        await api.addMarks(studentId, subject, category, fullMarks, obtainedMarks);
        showSuccess('Marks added successfully!');
        
        // Reset form
        document.getElementById('marksForm').reset();
        loadMarksSummary();
    } catch (error) {
        showError(error.message);
    }
}

async function loadMarksSummary() {
    const container = document.getElementById('marksSummary');
    if (!container) {
        console.log('marksSummary container not found');
        return;
    }
    
    console.log('Loading marks summary...');
    
    try {
        const marks = await api.getAllMarks();
        console.log('Marks data received:', marks);
        console.log('First mark object:', marks.data ? marks.data[0] : 'No data');
        
        let html = '<div style="overflow-x: auto;"><table><thead><tr><th>Student</th><th>Subject</th><th>Category</th><th>Total</th><th>Obtained</th><th>Percentage</th></tr></thead><tbody>';
        
        if (marks.data && marks.data.length > 0) {
            marks.data.forEach(mark => {
                const percentage = ((mark.obtained_marks / mark.full_marks) * 100).toFixed(2);
                html += `
                    <tr>
                        <td>${mark.student_name} (${mark.roll_number})</td>
                        <td>${mark.subject_name}</td>
                        <td>${mark.exam_category}</td>
                        <td>${mark.full_marks}</td>
                        <td>${mark.obtained_marks}</td>
                        <td>${percentage}%</td>
                    </tr>
                `;
            });
        } else {
            html += '<tr><td colspan="6" class="text-center">No marks entered yet</td></tr>';
        }
        
        html += '</tbody></table></div>';
        
        container.innerHTML = html;
        console.log('Marks summary loaded successfully');
    } catch (error) {
        console.error('Error loading marks summary:', error);
        container.innerHTML = `<div class="alert alert-info">Unable to load marks summary: ${error.message}</div>`;
    }
}
