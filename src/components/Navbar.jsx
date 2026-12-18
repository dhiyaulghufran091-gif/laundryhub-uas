
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const getUserData = async (session) => {
      const currentUser = session?.user ?? null;

      if (!mounted) return;

      setUser(currentUser);

      if (!currentUser) {
        setRole(null);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .single();

      if (mounted) {
        setRole(data?.role ?? null);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      getUserData(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      getUserData(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">🧺</span>
        <span>
          LaundryHub
          <strong>Express</strong>
        </span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Buka menu navigasi"
      >
        ☰
      </button>

      <div className={`navbar-links ${menuOpen ? "active" : ""}`}>
        {!user ? (
          <>
            <Link to="/" onClick={() => setMenuOpen(false)}>Beranda</Link>
            <a href="/#layanan" onClick={() => setMenuOpen(false)}>Layanan</a>
            <a href="/#cara-kerja" onClick={() => setMenuOpen(false)}>Cara Kerja</a>
            <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
            <Link
              to="/register"
              className="navbar-register"
              onClick={() => setMenuOpen(false)}
            >
              Daftar
            </Link>
          </>
        ) : (
          <>
            <Link
              to={role === "admin" ? "/admin" : "/customer"}
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </Link>

            <button className="navbar-logout" onClick={handleLogout}>
              Keluar
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
