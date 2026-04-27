# Content Broadcasting System

Backend API for content upload, approval, scheduling, and public live playback by teacher + subject.

## Tech Stack

- Node.js + Express
- MySQL 8
- JWT cookie auth
- Multer for file uploads

## Environment Variables

Create a `.env` file at project root with:

```env
HOST=localhost
USER=root
PASSWORD=your_mysql_password
DATABASE=contentBroadcast
PORT=6000
JWT_SECRET=your_jwt_secret
```
## Run with Docker

1. From project root:
   - `docker compose up --build`
2. Services:
   - API: `http://localhost:6000`
   - MySQL: `localhost:3307` (inside Docker network it is `mysql:3306`)
3. Stop services:
   - `docker compose down`
4. Stop and remove DB volume:
   - `docker compose down -v`

Notes:
- Database schema auto-initializes from `docker/mysql/init.sql`.
- Uploaded files are stored in local `uploads` folder.

## Main API Routes

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`

### Teacher
- `POST /api/teacher/content/upload` (teacher only, multipart with `file`)
- `GET /api/teacher/content/my-uploads` (teacher only, can view status + rejection reason)

### Principal
- `GET /api/principal/content?status=all|pending|approved|rejected` (principal only)
- `PATCH /api/principal/content/review/:contentId` (principal only)
  - body: `{ "status": "approved" }`
  - body: `{ "status": "rejected", "reason": "..." }`

### Public Live Playback
- `GET /api/teacher/content/live/:teacherRef?subject=<subject>` (ideally for students)

This returns currently live content only from:
- that teacher (`uploaded_by`)
- that subject
- approved status
- current active time window
- rotation order + duration scheduling
