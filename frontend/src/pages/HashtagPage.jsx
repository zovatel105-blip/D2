import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Hash } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { useAuth } from '../contexts/AuthContext';
import TikTokScrollView from '../components/TikTokScrollView';
import PollThumbnail from '../components/PollThumbnail';
import pollService from '../services/pollService';

const HashtagPage = () => {
  const { hashtag } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTikTokView, setShowTikTokView] = useState(false);
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  
  // Cargar posts con el hashtag
  useEffect(() => {
    loadHashtagPosts();
  }, [hashtag]);
  
  const loadHashtagPosts = async () => {
    if (!hashtag) return;
    
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/hashtag/${encodeURIComponent(hashtag)}/posts?limit=50`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log('📊 Posts con hashtag cargados:', data);
        setPosts(data.posts || []);
        
        if (data.posts && data.posts.length === 0) {
          toast({
            title: "Sin resultados",
            description: `No se encontraron publicaciones con ${hashtag}`,
          });
        }
      } else {
        console.error('Error al cargar posts:', response.status);
        toast({
          title: "Error",
          description: "No se pudieron cargar las publicaciones",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error al cargar posts con hashtag:', error);
      toast({
        title: "Error",
        description: "Ocurrió un error al cargar las publicaciones",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handlePostClick = (post, index) => {
    console.log('🖱️ Post clickeado:', post, 'índice:', index);
    setCurrentPostIndex(index);
    setShowTikTokView(true);
  };
  
  const handleExitTikTok = () => {
    setShowTikTokView(false);
  };
  
  const handleSave = async (pollId) => {
    try {
      await pollService.toggleSave(pollId);
      toast({
        title: "✅ Guardado",
        description: "Publicación guardada exitosamente"
      });
    } catch (error) {
      console.error('Error al guardar:', error);
      toast({
        title: "Error",
        description: "No se pudo guardar la publicación",
        variant: "destructive"
      });
    }
  };
  
  const handleCreatePoll = () => {
    navigate('/content-creation');
  };
  
  // Normalizar hashtag para mostrar
  const displayHashtag = hashtag.startsWith('#') ? hashtag : `#${hashtag}`;
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Hash className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{displayHashtag}</h1>
                <p className="text-sm text-gray-600">
                  {posts.length} {posts.length === 1 ? 'publicación' : 'publicaciones'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {isLoading ? (
          // Loading skeleton
          <div className="grid grid-cols-3 gap-1">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          // Empty state
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Hash className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Sin publicaciones
            </h3>
            <p className="text-gray-600 text-center max-w-md">
              Aún no hay publicaciones con {displayHashtag}. ¡Sé el primero en crear contenido con este hashtag!
            </p>
            <button
              onClick={() => navigate('/content-creation')}
              className="mt-6 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-semibold hover:opacity-90 transition-opacity"
            >
              Crear publicación
            </button>
          </div>
        ) : (
          // Grid de posts con info de autor
          <div className="grid grid-cols-3 gap-1">
            {posts.map((post, index) => (
              <div
                key={post.id}
                className="relative group cursor-pointer"
                onClick={() => handlePostClick(post, index)}
              >
                {/* Thumbnail del post */}
                <PollThumbnail poll={post} />
                
                {/* Overlay con info del autor (aparece al hacer hover) */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex flex-col justify-between p-3">
                  {/* Info del autor arriba */}
                  <div className="flex items-center gap-2">
                    <img
                      src={post.author?.avatar_url || post.authorUser?.avatar_url || 'https://via.placeholder.com/40'}
                      alt={post.author?.username || post.authorUser?.username || 'Usuario'}
                      className="w-8 h-8 rounded-full border-2 border-white object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/40';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-semibold truncate">
                        {post.author?.display_name || post.authorUser?.display_name || post.author?.username || post.authorUser?.username || 'Usuario'}
                      </p>
                      <p className="text-white/80 text-xs truncate">
                        @{post.author?.username || post.authorUser?.username || 'usuario'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Título/contenido abajo */}
                  <div>
                    <p className="text-white text-sm font-medium line-clamp-2">
                      {post.title || post.content || 'Sin título'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* TikTok ScrollView */}
      {showTikTokView && posts.length > 0 && (
        <TikTokScrollView
          polls={posts}
          initialIndex={currentPostIndex}
          onExitTikTok={handleExitTikTok}
          onSave={handleSave}
          onCreatePoll={handleCreatePoll}
        />
      )}
    </div>
  );
};

export default HashtagPage;
