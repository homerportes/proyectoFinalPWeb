import { useState, useEffect } from 'react';
import { supabase } from '../supabase/client';
import type { User } from '../supabase/client';
import type { Session, AuthError } from '@supabase/supabase-js';
import toast from 'react-hot-toast';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
  });

  // Obtener datos del usuario desde la tabla users
  const fetchUserData = async (userId: string): Promise<User | null> => {
    try {
      console.log('🔍 Buscando datos de usuario:', userId);
      
      // Crear timeout para detectar si la consulta se cuelga
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout: La consulta tardó más de 10 segundos')), 10000);
      });

      const queryPromise = supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      const { data, error } = await Promise.race([queryPromise, timeoutPromise]) as any;

      console.log('📊 Resultado de búsqueda:', { data, error });

      if (error) {
        console.error('❌ Error al obtener datos de usuario:', error);
        console.error('❌ Mensaje completo:', error.message);
        console.error('❌ Código:', error.code);
        console.error('❌ Details:', error.details);
        console.error('❌ Hint:', error.hint);
        
        // Si la tabla no existe o no hay datos
        if (error.code === 'PGRST116' || error.message.includes('no rows')) {
          console.error('⚠️ CRÍTICO: No se encontró el usuario en la tabla users');
          console.error('⚠️ ID buscado:', userId);
          toast.error('❌ Tu perfil no existe en la base de datos. Contacta soporte.', {
            duration: 10000,
          });
        }
        
        return null;
      }
      
      if (data) {
        console.log('✅ Usuario encontrado:', data.username);
        return data;
      } else {
        console.warn('⚠️ No se encontraron datos del usuario');
        toast.error('⚠️ Perfil de usuario no encontrado', { duration: 5000 });
        return null;
      }
    } catch (error: any) {
      console.error('❌ Error fetching user data:', error);
      console.error('❌ Error completo:', error.message);
      toast.error('Error: ' + error.message, { duration: 5000 });
      return null;
    }
  };

  // Cargar sesión al montar el componente
  useEffect(() => {
    console.log('🔄 Inicializando autenticación...');
    
    // Obtener sesión actual
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        console.log('✅ Sesión encontrada para:', session.user.email);
        fetchUserData(session.user.id).then((userData) => {
          if (userData) {
            console.log('✅ Estado de autenticación actualizado:', userData.username);
          } else {
            console.warn('⚠️ Sesión existe pero no hay datos de usuario en la tabla');
          }
          setAuthState({
            user: userData,
            session,
            loading: false,
          });
        });
      } else {
        console.log('ℹ️ No hay sesión activa');
        setAuthState({
          user: null,
          session: null,
          loading: false,
        });
      }
    });

    // Escuchar cambios en la autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔔 Cambio de autenticación:', event, session?.user?.email || 'sin usuario');
      
      if (session?.user) {
        const userData = await fetchUserData(session.user.id);
        if (userData) {
          console.log('✅ Usuario cargado después de', event, ':', userData.username);
        }
        setAuthState({
          user: userData,
          session,
          loading: false,
        });
      } else {
        console.log('ℹ️ Sesión cerrada o no disponible');
        setAuthState({
          user: null,
          session: null,
          loading: false,
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Registrar nuevo usuario
  const register = async (
    email: string,
    password: string,
    username: string,
    nombre: string,
    apellido: string
  ): Promise<boolean> => {
    try {
      console.log('🔄 Iniciando registro...');
      
      // Crear usuario en Auth con metadata (el trigger creará el registro en users)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            nombre,
            apellido,
          },
        },
      });

      if (authError) {
        console.error('❌ Error en Auth:', authError);
        
        // Mensajes de error más claros
        if (authError.message.includes('already registered')) {
          toast.error('Este email ya está registrado');
        } else if (authError.message.includes('valid email')) {
          toast.error('Email inválido');
        } else if (authError.message.includes('Password')) {
          toast.error('La contraseña debe tener al menos 6 caracteres');
        } else {
          toast.error(authError.message);
        }
        return false;
      }
      
      if (!authData.user) {
        toast.error('No se pudo crear el usuario');
        return false;
      }

      console.log('✅ Usuario creado en Auth:', authData.user.id);
      console.log('⏳ Esperando que el trigger cree el perfil...');

      // Esperar 2 segundos para que el trigger actúe
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verificar si el trigger creó el usuario
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (existingUser) {
        console.log('✅ Perfil creado por trigger');
        toast.success('¡Cuenta creada exitosamente!');
        return true;
      }

      // Si el trigger no funcionó, crear manualmente
      console.warn('⚠️ El trigger no funcionó, creando perfil manualmente...');
      const { error: insertError } = await supabase
        .from('users')
        .insert([{
          id: authData.user.id,
          username,
          nombre,
          apellido,
        }]);

      if (insertError) {
        console.error('❌ Error al crear perfil manualmente:', insertError);
        
        if (insertError.message.includes('relation') || insertError.message.includes('does not exist')) {
          toast.error('⚠️ ERROR CRÍTICO: Debes ejecutar SETUP-COMPLETO.sql en Supabase', {
            duration: 10000,
          });
        } else {
          toast.error('Error al crear perfil: ' + insertError.message, {
            duration: 8000,
          });
        }
        return false;
      }

      console.log('✅ Perfil creado manualmente');
      toast.success('¡Cuenta creada exitosamente!');
      return true;
    } catch (error: any) {
      console.error('❌ Error completo:', error);
      toast.error(error.message || 'Error al crear la cuenta');
      return false;
    }
  };

  // Iniciar sesión
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      console.log('🔐 Intentando iniciar sesión...');
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Error en login:', error);
        
        // Mensajes más claros
        if (error.message.includes('Invalid login credentials')) {
          toast.error('Email o contraseña incorrectos');
        } else if (error.message.includes('Email not confirmed')) {
          toast.error('Debes confirmar tu email primero');
        } else {
          toast.error(error.message);
        }
        return false;
      }

      if (!data.user) {
        toast.error('No se pudo iniciar sesión');
        return false;
      }

      console.log('✅ Login exitoso:', data.user.email);
      toast.success('¡Bienvenido de nuevo!');
      return true;
    } catch (error: any) {
      console.error('❌ Error completo en login:', error);
      toast.error(error.message || 'Error al iniciar sesión');
      return false;
    }
  };

  // Cerrar sesión
  const logout = async (): Promise<void> => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success('Sesión cerrada');
    } catch (error) {
      const err = error as AuthError;
      toast.error(err.message || 'Error al cerrar sesión');
    }
  };

  return {
    user: authState.user,
    session: authState.session,
    loading: authState.loading,
    register,
    login,
    logout,
  };
};
