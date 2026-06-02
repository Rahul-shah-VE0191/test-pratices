import { Link } from 'react-router-dom';
import { HiOutlineMail } from 'react-icons/hi';
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-dark border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-heading text-2xl font-bold mb-4">
              MERN<span className="text-primary">Shop</span>
            </h3>
            <p className="text-gray-400 text-sm">
              Your futuristic shopping destination. Premium products, amazing deals.
            </p>
            <div className="flex space-x-4 mt-4">
              <FaFacebook className="w-5 h-5 text-gray-400 hover:text-primary cursor-pointer transition-colors" />
              <FaTwitter className="w-5 h-5 text-gray-400 hover:text-primary cursor-pointer transition-colors" />
              <FaInstagram className="w-5 h-5 text-gray-400 hover:text-primary cursor-pointer transition-colors" />
              <FaYoutube className="w-5 h-5 text-gray-400 hover:text-primary cursor-pointer transition-colors" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/shop" className="hover:text-primary transition-colors">Shop</Link></li>
              <li><Link to="/orders" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><Link to="/wishlist" className="hover:text-primary transition-colors">Wishlist</Link></li>
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-heading font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Returns</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-heading font-semibold mb-4">Newsletter</h4>
            <p className="text-gray-400 text-sm mb-3">Get 10% off your first order!</p>
            <div className="flex">
              <input
                type="email"
                placeholder="your@email.com"
                className="input-field rounded-r-none text-sm"
              />
              <button className="bg-primary hover:bg-red-600 px-4 rounded-r-lg transition-colors">
                <HiOutlineMail className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} MERN Shop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
