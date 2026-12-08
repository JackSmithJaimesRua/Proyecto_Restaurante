import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import {
  fetchRecursoApi,
  crearRecursoApi,
  actualizarRecursoApi,
  eliminarRecursoApi,
} from '../services/kauzaApi';

const STORAGE_MESAS_KEY = 'kauza_mesas_v1';
const STORAGE_RESERVAS_KEY = 'kauza_reservas_v1';
const STORAGE_COMANDAS_KEY = 'kauza_comandas_v1';
const STORAGE_CARTA_KEY = 'kauza_carta_v1';

const MESAS_INICIALES = [
  { id: 1, numero: 'Mesa 01', zona: 'Terraza', capacidad: 2, estado: 'libre' },
  { id: 2, numero: 'Mesa 02', zona: 'Terraza', capacidad: 2, estado: 'ocupada' },
  { id: 3, numero: 'Mesa 03', zona: 'Terraza', capacidad: 4, estado: 'reservada' },
  { id: 4, numero: 'Mesa 04', zona: 'Salon Principal', capacidad: 4, estado: 'ocupada' },
  { id: 5, numero: 'Mesa 05', zona: 'Salon Principal', capacidad: 6, estado: 'libre' },
  { id: 6, numero: 'Mesa 06', zona: 'Salon Principal', capacidad: 4, estado: 'ocupada' },
  { id: 7, numero: 'Mesa 07', zona: 'VIP / Privado', capacidad: 8, estado: 'reservada' },
  { id: 8, numero: 'Mesa 08', zona: 'VIP / Privado', capacidad: 10, estado: 'libre' },
  { id: 9, numero: 'Mesa 09', zona: 'Barra', capacidad: 2, estado: 'ocupada' },
  { id: 10, numero: 'Mesa 10', zona: 'Barra', capacidad: 2, estado: 'libre' },
];

const RESERVAS_INICIALES = [
  { id: 101, cliente: 'Carlos Mendoza', fecha: '2026-11-03', hora: '13:30', personas: '4 personas', mesa: 'Mesa 03', estado: 'Confirmada' },
  { id: 102, cliente: 'Ana María Torres', fecha: '2026-11-03', hora: '20:00', personas: '8 personas', mesa: 'Mesa 07', estado: 'Pendiente' },
  { id: 103, cliente: 'Jorge Benavides', fecha: '2026-11-04', hora: '14:00', personas: '2 personas', mesa: 'Por Asignar', estado: 'Pendiente' },
];

const COMANDAS_INICIALES = [
  {
    id: 'CMD-01',
    mesa: 'Mesa 02',
    zona: 'Terraza',
    tiempo: '12 min',
    estado: 'En preparación',
    platos: ['1x Ceviche Kauza Ancestral', '1x Chicha Morada Jarra'],
  },
  {
    id: 'CMD-02',
    mesa: 'Mesa 04',
    zona: 'Salon Principal',
    tiempo: '05 min',
    estado: 'Pendiente',
    platos: ['2x Lomo Saltado al Wok', '1x Trilogía de Causas'],
  },
  {
    id: 'CMD-03',
    mesa: 'Mesa 09',
    zona: 'Barra',
    tiempo: '18 min',
    estado: 'Listo',
    platos: ['1x Tiradito al Ají Amarillo', '1x Ají de Gallina'],
  },
];

const CARTA_INICIAL = [
  {
    id: 'PLT-01',
    nombre: 'Ceviche Kauza Ancestral',
    categoria: 'Entradas',
    precio: 48.0,
    disponible: true,
  },
  {
    id: 'PLT-02',
    nombre: 'Lomo Saltado al Wok',
    categoria: 'Fondos',
    precio: 52.0,
    disponible: true,
  },
  {
    id: 'PLT-03',
    nombre: 'Trilogía de Causas',
    categoria: 'Entradas',
    precio: 36.0,
    disponible: true,
  },
  {
    id: 'PLT-04',
    nombre: 'Chicha Morada Jarra',
    categoria: 'Bebidas',
    precio: 18.0,
    disponible: false,
  },
];

function leerLocalStorage(clave, valorDefecto) {
  try {
    const raw = localStorage.getItem(clave);
    if (!raw) return valorDefecto;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : valorDefecto;
  } catch {
    return valorDefecto;
  }
}

function guardarLocalStorage(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Ignorar errores de cuota de almacenamiento
  }
}

const initialState = {
  mesas: leerLocalStorage(STORAGE_MESAS_KEY, MESAS_INICIALES),
  reservas: leerLocalStorage(STORAGE_RESERVAS_KEY, RESERVAS_INICIALES),
  comandas: leerLocalStorage(STORAGE_COMANDAS_KEY, COMANDAS_INICIALES),
  carta: leerLocalStorage(STORAGE_CARTA_KEY, CARTA_INICIAL),
  cargando: false,
  apiStatus: 'local',
  ultimoError: '',
};

