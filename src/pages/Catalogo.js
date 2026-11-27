import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listarProductos } from '../services/productoService';
export const Catalogo = () => {

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        setCargando(true);

        const lista = await listarProductos();

        setProductos(lista);
      } catch (error) {
        setError('No fue posible cargar el catálogo de productos.');
        console.error(error);
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();
  }, []);


  return (
    <main className="container my-5 flex-grow-1" id="catalogo">
      <h2 className="text-info fw-bold mb-4">Catálogo de Productos</h2>


      {cargando && (
        <p className="text-center text-info" role="status">
          Cargando catálogo de productos...
        </p>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!cargando && !error && productos.length === 0 && (
        <p className="text-center text-secondary">
          No hay productos disponibles en el catálogo.
        </p>
      )}

      <div className="row">
        {productos.map((producto) => (
          <div key={producto.codigo} className="col-12 col-md-4 mb-4">
            <div className="card h-100 bg-dark text-light border-secondary shadow-sm">
              <img
                src={process.env.PUBLIC_URL + '/' + producto.imagen}
                className="card-img-top"
                alt={producto.nombre}
                style={{ height: '220px', objectFit: 'cover' }}
              />
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <span className="badge bg-info text-dark mb-2">{producto.categoria}</span>
                  <h5 className="card-title text-white fw-bold">{producto.nombre}</h5>
                  <p className="card-text text-secondary small">{producto.descripcion}</p>
                </div>
                <div className="mt-3">
                  <p className="fs-5 fw-bold text-info mb-2">${producto.precio.toLocaleString('es-CL')} CLP</p>
                  <Link to={`/producto/${producto.codigo}`} className="btn btn-outline-info w-100">
                    Ver detalle
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};

export default Catalogo;