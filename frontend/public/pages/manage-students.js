// ============ Manage Students Page ============

async function manageStudentsPage() {
    try {
        console.log('Loading manage students page...');
        const students = await api.getStudents();
        console.log('Students loaded:', students);
        
        let studentRows = students.data.map(student => `
            <tr>
                <td>${student.roll_number}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.department}</td>
                <td>${student.semester}</td>
                <td>${student.phone || '-'}</td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn action-btn-edit" onclick="openEditStudentModal(${student.id}, '${student.name}')">Edit</button>
                        <button class="action-btn action-btn-delete" onclick="deleteStudent(${student.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2>👥 Manage Students</h2>
                </div>
                
                <button class="btn btn-primary" onclick="openAddStudentModal()">+ Add New Student</button>
                
                <table>
                    <thead>
                        <tr>
                            <th>Roll No</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Semester</th>
                            <th>Phone</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${studentRows}
                    </tbody>
                </table>
            </div>
            
            ${createModal('addStudentModal', 'Add New Student', `
                <div class="form-grid">
                    <div class="form-group">
                        <label>Name *</label>
                        <input type="text" id="studentName" placeholder="Full name" required>
                    </div>
                    <div class="form-group">
                        <label>Email *</label>
                        <input type="email" id="studentEmail" placeholder="student@school.com" required>
                    </div>
                    <div class="form-group">
                        <label>Roll Number *</label>
                        <input type="text" id="studentRoll" placeholder="e.g., 001" required>
                    </div>
                    <div class="form-group">
                        <label>Registration Number *</label>
                        <input type="text" id="studentReg" placeholder="e.g., REG-2024-001" required>
                    </div>
                    <div class="form-group">
                        <label>Department *</label>
                        <select id="studentDept" required>
                            <option value="">Select Department</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Information Technology">Information Technology</option>
                            <option value="Engineering">Engineering</option>
                            <option value="Business">Business</option>
                            <option value="Science">Science</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Semester *</label>
                        <input type="text" id="studentSem" placeholder="e.g., 4th Semester" required>
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="text" id="studentPhone" placeholder="Phone number">
                    </div>
                    <div class="form-group form-full">
                        <label>Address</label>
                        <textarea id="studentAddress" placeholder="Address" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Guardian Name</label>
                        <input type="text" id="studentGuardian" placeholder="Guardian name">
                    </div>
                </div>
            `, `
                <button class="btn btn-secondary" onclick="closeModal('addStudentModal')">Cancel</button>
                <button class="btn btn-primary" onclick="addStudent()">Add Student</button>
            `)}
            
            ${createModal('editStudentModal', 'Edit Student', `
                <div class="form-grid">
                    <div class="form-group">
                        <label>Name *</label>
                        <input type="text" id="editStudentName" placeholder="Full name" required>
                    </div>
                    <div class="form-group">
                        <label>Email *</label>
                        <input type="email" id="editStudentEmail" placeholder="student@school.com" required>
                    </div>
                    <div class="form-group">
                        <label>Roll Number *</label>
                        <input type="text" id="editStudentRoll" placeholder="e.g., 001" required>
                    </div>
                    <div class="form-group">
                        <label>Registration Number *</label>
                        <input type="text" id="editStudentReg" placeholder="e.g., REG-2024-001" required>
                    </div>
                    <div class="form-group">
                        <label>Department *</label>
                        <select id="editStudentDept" required>
                            <option value="">Select Department</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Information Technology">Information Technology</option>
                            <option value="Engineering">Engineering</option>
                            <option value="Business">Business</option>
                            <option value="Science">Science</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Semester *</label>
                        <input type="text" id="editStudentSem" placeholder="e.g., 4th Semester" required>
                    </div>
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="text" id="editStudentPhone" placeholder="Phone number">
                    </div>
                    <div class="form-group form-full">
                        <label>Address</label>
                        <textarea id="editStudentAddress" placeholder="Address" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label>Guardian Name</label>
                        <input type="text" id="editStudentGuardian" placeholder="Guardian name">
                    </div>
                </div>
            `, `
                <button class="btn btn-secondary" onclick="closeModal('editStudentModal')">Cancel</button>
                <button class="btn btn-primary" onclick="updateStudent()">Update Student</button>
            `)}
        `;
    } catch (error) {
        return `<div class="alert alert-danger">${error.message}</div>`;
    }
}

async function openAddStudentModal() {
    const modal = document.getElementById('addStudentModal');
    if (modal) openModal('addStudentModal');
}

function openEditStudentModal(studentId, studentName) {
    // Store the student ID for update
    window.currentEditStudentId = studentId;
    
    // Fetch student data (assuming we can get it from the students list or add an endpoint)
    // For now, we'll get all students and find the one
    api.getStudents().then(students => {
        const student = students.data.find(s => s.id == studentId);
        if (student) {
            document.getElementById('editStudentName').value = student.name || '';
            document.getElementById('editStudentEmail').value = student.email || '';
            document.getElementById('editStudentRoll').value = student.roll_number || '';
            document.getElementById('editStudentReg').value = student.registration_number || '';
            document.getElementById('editStudentDept').value = student.department || '';
            document.getElementById('editStudentSem').value = student.semester || '';
            document.getElementById('editStudentPhone').value = student.phone || '';
            document.getElementById('editStudentAddress').value = student.address || '';
            document.getElementById('editStudentGuardian').value = student.guardian_name || '';
            
            openModal('editStudentModal');
        } else {
            showError('Student not found');
        }
    }).catch(error => {
        showError('Failed to load student data: ' + error.message);
    });
}

async function addStudent() {
    const name = document.getElementById('studentName').value;
    const email = document.getElementById('studentEmail').value;
    const rollNumber = document.getElementById('studentRoll').value;
    const regNumber = document.getElementById('studentReg').value;
    const dept = document.getElementById('studentDept').value;
    const sem = document.getElementById('studentSem').value;
    const phone = document.getElementById('studentPhone').value;
    const address = document.getElementById('studentAddress').value;
    const guardian = document.getElementById('studentGuardian').value;
    
    if (!name || !email || !rollNumber || !regNumber || !dept || !sem) {
        showError('Please fill all required fields');
        return;
    }
    
    try {
        await api.addStudent({
            name, email, roll_number: rollNumber, registration_number: regNumber,
            department: dept, semester: sem, phone, address, guardian_name: guardian
        });
        
        closeModal('addStudentModal');
        showSuccess('Student added successfully!');
        router.navigate('/manage-students');
    } catch (error) {
        showError(error.message);
    }
}

async function updateStudent() {
    const studentId = window.currentEditStudentId;
    if (!studentId) {
        showError('No student selected for update');
        return;
    }
    
    const name = document.getElementById('editStudentName').value;
    const email = document.getElementById('editStudentEmail').value;
    const rollNumber = document.getElementById('editStudentRoll').value;
    const regNumber = document.getElementById('editStudentReg').value;
    const dept = document.getElementById('editStudentDept').value;
    const sem = document.getElementById('editStudentSem').value;
    const phone = document.getElementById('editStudentPhone').value;
    const address = document.getElementById('editStudentAddress').value;
    const guardian = document.getElementById('editStudentGuardian').value;
    
    if (!name || !email || !rollNumber || !regNumber || !dept || !sem) {
        showError('Please fill all required fields');
        return;
    }
    
    try {
        await api.updateStudent(studentId, {
            name, email, roll_number: rollNumber, registration_number: regNumber,
            department: dept, semester: sem, phone, address, guardian_name: guardian
        });
        
        closeModal('editStudentModal');
        showSuccess('Student updated successfully!');
        router.navigate('/manage-students');
    } catch (error) {
        showError(error.message);
    }
}

async function deleteStudent(studentId) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    try {
        await api.deleteStudent(studentId);
        showSuccess('Student deleted successfully!');
        router.navigate('/manage-students');
    } catch (error) {
        showError(error.message);
    }
}

// Load modals after rendering
window.addEventListener('pageRendered', function(event) {
    if (event.detail.route === '/manage-students') {
        setTimeout(() => {
            const addModal = document.getElementById('addStudentModal');
            if (addModal && addModal.onclick === null) {
                addModal.onclick = function(event) {
                    if (event.target === this) closeModal('addStudentModal');
                };
            }
            
            const editModal = document.getElementById('editStudentModal');
            if (editModal && editModal.onclick === null) {
                editModal.onclick = function(event) {
                    if (event.target === this) closeModal('editStudentModal');
                };
            }
        }, 100);
    }
});
