import type { Locale } from "@/lib/i18n/config";

/**
 * Words for the homepage sections under the hero (2026-12-09 redesign, section
 * order after usetwirl.com's landing page; no copy, image or code taken from it).
 * The hero itself still reads HOME_COPY.
 *
 * Honesty rules for this file: no invented figure (counts come from the
 * directory), no competitor named, and no "no commission" claim -- contracts
 * do carry a platform fee (total-cost-breakdown.tsx).
 */
export type HomeSectionsCopy = {
  search: {
    label: string;
    category: string;
    anyCategory: string;
    service: string;
    anyService: string;
    submit: string;
    shortcuts: string;
    /** "Projeni anlat" (default) next to the category search. */
    tabs: { brief: string; category: string };
    brief: { label: string; placeholder: string; submit: string; privacy: string };
  };
  proof: {
    /** {n} freelancers and {m} reference projects, exact counts. */
    exact: (n: number, m: number) => string;
    /** More profiles than the first directory page holds. */
    many: (n: number) => string;
  };
  problem: {
    tag: string;
    title: string;
    titleAccent: string;
    offersBadge: string;
    lowestPrice: string;
    bubbles: readonly [string, string, string, string];
    cards: readonly [string, string, string];
  };
  solution: {
    title: string;
    titleAccent: string;
    body: string;
    chips: readonly string[];
    filter: { title: string; body: string };
    one: { title: string; body: string };
    refs: { title: string; body: string; tiles: readonly [string, string, string] };
    contract: {
      title: string;
      body: string;
      label: string;
      signed: string;
      rows: readonly [readonly [string, string], readonly [string, string], readonly [string, string]];
      client: string;
      freelancer: string;
    };
  };
  gallery: {
    tag: string;
    title: string;
    titleAccent: string;
    body: string;
    all: string;
    allFreelancers: string;
    showMore: string;
    emptyTitle: string;
    emptyBody: string;
    emptyCta: string;
  };
  compare: {
    title: string;
    titleAccent: string;
    columns: readonly [string, string, string, string];
    rows: readonly {
      label: string;
      cells: readonly [string, string, string, string];
    }[];
  };
  how: {
    title: string;
    titleAccent: string;
    roles: { client: string; freelancer: string };
    client: readonly [HowStep, HowStep, HowStep];
    freelancer: readonly [HowStep, HowStep, HowStep];
    scene: {
      filterChips: readonly [string, string];
      pickName: string;
      pickMeta: string;
      otherName: string;
      otherMeta: string;
      askTitle: string;
      fieldTitle: string;
      fieldTitleValue: string;
      fieldBrief: string;
      fieldBriefValue: string;
      askCta: string;
      profileName: string;
      profileHeadline: string;
      profileRefs: readonly [string, string];
      addReference: string;
      published: string;
      inboxTitle: string;
      inboxNew: string;
      inboxJob: string;
      inboxFrom: string;
      inboxCta: string;
      contractScope: string;
      contractScopeF: string;
    };
  };
  categories: {
    title: string;
    titleAccent: string;
    body: string;
    browse: string;
    blurbs: Record<"SOFTWARE" | "DESIGN" | "VIDEO" | "CONTENT" | "MARKETING" | "BUSINESS" | "OTHER", string>;
  };
  freelancers: {
    title: string;
    titleAccent: string;
    body: string;
    points: readonly { title: string; body: string }[];
    cta: string;
    alt: string;
  };
  faq: {
    title: string;
    titleAccent: string;
    items: readonly { q: string; a: string }[];
  };
  plans: { tag: string; title: string; titleAccent: string; body: string };
  final: {
    title: string;
    titleAccent: string;
    body: string;
    find: string;
    join: string;
  };
};

export type HowStep = { title: string; body: string };

