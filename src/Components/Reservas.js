import React, { useState, useMemo, useCallback } from 'react';
import { useKauza } from '../context/KauzaContext';

const ESTADO_INICIAL = {
  cliente: '',
  telefono: '',
  correo: '',
  fecha: '2026-12-10',
  hora: '13:30',
  personas: '2 personas',
  mesa: '',
  notas: '',
};

function Reservas({ cambiarVista }) {
  const { mesas, crearReserva, actualizarMesa, apiStatus, cargando } = useKauza();
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const mesasDisponibles = useMemo(() => {
    return mesas.filter((m) => m.estado === 'libre');
  }, [mesas]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError('');
      setMensaje('');

      if (!form.cliente.trim() || !form.fecha || !form.hora) {
        setError('Completa al menos el nombre del cliente, la fecha y la hora.');
        return;
      }

      setEnviando(true);
      try {
        const mesaAsignada = form.mesa || 'Por Asignar';
        const nuevaReserva = {
          cliente: form.cliente.trim(),
          telefono: form.telefono.trim(),
          correo: form.correo.trim(),
          fecha: form.fecha,
          hora: form.hora,
          personas: form.personas,
          mesa: mesaAsignada,
          notas: form.notas.trim(),
          estado: mesaAsignada !== 'Por Asignar' ? 'Confirmada' : 'Pendiente',
        };

        await crearReserva(nuevaReserva);

        if (mesaAsignada !== 'Por Asignar') {
          const mesaObj = mesas.find((m) => m.numero === mesaAsignada);
          if (mesaObj) {
            await actualizarMesa(mesaObj.id, { estado: 'reservada' });
          }
        }

        setMensaje(`Reserva registrada para ${nuevaReserva.cliente} (${mesaAsignada}).`);
        setForm(ESTADO_INICIAL);
      } catch (err) {
        setError(err.message || 'No se pudo registrar la reserva.');
      } finally {
        setEnviando(false);
      }
    },
    [form, mesas, crearReserva, actualizarMesa]
  );

  return (
    <section className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Reserva tu Mesa en KAUZA</h2>
          <small className="text-muted">
            Estado de origen: <strong>{apiStatus === 'api' ? 'API XAMPP (api.php)' : 'Respaldo Local'}</strong>
            {cargando ? ' — Sincronizando...' : ''}
          </small>
        </div>
        {typeof cambiarVista === 'function' && (
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() => cambiarVista('intranet')}
          >
            Ir a Intranet
          </button>
        )}
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-6">
          <label className="form-label">Nombre completo</label>
          <input
            type="text"
            name="cliente"
            className="form-control"
            value={form.cliente}
            onChange={handleChange}
            placeholder="Ej. Valeria Quispe"
            required
          />
        </div>

        <div className="col-md-3">
          <label className="form-label">Fecha</label>
          <input
            type="date"
            name="fecha"
            className="form-control"
            value={form.fecha}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-3">
          <label className="form-label">Hora</label>
          <input
            type="time"
            name="hora"
            className="form-control"
            value={form.hora}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-4">
          <label className="form-label">Cantidad de personas</label>
          <select
            name="personas"
            className="form-select"
            value={form.personas}
            onChange={handleChange}
          >
            <option value="2 personas">2 personas</option>
            <option value="4 personas">4 personas</option>
            <option value="6 personas">6 personas</option>
            <option value="8 personas">8 personas</option>
            <option value="10 personas">10 personas</option>
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label">Mesa disponible (opcional)</label>
          <select
            name="mesa"
            className="form-select"
            value={form.mesa}
            onChange={handleChange}
          >
            <option value="">Por Asignar</option>
            {mesasDisponibles.map((m) => (
              <option key={m.id} value={m.numero}>
                {m.numero} — {m.zona} ({m.capacidad} pax)
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label">Teléfono / Contacto</label>
          <input
            type="text"
            name="telefono"
            className="form-control"
            value={form.telefono}
            onChange={handleChange}
            placeholder="999 888 777"
          />
        </div>

        <div className="col-12">
          <label className="form-label">Preferencias o notas</label>
          <input
            type="text"
            name="notas"
            className="form-control"
            value={form.notas}
            onChange={handleChange}
            placeholder="Alergias, ocasión especial o preferencia de zona"
          />
        </div>

        <div className="col-12">
          <button type="submit" className="btn btn-warning fw-semibold" disabled={enviando}>
            {enviando ? 'Guardando...' : 'Confirmar Reserva'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default Reservas;