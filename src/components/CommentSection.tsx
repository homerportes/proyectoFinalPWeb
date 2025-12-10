import { useState, useEffect } from 'react';
import { supabase } from '../supabase/client';
import type { Comment, User } from '../types';
import { formatRelativeDate } from '../utils/dateFormatter';
import toast from 'react-hot-toast';

interface CommentSectionProps {
  postId: string;
  user: User | null;
}

export const CommentSection = ({ postId, user }: CommentSectionProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users (
            id,
            username,
            nombre,
            apellido
          )
        `)
        .eq('post_id', postId)
        .is('parent_comment_id', null)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const commentsWithReplies = await Promise.all(
        (data || []).map(async (comment) => {
          const { data: replies } = await supabase
            .from('comments')
            .select(`
              *,
              users (
                id,
                username,
                nombre,
                apellido
              )
            `)
            .eq('parent_comment_id', comment.id)
            .order('created_at', { ascending: true });

          return { ...comment, replies: replies || [] };
        })
      );

      setComments(commentsWithReplies);
    } catch (error) {
      toast.error('Error al cargar comentarios');
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('comments').insert([
        {
          post_id: postId,
          user_id: user.id,
          contenido: newComment.trim(),
        },
      ]);

      if (error) throw error;

      setNewComment('');
      await fetchComments();
      toast.success('Comentario publicado');
    } catch (error) {
      toast.error('Error al publicar comentario');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReply = async (parentId: string) => {
    if (!user || !replyContent.trim()) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('comments').insert([
        {
          post_id: postId,
          user_id: user.id,
          parent_comment_id: parentId,
          contenido: replyContent.trim(),
        },
      ]);

      if (error) throw error;

      setReplyContent('');
      setReplyingTo(null);
      await fetchComments();
      toast.success('Respuesta publicada');
    } catch (error) {
      toast.error('Error al publicar respuesta');
    } finally {
      setLoading(false);
    }
  };

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => (
    <div className={`${isReply ? 'ml-12 mt-2' : 'mt-4'}`}>
      <div className="flex items-start space-x-2">
        <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-xs">
            {comment.users?.nombre.charAt(0)}
            {comment.users?.apellido.charAt(0)}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-gray-900 text-sm">
              {comment.users?.nombre} {comment.users?.apellido}
            </span>
            <span className="text-gray-500 text-xs">u/{comment.users?.username}</span>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-500 text-xs">{formatRelativeDate(comment.created_at)}</span>
          </div>
          <p className="mt-1 text-gray-900 text-sm">{comment.contenido}</p>
          {!isReply && (
            <button
              onClick={() => setReplyingTo(comment.id)}
              className="mt-1 text-xs text-gray-500 hover:text-gray-700"
            >
              Responder
            </button>
          )}
          {replyingTo === comment.id && (
            <div className="mt-2">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Escribe una respuesta..."
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
                rows={2}
              />
              <div className="mt-2 flex space-x-2">
                <button
                  onClick={() => handleSubmitReply(comment.id)}
                  disabled={loading || !replyContent.trim()}
                  className="px-3 py-1 bg-orange-500 text-white text-xs rounded hover:bg-orange-600 disabled:opacity-50"
                >
                  Responder
                </button>
                <button
                  onClick={() => {
                    setReplyingTo(null);
                    setReplyContent('');
                  }}
                  className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-2">
          {comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} isReply={true} />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="px-4 pb-4 border-t border-gray-200">
      <form onSubmit={handleSubmitComment} className="mt-4">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={user ? 'Escribe un comentario...' : 'Inicia sesión para comentar'}
          disabled={!user || loading}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
          rows={3}
        />
        {user && (
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="mt-2 px-4 py-2 bg-orange-500 text-white text-sm rounded hover:bg-orange-600 disabled:opacity-50"
          >
            Comentar
          </button>
        )}
      </form>

      <div className="mt-4">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>
    </div>
  );
};
