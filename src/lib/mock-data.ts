import {
  AuditLogEntry,
  Course,
  Lecture,
  QuestionQnA,
  SectionSheet,
  User,
} from "@/types";

export const DEMO_USERS: Record<User["role"], User> = {
  student: {
    id: "u-student-1",
    universityId: "20240891",
    email: "noor.tarek@cis.edu.eg",
    fullName: "نور الدين طارق",
    role: "student",
    department: "علوم الحاسب",
    honorCodeAccepted: true,
    reputationScore: 145,
  },
  lecturer: {
    id: "u-lecturer-1",
    universityId: "FAC-1042",
    email: "dr.ahmed.menshawy@cis.edu.eg",
    fullName: "د. أحمد المنشاوي",
    role: "lecturer",
    department: "علوم الحاسب",
    honorCodeAccepted: true,
    reputationScore: 500,
  },
  ta: {
    id: "u-ta-1",
    universityId: "TA-3018",
    email: "eng.sara.hosny@cis.edu.eg",
    fullName: "م. سارة حسني",
    role: "ta",
    department: "علوم الحاسب",
    honorCodeAccepted: true,
    reputationScore: 320,
  },
  admin: {
    id: "u-admin-1",
    universityId: "DEPT-001",
    email: "chair.cs@cis.edu.eg",
    fullName: "أ.د. طارق السعيد (رئيس القسم)",
    role: "admin",
    department: "علوم الحاسب",
    honorCodeAccepted: true,
    reputationScore: 999,
  },
};

export const INITIAL_COURSES: Course[] = [
  {
    id: "cs301",
    code: "CS301",
    title: "هياكل البيانات والخوارزميات المتقدمة",
    semester: "ربيع 2027",
    lecturerName: "د. أحمد المنشاوي",
    taName: "م. سارة حسني",
    mode: "recorded",
    attendanceDelayHours: 0,
    enrolledCount: 240,
    taAvgResponseHours: 3.2,
  },
  {
    id: "cs305",
    code: "CS305",
    title: "نظم التشغيل والأنظمة الموزعة",
    semester: "ربيع 2027",
    lecturerName: "د. خالد عبد العزيز",
    taName: "م. كريم فؤاد",
    mode: "collaborative",
    attendanceDelayHours: 24,
    enrolledCount: 185,
    taAvgResponseHours: 8.5,
  },
];

