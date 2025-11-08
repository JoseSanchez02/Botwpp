# Bot de WhatsApp - Clima con JWT

Bot de WhatsApp con autenticación JWT para consultar el clima usando Open-Meteo API.

## Instalación

```bash
npm install
node index.js
```

Escanea el código QR con WhatsApp.

## Comandos

### Públicos
- `!help` - Lista de comandos
- `!register <usuario> <contraseña>` - Registrar usuario
- `!login <contraseña>` - Iniciar sesión (token expira en 24h)
- `!logout` - Cerrar sesión

### Protegidos (requieren login)
- `!weather <ciudad>` - Consultar clima

## Uso

```
!register juan password123
!login password123
!weather Madrid
```

## Configuración

JWT secret en `database.js`:
```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
```

O usar variable de entorno:
```bash
set JWT_SECRET=tu_secreto
node index.js
```

## Troubleshooting

Si no conecta, ejecuta `cleanup.bat` y reinicia.

El error "Execution context was destroyed" es normal durante la inicialización.

