
# Mini Inventory Management System

A full-stack Inventory Management Web Application
built using Django REST Framework and React.js.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Bootstrap

### Backend
- Python
- Django
- Django REST Framework

### Database
- SQLite

## Features

- Add new products
- View product inventory
- Edit existing products
- Delete products
- Search products
- View total products
- View total stock units
- Identify low-stock products

## Project Structure

mini-inventory/
  backend/    - Django REST API
  frontend/   - React application

## Installation

### Backend

1. Navigate to backend folder.
2. Create and activate a virtual environment.
3. Install dependencies:

   pip install -r requirements.txt

4. Create a .env file containing DJANGO_SECRET_KEY.
5. Run migrations:

   python manage.py migrate

6. Start Django:

   python manage.py runserver

### Frontend

1. Navigate to frontend folder.
2. Install dependencies:

   npm install

3. Start React:

   npm run dev

## API Endpoints

GET     /api/products/
POST    /api/products/
GET     /api/products/{id}/
PUT     /api/products/{id}/
DELETE  /api/products/{id}/

## Project Status

Local development completed.
Production deployment pending.
