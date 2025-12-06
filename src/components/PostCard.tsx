import type { Post } from '../supabase/client';

interface PostCardProps {
  post: Post;
}

export const PostCard = ({ post }: PostCardProps) => {
  // Formatear fecha
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Ahora mismo';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;

    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  return (
    <div className="bg-white border border-gray-300 hover:border-gray-400 transition-colors">
      {/* Header del post */}
      <div className="flex items-start space-x-3 p-4">
        {/* Avatar */}
        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-sm">
            {post.users?.nombre.charAt(0)}
            {post.users?.apellido.charAt(0)}
          </span>
        </div>

        {/* Info del usuario */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-gray-900 text-sm hover:underline cursor-pointer">
              {post.users?.nombre} {post.users?.apellido}
            </span>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-500 text-xs">u/{post.users?.username}</span>
            <span className="text-gray-400 text-xs">•</span>
            <span className="text-gray-500 text-xs">{formatDate(post.created_at)}</span>
          </div>
          
          {/* Contenido del post */}
          <div className="mt-2 text-gray-900 text-base leading-relaxed whitespace-pre-wrap break-words">
            {post.contenido}
          </div>

          {/* Imagen del post */}
          {post.imagen_url && (
            <div className="mt-3">
              <img
                src={post.imagen_url}
                alt="Imagen del post"
                className="rounded border border-gray-300 max-w-full h-auto cursor-pointer hover:opacity-95 transition-opacity"
                onClick={() => post.imagen_url && window.open(post.imagen_url, '_blank')}
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer del post */}
      <div className="px-4 pb-2 flex items-center space-x-1 text-gray-500">
        <button className="flex items-center space-x-1.5 px-2 py-1 rounded hover:bg-gray-100 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
          <span className="text-xs font-bold">Votar</span>
        </button>

        <button className="flex items-center space-x-1.5 px-2 py-1 rounded hover:bg-gray-100 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="text-xs font-bold">Comentar</span>
        </button>

        <button className="flex items-center space-x-1.5 px-2 py-1 rounded hover:bg-gray-100 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          <span className="text-xs font-bold">Compartir</span>
        </button>
      </div>
    </div>
  );
};
