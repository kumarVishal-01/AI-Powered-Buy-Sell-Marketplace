# AI-Powered Buy & Sell Marketplace

A modern full-stack marketplace platform that enables users to buy and sell products seamlessly. The application features secure authentication, real-time messaging, AI-powered product assistance, image uploads, and a responsive user experience.

---

## 🚀 Features

### 🔐 Authentication & Authorization

* JWT-based authentication using HTTP-only cookies
* User registration and login
* Role-based access control (Buyer / Seller / Admin)
* Protected routes and secure session management

### 🛍️ Product Marketplace

* Create, update, and delete product listings
* Upload multiple product images via Cloudinary
* Product categories and detailed descriptions
* Seller-specific product management

### 🤖 AI-Powered Product Assistant

* Google Gemini-powered AI assistant
* Product recommendations and insights
* AI-generated product descriptions
* Intelligent user assistance within the marketplace

### 💬 Real-Time Chat

* One-to-one messaging between buyers and sellers
* Socket.io-powered real-time communication
* Online/offline status tracking
* Persistent chat history

### 🔎 Search & Filtering

* Product search functionality
* Category-based filtering
* Price-based sorting
* Responsive product browsing experience

### 🎨 Modern User Interface

* Responsive design for desktop and mobile
* Tailwind CSS styling
* Framer Motion animations
* Modern marketplace experience

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* React Router
* Axios
* Framer Motion
* Lucide React

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose

### Real-Time Communication

* Socket.io

### AI Integration

* Google Gemini API

### Cloud Services

* Cloudinary (Image Storage)

### Security

* JWT Authentication
* Bcrypt Password Hashing
* Helmet
* Express Rate Limiting
* Input Validation

---

## 📂 Project Structure

```bash
client/
├── src/
│   ├── components/
│   ├── pages/
│   ├── context/
│   ├── services/
│   └── assets/

server/
├── controllers/
├── models/
├── routes/
├── middleware/
├── services/
├── socket/
└── config/
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone <your-repository-url>
cd Buy-and-Sell-App
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_uri

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

GEMINI_API_KEY=your_gemini_api_key

CLIENT_URL=http://localhost:5173
```

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd client
npm install
```

Create `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start frontend:

```bash
npm run dev
```

---

## 🌐 Deployment

### Frontend

* Vercel

### Backend

* Render

### Database

* MongoDB Atlas

### Image Storage

* Cloudinary

---

## 🛡️ Security Features

* JWT authentication with HTTP-only cookies
* Password hashing using Bcrypt
* Helmet security headers
* API rate limiting
* Input validation and sanitization
* Protected API routes

---

## 📈 Future Enhancements

* Wishlist functionality
* Product reviews and ratings
* Advanced recommendation system
* Admin analytics dashboard
* Notification system
* AI-powered product price suggestions

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Vishal Kumar

Full-Stack Developer | MERN Stack | AI Integration
