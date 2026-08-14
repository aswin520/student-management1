const storageKey = "student-management-system-records-premium";

// Sample data to start with
const sampleStudents = [
  {
    id: 1,
    name: "Aarav Sharma",
    studentId: "EMS-1001",
    course: "Computer Science",
    year: "Year 1",
    phone: "+91 9876543210",
    status: "Active",
    attendance: 96
  },
  {
    id: 2,
    name: "Mia Johnson",
    studentId: "EMS-1002",
    course: "Business Administration",
    year: "Year 2",
    phone: "+91 9123456789",
    status: "Active",
    attendance: 88
  },
  {
    id: 3,
    name: "Noah Wilson",
    studentId: "EMS-1003",
    course: "Information Technology",
    year: "Year 3",
    phone: "+91 9777711222",
    status: "On Leave",
    attendance: 76
  },
  {
    id: 4,
    name: "Sophia Martinez",
    studentId: "EMS-1004",
    course: "Healthcare Management",
    year: "Year 4",
    phone: "+91 9445566777",
    status: "Active",
    attendance: 94
  },
  {
    id: 5,
    name: "Liam Brown",
    studentId: "EMS-1005",
    course: "Engineering",
    year: "Year 1",
    phone: "+91 9334455667",
    status: "Inactive",
    attendance: 70
  }
];

let students = loadStudents();
let courseChartInstance = null;

function loadStudents() {
  const savedData = localStorage.getItem(storageKey);
  if (!savedData) {
    localStorage.setItem(storageKey, JSON.stringify(sampleStudents));
    return [...sampleStudents];
  }
  try {
    const parsedData = JSON.parse(savedData);
    return Array.isArray(parsedData) ? parsedData : [...sampleStudents];
  } catch (error) {
    return [...sampleStudents];
  }
}

function saveStudents() {
  localStorage.setItem(storageKey, JSON.stringify(students));
}

function init() {
  const modal = document.getElementById('studentModal');
  const openModalBtn = document.getElementById('openAddModal');
  const closeModalBtn = document.getElementById('closeModal');
  const cancelModalBtn = document.getElementById('cancelModal');
  const form = document.getElementById('studentForm');
  const searchInput = document.getElementById('searchInput');

  openModalBtn.addEventListener('click', () => {
    clearForm();
    document.getElementById('modalTitle').textContent = 'Add New Student';
    modal.showModal();
    // Simple entry animation for modal inner card
    gsap.fromTo('.modal-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.5)" });
  });

  const closeModalAnim = () => {
    gsap.to('.modal-card', { y: 20, opacity: 0, duration: 0.2, onComplete: () => {
      modal.close();
      gsap.set('.modal-card', { clearProps: 'all' });
    }});
  };

  closeModalBtn.addEventListener('click', closeModalAnim);
  cancelModalBtn.addEventListener('click', closeModalAnim);

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const student = {
      id: Number(document.getElementById('studentId').value) || Date.now(),
      name: document.getElementById('name').value.trim(),
      studentId: document.getElementById('studentIdInput').value.trim(),
      course: document.getElementById('course').value,
      year: document.getElementById('year').value,
      phone: document.getElementById('phone').value.trim(),
      status: document.getElementById('status').value,
      attendance: Number(document.getElementById('attendance').value)
    };

    if (!student.name || !student.studentId || !student.phone) return;

    const existingIndex = students.findIndex((item) => item.id === student.id);
    if (existingIndex >= 0) {
      students[existingIndex] = student;
      Swal.fire({
        toast: true, position: 'top-end', icon: 'success', title: 'Student updated successfully',
        showConfirmButton: false, timer: 2000, timerProgressBar: true
      });
    } else {
      students.push(student);
      Swal.fire({
        toast: true, position: 'top-end', icon: 'success', title: 'Student added successfully',
        showConfirmButton: false, timer: 2000, timerProgressBar: true
      });
    }

    saveStudents();
    renderDashboard();
    closeModalAnim();
  });

  searchInput.addEventListener('input', (e) => {
    renderDashboard(e.target.value.trim().toLowerCase());
  });

  renderDashboard();
  playInitialAnimations();
}

