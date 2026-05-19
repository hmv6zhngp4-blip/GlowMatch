// Color palettes for different undertones and categories
const colorPalettes = {
    warm: [
        { name: 'Golden Honey', color: '#D4A574' },
        { name: 'Caramel', color: '#D2961A' },
        { name: 'Copper', color: '#B87333' },
        { name: 'Bronze', color: '#8B4513' },
        { name: 'Warm Auburn', color: '#8B3E1E' },
        { name: 'Warm Red', color: '#C41E3A' },
        { name: 'Warm Chestnut', color: '#954535' },
        { name: 'Golden Brown', color: '#996515' }
    ],
    cool: [
        { name: 'Ash Blonde', color: '#B8A08A' },
        { name: 'Cool Brown', color: '#4A3728' },
        { name: 'Platinum', color: '#E8E8E8' },
        { name: 'Cool Black', color: '#1C1C1C' },
        { name: 'Jet Black', color: '#0A0E27' },
        { name: 'Cool Brunette', color: '#2C2C2C' },
        { name: 'Cool Auburn', color: '#6B3E2E' },
        { name: 'Mocha', color: '#6F5C52' }
    ],
    neutral: [
        { name: 'Medium Brown', color: '#6B4423' },
        { name: 'Natural Black', color: '#1A1A1A' },
        { name: 'Light Brown', color: '#8B7355' },
        { name: 'Dark Blonde', color: '#9B8860' },
        { name: 'Chestnut', color: '#75422A' },
        { name: 'Mahogany', color: '#B02E26' },
        { name: 'Espresso', color: '#3D2817' },
        { name: 'Neutral Brunette', color: '#5D4E37' }
    ],
    vibrant: [
        { name: 'Burgundy', color: '#800020' },
        { name: 'Wine Red', color: '#722F37' },
        { name: 'Deep Purple', color: '#663399' },
        { name: 'Plum', color: '#843179' },
        { name: 'Ruby', color: '#E0115F' },
        { name: 'Intense Red', color: '#FF0000' },
        { name: 'Magenta', color: '#FF00FF' },
        { name: 'Deep Blue', color: '#00008B' }
    ],
    pastel: [
        { name: 'Pastel Pink', color: '#FFB6D9' },
        { name: 'Pastel Lavender', color: '#E6D5FF' },
        { name: 'Pastel Peach', color: '#FFDAB9' },
        { name: 'Pastel Mint', color: '#B2F2BB' },
        { name: 'Pastel Rose', color: '#FFE4E1' },
        { name: 'Pastel Blue', color: '#B4E7FF' },
        { name: 'Pastel Yellow', color: '#FFFACD' },
        { name: 'Pastel Green', color: '#D5F4E6' }
    ],
    dark: [
        { name: 'Black', color: '#000000' },
        { name: 'Off Black', color: '#0F0F0F' },
        { name: 'Dark Brown', color: '#3E2723' },
        { name: 'Dark Chocolate', color: '#372E1B' },
        { name: 'Deep Espresso', color: '#2A1810' },
        { name: 'Ebony', color: '#14120F' },
        { name: 'Charcoal Brown', color: '#36454F' },
        { name: 'Deep Mahogany', color: '#5C2E1A' }
    ]
};

// Skin tone undertone reference colors
const undertoneReferences = {
    warm: [200, 180, 150], // Reddish-golden
    cool: [200, 150, 180], // Pinkish-bluish
    neutral: [200, 165, 165] // Balanced
};

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const analysisSection = document.getElementById('analysisSection');
const originalCanvas = document.getElementById('originalCanvas');
const previewCanvas = document.getElementById('previewCanvas');
const colorFilterCanvas = document.getElementById('colorFilterCanvas');
const filterSlider = document.getElementById('filterSlider');
const intensityValue = document.getElementById('intensityValue');
const colorPicker = document.getElementById('colorPicker');
const paletteGrid = document.getElementById('paletteGrid');
const suggestionsGrid = document.getElementById('suggestionsGrid');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const filterButtons = document.querySelectorAll('.filter-btn');
const skinToneDisplay = document.getElementById('skinSample');
const skinToneLabel = document.getElementById('skinToneLabel');

