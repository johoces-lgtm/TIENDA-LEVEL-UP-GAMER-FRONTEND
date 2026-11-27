
import {
  iniciarSesionAPI,
  consultarPerfilAPI,
  registrarUsuarioAPI,
  iniciarSesionMock,
  registrarUsuarioMock
} from './authService';

describe('Servicio de autenticación REST - EP3', () => {

  it('Debe enviar las credenciales al endpoint de login', async () => {
    const datos = {
      accessToken: 'token-de-prueba',
      tokenType: 'Bearer'
    };

    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 200,
      json: async () => datos
    });

    const resultado = await iniciarSesionAPI(
      'cliente@levelup.test',
      'Demo1234'
    );

    expect(window.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: 'cliente@levelup.test',
          password: 'Demo1234'
        })
      }
    );

    expect(resultado).toEqual(datos);
  });

  it('Debe informar credenciales incorrectas', async () => {
    spyOn(window, 'fetch').and.resolveTo({
      ok: false,
      status: 401
    });

    await expectAsync(
      iniciarSesionAPI(
        'cliente@levelup.test',
        'incorrecta'
      )
    ).toBeRejectedWithError(
      'Correo o contraseña incorrectos.'
    );
  });

  it('Debe rechazar una respuesta sin accessToken', async () => {
    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 200,
      json: async () => ({ tokenType: 'Bearer' })
    });

    await expectAsync(
      iniciarSesionAPI(
        'cliente@levelup.test',
        'Demo1234'
      )
    ).toBeRejectedWithError(
      'Respuesta de autenticación inválida.'
    );
  });

  it('Debe consultar el perfil utilizando Bearer', async () => {
    const perfil = {
      id: 3,
      correo: 'cliente@levelup.test',
      rol: 'CLIENTE'
    };

    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 200,
      json: async () => perfil
    });

    const resultado = await consultarPerfilAPI(
      'token-de-prueba'
    );

    expect(window.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/usuarios/me',
      {
        headers: {
          Authorization: 'Bearer token-de-prueba'
        }
      }
    );

    expect(resultado).toEqual(perfil);
  });

  it('Debe informar cuando la sesión no es válida', async () => {
    spyOn(window, 'fetch').and.resolveTo({
      ok: false,
      status: 401
    });

    await expectAsync(
      consultarPerfilAPI('token-de-prueba')
    ).toBeRejectedWithError(
      'La sesión no es válida o ha expirado.'
    );
  });

  it('Debe registrar usuarios sin enviar un rol elegido por el cliente', async () => {
    const usuario = {
      run: '123456785',
      fechaNacimiento: '2000-01-01',
      nombre: 'Usuario',
      apellidos: 'Prueba',
      correo: 'registro@levelup.test',
      password: 'Demo1234',
      region: 'RM',
      comuna: 'Santiago',
      rol: 'ADMIN'
    };

    spyOn(window, 'fetch').and.resolveTo({
      ok: true,
      status: 201
    });

    await registrarUsuarioAPI(usuario);

    const llamada = window.fetch.calls.mostRecent();
    const url = llamada.args[0];
    const opciones = llamada.args[1];
    const datos = JSON.parse(opciones.body);

    expect(url).toBe(
      'http://localhost:8080/api/v1/auth/registro'
    );

    expect(opciones.method).toBe('POST');
    expect(datos.correo).toBe(usuario.correo);
    expect(datos.rol).toBeUndefined();
  });

});

describe('Autenticación simulada - EP3', () => {

  it('Debe identificar los tres roles sin devolver contraseñas', async () => {
    const admin = await iniciarSesionMock(
      'admin@levelup.test',
      'Demo1234'
    );

    const vendedor = await iniciarSesionMock(
      'vendedor@levelup.test',
      'Demo1234'
    );

    const cliente = await iniciarSesionMock(
      'cliente@levelup.test',
      'Demo1234'
    );

    expect(admin.usuario.rol).toBe('ADMIN');
    expect(vendedor.usuario.rol).toBe('VENDEDOR');
    expect(cliente.usuario.rol).toBe('CLIENTE');

    expect(admin.usuario.password).toBeUndefined();
    expect(admin.accessToken).toBeNull();
    expect(admin.simulado).toBe(true);
  });

  it('Debe rechazar una contraseña incorrecta', async () => {
    await expectAsync(
      iniciarSesionMock(
        'admin@levelup.test',
        'incorrecta'
      )
    ).toBeRejectedWithError(
      'Correo o contraseña incorrectos.'
    );
  });

  it('Debe registrar únicamente clientes y rechazar duplicados', async () => {
    const usuario = {
      nombre: 'Usuario de prueba',
      correo: 'nuevo@levelup.test',
      password: 'Demo1234',
      rol: 'ADMIN'
    };

    await registrarUsuarioMock(usuario);

    const resultado = await iniciarSesionMock(
      usuario.correo,
      usuario.password
    );

    expect(resultado.usuario.rol).toBe('CLIENTE');

    await expectAsync(
      registrarUsuarioMock(usuario)
    ).toBeRejectedWithError(
      'El usuario ya se encuentra registrado.'
    );
  });

});
