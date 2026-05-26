// ── Supabase 설정 ──────────────────────────────────────────────
// Supabase 대시보드 > Project Settings > API 에서 복사하세요.
const SUPABASE_URL  = 'https://ftjddjqkmzvhyoiqwjxk.supabase.co';
const SUPABASE_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ0amRkanFrbXp2aHlvaXF3anhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3NjM2MTMsImV4cCI6MjA5NTMzOTYxM30.lyuesQy0wFs_EUKT16iMuDThYRGGp1v1lbTLkU8SJ0Y';
// ───────────────────────────────────────────────────────────────

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

// DOM
const form       = document.getElementById('contact-form');
const formTitle  = document.getElementById('form-title');
const editIdInput= document.getElementById('edit-id');
const nameInput  = document.getElementById('input-name');
const phoneInput = document.getElementById('input-phone');
const submitBtn  = document.getElementById('submit-btn');
const cancelBtn  = document.getElementById('cancel-btn');
const formError  = document.getElementById('form-error');
const statusMsg  = document.getElementById('status-msg');
const loading    = document.getElementById('loading');
const table      = document.getElementById('contact-table');
const tbody      = document.getElementById('contact-list');
const emptyMsg   = document.getElementById('empty-msg');

// ── 유틸 ─────────────────────────────────────────────────────

function showStatus(msg, isError = false) {
  statusMsg.textContent = msg;
  statusMsg.style.color = isError ? '#e53e3e' : '#2d7a4f';
  statusMsg.classList.remove('hidden');
  setTimeout(() => statusMsg.classList.add('hidden'), 3000);
}

function setLoading(on) {
  loading.classList.toggle('hidden', !on);
  table.classList.toggle('hidden', on);
  emptyMsg.classList.add('hidden');
}

function resetForm() {
  form.reset();
  editIdInput.value = '';
  formTitle.textContent = '연락처 추가';
  submitBtn.textContent = '저장';
  cancelBtn.classList.add('hidden');
  formError.classList.add('hidden');
}

// ── 목록 렌더 ─────────────────────────────────────────────────

function renderContacts(contacts) {
  tbody.innerHTML = '';

  if (contacts.length === 0) {
    table.classList.add('hidden');
    emptyMsg.classList.remove('hidden');
    return;
  }

  table.classList.remove('hidden');
  emptyMsg.classList.add('hidden');

  contacts.forEach(({ id, name, phone }) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(name)}</td>
      <td>${escapeHtml(phone)}</td>
      <td>
        <button class="btn-edit"  data-id="${id}">수정</button>
        <button class="btn-delete" data-id="${id}">삭제</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── CRUD ──────────────────────────────────────────────────────

async function fetchContacts() {
  setLoading(true);
  const { data, error } = await db
    .from('contacts')
    .select('*')
    .order('created_at', { ascending: false });

  setLoading(false);

  if (error) {
    showStatus('목록을 불러오지 못했습니다: ' + error.message, true);
    return;
  }
  renderContacts(data);
}

async function addContact(name, phone) {
  const { error } = await db.from('contacts').insert({ name, phone });
  if (error) { showStatus('저장 실패: ' + error.message, true); return; }
  showStatus('연락처가 추가되었습니다.');
  resetForm();
  fetchContacts();
}

async function updateContact(id, name, phone) {
  const { error } = await db.from('contacts').update({ name, phone }).eq('id', id);
  if (error) { showStatus('수정 실패: ' + error.message, true); return; }
  showStatus('연락처가 수정되었습니다.');
  resetForm();
  fetchContacts();
}

async function deleteContact(id) {
  if (!confirm('정말 삭제하시겠습니까?')) return;
  const { error } = await db.from('contacts').delete().eq('id', id);
  if (error) { showStatus('삭제 실패: ' + error.message, true); return; }
  showStatus('연락처가 삭제되었습니다.');
  fetchContacts();
}

// ── 이벤트 ────────────────────────────────────────────────────

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name  = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!name || !phone) {
    formError.textContent = '이름과 전화번호를 모두 입력해주세요.';
    formError.classList.remove('hidden');
    return;
  }
  formError.classList.add('hidden');

  const id = editIdInput.value;
  if (id) {
    updateContact(id, name, phone);
  } else {
    addContact(name, phone);
  }
});

cancelBtn.addEventListener('click', resetForm);

tbody.addEventListener('click', (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('btn-delete')) {
    deleteContact(id);
  }

  if (e.target.classList.contains('btn-edit')) {
    const tr   = e.target.closest('tr');
    const name  = tr.cells[0].textContent;
    const phone = tr.cells[1].textContent;

    editIdInput.value   = id;
    nameInput.value     = name;
    phoneInput.value    = phone;
    formTitle.textContent = '연락처 수정';
    submitBtn.textContent = '수정 저장';
    cancelBtn.classList.remove('hidden');
    nameInput.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

// ── 초기 로드 ─────────────────────────────────────────────────
fetchContacts();
