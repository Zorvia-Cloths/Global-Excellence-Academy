// =========================================================
// ADMIN PANEL LOGIC
// Requires supabase-config.js to be loaded first (defines supabaseClient)
// =========================================================

const STORAGE_BUCKET = 'site-images'; // create this bucket in Supabase Storage (public)

// ---------- Friendly field definitions for Site Content editor ----------
const CONTENT_FIELDS = [
    { group: 'Global / Footer', key: 'logo_url', label: 'Website Logo', type: 'image' },
    { group: 'Global / Footer', key: 'footer_description', label: 'Footer Description', type: 'textarea' },

    { group: 'Homepage', key: 'home_hero_badge', label: 'Hero Badge Text', type: 'text' },
    { group: 'Homepage', key: 'home_hero_title', label: 'Hero Title', type: 'text' },
    { group: 'Homepage', key: 'home_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
    { group: 'Homepage', key: 'stat1_number', label: 'Stat 1 Number', type: 'text' },
    { group: 'Homepage', key: 'stat1_label', label: 'Stat 1 Label', type: 'text' },
    { group: 'Homepage', key: 'stat2_number', label: 'Stat 2 Number', type: 'text' },
    { group: 'Homepage', key: 'stat2_label', label: 'Stat 2 Label', type: 'text' },
    { group: 'Homepage', key: 'stat3_number', label: 'Stat 3 Number', type: 'text' },
    { group: 'Homepage', key: 'stat3_label', label: 'Stat 3 Label', type: 'text' },
    { group: 'Homepage', key: 'stat4_number', label: 'Stat 4 Number', type: 'text' },
    { group: 'Homepage', key: 'stat4_label', label: 'Stat 4 Label', type: 'text' },

    { group: 'About Page', key: 'about_hero_title', label: 'Page Title', type: 'text' },
    { group: 'About Page', key: 'about_hero_subtitle', label: 'Page Subtitle', type: 'textarea' },
    { group: 'About Page', key: 'about_story_title', label: 'Our Story Title', type: 'text' },
    { group: 'About Page', key: 'about_story_text', label: 'Our Story Text', type: 'textarea' },
    { group: 'About Page', key: 'about_stat1_number', label: 'Stat: Years of Excellence', type: 'text' },
    { group: 'About Page', key: 'about_stat2_number', label: 'Stat: Expert Teachers', type: 'text' },
    { group: 'About Page', key: 'about_stat3_number', label: 'Stat: Students Trained', type: 'text' },
    { group: 'About Page', key: 'about_stat4_number', label: 'Stat: Industry Partners', type: 'text' },
    { group: 'About Page', key: 'about_mission_text', label: 'Mission Statement', type: 'textarea' },
    { group: 'About Page', key: 'about_vision_text', label: 'Vision Statement', type: 'textarea' },

    { group: 'Contact Page', key: 'contact_address', label: 'Address', type: 'textarea' },
    { group: 'Contact Page', key: 'contact_phone', label: 'Phone Number', type: 'text' },
    { group: 'Contact Page', key: 'contact_email', label: 'Email Address', type: 'text' },
    { group: 'Contact Page', key: 'contact_hours', label: 'Working Hours', type: 'text' },
];

// ---------------- AUTH ----------------

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        showDashboard();
    } else {
        showLogin();
    }
});

async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login_email').value.trim();
    const password = document.getElementById('login_password').value;
    const errorEl = document.getElementById('loginError');
    errorEl.innerText = '';

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        showDashboard();
    } catch (err) {
        console.error('Login error:', err);
        errorEl.innerText = 'Invalid email or password.';
    }
}

async function adminLogout() {
    await supabaseClient.auth.signOut();
    showLogin();
}

function showLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminShell').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminShell').style.display = 'flex';
    loadSiteContent();
    loadFees();
    loadTeachersAdmin();
    loadEnquiries();
}

function switchAdminPanel(panelId) {
    document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(panelId).classList.add('active');
    document.querySelector(`.admin-nav-btn[data-panel="${panelId}"]`).classList.add('active');
}

// ---------------- IMAGE UPLOAD HELPER ----------------

