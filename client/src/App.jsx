import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import CreateProduct from './pages/CreateProduct';
import Dashboard from './pages/Dashboard';
import ChatPage from './pages/ChatPage';
import MockPayment from './pages/MockPayment';
import OrderConfirmed from './pages/OrderConfirmed';
import Orders from './pages/Orders';
import AIAssistant from './pages/AIAssistant';
import SearchResults from './pages/SearchResults';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/ai-assistant" element={<AIAssistant />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/create-product" element={<CreateProduct />} />
                  <Route path="/chat" element={<ChatPage />} />
                  <Route path="/chat/:chatId" element={<ChatPage />} />
                  <Route path="/mock-payment/:orderId" element={<MockPayment />} />
                  <Route path="/order-confirmed/:orderId" element={<OrderConfirmed />} />
                  <Route path="/orders" element={<Orders />} />
                </Route>
              </Routes>
            </main>
            <Footer />
          </div>
          <Toaster position="top-right" />
        </Router>
      </ChatProvider>
    </AuthProvider>
  );
}

export default App;
