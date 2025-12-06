# 🎯 MURO INTERACTIVO

Aplicación web moderna de muro interactivo construida con **React**, **Tailwind CSS** y **Supabase**.

## 📋 Características

✅ **Autenticación completa** - Registro, login y sesión persistente  
✅ **Publicaciones en tiempo real** - Ver y crear posts instantáneamente  
✅ **Diseño moderno** - UI profesional con Tailwind CSS  
✅ **Arquitectura escalable** - Código limpio y modular  
✅ **Validaciones** - Manejo robusto de errores  
✅ **Notificaciones** - Feedback visual con toast notifications  

## 🚀 Tecnologías

- **React 19** + **TypeScript**
- **Vite** - Build tool ultra rápido
- **Tailwind CSS** - Framework de CSS utility-first
- **Supabase** - Backend as a Service (Auth + Database)
- **React Router** - Navegación entre páginas
- **React Hot Toast** - Notificaciones elegantes

## 📦 Instalación

### 1️⃣ Clonar el repositorio

```bash
cd my-project
```

### 2️⃣ Instalar dependencias

```bash
npm install
```

### 3️⃣ Configurar Supabase

#### A. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com)
2. Crea una cuenta (si no tienes una)
3. Crea un nuevo proyecto
4. Guarda las credenciales:
   - **Project URL** (VITE_SUPABASE_URL)
   - **Anon/Public Key** (VITE_SUPABASE_ANON_KEY)

#### B. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

#### C. Ejecutar el schema SQL

1. Ve a tu proyecto de Supabase
2. Abre el **SQL Editor**
3. Copia y pega el contenido de `supabase/schema.sql`
4. Ejecuta el script (presiona **Run** o `Ctrl + Enter`)

Esto creará:
- ✅ Tabla `users`
- ✅ Tabla `posts`
- ✅ Políticas de seguridad (RLS)
- ✅ Índices para mejor rendimiento

#### D. Habilitar Realtime (Opcional)

Para actualizaciones en tiempo real:

1. Ve a **Database** > **Replication**
2. Activa **Realtime** para la tabla `posts`

O ejecuta en SQL Editor:

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.posts;
```

### 4️⃣ Iniciar la aplicación

```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:5173`

## 📁 Estructura del Proyecto

```
my-project/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── Header.tsx       # Barra de navegación
│   │   ├── PostCard.tsx     # Tarjeta de publicación
│   │   └── PostForm.tsx     # Formulario para crear posts
│   ├── pages/               # Páginas de la aplicación
│   │   ├── Home.tsx         # Página principal (feed)
│   │   ├── Login.tsx        # Página de inicio de sesión
│   │   └── Register.tsx     # Página de registro
│   ├── hooks/               # Custom hooks
│   │   └── useAuth.ts       # Hook de autenticación
│   ├── supabase/            # Configuración de Supabase
│   │   └── client.ts        # Cliente de Supabase + tipos
│   ├── App.tsx              # Componente principal + rutas
│   ├── main.tsx             # Punto de entrada
│   └── index.css            # Estilos globales (Tailwind)
├── supabase/
│   ├── schema.sql           # Schema de la base de datos
│   └── seed.sql             # Datos de ejemplo (opcional)
├── .env.example             # Plantilla de variables de entorno
├── package.json             # Dependencias del proyecto
└── vite.config.ts           # Configuración de Vite
```

## 🔑 Funcionalidades Principales

### 1. Autenticación

- **Registro** (`/register`): Crea una cuenta con email, username, nombre y apellido
- **Login** (`/login`): Inicia sesión con email y contraseña
- **Sesión persistente**: La sesión se mantiene al recargar la página
- **Logout**: Cierra sesión desde cualquier lugar

### 2. Publicaciones

- **Ver posts**: Todos pueden ver las publicaciones (sin autenticación)
- **Crear posts**: Solo usuarios autenticados pueden publicar
- **Tiempo real**: Los posts nuevos aparecen automáticamente
- **Validaciones**: Límite de 500 caracteres por post

### 3. UI/UX

- **Diseño responsivo**: Se adapta a móviles, tablets y desktop
- **Loading states**: Indicadores visuales durante las operaciones
- **Notificaciones**: Feedback instantáneo con toast notifications
- **Validaciones en tiempo real**: Errores mostrados al instante

## 🎨 Componentes Principales

### `Header.tsx`
Barra de navegación que muestra:
- Logo y nombre de la app
- Información del usuario logueado
- Botones de login/register o logout

### `PostForm.tsx`
Formulario para crear publicaciones con:
- Textarea con contador de caracteres
- Validación de límite (500 caracteres)
- Loading state durante el envío
- Solo visible para usuarios autenticados

### `PostCard.tsx`
Tarjeta de publicación que muestra:
- Avatar del autor (iniciales)
- Nombre completo y username
- Tiempo relativo (hace X minutos/horas/días)
- Contenido del post
- Botones de interacción (me gusta, comentar, compartir)

## 🔒 Seguridad

### Row Level Security (RLS)

Todas las tablas tienen políticas de seguridad:

#### Tabla `users`:
- ✅ Lectura pública (todos pueden ver perfiles)
- ✅ Inserción solo del propio perfil
- ✅ Actualización solo del propio perfil

#### Tabla `posts`:
- ✅ Lectura pública (todos pueden ver posts)
- ✅ Creación solo para usuarios autenticados
- ✅ Actualización/eliminación solo del propio post

### Autenticación

- Contraseñas hasheadas automáticamente por Supabase Auth
- Tokens JWT para sesiones
- Validación de email único
- Validación de username único

## 🛠️ Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo

# Producción
npm run build        # Construye la app para producción
npm run preview      # Preview de la build de producción

# Linting
npm run lint         # Ejecuta ESLint
```

