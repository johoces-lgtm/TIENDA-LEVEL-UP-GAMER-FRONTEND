
import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { obtenerProducto } from '../services/productoService';
import { CartContext } from '../context/CartContext';

export const DetalleProducto = ({ soloLectura = false }) => {

  const { codigo } = useParams();

  const {
    carrito,
    agregarAlCarrito
  } = useContext(CartContext);

  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Cargar el producto desde el servicio.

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

  // Estado de carga.

  if (cargando) {
    return (
      <div className="text-info text-center my-5" role="status">
        Cargando producto...
      </div>
    );
  }

  // Manejo de errores y productos inexistentes.

  if (error || !producto) {
    return (
      <div className="container my-5">

        <div className="alert alert-danger" role="alert">
          {error || 'El producto solicitado no existe.'}
        </div>

        <Link
          to="/catalogo"
          className="btn btn-outline-info"
        >
          Volver al catálogo
        </Link>

      </div>
    );
  }

  // Control de stock acumulado en el carrito.

  const productoEnCarrito = carrito.find(
    (item) => item.codigo === producto.codigo
  );

  const cantidadEnCarrito = productoEnCarrito
    ? productoEnCarrito.cantidad
    : 0;

  const cantidadDisponible = Math.max(
    0,
    producto.stock - cantidadEnCarrito
  );

  const cantidadSeleccionada = Math.min(
    cantidad,
    cantidadDisponible
  );

  const incrementar = () => {
    if (cantidadSeleccionada < cantidadDisponible) {
      setCantidad(cantidadSeleccionada + 1);
    }
  };

  const decrementar = () => {
    if (cantidadSeleccionada > 1) {
      setCantidad(cantidadSeleccionada - 1);
    }
  };

  return (
    <div className="container my-5 text-light">

      <Link
        to="/catalogo"
        className="btn btn-outline-secondary text-light mb-4"
      >
        &larr; Volver al catálogo
      </Link>

      <div className="row bg-dark p-4 rounded border border-secondary">

        {/* Imagen del producto */}

        <div className="col-md-6">

          <img
            src={process.env.PUBLIC_URL + '/' + producto.imagen}
            alt={producto.nombre}
            className="img-fluid rounded"
            style={{
              maxHeight: '400px',
              objectFit: 'cover',
              width: '100%'
            }}
          />

        </div>

        {/* Información del producto */}

        <div className="col-md-6 d-flex flex-column justify-content-between mt-3 mt-md-0">

          <div>

            <span className="badge bg-info text-dark mb-2">
              {producto.categoria}
            </span>

            <h2 className="text-white fw-bold">
              {producto.nombre}
            </h2>

            <p className="text-light opacity-75 mt-3">
              {producto.descripcion}
            </p>

            {/* Stock visible para todos los roles */}

            <p className="fs-6 text-light">
              Stock disponible: {producto.stock} unidades
            </p>

            {/* Información exclusiva de la tienda */}

            {!soloLectura && (
              <>
                <p className="fs-6 text-info">
                  En tu carrito: {cantidadEnCarrito} unidades
                </p>

                <p className="fs-6 text-light">
                  Disponibles para agregar: {cantidadDisponible} unidades
                </p>
              </>
            )}

            <h3 className="text-info my-3">
              ${producto.precio.toLocaleString('es-CL')} CLP
            </h3>

          </div>

          {/* Controles según el rol del usuario */}

          {soloLectura ? (

            <div className="alert alert-info mt-4 mb-0">
              Vista de vendedor: consulta de producto.
            </div>

          ) : (

            <div className="d-flex align-items-center gap-3 mt-4">

              <div
                className="input-group"
                style={{ width: '140px' }}
              >

                <button
                  className="btn btn-outline-secondary text-light fw-bold"
                  type="button"
                  onClick={decrementar}
                  disabled={cantidadSeleccionada <= 1}
                >
                  -
                </button>

                <span className="form-control bg-dark text-light border-secondary text-center fw-bold d-flex align-items-center justify-content-center">
                  {cantidadSeleccionada}
                </span>

                <button
                  className="btn btn-outline-secondary text-light fw-bold"
                  type="button"
                  onClick={incrementar}
                  disabled={cantidadSeleccionada >= cantidadDisponible}
                >
                  +
                </button>

              </div>

              <button
                className="btn btn-info flex-grow-1 fw-bold"
                disabled={cantidadDisponible === 0}
                onClick={() => {
                  agregarAlCarrito(
                    producto,
                    cantidadSeleccionada
                  );

                  setCantidad(1);
                }}
              >
                {producto.stock <= 0
                  ? 'Sin stock'
                  : cantidadDisponible === 0
                    ? 'Stock máximo en carrito'
                    : 'Agregar al Carrito'}
              </button>

            </div>

          )}

        </div>

      </div>

    </div>
  );
};

export default DetalleProducto;
