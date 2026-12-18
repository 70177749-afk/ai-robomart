import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CompareFloatingBar from './components/CompareFloatingBar';

import HomePage from './pages/HomePage';
import RoboticsStorePage from './pages/RoboticsStorePage';
import ComponentsStorePage from './pages/ComponentsStorePage';
import ProductDetailPage from './pages/ProductDetailPage';
import StudentProjectsPage from './pages/StudentProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import AIRecommenderPage from './pages/AIRecommenderPage';
import GeminiChatPage from './pages/GeminiChatPage';
import ComparePage from './pages/ComparePage';
import CartInquiryPage from './pages/CartInquiryPage';
import WishlistPage from './pages/WishlistPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <CompareProvider>
              <div className="min-h-screen flex flex-col">
                <Navbar />
                <main className="flex-1 pb-12">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/robotics-store" element={<RoboticsStorePage />} />
                    <Route path="/components-store" element={<ComponentsStorePage />} />
                    <Route path="/products/:id" element={<ProductDetailPage />} />
                    <Route path="/student-projects" element={<StudentProjectsPage />} />
                    <Route path="/student-projects/:id" element={<ProjectDetailPage />} />
                    <Route path="/projects" element={<StudentProjectsPage />} />
                    <Route path="/projects/:id" element={<ProjectDetailPage />} />
                    <Route path="/ai-robot-finder" element={<AIRecommenderPage />} />
                    <Route path="/ai-recommender" element={<AIRecommenderPage />} />
                    <Route path="/ai-assistant" element={<GeminiChatPage />} />
                    <Route path="/gemini-chat" element={<GeminiChatPage />} />
                    <Route path="/compare" element={<ComparePage />} />
                    <Route path="/cart" element={<CartInquiryPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/auth" element={<AuthPage />} />
                    <Route path="/dashboard" element={<ProfilePage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/admin" element={<AdminDashboardPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                  </Routes>
                </main>
                <CompareFloatingBar />
                <Footer />
              </div>
            </CompareProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
