¡Excelente! El repositorio ya está en GitHub y se ve limpio. Veo que tienes las carpetas `asterisk`, `backend`, `frontend` y los archivos de configuración (`compose.yaml`, `.env.example`, `.gitignore`). Todo en orden.

Ahora, para cerrar el proyecto con broche de oro, aquí tienes el **README.md definitivo**. Este documento no solo explica qué hiciste, sino que **anticipa las preguntas del profesor** y demuestra que entiendes la arquitectura distribuida (no solo copiaste código).

Copia y pega esto en tu archivo `README.md` local, haz commit y push desde GitHub Desktop:

```markdown
# Examen AD — API de Países + PBX VoIP en Docker

**Autor:** Marcelo Navarro  
**Materia:** Aplicaciones Distribuidas  
**Institución:** Tecnológico Universitario Rumiñahui  
**Fecha:** 14/12/2026  

Sistema distribuido que integra una API REST de gestión de países (Node.js + MySQL) y un PBX VoIP (Asterisk), orquestados mediante Docker Compose en una red interna aislada. El frontend corre nativamente en el host (fuera de contenedores) para cumplir con los requisitos de despliegue híbrido.

---

## 1. Arquitectura del Sistema

```mermaid
graph TB
    subgraph Host["Host Windows (192.168.1.3)"]
        FE[Frontend HTML/JS<br/>Live Server :5500]
        MS[MicroSIP<br/>Extensión 1001]
    end
    
    subgraph Docker["Docker Compose - red_interna"]
        BE[Backend Node/Express<br/>:3000]
        DB[(MySQL 8.0.32<br/>:3306)]
        AS[Asterisk 20 PJSIP<br/>:5060/UDP]
    end
    
    LP[Linphone Mobile<br/>Extensión 2001]

    FE -->|HTTP/CORS| BE
    BE -->|Knex/Objection| DB
    MS -->|SIP/RTP UDP| AS
    LP -->|SIP/RTP UDP| AS
    AS -.->|Red Interna| DB
```

### Componentes Clave
- **Red Interna (`red_interna`):** Red bridge privada de Docker. Aísla la base de datos y Asterisk del acceso directo externo, exponiendo solo los puertos necesarios vía port-mapping.
- **Persistencia (`db_data`):** Volumen nombrado que garantiza la supervivencia de los datos de MySQL entre reinicios de contenedores.
- **Frontend Híbrido:** Corre en el host usando Live Server, comunicándose con el backend contenerizado mediante CORS configurado explícitamente.

---

## 2. Stack Tecnológico

| Capa | Tecnología | Función |
| :--- | :--- | :--- |
| Frontend | HTML5 + CSS3 + JS Vanilla | Interfaz CRUD reactiva sin frameworks |
| Backend | Node.js 18 + Express | API RESTful con validación Joi |
| ORM | Knex + Objection.js | Mapeo objeto-relacional y migraciones |
| Base de Datos | MySQL 8.0.32 | Persistencia relacional con healthcheck |
| VoIP | Asterisk 20 (PJSIP) | Centralita IP con dialplan personalizado |
| Orquestación | Docker Compose | Gestión de ciclos de vida y redes |

---

## 3. Estructura del Proyecto

```text
examen-ad/
├── compose.yaml          # Orquestación de servicios
├── .env.example          # Plantilla segura de variables (NO versionar .env real)
├── .gitignore            # Exclusión de credenciales y dependencias
├── README.md             # Documentación técnica
├── frontend/             # UI fuera de Docker (Req. 15)
│   ├── index.html
│   ├── style.css         # Diseño corporativo sobrio
│   └── app.js            # Lógica CRUD y manejo de errores 503
├── backend/
│   ├── Dockerfile
│   ├── index.js          # Entry point con migraciones automáticas
│   ├── knexfile.js
│   ├── migrations/       # Esquema de base de datos
│   └── seeds/            # Datos iniciales (10 países)
└── asterisk/
    ├── Dockerfile        # Imagen personalizada con entrypoint robusto
    ├── entrypoint.sh     # Solución al problema de VOLUME en imagen base
    ├── pjsip.conf        # Configuración PJSIP (endpoints 1001/2001)
    ├── extensions.conf   # Dialplan interno
    └── rtp.conf          # Rango de puertos RTP
