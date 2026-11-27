
import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import Layout from './components/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Messages from './pages/Messages'
import MyOrders from './pages/MyOrders'

function NotFound() {
  return (
    <section className="section-wrap page-section">
      <h1>That page is not in the vault.</h1>
      <a href="/">Return home</a>
    </section>
  )
}

export default function App() {
  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/shop" element={<Shop/>}/>
          <Route path="/product/:id" element={<ProductDetail/>}/>
          <Route path="/cart" element={<Cart/>}/>
          <Route path="/checkout" element={<Checkout/>}/>

          <Route path="/login" element={<Auth/>}/>
          <Route path="/register" element={<Auth mode="register"/>}/>

          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path="/my-orders" element={<MyOrders/>}/>
          <Route path="/messages" element={<Messages/>}/>

          <Route path="*" element={<NotFound/>}/>
        </Routes>
      </AnimatePresence>
    </Layout>
  )
}
