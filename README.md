
# Ingenismus - YOLO 1.0

## Descripción del proyecto

Ingenismus es una plataforma de recolección, monitoreo y
visualización de movimientos mediante sensores físicos
y técnicas de visión artificial.

El sistema integra dos sensores MPU6050 conectados por
Wi-Fi a un ESP32, una API desarrollada con Flask,
un dashboard React/Vite y Firebase Realtime Database.

La visión artificial utiliza YOLO26n-pose para la
detección corporal y MediaPipe Face Landmarker para
el análisis de movimientos faciales.

El procesamiento de imágenes se realiza en Google Colab,
mediante una API FastAPI expuesta con Cloudflare Tunnel.

## Funcionalidades

- Registro de sujetos y edad.
- Gestión de sesiones de evaluación.
- Recepción de mediciones de dos sensores MPU6050.
- Monitoreo de aceleración y giroscopio.
- Visualización de gráficas.
- Consulta de mediciones históricas.
- Modo ESP32 y modo simulado.
- Inicio, pausa, reanudación y finalización de sesiones.
- Detección de movimientos corporales mediante YOLO.
- Detección de movimientos faciales mediante MediaPipe.
- Alertas de movimientos en tiempo de ejecución.
- Visualización opcional de la cámara.
- Registro automático de la URL de Cloudflare en Firebase.
- Consulta automática de la URL desde Flask.

Las detecciones de visión artificial se muestran durante
la evaluación, pero actualmente no se almacenan de forma
permanente en Firebase.

Ingenismus es un prototipo de investigación y no constituye
una herramienta de diagnóstico clínico.

## Arquitectura del sistema

```mermaid
flowchart TD
    A[ESP32 + MPU6050] --> B[Backend Flask]
    C[Simulador Python] --> B
    B --> D[(Firebase Realtime Database)]
    E[Frontend React/Vite] <-->|API REST| B
    F[Camara web] --> E
    B <-->|Fotogramas y resultados| G[Cloudflare Tunnel]
    G <--> H[FastAPI en Google Colab]
    H --> I[YOLO26n-pose]
    H --> J[MediaPipe Face Landmarker]
    H -->|Registro de URL| D
    D -->|Consulta de URL| B
```

El navegador no se conecta directamente a Firebase.
Todas las operaciones de la plataforma se realizan
mediante el backend Flask.

## Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| Python | Backend y procesamiento |
| Flask | API local |
| React | Interfaz web |
| Vite | Servidor de desarrollo |
| Firebase Realtime Database | Almacenamiento |
| Firebase Authentication | Autenticación de Colab |
| ESP32 | Comunicación inalámbrica |
| MPU6050 | Acelerómetro y giroscopio |
| YOLO26n-pose | Detección corporal |
| MediaPipe | Detección facial |
| FastAPI | API de visión artificial |
| Google Colab | Procesamiento de imágenes |
| Cloudflare Tunnel | Comunicación con Colab |

## 1. Requisitos previos

Instalar en la computadora:

- Git.
- Python.
- Node.js y npm.
- Visual Studio Code (recomendado).
- Navegador con acceso a una cámara web.

También se necesita:

- Cuenta de Google para utilizar Colab.
- Acceso autorizado al proyecto Firebase.
- Credenciales proporcionadas por el responsable del proyecto.
- ESP32 y sensores MPU6050, únicamente para pruebas físicas.

Versiones reportadas en el entorno de desarrollo:

| Herramienta | Versión |
|---|---|
| Python | 3.15.2 |
| Node.js | 24.22.1 |
| npm | 11.19.1 |
| Flask | 3.1.3 |
| Firebase Admin | 7.8.0 |
| Requests | 2.34.2 |
| React | 18.3.1 |
| Vite | 5.4.x |

Las versiones alternativas deben comprobarse antes de
considerarlas compatibles.

No es necesario instalar YOLO ni MediaPipe localmente,
ya que se ejecutan en Google Colab.

## 2. Clonar el repositorio

Abrir PowerShell y ejecutar:

```powershell
git clone -b YOLO1.0 https://github.com/efred-cjs/Ingenismus.git
cd Ingenismus
```

Verificar la rama:

