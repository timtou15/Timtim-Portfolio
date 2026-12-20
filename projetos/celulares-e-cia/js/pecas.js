/* Peças, periféricos e áudio com fotos reais do Wikimedia Commons (créditos em creditos.js).
   Preços ilustrativos. "Seminovo" marca modelos que saíram de linha e são vendidos revisados. */

const photos = (id, n = 1) => Array.from({ length: n }, (_, i) => `pecas/${id}${i ? `-${i + 1}` : ''}`);
const base = (cat, id, name, brand, price, tag, about, specs, extra = {}) =>
  ({ id, name, brand, price, cat, tag, about, specs, images: photos(id, extra.n), ...(extra.used ? { cond: 'Seminovo' } : {}), ...(extra.part ? { part: extra.part, fit: extra.fit } : {}) });

/* ---------- Processadores ---------- */
const CPU_SPECS = (socket, cores, watts, cooler, igpu, mem) => ({
  Soquete: socket, 'Núcleos': cores, Consumo: watts, 'Cooler incluso': cooler ? 'Sim' : 'Não', 'Vídeo integrado': igpu || 'Não', 'Memória': mem
});
const cpu = (id, name, brand, price, tag, about, f, specs, extra = {}) =>
  base('processadores', id, name, brand, price, tag, about, specs, { ...extra, part: 'cpu', fit: f });

export const CPUS = [
  cpu('ryzen-5-3600', 'Processador Ryzen 5 3600', 'AMD', 449, '6 núcleos, AM4', 'Seis núcleos Zen 2 por um preço baixo, com cooler Wraith Stealth na caixa.',
    { socket: 'AM4', watts: 65, boxedCooler: true }, CPU_SPECS('AM4', '6 núcleos, 12 threads', '65 W', true, '', 'DDR4'), { used: true }),
  cpu('ryzen-5-5600g', 'Processador Ryzen 5 5600G', 'AMD', 749, '6 núcleos, vídeo integrado', 'Tem vídeo Radeon embutido: dá para montar o PC sem placa de vídeo e jogar títulos leves.',
    { socket: 'AM4', watts: 65, boxedCooler: true, igpu: true }, CPU_SPECS('AM4', '6 núcleos, 12 threads', '65 W', true, 'Radeon Vega 7', 'DDR4')),
  cpu('ryzen-7-3700x', 'Processador Ryzen 7 3700X', 'AMD', 649, '8 núcleos, AM4', 'Oito núcleos com cooler Wraith Prism, ainda bom para jogos e edição.',
    { socket: 'AM4', watts: 65, boxedCooler: true }, CPU_SPECS('AM4', '8 núcleos, 16 threads', '65 W', true, '', 'DDR4'), { used: true, n: 2 }),
  cpu('ryzen-7-5700x', 'Processador Ryzen 7 5700X', 'AMD', 999, '8 núcleos, AM4', 'Oito núcleos Zen 3 com consumo baixo. Ótimo para atualizar uma placa AM4.',
    { socket: 'AM4', watts: 65 }, CPU_SPECS('AM4', '8 núcleos, 16 threads', '65 W', false, '', 'DDR4'), { n: 2 }),
  cpu('ryzen-7-5800x3d', 'Processador Ryzen 7 5800X3D', 'AMD', 1899, '8 núcleos, 3D V-Cache', 'O cache 3D de 96 MB faz dele o processador AM4 mais rápido em jogos.',
    { socket: 'AM4', watts: 105 }, CPU_SPECS('AM4', '8 núcleos, 16 threads', '105 W', false, '', 'DDR4')),
  cpu('ryzen-9-3900x', 'Processador Ryzen 9 3900X', 'AMD', 1099, '12 núcleos, AM4', 'Doze núcleos para renderizar e compilar, com cooler Wraith Prism.',
    { socket: 'AM4', watts: 105, boxedCooler: true }, CPU_SPECS('AM4', '12 núcleos, 24 threads', '105 W', true, '', 'DDR4'), { used: true, n: 2 }),
  cpu('ryzen-9-5900x', 'Processador Ryzen 9 5900X', 'AMD', 1699, '12 núcleos, AM4', 'Doze núcleos Zen 3 para quem joga e trabalha com vídeo no mesmo PC.',
    { socket: 'AM4', watts: 105 }, CPU_SPECS('AM4', '12 núcleos, 24 threads', '105 W', false, '', 'DDR4')),
  cpu('ryzen-5-7600', 'Processador Ryzen 5 7600', 'AMD', 1199, '6 núcleos, AM5', 'A porta de entrada da plataforma AM5, com DDR5 e cooler na caixa.',
    { socket: 'AM5', watts: 65, boxedCooler: true, igpu: true }, CPU_SPECS('AM5', '6 núcleos, 12 threads', '65 W', true, 'Radeon (2 núcleos)', 'DDR5'), { n: 2 }),
  cpu('ryzen-5-9600x', 'Processador Ryzen 5 9600X', 'AMD', 1599, '6 núcleos, Zen 5', 'Seis núcleos Zen 5, rápidos por núcleo e econômicos.',
    { socket: 'AM5', watts: 65, igpu: true }, CPU_SPECS('AM5', '6 núcleos, 12 threads', '65 W', false, 'Radeon (2 núcleos)', 'DDR5')),
  cpu('ryzen-7-7700x', 'Processador Ryzen 7 7700X', 'AMD', 1799, '8 núcleos, AM5', 'Oito núcleos Zen 4 com frequência alta, para jogos e transmissão.',
    { socket: 'AM5', watts: 105, igpu: true }, CPU_SPECS('AM5', '8 núcleos, 16 threads', '105 W', false, 'Radeon (2 núcleos)', 'DDR5')),
  cpu('ryzen-7-7800x3d', 'Processador Ryzen 7 7800X3D', 'AMD', 2599, '8 núcleos, 3D V-Cache', 'Um dos processadores mais rápidos para jogos, gastando pouca energia.',
    { socket: 'AM5', watts: 120, igpu: true }, CPU_SPECS('AM5', '8 núcleos, 16 threads', '120 W', false, 'Radeon (2 núcleos)', 'DDR5')),
  cpu('ryzen-9-7900x', 'Processador Ryzen 9 7900X', 'AMD', 2399, '12 núcleos, AM5', 'Doze núcleos Zen 4 para edição pesada sem abrir mão dos jogos.',
    { socket: 'AM5', watts: 170, igpu: true }, CPU_SPECS('AM5', '12 núcleos, 24 threads', '170 W', false, 'Radeon (2 núcleos)', 'DDR5')),
  cpu('ryzen-9-9950x', 'Processador Ryzen 9 9950X', 'AMD', 3999, '16 núcleos, Zen 5', 'Dezesseis núcleos Zen 5: o topo da AMD para estações de trabalho.',
    { socket: 'AM5', watts: 170, igpu: true }, CPU_SPECS('AM5', '16 núcleos, 32 threads', '170 W', false, 'Radeon (2 núcleos)', 'DDR5'), { n: 2 }),
  cpu('core-i9-9900k', 'Processador Core i9-9900K', 'Intel', 1199, '8 núcleos, LGA1151', 'Oito núcleos até 5 GHz. Pede placa-mãe da série 300 da Intel.',
    { socket: 'LGA1151', watts: 95, igpu: true }, CPU_SPECS('LGA1151', '8 núcleos, 16 threads', '95 W', false, 'Intel UHD 630', 'DDR4'), { used: true }),
  cpu('core-i5-13600kf', 'Processador Core i5-13600KF', 'Intel', 1449, '14 núcleos, LGA1700', 'Mesma força do 13600K, sem vídeo integrado e mais barato.',
    { socket: 'LGA1700', watts: 181 }, CPU_SPECS('LGA1700', '14 núcleos, 20 threads', '125 W, até 181 W', false, '', 'DDR4 ou DDR5')),
  cpu('core-i5-13600k', 'Processador Core i5-13600K', 'Intel', 1599, '14 núcleos, LGA1700', 'Seis núcleos de desempenho e oito de eficiência: o ponto de equilíbrio da Intel.',
    { socket: 'LGA1700', watts: 181, igpu: true }, CPU_SPECS('LGA1700', '14 núcleos, 20 threads', '125 W, até 181 W', false, 'Intel UHD 770', 'DDR4 ou DDR5')),
  cpu('core-i7-12700kf', 'Processador Core i7-12700KF', 'Intel', 1699, '12 núcleos, LGA1700', 'Doze núcleos de 12ª geração, sem vídeo integrado.',
    { socket: 'LGA1700', watts: 190 }, CPU_SPECS('LGA1700', '12 núcleos, 20 threads', '125 W, até 190 W', false, '', 'DDR4 ou DDR5'), { n: 2 }),
  cpu('core-i7-13700k', 'Processador Core i7-13700K', 'Intel', 2299, '16 núcleos, LGA1700', 'Dezesseis núcleos para jogar em taxa alta e renderizar rápido.',
    { socket: 'LGA1700', watts: 253, igpu: true }, CPU_SPECS('LGA1700', '16 núcleos, 24 threads', '125 W, até 253 W', false, 'Intel UHD 770', 'DDR4 ou DDR5')),
  cpu('core-i9-14900kf', 'Processador Core i9-14900KF', 'Intel', 3099, '24 núcleos, LGA1700', 'Vinte e quatro núcleos até 6 GHz, sem vídeo integrado. Pede refrigeração forte.',
    { socket: 'LGA1700', watts: 253 }, CPU_SPECS('LGA1700', '24 núcleos, 32 threads', '125 W, até 253 W', false, '', 'DDR4 ou DDR5')),
  cpu('core-i9-14900k', 'Processador Core i9-14900K', 'Intel', 3299, '24 núcleos, LGA1700', 'O topo da 14ª geração, com vídeo integrado.',
    { socket: 'LGA1700', watts: 253, igpu: true }, CPU_SPECS('LGA1700', '24 núcleos, 32 threads', '125 W, até 253 W', false, 'Intel UHD 770', 'DDR4 ou DDR5'))
];

