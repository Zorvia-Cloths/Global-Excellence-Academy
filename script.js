// ===================== SITE-WIDE EDITABLE CONTENT =====================
// Generic content loader: fetches every row from site_content and applies
// it to any element on the page that has a matching data-content-key.
// This lets the admin panel edit text/images across the whole site
// without ever touching HTML/CSS code.
async function applySiteContent() {
    try {
        const { data, error } = await supabaseClient
            .from('site_content')
            .select('key, value');

        if (error) throw error;
        if (!data) return;

        data.forEach(row => {
            if (row.value === null || row.value === undefined) return;
            document.querySelectorAll(`[data-content-key="${row.key}"]`).forEach(el => {
                if (el.tagName === 'IMG') {
                    el.src = row.value;
                } else {
                    el.innerText = row.value;
                }
            });
        });
    } catch (err) {
        console.error('Supabase Error (site_content):', err);
        // Page keeps showing its original hardcoded text/images, so nothing breaks.
    }
}

// ===================== TEACHERS PAGE =====================
async function loadTeachers() {
    const grid = document.getElementById('teachers-grid');
    const principalCard = document.getElementById('principal-card');
    if (!grid) return; // not on teachers.html

    try {
        const { data, error } = await supabaseClient
            .from('teachers')
            .select('*')
            .order('display_order', { ascending: true });

        if (error) throw error;
        if (!data || data.length === 0) return; // keep existing static content

        const principal = data.find(t => t.is_principal);
        const others = data.filter(t => !t.is_principal);

        if (principal && principalCard) {
            const quals = (principal.qualifications || '')
                .split(',').map(q => q.trim()).filter(Boolean)
                .map(q => `<span>${q}</span>`).join('');
            principalCard.innerHTML = `
                <div class="principal-photo"><img src="${principal.image_url || ''}" alt="${principal.name}"></div>
                <div class="principal-info">
                    <span class="tag">${principal.subject || 'Principal'}</span>
                    <h4>${principal.name}</h4>
                    <div class="role">${principal.experience || ''}</div>
                    <p class="bio">${principal.description || ''}</p>
                    <div class="quals">${quals}</div>
                </div>`;
        }

        if (others.length > 0) {
            grid.innerHTML = others.map(t => `
                <div class="teacher-card">
                    <img src="${t.image_url || ''}" alt="${t.name}">
                    <h5>${t.name}</h5>
                    <div class="subject">${t.subject || ''}</div>
                    <p class="desc">${t.description || ''}</p>
                    <span class="exp">${t.experience || ''}</span>
                </div>
            `).join('');
        }
    } catch (err) {
        console.error('Supabase Error (teachers):', err);
        // Keep the existing static team cards if Supabase is unreachable.
    }
}

document.addEventListener('DOMContentLoaded', () => {
    applySiteContent();
    loadTeachers();
});

// (Supabase client comes from supabase-config.js, loaded before this file)

// Open Modal
function openModal(courseName) {
    document.getElementById('enquiryModal').style.display = 'flex';
    if(courseName) {
        document.getElementById('modalTitle').innerText = 'Enquire: ' + courseName;
        document.getElementById('modal_course_type').value = courseName;
    }
}

// Close Modal
function closeModal() {
    document.getElementById('enquiryModal').style.display = 'none';
}

// Tab Switcher for fees.html
function switchFeeTab(tabName) {
    const schoolTab = document.getElementById('fee-tab-school');
    const computerTab = document.getElementById('fee-tab-computer');
    const schoolBtn = document.getElementById('fee-tab-school-btn');
    const computerBtn = document.getElementById('fee-tab-computer-btn');

    if (!schoolTab || !computerTab) return;

    if (tabName === 'school') {
        schoolTab.style.display = 'block';
        computerTab.style.display = 'none';
        schoolBtn.classList.add('active');
        computerBtn.classList.remove('active');
    } else {
        computerTab.style.display = 'block';
        schoolTab.style.display = 'none';
        computerBtn.classList.add('active');
        schoolBtn.classList.remove('active');
    }
}

// Format a number as PKR currency for the fee table
function formatFee(amount) {
    if (amount === null || amount === undefined || amount === '') return '-';
    const num = Number(amount);
    if (isNaN(num)) return '-';
    return 'Rs. ' + num.toLocaleString('en-PK');
}

// Load Fee Structure from Supabase (fees.html only)
async function loadFeeStructure() {
    const schoolBody = document.getElementById('fee-body-school');
    const computerBody = document.getElementById('fee-body-computer');
    if (!schoolBody || !computerBody) return; // not on fees page

    try {
        const { data, error } = await supabaseClient
            .from('fee_structure')
            .select('*')
            .order('display_order', { ascending: true });

        if (error) throw error;

        const schoolRows = (data || []).filter(row => row.category === 'school');
        const computerRows = (data || []).filter(row => row.category === 'computer');

        renderFeeRows(schoolBody, schoolRows);
        renderFeeRows(computerBody, computerRows);

    } catch (err) {
        console.error('Supabase Error (fee_structure):', err);
        const errorHtml = '<tr><td colspan="5" class="fee-empty">Could not load fee structure. Please check Supabase credentials or try again later.</td></tr>';
        schoolBody.innerHTML = errorHtml;
        computerBody.innerHTML = errorHtml;
    }
}

