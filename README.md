# 📔 나의 일기장

Express + MongoDB로 만든 일기장입니다. 일기 목록, 쓰기, 수정, 삭제 기능이 있고 Vercel에 배포할 수 있습니다.

## 폴더 구조

```
diary-app/
├─ api/index.js      # Vercel 서버리스 함수 진입점
├─ lib/
│  ├─ app.js         # Express 앱 (일기 API)
│  ├─ db.js          # MongoDB 연결 (환경변수 MONGODB_URI 사용)
│  └─ Diary.js       # 일기 스키마
├─ public/           # 화면 (HTML, CSS, JS)
├─ local.js          # 내 컴퓨터에서 실행용
├─ vercel.json       # /api 요청을 서버 함수로 연결
├─ .env.example      # 환경변수 예시 (실제 값 없음)
└─ .gitignore        # .env, node_modules 제외
```

## API

| 기능 | 메서드 | 주소 |
|---|---|---|
| 목록 | GET | /api/diaries |
| 하나 보기 | GET | /api/diaries/:id |
| 쓰기 | POST | /api/diaries |
| 수정 | PUT | /api/diaries/:id |
| 삭제 | DELETE | /api/diaries/:id |

## 1. MongoDB Atlas 준비

1. https://www.mongodb.com/atlas 가입 후 무료(M0) 클러스터 생성
2. **Database Access**에서 DB 사용자(아이디/비밀번호) 만들기
3. **Network Access**에서 `0.0.0.0/0` 허용 (Vercel은 접속 IP가 계속 바뀌기 때문)
4. **Connect → Drivers**에서 접속 주소 복사
   `mongodb+srv://아이디:비밀번호@클러스터주소/diary?retryWrites=true&w=majority`
   (주소 중간의 `/diary`가 데이터베이스 이름입니다.)

## 2. 내 컴퓨터에서 실행

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
# .env 파일을 열어 MONGODB_URI에 위 접속 주소 넣기
npm start
```

브라우저에서 http://localhost:3000 접속

## 3. GitHub에 올리기

```bash
git init
git add .
git commit -m "일기장 프로젝트"
git branch -M main
git remote add origin https://github.com/내아이디/diary-app.git
git push -u origin main
```

> `.env`는 `.gitignore`에 들어 있어서 올라가지 않습니다. 올리기 전에 `git status`로 `.env`가 목록에 없는지 확인하세요.

## 4. Vercel 배포

1. https://vercel.com 에 GitHub 계정으로 로그인
2. **Add New → Project**에서 `diary-app` 저장소 Import
3. **Environment Variables**에 추가
   - Name: `MONGODB_URI`
   - Value: MongoDB 접속 주소
4. **Deploy** 클릭

이후에는 GitHub에 push할 때마다 자동으로 다시 배포됩니다.

## 보안

- DB 주소, 비밀번호는 소스코드에 없고 환경변수(`MONGODB_URI`)로만 읽습니다.
- 서버 에러의 자세한 내용은 화면에 보여주지 않고 서버 로그에만 남깁니다.
- 화면에 일기를 표시할 때 `textContent`를 써서 HTML/스크립트가 실행되지 않습니다.
- 로그인 기능은 없어서 주소를 아는 사람은 누구나 일기를 보고 고칠 수 있습니다. 혼자만 쓰려면 배포 주소를 공유하지 마세요.
