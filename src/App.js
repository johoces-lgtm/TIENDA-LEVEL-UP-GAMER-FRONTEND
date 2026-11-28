import AdminCategorias from './pages/AdminCategorias';
import AdminUsuarios from './pages/AdminUsuarios';
import Ordenes from './pages/Ordenes';
import MenuAdmin from './components/MenuAdmin';


import React from 'react';

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import {
  AuthProvider,
  useAuth
} from './context/AuthContext';

import { CartProvider } from './context/CartContext';

import RutaProtegida from './components/RutaProtegida';

import Header from './components/Header';
import Footer from './components/Footer';

import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import Admin from './pages/Admin';
import Contacto from './pages/Contacto';
import Nosotros from './pages/Nosotros';
import Login from './pages/Login';
import Registro from './pages/Registro';

const ROLES_TIENDA = ['ADMIN', 'CLIENTE'];

const DetalleSegunRol = () => {
  const { tieneRol } = useAuth();

  return (
    <DetalleProducto
      soloLectura={tieneRol('VENDEDOR')}
    />
  );
};

const SoloVisitante = ({ children }) => {
  const {
    autenticado,
    cargandoSesion
  } = useAuth();

  if (cargandoSesion) {
    return <p className="text-center my-5">Verificando sesión...</p>;
  }

  if (autenticado) {
    return <Navigate to="/catalogo" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>

          <div className="bg-dark text-light min-vh-100 d-flex flex-column">

            <Header />

            <Routes>

              <Route
                path="/"
                element={
                  <RutaProtegida
                    roles={ROLES_TIENDA}
                    permitirVisitante
                  >
                    <Inicio />
                  </RutaProtegida>
                }
              />

              <Route
                path="/catalogo"
                element={<Catalogo />}
              />

              <Route
                path="/producto/:codigo"
                element={<DetalleSegunRol />}
              />

              <Route
                path="/carrito"
                element={
                  <RutaProtegida
                    roles={ROLES_TIENDA}
                    permitirVisitante
                  >
                    <Carrito />
                  </RutaProtegida>
                }
              />

              <Route
                path="/admin"
                element={
                  <RutaProtegida roles={['ADMIN']}>
                    <MenuAdmin />
                    <Admin />
                  </RutaProtegida>
                }
              />
              <Route path="/admin/categorias" element={
                <RutaProtegida roles={['ADMIN']}>
                  <MenuAdmin />
                  <AdminCategorias />
                </RutaProtegida>
              } />

              <Route path="/admin/usuarios" element={
                <RutaProtegida roles={['ADMIN']}>
                  <MenuAdmin />
                  <AdminUsuarios />
                </RutaProtegida>
              } />

              <Route path="/admin/usuarios/nuevo" element={
                <RutaProtegida roles={['ADMIN']}>
                  <MenuAdmin />
                  <Registro modoAdmin />
                </RutaProtegida>
              } />

              <Route path="/ordenes" element={
                <RutaProtegida roles={['ADMIN', 'VENDEDOR']}>
                  <Ordenes />
                </RutaProtegida>
              } />



              <Route
                path="/contacto"
                element={
                  <RutaProtegida
                    roles={ROLES_TIENDA}
                    permitirVisitante
                  >
                    <Contacto />
                  </RutaProtegida>
                }
              />

              <Route
                path="/nosotros"
                element={
                  <RutaProtegida
                    roles={ROLES_TIENDA}
                    permitirVisitante
                  >
                    <Nosotros />
                  </RutaProtegida>
                }
              />

              <Route
                path="/login"
                element={
                  <SoloVisitante>
                    <Login />
                  </SoloVisitante>
                }
              />

              <Route
                path="/registro"
                element={
                  <SoloVisitante>
                    <Registro />
                  </SoloVisitante>
                }
              />

              <Route
                path="*"
                element={
                  <Navigate to="/catalogo" replace />
                }
              />

            </Routes>

            <Footer />

          </div>

        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
