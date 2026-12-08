import React, { useState, useCallback } from 'react';
import { KauzaProvider } from './context/KauzaContext';
import Header from './Components/Header';
import Portada from './Components/Portada';
import Carta from './Components/Carta';
import Nosotros from './Components/Nosotros';
import Reservas from './Components/Reservas';
import Intranet from './Components/Intranet';
import Login from './Components/Login';
import Footer from './Components/Footer';

function App() {
  const [esAdmin, setEsAdmin] = useState(false); // Estado de sesión de administrador
  const [vistaActual, setVistaActual] = useState('portada');

  const handleLoginExitoso = useCallback(() => {
    setEsAdmin(true);
  }, []);

  const handleCerrarSesion = useCallback(() => {
    setEsAdmin(false);
    setVistaActual('portada');
  }, []);

  const renderizarVista = () => {
    switch (vistaActual) {
      case 'portada':
        return <Portada cambiarVista={setVistaActual} />;
      case 'carta':
        return <Carta />;
      case 'nosotros':
        return <Nosotros />;
      case 'reserva':
        return <Reservas cambiarVista={setVistaActual} />;
      case 'intranet':
        // Si no se ha autenticado como admin, muestra la pantalla de Login
        if (!esAdmin) {
          return <Login onLoginExitoso={handleLoginExitoso} />;
        }
        return <Intranet cambiarVista={setVistaActual} />;
      default:
        return <Portada cambiarVista={setVistaActual} />;
    }
  };

  return (
    <KauzaProvider>
      <div className="App d-flex flex-column min-vh-100">
        <Header
          cambiarVista={setVistaActual}
          vistaActual={vistaActual}
          esAdmin={esAdmin}
          onCerrarSesion={handleCerrarSesion}
        />
        <main className="flex-grow-1">
          {renderizarVista()}
        </main>
        <Footer />
      </div>
    </KauzaProvider>
  );
}

export default App;