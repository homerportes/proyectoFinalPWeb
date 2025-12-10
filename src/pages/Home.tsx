import { PostForm } from '../components/PostForm';
import { PostCard } from '../components/PostCard';
import { usePosts } from '../hooks/usePosts';
import { useAuth } from '../contexts/AuthContext';

export const Home = () => {
  const { user } = useAuth();
  const { posts, loading, hasMore, loadMore, refreshPosts } = usePosts();

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-8">
          <PostForm onPostCreated={refreshPosts} />
        </div>
        <div className="space-y-4">
          {loading ? (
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
            <>
              {posts.map((post) => (
                <PostCard key={post.id} post={post} user={user} />
              ))}
              
              {hasMore && (
                <div className="text-center py-8">
                  <button
                    onClick={loadMore}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded transition-colors"
                  >
                    Cargar más publicaciones
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
