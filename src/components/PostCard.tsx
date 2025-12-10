import { memo, useState } from 'react';
import type { Post, User } from '../types';
import { formatRelativeDate } from '../utils/dateFormatter';
import { supabase } from '../supabase/client';
import { CommentSection } from './CommentSection';
import toast from 'react-hot-toast';

interface PostCardProps {
  post: Post;
  user: User | null;
  onVoteChange?: () => void;
}

export const PostCard = memo(({ post, user, onVoteChange }: PostCardProps) => {
  const [voteCount, setVoteCount] = useState(post.vote_count || 0);
  const [userVote, setUserVote] = useState(post.user_vote || 0);
  const [showComments, setShowComments] = useState(false);
  const [commentCount] = useState(post.comment_count || 0);

  const handleVote = async (voteType: number) => {
    if (!user) {
      toast.error('Inicia sesión para votar');
      return;
    }

    try {
      if (userVote === voteType) {
        await supabase
          .from('votes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', user.id);

        setVoteCount(voteCount - voteType);
        setUserVote(0);
      } else {
        const { error } = await supabase
          .from('votes')
          .upsert({
            post_id: post.id,
            user_id: user.id,
            vote_type: voteType,
          });

        if (error) throw error;

        setVoteCount(voteCount - userVote + voteType);
        setUserVote(voteType);
      }

      onVoteChange?.();
    } catch (error) {
      toast.error('Error al votar');
    }
  };

  return (
    <div className="bg-white border border-gray-300 hover:border-gray-400 transition-colors">
      <div className="flex items-start space-x-3 p-4">
        <div className="flex flex-col items-center space-y-1">
          <button
            onClick={() => handleVote(1)}
            className={`p-1 rounded hover:bg-gray-100 ${
              userVote === 1 ? 'text-orange-500' : 'text-gray-500'
            }`}
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 4l-8 8h5v8h6v-8h5z" />
            </svg>
          </button>
          <span className={`text-sm font-bold ${
            userVote === 1 ? 'text-orange-500' : userVote === -1 ? 'text-blue-500' : 'text-gray-700'
          }`}>
            {voteCount}
          </span>
          <button
            onClick={() => handleVote(-1)}
            className={`p-1 rounded hover:bg-gray-100 ${
              userVote === -1 ? 'text-blue-500' : 'text-gray-500'
            }`}
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 20l8-8h-5V4H9v8H4z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-gray-900 text-sm hover:underline cursor-pointer">
              {post.users?.nombre} {post.users?.apellido}
            </span>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-500 text-xs">u/{post.users?.username}</span>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-500 text-xs">{formatRelativeDate(post.created_at)}</span>
          </div>
   
          <div className="mt-2 text-gray-900 text-base leading-relaxed whitespace-pre-wrap break-words">
            {post.contenido}
          </div>

          {post.imagen_url && (
            <div className="mt-3">
              <img
                src={post.imagen_url}
                alt="Imagen del post"
                loading="lazy"
                className="rounded border border-gray-300 max-w-full h-auto cursor-pointer hover:opacity-95 transition-opacity"
                onClick={() => post.imagen_url && window.open(post.imagen_url, '_blank')}
              />
            </div>
          )}

          <div className="mt-3 flex items-center space-x-1">
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1.5 px-2 py-1 rounded hover:bg-gray-100 transition-colors text-gray-500"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span className="text-xs font-bold">{commentCount} Comentarios</span>
            </button>
          </div>
        </div>
      </div>

      {showComments && <CommentSection postId={post.id} user={user} />}
    </div>
  );
});
