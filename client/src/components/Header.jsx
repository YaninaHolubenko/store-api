import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import cartIcon from "../assets/cart.svg";
import menuIcon from "../assets/menu.svg";
import Button from "./ui/Button";
import styles from "./Header.module.css";

const CartIconLink = ({ onClick }) => {
  const { count, total } = useCart();
  const label = count > 0 ? `Cart: ${count} item(s), £${total.toFixed(2)}` : "Cart";

  return (
    <Link to="/cart" aria-label={label} title={label} className={styles.cartLink} onClick={onClick}>
      <img src={cartIcon} alt="" width="22" height="22" />
      {count > 0 && <span className={styles.cartCount}>{count}</span>}
    </Link>
  );
};

const Header = () => {
  const navigate = useNavigate();
  const { user, isAuth, isAdmin, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const navLinks = (
    <>
      <CartIconLink onClick={closeMenu} />
      {isAuth ? (
        <>
          <Link to="/orders" className={styles.navLink} onClick={closeMenu}>
            Orders
          </Link>
          {isAdmin && (
            <Link to="/admin" className={styles.navLink} onClick={closeMenu}>
              Admin
            </Link>
          )}
          <Link to="/profile" className={styles.navLink} onClick={closeMenu}>
            Profile
          </Link>
          <span className={styles.greeting}>
            Hi, <strong>{user.username}</strong>
            {isAdmin && <span className={styles.adminBadge}>Admin</span>}
          </span>
          <Button size="small" onClick={handleLogout}>
            Logout
          </Button>
        </>
      ) : (
        <>
          <Link to="/login" className={styles.navLink} onClick={closeMenu}>
            Login
          </Link>
          <Button to="/register" size="small" onClick={closeMenu}>
            Register
          </Button>
        </>
      )}
    </>
  );

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          Store
        </Link>

        <div className={styles.right}>
          <div className={styles.links}>{navLinks}</div>

          <button
            type="button"
            className={styles.menuButton}
            aria-label="Menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((wasOpen) => !wasOpen)}
          >
            <img src={menuIcon} alt="" width="18" height="18" />
          </button>

          {isMenuOpen && <div className={styles.mobileMenu}>{navLinks}</div>}
        </div>
      </nav>
    </header>
  );
};

export default Header;
