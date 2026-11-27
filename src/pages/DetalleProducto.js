import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { obtenerProducto } from '../services/productoService';
import { CartContext } from '../context/CartContext';

export const DetalleProducto = () => {
  const { codigo } = useParams();
  const { agregarAlCarrito } = useContext(CartContext);


  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;

    const cargarProducto = async () => {
      setCargando(true);
      setError('');
      setProducto(null);
      setCantidad(1);

      try {
        const prod = await obtenerProducto(codigo);

        if (vigente) {
          setProducto(prod);
        }
      } catch (error) {
        if (vigente) {
          setError('No fue posible cargar el producto.');
          console.error(error);
        }
      } finally {
        if (vigente) {
          setCargando(false);
        }
      }
    };

    cargarProducto();

    return () => {
      vigente = false;
    };
  }, [codigo]);

  if (cargando) {
    return (
      <div className="text-info text-center my-5" role="status">
        Cargando producto...
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="container my-5">
        <div className="alert alert-danger" role="alert">
          {error || 'El producto solicitado no existe.'}
        </div>

        <Link to="/catalogo" className="btn btn-outline-info">
          Volver al catálogo
        </Link>
      </div>
    );
  }


  const incrementar = () => {
    if (cantidad < producto.stock) {
      setCantidad(cantidad + 1);
    }
  };

  const decrementar = () => {
    if (cantidad > 1) {
      setCantidad(cantidad - 1);
    }
  };

  return (
    <div className="container my-5 text-light">
      <Link to="/catalogo" className="btn btn-outline-secondary mb-4">&larr; Volver al catálogo</Link>
      <div className="row bg-dark p-4 rounded border border-secondary">
        <div className="col-md-6">
          <img
            src={process.env.PUBLIC_URL + '/' + producto.imagen}
            alt={producto.nombre}
            className="img-fluid rounded"
            style={{ maxHeight: '400px', objectFit: 'cover', width: '100%' }}
          />
        </div>
        <div className="col-md-6 d-flex flex-column justify-content-between mt-3 mt-md-0">
          <div>
            <span className="badge bg-info text-dark mb-2">{producto.categoria}</span>
            <h2 className="text-white fw-bold">{producto.nombre}</h2>
            <p className="text-secondary mt-3">{producto.descripcion}</p>
            <p className="fs-6 text-muted">Stock disponible: {producto.stock} unidades</p>
            <h3 className="text-info my-3">${producto.precio.toLocaleString('es-CL')} CLP</h3>
          </div>

          <div className="d-flex align-items-center gap-3 mt-4">
            <div className="input-group" style={{ width: '140px' }}>
              <button
                className="btn btn-outline-secondary text-light fw-bold"
                type="button"
                onClick={decrementar}
                disabled={cantidad <= 1}
              >
                -
              </button>
              <span className="form-control bg-dark text-light border-secondary text-center fw-bold d-flex align-items-center justify-content-center">
                {cantidad}
              </span>
              <button
                className="btn btn-outline-secondary text-light fw-bold"
                type="button"
                onClick={incrementar}
                disabled={cantidad >= producto.stock}
              >
                +
              </button>
            </div>


            <button
              className="btn btn-info flex-grow-1 fw-bold"
              onClick={() => agregarAlCarrito(producto, cantidad)}
              disabled={producto.stock <= 0}
            >
              {producto.stock > 0
                ? 'Agregar al Carrito'
                : 'Sin stock'}
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

export default DetalleProducto;