/* ---------- Placas de vídeo ---------- */
const gpu = (id, name, brand, price, chip, memory, watts, length, score, about, extra = {}) =>
  base('placas', id, name, brand, price, memory, about,
    { GPU: chip, 'Memória': memory, Consumo: `${watts} W`, Comprimento: `${length} mm`, 'Indicada para': gamingLabel(score), 'Conexão': extra.pcie || 'PCI Express 4.0 x16' },
    { ...extra, part: 'gpu', fit: { watts, length, score } });
const gamingLabel = (s) => (s >= 160 ? 'Jogos em 4K' : s >= 100 ? 'Jogos em 1440p no alto' : s >= 60 ? 'Jogos em 1080p no alto' : 'Jogos em 1080p no médio');

export const GPUS = [
  gpu('rtx-3050-zotac-twin-edge', 'RTX 3050 Zotac Twin Edge OC', 'Zotac', 1399, 'NVIDIA GeForce RTX 3050', '8 GB GDDR6', 130, 224, 62,
    'Compacta, com duas ventoinhas. Cabe em quase qualquer gabinete.', { n: 3 }),
  gpu('rtx-3060-zotac', 'RTX 3060 Zotac 12 GB', 'Zotac', 1899, 'NVIDIA GeForce RTX 3060', '12 GB GDDR6', 170, 224, 82,
    'Doze gigas de memória para texturas no alto e programas de IA.'),
  gpu('rtx-3070-msi-ventus', 'RTX 3070 MSI Ventus 3X OC', 'MSI', 2799, 'NVIDIA GeForce RTX 3070', '8 GB GDDR6', 220, 323, 118,
    'Três ventoinhas e visual sóbrio, para jogar em 1440p.'),
  gpu('rtx-3080-asus-strix-gundam', 'RTX 3080 ASUS ROG Strix Gundam Edition', 'ASUS', 4999, 'NVIDIA GeForce RTX 3080', '10 GB GDDR6X', 320, 319, 150,
    'Edição de colecionador com as cores do Gundam RX-78-2 e iluminação RGB.'),
  gpu('rtx-4070-gigabyte-aero', 'RTX 4070 Gigabyte Aero OC', 'Gigabyte', 4299, 'NVIDIA GeForce RTX 4070', '12 GB GDDR6X', 200, 300, 150,
    'Branca e prateada, com DLSS 3 e consumo baixo para a força que tem.', { n: 3 }),
  gpu('rtx-5070-asus', 'RTX 5070 ASUS 12 GB', 'ASUS', 4499, 'NVIDIA GeForce RTX 5070', '12 GB GDDR7', 250, 304, 165,
    'Geração Blackwell, com DLSS 4 e geração de vários quadros.', { pcie: 'PCI Express 5.0 x16' }),
  gpu('rtx-4090-asus-strix', 'RTX 4090 ASUS ROG Strix', 'ASUS', 14999, 'NVIDIA GeForce RTX 4090', '24 GB GDDR6X', 450, 358, 260,
    'A placa mais forte da geração 40. Precisa de gabinete grande e fonte de 1000 W.', { n: 2 }),
  gpu('gtx-1060-colorful', 'GTX 1060 Colorful 3 GB', 'Colorful', 599, 'NVIDIA GeForce GTX 1060', '3 GB GDDR5', 120, 230, 45,
    'Para jogos competitivos em 1080p gastando pouco.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('gtx-1070-founders', 'GTX 1070 Founders Edition', 'NVIDIA', 999, 'NVIDIA GeForce GTX 1070', '8 GB GDDR5', 150, 267, 68,
    'O modelo de referência da NVIDIA, com ventoinha que joga o ar para fora.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('gtx-1080-asus-strix', 'GTX 1080 ASUS ROG Strix', 'ASUS', 1399, 'NVIDIA GeForce GTX 1080', '8 GB GDDR5X', 180, 298, 80,
    'Três ventoinhas e RGB, ainda firme em 1080p.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('gtx-1080-ti-founders', 'GTX 1080 Ti Founders Edition', 'NVIDIA', 1899, 'NVIDIA GeForce GTX 1080 Ti', '11 GB GDDR5X', 250, 267, 100,
    'A lenda de 2017. Ainda roda bem em 1440p.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('gtx-1660-asus-tuf', 'GTX 1660 ASUS TUF Gaming X3', 'ASUS', 999, 'NVIDIA GeForce GTX 1660', '6 GB GDDR5', 120, 299, 55,
    'Três ventoinhas que deixam a placa fria e silenciosa.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('gtx-1660-ti-gigabyte', 'GTX 1660 Ti Gigabyte', 'Gigabyte', 1199, 'NVIDIA GeForce GTX 1660 Ti', '6 GB GDDR6', 120, 224, 65,
    'Arquitetura Turing sem RTX, ótima para 1080p.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('intel-arc-a770', 'Intel Arc A770 Limited Edition', 'Intel', 2199, 'Intel Arc A770', '16 GB GDDR6', 225, 272, 85,
    'A primeira placa de jogos da Intel, com 16 GB e iluminação RGB na lateral.', { n: 3 }),
  gpu('rx-570-gigabyte', 'Radeon RX 570 Gigabyte Gaming 4G', 'Gigabyte', 499, 'AMD Radeon RX 570', '4 GB GDDR5', 150, 232, 45,
    'Barata e honesta para eSports.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('rx-580-sapphire-nitro', 'Radeon RX 580 Sapphire Nitro+', 'Sapphire', 599, 'AMD Radeon RX 580', '4 GB GDDR5', 185, 260, 50,
    'A Nitro+ com ventoinhas que se tiram sem ferramenta.', { used: true, pcie: 'PCI Express 3.0 x16' }),
  gpu('rx-6600-xt-asus-dual', 'Radeon RX 6600 XT ASUS Dual', 'ASUS', 1599, 'AMD Radeon RX 6600 XT', '8 GB GDDR6', 160, 243, 85,
    'Duas ventoinhas e um dos melhores preços por quadro em 1080p.', { n: 2 }),
  gpu('rx-6800-xt', 'Radeon RX 6800 XT AMD', 'AMD', 3299, 'AMD Radeon RX 6800 XT', '16 GB GDDR6', 300, 267, 150,
    'O modelo de referência da AMD, com 16 GB para 1440p e 4K.', { used: true, n: 2 }),
  gpu('rx-6900-xt', 'Radeon RX 6900 XT AMD', 'AMD', 3999, 'AMD Radeon RX 6900 XT', '16 GB GDDR6', 300, 267, 165,
    'O topo da geração RDNA 2, em versão de referência.', { used: true }),
  gpu('rx-9070-xt-sapphire-pulse', 'Radeon RX 9070 XT Sapphire Pulse', 'Sapphire', 4999, 'AMD Radeon RX 9070 XT', '16 GB GDDR6', 304, 320, 200,
    'RDNA 4 com FSR 4. Força de sobra para 1440p e 4K.', { n: 3, pcie: 'PCI Express 5.0 x16' }),
  gpu('rx-7900-xtx-sapphire', 'Radeon RX 7900 XTX Sapphire', 'Sapphire', 7499, 'AMD Radeon RX 7900 XTX', '24 GB GDDR6', 355, 320, 220,
    'A mais forte da AMD na geração RDNA 3, com 24 GB de memória.')
];

