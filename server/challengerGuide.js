export const ANEC_GUIDE_META = {
  author: 'Anec (Anec#QAQ)',
  channel: 'Kouyx',
  videoUrl: 'https://youtu.be/5FE8gVHk90U',
  title: 'Guia Completo de Kassadin Desafiante — Anec',
};

export const ANEC_Q_INTERRUPTS = [
  { championId: 55, championName: 'Katarina', skill: 'R (Lótus da Morte)', note: 'Guarde o Q pós-6 para cancelar o R dela na hora.' },
  { championId: 90, championName: 'Malzahar', skill: 'R (Aperto Ínfero)', note: 'Interrompe a canalização se usado no timing certo.' },
  { championId: 3, championName: 'Galio', skill: 'R (Entrada Heroica)', note: 'Cancela a canalização do R se ele tentar ultar perto de você.' },
  { championId: 34, championName: 'Anivia', skill: 'R (Tempestade Glacial)', note: 'Desliga o R dela imediatamente na troca.' },
  { championId: 161, championName: 'Velkoz', skill: 'R (Raio Desintegrador)', note: 'Interrompe a ultimate se você guardou o Q.' },
  { championId: 136, championName: 'AurelionSol', skill: 'Q (Sopro de Luz)', note: 'Cancela a canalização do Q dele toda vez que tentar trocar.' },
  { championId: 8, championName: 'Vladimir', skill: 'E (Maré de Sangue)', note: 'Corta o carregamento do E na side lane/troca.' },
  { championId: null, championName: 'Qualquer Campeão', skill: 'Teleporte (TP)', note: 'Cancela o canal do TP inimigo na sua frente.' },
];

export const ANEC_FUNDAMENTALS = {
  pillars: [
    {
      title: 'Controle de Wave',
      desc: 'Segure a wave perto da sua torre antes do nível 6 para farmar saudável sem tomar gank ou dive.',
    },
    {
      title: 'Controle de Cooldown',
      desc: 'Só avance nas matchups favoráveis depois que o adversário gastar a skill principal de CC ou engage.',
    },
    {
      title: 'Trocas Curtas com R',
      desc: 'Entre com R + E + AA + W + Q e saia antes da troca estender — não deixe seus cooldowns acabarem no meio da luta.',
    },
    {
      title: 'Meta de Sobrevivência',
      desc: 'Mantenha média de no máximo 4 a 5 mortes por jogo; morrer cedo atrasa o pico de 2 itens (Malevolência + Seraph).',
    },
  ],
  combos: [
    { name: 'R + Flash', desc: 'Engage surpresa padrão para atravessar paredes (rio/Barão) e pegar alvos desprevenidos.' },
    { name: 'E + R + Flash', desc: 'Combo mais rápido e difícil: lança o E antes do R+Flash para burst instantâneo.' },
    { name: 'R + E + AA + W + Q', desc: 'Troca curta padrão da lane após o nível 6 para procar Eletrocutar e sair.' },
  ],
  itemRules: [
    {
      title: 'Cajado do Vazio vs Rabadon',
      desc: 'Quando o time inimigo faz Botas de Mercúrio/MR pelo CC, o Cajado do Vazio é mais barato e rende mais dano.',
    },
    {
      title: 'Quando iniciar com Zhonya',
      desc: 'Se houver 3+ alvos frágeis agrupados e seu time tiver follow-up, pode entrar de frente com R+Flash, explodir e clicar Zhonya.',
    },
  ],
};