```

---

## 4. Mapeo de Requisitos → Evidencia Técnica

| Req. | Descripción | Evidencia en Código |
| :--- | :--- | :--- |
| 10 | Migraciones y seeds al inicio | `backend/index.js`: Ejecuta `knex.migrate.latest()` y `seed.run()` antes de `listen()` |
| 14 | Fallo parcial (Graceful Degradation) | Middleware `checkDb` devuelve HTTP 503 si MySQL no responde |
| 15 | Frontend fuera de Docker | Carpeta `frontend/` servida por Live Server en host |
| 16 | Tabla dinámica de países | `app.js`: Renderizado asíncrono con fetch API |
| 17 | Operaciones CRUD completas | Formulario reutilizable para POST/PUT y botones DELETE |
| 18 | Validación con Joi | Respuestas 400 con mensajes descriptivos de `error.details` |
| 19 | Feedback visual de errores | Alertas rojas/verdes en UI según estado HTTP |
| Extra | VoIP funcional bidireccional | Asterisk en contenedor, audio RTP funcionando entre PC y móvil |

---

## 5. Guía de Despliegue

### Prerrequisitos
- Docker Desktop (Engine Linux) activo
- Node.js 18+ (solo para desarrollo frontend)
- VS Code con extensión Live Server
- MicroSIP (PC) y Linphone (Móvil) en misma red LAN

### Levantar Servicios
```powershell
# Construir e iniciar todos los servicios
docker compose up --build

# Verificar salud de componentes
Invoke-RestMethod http://localhost:3000/api/salud
```

### Configurar Softphones
- **MicroSIP (1001):** Servidor `192.168.1.3`, Auth User `1001`, Pass `pass1001`, UDP
- **Linphone (2001):** Registrar URI `sip:192.168.1.3`, Auth ID `2001`, Pass `pass2001`, UDP

### Prueba de Resiliencia (Req. 14)
```powershell
# Simular caída de BD
docker compose stop db
# Recargar frontend → Debe aparecer alerta roja 503

# Recuperar servicio
docker compose start db
# Recargar → Tabla vuelve sin reiniciar backend
```

---

## 6. Decisiones Técnicas y Desafíos Resueltos

### Seguridad y Configuración
- **Variables de Entorno:** Uso de `.env.example` para evitar exposición de credenciales. El archivo `.env` real está excluido vía `.gitignore`.
- **MySQL Native Password:** Forzado en `compose.yaml` por incompatibilidad del driver `mysql2` de Node.js 18 con `caching_sha2_password` en entornos Docker.
- **CORS Restrictivo:** Limitado a `http://127.0.0.1:5500` y `http://localhost:5500` para prevenir accesos no autorizados al API.

### Docker y Asterisk
- **Problema del VOLUME Anónimo:** La imagen base `andrius/asterisk:20` declara `VOLUME /etc/asterisk`, lo que oculta cualquier configuración copiada en el Dockerfile o montada como bind volume.
- **Solución Robusta:** Implementación de `entrypoint.sh` que copia archivos desde `/opt/conf` (fuera del volumen) a `/etc/asterisk` en tiempo de arranque. Esto elimina la necesidad de comandos manuales `docker cp` y garantiza consistencia tras reinicios.
- **NAT Traversal:** Configuración de `rtp_symmetric`, `force_rport` y `rewrite_contact` en PJSIP para permitir audio bidireccional entre dispositivos fuera de la red Docker y el contenedor.

### Frontend
- **Diseño:** Estilo tipo dashboard usando paleta azul/gris (#3498db, #2c3e50).
- **Responsive:** Grid layout adaptable que colapsa a una columna en móviles.

---

## 7. Autor
Marcelo Navarro - Tecnológico Universitario Rumiñahui
```
