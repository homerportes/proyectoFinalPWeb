import { useEffect, useState } from 'react';
import { supabase } from '../supabase/client';

export const VerifySetup = () => {
  const [checking, setChecking] = useState(true);
  const [tablesExist, setTablesExist] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkSetup = async () => {
      try {
        console.log('🔍 Verificando configuración de Supabase...');
        
        // Intentar consultar la tabla users
        const { error: usersError } = await supabase
          .from('users')
          .select('id')
          .limit(1);

        if (usersError) {
          console.error('❌ Error al consultar tabla users:', usersError);
          setError(usersError.message);
          setTablesExist(false);
        } else {
          console.log('✅ Tabla users existe y es accesible');
          setTablesExist(true);
        }
      } catch (err: any) {
        console.error('❌ Error verificando setup:', err);
        setError(err.message);
      } finally {
        setChecking(false);
      }
    };

    checkSetup();
  }, []);

  if (checking) {
    return null; // No mostrar nada mientras verifica
  }

  if (tablesExist) {
    return null; // Todo está bien, no mostrar nada
  }

  // Mostrar banner de error si las tablas no existen
  return (
    <div className="fixed top-16 left-0 right-0 bg-red-600 text-white px-4 py-3 z-50 shadow-lg">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 text-2xl">⚠️</div>
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1">
              ¡CONFIGURACIÓN INCOMPLETA!
            </h3>
            <p className="text-sm mb-2">
              La base de datos no está configurada. Debes ejecutar el script SQL en Supabase.
            </p>
            <div className="bg-red-700 rounded p-3 text-xs font-mono mb-2">
              <p className="mb-1"><strong>Error:</strong> {error}</p>
            </div>
            <div className="space-y-1 text-sm">
              <p><strong>📋 Pasos a seguir:</strong></p>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>Abre: <code className="bg-red-700 px-2 py-0.5 rounded">https://adurldqgzvxfrzydaadj.supabase.co</code></li>
                <li>Ve a <strong>SQL Editor</strong> → <strong>New query</strong></li>
                <li>Copia TODO el archivo <code className="bg-red-700 px-2 py-0.5 rounded">supabase/SETUP-COMPLETO.sql</code></li>
                <li>Pega y ejecuta (Ctrl + Enter)</li>
                <li>Recarga esta página</li>
              </ol>
            </div>
            <p className="text-xs mt-2 opacity-90">
              Lee el archivo <strong>COMO-SOLUCIONAR.md</strong> para instrucciones detalladas
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex-shrink-0 bg-white text-red-600 px-4 py-2 rounded font-semibold text-sm hover:bg-gray-100 transition-colors"
          >
            Recargar
          </button>
        </div>
      </div>
    </div>
  );
};