export const ANEC_BUILD_SETUPS = [
  {
    id: 'anec-elec-ignite',
    name: 'Playstyle Agressivo / Early-Mid Spike (Padrão Anec)',
    whenToUse: 'Maioria das matchups (magos e alvos matáveis na lane). Antecipa o spike do nível 16 para o nível 11 com CDR na ult.',
    runePrimary: [8112, 8143, 8138, 8106], // Eletrocutar, Impacto Repentino, Globos Oculares/Média, Caçador Supremo
    runeSecondary: [8009, 8299], // Presença de Espírito, Lacerar (ou Até a Morte)
    statShards: [5008, 5008, 5001], // 2x Adaptativo + 1x Vida Escalável
    spells: [14, 4], // Ignite + Flash
    startItems: [1056, 2003], // Anel de Doran + 2 Poções (ou Lacre Negro 1082)
    coreItems: [3118, 3040, 3157], // Malevolência -> Abraço de Seraph -> Zhonya (situacional)
  },
  {
    id: 'anec-fs-tp',
    name: 'Escala / Anti-MR & Roaming (vs Galio)',
    whenToUse: 'Matchups impossíveis de matar na lane que têm muita Vida/MR e pressão global (ex: Galio).',
    runePrimary: [8369, 8321, 8313, 8347], // Primeiro Ataque, Reembolso/Calçados, Tônico Triplo, Perspicácia Cósmica
    runeSecondary: [8143, 8106], // Impacto Repentino, Caçador Supremo
    statShards: [5008, 5001, 5001],
    spells: [12, 4], // Teleporte + Flash
    startItems: [1082, 2031], // Lacre Negro + Refil
    coreItems: [3118, 3040, 3089], // Malevolência -> Abraço de Seraph -> Rabadon
  },
];

const BUILD_AGGRESSIVE_AP = {
  runePrimary: [8112, 8143, 8138, 8106],
  runeSecondary: [8009, 8299],
  statShards: [5008, 5008, 5001],
  spells: [14, 4],
  startItems: [1056, 2003],
  boots: 3020, // Sapatos do Feiticeiro
  coreItems: [3118, 3040, 3157], // Malevolência -> Seraph -> Zhonya
  skillStart: 'Q → E → W (E > Q > W)',
};

const BUILD_AGGRESSIVE_ARMOR_BOOTS = {
  ...BUILD_AGGRESSIVE_AP,
  boots: 3047, // Botas Galvanizadas de Aço (situacional vs AD pesado)
};

const BUILD_FIRST_STRIKE_TP = {
  runePrimary: [8369, 8321, 8313, 8347],
  runeSecondary: [8143, 8106],
  statShards: [5008, 5001, 5001],
  spells: [12, 4],
  startItems: [1082, 2031],
  boots: 3020,
  coreItems: [3118, 3040, 3089],
  skillStart: 'Q → E → W (E > Q > W)',
};

