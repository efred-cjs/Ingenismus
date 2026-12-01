
export async function analizarFotograma(blob) {
    if (!(blob instanceof Blob)) {
        throw new Error("El fotograma no es válido.");
    }

    const formData = new FormData();

    formData.append("file", blob, "fotograma.jpg");

    const respuesta = await fetch("/api/vision/predict", {
        method: "POST",
        body: formData
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            resultado.error ||
            resultado.detail ||
            "Error al analizar el fotograma."
        );
    }

    return resultado;
}
