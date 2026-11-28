import React from 'react';
import { NavLink } from 'react-router-dom';

export default function MenuAdmin() {
  return (
    <nav className="container mt-4 d-flex flex-wrap gap-2">
      <NavLink end to="/admin" className="btn btn-outline-info">
        Productos
      </NavLink>
      <NavLink to="/admin/categorias" className="btn btn-outline-info">
        Categorias
      </NavLink>
      <NavLink to="/admin/usuarios" className="btn btn-outline-info">
        Usuarios
      </NavLink>
      <NavLink to="/ordenes" className="btn btn-outline-info">
        Ordenes
      </NavLink>
    </nav>
  );
}