
import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Inicio from './Inicio';

describe('Página de inicio - Productos destacados', () => {

  let datosAnteriores;

  beforeEach(() => {
    datosAnteriores = localStorage.getItem('productos_levelup');
    localStorage.removeItem('productos_levelup');
  });

  afterEach(() => {
    if (datosAnteriores === null) {
      localStorage.removeItem('productos_levelup');
    } else {
      localStorage.setItem('productos_levelup', datosAnteriores);
    }
  });

  it('Debe mostrar los productos destacados', async () => {
    render(
      <BrowserRouter>
        <Inicio />
      </BrowserRouter>
    );

    const producto = await screen.findByRole('heading', {
      name: 'Catan'
    });

    expect(producto).not.toBeNull();
  });

  it('Debe informar cuando no existen productos', async () => {
    localStorage.setItem('productos_levelup', '[]');

    render(
      <BrowserRouter>
        <Inicio />
      </BrowserRouter>
    );

    const mensaje = await screen.findByText(
      'No hay productos destacados disponibles.'
    );

    expect(mensaje).not.toBeNull();
  });

  it('Debe mostrar un mensaje cuando falla la carga', async () => {
    localStorage.setItem('productos_levelup', 'datos-invalidos');

    render(
      <BrowserRouter>
        <Inicio />
      </BrowserRouter>
    );

    const alerta = await screen.findByRole('alert');

    expect(alerta.textContent).toContain(
      'No fue posible cargar los productos destacados.'
    );
  });

});