function renderFeeRows(tbodyEl, rows) {
    if (!rows || rows.length === 0) {
        tbodyEl.innerHTML = '<tr><td colspan="5" class="fee-empty">No fee details available right now. Please contact us for the latest fees.</td></tr>';
        return;
    }

    tbodyEl.innerHTML = rows.map(row => `
        <tr>
            <td class="fee-course-name">${row.course_name}</td>
            <td>${row.duration || '-'}</td>
            <td class="fee-amount">${formatFee(row.admission_fee)}</td>
            <td class="fee-amount">${formatFee(row.monthly_fee)}</td>
            <td><button class="btn btn-light-btn" onclick="openModal('${(row.course_name || '').replace(/'/g, "\\'")}')">Enquire Now</button></td>
        </tr>
    `).join('');
}

document.addEventListener('DOMContentLoaded', loadFeeStructure);

// Load Courses from Supabase and render course cards (courses.html)
async function loadCourses() {
    const schoolGrid = document.getElementById('school-courses-grid');
    const computerGrid = document.getElementById('computer-courses-grid');
    if (!schoolGrid || !computerGrid) return; // not on courses.html

    try {
        const { data, error } = await supabaseClient
            .from('fee_structure')
            .select('*')
            .order('display_order', { ascending: true });

        if (error) throw error;
        if (!data || data.length === 0) return; // keep existing static cards

        const schoolRows = data.filter(row => row.category === 'school');
        const computerRows = data.filter(row => row.category === 'computer');

        if (schoolRows.length > 0) renderCourseCards(schoolGrid, schoolRows);
        if (computerRows.length > 0) renderCourseCards(computerGrid, computerRows);

    } catch (err) {
        console.error('Supabase Error (courses):', err);
        // Keep the existing static course cards if Supabase is unreachable.
    }
}

function renderCourseCards(gridEl, rows) {
    gridEl.innerHTML = rows.map(row => `
        <div class="course-card">
            <div class="course-rating"><i class="fa-solid fa-star"></i> ${row.rating ?? 4.5}</div>
            ${row.image_url ? `<img src="${row.image_url}" alt="${row.course_name}" style="width:100%;height:120px;object-fit:cover;border-radius:10px;margin-bottom:12px;">` : ''}
            <h3>${row.course_name}</h3>
            <p style="font-size:12px; color:var(--text-muted);">${row.description || ''}</p>
            <div class="course-meta"><span><i class="fa-regular fa-clock"></i> ${row.duration || '-'}</span></div>
            <button class="btn btn-light-btn" onclick="openModal('${(row.course_name || '').replace(/'/g, "\\'")}')">Enquire Now <i class="fa-solid fa-chevron-right"></i></button>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', loadCourses);

// Tab Switcher for courses.html
function switchTab(tabName) {
    const schoolTab = document.getElementById('tab-school');
    const computerTab = document.getElementById('tab-computer');
    const schoolBtn = document.getElementById('tab-school-btn');
    const computerBtn = document.getElementById('tab-computer-btn');

    if(!schoolTab || !computerTab) return;

    if (tabName === 'school') {
        schoolTab.classList.add('active');
        computerTab.classList.remove('active');
        schoolBtn.classList.add('active');
        computerBtn.classList.remove('active');
    } else {
        computerTab.classList.add('active');
        schoolTab.classList.remove('active');
        computerBtn.classList.add('active');
        schoolBtn.classList.remove('active');
    }
}

// Handle Form Submissions (Both Contact Form & Modal Popup)
async function handleFormSubmit(event, formType) {
    event.preventDefault();
    
    let fullName, phone, email, course, message, statusElement;

    if (formType === 'contact') {
        fullName = document.getElementById('contact_name').value;
        phone = document.getElementById('contact_phone').value;
        email = document.getElementById('contact_email').value;
        course = document.getElementById('contact_course').value;
        message = document.getElementById('contact_message').value;
        statusElement = document.getElementById('contactStatus');
    } else {
        fullName = document.getElementById('modal_name').value;
        phone = document.getElementById('modal_phone').value;
        email = document.getElementById('modal_email').value;
        course = document.getElementById('modal_course_type').value || 'General Enquiry';
        message = document.getElementById('modal_message').value;
        statusElement = document.getElementById('modalStatus');
    }

    statusElement.style.color = '#3b82f6';
    statusElement.innerText = 'Submitting...';

    try {
        const { data, error } = await supabaseClient
            .from('enquiries')
            .insert([
                {
                    full_name: fullName,
                    phone_number: phone,
                    email: email,
                    interested_course: course,
                    message: message,
                    page_source: window.location.pathname
                }
            ]);

        if (error) throw error;

        statusElement.style.color = '#10b981';
        statusElement.innerText = 'Thank you! Your request has been submitted successfully.';
        
        // Reset forms
        event.target.reset();
        
        if (formType === 'modal') {
            setTimeout(closeModal, 2500);
        }
    } catch (err) {
        console.error('Supabase Error:', err);
        statusElement.style.color = '#ef4444';
        statusElement.innerText = 'Error submitting form. Please check Supabase credentials.';
    }
}