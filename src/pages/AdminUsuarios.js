import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  listarUsuarios,
  actualizarUsuario,
  desactivarUsuario
} from '../services/adminService';

export default function AdminUsuarios() {
  const { usuario } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [ocupado, setOcupado] = useState(true);

  const cargar = async () => {
    setUsuarios(await listarUsuarios());
  };

  useEffect(() => {
    cargar().catch(e => setError(e.message))
      .finally(() => setOcupado(false));
  }, []);

  const guardar = async e => {
    e.preventDefault();
    setOcupado(true);
    setError('');
    setMensaje('');

    try {
      await actualizarUsuario(editando.id, {
        nombre: editando.nombre,
        rol: editando.rol,
        activo: editando.activo
      });

      setEditando(null);
      await cargar();
      setMensaje('Usuario actualizado correctamente.');
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  const desactivar = async id => {
    if (!window.confirm('¿Desactivar este usuario?')) return;

    setOcupado(true);
    setError('');
    setMensaje('');

    try {
      await desactivarUsuario(id);
      setEditando(null);
      await cargar();
      setMensaje('Usuario desactivado correctamente.');
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <main className="container my-4 text-light">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-info">Gestion de usuarios</h2>
        <Link to="/admin/usuarios/nuevo" className="btn btn-info">
          Crear usuario
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {ocupado && <p role="status">Procesando...</p>}

      {editando && (
        <form onSubmit={guardar} className="card bg-dark border-secondary p-4 mb-4">
          <h5>Editar usuario</h5>

          <label className="form-label">Nombre</label>
          <input className="form-control mb-3" required
            value={editando.nombre}
            onChange={e => setEditando({...editando, nombre: e.target.value})} />

          <label className="form-label">Rol</label>
          <select className="form-select mb-3" value={editando.rol}
            onChange={e => setEditando({...editando, rol: e.target.value})}>
            <option>ADMIN</option>
            <option>VENDEDOR</option>
            <option>CLIENTE</option>
          </select>

          <label className="mb-3">
            <input type="checkbox" className="me-2" checked={editando.activo}
              onChange={e => setEditando({...editando, activo: e.target.checked})} />
            Usuario activo
          </label>

          <div className="d-flex gap-2">
            <button className="btn btn-info" disabled={ocupado}>Guardar cambios</button>
            <button type="button" className="btn btn-outline-light"
              onClick={() => setEditando(null)}>Cancelar</button>
          </div>
        </form>
      )}

      <div className="table-responsive">
        <table className="table table-dark table-hover align-middle">
          <thead>
            <tr>
              <th>ID</th><th>Nombre</th><th>Correo</th>
              <th>Rol</th><th>Estado</th><th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {usuarios.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nombre}</td>
                <td>{u.correo}</td>
                <td>{u.rol}</td>
                <td>
                  <span className={`badge ${u.activo ? 'bg-success' : 'bg-secondary'}`}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline-warning me-2"
                    disabled={ocupado}
                    onClick={() => setEditando({...u})}>Editar</button>

                  <button className="btn btn-sm btn-outline-danger"
                    disabled={ocupado || !u.activo || u.id === usuario?.id}
                    onClick={() => desactivar(u.id)}>Desactivar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}