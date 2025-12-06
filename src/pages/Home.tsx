import { useState, useEffect } from 'react';
import { supabase } from '../supabase/client';
import type { Post } from '../supabase/client';
import { PostForm } from '../components/PostForm';
import { PostCard } from '../components/PostCard';
import toast from 'react-hot-toast';

export const Home = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar posts de la base de datos
  const fetchPosts = async () => {
    try {
      console.log('📥 Cargando posts...');
      const { data, error } = await supabase
        .from('posts')
        .select(
          `
          *,
          users (
            id,
            username,
            nombre,
            apellido
          )
        `
        )
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Error al cargar posts:', error);
        throw error;
      }

      console.log(`✅ Posts cargados: ${data?.length || 0}`);
      setPosts(data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast.error('Error al cargar las publicaciones');
    } finally {
      setLoading(false);
    }
  };

  // Cargar posts al montar el componente
  useEffect(() => {
    fetchPosts();

    // Suscribirse a cambios en tiempo real
    const channel = supabase
      .channel('posts_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'posts',
        },
        () => {
          // Recargar posts cuando se inserta uno nuevo
          fetchPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Formulario para crear posts */}
        <div className="mb-8">
          <PostForm onPostCreated={fetchPosts} />
        </div>

        {/* Lista de posts */}
        <div className="space-y-4">
          {loading ? (
            // Loading skeleton
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg shadow-md p-6 animate-pulse"
                >
                  <div className="flex items-start space-x-3 mb-4">
                    <div className="w-12 h-12 bg-gray-300 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-300 rounded w-1/4" />
                      <div className="h-3 bg-gray-300 rounded w-1/6" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-300 rounded" />
                    <div className="h-4 bg-gray-300 rounded w-5/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            // Estado vacío
            <div className="bg-white border border-gray-300 p-12 text-center">
              <svg
                className="w-16 h-16 mx-auto text-gray-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                No hay publicaciones aún
              </h3>
              <p className="text-gray-500 text-sm">
                Sé el primero en publicar algo
              </p>
            </div>
          ) : (
            // Posts
            <>
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
