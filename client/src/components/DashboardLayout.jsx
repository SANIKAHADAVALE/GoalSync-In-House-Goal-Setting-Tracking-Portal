import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import MenuIcon from "@mui/icons-material/Menu";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";

function DashboardLayout({ children, title, subtitle, actions }) {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentCycle, setCurrentCycle] = useState(null);

  const fetchTopbarData = async () => {
    try {
      const [notifRes, cycleRes] = await Promise.all([
        axiosClient.get("/notifications"),
        axiosClient.get("/cycles/current"),
      ]);
      setNotifications(Array.isArray(notifRes.data) ? notifRes.data : []);
      setCurrentCycle(cycleRes.data || null);
    } catch {
      // Keep UI resilient if notification polling fails transiently
    }
  };

  useEffect(() => {
    fetchTopbarData();
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markRead = async (id) => {
    try {
      await axiosClient.put(`/notifications/read/${id}`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await axiosClient.put("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation"
              >
                <MenuIcon fontSize="small" />
              </button>
              <div>
                {title && (
                  <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-700 xl:flex">
                <EventAvailableIcon
                  sx={{ fontSize: 15 }}
                  className={currentCycle ? "text-emerald-600" : "text-amber-600"}
                />
                <span>
                  Active Cycle:{" "}
                  <strong className="text-slate-900">
                    {currentCycle?.cycleName || "None Open"}
                  </strong>
                </span>
              </div>

              {actions}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifications((prev) => !prev)}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
                  aria-label="Notifications"
                >
                  <NotificationsNoneIcon fontSize="small" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-sm font-semibold text-slate-900">
                        Notifications ({unreadCount} unread)
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                        >
                          <DoneAllIcon sx={{ fontSize: 14 }} />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-slate-500">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((item) => (
                          <div
                            key={item._id}
                            onClick={() => !item.read && markRead(item._id)}
                            className={`cursor-pointer px-4 py-3 transition hover:bg-slate-50 ${
                              item.read ? "bg-white" : "bg-blue-50/60"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900">
                                {item.title}
                              </p>
                              {!item.read && (
                                <span className="h-2 w-2 rounded-full bg-blue-600" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {item.message}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-400">
                              {new Date(item.createdAt).toLocaleString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {user && (
                <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 md:flex">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-semibold text-slate-900">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-slate-500">{user.role}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
