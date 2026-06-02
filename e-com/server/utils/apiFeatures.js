// Utility class for building MongoDB queries with search, filter, sort, pagination
class ApiFeatures {
  constructor(query, queryStr) {
    this.query = query;
    this.queryStr = queryStr;
  }

  // Full-text search
  search() {
    if (this.queryStr.search) {
      this.query = this.query.find({ $text: { $search: this.queryStr.search } });
    }
    return this;
  }

  // Filter by category, brand, price range, rating, discount, inStock
  filter() {
    const queryCopy = { ...this.queryStr };
    const removeFields = ['search', 'sort', 'page', 'limit', 'fields'];
    removeFields.forEach(field => delete queryCopy[field]);

    // Handle price range: price[gte]=100&price[lte]=5000
    let queryStr = JSON.stringify(queryCopy);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  // Sort
  sort() {
    if (this.queryStr.sort) {
      const sortBy = this.queryStr.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  // Pagination
  paginate() {
    const page = parseInt(this.queryStr.page, 10) || 1;
    const limit = parseInt(this.queryStr.limit, 10) || 12;
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

export default ApiFeatures;
