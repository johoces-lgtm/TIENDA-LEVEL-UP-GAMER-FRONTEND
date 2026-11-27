import React from 'react';

import {
    render,
    screen,
    fireEvent,
    cleanup,
    act
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import Carrito from './Carrito';
import { AuthContext } from '../context/AuthContext';

describe('Confirmación de compra - EP3', () => {

    let datosAnteriores;

    const claves = [
        'productos_levelup',
        'carrito_levelup',
        'correoRegistrado'
    ];

    const producto = {
        codigo: 'CO001',
        nombre: 'PlayStation 5',
        precio: 650000,
        stock: 5,
        imagen: 'assets/img/ps5.jpg'
    };

    beforeEach(() => {
        datosAnteriores = {};

        claves.forEach((clave) => {
            datosAnteriores[clave] = localStorage.getItem(clave);
        });

        localStorage.removeItem('correoRegistrado');

        localStorage.setItem(
            'productos_levelup',
            JSON.stringify([producto])
        );

        localStorage.setItem(
            'carrito_levelup',
            JSON.stringify([
                { ...producto, cantidad: 5 }
            ])
        );
    });

    afterEach(() => {
        cleanup();

        claves.forEach((clave) => {
            if (datosAnteriores[clave] === null) {
                localStorage.removeItem(clave);
            } else {
                localStorage.setItem(
                    clave,
                    datosAnteriores[clave]
                );
            }
        });
    });


    const renderizarCarrito = () => {

        const usuario = {
            id: 3,
            nombre: 'Cliente Demo',
            correo: 'cliente@levelup.test',
            rol: 'CLIENTE'
        };

        render(
            <AuthContext.Provider
                value={{
                    usuario,
                    autenticado: true,
                    cargandoSesion: false,
                    tieneRol: (...roles) =>
                        roles.includes(usuario.rol)
                }}
            >
                <MemoryRouter>
                    <CartProvider>
                        <Carrito />
                    </CartProvider>
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };


    const finalizarCompra = () => {
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Finalizar Compra'
            })
        );
    };


    it('Debe confirmar la compra simulada y vaciar el carrito', async () => {
        renderizarCarrito();

        await act(async () => {
            finalizarCompra();
        });

        const mensaje = await screen.findByText(
            /Compra simulada correctamente/
        );

        expect(mensaje).not.toBeNull();

        const carrito = JSON.parse(
            localStorage.getItem('carrito_levelup')
        );

        expect(carrito.length).toBe(0);
    });


    it('Debe conservar el carrito cuando cambia el stock', async () => {
        localStorage.setItem(
            'productos_levelup',
            JSON.stringify([
                { ...producto, stock: 2 }
            ])
        );

        renderizarCarrito();

        finalizarCompra();

        const alerta = await screen.findByRole('alert');

        expect(alerta.textContent).toContain(
            'Stock insuficiente para completar el pedido.'
        );

        const carrito = JSON.parse(
            localStorage.getItem('carrito_levelup')
        );

        expect(carrito[0].cantidad).toBe(5);
    });

    it('Debe conservar el carrito si el producto fue eliminado', async () => {
        localStorage.setItem('productos_levelup', '[]');

        renderizarCarrito();

        finalizarCompra();

        const alerta = await screen.findByRole('alert');

        expect(alerta.textContent).toContain(
            'Uno de los productos ya no existe.'
        );

        const carrito = JSON.parse(
            localStorage.getItem('carrito_levelup')
        );

        expect(carrito.length).toBe(1);
    });

    it('Debe bloquear la compra cuando el carrito supera su stock', () => {
        localStorage.setItem(
            'carrito_levelup',
            JSON.stringify([
                { ...producto, cantidad: 15 }
            ])
        );

        renderizarCarrito();

        const boton = screen.getByRole('button', {
            name: 'Finalizar Compra'
        });

        expect(boton.disabled).toBe(true);
    });

});