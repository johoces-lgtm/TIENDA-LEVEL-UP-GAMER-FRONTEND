import { listarCategorias } from '../services/adminService';
import React, { useState, useEffect } from 'react';
import {
  listarProductos,
  crearProducto,
  editarProducto,
  borrarProducto
} from '../services/productoService';
export const Admin = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [editando, setEditando] = useState(null);
  const [alerta, setAlerta] = useState({ tipo: '', mensaje: '' });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState('');

  const [form, setForm] = useState({
    codigo: '',
    categoria: categorias[0]?.nombre || 'Juegos de Mesa',
    nombre: '',
    precio: '',
    descripcion: '',
    imagen: 'assets/img/',
    stock: ''
  });


  const cargarProductos = async () => {
    setCargando(true);
    setErrorCarga('');

    try {
            const [lista, listaCategorias] = await Promise.all([
        listarProductos(),
        listarCategorias()
      ]);

      setProductos(lista);
      setCategorias(listaCategorias);

      setForm(anterior => ({
        ...anterior,
        categoria: listaCategorias.some(c => c.nombre === anterior.categoria)
          ? anterior.categoria
          : listaCategorias[0]?.nombre || ''
      }));
    } catch (error) {
      setErrorCarga('No fue posible cargar el inventario.');
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleEditar = (prod) => {
    setEditando(prod.codigo);
    setForm({
      codigo: prod.codigo,
      categoria: prod.categoria,
      nombre: prod.nombre,
      precio: prod.precio,
      descripcion: prod.descripcion,
      imagen: prod.imagen,
      stock: prod.stock
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelar = () => {
    setEditando(null);
    setForm({
      codigo: '',
      categoria: categorias[0]?.nombre || 'Juegos de Mesa',
      nombre: '',
      precio: '',
      descripcion: '',
      imagen: 'assets/img/',
      stock: ''
    });
  };


  const handleEliminar = async (producto) => {
    if (guardando || cargando || errorCarga) {
      return;
    }

    if (!window.confirm(
      `¿Estás seguro de eliminar el producto ${producto.codigo}?`
    )) {
      return;
    }

    setGuardando(true);

    try {
      await borrarProducto(producto);

      setAlerta({
        tipo: 'success',
        mensaje: 'Producto eliminado correctamente.'
      });

      handleCancelar();
      await cargarProductos();

    } catch (error) {
      setAlerta({
        tipo: 'danger',
        mensaje: error.message
      });
    } finally {
      setGuardando(false);
    }
  };



  const handleSubmit = async (e) => {
    e.preventDefault();

    if (guardando || cargando || errorCarga) {
      return;
    }

    if (
      !form.codigo.trim() ||
      !form.nombre.trim() ||
      String(form.precio).trim() === '' ||
      String(form.stock).trim() === ''
    ) {
      setAlerta({
        tipo: 'warning',
        mensaje: 'Por favor completa todos los campos requeridos.'
      });

      return;
    }

    const precio = Number(form.precio);
    const stock = Number(form.stock);

    if (
      !Number.isInteger(precio) ||
      precio <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setAlerta({
        tipo: 'warning',
        mensaje: 'El precio debe ser positivo y el stock un entero mayor o igual a cero.'
      });

      return;
    }

    const productoData = {
      ...form,
      codigo: form.codigo.trim().toUpperCase(),
      nombre: form.nombre.trim(),
      precio,
      stock
    };

    setGuardando(true);

    try {
      if (editando) {
        const original = productos.find(
          (producto) => producto.codigo === editando
        );

        if (!original) {
          throw new Error('El producto no existe.');
        }

        await editarProducto({
          ...original,
          ...productoData
        });

        setAlerta({
          tipo: 'success',
          mensaje: 'Producto actualizado correctamente.'
        });

      } else {
        await crearProducto(productoData);

        setAlerta({
          tipo: 'success',
          mensaje: 'Producto agregado correctamente.'
        });
      }

      handleCancelar();
      await cargarProductos();

    } catch (error) {
      setAlerta({
        tipo: 'danger',
        mensaje: error.message
      });
    } finally {
      setGuardando(false);
    }
  };


  return (
    <div className="container my-5 text-light flex-grow-1">
      <h2 className="text-warning fw-bold mb-4">⚙️ Panel de Administración</h2>

      {alerta.mensaje && (
        <div className={`alert alert-${alerta.tipo} alert-dismissible fade show`} role="alert">
          {alerta.mensaje}
          <button type="button" className="btn-close" onClick={() => setAlerta({ tipo: '', mensaje: '' })}></button>
        </div>
      )}

      {/* Formulario Crear / Editar */}
      <div className="card bg-dark border-secondary p-4 mb-5 shadow-sm">
        <h4 className="text-info fw-bold mb-3">
          {editando ? `✏️ Editar Producto (${editando})` : '➕ Agregar Nuevo Producto'}
        </h4>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label text-light fw-bold">Código</label>
              <input
                type="text"
                name="codigo"
                className="form-control bg-dark text-light border-secondary"
                value={form.codigo}
                onChange={handleChange}
                disabled={editando !== null}
                placeholder="Ej: J003"
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label text-light fw-bold">Categoría</label>
              <select
                name="categoria"
                className="form-select bg-dark text-light border-secondary"
                value={form.categoria}
                onChange={handleChange}
              >
                                <option value="">Selecciona una categoria</option>
                {categorias.map(c => (
                  <option key={c.id} value={c.nombre}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-5">
              <label className="form-label text-light fw-bold">Nombre del Producto</label>
              <input
                type="text"
                name="nombre"
                className="form-control bg-dark text-light border-secondary"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Ej: Teclado Mecánico RGB"
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label text-light fw-bold">Precio (CLP)</label>
              <input
                type="number"
                name="precio"
                className="form-control bg-dark text-light border-secondary"
                value={form.precio}
                onChange={handleChange}
                min="1"
                placeholder="49990"
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label text-light fw-bold">Stock</label>
              <input
                type="number"
                name="stock"
                className="form-control bg-dark text-light border-secondary"
                value={form.stock}
                onChange={handleChange}
                min="0"
                placeholder="10"
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label text-light fw-bold">Ruta de Imagen</label>
              <input
                type="text"
                name="imagen"
                className="form-control bg-dark text-light border-secondary"
                value={form.imagen}
                onChange={handleChange}
                placeholder="assets/img/nombre.jpg"
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label text-light fw-bold">Descripción</label>
              <textarea
                name="descripcion"
                rows="2"
                className="form-control bg-dark text-light border-secondary"
                value={form.descripcion}
                onChange={handleChange}
                placeholder="Descripción detallada del producto..."
              ></textarea>
            </div>

            <div className="col-12 d-flex gap-2 justify-content-end">
              {editando && (
                <button type="button" className="btn btn-outline-secondary" onClick={handleCancelar}>
                  Cancelar
                </button>
              )}

              <button
                type="submit"
                className={`btn ${editando ? 'btn-warning' : 'btn-info'} fw-bold`}
                disabled={guardando || cargando || Boolean(errorCarga)}
              >
                {guardando
                  ? 'Procesando...'
                  : editando
                    ? 'Guardar Cambios'
                    : 'Agregar Producto'}
              </button>

            </div>
          </div>
        </form>
      </div>

      {/* Tabla de Productos */}
      <h4 className="text-info fw-bold mb-3">📋 Inventario Actual</h4>

      {cargando && (
        <p className="text-info" role="status">
          Cargando inventario...
        </p>
      )}

      {errorCarga && (
        <div className="alert alert-danger" role="alert">
          {errorCarga}
        </div>
      )}

      {!cargando && !errorCarga && productos.length === 0 && (
        <p className="text-secondary">
          No existen productos registrados.
        </p>
      )}

      <div className="table-responsive bg-dark p-3 rounded border border-secondary">
        <table className="table table-dark table-hover align-middle mb-0">
          <thead className="table-secondary">
            <tr>
              <th>Código</th>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((prod) => (
              <tr key={prod.codigo}>
                <td className="fw-bold text-info">{prod.codigo}</td>
                <td>
                  <img
                    src={process.env.PUBLIC_URL + '/' + prod.imagen}
                    alt={prod.nombre}
                    style={{ width: '45px', height: '45px', objectFit: 'cover' }}
                    className="rounded"
                  />
                </td>
                <td className="fw-semibold">{prod.nombre}</td>
                <td><span className="badge bg-secondary">{prod.categoria}</span></td>
                <td>${prod.precio.toLocaleString('es-CL')} CLP</td>
                <td>{prod.stock}</td>
                <td className="text-center">
                  <div className="btn-group btn-group-sm" role="group">

                    <button
                      className="btn btn-outline-warning"
                      onClick={() => handleEditar(prod)}
                      disabled={guardando || cargando || Boolean(errorCarga)}
                      aria-label={`Editar ${prod.codigo}`}
                    >
                      ✏️
                    </button>

                    <button
                      className="btn btn-outline-danger"
                      onClick={() => handleEliminar(prod)}
                      disabled={guardando || cargando || Boolean(errorCarga)}
                      aria-label={`Eliminar ${prod.codigo}`}
                    >
                      🗑️
                    </button>

                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Admin;