## 🌐 Configuración de Supabase Auth

### Configurar Email Auth (opcional)

Por defecto, Supabase requiere confirmación de email. Para desarrollo:

1. Ve a **Authentication** > **Providers** > **Email**
2. Desactiva **"Confirm email"** (solo desarrollo)
3. Guarda cambios

### Configurar Redirect URLs (opcional)

Para producción, agrega tus URLs permitidas:

1. Ve a **Authentication** > **URL Configuration**
2. Agrega tus dominios en **Site URL** y **Redirect URLs**

## 📊 Base de Datos

### Tabla `users`

| Campo       | Tipo      | Descripción                    |
|-------------|-----------|--------------------------------|
| id          | UUID      | ID del usuario (PK)            |
| username    | TEXT      | Nombre de usuario único        |
| nombre      | TEXT      | Nombre real                    |
| apellido    | TEXT      | Apellido                       |
| created_at  | TIMESTAMP | Fecha de creación              |

### Tabla `posts`

| Campo       | Tipo      | Descripción                    |
|-------------|-----------|--------------------------------|
| id          | UUID      | ID del post (PK)               |
| user_id     | UUID      | ID del autor (FK → users)      |
| contenido   | TEXT      | Contenido del post             |
| created_at  | TIMESTAMP | Fecha de creación              |

## 🎓 Arquitectura del Código

### Separación de Responsabilidades

- **Components**: Solo presentación, reciben props
- **Pages**: Orquestación de componentes y lógica de página
- **Hooks**: Lógica reutilizable (autenticación, datos)
- **Supabase**: Configuración y tipos centralizados

### Buenas Prácticas Implementadas

✅ TypeScript para type safety  
✅ Custom hooks para lógica reutilizable  
✅ Componentes pequeños y enfocados  
✅ Manejo de errores con try/catch  
✅ Loading states para mejor UX  
✅ Validaciones en frontend y backend (RLS)  
✅ Código comentado y legible  

## 🐛 Troubleshooting

### Error: "Invalid API key"
- Verifica que las variables de entorno estén correctas
- Asegúrate de reiniciar el servidor después de crear `.env`

### Error al crear usuario: "Username already exists"
- El username debe ser único
- Intenta con otro username

### Los posts no se actualizan en tiempo real
- Verifica que Realtime esté habilitado para la tabla `posts`
- Revisa la consola del navegador para errores

### Error: "JWT expired"
- La sesión expiró, vuelve a iniciar sesión
- Supabase renueva automáticamente los tokens

## 📝 Próximas Funcionalidades (Roadmap)

- [ ] Sistema de likes en posts
- [ ] Comentarios en publicaciones
- [ ] Edición y eliminación de posts
- [ ] Perfil de usuario con foto
- [ ] Búsqueda de usuarios
- [ ] Filtros y ordenamiento de posts
- [ ] Dark mode
- [ ] Paginación infinita

## 🤝 Contribución

Este es un proyecto educativo. Siéntete libre de:
- Reportar bugs
- Sugerir mejoras
- Hacer fork y personalizar

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👨‍💻 Autor

Desarrollado con ❤️ usando React, Tailwind CSS y Supabase.

---

**¡Disfruta construyendo tu muro interactivo!** 🚀
