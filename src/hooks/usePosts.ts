import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase/client';
import type { Post } from '../types';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const POSTS_PER_PAGE = 10;

export const usePosts = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  const fetchPosts = async (pageNum: number = 0, append: boolean = false) => {
    try {
      setLoading(true);
      
      const from = pageNum * POSTS_PER_PAGE;
      const to = from + POSTS_PER_PAGE - 1;

      // Timeout de 5 segundos
      const timeoutPromise = new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), 5000);
      });

      const queryPromise = supabase
        .from('posts')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      const result = await Promise.race([queryPromise, timeoutPromise]);

      if (!result) {
        console.log('Query timeout - mostrando posts vacíos');
        setPosts([]);
        setHasMore(false);
        return;
      }

      const { data: postsData, error: postsError, count } = result;

      if (postsError) throw postsError;

      // Obtener usuarios y contadores manualmente
      const postsWithData = await Promise.all(
        (postsData || []).map(async (post) => {
          // Obtener usuario
          const { data: userData } = await supabase
            .from('users')
            .select('id, username, nombre, apellido')
            .eq('id', post.user_id)
            .single();

          // Obtener conteo de votos
          const { data: votesData } = await supabase
            .from('votes')
            .select('vote_type')
            .eq('post_id', post.id);

          const voteCount = (votesData || []).reduce((sum, v) => sum + v.vote_type, 0);

          // Obtener voto del usuario actual (si está logueado)
          let userVote = 0;
          if (user) {
            const { data: userVoteData } = await supabase
              .from('votes')
              .select('vote_type')
              .eq('post_id', post.id)
              .eq('user_id', user.id)
              .single();
            
            userVote = userVoteData?.vote_type || 0;
          }

          // Obtener conteo de comentarios
          const { count: commentsCount } = await supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id);

          return {
            ...post,
            users: userData || { id: post.user_id, username: 'Usuario', nombre: 'Desconocido', apellido: '' },
            vote_count: voteCount,
            user_vote: userVote,
            comment_count: commentsCount || 0
          };
        })
      );

      if (append) {
        setPosts(prev => [...prev, ...postsWithData]);
      } else {
        setPosts(postsWithData);
      }

      setHasMore(count ? (pageNum + 1) * POSTS_PER_PAGE < count : false);
    } catch (error: any) {
      console.error('Error loading posts:', error);
      toast.error('Error al cargar las publicaciones: ' + (error.message || 'Error desconocido'));
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage, true);
  };

  const refreshPosts = () => {
    setPage(0);
    fetchPosts(0, false);
  };

  const addOptimisticPost = useCallback((post: Post) => {
    setPosts(prev => [post, ...prev]);
  }, []);

  useEffect(() => {
    fetchPosts(0, false);
  }, []);

  return {
    posts,
    loading,
    hasMore,
    loadMore,
    refreshPosts,
    addOptimisticPost,
  };
};
