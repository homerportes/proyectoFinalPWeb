import { useAuth } from '../hooks/useAuth';

export const DebugAuth = () => {
  const { user, session, loading } = useAuth();

  // Solo mostrar en desarrollo
  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-90 text-white p-4 rounded-lg shadow-lg text-xs font-mono max-w-sm z-50">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-sm">🔍 Debug Auth</h3>
        <span className={`px-2 py-0.5 rounded text-xs ${loading ? 'bg-yellow-500' : user ? 'bg-green-500' : 'bg-red-500'}`}>
          {loading ? 'Cargando...' : user ? 'Autenticado' : 'No autenticado'}
        </span>
      </div>
      
      <div className="space-y-2">
        <div>
          <strong className="text-gray-400">Loading:</strong> {loading ? '✅ Si' : '❌ No'}
        </div>
        
        <div>
          <strong className="text-gray-400">Session:</strong> {session ? '✅ Existe' : '❌ Null'}
        </div>
        
        <div>
          <strong className="text-gray-400">User:</strong> {user ? '✅ Existe' : '❌ Null'}
        </div>
        
        {user && (
          <div className="pt-2 border-t border-gray-600 space-y-1">
            <div><strong className="text-gray-400">Username:</strong> {user.username}</div>
            <div><strong className="text-gray-400">Nombre:</strong> {user.nombre} {user.apellido}</div>
            <div><strong className="text-gray-400">ID:</strong> {user.id.slice(0, 8)}...</div>
          </div>
        )}
        
        {session && (
          <div className="pt-2 border-t border-gray-600 space-y-1">
            <div><strong className="text-gray-400">Email:</strong> {session.user.email}</div>
          </div>
        )}
      </div>
      
      <div className="mt-2 text-xs text-gray-400">
        Abre la consola (F12) para más detalles
      </div>
    </div>
  );
};
