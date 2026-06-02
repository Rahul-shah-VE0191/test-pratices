import { motion } from 'framer-motion';
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation } from '../../store/api/ordersApi';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const AdminOrders = () => {
  const { data, isLoading } = useGetAllOrdersQuery({});
  const [updateStatus] = useUpdateOrderStatusMutation();

  const handleStatusChange = async (id, status) => {
    await updateStatus({ id, status });
    toast.success('Status updated');
  };

  if (isLoading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">All Orders</h1>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5">
              <tr>
                <th className="text-left p-4 font-medium text-gray-400">Order ID</th>
                <th className="text-left p-4 font-medium text-gray-400">Customer</th>
                <th className="text-left p-4 font-medium text-gray-400">Total</th>
                <th className="text-left p-4 font-medium text-gray-400">Payment</th>
                <th className="text-left p-4 font-medium text-gray-400">Status</th>
                <th className="text-left p-4 font-medium text-gray-400">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.orders?.map((order) => (
                <tr key={order._id} className="border-t border-white/5 hover:bg-white/5">
                  <td className="p-4 font-mono text-xs">{order._id.slice(-8)}</td>
                  <td className="p-4">{order.user?.name || 'N/A'}</td>
                  <td className="p-4 font-bold">₹{order.totalPrice.toLocaleString()}</td>
                  <td className="p-4">{order.paymentMethod}</td>
                  <td className="p-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="bg-dark border border-white/10 rounded px-2 py-1 text-xs"
                    >
                      {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
