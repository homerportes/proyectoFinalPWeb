import type { Session } from '@supabase/supabase-js';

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
  vote_count?: number;
  comment_count?: number;
  user_vote?: number;
}

export interface Vote {
  id: string;
  user_id: string;
  post_id: string;
  vote_type: number;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  parent_comment_id?: string | null;
  contenido: string;
  created_at: string;
  users?: User;
  replies?: Comment[];
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}
