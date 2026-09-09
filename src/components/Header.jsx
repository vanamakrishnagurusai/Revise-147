import { useState, useEffect, useRef } from "react";
import NotificationCenter from "./NotificationCenter";

export default function Header({
  user,
  onOpenAuth,
  onLogout,
  search,
  setSearch,
  theme,
  onToggleTheme,
  onToggleMenu,
  notifications = [],
  unreadNotifications = 0,
  onRefreshNotifications
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-xl border-b border-surface-container-highest/60 shadow-sm">
      <div className="h-14 px-gutter-desktop max-w-[1600px] mx-auto flex items-center justify-between gap-space-md">
        {/* Brand Logo & Mobile Menu Toggle */}
        <div className="flex items-center gap-space-xs sm:gap-space-sm cursor-pointer select-none">
          <button
            type="button"
            onClick={onToggleMenu}
            className="md:hidden p-space-2xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>

          <div
            onClick={() => (window.location.hash = "")}
            className="flex items-center gap-space-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-headline-sm shadow-sm">
              R
            </div>
            <span className="font-headline-sm text-headline-sm font-semibold tracking-tight text-on-surface">
              Revise<span className="text-primary font-bold">147</span>
            </span>
          </div>
          <span className="hidden sm:inline-flex px-space-xs py-space-2xs bg-primary-fixed text-on-primary-fixed-variant rounded text-label-xs font-label-xs font-semibold uppercase tracking-wider">
            1-4-7 Spaced
          </span>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-xl mx-auto">
          <div className="relative flex items-center w-full">
            <span className="material-symbols-outlined absolute left-space-sm text-on-surface-variant text-[18px] pointer-events-none">
              search
            </span>
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search revisions, topics, tasks... (Press ⌘K)"
              className="w-full h-9 pl-9 pr-14 bg-surface-container-low border border-surface-container-highest rounded-lg text-body-sm font-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
            <kbd className="absolute right-space-sm inline-flex items-center gap-0.5 px-space-xs py-space-2xs bg-surface-container-high border border-outline-variant/50 rounded text-label-xs font-label-xs text-on-surface-variant pointer-events-none">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-space-sm">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-space-xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-label="Toggle Theme"
          >
            <span className="material-symbols-outlined text-[20px]">
              {theme === "dark" ? "light_mode" : "dark_mode"}
            </span>
          </button>

          {/* User Notifications */}
          {user && (
            <NotificationCenter
              notifications={notifications}
              unread={unreadNotifications}
              onRefresh={onRefreshNotifications}
            />
          )}

          {/* User Profile Avatar / Auth */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-space-xs pl-space-xs border-l border-surface-container-highest focus:outline-none"
              >
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary font-bold flex items-center justify-center ring-2 ring-primary/20 hover:ring-primary transition-all text-body-sm">
                  {user.name ? user.name[0].toUpperCase() : "U"}
                </div>
                <span className="hidden md:inline-block font-body-sm text-body-sm font-medium text-on-surface">
                  {user.name}
                </span>
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                  expand_more
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface-container-lowest border border-surface-container-highest rounded-xl shadow-lg py-1 z-50">
                  <div className="px-space-md py-space-sm border-b border-surface-container-highest">
                    <p className="font-body-sm text-body-sm font-semibold text-on-surface">{user.name}</p>
                    <p className="font-label-xs text-label-xs text-on-surface-variant truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-space-md py-space-sm text-body-sm text-error hover:bg-error-container/20 flex items-center gap-space-xs transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="h-9 px-space-md bg-primary hover:bg-primary-container text-on-primary font-body-sm text-body-sm font-medium rounded-lg shadow-sm transition-all flex items-center gap-space-xs"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
