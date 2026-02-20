export const environment = {
  production: false,
  apiUrl: 'https://localhost:44377/api',
  blobStorageUrl: 'https://localhost:44377/api/Products/image', // Proxy para evitar problemas de autenticación
  azureBlobUrl: 'https://indigosalesstorage.blob.core.windows.net/product-images' // URL directa (requiere SAS token)
};
