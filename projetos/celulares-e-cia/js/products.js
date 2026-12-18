/* Catálogo da loja. Preços ilustrativos. */
window.CATEGORIES = {
  placas: 'Placas de vídeo',
  consoles: 'Consoles',
  controles: 'Controles',
  celulares: 'Celulares',
  acessorios: 'Fones e relógios'
};

window.PRODUCTS = (function () {
  // Imagem principal seguida da galeria com fundo branco, quando existe
  const gallery = (main, base) => [main, ...['', 1, 2, 3].map((n) => `${base}-white-background${n}`)];
  const rtx = (id, name, brand, price, main, base, about, cooling) => ({
    id, name, brand, price, cat: 'placas', tag: '24 GB GDDR6X', images: gallery(main, base), about,
    specs: { GPU: 'NVIDIA GeForce RTX 3090', 'Memória': '24 GB GDDR6X', 'Barramento': '384 bits', 'Núcleos CUDA': '10.496', 'Resfriamento': cooling, 'Conexão': 'PCI Express 4.0 x16' }
  });
  const item = (cat, id, name, brand, price, tag, images, about, specs) =>
    ({ id, name, brand, price, cat, tag, images: [].concat(images), about, specs });

  const xboxPad = (id, color, price, img) => item('controles', id, `Controle Xbox ${color}`, 'Microsoft', price, color, img,
    'Controle sem fio com gatilhos texturizados, botão de compartilhar e entrada para fone.',
    { 'Compatível com': 'Xbox Series X|S, Xbox One e PC', 'Conexão': 'Xbox Wireless, Bluetooth e USB-C', 'Alimentação': '2 pilhas AA', Cor: color });
  const dualsense = (id, color, price, img) => item('controles', id, `DualSense ${color}`, 'Sony', price, color, img,
    'Controle do PlayStation 5 com resposta tátil, gatilhos adaptáveis e microfone embutido.',
    { 'Compatível com': 'PlayStation 5 e PC', 'Conexão': 'Bluetooth e USB-C', 'Alimentação': 'Bateria recarregável', Cor: color });
  const iphone = (id, model, color, storage, price, img, screen, chip) => item('celulares', id, `iPhone ${model} ${color}`, 'Apple', price, storage, img,
    `iPhone ${model} na cor ${color.toLowerCase()}, com ${storage} de armazenamento, 5G e resistência à água IP68.`,
    { Tela: screen, Chip: chip, Armazenamento: storage, Rede: '5G', Cor: color });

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
      'Caixa de alumínio de 45 mm, pulseira esportiva e tela sempre ativa.', { Caixa: 'Alumínio, 45 mm', Tela: 'Sempre ativa', 'Resistência à água': '50 metros' })
  ];
})();
