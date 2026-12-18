/* Catálogo da loja. Preços ilustrativos. */
export const CATEGORIES = {
  placas: 'Placas de vídeo',
  componentes: 'Componentes',
  consoles: 'Consoles',
  controles: 'Controles',
  perifericos: 'Periféricos',
  celulares: 'Celulares',
  acessorios: 'Acessórios'
};

export const PRODUCTS = (() => {
  // Imagem principal seguida da galeria com fundo branco, quando existe
  const gallery = (main, base) => [main, ...['', 1, 2, 3].map((n) => `${base}-white-background${n}`)];
  const rtx = (id, name, brand, price, main, base, about, cooling) => ({
    id, name, brand, price, cat: 'placas', part: 'gpu', fit: { watts: 350, loop: cooling.startsWith('Líquido') }, tag: '24 GB GDDR6X', images: gallery(main, base), about,
    specs: { GPU: 'NVIDIA GeForce RTX 3090', 'Memória': '24 GB GDDR6X', 'Barramento': '384 bits', 'Núcleos CUDA': '10.496', 'Resfriamento': cooling, 'Conexão': 'PCI Express 4.0 x16' }
  });
  const item = (cat, id, name, brand, price, tag, images, about, specs) =>
    ({ id, name, brand, price, cat, tag, images: [].concat(images), about, specs });

  /* Produtos iguais em cores diferentes ficam ligados pela página de produto */
  const COLORS = {
    Branco: '#f2f2f2', 'Pulse Red': '#e01f26', 'Shock Blue': '#2a62c9', 'Electric Volt': '#cfe600', 'Cinza e azul': '#70757a', 'Midnight Black': '#1d1d20',
    'Cosmic Red': '#c2183e', 'Nova Pink': '#ef3f8f', 'Galactic Purple': '#5b34b5', Verde: '#4f6f57', Prateado: '#e3e4e0', Azul: '#4b7fae',
    Grafite: '#55534f', Dourado: '#ecd4b4', 'Azul-pacífico': '#33505f', Vermelho: '#c8202f', Rosa: '#f6d0cb'
  };
  const variant = (group, color, p) => ({ ...p, group, color, swatch: COLORS[color] });

  const xboxPad = (id, color, price, img) => variant('xbox', color, item('controles', id, `Controle Xbox ${color}`, 'Microsoft', price, color, img,
    'Controle sem fio com gatilhos texturizados, botão de compartilhar e entrada para fone.',
    { 'Compatível com': 'Xbox Series X|S, Xbox One e PC', 'Conexão': 'Xbox Wireless, Bluetooth e USB-C', 'Alimentação': '2 pilhas AA', Cor: color }));
  const dualsense = (id, color, price, img) => variant('dualsense', color, item('controles', id, `DualSense ${color}`, 'Sony', price, color, img,
    'Controle do PlayStation 5 com resposta tátil, gatilhos adaptáveis e microfone embutido.',
    { 'Compatível com': 'PlayStation 5 e PC', 'Conexão': 'Bluetooth e USB-C', 'Alimentação': 'Bateria recarregável', Cor: color }));
  const iphone = (id, model, color, storage, price, img, screen, chip) => variant(`iphone-${model}`, color, item('celulares', id, `iPhone ${model} ${color}`, 'Apple', price, storage, img,
    `iPhone ${model} na cor ${color.toLowerCase()}, com ${storage} de armazenamento, 5G e resistência à água IP68.`,
    { Tela: screen, Chip: chip, Armazenamento: storage, Rede: '5G', Cor: color }));
  const art = (name) => `ilustracoes/${name}.svg`;
  const piece = (part, fit, p) => ({ ...p, part, fit });

  return [
    rtx('rtx-3090-msi-gaming-x-trio', 'RTX 3090 MSI Gaming X Trio', 'MSI', 13900, '3090-msi-x-trio', '3090-msi-x-trio',
      'Três ventoinhas, dissipador grande e iluminação RGB, com foco em rodar forte sem fazer barulho.', 'Ar, 3 ventoinhas'),
    rtx('rtx-3090-asus-tuf', 'RTX 3090 ASUS TUF Gaming', 'ASUS', 14420, '3090-asus-tuf', '3090-asus-tuf',
      'Construção em metal e visual discreto para quem quer desempenho sem enfeite.', 'Ar, 3 ventoinhas'),
    rtx('rtx-3090-evga-ftw3', 'RTX 3090 EVGA FTW3 Ultra', 'EVGA', 15980, '3090-evga-ultra', '3090-evga',
      'Placa de três ventoinhas com iluminação ARGB, pensada para quem gosta de overclock.', 'Ar, 3 ventoinhas'),
    rtx('rtx-3090-gigabyte-vision', 'RTX 3090 Gigabyte Vision OC', 'Gigabyte', 15720, '3090-gigabyte-vision', '3090-gigabyte-vision',
      'Carcaça branca e prateada, feita para estações de criação e gabinetes claros.', 'Ar, 3 ventoinhas'),
    rtx('rtx-3090-zotac-trinity', 'RTX 3090 Zotac Trinity', 'Zotac', 16900, '3090-zotac-trinity', '3090-zotac-trinity',
      'Três ventoinhas e placa traseira de metal em um corpo escuro e limpo.', 'Ar, 3 ventoinhas'),
    rtx('rtx-3090-asus-rog-strix', 'RTX 3090 ASUS ROG Strix', 'ASUS', 18500, '3090-asus-rog-strix', '3090-asus-rog-strix',
      'A linha topo da ASUS, com iluminação ARGB e dissipador largo.', 'Ar, 3 ventoinhas'),
    rtx('rtx-3090-aorus-xtreme', 'RTX 3090 Gigabyte Aorus Xtreme', 'Gigabyte', 20200, '3090-gigabyte-aorus', '3090-gigabyte-aorus',
      'Placa robusta com tela LCD lateral e iluminação em anéis nas ventoinhas.', 'Ar, 3 ventoinhas'),
    rtx('rtx-3090-asus-ekwb', 'RTX 3090 ASUS EKWB', 'ASUS', 35350, '3090-asus-ekwb', '3090-asus-ekwb',
      'Vem com bloco de água da EK. Precisa de um circuito de refrigeração líquida no gabinete.', 'Líquido, bloco EK'),

    item('consoles', 'xbox-series-x', 'Xbox Series X', 'Microsoft', 4900, '1 TB', gallery('xbox-series-x', 'xbox-series-x'),
      'Jogos em 4K com até 120 quadros por segundo e retrocompatibilidade com gerações anteriores.',
      { Armazenamento: '1 TB SSD', 'Resolução': 'Até 4K, 120 fps', 'Mídia': 'Física e digital' }),
    item('consoles', 'xbox-series-s', 'Xbox Series S', 'Microsoft', 2500, '512 GB, digital', 'xbox-series-s-digital',
      'O console compacto da nova geração, só com jogos digitais.',
      { Armazenamento: '512 GB SSD', 'Resolução': 'Até 1440p, 120 fps', 'Mídia': 'Digital' }),
    item('consoles', 'xbox-one-x', 'Xbox One X', 'Microsoft', 2650, '1 TB', 'xbox-one-x',
      'O mais potente da geração Xbox One, com jogos em 4K.', { Armazenamento: '1 TB', 'Resolução': 'Até 4K', 'Mídia': 'Física e digital' }),
    item('consoles', 'xbox-360', 'Xbox 360', 'Microsoft', 790, '250 GB', 'xbox-360',
      'Um clássico para matar a saudade, com controle sem fio.', { Armazenamento: '250 GB', 'Resolução': 'Até 1080p', 'Mídia': 'Física e digital' }),
    item('consoles', 'ps5', 'PlayStation 5', 'Sony', 4900, 'Mídia física', gallery('ps5-fisica', 'ps5-fisica'),
      'Carregamento quase instantâneo com SSD, áudio 3D e controle DualSense.',
      { Armazenamento: '825 GB SSD', 'Resolução': 'Até 4K, 120 fps', 'Mídia': 'Física e digital' }),
    item('consoles', 'ps5-digital', 'PlayStation 5 Digital', 'Sony', 4400, 'Mídia digital', 'ps5-digital',
      'O mesmo desempenho do PS5, sem leitor de disco.', { Armazenamento: '825 GB SSD', 'Resolução': 'Até 4K, 120 fps', 'Mídia': 'Digital' }),
    item('consoles', 'ps4-pro-death-stranding', 'PlayStation 4 Pro com Death Stranding', 'Sony', 2750, '1 TB', 'ps4-slim-death',
      'PS4 Pro em pacote com o jogo Death Stranding.', { Armazenamento: '1 TB', 'Resolução': 'Até 4K', 'Mídia': 'Física e digital' }),
    item('consoles', 'ps4-slim', 'PlayStation 4 Slim', 'Sony', 2200, '1 TB', 'ps4-slim-1tb',
      'Versão compacta do PS4, com um dos maiores catálogos de jogos.', { Armazenamento: '1 TB', 'Resolução': 'Até 1080p', 'Mídia': 'Física e digital' }),
    item('consoles', 'ps4-slim-gta', 'PlayStation 4 Slim com GTA V', 'Sony', 2350, '1 TB', 'ps4-slim-gta5',
      'PS4 Slim em pacote com GTA V.', { Armazenamento: '1 TB', 'Resolução': 'Até 1080p', 'Mídia': 'Física e digital' }),
    item('consoles', 'switch-preto', 'Nintendo Switch cinza', 'Nintendo', 2000, '32 GB', 'nintendo-switch-preto',
      'Jogue na TV ou leve com você. Os controles Joy-Con se soltam do aparelho.', { Armazenamento: '32 GB, com microSD', Tela: '6,2 polegadas', 'Mídia': 'Cartucho e digital' }),
    item('consoles', 'switch-neon', 'Nintendo Switch vermelho e azul neon', 'Nintendo', 2100, '32 GB', 'nintendo-switch-vermelho-neon',
      'O Switch nas cores mais conhecidas, com Joy-Con vermelho e azul.', { Armazenamento: '32 GB, com microSD', Tela: '6,2 polegadas', 'Mídia': 'Cartucho e digital' }),
    item('consoles', 'switch-lite', 'Nintendo Switch Lite turquesa', 'Nintendo', 1500, '32 GB', 'nintendo-switch-lite',
      'Menor e mais leve, só para o modo portátil.', { Armazenamento: '32 GB, com microSD', Tela: '5,5 polegadas', 'Mídia': 'Cartucho e digital' }),

    xboxPad('controle-xbox-branco', 'Branco', 330, 'controle-xbox-branco'),
    xboxPad('controle-xbox-pulse-red', 'Pulse Red', 450, 'controle-xbox-pulse-red'),
    xboxPad('controle-xbox-shock-blue', 'Shock Blue', 450, 'controle-xbox-shock-blue'),
    xboxPad('controle-xbox-electric-volt', 'Electric Volt', 450, 'controle-xbox-eletric-volt'),
    xboxPad('controle-xbox-cinza-azul', 'Cinza e azul', 450, 'controle-xbox-cinzento-azul'),
    dualsense('dualsense-branco', 'Branco', 300, 'dualsense'),
    dualsense('dualsense-midnight', 'Midnight Black', 350, 'dualsense-midnight'),
    dualsense('dualsense-cosmic-red', 'Cosmic Red', 350, 'dualsense-cosmic-red'),
    dualsense('dualsense-nova-pink', 'Nova Pink', 350, 'dualsense-nova-pink'),
    dualsense('dualsense-galactic-purple', 'Galactic Purple', 350, 'dualsense-galactic-purple'),
    item('controles', 'dualshock-4', 'DualShock 4 preto', 'Sony', 200, 'Preto', 'dualshock',
      'Controle do PlayStation 4 com touchpad e barra de luz.', { 'Compatível com': 'PlayStation 4 e PC', 'Conexão': 'Bluetooth e micro-USB', 'Alimentação': 'Bateria recarregável', Cor: 'Preto' }),

    iphone('iphone-13-pro-max-verde', '13 Pro Max', 'Verde', '256 GB', 6999, 'iphone-13-pro-max-verde', '6,7 polegadas, 120 Hz', 'A15 Bionic'),
    iphone('iphone-13-pro-max-prateado', '13 Pro Max', 'Prateado', '256 GB', 6999, 'iphone-13-pro-max-prateado', '6,7 polegadas, 120 Hz', 'A15 Bionic'),
    iphone('iphone-13-pro-max-azul', '13 Pro Max', 'Azul', '256 GB', 6999, 'iphone-13-pro-max-azul', '6,7 polegadas, 120 Hz', 'A15 Bionic'),
    iphone('iphone-13-rosa', '13', 'Rosa', '128 GB', 4299, 'iphone-13-rosa', '6,1 polegadas', 'A15 Bionic'),
    iphone('iphone-12-pro-max-grafite', '12 Pro Max', 'Grafite', '256 GB', 5499, 'iphone-12-pro-max-azulpetroleo', '6,7 polegadas', 'A14 Bionic'),
    iphone('iphone-12-pro-max-dourado', '12 Pro Max', 'Dourado', '256 GB', 5499, 'iphone-12-pro-max-dourado', '6,7 polegadas', 'A14 Bionic'),
    iphone('iphone-12-pro-max-azul-pacifico', '12 Pro Max', 'Azul-pacífico', '512 GB', 5999, 'iphone-12-pro-max-azul-pacifico', '6,7 polegadas', 'A14 Bionic'),
    iphone('iphone-12-azul', '12', 'Azul', '64 GB', 3299, 'iphone-12-azul', '6,1 polegadas', 'A14 Bionic'),
    iphone('iphone-12-vermelho', '12', 'Vermelho', '64 GB', 3299, 'iphone-12-vermelho', '6,1 polegadas', 'A14 Bionic'),
    iphone('iphone-12-verde', '12', 'Verde', '128 GB', 3599, 'iphone-12-verde', '6,1 polegadas', 'A14 Bionic'),

    item('acessorios', 'airpods-pro', 'AirPods Pro', 'Apple', 1699, 'Com cancelamento de ruído', 'air-pods-pro',
      'Fones com cancelamento ativo de ruído e pontas de silicone em três tamanhos.', { 'Conexão': 'Bluetooth', 'Cancelamento de ruído': 'Sim', Estojo: 'Com recarga' }),
    item('acessorios', 'airpods-2', 'AirPods de 2ª geração', 'Apple', 999, 'Bluetooth', 'air-pods-2-geracao',
      'Leves e simples de usar, com estojo de recarga.', { 'Conexão': 'Bluetooth', 'Cancelamento de ruído': 'Não', Estojo: 'Com recarga' }),
    item('acessorios', 'apple-watch-series-7', 'Apple Watch Series 7', 'Apple', 2499, '45 mm', 'watch-series-7',
      'Caixa de alumínio de 45 mm, pulseira esportiva e tela sempre ativa.', { Caixa: 'Alumínio, 45 mm', Tela: 'Sempre ativa', 'Resistência à água': '50 metros' }),

    piece('cpu', { socket: 'AM4', watts: 65, boxedCooler: true }, item('componentes', 'ryzen-5-5600x', 'Processador Ryzen 5 5600X', 'AMD', 899, '6 núcleos, AM4', art('cpu-ryzen-5'),
      'Ótimo custo para jogos, já com cooler na caixa.', { Soquete: 'AM4', 'Núcleos': '6 núcleos, 12 threads', Consumo: '65 W', 'Cooler incluso': 'Sim' })),
    piece('cpu', { socket: 'AM4', watts: 105 }, item('componentes', 'ryzen-7-5800x', 'Processador Ryzen 7 5800X', 'AMD', 1499, '8 núcleos, AM4', art('cpu-ryzen-7'),
      'Oito núcleos para jogar e transmitir ao mesmo tempo.', { Soquete: 'AM4', 'Núcleos': '8 núcleos, 16 threads', Consumo: '105 W', 'Cooler incluso': 'Não' })),
    piece('cpu', { socket: 'LGA1700', watts: 190 }, item('componentes', 'core-i7-12700k', 'Processador Core i7-12700K', 'Intel', 2099, '12 núcleos, LGA1700', art('cpu-i7'),
      'Mistura núcleos de desempenho e de eficiência, para jogos e edição.', { Soquete: 'LGA1700', 'Núcleos': '12 núcleos, 20 threads', Consumo: '125 W, até 190 W', 'Cooler incluso': 'Não' })),
    piece('mobo', { socket: 'AM4', ram: 'DDR4' }, item('componentes', 'placa-mae-b550', 'Placa-mãe B550 AM4', 'Cia', 899, 'DDR4, AM4', art('placa-mae-b550'),
      'Base para processadores Ryzen, com PCI Express 4.0 e espaço para dois SSDs.', { Soquete: 'AM4', 'Memória': 'DDR4', Formato: 'ATX' })),
    piece('mobo', { socket: 'LGA1700', ram: 'DDR5' }, item('componentes', 'placa-mae-z690', 'Placa-mãe Z690 LGA1700', 'Cia', 1799, 'DDR5, LGA1700', art('placa-mae-z690'),
      'Para Intel de 12ª geração, com memória DDR5 e suporte a overclock.', { Soquete: 'LGA1700', 'Memória': 'DDR5', Formato: 'ATX' })),
    piece('ram', { ram: 'DDR4' }, item('componentes', 'memoria-ddr4-32', 'Memória 32 GB DDR4 3600 MHz', 'Cia', 649, '2x 16 GB', art('memoria-ddr4'),
      'Dois módulos de 16 GB para trabalhar em canal duplo.', { 'Memória': 'DDR4', Capacidade: '32 GB (2x 16 GB)', Velocidade: '3600 MHz' })),
    piece('ram', { ram: 'DDR5' }, item('componentes', 'memoria-ddr5-32', 'Memória 32 GB DDR5 5600 MHz', 'Cia', 999, '2x 16 GB', art('memoria-ddr5'),
      'A geração mais nova, com mais banda para jogos e edição.', { 'Memória': 'DDR5', Capacidade: '32 GB (2x 16 GB)', Velocidade: '5600 MHz' })),
    piece('ssd', {}, item('componentes', 'ssd-nvme-1tb', 'SSD NVMe 1 TB', 'Cia', 499, '1 TB, M.2', art('ssd-1tb'),
      'Sistema e jogos abrindo em segundos.', { Capacidade: '1 TB', Formato: 'M.2 2280', 'Conexão': 'PCI Express 4.0' })),
    piece('ssd', {}, item('componentes', 'ssd-nvme-2tb', 'SSD NVMe 2 TB', 'Cia', 899, '2 TB, M.2', art('ssd-2tb'),
      'Espaço de sobra para a biblioteca inteira.', { Capacidade: '2 TB', Formato: 'M.2 2280', 'Conexão': 'PCI Express 4.0' })),
    piece('psu', { supplies: 750 }, item('componentes', 'fonte-750w', 'Fonte 750 W 80 Plus Gold', 'Cia', 699, '750 W, modular', art('fonte-750'),
      'Cabos modulares e boa eficiência.', { 'Potência': '750 W', 'Certificação': '80 Plus Gold', Cabos: 'Modulares' })),
    piece('psu', { supplies: 1000 }, item('componentes', 'fonte-1000w', 'Fonte 1000 W 80 Plus Gold', 'Cia', 1199, '1000 W, modular', art('fonte-1000'),
      'Folga para placas de vídeo grandes e overclock.', { 'Potência': '1000 W', 'Certificação': '80 Plus Gold', Cabos: 'Modulares' })),
    piece('cooler', {}, item('componentes', 'air-cooler', 'Air cooler de torre', 'Cia', 299, 'AM4 e LGA1700', art('air-cooler'),
      'Torre com ventoinha de 120 mm, simples de instalar.', { Tipo: 'Ar', Ventoinhas: '1 de 120 mm', Soquetes: 'AM4 e LGA1700' })),
    piece('cooler', {}, item('componentes', 'water-cooler-360', 'Water cooler 360 mm', 'Cia', 899, 'AM4 e LGA1700', art('water-cooler'),
      'Radiador de três ventoinhas para processadores exigentes.', { Tipo: 'Líquido, selado', Ventoinhas: '3 de 120 mm', Soquetes: 'AM4 e LGA1700' })),
    piece('case', {}, item('componentes', 'gabinete-vidro', 'Gabinete ATX com lateral de vidro', 'Cia', 549, 'ATX, vidro temperado', art('gabinete'),
      'Espaço para placas de vídeo longas e radiador de 360 mm.', { Formato: 'ATX', Lateral: 'Vidro temperado', 'Radiador': 'Até 360 mm' })),

    item('perifericos', 'monitor-27-qhd', 'Monitor 27 polegadas QHD 165 Hz', 'Cia', 1899, 'QHD, 165 Hz', art('monitor'),
      'Imagem nítida e movimento fluido, no ponto para a RTX 3090.', { Tela: '27 polegadas, IPS', 'Resolução': '2560 x 1440', 'Atualização': '165 Hz' }),
    item('perifericos', 'teclado-mecanico', 'Teclado mecânico ABNT2', 'Cia', 399, 'ABNT2, RGB', art('teclado'),
      'Teclas com resposta firme e cedilha no lugar certo.', { Layout: 'ABNT2', 'Conexão': 'USB-C', 'Iluminação': 'RGB' }),
    item('perifericos', 'mouse-gamer', 'Mouse gamer leve', 'Cia', 249, '69 g, 16.000 DPI', art('mouse'),
      'Leve, com sensor preciso e botões laterais.', { Sensor: '16.000 DPI', Peso: '69 g', 'Conexão': 'USB' }),
    item('perifericos', 'headset-gamer', 'Headset gamer com microfone', 'Cia', 349, 'P3 e USB', art('headset'),
      'Almofadas macias e microfone que fica longe do caminho.', { 'Conexão': 'P3 e USB', Microfone: 'Flexível', 'Compatível com': 'PC, PlayStation e Xbox' }),
    item('perifericos', 'webcam-full-hd', 'Webcam Full HD', 'Cia', 299, '1080p, 60 fps', art('webcam'),
      'Para reuniões e transmissões, com foco automático.', { 'Resolução': '1080p, 60 fps', Foco: 'Automático', 'Conexão': 'USB' }),
    item('perifericos', 'mousepad-grande', 'Mousepad grande 90 x 40 cm', 'Cia', 129, '90 x 40 cm', art('mousepad'),
      'Cobre a mesa toda, com base antiderrapante.', { Tamanho: '90 x 40 cm', Base: 'Borracha', Borda: 'Costurada' }),

    item('acessorios', 'carregador-30w', 'Carregador USB-C 30 W', 'Cia', 149, '30 W', art('carregador'),
      'Carga rápida para celular, fone e relógio.', { 'Potência': '30 W', 'Saída': '1 USB-C', 'Tensão': 'Bivolt' }),
    item('acessorios', 'power-bank', 'Power bank 10.000 mAh', 'Cia', 199, '10.000 mAh', art('power-bank'),
      'Uma ou duas cargas extras na mochila.', { Capacidade: '10.000 mAh', 'Saída': 'USB-C e USB-A', 'Potência': '20 W' }),
    item('acessorios', 'cabo-usb-c', 'Cabo USB-C reforçado 2 m', 'Cia', 59, '2 metros', art('cabo-usb-c'),
      'Revestimento trançado e conectores de metal.', { Comprimento: '2 metros', 'Potência': 'Até 100 W', 'Conexão': 'USB-C nas duas pontas' })
  ];
})();
