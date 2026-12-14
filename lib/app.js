// Express 앱: 일기 CRUD API
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./db');
const Diary = require('./Diary');

const app = express();
app.use(express.json({ limit: '100kb' }));

// 로컬 실행용 정적 파일 제공 (Vercel에서는 public 폴더를 자동으로 제공)
app.use(express.static(path.join(__dirname, '..', 'public')));

// 모든 API 요청 전에 DB 연결
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB 연결 실패:', err.message);
    res.status(500).json({ message: '데이터베이스에 연결할 수 없습니다.' });
  }
});

// 입력값 검사
function validate(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const date = body.date ? new Date(body.date) : new Date();

  if (!title) return { error: '제목을 입력하세요.' };
  if (title.length > 100) return { error: '제목은 100자 이내로 입력하세요.' };
  if (!content) return { error: '내용을 입력하세요.' };
  if (content.length > 10000) return { error: '내용은 10000자 이내로 입력하세요.' };
  if (isNaN(date.getTime())) return { error: '날짜 형식이 올바르지 않습니다.' };

  return { data: { title, content, date } };
}

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: '잘못된 일기 ID입니다.' });
  }
  next();
}

// 목록 (최신 날짜순)
app.get('/api/diaries', async (req, res, next) => {
  try {
    const diaries = await Diary.find().sort({ date: -1, createdAt: -1 });
    res.json(diaries);
  } catch (err) {
    next(err);
  }
});

// 하나 보기
app.get('/api/diaries/:id', checkId, async (req, res, next) => {
  try {
    const diary = await Diary.findById(req.params.id);
    if (!diary) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json(diary);
  } catch (err) {
    next(err);
  }
});

// 쓰기
app.post('/api/diaries', async (req, res, next) => {
  try {
    const { error, data } = validate(req.body || {});
    if (error) return res.status(400).json({ message: error });
    const diary = await Diary.create(data);
    res.status(201).json(diary);
  } catch (err) {
    next(err);
  }
});

// 수정하기
app.put('/api/diaries/:id', checkId, async (req, res, next) => {
  try {
    const { error, data } = validate(req.body || {});
    if (error) return res.status(400).json({ message: error });
    const diary = await Diary.findByIdAndUpdate(req.params.id, data, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!diary) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json(diary);
  } catch (err) {
    next(err);
  }
});

// 삭제하기
app.delete('/api/diaries/:id', checkId, async (req, res, next) => {
  try {
    const diary = await Diary.findByIdAndDelete(req.params.id);
    if (!diary) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json({ message: '삭제되었습니다.' });
  } catch (err) {
    next(err);
  }
});

// 없는 API 주소
app.use('/api', (req, res) => {
  res.status(404).json({ message: '존재하지 않는 API입니다.' });
});

// 에러 처리 (자세한 에러 내용은 서버 로그에만 남김)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: '서버 오류가 발생했습니다.' });
});

module.exports = app;
