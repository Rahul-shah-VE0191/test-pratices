import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineAdjustments, HiOutlineSearch, HiOutlineViewGrid, HiOutlineViewList } from 'react-icons/hi';
import { useGetProductsQuery } from '../store/api/productsApi';
import ProductCard from '../components/product/ProductCard';
import Loader from '../components/common/Loader';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '-createdAt');
  const [page, setPage] = useState(1);
  const [view, setView] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useGetProductsQuery({
    search: debouncedSearch,
    sort,
    page,
    limit: 12,
    ...Object.fromEntries(searchParams),
  });

  const sortOptions = [
    { value: '-createdAt', label: 'Newest' },
    { value: 'price', label: 'Price: Low to High' },
    { value: '-price', label: 'Price: High to Low' },
    { value: '-rating', label: 'Top Rated' },
    { value: '-sold', label: 'Most Sold' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <h1 className="font-heading text-3xl font-bold">Shop</h1>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 md:w-64">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="input-field pl-10 text-sm"
            />
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input-field text-sm w-auto"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {/* View toggle */}
          <button
            onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
            className="p-3 glass-card hover:border-primary/30 transition-colors"
          >
            {view === 'grid' ? <HiOutlineViewList className="w-5 h-5" /> : <HiOutlineViewGrid className="w-5 h-5" />}
          </button>

          {/* Filter toggle (mobile) */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="md:hidden p-3 glass-card hover:border-primary/30 transition-colors"
          >
            <HiOutlineAdjustments className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}>
          <div className="glass-card p-6 space-y-6 sticky top-20">
            <div>
              <h3 className="font-heading font-semibold mb-3">Price Range</h3>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" className="input-field text-sm" />
                <input type="number" placeholder="Max" className="input-field text-sm" />
              </div>
            </div>

            <div>
              <h3 className="font-heading font-semibold mb-3">Rating</h3>
              <div className="space-y-2">
                {[4, 3, 2, 1].map((r) => (
                  <label key={r} className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                    <input type="radio" name="rating" className="accent-primary" />
                    {r}★ & above
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-heading font-semibold mb-3">Discount</h3>
              <div className="space-y-2">
                {[10, 20, 30, 50].map((d) => (
                  <label key={d} className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                    <input type="checkbox" className="accent-primary" />
                    {d}%+ off
                  </label>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input type="checkbox" className="accent-primary" />
              In Stock Only
            </label>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {isLoading ? (
            <Loader />
          ) : data?.products?.length === 0 ? (
            <div className="text-center text-gray-400 mt-20">
              <p className="text-xl">No products found</p>
              <p className="mt-2">Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div className={`grid gap-6 ${view === 'grid' ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1'}`}>
                {data?.products?.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {data?.pages > 1 && (
                <div className="flex justify-center gap-2 mt-12">
                  {[...Array(data.pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                        page === i + 1 ? 'bg-primary text-white' : 'glass-card hover:border-primary/30'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
