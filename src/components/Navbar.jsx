import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCartStore } from '../store/cartStore'
import { useUser } from '../../service/users/hook/useUser'

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { getCartCount, openCart } = useCartStore()
  const { getUser, logout } = useUser()
  const user = getUser()
  const isAuthenticated = !!user
  const cartCount = getCartCount()
  const [showUserMenu, setShowUserMenu] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
    setShowUserMenu(false)
  }

  const navLinks = [
   
    { name: 'Home', path: '/' },
    { name: 'Explore', path: '/restaurants' },
  ]

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled ? 'bg-surface-container-low/90 backdrop-blur-3xl shadow-2xl' : 'bg-transparent'
      }`}>
        <div className="flex justify-between items-center px-6 md:px-12 h-20 max-w-[1920px] mx-auto">
          <Link to="/" className="group">
            <div className="text-2xl md:text-3xl font-black tracking-tighter">
              <span className="gradient-text">GRAFIX</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex gap-8 lg:gap-12 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`font-headline font-bold transition-all duration-300 ${
                  location.pathname === link.path 
                    ? 'text-primary-container' 
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4 md:gap-6">
            <button className="relative p-2 rounded-full hover:bg-white/5 transition-all group">
              <span className="material-symbols-outlined text-white/70 group-hover:text-primary-container transition-colors">
                notifications
              </span>
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary-container rounded-full animate-pulse" />
            </button>

            <button 
              onClick={openCart}
              className="relative p-2 rounded-full hover:bg-white/5 transition-all group"
            >
              <span className="material-symbols-outlined text-white/70 group-hover:text-primary-container transition-colors">
                shopping_cart
              </span>
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-primary-container text-white text-xs font-bold rounded-full flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>

            {/* Auth Buttons or User Menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 rounded-full border-2 border-primary-container/30 hover:border-primary-container transition-all"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-primary-container to-tertiary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-lg">person</span>
                  </div>
                  <span className="text-white/80 text-sm hidden lg:block mr-2">
                    {user?.name?.split(' ')[0] || 'User'}
                  </span>
                </button>
                
                {/* Dropdown Menu */}
                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-48 glass-card rounded-xl overflow-hidden shadow-2xl z-50"
                    >
                      <Link to="/profile" onClick={() => setShowUserMenu(false)}>
                        <div className="px-4 py-3 hover:bg-white/5 transition-colors flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm">person</span>
                          <span>My Profile</span>
                        </div>
                      </Link>
                      <Link to="/orders" onClick={() => setShowUserMenu(false)}>
                        <div className="px-4 py-3 hover:bg-white/5 transition-colors flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm">receipt_long</span>
                          <span>My Orders</span>
                        </div>
                      </Link>
                      <Link to="/addresses" onClick={() => setShowUserMenu(false)}>
                        <div className="px-4 py-3 hover:bg-white/5 transition-colors flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm">location_on</span>
                          <span>Addresses</span>
                        </div>
                      </Link>
                      <div className="border-t border-white/10" />
                      <button onClick={handleLogout} className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors flex items-center gap-2 text-error">
                        <span className="material-symbols-outlined text-sm">logout</span>
                        <span>Logout</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login">
                  <button className="px-4 py-2 rounded-full bg-primary-container/20 text-primary-container font-bold text-sm hover:bg-primary-container/30 transition-all">
                    Sign In
                  </button>
                </Link>
                <Link to="/signup">
                  <button className="px-4 py-2 rounded-full bg-primary-container text-white font-bold text-sm hover:bg-primary-container/90 transition-all">
                    Sign Up
                  </button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full hover:bg-white/5 transition-all"
            >
              <span className="material-symbols-outlined text-white/70">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-0 right-0 z-40 bg-surface-container/95 backdrop-blur-3xl shadow-2xl md:hidden"
          >
            <div className="flex flex-col p-6 space-y-4">
              <div className="relative mb-4">
                <input
                  type="text"
                  placeholder="Search culinary magic..."
                  className="w-full bg-surface-container-highest/50 border border-white/10 rounded-full px-6 py-3 text-sm focus:ring-2 focus:ring-secondary/40 outline-none"
                />
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-white/40">
                  search
                </span>
              </div>
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-headline font-bold text-white/70 hover:text-primary-container py-3 border-b border-white/10"
                >
                  {link.name}
                </Link>
              ))}
              {!isAuthenticated && (
                <div className="flex gap-4 pt-4">
                  <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full py-3 rounded-full bg-primary-container/20 text-primary-container font-bold">
                      Sign In
                    </button>
                  </Link>
                  <Link to="/signup" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full py-3 rounded-full bg-primary-container text-white font-bold">
                      Sign Up
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar