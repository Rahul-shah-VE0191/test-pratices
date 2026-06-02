import { motion } from 'framer-motion';
import { useGetMyOrdersQuery } from '../../store/api/ordersApi';
import Loader from '../../components/common/Loader';

const Orders = () => {
  const { data, isLoading } = useGetMyOrdersQuery();

  if (isLoading) return <Loader />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">My Orders</h1>

      {data?.orders?.length === 0 ? (
        <div className="text-center text-gray-400 py-20">No orders found.</div>
      ) : (
        <div className="space-y-4">
          {data?.orders?.map((order) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-6"
            >
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-400">Order #{order._id.slice(-8)}</p>
                  <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                  <div className="flex gap-2 mt-3">
                    {order.orderItems.map((item, i) => (
                      <div key={i} className="w-12 h-12 rounded bg-white/5 overflow-hidden">
                        <img src={item.image || '/placeholder.png'} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold">₹{order.totalPrice.toLocaleString()}</p>
                  <span className={`inline-block mt-2 text-xs px-3 py-1 rounded-full font-medium ${
                    order.orderStatus === 'delivered' ? 'bg-green-500/20 text-green-400' :
                    order.orderStatus === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                    order.orderStatus === 'shipped' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                  </span>
                  <p className="text-xs text-gray-500 mt-2">{order.orderItems.length} item(s)</p>
                </div>
              </div>

              {/* Status Timeline */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5 overflow-x-auto">
                {['pending', 'confirmed', 'shipped', 'delivered'].map((status, i) => {
                  const isActive = ['pending', 'confirmed', 'shipped', 'delivered'].indexOf(order.orderStatus) >= i;
                  return (
                    <div key={status} className="flex items-center gap-2 flex-shrink-0">
                      <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-primary' : 'bg-white/10'}`} />
                      <span className={`text-xs ${isActive ? 'text-white' : 'text-gray-500'}`}>{status}</span>
                      {i < 3 && <div className={`w-8 h-0.5 ${isActive ? 'bg-primary' : 'bg-white/10'}`} />}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