const RAW_MATCHUP_GUIDES = {
  Zed: {
    tier: 'Permaban / Muito Difícil',
    setup: 'Eletrocutar + Ignite (ou banir)',
    lanePlan: 'Permaban recomendado. Caso enfrente, farme embaixo da torre fazendo ele avançar até você fechar Malevolência.',
    winCondition: 'Após Malevolência, puna quando ele avançar perto da sua torre ou dê face-check na fog.',
  },
  Irelia: {
    tier: 'Muito Difícil',
    setup: 'Eletrocutar + Ignite · Bota de Armadura situacional',
    lanePlan: 'Não dispute os níveis iniciais. Evite ficar perto de minions com pouca vida (e minions magos após Rei Destruído) para ela não resetar o Q até você.',
    winCondition: 'O ponto principal é não tomar o E dela. Após o nível 6, use o R para desviar do E e só troque quando ela estiver sem stacks.',
  },
  Riven: {
    tier: 'Muito Difícil',
    setup: 'Eletrocutar + Ignite · Bota de Armadura situacional',
    lanePlan: 'Respeite muito o nível 1 e o nível 3. Fique a uma distância em que ela precise gastar dois Qs só para chegar em você. Foque em farmar e responder a wave.',
    winCondition: 'Só troque quando ela gastar o Q3 para frente (responda com E + hit + W + Q e recue). Guarde o R para escapar.',
  },
  Akshan: {
    tier: 'Difícil → Skill c/ Elec+Ignite',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'No nível 1, espere os 3 primeiros minions quase morrerem para pegar o XP sem tomar o Pressure/PTA. Na torre, ceda os magos se precisar e use E para fazê-lo tomar hit da torre.',
    winCondition: 'Nunca encurte distância enquanto ele tiver a cordinha (E). Espere ele gastar a cordinha para fazer troca curta.',
  },
  Yasuo: {
    tier: 'Difícil → Skill c/ Elec+Ignite',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Fique fora do alcance dos Qs (principalmente tornado) e tire o escudo da passiva dele com seu Q antes de trocar.',
    winCondition: 'Se ele não tiver item de sustain, faça trocas curtas (E + hit + W + Elec) até deixá-lo com ~40% de vida para dar all-in com R. Se ele tiver sustain, apenas responda a wave.',
  },
  Yone: {
    tier: 'Difícil → Skill c/ Elec+Ignite',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Nunca fique no alcance do Q3 (tornado). Baite o W dele fingindo que vai jogar Q e recuando; sem o W dele, faça troca curta.',
    winCondition: 'Quando ele usar o E, dê slow com E e recue. Guarde seu R para desviar do R dele (não gaste R à toa para desviar de Q).',
  },
  Talon: {
    tier: 'Difícil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Evite trocas estendidas e nunca dê face-check nas moitas para tentar acompanhar o roaming dele.',
    winCondition: 'Quando o Talon sair para dar roam, cobre empurrando a wave e levando barricadas.',
  },
  Jayce: {
    tier: 'Difícil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Priorize manter a vida saudável acima de farmar tudo. Se ele gastar o Q de martelo na wave, faça troca curta (E + hit + W).',
    winCondition: 'Você pode baitar o Q de martelo nos minions magos e usar R para trás na hora do pulo, punindo com E + Q e fazendo ele puxar a wave.',
  },
  Quinn: {
    tier: 'Difícil → Favorável pós-6',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Níveis 1-5, espere os minions ficarem low para pegar XP sem tomar 3 hits e jogue longe do E dela.',
    winCondition: 'Após o nível 6 com Malevolência, espere ela gastar o Q na wave, pule com R+E, finja recuar após o E dela e vire com R + hit + W + Q + Ignite. Se ela der roam, cobre em wave/torre.',
  },
  Qiyana: {
    tier: 'Difícil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Dê poke de Q nas primeiras waves e respeite o nível 2-3 jogando dentro da sua wave. Nunca fique perto das paredes quando ela tiver R.',
    winCondition: 'Sobreviva ao bounce inicial sem tomar dive. No nível 11 com Malevolência + Seraph e stacks no R, você ganha a troca (guarde Flash para o R dela).',
  },
  Pantheon: {
    tier: 'Difícil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Jogue recuado no nível 1, pegue XP quando os minions estiverem low e nunca fique no range do W dele.',
    winCondition: 'Baite o Q ranged nos minions usando R para desviar e fazê-lo puxar a wave. Não acompanhe roam no escuro; cobre em wave e barricada.',
  },
  Tristana: {
    tier: 'Difícil → Skill c/ Elec+Ignite',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Espere os minions ficarem low para pegar XP no nível 1 e dê poke de Q sempre que ela for farmar.',
    winCondition: 'Nunca inicie andando para cima; espere ela pular de W, dê E + hit + W para procar Eletrocutar e use o R para sair. Com ~40% de vida, dê all-in de R + Flash + W + Q + Ignite.',
  },
  Corki: {
    tier: 'Difícil → Skill c/ Elec+Ignite',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Mesma lógica da Tristana: farme seguro nos níveis iniciais e puna com Q sempre que ele for dar last hit.',
    winCondition: 'Quando ele usar W para cima, responda com E + hit + W e recue. Com ~40% de vida, finalize com R + Flash + W + Ignite + E.',
  },
  Vladimir: {
    tier: 'Skill Matchup',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Saia do alcance quando a barra vermelha (Q empoderado) estiver cheia. Use seu Q para absorver o poke e não gaste o combo enquanto ele tiver W.',
    winCondition: 'Comece com E + hit + W, guarde seu Q para cancelar o E dele (ou absorver o Q) e use R para trás. Evite trocas longas.',
  },
  Leblanc: {
    tier: 'Skill Matchup',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Use o Q para absorver o burst de Q+W dela. Guarde o R para sair do alcance da corrente (E).',
    winCondition: 'Só troque quando ela errar a corrente e estiver sem W ou R. No all-in, use Ignite cedo quando ela estiver low para identificar o clone.',
  },
  Diana: {
    tier: 'Chata / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Farme com ataques básicos e guarde seu Q para absorver o Q dela (só use Q para farmar se o Q dela estiver em CD).',
    winCondition: 'Nunca faça trocas longas por causa do escudo e DPS dela. Use seu R para sair do R dela.',
  },
  Galio: {
    tier: 'Chata (Muda Setup)',
    setup: 'Primeiro Ataque + Teleporte',
    lanePlan: 'Única matchup onde o Anec troca Eletrocutar+Ignite por Primeiro Ataque + TP. Você não o mata na lane por causa da MR e vida.',
    winCondition: 'Use o Q para tancar o Q dele, o R para sair do dash/provocar, e puxe a wave cobrando barricadas quando ele ultar (ou acompanhe com TP).',
  },
  Viktor: {
    tier: 'Chata / Safe',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Use seu Q para absorver o Q ou E dele e farme seguro embaixo da torre.',
    winCondition: 'Janela de troca curta apenas quando ele gastar o E na wave: R + Q + hit + W + E para dar slow e sair.',
  },
  Akali: {
    tier: 'Chata / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Fique no meio da wave para ela puxar ao tentar te pokear com Q (absorva com seu Q).',
    winCondition: 'Janela de troca curta quando ela errar o E (Q + hit + W e recue). Se ela ultar com ambos full life, recue; use seu R para desviar do E.',
  },
  Ryze: {
    tier: 'Chata / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Use seu Q para absorver o poke. Nunca use R apenas para chegar perto se ele tiver W disponível.',
    winCondition: 'Troque apenas quando ele gastar o W: R + E + hit + W e guarde o Q para o E+Q dele na saída.',
  },
  Cassiopeia: {
    tier: 'Chata / Difícil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Não recomendo trocar na lane pelo sustain dela; farme embaixo da torre e tente punir com E se ela se expor ao hit da torre.',
    winCondition: 'Após fechar Malevolência (e sem ela ter R), você consegue matar usando seu R para desviar do Q dela no all-in.',
  },
  Sylas: {
    tier: 'Moderada / Skill',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Jogue dentro dos seus minions (ou bem fora do range) para não tomar o E2 dele. Se tomar o E2, você perde a troca.',
    winCondition: 'Ganhe apenas em trocas curtas com Eletrocutar e recue antes dele puxar e estender a luta.',
  },
  Azir: {
    tier: 'Chata / Fog pós-6',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Evite o alcance dos soldados, mesmo cedendo alguns minions para manter vida alta.',
    winCondition: 'Troque apenas quando ele estiver sem Q e E (R + combo + R para sair) ou jogue fora de visão (fog) para forçar um all-in com R + Flash + Ignite.',
  },
  Taliyah: {
    tier: 'Moderada / Safe',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Não dispute pressão de wave; use seu Q para tancar o poke e foque em pegar XP saudável.',
    winCondition: 'Não ulte enquanto o E dela estiver disponível. Se ela errar o W, puna; quando ela der roam, responda a wave e jogue na fog.',
  },
  Ahri: {
    tier: 'Fácil / Favorável',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'No nível 1, respeite caso ela tenha W com Chuva de Lâminas. Espere ela gastar o Q na wave para não tomar poke grátis.',
    winCondition: 'Ande para cima esperando ela gastar o E (Charm), atravesse o E com seu R, faça R + E + hit + W e guarde o Q para o Q dela na saída.',
  },
  Aurora: {
    tier: 'Fácil / Favorável',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Espere ela gastar o Q na wave para avançar.',
    winCondition: 'Quando ela usar o E para empurrar/sair, use seu R na diagonal para desviar e aplique E+Q. Com ~40% de vida, dê all-in.',
  },
  Lux: {
    tier: 'Fácil / Favorável',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Espere ela gastar o E na wave para avançar reto.',
    winCondition: 'Use seu R para atravessar a prisão (Q) dela, faça R + E + hit + W e guarde o Q para absorver o dano na saída.',
  },
  Annie: {
    tier: 'Fácil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Não troque quando o stun dela estiver carregado. Farme tranquilo até ela gastar.',
    winCondition: 'Sempre que ela estiver sem stun (0-1 marca ou acabou de gastar), vá para cima que você ganha todas as trocas.',
  },
  AurelionSol: {
    tier: 'Muito Fácil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Matchup extremamente favorável: pressione sempre que possível após o nível 6.',
    winCondition: 'Dê R + E + hit + W e guarde o Q para interromper a canalização do Q dele.',
  },
  Katarina: {
    tier: 'Fácil / Skill',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Nível 1, farme os guerreiros e use Q para tancar o Q dela (pegando nível 2 primeiro). Não troque no bounce com wave grande dela.',
    winCondition: 'A partir do nível 3, espere ela pular de E em você, dê hit + W + E (slow para ela não pegar a adaga). Após o 6, guarde o Q para cancelar o R dela.',
  },
  Lissandra: {
    tier: 'Fácil (pós-Malevolência)',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Espere ela gastar o Q na wave para entrar com R + Q (já absorvendo o W instantâneo dela) + E + hit e recuar.',
    winCondition: 'Pós-6 ela escapa fácil com R/E, mas após fechar Malevolência você tem dano e CDR suficiente para matá-la.',
  },
  Orianna: {
    tier: 'Fácil / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Respeite o range inicial; espere ela gastar Q e W na wave para encurtar com R + E + hit + W e guardar Q para a saída.',
    winCondition: 'Quando ela avançar para bater na sua torre, dê all-in com slow do E — a rota longa garante 2 Rs antes dela voltar à torre.',
  },
  Syndra: {
    tier: 'Fácil / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Fique perto dos seus minions para ela puxar a wave ao tentar te pokear, e use Q para absorver o Q dela.',
    winCondition: 'Pós-6, sua janela de kill é sempre que ela gastar o E (empurrão) ou estiver sem Flash. Atravesse o E com R.',
  },
  Zoe: {
    tier: 'Fácil / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Não fique alinhado com seus minions para ela não puxar a wave e dar dano ao mesmo tempo. Mantenha a wave perto da sua torre.',
    winCondition: 'Se ela errar o E (bolha), dê all-in. Quando ela ultar, use seu R no portal de retorno (posição original), não no primeiro portal.',
  },
  Kayle: {
    tier: 'Fácil / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Nível 1 dê poke de Q; no bounce nível 2-3, proque Eletrocutar com hit + W + Q para deixá-la low e forçar base ou kill.',
    winCondition: 'Pós-6 com Bota Branca ela caita muito se você vier de frente: pegue-a pela fog com R + hit + W + Q e E/R para sair.',
  },
  TwistedFate: {
    tier: 'Muito Fácil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Farme tranquilo e observe o uso do W (Escolha uma Carta).',
    winCondition: 'Assim que ele gastar o W na wave, dê R para fazer troca curta e outro R para sair antes do próximo W dele voltar.',
  },
  Xerath: {
    tier: 'Fácil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Absorva o poke com seu Q e espere ele gastar o E (stun).',
    winCondition: 'Atravesse o E dele com R + E (slow) + hit + W, guardando o Q para o Q dele na saída. Se ele avançar sem E, é kill certa.',
  },
  Anivia: {
    tier: 'Fácil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Use o Q para tancar o poke inicial.',
    winCondition: 'Atravesse o Q dela com R + E + hit + W e guarde o seu Q para interromper a canalização do R dela. Repita até dar all-in de R + Flash.',
  },
  Mel: {
    tier: 'Fácil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Use o Q para tancar o poke do Q dela.',
    winCondition: 'Espere ela gastar o E, atravesse a skill com seu R para trocar e reposicione com R para não tomar dano de volta.',
  },
  Fizz: {
    tier: 'Favorável',
    setup: 'Eletrocutar + Ignite · Começar de W',
    lanePlan: 'Comece de W no nível 1 e puna com hit+W toda vez que ele for farmar minions guerreiros (você tem mais alcance).',
    winCondition: 'Só troque quando ele gastar o E na wave. No nível 6, use seu R para desviar do R dele (ou sair do alcance).',
  },
  Veigar: {
    tier: 'Muito Fácil',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Absorva o poke com Q e procure all-ins sempre que tiver alcance de R.',
    winCondition: 'A gaiola (E) dele é quase inútil contra você: atravesse a borda da gaiola com o segundo R e finalize a troca.',
  },
  Velkoz: {
    tier: 'Fácil / Moderada',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Use o Q para absorver o poke do Q e W dele. Ele tem muito range mas pouca mobilidade.',
    winCondition: 'Espere ele gastar o E para entrar com R + E (slow) + hit + W. Guarde o Q para cancelar o R dele (ou use R para sair do alcance do R dele).',
  },
  Ekko: {
    tier: 'Fácil pós-3 / Malevolência',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Nível 1, jogue seguro caso ele tenha E com Chuva de Lâminas. A partir do nível 3 você ganha as trocas usando o escudo do Q.',
    winCondition: 'Se ele pular com E, devolva Q + E + hit + W (absorvendo a passiva dele com o Q). Após fechar Malevolência você ganha todas as trocas e all-ins.',
  },
  Malphite: {
    tier: 'Moderada / Safe',
    setup: 'Eletrocutar + Ignite',
    lanePlan: 'Não dispute pressão de wave; mantenha-se saudável e use o Q nele sempre que possível para tirar o escudo da passiva dele.',
    winCondition: 'Quando ele estiver sem passiva ou gastar habilidades na wave, entre com R para procar Eletrocutar e recue.',
  },
};