function kauzaReducer(state, action) {
  switch (action.type) {
    case 'SET_CARGANDO':
      return { ...state, cargando: action.payload };
    case 'SET_DATOS_INICIALES':
      return {
        ...state,
        mesas: action.payload.mesas ?? state.mesas,
        reservas: action.payload.reservas ?? state.reservas,
        comandas: action.payload.comandas ?? state.comandas,
        carta: action.payload.carta ?? state.carta,
        apiStatus: action.payload.apiStatus,
        ultimoError: action.payload.ultimoError || '',
        cargando: false,
      };
    case 'AGREGAR_RESERVA':
      return { ...state, reservas: [action.payload, ...state.reservas] };
    case 'ACTUALIZAR_RESERVA':
      return {
        ...state,
        reservas: state.reservas.map((r) =>
          String(r.id) === String(action.payload.id) ? { ...r, ...action.payload.cambios } : r
        ),
      };
    case 'ELIMINAR_RESERVA':
      return {
        ...state,
        reservas: state.reservas.filter((r) => String(r.id) !== String(action.payload)),
      };
    case 'AGREGAR_MESA':
      return { ...state, mesas: [...state.mesas, action.payload] };
    case 'ACTUALIZAR_MESA':
      return {
        ...state,
        mesas: state.mesas.map((m) =>
          String(m.id) === String(action.payload.id) ? { ...m, ...action.payload.cambios } : m
        ),
      };
    case 'ELIMINAR_MESA':
      return {
        ...state,
        mesas: state.mesas.filter((m) => String(m.id) !== String(action.payload)),
      };
    case 'AGREGAR_COMANDA':
      return { ...state, comandas: [action.payload, ...state.comandas] };
    case 'ACTUALIZAR_COMANDA':
      return {
        ...state,
        comandas: state.comandas.map((c) =>
          String(c.id) === String(action.payload.id) ? { ...c, ...action.payload.cambios } : c
        ),
      };
    case 'AGREGAR_PLATO':
      return { ...state, carta: [action.payload, ...state.carta] };
    case 'ACTUALIZAR_PLATO':
      return {
        ...state,
        carta: state.carta.map((p) =>
          String(p.id) === String(action.payload.id) ? { ...p, ...action.payload.cambios } : p
        ),
      };
    case 'ELIMINAR_PLATO':
      return {
        ...state,
        carta: state.carta.filter((p) => String(p.id) !== String(action.payload)),
      };
    case 'SET_ERROR':
      return { ...state, ultimoError: action.payload, cargando: false };
    default:
      return state;
  }
}

const KauzaContext = createContext(null);

