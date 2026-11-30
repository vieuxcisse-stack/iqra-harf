import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Learn } from './pages/Learn';
import { LessonPage } from './pages/Lesson';
import { Alphabet } from './pages/Alphabet';
import { ReadIndex, ReadSurah } from './pages/Read';
import { ProgressPage } from './pages/Progress';
import { ReviewPage } from './pages/Review';
import { About } from './pages/About';
import { NotFound } from './pages/NotFound';
import { AuthPage } from './pages/Auth';
import { ProfilePage } from './pages/Profile';
import { TajwidPage } from './pages/Tajwid';
import { NotebookPage } from './pages/Notebook';
import { SupportPage } from './pages/Support';
import { TermsPage } from './pages/Terms';

export const routes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/lecons', element: <Learn /> },
      { path: '/lecons/:id', element: <LessonPage /> },
      { path: '/alphabet', element: <Alphabet /> },
      { path: '/lire', element: <ReadIndex /> },
      { path: '/lire/:n', element: <ReadSurah /> },
      { path: '/tajwid', element: <TajwidPage /> },
      { path: '/regles', element: <Navigate to="/tajwid" replace /> },
      { path: '/progres', element: <ProgressPage /> },
      { path: '/revision', element: <ReviewPage /> },
      { path: '/a-propos', element: <About /> },
      { path: '/carnet', element: <NotebookPage /> },
      { path: '/notebook', element: <Navigate to="/carnet" replace /> },
      { path: '/support', element: <SupportPage /> },
      { path: '/aide', element: <Navigate to="/support" replace /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '/conditions', element: <Navigate to="/terms" replace /> },
      { path: '/auth', element: <AuthPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/profil', element: <ProfilePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

const router = createBrowserRouter(routes);

export function App() {
  return <RouterProvider router={router} />;
}
