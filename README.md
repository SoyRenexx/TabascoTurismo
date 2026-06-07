# TabascoTurismo 🌴✈️

¡Bienvenido al proyecto TabascoTurismo! Esta aplicación web está diseñada para promover el turismo en Tabasco, ofreciendo una experiencia interactiva para explorar destinos, tours y realizar reservas de manera segura.

El proyecto está dividido en dos partes principales:
1. **Client**: Aplicación frontend construida con React, Vite y Tailwind CSS.
2. **Server**: API backend construida con Node.js, Express, PostgreSQL y Stripe para el procesamiento de pagos.

---

## 🛠️ Requisitos Previos

Asegúrate de tener instalado:
*   [Node.js](https://nodejs.org/) (Versión 18 o superior recomendada)
*   [PostgreSQL](https://www.postgresql.org/) (Para la base de datos local)
*   [Git](https://git-scm.com/)

---

## 🚀 Instalación y Configuración Local

Sigue estos pasos para levantar el entorno de desarrollo:

### 1. Clonar el repositorio
Si un colaborador te dio acceso al repositorio, clónalo usando:
```bash
git clone <URL_DEL_REPOSITORIO>
cd TabascoTurismo
```

### 2. Configurar el Servidor (Backend)
1. Navega a la carpeta del servidor:
   ```bash
   cd server
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura las variables de entorno:
   Crea un archivo `.env` en la carpeta `server` copiando el ejemplo:
   ```bash
   cp .env.example .env
   ```
   *Edita `.env` con tus credenciales de PostgreSQL y Stripe.*
4. Inicia el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
   El servidor correrá en `http://localhost:5000` por defecto.

### 3. Configurar el Cliente (Frontend)
1. Abre una nueva terminal en la raíz del proyecto y navega a la carpeta client:
   ```bash
   cd client
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Inicia el cliente en modo desarrollo:
   ```bash
   npm run dev
   ```
   La aplicación se abrirá en tu navegador en `http://localhost:5173`.

---

## 🤝 Cómo Colaborar

Si quieres contribuir al desarrollo de TabascoTurismo, por favor sigue estos pasos:

1. **Crear una rama (branch)** para tu funcionalidad o corrección:
   ```bash
   git checkout -b feature/nombre-de-la-funcionalidad
   ```
2. **Hacer commits** claros con tus cambios:
   ```bash
   git commit -m "feat: agregar componente de recomendación de destinos"
   ```
3. **Subir los cambios** a tu rama:
   ```bash
   git push origin feature/nombre-de-la-funcionalidad
   ```
4. **Abrir un Pull Request (PR)** en GitHub para que el equipo lo revise e integre.

¡Gracias por ayudar a desarrollar TabascoTurismo!
