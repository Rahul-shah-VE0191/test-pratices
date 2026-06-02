import { motion } from 'framer-motion';
import { HiOutlineCurrencyRupee, HiOutlineShoppingBag, HiOutlineUsers, HiOutlineCube } from 'react-icons/hi';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  // In production, fetch from /api/admin/dashboard
  const stats = [
    { label: 'Total Revenue', value: '₹0', icon: HiOutlineCurrencyRupee, color: 'text-green-400' },
    { label: 'Total Orders', value: '0', icon: HiOutlineShoppingBag, color: 'text-blue-400' },
    { label: 'Total Users', value: '0', icon: HiOutlineUsers, color: 'text-purple-400' },
    { label: 'Products', value: '0', icon: HiOutlineCube, color: 'text-yellow-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading text-3xl font-bold">Admin Dashboard</h1>
        <Link to="/admin/products/add" className="btn-primary text-sm">+ Add Product</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6"
          >
            <stat.icon className={`w-8 h-8 ${stat.color}`} />
            <p className="text-2xl font-bold mt-3">{stat.value}</p>
            <p className="text-gray-400 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link to="/admin/products" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="font-medium">Manage Products</p>
        </Link>
        <Link to="/admin/orders" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="font-medium">Manage Orders</p>
        </Link>
        <Link to="/admin/users" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="font-medium">Manage Users</p>
        </Link>
        <Link to="/admin/products/add" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="font-medium">Add Product</p>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="glass-card p-6">
        <h2 className="font-heading text-xl font-bold mb-4">Recent Orders</h2>
        <p className="text-gray-400">No orders yet.</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
