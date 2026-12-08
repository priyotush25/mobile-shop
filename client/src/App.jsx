import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Details from './pages/Details.jsx';
import Cart from './pages/Cart.jsx';
import Orders from './pages/Orders.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import NotFound from './pages/NotFound.jsx';
import Dashboard from './pages/dashboard/Dashboard.jsx';
import Overview from './pages/dashboard/Overview.jsx';
import { MobilesAdmin, BannersAdmin, OffersAdmin } from './pages/dashboard/Content.jsx';
import OrdersAdmin from './pages/dashboard/OrdersAdmin.jsx';
import UsersAdmin from './pages/dashboard/UsersAdmin.jsx';

export default function App() {
  const location = useLocation();
  // Animate between top-level sections only, so dashboard tabs do not re-animate the whole page
  const section = location.pathname.split('/')[1] || 'home';

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={section} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/mobiles/:id" element={<Details />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/orders" element={<Orders />} />
              </Route>
              <Route element={<ProtectedRoute roles={['admin', 'moderator']} />}>
                <Route path="/dashboard" element={<Dashboard />}>
                  <Route index element={<Overview />} />
                  <Route path="mobiles" element={<MobilesAdmin />} />
                  <Route path="banners" element={<BannersAdmin />} />
                  <Route path="offers" element={<OffersAdmin />} />
                  <Route path="orders" element={<OrdersAdmin />} />
                  <Route element={<ProtectedRoute roles={['admin']} />}>
                    <Route path="users" element={<UsersAdmin />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
