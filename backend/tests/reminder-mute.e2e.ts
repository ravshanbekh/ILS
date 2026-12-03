/**
 * Normativ eslatmasini o'qituvchi bo'yicha vaqtincha o'chirish.
 *   npm run e2e:reminder-mute        (lokal baza kerak)
 *
 * Tekshiradi: o'chirilgan o'qituvchining guruhidagi o'quvchi 20:00 dagi
 * eslatma ro'yxatidan tushadimi, begona o'qituvchi ta'sir qilmaydimi va
 * noto'g'ri id saqlanib qolmaydimi (uuid ustuniga tushsa so'rov yiqilardi).
 * O'zidan keyin hamma fixture'ni o'chiradi.
 */
import prisma from '../src/config/database';
import botService from '../src/modules/bot/bot.service';

const tag = `rmute${Date.now().toString(36)}`;
let ok = 0;
let fail = 0;
const check = (name: string, pass: boolean, extra = '') => {
  console.log(`${pass ? '  OK  ' : ' XATO '} ${name}${extra ? ` — ${extra}` : ''}`);
  if (pass) ok++;
  else fail++;
};

const cleanup = async () => {
  const ids = (await prisma.user.findMany({ where: { login: { startsWith: tag } }, select: { id: true } })).map((u) => u.id);
  if (ids.length === 0) return;
  const groups = await prisma.group.findMany({ where: { name: { startsWith: tag } }, select: { id: true } });
  await prisma.telegramLink.deleteMany({ where: { studentId: { in: ids } } });
  await prisma.groupStudent.deleteMany({ where: { groupId: { in: groups.map((g) => g.id) } } });
  await prisma.group.deleteMany({ where: { id: { in: groups.map((g) => g.id) } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await prisma.appSetting.deleteMany({ where: { key: 'bot.normativeReminderMutedTeachers' } });
};

const main = async () => {
  const teacher = await prisma.user.create({
    data: { login: `${tag}_t`, fullName: 'Sinov Ustoz', passwordHash: 'x', role: 'teacher' },
  });
  const other = await prisma.user.create({
    data: { login: `${tag}_t2`, fullName: 'Boshqa Ustoz', passwordHash: 'x', role: 'teacher' },
  });
  const student = await prisma.user.create({
    data: { login: `${tag}_s`, fullName: 'Sinov Bola', passwordHash: 'x', role: 'student' },
  });
  const group = await prisma.group.create({ data: { name: `${tag}-G`, teacherId: teacher.id } });
  await prisma.groupStudent.create({ data: { groupId: group.id, studentId: student.id } });
  const tgId = BigInt(900000000 + Math.floor(Math.random() * 1000000));
  await prisma.telegramLink.create({
    data: { studentId: student.id, telegramId: tgId, chatId: tgId, role: 'parent', isActive: true, notifyInactivity: true },
  });

  const inList = async () => (await botService.getInactiveStudentParents(3)).some((i) => i.studentId === student.id);

  check("o'chirilmaganda — eslatma ro'yxatida bor", await inList());

  const saved = await botService.setReminderMutedTeacherIds([teacher.id]);
  check("ro'yxat saqlandi", saved.includes(teacher.id), saved.join(','));
  check("o'chirilgach — ro'yxatdan tushdi", !(await inList()));

  await botService.setReminderMutedTeacherIds([other.id]);
  check("boshqa o'qituvchi o'chirilsa — bu bola qaytadi", await inList());

  await botService.setReminderMutedTeacherIds([]);
  check("bo'shatilgach — hammaga qaytadi", await inList());

  const bogus = await botService.setReminderMutedTeacherIds(["yo'q-id", student.id]);
  check("uuid bo'lmagan va o'quvchi id saqlanmaydi", bogus.length === 0, JSON.stringify(bogus));

  await cleanup();
  console.log(`\nNatija: ${ok} ta o'tdi, ${fail} ta yiqildi`);
  await prisma.$disconnect();
  process.exit(fail ? 1 : 0);
};

main().catch(async (e) => {
  console.error(e);
  await cleanup().catch(() => {});
  await prisma.$disconnect();
  process.exit(1);
});
