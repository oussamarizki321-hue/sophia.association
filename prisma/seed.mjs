import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SOFIA LANGUAGES database...");

  // 1. Admin & Demo Student
  const adminEmail = process.env.ADMIN_EMAIL || "sofia@sofialanguages.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "SofiaAdmin2026!";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      fullName: "Sofia El Amrani",
      email: adminEmail,
      passwordHash: adminHash,
      phone: "+212 661 00 00 00",
      preferredLang: "fr",
      role: "ADMIN",
      isActive: true,
    },
  });

  const studentHash = await bcrypt.hash("Student2026!", 12);
  const student = await prisma.user.upsert({
    where: { email: "student@sofialanguages.com" },
    update: {},
    create: {
      fullName: "Youssef Benali",
      email: "student@sofialanguages.com",
      passwordHash: studentHash,
      phone: "+212 662 11 22 33",
      preferredLang: "fr",
      role: "STUDENT",
      isActive: true,
    },
  });

  // 2. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      brandName: "SOPHIA ASSOCIATION",
      contactPhone: "+212 725 99 60 50",
      whatsappNumber: "212725996050",
      locationText: "Centre Tinejdad, Errachidia, Morocco",
      instagramHandle: "sophia.association",
      facebookName: "Sophia Association",
      heroTitleEn: "Sophia Association — Academic Support & Foreign Languages",
      heroTitleFr: "Sophia Association — Soutien Scolaire & Langues Étrangères",
      heroTitleAr: "جمعية صوفيا — مركز للدعم المدرسي واللغات الأجنبية",
      heroSubtitleEn:
        "Based in Centre Tinejdad (Errachidia region, Morocco). Our goal is to develop your academic and linguistic abilities in a motivating and enjoyable environment.",
      heroSubtitleFr:
        "Basé à Centre Tinejdad (région d'Errachidia, Maroc). Notre objectif est de développer vos compétences scolaires et linguistiques dans un environnement motivant et agréable.",
      heroSubtitleAr:
        "مركز للدعم المدرسي واللغات الأجنبية بمركز تنجداد (إقليم الرشيدية). هدفنا تطوير قدراتكم الدراسية واللغوية في بيئة محفزة وممتعة.",
      sofiaBioEn:
        "Welcome to Sophia Association (Centre Tinejdad, Errachidia)! Led by Sofia, our academy is a dedicated center for school tutoring (Soutien Scolaire) and foreign languages (French, English, Spanish, and German), alongside cultural activities and educational events. Our goal is to develop your academic and linguistic abilities in a motivating and enjoyable environment.",
      sofiaBioFr:
        "Bienvenue à Sophia Association (Centre Tinejdad, Errachidia) ! Dirigé par Sofia, notre centre est dédié au soutien scolaire et aux langues étrangères (français, anglais, espagnol et allemand), enrichi par des activités et événements éducatifs. Notre objectif est de développer vos compétences dans un environnement motivant et agréable.",
      sofiaBioAr:
        "مرحباً بكم في جمعية صوفيا للدعم المدرسي واللغات (مركز تنجداد، إقليم الرشيدية)! بإشراف الأستاذة صوفيا، نقدم برامج متكاملة في الدعم المدرسي واللغات الأجنبية (الفرنسية، الإنجليزية، الإسبانية، والألمانية) إلى جانب الأنشطة والمناسبات التربوية. هدفنا تطوير قدراتكم الدراسية واللغوية في بيئة محفزة وممتعة.",
    },
    create: {
      id: "default",
      brandName: "SOPHIA ASSOCIATION",
      sloganEn: "Learn Languages. Open New Worlds.",
      sloganFr: "Apprenez des langues. Ouvrez de nouveaux mondes.",
      sloganAr: "تعلّم اللغات. افتح عوالم جديدة.",
      heroTitleEn: "Sophia Association — Academic Support & Foreign Languages",
      heroTitleFr: "Sophia Association — Soutien Scolaire & Langues Étrangères",
      heroTitleAr: "جمعية صوفيا — مركز للدعم المدرسي واللغات الأجنبية",
      heroSubtitleEn:
        "Based in Centre Tinejdad (Errachidia region, Morocco). Our goal is to develop your academic and linguistic abilities in a motivating and enjoyable environment.",
      heroSubtitleFr:
        "Basé à Centre Tinejdad (région d'Errachidia, Maroc). Notre objectif est de développer vos compétences scolaires et linguistiques dans un environnement motivant et agréable.",
      heroSubtitleAr:
        "مركز للدعم المدرسي واللغات الأجنبية بمركز تنجداد (إقليم الرشيدية). هدفنا تطوير قدراتكم الدراسية واللغوية في بيئة محفزة وممتعة.",
      sofiaBioEn:
        "Welcome to Sophia Association (Centre Tinejdad, Errachidia)! Led by Sofia, our academy is a dedicated center for school tutoring (Soutien Scolaire) and foreign languages (French, English, Spanish, and German), alongside cultural activities and educational events. Our goal is to develop your academic and linguistic abilities in a motivating and enjoyable environment.",
      sofiaBioFr:
        "Bienvenue à Sophia Association (Centre Tinejdad, Errachidia) ! Dirigé par Sofia, notre centre est dédié au soutien scolaire et aux langues étrangères (français, anglais, espagnol et allemand), enrichi par des activités et événements éducatifs. Notre objectif est de développer vos compétences dans un environnement motivant et agréable.",
      sofiaBioAr:
        "مرحباً بكم في جمعية صوفيا للدعم المدرسي واللغات (مركز تنجداد، إقليم الرشيدية)! بإشراف الأستاذة صوفيا، نقدم برامج متكاملة في الدعم المدرسي واللغات الأجنبية (الفرنسية، الإنجليزية، الإسبانية، والألمانية) إلى جانب الأنشطة والمناسبات التربوية. هدفنا تطوير قدراتكم الدراسية واللغوية في بيئة محفزة وممتعة.",
      methodologyEn:
        "1. Diagnostic & Personalized Path: Every learner starts at their true level (Beginner, Intermediate, Advanced).\n2. Active Speaking Practice: Live 1-on-1 or small-group sessions focused on real-life fluency.\n3. Structured Video Library: Watch & re-watch recorded lessons with downloadable guides and exercises.\n4. School Support & Activities: Academic tutoring, workshops, and verified completion certificates.",
      methodologyFr:
        "1. Diagnostic & Parcours Personnalisé : Chaque apprenant démarre à son vrai niveau (Débutant, Intermédiaire, Avancé).\n2. Pratique Orale Active : Sessions en direct axées sur la fluidité réelle.\n3. Vidéothèque Structurée : Leçons enregistrées avec fiches téléchargeables et exercices.\n4. Soutien Scolaire & Activités : Accompagnement scolaire, ateliers et certificats de réussite.",
      methodologyAr:
        "1. تشخيص ومسار مخصص: يبدأ كل متعلم من مستواه الحقيقي (مبتدئ، متوسط، متقدم).\n2. ممارسة شفهية نشطة: حصص مباشرة تركز على الطلاقة في مواقف الحياة الواقعية.\n3. مكتبة فيديو منظمة: دروس مسجلة مع ملخصات قابلة للتحميل وتمارين تطبيقية.\n4. الدعم المدرسي والأنشطة: مواكبة دراسية، أنشطة ومناسبات، وشهادات إتمام.",
      contactEmail: "contact@sofialanguages.com",
      contactPhone: "+212 725 99 60 50",
      whatsappNumber: "212725996050",
      locationText: "Centre Tinejdad, Errachidia, Morocco",
      instagramHandle: "sophia.association",
      facebookName: "Sophia Association",
      defaultLivePriceMad: 150,
      paymentInstructionsEn:
        "Bank Transfer (CIH / Attijariwafa Bank), Cash Plus / Wafacash, or in-person at Centre Tinejdad. Contact Sofia on WhatsApp (07 25 99 60 50) after booking to confirm access.",
      paymentInstructionsFr:
        "Virement bancaire (CIH / Attijariwafa Bank), Cash Plus / Wafacash ou sur place à Centre Tinejdad. Contactez Sofia sur WhatsApp (07 25 99 60 50) après votre réservation.",
      paymentInstructionsAr:
        "تحويل بنكي (CIH أو التجاري وفا بنك) أو Cash Plus / Wafacash أو مباشرة بمركز تنجداد. تواصل مع صوفيا عبر واتساب (07 25 99 60 50) بعد الحجز لتأكيد التفعيل.",
      paymentGatewayEnabled: false,
    },
  });

  // 3. Four Language Programs
  const languagesData = [
    {
      slug: "french",
      code: "fr",
      nameEn: "French",
      nameFr: "Français",
      nameAr: "الفرنسية",
      descriptionEn:
        "Master academic, professional, and everyday French—from foundational pronunciation and grammar to fluent DELF/DALF and business communication.",
      descriptionFr:
        "Maîtrisez le français académique, professionnel et quotidien — de la prononciation et grammaire de base jusqu'à la fluidité DELF/DALF et professionnelle.",
      descriptionAr:
        "أتقن اللغة الفرنسية الأكاديمية والمهنية واليومية — من النطق والقواعد الأساسية إلى الطلاقة والتحضير لاجتياز اختبارات DELF/DALF.",
      objectivesEn:
        "Build clear pronunciation and natural everyday fluency\nMaster French verb tenses, sentence structure, and writing\nPrepare effectively for TCF, DELF, and DALF exams\nCommunicate confidently in university and workplace interviews",
      objectivesFr:
        "Acquérir une prononciation claire et une aisance orale naturelle\nMaîtriser la conjugaison, la syntaxe et la rédaction professionnelle\nPréparer efficacement les examens TCF, DELF et DALF\nCommuniquer avec assurance en entretien universitaire et professionnel",
      objectivesAr:
        "بناء نطق سليم وطلاقة طبيعية في المحادثة اليومية\nإتقان الأزمنة وبناء الجمل والكتابة الأكاديمية والمهنية\nالتحضير الفعال لاجتياز اختبارات TCF و DELF و DALF\nالتواصل بثقة في المقابلات الجامعية والمهنية",
      accentColor: "#6D28D9",
      flagCode: "FR",
      displayOrder: 1,
    },
    {
      slug: "english",
      code: "en",
      nameEn: "English",
      nameFr: "Anglais",
      nameAr: "الإنجليزية",
      descriptionEn:
        "Unlock global opportunities with practical spoken English, international business vocabulary, and structured IELTS & academic preparation.",
      descriptionFr:
        "Ouvrez-vous au monde grâce à l'anglais parlé pratique, au vocabulaire des affaires internationales et à la préparation IELTS et académique.",
      descriptionAr:
        "افتح آفاقاً عالمية عبر الإنجليزية العملية للمحادثة، ومفردات الأعمال الدولية، والتحضير المنهجي لاختبار IELTS والدراسة بالخارج.",
      objectivesEn:
        "Speak English fluently without hesitation in daily and travel contexts\nExpand active vocabulary and master natural idioms\nImprove listening comprehension with diverse international accents\nExcel in IELTS speaking, writing, and job interviews",
      objectivesFr:
        "Parler anglais avec fluidité sans hésitation au quotidien\nEnrichir son vocabulaire actif et les expressions idiomatiques\nAméliorer la compréhension orale avec différents accents\nRéussir l'IELTS et les entretiens d'embauche internationaux",
      objectivesAr:
        "التحدث بالإنجليزية بطلاقة ودون تردد في الحياة اليومية والسفر\nتوسيع الرصيد اللغوي وإتقان التعابير الاصطلاحية\nتطوير مهارة الاستماع لمختلف اللهجات العالمية\nالتفوق في اختبار IELTS ومقابلات العمل الدولية",
      accentColor: "#1E3A8A",
      flagCode: "GB",
      displayOrder: 2,
    },
    {
      slug: "spanish",
      code: "es",
      nameEn: "Spanish",
      nameFr: "Espagnol",
      nameAr: "الإسبانية",
      descriptionEn:
        "Discover the warmth and precision of Spanish—tailored for Moroccan and international learners aiming for study, travel, or DELE certification.",
      descriptionFr:
        "Découvrez la richesse de l'espagnol — conçu pour les apprenants visant les études en Espagne, les voyages ou la certification DELE.",
      descriptionAr:
        "اكتشف جمال ودقة اللغة الإسبانية — برنامج مصمم للطلبة والمسافرين والراغبين في الدراسة بإسبانيا أو اجتياز شهادة DELE.",
      objectivesEn:
        "Hold confident conversations from your very first weeks\nDistinguish ser/estar, past tenses, and subjunctive clearly\nPrepare for university life in Spain and DELE A1-C1 exams\nExplore Hispanic culture, media, and professional etiquette",
      objectivesFr:
        "Tenir des conversations dès les premières semaines\nMaîtriser ser/estar, les temps du passé et le subjonctif\nPréparer les études en Espagne et les examens DELE\nDécouvrir la culture hispanique et la communication professionnelle",
      objectivesAr:
        "إجراء محادثات واثقة منذ الأسابيع الأولى\nإتقان الفروق النحوية والأزمنة الماضية وصيغة الشرط\nالتحضير للدراسة في إسبانيا واختبارات DELE\nالتعرف على الثقافة الإسبانية وآداب التواصل المهني",
      accentColor: "#B45309",
      flagCode: "ES",
      displayOrder: 3,
    },
    {
      slug: "german",
      code: "de",
      nameEn: "German",
      nameFr: "Allemand",
      nameAr: "الألمانية",
      descriptionEn:
        "Structured, step-by-step German designed for students and professionals preparing for Ausbildung, university admission, or Goethe-Zertifikat.",
      descriptionFr:
        "Un allemand structuré étape par étape, idéal pour les étudiants et professionnels visant l'Ausbildung, l'université ou le Goethe-Zertifikat.",
      descriptionAr:
        "تعلم الألمانية بخطوات منهجية واضحة، موجه خصيصاً للطلبة والمهنيين المقبلين على التكوين المهني (Ausbildung) أو الدراسة أو شهادة Goethe.",
      objectivesEn:
        "Demystify German cases (Nominativ, Akkusativ, Dativ, Genitiv)\nBuild accurate sentence order and everyday speaking confidence\nPrepare systematically for Goethe-Zertifikat A1 to B2\nMaster interview and workplace communication for Germany",
      objectivesFr:
        "Maîtriser les déclinaisons allemandes de façon claire et logique\nConstruire des phrases correctes et gagner en aisance orale\nPréparer systématiquement le Goethe-Zertifikat A1 à B2\nRéussir les entretiens professionnels et d'Ausbildung",
      objectivesAr:
        "فهم وإتقان حالات الإعراب الألمانية بطريقة مبسطة ومنطقية\nبناء جمل سليمة واكتساب الثقة في التحدث اليومي\nالتحضير المنهجي لشهادات Goethe من A1 إلى B2\nالاستعداد لمقابلات العمل والتكوين المهني في ألمانيا",
      accentColor: "#0F766E",
      flagCode: "DE",
      displayOrder: 4,
    },
  ];

  const langMap = {};
  for (const lang of languagesData) {
    const record = await prisma.language.upsert({
      where: { slug: lang.slug },
      update: lang,
      create: lang,
    });
    langMap[lang.slug] = record;
  }

  // 4. Courses (3 levels per language = 12 courses)
  const levelTemplates = [
    {
      level: "BEGINNER",
      suffix: "beginner",
      titleEn: "Foundations & Essential Communication (A1-A2)",
      titleFr: "Fondations & Communication Essentielle (A1-A2)",
      titleAr: "الأساسيات والتواصل الأولي (A1-A2)",
      descEn:
        "Start from zero with clear pronunciation, core grammar, essential vocabulary, and guided speaking practice.",
      descFr:
        "Démarrez de zéro avec une prononciation claire, la grammaire de base, le vocabulaire essentiel et la pratique orale.",
      descAr:
        "ابدأ من الصفر مع نطق سليم وقواعد أساسية ومفردات يومية وتدريب موجه على التحدث.",
      priceMad: 0,
      isFree: true,
    },
    {
      level: "INTERMEDIATE",
      suffix: "intermediate",
      titleEn: "Fluency & Structured Expression (B1-B2)",
      titleFr: "Fluidité & Expression Structurée (B1-B2)",
      titleAr: "الطلاقة والتعبير المنظم (B1-B2)",
      descEn:
        "Bridge the gap to independent speaking, complex tenses, listening comprehension, and real-world debates.",
      descFr:
        "Passez à l'autonomie à l'oral, maîtrisez les temps complexes, la compréhension et l'argumentation.",
      descAr:
        "انتقل إلى الاستقلالية في التحدث، وإتقان الأزمنة المركبة، وفهم المسموع، والمناقشة.",
      priceMad: 450,
      isFree: false,
    },
    {
      level: "ADVANCED",
      suffix: "advanced",
      titleEn: "Mastery, Exams & Professional Excellence (C1)",
      titleFr: "Maîtrise, Examens & Excellence Professionnelle (C1)",
      titleAr: "الإتقان والامتحانات والتميز المهني (C1)",
      descEn:
        "Refine nuance, academic writing, executive communication, and high-score international exam strategies.",
      descFr:
        "Affinez la nuance, la rédaction académique, la communication professionnelle et la réussite aux examens.",
      descAr:
        "أتقن الدقة اللغوية، والكتابة الأكاديمية، والتواصل المهني، واستراتيجيات التفوق في الامتحانات الدولية.",
      priceMad: 650,
      isFree: false,
    },
  ];

  const createdCourses = [];
  for (const [slug, lang] of Object.entries(langMap)) {
    for (const tpl of levelTemplates) {
      const courseSlug = `${slug}-${tpl.suffix}`;
      const course = await prisma.course.upsert({
        where: { slug: courseSlug },
        update: {},
        create: {
          slug: courseSlug,
          languageId: lang.id,
          level: tpl.level,
          titleEn: `${lang.nameEn}: ${tpl.titleEn}`,
          titleFr: `${lang.nameFr} : ${tpl.titleFr}`,
          titleAr: `${lang.nameAr}: ${tpl.titleAr}`,
          descriptionEn: tpl.descEn,
          descriptionFr: tpl.descFr,
          descriptionAr: tpl.descAr,
          priceMad: tpl.priceMad,
          promoPriceMad: tpl.isFree ? null : tpl.priceMad - 50,
          isFree: tpl.isFree,
          isPublished: true,
          requiredCompletionPct: 80,
          requiredQuizScore: 70,
        },
      });
      createdCourses.push({ course, lang, level: tpl.level });
    }
  }

  // 5. Recorded Lessons & Quizzes for each course (if none exist yet)
  const sampleVideoUrls = [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  ];

  for (const { course, lang, level } of createdCourses) {
    const existingLessons = await prisma.recordedLesson.count({
      where: { courseId: course.id },
    });
    if (existingLessons === 0) {
      await prisma.recordedLesson.createMany({
        data: [
          {
            courseId: course.id,
            playlistName: "Module 1 — Core Foundations",
            orderIndex: 1,
            titleEn: `Lesson 1: Welcome & ${lang.nameEn} Sound System`,
            titleFr: `Leçon 1 : Bienvenue & Phonétique (${lang.nameFr})`,
            titleAr: `الدرس 1: الترحيب ونظام النطق (${lang.nameAr})`,
            descriptionEn: `Introduction to ${lang.nameEn} (${level.toLowerCase()}) pronunciation, rhythm, and daily greetings with Sofia.`,
            descriptionFr: `Introduction à la prononciation, au rythme et aux salutations en ${lang.nameFr} avec Sofia.`,
            descriptionAr: `مقدمة في النطق والإيقاع والتحيات اليومية باللغة ${lang.nameAr} مع الأستاذة صوفيا.`,
            videoUrl: sampleVideoUrls[0],
            durationMinutes: 14,
            documentUrl: "/resources/sofia-study-guide.txt",
            documentName: `${lang.nameEn}-${level}-Module1-Guide.txt`,
            exerciseTextEn:
              "Practice reading the 10 key phrases aloud twice, record yourself, and note 3 new vocabulary words in your notebook.",
            exerciseTextFr:
              "Lisez les 10 phrases clés à voix haute deux fois, enregistrez-vous et notez 3 nouveaux mots dans votre carnet.",
            exerciseTextAr:
              "تدرّب على قراءة العبارات العشر بصوت مرتفع مرتين، وسجّل صوتك، ودوّن 3 كلمات جديدة في دفترك.",
            isPublished: true,
            isFreePreview: true,
          },
          {
            courseId: course.id,
            playlistName: "Module 1 — Core Foundations",
            orderIndex: 2,
            titleEn: `Lesson 2: Essential Structures & Real Dialogues`,
            titleFr: `Leçon 2 : Structures Essentielles & Dialogues Réels`,
            titleAr: `الدرس 2: التراكيب الأساسية والحوارات الواقعية`,
            descriptionEn: `Build natural sentences and understand how native speakers structure everyday questions and answers.`,
            descriptionFr: `Construisez des phrases naturelles et comprenez comment poser et répondre aux questions du quotidien.`,
            descriptionAr: `كوّن جملاً طبيعية وتعلّم كيفية طرح الأسئلة والإجابة عنها في المواقف اليومية.`,
            videoUrl: sampleVideoUrls[1],
            durationMinutes: 18,
            documentUrl: "/resources/sofia-study-guide.txt",
            documentName: `${lang.nameEn}-${level}-Dialogues.txt`,
            exerciseTextEn:
              "Write a 6-line dialogue introducing yourself, your city, and your learning goals.",
            exerciseTextFr:
              "Rédigez un dialogue de 6 lignes pour vous présenter, parler de votre ville et de vos objectifs.",
            exerciseTextAr:
              "اكتب حواراً من 6 أسطر تقدّم فيه نفسك ومدينتك وأهدافك من تعلم اللغة.",
            isPublished: true,
            isFreePreview: level === "BEGINNER",
          },
          {
            courseId: course.id,
            playlistName: "Module 2 — Fluency & Practice",
            orderIndex: 3,
            titleEn: `Lesson 3: Active Listening & Practical Scenarios`,
            titleFr: `Leçon 3 : Compréhension Orale & Mises en Situation`,
            titleAr: `الدرس 3: الاستماع النشط والمواقف التطبيقية`,
            descriptionEn: `Train your ear with guided comprehension drills and practical role-play scenarios.`,
            descriptionFr: `Entraînez votre oreille avec des exercices de compréhension guidés et des jeux de rôle pratiques.`,
            descriptionAr: `درّب أذنك عبر تمارين استماع موجهة ومحاكاة لمواقف واقعية.`,
            videoUrl: sampleVideoUrls[2],
            durationMinutes: 22,
            exerciseTextEn:
              "Complete the module quiz after watching this lesson to test your comprehension and unlock your progress milestone.",
            exerciseTextFr:
              "Complétez le quiz du module après cette leçon pour valider vos acquis.",
            exerciseTextAr:
              "أنجز اختبار الوحدة بعد مشاهدة هذا الدرس للتحقق من استيعابك وتوثيق تقدمك.",
            isPublished: true,
            isFreePreview: false,
          },
        ],
      });
    }

    const existingQuiz = await prisma.quiz.count({
      where: { courseId: course.id },
    });
    if (existingQuiz === 0) {
      await prisma.quiz.create({
        data: {
          courseId: course.id,
          titleEn: `${lang.nameEn} (${level}) — Checkpoint Quiz`,
          titleFr: `${lang.nameFr} (${level}) — Quiz d'évaluation`,
          titleAr: `${lang.nameAr} (${level}) — اختبار التقييم`,
          descriptionEn: "Verify your understanding of key vocabulary, grammar, and communication.",
          descriptionFr: "Vérifiez votre maîtrise du vocabulaire, de la grammaire et de la communication.",
          descriptionAr: "تحقق من استيعابك للمفردات الأساسية والقواعد ومهارات التواصل.",
          passingScore: 70,
          isPublished: true,
          questions: {
            create: [
              {
                orderIndex: 1,
                questionEn: `What is the best daily habit to build fluency in ${lang.nameEn}?`,
                questionFr: `Quelle est la meilleure habitude quotidienne pour progresser en ${lang.nameFr} ?`,
                questionAr: `ما هي أفضل عادة يومية لاكتساب الطلاقة في اللغة ${lang.nameAr}؟`,
                optionsJson: JSON.stringify([
                  {
                    en: "Listening & speaking aloud for 15-20 minutes every day",
                    fr: "Écouter et parler à voix haute 15 à 20 minutes chaque jour",
                    ar: "الاستماع والتحدث بصوت مرتفع لمدة 15-20 دقيقة يومياً",
                  },
                  {
                    en: "Memorizing isolated word lists once a month",
                    fr: "Mémoriser des listes de mots isolés une fois par mois",
                    ar: "حفظ قوائم كلمات معزولة مرة واحدة في الشهر",
                  },
                  {
                    en: "Never practicing pronunciation",
                    fr: "Ne jamais pratiquer la prononciation",
                    ar: "عدم التدرب على النطق إطلاقاً",
                  },
                ]),
                correctIndex: 0,
                explanationEn: "Consistent daily active speaking and listening builds lasting fluency.",
                explanationFr: "La pratique quotidienne régulière de l'écoute et de l'oral crée une fluidité durable.",
                explanationAr: "الممارسة اليومية المنتظمة للاستماع والتحدث تبني طلاقة مستدامة.",
              },
              {
                orderIndex: 2,
                questionEn: `In Sofia's methodology, what follows every recorded lesson?`,
                questionFr: `Dans la méthode de Sofia, qu'est-ce qui suit chaque leçon enregistrée ?`,
                questionAr: `في منهجية صوفيا، ما الذي يلي كل درس مسجل؟`,
                optionsJson: JSON.stringify([
                  {
                    en: "Practical exercises and comprehension review",
                    fr: "Des exercices pratiques et une révision de compréhension",
                    ar: "تمارين تطبيقية ومراجعة الفهم",
                  },
                  {
                    en: "Skipping directly to the final exam",
                    fr: "Passer directement à l'examen final",
                    ar: "الانتقال مباشرة إلى الامتحان النهائي",
                  },
                  {
                    en: "Closing the platform without notes",
                    fr: "Fermer la plateforme sans prendre de notes",
                    ar: "إغلاق المنصة دون تدوين ملاحظات",
                  },
                ]),
                correctIndex: 0,
                explanationEn: "Active practice reinforces what you watch in each lesson.",
                explanationFr: "La mise en pratique renforce immédiatement ce que vous apprenez.",
                explanationAr: "التطبيق العملي يرسخ ما تعلمته في كل درس.",
              },
              {
                orderIndex: 3,
                questionEn: `Which time zone does SOFIA LANGUAGES use for live lessons?`,
                questionFr: `Quel fuseau horaire SOFIA LANGUAGES utilise-t-elle pour les cours en direct ?`,
                questionAr: `ما هو التوقيت الزمني المعتمد للدروس المباشرة في منصة صوفيا؟`,
                optionsJson: JSON.stringify([
                  {
                    en: "Africa/Casablanca (Morocco)",
                    fr: "Africa/Casablanca (Maroc)",
                    ar: "Africa/Casablanca (توقيت المغرب)",
                  },
                  {
                    en: "Pacific/Honolulu",
                    fr: "Pacific/Honolulu",
                    ar: "توقيت هاواي",
                  },
                  {
                    en: "Asia/Tokyo",
                    fr: "Asia/Tokyo",
                    ar: "توقيت طوكيو",
                  },
                ]),
                correctIndex: 0,
                explanationEn: "All live sessions are scheduled in Morocco's local time zone: Africa/Casablanca.",
                explanationFr: "Tous les cours en direct sont planifiés à l'heure locale du Maroc : Africa/Casablanca.",
                explanationAr: "تُبرمج جميع الدروس المباشرة بتوقيت المغرب المحلي: Africa/Casablanca.",
              },
            ],
          },
        },
      });
    }
  }

  // 6. Enroll demo student in French Beginner
  const frenchBeginner = await prisma.course.findUnique({
    where: { slug: "french-beginner" },
  });
  if (frenchBeginner) {
    await prisma.enrollment.upsert({
      where: {
        userId_courseId: { userId: student.id, courseId: frenchBeginner.id },
      },
      update: {},
      create: {
        userId: student.id,
        courseId: frenchBeginner.id,
        status: "ACTIVE",
        paymentStatus: "FREE",
      },
    });
  }

  // 7. Create upcoming AvailabilitySlots in Africa/Casablanca
  const slotCount = await prisma.availabilitySlot.count();
  if (slotCount === 0) {
    const now = new Date();
    const slots = [];
    const langSlugs = ["french", "english", "spanish", "german"];
    for (let dayOffset = 1; dayOffset <= 5; dayOffset++) {
      for (const hour of [10, 15, 18]) {
        const start = new Date(now);
        start.setDate(now.getDate() + dayOffset);
        start.setUTCHours(hour - 1, 0, 0, 0); // Casablanca is UTC+1
        const end = new Date(start.getTime() + 60 * 60 * 1000);
        const langSlug = langSlugs[(dayOffset + hour) % langSlugs.length];
        slots.push({
          languageId: langMap[langSlug].id,
          level: null, // open to any level
          startTime: start,
          endTime: end,
          priceMad: 150,
          isAvailable: true,
          notes: "1-on-1 Live Coaching (60 min)",
        });
      }
    }
    await prisma.availabilitySlot.createMany({ data: slots });
  }

  // 8. Testimonials
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          studentName: "Salma K.",
          roleOrCity: "Errachidia • Medical Student",
          quoteEn:
            "Sofia helped me go from hesitant French to passing my university oral interviews with confidence. Her patience and structured method make all the difference.",
          quoteFr:
            "Sofia m'a aidée à passer d'un français hésitant à réussir mes entretiens universitaires avec confiance. Sa patience et sa méthode font toute la différence.",
          quoteAr:
            "ساعدتني الأستاذة صوفيا على الانتقال من التردد في الفرنسية إلى اجتياز مقابلاتي الجامعية بثقة تامة. صبرها ومنهجيتها يصنعان الفارق.",
          rating: 5,
          isPublished: true,
        },
        {
          studentName: "Amine T.",
          roleOrCity: "Meknes • Software Engineer",
          quoteEn:
            "The combination of recorded lessons I can replay anytime and live speaking sessions with Sofia transformed my business English in just two months.",
          quoteFr:
            "La combinaison des leçons enregistrées et des sessions en direct avec Sofia a transformé mon anglais professionnel en deux mois.",
          quoteAr:
            "الجمع بين الدروس المسجلة وحصص التحدث المباشرة مع صوفيا طوّر لغتي الإنجليزية المهنية بشكل ملموس خلال شهرين فقط.",
          rating: 5,
          isPublished: true,
        },
        {
          studentName: "Nadia M.",
          roleOrCity: "Rabat • Ausbildung Applicant",
          quoteEn:
            "German grammar finally made sense! Sofia's explanations in French, Arabic, and German helped me pass my Goethe B1 exam on the first try.",
          quoteFr:
            "La grammaire allemande est enfin devenue logique ! Les explications de Sofia m'ont permis de réussir le Goethe B1 du premier coup.",
          quoteAr:
            "أصبحت قواعد الألمانية واضحة أخيراً! شروحات صوفيا ساعدتني على اجتياز امتحان Goethe B1 من المحاولة الأولى.",
          rating: 5,
          isPublished: true,
        },
      ],
    });
  }

  // 9. FAQs
  const faqCount = await prisma.faqItem.count();
  if (faqCount === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          orderIndex: 1,
          questionEn: "How do live online lessons work?",
          questionFr: "Comment fonctionnent les cours en direct ?",
          questionAr: "كيف تعمل الدروس المباشرة عبر الإنترنت؟",
          answerEn:
            "Choose your language, level, and an available time slot in Morocco time (Africa/Casablanca). Once Sofia approves your booking, your Google Meet or Zoom link appears directly in your student dashboard.",
          answerFr:
            "Choisissez votre langue, votre niveau et un créneau disponible à l'heure du Maroc (Africa/Casablanca). Dès que Sofia valide votre demande, le lien Google Meet ou Zoom apparaît dans votre tableau de bord.",
          answerAr:
            "اختر اللغة والمستوى والموعد المناسب بتوقيت المغرب (Africa/Casablanca). بمجرد موافقة صوفيا على الحجز، سيظهر رابط Google Meet أو Zoom مباشرة في لوحة الطالب الخاصة بك.",
          isPublished: true,
        },
        {
          orderIndex: 2,
          questionEn: "Can I watch recorded courses at my own pace?",
          questionFr: "Puis-je suivre les cours enregistrés à mon rythme ?",
          questionAr: "هل يمكنني مشاهدة الدروس المسجلة بالسرعة التي تناسبني؟",
          answerEn:
            "Yes! Enrolled students can watch recorded lessons anytime, download study guides, complete exercises, and resume from where they left off.",
          answerFr:
            "Oui ! Les étudiants inscrits peuvent visionner les leçons à tout moment, télécharger les supports, faire les exercices et reprendre là où ils se sont arrêtés.",
          answerAr:
            "نعم! يمكن للطلاب المسجلين مشاهدة الدروس في أي وقت، وتحميل الملخصات، وإنجاز التمارين، واستئناف المشاهدة من آخر نقطة توقفوا عندها.",
          isPublished: true,
        },
        {
          orderIndex: 3,
          questionEn: "How do I receive a certificate?",
          questionFr: "Comment obtenir un certificat ?",
          questionAr: "كيف أحصل على شهادة إتمام الدورة؟",
          answerEn:
            "Complete the required percentage of lessons in your course and pass the course quiz. You can then generate and download your verified certificate with a unique reference code.",
          answerFr:
            "Complétez le pourcentage requis de leçons et réussissez le quiz du cours. Vous pourrez ensuite générer et télécharger votre certificat officiel avec son code unique.",
          answerAr:
            "أكمل النسبة المطلوبة من دروس الدورة واجتز الاختبار بنجاح، وبعدها يمكنك استخراج وتحميل شهادتك برقم مرجعي فريد.",
          isPublished: true,
        },
        {
          orderIndex: 4,
          questionEn: "How do payments work in Morocco?",
          questionFr: "Comment s'effectue le paiement au Maroc ?",
          questionAr: "كيف تتم عملية الدفع في المغرب؟",
          answerEn:
            "Beginner foundation courses include free access. For paid courses or live coaching, Sofia provides simple bank transfer or Cash Plus / Wafacash instructions after your request.",
          answerFr:
            "Les cours d'initiation incluent un accès gratuit. Pour les programmes payants ou les cours en direct, Sofia vous transmet des instructions simples (virement ou Cash Plus / Wafacash).",
          answerAr:
            "تتضمن دورات المبتدئين وصولاً مجانياً. وبالنسبة للدورات المدفوعة أو الحصص المباشرة، توفر صوفيا تعليمات واضحة للتحويل البنكي أو Cash Plus / Wafacash.",
          isPublished: true,
        },
      ],
    });
  }

  // 10. Welcome notification for demo student
  const notifCount = await prisma.notification.count({
    where: { userId: student.id },
  });
  if (notifCount === 0) {
    await prisma.notification.create({
      data: {
        userId: student.id,
        type: "REGISTRATION",
        titleEn: "Welcome to SOFIA LANGUAGES!",
        titleFr: "Bienvenue chez SOFIA LANGUAGES !",
        titleAr: "مرحباً بك في أكاديمية صوفيا للغات!",
        messageEn:
          "Your student account is ready. Explore your French Beginner course or book a live session with Sofia.",
        messageFr:
          "Votre compte étudiant est prêt. Explorez votre cours de Français Débutant ou réservez une séance en direct avec Sofia.",
        messageAr:
          "حسابك جاهز الآن. ابدأ استكشاف دورة الفرنسية للمبتدئين أو احجز حصة مباشرة مع صوفيا.",
        linkUrl: "/dashboard",
      },
    });
  }

  console.log("Seed completed successfully!");
  console.log("Admin:", admin.email);
  console.log("Demo Student:", student.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
