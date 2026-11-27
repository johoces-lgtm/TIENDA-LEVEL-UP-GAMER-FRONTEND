
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RutaProtegida = ({
  children,
  roles = [],
  permitirVisitante = false
}) => {

  const {
    usuario,
    cargandoSesion
  } = useAuth();

  if (cargandoSesion) {
    return (
      <div
        className="container text-info text-center my-5"
        role="status"
      >
        Verificando sesión...
      </div>
    );
  }

  if (!usuario) {
    if (permitirVisitante) {
      return children;
    }

    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(usuario.rol)) {
    return <Navigate to="/catalogo" replace />;
  }

  return children;
};

export default RutaProtegida;