/* ---------- Placas-mãe ---------- */
const mobo = (id, name, brand, price, chipset, socket, ram, form, about, extra = {}) =>
  base('placas-mae', id, name, brand, price, `${socket}, ${ram}`, about,
    { Soquete: socket, Chipset: chipset, 'Memória': ram, Formato: form, ...(extra.specs || {}) },
    { ...extra, part: 'mobo', fit: { socket, ram, form } });

export const MOBOS = [
  mobo('msi-b350-gaming-pro-carbon', 'Placa-mãe MSI B350 Gaming Pro Carbon', 'MSI', 499, 'AMD B350', 'AM4', 'DDR4', 'ATX',
    'Fibra de carbono no visual e RGB. Aceita Ryzen até a série 5000 com BIOS atualizada.', { used: true }),
  mobo('msi-x470-gaming-plus-max', 'Placa-mãe MSI X470 Gaming Plus Max', 'MSI', 699, 'AMD X470', 'AM4', 'DDR4', 'ATX',
    'Já vem pronta para Ryzen 5000, com dois slots M.2.'),
  mobo('asus-rog-strix-b450-f', 'Placa-mãe ASUS ROG Strix B450-F Gaming', 'ASUS', 749, 'AMD B450', 'AM4', 'DDR4', 'ATX',
    'Áudio SupremeFX e dissipadores grandes nos reguladores de energia.'),
  mobo('asus-prime-x570-p', 'Placa-mãe ASUS Prime X570-P', 'ASUS', 1199, 'AMD X570', 'AM4', 'DDR4', 'ATX',
    'PCI Express 4.0 na placa de vídeo e nos SSDs.'),
  mobo('mobo-asus-rog-strix-z390-h', 'Placa-mãe ASUS ROG Strix Z390-H Gaming', 'ASUS', 899, 'Intel Z390', 'LGA1151', 'DDR4', 'ATX',
    'Para Core de 8ª e 9ª geração, com dois slots M.2 e RGB.', { used: true }),
  mobo('asus-rog-strix-z690-a', 'Placa-mãe ASUS ROG Strix Z690-A Gaming WiFi', 'ASUS', 2299, 'Intel Z690', 'LGA1700', 'DDR5', 'ATX',
    'Branca e prateada, com Wi-Fi 6, DDR5 e quatro slots M.2.')
];

