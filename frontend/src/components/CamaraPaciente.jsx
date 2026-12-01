
import { useEffect, useRef, useState } from 'react';
import { analizarFotograma } from '../services/vision';

export default function CamaraPaciente({
    tipo = 'promedio',
    activo = true,
    onEvento
}) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const callbackRef = useRef(onEvento);

    const [camaraActiva, setCamaraActiva] = useState(false);
    const [mostrarCamara, setMostrarCamara] = useState(false);

    useEffect(() => {
        if (!activo) setMostrarCamara(false);
    }, [activo]);
    const [estado, setEstado] = useState('Iniciando cámara...');
    const [personas, setPersonas] = useState(0);
    const [rostro, setRostro] = useState(false);
    const [eventos, setEventos] = useState([]);
    const [ultimoAnalisis, setUltimoAnalisis] = useState(null);

    useEffect(() => {
        callbackRef.current = onEvento;
    }, [onEvento]);

    useEffect(() => {
        let flujo = null;
        let intervalo = null;
        let cancelado = false;
        let procesando = false;
        let ultimoPunto = null;
        let ultimoAvisoCabeza = 0;

        const movimientosActivos = new Set();
        const ultimosAvisos = new Map();

        setCamaraActiva(false);
        setPersonas(0);
        setRostro(false);

        if (!activo) {
            setEstado('Cámara en pausa');
            return;
        }

        function registrarEvento(tipoEvento, detalle) {
            if (cancelado) return;

            const evento = {
                tipo: tipoEvento,
                detalle,
                fecha: new Date().toISOString()
            };

            setEventos(previos =>
                [evento, ...previos].slice(0, 50)
            );

            callbackRef.current?.(evento);
        }

        function clasificarMovimiento(observacion) {
            const texto = observacion.toLowerCase();

            if (texto.includes('ceja')) {
                return 'Movimiento de cejas';
            }

            if (texto.includes('mandíbula')) {
                return 'Movimiento de mandíbula';
            }

            if (
                texto.includes('labio') ||
                texto.includes('boca') ||
                texto.includes('comisura')
            ) {
                return 'Movimiento de boca';
            }

            if (
                texto.includes('ojo') ||
                texto.includes('parpadeo')
            ) {
                return 'Movimiento de ojos';
            }

            return 'Movimiento facial';
        }

        function analizarRostro(analisis) {
            const detectado = Boolean(
                analisis?.face_detected
            );

            setRostro(detectado);

            if (!detectado) {
                movimientosActivos.clear();
                return;
            }

            const observaciones = Array.isArray(
                analisis.observations
            )
                ? analisis.observations
                : [];

            const actuales = new Set(observaciones);
            const ahora = Date.now();

            for (const movimiento of observaciones) {
                const ultimoAviso =
                    ultimosAvisos.get(movimiento) || 0;

                if (
                    !movimientosActivos.has(movimiento) &&
                    ahora - ultimoAviso >= 4000
                ) {
                    registrarEvento(
                        clasificarMovimiento(movimiento),
                        movimiento
                    );

                    ultimosAvisos.set(movimiento, ahora);
                }
            }

            movimientosActivos.clear();

            actuales.forEach(movimiento =>
                movimientosActivos.add(movimiento)
            );
        }

        function analizarCuerpo(resultado, ancho, alto) {
            // Evitar comparar puntos de personas diferentes.
            if (resultado.people_detected !== 1) {
                ultimoPunto = null;
                return;
            }

            const puntos =
                resultado.detections?.[0]?.keypoints;

            const nariz = puntos?.find(
                punto => punto.index === 0
            );

            if (
                !nariz ||
                !Number.isFinite(nariz.x) ||
                !Number.isFinite(nariz.y) ||
                nariz.x <= 0 ||
                nariz.y <= 0
            ) {
                ultimoPunto = null;
                return;
            }

            const puntoActual = {
                x: nariz.x / ancho,
                y: nariz.y / alto
            };

            if (ultimoPunto) {
                const distancia = Math.hypot(
                    puntoActual.x - ultimoPunto.x,
                    puntoActual.y - ultimoPunto.y
                );

                const ahora = Date.now();

                if (
                    distancia > 0.045 &&
                    ahora - ultimoAvisoCabeza >= 5000
                ) {
                    registrarEvento(
                        'Movimiento de cabeza',
                        'Se observó un cambio de posición entre fotogramas.'
                    );

                    ultimoAvisoCabeza = ahora;
                }
            }

            ultimoPunto = puntoActual;
        }

        async function capturarFotograma() {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            if (
                cancelado ||
                procesando ||
                !video ||
                !canvas ||
                video.readyState < 2 ||
                !video.videoWidth
            ) {
                return;
            }

            procesando = true;

            try {
                canvas.width = 640;

                canvas.height = Math.round(
                    640 * video.videoHeight /
                    video.videoWidth
                );

                const contexto = canvas.getContext('2d');

                contexto.drawImage(
                    video,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                const blob = await new Promise(resolve => {
                    canvas.toBlob(
                        resolve,
                        'image/jpeg',
                        0.75
                    );
                });

                if (!blob || cancelado) return;

                const resultado =
                    await analizarFotograma(blob);

                if (cancelado) return;

                setPersonas(
                    resultado.people_detected ?? 0
                );

                setUltimoAnalisis(new Date());

                analizarCuerpo(
                    resultado,
                    canvas.width,
                    canvas.height
                );

                analizarRostro(
                    resultado.facial_analysis
                );

                setEstado('Cámara activa. Analizando...');

            } catch (error) {
                if (!cancelado) {
                    setEstado(
                        `Error de análisis: ${error.message}`
                    );

                    ultimoPunto = null;
                    movimientosActivos.clear();
                    setPersonas(0);
                    setRostro(false);
                }
            } finally {
                procesando = false;
            }
        }

        async function iniciarCamara() {
            try {
                setEstado('Solicitando acceso a la cámara...');

                flujo = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'user',
                        width: { ideal: 640 },
                        height: { ideal: 480 }
                    },
                    audio: false
                });

                if (cancelado || !videoRef.current) {
                    flujo.getTracks().forEach(
                        track => track.stop()
                    );
                    return;
                }

                videoRef.current.srcObject = flujo;

                await videoRef.current.play();

                if (cancelado) return;

                setCamaraActiva(true);
                setEstado('Cámara activa. Analizando...');

                capturarFotograma();

                intervalo = setInterval(
                    capturarFotograma,
                    1500
                );

            } catch (error) {
                flujo?.getTracks().forEach(
                    track => track.stop()
                );

                if (!cancelado) {
                    setCamaraActiva(false);
                    setEstado(
                        `No se pudo iniciar la cámara: ${error.message}`
                    );
                }
            }
        }

        iniciarCamara();

        return () => {
            cancelado = true;

            if (intervalo) {
                clearInterval(intervalo);
            }

            flujo?.getTracks().forEach(
                track => track.stop()
            );
        };

    }, [activo, tipo]);

    return (
        <section className="camara-paciente">

            <div className="camara-encabezado">
                <h3>Cámara del paciente</h3>

                <span
                    className={
                        camaraActiva
                            ? 'camara-indicador activo'
                            : 'camara-indicador'
                    }
                >
                    {camaraActiva ? 'Activa' : 'Inactiva'}
                </span>

            <button
                type="button"
                className="secondary-button"
                disabled={!camaraActiva || !activo}
                aria-expanded={mostrarCamara && activo}
                onClick={() => setMostrarCamara(valor => !valor)}
            >
             {mostrarCamara
                ? 'Ocultar cámara'
                 : 'Mostrar cámara'}
            </button>
            </div>

           
            <div className={
                mostrarCamara && activo
                    ? 'camara-contenedor'
                    : 'camara-contenedor vista-oculta'
            }>
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="camara-video"
                    style={{
                        width: '100%',
                        borderRadius: '12px',
                        background: '#111'
                    }}
                />

                <canvas
                    ref={canvasRef}
                    style={{ display: 'none' }}
                />
            </div>


            <div className="camara-informacion">
                <p>
                    <strong>Estado:</strong> {estado}
                </p>

                <p>
                    <strong>Personas detectadas:</strong>{' '}
                    {personas}
                </p>

                <p>
                    <strong>Rostro detectado:</strong>{' '}
                    {rostro ? 'Sí' : 'No'}
                </p>

                <p>
                    <strong>Último análisis:</strong>{' '}
                    {ultimoAnalisis
                        ? ultimoAnalisis.toLocaleTimeString()
                        : 'Pendiente'}
                </p>
            </div>

            <div className="camara-alertas">
                <h3>Alertas de movimientos</h3>

                {eventos.length === 0 ? (
                    <p>No se han registrado movimientos.</p>
                ) : (
                    <div className="camara-lista-alertas">
                        {eventos.map((evento, index) => (
                            <article
                                className="camara-alerta"
                                key={`${evento.fecha}-${index}`}
                            >
                                <strong>{evento.tipo}</strong>

                                <p>{evento.detalle}</p>

                                <small>
                                    {new Date(
                                        evento.fecha
                                    ).toLocaleTimeString()}
                                </small>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            <small className="camara-aviso">
                Los movimientos observados son indicadores
                experimentales y no constituyen un diagnóstico
                clínico.
            </small>

        </section>
    );
}
