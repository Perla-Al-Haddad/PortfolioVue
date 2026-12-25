import { ref, computed, nextTick } from "vue";
import { MAP_RES } from "../simulation/constants.js";

export function useMapPainter(textureMaps, applyMapToSimulation) {
    const showPainter = ref(false);
    const activeMapType = ref("");
    const paintCanvasRef = ref(null);

    const brushSize = ref(20);
    const grayscaleValue = ref(128);
    const brushColor = ref("#606060");
    const isDrawing = ref(false);
    let ctx = null;

    const activeMapTitle = computed(() => {
        const titles = { uplift: "Tectonic Uplift", rainfall: "Rainfall" };
        return titles[activeMapType.value] || "";
    });

    const openPainter = async (type) => {
        activeMapType.value = type;
        showPainter.value = true;

        await nextTick();
        if (paintCanvasRef.value) {
            ctx = paintCanvasRef.value.getContext("2d");
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            if (textureMaps[type]) {
                const img = new Image();
                img.onload = () => {
                    if (!ctx) return;
                    ctx.clearRect(0, 0, MAP_RES, MAP_RES);
                    ctx.drawImage(img, 0, 0, MAP_RES, MAP_RES);
                };
                img.src = textureMaps[type];
            } else {
                ctx.fillStyle = "#000000";
                ctx.fillRect(0, 0, MAP_RES, MAP_RES);
            }
        }
    };

    const closePainter = () => {
        showPainter.value = false;
        ctx = null;
    };

    const getBrushStyle = () => {
        return `rgb(${grayscaleValue.value}, ${grayscaleValue.value}, ${grayscaleValue.value})`;
    };

    const startPainting = (e) => {
        isDrawing.value = true;
        paint(e);
    };

    const stopPainting = () => {
        isDrawing.value = false;
        if (ctx) ctx.beginPath();
    };

    const paint = (e) => {
        if (!isDrawing.value || !ctx) return;

        const rect = paintCanvasRef.value.getBoundingClientRect();
        const x = ((e.clientX - rect.left) * MAP_RES) / rect.width;
        const y = ((e.clientY - rect.top) * MAP_RES) / rect.height;

        ctx.lineWidth = brushSize.value;
        ctx.strokeStyle = getBrushStyle();

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const clearCanvas = () => {
        if (ctx) {
            ctx.fillStyle = "#000000";
            ctx.fillRect(0, 0, MAP_RES, MAP_RES);
        }
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file || !ctx) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                if (!ctx) return;
                ctx.clearRect(0, 0, MAP_RES, MAP_RES);
                ctx.drawImage(img, 0, 0, MAP_RES, MAP_RES);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
        e.target.value = "";
    };

    const saveTextureMap = () => {
        if (ctx) {
            const type = activeMapType.value;
            textureMaps[type] = paintCanvasRef.value.toDataURL();
            const imageData = ctx.getImageData(0, 0, MAP_RES, MAP_RES).data;
            applyMapToSimulation(type, imageData);
        }
        closePainter();
    };

    return {
        showPainter,
        activeMapType,
        paintCanvasRef,
        brushSize,
        grayscaleValue,
        brushColor,
        activeMapTitle,
        openPainter,
        closePainter,
        startPainting,
        stopPainting,
        paint,
        clearCanvas,
        handleImageUpload,
        saveTextureMap,
    };
}