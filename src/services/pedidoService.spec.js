import {
  crearPedidoAPI,
  simularPedido
} from './pedidoService';

describe('Servicio de pedidos REST - EP3', () => {

  it('Debe enviar únicamente IDs y cantidades al backend', async () => {
    const carrito = [
      {
        id: 5,
        codigo: 'CO001',
        nombre: 'PlayStation 5',
        precio: 1,
        cantidad: 2
      }
    ];

    const pedido = {
      id: 15,
      total: 1099800,
      estado: 'CONFIRMADO'
    };

    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 201,
      json: async () => pedido
    });

    const resultado = await crearPedidoAPI(carrito);

    expect(window.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/pedidos',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: [
            {
              productoId: 5,
              cantidad: 2
            }
          ]
        })
      }
    );

    expect(resultado).toEqual(pedido);
  });

  it('Debe informar un conflicto por stock insuficiente', async () => {
    spyOn(window, 'fetch').and.resolveTo({
      ok: false,
      status: 409
    });

    await expectAsync(
      crearPedidoAPI([{ id: 5, cantidad: 6 }])
    ).toBeRejectedWithError(
      'Stock insuficiente para completar el pedido.'
    );
  });

  it('Debe rechazar productos sin ID de base de datos', async () => {
    spyOn(window, 'fetch');

    await expectAsync(
      crearPedidoAPI([{ codigo: 'CO001', cantidad: 1 }])
    ).toBeRejectedWithError(
      'El producto no tiene un ID válido.'
    );

    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('Debe rechazar un carrito vacío', async () => {
    spyOn(window, 'fetch');

    await expectAsync(
      crearPedidoAPI([])
    ).toBeRejectedWithError(
      'El carrito está vacío.'
    );

    expect(window.fetch).not.toHaveBeenCalled();
  });

});

describe('Validación simulada de pedidos - EP3', () => {

  let datosAnteriores;

  beforeEach(() => {
    datosAnteriores = localStorage.getItem('productos_levelup');

    localStorage.setItem(
      'productos_levelup',
      JSON.stringify([
        {
          codigo: 'CO001',
          nombre: 'PlayStation 5',
          precio: 500000,
          stock: 5
        }
      ])
    );
  });

  afterEach(() => {
    if (datosAnteriores === null) {
      localStorage.removeItem('productos_levelup');
    } else {
      localStorage.setItem(
        'productos_levelup',
        datosAnteriores
      );
    }
  });

  it('Debe calcular el total usando el precio actual del catálogo', async () => {
    const pedido = await simularPedido([
      {
        codigo: 'CO001',
        precio: 1,
        cantidad: 2
      }
    ]);

    expect(pedido.total).toBe(1000000);
    expect(pedido.estado).toBe('SIMULADO');
    expect(pedido.id).toBeNull();
  });

  it('Debe rechazar cantidades superiores al stock actualizado', async () => {
    await expectAsync(
      simularPedido([
        {
          codigo: 'CO001',
          stock: 20,
          cantidad: 6
        }
      ])
    ).toBeRejectedWithError(
      'Stock insuficiente para completar el pedido.'
    );
  });

  it('Debe acumular cantidades de productos repetidos', async () => {
    await expectAsync(
      simularPedido([
        { codigo: 'CO001', cantidad: 3 },
        { codigo: 'CO001', cantidad: 3 }
      ])
    ).toBeRejectedWithError(
      'Stock insuficiente para completar el pedido.'
    );
  });

  it('Debe conservar el descuento Duoc del 20% en la simulación', async () => {
    const pedido = await simularPedido(
      [{ codigo: 'CO001', cantidad: 2 }],
      true
    );

    expect(pedido.total).toBe(800000);
  });

});