export function KauzaProvider({ children }) {
  const [state, dispatch] = useReducer(kauzaReducer, initialState);

  useEffect(() => {
    guardarLocalStorage(STORAGE_MESAS_KEY, state.mesas);
  }, [state.mesas]);

  useEffect(() => {
    guardarLocalStorage(STORAGE_RESERVAS_KEY, state.reservas);
  }, [state.reservas]);

  useEffect(() => {
    guardarLocalStorage(STORAGE_COMANDAS_KEY, state.comandas);
  }, [state.comandas]);

  useEffect(() => {
    guardarLocalStorage(STORAGE_CARTA_KEY, state.carta);
  }, [state.carta]);

  const cargarDatos = useCallback(async () => {
    dispatch({ type: 'SET_CARGANDO', payload: true });
    try {
      const [resMesas, resReservas, resComandas, resCarta] = await Promise.all([
        fetchRecursoApi('mesas', state.mesas),
        fetchRecursoApi('reservas', state.reservas),
        fetchRecursoApi('comandas', state.comandas),
        fetchRecursoApi('carta', state.carta),
      ]);
      dispatch({
        type: 'SET_DATOS_INICIALES',
        payload: {
          mesas: Array.isArray(resMesas.data) ? resMesas.data : state.mesas,
          reservas: Array.isArray(resReservas.data) ? resReservas.data : state.reservas,
          comandas: Array.isArray(resComandas.data) ? resComandas.data : state.comandas,
          carta: Array.isArray(resCarta.data) ? resCarta.data : state.carta,
          apiStatus:
            resMesas.source === 'api' ||
            resReservas.source === 'api' ||
            resComandas.source === 'api' ||
            resCarta.source === 'api'
              ? 'api'
              : 'local',
          ultimoError: '',
        },
      });
    } catch (err) {
      dispatch({
        type: 'SET_DATOS_INICIALES',
        payload: {
          mesas: state.mesas,
          reservas: state.reservas,
          comandas: state.comandas,
          carta: state.carta,
          apiStatus: 'local',
          ultimoError: err.message || 'Sin conexión a API XAMPP; usando respaldo local.',
        },
      });
    }
  }, [state.mesas, state.reservas, state.comandas, state.carta]);

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const crearReserva = useCallback(async (nuevaReserva) => {
    const registro = { ...nuevaReserva, id: nuevaReserva.id || Date.now() };
    dispatch({ type: 'AGREGAR_RESERVA', payload: registro });
    try {
      const creada = await crearRecursoApi('reservas', registro);
      if (creada && creada.id && String(creada.id) !== String(registro.id)) {
        dispatch({ type: 'ACTUALIZAR_RESERVA', payload: { id: registro.id, cambios: creada } });
      }
    } catch {
      // Mantiene el cambio en estado y localStorage si la API falla
    }
    return registro;
  }, []);

  const actualizarReserva = useCallback(async (id, cambios) => {
    dispatch({ type: 'ACTUALIZAR_RESERVA', payload: { id, cambios } });
    try {
      await actualizarRecursoApi('reservas', id, cambios);
    } catch {
      // Respaldado en estado y localStorage
    }
  }, []);

  const eliminarReserva = useCallback(async (id) => {
    dispatch({ type: 'ELIMINAR_RESERVA', payload: id });
    try {
      await eliminarRecursoApi('reservas', id);
    } catch {
      // Respaldado en estado y localStorage
    }
  }, []);

  const crearMesa = useCallback(async (nuevaMesa) => {
    const registro = { ...nuevaMesa, id: nuevaMesa.id || Date.now() };
    dispatch({ type: 'AGREGAR_MESA', payload: registro });
    try {
      await crearRecursoApi('mesas', registro);
    } catch {
      // Respaldado en estado y localStorage
    }
    return registro;
  }, []);

  const actualizarMesa = useCallback(async (id, cambios) => {
    dispatch({ type: 'ACTUALIZAR_MESA', payload: { id, cambios } });
    try {
      await actualizarRecursoApi('mesas', id, cambios);
    } catch {
      // Respaldado en estado y localStorage
    }
  }, []);

  const eliminarMesa = useCallback(async (id) => {
    dispatch({ type: 'ELIMINAR_MESA', payload: id });
    try {
      await eliminarRecursoApi('mesas', id);
    } catch {
      // Respaldado en estado y localStorage
    }
  }, []);

  const crearComanda = useCallback(async (nuevaComanda) => {
    const registro = {
      ...nuevaComanda,
      id: nuevaComanda.id || `CMD-${String(Date.now()).slice(-4)}`,
    };
    dispatch({ type: 'AGREGAR_COMANDA', payload: registro });
    try {
      const creada = await crearRecursoApi('comandas', registro);
      if (creada && creada.id && String(creada.id) !== String(registro.id)) {
        dispatch({ type: 'ACTUALIZAR_COMANDA', payload: { id: registro.id, cambios: creada } });
      }
    } catch {
      // Respaldado en estado y localStorage
    }
    return registro;
  }, []);

  const actualizarComanda = useCallback(async (id, cambios) => {
    dispatch({ type: 'ACTUALIZAR_COMANDA', payload: { id, cambios } });
    try {
      await actualizarRecursoApi('comandas', id, cambios);
    } catch {
      // Respaldado en estado y localStorage
    }
  }, []);

  const crearPlato = useCallback(async (nuevoPlato) => {
    const registro = {
      ...nuevoPlato,
      id: nuevoPlato.id || `PLT-${String(Date.now()).slice(-3)}`,
    };
    dispatch({ type: 'AGREGAR_PLATO', payload: registro });
    try {
      const creada = await crearRecursoApi('carta', registro);
      if (creada && creada.id && String(creada.id) !== String(registro.id)) {
        dispatch({ type: 'ACTUALIZAR_PLATO', payload: { id: registro.id, cambios: creada } });
      }
    } catch {
      // Respaldado en estado y localStorage
    }
    return registro;
  }, []);

  const actualizarPlato = useCallback(async (id, cambios) => {
    dispatch({ type: 'ACTUALIZAR_PLATO', payload: { id, cambios } });
    try {
      await actualizarRecursoApi('carta', id, cambios);
    } catch {
      // Respaldado en estado y localStorage
    }
  }, []);

  const eliminarPlato = useCallback(async (id) => {
    dispatch({ type: 'ELIMINAR_PLATO', payload: id });
    try {
      await eliminarRecursoApi('carta', id);
    } catch {
      // Respaldado en estado y localStorage
    }
  }, []);

  return (
    <KauzaContext.Provider
      value={{
        mesas: state.mesas,
        reservas: state.reservas,
        comandas: state.comandas,
        carta: state.carta,
        cargando: state.cargando,
        apiStatus: state.apiStatus,
        ultimoError: state.ultimoError,
        cargarDatos,
        crearReserva,
        actualizarReserva,
        eliminarReserva,
        crearMesa,
        actualizarMesa,
        eliminarMesa,
        crearComanda,
        actualizarComanda,
        crearPlato,
        actualizarPlato,
        eliminarPlato,
      }}
    >
      {children}
    </KauzaContext.Provider>
  );
}

export function useKauza() {
  const ctx = useContext(KauzaContext);
  if (!ctx) {
    throw new Error('useKauza debe usarse dentro de un KauzaProvider');
  }
  return ctx;
}

export default KauzaContext;