/* ---------- Memórias ---------- */
const ram = (id, name, brand, price, type, capacity, speed, about, extra = {}) =>
  base('memorias', id, name, brand, price, capacity, about, { 'Memória': type, Capacidade: capacity, Velocidade: speed, ...(extra.specs || {}) },
    { ...extra, part: 'ram', fit: { ram: type } });

export const RAMS = [
  ram('ddr4-klevv-8', 'Memória Klevv 8 GB DDR4 2400 MHz', 'Klevv', 149, 'DDR4', '8 GB (1x 8 GB)', '2400 MHz', 'Um módulo para completar o par de quem já tem 8 GB.', { used: true }),
  ram('ddr4-corsair-16', 'Memória Corsair Vengeance LPX 16 GB DDR4', 'Corsair', 349, 'DDR4', '16 GB (2x 8 GB)', '3200 MHz', 'Perfil baixo, cabe embaixo de coolers grandes.'),
  ram('gskill-trident-z', 'Memória G.Skill Trident Z 32 GB DDR4', 'G.Skill', 799, 'DDR4', '32 GB (4x 8 GB)', '3200 MHz', 'Quatro módulos com dissipador vermelho e preto.'),
  ram('ddr5-corsair-vengeance-rgb', 'Memória Corsair Vengeance RGB 32 GB DDR5', 'Corsair', 899, 'DDR5', '32 GB (2x 16 GB)', '6000 MHz', 'DDR5 branca com faixa de luz RGB.')
];

/* ---------- Armazenamento ---------- */
const disk = (id, name, brand, price, tag, about, specs, extra = {}) =>
  base('armazenamento', id, name, brand, price, tag, about, specs, { ...extra, ...(extra.internal === false ? {} : { part: 'ssd', fit: {} }) });

export const DISKS = [
  disk('ssd-kingston-a400', 'SSD Kingston A400 120 GB', 'Kingston', 119, '120 GB, SATA', 'Dá vida nova a um PC antigo com HD.', { Capacidade: '120 GB', Formato: '2,5 polegadas', 'Conexão': 'SATA III', Leitura: '500 MB/s' }),
  disk('ssd-samsung-970-evo-plus', 'SSD Samsung 970 EVO Plus 250 GB', 'Samsung', 299, '250 GB, NVMe', 'Rápido e confiável para o sistema.', { Capacidade: '250 GB', Formato: 'M.2 2280', 'Conexão': 'PCI Express 3.0', Leitura: '3.500 MB/s' }),
  disk('ssd-samsung-980-pro', 'SSD Samsung 980 PRO 500 GB', 'Samsung', 449, '500 GB, NVMe', 'PCI Express 4.0, também serve no PlayStation 5 com dissipador.', { Capacidade: '500 GB', Formato: 'M.2 2280', 'Conexão': 'PCI Express 4.0', Leitura: '6.900 MB/s' }),
  disk('ssd-kingston-nv2-2tb', 'SSD Kingston NV2 2 TB', 'Kingston', 799, '2 TB, NVMe', 'Muito espaço por pouco dinheiro.', { Capacidade: '2 TB', Formato: 'M.2 2280', 'Conexão': 'PCI Express 4.0', Leitura: '3.500 MB/s' }),
  disk('ssd-crucial-p3-plus-2tb', 'SSD Crucial P3 Plus 2 TB', 'Crucial', 899, '2 TB, NVMe', 'PCI Express 4.0 com bom preço para uma biblioteca de jogos grande.', { Capacidade: '2 TB', Formato: 'M.2 2280', 'Conexão': 'PCI Express 4.0', Leitura: '5.000 MB/s' }),
  disk('hd-wd-blue-1tb', 'HD WD Blue 1 TB 2,5"', 'Western Digital', 279, '1 TB, 5400 RPM', 'Para notebook ou para guardar arquivos no PC.', { Capacidade: '1 TB', Formato: '2,5 polegadas', 'Conexão': 'SATA III', Rotação: '5400 RPM' }),
  disk('hd-seagate-barracuda-4tb', 'HD Seagate BarraCuda 4 TB 2,5"', 'Seagate', 649, '4 TB, 5400 RPM', 'Quatro teras em formato de notebook, para backup e mídia.', { Capacidade: '4 TB', Formato: '2,5 polegadas', 'Conexão': 'SATA III', Rotação: '5400 RPM' }),
  disk('ssd-sandisk-extreme-portable', 'SSD externo SanDisk Extreme 1 TB', 'SanDisk', 699, '1 TB, USB-C', 'Resistente a quedas e respingos, cabe no bolso.', { Capacidade: '1 TB', Formato: 'Externo', 'Conexão': 'USB-C 3.2', Leitura: '1.050 MB/s' }, { n: 2, internal: false })
];

