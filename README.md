# Backend

## Setup

1. Install dependencies:
   ```
   npm install

3. Run:
   ```
   npm run dev
   ```
4. Creates assignment → Draft
   Publishes assignment → Published
   Students submit answers.
   After review → Completed.
5. 

API endpoints:
- POST /api/auth/register { name, email, password, role }  // role: teacher|student
- POST /api/auth/login { email, password } -> returns { token, role, name, email }
- Protected: /api/assignments, /api/submissions

