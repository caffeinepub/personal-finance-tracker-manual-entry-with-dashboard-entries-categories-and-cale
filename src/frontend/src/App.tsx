import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import DashboardPage from './pages/DashboardPage';
import EntryFormPage from './pages/EntryFormPage';
import EntriesPage from './pages/EntriesPage';
import CategoriesPage from './pages/CategoriesPage';
import CalendarPage from './pages/CalendarPage';
import ReportsPage from './pages/ReportsPage';
import AppLayout from './components/AppLayout';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';
import { CurrencyProvider } from './features/currency/CurrencyProvider';
import CurrencyOnboardingDialog from './features/currency/CurrencyOnboardingDialog';
import PinLockGate from './features/pinLock/PinLockGate';

const rootRoute = createRootRoute({
  component: () => (
    <>
      <AppLayout>
        <Outlet />
      </AppLayout>
      <Toaster />
    </>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage,
});

const entriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/entries',
  component: EntriesPage,
});

const addEntryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/entries/add',
  component: EntryFormPage,
});

const editEntryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/entries/edit/$id',
  component: EntryFormPage,
});

const categoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/categories',
  component: CategoriesPage,
});

const calendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/calendar',
  component: CalendarPage,
});

const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports',
  component: ReportsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  entriesRoute,
  addEntryRoute,
  editEntryRoute,
  categoriesRoute,
  calendarRoute,
  reportsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <CurrencyProvider>
        <PinLockGate>
          <CurrencyOnboardingDialog />
          <RouterProvider router={router} />
        </PinLockGate>
      </CurrencyProvider>
    </ThemeProvider>
  );
}