```powershell
git branch --show-current
```

Resultado esperado:

```text
YOLO1.0
```

## 3. Estructura principal del proyecto

```text
Ingenismus/
├── backend/
│   ├── servidor_firebase.py
│   ├── simulador_wifi.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── CamaraPaciente.jsx
│   │   ├── services/
│   │   │   └── vision.js
│   │   ├── App.jsx
│   │   └── ingenismus.css
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── firmware/
├── colab/
│   └── Ingenismus_AI.ipynb
├── .gitignore
└── README.md
```

La credencial serviceAccountKey.json debe configurarse
localmente y no se incluye en GitHub.

## 4. Configurar Firebase

El proyecto utiliza Firebase Realtime Database.

Proyecto de desarrollo compartido:

```text
mediciones-9afdd
```

URL:

```text
https://mediciones-9afdd-default-rtdb.firebaseio.com
```

Solicitar al responsable del proyecto el acceso autorizado
a Firebase y las credenciales necesarias para las pruebas.

Para pruebas individuales se recomienda utilizar un
proyecto Firebase independiente con datos ficticios.

### 4.1. Credencial del backend

Colocar la credencial autorizada de Firebase Admin en:

```text
backend/serviceAccountKey.json
```

También puede configurarse una ubicación diferente:

```powershell
$env:FIREBASE_SERVICE_ACCOUNT_FILE = "C:\ruta\credencial.json"
```

Configurar la URL de Firebase:

```powershell
$env:FIREBASE_DATABASE_URL = "https://mediciones-9afdd-default-rtdb.firebaseio.com"
```

La cuenta de servicio permite operaciones administrativas.
No debe distribuirse públicamente ni utilizarse para
acceder a datos reales sin autorización.

### 4.2. Estructura de Firebase

```text
Firebase Realtime Database
├── mediciones/
├── sesiones/
├── sujetos/
├── estado/
└── configuracion/
    └── vision/
        ├── url
        └── ultima_actualizacion
```

El nodo mediciones almacena las lecturas de los sensores.

El nodo configuracion/vision almacena únicamente la URL
vigente del servicio de visión artificial y su fecha
de actualización.

Las imágenes y videos no se guardan en Firebase mediante
la implementación actual.

### 4.3. Autenticación de Google Colab

El proyecto compartido ya cuenta con un usuario técnico
autorizado mediante Firebase Authentication.

Si se utiliza el proyecto compartido, no es necesario
crear otro usuario ni modificar las reglas existentes.

Para utilizar un proyecto independiente:

1. Crear un proyecto Firebase.
2. Crear una Realtime Database.
3. Habilitar Authentication con correo y contraseña.
4. Crear un usuario técnico exclusivo para Colab.
5. Obtener el UID del usuario.
6. Obtener la Web API Key de Firebase.
7. Configurar las reglas de acceso restringido.
8. Actualizar la URL de Firebase y el UID en el notebook.
9. Configurar la URL y credencial del backend.

La ruta configuracion/vision debe permitir escritura
únicamente al usuario técnico autorizado.

Las reglas deben validar que la URL pertenezca a un
túnel temporal HTTPS de trycloudflare.com.

No habilitar permisos públicos de escritura.

Para la consulta histórica, conservar el índice
fecha_servidor e incorporar sesion_id dentro de los
índices existentes del nodo mediciones, cuando sea
necesario y con autorización del responsable.

No reemplazar las reglas existentes sin revisarlas.

## 5. Instalar el backend

Desde la raíz del proyecto:

```powershell
py -m venv .venv
```

Activar el entorno virtual:

```powershell
.\.venv\Scripts\Activate.ps1
```

Instalar las dependencias:

```powershell
python -m pip install -r backend/requirements.txt
```

Verificar la instalación:

```powershell
python -m pip check
```

Resultado esperado:

```text
No broken requirements found.
```

Si PowerShell impide activar el entorno virtual,
puede utilizarse directamente su ejecutable:

```powershell
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
```

## 6. Configurar Google Colab

Abrir:

https://colab.research.google.com/

Seleccionar Archivo > Subir notebook.

Cargar el archivo:

```text
colab/Ingenismus_AI.ipynb
```

