export const SUPPORTED_LOCALES = ['fr', 'ar-TN', 'en'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export interface TranslationBundle {
  localeLabel: string;
  appTitle: string;
  offlineBanner: string;
  common: {
    loading: string;
    retry: string;
    loadError: string;
    noResults: string;
  };
  nav: {
    home: string;
    triage: string;
    cases: string;
    appointments: string;
    prescriptions: string;
    profile: string;
    queue: string;
    about: string;
  };
  auth: {
    title: string;
    subtitle: string;
    patientRole: string;
    doctorRole: string;
    signOut: string;
    syntheticNotice: string;
  };
  disclaimers: {
    notMedicalDevice: string;
    noDiagnosis: string;
    doctorInLoop: string;
    noRealPatient: string;
    dataProtection: string;
  };
  emergency: {
    samuLabel: string;
    callSamu: string;
    policeLabel: string;
    civilProtectionLabel: string;
    urgentTitle: string;
    clinicianPendingNote: string;
  };
  triage: {
    voiceHeading: string;
    recordStart: string;
    recordStop: string;
    localOnlyVoiceNote: string;
    textFallbackHeading: string;
    textPlaceholder: string;
    followUpHeading: string;
    submitButton: string;
    confirmHeading: string;
    confirmInstructions: string;
    confirmButton: string;
    imagingHeading: string;
    pickImageButton: string;
    reuploadBanner: string;
    reuploadButton: string;
    retrainHandoffNote: string;
  };
  report: {
    urgencyHeading: string;
    possibleCausesHeading: string;
    findingsHeading: string;
    partialWarning: string;
    confidenceLabel: string;
    lowConfidenceHumanNote: string;
    gradCamHeading: string;
    gradCamLimitation: string;
    retryButton: string;
    reviewedByLabel: string;
  };
  doctor: {
    queueHeading: string;
    emptyQueue: string;
    validateHeading: string;
    finalLabelPlaceholder: string;
    signaturePlaceholder: string;
    validateButton: string;
    rejectButton: string;
    rejectReasonPlaceholder: string;
    l5ViewerNote: string;
  };
  about: {
    title: string;
    attributionHeading: string;
    modelsHeading: string;
    noHardcodedModel: string;
    datasetsAttributionPending: string;
  };
  voiceAssistant: {
    heroTitle: string;
    heroSubtitle: string;
    greeting: string;
    idlePrompt: string;
    listeningStatus: string;
    thinkingStatus: string;
    speakingStatus: string;
    emergencyStatus: string;
    tapToTalk: string;
    tapToStop: string;
    tapToInterrupt: string;
    handsFreeLabel: string;
    speakerOn: string;
    speakerMuted: string;
    cancelLabel: string;
    resetLabel: string;
    voiceModeTab: string;
    textModeTab: string;
    imagingModeTab: string;
    reportModeTab: string;
    interimPlaceholder: string;
    confirmOrSayYes: string;
    micUnavailableFallback: string;
    permissionDenied: string;
    quickExamplesLabel: string;
    sampleMild: string;
    sampleFollowUp: string;
    sampleEmergency: string;
  };
  amena: {
    splashSubtitle: string;
    onboardingBookTitle: string;
    onboardingBookBody: string;
    onboardingRxTitle: string;
    onboardingRxBody: string;
    next: string;
    skip: string;
    tourLink: string;
    welcomeHeadline: string;
    welcomeSubtitle: string;
    createAccount: string;
    alreadyHaveAccount: string;
    termsFooter: string;
    loginTitle: string;
    loginSubtitle: string;
    handleLabel: string;
    handlePlaceholder: string;
    passwordLabel: string;
    forgotPassword: string;
    signIn: string;
    signInOtp: string;
    newToAmena: string;
    registerTitle: string;
    registerSubtitle: string;
    fullNameLabel: string;
    phoneLabel: string;
    otpInfoBanner: string;
    otpTitle: string;
    otpSubtitlePrefix: string;
    otpResend: string;
    otpVerifyButton: string;
    otpEditLink: string;
    homeGreeting: string;
    nextVisitEyebrow: string;
    reschedule: string;
    viewDetails: string;
    bookVisit: string;
    findDoctor: string;
    rxToPharmacy: string;
    upcoming: string;
    seeAll: string;
    rxInProgress: string;
    emptyVisitsTitle: string;
    emptyVisitsBody: string;
    bookAppointment: string;
    notificationsTitle: string;
    markAllRead: string;
    todayGroup: string;
    earlierGroup: string;
    findDoctorTitle: string;
    searchDoctorsTitle: string;
    searchPlaceholder: string;
    recentSearches: string;
    nextAvailableHeading: string;
    doctorProfileTitle: string;
    experienceLabel: string;
    patientsLabel: string;
    ratingLabel: string;
    aboutDoctorHeading: string;
    servicesHeading: string;
    chooseTimeTitle: string;
    rescheduleTitle: string;
    inClinic: string;
    homeVisit: string;
    urgentCheckNote: string;
    cancelVisitTitle: string;
    cancelVisitBody: string;
    keepVisit: string;
    cancelVisitAction: string;
    appointmentsTitle: string;
    pastVisitsTitle: string;
    prescriptionsTitle: string;
    prescriptionBanner: string;
    prescriptionDetailTitle: string;
    sendToPharmacyTitle: string;
    choosePharmacy: string;
    pharmacyPayNote: string;
    sendPrescription: string;
    downloadPdf: string;
    expiredBannerTitle: string;
    expiredBannerBody: string;
    requestRenewal: string;
    backToPrescriptions: string;
    verifyRxTitle: string;
    scanCodeTitle: string;
    scanCodeSubtitle: string;
    verifyCodeAction: string;
    profileTitle: string;
    accountSection: string;
    preferencesSection: string;
    supportSection: string;
    personalDetails: string;
    paymentMethods: string;
    myDocuments: string;
    notificationsPref: string;
    languagePref: string;
    securityOtp: string;
    helpCenterSafety: string;
    replayTour: string;
    logOut: string;
  };
}

const TRANSLATIONS: Record<AppLocale, TranslationBundle> = {
  fr: {
    localeLabel: 'Français',
    appTitle: 'MedTriage-TN',
    offlineBanner: 'Hors ligne : les modifications ne sont pas envoyées ; vos données saisies restent prêtes pour réessayer.',
    common: {
      loading: 'Chargement…',
      retry: 'Réessayer',
      loadError: 'Impossible de charger. Vérifiez votre connexion, puis réessayez.',
      noResults: 'Aucun résultat.',
    },
    nav: {
      home: 'Accueil',
      triage: 'Triage',
      cases: 'Dossiers',
      appointments: 'Rendez-vous',
      prescriptions: 'Ordonnances',
      profile: 'Profil',
      queue: 'File Médecin',
      about: 'À propos',
    },
    auth: {
      title: 'Accès prototype MedTriage-TN',
      subtitle: 'Choisissez un rôle synthétique (jeton JWT stocké de manière sécurisée)',
      patientRole: 'Continuer comme Patient',
      doctorRole: 'Continuer comme Médecin',
      signOut: 'Changer de rôle',
      syntheticNotice: 'Environnement synthétique uniquement : aucune donnée réelle de patient ni PII.',
    },
    disclaimers: {
      notMedicalDevice: 'Prototype d’étude et de démonstration — pas un dispositif médical.',
      noDiagnosis: 'Ne fournit jamais de diagnostic ni de prescription ou posologie.',
      doctorInLoop: 'Un médecin reste toujours dans la boucle pour valider chaque rapport.',
      noRealPatient: 'Aucune donnée réelle de patient autorisée (données synthétiques uniquement).',
      dataProtection: 'Protection des données (Loi tunisienne 2004-63 / INPDP — vérification requise, non un avis juridique).',
    },
    emergency: {
      samuLabel: 'Urgence SAMU 190',
      callSamu: 'Appeler SAMU 190',
      policeLabel: 'Police 197',
      civilProtectionLabel: 'Protection civile 198',
      urgentTitle: 'Alerte d’urgence — Contactez immédiatement les secours',
      clinicianPendingNote: 'Numéro configurable (validation clinicien : en attente)',
    },
    triage: {
      voiceHeading: 'Saisie vocale (Derja / Français)',
      recordStart: 'Démarrer l’enregistrement',
      recordStop: 'Arrêter l’enregistrement',
      localOnlyVoiceNote: 'Audio local uniquement : aucun audio brut envoyé sans confirmation explicite.',
      textFallbackHeading: 'Saisie texte (solution de repli)',
      textPlaceholder: 'Décrivez les symptômes synthétiques en français ou derja…',
      followUpHeading: 'Questions de suivi',
      submitButton: 'Envoyer au triage',
      confirmHeading: 'Confirmer ou modifier la transcription',
      confirmInstructions: 'Vérifiez le texte avant l’analyse (confirmation obligatoire).',
      confirmButton: 'Confirmer la transcription',
      imagingHeading: 'Imagerie (repli / vérification)',
      pickImageButton: 'Sélectionner une image synthétique',
      reuploadBanner: 'Nouvelle image requise',
      reuploadButton: 'Demander un nouvel envoi',
      retrainHandoffNote: 'Flux S5-08 : seuls les cas validés par un médecin alimentent le réentraînement.',
    },
    report: {
      urgencyHeading: 'Niveau d’urgence',
      possibleCausesHeading: 'Causes possibles à discuter avec un médecin',
      findingsHeading: 'Éléments à examiner par le médecin',
      partialWarning: 'Résultat partiel : le triage reste disponible avec avertissement.',
      confidenceLabel: 'Confiance calibrée',
      lowConfidenceHumanNote: 'Confiance faible : routé vers une revue humaine par un médecin.',
      gradCamHeading: 'Carte de chaleur Grad-CAM (aide visuelle)',
      gradCamLimitation: 'Trained on public 2D slices from a few sources; not clinically validated.',
      retryButton: 'Réessayer manuellement',
      reviewedByLabel: 'Relu par',
    },
    doctor: {
      queueHeading: 'File de révision médecin',
      emptyQueue: 'Aucun dossier en attente de validation.',
      validateHeading: 'Validation médecin (DOCTOR_REVIEW → VALIDATED)',
      finalLabelPlaceholder: 'Libellé final validé par le médecin (pas de prescription)',
      signaturePlaceholder: 'Jeton de signature opaque (sans nom réel)',
      validateButton: 'Valider et signer',
      rejectButton: 'Renvoyer pour suivi',
      rejectReasonPlaceholder: 'Motif synthétique de renvoi',
      l5ViewerNote: 'Visionneuse allégée (L5) : affichage standard sans fenêtrage ni côte-à-côte.',
    },
    about: {
      title: 'À propos & Attributions',
      attributionHeading: 'Attributions datasets & licences (DATASETS §9)',
      modelsHeading: 'Registre des modèles actifs',
      noHardcodedModel: 'Aucun modèle codé en dur : versions fournies par le registre.',
      datasetsAttributionPending: 'Licences et attributions complètes en attente de vérification humaine (S0-11).',
    },
    voiceAssistant: {
      heroTitle: 'Assistant Vocal MedTriage-TN',
      heroSubtitle: 'Parlez naturellement en Derja, Français ou Anglais · Toujours relu par un médecin',
      greeting: 'Bonjour, je suis votre assistant vocal de triage. Décrivez vos symptômes à voix haute en derja, français ou anglais.',
      idlePrompt: 'Appuyez pour parler',
      listeningStatus: 'J’écoute…',
      thinkingStatus: 'Analyse sécurisée…',
      speakingStatus: 'Je parle…',
      emergencyStatus: 'URGENCE · SAMU 190',
      tapToTalk: 'Appuyez pour parler',
      tapToStop: 'Terminer',
      tapToInterrupt: 'Appuyez pour interrompre',
      handsFreeLabel: 'Mains libres',
      speakerOn: 'Voix activée',
      speakerMuted: 'Voix coupée',
      cancelLabel: 'Annuler',
      resetLabel: 'Nouveau dialogue',
      voiceModeTab: 'Parler',
      textModeTab: 'Texte',
      imagingModeTab: 'Imagerie',
      reportModeTab: 'Rapport',
      interimPlaceholder: 'Parlez maintenant…',
      confirmOrSayYes: 'Dites « Oui, confirmer » ou appuyez ci-dessous',
      micUnavailableFallback: 'Reconnaissance vocale native indisponible ici : utilisez les exemples ou la saisie texte.',
      permissionDenied: 'Permission micro refusée. Utilisez la saisie texte ci-dessous.',
      quickExamplesLabel: 'Exemples rapides (synthétiques)',
      sampleMild: 'J’ai de la fièvre et une toux légère',
      sampleFollowUp: 'Depuis 2 jours, sans douleur thoracique',
      sampleEmergency: 'Douleur thoracique et essoufflement',
    },
    amena: {
      splashSubtitle: 'v1.0 · propulsé par amena API',
      onboardingBookTitle: 'Réservez en quelques secondes',
      onboardingBookBody: 'Choisissez votre médecin, sélectionnez un créneau, terminé.',
      onboardingRxTitle: 'Suivi & ordonnances signées',
      onboardingRxBody: 'Conservez vos ordonnances signées par le médecin et vos rapports de triage.',
      next: 'Suivant',
      skip: 'Passer',
      tourLink: 'Voir la visite guidée',
      welcomeHeadline: 'Vos soins, en un geste.',
      welcomeSubtitle: 'Réservez vos visites, suivez vos dossiers et ne manquez aucun suivi.',
      createAccount: 'Créer un compte',
      alreadyHaveAccount: 'J’ai déjà un compte',
      termsFooter: 'En continuant, vous acceptez nos conditions et la politique de confidentialité.',
      loginTitle: 'Bon retour',
      loginSubtitle: 'Connectez-vous avec votre identifiant synthétique enregistré.',
      handleLabel: 'Identifiant / Email synthétique',
      handlePlaceholder: 'patient-synthetic-0001',
      passwordLabel: 'Mot de passe',
      forgotPassword: 'Mot de passe oublié ?',
      signIn: 'Se connecter',
      signInOtp: 'Connexion par code unique',
      newToAmena: 'Nouveau sur amena ? Créer un compte',
      registerTitle: 'Créer votre compte',
      registerSubtitle: 'Réservez avec les cliniques Amena et suivez vos rapports signés.',
      fullNameLabel: 'Nom complet (synthétique)',
      phoneLabel: 'Numéro de téléphone',
      otpInfoBanner: 'Un code à 6 chiffres est généré pour vérifier votre compte avant de réserver.',
      otpTitle: 'Saisissez votre code',
      otpSubtitlePrefix: 'Code à 6 chiffres envoyé à',
      otpResend: 'Renvoyer le code',
      otpVerifyButton: 'Vérifier le compte',
      otpEditLink: 'Modifier mes informations',
      homeGreeting: 'Bonjour',
      nextVisitEyebrow: 'PROCHAINE VISITE · AUJOURD’HUI',
      reschedule: 'Reprogrammer',
      viewDetails: 'Voir détails',
      bookVisit: 'Prendre RDV',
      findDoctor: 'Médecins',
      rxToPharmacy: 'Pharmacie',
      upcoming: 'À venir',
      seeAll: 'Tout voir',
      rxInProgress: 'Suivi en cours',
      emptyVisitsTitle: 'Aucun rendez-vous',
      emptyVisitsBody: 'Réservez votre première visite avec un médecin Amena.',
      bookAppointment: 'Prendre rendez-vous',
      notificationsTitle: 'Notifications',
      markAllRead: 'Tout marquer lu',
      todayGroup: 'AUJOURD’HUI',
      earlierGroup: 'PLUS TÔT',
      findDoctorTitle: 'Prendre rendez-vous',
      searchDoctorsTitle: 'Recherche',
      searchPlaceholder: 'Rechercher un médecin ou spécialité…',
      recentSearches: 'Recherches récentes',
      nextAvailableHeading: 'Prochaines disponibilités',
      doctorProfileTitle: 'Profil médecin',
      experienceLabel: 'Expérience',
      patientsLabel: 'Patients',
      ratingLabel: 'Note',
      aboutDoctorHeading: 'À propos',
      servicesHeading: 'Services & tarifs',
      chooseTimeTitle: 'Choisir un horaire',
      rescheduleTitle: 'Reprogrammer la visite',
      inClinic: 'En clinique',
      homeVisit: 'Visite à domicile',
      urgentCheckNote: 'Symptômes urgents ? Signalez la demande urgente ou appelez le SAMU 190.',
      cancelVisitTitle: 'Annuler cette visite ?',
      cancelVisitBody: 'Le créneau sera libéré pour d’autres patients.',
      keepVisit: 'Garder la visite',
      cancelVisitAction: 'Annuler la visite',
      appointmentsTitle: 'Mes rendez-vous',
      pastVisitsTitle: 'Visites passées',
      prescriptionsTitle: 'Ordonnances (Médecin)',
      prescriptionBanner: 'Présentez le QR en pharmacie. Dossiers signés par un médecin uniquement (démo).',
      prescriptionDetailTitle: 'Ordonnance',
      sendToPharmacyTitle: 'Envoyer en pharmacie',
      choosePharmacy: 'Choisir une pharmacie',
      pharmacyPayNote: 'La pharmacie prépare la commande ; règlement au retrait.',
      sendPrescription: 'Envoyer l’ordonnance',
      downloadPdf: 'Télécharger PDF',
      expiredBannerTitle: 'Cette ordonnance a expiré',
      expiredBannerBody: 'Demandez un renouvellement au médecin pour la réactiver.',
      requestRenewal: 'Demander un renouvellement',
      backToPrescriptions: 'Retour aux ordonnances',
      verifyRxTitle: 'Vérifier une ordonnance',
      scanCodeTitle: 'Scanner le code',
      scanCodeSubtitle: 'Pointez la caméra sur le QR ou saisissez le code manuellement.',
      verifyCodeAction: 'Vérifier le code',
      profileTitle: 'Profil',
      accountSection: 'COMPTE',
      preferencesSection: 'PRÉFÉRENCES',
      supportSection: 'ASSISTANCE & SÉCURITÉ',
      personalDetails: 'Informations personnelles',
      paymentMethods: 'Moyens de paiement',
      myDocuments: 'Mes dossiers & documents',
      notificationsPref: 'Notifications',
      languagePref: 'Langue',
      securityOtp: 'Sécurité & codes OTP',
      helpCenterSafety: 'Centre d’aide · Modèles & Sécurité',
      replayTour: 'Revoir l’introduction',
      logOut: 'Se déconnecter',
    },
  },
  'ar-TN': {
    localeLabel: 'تونسي (Derja)',
    appTitle: 'MedTriage-TN',
    offlineBanner: 'ما فماش أنترنت: المعطيات تبقى محفوظة بش تعاود المحاولة.',
    common: {
      loading: 'تتشارجي…',
      retry: 'عاود المحاولة',
      loadError: 'ما نجمناش نشحالو. تأكد من الاتصال وعاود المحاولة.',
      noResults: 'ما فماش نتائج.',
    },
    nav: {
      home: 'الرئيسية',
      triage: 'الفرز',
      cases: 'الملفات',
      appointments: 'المواعيد',
      prescriptions: 'الوصفات',
      profile: 'الحساب',
      queue: 'ملفات الطبيب',
      about: 'حول التطبيق',
    },
    auth: {
      title: 'دخول تجريبي MedTriage-TN',
      subtitle: 'اختار الدور التجريبي (التخزين آمن بالـ JWT)',
      patientRole: 'الدخول كمريض',
      doctorRole: 'الدخول كطبيب',
      signOut: 'تبديل الدور',
      syntheticNotice: 'معطيات تجريبية فقط: ما فماش معطيات مرضى حقيقية.',
    },
    disclaimers: {
      notMedicalDevice: 'نموذج تجريبي للدراسة — موش آلة طبية.',
      noDiagnosis: 'ما يعطيش تشخيص طبي وما يعطيش وصفات دواء.',
      doctorInLoop: 'الطبيب ديما حاضر بش يثبت ويصادق على التقرير.',
      noRealPatient: 'ممنوع استعمال معطيات مرضى حقيقية.',
      dataProtection: 'حماية المعطيات (القانون التونسي 2004-63 / INPDP — للتثبت).',
    },
    emergency: {
      samuLabel: 'استعجالي SAMU 190',
      callSamu: 'اتصل بـ SAMU 190',
      policeLabel: 'الشرطة 197',
      civilProtectionLabel: 'الحماية المدنية 198',
      urgentTitle: 'حالة استعجالية — اتصل بالإسعاف فورا',
      clinicianPendingNote: 'رقم قابل للتعديل (تأكيد الطبيب: في الانتظار)',
    },
    triage: {
      voiceHeading: 'تسجيل الصوت (بالدارجة / الفرنسية)',
      recordStart: 'ابدا التسجيل',
      recordStop: 'وقف التسجيل',
      localOnlyVoiceNote: 'التسجيل يبقى محلي وموش مبعوث بلا تأكيد.',
      textFallbackHeading: 'كتابة الأعراض (بديل النص)',
      textPlaceholder: 'اكتب الأعراض التجريبية بالدارجة أو الفرنسية…',
      followUpHeading: 'أسئلة المتابعة',
      submitButton: 'ابعث للفرز',
      confirmHeading: 'ثبت ولا عدل النص المسجل',
      confirmInstructions: 'تثبت من الكلام المكتوب قبل التحليل.',
      confirmButton: 'أكيد النص',
      imagingHeading: 'الصورة الطبية (تجريبي)',
      pickImageButton: 'اختار صورة تجريبية',
      reuploadBanner: 'لازم تعاود تبعث الصورة',
      reuploadButton: 'طلب إعادة الإرسال',
      retrainHandoffNote: 'مسار S5-08: كان الملفات المصادق عليها من الطبيب تتبعث للتدريب.',
    },
    report: {
      urgencyHeading: 'درجة الاستعجال',
      possibleCausesHeading: 'الأسباب الممكنة للمناقشة مع الطبيب',
      findingsHeading: 'ملاحظات لمراجعة الطبيب',
      partialWarning: 'نتيجة جزئية: الفرز متوفر مع تنبيه.',
      confidenceLabel: 'مستوى الثقة',
      lowConfidenceHumanNote: 'ثقة منخفضة: موجه لمراجعة الطبيب.',
      gradCamHeading: 'خريطة Grad-CAM',
      gradCamLimitation: 'Trained on public 2D slices from a few sources; not clinically validated.',
      retryButton: 'إعادة المحاولة يدويا',
      reviewedByLabel: 'مراجعة من',
    },
    doctor: {
      queueHeading: 'قائمة انتظار الطبيب',
      emptyQueue: 'ما فماش ملفات في الانتظار.',
      validateHeading: 'مصادقة الطبيب (DOCTOR_REVIEW → VALIDATED)',
      finalLabelPlaceholder: 'الخلاصة النهائية للطبيب',
      signaturePlaceholder: 'رمز التوقيع التجريبي',
      validateButton: 'مصادقة وتوقيع',
      rejectButton: 'إرجاع للمتابعة',
      rejectReasonPlaceholder: 'سبب الإرجاع التجريبي',
      l5ViewerNote: 'عارض مبسط (L5).',
    },
    about: {
      title: 'حول التطبيق والتراخيص',
      attributionHeading: 'مصادر البيانات والتراخيص (DATASETS §9)',
      modelsHeading: 'نسخ النماذج المسجلة',
      noHardcodedModel: 'ما فماش نموذج ثابت في الكود.',
      datasetsAttributionPending: 'التراخيص الكاملة في انتظار المراجعة (S0-11).',
    },
    voiceAssistant: {
      heroTitle: 'المساعد الصوتي MedTriage-TN',
      heroSubtitle: 'احكي بالدارجة التونسية، الفرنسية ولا الإنجليزية · ديما تحت إشراف الطبيب',
      greeting: 'مرحبا بيك، أنا المساعد الصوتي للفرز. احكيلي شنوة تحس بالدارجة التونسية، الفرنسية ولا الإنجليزية.',
      idlePrompt: 'انزل بش تحكي',
      listeningStatus: 'نسمع فيك…',
      thinkingStatus: 'قاعد نثبت…',
      speakingStatus: 'نحكي…',
      emergencyStatus: 'استعجالي · SAMU 190',
      tapToTalk: 'انزل بش تحكي',
      tapToStop: 'وقف',
      tapToInterrupt: 'انزل بش تقص الكلام',
      handsFreeLabel: 'متواصل',
      speakerOn: 'الصوت مفتوح',
      speakerMuted: 'الصوت مسكّر',
      cancelLabel: 'إلغاء',
      resetLabel: 'محادثة جديدة',
      voiceModeTab: 'صوت',
      textModeTab: 'نص',
      imagingModeTab: 'صورة',
      reportModeTab: 'التقرير',
      interimPlaceholder: 'احكي توا…',
      confirmOrSayYes: 'قول « نعم موافق » ولا انزل لوطة بش تأكّد',
      micUnavailableFallback: 'التعرّف الصوتي موش متوفر هنا: تنجم تستعمل الأمثلة ولا الكتابة.',
      permissionDenied: 'ممنوع استعمال الميكرو. استعمل الكتابة لوطة.',
      quickExamplesLabel: 'أمثلة سريعة (تجريبية)',
      sampleMild: 'عندي سخانة خفيفة وكحة',
      sampleFollowUp: 'من نهارين، ما فماش وجيعة في الصدر',
      sampleEmergency: 'صدري يوجع برشا وما نجمش نتنفس',
    },
    amena: {
      splashSubtitle: 'v1.0 · مدعوم بواجهة amena API',
      onboardingBookTitle: 'احجز في ثواني',
      onboardingBookBody: 'اختار طبيبك والوقت المناسب بسهولة ومن غير مكالمات.',
      onboardingRxTitle: 'متابعة الوصفات والفرز',
      onboardingRxBody: 'احفظ تقاريرك والوصفات الموقعة من الطبيب في بلاصة وحدة.',
      next: 'التالي',
      skip: 'تخطي',
      tourLink: 'عرض الجولة التعريفية',
      welcomeHeadline: 'رعايتك الصحية بضغطة وحدة.',
      welcomeSubtitle: 'احجز موعدك، تابع ملفاتك وما تفوتش مواعيد المراجعة.',
      createAccount: 'إنشاء حساب',
      alreadyHaveAccount: 'عندي حساب مسبقا',
      termsFooter: 'بالمواصلة فإنك توافق على شروط الخدمة وسياسة الخصوصية.',
      loginTitle: 'مرحبا بيك مرة أخرى',
      loginSubtitle: 'سجل الدخول بالمعرف التجريبي المسجل.',
      handleLabel: 'المعرف التجريبي',
      handlePlaceholder: 'patient-synthetic-0001',
      passwordLabel: 'كلمة السر',
      forgotPassword: 'نسيت كلمة السر؟',
      signIn: 'تسجيل الدخول',
      signInOtp: 'الدخول برمز مؤقت (OTP)',
      newToAmena: 'جديد في أمينة؟ إنشاء حساب',
      registerTitle: 'إنشاء حساب جديد',
      registerSubtitle: 'احجز مع عيادات أمينة واحفظ ملفاتك الموثقة.',
      fullNameLabel: 'الاسم الكامل (تجريبي)',
      phoneLabel: 'رقم الهاتف',
      otpInfoBanner: 'سيتم إرسال رمز من 6 أرقام لتأكيد الحساب قبل الحجز.',
      otpTitle: 'أدخل الرمز',
      otpSubtitlePrefix: 'أرسلنا رمز من 6 أرقام إلى',
      otpResend: 'إعادة إرسال الرمز',
      otpVerifyButton: 'تأكيد الحساب',
      otpEditLink: 'رجوع وتعديل المعطيات',
      homeGreeting: 'صباح الخير',
      nextVisitEyebrow: 'الزيارة القادمة · اليوم',
      reschedule: 'تغيير الموعد',
      viewDetails: 'التفاصيل',
      bookVisit: 'حجز موعد',
      findDoctor: 'الأطباء',
      rxToPharmacy: 'للصيدلية',
      upcoming: 'القادمة',
      seeAll: 'عرض الكل',
      rxInProgress: 'قيد التحضير',
      emptyVisitsTitle: 'ما فماش مواعيد حاليا',
      emptyVisitsBody: 'احجز أول موعد مع طبيب أمينة.',
      bookAppointment: 'حجز موعد',
      notificationsTitle: 'الإشعارات',
      markAllRead: 'تحديد الكل كمقروء',
      todayGroup: 'اليوم',
      earlierGroup: 'سابقا',
      findDoctorTitle: 'حجز موعد',
      searchDoctorsTitle: 'بحث',
      searchPlaceholder: 'ابحث عن طبيب أو اختصاص…',
      recentSearches: 'عمليات البحث الأخيرة',
      nextAvailableHeading: 'أقرب المواعيد المتاحة',
      doctorProfileTitle: 'ملف الطبيب',
      experienceLabel: 'الخبرة',
      patientsLabel: 'المرضى',
      ratingLabel: 'التقييم',
      aboutDoctorHeading: 'حول الطبيب',
      servicesHeading: 'الخدمات والأسعار',
      chooseTimeTitle: 'اختيار الوقت',
      rescheduleTitle: 'تغيير وقت الموعد',
      inClinic: 'في العيادة',
      homeVisit: 'زيارة منزلية',
      urgentCheckNote: 'حالة مستعجلة؟ علّم الطلب كمستعجل ولا اتصل بـ SAMU 190.',
      cancelVisitTitle: 'إلغاء هذا الموعد؟',
      cancelVisitBody: 'سيتم إتاحة الموعد لمرضى آخرين.',
      keepVisit: 'إبقاء الموعد',
      cancelVisitAction: 'إلغاء الموعد',
      appointmentsTitle: 'مواعيدي',
      pastVisitsTitle: 'الزيارات السابقة',
      prescriptionsTitle: 'الوصفات (بإمضاء الطبيب)',
      prescriptionBanner: 'أظهر رمز QR في الصيدلية. سجلات تجريبية موقعة من الطبيب فقط.',
      prescriptionDetailTitle: 'تفاصيل الوصفة',
      sendToPharmacyTitle: 'إرسال للصيدلية',
      choosePharmacy: 'اختار صيدلية',
      pharmacyPayNote: 'الصيدلية تحضر الطلب والدفع عند الاستلام.',
      sendPrescription: 'إرسال الوصفة',
      downloadPdf: 'تحميل PDF',
      expiredBannerTitle: 'هذه الوصفة منتهية الصلاحية',
      expiredBannerBody: 'اطلب تجديد الوصفة من الطبيب.',
      requestRenewal: 'طلب تجديد',
      backToPrescriptions: 'رجوع للوصفات',
      verifyRxTitle: 'التثبت من الوصفة',
      scanCodeTitle: 'امسح الرمز',
      scanCodeSubtitle: 'وجه الكاميرا لرمز QR أو اكتب الرمز يدويا.',
      verifyCodeAction: 'تحقق من الرمز',
      profileTitle: 'الحساب',
      accountSection: 'الحساب',
      preferencesSection: 'التفضيلات',
      supportSection: 'المساعدة والسلامة',
      personalDetails: 'المعلومات الشخصية',
      paymentMethods: 'طرق الدفع',
      myDocuments: 'ملفاتي ووثائقي',
      notificationsPref: 'الإشعارات',
      languagePref: 'اللغة',
      securityOtp: 'الأمان ورموز OTP',
      helpCenterSafety: 'مركز المساعدة · النماذج والسلامة',
      replayTour: 'إعادة الجولة التعريفية',
      logOut: 'تسجيل الخروج',
    },
  },
  en: {
    localeLabel: 'English',
    appTitle: 'MedTriage-TN',
    offlineBanner: 'Offline: changes are not sent; your draft remains ready to retry.',
    common: {
      loading: 'Loading…',
      retry: 'Retry',
      loadError: 'Could not load. Check your connection and try again.',
      noResults: 'No results.',
    },
    nav: {
      home: 'Home',
      triage: 'Triage',
      cases: 'Cases',
      appointments: 'Appointments',
      prescriptions: 'Prescriptions',
      profile: 'Profile',
      queue: 'Doctor Queue',
      about: 'About',
    },
    auth: {
      title: 'MedTriage-TN Prototype Access',
      subtitle: 'Select a synthetic role (JWT stored via SecureStore)',
      patientRole: 'Continue as Patient',
      doctorRole: 'Continue as Doctor',
      signOut: 'Switch role',
      syntheticNotice: 'Synthetic prototype only: no real patient data and no PII.',
    },
    disclaimers: {
      notMedicalDevice: 'Study/demo prototype — not a medical device.',
      noDiagnosis: 'Never provides a diagnosis, prescription, or dosage.',
      doctorInLoop: 'A doctor is always in the loop to review and validate reports.',
      noRealPatient: 'No real patient data permitted (synthetic only).',
      dataProtection: 'Data protection: Tunisian Organic Law 2004-63 / INPDP (needs human legal check; not legal advice).',
    },
    emergency: {
      samuLabel: 'Emergency SAMU 190',
      callSamu: 'Call SAMU 190',
      policeLabel: 'Police 197',
      civilProtectionLabel: 'Civil Protection 198',
      urgentTitle: 'Emergency Alert — Contact emergency services immediately',
      clinicianPendingNote: 'Configurable contact (clinician confirmation: pending)',
    },
    triage: {
      voiceHeading: 'Voice Input (Derja / French / Code-switch)',
      recordStart: 'Start recording',
      recordStop: 'Stop recording',
      localOnlyVoiceNote: 'Local-only audio: no raw audio is logged or uploaded without confirmation.',
      textFallbackHeading: 'Text Input (Fallback)',
      textPlaceholder: 'Describe synthetic symptoms in French, Derja, or English…',
      followUpHeading: 'Follow-up Questions',
      submitButton: 'Submit for Triage',
      confirmHeading: 'Confirm or Edit Transcript',
      confirmInstructions: 'Please review and confirm your transcript before triage continues.',
      confirmButton: 'Confirm Transcript',
      imagingHeading: 'Imaging Input (Check / Re-upload)',
      pickImageButton: 'Select Synthetic Image',
      reuploadBanner: 'Image re-upload required',
      reuploadButton: 'Request Re-upload',
      retrainHandoffNote: 'S5-08 handoff: only doctor-validated cases enter the retraining pipeline.',
    },
    report: {
      urgencyHeading: 'Urgency Level',
      possibleCausesHeading: 'Possible causes to discuss with a doctor',
      findingsHeading: 'Findings for the doctor to review',
      partialWarning: 'Partial result: triage delivered with imaging warning.',
      confidenceLabel: 'Calibrated confidence',
      lowConfidenceHumanNote: 'Low confidence: routed to human doctor review.',
      gradCamHeading: 'Grad-CAM Heatmap (visual aid)',
      gradCamLimitation: 'Trained on public 2D slices from a few sources; not clinically validated.',
      retryButton: 'Manual Retry',
      reviewedByLabel: 'Reviewed by',
    },
    doctor: {
      queueHeading: 'Doctor Review Queue',
      emptyQueue: 'No cases currently awaiting doctor validation.',
      validateHeading: 'Doctor Validation (DOCTOR_REVIEW → VALIDATED)',
      finalLabelPlaceholder: 'Doctor final review label (no prescriptions)',
      signaturePlaceholder: 'Opaque synthetic signature token (no real name)',
      validateButton: 'Validate & Sign',
      rejectButton: 'Return for Follow-up',
      rejectReasonPlaceholder: 'Synthetic rejection reason',
      l5ViewerNote: 'L5 scope viewer: single-image display without window/level or side-by-side.',
    },
    about: {
      title: 'About & Attributions',
      attributionHeading: 'Dataset Licences & Attributions (DATASETS §9)',
      modelsHeading: 'Active Registered Model Slots',
      noHardcodedModel: 'No hard-coded model: versions come from the model registry.',
      datasetsAttributionPending: 'Full dataset licences and attributions are pending human check (S0-11).',
    },
    voiceAssistant: {
      heroTitle: 'MedTriage-TN Voice Assistant',
      heroSubtitle: 'Talk naturally in Derja Tounsia, French, or English · Doctor always in loop',
      greeting: 'Hello, I am your triage voice assistant. Tell me how you feel in Derja, French, or English.',
      idlePrompt: 'Tap to talk',
      listeningStatus: 'Listening…',
      thinkingStatus: 'Checking safely…',
      speakingStatus: 'Speaking…',
      emergencyStatus: 'EMERGENCY · SAMU 190',
      tapToTalk: 'Tap to talk',
      tapToStop: 'Done',
      tapToInterrupt: 'Tap to interrupt',
      handsFreeLabel: 'Hands-free',
      speakerOn: 'Voice on',
      speakerMuted: 'Muted',
      cancelLabel: 'Cancel',
      resetLabel: 'New talk',
      voiceModeTab: 'Voice Talk',
      textModeTab: 'Text',
      imagingModeTab: 'Imaging',
      reportModeTab: 'Report',
      interimPlaceholder: 'Speak now…',
      confirmOrSayYes: 'Say "Yes, confirm" or tap Confirm below',
      micUnavailableFallback: 'Live speech recognition is unavailable here; use quick samples or text input.',
      permissionDenied: 'Microphone permission denied. Please use the text fallback below.',
      quickExamplesLabel: 'Quick synthetic prompts',
      sampleMild: 'I have a mild fever and cough',
      sampleFollowUp: 'Since 2 days, no chest pain',
      sampleEmergency: 'Severe chest pain and shortness of breath',
    },
    amena: {
      splashSubtitle: 'v1.0 · powered by amena API',
      onboardingBookTitle: 'Book in seconds',
      onboardingBookBody: 'Pick your doctor, choose a time, done — no phone calls.',
      onboardingRxTitle: 'Manage prescriptions & triage',
      onboardingRxBody: 'Keep doctor-signed prescriptions and triage reports in one place.',
      next: 'Next',
      skip: 'Skip',
      tourLink: 'See onboarding tour',
      welcomeHeadline: 'Your care, one tap away.',
      welcomeSubtitle: 'Book visits, keep doctor-signed records in your pocket, and never miss a follow-up.',
      createAccount: 'Create account',
      alreadyHaveAccount: 'I already have an account',
      termsFooter: 'By continuing you agree to our Terms of Service and acknowledge the Privacy Policy.',
      loginTitle: 'Welcome back',
      loginSubtitle: 'Sign in with your synthetic registered account handle.',
      handleLabel: 'Synthetic account handle',
      handlePlaceholder: 'patient-synthetic-0001',
      passwordLabel: 'Password',
      forgotPassword: 'Forgot password?',
      signIn: 'Sign in',
      signInOtp: 'Sign in with a one-time code',
      newToAmena: 'New to amena? Create account',
      registerTitle: 'Create your account',
      registerSubtitle: 'Book with Amena clinics and keep your doctor-signed records with you.',
      fullNameLabel: 'Full name (synthetic)',
      phoneLabel: 'Phone number',
      otpInfoBanner: 'We generate a 6-digit verification code before you can book.',
      otpTitle: 'Enter your code',
      otpSubtitlePrefix: 'We sent a 6-digit code to',
      otpResend: 'Resend code',
      otpVerifyButton: 'Verify account',
      otpEditLink: 'Wrong details? Go back and edit',
      homeGreeting: 'Good morning',
      nextVisitEyebrow: 'NEXT VISIT · TODAY',
      reschedule: 'Reschedule',
      viewDetails: 'View details',
      bookVisit: 'Book visit',
      findDoctor: 'Find doctor',
      rxToPharmacy: 'Rx to pharmacy',
      upcoming: 'Upcoming',
      seeAll: 'See all',
      rxInProgress: 'Prescription in progress',
      emptyVisitsTitle: 'No appointments yet',
      emptyVisitsBody: 'Book your first visit with an Amena doctor.',
      bookAppointment: 'Book appointment',
      notificationsTitle: 'Notifications',
      markAllRead: 'Mark all read',
      todayGroup: 'TODAY',
      earlierGroup: 'EARLIER',
      findDoctorTitle: 'Book an appointment',
      searchDoctorsTitle: 'Search',
      searchPlaceholder: 'Search a doctor or specialty…',
      recentSearches: 'Recent searches',
      nextAvailableHeading: 'Next available',
      doctorProfileTitle: 'Doctor profile',
      experienceLabel: 'Experience',
      patientsLabel: 'Patients',
      ratingLabel: 'Rating',
      aboutDoctorHeading: 'About',
      servicesHeading: 'Services & prices',
      chooseTimeTitle: 'Choose a time',
      rescheduleTitle: 'Reschedule visit',
      inClinic: 'In clinic',
      homeVisit: 'Home visit',
      urgentCheckNote: 'Need urgent help? Mark urgent or call SAMU 190 for emergencies.',
      cancelVisitTitle: 'Cancel this visit?',
      cancelVisitBody: 'Your slot will be released to other patients.',
      keepVisit: 'Keep visit',
      cancelVisitAction: 'Cancel visit',
      appointmentsTitle: 'My appointments',
      pastVisitsTitle: 'Past visits',
      prescriptionsTitle: 'Prescriptions',
      prescriptionBanner: 'Show the QR at the pharmacy. Doctor-signed synthetic demo records only.',
      prescriptionDetailTitle: 'Prescription',
      sendToPharmacyTitle: 'Send to pharmacy',
      choosePharmacy: 'Choose a pharmacy',
      pharmacyPayNote: 'The pharmacy prepares your order; you pay on pickup.',
      sendPrescription: 'Send prescription',
      downloadPdf: 'Download PDF',
      expiredBannerTitle: 'This prescription has expired',
      expiredBannerBody: 'Ask your doctor for a renewal to reactivate.',
      requestRenewal: 'Request renewal',
      backToPrescriptions: 'Back to prescriptions',
      verifyRxTitle: 'Verify prescription',
      scanCodeTitle: 'Scan the code',
      scanCodeSubtitle: 'Point your camera at the QR code or enter the code manually.',
      verifyCodeAction: 'Verify code',
      profileTitle: 'Profile',
      accountSection: 'ACCOUNT',
      preferencesSection: 'PREFERENCES',
      supportSection: 'SUPPORT & SAFETY',
      personalDetails: 'Personal details',
      paymentMethods: 'Payment methods',
      myDocuments: 'My documents & cases',
      notificationsPref: 'Notifications',
      languagePref: 'Language',
      securityOtp: 'Security & sign-in codes',
      helpCenterSafety: 'Help center · Models & Safety',
      replayTour: 'Replay onboarding tour',
      logOut: 'Log out',
    },
  },
};

export function getTranslations(locale: AppLocale): TranslationBundle {
  return TRANSLATIONS[locale];
}
