import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Bell, LogIn, LogOut, MapPin, Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import AddCustomerForm from "./components/AddCustomerForm";
import CustomerList from "./components/CustomerList";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLoggedIn = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const initials = isLoggedIn
    ? identity.getPrincipal().toString().slice(0, 2).toUpperCase()
    : "?";

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-xs">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <MapPin className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-foreground text-base tracking-tight">
            LocateTrack
          </span>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {["Dashboard", "Locations", "Reports"].map((item) => (
            <span
              key={item}
              className={
                item === "Dashboard"
                  ? "px-3 py-1.5 text-sm font-semibold text-primary border-b-2 border-primary"
                  : "px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              }
            >
              {item}
            </span>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="w-8 h-8 hidden md:flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Bell className="w-4 h-4" />
          </button>

          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                  {initials}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={clear}
                className="text-xs h-8"
                data-ocid="header.secondary_button"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={login}
              disabled={isLoggingIn}
              className="text-xs h-8"
              data-ocid="header.primary_button"
            >
              <LogIn className="w-3.5 h-3.5 mr-1.5" />
              <span>{isLoggingIn ? "Signing in..." : "Login"}</span>
            </Button>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="md:hidden w-8 h-8 flex items-center justify-center rounded text-muted-foreground"
            onClick={() => setMenuOpen((v) => !v)}
            data-ocid="header.toggle"
          >
            {menuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-3 flex flex-col gap-1">
          {["Dashboard", "Locations", "Reports"].map((item) => (
            <span
              key={item}
              className={
                item === "Dashboard"
                  ? "px-2 py-2 text-sm font-semibold text-primary"
                  : "px-2 py-2 text-sm text-muted-foreground"
              }
            >
              {item}
            </span>
          ))}
        </div>
      )}
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster position="top-right" richColors />
      <Header />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Customer Locations
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage and track your customer locations in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <AddCustomerForm />
            <CustomerList />
          </div>
        </motion.div>
      </main>

      <footer className="text-center py-5 px-4 text-xs text-muted-foreground border-t border-border">
        &copy; {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
        {" · "}
        <span className="hover:text-foreground cursor-pointer transition-colors">
          Privacy Policy
        </span>
        {" | "}
        <span className="hover:text-foreground cursor-pointer transition-colors">
          Terms of Service
        </span>
      </footer>
    </div>
  );
}
