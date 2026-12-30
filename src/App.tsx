
import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import ShopLayout from './components/shop/layout'
import Login from './pages/auth/login'
import AuthLayout from './components/auth/layout'
import Register from './pages/auth/register'
import Profile from './pages/auth/profile'
import Products from './pages/admin/products'
import AdminLayout from './components/admin/AdminLayout'
import AllProducts from './pages/shop/products'
import ProductDetails from './pages/shop/productDetails'
import RoleGuard from './guards/RoleGuard'
import AdminDashboard from './pages/admin/AdminDashboard'
import Checkout from './pages/shop/Checkout'
import UserProfile from './pages/shop/UserProfile'
import Wishlist from './pages/shop/Wishlist'
import Home from './pages/shop/home'
import React from 'react'
import NotFound from './pages/shop/NotFound'
import NewProduct from './pages/admin/NewProduct'
import Cart from './pages/shop/Cart'
import AdminProfile from './pages/admin/AdminProfile'


function App() {

  const VerifyEmail = React.lazy(() => import("@/pages/auth/VerifyEmail"));
  const VerifyPhone = React.lazy(() => import("@/pages/auth/VerifyPhone"));
  const ForgotPassword = React.lazy(() => import("@/pages/auth/ForgotPassword"));

  const OrdersPage = React.lazy(() => import("@/pages/shop/Orders"));
  const ReturnsPage = React.lazy(() => import("@/pages/shop/Returns"));
  const WishlistPage = React.lazy(() => import("@/pages/shop/Wishlist"));
  const AddressesPage = React.lazy(() => import("@/pages/shop/Addresses"));
  const ReviewsPage = React.lazy(() => import("@/pages/shop/Reviews"));
  const RewardsPage = React.lazy(() => import("@/pages/shop/Rewards"));
  // const SettingsPage = React.lazy(() => import("@/pages/shop/Settings"));
  const SupportPage = React.lazy(() => import("@/pages/shop/Support"));

  const AdminProducts = React.lazy(() => import("@/pages/admin/AdminProducts"));
  const AdminOrders = React.lazy(() => import("@/pages/admin/AdminOrders"));
  const AdminReturns = React.lazy(() => import("@/pages/admin/AdminReturns"));
  const AdminWarehouses = React.lazy(() => import("@/pages/admin/AdminWarehouses"));
  const AdminCustomers = React.lazy(() => import("@/pages/admin/AdminCustomers"));
  const AdminCoupons = React.lazy(() => import("@/pages/admin/AdminCoupons"));
  const AdminBanners = React.lazy(() => import("@/pages/admin/AdminBanners"));
  const AdminSupport = React.lazy(() => import("@/pages/admin/AdminSupport"));
  const AdminSettings = React.lazy(() => import("@/pages/admin/AdminSettings"));
  const AdminProfile = React.lazy(() => import("@/pages/admin/AdminProfile"));
  
  return (
    <Routes>
      {/* default redirect to login */}
      {/* <Route path="/" element={<AuthLayout />}>
        <Route index element={<Login />} /> 
      </Route> */}
      <Route path="/" element={<Navigate to="/auth/login" />} />

      // test link stay_primary_portrait
      {/* <Route path='/products' element={<AllProducts />} /> */}
      {/* <Route path="/shop/product/:productId" element={<ProductDetails />} /> */}
      {/* <Route path="/shop/home" element={<Home />} /> */}
      // test link end

      <Route path='/auth' element={<AuthLayout />} >
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
      </Route>

      <Route element={<RoleGuard allowedRoles={["user"]} />}>
        <Route path='/shop' element={<ShopLayout />} >
          <Route path='profile/:id' element={<Profile />} />
          <Route path='profile' element={<UserProfile />} />
          <Route path="home" element={<Home />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="cart" element={<Cart />} />
          <Route path='products' element={<AllProducts />} />
          <Route path="product/:productId" element={<ProductDetails />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="returns" element={<ReturnsPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="addresses" element={<AddressesPage />} />
          <Route path="reviews" element={<ReviewsPage />} />
          <Route path="rewards" element={<RewardsPage />} />
          {/* <Route path="settings" element={<SettingsPage />} /> */}
          <Route path="support" element={<SupportPage />} />
          <Route path="verify-phone" element={<VerifyPhone />} />
        </Route>
      </Route>

      <Route element={<RoleGuard allowedRoles={["admin"]} />}>
        <Route path='/admin' element={<AdminLayout />} >

          <Route path='dashboard' element={<AdminDashboard />} />
          <Route path='profile/:id' element={<Profile />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="product/new" element={<NewProduct />} />
          <Route path="products/new" element={<NewProduct />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="returns" element={<AdminReturns />} />
          <Route path="warehouses" element={<AdminWarehouses />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="support" element={<AdminSupport />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
