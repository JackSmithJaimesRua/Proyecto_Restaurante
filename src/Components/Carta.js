import React, { useMemo, useState } from 'react';
import { useKauza } from '../context/KauzaContext';

const IMAGENES_RESPALDO = {
  entradas:
    'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?auto=format&fit=crop&w=600&q=80',
  fondos:
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHEMDozjRG2CuA3f8ie-4R6RFYYxgx0Sxvidd77qRyMLHLkAjXW7irTZ4&s=10',
  postres:
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpiCCXuKwW8z9i-b_niivUbnMEVoeuDRi0vuXUS-1AdDRiT7Q8iXJRIfI&s=10',
  bebidas:
    'https://origin.cronosmedia.glr.pe/large/2023/07/24/lg_64bebe2ae1753238157f7157.jpg',
};

const DESCRIPCIONES_RESPALDO = {
  entradas: 'Entrada tradicional peruana preparada al momento en cocina Kauza.',
  fondos: 'Plato de fondo elaborado con insumos seleccionados y sazón de la casa.',
  postres: 'Postre artesanal peruano servido en su punto.',
  bebidas: 'Bebida refrescante preparada al estilo de la casa.',
};

const CATEGORIAS_FILTRO = [
  { id: 'todos', label: 'Todos' },
  { id: 'entradas', label: 'Entradas y Causas' },
  { id: 'fondos', label: 'Platos de Fondo' },
  { id: 'postres', label: 'Postres' },
  { id: 'bebidas', label: 'Bebidas y Cócteles' },
];

function normalizarCategoria(cat) {
  const valor = String(cat || '').toLowerCase().trim();
  if (valor.startsWith('entrada')) return 'entradas';
  if (valor.startsWith('fondo')) return 'fondos';
  if (valor.startsWith('postre')) return 'postres';
  if (valor.startsWith('bebida')) return 'bebidas';
  return valor || 'fondos';
}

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

function formatearPrecio(precio) {
  if (typeof precio === 'string' && precio.trim().startsWith('S/')) {
    return precio.trim();
  }
  const numero = Number(precio);
  return Number.isNaN(numero) ? 'S/ 0.00' : `S/ ${numero.toFixed(2)}`;
}

function Carta() {
  const { carta = [] } = useKauza();
  const [categoria, setCategoria] = useState('todos');

  const platosNormalizados = useMemo(() => {
    return carta.map((plato, index) => {
      const catClave = normalizarCategoria(plato.cat || plato.categoria);
      return {
        id: plato.id ?? index + 1,
        nombre: plato.nombre || 'Plato sin nombre',
        categoriaEtiqueta: plato.categoria || catClave,
        cat: catClave,
        precio: formatearPrecio(plato.precio),
        desc:
          plato.desc ||
          plato.descripcion ||
          DESCRIPCIONES_RESPALDO[catClave] ||
          'Especialidad de la casa.',
        img:
          plato.img ||
          plato.imagen ||
          IMAGENES_RESPALDO[catClave] ||
          IMAGENES_RESPALDO.fondos,
        disponible: normalizarDisponible(plato.disponible),
      };
    });
  }, [carta]);

  const filtrados = useMemo(() => {
    if (categoria === 'todos') return platosNormalizados;
    return platosNormalizados.filter((p) => p.cat === categoria);
  }, [platosNormalizados, categoria]);

  return (
    <div style={{ backgroundColor: '#FAFAFA' }}>
      {/* Banner Superior */}
      <div
        className="py-5 text-white text-center"
        style={{ backgroundColor: '#0B1D3A' }}
      >
        <div className="container">
          <h1 className="display-5 fw-bold">Nuestra Carta</h1>
          <p className="lead text-light mb-0">
            Sabores auténticos del Perú elaborados con pasión, tradición e
            ingredientes seleccionados.
          </p>
        </div>
      </div>

      <div className="container py-5">
        {/* Filtros de Categorías */}
        <div className="d-flex justify-content-center flex-wrap gap-2 mb-5">
          {CATEGORIAS_FILTRO.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategoria(f.id)}
              className={`btn px-4 py-2 rounded-pill fw-semibold ${
                categoria === f.id
                  ? 'btn-warning text-dark'
                  : 'btn-outline-dark'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Grilla de Platos */}
        <div className="row g-4">
          {filtrados.map((plato) => (
            <div className="col-md-6" key={plato.id}>
              <div
                className={`card border-0 shadow-sm rounded-4 overflow-hidden h-100 bg-white ${
                  !plato.disponible ? 'opacity-75' : ''
                }`}
              >
                <div className="row g-0 align-items-center h-100">
                  <div className="col-4 h-100">
                    <img
                      src={plato.img}
                      alt={plato.nombre}
                      className="img-fluid h-100 w-100"
                      style={{ objectFit: 'cover', minHeight: '140px' }}
                    />
                  </div>
                  <div className="col-8">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <h6 className="fw-bold mb-0 text-dark">
                          {plato.nombre}
                        </h6>
                        <span className="fw-bold text-warning text-nowrap">
                          {plato.precio}
                        </span>
                      </div>
                      <p className="text-muted small mb-2">{plato.desc}</p>
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <span
                          className={`badge ${
                            plato.disponible ? 'bg-success' : 'bg-danger'
                          }`}
                        >
                          {plato.disponible ? 'Disponible' : 'Agotado'}
                        </span>
                        <span className="badge bg-light text-dark border">
                          {plato.categoriaEtiqueta}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Carta;