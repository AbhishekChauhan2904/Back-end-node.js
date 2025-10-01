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

6. API endpoints:

   
- POST /api/auth/register { name, email, password, role }  // role: teacher|student

  
- POST /api/auth/login { email, password } -> returns { token, role, name, email }


- Protected: /api/assignments, /api/submissions

7. JWT token hiding inside .env and db password is hidden into that.

8. create the middelware,models,routes run on the local port 5001 

