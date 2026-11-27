
import React from 'react';
import {
  render,
  screen,
  cleanup
} from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Catalogo from './Catalogo';

describe('Catálogo de productos - EP3', () => {

  let datosAnteriores;

  beforeEach(() => {
    datosAnteriores = localStorage.getItem('productos_levelup');
    localStorage.removeItem('productos_levelup');
  });

  afterEach(() => {
    cleanup();

    if (datosAnteriores === null) {
      localStorage.removeItem('productos_levelup');
    } else {
      localStorage.setItem('productos_levelup', datosAnteriores);
    }
  });

  it('Debe mostrar los diez productos del catálogo original', async () => {
    render(
      <BrowserRouter>
        <Catalogo />
      </BrowserRouter>
    );

    await screen.findByRole('heading', {
      name: 'Catan'
    });

    const botonesDetalle = screen.getAllByRole('link', {
      name: 'Ver detalle'
    });

    expect(botonesDetalle.length).toBe(10);
  });

  it('Debe informar cuando el catálogo está vacío', async () => {
    localStorage.setItem('productos_levelup', '[]');

    render(
      <BrowserRouter>
        <Catalogo />
      </BrowserRouter>
    );

    const mensaje = await screen.findByText(
      'No hay productos disponibles en el catálogo.'
    );

    expect(mensaje).not.toBeNull();
  });

  it('Debe mostrar un mensaje cuando falla la carga del catálogo', async () => {
    localStorage.setItem('productos_levelup', 'datos-invalidos');

    render(
      <BrowserRouter>
        <Catalogo />
      </BrowserRouter>
    );

    const alerta = await screen.findByRole('alert');

    expect(alerta.textContent).toContain(
      'No fue posible cargar el catálogo de productos.'
    );
  });

});
