import { useState } from 'react'
import { AuthProvider } from './context/AuthContext'
import { CustomerAuthProvider } from './context/CustomerAuthContext'
import Admin from './pages/Admin'
import ProfilePage from './pages/ProfilePage'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Categories from './components/Categories'
import Shop from './components/Shop'
import Process from './components/Process'
import Reviews from './components/Reviews'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ProductPage from './pages/ProductPage'

const path = window.location.pathname

function StoreFront() {
  const [activeProductId, setActiveProductId] = useState(null)

  function openProduct(id) {
    setActiveProductId(id)
    window.history.pushState({ productId: id }, '', `#product-${id}`)
  }

  function closeProduct() {
    setActiveProductId(null)
    if (window.history.state?.productId) window.history.back()
  }

  useState(() => {
    const handlePopState = () => {
      if (!window.history.state?.productId) setActiveProductId(null)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  })

  return (
    <>
      <Navbar />
      <Hero />
      <Marquee />
      <Categories />
      <Shop onProductClick={openProduct} />
      <Process />
      <Reviews />
      <Contact />
      <Footer />
      {activeProductId && (
        <ProductPage productId={activeProductId} onBack={closeProduct} />
      )}
    </>
  )
}

export default function App() {
  const isAdmin   = path === '/admin' || path === '/admin/'
  const isProfile = path === '/profile' || path === '/profile/'

  return (
    <AuthProvider>
      <CustomerAuthProvider>
        {isAdmin   ? <Admin /> :
         isProfile ? <ProfilePage /> :
                     <StoreFront />}
      </CustomerAuthProvider>
    </AuthProvider>
  )
}