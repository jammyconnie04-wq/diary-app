// 화면 동작 (목록, 쓰기, 수정, 삭제)
const API = '/api/diaries';

const $ = (id) => document.getElementById(id);
const formSection = $('formSection');
const detailSection = $('detailSection');
const listSection = $('listSection');
const form = $('diaryForm');

let editingId = null; // 수정 중인 일기 ID (새 글이면 null)
let currentDiary = null; // 상세 보기 중인 일기

// 서버에 요청 보내기
async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || '요청에 실패했습니다.');
  return data;
}

// 날짜 표시용 (예: 2026년 12월 14일 (월))
function formatDate(value) {
  return new Date(value).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  });
}

// <input type="date">에 넣을 YYYY-MM-DD 형식
function toInputDate(value) {
  const d = value ? new Date(value) : new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

function show(section) {
  formSection.classList.toggle('hidden', section !== 'form');
  detailSection.classList.toggle('hidden', section !== 'detail');
  listSection.classList.toggle('hidden', section !== 'list');
}

// ---------- 목록 ----------
async function loadList() {
  show('list');
  const list = $('diaryList');
  const message = $('message');
  list.innerHTML = '';
  message.textContent = '불러오는 중...';

  try {
    const diaries = await request(API);
    message.textContent = diaries.length ? '' : '아직 쓴 일기가 없어요. 첫 일기를 써보세요!';

    diaries.forEach((diary) => {
      const li = document.createElement('li');

      const date = document.createElement('p');
      date.className = 'date';
      date.textContent = formatDate(diary.date);

      const title = document.createElement('p');
      title.className = 'item-title';
      title.textContent = diary.title; // textContent로 넣어서 HTML이 실행되지 않게 함

      const preview = document.createElement('p');
      preview.className = 'item-preview';
      preview.textContent = diary.content;

      li.append(date, title, preview);
      li.addEventListener('click', () => showDetail(diary._id));
      list.appendChild(li);
    });
  } catch (err) {
    message.textContent = err.message;
  }
}

// ---------- 상세 보기 ----------
async function showDetail(id) {
  try {
    currentDiary = await request(`${API}/${id}`);
    $('detailDate').textContent = formatDate(currentDiary.date);
    $('detailTitle').textContent = currentDiary.title;
    $('detailContent').textContent = currentDiary.content;
    show('detail');
  } catch (err) {
    alert(err.message);
  }
}

// ---------- 쓰기 / 수정 폼 ----------
function openForm(diary = null) {
  editingId = diary ? diary._id : null;
  $('formTitle').textContent = diary ? '일기 수정하기' : '새 일기 쓰기';
  $('date').value = toInputDate(diary && diary.date);
  $('title').value = diary ? diary.title : '';
  $('content').value = diary ? diary.content : '';
  show('form');
  $('title').focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const saveBtn = $('saveBtn');
  saveBtn.disabled = true;

  const body = JSON.stringify({
    date: $('date').value,
    title: $('title').value,
    content: $('content').value,
  });

  try {
    if (editingId) {
      const updated = await request(`${API}/${editingId}`, { method: 'PUT', body });
      await showDetail(updated._id);
    } else {
      await request(API, { method: 'POST', body });
      await loadList();
    }
  } catch (err) {
    alert(err.message);
  } finally {
    saveBtn.disabled = false;
  }
});

// ---------- 삭제 ----------
async function deleteDiary() {
  if (!currentDiary) return;
  if (!confirm('이 일기를 삭제할까요? 삭제하면 되돌릴 수 없어요.')) return;
  try {
    await request(`${API}/${currentDiary._id}`, { method: 'DELETE' });
    currentDiary = null;
    await loadList();
  } catch (err) {
    alert(err.message);
  }
}

// ---------- 버튼 연결 ----------
$('newBtn').addEventListener('click', () => openForm());
$('cancelBtn').addEventListener('click', () => (editingId ? showDetail(editingId) : loadList()));
$('backBtn').addEventListener('click', loadList);
$('editBtn').addEventListener('click', () => openForm(currentDiary));
$('deleteBtn').addEventListener('click', deleteDiary);

loadList();
