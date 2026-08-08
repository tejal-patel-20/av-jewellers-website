# A V Jewellers — Full-stack website

This is a Node.js + Express website with a small backend.

## Public information used
- Name: A V Jewellers
- Address: Shop No 570, Near Hanuman Mandir, Opposite Shoe World, Sachapir Street, Camp, Pune, Maharashtra 411001
- Phone: 020 2634 0873
- Email: a.v.jewls@gmail.com
- Hours: Monday–Saturday 10:30 AM–8:30 PM; Sunday closed
- Establishment year: 1990
- Public listing categories: gold, diamond, silver jewellery, bracelets
- Public rating shown by one listing: 4.0/5 from 74 ratings

## Important
The business information above comes from public directory listings and should be verified by A V Jewellers before the site is published. Do not publish invented prices, certifications, product stock, policies, owner details, or photos.

## Run locally on Windows
1. Install Node.js LTS from https://nodejs.org/
2. Open this folder in Command Prompt/PowerShell.
3. Run:
   npm install
4. Copy `.env.example` to `.env`.
5. Change ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET in `.env`.
6. Run:
   npm start
7. Open http://localhost:3000

## Backend
- GET /api/business — business information
- GET /api/products — product/category cards
- POST /api/enquiries — saves contact enquiries to data/enquiries.json
- POST /api/admin/login — admin login
- GET /api/admin/enquiries — protected enquiry list
- GET/POST/PUT/DELETE /api/admin/products — protected product management

The current admin API is intentionally simple. For a real production deployment, add a real database, HTTPS, rate limiting, CSRF protection where applicable, stronger authentication, backups, email notifications and secure secret management.
