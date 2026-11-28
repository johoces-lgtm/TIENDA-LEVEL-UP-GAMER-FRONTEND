import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

import {
  confirmarPedido,
  USAR_MOCK as PEDIDOS_SIMULADOS
} from '../services/pedidoService';

export const Carrito = () => {
  const { carrito, eliminarDelCarrito, actualizarCantidad, limpiarCarrito, totalPagar } = useContext(CartContext);
  const [pedido, setPedido] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [errorCompra, setErrorCompra] = useState('');

  const {
    usuario,
    tieneRol,
    cargandoSesion
  } = useAuth();

  const puedeComprar =
    !cargandoSesion &&
    tieneRol('ADMIN', 'CLIENTE');

  const correo = usuario?.correo || '';

  const tieneDescuento =
    puedeComprar &&
    /^[^@\s]+@(duoc\.cl|profesor\.duoc\.cl)$/i.test(correo);



  const stockExcedido = carrito.some(
    (item) => item.cantidad > item.stock
  );


  const handleFinalizarCompra = async () => {
    if (
      !puedeComprar ||
      procesando ||
      stockExcedido ||
      carrito.length === 0
    ) {
      return;
    }

    setProcesando(true);
    setErrorCompra('');

    try {
      const resultado = await confirmarPedido(
        carrito,
        tieneDescuento
      );

      setPedido(resultado);
      limpiarCarrito();

    } catch (error) {
      setErrorCompra(error.message);
    } finally {
      setProcesando(false);
    }
  };



  // Calcular el total final
  const totalConDescuento = tieneDescuento ? totalPagar - Math.round(totalPagar * 0.2) : totalPagar;


  if (pedido) {
    return (
      <div className="container my-5 text-light flex-grow-1 text-center">
        <div
          className="card bg-dark border-success p-5 mx-auto shadow-lg"
          style={{ maxWidth: '600px' }}
        >
          <div className="fs-1 text-success mb-3">
            {pedido.estado === 'SIMULADO'
              ? '🧪 Compra simulada correctamente'
              : '🎉 ¡Pedido confirmado con éxito!'}
          </div>

          <h3 className="fw-bold text-white mb-3">
            ¡Gracias por tu pedido en Level-Up Gamer!
          </h3>

          {pedido.estado === 'SIMULADO' ? (
            <p className="text-warning mb-4">
              Modo de desarrollo: no se ha registrado
              un pedido real ni descontado inventario.
            </p>
          ) : (
            <p className="text-light mb-4">
              Pedido confirmado correctamente.
              Número de pedido: {pedido.id}
            </p>
          )}

          <h4 className="text-info fw-bold mb-4">
            Total: ${pedido.total.toLocaleString('es-CL')} CLP
          </h4>

          <div className="d-flex justify-content-center gap-3">
            <Link
              to="/"
              className="btn btn-info fw-bold"
              onClick={() => setPedido(null)}
            >
              Volver al Inicio
            </Link>

            <Link
              to="/catalogo"
              className="btn btn-outline-info"
              onClick={() => setPedido(null)}
            >
              Seguir Comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }



  return (
    <div className="container my-5 text-light flex-grow-1">
      <h2 className="text-info fw-bold mb-4">
        Carrito de Compras
      </h2>

      {carrito.length === 0 ? (
        <div className="alert alert-secondary text-center p-5">
          <p className="mb-3 fs-5">
            El carrito está vacío.
          </p>

          <Link
            to="/catalogo"
            className="btn btn-info fw-bold"
          >
            Explorar Catálogo
          </Link>
        </div>
      ) : (
        <div className="row">

          {/* Listado de productos */}

          <div className="col-lg-8 mb-4">
            {carrito.map((item) => (
              <div
                key={item.codigo}
                className="card bg-dark border-secondary mb-3 text-light"
              >
                <div className="card-body d-flex align-items-center justify-content-between flex-wrap gap-3">

                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={process.env.PUBLIC_URL + '/' + item.imagen}
                      alt={item.nombre}
                      style={{
                        width: '70px',
                        height: '70px',
                        objectFit: 'cover'
                      }}
                      className="rounded"
                    />

                    <div>
                      <h5 className="mb-1 text-white">
                        {item.nombre}
                      </h5>

                      <p className="mb-0 text-info fw-bold">
                        ${item.precio.toLocaleString('es-CL')} CLP
                      </p>
                    </div>
                  </div>

                  {/* Controles de cantidad */}

                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn btn-sm btn-outline-secondary text-light"
                      onClick={() =>
                        actualizarCantidad(
                          item.codigo,
                          item.cantidad - 1
                        )
                      }
                      disabled={procesando}
                    >
                      -
                    </button>

                    <span className="px-2 fw-bold">
                      {item.cantidad}
                    </span>

                    <button
                      className="btn btn-sm btn-outline-secondary text-light"
                      onClick={() =>
                        actualizarCantidad(
                          item.codigo,
                          item.cantidad + 1
                        )
                      }
                      disabled={
                        procesando ||
                        item.cantidad >= item.stock
                      }
                    >
                      +
                    </button>

                    <button
                      className="btn btn-sm btn-outline-danger ms-3"
                      onClick={() =>
                        eliminarDelCarrito(item.codigo)
                      }
                      disabled={procesando}
                    >
                      🗑️
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Resumen de compra */}

          <div className="col-lg-4">
            <div className="card bg-dark border-secondary text-light p-3">

              <h4 className="text-info fw-bold border-bottom border-secondary pb-2">
                Resumen de Compra
              </h4>

              <div className="d-flex justify-content-between my-2">
                <span className="fs-6">
                  Subtotal:
                </span>

                <span className="fs-6 text-secondary">
                  ${totalPagar.toLocaleString('es-CL')} CLP
                </span>
              </div>

              {tieneDescuento && (
                <div className="d-flex justify-content-between my-2 text-success">
                  <span className="fs-6">
                    Descuento Duoc (20%):
                  </span>

                  <span className="fs-6 fw-bold">
                    -${Math.round(totalPagar * 0.2).toLocaleString('es-CL')} CLP
                  </span>
                </div>
              )}

              <div className="d-flex justify-content-between my-3 border-top border-secondary pt-2">
                <span className="fs-5">
                  Total a Pagar:
                </span>

                <span className="fs-5 fw-bold text-info">
                  ${totalConDescuento.toLocaleString('es-CL')} CLP
                </span>
              </div>

              {/* Validación de stock */}

              {stockExcedido && (
                <div className="alert alert-warning" role="alert">
                  Algunos productos superan el stock disponible.
                  Reduce sus cantidades antes de continuar.
                </div>
              )}

              {/* Aviso de simulación */}

              {PEDIDOS_SIMULADOS && (
                <p className="text-warning small">
                  Modo de desarrollo: compra simulada.
                </p>
              )}

              {/* Errores de compra */}

              {errorCompra && (
                <div className="alert alert-danger" role="alert">
                  {errorCompra}
                </div>
              )}

              {/* Botones de compra */}

              {puedeComprar ? (

                <button
                  className="btn btn-success w-100 fw-bold mb-2"
                  onClick={handleFinalizarCompra}
                  disabled={procesando || stockExcedido}
                >
                  {procesando
                    ? 'Procesando pedido...'
                    : 'Finalizar Compra'}
                </button>

              ) : (

                <Link
                  to="/login"
                  className="btn btn-info w-100 fw-bold mb-2"
                >
                  Inicia sesión para comprar
                </Link>

              )}


              <button
                className="btn btn-outline-danger w-100"
                onClick={limpiarCarrito}
                disabled={procesando}
              >
                Vaciar Carrito
              </button>

            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Carrito;