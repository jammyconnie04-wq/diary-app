// 일기 데이터 모양(스키마)
const mongoose = require('mongoose');

const diarySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    content: { type: String, required: true, maxlength: 10000 },
    date: { type: Date, required: true, default: Date.now }, // 일기 날짜
  },
  { timestamps: true } // createdAt, updatedAt 자동 기록
);

module.exports = mongoose.models.Diary || mongoose.model('Diary', diarySchema);
