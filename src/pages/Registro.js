import React, { useState, useRef } from 'react';
import { Form, Button, Container, Row, Col, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import {
  registrarUsuario,
  AUTH_SIMULADA
} from '../services/authService';

const Registro = () => {
  const [run, setRun] = useState('');
  const [fechaNac, setFechaNac] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [region, setRegion] = useState('');
  const [comuna, setComuna] = useState('');

  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);
  const navigate = useNavigate();
  
const fechaRef = useRef(null);

const abrirCalendario = () => {
  const campo = fechaRef.current;

  if (!campo) {
    return;
  }

  try {
    if (typeof campo.showPicker === 'function') {
      campo.showPicker();
    } else {
      campo.focus();
    }
  } catch {
    campo.focus();
  }
};


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando) {
      return;
    }

    setError('');

    const runRegex = /^\d{6,8}[0-9kK]$/;

    if (!runRegex.test(run)) {
      setError(
        'El RUN debe tener entre 7 a 9 caracteres (sin puntos ni guion).'
      );
      return;
    }

    const hoy = new Date();

    const fechaNacimiento = new Date(
      fechaNac + 'T00:00:00'
    );

    if (
      Number.isNaN(fechaNacimiento.getTime()) ||
      fechaNacimiento > hoy
    ) {
      setError('La fecha de nacimiento no es válida.');
      return;
    }

    let edad =
      hoy.getFullYear() -
      fechaNacimiento.getFullYear();

    const m =
      hoy.getMonth() -
      fechaNacimiento.getMonth();

    if (
      m < 0 ||
      (
        m === 0 &&
        hoy.getDate() < fechaNacimiento.getDate()
      )
    ) {
      edad--;
    }

    if (edad < 18) {
      setError(
        'Debes ser mayor de 18 años para registrarte.'
      );
      return;
    }

    if (contrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    const usuario = {
      run,
      fechaNacimiento: fechaNac,
      nombre: nombre.trim(),
      apellidos: apellidos.trim(),
      correo: correo.trim().toLowerCase(),
      password: contrasena,
      region,
      comuna
    };

    setProcesando(true);

    try {
      await registrarUsuario(usuario);

      navigate('/login');

    } catch (error) {
      setError(error.message);

    } finally {
      setProcesando(false);
    }
  };



  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col lg={8} xl={7}>

          <div className="registro-panel">

            <div className="text-center mb-4">
              <div className="fs-1 mb-2">🎮</div>

              <h2 className="text-info fw-bold mb-2">
                ÚNETE A LA COMUNIDAD
              </h2>

              <p className="text-secondary mb-0">
                Crea tu cuenta y comienza tu próxima aventura.
              </p>
            </div>

            {AUTH_SIMULADA && (
              <p className="small text-warning">
                🧪 Registro simulado. Utiliza datos ficticios.
                Las cuentas nuevas se perderán al recargar.
              </p>
            )}

            {error && (
              <Alert variant="danger">
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>

              {/* Información personal */}

              <h5 className="registro-seccion">
                01 / Información personal
              </h5>

              <Row className="g-3 mb-4">

                <Col md={6}>
                  <Form.Group controlId="run">
                    <Form.Label>RUN</Form.Label>

                    <Form.Control
                      type="text"
                      value={run}
                      onChange={(e) => setRun(e.target.value)}
                      placeholder="Sin puntos ni guion"
                      maxLength={9}
                      required
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group controlId="fechaNac">
                    <Form.Label>
                      Fecha de Nacimiento
                    </Form.Label>

                    <div className="d-flex gap-2">
                      <Form.Control
                        ref={fechaRef}
                        type="date"
                        value={fechaNac}
                        onChange={(e) =>
                          setFechaNac(e.target.value)
                        }
                        required
                      />

                      <Button
                        type="button"
                        variant="outline-info"
                        onClick={abrirCalendario}
                        aria-label="Abrir calendario"
                      >
                        📅
                      </Button>
                    </div>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group controlId="nombre">
                    <Form.Label>Nombre</Form.Label>

                    <Form.Control
                      type="text"
                      value={nombre}
                      onChange={(e) =>
                        setNombre(e.target.value)
                      }
                      placeholder="Tu nombre"
                      required
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group controlId="apellidos">
                    <Form.Label>Apellidos</Form.Label>

                    <Form.Control
                      type="text"
                      value={apellidos}
                      onChange={(e) =>
                        setApellidos(e.target.value)
                      }
                      placeholder="Tus apellidos"
                      required
                    />
                  </Form.Group>
                </Col>

              </Row>

              {/* Datos de acceso */}

              <h5 className="registro-seccion">
                02 / Datos de acceso
              </h5>

              <Row className="g-3 mb-4">

                <Col xs={12}>
                  <Form.Group controlId="correo">
                    <Form.Label>
                      Correo Electrónico
                    </Form.Label>

                    <Form.Control
                      type="email"
                      value={correo}
                      onChange={(e) =>
                        setCorreo(e.target.value)
                      }
                      placeholder="correo@ejemplo.cl"
                      autoComplete="email"
                      required
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group controlId="contrasena">
                    <Form.Label>Contraseña</Form.Label>

                    <Form.Control
                      type="password"
                      value={contrasena}
                      onChange={(e) =>
                        setContrasena(e.target.value)
                      }
                      autoComplete="new-password"
                      required
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group controlId="confirmarContrasena">
                    <Form.Label>
                      Confirmar Contraseña
                    </Form.Label>

                    <Form.Control
                      type="password"
                      value={confirmarContrasena}
                      onChange={(e) =>
                        setConfirmarContrasena(e.target.value)
                      }
                      autoComplete="new-password"
                      required
                    />
                  </Form.Group>
                </Col>

              </Row>

              {/* Ubicación */}

              <h5 className="registro-seccion">
                03 / Ubicación
              </h5>

              <Row className="g-3 mb-4">

                <Col md={6}>
                  <Form.Group controlId="region">
                    <Form.Label>Región</Form.Label>

                    <Form.Select
                      value={region}
                      onChange={(e) =>
                        setRegion(e.target.value)
                      }
                      required
                    >
                      <option value="">
                        Seleccione...
                      </option>

                      <option value="RM">
                        Metropolitana
                      </option>

                      <option value="V">
                        Valparaíso
                      </option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group controlId="comuna">
                    <Form.Label>Comuna</Form.Label>

                    <Form.Select
                      value={comuna}
                      onChange={(e) =>
                        setComuna(e.target.value)
                      }
                      required
                    >
                      <option value="">
                        Seleccione...
                      </option>

                      <option value="Santiago">
                        Santiago
                      </option>

                      <option value="Vina">
                        Viña del Mar
                      </option>
                    </Form.Select>
                  </Form.Group>
                </Col>

              </Row>

              <Button
                variant="info"
                type="submit"
                className="w-100 py-2 fw-bold text-dark"
                disabled={procesando}
              >
                {procesando
                  ? 'REGISTRANDO...'
                  : 'CREAR MI CUENTA'}
              </Button>

              <div className="text-center mt-3">
                <span className="text-secondary">
                  ¿Ya tienes una cuenta?{' '}
                </span>

                <Link
                  to="/login"
                  className="text-info"
                >
                  Inicia sesión
                </Link>
              </div>

            </Form>
          </div>

        </Col>
      </Row>
    </Container>
  );
};

export default Registro;