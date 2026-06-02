import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCreateProductMutation } from '../../store/api/productsApi';
import toast from 'react-hot-toast';

const AddProduct = () => {
  const navigate = useNavigate();
  const [createProduct, { isLoading }] = useCreateProductMutation();
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', discountPrice: '', countInStock: '',
    category: '', brand: '', tags: '', isFeatured: false,
  });
  const [images, setImages] = useState([]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, val]) => {
        if (key === 'tags') data.append(key, JSON.stringify(val.split(',').map(t => t.trim())));
        else data.append(key, val);
      });
      images.forEach((img) => data.append('images', img));

      await createProduct(data).unwrap();
      toast.success('Product created!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to create product');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">Add Product</h1>

      <motion.form onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Product Name *</label>
            <input name="name" required className="input-field" value={formData.name} onChange={handleChange} />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Brand</label>
            <input name="brand" className="input-field" value={formData.brand} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-400 block mb-1">Description *</label>
          <textarea name="description" required rows={4} className="input-field resize-none" value={formData.description} onChange={handleChange} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Price (₹) *</label>
            <input name="price" type="number" required className="input-field" value={formData.price} onChange={handleChange} />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Discount Price</label>
            <input name="discountPrice" type="number" className="input-field" value={formData.discountPrice} onChange={handleChange} />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Stock *</label>
            <input name="countInStock" type="number" required className="input-field" value={formData.countInStock} onChange={handleChange} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Category ID *</label>
            <input name="category" required className="input-field" value={formData.category} onChange={handleChange} />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Tags (comma-separated)</label>
            <input name="tags" className="input-field" value={formData.tags} onChange={handleChange} placeholder="electronics, premium" />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="text-sm text-gray-400 block mb-1">Product Images (max 5)</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setImages(Array.from(e.target.files).slice(0, 5))}
            className="input-field file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-primary file:text-white file:cursor-pointer"
          />
          {images.length > 0 && (
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <div key={i} className="w-16 h-16 rounded bg-white/10 overflow-hidden">
                  <img src={URL.createObjectURL(img)} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="accent-primary" />
          <span className="text-sm">Featured Product</span>
        </label>

        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Creating...' : 'Create Product'}
        </button>
      </motion.form>
    </div>
  );
};

export default AddProduct;