También se puede abrir directamente desde GitHub,
seleccionando el repositorio y la rama YOLO1.0.

### 6.1. Activar GPU

En Google Colab:

1. Seleccionar Entorno de ejecución.
2. Cambiar tipo de entorno de ejecución.
3. Seleccionar una GPU disponible, por ejemplo T4.
4. Guardar los cambios.

La disponibilidad de GPU depende de Google Colab.

### 6.2. Configurar secretos

En el menú lateral de Colab, abrir el apartado
Secretos mediante el icono de llave.

Agregar los siguientes secretos:

| Nombre | Valor |
|---|---|
| VISION_API_KEY | Clave privada del servicio de visión |
| FIREBASE_API_KEY | Web API Key del proyecto Firebase |
| FIREBASE_EMAIL | Correo del usuario técnico autorizado |
| FIREBASE_PASSWORD | Contraseña del usuario técnico |

Activar el acceso al notebook para los cuatro secretos.

Los valores deben obtenerse mediante un canal privado
y autorizado. No se incluyen en el repositorio.

VISION_API_KEY debe coincidir con la clave configurada
en el backend Flask.

### 6.3. Ejecutar el notebook

Ejecutar las celdas en orden, desde el principio.

El notebook realiza las siguientes operaciones:

1. Instalación de dependencias.
2. Carga del modelo YOLO.
3. Configuración de MediaPipe.
4. Configuración de FastAPI.
5. Inicio del servidor Uvicorn.
6. Comprobación de secretos.
7. Autenticación con Firebase.
8. Inicio del túnel de Cloudflare.
9. Registro automático de la URL en Firebase.

Al finalizar debe aparecer:

```text
INGENISMUS AI - SERVICIO DISPONIBLE

FastAPI: ACTIVO
Cloudflare: CONECTADO
Firebase: SINCRONIZADO
```

Mantener activo el entorno de Google Colab mientras
se utiliza la visión artificial.

## 7. Configurar la clave de visión en Windows

En PowerShell, ejecutar:

```powershell
$claveSegura = Read-Host "Introduce VISION_API_KEY" -AsSecureString

$clave = [System.Net.NetworkCredential]::new("", $claveSegura).Password

[System.Environment]::SetEnvironmentVariable("VISION_API_KEY", $clave, "User")

$env:VISION_API_KEY = $clave

Remove-Variable clave, claveSegura
```

Introducir la misma clave configurada en Google Colab.

Esta configuración se realiza una sola vez por usuario
de Windows, salvo que la clave cambie.

La variable persistente no constituye un almacén
cifrado de credenciales.

No es necesario configurar manualmente VISION_API_URL.

Flask obtiene la URL automáticamente desde Firebase.

## 8. Iniciar el backend

Desde la raíz del proyecto:

```powershell
.\.venv\Scripts\python.exe backend/servidor_firebase.py
```

El servidor estará disponible por defecto en:

```text
http://localhost:5000
```

Mantener abierta esta terminal.

## 9. Iniciar el frontend

Abrir una segunda terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Abrir en el navegador:

```text
http://localhost:5173
```

El proxy de Vite redirige las solicitudes /api
al backend Flask en el puerto 5000.

Si se necesita cambiar la dirección del backend,
configurar VITE_API_PROXY_TARGET en frontend/.env.local.

## 10. Registro de sujetos y sesiones

En la sección Prueba:

1. Seleccionar Pacientes promedio o Pacientes con TEA.
2. Registrar un sujeto mediante su edad o seleccionar
   uno existente.
3. Seleccionar la fuente de mediciones correspondiente.
4. Iniciar la sesión desde la vista de prueba.
5. Utilizar los controles de recolección cuando sea
   necesario pausar, reanudar o finalizar.

Cada medición se relaciona con:

- Identificador del sujeto.
- Identificador de la sesión.
- Identificador del sensor.
- Fuente de mediciones.
- Fecha del servidor.

No se puede cambiar el modo de operación mientras
exista una sesión abierta.

Las lecturas sin sesión activa o procedentes de una
fuente incorrecta reciben HTTP 409.

## 11. Pruebas con sensores simulados

