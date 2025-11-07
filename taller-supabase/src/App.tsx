// src/App.tsx
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import type { Post } from './types' 

// 🛑 ¡IMPORTANTE! REEMPLAZA ESTE UUID POR EL QUE OBTUVISTE EN EL PASO 3 NUMERAL 4.
const TEST_USER_ID = "546a39d3-2137-4ce6-94ab-baae68f966ce"; 

// Función para formatear la fecha (opcional)
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('es-ES', { 
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
  });
}
function App() {
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [loading, setLoading] = useState(true)
  // Nuevo estado para el contenido del nuevo post
  const [newPostContent, setNewPostContent] = useState<string>('') 
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 1. OBTENER POSTS (Lógica anterior, sin cambios)
  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    // ... lógica de fetchPosts anterior ...
    setLoading(true)
    const { data, error } = await supabase
      .from('POSTS')
      .select(`
        id, content, created_at, user_id, 
        PROFILES ( username ) 
      `)
      .order('created_at', { ascending: false }) 
    if (error) {
      console.error('Error fetching posts:', error);
      alert('Error al cargar publicaciones: ' + error.message);
    } else {
      setPosts(data as unknown as Post[]); 
    }
    setLoading(false)
  }

  // 2. FUNCIÓN PARA CREAR EL POST 🚀
  const handleCreatePost = async () => {
    if (!newPostContent.trim() || isSubmitting) return;

    setIsSubmitting(true);

    const { error } = await supabase
      .from('POSTS')
      .insert([
        { 
          content: newPostContent, 
          user_id: TEST_USER_ID // Usamos el ID de prueba 
        }
      ]);

    if (error) {
      console.error('Error creating post:', error);
      alert('Error al crear la publicación: ' + error.message);
    } else {
      // Éxito: Limpiar el formulario y recargar la lista de posts
      setNewPostContent(''); 
      await fetchPosts();
    }
    setIsSubmitting(false);
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial' }}>
      <h1>Feed de la Red Social 🚀</h1>
      
      {/* Nuevo Componente de Formulario de Creación */}
      <div style={formContainerStyle}>
        <h3>Crear nueva publicación</h3>
        <textarea
          style={textareaStyle}
          placeholder="¿Qué quieres compartir?"
          value={newPostContent}
          onChange={(e) => setNewPostContent(e.target.value)}
          rows={4}
          disabled={isSubmitting}
        />
        <button 
          onClick={handleCreatePost} 
          disabled={isSubmitting || !newPostContent.trim()}
          style={buttonStyle}
        >
          {isSubmitting ? 'Publicando...' : 'Publicar'}
        </button>
      </div>

      <button onClick={fetchPosts} disabled={loading || isSubmitting} style={buttonStyle}>
        {loading ? 'Cargando...' : 'Recargar Publicaciones'}
      </button>

      {loading && <p>Cargando datos...</p>}

      <div style={{ marginTop: '20px' }}>
        {posts && posts.length > 0 ? (
          posts.map((post) => (
            <div key={post.id} style={postCardStyle}>
              <p style={{ fontWeight: 'bold' }}>
                @{post.PROFILES.username}
              </p>
              <p>{post.content}</p>
              <span style={{ fontSize: '0.8em', color: '#cac7c7ff' }}>
                Publicado el {formatDate(post.created_at)}
              </span>
            </div>
          ))
        ) : (
          !loading && <p>No hay publicaciones para mostrar.</p>
        )}
      </div>
    </div>
  )
}

// Estilos adicionales
const formContainerStyle: React.CSSProperties = {
  border: '1px solid #ddd',
  padding: '20px',
  borderRadius: '8px',
  marginBottom: '20px',
  backgroundColor: '#fff',
  display: 'flex',
  flexDirection: 'column',
  background: '#615d5dff'
}

const textareaStyle: React.CSSProperties = {
  width: '100%',
  marginBottom: '10px',
  padding: '10px',
  boxSizing: 'border-box',
  borderRadius: '4px',
  border: '1px solid #ccc',
  color: 'white'
}

const buttonStyle: React.CSSProperties = {
  padding: '10px 15px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer'
}

const postCardStyle: React.CSSProperties = {
  border: '1px solid #ddd',
  padding: '15px',
  borderRadius: '8px',
  marginBottom: '10px',
  backgroundColor: '#615d5dff'
}

export default App
