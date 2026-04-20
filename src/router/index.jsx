import { createBrowserRouter } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

import Landing from '../pages/public/Landing';
import Catalog from '../pages/public/Catalog';
import ProductDetail from '../pages/public/ProductDetail';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';

import Cart from '../pages/client/Cart';
import Checkout from '../pages/client/Checkout';
import OrderSuccess from '../pages/client/OrderSuccess';
import Orders from '../pages/client/Orders';
import OrderDetail from '../pages/client/OrderDetail';
import Profile from '../pages/client/Profile';

import AdminDashboard from '../pages/admin/Dashboard';
import AdminProducts from '../pages/admin/Products';
import AdminOrders from '../pages/admin/Orders';
import AdminInventory from '../pages/admin/Inventory';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Landing /> },
      { path: 'catalogo', element: <Catalog /> },
      { path: 'productos/:id', element: <ProductDetail /> },
      { path: 'login', element: <Login /> },
      { path: 'registro', element: <Register /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'carrito', element: <Cart /> },
          { path: 'checkout', element: <Checkout /> },
          { path: 'pedido-exitoso/:id', element: <OrderSuccess /> },
          { path: 'pedidos', element: <Orders /> },
          { path: 'pedidos/:id', element: <OrderDetail /> },
          { path: 'perfil', element: <Profile /> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <AdminRoute><AdminLayout /></AdminRoute>,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: 'productos', element: <AdminProducts /> },
      { path: 'ordenes', element: <AdminOrders /> },
      { path: 'inventario', element: <AdminInventory /> },
    ],
  },
]);