/* ---------- Fontes ---------- */
const psu = (id, name, brand, price, watts, cert, cables, about, extra = {}) =>
  base('fontes', id, name, brand, price, `${watts} W, ${cert}`, about, { 'Potência': `${watts} W`, 'Certificação': cert, Cabos: cables },
    { ...extra, part: 'psu', fit: { supplies: watts } });

export const PSUS = [
  psu('fonte-corsair-cx430', 'Fonte Corsair CX430', 'Corsair', 229, 430, '80 Plus Bronze', 'Fixos', 'Para PCs de escritório e placas de vídeo de entrada.', { used: true }),
  psu('fonte-bequiet-l8-530', 'Fonte be quiet! Pure Power L8 530 W', 'be quiet!', 349, 530, '80 Plus Bronze', 'Semimodulares', 'Silenciosa e com cabos de placa de vídeo destacáveis.', { used: true }),
  psu('fonte-corsair-hx620', 'Fonte Corsair HX620', 'Corsair', 299, 620, '80 Plus', 'Modulares', 'Uma das primeiras fontes modulares da Corsair, revisada.', { used: true }),
  psu('fonte-kolink-continuum-1200', 'Fonte Kolink Continuum 1200 W', 'Kolink', 1699, 1200, '80 Plus Platinum', 'Modulares', 'Platinum, para placas de vídeo topo e overclock.')
];

/* ---------- Refrigeração ---------- */
const cooler = (id, name, brand, price, tag, about, f, specs, extra = {}) =>
  base('refrigeracao', id, name, brand, price, tag, about, specs, { ...extra, part: 'cooler', fit: f });
const MODERN = ['AM4', 'AM5', 'LGA1700', 'LGA1151'];

export const COOLERS = [
  cooler('amd-wraith-spire', 'Cooler AMD Wraith Spire', 'AMD', 79, 'AM4 e AM5', 'O cooler que vinha com os Ryzen. Simples e suficiente para 65 W.',
    { sockets: ['AM4', 'AM5'], tdp: 95 }, { Tipo: 'Ar', Ventoinhas: '1 de 92 mm', Soquetes: 'AM4 e AM5', 'Dissipa até': '95 W' }, { used: true }),
  cooler('cm-hyper-212-evo', 'Cooler Master Hyper 212 EVO', 'Cooler Master', 199, 'Torre, 120 mm', 'O cooler de torre mais vendido por anos, com quatro heatpipes.',
    { sockets: MODERN, tdp: 150 }, { Tipo: 'Ar', Ventoinhas: '1 de 120 mm', Soquetes: 'AM4, AM5, LGA1700 e LGA1151', 'Dissipa até': '150 W' }),
  cooler('noctua-nh-u12p', 'Cooler Noctua NH-U12P SE2', 'Noctua', 349, 'Torre, 120 mm', 'Silencioso e bem-feito, nas cores marrom e bege da Noctua.',
    { sockets: MODERN, tdp: 160 }, { Tipo: 'Ar', Ventoinhas: '2 de 120 mm', Soquetes: 'AM4, AM5, LGA1700 e LGA1151', 'Dissipa até': '160 W' }, { used: true }),
  cooler('bequiet-dark-rock-top-flow', 'Cooler be quiet! Dark Rock TF 2', 'be quiet!', 549, 'Top-flow, 135 mm', 'Sopra para baixo e refresca também a memória e a placa-mãe.',
    { sockets: MODERN, tdp: 230 }, { Tipo: 'Ar', Ventoinhas: '1 de 135 mm', Soquetes: 'AM4, AM5, LGA1700 e LGA1151', 'Dissipa até': '230 W' }, { n: 2 }),
  cooler('enermax-lepa-240', 'Water cooler Lepa Exllusion 240', 'Enermax', 399, 'Radiador 240 mm', 'Water cooler selado de 240 mm com iluminação.',
    { sockets: ['AM4', 'LGA1151'], tdp: 200, radiator: 240 }, { Tipo: 'Líquido, selado', Ventoinhas: '2 de 120 mm', Soquetes: 'AM4 e LGA1151', 'Dissipa até': '200 W' }, { used: true }),
  cooler('corsair-h100i', 'Water cooler Corsair H100i 240 mm', 'Corsair', 799, 'Radiador 240 mm', 'Bomba com RGB e controle pelo programa iCUE.',
    { sockets: MODERN, tdp: 250, radiator: 240 }, { Tipo: 'Líquido, selado', Ventoinhas: '2 de 120 mm', Soquetes: 'AM4, AM5, LGA1700 e LGA1151', 'Dissipa até': '250 W' }),
  base('refrigeracao', 'fan-corsair-ql120', 'Ventoinha Corsair QL120 RGB', 'Corsair', 199, '120 mm, RGB', 'Trinta e quatro LEDs em quatro zonas de luz, frente e verso.',
    { Tamanho: '120 mm', 'Iluminação': 'RGB, 4 zonas', Rotação: 'Até 1500 RPM' }),
  base('refrigeracao', 'fan-corsair-ll120', 'Ventoinha Corsair LL120 RGB', 'Corsair', 179, '120 mm, RGB', 'Dois anéis de luz por ventoinha, para gabinetes com vidro.',
    { Tamanho: '120 mm', 'Iluminação': 'RGB, 2 anéis', Rotação: 'Até 1500 RPM' })
];

