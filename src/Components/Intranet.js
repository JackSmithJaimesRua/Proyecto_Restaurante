import React, { useMemo, useState, useCallback } from 'react';
import { useKauza } from '../context/KauzaContext';

const SECCIONES_MENU = [
  { id: 'resumen', label: 'Resumen General', icon: '📊' },
  { id: 'mesas', label: 'Control de Mesas', icon: '🪑' },
  { id: 'cocina', label: 'Cocina (KDS)', icon: '👨‍🍳' },
  { id: 'reservas', label: 'Reservas', icon: '📅' },
  { id: 'caja', label: 'Caja & Ventas', icon: '💳' },
  { id: 'carta', label: 'Gestión de Carta', icon: '🍽️' },
  { id: 'horarios', label: 'Horarios', icon: '🕒' },
];

const PLATOS_MAS_VENDIDOS = [
  { id: 1, nombre: 'Ceviche Kauza Ancestral', porciones: '28 porciones', destacado: true },
  { id: 2, nombre: 'Lomo Saltado al Wok', porciones: '22 porciones', destacado: false },
  { id: 3, nombre: 'Trilogía de Causas', porciones: '15 porciones', destacado: false },
];

const SIGUIENTE_ESTADO_COMANDA = {
  Pendiente: 'En preparación',
  'En preparación': 'Listo',
  Listo: 'Pendiente',
};

function normalizarDisponible(valor) {
  if (typeof valor === 'boolean') return valor;
  if (typeof valor === 'number') return valor !== 0;
  if (typeof valor === 'string') {
    const limpio = valor.trim().toLowerCase();
    if (limpio === 'false' || limpio === '0' || limpio === 'agotado') return false;
    if (limpio === 'true' || limpio === '1' || limpio === 'disponible') return true;
  }
  return true;
}

