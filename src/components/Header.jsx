import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="header-content">
        <h1>Vitrine Virtual</h1>
        <nav className="nav">
          <Link to="/">Início</Link>
          {user ? (
            <>
              <Link to="/admin">Administração</Link>
              <button className="btn btn-secondary" onClick={handleLogout}>
                Sair
              </button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
