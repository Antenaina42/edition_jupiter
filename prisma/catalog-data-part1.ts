export interface BookCatalogMeta {
  title?: string;
  authorName?: string;
  categorySlug: string;
  language: string;
  subtitle?: string;
  format?: string;
  isFeatured?: boolean;
  shortDescription: string;
  description: string;
}

export const CATALOG_META_PART1: Record<string, BookCatalogMeta> = {
  // === LIVRE CORÉEN (P0001 - P0044) ===
  P0001: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    isFeatured: true,
    shortDescription:
      "Apprenez le vocabulaire et les tournures naturelles du réveil au coucher en coréen.",
    description:
      "Conçu par Talk To Me In Korean, cet ouvrage suit une journée complète en Corée du Sud afin d'ancrer les verbes d'action, les expressions du quotidien et les structures grammaticales immédiatement utiles à l'oral.",
  },
  P0002: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Un programme hebdomadaire structuré pour mémoriser du vocabulaire coréen utile jour après jour.",
    description:
      "Le premier volume de My Weekly Korean Vocabulary propose des fiches quotidiennes claires associant mots clés, familles lexicales et phrases d'exemple réalistes pour consolider votre lexique sur le long terme.",
  },
  P0003: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Guide de référence sur les verbes coréens essentiels, leurs conjugaisons et leurs usages.",
    description:
      "Ce premier volume rassemble les verbes coréens fondamentaux accompagnés de leurs terminaisons au présent, au passé, au futur et des exemples concrets permettant de bâtir des phrases justes sans hésitation.",
  },
  P0004: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Deuxième tome du programme hebdomadaire pour enrichir votre vocabulaire coréen.",
    description:
      "Dans la continuité du premier volume, My Weekly Korean Vocabulary (Book 2) élargit votre champ lexical autour de situations variées de la vie moderne, des études, du travail et des échanges amicaux.",
  },
  P0005: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Suite du guide pratique consacré aux verbes coréens de niveau débutant à intermédiaire.",
    description:
      "Ce second volume approfondit les verbes coréens couramment utilisés à l'écrit comme à l'oral, avec explications des nuances de politesse, synonymes utiles et mises en situation commentées.",
  },
  P0006: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Les 500 premiers mots indispensables pour démarrer sereinement l'apprentissage du coréen.",
    description:
      "Pensé pour les grands débutants, My First 500 Korean Words présente le vocabulaire de base classé par thèmes, avec prononciation guidée et phrases modèles pour formuler vos premières expressions en hangeul.",
  },
  P0007: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "1 100 phrases courtes et pratiques pour communiquer immédiatement en coréen.",
    description:
      "Un recueil compact et efficace de 1 100 tournures prêtes à l'emploi pour commander, demander son chemin, saluer, exprimer ses goûts et prendre confiance dès les premières semaines d'apprentissage.",
  },
  P0008: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Dialogues authentiques de niveau débutant avec explications lexicales et culturelles.",
    description:
      "Real-Life Korean Conversations for Beginners immerge l'apprenant dans de véritables conversations de la vie courante à Séoul, découpées réplique par réplique pour maîtriser le ton et les niveaux de politesse.",
  },
  P0009: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Découvrez les expressions idiomatiques coréennes pour saisir les nuances des locuteurs natifs.",
    description:
      "Pourquoi certaines images coréennes signifient-elles tout autre chose que leur traduction littérale ? Cet ouvrage décrypte les idiotismes les plus fréquents avec contexte d'usage et équivalents clairs.",
  },
  P0010: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Textes courts en coréen facile pour fluidifier votre lecture du hangeul.",
    description:
      "Conçu pour passer du déchiffrage à la lecture naturelle, Easy Korean Reading for Beginners rassemble trente courts récits sur la culture et la vie quotidienne en Corée, complétés d'un glossaire ciblé.",
  },
  P0011: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Conversations coréennes de niveau intermédiaire pour perfectionner votre aisance orale.",
    description:
      "Destiné aux apprenants ayant déjà acquis les bases, ce recueil propose des dialogues riches en nuances sur les loisirs, les opinions et la vie professionnelle, accompagnés de notes grammaticales détaillées.",
  },
  P0012: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Le langage familier et l'argot contemporain utilisés dans les dramas et conversations réelles.",
    description:
      "Korean Slang Expressions explique avec humour et précision les abréviations, néologismes et expressions branchées entendus à la télévision, sur les réseaux sociaux et dans les rues de Corée.",
  },
  P0013: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Les célèbres fables d'Ésope adaptées en coréen progressif pour allier lecture et plaisir.",
    description:
      "Retrouvez des fables intemporelles réécrites dans un coréen naturel et accessible, accompagnées d'annotations lexicales pour enrichir votre compréhension écrite tout en savourant de courts récits.",
  },
  P0014: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "L'essentiel du coréen de survie pour réagir vite face aux situations du quotidien.",
    description:
      "Survival Korean va droit au but : phrases clés d'urgence, transports, hébergement, achats et politesse élémentaire pour se faire comprendre immédiatement sans bagage grammatical complexe.",
  },
  P0015: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Guide de conversation thématique spécialement pensé pour les voyageurs en Corée.",
    description:
      "Des aéroports aux restaurants traditionnels, Korean Phrasebook for Travelers rassemble les expressions essentielles, repères culturels et formulations polies pour voyager sereinement en Corée du Sud.",
  },
  P0016: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Apprenez à lire la presse et les brèves d'actualité en coréen grâce à des articles guidés.",
    description:
      "News in Korean décortique la structure particulière du journalisme coréen, les abréviations des gros titres et le vocabulaire économique, social et culturel à travers des articles progressifs.",
  },
  P0017: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Identifiez et corrigez les erreurs classiques commises par les étudiants en coréen.",
    description:
      "Pourquoi certains mots proches prêtent-ils à confusion ? Ce guide passe en revue les pièges de grammaire, de registre et de vocabulaire les plus courants pour rendre votre coréen beaucoup plus naturel.",
  },
  P0018: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 1 pour poser des bases solides.",
    description:
      "Premier jalon de la célèbre méthode progressive TTMIK : salutations, particules essentielles, structure de phrase SOV et conjugaisons de base au présent expliquées avec clarté.",
  },
  P0019: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 2 pour élargir vos structures de phrases.",
    description:
      "Le niveau 2 approfondit le futur, le passé, les marqueurs temporels, les demandes polies et les connecteurs logiques permettant d'enchaîner vos idées dans une conversation fluide.",
  },
  P0020: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 3 pour maîtriser l'expression débutante.",
    description:
      "Dans ce troisième manuel, développez votre aisance grâce aux modaux d'obligation, comparatifs, nominalisations simples et dialogues d'entraînement directement applicables.",
  },
  P0021: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices pratiques accompagnant le manuel Talk To Me In Korean Niveau 1.",
    description:
      "Consolidez vos premiers acquis grâce à des exercices variés d'écriture, de traduction, de mise en ordre et de compréhension conçus en parfaite complémentarité avec le manuel Niveau 1.",
  },
  P0022: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices progressifs pour pratiquer la grammaire du Niveau 2 TTMIK.",
    description:
      "Mettez en pratique chaque leçon du manuel Niveau 2 avec des séries d'exercices ciblés, tests d'autoévaluation et corrigés facilitant l'ancrage durable des conjugaisons et particules.",
  },
  P0023: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'entraînement interactif assorti au manuel Talk To Me In Korean Niveau 3.",
    description:
      "Des exercices pratiques progressifs pour automatiser les tournures du Niveau 3, enrichir vos automatismes syntaxiques et vérifier votre progression écrite à votre rythme.",
  },
  P0024: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Apprenez à construire et rallonger vos phrases coréennes étape par étape.",
    description:
      "Build & Extend Your Korean Sentences vous montre comment passer de phrases simples à des énoncés détaillés en assemblant propositions relatives, compléments et marqueurs logiques avec fluidité.",
  },
  P0025: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 4 : transition vers le niveau intermédiaire.",
    description:
      "Abordez les nuances conditionnelles, les formes honorifiques courantes, les suppositions et les propositions subordonnées qui donnent de la richesse à votre expression en coréen.",
  },
  P0026: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 5 pour affiner votre grammaire intermédiaire.",
    description:
      "Le niveau 5 explore les tournures d'intention, la voix passive, le discours rapporté simple et les expressions idiomatiques indispensables pour suivre des échanges soutenus.",
  },
  P0027: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 6 : nuances complexes et style naturel.",
    description:
      "Approfondissez les subtilités du coréen intermédiaire avancé : expressions temporelles nuancées, cause et concession, marqueurs émotionnels et exemples issus de situations réelles.",
  },
  P0028: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices dédié au manuel Talk To Me In Korean Niveau 4.",
    description:
      "Exercez-vous activement sur les points grammaticaux du Niveau 4 à travers des activités de rédaction guidée, réécriture et compréhension pour transformer la théorie en réflexes.",
  },
  P0029: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices pratiques accompagnant le manuel Talk To Me In Korean Niveau 5.",
    description:
      "Un complément indispensable au manuel Niveau 5 proposant des mises en pratique rigoureuses sur les tournures intermédiaires, formes passives et nuancements conversationnels.",
  },
  P0030: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'entraînement complet pour maîtriser les leçons du Niveau 6 TTMIK.",
    description:
      "Testez et consolidez votre maîtrise des structures du Niveau 6 grâce à des exercices gradués et contextualisés vous préparant aux niveaux supérieurs de la méthode.",
  },
  P0031: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Maîtrisez l'art de poser des questions et de répondre naturellement en coréen.",
    description:
      "Korean Q&A Sentence Patterns rassemble les schémas interrogatifs et réponses types les plus fréquents pour gagner en spontanéité lors des échanges en coréen.",
  },
  P0032: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 7 : vers une expression courante et nuancée.",
    description:
      "Le niveau 7 introduit des terminaisons expressives, des registres formels et journalistiques ainsi que des constructions complexes pour argumenter et raconter avec précision.",
  },
  P0033: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 8 pour les apprenants avancés.",
    description:
      "Perfectionnez votre style avec des tournures littéraires et formelles, expressions de regret, nuances rhétoriques et connecteurs avancés très prisés à l'écrit et à l'oral.",
  },
  P0034: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 9 : subtilités grammaticales avancées.",
    description:
      "Explorez des constructions rares ou soutenues indispensables pour comprendre la presse coréenne, la littérature contemporaine et les conférences académiques.",
  },
  P0035: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Manuel officiel Talk To Me In Korean Niveau 10 : l'aboutissement du cursus complet.",
    description:
      "Dernier palier de la méthode TTMIK, le niveau 10 couronne votre parcours avec des structures idiomatiques de haut niveau et des tournures d'analyse dignes de locuteurs expérimentés.",
  },
  P0036: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices assorti au manuel avancé Talk To Me In Korean Niveau 7.",
    description:
      "Des exercices approfondis permettant d'assimiler activement les structures avancées du Niveau 7 et de renforcer votre précision syntaxique en situation réelle.",
  },
  P0037: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices accompagnant le manuel Talk To Me In Korean Niveau 8.",
    description:
      "Travaillez la nuance, le style soutenu et la cohérence discursive avec des séries d'exercices dédiées au manuel Niveau 8.",
  },
  P0038: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices dédié aux subtilités du manuel Talk To Me In Korean Niveau 9.",
    description:
      "Mettez à l'épreuve votre compréhension des constructions avancées du Niveau 9 grâce à des exercices ciblés d'analyse et de reformulation.",
  },
  P0039: {
    categorySlug: "langue-coreenne",
    language: "Coréen / Anglais",
    shortDescription:
      "Cahier d'exercices final accompagnant le manuel Talk To Me In Korean Niveau 10.",
    description:
      "Parachevez votre entraînement écrit et structurel avec les exercices dédiés au Niveau 10, ultime étape de la collection Talk To Me In Korean.",
  },
  P0040: {
    authorName: "Maison d'Édition Jupiter",
    categorySlug: "langue-coreenne",
    language: "Coréen / Français",
    isFeatured: true,
    shortDescription:
      "Ouvrage bilingue de référence Coréen-Français conçu pour étudiants, traducteurs et passionnés.",
    description:
      "Édité par Maison d'Édition Jupiter, le Dictionnaire bilingue Coréen-Français offre aux apprenants francophones un outil rigoureux et complet pour traduire, lire et rédiger avec justesse entre le coréen et le français.",
  },
  P0041: {
    authorName: "Maison d'Édition Jupiter",
    categorySlug: "langue-coreenne",
    language: "Français / Coréen",
    isFeatured: true,
    shortDescription:
      "Méthode francophone accessible pour découvrir rapidement les bases du coréen.",
    description:
      "Publié par Maison d'Édition Jupiter, « Le coréen à portée de main » accompagne les lecteurs francophones dès le hangeul avec des explications limpides, tableaux pratiques et tournures essentielles.",
  },
  P0042: {
    authorName: "Maison d'Édition Jupiter",
    categorySlug: "langue-coreenne",
    language: "Français / Coréen",
    shortDescription:
      "Les phrases, dialogues et habitudes linguistiques du coréen expliqué en français.",
    description:
      "Dans la collection francophone Jupiter, « Le coréen au quotidien » rassemble les conversations concrètes, expressions de politesse et réflexes culturels indispensables au jour le jour.",
  },
  P0043: {
    authorName: "Maison d'Édition Jupiter",
    categorySlug: "langue-coreenne",
    language: "Français / Coréen",
    shortDescription:
      "Méthode complète Maison d'Édition Jupiter pour passer au niveau supérieur en coréen.",
    description:
      "« Le coréen ultime » synthétise grammaire structurée, vocabulaire thématique et astuces d'expression pour permettre aux apprenants francophones de s'exprimer avec assurance et naturel.",
  },
  P0044: {
    authorName: "Maison d'Édition Jupiter",
    categorySlug: "langue-coreenne",
    language: "Coréen / Français",
    shortDescription:
      "Recueil de paroles emblématiques de BTS pour explorer le coréen à travers la musique.",
    description:
      "Pensé pour les passionnés de K-Pop francophones, « BTS Diary (Lyrics book) » rassemble des textes marquants du répertoire de BTS afin d'étudier le vocabulaire, les images poétiques et le coréen chanté.",
  },

  // === AUTEUR MALAGASY (P0045 - P0061) ===
  P0045: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    isFeatured: true,
    shortDescription:
      "Un récit poignant de Tanou sur la résilience, les épreuves intérieures et la renaissance.",
    description:
      "Signé Tanou et édité dans le catalogue malagasy de Maison d'Édition Jupiter, « Des ténèbres à la lumière » trace un cheminement humain intense où les blessures du passé deviennent la source d'une force nouvelle.",
  },
  P0046: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    shortDescription:
      "Entre idéal et réalité, une œuvre vibrante signée Tanou publiée chez Maison d'Édition Jupiter.",
    description:
      "Avec « Luxuriantes utopies », Tanou explore les élans du cœur, les rêves fragiles et les tempêtes intimes d'une écriture vive, poétique et profondément ancrée dans l'émotion.",
  },
  P0047: {
    categorySlug: "jeunesse",
    language: "Français",
    shortDescription:
      "Un conte enchanté en terre malgache imaginé par Andriamanjakatokana Tassya.",
    description:
      "« Conte de fée à Madagascar » transporte petits et grands lecteurs dans un univers lumineux empreint d'imaginaire, de douceur et de valeurs malgaches, porté par la plume sensible d'Andriamanjakatokana Tassya.",
  },
  P0048: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    subtitle: "Inspiré de faits réels",
    shortDescription:
      "Un récit saisissant inspiré de faits réels par Tanou, entre silences pesants et vérité.",
    description:
      "Inspiré de faits réels, « Secrets inavouables » dévoile avec pudeur et intensité ce que l'on dissimule derrière les apparences, confirmant le talent narratif de Tanou pour les drames psychologiques.",
  },
  P0049: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    isFeatured: true,
    shortDescription:
      "Premier volet de la saga fantastique et technologique de Gregory Malala : Rainbow Seven.",
    description:
      "Avec « Rainbow Seven - Le dogme du quantiquevers », Gregory Malala propulse le lecteur dans une aventure de science-fiction audacieuse mêlant mystères quantiques, enjeux de pouvoir et héroïsme.",
  },
  P0050: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    shortDescription:
      "Romance moderne et rebondissements à Madagascar par Andriamanjakatokana Tassya.",
    description:
      "Dans « Audacieux contrat à Madagascar », un accord inattendu vient bouleverser deux destins sous le ciel malgache. Un roman entraînant mêlant tension sentimentale, ambitions et émotion.",
  },
  P0051: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    shortDescription:
      "Une histoire pleine de tendresse et de surprises signée Tanou autour de l'arrivée d'un enfant.",
    description:
      "Entre quiproquos, imprévus et instants touchants, « SOS Bébé à bord » montre comment l'irruption d'un tout-petit transforme les certitudes et rapproche les cœurs sous la plume de Tanou.",
  },
  P0052: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    shortDescription:
      "La suite attendue de la saga de Gregory Malala : Les femmes maudites.",
    description:
      "Deuxième tome de l'univers créé par Gregory Malala, « Rainbow Seven 2 - Les femmes maudites » élargit l'intrigue et plonge les héros face à des révélations plus sombres et décisives.",
  },
  P0053: {
    categorySlug: "jeunesse",
    language: "Français",
    shortDescription:
      "Un récit inspirant sur les leçons de la vie écrit par Andriamanjakatokana Tassya.",
    description:
      "Destiné aux jeunes lecteurs et à leurs familles, « Le monde merveilleux de l'apprentissage de la vie » invite à grandir avec curiosité, bienveillance et émerveillement à chaque étape.",
  },
  P0054: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    isFeatured: true,
    shortDescription:
      "Premier tome d'Auditorium, le thriller mystérieux d'Ervin Drayke.",
    description:
      "Ervin Drayke ouvre avec « Auditorium Part 1 » les portes d'un univers sombre et haletant où énigmes, secrets cachés et suspense psychologique tiennent le lecteur en haleine jusqu'au second volet.",
  },
  P0055: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    subtitle: "Collection : nine'teen — Entre doutes et certitudes, le récit d'une vie en quête de sens",
    shortDescription:
      "Fragments intimes et réflexions sincères où la vulnérabilité devient lumière, par Alex June.",
    description:
      "Nous avons tous une vie visible… et une autre, silencieuse. Celle des doutes nocturnes, des chutes discrètes, des forces nées de nos failles. Me, Myself and I est né exactement là.\n\nCe livre n'enseigne pas. Il accompagne. Il ne donne pas de leçons, il offre un espace pour respirer, ressentir, se reconnaître. À travers des fragments intimes et des réflexions sincères, il explore cette zone fragile où la vulnérabilité devient lumière.\n\nOn y traverse les hésitations, les effondrements, puis les renaissances. Pas de mode d'emploi pour la vie, seulement une présence. Une voix qui murmure que nous ne sommes pas seuls. Me, Myself and I, c'est un miroir, un refuge, une étincelle.",
  },
  P0056: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    subtitle: "Deuxième partie de la saga Auditorium — Ervin Drayke",
    isFeatured: true,
    shortDescription:
      "Piégé dans un village isolé face aux secrets d'une secte gothique, Bokan lutte pour sa survie.",
    description:
      "Bokan, un jeune homme au passé mystérieux, cherche refuge et découvre une église gothique dirigée par le prêtre Dede, promettant de guider les âmes vers le paradis. Rapidement, il s'aperçoit que cette secte cache une sombre réalité.\n\nPiégé dans un village isolé, entouré de rituels étranges et de créatures effrayantes, il se retrouve au cœur d'un cycle de manipulation et de fanatisme.\n\nPour s'échapper et percer les secrets de l'église, Bokan devra compter sur des alliés inattendus afin d'affronter les horreurs qui se tapissent dans l'ombre.",
  },
  P0057: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    shortDescription:
      "Une création artistique et littéraire singulière signée Hasitina Franco R.",
    description:
      "À la croisée de l'expression visuelle et des mots, « Head'Art » reflète l'audace créative contemporaine de la scène malgache portée par Hasitina Franco R. au sein des éditions Jupiter.",
  },
  P0058: {
    categorySlug: "mangas-et-bandes-dessinees",
    language: "Français",
    format: "Bande dessinée",
    isFeatured: true,
    shortDescription:
      "Bande dessinée originale créée par Basta et Christopher Scar.",
    description:
      "Fruit de la collaboration entre Basta et Christopher Scar, « Galasam » déploie une bande dessinée malagasy dynamique au trait affirmé, portée par une narration visuelle rythmée et expressive.",
  },
  P0059: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    shortDescription:
      "Pensées, poésie introspective et confidences littéraires par Loïc CW.",
    description:
      "Avec « Ma parole intérieure », Loïc CW livre un recueil intime qui donne voix aux réflexions silencieuses, aux élans d'espérance et aux questionnements universels de l'âme humaine.",
  },
  P0060: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    subtitle: "Collection : nine'teen — Lisy : l'amour au temps des Rois",
    isFeatured: true,
    shortDescription:
      "Une épopée historique malgache envoûtante où l'amour et l'honneur affrontent la guerre.",
    description:
      "Au cœur d'un palais royal où les intrigues se nouent dans l'ombre, Lisy, princesse oubliée, grandit dans l'ombre de sa sœur, la reine. Considérée comme insignifiante par sa famille, elle est contrainte de jouer le rôle de « pleureuse » lors des funérailles de sa tante, masquant sous des larmes factices son esprit vif et rebelle. Mais son destin bascule le jour où elle croise la route de Silo, un chef militaire au regard de braise, venu négocier une alliance avec la couronne.\n\nAlors que la guerre contre les Français menace le royaume, Lisy est envoyée dans un village reculé pour épouser Silo – une transaction politique destinée à sceller sa loyauté. Loin des fastes du palais, elle découvre un monde rude, un peuple fier, et un homme aussi intimidant qu'insaisissable. Entre eux, une étincelle naît, faite de défis, de colères et d'une attirance irrésistible.\n\nMais l'ombre de la colonisation s'étend. Les Anglais, alliés incertains, se retirent. Les troupes françaises avancent. Silo, devenu chef de la rébellion, se bat pour un pays libre, tandis que Lisy, écartelée entre son devoir et son cœur, apprend à aimer, à se battre, et à trouver sa propre voix.\n\nDans une histoire où l'amour et la guerre se heurtent, Lisy devra choisir : fuir avec Will Calder, l'Anglais qui l'a toujours aimée, ou rester aux côtés de Silo. Lisy est une fresque historique vibrante qui captive dès la première page.",
  },
  P0061: {
    categorySlug: "auteurs-malagasy",
    language: "Français",
    subtitle: "Vers ton corps idéal !",
    shortDescription:
      "Le guide lucide et bienveillant d'Andriamanjakatokana Tassya pour réconcilier corps, esprit et discipline.",
    description:
      "Vers mon corps idéal, le livre qui réconcilie enfin le corps, l'esprit et la discipline. Dans ce livre, l'auteure nous entraîne dans un parcours intime, lucide et profondément humain : celui de la reconstruction du corps à travers la compréhension de soi.\n\nLoin des promesses irréalistes et des méthodes extrêmes, Glow up propose une approche durable, accessible et respectueuse du corps féminin. Ici, le sport n'est plus une punition, l'alimentation n'est plus une guerre, et le miroir cesse d'être un juge pour devenir un allié d'équilibre et de confiance.",
  },

  // === LIVRE EN ANGLAIS (P0062 - P0155) ===
  P0062: {
    authorName: "Collection Langues Asiatiques",
    categorySlug: "apprentissage-des-langues",
    language: "Chinois / Anglais",
    shortDescription:
      "Méthode universitaire de référence pour débuter l'apprentissage structuré du chinois mandarin.",
    description:
      "Integrated Chinese Textbook Level 1 Part 1 pose les bases du mandarin moderne à travers dialogues gradués, pinyin, reconnaissance des caractères simplifiés, notes grammaticales et repères culturels.",
  },
  P0063: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Les coulisses saisissantes de la manipulation médiatique moderne décryptées par Ryan Holiday.",
    description:
      "Ancien stratège média, Ryan Holiday révèle comment les blogueurs, la presse numérique et le cycle viral de l'information fabriquent buzz et fausses nouvelles, tout en livrant des clés pour décoder l'influence en ligne.",
  },
  P0064: {
    categorySlug: "litterature",
    language: "Anglais",
    shortDescription:
      "Chef-d'œuvre passionnel du XVIIIe siècle signé l'Abbé Prévost, en édition anglaise.",
    description:
      "Récit immortel des amours tragiques du chevalier Des Grieux et de l'insaisissable Manon Lescaut, cette œuvre classique explore avec une intensité intacte le désir, l'exil et la fatalité.",
  },
  P0065: {
    authorName: "Collection Langues Asiatiques",
    categorySlug: "apprentissage-des-langues",
    language: "Chinois / Français",
    shortDescription:
      "Lexique structuré pour réviser efficacement le vocabulaire essentiel des examens HSK.",
    description:
      "HSK Master Vocabulaire complet regroupe de manière méthodique les mots incontournables du mandarin accompagnés de leur transcription en pinyin et de traductions claires pour réussir les certifications HSK.",
  },
  P0066: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Le classique fondateur du marketing moderne sur l'art de se démarquer dans l'esprit du client.",
    description:
      "Al Ries et Jack Trout démontrent que le véritable champ de bataille commercial n'est pas le produit mais l'esprit du consommateur, et expliquent comment forger une position claire et durable face à la concurrence.",
  },
  P0067: {
    categorySlug: "apprentissage-des-langues",
    language: "Anglais",
    shortDescription:
      "Méthode concrète et décomplexée de Benny Lewis pour parler une langue étrangère dès le premier jour.",
    description:
      "Polyglotte reconnu, Benny Lewis partage ses techniques de mémorisation, d'immersion intelligente et de prise de parole rapide pour briser la barrière psychologique dans n'importe quelle langue.",
  },
  P0068: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Malcolm Gladwell analyse comment une idée, un produit ou un comportement devient viral.",
    description:
      "À travers la règle des quelques élus, le facteur d'adhérence et le pouvoir du contexte, The Tipping Point explique le point de bascule précis qui transforme une petite tendance en phénomène de société.",
  },
  P0069: {
    categorySlug: "culture-et-connaissances",
    language: "Anglais",
    shortDescription:
      "1 001 exercices tactiques de sacrifices et combinaisons brillantes aux échecs par Fred Reinfeld.",
    description:
      "Un incontournable d'entraînement échiquéen classant par motifs tactiques plus d'un millier de positions gagnantes (clous, fourchettes, attaques sur le roque) pour aiguiser votre calcul sur l'échiquier.",
  },
  P0070: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Comment concevoir des produits et services numériques qui créent des habitudes durables.",
    description:
      "Nir Eyal et Ryan Hoover détaillent le modèle en quatre temps — déclencheur, action, récompense variable et investissement — utilisé par les applications et marques à forte fidélisation.",
  },
  P0071: {
    categorySlug: "litterature",
    language: "Anglais",
    shortDescription:
      "Réflexions poétiques et sincères sur l'amour, la vulnérabilité et l'identité masculine.",
    description:
      "Pierre Alex Jeanty donne voix aux pensées souvent tues sur les relations, la patience, le respect et la maturité émotionnelle dans une série de textes brefs et percutants.",
  },
  P0072: {
    categorySlug: "litterature",
    language: "Anglais",
    isFeatured: true,
    shortDescription:
      "Les mémoires intimes et inspirants de Michelle Obama, de Chicago à la Maison-Blanche.",
    description:
      "Dans Becoming, l'ancienne Première dame des États-Unis raconte avec franchise et chaleur son enfance, ses combats pour concilier carrière et famille, et son parcours hors du commun sous les projecteurs mondiaux.",
  },
  P0073: {
    categorySlug: "litterature",
    language: "Anglais",
    shortDescription:
      "Les dix lois de l'audace et de l'absence de peur coécrites par 50 Cent et Robert Greene.",
    description:
      "Mêlant le parcours de rue à l'histoire des grands stratèges, The 50th Law montre comment surmonter la paralysie de l'anxiété et transformer chaque contrainte en levier d'autonomie.",
  },
  P0074: {
    categorySlug: "litterature",
    language: "Anglais",
    shortDescription:
      "Le témoignage bouleversant et lumineux d'Eddie Jaku, survivant de la Shoah, sur la joie de vivre.",
    description:
      "À cent ans, Eddie Jaku livre un récit de mémoire d'une humanité rare, expliquant comment la bonté, l'amitié et la gratitude lui ont permis de chérir la vie après l'indicible.",
  },
  P0075: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Le secret japonais d'Okinawa pour trouver sa raison d'être et cultiver une vie longue et sereine.",
    description:
      "Fruit d'une enquête au Japon, Ikigai explore la rencontre entre passion, vocation, utilité sociale et habitudes simples de longévité afin d'insuffler du sens à chaque journée.",
  },
  P0076: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Le manifeste iconoclaste de Mark Manson pour investir son énergie uniquement dans ce qui compte.",
    description:
      "Loin du positivisme forcé, The Subtle Art of Not Giving a F*ck invite avec humour et lucidité à accepter nos limites, choisir nos combats et bâtir des valeurs plus saines.",
  },
  P0077: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Stratégies pratiques de Gill Hasson pour gérer avec calme les personnalités difficiles.",
    description:
      "Que ce soit au bureau ou dans la sphère personnelle, ce guide propose des outils concrets de communication assertive pour poser des limites saines face à l'agressivité, la plainte ou la mauvaise foi.",
  },
  P0078: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Dans la lignée de son best-seller, Mark Manson interroge notre besoin d'espoir dans un monde complexe.",
    description:
      "Entre psychologie, philosophie et observations contemporaines, Everything is F*cked propose une réflexion sans concession sur le contrôle émotionnel, la douleur, le sens et le courage.",
  },
  P0079: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Comment comprendre l'irrationalité quotidienne et préserver sa sérénité, par Maxime Rovere.",
    description:
      "Avec finesse philosophique et humour, Maxime Rovere démonte nos propres réflexes de jugement et propose des clés concrètes pour cohabiter plus intelligemment avec la bêtise ordinaire.",
  },
  P0080: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Un recueil apaisant de Brianna Wiest dédié à la guérison émotionnelle après les épreuves.",
    description:
      "À travers textes brefs et réflexions introspectives, This is How You Heal accompagne les périodes de deuil, de rupture ou de transition intérieure pour retrouver paix et confiance.",
  },
  P0081: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Le modèle des quatre profils de comportement (DISA) décrypté par Thomas Erikson.",
    description:
      "Pourquoi certains échanges tournent-ils toujours au dialogue de sourds ? Surrounded by Idiots classe les styles de communication en quatre couleurs pour mieux coopérer au travail comme en famille.",
  },
  P0082: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "L'enquête scientifique captivante de Charles Duhigg sur la boucle des habitudes.",
    description:
      "S'appuyant sur les neurosciences et l'histoire des grandes organisations, The Power of Habit montre comment identifier le signal, la routine et la récompense pour transformer durablement nos automatismes.",
  },
  P0083: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Un guide accessible sur la maîtrise du dialogue intérieur et la clarté d'esprit.",
    description:
      "Shubham Kumar Singh explore l'impact direct de nos schémas mentaux sur nos décisions et habitudes quotidiennes, invitant à remplacer l'autocritique par une discipline constructive.",
  },
  P0084: {
    categorySlug: "litterature",
    language: "Anglais",
    shortDescription:
      "Le célèbre conte philosophique de Paulo Coelho sur la quête de sa Légende Personnelle.",
    description:
      "L'histoire initiatique du jeune berger Santiago, parti d'Andalousie vers les pyramides d'Égypte pour apprendre à écouter son cœur, déchiffrer les signes et donner vie à ses rêves.",
  },
  P0085: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "L'ouvrage culte d'Eckhart Tolle pour sortir du bruit mental et habiter pleinement l'instant présent.",
    description:
      "Structuré sous forme de questions-réponses limpides, The Power of Now montre comment se libérer de l'identification au mental anxieux pour retrouver une présence sereine et lucide.",
  },
  P0086: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Les techniques de Stanford pour répondre avec assurance et éloquence à l'improviste.",
    description:
      "Matt Abrahams, spécialiste de la prise de parole, dévoile des méthodes éprouvées pour apprivoiser le trac, structurer sa pensée en quelques secondes et s'exprimer clairement en réunion ou en public.",
  },
  P0087: {
    categorySlug: "culture-et-connaissances",
    language: "Anglais",
    shortDescription:
      "Le traité millénaire de stratégie de Sun Tzu traduit et commenté par Stephen F. Kaufman.",
    description:
      "Texte classique de la pensée stratégique chinoise, The Art of War enseigne la victoire par la préparation, l'économie des forces, la connaissance de soi et la lecture juste du terrain.",
  },
  P0088: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Apprenez à refuser avec fermeté, élégance et sans culpabilité grâce à Vanessa Patrick.",
    description:
      "Fondé sur la psychologie comportementale, The Power of Saying No explique la différence entre dire « je ne peux pas » et « je ne le fais pas », afin de protéger votre temps et vos priorités.",
  },
  P0089: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "John C. Maxwell présente les onze styles de pensée qui transforment votre trajectoire.",
    description:
      "Thinking for a Change montre comment développer la pensée stratégique, réaliste, créative et collaborative afin de prendre de meilleures décisions et faire évoluer vos projets.",
  },
  P0090: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Une méthode douce et pragmatique pour vaincre la procrastination sans s'épuiser.",
    description:
      "The Art of Laziness décortique les mécanismes invisibles qui bloquent le passage à l'action et propose de petits ajustements réalistes pour retrouver élan et régularité.",
  },
  P0091: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Les recherches majeures de Carol S. Dweck sur l'état d'esprit fixe vs l'état d'esprit de croissance.",
    description:
      "À l'école, dans le sport, en entreprise ou en famille, Mindset démontre que la conviction de pouvoir développer ses capacités par l'effort transforme radicalement la réussite et la résilience.",
  },
  P0092: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    isFeatured: true,
    shortDescription:
      "La méthode universelle de James Clear pour bâtir de grandes réussites grâce à de minuscules habitudes.",
    description:
      "En misant sur des améliorations de 1 % chaque jour et les quatre lois du changement comportemental (signal évident, attirant, facile, satisfaisant), Atomic Habits fournit un système clair et durable.",
  },
  P0093: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Brianna Wiest explore comment surmonter l'auto-sabotage et transformer ses blocages en maturité.",
    description:
      "Souvent, la montagne que nous devons gravir n'est autre que nous-mêmes. Ce livre lucide aide à reconnaître ses peurs cachées, libérer les schémas limitants et reprendre la barre de sa vie.",
  },
  P0094: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "David Kadavy explique pourquoi gérer son énergie créative et son attention compte plus que l'agenda.",
    description:
      "Au lieu d'entasser des tâches dans un emploi du temps surchargé, Mind Management, Not Time Management identifie vos sept états mentaux pour accomplir votre meilleur travail sans surmenage.",
  },
  P0095: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "La célèbre routine matinale de Robin Sharma : maîtriser sa première heure pour élever toute sa journée.",
    description:
      "Construit comme une fable inspirante, The 5 AM Club présente le protocole 20/20/20 (mouvement, réflexion, apprentissage) à l'aube pour gagner en clarté mentale et en discipline.",
  },
  P0096: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Ryan Holiday puise dans le stoïcisme et l'histoire pour montrer comment l'ego sabote le talent.",
    description:
      "Que ce soit dans l'ascension, le succès ou l'échec, Ego is the Enemy invite à cultiver l'humilité, l'écoute et le travail patient comme socle des accomplissements durables.",
  },
  P0097: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Les outils de psychologie du sport du Dr Nate Zinsser pour forger une confiance inébranlable.",
    description:
      "Coach mental d'athlètes et de dirigeants de haut niveau, Nate Zinsser enseigne comment entraîner l'esprit avant, pendant et après l'action pour rester solide sous pression.",
  },
  P0098: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Le grand classique de Richard Koch sur la loi de Pareto appliquée au travail et à la vie.",
    description:
      "Pourquoi 20 % des actions produisent-elles 80 % des résultats ? Ce livre montre comment repérer les leviers à plus fort impact pour travailler mieux, simplifier ses efforts et multiplier sa valeur.",
  },
  P0099: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Ryan Holiday explore la maîtrise de soi et la tempérance comme clés de la liberté personnelle.",
    description:
      "Porté par des portraits historiques fascinants de Marc Aurèle à Lou Gehrig, Discipline is Destiny rappelle que les petites victoires sur soi façonnent les grandes destinées.",
  },
  P0100: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Darius Foroux aide à éliminer le superflu pour concentrer son attention sur l'essentiel.",
    description:
      "Essais brefs et pragmatiques sur la prise de décision, la discipline tranquille et l'art de dire non aux distractions afin de rester fidèle à ses priorités de vie.",
  },
  P0101: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Le guide incontournable de Nedra Glover Tawwab pour poser des limites relationnelles saines.",
    description:
      "Thérapeute reconnue, l'auteure offre des phrases claires et des exercices concrets pour communiquer ses besoins sans culpabilité, apaiser le ressentiment et construire des relations équilibrées.",
  },
  P0102: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Un cheminement sincère de Lysa Terkeurst sur le pardon lorsque la blessure semble irréparable.",
    description:
      "Mêlant vulnérabilité personnelle et sagesse pratique, ce livre éclaire ce que le pardon est — et n'est pas — pour se libérer du ressentiment tout en respectant ses limites.",
  },
  P0103: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Patrick King décrypte le langage corporel, les motivations et les traits de personnalité.",
    description:
      "Un guide pratique d'observation sociale pour mieux interpréter les signaux non verbaux, cerner les intentions réelles d'un interlocuteur et adapter votre communication avec discernement.",
  },
  P0104: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Méthode directe de Darius Foroux pour vaincre l'inertie, gagner en productivité et passer à l'action.",
    description:
      "Do It Today propose des stratégies courtes et applicables le jour même pour sortir de la procrastination chronique, alléger la surcharge mentale et retrouver le plaisir d'avancer.",
  },
  P0105: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Nick Trenton propose des techniques cognitives simples pour stopper les ruminations.",
    description:
      "Fini de tourner en boucle sur chaque décision : ce guide offre des exercices pratiques pour calmer l'anxiété mentale, trier ses pensées et reprendre confiance dans l'action.",
  },
  P0106: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Vaincre la peur de parler en public en sept étapes concrètes, par Mike Acker.",
    description:
      "Speak with No Fear donne des outils accessibles pour apprivoiser le trac avant un exposé, une réunion ou une présentation importante, en privilégiant authenticité et clarté.",
  },
  P0107: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Le guide tonique et décomplexé de Jen Sincero pour oser transformer sa vie.",
    description:
      "Avec un humour franc et 27 chapitres pleins d'élan, You Are a Badass aide à identifier les croyances auto-limitantes qui freinent votre épanouissement financier, relationnel et personnel.",
  },
  P0108: {
    categorySlug: "culture-et-connaissances",
    language: "Anglais",
    shortDescription:
      "L'essai majeur de Bell Hooks sur les hommes, la masculinité et l'apprentissage de l'amour.",
    description:
      "Avec profondeur et empathie, Bell Hooks analyse la manière dont les stéréotypes pèsent sur les garçons et propose une voie vers une masculinité plus libre, expressive et aimante.",
  },
  P0109: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Onze mutations essentielles que tout leader doit opérer face aux défis contemporains.",
    description:
      "John C. Maxwell explique comment passer du statut de simple gestionnaire à celui de leader agile capable d'apprendre, de déléguer, d'inspirer et de s'adapter dans un environnement mouvant.",
  },
  P0110: {
    categorySlug: "culture-et-connaissances",
    language: "Anglais",
    shortDescription:
      "Sept portraits biographiques de femmes ayant marqué l'histoire par leur courage et leurs convictions.",
    description:
      "Eric Metaxas retrace les vies fascinantes de Jeanne d'Arc, Corrie ten Boom, Hannah More ou Rosa Parks, mettant en lumière la force morale qui a guidé leurs actions décisives.",
  },
  P0111: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Les secrets oratoires des conférences TED et de l'art de raconter des histoires captivantes.",
    description:
      "Carmine Gallo analyse des centaines d'interventions mémorables pour révéler comment structurer une idée forte, susciter l'émotion par le récit et convaincre n'importe quel auditoire.",
  },
  P0112: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "L'approche éthique et exigeante du leadership selon John C. Maxwell.",
    description:
      "High Road Leadership plaide pour un leadership fondé sur l'intégrité, la responsabilité et le respect des personnes, montrant que la valeur durable prime toujours sur les raccourcis.",
  },
  P0113: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Valorie Burton identifie neuf schémas mentaux qui libèrent le potentiel des femmes.",
    description:
      "À travers récits et coaching concret, ce livre aide à surmonter le doute, oser demander ce que l'on mérite et concilier ambition professionnelle avec sérénité intérieure.",
  },
  P0114: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Clarifiez le message de votre entreprise grâce aux 7 étapes narratives de Donald Miller.",
    description:
      "Building a StoryBrand enseigne aux entrepreneurs et communicants comment placer le client au centre de l'histoire de la marque afin de simplifier leur offre et augmenter leurs conversions.",
  },
  P0115: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Les 33 lois fondamentales des affaires et de la vie selon l'entrepreneur Steven Bartlett.",
    description:
      "Inspiré de ses entreprises et de centaines d'entretiens avec des bâtisseurs mondiaux, The Diary of a CEO distille des principes tranchants sur la psychologie, l'exécution, l'équipe et le leadership.",
  },
  P0116: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Comment utiliser les revers comme tremplins concrets de progression, par Martin Meadows.",
    description:
      "From Failure to Success déconstruit la peur de l'échec et présente des exercices méthodiques pour tirer des enseignements rapides de chaque tentative manquée.",
  },
  P0117: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Le professeur Jonah Berger explique scientifiquement pourquoi certains contenus deviennent viraux.",
    description:
      "S'appuyant sur six leviers psychologiques (monnaie sociale, déclencheurs, émotion, public, valeur pratique, histoires), Contagious aide à comprendre le bouche-à-oreille à l'ère moderne.",
  },
  P0118: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Trouver le calme intérieur au cœur de l'agitation moderne grâce à Ryan Holiday.",
    description:
      "Complément idéal des grands traités de philosophie antique et orientale, Stillness is the Key explore l'équilibre entre l'esprit clair, le cœur apaisé et les routines du corps.",
  },
  P0119: {
    categorySlug: "litterature",
    language: "Anglais",
    shortDescription:
      "Les mémoires bouleversants du jeune neurochirurgien Paul Kalanithi face au sens de l'existence.",
    description:
      "Atteint d'une maladie grave à l'aube de sa carrière, Paul Kalanithi médite avec grâce et courage sur la médecine, la littérature, la paternité et ce qui donne toute sa valeur à une vie.",
  },
  P0120: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Une approche brute, directe et humaine de la reconstruction masculine par John Kim.",
    description:
      "Le thérapeute John Kim tire de sa propre remise en question une méthode sans fard pour prendre ses responsabilités, réparer ses relations et bâtir une vie plus authentique.",
  },
  P0121: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Introduction aux mécanismes de persuasion psychologique et à la lecture comportementale.",
    description:
      "Fride Carr décrypte les ressorts de l'influence, de la communication non verbale et de la manipulation émotionnelle afin d'aider le lecteur à reconnaître et déjouer les jeux psychologiques.",
  },
  P0122: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Apprendre à percevoir les opportunités et leçons cachées au-delà des apparences.",
    description:
      "Ezekiel Kelly Odongo propose une réflexion stimulante sur la lucidité, l'esprit critique et la capacité à déceler la valeur là où la majorité se contente d'observer la surface.",
  },
  P0123: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Mettre à profit le célibat pour mieux se connaître avant de s'engager, par John Kim.",
    description:
      "Plutôt que d'attendre qu'une relation comble un vide, Single on Purpose encourage à explorer ses valeurs, guérir ses schémas affectifs et bâtir une base solide pour soi-même.",
  },
  P0124: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Le « Cercle d'Or » de Simon Sinek : pourquoi les leaders inspirants commencent par le Pourquoi.",
    description:
      "Start with Why démontre à travers des exemples d'Apple aux frères Wright que les projets qui fédèrent durablement s'articulent autour d'une vision profonde avant même le produit.",
  },
  P0125: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Les techniques fondamentales de vente et de persuasion commerciale signées Brian Tracy.",
    description:
      "Un manuel direct de prospection, de découverte des besoins du client, de réponse aux objections et de closing pour exceller dans la vente B2B comme B2C.",
  },
  P0126: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "L'art d'aimer et de composer avec les personnes piquantes ou hypersensibles.",
    description:
      "Entre humour et psychologie bienveillante, June Eding explore les moyens de créer des ponts d'empathie et de dialogue avec des personnalités réservées ou sur la défensive.",
  },
  P0127: {
    categorySlug: "jeunesse",
    language: "Anglais",
    shortDescription:
      "366 méditations quotidiennes pour être un père présent, patient et attentif.",
    description:
      "Puisant dans la philosophie et des histoires de parentalité de toutes époques, Ryan Holiday accompagne chaque jour de l'année d'une réflexion concise sur la transmission et l'exemple.",
  },
  P0128: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "92 astuces simples de Leil Lowndes pour briller dans chaque conversation.",
    description:
      "De l'art d'engager la discussion au langage corporel de la confiance, How to Talk to Anyone rassemble des conseils pragmatiques pour nouer des relations chaleureuses et mémorables.",
  },
  P0129: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Les principes scientifiques de l'autodiscipline décryptés par Peter Hollins.",
    description:
      "Comprendre les réserves de volonté, éviter la fatigue décisionnelle et organiser son environnement pour tenir ses engagements même lorsque la motivation retombe.",
  },
  P0130: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Darren Hardy révèle comment de minuscules choix quotidiens déclenchent des résultats spectaculaires.",
    description:
      "Ni raccourci ni magie : The Compound Effect illustre la force de la constance dans le temps appliquée à la santé, aux finances, aux relations et à la progression professionnelle.",
  },
  P0131: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Le grand classique de Joseph Murphy sur l'impact de nos croyances profondes et de la visualisation.",
    description:
      "Traduit dans le monde entier, The Power of Your Subconscious Mind propose des exercices pratiques d'autosuggestion positive pour orienter ses pensées vers la confiance et la réussite.",
  },
  P0132: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Méthode issue des négociations critiques pour décrypter et apaiser toute communication.",
    description:
      "Emily et Laurence Alison partagent les quatre profils d'interaction issus de décennies d'enquêtes psychologiques afin de désamorcer les conflits et créer une véritable écoute.",
  },
  P0133: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Comprendre la dynamique à deux et sortir des conflits répétitifs dans le couple.",
    description:
      "John Kim et Vanessa Bennett mêlent leurs perspectives masculine et féminine pour aider les partenaires à reconnaître leurs projections, mieux s'écouter et aimer plus lucidement.",
  },
  P0134: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Les aphorismes pleins de douceur du maître zen coréen Haemin Sunim pour ralentir.",
    description:
      "Mélange apaisant de méditation, de bienveillance et de lucidité contemporaine, ce livre invite à lever le pied dans un monde pressé et à accueillir ses émotions avec compassion.",
  },
  P0135: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Les conseils intemporels de Dale Carnegie pour trouver enthousiasme et sérénité au travail.",
    description:
      "How to Enjoy Your Life and Your Job regroupe des outils simples pour réduire le stress quotidien, mieux s'entendre avec ses collègues et retrouver du sens dans son activité.",
  },
  P0136: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Agir malgré la peur et se libérer du perfectionnisme paralysant, par Ruth Soukup.",
    description:
      "Ruth Soukup identifie sept formes de peur — de l'échec à l'opinion des autres — et propose un plan d'action pratique pour avancer courageusement pas à pas.",
  },
  P0137: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Un dialogue philosophique inspiré de la psychologie d'Alfred Adler sur la liberté intérieure.",
    description:
      "Best-seller japonais mondial, The Courage to Be Disliked montre à travers une conversation entre un philosophe et un jeune homme comment s'affranchir du passé et du regard d'autrui.",
  },
  P0138: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Comprendre et guérir la négligence émotionnelle vécue durant l'enfance, par Jonice Webb.",
    description:
      "Running on Empty met des mots clairs sur ce sentiment diffus de vide intérieur qui persiste à l'âge adulte malgré une vie apparemment réussie, et propose des étapes concrètes de réparation.",
  },
  P0139: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Sept étapes pratiques alliant état d'esprit, gratitude et passage à l'action, par Roxy Nafousi.",
    description:
      "Guide moderne et structuré, Manifest invite à clarifier sa vision, identifier la peur et le doute, ajuster ses habitudes quotidiennes et cultiver la constance dans ses projets.",
  },
  P0140: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Un programme ciblé de 66 stratégies pour développer votre intelligence émotionnelle.",
    description:
      "Travis Bradberry et Jean Greaves décomposent les quatre piliers — conscience de soi, maîtrise de soi, conscience sociale et gestion relationnelle — avec des exercices directement mesurables.",
  },
  P0141: {
    categorySlug: "culture-et-connaissances",
    language: "Anglais",
    shortDescription:
      "Récits de survie, de discipline et d'expériences de terrain par l'ancien membre du SAS Barry Davies.",
    description:
      "Un témoignage documenté sur l'entraînement militaire d'élite, la gestion du sang-froid en situation extrême et les leçons de préparation mentale applicables hors du terrain.",
  },
  P0142: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Apprendre à lâcher prise sur le passé et sur ce qui échappe à notre contrôle, par Nick Trenton.",
    description:
      "Des outils pragmatiques d'acceptation et de recadrage psychologique pour alléger le fardeau émotionnel des regrets, rancœurs et attentes rigides.",
  },
  P0143: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Les cinq qualités clés de l'entrepreneur selon Donald Trump et Robert Kiyosaki.",
    description:
      "Force de caractère, concentration, marque, relations et art du détail : les deux auteurs analysent pourquoi certains projets stagnent tandis que d'autres créent une valeur durable.",
  },
  P0144: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Construire une existence hors des sentiers battus, alignée sur ses propres règles.",
    description:
      "Chris Guillebeau partage retours de voyage et modèles concrets d'entrepreneuriat indépendant pour remplacer le conformisme subi par une vie libre et utile au monde.",
  },
  P0145: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "La référence mondiale de Stephen R. Covey pour gagner en efficacité personnelle et collective.",
    description:
      "De la proactivité à la synergie en passant par l'écoute empathique, The 7 Habits of Highly Effective People trace une progression éprouvée de la dépendance vers l'indépendance puis l'interdépendance.",
  },
  P0146: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Le traité stratégique de Kenichi Ohmae sur la réflexion créative appliquée aux affaires.",
    description:
      "Considéré comme un monument du management japonais, The Mind of the Strategist explique comment analyser les problèmes complexes et bâtir un avantage concurrentiel durable.",
  },
  P0147: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Trente vérités lucides du psychiatre Gordon Livingston sur ce que la vie nous apprend souvent tard.",
    description:
      "Nourri par des décennies d'écoute clinique, Too Soon Old, Too Late Smart rassemble des essais concis et touchants sur le bonheur, le courage d'aimer, le pardon et l'acceptation du changement.",
  },
  P0148: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Dans la continuité du Pouvoir du moment présent, Eckhart Tolle explore l'éveil de la conscience.",
    description:
      "A New Earth examine les mécanismes de l'ego collectif et individuel, offrant des pistes concrètes pour vivre avec plus d'alignement, de paix intérieure et de responsabilité.",
  },
  P0149: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Anticiper cinq coups d'avance comme aux échecs dans votre stratégie business, par Patrick Bet-David.",
    description:
      "Your Next Five Moves fournit un cadre méthodique pour clarifier vos objectifs, évaluer vos alliés, bâtir des équipes solides et décider vite sans perdre de vue la vision long terme.",
  },
  P0150: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Un appel à se déconnecter du bruit numérique et des attentes sociales pour se recentrer.",
    description:
      "Jacob Aliet invite à retrouver maîtrise de son attention, clarté mentale et intention personnelle loin des sollicitations permanentes.",
  },
  P0151: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Un récit autobiographique grinçant et drôle sur l'arrogance corporate et la prise de conscience.",
    description:
      "Dans ce récit satirique et sans filtre, Martin Kihn retrace son parcours de consultant pris dans la course à la performance jusqu'au jour où il décide de réhumaniser sa vie.",
  },
  P0152: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    shortDescription:
      "Les dix leçons de vie de l'amiral McRaven nées d'un geste simple chaque matin : faire son lit.",
    description:
      "Tiré d'un discours universitaire devenu culte, Make Your Bed montre avec sobriété comment les petites disciplines quotidiennes forgent la persévérance face aux grandes tempêtes.",
  },
  P0153: {
    categorySlug: "business-et-finance",
    language: "Anglais",
    shortDescription:
      "Des conseils concrets d'organisation, de négociation et de progression de carrière par Betty Liu.",
    description:
      "Journaliste financière reconnue, Betty Liu rassemble des principes pratiques issus d'entretiens avec des dirigeants de premier plan pour naviguer efficacement dans le monde professionnel.",
  },
  P0154: {
    categorySlug: "developpement-personnel",
    language: "Anglais",
    isFeatured: true,
    shortDescription:
      "L'autobiographie hors norme de David Goggins sur le dépassement de la souffrance et la force mentale.",
    description:
      "De son enfance marquée par la pauvreté aux épreuves des Navy SEALs et des ultramarathons, David Goggins partage la règle des 40 % et des défis concrets pour repousser nos limites perçues.",
  },
  P0155: {
    categorySlug: "culture-et-connaissances",
    language: "Anglais",
    shortDescription:
      "Garry Kasparov réfléchit à la stratégie humaine face à l'intelligence artificielle.",
    description:
      "Vingt ans après son match historique contre Deep Blue, l'ancien champion du monde d'échecs livre une analyse passionnante sur la créativité, la prise de décision et la collaboration homme-machine.",
  },
};
