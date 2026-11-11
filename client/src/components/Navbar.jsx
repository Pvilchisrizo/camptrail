import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <nav aria-label="Main navigation">
        <Link to="/" className="brand">
          CampTrail
        </Link>

        <div className="nav-links">
          <Link to="/">Programs</Link>

          {!user && (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </>
          )}

          {user && user.role === "parent" && (
            <Link to="/dashboard">My dashboard</Link>
          )}
          {user && user.role === "admin" && <Link to="/admin">Admin</Link>}

          {user && (
            <button
              type="button"
              className="link-button"
              onClick={handleLogout}
            >
              Log out ({user.name})
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