function playInitialAnimations() {
  // GSAP Timeline for premium page load effect
  const tl = gsap.timeline();
  
  tl.fromTo('.sidebar', { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" })
    .fromTo('.topbar', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, "-=0.4")
    .fromTo('.stat-card', 
      { y: 30, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "back.out(1.2)" }, 
      "-=0.2"
    )
    .fromTo('.content-panel', 
      { y: 20, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power2.out" }, 
      "-=0.2"
    );
}

function renderDashboard(filterText = '') {
  renderStats();
  renderStudents(filterText);
  renderCourseChart();
  renderActivityFeed();
}

function renderStats() {
  const total = students.length;
  const active = students.filter(s => s.status === 'Active').length;
  const avgAttendance = total === 0 ? 0 : Math.round(students.reduce((sum, s) => sum + Number(s.attendance), 0) / total);

  animateCounter('totalStudents', total);
  animateCounter('activeStudents', active);
  animateCounter('attendanceAverage', avgAttendance, '%');
}

function animateCounter(id, targetValue, suffix = '') {
  const el = document.getElementById(id);
  const startValue = parseInt(el.innerText) || 0;
  
  gsap.to({ val: startValue }, {
    val: targetValue,
    duration: 1,
    ease: "power2.out",
    onUpdate: function() {
      el.innerText = Math.round(this.targets()[0].val) + suffix;
    }
  });
}

function renderStudents(filterText = '') {
  const table = document.getElementById('studentTable');
  const emptyState = document.getElementById('emptyState');

  const filtered = students.filter(student => {
    if (!filterText) return true;
    return [student.name, student.studentId, student.course, student.status]
      .some(field => String(field).toLowerCase().includes(filterText));
  });

  table.innerHTML = filtered.map(student => `
    <tr>
      <td>
        <div class="student-info">
          <div class="student-avatar">${getInitials(student.name)}</div>
          <div>
            <span class="student-name">${escapeHtml(student.name)}</span>
            <span class="student-course">${escapeHtml(student.phone)}</span>
          </div>
        </div>
      </td>
      <td><strong>${escapeHtml(student.studentId)}</strong></td>
      <td>${escapeHtml(student.course)}</td>
      <td>${escapeHtml(student.year)}</td>
      <td>
        <span class="status-pill ${getStatusClass(student.status)}">${escapeHtml(student.status)}</span>
      </td>
      <td>
        <div class="attendance-wrap">
          <div class="attendance-bar">
            <div class="attendance-fill" style="width: 0%; background: ${getAttendanceColor(student.attendance)}" data-width="${student.attendance}%"></div>
          </div>
          <div class="attendance-val">${student.attendance}%</div>
        </div>
      </td>
      <td>
        <button class="action-btn edit" data-action="edit" data-id="${student.id}" title="Edit">
          <i class="ph ph-pencil-simple"></i>
        </button>
        <button class="action-btn delete" data-action="delete" data-id="${student.id}" title="Delete">
          <i class="ph ph-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');

  emptyState.classList.toggle('hidden', filtered.length > 0);
  
  // Animate attendance bars
  setTimeout(() => {
    document.querySelectorAll('.attendance-fill').forEach(bar => {
      bar.style.width = bar.getAttribute('data-width');
    });
  }, 100);

  // Attach event listeners
  table.querySelectorAll('[data-action="edit"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const record = students.find(s => s.id === Number(btn.dataset.id));
      if (record) openEditModal(record);
    });
  });

  table.querySelectorAll('[data-action="delete"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const recordId = Number(btn.dataset.id);
      const record = students.find(s => s.id === recordId);
      if (record) confirmDelete(record);
    });
  });
}

function getAttendanceColor(val) {
  if (val >= 90) return 'var(--success)';
  if (val >= 75) return 'var(--warning)';
  return 'var(--danger)';
}

function confirmDelete(record) {
  Swal.fire({
    title: 'Delete Student?',
    text: `Are you sure you want to remove ${record.name}? This cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: 'var(--danger)',
    cancelButtonColor: 'var(--text-light)',
    confirmButtonText: 'Yes, delete it',
    customClass: {
      popup: 'premium-popup'
    }
  }).then((result) => {
    if (result.isConfirmed) {
      students = students.filter(s => s.id !== record.id);
      saveStudents();
      renderDashboard();
      Swal.fire({
        title: 'Deleted!',
        text: 'Student has been removed.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    }
  });
}

function openEditModal(record) {
  const modal = document.getElementById('studentModal');
  document.getElementById('studentId').value = record.id;
  document.getElementById('name').value = record.name;
  document.getElementById('studentIdInput').value = record.studentId;
  document.getElementById('course').value = record.course;
  document.getElementById('year').value = record.year;
  document.getElementById('phone').value = record.phone;
  document.getElementById('status').value = record.status;
  document.getElementById('attendance').value = record.attendance;

  document.getElementById('modalTitle').textContent = 'Edit Student';
  modal.showModal();
  gsap.fromTo('.modal-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.5)" });
}

function renderCourseChart() {
  const ctx = document.getElementById('courseChart').getContext('2d');
  
  const courseMap = students.reduce((acc, student) => {
    acc[student.course] = (acc[student.course] || 0) + 1;
    return acc;
  }, {});

  const labels = Object.keys(courseMap);
  const data = Object.values(courseMap);

  if (courseChartInstance) {
    courseChartInstance.destroy();
  }

  courseChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: [
          '#4f46e5', '#10b981', '#f59e0b', '#0ea5e9', '#ec4899'
        ],
        borderWidth: 0,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '75%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            font: { family: "'Outfit', sans-serif", size: 12 },
            usePointStyle: true,
            boxWidth: 8
          }
        }
      },
      animation: {
        animateScale: true,
        animateRotate: true
      }
    }
  });
}

function renderActivityFeed() {
  const activityFeed = document.getElementById('activityFeed');

  const latestStudents = [...students].sort((a, b) => b.id - a.id).slice(0, 4);

  if (latestStudents.length === 0) {
    activityFeed.innerHTML = `<div class="empty-text">No recent activity.</div>`;
    return;
  }

  activityFeed.innerHTML = latestStudents.map(student => `
    <div class="activity-item">
      <div class="activity-icon"><i class="ph ph-user-plus"></i></div>
      <div class="activity-details">
        <h4>${escapeHtml(student.name)}</h4>
        <p>Enrolled in ${escapeHtml(student.course)} · ${escapeHtml(student.year)}</p>
      </div>
    </div>
  `).join('');
}

function getInitials(name) {
  return name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase();
}

function getStatusClass(status) {
  if (status === 'Active') return 'active';
  if (status === 'Inactive') return 'inactive';
  return 'on-leave';
}

function clearForm() {
  document.getElementById('studentForm').reset();
  document.getElementById('studentId').value = '';
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', init);
