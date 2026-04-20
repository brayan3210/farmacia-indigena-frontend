import api from './axios';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  logout:   ()     => api.post('/auth/logout'),
  me:       ()     => api.get('/auth/me'),
};

export const productsApi = {
  list:       (params) => api.get('/products', { params }),
  get:        (id)     => api.get(`/products/${id}`),
  categories: ()       => api.get('/products/categories'),
};

export const cartApi = {
  get:    ()            => api.get('/cart'),
  add:    (data)        => api.post('/cart/items', data),
  update: (id, data)    => api.put(`/cart/items/${id}`, data),
  remove: (id)          => api.delete(`/cart/items/${id}`),
  clear:  ()            => api.delete('/cart'),
};

export const ordersApi = {
  list:  (params) => api.get('/orders', { params }),
  get:   (id)     => api.get(`/orders/${id}`),
  store: (data)   => api.post('/orders', data),
  pay:   (id, d)  => api.post(`/orders/${id}/pay`, d),
};

export const profileApi = {
  get:    ()     => api.get('/profile'),
  update: (data) => api.put('/profile', data),
};

export const adminApi = {
  dashboard:         ()          => api.get('/admin/dashboard'),
  products:          (p)         => api.get('/admin/products', { params: p }),
  createProduct:     (d)         => api.post('/admin/products', d),
  updateProduct:     (id, d)     => api.put(`/admin/products/${id}`, d),
  deleteProduct:     (id)        => api.delete(`/admin/products/${id}`),
  uploadProductImage:(id, file)  => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post(`/admin/products/${id}/image`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  adminCategories:   ()          => api.get('/admin/products/categories'),
  orders:          (p)           => api.get('/admin/orders', { params: p }),
  updateOrder:     (id, d)       => api.put(`/admin/orders/${id}`, d),
  inventory:       (p)           => api.get('/admin/inventory', { params: p }),
  adjustInventory: (d)           => api.post('/admin/inventory/adjust', d),
  lowStock:        ()            => api.get('/admin/inventory/low-stock'),
};
