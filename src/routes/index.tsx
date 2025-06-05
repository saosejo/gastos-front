import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { AuthPage } from '../pages/AuthPage';
import { ListPage } from '../pages/ListPage';
import { ProfilePage } from '../pages/ProfilePage';
import { ProtectedRoute } from './ProtectedRoute';
import { ExpenseListDetails } from '../components/expense/ExpenseListDetails';

export const router = createBrowserRouter([
  {
    path: '/auth',
    element: <AuthPage />
  },
  {
    path: '/auth/callback',
    element: <AuthPage />
  },
  {
    path: '/',
    element: <ProtectedRoute><Layout /></ProtectedRoute>,
    children: [
      {
        index: true,
        element: <Navigate to="/lists" replace />
      },
      {
        path: 'lists',
        element: <ListPage />
      },
      {
        path: 'lists/:listId',
        element: <ListPage />
      },
      {
        path: 'profile',
        element: <ProfilePage />
      }
    ]
  }
]);