export const HOME_SECTIONS: Record<Locale, HomeSectionsCopy> = {
  tr: {
    search: {
      label: "Freelancer ara",
      category: "Kategori",
      anyCategory: "Tüm kategoriler",
      service: "Hizmet",
      anyService: "Tüm hizmetler",
      submit: "Freelancer bul",
      shortcuts: "Kategoriler",
      tabs: { brief: "Projeni anlat", category: "Kategoriden seç" },
      brief: {
        label: "Ne yaptırmak istiyorsun?",
        placeholder: "Örn: Kafemiz için sadakat uygulaması, iOS ve Android, mevcut logomuz var.",
        submit: "Uyan freelancer'ları göster",
        privacy: "Yazdığın metin yalnızca arama için kullanılır, saklanmaz.",
      },
    },
    proof: {
      exact: (n, m) => `Şu an yayında ${n} freelancer ve ${m} referans projesi var.`,
      many: (n) => `Şu an yayında ${n}'ten fazla freelancer var.`,
    },
    problem: {
      tag: "Sorun",
      title: "İyi freelancer bulmak",
      titleAccent: "neden bu kadar zor?",
      offersBadge: "teklif",
      lowestPrice: "En düşük fiyat",
      bubbles: ["Fiyat ne kadar olur?", "Kapsamı yazar mısın?", "Sözleşme yapıyor muyuz?", "WhatsApp'tan konuşalım"],
      cards: [
        "Onlarca teklif geliyor, hepsi fiyatla yarışıyor",
        "Kim, daha önce neyi yapmış belli değil",
        "Fiyat, kapsam ve sözleşme dağınık kalıyor",
      ],
    },
    solution: {
      title: "Lancerix'te",
      titleAccent: "seçen sensin",
      body: "Freelancer'ların referanslarına bakarsın, birini seçersin, sadece ondan teklif istersin.",
      chips: ["Logo Tasarımı", "Video Kurgu", "E-ticaret Sitesi", "UI Tasarımı", "Mobil Uygulama", "Motion Grafik"],
      filter: { title: "Ne lazımsa ona göre filtrele", body: "Yazılım, tasarım ve video altında 25'ten fazla hizmet." },
      one: {
        title: "Bir talep, bir freelancer",
        body: "Talebin yalnızca seçtiğin kişiye gider. İlan açıp teklif yığını beklemezsin.",
      },
      refs: {
        title: "Önce referanslar",
        body: "Her profilde yapılmış projeler, yılı ve bağlantısıyla. Ücretsiz planda 3, Pro'da 20 proje.",
        tiles: ["Kafe sadakat uygulaması", "Lojistik paneli", "Online mağaza"],
      },
      contract: {
        title: "Konuşulan her şey sözleşmeye yazılır",
        body: "Freelancer kapsamı ve fiyatı teklif olarak gönderir. Anlaşınca sözleşme hazırlanır, iki taraf panelden imzalar.",
        label: "Sözleşme",
        signed: "İki taraf imzaladı",
        rows: [
          ["Kapsam", "E-ticaret sitesi, 12 sayfa"],
          ["Teslim", "30 gün"],
          ["Tutar", "Teklifte anlaşılan"],
        ],
        client: "Müşteri",
        freelancer: "Freelancer",
      },
    },
    gallery: {
      tag: "Referanslar",
      title: "Freelancer'lar",
      titleAccent: "neler yaptı?",
      body: "Kategori seç, işini daha önce yapmış birini bul.",
      all: "Tümü",
      allFreelancers: "Tüm freelancer'lar",
      showMore: "Daha fazla göster",
      emptyTitle: "İlk referansı sen ekle",
      emptyBody: "Bu alan yayındaki gerçek profillerin referans projelerinden oluşur. Profilini aç, projelerini ekle, burada ilk sen görün.",
      emptyCta: "Ücretsiz profil aç",
    },
    compare: {
      title: "İlan sitesinden net,",
      titleAccent: "ajanstan esnek",
      columns: ["Lancerix", "Paket ilan siteleri", "Teklif toplama siteleri", "Ajans"],
      rows: [
        {
          label: "Kimi seçersin?",
          cells: ["Referanslarına bakarak, sen", "Paket fiyatına bakarak, sen", "Teklif verenler arasından", "Ajans ekibi atar"],
        },
        {
          label: "Fiyat nasıl belirlenir?",
          cells: ["İşin kapsamına göre teklifle", "İlandaki sabit paket", "Genelde en düşük teklif", "Ajans fiyat listesi"],
        },
        {
          label: "Talebin kime gider?",
          cells: ["Seçtiğin tek kişiye", "Paketi aldığın kişiye", "Herkese açık ilana", "Ajansa"],
        },
        {
          label: "Sözleşme",
          cells: ["Panelde, iki taraf imzalar", "Platform şartları", "Çoğu zaman yok", "Ajans sözleşmesi"],
        },
      ],
    },
    how: {
      title: "Üç adımda",
      titleAccent: "anlaşma",
      roles: { client: "İş yaptıracağım", freelancer: "Freelancer'ım" },
      client: [
        { title: "Freelancer'ı seç", body: "Kategoriye göre filtrele, profillerdeki referans projelerine bak, işine en uygun kişiyi seç." },
        { title: "Sadece ondan teklif iste", body: "İşini bir başlık ve kısa bir açıklamayla yaz. Talep yalnızca seçtiğin freelancer'a gider." },
        { title: "Sözleşmeyi imzala", body: "Freelancer kapsamı ve fiyatı teklif olarak gönderir. Anlaşınca sözleşme hazırlanır, iki taraf imzalar." },
      ],
      freelancer: [
        { title: "Profilini aç", body: "Kısa tanıtımını yaz, hizmetlerini seç, referans projelerini ekle ve profilini yayına al." },
        { title: "Talepleri al", body: "Seni seçen müşteri sadece sana yazar. Talepler panelinde toplanır, teklifini oradan hazırlarsın." },
        { title: "Sözleşmeyi imzala", body: "Kapsam ve fiyat netleşince sözleşme hazırlanır. İki taraf imzalar, iş başlar." },
      ],
      scene: {
        filterChips: ["Yazılım", "E-ticaret Sitesi"],
        pickName: "Selin A.",
        pickMeta: "Next.js ve Shopify, 14 referans",
        otherName: "Kerem E.",
        otherMeta: "Backend ve API, 3 referans",
        askTitle: "Selin'den teklif iste",
        fieldTitle: "İşin başlığı",
        fieldTitleValue: "Markamız için online mağaza",
        fieldBrief: "Kısaca anlat",
        fieldBriefValue: "40 ürün, kargo entegrasyonu, kartla ödeme",
        askCta: "Teklif iste",
        profileName: "Ece K.",
        profileHeadline: "Ürün ve arayüz tasarımcısı",
        profileRefs: ["Lojistik paneli", "Kafe uygulaması"],
        addReference: "Referans ekle",
        published: "Profil yayında",
        inboxTitle: "Gelen talepler",
        inboxNew: "Yeni talep",
        inboxJob: "Sürücü uygulaması için arayüz",
        inboxFrom: "Sadece sana yazıldı.",
        inboxCta: "Teklif hazırla",
        contractScope: "Online mağaza, 40 ürün",
        contractScopeF: "Sürücü uygulaması, 18 ekran",
      },
    },
    categories: {
      title: "Hangi iş için",
      titleAccent: "arıyorsun?",
      body: "Yedi alanda freelancer'lar profil açıyor. Bir alan seç, referanslarına bak, işine uyanı bul.",
      browse: "Freelancer'lara bak",
      blurbs: {
        SOFTWARE: "Web sitesi, mobil uygulama, API ve bakım işleri.",
        DESIGN: "Logo, kurumsal kimlik, arayüz ve sosyal medya görselleri.",
        VIDEO: "Kurgu, motion grafik, çekim ve seslendirme.",
        CONTENT: "Metin yazarlığı, blog, çeviri ve teknik doküman.",
        MARKETING: "Reklam, sosyal medya yönetimi, SEO ve e-posta.",
        BUSINESS: "Finansal raporlama, yatırımcı sunumu, denetim hazırlığı ve ihracat danışmanlığı: deneyimli profesyonellerden.",
        OTHER: "Proje yönetimi, veri girişi ve diğer işler.",
      },
    },
    freelancers: {
      title: "Freelancer'san,",
      titleAccent: "işin konuşsun.",
      body: "Lancerix'te ilan yazıp fiyat yarıştırmazsın. Profilini ve geçmiş işlerini gösterirsin, müşteri seni seçip doğrudan sana yazar.",
      points: [
        { title: "Profilini ücretsiz aç", body: "Başlık, kısa bir tanıtım ve verdiğin hizmetler. Kayıt ve yayın ücretsiz." },
        { title: "Referans projelerini ekle", body: "Ücretsiz planda 3, Pro'da 20 proje. Müşteri seni bu işlerden tanır." },
        { title: "Talepler doğrudan sana gelir", body: "Her talep tek bir freelancer'a gider. Açık artırma ya da teklif yarışı yok." },
        { title: "Teklifini ver, sözleşmeyi imzala", body: "Fiyatı ve kapsamı sen önerirsin, anlaşınca sözleşme birlikte hazırlanır." },
      ],
      cta: "Freelancer olarak katıl",
      alt: "Evinden çalışan bir freelancer, masasında dizüstü bilgisayar ve basılı proje örnekleri",
    },
    faq: {
      title: "Sık sorulan",
      titleAccent: "sorular",
      items: [
        {
          q: "Lancerix nasıl çalışıyor?",
          a: "Freelancer'lar profil açıp referans projelerini yayınlar. Sen listeden birini seçer, ona doğrudan teklif talebi gönderirsin. Fiyat ve kapsam teklifle netleşir, anlaşınca sözleşme hazırlanır.",
        },
        {
          q: "Teklif istemek ücretli mi?",
          a: "Hayır, teklif istemek ücretsiz. Kötüye kullanımı önlemek için 24 saatte en çok 5 talep gönderebilirsin.",
        },
        {
          q: "Neden sabit fiyatlı ilanlar yok?",
          a: "Her iş farklı olduğu için fiyat senin yazdığın brief'e göre teklifle belirlenir. Bazı freelancer'lar profillerinde bir başlangıç fiyatı paylaşır, bu bir fikir verir ama teklifin yerine geçmez.",
        },
        {
          q: "Aynı talebi birden fazla freelancer'a gönderebilir miyim?",
          a: "Her talep tek bir freelancer'a gider. Başka biriyle de konuşmak istersen ona ayrı bir talep yazarsın. Böylece freelancer'lar fiyat yarışına girmez, talebin ciddiye alınır.",
        },
        {
          q: "Freelancer olarak ne ödüyorum?",
          a: "Hesap açmak ve profil yayınlamak ücretsiz, 3 referans projesi eklenebilir. Pro aylık $9 ile 20 referans, Pro rozeti ve listede önce gösterim sağlar. Profilini 7 gün öne çıkarmak tek seferlik $3.",
        },
        {
          q: "Profilim ne zaman listede görünür?",
          a: "Başlık, en az 20 karakterlik bir tanıtım, bir hizmet ve bir referans projesi eklediğinde profilini yayınlayabilirsin. Son referans projeni silersen profil listeden kalkar.",
        },
      ],
    },
    plans: {
      tag: "Planlar",
      title: "Profilin ücretsiz,",
      titleAccent: "görünürlük senin elinde",
      body: "Müşteriler için profil gezmek ve teklif istemek ücretsiz.",
    },
    final: {
      title: "Doğru freelancer'la çalışmanın",
      titleAccent: "daha iyi yolu",
      body: "İşin için birini arıyorsan referanslara bak. Freelancer'san profilini aç, bulun.",
      find: "Freelancer bul",
      join: "Freelancer olarak katıl",
    },
  },
  en: {
    search: {
      label: "Search freelancers",
      category: "Category",
      anyCategory: "All categories",
      service: "Service",
      anyService: "All services",
      submit: "Find a freelancer",
      shortcuts: "Categories",
      tabs: { brief: "Describe your project", category: "Browse by category" },
      brief: {
        label: "What do you need done?",
        placeholder: "E.g. A loyalty app for our cafe, iOS and Android, we already have a logo.",
        submit: "Show matching freelancers",
        privacy: "Your text is only used for this search and is not stored.",
      },
    },
    proof: {
      exact: (n, m) => `${n} freelancers and ${m} reference projects are live right now.`,
      many: (n) => `More than ${n} freelancers are live right now.`,
    },
    problem: {
      tag: "The problem",
      title: "Why is finding a good freelancer",
      titleAccent: "so hard?",
      offersBadge: "bids",
      lowestPrice: "Lowest price",
      bubbles: ["What would it cost?", "Can you write the scope?", "Do we sign anything?", "Let's talk on WhatsApp"],
      cards: [
        "Dozens of bids arrive, all racing on price",
        "Nobody can tell who has built what before",
        "Price, scope and contract end up scattered",
      ],
    },
    solution: {
      title: "On Lancerix,",
      titleAccent: "you do the picking",
      body: "Look at freelancers' reference projects, pick one and ask only that person for a quote.",
      chips: ["Logo Design", "Video Editing", "Online Store", "UI Design", "Mobile App", "Motion Graphics"],
      filter: { title: "Filter by what you need", body: "More than 25 services across software, design and video." },
      one: {
        title: "One request, one freelancer",
        body: "Your request goes only to the person you picked. No public post, no pile of bids.",
      },
      refs: {
        title: "References first",
        body: "Every profile shows past projects with year and link. 3 on the free plan, 20 on Pro.",
        tiles: ["Café loyalty app", "Logistics dashboard", "Online store"],
      },
      contract: {
        title: "Whatever you agree goes into the contract",
        body: "The freelancer sends scope and price as a quote. Once agreed, the contract is prepared and both sides sign in the panel.",
        label: "Contract",
        signed: "Signed by both sides",
        rows: [
          ["Scope", "Online store, 12 pages"],
          ["Delivery", "30 days"],
          ["Amount", "As agreed in the quote"],
        ],
        client: "Client",
        freelancer: "Freelancer",
      },
    },
    gallery: {
      tag: "References",
      title: "What have freelancers",
      titleAccent: "built?",
      body: "Pick a category and find someone who has done your kind of work.",
      all: "All",
      allFreelancers: "All freelancers",
      showMore: "Show more",
      emptyTitle: "Add the first reference",
      emptyBody: "This area is made of real reference projects from published profiles. Open yours, add your projects and be the first one here.",
      emptyCta: "Open a free profile",
    },
    compare: {
      title: "Clearer than gig sites,",
      titleAccent: "lighter than an agency",
      columns: ["Lancerix", "Gig package sites", "Bidding sites", "Agency"],
      rows: [
        {
          label: "Who do you pick?",
          cells: ["You, by their references", "You, by package price", "One of the bidders", "The agency assigns"],
        },
        {
          label: "How is the price set?",
          cells: ["By quote, for the actual scope", "Fixed package on the listing", "Often the lowest bid", "Agency rate card"],
        },
        {
          label: "Who gets your request?",
          cells: ["The one person you picked", "The seller of the package", "A public post", "The agency"],
        },
        {
          label: "Contract",
          cells: ["In the panel, both sides sign", "Platform terms", "Often none", "Agency contract"],
        },
      ],
    },
    how: {
      title: "A deal in",
      titleAccent: "three steps",
      roles: { client: "I need work done", freelancer: "I'm a freelancer" },
      client: [
        { title: "Pick a freelancer", body: "Filter by category, look at reference projects on each profile and pick the right person." },
        { title: "Ask only them for a quote", body: "Write a title and a short brief. The request goes only to the freelancer you picked." },
        { title: "Sign the contract", body: "The freelancer sends scope and price as a quote. Once agreed, the contract is prepared and both sides sign." },
      ],
      freelancer: [
        { title: "Open your profile", body: "Write a short intro, pick your services, add reference projects and publish." },
        { title: "Receive requests", body: "A client who picks you writes only to you. Requests land in your panel and you quote from there." },
        { title: "Sign the contract", body: "Once scope and price are clear the contract is prepared. Both sides sign and the work begins." },
      ],
      scene: {
        filterChips: ["Software", "Online Store"],
        pickName: "Selin A.",
        pickMeta: "Next.js and Shopify, 14 references",
        otherName: "Kerem E.",
        otherMeta: "Backend and APIs, 3 references",
        askTitle: "Ask Selin for a quote",
        fieldTitle: "Job title",
        fieldTitleValue: "Online store for our brand",
        fieldBrief: "Short brief",
        fieldBriefValue: "40 products, shipping integration, card payments",
        askCta: "Ask for a quote",
        profileName: "Ece K.",
        profileHeadline: "Product and interface designer",
        profileRefs: ["Logistics dashboard", "Café app"],
        addReference: "Add reference",
        published: "Profile is live",
        inboxTitle: "Incoming requests",
        inboxNew: "New request",
        inboxJob: "Interface for a driver app",
        inboxFrom: "Sent only to you.",
        inboxCta: "Prepare a quote",
        contractScope: "Online store, 40 products",
        contractScopeF: "Driver app, 18 screens",
      },
    },
    categories: {
      title: "What do you",
      titleAccent: "need done?",
      body: "Freelancers list profiles in seven areas. Pick one, look at their references and find the right fit.",
      browse: "Browse freelancers",
      blurbs: {
        SOFTWARE: "Websites, mobile apps, APIs and maintenance.",
        DESIGN: "Logos, brand identity, interfaces and social media visuals.",
        VIDEO: "Editing, motion graphics, filming and voice-over.",
        CONTENT: "Copywriting, blogs, translation and technical docs.",
        MARKETING: "Ads, social media management, SEO and email.",
        BUSINESS: "Financial reporting, investor decks, audit prep and export consulting, from experienced professionals.",
        OTHER: "Project management, data entry and everything else.",
      },
    },
    freelancers: {
      title: "If you freelance,",
      titleAccent: "let your work speak.",
      body: "On Lancerix you don't post listings or compete on price. You show your profile and past work, and a client picks you and writes to you directly.",
      points: [
        { title: "Open your profile for free", body: "A headline, a short intro and the services you offer. Signing up and publishing are free." },
        { title: "Add your reference projects", body: "3 projects on the free plan, 20 on Pro. Clients get to know you through them." },
        { title: "Requests come straight to you", body: "Each request goes to one freelancer. No auctions, no bidding wars." },
        { title: "Send a quote, sign the contract", body: "You propose price and scope, and once you agree the contract is prepared together." },
      ],
      cta: "Join as a freelancer",
      alt: "A freelancer working from home, with a laptop and printed project samples on the desk",
    },
    faq: {
      title: "Frequently asked",
      titleAccent: "questions",
      items: [
        {
          q: "How does Lancerix work?",
          a: "Freelancers open a profile and publish their reference projects. You pick one from the list and send them a quote request directly. Price and scope are settled in the quote, and a contract is prepared once you agree.",
        },
        {
          q: "Does asking for a quote cost anything?",
          a: "No, asking for a quote is free. To prevent abuse you can send up to 5 requests per 24 hours.",
        },
        {
          q: "Why are there no fixed-price listings?",
          a: "Every job is different, so the price comes from a quote based on your brief. Some freelancers share a starting price on their profile. It gives you an idea but does not replace the quote.",
        },
        {
          q: "Can I send the same request to several freelancers?",
          a: "Each request goes to one freelancer. If you want to talk to someone else too, you write them a separate request. That keeps freelancers out of a price war and your request gets taken seriously.",
        },
        {
          q: "What do I pay as a freelancer?",
          a: "Opening an account and publishing a profile are free, with up to 3 reference projects. Pro is $9 a month for 20 references, a Pro badge and listing first. Featuring your profile for 7 days is a one-time $3.",
        },
        {
          q: "When does my profile appear in the list?",
          a: "Once you add a headline, an intro of at least 20 characters, one service and one reference project, you can publish. If you delete your last reference project, the profile leaves the list.",
        },
      ],
    },
    plans: {
      tag: "Plans",
      title: "Your profile is free,",
      titleAccent: "visibility is up to you",
      body: "For clients, browsing profiles and asking for quotes is free.",
    },
    final: {
      title: "A better way to work with",
      titleAccent: "the right freelancer",
      body: "Looking for someone? Start with their references. Freelancer? Open your profile and get found.",
      find: "Find a freelancer",
      join: "Join as a freelancer",
    },
  },
};