async function uploadImage(file, folder) {
    const path = `${folder}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const { error: uploadError } = await supabaseClient.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { upsert: true });
    if (uploadError) throw uploadError;

    const { data } = supabaseClient.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return data.publicUrl;
}

// ================= SITE CONTENT =================

async function loadSiteContent() {
    const container = document.getElementById('siteContentContainer');
    try {
        const { data, error } = await supabaseClient.from('site_content').select('key, value');
        if (error) throw error;

        const valueMap = {};
        (data || []).forEach(row => { valueMap[row.key] = row.value; });

        const groups = {};
        CONTENT_FIELDS.forEach(f => {
            if (!groups[f.group]) groups[f.group] = [];
            groups[f.group].push(f);
        });

        container.innerHTML = Object.keys(groups).map(groupName => `
            <div class="admin-card">
                <h4>${groupName}</h4>
                ${groups[groupName].map(f => renderContentField(f, valueMap[f.key] || '')).join('')}
            </div>
        `).join('');

    } catch (err) {
        console.error('Site content load error:', err);
        container.innerHTML = '<div class="admin-status err">Could not load site content. Check Supabase credentials.</div>';
    }
}

function renderContentField(field, value) {
    if (field.type === 'image') {
        return `
            <div class="admin-field">
                <label>${field.label}</label>
                <img class="admin-img-preview" id="preview_${field.key}" src="${value}" onerror="this.style.opacity=0.3">
                <input type="file" accept="image/*" onchange="handleContentImageChange(event, '${field.key}')">
                <div class="admin-status" id="status_${field.key}"></div>
            </div>`;
    }
    const inputEl = field.type === 'textarea'
        ? `<textarea id="content_${field.key}">${escapeHtml(value)}</textarea>`
        : `<input type="text" id="content_${field.key}" value="${escapeAttr(value)}">`;
    return `
        <div class="admin-field">
            <label>${field.label}</label>
            ${inputEl}
            <button class="admin-save-btn" style="margin-top:6px;" onclick="saveContentField('${field.key}')">Save</button>
            <div class="admin-status" id="status_${field.key}"></div>
        </div>`;
}

async function saveContentField(key) {
    const el = document.getElementById(`content_${key}`);
    const statusEl = document.getElementById(`status_${key}`);
    statusEl.className = 'admin-status';
    statusEl.innerText = 'Saving...';
    try {
        const { error } = await supabaseClient
            .from('site_content')
            .upsert({ key, value: el.value, updated_at: new Date().toISOString() });
        if (error) throw error;
        statusEl.className = 'admin-status ok';
        statusEl.innerText = 'Saved ✓';
    } catch (err) {
        console.error(err);
        statusEl.className = 'admin-status err';
        statusEl.innerText = 'Error saving.';
    }
}

async function handleContentImageChange(event, key) {
    const file = event.target.files[0];
    if (!file) return;
    const statusEl = document.getElementById(`status_${key}`);
    statusEl.className = 'admin-status';
    statusEl.innerText = 'Uploading...';
    try {
        const url = await uploadImage(file, 'content');
        const { error } = await supabaseClient
            .from('site_content')
            .upsert({ key, value: url, updated_at: new Date().toISOString() });
        if (error) throw error;
        document.getElementById(`preview_${key}`).src = url;
        document.getElementById(`preview_${key}`).style.opacity = 1;
        statusEl.className = 'admin-status ok';
        statusEl.innerText = 'Uploaded & saved ✓';
    } catch (err) {
        console.error(err);
        statusEl.className = 'admin-status err';
        statusEl.innerText = 'Upload failed. Check that the "site-images" storage bucket exists and is public.';
    }
}

// ================= FEES & COURSES =================

async function loadFees() {
    const container = document.getElementById('feesContainer');
    try {
        const { data, error } = await supabaseClient
            .from('fee_structure')
            .select('*')
            .order('category', { ascending: true })
            .order('display_order', { ascending: true });
        if (error) throw error;

        if (!data || data.length === 0) {
            container.innerHTML = '<div class="admin-status">No courses yet. Click "Add New Course" to create one.</div>';
            return;
        }

        container.innerHTML = data.map(row => `
            <div class="admin-card" id="fee_row_${row.id}">
                <img class="admin-img-preview" id="fee_preview_${row.id}" src="${row.image_url || ''}" onerror="this.style.opacity=0.3">
                <input type="file" accept="image/*" onchange="handleFeeImageChange(event, '${row.id}')">
                <div class="admin-row" style="margin-top:12px;">
                    <div class="admin-field">
                        <label>Course Name</label>
                        <input type="text" id="fee_name_${row.id}" value="${escapeAttr(row.course_name)}">
                    </div>
                    <div class="admin-field">
                        <label>Category</label>
                        <select id="fee_category_${row.id}">
                            <option value="school" ${row.category === 'school' ? 'selected' : ''}>School Coaching</option>
                            <option value="computer" ${row.category === 'computer' ? 'selected' : ''}>Computer Courses</option>
                        </select>
                    </div>
                    <div class="admin-field">
                        <label>Duration</label>
                        <input type="text" id="fee_duration_${row.id}" value="${escapeAttr(row.duration || '')}">
                    </div>
                    <div class="admin-field">
                        <label>Rating (out of 5)</label>
                        <input type="number" step="0.1" min="0" max="5" id="fee_rating_${row.id}" value="${row.rating ?? 4.5}">
                    </div>
                    <div class="admin-field">
                        <label>Admission Fee (Rs.)</label>
                        <input type="number" id="fee_admission_${row.id}" value="${row.admission_fee ?? ''}">
                    </div>
                    <div class="admin-field">
                        <label>Monthly Fee (Rs.)</label>
                        <input type="number" id="fee_monthly_${row.id}" value="${row.monthly_fee ?? ''}">
                    </div>
                    <div class="admin-field">
                        <label>Display Order</label>
                        <input type="number" id="fee_order_${row.id}" value="${row.display_order ?? 0}">
                    </div>
                </div>
                <div class="admin-field">
                    <label>Short Description (shown on course card)</label>
                    <textarea id="fee_desc_${row.id}">${escapeHtml(row.description || '')}</textarea>
                </div>
                <button class="admin-save-btn" onclick="saveFeeRow('${row.id}')">Save</button>
                <button class="admin-delete-btn" onclick="deleteFeeRow('${row.id}')">Delete</button>
                <div class="admin-status" id="fee_status_${row.id}"></div>
            </div>
        `).join('');

    } catch (err) {
        console.error('Fees load error:', err);
        container.innerHTML = '<div class="admin-status err">Could not load fees. Check Supabase credentials.</div>';
    }
}

async function addFeeRow() {
    try {
        const { error } = await supabaseClient.from('fee_structure').insert([{
            category: 'school',
            course_name: 'New Course',
            duration: '',
            description: '',
            rating: 4.5,
            admission_fee: 0,
            monthly_fee: 0,
            display_order: 99
        }]);
        if (error) throw error;
        loadFees();
    } catch (err) {
        console.error(err);
        alert('Could not add new course.');
    }
}

async function saveFeeRow(id) {
    const statusEl = document.getElementById(`fee_status_${id}`);
    statusEl.className = 'admin-status';
    statusEl.innerText = 'Saving...';
    try {
        const { error } = await supabaseClient.from('fee_structure').update({
            course_name: document.getElementById(`fee_name_${id}`).value,
            category: document.getElementById(`fee_category_${id}`).value,
            duration: document.getElementById(`fee_duration_${id}`).value,
            description: document.getElementById(`fee_desc_${id}`).value,
            rating: Number(document.getElementById(`fee_rating_${id}`).value) || 4.5,
            admission_fee: Number(document.getElementById(`fee_admission_${id}`).value) || 0,
            monthly_fee: Number(document.getElementById(`fee_monthly_${id}`).value) || 0,
            display_order: Number(document.getElementById(`fee_order_${id}`).value) || 0,
        }).eq('id', id);
        if (error) throw error;
        statusEl.className = 'admin-status ok';
        statusEl.innerText = 'Saved ✓';
    } catch (err) {
        console.error(err);
        statusEl.className = 'admin-status err';
        statusEl.innerText = 'Error saving.';
    }
}

async function handleFeeImageChange(event, id) {
    const file = event.target.files[0];
    if (!file) return;
    const statusEl = document.getElementById(`fee_status_${id}`);
    statusEl.className = 'admin-status';
    statusEl.innerText = 'Uploading...';
    try {
        const url = await uploadImage(file, 'courses');
        const { error } = await supabaseClient.from('fee_structure').update({ image_url: url }).eq('id', id);
        if (error) throw error;
        document.getElementById(`fee_preview_${id}`).src = url;
        document.getElementById(`fee_preview_${id}`).style.opacity = 1;
        statusEl.className = 'admin-status ok';
        statusEl.innerText = 'Photo updated ✓';
    } catch (err) {
        console.error(err);
        statusEl.className = 'admin-status err';
        statusEl.innerText = 'Upload failed. Check that the "site-images" storage bucket exists and is public.';
    }
}

async function deleteFeeRow(id) {
    if (!confirm('Delete this course? This cannot be undone.')) return;
    try {
        const { error } = await supabaseClient.from('fee_structure').delete().eq('id', id);
        if (error) throw error;
        document.getElementById(`fee_row_${id}`).remove();
    } catch (err) {
        console.error(err);
        alert('Could not delete course.');
    }
}

// ================= TEACHERS =================

async function loadTeachersAdmin() {
    const container = document.getElementById('teachersContainer');
    try {
        const { data, error } = await supabaseClient
            .from('teachers')
            .select('*')
            .order('display_order', { ascending: true });
        if (error) throw error;

        if (!data || data.length === 0) {
            container.innerHTML = '<div class="admin-status">No teachers yet. Click "Add New Teacher" to create one.</div>';
            return;
        }

        container.innerHTML = data.map(t => `
            <div class="admin-card" id="teacher_row_${t.id}">
                <img class="admin-img-preview" id="teacher_preview_${t.id}" src="${t.image_url || ''}" onerror="this.style.opacity=0.3">
                <input type="file" accept="image/*" onchange="handleTeacherImageChange(event, '${t.id}')">
                <div class="admin-row" style="margin-top:12px;">
                    <div class="admin-field">
                        <label>Full Name</label>
                        <input type="text" id="teacher_name_${t.id}" value="${escapeAttr(t.name)}">
                    </div>
                    <div class="admin-field">
                        <label>Subject / Role</label>
                        <input type="text" id="teacher_subject_${t.id}" value="${escapeAttr(t.subject || '')}">
                    </div>
                    <div class="admin-field">
                        <label>Experience</label>
                        <input type="text" id="teacher_experience_${t.id}" value="${escapeAttr(t.experience || '')}">
                    </div>
                    <div class="admin-field">
                        <label>Display Order</label>
                        <input type="number" id="teacher_order_${t.id}" value="${t.display_order ?? 0}">
                    </div>
                </div>
                <div class="admin-field">
                    <label>Short Description / Bio</label>
                    <textarea id="teacher_desc_${t.id}">${escapeHtml(t.description || '')}</textarea>
                </div>
                <div class="admin-field">
                    <label>Qualifications (Principal only, comma separated)</label>
                    <input type="text" id="teacher_quals_${t.id}" value="${escapeAttr(t.qualifications || '')}">
                </div>
                <div class="admin-field">
                    <label><input type="checkbox" id="teacher_principal_${t.id}" ${t.is_principal ? 'checked' : ''} style="width:auto; margin-right:6px;">Feature as Principal / Founder (shown at top of page)</label>
                </div>
                <button class="admin-save-btn" onclick="saveTeacherRow('${t.id}')">Save</button>
                <button class="admin-delete-btn" onclick="deleteTeacherRow('${t.id}')">Delete</button>
                <div class="admin-status" id="teacher_status_${t.id}"></div>
            </div>
        `).join('');

    } catch (err) {
        console.error('Teachers load error:', err);
        container.innerHTML = '<div class="admin-status err">Could not load teachers. Check Supabase credentials.</div>';
    }
}

async function addTeacherRow() {
    try {
        const { error } = await supabaseClient.from('teachers').insert([{
            name: 'New Teacher',
            subject: '',
            description: '',
            experience: '',
            is_principal: false,
            display_order: 99
        }]);
        if (error) throw error;
        loadTeachersAdmin();
    } catch (err) {
        console.error(err);
        alert('Could not add new teacher.');
    }
}

async function saveTeacherRow(id) {
    const statusEl = document.getElementById(`teacher_status_${id}`);
    statusEl.className = 'admin-status';
    statusEl.innerText = 'Saving...';
    try {
        const { error } = await supabaseClient.from('teachers').update({
            name: document.getElementById(`teacher_name_${id}`).value,
            subject: document.getElementById(`teacher_subject_${id}`).value,
            experience: document.getElementById(`teacher_experience_${id}`).value,
            display_order: Number(document.getElementById(`teacher_order_${id}`).value) || 0,
            description: document.getElementById(`teacher_desc_${id}`).value,
            qualifications: document.getElementById(`teacher_quals_${id}`).value,
            is_principal: document.getElementById(`teacher_principal_${id}`).checked,
        }).eq('id', id);
        if (error) throw error;
        statusEl.className = 'admin-status ok';
        statusEl.innerText = 'Saved ✓';
    } catch (err) {
        console.error(err);
        statusEl.className = 'admin-status err';
        statusEl.innerText = 'Error saving.';
    }
}

async function handleTeacherImageChange(event, id) {
    const file = event.target.files[0];
    if (!file) return;
    const statusEl = document.getElementById(`teacher_status_${id}`);
    statusEl.className = 'admin-status';
    statusEl.innerText = 'Uploading...';
    try {
        const url = await uploadImage(file, 'teachers');
        const { error } = await supabaseClient.from('teachers').update({ image_url: url }).eq('id', id);
        if (error) throw error;
        document.getElementById(`teacher_preview_${id}`).src = url;
        document.getElementById(`teacher_preview_${id}`).style.opacity = 1;
        statusEl.className = 'admin-status ok';
        statusEl.innerText = 'Photo updated ✓';
    } catch (err) {
        console.error(err);
        statusEl.className = 'admin-status err';
        statusEl.innerText = 'Upload failed. Check that the "site-images" storage bucket exists and is public.';
    }
}

async function deleteTeacherRow(id) {
    if (!confirm('Delete this teacher profile? This cannot be undone.')) return;
    try {
        const { error } = await supabaseClient.from('teachers').delete().eq('id', id);
        if (error) throw error;
        document.getElementById(`teacher_row_${id}`).remove();
    } catch (err) {
        console.error(err);
        alert('Could not delete teacher.');
    }
}

// ================= ENQUIRIES =================

async function loadEnquiries() {
    const tbody = document.getElementById('enquiriesBody');
    try {
        const { data, error } = await supabaseClient
            .from('enquiries')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;

        if (!data || data.length === 0) {
            tbody.innerHTML = '<tr class="admin-empty-row"><td colspan="8">No enquiries yet.</td></tr>';
            return;
        }

        tbody.innerHTML = data.map(row => `
            <tr id="enquiry_row_${row.id}">
                <td>${row.created_at ? new Date(row.created_at).toLocaleString() : '-'}</td>
                <td>${escapeHtml(row.full_name || '')}</td>
                <td>${escapeHtml(row.phone_number || '')}</td>
                <td>${escapeHtml(row.email || '')}</td>
                <td>${escapeHtml(row.interested_course || '')}</td>
                <td style="max-width:220px;">${escapeHtml(row.message || '')}</td>
                <td>${escapeHtml(row.page_source || '')}</td>
                <td><button class="admin-delete-btn" onclick="deleteEnquiry('${row.id}')">Delete</button></td>
            </tr>
        `).join('');

    } catch (err) {
        console.error('Enquiries load error:', err);
        tbody.innerHTML = '<tr class="admin-empty-row"><td colspan="8">Could not load enquiries. Check Supabase credentials.</td></tr>';
    }
}

async function deleteEnquiry(id) {
    if (!confirm('Delete this enquiry?')) return;
    try {
        const { error } = await supabaseClient.from('enquiries').delete().eq('id', id);
        if (error) throw error;
        document.getElementById(`enquiry_row_${id}`).remove();
    } catch (err) {
        console.error(err);
        alert('Could not delete enquiry.');
    }
}

// ---------------- helpers ----------------

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(str) {
    return String(str || '').replace(/"/g, '&quot;');
}