function Intranet() {
  const {
    mesas,
    reservas,
    comandas = [],
    carta = [],
    cargando,
    apiStatus,
    cargarDatos,
    crearMesa,
    actualizarMesa,
    eliminarMesa,
    actualizarReserva,
    eliminarReserva,
    crearComanda,
    actualizarComanda,
    crearPlato,
    actualizarPlato,
    eliminarPlato,
  } = useKauza();

  const [seccionActiva, setSeccionActiva] = useState('resumen');
  const [restauranteAbierto, setRestauranteAbierto] = useState(true);
  const [turnoActual, setTurnoActual] = useState({
    nombre: 'Almuerzo',
    rango: '12:00 PM - 04:00 PM',
  });
  const [filtroReserva, setFiltroReserva] = useState('Todas');
  const [filtroComanda, setFiltroComanda] = useState('Todas');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [nuevaMesa, setNuevaMesa] = useState({
    numero: '',
    zona: 'Salon Principal',
    capacidad: 4,
  });
  const [nuevaComanda, setNuevaComanda] = useState({
    mesa: mesas[0]?.numero || 'Mesa 01',
    platosTexto: '',
    tiempo: '10 min',
    estado: 'Pendiente',
  });
  const [nuevoPlato, setNuevoPlato] = useState({
    nombre: '',
    categoria: 'Fondos',
    precio: '',
  });

  // Estado para Caja & Ventas
  const [cajaAbierta, setCajaAbierta] = useState(true);
  const [metodoFiltro, setMetodoFiltro] = useState('Todos');
  const [nuevoCobro, setNuevoCobro] = useState({
    mesa: mesas[0]?.numero || 'Mesa 02',
    metodo: 'Yape / Plin',
    monto: '',
  });
  const [movimientosCaja, setMovimientosCaja] = useState([
    {
      id: 'VTA-101',
      mesa: 'Mesa 02',
      metodo: 'Tarjeta',
      hora: '13:15',
      monto: 145.0,
      estado: 'Pagado',
    },
    {
      id: 'VTA-102',
      mesa: 'Mesa 04',
      metodo: 'Yape / Plin',
      hora: '13:42',
      monto: 98.0,
      estado: 'Pagado',
    },
    {
      id: 'VTA-103',
      mesa: 'Mesa 09',
      metodo: 'Efectivo',
      hora: '14:05',
      monto: 64.0,
      estado: 'Pendiente',
    },
  ]);

  // Estado para Horarios
  const [turnosOperativos, setTurnosOperativos] = useState([
    {
      id: 'TRN-1',
      nombre: 'Almuerzo',
      inicio: '12:00',
      fin: '16:00',
      rangoTexto: '12:00 PM - 04:00 PM',
      activo: true,
    },
    {
      id: 'TRN-2',
      nombre: 'Cena',
      inicio: '18:00',
      fin: '23:00',
      rangoTexto: '06:00 PM - 11:00 PM',
      activo: false,
    },
    {
      id: 'TRN-3',
      nombre: 'Preparación / Mise en Place',
      inicio: '09:30',
      fin: '12:00',
      rangoTexto: '09:30 AM - 12:00 PM',
      activo: false,
    },
  ]);

  const [edicionTurno, setEdicionTurno] = useState({
    id: 'TRN-1',
    inicio: '12:00',
    fin: '16:00',
  });

  const [horariosSemana, setHorariosSemana] = useState([
    { dia: 'Lunes', turno: 'Almuerzo y Cena', horas: '12:00 PM - 11:00 PM', estado: 'Abierto' },
    { dia: 'Martes', turno: 'Almuerzo y Cena', horas: '12:00 PM - 11:00 PM', estado: 'Abierto' },
    { dia: 'Miércoles', turno: 'Almuerzo y Cena', horas: '12:00 PM - 11:00 PM', estado: 'Abierto' },
    { dia: 'Jueves', turno: 'Almuerzo y Cena', horas: '12:00 PM - 11:00 PM', estado: 'Abierto' },
    { dia: 'Viernes', turno: 'Almuerzo y Cena', horas: '12:00 PM - 11:30 PM', estado: 'Abierto' },
    { dia: 'Sábado', turno: 'Almuerzo y Cena', horas: '12:00 PM - 11:30 PM', estado: 'Abierto' },
    { dia: 'Domingo', turno: 'Almuerzo Familiar', horas: '12:00 PM - 06:00 PM', estado: 'Horario Especial' },
  ]);

  const etiquetaOrigen =
    apiStatus === 'api' ? 'API XAMPP (api.php)' : 'Respaldo Local';

  const metricas = useMemo(() => {
    const totalMesas = mesas.length;
    const libres = mesas.filter((m) => m.estado === 'libre').length;
    const ocupadas = mesas.filter((m) => m.estado === 'ocupada').length;
    const reservadas = mesas.filter((m) => m.estado === 'reservada').length;
    const porcentajeOcupacion =
      totalMesas > 0 ? Math.round((ocupadas / totalMesas) * 100) : 0;

    const confirmadas = reservas.filter((r) => r.estado === 'Confirmada').length;
    const pendientes = reservas.filter((r) => r.estado === 'Pendiente').length;
    const comandasActivas = comandas.filter((c) => c.estado !== 'Listo').length;

    return {
      totalMesas,
      libres,
      ocupadas,
      reservadas,
      porcentajeOcupacion,
      totalReservas: reservas.length,
      confirmadas,
      pendientes,
      comandasActivas,
    };
  }, [mesas, reservas, comandas]);

  const reservasFiltradas = useMemo(() => {
    if (filtroReserva === 'Todas') return reservas;
    return reservas.filter((r) => r.estado === filtroReserva);
  }, [reservas, filtroReserva]);

  const comandasFiltradas = useMemo(() => {
    if (filtroComanda === 'Todas') return comandas;
    return comandas.filter((c) => c.estado === filtroComanda);
  }, [comandas, filtroComanda]);

  const cartaFiltrada = useMemo(() => {
    if (filtroCategoria === 'Todas') return carta;
    return carta.filter((p) => p.categoria === filtroCategoria);
  }, [carta, filtroCategoria]);

  const resumenCaja = useMemo(() => {
    const pagados = movimientosCaja.filter((m) => m.estado === 'Pagado');
    const totalMovimientos = pagados.reduce(
      (acc, item) => acc + Number(item.monto || 0),
      0
    );
    const efectivo = pagados
      .filter((m) => m.metodo === 'Efectivo')
      .reduce((acc, item) => acc + Number(item.monto || 0), 0);
    const tarjeta = pagados
      .filter((m) => m.metodo === 'Tarjeta')
      .reduce((acc, item) => acc + Number(item.monto || 0), 0);
    const digital = pagados
      .filter((m) => m.metodo === 'Yape / Plin')
      .reduce((acc, item) => acc + Number(item.monto || 0), 0);

    return {
      totalDia: 4250 + totalMovimientos,
      efectivo,
      tarjeta,
      digital,
    };
  }, [movimientosCaja]);

  const movimientosFiltrados = useMemo(() => {
    if (metodoFiltro === 'Todos') return movimientosCaja;
    return movimientosCaja.filter((m) => m.metodo === metodoFiltro);
  }, [movimientosCaja, metodoFiltro]);

  const handleCrearMesa = useCallback(
    async (e) => {
      e.preventDefault();
      if (!nuevaMesa.numero.trim()) return;
      await crearMesa({
        numero: nuevaMesa.numero.trim(),
        zona: nuevaMesa.zona,
        capacidad: Number(nuevaMesa.capacidad) || 2,
        estado: 'libre',
      });
      setNuevaMesa((prev) => ({ ...prev, numero: '' }));
    },
    [crearMesa, nuevaMesa]
  );

  const handleCambiarEstadoMesa = useCallback(
    async (id, nuevoEstado) => {
      await actualizarMesa(id, { estado: nuevoEstado });
    },
    [actualizarMesa]
  );

  const handleCambiarEstadoReserva = useCallback(
    async (reserva) => {
      const siguienteEstado =
        reserva.estado === 'Confirmada' ? 'Pendiente' : 'Confirmada';
      await actualizarReserva(reserva.id, { estado: siguienteEstado });
    },
    [actualizarReserva]
  );

  const handleCrearComanda = useCallback(
    async (e) => {
      e.preventDefault();
      const platos = nuevaComanda.platosTexto
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      if (!nuevaComanda.mesa || platos.length === 0 || !crearComanda) return;

      const mesaObj = mesas.find((m) => m.numero === nuevaComanda.mesa);

      await crearComanda({
        mesa: nuevaComanda.mesa,
        zona: mesaObj?.zona || 'Salon Principal',
        tiempo: nuevaComanda.tiempo.trim() || '10 min',
        estado: nuevaComanda.estado,
        platos,
      });

      setNuevaComanda((prev) => ({ ...prev, platosTexto: '' }));
    },
    [crearComanda, mesas, nuevaComanda]
  );

  const handleAvanzarComanda = useCallback(
    async (cmd) => {
      const siguienteEstado =
        SIGUIENTE_ESTADO_COMANDA[cmd.estado] || 'Pendiente';
      if (actualizarComanda) {
        await actualizarComanda(cmd.id, { estado: siguienteEstado });
      }
    },
    [actualizarComanda]
  );

  const handleCrearPlato = useCallback(
    async (e) => {
      e.preventDefault();
      const precioNum = parseFloat(nuevoPlato.precio);
      if (
        !nuevoPlato.nombre.trim() ||
        Number.isNaN(precioNum) ||
        precioNum <= 0 ||
        !crearPlato
      ) {
        return;
      }

      await crearPlato({
        nombre: nuevoPlato.nombre.trim(),
        categoria: nuevoPlato.categoria,
        precio: precioNum,
        disponible: true,
      });

      setNuevoPlato((prev) => ({ ...prev, nombre: '', precio: '' }));
    },
    [crearPlato, nuevoPlato]
  );

  const handleAlternarDisponibilidad = useCallback(
    async (plato) => {
      if (actualizarPlato) {
        const estadoActual = normalizarDisponible(plato.disponible);
        await actualizarPlato(plato.id, { disponible: !estadoActual });
      }
    },
    [actualizarPlato]
  );

  const handleRegistrarCobro = useCallback(
    (e) => {
      e.preventDefault();
      const montoNum = parseFloat(nuevoCobro.monto);
      if (!nuevoCobro.mesa || Number.isNaN(montoNum) || montoNum <= 0) return;

      const horaFormateada = new Date().toTimeString().slice(0, 5);
      const registro = {
        id: `VTA-${String(Date.now()).slice(-3)}`,
        mesa: nuevoCobro.mesa,
        metodo: nuevoCobro.metodo,
        hora: horaFormateada,
        monto: montoNum,
        estado: 'Pagado',
      };

      setMovimientosCaja((prev) => [registro, ...prev]);
      setNuevoCobro((prev) => ({ ...prev, monto: '' }));
    },
    [nuevoCobro]
  );

  const handleAlternarEstadoCobro = useCallback((id) => {
    setMovimientosCaja((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, estado: item.estado === 'Pagado' ? 'Pendiente' : 'Pagado' }
          : item
      )
    );
  }, []);

  const formatearHora12h = useCallback((hora24) => {
    if (!hora24 || !hora24.includes(':')) return hora24;
    const [hh, mm] = hora24.split(':').map(Number);
    const sufijo = hh >= 12 ? 'PM' : 'AM';
    const hora12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${String(hora12).padStart(2, '0')}:${String(mm || 0).padStart(2, '0')} ${sufijo}`;
  }, []);

  const handleActivarTurno = useCallback((turno) => {
    setTurnosOperativos((prev) =>
      prev.map((t) => ({ ...t, activo: t.id === turno.id }))
    );
    setTurnoActual({
      nombre: turno.nombre,
      rango: turno.rangoTexto,
    });
    setEdicionTurno({
      id: turno.id,
      inicio: turno.inicio,
      fin: turno.fin,
    });
  }, []);

  const handleGuardarHorarioTurno = useCallback(
    (e) => {
      e.preventDefault();
      if (!edicionTurno.inicio || !edicionTurno.fin) return;

      const nuevoRango = `${formatearHora12h(edicionTurno.inicio)} - ${formatearHora12h(edicionTurno.fin)}`;

      setTurnosOperativos((prev) =>
        prev.map((t) => {
          if (t.id !== edicionTurno.id) return t;
          const actualizado = {
            ...t,
            inicio: edicionTurno.inicio,
            fin: edicionTurno.fin,
            rangoTexto: nuevoRango,
          };
          if (t.activo || turnoActual.nombre === t.nombre) {
            setTurnoActual({ nombre: t.nombre, rango: nuevoRango });
          }
          return actualizado;
        })
      );
    },
    [edicionTurno, formatearHora12h, turnoActual.nombre]
  );

  const handleAlternarEstadoDia = useCallback((diaNombre) => {
    setHorariosSemana((prev) =>
      prev.map((item) => {
        if (item.dia !== diaNombre) return item;
        const siguiente =
          item.estado === 'Abierto'
            ? 'Horario Especial'
            : item.estado === 'Horario Especial'
            ? 'Cerrado'
            : 'Abierto';
        return { ...item, estado: siguiente };
      })
    );
  }, []);

  const alternarTurno = useCallback(() => {
    setTurnoActual((prev) =>
      prev.nombre === 'Almuerzo'
        ? { nombre: 'Cena', rango: '06:00 PM - 11:00 PM' }
        : { nombre: 'Almuerzo', rango: '12:00 PM - 04:00 PM' }
    );
  }, []);

  return (
    <section className="bg-light min-vh-100 pb-5">
      <div
        className="text-white py-4 px-4 shadow-sm"
        style={{ backgroundColor: '#0c2340' }}
      >
        <div className="container-fluid d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h1 className="h3 mb-0 fw-bold text-white">
                Panel de Control Operativo
              </h1>
              <span
                className={`badge ${
                  apiStatus === 'api' ? 'bg-success' : 'bg-secondary'
                }`}
              >
                {etiquetaOrigen}
              </span>
            </div>
            <p className="mb-0 small" style={{ color: '#f5b800' }}>
              Sistema de Gestión Integral - Restaurante &amp; Salón Kauza
            </p>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={cargarDatos}
              disabled={cargando}
            >
              {cargando ? 'Sincronizando...' : 'Sincronizar API'}
            </button>
            <span
              className={`badge px-3 py-2 fs-6 ${
                restauranteAbierto ? 'bg-success' : 'bg-danger'
              }`}
            >
              • {restauranteAbierto ? 'RESTAURANTE ABIERTO' : 'RESTAURANTE CERRADO'}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={() => setRestauranteAbierto((prev) => !prev)}
            >
              Cambiar Estado
            </button>
          </div>
        </div>
      </div>

      <div className="container-fluid mt-4 px-4">
        <div className="row g-4">
          <aside className="col-lg-3 col-xl-2">
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-body p-2">
                <div className="text-muted fw-semibold small px-2 py-2">
                  MENÚ OPERATIVO
                </div>
                <div className="list-group list-group-flush">
                  {SECCIONES_MENU.map((item) => {
                    const activa = seccionActiva === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSeccionActiva(item.id)}
                        className={`list-group-item list-group-item-action border-0 rounded mb-1 d-flex align-items-center gap-2 fw-medium ${
                          activa ? 'text-dark fw-bold' : 'text-secondary'
                        }`}
                        style={
                          activa ? { backgroundColor: '#f7b500' } : undefined
                        }
                      >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm text-center">
              <div className="card-body">
                <div className="text-muted small fw-semibold mb-2">
                  TURNO ACTUAL
                </div>
                <button
                  type="button"
                  onClick={alternarTurno}
                  className="btn btn-dark w-100 fw-semibold py-2"
                  title="Clic para alternar turno"
                >
                  {turnoActual.nombre}
                </button>
                <div className="text-muted small mt-2">{turnoActual.rango}</div>
              </div>
            </div>
          </aside>

          <main className="col-lg-9 col-xl-10">
            {seccionActiva === 'resumen' && (
              <>
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body d-flex justify-content-between align-items-center py-3">
                    <h2 className="h5 mb-0 fw-bold">
                      📊 Métricas y Resumen del Día
                    </h2>
                    <span className="text-muted small">
                      Actualización automática
                    </span>
                  </div>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-sm-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100 border-start border-4 border-primary">
                      <div className="card-body">
                        <div className="text-muted small fw-semibold">
                          MESAS OCUPADAS
                        </div>
                        <div className="h2 fw-bold mt-2 mb-1">
                          {metricas.ocupadas} / {metricas.totalMesas || 10}
                        </div>
                        <div className="small text-success">
                          {metricas.porcentajeOcupacion}% de ocupación actual
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100 border-start border-4 border-info">
                      <div className="card-body">
                        <div className="text-muted small fw-semibold">
                          COMANDAS ACTIVAS
                        </div>
                        <div className="h2 fw-bold text-primary mt-2 mb-1">
                          {metricas.comandasActivas} Pedidos
                        </div>
                        <div className="small text-muted">
                          En proceso en cocina
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100 border-start border-4 border-warning">
                      <div className="card-body">
                        <div className="text-muted small fw-semibold">
                          RESERVAS HOY
                        </div>
                        <div className="h2 fw-bold mt-2 mb-1">
                          {metricas.totalReservas} Solicitudes
                        </div>
                        <div className="small text-muted">
                          {metricas.pendientes} pendientes de confirmar
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100 border-start border-4 border-warning">
                      <div className="card-body">
                        <div className="text-muted small fw-semibold">
                          VENTA TOTAL DEL DÍA
                        </div>
                        <div
                          className="h2 fw-bold mt-2 mb-1"
                          style={{ color: '#e69500' }}
                        >
                          S/ {resumenCaja.totalDia.toLocaleString('es-PE')}
                        </div>
                        <div className="small text-muted">
                          Corte de caja en curso
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row g-4">
                  <div className="col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <h3 className="h6 fw-bold mb-3">
                          🏆 Platos Más Vendidos
                        </h3>
                        <div className="d-flex flex-column gap-2">
                          {PLATOS_MAS_VENDIDOS.map((plato) => (
                            <div
                              key={plato.id}
                              className="d-flex justify-content-between align-items-center p-3 rounded bg-light"
                            >
                              <span className="fw-medium">
                                {plato.id}. {plato.nombre}
                              </span>
                              <span
                                className={`badge ${
                                  plato.destacado
                                    ? 'bg-warning text-dark'
                                    : 'bg-secondary'
                                }`}
                              >
                                {plato.porciones}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body">
                        <h3 className="h6 fw-bold mb-3">
                          🔔 Alertas del Sistema
                        </h3>
                        <div className="d-flex flex-column gap-3">
                          <div className="alert alert-warning mb-0">
                            <strong>Mesa VIP 07:</strong> Solicitud de reserva
                            pendiente.
                          </div>
                          <div className="alert alert-success mb-0">
                            <strong>Control de Calidad:</strong> Inventario del
                            día ok.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {seccionActiva === 'mesas' && (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                    <div>
                      <h2 className="h5 fw-bold mb-1">Control de Mesas</h2>
                      <p className="text-muted small mb-0">
                        Gestiona disponibilidad, zonas y capacidad en tiempo real
                      </p>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                      <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2">
                        {metricas.libres} Libres
                      </span>
                      <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-2">
                        {metricas.ocupadas} Ocupadas
                      </span>
                      <span className="badge bg-warning-subtle text-dark border border-warning-subtle px-3 py-2">
                        {metricas.reservadas} Reservadas
                      </span>
                    </div>
                  </div>

                  <form
                    onSubmit={handleCrearMesa}
                    className="row g-2 p-3 mb-4 rounded bg-light border align-items-end"
                  >
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold mb-1">
                        Número o nombre
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej. Mesa 11"
                        value={nuevaMesa.numero}
                        onChange={(e) =>
                          setNuevaMesa((prev) => ({
                            ...prev,
                            numero: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold mb-1">
                        Zona
                      </label>
                      <select
                        className="form-select"
                        value={nuevaMesa.zona}
                        onChange={(e) =>
                          setNuevaMesa((prev) => ({
                            ...prev,
                            zona: e.target.value,
                          }))
                        }
                      >
                        <option value="Salon Principal">Salon Principal</option>
                        <option value="Terraza">Terraza</option>
                        <option value="VIP / Privado">VIP / Privado</option>
                        <option value="Barra">Barra</option>
                      </select>
                    </div>
                    <div className="col-md-2">
                      <label className="form-label small fw-semibold mb-1">
                        Capacidad
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        className="form-control"
                        value={nuevaMesa.capacidad}
                        onChange={(e) =>
                          setNuevaMesa((prev) => ({
                            ...prev,
                            capacidad: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-2">
                      <button type="submit" className="btn btn-dark w-100 fw-semibold">
                        + Agregar Mesa
                      </button>
                    </div>
                  </form>

                  <div className="row g-3">
                    {mesas.map((m) => {
                      const estilosEstado = {
                        libre: {
                          borde: 'border-success',
                          badge: 'bg-success text-white',
                          texto: 'Libre',
                        },
                        ocupada: {
                          borde: 'border-danger',
                          badge: 'bg-danger text-white',
                          texto: 'Ocupada',
                        },
                        reservada: {
                          borde: 'border-warning',
                          badge: 'bg-warning text-dark',
                          texto: 'Reservada',
                        },
                      }[m.estado] || {
                        borde: 'border-secondary',
                        badge: 'bg-secondary text-white',
                        texto: m.estado,
                      };

                      return (
                        <div key={m.id} className="col-sm-6 col-md-4 col-xl-3">
                          <div
                            className={`card h-100 shadow-sm border-0 border-start border-4 ${estilosEstado.borde}`}
                          >
                            <div className="card-body d-flex flex-column justify-content-between">
                              <div>
                                <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                                  <div className="fw-bold fs-6">{m.numero}</div>
                                  <span className={`badge ${estilosEstado.badge}`}>
                                    {estilosEstado.texto}
                                  </span>
                                </div>
                                <div className="text-muted small mb-3">
                                  {m.zona} • <strong>{m.capacidad} pax</strong>
                                </div>
                              </div>

                              <div className="d-flex gap-2">
                                <select
                                  className="form-select form-select-sm"
                                  value={m.estado}
                                  onChange={(e) =>
                                    handleCambiarEstadoMesa(m.id, e.target.value)
                                  }
                                >
                                  <option value="libre">libre</option>
                                  <option value="ocupada">ocupada</option>
                                  <option value="reservada">reservada</option>
                                </select>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => eliminarMesa(m.id)}
                                  title="Eliminar mesa"
                                >
                                  ×
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {seccionActiva === 'cocina' && (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                    <div>
                      <h2 className="h5 fw-bold mb-1">Cocina (KDS)</h2>
                      <p className="text-muted small mb-0">
                        Turno <strong>{turnoActual.nombre}</strong> ({turnoActual.rango}) • {metricas.comandasActivas} pedidos activos
                      </p>
                    </div>

                    <select
                      className="form-select form-select-sm w-auto"
                      value={filtroComanda}
                      onChange={(e) => setFiltroComanda(e.target.value)}
                    >
                      <option value="Todas">Todas las comandas</option>
                      <option value="Pendiente">Pendiente</option>
                      <option value="En preparación">En preparación</option>
                      <option value="Listo">Listo</option>
                    </select>
                  </div>

                  <form
                    onSubmit={handleCrearComanda}
                    className="row g-2 p-3 mb-4 rounded bg-light border align-items-end"
                  >
                    <div className="col-md-3">
                      <label className="form-label small mb-1">Mesa</label>
                      <select
                        className="form-select"
                        value={nuevaComanda.mesa}
                        onChange={(e) =>
                          setNuevaComanda((prev) => ({
                            ...prev,
                            mesa: e.target.value,
                          }))
                        }
                      >
                        {mesas.map((m) => (
                          <option key={m.id} value={m.numero}>
                            {m.numero}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-5">
                      <label className="form-label small mb-1">Platos</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej. 1x Ceviche, 2x Lomo Saltado"
                        value={nuevaComanda.platosTexto}
                        onChange={(e) =>
                          setNuevaComanda((prev) => ({
                            ...prev,
                            platosTexto: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="col-md-2">
                      <label className="form-label small mb-1">Tiempo</label>
                      <input
                        type="text"
                        className="form-control"
                        value={nuevaComanda.tiempo}
                        onChange={(e) =>
                          setNuevaComanda((prev) => ({
                            ...prev,
                            tiempo: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="col-md-2">
                      <button type="submit" className="btn btn-dark w-100">
                        + Nueva Comanda
                      </button>
                    </div>
                  </form>

                  <div className="row g-3">
                    {comandasFiltradas.map((cmd) => {
                      const badgeEstado =
                        cmd.estado === 'Listo'
                          ? 'bg-success text-white'
                          : cmd.estado === 'En preparación'
                          ? 'bg-primary text-white'
                          : 'bg-warning text-dark';

                      const bordeEstado =
                        cmd.estado === 'Listo'
                          ? 'border-success'
                          : cmd.estado === 'En preparación'
                          ? 'border-primary'
                          : 'border-warning';

                      return (
                        <div key={cmd.id} className="col-md-6 col-xl-4">
                          <div
                            className={`card h-100 shadow-sm border-0 border-start border-4 ${bordeEstado}`}
                          >
                            <div className="card-body d-flex flex-column justify-content-between">
                              <div>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <span className="fw-bold">
                                    {cmd.id} • {cmd.mesa}
                                  </span>
                                  <span className={`badge ${badgeEstado}`}>
                                    {cmd.estado}
                                  </span>
                                </div>
                                <div className="text-muted small mb-3">
                                  {cmd.zona} • Tiempo: <strong>{cmd.tiempo}</strong>
                                </div>
                                <ul className="list-unstyled small mb-3">
                                  {(cmd.platos || []).map((plato, idx) => (
                                    <li key={idx} className="py-1 border-bottom">
                                      • {plato}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <button
                                type="button"
                                className="btn btn-sm btn-dark w-100 fw-semibold"
                                onClick={() => handleAvanzarComanda(cmd)}
                              >
                                Avanzar a: {SIGUIENTE_ESTADO_COMANDA[cmd.estado] || 'Pendiente'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {seccionActiva === 'reservas' && (
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <h2 className="h5 fw-bold mb-0">Reservas Registradas</h2>
                    <select
                      className="form-select form-select-sm w-auto"
                      value={filtroReserva}
                      onChange={(e) => setFiltroReserva(e.target.value)}
                    >
                      <option value="Todas">Todas</option>
                      <option value="Confirmada">Confirmada</option>
                      <option value="Pendiente">Pendiente</option>
                    </select>
                  </div>

                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th>Cliente</th>
                          <th>Fecha</th>
                          <th>Hora</th>
                          <th>Personas</th>
                          <th>Mesa</th>
                          <th>Estado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservasFiltradas.map((r) => (
                          <tr key={r.id}>
                            <td>{r.cliente}</td>
                            <td>{r.fecha}</td>
                            <td>{r.hora}</td>
                            <td>{r.personas}</td>
                            <td>{r.mesa}</td>
                            <td>
                              <span
                                className={`badge ${
                                  r.estado === 'Confirmada'
                                    ? 'bg-success'
                                    : 'bg-warning text-dark'
                                }`}
                              >
                                {r.estado}
                              </span>
                            </td>
                            <td className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-success"
                                onClick={() => handleCambiarEstadoReserva(r)}
                              >
                                Cambiar estado
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => eliminarReserva(r.id)}
                              >
                                Eliminar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {seccionActiva === 'caja' && (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                    <div>
                      <h2 className="h5 fw-bold mb-1">Caja &amp; Ventas</h2>
                      <p className="text-muted small mb-0">
                        Turno <strong>{turnoActual.nombre}</strong> ({turnoActual.rango}) • Control de cobros y cierre diario
                      </p>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <span
                        className={`badge px-3 py-2 ${
                          cajaAbierta ? 'bg-success' : 'bg-secondary'
                        }`}
                      >
                        {cajaAbierta ? 'Caja Abierta' : 'Caja Cerrada'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark"
                        onClick={() => setCajaAbierta((prev) => !prev)}
                      >
                        {cajaAbierta ? 'Cerrar Caja' : 'Abrir Caja'}
                      </button>
                      <select
                        className="form-select form-select-sm w-auto"
                        value={metodoFiltro}
                        onChange={(e) => setMetodoFiltro(e.target.value)}
                      >
                        <option value="Todos">Todos los métodos</option>
                        <option value="Efectivo">Efectivo</option>
                        <option value="Tarjeta">Tarjeta</option>
                        <option value="Yape / Plin">Yape / Plin</option>
                      </select>
                    </div>
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-sm-6 col-xl-3">
                      <div className="card border-0 bg-light h-100 border-start border-4 border-warning">
                        <div className="card-body py-3">
                          <div className="text-muted small fw-semibold">
                            VENTA TOTAL DÍA
                          </div>
                          <div
                            className="h4 fw-bold mt-1 mb-0"
                            style={{ color: '#e69500' }}
                          >
                            S/ {resumenCaja.totalDia.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-6 col-xl-3">
                      <div className="card border-0 bg-light h-100 border-start border-4 border-success">
                        <div className="card-body py-3">
                          <div className="text-muted small fw-semibold">
                            EFECTIVO
                          </div>
                          <div className="h4 fw-bold mt-1 mb-0">
                            S/ {resumenCaja.efectivo.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-6 col-xl-3">
                      <div className="card border-0 bg-light h-100 border-start border-4 border-primary">
                        <div className="card-body py-3">
                          <div className="text-muted small fw-semibold">
                            TARJETA
                          </div>
                          <div className="h4 fw-bold mt-1 mb-0">
                            S/ {resumenCaja.tarjeta.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-6 col-xl-3">
                      <div className="card border-0 bg-light h-100 border-start border-4 border-info">
                        <div className="card-body py-3">
                          <div className="text-muted small fw-semibold">
                            YAPE / PLIN
                          </div>
                          <div className="h4 fw-bold mt-1 mb-0">
                            S/ {resumenCaja.digital.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={handleRegistrarCobro}
                    className="row g-2 p-3 mb-4 rounded bg-light border align-items-end"
                  >
                    <div className="col-md-3">
                      <label className="form-label small mb-1">Mesa</label>
                      <select
                        className="form-select"
                        value={nuevoCobro.mesa}
                        onChange={(e) =>
                          setNuevoCobro((prev) => ({
                            ...prev,
                            mesa: e.target.value,
                          }))
                        }
                      >
                        {mesas.map((m) => (
                          <option key={m.id} value={m.numero}>
                            {m.numero}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small mb-1">
                        Método de pago
                      </label>
                      <select
                        className="form-select"
                        value={nuevoCobro.metodo}
                        onChange={(e) =>
                          setNuevoCobro((prev) => ({
                            ...prev,
                            metodo: e.target.value,
                          }))
                        }
                      >
                        <option value="Yape / Plin">Yape / Plin</option>
                        <option value="Tarjeta">Tarjeta</option>
                        <option value="Efectivo">Efectivo</option>
                      </select>
                    </div>

                    <div className="col-md-3">
                      <label className="form-label small mb-1">Monto (S/)</label>
                      <input
                        type="number"
                        step="0.50"
                        min="1"
                        className="form-control"
                        placeholder="Ej. 85.00"
                        value={nuevoCobro.monto}
                        onChange={(e) =>
                          setNuevoCobro((prev) => ({
                            ...prev,
                            monto: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="col-md-2">
                      <button
                        type="submit"
                        className="btn btn-dark w-100"
                        disabled={!cajaAbierta}
                      >
                        + Registrar Cobro
                      </button>
                    </div>
                  </form>

                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Ticket</th>
                          <th>Mesa</th>
                          <th>Método</th>
                          <th>Hora</th>
                          <th>Monto</th>
                          <th>Estado</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {movimientosFiltrados.map((item) => (
                          <tr key={item.id}>
                            <td className="fw-semibold">{item.id}</td>
                            <td>{item.mesa}</td>
                            <td>{item.metodo}</td>
                            <td>{item.hora}</td>
                            <td className="fw-bold">
                              S/ {Number(item.monto).toFixed(2)}
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  item.estado === 'Pagado'
                                    ? 'bg-success'
                                    : 'bg-warning text-dark'
                                }`}
                              >
                                {item.estado}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-dark"
                                onClick={() =>
                                  handleAlternarEstadoCobro(item.id)
                                }
                              >
                                {item.estado === 'Pagado'
                                  ? 'Marcar Pendiente'
                                  : 'Confirmar Pago'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {seccionActiva === 'carta' && (
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div>
                      <h2 className="h5 fw-bold mb-0">Carta Registrada</h2>
                      <p className="text-muted small mb-0">
                        {carta.filter((p) => normalizarDisponible(p.disponible)).length} disponibles •{' '}
                        {carta.filter((p) => !normalizarDisponible(p.disponible)).length} agotados
                      </p>
                    </div>

                    <select
                      className="form-select form-select-sm w-auto"
                      value={filtroCategoria}
                      onChange={(e) => setFiltroCategoria(e.target.value)}
                    >
                      <option value="Todas">Todas</option>
                      <option value="Entradas">Entradas</option>
                      <option value="Fondos">Fondos</option>
                      <option value="Bebidas">Bebidas</option>
                      <option value="Postres">Postres</option>
                    </select>
                  </div>

                  <form
                    onSubmit={handleCrearPlato}
                    className="row g-2 p-3 mb-3 rounded bg-light border align-items-end"
                  >
                    <div className="col-md-5">
                      <label className="form-label small mb-1">Plato</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Ej. Arroz con Mariscos"
                        value={nuevoPlato.nombre}
                        onChange={(e) =>
                          setNuevoPlato((prev) => ({
                            ...prev,
                            nombre: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small mb-1">Categoría</label>
                      <select
                        className="form-select form-select-sm"
                        value={nuevoPlato.categoria}
                        onChange={(e) =>
                          setNuevoPlato((prev) => ({
                            ...prev,
                            categoria: e.target.value,
                          }))
                        }
                      >
                        <option value="Entradas">Entradas</option>
                        <option value="Fondos">Fondos</option>
                        <option value="Bebidas">Bebidas</option>
                        <option value="Postres">Postres</option>
                      </select>
                    </div>
                    <div className="col-md-2">
                      <label className="form-label small mb-1">Precio (S/)</label>
                      <input
                        type="number"
                        step="0.50"
                        min="1"
                        className="form-control form-control-sm"
                        placeholder="45.00"
                        value={nuevoPlato.precio}
                        onChange={(e) =>
                          setNuevoPlato((prev) => ({
                            ...prev,
                            precio: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="col-md-2">
                      <button type="submit" className="btn btn-sm btn-dark w-100">
                        + Agregar Plato
                      </button>
                    </div>
                  </form>

                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Plato</th>
                          <th>Categoría</th>
                          <th>Precio</th>
                          <th>Estado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cartaFiltrada.map((plato) => {
                          const disponible = normalizarDisponible(plato.disponible);
                          return (
                            <tr key={plato.id}>
                              <td>{plato.id}</td>
                              <td>{plato.nombre}</td>
                              <td>{plato.categoria}</td>
                              <td>S/ {Number(plato.precio).toFixed(2)}</td>
                              <td>
                                <span
                                  className={`badge ${
                                    disponible
                                      ? 'bg-success'
                                      : 'bg-warning text-dark'
                                  }`}
                                >
                                  {disponible ? 'Disponible' : 'Agotado'}
                                </span>
                              </td>
                              <td className="d-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-success"
                                  onClick={() =>
                                    handleAlternarDisponibilidad(plato)
                                  }
                                >
                                  Cambiar estado
                                </button>
                                {eliminarPlato && (
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => eliminarPlato(plato.id)}
                                  >
                                    Eliminar
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {seccionActiva === 'horarios' && (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                    <div>
                      <h2 className="h5 fw-bold mb-1">Horarios</h2>
                      <p className="text-muted small mb-0">
                        Turno activo: <strong>{turnoActual.nombre}</strong> ({turnoActual.rango}) • Configura turnos y atención semanal
                      </p>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                      <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2">
                        {horariosSemana.filter((d) => d.estado !== 'Cerrado').length} Días Activos
                      </span>
                      <span className="badge bg-warning-subtle text-dark border border-warning-subtle px-3 py-2">
                        Turno: {turnoActual.nombre}
                      </span>
                    </div>
                  </div>

                  <div className="row g-3 mb-4">
                    {turnosOperativos.map((t) => {
                      const esActivo = turnoActual.nombre === t.nombre;
                      return (
                        <div key={t.id} className="col-md-4">
                          <div
                            className={`card h-100 bg-light border-0 border-start border-4 ${
                              esActivo ? 'border-success' : 'border-secondary'
                            }`}
                          >
                            <div className="card-body d-flex flex-column justify-content-between py-3">
                              <div>
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                  <span className="fw-bold">{t.nombre}</span>
                                  <span
                                    className={`badge ${
                                      esActivo ? 'bg-success' : 'bg-secondary'
                                    }`}
                                  >
                                    {esActivo ? 'Activo' : 'Disponible'}
                                  </span>
                                </div>
                                <div className="text-muted small mb-3">
                                  {t.rangoTexto}
                                </div>
                              </div>

                              <button
                                type="button"
                                className={`btn btn-sm w-100 fw-semibold ${
                                  esActivo ? 'btn-dark' : 'btn-outline-dark'
                                }`}
                                onClick={() => handleActivarTurno(t)}
                              >
                                {esActivo ? 'Turno Seleccionado' : 'Activar Turno'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleGuardarHorarioTurno}
                    className="row g-2 p-3 mb-4 rounded bg-light border align-items-end"
                  >
                    <div className="col-md-4">
                      <label className="form-label small mb-1">
                        Turno a editar
                      </label>
                      <select
                        className="form-select"
                        value={edicionTurno.id}
                        onChange={(e) => {
                          const seleccionado = turnosOperativos.find(
                            (item) => item.id === e.target.value
                          );
                          setEdicionTurno({
                            id: e.target.value,
                            inicio: seleccionado?.inicio || '12:00',
                            fin: seleccionado?.fin || '16:00',
                          });
                        }}
                      >
                        {turnosOperativos.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-3">
                      <label className="form-label small mb-1">Hora inicio</label>
                      <input
                        type="time"
                        className="form-control"
                        value={edicionTurno.inicio}
                        onChange={(e) =>
                          setEdicionTurno((prev) => ({
                            ...prev,
                            inicio: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label small mb-1">Hora fin</label>
                      <input
                        type="time"
                        className="form-control"
                        value={edicionTurno.fin}
                        onChange={(e) =>
                          setEdicionTurno((prev) => ({
                            ...prev,
                            fin: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="col-md-2">
                      <button type="submit" className="btn btn-dark w-100">
                        Guardar Horario
                      </button>
                    </div>
                  </form>

                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Día</th>
                          <th>Servicio</th>
                          <th>Horario</th>
                          <th>Estado</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {horariosSemana.map((item) => {
                          const claseBadge =
                            item.estado === 'Abierto'
                              ? 'bg-success'
                              : item.estado === 'Horario Especial'
                              ? 'bg-warning text-dark'
                              : 'bg-secondary';

                          return (
                            <tr key={item.dia}>
                              <td className="fw-semibold">{item.dia}</td>
                              <td>{item.turno}</td>
                              <td>{item.horas}</td>
                              <td>
                                <span className={`badge ${claseBadge}`}>
                                  {item.estado}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-dark"
                                  onClick={() =>
                                    handleAlternarEstadoDia(item.dia)
                                  }
                                >
                                  Cambiar Estado
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </section>
  );
}

export default Intranet;