import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../auth/hooks/useAuth";
import "./Sidebar.scss";

const navigationItems = [
  { label: "Home", icon: "ri-home-4-line", path: "/home" },
  { label: "Search", icon: "ri-search-line", action: "search" },
  { label: "Explore", icon: "ri-compass-3-line", action: "explore" },
  { label: "Reels", icon: "ri-video-line", action: "reels" },
  { label: "Messages", icon: "ri-message-3-line", action: "messages" },
  { label: "Notifications", icon: "ri-heart-line", action: "notifications" },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { handleLogout } = useAuth();
  const [activePanel, setActivePanel] = useState(null);

  const togglePanel = (panel) => {
    setActivePanel((current) => (current === panel ? null : panel));
  };

  return (
    <>
      <aside className="sidebar">
        <Link className="icon-top" to="/home" aria-label="Instagram home">
          <i className="ri-instagram-line" />
          <span className="sidebar-brand">Instagram</span>
        </Link>

        <nav className="all-icons" aria-label="Main navigation">
          {navigationItems.map((item) => {
            const isActive = item.path === location.pathname;

            if (item.path || item.action === "reels") {
              const path = item.path || "/reels";
              const active = item.action === "reels"
                ? location.pathname === "/reels"
                : isActive;

              return (
                <Link
                  className={`sidebar-icon ${active ? "active" : ""}`}
                  key={item.label}
                  to={path}
                >
                  <i className={item.icon} />
                  <span className="tooltip-text">{item.label}</span>
                </Link>
              );
            }

            return (
              <button
                className={`sidebar-icon ${activePanel === item.action ? "active" : ""}`}
                key={item.label}
                type="button"
                onClick={() => togglePanel(item.action)}
              >
                <i className={item.icon} />
                <span className="tooltip-text">{item.label}</span>
              </button>
            );
          })}

          <Link className="sidebar-icon" to="/create-post">
            <i className="ri-add-box-line" />
            <span className="tooltip-text">Create</span>
          </Link>
          <Link
            className={`sidebar-icon ${location.pathname === "/profile" ? "active" : ""}`}
            to="/profile"
          >
            <i className="ri-account-circle-line" />
            <span className="tooltip-text">Profile</span>
          </Link>
          <button
            className="sidebar-icon logout-button"
            type="button"
            onClick={async () => {
              await handleLogout();
              navigate("/login", { replace: true });
            }}
          >
            <i className="ri-logout-box-r-line" />
            <span className="tooltip-text">Log out</span>
          </button>
        </nav>
      </aside>

      {activePanel && (
        <div className="sidebar-panel" role="status">
          <div className="sidebar-panel-header">
            <h2>{activePanel[0].toUpperCase() + activePanel.slice(1)}</h2>
            <button type="button" onClick={() => setActivePanel(null)} aria-label="Close panel">
              <i className="ri-close-line" />
            </button>
          </div>
          {activePanel === "search" ? (
            <input className="sidebar-search" type="search" placeholder="Search" autoFocus />
          ) : (
            <p>This space is ready for your {activePanel}.</p>
          )}
        </div>
      )}
    </>
  );
};

export default Sidebar;
