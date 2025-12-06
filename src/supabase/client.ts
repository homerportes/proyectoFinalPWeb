import { createClient } from '@supabase/supabase-js';

// Configuración de Supabase
// IMPORTANTE: Reemplaza estas variables con tus credenciales de Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Crear cliente de Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos de la base de datos
export interface User {
  id: string;
  username: string;
  nombre: string;
  apellido: string;
  created_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  contenido: string;
  imagen_url?: string | null;
  created_at: string;
  users?: User;
}