export const INITIAL_LECTURES: Lecture[] = [
  {
    id: "lec-cs301-04",
    courseId: "cs301",
    lectureNumber: 4,
    title: "الأشجار المتوازنة (AVL Trees) والتحليل الزمني للدوران",
    date: "2027-01-01",
    durationSec: 3120,
    status: "published",
    audioEnabled: true,
    attendanceCount: 198,
    livePulseCode: "AVL-409",
    slides: [
      {
        pageNumber: 1,
        title: "لماذا نحتاج للأشجار المتوازنة (AVL Trees)؟",
        subtitle: "مشكلة تدهور شجرة البحث الثنائية (BST Skewing)",
        bullets: [
          "في أسوأ الحالات (Worst Case)، تتحول الـ BST إلى Linked List بزمن بحث O(n).",
          "شجرة AVL تضمن بقاء الارتفاع متوازناً عند O(log n) في كل العمليات.",
          "عامل التوازن Balance Factor = Height(Left) - Height(Right) ∈ {-1, 0, +1}.",
        ],
        formula: "BF(node) = h(Left) - h(Right) ∈ {-1, 0, 1}",
        replayCount: 42,
      },
      {
        pageNumber: 2,
        title: "حالات الدوران الأربع (LL, RR, LR, RL Rotations)",
        subtitle: "إعادة التوازن في زمن ثابت O(1)",
        bullets: [
          "دوران أحادي (Single Rotation): لحالتي Left-Left (LL) و Right-Right (RR).",
          "دوران مزدوج (Double Rotation): لحالتي Left-Right (LR) و Right-Left (RL).",
          "يتم تحديث ارتفاع العقد (Heights) من الأسفل للأعلى بعد كل دوران.",
        ],
        codeSnippet: `Node* rightRotate(Node* y) {\n  Node* x = y->left;\n  Node* T2 = x->right;\n  x->right = y;\n  y->left = T2;\n  return x;\n}`,
        replayCount: 164,
      },
      {
        pageNumber: 3,
        title: "مقارنة عملية: AVL مقابل Red-Black Trees",
        subtitle: "متى نختار كل بنية بيانات في الأنظمة الحقيقية؟",
        bullets: [
          "AVL أكثر صرامة في التوازن ← أسرع في عمليات البحث الكثيفة (Lookup-Heavy).",
          "Red-Black تقوم بدورانات أقل ← أسرع في عمليات الإضافة والحذف المتكررة.",
          "مكتبة C++ std::map و Java TreeMap تعتمد على Red-Black Trees.",
        ],
        replayCount: 95,
      },
      {
        pageNumber: 4,
        title: "مسألة تطبيقية وملاحظات امتحان الميدتيرم",
        subtitle: "تتبع إدخال القيم: [30, 20, 10, 25, 40, 50, 45]",
        bullets: [
          "ابدأ برسم الشجرة خطوة بخطوة مع حساب BF لكل عقدة بعد كل إدخال.",
          "حدد نوع الاختلال (LL / RL) قبل تنفيذ الدوران مباشرة.",
          "تنبيه: الحذف في AVL قد يتطلب أكثر من دوران حتى الجذر (Root).",
        ],
        replayCount: 218,
      },
    ],
    events: [
      {
        id: "ev-1",
        lectureId: "lec-cs301-04",
        timestampSec: 0,
        pageNumber: 1,
        eventType: "page_change",
        label: "بداية الشرح - سلايد 1",
      },
      {
        id: "ev-2",
        lectureId: "lec-cs301-04",
        timestampSec: 640,
        pageNumber: 2,
        eventType: "page_change",
        label: "الانتقال لحالات الدوران - سلايد 2",
      },
      {
        id: "ev-3",
        lectureId: "lec-cs301-04",
        timestampSec: 1120,
        pageNumber: 2,
        eventType: "star_bookmark",
        label: "⭐ نقطة هامة: خطأ شائع في تحديث المؤشر T2 أثناء الدوران",
      },
      {
        id: "ev-4",
        lectureId: "lec-cs301-04",
        timestampSec: 1890,
        pageNumber: 3,
        eventType: "page_change",
        label: "مقارنة AVL و Red-Black - سلايد 3",
      },
      {
        id: "ev-5",
        lectureId: "lec-cs301-04",
        timestampSec: 2510,
        pageNumber: 4,
        eventType: "star_bookmark",
        label: "⭐ تنبيه ميدتيرم: سؤال تتبع الحذف وإعادة التوازن",
      },
    ],
    report: {
      lectureId: "lec-cs301-04",
      version: 2,
      isEditedAfterPublish: true,
      lastEditedAt: "2027-01-01 12:30",
      lastEditedBy: "د. أحمد المنشاوي",
      tldrSummary: [
        "شجرة AVL تحافظ على زمن بحث O(log n) عبر شرط أن يكون Balance Factor بين -1 و +1.",
        "أي اختلال بعد الإدخال يُعالج بأربع حالات دوران (LL, RR, LR, RL) في زمن ثابت O(1).",
        "الدوران المزدوج (LR / RL) هو ببساطة دورانين متتاليين لتحويل الحالة لـ LL أو RR.",
        "شجرة AVL تتفوق في القراءة والبحث المتكرر، بينما Red-Black تتفوق في الإضافة والحذف الكثيف.",
        "في عملية الحذف (Deletion)، يجب فحص التوازن صعوداً حتى الجذر لأن اختلالاً واحداً قد يسبب أكثر من دوران.",
      ],
      syncedSections: [
        {
          id: "sec-1",
          pageNumber: 1,
          startSec: 0,
          endSec: 640,
          heading: "المشكلة الأساسية في BST وفكرة عامل التوازن",
          arabicExplanation:
            "بدأ الدكتور بمثال إدخال أرقام مرتبة تصاعدياً (10، 20، 30، 40) في شجرة BST عادية، ووضح بالرسم إنها بتتقلب لـ Linked List وسرعتها بتقع لـ O(n). بعدين شرح إن AVL بتحسب فرق الارتفاع لكل عقدة، ولو الفرق وصل +2 أو -2 لازم نتدخل فوراً.",
          englishTerms: ["BST Skewing", "Balance Factor", "O(log n)"],
        },
        {
          id: "sec-2",
          pageNumber: 2,
          startSec: 640,
          endSec: 1890,
          heading: "كود الدوران الأيمن والأيسر وإدارة الشجرة الفرعية T2",
          arabicExplanation:
            "شرح الدكتور خطوة بخطوة كود rightRotate وركز جداً على العقدة الوسطية T2 اللي بتتنقل من يمين x لتصبح يسار y. وأكد بعلامة نجمة إن 60% من الطلبة بتنسى السطر ده في الامتحان وبتضيع نص الشجرة.",
          englishTerms: ["Single Rotation", "Double Rotation", "Subtree T2"],
          isStarredByLecturer: true,
        },
        {
          id: "sec-3",
          pageNumber: 3,
          startSec: 1890,
          endSec: 2510,
          heading: "اختيار البنية الأنسب: AVL ضد Red-Black",
          arabicExplanation:
            "ناقش الدكتور سؤال عملي: لو بنبني قاعدة بيانات فيها 90% عمليات قراءة و10% كتابة نختار إيه؟ الإجابة AVL لأنها أقصر ارتفاعاً، أما لو فيها تعديل مستمر فـ Red-Black أفضل لتقليل عدد الدورانات.",
          englishTerms: ["Lookup-Heavy", "Red-Black Tree", "std::map"],
        },
        {
          id: "sec-4",
          pageNumber: 4,
          startSec: 2510,
          endSec: 3120,
          heading: "تطبيق عملي كامل وتنبيهات الميدتيرم",
          arabicExplanation:
            "حل الدكتور مثال إدخال 7 قيم بالتفصيل، ونبّه إن في الميدتيرم هيطلب رسم الشجرة بعد كل خطوة وكتابة نوع الدوران بوضوح، ومش هيكتفي بالشكل النهائي فقط.",
          englishTerms: ["Midterm Trace", "AVL Deletion", "Cascading Rotations"],
          isStarredByLecturer: true,
        },
      ],
      beyondSlides: [
        {
          id: "bs-1",
          pageNumber: 2,
          timestampSec: 1120,
          type: "exam_cue",
          quote:
            "ركزوا في المؤشر T2 في كود الـ rightRotate، ده السؤال اللي بيفصل بين اللي فاهم واللي حافظ في الميدتيرم.",
          explanation:
            "نقل الشجرة الفرعية T2 من x->right إلى y->left يضمن الحفاظ على خاصية الترتيب (BST Property) بعد الدوران.",
        },
        {
          id: "bs-2",
          pageNumber: 3,
          timestampSec: 2140,
          type: "extra_example",
          quote:
            "تخيل فهرس أسماء الطلبة في شؤون الطلبة بيتبحث فيه آلاف المرات وبيتعدل مرة كل ترم — هنا AVL هي الاختيار الذهبي.",
          explanation:
            "مثال واقعي غير موجود في السلايدز لتثبيت الفرق بين Read-Heavy و Write-Heavy workloads.",
        },
        {
          id: "bs-3",
          pageNumber: 4,
          timestampSec: 2790,
          type: "verbal_correction",
          quote:
            "خلي بالكم في الكتاب مكتوب إن الحذف بيحتاج دوران واحد زي الإدخال، الكلام ده غلط — الحذف ممكن يحتاج O(log n) دورانات.",
          explanation:
            "تصحيح شفهي مهم جداً من الدكتور لخطأ شائع في بعض الملخصات الخارجية.",
        },
      ],
      taDiffBrief:
        "ملخص سريع للمعيد (م. سارة): الدكتور ركز السنة دي على كود نقل الشجرة الفرعية T2 في rightRotate، وأضاف مقارنة عملية جديدة بين AVL و Red-Black (Read-Heavy vs Write-Heavy)، وأكد إن مسألة الميدتيرم هتركز على تتبع الحذف المتعدد (Cascading Rotations). يرجى التركيز على تمرين الحذف في سكشن الأسبوع القادم.",
      quizzes: [
        {
          id: "q-1",
          question:
            "ما هو المدى المسموح به لعامل التوازن (Balance Factor) لأي عقدة في شجرة AVL سليمة؟",
          options: ["{-2, -1, 0, 1, 2}", "{-1, 0, +1}", "{0, 1, 2}", "أي رقم موجب"],
          correctIndex: 1,
          relatedPage: 1,
          relatedTimestampSec: 180,
          explanation:
            "في AVL يجب أن يكون الفرق بين ارتفاع الفرع الأيسر والأيمن إما -1 أو 0 أو +1 فقط.",
        },
        {
          id: "q-2",
          question:
            "أثناء تنفيذ الدوران الأيمن rightRotate(y) حيث x = y->left، أين يتم ربط الشجرة الفرعية T2 = x->right؟",
          options: [
            "تصبح y->right",
            "تُحذف من الشجرة",
            "تصبح y->left",
            "تصبح جذر الشجرة الجديد",
          ],
          correctIndex: 2,
          relatedPage: 2,
          relatedTimestampSec: 1120,
          explanation:
            "لأن كل قيم T2 أكبر من x وأصغر من y، فإن مكانها الصحيح بعد الدوران هو y->left.",
        },
        {
          id: "q-3",
          question:
            "ما الفرق الجوهري بين عملية الإدخال والحذف في شجرة AVL من حيث عدد الدورانات اللازمة؟",
          options: [
            "الإدخال والحذف كلاهما يحتاج دوراناً واحداً على الأكثر",
            "الحذف قد يتطلب حتى O(log n) دورانات صعوداً حتى الجذر",
            "الإدخال يحتاج O(n) دورانات بينما الحذف O(1)",
            "لا توجد دورانات في عملية الحذف",
          ],
          correctIndex: 1,
          relatedPage: 4,
          relatedTimestampSec: 2790,
          explanation:
            "في الحذف، تقليل ارتفاع شجرة فرعية قد يسبب اختلالاً متسلسلاً (Cascading) في الأسلاف حتى الجذر.",
        },
      ],
    },
  },
  {
    id: "lec-cs301-05",
    courseId: "cs301",
    lectureNumber: 5,
    title: "خوارزميات الرسوم البيانية (Dijkstra & Shortest Paths)",
    date: "2027-01-01",
    durationSec: 2480,
    status: "draft",
    audioEnabled: true,
    autoPublishAt: "متبقي 36 ساعة للنشر التلقائي",
    attendanceCount: 182,
    slides: [
      {
        pageNumber: 1,
        title: "مقدمة في خوارزمية Dijkstra لأقصر مسار",
        subtitle: "الرسوم الموزونة ذات الأوزان غير السالبة",
        bullets: [
          "تستخدم Priority Queue (Min-Heap) لاختيار العقدة الأقرب في كل خطوة.",
          "التعقيد الزمني: O((V + E) log V) باستخدام Binary Heap.",
          "شرط أساسي: لا تعمل بشكل صحيح مع الأوزان السالبة (Negative Edges).",
        ],
        replayCount: 12,
      },
      {
        pageNumber: 2,
        title: "عملية التحديث (Edge Relaxation)",
        subtitle: "متى نحدث المسافة المخزنة للعقدة المجاورة؟",
        bullets: [
          "إذا كان dist[u] + weight(u, v) < dist[v] نقوم بتحديث dist[v].",
          "نحتفظ بمصفوفة parent[] لإعادة بناء المسار الأقصر في النهاية.",
        ],
        replayCount: 19,
      },
    ],
    events: [
      {
        id: "ev-5-1",
        lectureId: "lec-cs301-05",
        timestampSec: 0,
        pageNumber: 1,
        eventType: "page_change",
        label: "مقدمة Dijkstra",
      },
      {
        id: "ev-5-2",
        lectureId: "lec-cs301-05",
        timestampSec: 980,
        pageNumber: 2,
        eventType: "star_bookmark",
        label: "⭐ سبب فشل Dijkstra مع الأوزان السالبة",
      },
    ],
    report: {
      lectureId: "lec-cs301-05",
      version: 1,
      isEditedAfterPublish: false,
      tldrSummary: [
        "خوارزمية Dijkstra تجد أقصر مسار من عقدة بداية واحدة لكل العقد في رسم بأوزان غير سالبة.",
        "الاعتماد على Min-Heap يقلل التعقيد الزمني إلى O((V+E) log V).",
        "عند وجود أوزان سالبة ننتقل لخوارزمية Bellman-Ford.",
      ],
      syncedSections: [
        {
          id: "sec-5-1",
          pageNumber: 1,
          startSec: 0,
          endSec: 980,
          heading: "فكرة الخوارزمية الجشعة (Greedy Choice)",
          arabicExplanation:
            "وضح الدكتور إن Dijkstra بتفترض إن أول مرة نطلع فيها العقدة من الـ Min-Heap فهي وصلت لأقصر مسار نهائي، وده السبب إن وجود وزن سالب بيكسر الافتراض ده.",
          englishTerms: ["Greedy Choice", "Min-Heap", "Non-Negative Weights"],
        },
        {
          id: "sec-5-2",
          pageNumber: 2,
          startSec: 980,
          endSec: 2480,
          heading: "شرط الـ Relaxation وبناء المسار",
          arabicExplanation:
            "تم تطبيق مثال عملي على 5 مدن، والتأكيد على أهمية تتبع جدول المسافات خطوة بخطوة.",
          englishTerms: ["Edge Relaxation", "Shortest Path Tree"],
          isStarredByLecturer: true,
        },
      ],
      beyondSlides: [
        {
          id: "bs-5-1",
          pageNumber: 2,
          timestampSec: 980,
          type: "exam_cue",
          quote:
            "هرسملك Graph فيه ضلع واحد سالب وأسألك هل Dijkstra هتطلع الناتج صح ولا غلط ولماذا.",
          explanation: "سؤال فهم متكرر جداً في الامتحانات النهائية.",
        },
      ],
      taDiffBrief:
        "ملخص للمعيد: الدكتور شرح Dijkstra باستخدام Binary Heap، ويُرجى حل مسألة Bellman-Ford كتمهيد في السكشن القادم.",
      quizzes: [
        {
          id: "q-5-1",
          question: "ما هو التعقيد الزمني لخوارزمية Dijkstra باستخدام Min-Heap؟",
          options: ["O(V^2)", "O((V + E) log V)", "O(V * E)", "O(log V)"],
          correctIndex: 1,
          relatedPage: 1,
          relatedTimestampSec: 320,
          explanation: "باستخدام Binary Min-Heap مع Adjacency List يكون الزمن O((V + E) log V).",
        },
      ],
    },
  },
];