let currentImage = null;
let currentSkinTone = null;
let currentUndertone = null;
let currentFilter = 'warm';

// Upload handling
uploadArea.addEventListener('click', () => imageInput.click());
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});
uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});
uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    handleFileUpload(e.dataTransfer.files[0]);
});
imageInput.addEventListener('change', (e) => {
    if (e.target.files[0]) {
        handleFileUpload(e.target.files[0]);
    }
});

function handleFileUpload(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        currentImage = new Image();
        currentImage.onload = () => {
            displayImage();
            analyzeSkinTone();
            generatePreview();
            generatePalette();
            generateSuggestions();
            analysisSection.style.display = 'block';
            window.scrollIntoView({ behavior: 'smooth' });
        };
        currentImage.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function displayImage() {
    const ctx = originalCanvas.getContext('2d');
    const maxWidth = originalCanvas.parentElement.offsetWidth;
    const maxHeight = 500;

    let width = currentImage.width;
    let height = currentImage.height;

    if (width > maxWidth || height > maxHeight) {
        const aspectRatio = width / height;
        if (width > height) {
            width = maxWidth;
            height = width / aspectRatio;
        } else {
            height = maxHeight;
            width = height * aspectRatio;
        }
    }

    originalCanvas.width = width;
    originalCanvas.height = height;
    ctx.drawImage(currentImage, 0, 0, width, height);
}

function analyzeSkinTone() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Create a smaller sample for faster processing
    canvas.width = 100;
    canvas.height = 100;
    ctx.drawImage(currentImage, 0, 0, 100, 100);

    const imageData = ctx.getImageData(0, 0, 100, 100);
    const data = imageData.data;

    let r = 0, g = 0, b = 0;
    let count = 0;

    // Average the colors (skip very bright and very dark pixels)
    for (let i = 0; i < data.length; i += 4) {
        const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (brightness > 50 && brightness < 220) {
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
            count++;
        }
    }

    r = Math.round(r / count);
    g = Math.round(g / count);
    b = Math.round(b / count);

    currentSkinTone = { r, g, b };

    // Determine undertone
    const rDiff = r - g;
    const bDiff = b - g;

    if (rDiff > 10) {
        currentUndertone = 'warm';
    } else if (bDiff > 10) {
        currentUndertone = 'cool';
    } else {
        currentUndertone = 'neutral';
    }

    // Display skin tone
    skinToneDisplay.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
    skinToneLabel.textContent = `${currentUndertone.charAt(0).toUpperCase() + currentUndertone.slice(1)} Undertone`;
}

