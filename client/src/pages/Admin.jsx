import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/authStore';
import { api } from '../lib/api';
import toast from 'react-hot-toast';
import Field from '../components/Field';
import Panel from '../components/Panel';
import Badge, { ORDER_STATUS_TONE } from '../components/Badge';

const BLANK_FORM = {
  name: '', description: '', price: '', discountPrice: '', category: '',
  stock: '0', tags: '', isPremium: false, isNew: false, isGift: false,
  composition: '', size: '',
};

const checkboxClass =
  'w-4 h-4 bg-charcoal-800 border border-ivory-100/20 rounded checked:bg-gold checked:border-gold-ink focus-visible:ring-2 focus-visible:ring-gold-ink/50 focus:ring-offset-0 cursor-pointer';

const Admin = () => {
  const { t } = useTranslation();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('products');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(BLANK_FORM);

  const TABS = [
    { id: 'products', label: t('admin.products') },
    { id: 'orders', label: t('admin.orders') },
    { id: 'categories', label: t('admin.categories') },
  ];

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => api.get('/products?limit=50'),
    enabled: activeTab === 'products',
  });

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => api.get('/orders'),
    enabled: activeTab === 'orders',
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => api.get('/categories'),
  });

  const products = productsData?.data?.products || [];
  const orders = ordersData?.data?.orders || [];
  const categories = categoriesData?.data?.categories || [];

  const resetForm = () => {
    setProductForm(BLANK_FORM);
    setShowAddForm(false);
    setEditingProduct(null);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      discountPrice: product.discountPrice != null ? String(product.discountPrice) : '',
      category: product.category?._id || product.category || '',
      stock: String(product.stock ?? '0'),
      tags: (product.tags || []).join(', '),
      isPremium: !!product.isPremium,
      isNew: !!product.isNew,
      isGift: !!product.isGift,
      composition: product.composition || '',
      size: product.size || '',
    });
    setShowAddForm(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: parseFloat(productForm.price),
        discountPrice: productForm.discountPrice ? parseFloat(productForm.discountPrice) : undefined,
        stock: parseInt(productForm.stock),
        tags: productForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
        toast.success(t('admin.productUpdated'));
      } else {
        await api.post('/products', payload);
        toast.success(t('admin.productCreated'));
      }
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err) {
      toast.error(err.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm(t('admin.confirmDelete'))) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success(t('admin.productDeleted'));
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    } catch (err) {
      toast.error(err.message || 'Failed to update order');
    }
  };

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="section-subheading mb-3">{t('admin.subtitle')}</p>
          <h1 className="section-heading">{t('admin.title')}</h1>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-ivory-100/5 mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              className={`px-6 py-3 text-sm uppercase tracking-[0.15em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
                activeTab === tab.id ? 'text-gold-ink border-b-2 border-gold-ink' : 'text-tertiary hover:text-ivory-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm text-tertiary">{products.length} {t('admin.products')}</p>
              <button
                onClick={() => (showAddForm ? resetForm() : setShowAddForm(true))}
                className="btn-outline text-xs flex items-center gap-2"
              >
                <HiOutlinePlus className="w-4 h-4" />
                {showAddForm ? t('admin.cancel') : t('admin.addProduct')}
              </button>
            </div>

            {/* Product Form */}
            {showAddForm && (
              <Panel tone="subtle" as="form" onSubmit={handleProductSubmit} className="mb-8 space-y-4">
                <h3 className="section-subheading mb-4">
                  {editingProduct ? t('admin.editProduct') : t('admin.newProduct')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field
                    label={t('admin.productName')}
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    required
                  />
                  <Field
                    label={t('admin.price')}
                    type="number"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    required
                  />
                  <Field
                    label={`${t('admin.discountPrice')} (${t('common.optional', 'optional')})`}
                    type="number"
                    value={productForm.discountPrice}
                    onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                  />
                  <Field
                    label={t('admin.stock')}
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  />
                  <Field
                    label={t('admin.selectCategory')}
                    as="select"
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    required
                  >
                    <option value="">{t('admin.selectCategory')}</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </Field>
                  <Field
                    label={`${t('admin.tags')} (${t('common.commaSeparated', 'comma separated')})`}
                    value={productForm.tags}
                    onChange={(e) => setProductForm({ ...productForm, tags: e.target.value })}
                  />
                  <Field
                    label={`${t('product.composition')} (${t('common.optional', 'optional')})`}
                    value={productForm.composition}
                    onChange={(e) => setProductForm({ ...productForm, composition: e.target.value })}
                  />
                  <Field
                    label={`${t('product.size')} (${t('common.optional', 'optional')})`}
                    value={productForm.size}
                    onChange={(e) => setProductForm({ ...productForm, size: e.target.value })}
                  />
                  <div className="md:col-span-2">
                    <Field
                      label={t('admin.description')}
                      as="textarea"
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      required
                      rows={3}
                      className="resize-none"
                    />
                  </div>
                  <div className="md:col-span-2 flex gap-6">
                    <label className="flex items-center gap-2 text-sm text-secondary">
                      <input type="checkbox" checked={productForm.isPremium} onChange={(e) => setProductForm({ ...productForm, isPremium: e.target.checked })} className={checkboxClass} />
                      {t('catalog.premium')}
                    </label>
                    <label className="flex items-center gap-2 text-sm text-secondary">
                      <input type="checkbox" checked={productForm.isNew} onChange={(e) => setProductForm({ ...productForm, isNew: e.target.checked })} className={checkboxClass} />
                      {t('catalog.newArrivals')}
                    </label>
                    <label className="flex items-center gap-2 text-sm text-secondary">
                      <input type="checkbox" checked={productForm.isGift} onChange={(e) => setProductForm({ ...productForm, isGift: e.target.checked })} className={checkboxClass} />
                      {t('catalog.giftIdeas')}
                    </label>
                  </div>
                </div>
                <button type="submit" className="btn-primary text-sm">
                  {editingProduct ? t('admin.updateProduct') : t('admin.createProduct')}
                </button>
              </Panel>
            )}

            {/* Products Table */}
            {productsLoading ? (
              <div className="space-y-3 animate-pulse">
                {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-charcoal-800 rounded" />)}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ivory-100/5">
                      <th className="text-left py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs">{t('admin.product')}</th>
                      <th className="text-left py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs hidden md:table-cell">{t('admin.price')}</th>
                      <th className="text-left py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs hidden md:table-cell">{t('admin.stock')}</th>
                      <th className="text-right py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs">{t('admin.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product._id} className="border-b border-ivory-100/5 hover:bg-ivory-100/[0.02]">
                        <td className="py-3 px-4">
                          <p className="text-ivory-100">{product.name}</p>
                          <p className="text-xs text-tertiary">{product.category?.name}</p>
                        </td>
                        <td className="py-3 px-4 text-secondary hidden md:table-cell">
                          {product.discountPrice || product.price} {t('common.so\'m')}
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell">
                          <span className={`text-xs ${product.stock > 0 ? 'text-success' : 'text-burgundy'}`}>{product.stock}</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEditProduct(product)}
                              aria-label={`${t('account.edit')} ${product.name}`}
                              className="p-1.5 text-tertiary hover:text-gold-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm"
                            >
                              <HiOutlinePencilSquare className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              aria-label={`${t('common.delete', 'Delete')} ${product.name}`}
                              className="p-1.5 text-tertiary hover:text-burgundy transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm"
                            >
                              <HiOutlineTrash className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            {ordersLoading ? (
              <div className="space-y-3 animate-pulse">
                {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-charcoal-800 rounded" />)}
              </div>
            ) : orders.length === 0 ? (
              <p className="text-tertiary text-center py-10">{t('admin.noOrders')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ivory-100/5">
                      <th className="text-left py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs">{t('admin.product')}</th>
                      <th className="text-left py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs hidden md:table-cell">{t('admin.customer')}</th>
                      <th className="text-left py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs hidden md:table-cell">{t('admin.total')}</th>
                      <th className="text-left py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs">{t('admin.status')}</th>
                      <th className="text-right py-3 px-4 text-tertiary font-normal uppercase tracking-[0.1em] text-xs">{t('admin.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id} className="border-b border-ivory-100/5 hover:bg-ivory-100/[0.02]">
                        <td className="py-3 px-4">
                          <p className="text-ivory-100 text-xs font-mono">{order.orderNumber}</p>
                          <p className="text-xs text-tertiary">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="py-3 px-4 text-secondary hidden md:table-cell">
                          <p>{order.customerInfo?.name}</p>
                          <p className="text-xs text-tertiary">{order.customerInfo?.email}</p>
                        </td>
                        <td className="py-3 px-4 text-gold-ink hidden md:table-cell">{order.total?.toLocaleString()} {t('common.so\'m')}</td>
                        <td className="py-3 px-4">
                          <Badge tone={ORDER_STATUS_TONE[order.status] || 'neutral'}>
                            {t(`orders.status.${order.status}`, order.status)}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <label className="sr-only" htmlFor={`order-status-${order._id}`}>{t('admin.status')}</label>
                          <select
                            id={`order-status-${order._id}`}
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                            className="text-xs bg-charcoal-800 border border-ivory-100/10 text-ivory-100 px-2 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 focus:border-gold-ink/50 cursor-pointer"
                          >
                            <option value="pending">{t('orders.status.pending')}</option>
                            <option value="confirmed">{t('orders.status.confirmed')}</option>
                            <option value="processing">{t('orders.status.processing')}</option>
                            <option value="delivered">{t('orders.status.delivered')}</option>
                            <option value="cancelled">{t('orders.status.cancelled')}</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <div>
            <p className="text-sm text-tertiary mb-6">{categories.length} {t('admin.categoriesCount')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <Panel key={cat._id} tone="subtle" className="p-5">
                  <h3 className="font-elegant text-lg text-ivory-100 mb-1">{cat.name}</h3>
                  <p className="text-xs text-tertiary">{cat.slug}</p>
                  {cat.description && <p className="text-sm text-secondary mt-2">{cat.description}</p>}
                </Panel>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
