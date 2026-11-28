import { STAGES, stageIndex, type Stage } from "../domain/stages";
import type { JobCard, ServiceLine } from "../domain/schemas";

let lineCounter = 0;
function line(
  descriptionAr: string,
  descriptionEn: string,
  type: "LABOUR" | "PART",
  qty: number,
  unitPriceHalalas: number,
): ServiceLine {
  lineCounter += 1;
  return { id: `line_${lineCounter}`, descriptionAr, descriptionEn, type, qty, unitPriceHalalas };
}

/** Builds one `history` entry per stage up to and including `reachedStage`, spaced a day apart. */
function historyUpTo(reachedStage: Stage, startIso: string) {
  const reachedIndex = stageIndex(reachedStage);
  const start = new Date(startIso).getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  return STAGES.slice(0, reachedIndex + 1).map((stage, i) => ({
    stage,
    at: new Date(start + i * dayMs).toISOString().replace("Z", "+03:00"),
  }));
}

interface SeedInput {
  id: string;
  jobNumber: string;
  plate: string;
  stage: Stage;
  nameAr: string;
  nameEn: string;
  phone: string;
  make: string;
  model: string;
  year: number;
  technician: string;
  technicianAr?: string;
  workshop: string;
  workshopAr?: string;
  lines: ServiceLine[];
  startIso: string;
}

function buildCard(input: SeedInput): JobCard {
  return {
    id: input.id,
    jobNumber: input.jobNumber,
    plate: input.plate,
    stage: input.stage,
    customer: { nameAr: input.nameAr, nameEn: input.nameEn, phone: input.phone },
    car: { make: input.make, model: input.model, year: input.year },
    technician: input.technician,
    technicianAr: input.technicianAr,
    workshop: input.workshop,
    workshopAr: input.workshopAr,
    lines: input.lines,
    history: historyUpTo(input.stage, input.startIso),
  };
}

