import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlinePencil, HiOutlineTrash, HiOutlinePlus } from 'react-icons/hi';
import { useGetMyProductsQuery, useDeleteProductMutation } from '../../store/api/productsApi';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const Products = () => {
  const user = useSelector(selectCurrentUser);
  const isAdmin = user?.role === 'admin';
  const { data, isLoading } = useGetMyProductsQuery({ limit: 50 });
  const [deleteProduct] = useDeleteProductMutation();

  const handleDelete = async (id) => {
    if (!isAdmin) return toast.error('Only admin can delete products');
    if (window.confirm('Delete this product?')) {
      await deleteProduct(id);
      toast.success('Product deleted');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold">Product Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">
            {isAdmin ? 'All products (Admin view)' : 'Your products (Seller view)'}
          </p>
        </div>
        <Link to="/admin/products/add" className="btn-primary text-sm flex items-center gap-2">
          <HiOutlinePlus /> Add Product
        </Link>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5">
              <tr>
                <th className="text-left p-4 font-medium text-gray-400">Product</th>
                <th className="text-left p-4 font-medium text-gray-400">Price</th>
                <th className="text-left p-4 font-medium text-gray-400">Stock</th>
                <th className="text-left p-4 font-medium text-gray-400">Status</th>
                {isAdmin && <th className="text-left p-4 font-medium text-gray-400">Added By</th>}
                <th className="text-right p-4 font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.products?.map((product) => (
                <tr key={product._id} className="border-t border-white/5 hover:bg-white/5">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-white/10 overflow-hidden">
                        <img src={product.thumbnailUrl || '/placeholder.png'} alt="" className="w-full h-full object-cover" />
                      </div>
                      <span className="font-medium truncate max-w-[200px]">{product.name}</span>
                    </div>
                  </td>
                  <td className="p-4">₹{product.price.toLocaleString()}</td>
                  <td className="p-4">
                    <span className={product.countInStock > 0 ? 'text-green-400' : 'text-red-400'}>
                      {product.countInStock}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${product.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="p-4 text-gray-400 text-xs">
                      {product.createdBy?.name || 'Unknown'}
                    </td>
                  )}
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {isAdmin && (
                        <button className="p-2 hover:text-primary transition-colors"><HiOutlinePencil /></button>
                      )}
                      {isAdmin && (
                        <button onClick={() => handleDelete(product._id)} className="p-2 hover:text-red-400 transition-colors"><HiOutlineTrash /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.products?.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No products found. <Link to="/admin/products/add" className="text-primary hover:underline">Add your first product</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
