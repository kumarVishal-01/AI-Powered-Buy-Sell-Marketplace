# Modern Full-Stack Marketplace Application

A production-ready, scalable, and responsive e-commerce platform built with React, Node.js, and MongoDB.

## 🚀 Features

- **Authentication System**: JWT-based login/register with HTTP-only cookies and role-based access (Buyer/Seller/Admin).
- **Product Management**: CRUD operations for products with multiple image uploads (Cloudinary).
- **Real-Time Chat**: One-to-one messaging with Socket.io, including online status and message history.
- **Payment Gateway**: Razorpay integration for secure transactions.
- **Responsive UI**: Modern glassmorphism design with Tailwind CSS, Lucide icons, and Framer Motion.
- **Advanced Filtering**: Search, category filters, and price range sorting.

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, Axios, React Router, Lucide Icons.
- **Backend**: Node.js, Express.js, MongoDB (Mongoose).
- **Real-Time**: Socket.io.
- **Cloud Storage**: Cloudinary (for product images).
- **Payments**: Razorpay.
- **Security**: Helmet, Express Rate Limit, Bcrypt, JWT.

## 📂 Project Structure

```bash
/client          # React Frontend
  /src
    /components  # Reusable UI components
    /pages       # Page layouts
    /context     # Auth and Chat state
    /services    # API service layers
/server          # Node.js Backend
  /models        # MongoDB Schemas
  /controllers   # Business logic
  /routes        # API endpoints
  /socket        # Socket.io handlers
  /middleware    # Auth and Upload middleware
```

## ⚙️ Setup Instructions

### Backend Setup
1. `cd server`
2. `npm install`
3. Create a `.env` file from `.env.example` and fill in your credentials:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
4. `npm run dev`

### Frontend Setup
1. `cd client`
2. `npm install`
3. Create a `.env` file from `.env.example`:
   - `VITE_API_URL=http://localhost:5000/api`
   - `VITE_SOCKET_URL=http://localhost:5000`
   - `VITE_RAZORPAY_KEY_ID=your_razorpay_key_id`
4. `npm run dev`

## 🛡️ Security Features
- JWT tokens stored in HTTP-only cookies to prevent XSS.
- Rate limiting to prevent brute-force attacks.
- Input validation on all critical routes.
- Helmet middleware for secure headers.

## 📝 License
This project is licensed under the MIT License.
