const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1');

// Modo temporal mientras se desarrolla el backend.
export const AUTH_SIMULADA = process.env.REACT_APP_USAR_MOCK === 'true';

// Iniciar sesión mediante Spring Boot.
export async function iniciarSesionAPI(correo, password) {
  const respuesta = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: correo.trim().toLowerCase(),
      password
    })
  });

  if (respuesta.status === 401) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  if (!respuesta.ok) {
    throw new Error(
      `Error al iniciar sesión: ${respuesta.status}`
    );
  }

  const datos = await respuesta.json();

  if (
    typeof datos.accessToken !== 'string' ||
    !datos.accessToken.trim() ||
    datos.tokenType !== 'Bearer'
  ) {
    throw new Error('Respuesta de autenticación inválida.');
  }

  return datos;
}

// Consultar el perfil del usuario autenticado.
export async function consultarPerfilAPI(token) {
  if (!token) {
    throw new Error('No existe una sesión activa.');
  }

  const respuesta = await fetch(`${API_URL}/usuarios/me`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (respuesta.status === 401) {
    throw new Error('La sesión no es válida o ha expirado.');
  }

  if (!respuesta.ok) {
    throw new Error(
      `Error al consultar perfil: ${respuesta.status}`
    );
  }

  return await respuesta.json();
}

// Registrar una nueva cuenta.
export async function registrarUsuarioAPI(usuario) {
  const datos = {
    run: usuario.run,
    fechaNacimiento: usuario.fechaNacimiento,
    nombre: usuario.nombre,
    apellidos: usuario.apellidos,
    correo: usuario.correo.trim().toLowerCase(),
    password: usuario.password,
    region: usuario.region,
    comuna: usuario.comuna
  };

  const respuesta = await fetch(`${API_URL}/auth/registro`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(datos)
  });

  if (respuesta.status === 409) {
    throw new Error('El usuario ya se encuentra registrado.');
  }

  if (respuesta.status === 400) {
    throw new Error('Los datos del registro no son válidos.');
  }

  if (!respuesta.ok) {
    throw new Error(
      `Error al registrar usuario: ${respuesta.status}`
    );
  }
}

// Usuarios ficticios para desarrollo local.
// No utilizar estas credenciales en producción.

const usuariosMock = [
  {
    id: 1,
    nombre: 'Administrador Demo',
    correo: 'admin@levelup.test',
    password: 'Demo1234',
    rol: 'ADMIN'
  },
  {
    id: 2,
    nombre: 'Vendedor Demo',
    correo: 'vendedor@levelup.test',
    password: 'Demo1234',
    rol: 'VENDEDOR'
  },
  {
    id: 3,
    nombre: 'Cliente Demo',
    correo: 'cliente@levelup.test',
    password: 'Demo1234',
    rol: 'CLIENTE'
  }
];

export async function iniciarSesionMock(correo, password) {
  const usuario = usuariosMock.find(
    (u) =>
      u.correo === correo.trim().toLowerCase() &&
      u.password === password
  );

  if (!usuario) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  const { password: clave, ...perfil } = usuario;

  return {
    usuario: perfil,
    accessToken: null,
    simulado: true
  };
}

export async function registrarUsuarioMock(usuario) {
  const correo = usuario.correo.trim().toLowerCase();

  const existe = usuariosMock.some(
    (u) => u.correo === correo
  );

  if (existe) {
    throw new Error('El usuario ya se encuentra registrado.');
  }

  usuariosMock.push({
    id: Math.max(...usuariosMock.map((u) => u.id)) + 1,
    nombre: usuario.nombre,
    correo,
    password: usuario.password,
    rol: 'CLIENTE'
  });
}

export async function iniciarSesion(correo, password) {
  if (AUTH_SIMULADA) {
    return iniciarSesionMock(correo, password);
  }

  const datos = await iniciarSesionAPI(correo, password);

  const usuario = await consultarPerfilAPI(
    datos.accessToken
  );

  return {
    usuario,
    accessToken: datos.accessToken,
    simulado: false
  };
}

export async function registrarUsuario(usuario) {
  if (AUTH_SIMULADA) {
    return registrarUsuarioMock(usuario);
  }

  return registrarUsuarioAPI(usuario);
}


export function cabecerasAutenticadas() {
  if (AUTH_SIMULADA) {
    return {};
  }

  const sesion = JSON.parse(
    sessionStorage.getItem('sesion_levelup') || '{}'
  );

  return sesion.accessToken
    ? { Authorization: `Bearer ${sesion.accessToken}` }
    : {};
}

export async function renovarSesionAPI(token) {
  const respuesta = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!respuesta.ok) {
    throw new Error('No fue posible renovar la sesion.');
  }

  const datos = await respuesta.json();

  if (!datos.accessToken || datos.tokenType !== 'Bearer') {
    throw new Error('Token de renovacion invalido.');
  }

  return datos.accessToken;
}