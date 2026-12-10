import Register from './pages/Register/register.jsx';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import AuthProvider from './context/AuthProvider.jsx';
import ProtectedRoute from './components/protectedRoute/protectedRoute.jsx';
import Layout from './components/layout/layout.jsx';
import Home from './pages/Home/home.jsx';
import Catalog from './pages/Catalog/catalog.jsx';
import About from './pages/About/about.jsx';
import Recipe from './pages/Recipe/recipe.jsx';
import Saved from './pages/Saved/saved.jsx';
import Login from './pages/Login/login.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'catalog', element: <Catalog /> },
          { path: 'recipe/:id', element: <Recipe /> },
          { path: 'saved', element: <Saved /> },
        ],
      },
    ],
  },
  { path: '/login', element: <Login /> },
  { path: 'register', element: <Register /> },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
