import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  PERMISSIONS,
  ROLE_CODES,
  ROLE_PERMISSIONS_MAP,
  slugify,
  type RoleCode,
} from "../src/lib/constants";
import { DEFAULT_SITE_SETTINGS } from "../src/lib/settings";

const prisma = new PrismaClient();

async function main() {
  console.log("Initialisation de la base de données Maison d'Édition Jupiter...");

  // 1. Permissions & Roles
  const permissionEntries = Object.entries(PERMISSIONS);
  const permissionMap = new Map<string, string>();
  for (const [, code] of permissionEntries) {
    const perm = await prisma.permission.upsert({
      where: { code },
      update: { name: code },
      create: { code, name: code },
    });
    permissionMap.set(code, perm.id);
  }

  const rolesMeta: { code: RoleCode; name: string; description: string }[] = [
    {
      code: ROLE_CODES.SUPER_ADMIN,
      name: "Super Administrateur",
      description: "Accès complet au back-office, aux paramètres et aux administrateurs",
    },
    {
      code: ROLE_CODES.ADMIN,
      name: "Administrateur",
      description: "Gestion des livres, commandes, clients et contenu éditorial",
    },
    {
      code: ROLE_CODES.GESTIONNAIRE,
      name: "Gestionnaire Catalogue & Stocks",
      description: "Gestion du catalogue et des mouvements de stock",
    },
    {
      code: ROLE_CODES.CUSTOMER,
      name: "Client",
      description: "Compte client de la librairie en ligne",
    },
  ];

  const roleIdByCode = new Map<RoleCode, string>();
  for (const r of rolesMeta) {
    const role = await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: { code: r.code, name: r.name, description: r.description },
    });
    roleIdByCode.set(r.code, role.id);

    const permsForRole = ROLE_PERMISSIONS_MAP[r.code] ?? [];
    for (const permCode of permsForRole) {
      const permissionId = permissionMap.get(permCode);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  // 2. Super Admin initial (configurable via .env)
  const adminEmail = (
    process.env.SEED_SUPER_ADMIN_EMAIL || "admin@edition-jupiter.mg"
  ).toLowerCase();
  const adminPassword =
    process.env.SEED_SUPER_ADMIN_PASSWORD || "ChangeMe!Jupiter2026#";
  const adminFirstName = process.env.SEED_SUPER_ADMIN_FIRST_NAME || "Super";
  const adminLastName = process.env.SEED_SUPER_ADMIN_LAST_NAME || "Admin";
  const superAdminRoleId = roleIdByCode.get(ROLE_CODES.SUPER_ADMIN)!;

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        firstName: adminFirstName,
        lastName: adminLastName,
        phone: "034 87 737 15",
        roleId: superAdminRoleId,
        isActive: true,
      },
    });
    console.log(`Compte SUPER ADMIN créé : ${adminEmail}`);
  }

  // 3. Catégories initiales (Section 7)
  const categoriesData = [
    {
      name: "Littérature",
      slug: "litterature",
      description: "Œuvres littéraires contemporaines, récits et essais d'auteurs.",
      displayOrder: 1,
    },
    {
      name: "Romans",
      slug: "romans",
      description: "Romans de fiction, romances, drames et récits d'aventure.",
      displayOrder: 2,
    },
    {
      name: "Mangas et bandes dessinées",
      slug: "mangas-et-bandes-dessinees",
      description: "Mangas, webtoons imprimés, bandes dessinées et créations graphiques.",
      displayOrder: 3,
    },
    {
      name: "Apprentissage des langues",
      slug: "apprentissage-des-langues",
      description: "Méthodes pratiques, dictionnaires et manuels d'apprentissage linguistique.",
      displayOrder: 4,
    },
    {
      name: "Langue coréenne",
      slug: "langue-coreenne",
      description: "Ouvrages dédiés au coréen : grammaire, vocabulaire et dictionnaires bilingues.",
      displayOrder: 5,
    },
    {
      name: "Culture et connaissances",
      slug: "culture-et-connaissances",
      description: "Ouvrages culturels, développement personnel et découvertes intellectuelles.",
      displayOrder: 6,
    },
    {
      name: "Jeunesse",
      slug: "jeunesse",
      description: "Contes, albums illustrés et histoires éducatives pour petits et grands.",
      displayOrder: 7,
    },
    {
      name: "Autres publications",
      slug: "autres-publications",
      description: "Carnets spéciaux, magazines, éditions collectives et hors-séries.",
      displayOrder: 8,
    },
  ];

  const categoryIdBySlug = new Map<string, string>();
  for (const cat of categoriesData) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        displayOrder: cat.displayOrder,
        isActive: true,
      },
    });
    categoryIdBySlug.set(cat.slug, upserted.id);
  }

  // 4. Zones de livraison configurables (Section 14)
  const zones = [
    {
      name: "Livraison Antananarivo Centre",
      zoneType: "ANTANANARIVO" as const,
      city: "Antananarivo",
      feeMinor: 5000,
      estimatedDelay: "24h à 48h ouvrées",
      description: "Livraison par coursier dans Antananarivo Renivohitra.",
      sortOrder: 1,
    },
    {
      name: "Livraison Périphérie Antananarivo",
      zoneType: "PERIPHERY" as const,
      city: "Grand Antananarivo",
      feeMinor: 7000,
      estimatedDelay: "24h à 72h ouvrées",
      description: "Tanjombato, Ivato, Itaosy, Ambohimangakely, Alasora et environs.",
      sortOrder: 2,
    },
    {
      name: "Livraison en Province (Madagascar)",
      zoneType: "PROVINCE" as const,
      city: "Provinces",
      feeMinor: 12000,
      estimatedDelay: "3 à 5 jours ouvrés",
      description: "Toamasina, Antsirabe, Fianarantsoa, Mahajanga, Toliara, Antsiranana.",
      sortOrder: 3,
    },
    {
      name: "Retrait sur place — Malaza Tanjombato",
      zoneType: "PICKUP" as const,
      city: "Antananarivo — Tanjombato",
      feeMinor: 0,
      estimatedDelay: "Disponible sous 24h",
      description: "Retrait gratuit au siège : Lot VB II 1032, Malaza Tanjombato.",
      sortOrder: 4,
    },
  ];

  const existingZonesCount = await prisma.deliveryZone.count();
  if (existingZonesCount === 0) {
    await prisma.deliveryZone.createMany({ data: zones });
  }

  // 5. Paramètres initiaux du site
  const settingEntries = Object.entries(DEFAULT_SITE_SETTINGS);
  for (const [key, value] of settingEntries) {
    let group = "GENERAL";
    if (["email", "phonePrimary", "phoneSecondary", "address", "facebook", "tiktok", "instagram"].includes(key)) {
      group = "CONTACT";
    } else if (["heroTitle", "heroDescription", "heroBannerUrl", "universeTitle", "universeText", "newsletterTitle", "newsletterSubtitle", "legalNotice", "privacyPolicy", "termsOfSale", "shippingPolicy", "returnPolicy", "faqItems"].includes(key)) {
      group = "CONTENT";
    } else if (["seoTitle", "seoDescription"].includes(key)) {
      group = "SEO";
    } else if (key === "stockReservationMinutes") {
      group = "STOCK";
    }

    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value: value as object, group },
    });
  }

  // 6. Catalogue initial de démonstration basé sur Bannier.jpeg
  // IMPORTANT (Section 19) : Ne pas inventer les prix, ISBN ni descriptions officielles
  // des ouvrages visibles sur Bannier.jpeg. Ils sont marqués isDemo=true et priceVerified=false.
  const demoBooksFromBanner = [
    {
      title: "손끝에서 즐기는 한국어 (Le coréen à portée de main)",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "langue-coreenne",
      language: "Coréen / Français",
      coverImageUrl: "/uploads/books/demo-coreen-main.webp",
      isFeatured: true,
    },
    {
      title: "일상 한국어",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "langue-coreenne",
      language: "Coréen / Français",
      coverImageUrl: "/uploads/books/demo-coreen-quotidien.webp",
      isFeatured: true,
    },
    {
      title: "최고의 한국어 (Le coréen ultime)",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "langue-coreenne",
      language: "Coréen / Français",
      coverImageUrl: "/uploads/books/demo-coreen-ultime.webp",
      isFeatured: false,
    },
    {
      title: "BTS Diary",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "culture-et-connaissances",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-bts-diary.webp",
      isFeatured: true,
    },
    {
      title: "Dictionnaire Bilingue Coréen — Coréen-Français / Français-Coréen",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "apprentissage-des-langues",
      language: "Coréen / Français",
      coverImageUrl: "/uploads/books/demo-dictionnaire-coreen.webp",
      isFeatured: true,
    },
    {
      title: "Conte de fée à Madagascar",
      authorName: "ANDRIAMANJAKATOKANA Tanya",
      categorySlug: "romans",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-conte-madagascar.webp",
      isFeatured: true,
    },
    {
      title: "Audacieux contrat à Madagascar",
      authorName: "ANDRIAMANJAKATOKANA Tanya",
      categorySlug: "romans",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-audacieux-contrat.webp",
      isFeatured: false,
    },
    {
      title: "Le monde merveilleux de l'apprentissage de la vie",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "jeunesse",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-apprentissage-vie.webp",
      isFeatured: false,
    },
    {
      title: "RAINBOW SEVEN",
      authorName: "Gregory Malala",
      categorySlug: "mangas-et-bandes-dessinees",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-rainbow-seven.webp",
      isFeatured: true,
    },
    {
      title: "RAINBOW SEVEN 2",
      authorName: "Gregory Malala",
      categorySlug: "mangas-et-bandes-dessinees",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-rainbow-seven-2.webp",
      isFeatured: false,
    },
    {
      title: "Des ténèbres à la lumière",
      authorName: "TANDU",
      categorySlug: "litterature",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-a-la-lumiere.webp",
      isFeatured: false,
    },
    {
      title: "SOS Bébé à bord",
      authorName: "TANDU",
      categorySlug: "romans",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-sos-bebe.webp",
      isFeatured: false,
    },
    {
      title: "Secrets",
      authorName: "TANDU",
      categorySlug: "romans",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-secrets-tandu.webp",
      isFeatured: false,
    },
    {
      title: "Auditorium (Édition Bleue)",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "litterature",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-auditorium-bleu.webp",
      isFeatured: false,
    },
    {
      title: "Auditorium (Édition Or)",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "litterature",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-auditorium-or.webp",
      isFeatured: false,
    },
    {
      title: "Ma parole intérieure",
      authorName: "Loïc CW",
      categorySlug: "litterature",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-ma-parole-interieure.webp",
      isFeatured: true,
    },
    {
      title: "HEAD'ART",
      authorName: "TSITOHA FRANCIS R.",
      categorySlug: "culture-et-connaissances",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-head-art.webp",
      isFeatured: false,
    },
    {
      title: "GALASAN",
      authorName: "Maison d'Édition Jupiter",
      categorySlug: "mangas-et-bandes-dessinees",
      language: "Français",
      coverImageUrl: "/uploads/books/demo-galasan.webp",
      isFeatured: false,
    },
  ];

  for (const item of demoBooksFromBanner) {
    const authorSlug = slugify(item.authorName) || "maison-edition-jupiter";
    const author = await prisma.author.upsert({
      where: { slug: authorSlug },
      update: { name: item.authorName },
      create: { slug: authorSlug, name: item.authorName },
    });

    const bookSlug = slugify(item.title) || `livre-demo-${Date.now()}`;
    const categoryId =
      categoryIdBySlug.get(item.categorySlug) ??
      categoryIdBySlug.get("autres-publications")!;

    await prisma.book.upsert({
      where: { slug: bookSlug },
      update: {},
      create: {
        title: item.title,
        slug: bookSlug,
        authorId: author.id,
        categoryId,
        publisher: "Maison d'Édition Jupiter",
        isbn: null,
        language: item.language,
        shortDescription:
          "Fiche de démonstration issue du visuel de référence Jupiter (Bannier.jpeg). Tarif officiel, ISBN et résumé éditorial à compléter depuis le back-office.",
        description:
          "Cet ouvrage provient du visuel officiel de présentation de la Maison d'Édition Jupiter (Bannier.jpeg). Conformément à notre engagement d'exactitude éditoriale, aucune donnée commerciale non vérifiée (prix, ISBN, résumé) n'a été inventée. L'équipe Jupiter peut compléter, modifier ou supprimer cette fiche à tout moment depuis l'interface /admin/livres.",
        priceMinor: null,
        promoPriceMinor: null,
        manageStock: false,
        stockQty: 0,
        lowStockThreshold: 3,
        coverImageUrl: item.coverImageUrl,
        status: "PUBLISHED",
        isFeatured: item.isFeatured,
        isDemo: true,
        priceVerified: false,
      },
    });
  }

  // Article technique Sandbox explicitement identifié pour permettre le test immédiat du panier & checkout
  const sandboxAuthor = await prisma.author.upsert({
    where: { slug: "test-sandbox-jupiter" },
    update: {},
    create: {
      slug: "test-sandbox-jupiter",
      name: "Démonstration Technique Jupiter",
    },
  });

  await prisma.book.upsert({
    where: { slug: "article-test-panier-sandbox-jupiter" },
    update: {},
    create: {
      title: "[Test Sandbox] Coffret Découverte Univers Jupiter",
      slug: "article-test-panier-sandbox-jupiter",
      subtitle: "Article de démonstration technique pour tester le panier et la commande",
      authorId: sandboxAuthor.id,
      categoryId: categoryIdBySlug.get("autres-publications")!,
      publisher: "Maison d'Édition Jupiter",
      isbn: null,
      language: "Français",
      shortDescription:
        "Article de test Sandbox (1 000 Ar) permettant de tester immédiatement le panier, la livraison et le processus de paiement sans inventer de tarif sur les titres du catalogue.",
      description:
        "Article technique de démonstration clairement identifié comme tel. Son tarif unitaire de 1 000 Ar permet aux développeurs et à l'équipe Jupiter de vérifier de bout en bout le tunnel d'achat, le calcul de la livraison, la réservation de stock et les passerelles Sandbox. Modifiable ou supprimable depuis /admin/livres.",
      priceMinor: 1000,
      manageStock: false,
      stockQty: 0,
      lowStockThreshold: 5,
      coverImageUrl: "/uploads/books/demo-sandbox-jupiter.webp",
      status: "PUBLISHED",
      isFeatured: false,
      isDemo: true,
      priceVerified: true,
    },
  });

  console.log("Seed terminé avec succès !");
}

main()
  .catch((err) => {
    console.error("Erreur lors du seed :", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
