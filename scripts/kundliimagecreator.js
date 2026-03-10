const { createCanvas } = require('canvas');

/**
 * Generate Kundli Image EXACTLY like sample
 * @param {Object} kundliData – planets per house
 * @returns {Buffer} PNG image buffer
 */
function generateKundliImage(kundliData) {
    const size = 800;
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Background Color (same as sample)
    ctx.fillStyle = "#FFF5E6";
    ctx.fillRect(0, 0, size, size);

    // Styling
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 3;
    ctx.font = "22px Arial";
    ctx.textAlign = "center";

    const mid = size / 2;
    const padding = 20;

    // Corner points
    const points = {
        top: { x: mid, y: padding },
        right: { x: size - padding, y: mid },
        bottom: { x: mid, y: size - padding },
        left: { x: padding, y: mid }
    };

    // Outer diamond lines
    drawLine(ctx, points.top, points.right);
    drawLine(ctx, points.right, points.bottom);
    drawLine(ctx, points.bottom, points.left);
    drawLine(ctx, points.left, points.top);

    // Inner lines to make 12 houses
    drawLine(ctx, points.top, points.bottom);
    drawLine(ctx, points.left, points.right);

    // Center-division diagonals
    drawLine(ctx, {
        x: padding, y: padding
    }, {
        x: size - padding, y: size - padding
    });

    drawLine(ctx, {
        x: size - padding, y: padding
    }, {
        x: padding, y: size - padding
    });

    // House center text positions (manually mapped to match your sample)
    const houseCenters = [
        {}, // 0 index unused
        { x: mid + 120, y: mid + 40 },  // House 1
        { x: mid + 200, y: mid + 170 }, // House 2
        { x: mid + 120, y: mid + 290 }, // House 3
        { x: mid + 40,  y: mid + 170 }, // House 4
        { x: mid + 200, y: mid - 50 },  // House 5
        { x: mid + 120, y: mid - 160 }, // House 6
        { x: mid,       y: mid },       // House 7
        { x: mid - 120, y: mid - 160 }, // House 8
        { x: mid - 200, y: mid - 50 },  // House 9
        { x: mid - 120, y: mid + 40 },  // House 10
        { x: mid - 200, y: mid + 170 }, // House 11
        { x: mid - 40,  y: mid + 290 }  // House 12
    ];

    // Draw house numbers + planets
    for (let h = 1; h <= 12; h++) {
        const pos = houseCenters[h];

        // House Number
        ctx.fillStyle = "#000";
        ctx.fillText(String(h), pos.x, pos.y);

        // Planets under house
        if (kundliData[h] && kundliData[h].length > 0) {
            ctx.font = "20px Arial";
            ctx.fillText(kundliData[h].join(" "), pos.x, pos.y - 30);
            ctx.font = "22px Arial";
        }
    }

    return canvas.toBuffer("image/png");
}

// Helper Function
function drawLine(ctx, p1, p2) {
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
}

module.exports = generateKundliImage;
