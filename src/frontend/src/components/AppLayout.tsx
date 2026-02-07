import { Link, useRouterState } from '@tanstack/react-router';
import { Home, List, Grid3x3, Calendar, Plus, BarChart3, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CurrencySwitcher from '@/features/currency/CurrencySwitcher';
import ThemeToggle from '@/components/ThemeToggle';
import PinLockSettingsDialog from '@/components/PinLockSettingsDialog';
import { useState } from 'react';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [pinSettingsOpen, setPinSettingsOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
                F
              </div>
              <span className="font-semibold text-lg">FinanceTracker</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              <Link to="/">
                <Button variant={isActive('/') ? 'secondary' : 'ghost'} size="sm" className="gap-2">
                  <Home className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <Link to="/entries">
                <Button variant={isActive('/entries') ? 'secondary' : 'ghost'} size="sm" className="gap-2">
                  <List className="h-4 w-4" />
                  Entries
                </Button>
              </Link>
              <Link to="/categories">
                <Button variant={isActive('/categories') ? 'secondary' : 'ghost'} size="sm" className="gap-2">
                  <Grid3x3 className="h-4 w-4" />
                  Categories
                </Button>
              </Link>
              <Link to="/calendar">
                <Button variant={isActive('/calendar') ? 'secondary' : 'ghost'} size="sm" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  Calendar
                </Button>
              </Link>
              <Link to="/reports">
                <Button variant={isActive('/reports') ? 'secondary' : 'ghost'} size="sm" className="gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Reports
                </Button>
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <CurrencySwitcher />
            </div>
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPinSettingsOpen(true)}
              className="gap-2"
            >
              <Settings className="h-4 w-4" />
            </Button>
            <Link to="/entries/add">
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Entry</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-6 md:py-8">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-around h-16 px-2">
          <Link to="/">
            <Button variant={isActive('/') ? 'secondary' : 'ghost'} size="sm" className="flex-col h-auto py-2 px-3 gap-1">
              <Home className="h-5 w-5" />
              <span className="text-xs">Home</span>
            </Button>
          </Link>
          <Link to="/entries">
            <Button variant={isActive('/entries') ? 'secondary' : 'ghost'} size="sm" className="flex-col h-auto py-2 px-3 gap-1">
              <List className="h-5 w-5" />
              <span className="text-xs">Entries</span>
            </Button>
          </Link>
          <Link to="/reports">
            <Button variant={isActive('/reports') ? 'secondary' : 'ghost'} size="sm" className="flex-col h-auto py-2 px-3 gap-1">
              <BarChart3 className="h-5 w-5" />
              <span className="text-xs">Reports</span>
            </Button>
          </Link>
          <Link to="/calendar">
            <Button variant={isActive('/calendar') ? 'secondary' : 'ghost'} size="sm" className="flex-col h-auto py-2 px-3 gap-1">
              <Calendar className="h-5 w-5" />
              <span className="text-xs">Calendar</span>
            </Button>
          </Link>
        </div>
      </nav>

      <footer className="border-t mt-12 mb-20 md:mb-0">
        <div className="container py-6 flex items-center justify-between text-sm text-muted-foreground">
          <div className="text-center flex-1">
            © 2026. Built with love using{' '}
            <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
              caffeine.ai
            </a>
          </div>
          <div className="text-xs text-muted-foreground/70">
            Kanishk Ashish Dubey
          </div>
        </div>
      </footer>

      <div className="fixed bottom-20 right-4 md:bottom-4 md:right-4 text-xs text-muted-foreground/60 pointer-events-none select-none z-40">
        Developer: Kanishk Ashish Dubey
      </div>

      <PinLockSettingsDialog open={pinSettingsOpen} onOpenChange={setPinSettingsOpen} />
    </div>
  );
}