const ARMOR_BOOTS_CHAMPS = new Set(['Zed', 'Irelia', 'Riven', 'Talon', 'Pantheon', 'Qiyana', 'Yasuo', 'Yone', 'Jayce', 'Tristana', 'Akshan', 'Quinn']);

function resolveTierGroup(tier = '') {
  const t = tier.toLowerCase();
  if (t.includes('permaban') || t.includes('muito difícil')) return '1. Permaban / Muito Difícil';
  if (t.includes('difícil')) return '2. Difícil (Skill c/ Elec + Ignite)';
  if (t.includes('skill') || t.includes('chata') || t.includes('moderada')) return '3. Skill / Chata / Moderada';
  if (t.includes('muito fácil')) return '5. Muito Fácil';
  return '4. Fácil / Favorável';
}

export const ANEC_MATCHUP_GUIDES = Object.fromEntries(
  Object.entries(RAW_MATCHUP_GUIDES).map(([key, g]) => {
    let build = BUILD_AGGRESSIVE_AP;
    if (key === 'Galio') build = BUILD_FIRST_STRIKE_TP;
    else if (ARMOR_BOOTS_CHAMPS.has(key)) build = BUILD_AGGRESSIVE_ARMOR_BOOTS;

    if (key === 'Fizz') {
      build = { ...build, skillStart: 'Começar de W (lvl 1) → E → Q' };
    }

    return [
      key,
      {
        ...g,
        tierGroup: resolveTierGroup(g.tier),
        build,
      },
    ];
  })
);
