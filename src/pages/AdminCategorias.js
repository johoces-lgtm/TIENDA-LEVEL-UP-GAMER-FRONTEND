import React, { useState, useEffect } from 'react';
import {
  listarCategorias,
  guardarCategoria,
  eliminarCategoria
} from '../services/adminService';

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState({ nombre: '', descripcion: '' });
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [ocupado, setOcupado] = useState(true);

  const cargar = async () => {
    setCategorias(await listarCategorias());
  };

  useEffect(() => {
    cargar().catch(e => setError(e.message))
      .finally(() => setOcupado(false));
  }, []);

  const cancelar = () => {
    setEditando(null);
    setForm({ nombre: '', descripcion: '' });
  };

  const guardar = async e => {
    e.preventDefault();
    setOcupado(true);
    setError('');
    setMensaje('');

    try {
      await guardarCategoria(form, editando);
      cancelar();
      await cargar();
      setMensaje('Categoria guardada correctamente.');
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  const eliminar = async id => {
    if (!window.confirm('¿Eliminar esta categoria?')) return;

    setOcupado(true);
    setError('');
    setMensaje('');

    try {
      await eliminarCategoria(id);
      cancelar();
      await cargar();
      setMensaje('Categoria eliminada correctamente.');
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <main className="container my-4 text-light">
      <h2 className="text-info mb-4">Gestion de categorias</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {mensaje && <div className="alert alert-success">{mensaje}</div>}

      <form onSubmit={guardar} className="card bg-dark border-secondary p-4 mb-4">
        <label className="form-label">Nombre</label>
        <input className="form-control mb-3" required maxLength={100}
          value={form.nombre}
          onChange={e => setForm({...form, nombre: e.target.value})} />

        <label className="form-label">Descripcion</label>
        <textarea className="form-control mb-3" maxLength={500}
          value={form.descripcion}
          onChange={e => setForm({...form, descripcion: e.target.value})} />

        <div className="d-flex gap-2">
          <button className="btn btn-info" disabled={ocupado}>
            {editando ? 'Guardar cambios' : 'Crear categoria'}
          </button>
          <button type="button" className="btn btn-outline-light"
            onClick={cancelar}>Cancelar</button>
        </div>
      </form>

      {ocupado && <p role="status">Procesando...</p>}

      <div className="table-responsive">
        <table className="table table-dark table-hover">
          <thead>
            <tr><th>ID</th><th>Nombre</th><th>Descripcion</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {categorias.map(c => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.nombre}</td>
                <td>{c.descripcion}</td>
                <td>
                  <button className="btn btn-sm btn-outline-warning me-2"
                    disabled={ocupado}
                    onClick={() => {
                      setEditando(c.id);
                      setForm({ nombre: c.nombre, descripcion: c.descripcion || '' });
                    }}>Editar</button>

                  <button className="btn btn-sm btn-outline-danger"
                    disabled={ocupado}
                    onClick={() => eliminar(c.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}