/* ---------- Gabinetes ---------- */
const box = (id, name, brand, price, forms, gpuMax, radiator, about, extra = {}) =>
  base('gabinetes', id, name, brand, price, `${forms[0]}, vidro`, about,
    { Formatos: forms.join(', '), 'Placa de vídeo': `Até ${gpuMax} mm`, 'Radiador': `Até ${radiator} mm`, Lateral: 'Vidro temperado' },
    { ...extra, part: 'case', fit: { forms, gpuMax, radiator } });

export const CASES = [
  box('lian-li-o11-dynamic', 'Gabinete Lian Li O11 Dynamic', 'Lian Li', 999, ['ATX', 'mATX', 'ITX'], 420, 360, 'Vidro na frente e na lateral, para mostrar a montagem inteira.'),
  box('lian-li-o11-dynamic-xl', 'Gabinete Lian Li O11 Dynamic XL', 'Lian Li', 1599, ['E-ATX', 'ATX', 'mATX', 'ITX'], 446, 360, 'Versão maior, com tela de LED na frente e espaço para três radiadores.'),
  box('cm-cosmos-c700p', 'Gabinete Cooler Master Cosmos C700P', 'Cooler Master', 2999, ['E-ATX', 'ATX', 'mATX', 'ITX'], 490, 420, 'Alças de alumínio, vidro curvo e interior que pode ser invertido.')
];

/* ---------- Monitores ---------- */
const monitor = (id, name, brand, price, size, res, hz, panel, about, extra = {}) =>
  base('monitores', id, name, brand, price, `${size}, ${hz}`, about, { Tela: `${size}, ${panel}`, 'Resolução': res, 'Atualização': hz }, extra);

export const MONITORS = [
  monitor('monitor-dell-p2212h', 'Monitor Dell P2212H 21,5"', 'Dell', 349, '21,5 polegadas', '1920 x 1080', '60 Hz', 'TN', 'Base que gira e regula a altura, ótimo para o escritório.', { used: true }),
  monitor('monitor-lg-ips231p', 'Monitor LG Flatron IPS231P 23"', 'LG', 449, '23 polegadas', '1920 x 1080', '60 Hz', 'IPS', 'Cores fiéis de painel IPS, com bordas finas.', { used: true }),
  monitor('monitor-asus-proart-pa246q', 'Monitor ASUS ProArt PA246Q 24"', 'ASUS', 899, '24 polegadas', '1920 x 1200', '60 Hz', 'IPS', 'Calibrado de fábrica para foto e design, com tela 16:10.', { used: true }),
  monitor('monitor-benq-sw2700pt', 'Monitor BenQ SW2700PT 27"', 'BenQ', 1799, '27 polegadas', '2560 x 1440', '60 Hz', 'IPS', 'Cobre 99% do Adobe RGB e vem com capuz contra reflexo.', { used: true })
];

/* ---------- Periféricos ---------- */
const peri = (id, name, brand, price, tag, about, specs, extra) => base('perifericos', id, name, brand, price, tag, about, specs, extra);

