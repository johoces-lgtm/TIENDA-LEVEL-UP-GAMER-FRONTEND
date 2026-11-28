import React, { useContext } from 'react';

import {
  Link,
  NavLink,
  useNavigate
} from 'react-router-dom';

import { CartContext } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Dropdown } from 'react-bootstrap';

export const Header = () => {

  const {
    totalItems,
    limpiarCarrito
  } = useContext(CartContext);

  const {
    usuario,
    autenticado,
    cargandoSesion,
    tieneRol,
    cerrarSesion
  } = useAuth();

  const navigate = useNavigate();

  const esVendedor = tieneRol('VENDEDOR');
  const esAdmin = tieneRol('ADMIN');

  const handleCerrarSesion = () => {
    cerrarSesion();
    limpiarCarrito();
    navigate('/login');
  };

  const estiloEnlace = ({ isActive }) =>
    `nav-link ${isActive
      ? 'active bg-info text-dark fw-bold'
      : 'text-light'
    }`;

  return (
    <header className="bg-dark text-white py-3 border-bottom border-secondary sticky-top">

      <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">

        <Link
          to={esVendedor ? '/catalogo' : '/'}
          className="d-flex align-items-center gap-2 text-decoration-none"
        >
          <span className="fs-3">🎮</span>

          <h1 className="h4 mb-0 text-info fw-bold">
            LEVEL-UP GAMER
          </h1>
        </Link>

        {!cargandoSesion && (

          <nav className="d-flex flex-wrap align-items-center gap-2">

            <ul className="nav nav-pills gap-1 mb-0">

              {!esVendedor && (
                <li className="nav-item">
                  <NavLink
                    to="/"
                    end
                    className={estiloEnlace}
                  >
                    Inicio
                  </NavLink>
                </li>
              )}

              <li className="nav-item">
                <NavLink
                  to="/catalogo"
                  className={estiloEnlace}
                >
                  {esVendedor ? 'Productos' : 'Catálogo'}
                </NavLink>
              </li>

              {!esVendedor && (
                <>
                  <li className="nav-item">
                    <NavLink
                      to="/nosotros"
                      className={estiloEnlace}
                    >
                      Nosotros
                    </NavLink>
                  </li>

                  <li className="nav-item">
                    <NavLink
                      to="/contacto"
                      className={estiloEnlace}
                    >
                      Contacto
                    </NavLink>
                  </li>
                </>
              )}

              {esVendedor && (
                <li className="nav-item">
                  <NavLink to="/ordenes" className={estiloEnlace}>
                    Ordenes
                  </NavLink>
                </li>
              )}

              {esAdmin && (
                <li className="nav-item">
                  <NavLink
                    to="/admin"
                    className="nav-link text-warning"
                  >
                    Administración
                  </NavLink>
                </li>
              )}

            </ul>

            {!esVendedor && (
              <Link
                to="/carrito"
                className="btn btn-outline-info position-relative"
              >
                🛒 Carrito

                {totalItems > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}


            {autenticado ? (

              <Dropdown align="end">

                <Dropdown.Toggle
                  variant="outline-info"
                  size="sm"
                  id="menu-usuario"
                >
                  👤 {esAdmin
                    ? 'Admin'
                    : esVendedor
                      ? 'Vendedor'
                      : 'Mi cuenta'}
                </Dropdown.Toggle>

                <Dropdown.Menu variant="dark">

                  <Dropdown.Header>
                    <div className="text-info fw-bold">
                      {usuario.nombre || usuario.correo}
                    </div>

                    <div className="text-light small">
                      {usuario.rol}
                    </div>
                  </Dropdown.Header>

                  <Dropdown.Divider />

                  <Dropdown.Item
                    className="text-danger"
                    onClick={handleCerrarSesion}
                  >
                    Cerrar sesión
                  </Dropdown.Item>

                </Dropdown.Menu>

              </Dropdown>

            ) : (

              <Link
                to="/login"
                className="btn btn-outline-info"
              >
                🔑 Login
              </Link>

            )}

          </nav>
        )}

      </div>

    </header>
  );
};

export default Header;