function generatePreview() {
    const ctx = previewCanvas.getContext('2d');
    const width = originalCanvas.width;
    const height = originalCanvas.height;

    previewCanvas.width = width;
    previewCanvas.height = height;

    ctx.drawImage(originalCanvas, 0, 0);

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const selectedColor = colorPalettes[currentFilter][0];
    const [hr, hg, hb] = hexToRgb(selectedColor.color);

    const intensity = filterSlider.value / 100;

    // Apply hair color filter focusing on hair areas (darker regions)
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

        // Focus on hair regions (typically darker)
        if (luminance < 180) {
            const blend = 0.4 * intensity;
            data[i] = Math.round(r * (1 - blend) + hr * blend);
            data[i + 1] = Math.round(g * (1 - blend) + hg * blend);
            data[i + 2] = Math.round(b * (1 - blend) + hb * blend);
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

function generatePalette() {
    paletteGrid.innerHTML = '';
    const palette = colorPalettes[currentFilter];

    palette.forEach((color) => {
        const card = document.createElement('div');
        card.className = 'color-card';
        card.innerHTML = `
            <div class="color-swatch" style="background-color: ${color.color}"></div>
            <div class="color-info">
                <div class="color-name">${color.name}</div>
                <div class="color-code">${color.color}</div>
            </div>
        `;
        card.addEventListener('click', () => {
            colorPicker.value = color.color;
            applyColorFilter();
        });
        paletteGrid.appendChild(card);
    });
}

function generateSuggestions() {
    suggestionsGrid.innerHTML = '';

    const suggestions = [
        {
            title: 'Best Match',
            description: `Perfect ${currentUndertone} tones for your skin`,
            colors: colorPalettes[currentUndertone].slice(0, 3)
        },
        {
            title: 'Warm Tones',
            description: 'Golden, honey, and warm hues',
            colors: colorPalettes.warm.slice(0, 3)
        },
        {
            title: 'Cool Tones',
            description: 'Ash, platinum, and cool hues',
            colors: colorPalettes.cool.slice(0, 3)
        },
        {
            title: 'Vibrant Colors',
            description: 'Bold and statement-making shades',
            colors: colorPalettes.vibrant.slice(0, 3)
        },
        {
            title: 'Neutral Tones',
            description: 'Versatile and universally flattering',
            colors: colorPalettes.neutral.slice(0, 3)
        },
        {
            title: 'Pastel Shades',
            description: 'Soft and subtle color variations',
            colors: colorPalettes.pastel.slice(0, 3)
        }
    ];

    suggestions.forEach((suggestion) => {
        const card = document.createElement('div');
        card.className = 'suggestion-card';

        let colorsHtml = '<div class="suggestion-colors">';
        suggestion.colors.forEach((color) => {
            colorsHtml += `
                <div class="suggestion-color-dot" 
                     style="background-color: ${color.color}"
                     title="${color.name}"
                     onclick="setColorFromPalette('${color.color}')">
                </div>
            `;
        });
        colorsHtml += '</div>';

        card.innerHTML = `
            <h4>${suggestion.title}</h4>
            <p>${suggestion.description}</p>
            ${colorsHtml}
        `;
        suggestionsGrid.appendChild(card);
    });
}

function setColorFromPalette(colorHex) {
    colorPicker.value = colorHex;
    applyColorFilter();
}

function applyColorFilter() {
    const ctx = colorFilterCanvas.getContext('2d');
    const width = originalCanvas.width;
    const height = originalCanvas.height;

    colorFilterCanvas.width = width;
    colorFilterCanvas.height = height;

    ctx.drawImage(originalCanvas, 0, 0);

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const [hr, hg, hb] = hexToRgb(colorPicker.value);
    const intensity = filterSlider.value / 100;

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

        // Apply to darker regions (hair)
        if (luminance < 180) {
            const blend = 0.4 * intensity;
            data[i] = Math.round(r * (1 - blend) + hr * blend);
            data[i + 1] = Math.round(g * (1 - blend) + hg * blend);
            data[i + 2] = Math.round(b * (1 - blend) + hb * blend);
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16)
    ] : [0, 0, 0];
}

// Event listeners
filterSlider.addEventListener('input', (e) => {
    intensityValue.textContent = e.target.value + '%';
    generatePreview();
    applyColorFilter();
});

colorPicker.addEventListener('input', applyColorFilter);

filterButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        generatePreview();
        generatePalette();
        generateSuggestions();
    });
});

downloadBtn.addEventListener('click', downloadResult);
resetBtn.addEventListener('click', resetApp);

function downloadResult() {
    const link = document.createElement('a');
    link.href = colorFilterCanvas.toDataURL('image/png');
    link.download = `glowmatch-${new Date().getTime()}.png`;
    link.click();
}

function resetApp() {
    imageInput.value = '';
    currentImage = null;
    currentSkinTone = null;
    currentUndertone = null;
    analysisSection.style.display = 'none';
    uploadArea.classList.remove('drag-over');
    filterButtons.forEach((b) => b.classList.remove('active'));
    filterButtons[0].classList.add('active');
    currentFilter = 'warm';
    filterSlider.value = 100;
    intensityValue.textContent = '100%';
    colorPicker.value = '#8B4513';
}

// Initialize
window.addEventListener('load', () => {
    filterButtons[0].classList.add('active');
});