export const PERIPHERALS = [
  peri('logitech-g402', 'Mouse Logitech G402 Hyperion Fury', 'Logitech', 179, '4.000 DPI, 8 botões', 'Feito para jogos de tiro, com botão de precisão.', { Sensor: '4.000 DPI', Botões: '8', 'Conexão': 'USB' }),
  peri('logitech-g502', 'Mouse Logitech G502', 'Logitech', 299, '11 botões, pesos', 'Onze botões e pesos removíveis para ajustar o equilíbrio.', { Sensor: '25.600 DPI', Botões: '11', 'Conexão': 'USB' }),
  peri('logitech-g600', 'Mouse Logitech G600 MMO', 'Logitech', 349, '20 botões', 'Doze botões laterais para atalhos de jogos online.', { Sensor: '8.200 DPI', Botões: '20', 'Conexão': 'USB' }),
  peri('razer-deathadder-elite', 'Mouse Razer DeathAdder Elite', 'Razer', 249, 'Ergonômico, 16.000 DPI', 'O formato ergonômico mais famoso da Razer.', { Sensor: '16.000 DPI', Botões: '7', 'Conexão': 'USB' }, { used: true }),
  peri('razer-basilisk-v3', 'Mouse Razer Basilisk V3', 'Razer', 399, '11 botões, RGB', 'Roda que gira livre e iluminação Chroma por baixo.', { Sensor: '26.000 DPI', Botões: '11', 'Conexão': 'USB' }),
  peri('pulsar-x2-v3', 'Mouse Pulsar X2 V3 sem fio', 'Pulsar', 549, '52 g, sem fio', 'Leve e simétrico, para quem joga competitivo.', { Sensor: '32.000 DPI', Peso: '52 g', 'Conexão': 'Sem fio 2,4 GHz e USB-C' }),
  peri('keychron-k8', 'Teclado mecânico Keychron K8', 'Keychron', 599, 'TKL, sem fio', 'Sem teclado numérico, funciona por Bluetooth em três aparelhos.', { Layout: 'TKL, ANSI', 'Conexão': 'Bluetooth e USB-C', 'Iluminação': 'Não' }, { n: 2 }),
  peri('keychron-k4', 'Teclado mecânico Keychron K4', 'Keychron', 649, '96%, sem fio', 'Tem teclado numérico num corpo compacto.', { Layout: '96%, ANSI', 'Conexão': 'Bluetooth e USB-C', 'Iluminação': 'RGB' }),
  peri('ducky-shine-2', 'Teclado mecânico Ducky Shine 2', 'Ducky', 399, 'Cherry MX, LED', 'Clássico dos entusiastas, com switches Cherry MX.', { Layout: 'Completo, ANSI', 'Conexão': 'USB', 'Iluminação': 'LED' }, { used: true }),
  peri('cm-quickfire-rapid', 'Teclado mecânico Cooler Master QuickFire Rapid', 'Cooler Master', 299, 'TKL, Cherry MX', 'Compacto e robusto, sem firulas.', { Layout: 'TKL, ANSI', 'Conexão': 'USB', 'Iluminação': 'Não' }, { used: true }),
  peri('razer-ornata-chroma', 'Teclado Razer Ornata Chroma', 'Razer', 399, 'Mecamembrana, RGB', 'Teclas macias com clique, apoio de pulso e RGB.', { Layout: 'Completo', 'Conexão': 'USB', 'Iluminação': 'RGB' }),
  peri('razer-blackwidow-chroma', 'Teclado mecânico Razer BlackWidow Chroma', 'Razer', 499, 'Razer Green, RGB', 'Switches clicky e cinco teclas de macro.', { Layout: 'Completo', 'Conexão': 'USB', 'Iluminação': 'RGB' }, { used: true }),
  peri('logitech-g710', 'Teclado mecânico Logitech G710+', 'Logitech', 449, 'Cherry MX Brown', 'Anéis que deixam as teclas mais silenciosas e seis teclas G.', { Layout: 'Completo', 'Conexão': 'USB', 'Iluminação': 'Branca' }, { used: true }),
  peri('logitech-g15', 'Teclado Logitech G15 com tela', 'Logitech', 299, 'Tela LCD, 18 teclas G', 'O teclado com telinha que marcou os anos 2000. Item de colecionador.', { Layout: 'Completo', 'Conexão': 'USB', 'Iluminação': 'Azul' }, { used: true }),
  peri('logitech-brio-301', 'Webcam Logitech Brio 301', 'Logitech', 399, '1080p, tampa', 'Full HD com tampa de privacidade e microfone que reduz ruído.', { 'Resolução': '1080p, 30 fps', Foco: 'Fixo', 'Conexão': 'USB-C' }),
  peri('logitech-streamcam', 'Webcam Logitech StreamCam', 'Logitech', 899, '1080p, 60 fps', 'Para transmissão: gira para vídeo vertical e foca no rosto.', { 'Resolução': '1080p, 60 fps', Foco: 'Automático', 'Conexão': 'USB-C' }),
  peri('elgato-cam-link', 'Elgato Cam Link 4K', 'Elgato', 899, 'HDMI para USB', 'Transforma uma câmera de verdade em webcam.', { Entrada: 'HDMI', 'Resolução': 'Até 4K, 30 fps', 'Conexão': 'USB 3.0' }),
  peri('headset-sennheiser-gsp', 'Headset Sennheiser GSP 500', 'Sennheiser', 1299, 'Aberto, P2', 'Conchas abertas com som amplo e microfone que silencia ao levantar.', { 'Conexão': 'P2 e P3', Microfone: 'Levanta para silenciar', 'Compatível com': 'PC, PlayStation e Xbox' }),
  peri('microfone-elgato-wave-3', 'Microfone Elgato Wave:3', 'Elgato', 1299, 'USB-C, condensador', 'Mixer digital embutido e proteção contra picos de volume.', { Tipo: 'Condensador', 'Conexão': 'USB-C', Captação: 'Cardioide' }),
  peri('microfone-shure-sm7', 'Microfone Shure SM7', 'Shure', 1999, 'Dinâmico, XLR', 'O microfone de estúdio que virou padrão de podcast.', { Tipo: 'Dinâmico', 'Conexão': 'XLR', Captação: 'Cardioide' }, { used: true })
];

export const MORE = [
  base('acessorios', 'airpods-max', 'AirPods Max', 'Apple', 4999, 'Cancelamento de ruído', 'Fones sobre a orelha com áudio espacial e conchas de alumínio.',
    { 'Conexão': 'Bluetooth e Lightning', 'Cancelamento de ruído': 'Sim', Estojo: 'Smart Case' })
];

export const PECAS = [...CPUS, ...GPUS, ...MOBOS, ...RAMS, ...DISKS, ...PSUS, ...COOLERS, ...CASES, ...MONITORS, ...PERIPHERALS, ...MORE];

/* ---------- Consoles, retrô, realidade virtual e controles ---------- */
const console_ = (id, name, brand, price, tag, about, specs, extra) => base('consoles', id, name, brand, price, tag, about, specs, extra);
const pad = (id, name, brand, price, tag, about, specs, extra) => base('controles', id, name, brand, price, tag, about, specs, extra);
const vr = (id, name, brand, price, tag, about, specs, extra) => base('acessorios', id, name, brand, price, tag, about, specs, extra);

