import React, { useState, useEffect } from 'react';
import { listarPedidos, obtenerPedido } from '../services/adminService';

const moneda = valor =>
  `$${Number(valor).toLocaleString('es-CL')} CLP`;

export default function Ordenes() {
  const [ordenes, setOrdenes] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    listarPedidos()
      .then(setOrdenes)
      .catch(e => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const verDetalle = async id => {
    setError('');
    try {
      setDetalle(await obtenerPedido(id));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <main className="container my-5 text-light">
      <h2 className="text-info mb-4">Ordenes de compra</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {cargando && <p role="status">Cargando ordenes...</p>}

      {!cargando && !error && ordenes.length === 0 &&
        <p>No existen ordenes registradas.</p>}

      <div className="table-responsive">
        <table className="table table-dark table-hover align-middle">
          <thead>
            <tr>
              <th>Orden</th><th>Cliente</th><th>Fecha</th>
              <th>Total</th><th>Estado</th><th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {ordenes.map(o => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.cliente}</td>
                <td>{new Date(o.fecha).toLocaleString('es-CL')}</td>
                <td>{moneda(o.total)}</td>
                <td><span className="badge bg-success">{o.estado}</span></td>
                <td>
                  <button className="btn btn-sm btn-outline-info"
                    onClick={() => verDetalle(o.id)}>Ver detalle</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detalle && (
        <section className="card bg-dark border-info p-4 mt-4">
          <div className="d-flex justify-content-between">
            <h4 className="text-info">Boleta #{detalle.id}</h4>
            <button className="btn btn-sm btn-outline-light"
              onClick={() => setDetalle(null)}>Cerrar</button>
          </div>

          <p>Cliente: {detalle.cliente}</p>

          <div className="table-responsive">
            <table className="table table-dark">
              <thead>
                <tr>
                  <th>Producto</th><th>Cantidad</th>
                  <th>Precio unitario</th><th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detalle.detalles.map(d => (
                  <tr key={d.productoId}>
                    <td>{d.nombre}</td>
                    <td>{d.cantidad}</td>
                    <td>{moneda(d.precioUnitario)}</td>
                    <td>{moneda(d.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-end">
            <p>Subtotal: {moneda(detalle.subtotal)}</p>
            <p className="text-success">Descuento: {moneda(detalle.descuento)}</p>
            <h4 className="text-info">Total: {moneda(detalle.total)}</h4>
          </div>
        </section>
      )}
    </main>
  );
}