import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineShoppingBag, HiOutlineHeart, HiOutlineUser, HiOutlineMenu, HiOutlineX } from 'react-icons/hi';
import { selectCartCount } from '../../store/slices/cartSlice';
import { selectIsAuthenticated, selectCurrentUser } from '../../store/slices/authSlice';
import CartDrawer from '../cart/CartDrawer';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const cartCount = useSelector(selectCartCount);
  const isAuth = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 bg-darker/80 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="font-heading text-2xl font-bold text-white">
              MERN<span className="text-primary">Shop</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-gray-300 hover:text-primary transition-colors font-medium"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              {isAuth && (
                <Link to="/wishlist" className="text-gray-300 hover:text-primary transition-colors">
                  <HiOutlineHeart className="w-6 h-6" />
                </Link>
              )}

              <button
                onClick={() => setCartOpen(true)}
                className="relative text-gray-300 hover:text-primary transition-colors"
              >
                <HiOutlineShoppingBag className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {isAuth ? (
                <Link to="/dashboard" className="text-gray-300 hover:text-primary transition-colors">
                  <HiOutlineUser className="w-6 h-6" />
                </Link>
              ) : (
                <Link to="/login" className="btn-primary text-sm py-2 px-4">
                  Login
                </Link>
              )}

              {/* Mobile toggle */}
              <button
                className="md:hidden text-gray-300"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <HiOutlineX className="w-6 h-6" /> : <HiOutlineMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-white/5 overflow-hidden"
            >
              <div className="px-4 py-4 space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="block text-gray-300 hover:text-primary py-2"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
                {isAuth && user?.role === 'admin' && (
                  <Link to="/admin" className="block text-gray-300 hover:text-primary py-2" onClick={() => setMobileOpen(false)}>
                    Admin Panel
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};

export default Navbar;