export const EXTRAS = [
  console_('xbox-one-s', 'Xbox One S', 'Microsoft', 1499, '1 TB, 4K HDR', 'Compacto, com leitor de Blu-ray 4K e vídeo em HDR.',
    { Armazenamento: '1 TB', 'Resolução': 'Até 4K (vídeo), 1080p (jogos)', 'Mídia': 'Física e digital' }, { n: 2, used: true }),
  console_('ps4-original', 'PlayStation 4 com DualShock 4', 'Sony', 1599, '500 GB', 'O primeiro modelo do PS4, revisado e com controle.',
    { Armazenamento: '500 GB', 'Resolução': 'Até 1080p', 'Mídia': 'Física e digital' }, { used: true }),
  console_('ps3-slim', 'PlayStation 3 Slim', 'Sony', 899, '120 GB', 'Para a coleção de Blu-ray e os clássicos do PS3.',
    { Armazenamento: '120 GB', 'Resolução': 'Até 1080p', 'Mídia': 'Física e digital' }, { used: true }),
  console_('ps2-slim', 'PlayStation 2 Slim', 'Sony', 599, 'Retrô', 'O console mais vendido da história, na versão fina.',
    { Armazenamento: 'Cartão de memória', 'Resolução': '480i', 'Mídia': 'CD e DVD' }, { used: true }),
  console_('ps2-fat', 'PlayStation 2 Fat', 'Sony', 649, 'Retrô', 'O modelo original, com espaço para HD interno.',
    { Armazenamento: 'Cartão de memória', 'Resolução': '480i', 'Mídia': 'CD e DVD' }, { used: true }),
  console_('xbox-original', 'Xbox original', 'Microsoft', 899, 'Retrô', 'O primeiro Xbox, com HD interno e o controle S.',
    { Armazenamento: '8 GB', 'Resolução': 'Até 720p', 'Mídia': 'DVD' }, { used: true }),
  console_('gamecube', 'Nintendo GameCube', 'Nintendo', 999, 'Retrô', 'O cubinho roxo com alça, e controle original.',
    { Armazenamento: 'Cartão de memória', 'Resolução': '480p', 'Mídia': 'Mini DVD' }, { used: true }),
  console_('wii', 'Nintendo Wii', 'Nintendo', 549, 'Retrô', 'Jogos de movimento com o Wii Remote, compatível com GameCube.',
    { Armazenamento: '512 MB', 'Resolução': '480p', 'Mídia': 'Disco óptico' }, { used: true }),
  console_('nintendo-64', 'Nintendo 64', 'Nintendo', 1199, 'Retrô', 'Com o controle de três pontas e o analógico que mudou tudo.',
    { Armazenamento: 'Cartucho', 'Resolução': '240p', 'Mídia': 'Cartucho' }, { used: true }),
  console_('snes', 'Super Nintendo', 'Nintendo', 999, 'Retrô', 'O 16 bits da Nintendo, com controle original.',
    { Armazenamento: 'Cartucho', 'Resolução': '240p', 'Mídia': 'Cartucho' }, { used: true }),
  console_('nes', 'Nintendo Entertainment System', 'Nintendo', 1099, 'Retrô', 'O 8 bits que trouxe os videogames de volta nos anos 80.',
    { Armazenamento: 'Cartucho', 'Resolução': '240p', 'Mídia': 'Cartucho' }, { used: true }),
  console_('mega-drive-2', 'Mega Drive 2 com Sega CD', 'Sega', 1499, 'Retrô', 'O Mega Drive modelo 2 encaixado no Sega CD e no 32X.',
    { Armazenamento: 'Cartucho e CD', 'Resolução': '240p', 'Mídia': 'Cartucho e CD' }, { used: true }),
  console_('nintendo-3ds-xl', 'Nintendo 3DS XL', 'Nintendo', 899, 'Portátil, 3D', 'Duas telas, efeito 3D sem óculos e a biblioteca do DS.',
    { Armazenamento: 'Cartão SD', Tela: '4,88 polegadas, 3D', 'Mídia': 'Cartucho e digital' }, { used: true }),
  console_('psp-1000', 'PSP 1000', 'Sony', 549, 'Portátil', 'O portátil da Sony com tela larga e UMD.',
    { Armazenamento: 'Memory Stick', Tela: '4,3 polegadas', 'Mídia': 'UMD e digital' }, { used: true }),
  console_('game-boy', 'Game Boy', 'Nintendo', 699, 'Portátil, retrô', 'O tijolinho cinza de 1989, com tela verde.',
    { Armazenamento: 'Cartucho', Tela: '2,6 polegadas', 'Mídia': 'Cartucho' }, { used: true }),
  console_('playstation-portal', 'PlayStation Portal', 'Sony', 1599, 'Jogo remoto', 'Joga o PS5 pela rede de casa numa tela de 8 polegadas.',
    { Armazenamento: 'Não tem', Tela: '8 polegadas, 1080p', 'Mídia': 'Remota pelo PS5' }),
  pad('switch-pro-controller', 'Controle Nintendo Switch Pro', 'Nintendo', 449, 'Preto', 'Vibração HD, amiibo e bateria de 40 horas.',
    { 'Compatível com': 'Nintendo Switch e PC', 'Conexão': 'Bluetooth e USB-C', 'Alimentação': 'Bateria recarregável', Cor: 'Preto' }, { n: 2 }),
  pad('dualsense-edge', 'Controle DualSense Edge', 'Sony', 1299, 'Branco', 'O DualSense profissional, com botões traseiros e analógicos trocáveis.',
    { 'Compatível com': 'PlayStation 5 e PC', 'Conexão': 'Bluetooth e USB-C', 'Alimentação': 'Bateria recarregável', Cor: 'Branco' }),
  base('perifericos', 'logitech-g29', 'Volante Logitech G29 com pedais', 'Logitech', 1899, 'Force feedback', 'Volante de couro com motor de força e três pedais de metal.',
    { 'Compatível com': 'PlayStation 5, PlayStation 4 e PC', 'Conexão': 'USB', 'Rotação': '900 graus' }, { n: 2 }),
  vr('meta-quest-2', 'Óculos Meta Quest 2', 'Meta', 1999, '128 GB, sem fio', 'Realidade virtual sem fio e sem computador, com dois controles.',
    { Tela: '1832 x 1920 por olho', Armazenamento: '128 GB', 'Conexão': 'Sem fio, ou USB-C com o PC' }, { used: true }),
  vr('playstation-vr2', 'PlayStation VR2', 'Sony', 3499, 'OLED, 4K HDR', 'Telas OLED, rastreio dos olhos e controles Sense.',
    { Tela: '2000 x 2040 OLED por olho', Armazenamento: 'Não tem', 'Conexão': 'USB-C no PS5 ou no PC' }, { n: 2 })
];
