import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase/client';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

interface PostFormProps {
  onPostCreated: () => void;
}

export const PostForm = ({ onPostCreated }: PostFormProps) => {
  const { user } = useAuth();
  const [contenido, setContenido] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  console.log('📝 PostForm renderizado:', { user: user?.username || 'no autenticado' });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      toast.error('Solo se permiten imágenes');
      return;
    }

    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen no puede superar 5MB');
      return;
    }

    setImagen(file);

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagen(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!user) {
      toast.error('Debes iniciar sesión para publicar');
      return;
    }

    if (!contenido.trim()) {
      toast.error('El contenido no puede estar vacío');
      return;
    }

    if (contenido.length > 500) {
      toast.error('El contenido no puede exceder 500 caracteres');
      return;
    }

    setIsSubmitting(true);

    try {
      let imagenUrl = null;

      // Si hay imagen, subirla a Supabase Storage
      if (imagen && user) {
        const fileExt = imagen.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('post-images')
          .upload(fileName, imagen);

        if (uploadError) {
          console.error('Error subiendo imagen:', uploadError);
          toast.error('Error al subir la imagen');
          throw uploadError;
        }

        // Obtener URL pública de la imagen
        const { data: urlData } = supabase.storage
          .from('post-images')
          .getPublicUrl(fileName);

        imagenUrl = urlData.publicUrl;
      }

      // Insertar post en la base de datos
      const { error } = await supabase.from('posts').insert([
        {
          user_id: user.id,
          contenido: contenido.trim(),
          imagen_url: imagenUrl,
        },
      ]);

      if (error) throw error;

      // Limpiar formulario y notificar éxito
      setContenido('');
      setImagen(null);
      setPreviewUrl(null);
      toast.success('¡Publicación creada exitosamente!');
      onPostCreated();
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Error al crear la publicación');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-white border border-gray-300 p-4 mb-4">
        <p className="text-gray-600 text-sm text-center">
          <Link to="/login" className="text-blue-600 hover:underline font-medium">Inicia sesión</Link> o <Link to="/register" className="text-blue-600 hover:underline font-medium">regístrate</Link> para publicar
        </p>
      </div>
    );
  }

  const remainingChars = 500 - contenido.length;
  const isOverLimit = remainingChars < 0;

  return (
    <div className="bg-white border border-gray-300 p-4 mb-4">
      <form onSubmit={handleSubmit}>
        {/* Header del formulario */}
        <div className="flex items-start space-x-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">
              {user.nombre.charAt(0)}
              {user.apellido.charAt(0)}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 mb-2">Publicar como <span className="font-medium text-gray-900">u/{user.username}</span></p>

            {/* Textarea para el contenido */}
            <textarea
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              placeholder="¿Qué estás pensando?"
              className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 resize-none text-sm ${
                isOverLimit
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
              }`}
              rows={4}
              disabled={isSubmitting}
            />

            {/* Preview de imagen */}
            {previewUrl && (
              <div className="mt-3 relative">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-64 rounded border border-gray-300"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer del formulario */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
          {/* Botón de imagen y contador */}
          <div className="flex items-center space-x-3">
            {/* Botón para seleccionar imagen */}
            <label className="cursor-pointer text-gray-600 hover:text-orange-500 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={isSubmitting}
              />
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </label>

            {/* Contador de caracteres */}
            <div className="text-xs text-gray-500">
            {isOverLimit ? (
              <span className="text-red-600 font-semibold">
                Excede {Math.abs(remainingChars)} caracteres
              </span>
            ) : contenido.length > 450 ? (
              <span className="text-orange-600 font-semibold">
                {remainingChars} caracteres restantes
              </span>
            ) : null}
            </div>
          </div>

          {/* Botón de publicar */}
          <button
            type="submit"
            disabled={isSubmitting || !contenido.trim() || isOverLimit}
            className="px-6 py-1.5 bg-orange-500 text-white text-sm font-bold rounded-full
                     hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Publicando...' : 'Publicar'}
          </button>
        </div>
      </form>
    </div>
  );
};