No es necesario disponer de hardware físico.

1. Iniciar Flask y React.
2. Seleccionar el modo Simulación en Recolección.
3. Registrar o seleccionar un sujeto.
4. Iniciar una sesión.
5. Abrir una tercera terminal desde la raíz.

Ejecutar:

```powershell
.\.venv\Scripts\python.exe backend/simulador_wifi.py
```

El simulador enviará mediciones al backend.

Las lecturas se guardarán en Firebase y podrán
consultarse mediante las gráficas.

Para detener el simulador:

```text
Ctrl + C
```

Las mediciones simuladas se identifican como tales y
no representan una conexión física con el ESP32.

## 12. Pruebas con sensores físicos

Para utilizar el ESP32 y los sensores MPU6050,
configurar el firmware:

```text
firmware/ESP32_MPU6050_WIFI/ESP32_MPU6050_WIFI.ino
```

Actualizar localmente:

- WIFI_SSID
- WIFI_PASSWORD
- API_URL

La dirección de la API debe corresponder a la IP
local de la computadora que ejecuta Flask.

Para consultar la IP en Windows:

```powershell
ipconfig
```

Ejemplo de dirección:

```text
http://192.168.1.100:5000/mediciones
```

Sustituir la IP de ejemplo por la IP real.

El ESP32 y la computadora deben tener conectividad
entre sí mediante la red local.

Seleccionar el modo ESP32 e iniciar una sesión antes
de enviar las mediciones.

Si es necesario, autorizar el puerto 5000 en el
firewall de Windows únicamente para redes privadas.

No publicar las credenciales Wi-Fi en GitHub.

## 13. Pruebas de visión artificial

1. Ejecutar completamente el notebook de Colab.
2. Verificar la sincronización con Firebase.
3. Iniciar Flask y React.
4. Registrar o seleccionar un sujeto de prueba.
5. Iniciar una sesión.
6. Autorizar el acceso a la cámara en el navegador.
7. Realizar movimientos faciales y corporales.
8. Comprobar las alertas en la interfaz.

La cámara puede permanecer visualmente oculta durante
la evaluación y mostrarse mediante su control.

El análisis incluye detecciones de:

- Movimientos corporales.
- Movimientos de cabeza.
- Cierre de párpados.
- Entrecerramiento de ojos.
- Movimientos de cejas.
- Movimientos de boca y labios.
- Movimientos de mandíbula.

Las detecciones pueden presentar falsos positivos
y no constituyen indicadores diagnósticos por sí solas.

## 14. Actualización automática de Cloudflare

Cuando se reinicia el túnel:

1. Cloudflare genera una URL temporal.
2. Colab verifica el endpoint /health.
3. Colab autentica al usuario técnico de Firebase.
4. Colab registra la URL en configuracion/vision.
5. Flask consulta la URL vigente al procesar imágenes.
6. La plataforma utiliza la nueva dirección.

No es necesario modificar manualmente la URL en Flask
ni reiniciar el frontend por cada cambio de túnel.

Si Colab se desconecta, la visión artificial deja
de estar disponible hasta restablecer el servicio.

La recolección de los sensores es independiente
del procesamiento de visión artificial.

## 15. Historial de mediciones

Al finalizar una sesión, sus mediciones permanecen
almacenadas en Firebase.

El historial permite consultar las lecturas asociadas
a cada sujeto y sesión.

Las consultas históricas se realizan en páginas
de hasta 500 registros.

El nodo mediciones existente se conserva sin duplicar
las lecturas en otros subnodos.

## 16. Endpoints principales

| Método | Endpoint | Función |
|---|---|---|
| GET | / | Estado del backend |
| GET | /panel | Snapshot del sistema |
| PUT | /modo | Cambiar fuente |
| GET | /sujetos | Consultar sujetos |
| POST | /sujetos | Registrar sujeto |
| POST | /sesiones | Iniciar sesión |
| POST | /sesiones/pausar | Pausar sesión |
| POST | /sesiones/reanudar | Reanudar sesión |
| POST | /sesiones/cerrar | Finalizar sesión |
| GET | /mediciones | Consultar mediciones |
| POST | /mediciones | Registrar mediciones |
| GET | /sesiones/<id>/mediciones | Historial |
| GET | /mediciones/sin-sesion | Lecturas antiguas |
| POST | /vision/predict | Analizar fotograma |

