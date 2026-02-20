# IndiGO Sales System - Frontend

Sistema de gestión de ventas desarrollado con Angular 21, diseñado para administrar productos, registrar ventas y generar reportes detallados.

## 🚀 Características

- **Autenticación**: Sistema de login con JWT y protección de rutas
- **Gestión de Productos**: CRUD completo con carga de imágenes y vista previa
- **Registro de Ventas**: Interfaz intuitiva con validación de stock en tiempo real
- **Reportes**: Generación de reportes con filtros de fecha/hora y exportación a Excel
- **Detalles de Ventas**: Visualización completa de items por venta
- **Diseño Responsivo**: Interfaz adaptable con Bootstrap 5
- **Paleta de Colores**: Tema personalizado con los colores corporativos de IndiGO (Navy + Cyan)

## 🛠️ Tecnologías

- **Angular**: 21.0.0
- **TypeScript**: 5.9.2
- **Bootstrap**: 5.3.8
- **RxJS**: 7.8.0
- **SheetJS (xlsx)**: 0.18.5 para exportación de reportes
- **Zone.js**: 0.16.1

## 📋 Requisitos Previos

- **Node.js**: 18.x o superior
- **npm**: 10.9.3 o superior
- **Angular CLI**: 21.0.0
- **Backend API**: ASP.NET Core API en `https://localhost:44377/api`

## 📦 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd IndigoSalesSystemFront
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   
   Editar `src/environments/environment.development.ts`:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: 'https://localhost:44377/api'
   };
   ```

   Editar `src/environments/environment.ts`:
   ```typescript
   export const environment = {
     production: true,
     apiUrl: 'https://tu-api-produccion.com/api'
   };
   ```

## ▶️ Ejecución

### Modo Desarrollo
```bash
npm start
```
La aplicación estará disponible en `http://localhost:4200`

### Build de Producción
```bash
npm run build
```
Los archivos compilados se generarán en `dist/`

### Modo Watch (desarrollo)
```bash
npm run watch
```

### Ejecutar Tests
```bash
npm test
```

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── layout/          # Barra de navegación y estructura principal
│   │   ├── login/           # Autenticación de usuario
│   │   ├── products/        # CRUD de productos
│   │   ├── sales/           # Registro de ventas
│   │   └── reports/         # Reportes y exportación
│   ├── core/
│   │   ├── guards/
│   │   │   └── auth.guard.ts      # Protección de rutas
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts # Inyección de JWT
│   │   ├── models/
│   │   │   └── models.ts          # Interfaces TypeScript
│   │   └── services/
│   │       ├── auth.service.ts    # Autenticación
│   │       ├── product.service.ts # Gestión de productos
│   │       └── sale.service.ts    # Ventas y reportes
│   ├── app.routes.ts        # Configuración de rutas
│   └── app.config.ts        # Configuración global de la app
├── environments/            # Variables de entorno
├── styles.scss             # Estilos globales y tema personalizado
└── index.html              # Punto de entrada HTML
```

## 🔌 Endpoints del Backend Requeridos

### Autenticación
```
POST /api/Auth/login
Body: { "username": "string", "password": "string" }
Response: { "token": "string" }
```

### Productos
```
GET    /api/Products?page={page}&pageSize={pageSize}
GET    /api/Products/{id}
POST   /api/Products
PUT    /api/Products/{id}
DELETE /api/Products/{id}
```

**Modelo Product:**
```json
{
  "id": "number",
  "name": "string",
  "price": "number",
  "stock": "number",
  "imageUrl": "string (base64 opcional)"
}
```

### Ventas
```
POST /api/Sales
Body: {
  "items": [
    {
      "productId": "number",
      "quantity": "number"
    }
  ]
}
Response: { "id": "number", "total": "number" }
```

### Reportes
```
GET /api/Sales/report?startDate={date}&endDate={date}&page={page}&pageSize={pageSize}
Response: {
  "data": [
    {
      "id": "number",
      "date": "datetime",
      "total": "number",
      "itemsCount": "number"
    }
  ],
  "totalRecords": "number",
  "totalPages": "number",
  "currentPage": "number"
}

GET /api/Sales/{id}
Response: {
  "id": "number",
  "date": "datetime",
  "total": "number",
  "items": [
    {
      "productName": "string",
      "quantity": "number",
      "unitPrice": "number",
      "subtotal": "number"
    }
  ]
}
```

## 🎨 Personalización de Tema

El proyecto utiliza una paleta de colores personalizada basada en la identidad de IndiGO:

- **Navy Dark**: `#0a1628`
- **Navy Primary**: `#1a2332`
- **Cyan Bright**: `#00d4ff`

Los colores se definen en `src/styles.scss` y sobrescriben las variables de Bootstrap.

## 🔒 Autenticación y Seguridad

- **JWT Token**: Almacenado en `localStorage` con clave `token`
- **Interceptor HTTP**: Inyecta automáticamente el token en las peticiones
- **Guard de Rutas**: Protege las rutas que requieren autenticación
- **Auto-logout**: Redirección al login cuando el token expira (401/403)

## 🚨 Validaciones Implementadas

### Productos
- Nombre requerido
- Precio ≥ 0
- Stock ≥ 0
- Carga de imagen con vista previa (opcional)

### Ventas
- Validación de stock disponible antes de agregar
- Prevención de duplicados en la misma venta
- Cantidad máxima según stock actual
- Total calculado automáticamente

### Reportes
- Rango de fechas válido
- Fecha inicio ≤ Fecha fin
- Paginación con límite de resultados

## 📊 Funcionalidades Especiales

### Exportación a Excel
Los reportes se pueden exportar a Excel con el formato:
- Título del reporte
- Período de consulta
- Tabla con: Fecha, Total, Cantidad de Items
- Estadísticas: Total ventas, Ingresos totales, Promedio

### Vista de Detalles
Cada venta en el reporte tiene un botón "Ver Detalles" que muestra:
- Fecha y hora de la venta
- Lista completa de productos vendidos
- Cantidad, precio unitario y subtotal por item
- Total de la venta

## 🐛 Solución de Problemas

### Error: Zone.js no encontrado
```bash
npm install zone.js
```

### Error de CORS o certificado HTTPS
Asegúrate de que el backend esté configurado con HTTPS y los certificados sean válidos.

### Error de autorización (401)
Verifica que el token JWT sea válido y no haya expirado.

## 👥 Credenciales de Prueba

**Usuario por defecto** (configurado en el backend):
- Username: `admin`
- Password: `admin123`

## 📝 Notas de Desarrollo

- **Arquitectura**: Componentes standalone (Angular 21)
- **Gestión de Estado**: Servicios con RxJS Observables
- **Formularios**: Reactive Forms con validaciones
- **HTTP**: Interceptores para manejo centralizado de tokens
- **Estilos**: SCSS con variables personalizadas de Bootstrap

## 📄 Licencia

Este proyecto es privado y confidencial.

---

**Desarrollado para**: IndiGO  
**Fecha**: Febrero 2026  
**Versión**: 1.0.0
