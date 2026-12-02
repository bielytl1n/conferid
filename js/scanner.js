import { EXEMPLOS_IA_DEMO } from './data.js';

let indiceExemplo = 0;

export function comprimirImagemParaBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      if (file.type === 'application/pdf') {
        resolve({
          mimeType: 'application/pdf',
          base64: reader.result.split(',')[1],
          tamanhoKB: Math.round(file.size / 1024)
        });
        return;
      }

      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const maxLado = 1600;
        let { width, height } = img;
        if (width > maxLado || height > maxLado) {
          const fator = maxLado / Math.max(width, height);
          width = Math.round(width * fator);
          height = Math.round(height * fator);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1];
        resolve({
          mimeType: 'image/jpeg',
          base64,
          tamanhoKB: Math.round((base64.length * 3) / 4 / 1024)
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function obterProximoExemplo() {
  const exemplo = EXEMPLOS_IA_DEMO[indiceExemplo % EXEMPLOS_IA_DEMO.length];
  indiceExemplo++;
  return exemplo;
}

export async function simularExtracaoIA() {
  await new Promise((r) => setTimeout(r, 800));
  return obterProximoExemplo();
}

export async function processarArquivosDemo(fileList) {
  const arquivos = await Promise.all(Array.from(fileList).map(comprimirImagemParaBase64));
  const totalKB = arquivos.reduce((acc, a) => acc + (a.tamanhoKB || 0), 0);
  await new Promise((r) => setTimeout(r, 700));
  return {
    quantidade: arquivos.length,
    totalKB,
    dados: obterProximoExemplo()
  };
}
