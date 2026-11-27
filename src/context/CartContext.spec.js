import React, { useContext } from 'react';
import {
  render,
  screen,
  fireEvent,
  cleanup
} from '@testing-library/react';

import {
  CartContext,
  CartProvider
} from './CartContext';

describe('Control de stock del carrito - EP3', () => {

  let datosAnteriores;

  const producto = {
    codigo: 'CO001',
    nombre: 'PlayStation 5',
    precio: 549900,
    stock: 5
  };

  beforeEach(() => {
    datosAnteriores = localStorage.getItem('carrito_levelup');
    localStorage.removeItem('carrito_levelup');
  });

  afterEach(() => {
    cleanup();

    if (datosAnteriores === null) {
      localStorage.removeItem('carrito_levelup');
    } else {
      localStorage.setItem(
        'carrito_levelup',
        datosAnteriores
      );
    }
  });

  const CarritoPrueba = () => {
    const {
      agregarAlCarrito,
      actualizarCantidad,
      totalItems
    } = useContext(CartContext);

    return (
      <div>
        <p data-testid="cantidad-total">
          {totalItems}
        </p>

        <button onClick={() => agregarAlCarrito(producto, 5)}>
          Agregar cinco
        </button>

        <button onClick={() => actualizarCantidad('CO001', 6)}>
          Cambiar a seis
        </button>

        <button onClick={() => actualizarCantidad('CO001', 3)}>
          Cambiar a tres
        </button>
      </div>
    );
  };

  const renderizarCarrito = () => {
    return render(
      <CartProvider>
        <CarritoPrueba />
      </CartProvider>
    );
  };

  it('No debe permitir agregar más unidades que el stock', () => {
    renderizarCarrito();

    fireEvent.click(screen.getByText('Agregar cinco'));
    fireEvent.click(screen.getByText('Agregar cinco'));

    expect(
      screen.getByTestId('cantidad-total').textContent
    ).toBe('5');
  });

  it('Debe respetar el stock al recuperar el carrito guardado', () => {
    const vista = renderizarCarrito();

    fireEvent.click(screen.getByText('Agregar cinco'));

    vista.unmount();

    renderizarCarrito();

    fireEvent.click(screen.getByText('Agregar cinco'));

    expect(
      screen.getByTestId('cantidad-total').textContent
    ).toBe('5');
  });

  it('Debe rechazar incrementos superiores al stock y permitir reducir la cantidad', () => {
    renderizarCarrito();

    fireEvent.click(screen.getByText('Agregar cinco'));
    fireEvent.click(screen.getByText('Cambiar a seis'));

    expect(
      screen.getByTestId('cantidad-total').textContent
    ).toBe('5');

    fireEvent.click(screen.getByText('Cambiar a tres'));

    expect(
      screen.getByTestId('cantidad-total').textContent
    ).toBe('3');
  });

});