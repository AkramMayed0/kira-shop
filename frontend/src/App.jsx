import { AuthProvider } from './context/AuthContext'
import Admin from './pages/Admin'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Categories from './components/Categories'
import Shop from './components/Shop'
import Process from './components/Process'
import Contact from './components/Contact'
import Footer from './components/Footer'

const path = window.location.pathname

function StoreFront() {
  return (
    <>
      <Navbar />
      <Hero />
      <Marquee />
      <Categories />
      <Shop />
      <Process />
      <Contact />
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      {path === '/admin' || path === '/admin/' ? <Admin /> : <StoreFront />}
    </AuthProvider>
  )
}