Consultar también:

[DOCUMENTACION_TECNICA_INGENISMUS.txt](DOCUMENTACION_TECNICA_INGENISMUS.txt)

## 17. Uso por varios integrantes del equipo

La base de datos compartida mantiene una sesión activa
global y una URL de visión artificial.

Por lo tanto, ejecutar varias instancias independientes
sobre la misma base de datos puede provocar conflictos.

Para pruebas grupales:

- Utilizar una sola instancia de Colab.
- Coordinar el inicio y finalización de sesiones.
- Utilizar la misma clave de visión autorizada.
- Evitar ejecutar varios túneles simultáneamente.

Para pruebas independientes y simultáneas:

- Utilizar proyectos Firebase de desarrollo separados.
- Configurar credenciales independientes.
- Configurar el UID y la URL correspondientes.
- Ejecutar un notebook por entorno de pruebas.

Utilizar sujetos y mediciones ficticias durante el
desarrollo y las pruebas de instalación.

## 18. Solución de problemas

### Flask no inicia

Verificar las dependencias y la existencia de la
credencial autorizada de Firebase.

```powershell
python -m pip check
```

### El frontend no conecta con Flask

Verificar que Flask esté ejecutándose en el puerto 5000.

```powershell
Invoke-RestMethod http://localhost:5000/
```

### La cámara no funciona

- Revisar los permisos del navegador.
- Comprobar que otra aplicación no esté usando la cámara.
- Utilizar localhost o un contexto HTTPS seguro.

### El servicio de visión no está configurado

Verificar que exista la variable de entorno:

```powershell
Test-Path Env:VISION_API_KEY
```

No imprimir el valor de la clave.

### Error de conexión con Colab

- Verificar que Colab continúe activo.
- Comprobar que FastAPI esté funcionando.
- Revisar el estado del túnel de Cloudflare.
- Verificar el nodo configuracion/vision en Firebase.
- Ejecutar nuevamente la celda del túnel si es necesario.

### Error de autenticación con Firebase

- Revisar los secretos de Colab.
- Comprobar el acceso al notebook.
- Verificar que el usuario técnico esté habilitado.
- Comprobar que el UID corresponda al usuario autorizado.

### Los sensores no guardan mediciones

- Verificar la sesión activa.
- Comprobar que la sesión no esté pausada.
- Revisar el modo ESP32 o Simulación.
- Comprobar la conexión Wi-Fi.
- Verificar la dirección IP y el puerto del backend.

## 19. Seguridad y privacidad

No subir al repositorio:

- serviceAccountKey.json.
- Archivos .env con credenciales.
- Contraseñas de Firebase.
- Claves privadas de visión artificial.
- Tokens de Cloudflare.
- Contraseñas Wi-Fi.
- Entornos virtuales.
- node_modules.
- Datos reales de participantes.
- Fotografías o videos de evaluaciones.

Los secretos de Colab no se transfieren automáticamente
al compartir el notebook.

El sistema transmite fotogramas a Google Colab mediante
Cloudflare para realizar el análisis.

Antes de utilizar datos reales, especialmente de menores,
se deben revisar los permisos de Firebase, restringir
la lectura pública de las mediciones, implementar
controles de acceso adecuados y obtener las autorizaciones
correspondientes.

La configuración actual está orientada a desarrollo
y pruebas, no a un despliegue clínico o de producción.

## 20. Estado del proyecto

Rama de desarrollo:

```text
YOLO1.0
```

Funcionalidades integradas:

- Backend Flask.
- Frontend React/Vite.
- Sensores MPU6050.
- ESP32 y simulador.
- Firebase Realtime Database.
- Gestión de sujetos y sesiones.
- Historial de mediciones.
- Visión artificial con YOLO y MediaPipe.
- Alertas durante la evaluación.
- Automatización de Cloudflare mediante Firebase.

## Repositorio

https://github.com/efred-cjs/Ingenismus

Proyecto académico de investigación y desarrollo.
