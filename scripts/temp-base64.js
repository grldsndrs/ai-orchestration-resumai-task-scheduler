import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const assetsDir = path.join(process.cwd(), 'public', 'assets');
const baseImage = path.join(assetsDir, 'fibonag.PNG');

async function generateBase64() {
    const sizes = [16, 32, 64, 80];
    const result = {};
    for (const size of sizes) {
        const buffer = await sharp(baseImage)
            .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .png()
            .toBuffer();
        result[size] = buffer.toString('base64');
    }
    fs.writeFileSync('base64-icons.json', JSON.stringify(result, null, 2));
    console.log('Base64 strings generated in base64-icons.json');
}

generateBase64().catch(console.error);
