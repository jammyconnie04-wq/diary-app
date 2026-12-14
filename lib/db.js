// MongoDB 연결 (서버리스 환경에서 연결을 재사용하도록 캐시)
const mongoose = require('mongoose');

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;

  // 접속 주소는 소스코드에 쓰지 않고 환경변수에서만 읽음
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('환경변수 MONGODB_URI가 설정되지 않았습니다.');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null; // 실패하면 다음 요청에서 다시 시도
    throw err;
  }
  return cached.conn;
}

module.exports = connectDB;