export function createSeedJobCards(): JobCard[] {
  lineCounter = 0;
  return [
    // CHECKED_IN
    buildCard({
      id: "jc_1001",
      jobNumber: "JC-2026-1001",
      plate: "ج ق ر 7712",
      stage: "CHECKED_IN",
      nameAr: "فهد القحطاني",
      nameEn: "Fahad Alqahtani",
      phone: "+966501234501",
      make: "Toyota",
      model: "Camry",
      year: 2021,
      technician: "Yousef Hassan",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("فحص عام", "General inspection", "LABOUR", 1, 10000),
        line("تغيير زيت", "Oil change", "PART", 1, 8000),
      ],
      startIso: "2026-11-20T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1002",
      jobNumber: "JC-2026-1002",
      plate: "ب ن س 3390",
      stage: "CHECKED_IN",
      nameAr: "سارة الغامدي",
      nameEn: "Sarah Alghamdi",
      phone: "+966501234502",
      make: "Hyundai",
      model: "Tucson",
      year: 2019,
      technician: "Omar Saleh",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("فحص فرامل", "Brake inspection", "LABOUR", 1, 12000),
        line("طقم تيل فرامل", "Brake pad set", "PART", 2, 9000),
      ],
      startIso: "2026-11-21T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1003",
      jobNumber: "JC-2026-1003",
      plate: "س ل م 5567",
      stage: "CHECKED_IN",
      nameAr: "عبدالله الدوسري",
      nameEn: "Abdullah Aldosari",
      phone: "+966501234503",
      make: "Nissan",
      model: "Altima",
      year: 2023,
      technician: "Yousef Hassan",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [line("فحص تكييف", "AC diagnostic", "LABOUR", 1, 15000)],
      startIso: "2026-11-22T06:00:00.000Z",
    }),

    // INSPECTION
    buildCard({
      id: "jc_1010",
      jobNumber: "JC-2026-1010",
      plate: "ط ح ص 2284",
      stage: "INSPECTION",
      nameAr: "نورة الشمري",
      nameEn: "Noura Alshamri",
      phone: "+966501234510",
      make: "Kia",
      model: "Sportage",
      year: 2020,
      technician: "Omar Saleh",
      technicianAr: "عمر صالح",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("فحص المحرك", "Engine diagnostic", "LABOUR", 1, 18000),
        line("فحص ناقل الحركة", "Transmission check", "LABOUR", 1, 14000),
      ],
      startIso: "2026-11-18T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1011",
      jobNumber: "JC-2026-1011",
      plate: "د هـ و 9981",
      stage: "INSPECTION",
      nameAr: "خالد الحربي",
      nameEn: "Khalid Alharbi",
      phone: "+966501234511",
      make: "Ford",
      model: "Explorer",
      year: 2018,
      technician: "Yousef Hassan",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("فحص الكهرباء", "Electrical diagnostic", "LABOUR", 1, 16000),
        line("بطارية", "Battery", "PART", 1, 35000),
      ],
      startIso: "2026-11-19T06:00:00.000Z",
    }),

    // AWAITING_APPROVAL (sample card jc_1042 must be exact)
    buildCard({
      id: "jc_1042",
      jobNumber: "JC-2026-1042",
      plate: "أ ب د 4521",
      stage: "AWAITING_APPROVAL",
      nameAr: "محمد العتيبي",
      nameEn: "Mohammed Alotaibi",
      phone: "+966501234500",
      make: "Toyota",
      model: "Land Cruiser",
      year: 2022,
      technician: "Yousef Hassan",
      technicianAr: "يوسف حسن",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("إصلاح نظام التعليق", "Suspension repair", "LABOUR", 1, 20000),
        line("مجموعة ممتصات صدمات", "Shock absorber set", "PART", 1, 25000),
      ],
      startIso: "2026-11-15T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1020",
      jobNumber: "JC-2026-1020",
      plate: "ر ز س 6643",
      stage: "AWAITING_APPROVAL",
      nameAr: "ريم السبيعي",
      nameEn: "Reem Alsubaie",
      phone: "+966501234520",
      make: "Honda",
      model: "Accord",
      year: 2017,
      technician: "Omar Saleh",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("إصلاح الرديتر", "Radiator repair", "LABOUR", 1, 22000),
        line("رديتر", "Radiator", "PART", 1, 48000),
      ],
      startIso: "2026-11-16T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1021",
      jobNumber: "JC-2026-1021",
      plate: "ك هـ ن 1178",
      stage: "AWAITING_APPROVAL",
      nameAr: "تركي المطيري",
      nameEn: "Turki Almutairi",
      phone: "+966501234521",
      make: "Lexus",
      model: "ES",
      year: 2024,
      technician: "Yousef Hassan",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [line("إصلاح نظام العادم", "Exhaust repair", "LABOUR", 1, 17000)],
      startIso: "2026-11-17T06:00:00.000Z",
    }),

    // IN_REPAIR
    buildCard({
      id: "jc_1030",
      jobNumber: "JC-2026-1030",
      plate: "ش ض ظ 4420",
      stage: "IN_REPAIR",
      nameAr: "هند الزهراني",
      nameEn: "Hind Alzahrani",
      phone: "+966501234530",
      make: "Chevrolet",
      model: "Tahoe",
      year: 2019,
      technician: "Omar Saleh",
      technicianAr: "عمر صالح",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("استبدال طقم القابض", "Clutch kit replacement", "LABOUR", 1, 30000),
        line("طقم قابض", "Clutch kit", "PART", 1, 65000),
      ],
      startIso: "2026-11-12T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1031",
      jobNumber: "JC-2026-1031",
      plate: "غ ف ق 8802",
      stage: "IN_REPAIR",
      nameAr: "سلطان العنزي",
      nameEn: "Sultan Alanazi",
      phone: "+966501234531",
      make: "GMC",
      model: "Yukon",
      year: 2016,
      technician: "Yousef Hassan",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("إصلاح ناقل الحركة", "Transmission repair", "LABOUR", 2, 25000),
        line("زيت ناقل الحركة", "Transmission fluid", "PART", 3, 6000),
      ],
      startIso: "2026-11-13T06:00:00.000Z",
    }),

    // QUALITY_CHECK
    buildCard({
      id: "jc_1040",
      jobNumber: "JC-2026-1040",
      plate: "أ ت ث 3315",
      stage: "QUALITY_CHECK",
      nameAr: "منال البقمي",
      nameEn: "Manal Albagami",
      phone: "+966501234540",
      make: "Mazda",
      model: "CX-5",
      year: 2023,
      technician: "Omar Saleh",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("فحص جودة شامل", "Full quality check", "LABOUR", 1, 9000),
        line("فحص إطارات", "Tire inspection", "LABOUR", 4, 2000),
      ],
      startIso: "2026-11-08T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1041",
      jobNumber: "JC-2026-1041",
      plate: "ح خ ذ 7756",
      stage: "QUALITY_CHECK",
      nameAr: "ياسر الشهري",
      nameEn: "Yasser Alshehri",
      phone: "+966501234541",
      make: "Toyota",
      model: "Corolla",
      year: 2025,
      technician: "Yousef Hassan",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [line("فحص نهائي", "Final inspection", "LABOUR", 1, 7000)],
      startIso: "2026-11-09T06:00:00.000Z",
    }),

    // READY_FOR_DELIVERY
    buildCard({
      id: "jc_1050",
      jobNumber: "JC-2026-1050",
      plate: "ض ط ظ 6629",
      stage: "READY_FOR_DELIVERY",
      nameAr: "لطيفة الرشيدي",
      nameEn: "Latifa Alrashidi",
      phone: "+966501234550",
      make: "Kia",
      model: "Seltos",
      year: 2022,
      technician: "Omar Saleh",
      technicianAr: "عمر صالح",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("تلميع خارجي", "Exterior polish", "LABOUR", 1, 12000),
        line("غسيل داخلي", "Interior detailing", "LABOUR", 1, 10000),
      ],
      startIso: "2026-11-02T06:00:00.000Z",
    }),
    buildCard({
      id: "jc_1051",
      jobNumber: "JC-2026-1051",
      plate: "ع غ ف 1193",
      stage: "READY_FOR_DELIVERY",
      nameAr: "ماجد العسيري",
      nameEn: "Majid Alasiri",
      phone: "+966501234551",
      make: "Nissan",
      model: "Patrol",
      year: 2020,
      technician: "Yousef Hassan",
      workshop: "SALIS AUTO - Riyadh",
      workshopAr: "ساليس أوتو - الرياض",
      lines: [
        line("استبدال إطارات", "Tire replacement", "PART", 4, 30000),
        line("موازنة وضبط زوايا", "Balancing and alignment", "LABOUR", 1, 15000),
      ],
      startIso: "2026-11-03T06:00:00.000Z",
    }),
  ];
}
