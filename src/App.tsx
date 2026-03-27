import { useState } from 'react';
import { GoogleLogin, googleLogout, useGoogleLogin, useGoogleOneTapLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import smartLogo from './assets/smart_short_bco.svg';

function App() {
  const [user, setUser] = useState<any | null>(null); // Se recomienda definir una interface para el usuario en lugar de usar any, pero se omite por simplicidad.
  const [activeTab, setActiveTab] = useState<'home' | 'protected' | 'attributes'>('home');

  const handleLogin = (credentialResponse: any) => {
    // Si se obtiene un token JWT, se decodifica para obtener la información del usuario
    // Sin embargo, no se recomienda el uso de jwtDecode en producción sin validar el token primero, ya que podría ser manipulado.
    // Tampoco se recomienda que se use el tipo any en typesctipt, sin embargo, para este ejemplo se hace una excepción por simplicidad.
    // En un entorno real se debe crear la interface del usuario y validar el token en el backend antes de confiar en su contenido.
    if (credentialResponse.credential) {
      const decoded = jwtDecode(credentialResponse.credential);
      setUser(decoded);
    }
  };

  const customNavbarLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        });
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error('Error fetching user info', err);
      }
    },
    onError: () => console.error('Error al iniciar sesión')
  });

  useGoogleOneTapLogin({
    onSuccess: handleLogin,
    onError: () => console.error('Error en Google One Tap'),
    disabled: !!user
  });

  const handleLogout = () => {
    googleLogout();
    setUser(null);
    setActiveTab('home');
  };

  const renderContent = () => {
    if ((activeTab === 'protected' || activeTab === 'attributes') && !user) {
      return (
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full border-t-4 border-red-500 mx-auto text-center mt-10">
          <h2 className="text-3xl font-bold text-secondary mb-2">Acceso Restringido</h2>
          <p className="text-gray-500 mb-8">Inicia sesión con tu cuenta de Google UP para acceder a esta sección.</p>
          <div className="flex justify-center mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 shadow-inner">
            <GoogleLogin
              onSuccess={handleLogin}
              onError={() => console.error('Error durante la autenticación')}
              theme="outline"
              shape="rectangular"
            />
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <div className="bg-white rounded-xl shadow-md p-8 max-w-2xl w-full mx-auto mt-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Inicio</h2>
            <p className="text-gray-600 mb-6">
              Esta página es de acceso público.
            </p>

            {!user ? (
              <div className="flex flex-col mt-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-md font-semibold text-gray-700 mb-4">Inicia sesión</h3>
                <div className="self-start">
                  <GoogleLogin
                    onSuccess={handleLogin}
                    onError={() => console.error('Error')}
                    theme="outline"
                    shape="pill"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 p-6 bg-gray-50 rounded-lg border border-gray-200 text-gray-700">
                <p>
                  Has iniciado sesión como <strong>{user.given_name || user.name}</strong>.
                </p>
              </div>
            )}
          </div>
        );

      case 'protected':
        return (
          <div className="bg-white rounded-xl shadow-md p-8 max-w-2xl w-full mx-auto mt-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Info Auth</h2>

            <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8 bg-gray-50 p-6 rounded-lg border border-gray-200">
              <img
                src={user.picture}
                alt="Perfil"
                className="w-24 h-24 rounded-full border-2 border-primary shadow-sm"
              />
              <div className="text-center md:text-left">
                <h3 className="text-xl font-bold text-gray-800">{user.name}</h3>
                <p className="text-gray-500">{user.email}</p>
              </div>
            </div>
          </div>
        );

      case 'attributes':
        return (
          <div className="bg-white rounded-xl shadow-md p-6 max-w-4xl w-full mx-auto mt-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Datos de Sesión</h2>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="py-3 px-6 font-semibold border-b w-1/3">Propiedad</th>
                    <th className="py-3 px-6 font-semibold border-b">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {user && Object.entries(user).map(([key, value]) => (
                    <tr key={key} className="hover:bg-gray-50">
                      <td className="py-3 px-6 font-medium text-gray-600 bg-gray-50/50">{key}</td>
                      <td className="py-3 px-6 text-gray-800 font-mono text-xs break-all">{String(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 flex flex-col">
      <header className="bg-primary text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">

          <div className="flex items-center h-full">
            <div className="flex items-center space-x-4 cursor-pointer" onClick={() => setActiveTab('home')}>
              <img src={smartLogo} alt="SMART Center" className="h-12" />
              <h1 className="text-xl font-bold text-white tracking-wide border-l border-white/30 pl-4 hidden sm:block">
                SMART OAuth
              </h1>
            </div>

            <nav className="hidden md:flex h-full space-x-1 ml-8 border-l border-white/10 pl-6">
              <button
                onClick={() => setActiveTab('home')}
                className={`px-4 h-full flex items-center font-medium transition-colors ${activeTab === 'home' ? 'text-white bg-white/5 border-b-2 border-primary' : 'text-gray-300 hover:text-white'}`}
              >
                Inicio
              </button>
              <button
                onClick={() => setActiveTab('protected')}
                className={`px-4 h-full flex items-center font-medium transition-colors ${activeTab === 'protected' ? 'text-white bg-white/5 border-b-2 border-primary' : 'text-gray-300 hover:text-white'}`}
              >
                Info Auth
              </button>
              <button
                onClick={() => setActiveTab('attributes')}
                className={`px-4 h-full flex items-center font-medium transition-colors ${activeTab === 'attributes' ? 'text-white bg-white/5 border-b-2 border-primary' : 'text-gray-300 hover:text-white'}`}
              >
                Datos de Sesión
              </button>
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            {!user ? (
              <button
                onClick={() => customNavbarLogin()}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-2 rounded-full text-sm font-semibold transition-all shadow-sm"
              >
                Inicia Sesión
              </button>
            ) : (
              <div className="relative group">
                <div className="flex items-center space-x-3 cursor-pointer py-1">
                  <span className="text-sm font-medium hidden sm:block text-gray-200">
                    {user.given_name || user.name}
                  </span>
                  <img
                    src={user.picture}
                    alt="Perfil"
                    className="w-9 h-9 rounded-full border border-primary shadow-sm group-hover:ring-2 group-hover:ring-white transition-all duration-200"
                  />
                </div>

                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-lg shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50 border border-gray-100 before:absolute before:-top-4 before:right-0 before:w-full before:h-4">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Conectado como</p>
                    <p className="text-sm font-semibold text-gray-800 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium rounded-b-lg"
                  >
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      <main className="grow flex items-start justify-center p-6 pb-20">
        <div className="w-full">
          {renderContent()}
        </div>
      </main>

      <footer className="bg-white py-6 border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} SMART Center | Universidad Panamericana
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

