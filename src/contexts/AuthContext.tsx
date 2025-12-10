import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '../supabase/client';
import type { User, AuthState } from '../types';
import type { AuthError } from '@supabase/supabase-js';
import toast from 'react-hot-toast';

interface AuthContextType extends AuthState {
  register: (email: string, password: string, username: string, nombre: string, apellido: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
  });

  const fetchUserData = async (userId: string): Promise<User | null> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user:', error);
        return null;
      }
      
      return data || null;
    } catch (error) {
      console.error('Exception fetching user:', error);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        const timeoutPromise = new Promise<null>((resolve) => {
          setTimeout(() => resolve(null), 3000);
        });

        const sessionPromise = supabase.auth.getSession();
        
        const result = await Promise.race([sessionPromise, timeoutPromise]);
        
        if (!result || !mounted) {
          setAuthState({ user: null, session: null, loading: false });
          return;
        }

        const { data: { session } } = result;
        
        if (!mounted) return;

        if (session?.user) {
          const userData = await fetchUserData(session.user.id);
          if (mounted) {
            setAuthState({
              user: userData,
              session,
              loading: false,
            });
          }
        } else {
          if (mounted) {
            setAuthState({
              user: null,
              session: null,
              loading: false,
            });
          }
        }
      } catch (error) {
        console.error('[AuthContext] Error:', error);
        if (mounted) {
          setAuthState({
            user: null,
            session: null,
            loading: false,
          });
        }
      }
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          // Timeout para fetchUserData
          const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000));
          const userDataPromise = fetchUserData(session.user.id);
          
          const userData = await Promise.race([userDataPromise, timeoutPromise]);
          
          if (mounted) {
            setAuthState({
              user: userData,
              session,
              loading: false,
            });
          }
        }
      } else if (event === 'SIGNED_OUT') {
        if (mounted) {
          setAuthState({
            user: null,
            session: null,
            loading: false,
          });
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const register = async (
    email: string,
    password: string,
    username: string,
    nombre: string,
    apellido: string
  ): Promise<boolean> => {
    try {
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

      // Insertar en tabla users con timeout
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000));
      
      const insertPromise = supabase
        .from('users')
        .insert([{
          id: authData.user.id,
          username,
          nombre,
          apellido,
        }]);

      const result = await Promise.race([insertPromise, timeoutPromise]);

      if (!result) {
        // Timeout - pero el usuario de auth ya se creó
        toast.success('Cuenta creada. Iniciando sesión...');
        return true;
      }

      const { error: insertError } = result;

      if (insertError) {
        if (insertError.message.includes('relation') || insertError.message.includes('does not exist')) {
          toast.error('⚠️ ERROR: Debes ejecutar SETUP-COMPLETO-DESDE-CERO.sql en Supabase', {
            duration: 10000,
          });
        } else if (insertError.message.includes('duplicate')) {
          toast.success('¡Cuenta creada exitosamente!');
          return true;
        } else {
          toast.error('Error al crear perfil: ' + insertError.message, {
            duration: 8000,
          });
        }
        return false;
      }

      toast.success('¡Cuenta creada exitosamente!');
      return true;
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Error al crear la cuenta');
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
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

      toast.success('¡Bienvenido de nuevo!');
      return true;
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Error al iniciar sesión');
      return false;
    }
  };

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

  return (
    <AuthContext.Provider value={{ ...authState, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
