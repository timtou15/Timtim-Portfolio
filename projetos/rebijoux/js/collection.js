/* Joias do ateliê Violette Stehli mostradas no site. Dados da loja oficial, sem preço, porque ele muda.
   A ficha em francês é a que vai para o registro. t('francês', 'inglês', 'português'). */
const t = (fr, en, pt) => ({ fr, en, pt });
const SILVER = t('Argent massif', 'Sterling silver', 'Prata maciça');
const GOLD = t('Or jaune 18 carats', '18 ct yellow gold', 'Ouro amarelo 18k');

export const KINDS = {
  ring: t('Bagues', 'Rings', 'Anéis'),
  necklace: t('Colliers et pendentifs', 'Necklaces and pendants', 'Colares e pingentes'),
  earring: t('Boucles d’oreilles', 'Earrings', 'Brincos')
};

const piece = (number, name, kind, handle, metal, stones, story, sizes) => ({ ref: `VS-${number}`, number, name, kind, url: `https://violettestehli.com/fr/products/${handle}`, metal, stones, story, sizes });
export const PIECES = [
  piece(1, 'Fleur de Perles', 'ring', 'fleur-de-perles', SILVER, t('Perles d’eau douce', 'Freshwater pearls', 'Pérolas de água doce'),
    t('Des pétales texturés à la main accueillent un bouquet de perles roses, blanches et dorées.', 'Hand-textured petals hold a small bunch of pink, white and golden pearls.', 'Pétalas texturizadas à mão guardam um buquê de pérolas rosas, brancas e douradas.'), [[900, 732], [900, 1126]]),
  piece(2, 'Vena Amoris', 'ring', 'vena-amoris-wedding-bands', t('Or jaune ou platine', 'Yellow gold or platinum', 'Ouro amarelo ou platina'), t('Diamants', 'Diamonds', 'Diamantes'),
    t('Deux alliances ondulées, nommées d’après la veine que les Romains reliaient au cœur.', 'Two wavy wedding bands, named after the vein the Romans believed led to the heart.', 'Duas alianças onduladas, com o nome da veia que os romanos ligavam ao coração.'), [[900, 900], [900, 900]]),
  piece(3, 'Torsade', 'ring', 'torsade-ring', GOLD, t('Six diamants de laboratoire', 'Six lab-grown diamonds', 'Seis diamantes de laboratório'),
    t('Un anneau massif, torsadé comme une corde et sculpté à la main.', 'A solid band, twisted like rope and sculpted by hand.', 'Um aro maciço, torcido como corda e esculpido à mão.'), [[900, 828], [900, 1350]]),
  piece(4, 'Big Love', 'ring', 'big-love-signet-argent-massif', SILVER, null,
    t('Une chevalière brute en forme de cœur, pour toutes les mains.', 'A raw heart-shaped signet ring, for any hand.', 'Um anel de sinete bruto em forma de coração, para qualquer mão.'), [[900, 900], [900, 1200]]),
  piece(5, 'Cœur Fondu', 'necklace', 'coeur-en-fusion-or', GOLD, t('Diamant de 2,5 mm', '2.5 mm diamond', 'Diamante de 2,5 mm'),
    t('Chaque cœur est façonné un par un, avec sa propre texture.', 'Each heart is shaped one by one, with a texture of its own.', 'Cada coração é moldado um a um, com textura própria.'), [[800, 800], [900, 1228]]),
  piece(6, 'Céleste', 'necklace', 'diamond-opal-and-pearl-celestial-tag-pendant', SILVER, t('Diamant de laboratoire, opales et perle baroque', 'Lab-grown diamond, opals and baroque pearl', 'Diamante de laboratório, opalas e pérola barroca'),
    t('Un petit ciel gravé à la main, avec une perle suspendue.', 'A small sky engraved by hand, with a hanging pearl.', 'Um pequeno céu gravado à mão, com uma pérola pendurada.'), [[900, 900], [900, 1126]]),
  piece(7, 'Lithos', 'necklace', 'lithos-pendant-sterling-silver', SILVER, t('Émeraude, saphirs et citrine', 'Emerald, sapphires and citrine', 'Esmeralda, safiras e citrino'),
    t('Le moulage d’une pointe de flèche en silex du Néolithique.', 'Cast from a Neolithic flint arrowhead.', 'O molde de uma ponta de flecha de sílex do Neolítico.'), [[900, 900], [900, 1600]]),
  piece(8, 'Corail', 'ring', 'coral-ring-copy', SILVER, null,
    t('Moulée sur un corail trouvé sur une plage lointaine, l’une des premières pièces de l’atelier.', 'Cast from coral found on a distant beach, one of the workshop’s first pieces.', 'Moldado em um coral achado em uma praia distante, é uma das primeiras peças do ateliê.'), [[800, 800], [900, 1260]]),
  piece(9, 'Parhelion', 'ring', 'parhelion', SILVER, t('Pierre au choix', 'Stone of your choice', 'Pedra à escolha'),
    t('Une bague solaire, nommée d’après un halo rare autour du soleil.', 'A solar ring, named after a rare halo around the sun.', 'Um anel solar, com o nome de um halo raro ao redor do sol.'), [[900, 828], [900, 1350]]),
  piece(10, 'Rough-Cut Cosmos', 'necklace', 'rough-cut-cosmos-medallion', SILVER, t('Quatre pierres au choix', 'Four stones of your choice', 'Quatro pedras à escolha'),
    t('Une médaille brute, gravée et sertie comme une carte du ciel.', 'A raw medallion, engraved and set like a map of the sky.', 'Uma medalha bruta, gravada e cravejada como um mapa do céu.'), [[500, 500], [500, 500]]),
  piece(11, 'Reef', 'earring', 'reef-earrings', SILVER, null,
    t('Des fragments de corail rejetés par une tempête, moulés pour rappeler ce qu’il faut protéger.', 'Coral fragments washed up by a storm, cast as a reminder of what needs protecting.', 'Fragmentos de coral trazidos por uma tempestade, moldados para lembrar o que é preciso proteger.'), [[900, 900], [900, 1126]]),
  piece(12, 'Serket', 'ring', 'sekret', t('Vermeil', 'Gold vermeil', 'Vermeil (prata folheada a ouro)'), t('Grenat rouge et saphir rose', 'Red garnet and pink sapphire', 'Granada vermelha e safira rosa'),
    t('Le moulage d’un scorpion du Luberon, dédié à la déesse égyptienne qui protège les âmes.', 'Cast from a Luberon scorpion and dedicated to the Egyptian goddess who protects souls.', 'O molde de um escorpião da Provença, dedicado à deusa egípcia que protege as almas.'), [[800, 800], [900, 1126]])
];
export const photo = (p, view = 'a') => `violette/vs-${p.number}${view}.webp`;
export const findPiece = (ref) => PIECES.find((p) => p.ref === ref);

/* Ficha que vai para o registro. Sem dono, preço ou qualquer dado pessoal. */
export const sheet = (p, photoHash) => ({
  ref: p.ref, name: p.name, created_by: 'Violette Stehli',
  attributes: [['Type', KINDS[p.kind].fr], ['Métal', p.metal.fr], ['Pierres', p.stones?.fr], ['Histoire', p.story.fr]]
    .filter(([, v]) => v).map(([trait_type, value]) => ({ trait_type, value })),
  image: `images/${photo(p)}`, image_details: { sha256: photoHash, width: p.sizes[0][0], height: p.sizes[0][1] }, source: p.url
});