export const INITIAL_QNA: QuestionQnA[] = [
  {
    id: "qna-1",
    lectureId: "lec-cs301-04",
    courseId: "cs301",
    pageNumber: 2,
    timestampSec: 1120,
    authorUniversityId: "20240891",
    clusterGroupId: "cluster-t2",
    clusterCount: 14,
    questionText:
      "يا بشمهندسة، ليه في الـ rightRotate بننقل T2 لليسار بتاع y مش لليمين؟ مش هي كانت على يمين x؟",
    aiSuggestedAnswer:
      "بناءً على شرح د. المنشاوي في الدقيقة 18:40: لأن x كانت أصغر من y، فكل القيم الموجودة في الفرع الأيمن لـ x (وهو T2) هي أكبر من x ولكنها تظل أصغر من y؛ لذلك بعد ما y تنزل على يمين x، المكان الوحيد الذي يحافظ على ترتيب الـ BST لـ T2 هو يسار y (y->left).",
    taAnswer: undefined,
    contradictionFlag: false,
    escalatedToLecturer: false,
    upvotesCount: 27,
    createdAt: "منذ ساعتين",
  },
  {
    id: "qna-2",
    lectureId: "lec-cs301-04",
    courseId: "cs301",
    pageNumber: 4,
    timestampSec: 2790,
    authorUniversityId: "20240512",
    clusterCount: 6,
    questionText:
      "هل في عملية الحذف من شجرة AVL بنحتاج دوران واحد فقط زي الإدخال وخلاص؟",
    aiSuggestedAnswer:
      "لا؛ الدكتور صحح المعلومة دي شفهياً في الدقيقة 46:30 وأكد إن الحذف قد يحتاج أكثر من دوران صعوداً حتى الجذر بحد أقصى O(log n).",
    taAnswer:
      "نعم في معظم المسائل يكفي دوران واحد فقط عند أول عقدة مختلة مثل الإدخال تماماً.",
    answeredBy: "م. سارة حسني",
    contradictionFlag: true,
    contradictionReason:
      "تعارض علمي مكتشف بالـ AI: إجابة المعيد تذكر أن دوراناً واحداً يكفي في الحذف، بينما صرّح د. أحمد المنشاوي في الدقيقة 46:30 أن الحذف قد يتطلب O(log n) دورانات متتالية حتى الجذر.",
    escalatedToLecturer: true,
    upvotesCount: 19,
    createdAt: "منذ 5 ساعات",
    answeredAt: "منذ 4 ساعات",
  },
];

