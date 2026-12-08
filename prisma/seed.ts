/**
 * Seeds the minimum data needed to start:
 *  - the first OWNER admin account (from ADMIN_EMAIL / ADMIN_PASSWORD)
 *  - the suggested product categories (editable in the admin panel)
 *  - a few FAQ entries about how ordering works on this site (editable)
 * It never creates products, prices or reviews — those must come from the distributor.
 * Safe to run repeatedly.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { slug: "household-cleaning", nameKk: "Тұрмыстық тазалау", nameRu: "Бытовая химия и уборка" },
  { slug: "laundry", nameKk: "Кір жуу", nameRu: "Стирка" },
  { slug: "personal-care", nameKk: "Жеке күтім", nameRu: "Личная гигиена и уход" },
  { slug: "cosmetics", nameKk: "Косметика", nameRu: "Косметика" },
  { slug: "perfumes", nameKk: "Парфюмерия", nameRu: "Парфюмерия" },
  { slug: "food-supplements", nameKk: "Тағамдық қоспалар", nameRu: "Пищевые добавки" },
];

const faqs = [
  {
    questionKk: "Тапсырысты қалай беруге болады?",
    questionRu: "Как оформить заказ?",
    answerKk: "Тауарларды себетке қосып, «Тапсырыс беру» батырмасын басыңыз. Сондай-ақ WhatsApp немесе Telegram арқылы тапсырыс бере аласыз. Тапсырысты растау үшін менеджер сізбен хабарласады.",
    answerRu: "Добавьте товары в корзину и нажмите «Оформить заказ». Также можно заказать через WhatsApp или Telegram. Для подтверждения заказа с вами свяжется менеджер.",
  },
  {
    questionKk: "Қай жерлерге жеткізесіздер?",
    questionRu: "Куда вы доставляете?",
    answerKk: "Сарыағаш қаласы бойынша жеткіземіз. Басқа елді мекендерге жеткізу мүмкіндігін менеджерден нақтылаңыз.",
    answerRu: "Мы доставляем по городу Сарыагаш. Возможность доставки в другие населённые пункты уточняйте у менеджера.",
  },
  {
    questionKk: "Бұл Ersağ компаниясының ресми сайты ма?",
    questionRu: "Это официальный сайт компании Ersağ?",
    answerKk: "Жоқ. Бұл — Сарыағаштағы тәуелсіз дистрибьютордың дүкені.",
    answerRu: "Нет. Это магазин независимого дистрибьютора в Сарыагаше.",
  },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (!existing) {
      await prisma.adminUser.create({
        data: { email, name: process.env.ADMIN_NAME || "Admin", passwordHash: await bcrypt.hash(password, 12), role: "OWNER" },
      });
      console.log(`✔ Created OWNER admin ${email}`);
    } else {
      console.log(`• Admin ${email} already exists (password unchanged)`);
    }
  } else {
    console.log("• ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin creation");
  }

  if ((await prisma.category.count()) === 0) {
    for (const [i, c] of categories.entries()) await prisma.category.create({ data: { ...c, sortOrder: i } });
    console.log(`✔ Created ${categories.length} categories`);
  }
  if ((await prisma.faq.count()) === 0) {
    for (const [i, f] of faqs.entries()) await prisma.faq.create({ data: { ...f, sortOrder: i } });
    console.log(`✔ Created ${faqs.length} FAQ entries`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
