// 내 컴퓨터에서 실행할 때 사용 (npm start)
require('dotenv').config(); // .env 파일의 환경변수 읽기
const app = require('./lib/app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`일기장 서버 실행 중: http://localhost:${PORT}`);
});