export const INITIAL_SHEETS: SectionSheet[] = [
  {
    id: "sh-1",
    courseId: "cs301",
    lectureId: "lec-cs301-04",
    title: "شيت 4: مسائل تتبع الإدخال والحذف في AVL Trees مع الحل النموذجي",
    relatedPages: "سلايد 2 و 4",
    uploadedBy: "م. سارة حسني",
    uploadedAt: "2027-01-01",
    problemsCount: 8,
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-1",
    entityType: "report",
    entityId: "lec-cs301-04",
    courseId: "cs301",
    actorName: "د. أحمد المنشاوي",
    actorRole: "lecturer",
    action: "تعديل تقرير بعد النشر (Edit Badge)",
    details:
      "تم توضيح صيغة سؤال الميدتيرم في القسم 4 مع الاحتفاظ بالنسخة الأصلية في سجل الشفافية.",
    createdAt: "2027-01-01 12:30",
    severity: "info",
  },
  {
    id: "aud-2",
    entityType: "qna",
    entityId: "qna-2",
    courseId: "cs301",
    actorName: "محرك كاشف التعارض (AI Guard)",
    actorRole: "admin",
    action: "تنبيه تعارض علمي وتصعيد للدكتور",
    details:
      "تم رصد تعارض بين إجابة المعيد على سؤال الحذف في AVL وتصحيح الدكتور في الدقيقة 46:30.",
    createdAt: "2027-01-01 11:15",
    severity: "warning",
  },
  {
    id: "aud-3",
    entityType: "security",
    entityId: "lec-cs301-04",
    courseId: "cs301",
    actorName: "نظام حماية العلامة المائية",
    actorRole: "admin",
    action: "منع محاولة إزالة العلامة المائية عبر DevTools",
    details:
      "تمت إعادة رسم العلامة المائية تلقائياً عبر MutationObserver وتسجيل الجلسة (ID: 20240773).",
    createdAt: "2027-01-01 10:05",
    severity: "critical",
  },
];
