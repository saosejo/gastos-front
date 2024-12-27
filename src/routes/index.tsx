import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { AuthPage } from '../pages/AuthPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ListPage } from '../pages/ListPage';
import { ProfilePage } from '../pages/ProfilePage';
import { ProtectedRoute } from './ProtectedRoute';
import { QuickExpensePage } from '../components/expense/ExpensePage';
import { Category } from '../types';

export const router = createBrowserRouter([
  {
    path: '/auth',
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
        path: 'dashboard',
        element: <DashboardPage />
      },
      {
        path: 'lists',
        element: <ListPage />
      },
      {
        path: 'profile',
        element: <ProfilePage />
      },
      {
        path: 'lists/:listId/quick-add-expense',
        element: <QuickExpensePage />
      }
    ]
  }
]);