import { useState } from "react";
import logo from "../assets/logo.png";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const [active, setActive] = useState(false);
  const [cls, setCls] = useState("inactive");
  const { user, logout } = useAuth();

  function openNav() {
    setActive(true);
    setCls("active");
  }
  function closeNav() {
    setActive(false);
    setCls("inactive");
  }

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  return (
    <nav>
      <a href="/">
        <img src={logo} alt="Logo" />
      </a>
      <ul className={cls}>
        <li>
          <a href="/">Home</a>
        </li>
        <li>
          <a href="/find">Find item</a>
        </li>
        <li>
          <a href="/post">Post item</a>
        </li>
        {user ? (
          <>
            <li className="nav-user-greet" style={{ margin: "20px" }}>
              <span style={{ color: "white", marginRight: "10px" }}>
                Hi, {user.name.split(" ")[0]}
              </span>
            </li>
            <li>
              <a href="/" onClick={handleLogout} style={{ cursor: "pointer" }}>
                Logout
              </a>
            </li>
          </>
        ) : (
          <li>
            <a href="/login">Login</a>
          </li>
        )}
      </ul>
      {active ? (
        <button className="menu-container" onClick={closeNav}>
          <CloseIcon className="menu close" />
        </button>
      ) : (
        <button className="menu-container" onClick={openNav}>
          <MenuIcon className="menu" />
        </button>
      )}
    </nav>
  );
}
export default Navbar;
