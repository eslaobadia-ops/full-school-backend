
Backend README
==============

Run:
  cd backend
  npm install
  npm start

API endpoints (examples)
- POST /api/register  {name,email,password}
- POST /api/login     {email,password}
- GET /api/profile    [Authorization: Bearer <token>]
- GET /api/students   [admin only]
- POST /api/students  [admin only]
- GET /api/results/:admissionNumber
- POST /api/results   [admin only]
- POST /api/payment   [Authorization: Bearer <token>]  {amount,purpose}

DB file: db.json - simple JSON store (lowdb)
