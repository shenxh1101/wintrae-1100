import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Dashboard from '@/pages/Dashboard';
import Scan from '@/pages/Scan';
import Rules from '@/pages/Rules';
import Dedupe from '@/pages/Dedupe';
import Anomaly from '@/pages/Anomaly';
import Preview from '@/pages/Preview';
import Execute from '@/pages/Execute';
import Report from '@/pages/Report';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'scan', element: <Scan /> },
      { path: 'rules', element: <Rules /> },
      { path: 'dedupe', element: <Dedupe /> },
      { path: 'anomaly', element: <Anomaly /> },
      { path: 'preview', element: <Preview /> },
      { path: 'execute', element: <Execute /> },
      { path: 'report', element: <Report /> },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
];

export const router = createBrowserRouter(routes);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
