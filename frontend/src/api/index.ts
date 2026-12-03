import api from './client';
import type { CreateObservation, ObservationFilters } from '@/features/lessonObservations/types';

export const lessonObservationsApi = {
  form: () => api.get('/lesson-observations/form'),
  create: (data: CreateObservation) => api.post('/lesson-observations', data),
  history: (params: ObservationFilters) => api.get('/lesson-observations', { params }),
  mine: (params: ObservationFilters) => api.get('/lesson-observations/me', { params }),
  ranking: (params: ObservationFilters) => api.get('/lesson-observations/ranking', { params }),
};

export const authApi = {
  login: (data: { login: string; password: string }) =>
    api.post('/auth/login', data),

  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),

  logout: () => api.post('/auth/logout'),

  getMe: () => api.get('/auth/me'),

  updateProfile: (data: { login?: string; currentPassword?: string; newPassword?: string }) =>
    api.patch('/auth/profile', data),
};

export const usersApi = {
  getAll: (page: number = 1, limit: number = 100, role?: string, search?: string, excludeRole?: string) =>
    api.get('/users', { params: { page, limit, role, search, excludeRole } }),

  // ── O'z profili (kartochka ma'lumotlari) ──
  /** Filiallar ro'yxati — backenddagi yagona manbadan */
  getFilials: () => api.get('/users/filials'),

  /** O'z profil rasmini yuklash */
  uploadMyAvatar: (file: File) => {
    const form = new FormData();
    form.append('avatar', file);
    return api.post('/users/me/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** O'z kartochka ma'lumotlari — qisqa ma'lumot va filial */
  updateMyCardProfile: (data: { bio?: string | null; filial?: string | null }) =>
    api.patch('/users/me/profile', data),

  // Guruhsiz o'quvchilar (bug fix - pagination chegarasiz)
  getUngrouped: (search?: string) =>
    api.get('/users/ungrouped', { params: { search } }),

  // Teacher uchun tezkor endpoint — bitta DB query
  getMyStudents: (page: number = 1, limit: number = 100, search?: string) =>
    api.get('/users/my-students', { params: { page, limit, search } }),

  getById: (id: string) => api.get(`/users/${id}`),

  create: (data: any) => api.post('/users', data),

  bulkCreate: (data: { users: any[] }) => api.post('/users/bulk', data),

  update: (id: string, data: any) => api.put(`/users/${id}`, data),

  delete: (id: string) => api.delete(`/users/${id}`),

  /** Foydalanuvchini barcha qurilmalardan chiqarish (faqat admin) */
  forceLogout: (id: string) => api.post(`/users/${id}/force-logout`),

  /**
   * Hammasini birdan chiqarish (faqat admin).
   * role: 'student' | 'non_student' | undefined (hammasi).
   * Buyruq bergan admin o'zi chiqarilmaydi.
   */
  forceLogoutAll: (role?: 'student' | 'non_student') =>
    api.post('/users/force-logout-all', { role }),
};

export const milestonesApi = {
  /** Guruhning demo day / imtihon bosqichlari */
  getByGroup: (groupId: string) => api.get(`/milestones/group/${groupId}`),

  /** Jadvalni qayta qurish (admin) */
  sync: (groupId: string) => api.post(`/milestones/group/${groupId}/sync`),

  /** O'qituvchi taklif qilingan kunlardan birini tanlaydi */
  pickDate: (id: string, date: string) => api.patch(`/milestones/${id}/date`, { date }),

  /** Demo day o'tkazildi (imtihon avtomatik aniqlanadi) */
  markHeld: (id: string) => api.post(`/milestones/${id}/held`),

  /** Ekran tepasidagi banner — javob rolga qarab filtrlanadi */
  warnings: () => api.get('/milestones/warnings'),

  /** Nazorat paneli ro'yxati */
  overview: (params?: { type?: string; status?: string; teacherId?: string }) =>
    api.get('/milestones/overview', { params }),

  /** Oylik statistika, masalan "2026-10" */
  summary: (month?: string) => api.get('/milestones/summary', { params: { month } }),

  /** Boshlanish sanasi / kurs uzunligi belgilanmagan guruhlar */
  unconfigured: () => api.get('/milestones/unconfigured'),
};

export const groupsApi = {
  /** O'qituvchi: o'z faol guruhlaridan boshlanish sanasi kiritilmaganlari */
  startDateMissing: () => api.get<{ success: boolean; data: { id: string; name: string }[] }>('/groups/start-date/missing'),
  /** Boshlanish sanasi: o'qituvchi — o'z guruhiga bir marta; admin/edit_group — istalgan payt */
  setStartDate: (id: string, startDate: string) => api.patch(`/groups/${id}/start-date`, { startDate }),
  getAll: (page: number = 1, limit: number = 100, search?: string, teacherId?: string) =>
    api.get('/groups', { params: { page, limit, search, teacherId } }),

  getById: (id: string) => api.get(`/groups/${id}`),

  create: (data: any) => api.post('/groups', data),

  update: (id: string, data: any) => api.put(`/groups/${id}`, data),

  delete: (id: string) => api.delete(`/groups/${id}`),

  /** Bitiruv — o'chirish emas: guruh arxivga tushadi, tarixi saqlanadi */
  graduate: (id: string) => api.post(`/groups/${id}/graduate`),

  /** Arxivdan qaytarish */
  ungraduate: (id: string) => api.post(`/groups/${id}/ungraduate`),

  /** Tamomlagan guruhlar */
  getArchived: (search?: string) => api.get('/groups/archived', { params: { search } }),

  addStudent: (groupId: string, studentId: string) =>
    api.post(`/groups/${groupId}/students`, { studentId }),

  addStudentsBulk: (groupId: string, studentIds: string[]) =>
    api.post(`/groups/${groupId}/students/bulk`, { studentIds }),

  removeStudent: (groupId: string, studentId: string) =>
    api.delete(`/groups/${groupId}/students/${studentId}`),

  transferStudent: (fromGroupId: string, toGroupId: string, studentId: string) =>
    api.post('/groups/transfer-student', { fromGroupId, toGroupId, studentId }),

  assignNormatives: (groupId: string, normativeIds: string[]) =>
    api.post(`/groups/${groupId}/normatives`, { normativeIds }),

  generateChatCode: (groupId: string) =>
    api.post(`/groups/${groupId}/chat-code`),

  unlinkChat: (groupId: string) =>
    api.delete(`/groups/${groupId}/chat-link`),
};

export const normativesApi = {
  getAll: (page: number = 1, limit: number = 100, search?: string) =>
    api.get('/normatives', { params: { page, limit, search } }),

  getById: (id: string) => api.get(`/normatives/${id}`),

  create: (data: any) => api.post('/normatives', data),

  update: (id: string, data: any) => api.put(`/normatives/${id}`, data),

  delete: (id: string) => api.delete(`/normatives/${id}`),

  /** Barcha normativlar JSON sifatida (faqat admin) */
  exportJson: () => api.get('/normatives/export'),

  /** dryRun=true — faqat oldindan ko'rish, hech narsa yozilmaydi */
  importJson: (payload: unknown, dryRun: boolean) =>
    api.post('/normatives/import', payload, { params: dryRun ? { dryRun: 1 } : undefined }),

  /** Arxivga olish / arxivdan chiqarish (faqat admin) */
  setArchived: (id: string, archived: boolean) => api.put(`/normatives/${id}`, { archived }),
};

// ─── Foundation 2026 ga o'tish (admin, bir martalik) ─────────────────────────
export interface Foundation2026Plan {
  version: string;
  category: string;
  oldCategory: string | null;
  applied: Record<string, unknown> | null;
  create: { taskNumber: number; title: string; code: string; hasImage: boolean }[];
  keep: { taskNumber: number; title: string; old: { id: string; taskNumber: number; title: string; submissions: number } | null }[];
  archive: { id: string; taskNumber: number; title: string; submissions: number }[];
  alreadyInNew: number;
  groups: {
    id: string;
    name: string;
    teacher: { id: string; fullName: string } | null;
    students: number;
    oldCount: number;
    newCount: number;
    otherCategories: string[];
    suggested: boolean;
    reason: string;
  }[];
  warnings: string[];
}
export const foundation2026Api = {
  plan: () => api.get<{ success: boolean; data: Foundation2026Plan }>('/normatives/foundation-2026/plan', { timeout: 60_000 }),
  apply: (groupIds: string[]) => api.post('/normatives/foundation-2026/apply', { groupIds }, { timeout: 120_000 }),
};

export const submissionsApi = {
  getPending: (params?: Record<string, string>) =>
    api.get('/submissions', { params }),

  getAll: (page: number = 1, limit: number = 200) =>
    api.get('/submissions/all', { params: { page, limit } }),

  getByStudent: (studentId: string, params?: Record<string, string>) =>
    api.get(`/submissions/student/${studentId}`, { params }),

  getById: (id: string) => api.get(`/submissions/${id}`),

  create: (data: any) => api.post('/submissions', data),

  check: (id: string, data: { result: string; comment?: string }) =>
    api.patch(`/submissions/${id}/check`, data),

  allowResubmit: (id: string) =>
    api.patch(`/submissions/${id}/allow-resubmit`),
};

export const statsApi = {
  getOverview: () => api.get('/stats/overview'),

  getTeachersRanking: () => api.get('/stats/teachers-ranking'),

  getTeacherStats: (teacherId?: string) =>
    api.get('/stats/teacher', { params: teacherId ? { teacherId } : {} }),

  getGroupStats: (groupId: string) =>
    api.get(`/stats/group/${groupId}`),

  getStudentStats: (studentId: string) =>
    api.get(`/stats/student/${studentId}`),

  // AI tahlil — o'quvchini normativlar bo'yicha AI bilan tahlil qilish
  analyzeStudentWithAI: (studentId: string) =>
    api.post(`/stats/student/${studentId}/ai-analyze`),
};

export const rankingsApi = {
  getOverall: (params?: Record<string, string | number>) =>
    api.get('/rankings/overall', { params }),

  getGroupRanking: (groupId: string) =>
    api.get(`/rankings/group/${groupId}`),

  getCategories: (params?: { groupId?: string; teacherId?: string }) =>
    api.get('/rankings/categories', { params }),
};

export const settingsApi = {
  getTutorialVideos: () =>
    api.get('/settings/tutorial-videos'),

  updateTutorialVideos: (data: {
    platformRules?: { youtubeUrl: string; title?: string; description?: string };
    normativeRules?: { youtubeUrl: string; title?: string; description?: string };
    obsStudio?: { youtubeUrl: string; title?: string; description?: string };
    youtubeChannel?: { youtubeUrl: string; title?: string; description?: string };
  }) => api.put('/settings/tutorial-videos', data),

  // Gemini AI sozlamalari
  getGeminiStatus: () => api.get('/settings/gemini'),
  updateGemini: (data: { apiKey?: string; model?: string; centerContext?: string }) => api.put('/settings/gemini', data),
  testGemini: () => api.post('/settings/gemini/test'),
};

// ─── Normativ natijalari paneli (mentor → guruh → o'quvchi jadvali) ────────
export type MatrixCode = 'g' | 'b' | 'r' | 'p';
export interface MatrixNormative {
  id: string;
  taskNumber: number;
  title: string;
  description: string | null;
  timeLimit: number | null;
  url: string | null;
  maxScore: number;
  isActive: boolean;
  /** Arxiv (eski tahrir) — pastda va xira ko'rsatiladi */
  archivedAt?: string | null;
  category: { id: string; name: string } | null;
}
export interface MatrixGroup {
  id: string;
  name: string;
  graduated: boolean;
  normativeIds: string[];
  students: { id: string; fullName: string; login: string }[];
}
export interface MatrixData {
  generatedAt: string;
  scope: 'all' | 'own';
  normatives: MatrixNormative[];
  teachers: { id: string | null; fullName: string; groups: MatrixGroup[] }[];
  /** [kod, ball, isbot videosi havolasi ('' — yo'q)] */
  cells: Record<string, Record<string, [MatrixCode, number, string]>>;
}
export interface MatrixFiltersQuery {
  teacherId?: string;
  groupId?: string;
  status?: 'active' | 'graduated' | 'all';
  categoryId?: string;
}
export const normativeMatrixApi = {
  options: () =>
    api.get<{
      success: boolean;
      data: {
        scope: 'all' | 'own';
        teachers: { id: string; fullName: string }[];
        hasUnassigned: boolean;
        groups: { id: string; name: string; teacherId: string | null; graduated: boolean }[];
        categories: { id: string; name: string }[];
      };
    }>('/normative-matrix/options'),
  get: (params: MatrixFiltersQuery) => api.get<{ success: boolean; data: MatrixData }>('/normative-matrix', { params, timeout: 60_000 }),
  excel: (params: MatrixFiltersQuery) => api.get('/normative-matrix/excel', { params, responseType: 'blob', timeout: 120_000 }),
};

// ─── Normativ deadline'lari: haftasiga N ta, muddat + qo'shimcha muddat ──────
export type DeadlineState = 'done' | 'grace_done' | 'late_done' | 'open' | 'grace' | 'missed' | 'na';
export interface DeadlineConfig {
  enabled: boolean;
  startDate: string | null;
  perWeek: number;
  graceDays: number;
  startedAt: string | null;
  startedById: string | null;
  pausedAt: string | null;
}
export interface DeadlineCounts {
  due: number;
  done: number;
  graceDone: number;
  lateDone: number;
  open: number;
  grace: number;
  missed: number;
}
export interface GroupScheduleInfo {
  dayType: 'juft' | 'toq' | 'har_kuni' | null;
  start: string | null;
  end: string | null;
}
export interface DeadlineWeekItem {
  normativeId: string;
  taskNumber: number;
  title: string;
  dueAt: string;
  graceEnd: string;
}
export interface DeadlineOverviewGroup {
  id: string;
  name: string;
  teacher: { id: string; fullName: string } | null;
  schedule: GroupScheduleInfo;
  students: number;
  planItems: number;
  planEnd: string | null;
  week: DeadlineCounts & { items: DeadlineWeekItem[] };
  missed: number;
  studentsWithMissed: number;
  warnings: string[];
}
export type DeadlineOverview =
  | { enabled: false; config: DeadlineConfig; canManage: boolean }
  | {
      enabled: true;
      config: DeadlineConfig;
      canManage: boolean;
      now: string;
      week: { start: string; end: string; isCurrent: boolean };
      totals: { week: DeadlineCounts; missed: number; studentsWithMissed: number };
      groups: DeadlineOverviewGroup[];
    };
export interface DeadlinePreview {
  startDate: string;
  perWeek: number;
  totals: { groups: number; withPlan: number; students: number; withWarnings: number };
  groups: {
    id: string;
    name: string;
    teacher: { id: string; fullName: string } | null;
    schedule: GroupScheduleInfo;
    students: number;
    normatives: number;
    weeks: number;
    firstWeek: string;
    firstDueAt: string | null;
    lastWeek: string | null;
    firstWeekItems: { id: string; taskNumber: number; title: string }[];
    warnings: string[];
  }[];
}
export interface DeadlinePlanItem {
  id: string;
  normativeId: string;
  taskNumber: number;
  title: string;
  category: string | null;
  excluded: boolean;
  seq: number;
}
export type DeadlineGroupDetail =
  | { enabled: false; config: DeadlineConfig; canManage: boolean; group: { id: string; name: string } }
  | {
      enabled: true;
      config: DeadlineConfig;
      canManage: boolean;
      now: string;
      currentWeek: string;
      group: { id: string; name: string; teacher: { id: string; fullName: string } | null; schedule: GroupScheduleInfo; warnings: string[] };
      weeks: { weekStart: string; dueAt: string; graceEnd: string; items: DeadlinePlanItem[] }[];
      students: {
        id: string;
        fullName: string;
        login: string;
        joinedAt: string;
        counts: DeadlineCounts;
        /** band ID → [holat, topshirilgan payt, isbot havolasi] */
        cells: Record<string, [DeadlineState, string | null, string]>;
      }[];
    };
export interface StudentDeadlineItem {
  groupId: string;
  groupName: string;
  normativeId: string;
  taskNumber: number;
  title: string;
  url: string;
  weekStart: string;
  when: 'this' | 'next' | 'past';
  dueAt: string;
  graceEnd: string;
  state: DeadlineState;
}
export type StudentDeadlines =
  | { enabled: false }
  | { enabled: true; now: string; graceDays: number; perWeek: number; counts: DeadlineCounts; items: StudentDeadlineItem[] };

// (Ok<T> pastda, kurator bo'limida e'lon qilingan)
export const deadlinesApi = {
  me: () => api.get<Ok<StudentDeadlines>>('/normative-deadlines/me'),
  overview: (week?: string) => api.get<Ok<DeadlineOverview>>('/normative-deadlines/overview', { params: week ? { week } : {}, timeout: 60_000 }),
  group: (groupId: string) => api.get<Ok<DeadlineGroupDetail>>(`/normative-deadlines/groups/${groupId}`, { timeout: 60_000 }),
  preview: (startDate: string, perWeek: number) => api.post<Ok<DeadlinePreview>>('/normative-deadlines/preview', { startDate, perWeek }, { timeout: 60_000 }),
  start: (body: { startDate: string; perWeek?: number; graceDays?: number }) =>
    api.post<Ok<{ config: DeadlineConfig; created: number }>>('/normative-deadlines/start', body, { timeout: 120_000 }),
  pause: () => api.post<Ok<{ config: DeadlineConfig }>>('/normative-deadlines/pause'),
  reset: () => api.delete<Ok<{ config: DeadlineConfig; removed: number }>>('/normative-deadlines/plan'),
  config: (body: { perWeek?: number; graceDays?: number }) => api.patch<Ok<{ config: DeadlineConfig }>>('/normative-deadlines/config', body),
  updateItems: (groupId: string, body: { ids: string[]; weekStart?: string; excluded?: boolean }) =>
    api.patch<Ok<{ updated: number }>>(`/normative-deadlines/groups/${groupId}/items`, body),
  rebuild: (groupId: string, fromWeek: string) => api.post<Ok<{ updated: number }>>(`/normative-deadlines/groups/${groupId}/rebuild`, { fromWeek }),
};

// ─── Kurator (demo-mentor): 2 oylik kuzatuv, dastur, jadval ────────────────
export type CuratorStatus = 'faol' | 'tugadi' | 'toxtatildi';
export type CuratorHomework = 'bajardi' | 'qisman' | 'bajarmadi';
export type CuratorLessonState = 'kutilmoqda' | 'otildi' | 'kelmadi';
export type BookingStatus = 'band' | 'keldi' | 'kelmadi' | 'bekor';

export interface CuratorTimeline {
  day: number;
  totalDays: number;
  daysLeft: number;
  expectedLessons: number;
  finished: boolean;
}
export interface CuratorProgressSummary {
  done: number;
  missed: number;
  total: number;
  next: { id: string; n: number; code: string; title: string; week: number; weekTitle: string } | null;
  lastDate: string | null;
}
export interface CuratorLessonContent {
  fact?: string | null;
  steps?: string[];
  prep?: string[];
  wow?: string | null;
  artifact?: string | null;
  homework?: string | null;
  tools?: { name: string; url: string }[];
  fallback?: string | null;
}
export interface CuratorLesson {
  id: string;
  n: number;
  code: string;
  week: number;
  weekTitle: string;
  /** A — wow, C — chempionat, Z — zaxira */
  kind: 'A' | 'C' | 'Z' | string;
  title: string;
  goal: string | null;
  content: CuratorLessonContent;
  isActive: boolean;
}
export interface CuratorMainStats {
  groups: { id: string; name: string; teacherName: string | null; joinedAt: string }[];
  lessons: { total: number; attended: number; absent: number; attendancePct: number | null; avgHomework: number | null; avgActivity: number | null };
  normatives: { assigned: number; g: number; b: number; r: number; p: number; donePct: number | null };
}
export interface CuratorStudentRow {
  id: string;
  status: CuratorStatus;
  demoDate: string;
  endDate: string;
  demoNote: string | null;
  timeline: CuratorTimeline;
  student: { id: string; fullName: string; login: string; isActive: boolean; accessBlocked: boolean };
  curator: { id: string; fullName: string };
  progress: CuratorProgressSummary;
  main: CuratorMainStats;
  nextBooking: { date: string; time: string } | null;
}
export interface CuratorStudentDetail {
  id: string;
  status: CuratorStatus;
  demoDate: string;
  endDate: string;
  demoNote: string | null;
  timeline: CuratorTimeline;
  canEdit: boolean;
  student: { id: string; fullName: string; login: string; isActive: boolean; accessBlocked: boolean; createdAt: string };
  curator: { id: string; fullName: string } | null;
  progress: CuratorProgressSummary;
  program: {
    lessonId: string;
    n: number;
    code: string;
    week: number;
    weekTitle: string;
    kind: string;
    title: string;
    state: CuratorLessonState;
    progressId: string | null;
    date: string | null;
    homework: CuratorHomework | null;
    note: string | null;
  }[];
  main: CuratorMainStats & {
    recentLessons: {
      id: string;
      date: string;
      groupName: string;
      topic: string | null;
      attended: boolean | null;
      homework: string | null;
      homeworkScore: number | null;
      activityScore: number | null;
      comment: string | null;
    }[];
    normativeList: { id: string; taskNumber: number; title: string; code: 'g' | 'b' | 'r' | 'p' | null; score: number | null; url: string | null; date: string | null }[];
  };
  bookings: { id: string; date: string; time: string; status: BookingStatus; lesson: { n: number; code: string | null; title: string } | null }[];
}
export interface CuratorSlot {
  id: string;
  date: string;
  startMinute: number;
  time: string;
  capacity: number;
  booked: number;
  free: number;
  isOpen: boolean;
  isPast: boolean;
  note: string | null;
  lesson: { id: string; n: number; code: string | null; title: string } | null;
  students: { bookingId: string; studentId: string; fullName: string; status: BookingStatus }[];
}
export interface CuratorDay {
  date: string;
  curatorId: string;
  isClosedDay: boolean;
  allowedMinutes: number[];
  slotMinutes: number;
  sessionMinutes: number;
  maxCapacity: number;
  slots: CuratorSlot[];
}
export interface CuratorListItem {
  id: string;
  fullName: string;
  login: string;
  avatarUrl: string | null;
  active: number;
  finished: number;
  stopped: number;
  ungrouped: number;
  slotsThisWeek: number;
}
export interface StudentCuratorInfo {
  id: string;
  status: CuratorStatus;
  demoDate: string;
  endDate: string;
  timeline: CuratorTimeline;
  curator: { id: string; fullName: string; avatarUrl: string | null; bio: string | null };
  progress: CuratorProgressSummary;
  program: { n: number; code: string; week: number; weekTitle: string; kind: string; title: string; goal: string | null; state: CuratorLessonState; date: string | null }[];
  bookings: { id: string; date: string; time: string; status: BookingStatus; lesson: { n: number; code: string | null; title: string } | null; canCancel: boolean }[];
}
export interface StudentCuratorSlot {
  slotId: string;
  date: string;
  time: string;
  capacity: number;
  booked: number;
  free: number;
  lesson: { n: number; code: string | null; title: string } | null;
  isMine: boolean;
  myBookingId: string | null;
  myStatus: BookingStatus | null;
  isPast: boolean;
  canBook: boolean;
  reason: string | null;
}
export interface CuratorSummary {
  id: string;
  status: CuratorStatus;
  demoDate: string;
  endDate: string;
  curator: { id: string; fullName: string };
  timeline: CuratorTimeline;
  progress: CuratorProgressSummary;
}

type Ok<T> = { success: boolean; data: T };
export const curatorApi = {
  // Kurator / nazorat
  curators: () => api.get<Ok<CuratorListItem[]>>('/curator/curators'),
  program: (all = false) =>
    api.get<Ok<{ sessionMinutes: number; months: number; lessons: CuratorLesson[]; canEdit: boolean }>>('/curator/program', { params: all ? { all: '1' } : {} }),
  createLesson: (data: Partial<CuratorLesson>) => api.post<Ok<CuratorLesson>>('/curator/program', data),
  updateLesson: (id: string, data: Partial<CuratorLesson>) => api.patch<Ok<CuratorLesson>>(`/curator/program/${id}`, data),
  students: (params: { curatorId?: string; status?: CuratorStatus | 'all'; search?: string; ungrouped?: '1' }) =>
    api.get<Ok<{ scope: 'own' | 'all'; totalLessons: number; items: CuratorStudentRow[] }>>('/curator/students', { params, timeout: 60_000 }),
  suggestLogin: () => api.get<Ok<{ login: string; password: string }>>('/curator/students/suggest-login'),
  createStudent: (data: { fullName: string; login: string; password: string; demoDate: string; demoNote?: string | null; curatorId?: string }) =>
    api.post<Ok<{ id: string; student: { id: string; fullName: string; login: string }; credentials: { login: string; password: string } }>>('/curator/students', data),
  assign: (data: { studentId: string; curatorId: string; demoDate: string; demoNote?: string | null }) => api.post<Ok<{ id: string }>>('/curator/students/assign', data),
  unassigned: (q: string) => api.get<Ok<{ id: string; fullName: string; login: string; groups: string[] }[]>>('/curator/students/unassigned', { params: { q } }),
  student: (id: string) => api.get<Ok<CuratorStudentDetail>>(`/curator/students/${id}`),
  updateStudent: (id: string, data: { status?: CuratorStatus; demoNote?: string | null; demoDate?: string; curatorId?: string }) =>
    api.patch(`/curator/students/${id}`, data),
  recordProgress: (id: string, data: { lessonId: string; attended: boolean; homework?: CuratorHomework | null; note?: string | null; date: string }) =>
    api.post(`/curator/students/${id}/progress`, data),
  deleteProgress: (progressId: string) => api.delete(`/curator/progress/${progressId}`),
  day: (date: string, curatorId?: string) => api.get<Ok<CuratorDay>>('/curator/slots/day', { params: { date, curatorId } }),
  setDay: (data: { date: string; minutes: number[]; capacity?: number; lessonId?: string | null; curatorId?: string }) =>
    api.put<Ok<CuratorDay>>('/curator/slots/day', data),
  updateSlot: (id: string, data: { isOpen?: boolean; capacity?: number; lessonId?: string | null; note?: string | null }) =>
    api.patch(`/curator/slots/${id}`, data),
  deleteSlot: (id: string) => api.delete(`/curator/slots/${id}`),
  addToSlot: (slotId: string, studentId: string) => api.post(`/curator/slots/${slotId}/bookings`, { studentId }),
  markAttendance: (bookingId: string, status: 'keldi' | 'kelmadi') =>
    api.patch<Ok<{ success: boolean; progressLesson: string | null }>>(`/curator/bookings/${bookingId}/attendance`, { status }),
  cancelBooking: (id: string) => api.delete(`/curator/bookings/${id}`),
  summary: (studentId: string) => api.get<Ok<CuratorSummary | null>>(`/curator/summary/${studentId}`),
  // O'quvchi
  me: () => api.get<Ok<{ enrollment: StudentCuratorInfo | null }>>('/curator/me'),
  available: (from?: string) => api.get<Ok<{ reason: string | null; slots: StudentCuratorSlot[] }>>('/curator/available', { params: from ? { from } : {} }),
  book: (slotId: string) => api.post<Ok<{ id: string; date: string; time: string }>>('/curator/bookings', { slotId }),
};

/** Xatolik matni (backend: { error: { message } }) */
export const apiErrorText = (e: any, fallback = 'Xatolik yuz berdi'): string =>
  e?.response?.data?.error?.message || e?.response?.data?.message || fallback;

// ─── O'quvchi kirishini yopish/ochish (to'lov va h.k.) ─────────────────────
export interface StudentAccessStatus {
  blocked: boolean;
  blockedAt?: string;
  reason?: 'payment' | 'other' | null;
  note?: string | null;
  blockedBy?: { id: string; fullName: string | null } | null;
}
export const studentAccessApi = {
  /** Guruhdagi kirishi yopilganlar: { [studentId]: holat } */
  groupStatus: (groupId: string) =>
    api.get<{ success: boolean; data: Record<string, StudentAccessStatus> }>(`/student-access/group/${groupId}`),
  blocked: () => api.get('/student-access/blocked'),
  block: (studentId: string, data: { reason: 'payment' | 'other'; note?: string | null }) =>
    api.post<{ success: boolean; data: StudentAccessStatus }>(`/student-access/${studentId}/block`, data),
  unblock: (studentId: string) => api.post(`/student-access/${studentId}/unblock`),
};

export const freezesApi = {
  // Muzlatish (admin, administrator, sotuv_operatori, kassir)
  freeze: (data: {
    studentId: string;
    reason: string;
    detailedNote?: string;
    phone?: string;
    startDate?: string;
    filial?: string;
  }) => api.post('/freezes', data),

  // Ro'yxat (admin, filial_rahbari, kassir)
  getAll: (params?: {
    month?: number;
    year?: number;
    reason?: string;
    teacherName?: string;
    filial?: string;
    search?: string;
  }) => api.get('/freezes', { params }),

  // Hisobot (5 tab uchun ma'lumotlar)
  getReport: (month: number, year: number) =>
    api.get('/freezes/report', { params: { month, year } }),

  // O'qituvchilar reytingi
  getTeacherRating: (month: number, year: number) =>
    api.get('/freezes/teacher-rating', { params: { month, year } }),

  // Gemini AI tahlil
  analyzeWithAI: (month: number, year: number) =>
    api.post('/freezes/ai-analyze', { month, year }),

  // Operator gaplashish scriptini olish
  getOperatorScript: (id: string) =>
    api.post(`/freezes/${id}/script`),

  // Bekor qilish (admin only)
  unfreeze: (id: string) => api.delete(`/freezes/${id}`),

  // O'qituvchi KPI batafsil ma'lumotlari
  getTeacherKpiDetails: (teacherId: string, month: number, year: number) =>
    api.get(`/freezes/teacher-rating/${teacherId}/kpi`, { params: { month, year } }),
};

export const notificationsApi = {
  getAll: () => api.get('/notifications'),

  markAsRead: (id: string) => api.patch(`/notifications/${id}/read`),

  markAllAsRead: () => api.patch('/notifications/read-all'),
};

export const exportApi = {
  exportGroup: (groupId: string) =>
    api.get(`/export/group/${groupId}`, { responseType: 'blob' }),

  exportOverview: () =>
    api.get('/export/overview', { responseType: 'blob' }),

  exportMonthlyReport: () =>
    api.get('/export/monthly-report', { responseType: 'blob' }),

  exportStudent: (studentId: string) =>
    api.get(`/export/student/${studentId}`, { responseType: 'blob' }),
};

export const backupApi = {
  downloadBackup: () => api.get('/backup/download', { responseType: 'blob' }),
  restoreBackup: (data: any) => api.post('/backup/restore', data),
};

export const trashApi = {
  getGroups: (page: number = 1, search?: string) =>
    api.get('/trash/groups', { params: { page, search } }),

  getUsers: (page: number = 1, search?: string, role?: string) =>
    api.get('/trash/users', { params: { page, search, role } }),

  restoreGroup: (id: string) => api.post(`/trash/groups/${id}/restore`),

  restoreUser: (id: string) => api.post(`/trash/users/${id}/restore`),

  permanentlyDeleteGroup: (id: string) => api.delete(`/trash/groups/${id}/permanent`),

  permanentlyDeleteUser: (id: string) => api.delete(`/trash/users/${id}/permanent`),

  emptyTrash: () => api.delete('/trash/empty'),
};

export const categoriesApi = {
  getAll: () => api.get('/categories'),
  create: (data: any) => api.post('/categories', data),
  update: (id: string, data: any) => api.put(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
};

export const checklistApi = {
  getToday: () => api.get('/checklist/today'),
  getDay: (date: string) => api.get('/checklist/day', { params: { date } }),
  getWeekly: () => api.get('/checklist/weekly'),
  toggle: (itemId: string) => api.post(`/checklist/${itemId}/toggle`),
};

export const monitoringApi = {
  // Guruhlar ro'yxati (rang indikatori bilan)
  getGroups: () => api.get('/monitoring/groups'),

  // Guruh dashboard — o'quvchilar + oxirgi fikrlar
  getGroupDashboard: (groupId: string) => api.get(`/monitoring/groups/${groupId}`),

  // Guruh qo'ng'iroqlar tarixi
  getGroupCalls: (groupId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/monitoring/groups/${groupId}/calls`, { params }),

  // O'quvchi timeline
  getStudentTimeline: (studentId: string) =>
    api.get(`/monitoring/students/${studentId}/timeline`),

  // Yangi qo'ng'iroq sessiyasi
  createCall: (data: { groupId: string; summary?: string; callDate?: string }) =>
    api.post('/monitoring/calls', data),

  // Qo'ng'iroqni o'chirish
  deleteCall: (callId: string) => api.delete(`/monitoring/calls/${callId}`),

  // Fikr qo'shish
  addNote: (callId: string, data: {
    studentId: string;
    mood: string;
    note: string;
    tags?: string[];
  }) => api.post(`/monitoring/calls/${callId}/notes`, data),

  // Fikr tahrirlash
  updateNote: (noteId: string, data: {
    mood?: string;
    note?: string;
    tags?: string[];
  }) => api.put(`/monitoring/notes/${noteId}`, data),

  // Fikr o'chirish
  deleteNote: (noteId: string) => api.delete(`/monitoring/notes/${noteId}`),

  // Guruh AI tahlil
  analyzeGroup: (groupId: string) =>
    api.post(`/monitoring/groups/${groupId}/ai-analyze`),

  // O'qituvchi AI tahlil
  analyzeTeacher: (teacherId: string) =>
    api.post(`/monitoring/teachers/${teacherId}/ai-analyze`),

  // O'quvchi bilan ishlash uchun AI script generatsiyasi
  generateStudentScript: (studentId: string) =>
    api.post(`/monitoring/students/${studentId}/script`),
};

export const chatbotApi = {
  ask: (message: string) => api.post('/chatbot/ask', { message }),
};

export const predictionsApi = {
  // Dropout xavfi bashorati (admin uchun)
  getDropout: () => api.get('/predictions/dropout'),

  // Revenue bashorati (admin uchun)
  getRevenue: () => api.get('/predictions/revenue'),
};

export const feedbackApi = {
  // O'quvchi feedback beradi
  create: (data: { message: string; type?: string }) => api.post('/feedback', data),

  // O'z feedbacklarini ko'rish
  getMy: () => api.get('/feedback/my'),

  // Admin: barcha feedbacklar
  getAll: () => api.get('/feedback'),

  // Admin: feedbackga javob berish
  reply: (id: string, reply: string) => api.patch(`/feedback/${id}/reply`, { reply }),

  // O'quvchi: o'zining AI tahlilini ko'rish
  getMyAiAnalysis: () => api.get('/feedback/ai-analysis'),
};

// ============ EXAM API ============
export const examApi = {
  // ── O'quvchi: o'z profilidan ──
  /** Guruhiga biriktirilgan, hozir kirsa bo'ladigan imtihonlar */
  getMyActive: () => api.get('/exam/my-active'),
  /** O'z imtihon natijalari */
  getMyResults: () => api.get('/exam/my-results'),
  /** Profildan kirish — login/parol qayta kerak emas */
  enter: (id: string) => api.post(`/exam/${id}/enter`),

  // ── O'qituvchi: guruhga biriktirish ──
  getGroups: (id: string) => api.get(`/exam/${id}/groups`),
  setGroups: (id: string, groupIds: string[]) => api.patch(`/exam/${id}/groups`, { groupIds }),

  // Teacher
  create: (data: any) => api.post('/exam', data),
  getMyExams: () => api.get('/exam'),
  getById: (id: string) => api.get(`/exam/${id}`),
  activate: (id: string) => api.patch(`/exam/${id}/activate`),
  complete: (id: string) => api.patch(`/exam/${id}/complete`),
  delete: (id: string) => api.delete(`/exam/${id}`),
  update: (id: string, data: any) => api.patch(`/exam/${id}`, data),
  
  // Global
  getGlobalExams: () => api.get('/exam/global'),
  activateGlobalExam: (id: string) => api.post(`/exam/global/${id}/activate`),
  addQuestions: (id: string, questions: any[]) => api.post(`/exam/${id}/questions`, { questions }),
  addQuestionWithImage: (id: string, form: FormData) => api.post(`/exam/${id}/questions`, form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  bulkAddQuestions: (id: string, questions: any[]) => api.post(`/exam/${id}/questions/bulk`, { questions }),
  updateQuestionWithImage: (id: string, qId: string, form: FormData) => api.put(`/exam/${id}/questions/${qId}`, form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteQuestion: (examId: string, qId: string) => api.delete(`/exam/${examId}/questions/${qId}`),
  shuffleOptions: (id: string) => api.post(`/exam/${id}/shuffle-options`),
  getResults: (id: string) => api.get(`/exam/${id}/results`),
  getAllResults: () => api.get('/exam/results/all'),
  gradeParticipant: (examId: string, participantId: string, data: any) =>
    api.patch(`/exam/${examId}/grade/${participantId}`, data),

  // Student (public — no auth, just accessCode)
  getByCode: (code: string) => api.get(`/exam/join/${code}`),
  startExam: (code: string, credentials: { login: string; password: string }) =>
    api.post(`/exam/join/${code}/start`, credentials),
  submitTest: (code: string, data: { participantId: string; sessionToken: string; answers: any[] }) =>
    api.post(`/exam/join/${code}/submit-test`, data),
  submitVideos: (code: string, data: { participantId: string; sessionToken: string; aiVideoUrl?: string; projectVideoUrl?: string; step2Content?: string; step3Content?: string }) =>
    api.post(`/exam/join/${code}/submit-videos`, data),
};

export const botApi = {
  sendDailyReport: (action?: 'send' | 'preview') => api.post('/bot/send-daily-report', { action }),

  getInfo: () => api.get('/bot/info'),

  getParentCoverage: (params?: { groupId?: string; teacherId?: string }) =>
    api.get('/bot/parents', { params }),

  aiPolishBroadcast: (message: string) =>
    api.post('/bot/parents/ai-polish', { message }),

  broadcastToParents: (data: { groupId?: string; teacherId?: string; category?: string; message: string }) =>
    api.post('/bot/parents/broadcast', data),

  /** Normativ eslatmasi (har kuni 20:00) o'chirilgan o'qituvchilar */
  getReminderMutes: () => api.get('/bot/reminder-mutes'),
  setReminderMutes: (teacherIds: string[]) => api.put('/bot/reminder-mutes', { teacherIds }),
};

// ============ LIVE QUIZ API ============
export const liveQuizApi = {
  // Teacher / Admin — o'z quizlari
  create: (data: { title: string; description?: string; categoryId?: string; timePerQ?: number; isGlobal?: boolean }) => api.post('/live-quiz', data),
  getMyQuizzes: () => api.get('/live-quiz'),
  getGlobalQuizzes: () => api.get('/live-quiz/global'),
  getById: (id: string) => api.get(`/live-quiz/${id}`),
  update: (id: string, data: { title?: string; description?: string; categoryId?: string; timePerQ?: number; isGlobal?: boolean }) => api.patch(`/live-quiz/${id}`, data),
  deleteQuiz: (id: string) => api.delete(`/live-quiz/${id}`),
  addQuestions: (id: string, questions: any[]) => api.post(`/live-quiz/${id}/questions`, { questions }),
  bulkAddQuestions: (id: string, questions: any[]) => api.post(`/live-quiz/${id}/questions/bulk`, { questions }),
  updateQuestion: (quizId: string, qId: string, data: any) => api.patch(`/live-quiz/${quizId}/questions/${qId}`, data),
  deleteQuestion: (quizId: string, qId: string) => api.delete(`/live-quiz/${quizId}/questions/${qId}`),
  useGlobalQuiz: (id: string) => api.post(`/live-quiz/${id}/use`),
  startQuiz: (id: string, data?: { musicId?: string; groupId?: string }) => api.patch(`/live-quiz/${id}/start`, data),     // Yangi kod + lobby
  launchQuiz: (id: string) => api.patch(`/live-quiz/${id}/launch`),   // 1-savolni yuborish (taymer ishga tushadi)
  showQuestion: (id: string) => api.patch(`/live-quiz/${id}/show-question`), // Joriy savol index ni yuborish
  nextQuestion: (id: string, questionId?: string) => api.patch(`/live-quiz/${id}/next`, { questionId }),   // Leaderboard ko'rsatish (savol o'tmaydi)
  finishQuiz: (id: string) => api.patch(`/live-quiz/${id}/finish`),
  getStats: (id: string) => api.get(`/live-quiz/${id}/stats`),
  getResults: () => api.get('/live-quiz/results/all'),
  getMusics: () => api.get('/live-quiz/music'),
  uploadMusic: (title: string, file: File) => {
    const form = new FormData();
    form.append('title', title);
    form.append('music', file);
    return api.post('/live-quiz/music', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  deleteMusic: (id: string) => api.delete(`/live-quiz/music/${id}`),
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/live-quiz/upload-image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  // Player (public)
  getByCode: (code: string) => api.get(`/live-quiz/join/${code}`),
  joinQuiz: (code: string, fullName: string) => api.post(`/live-quiz/join/${code}/enter`, { fullName }),
  rejoinQuiz: (code: string, playerId: string | null, fullName: string) =>
    api.post(`/live-quiz/join/${code}/rejoin`, { playerId, fullName }),
  updatePlayerName: (playerId: string, fullName: string) => api.put(`/live-quiz/player/${playerId}`, { fullName }),
  submitAnswer: (data: { playerId: string; questionId: string; selected: number; timeMs: number }) =>
    api.post('/live-quiz/answer', data),
  kickPlayer: (quizId: string, playerId: string) => api.delete(`/live-quiz/${quizId}/player/${playerId}`),
  leaveQuiz: (playerId: string) => api.post(`/live-quiz/player/${playerId}/leave`),
};

export const lessonsApi = {
  // Papkalar
  getFolders: (parentId?: string | null) => api.get('/lessons/folders', { params: parentId ? { parentId } : {} }),
  getFolderTree: () => api.get('/lessons/folders/tree'),
  createFolder: (data: { name: string; description?: string; icon?: string; order?: number; parentId?: string | null }) =>
    api.post('/lessons/folders', data),
  updateFolder: (id: string, data: { name?: string; description?: string; icon?: string; order?: number }) =>
    api.patch(`/lessons/folders/${id}`, data),
  deleteFolder: (id: string) => api.delete(`/lessons/folders/${id}`),

  // Darsliklar
  getItems: (folderId: string) => api.get(`/lessons/folders/${folderId}/items`),
  addItem: (folderId: string, data: { title: string; url: string; type?: string; order?: number }) =>
    api.post(`/lessons/folders/${folderId}/items`, data),
  updateItem: (itemId: string, data: { title?: string; url?: string; type?: string; order?: number; folderId?: string }) =>
    api.patch(`/lessons/items/${itemId}`, data),
  deleteItem: (itemId: string) => api.delete(`/lessons/items/${itemId}`),
  /** Papka ichidagi darsliklarning yangi tartibi (to'liq ro'yxat) */
  reorderItems: (folderId: string, ids: string[]) =>
    api.put(`/lessons/folders/${folderId}/items/order`, { ids }),
  /** Bir darajadagi papkalarning yangi tartibi (parentId null = bosh daraja) */
  reorderFolders: (parentId: string | null, ids: string[]) =>
    api.put('/lessons/folders/order', { parentId, ids }),

  // Ruxsatlar
  getFolderAccess: (folderId: string) => api.get(`/lessons/folders/${folderId}/access`),
  syncAccess: (folderId: string, teacherIds: string[]) =>
    api.post(`/lessons/folders/${folderId}/access`, { teacherIds }),

  // O'qituvchilar ro'yxati
  getTeachers: () => api.get('/lessons/teachers'),
};

export const lessonSessionsApi = {
  start: (groupId: string, topic?: string) =>
    api.post('/lesson-sessions/start', { groupId, topic }),

  getToday: (groupId: string) =>
    api.get('/lesson-sessions/today', { params: { groupId } }),

  getById: (id: string) => api.get(`/lesson-sessions/${id}`),

  /** homework = null -> adashib qo'yilgan bahoni bekor qilish */
  gradeHomework: (sessionId: string, studentId: string, homework: 'toliq' | 'qisman' | 'bajarmagan' | 'kelmadi' | null, comment?: string) =>
    api.patch(`/lesson-sessions/${sessionId}/homework`, { studentId, homework, comment }),

  /** activityScore = null -> bahoni bekor qilish */
  gradeActivity: (sessionId: string, studentId: string, activityScore: number | null) =>
    api.patch(`/lesson-sessions/${sessionId}/activity`, { studentId, activityScore }),

  // delta: musbat son = qo'shish, manfiy son (masalan -5) = ayirish
  gradeCoin: (sessionId: string, studentId: string, delta: number) =>
    api.patch(`/lesson-sessions/${sessionId}/coin`, { studentId, delta }),

  finalize: (sessionId: string) => api.post(`/lesson-sessions/${sessionId}/finalize`),

  // Faqat admin
  adminUnlock: (groupId: string, note: string, date?: string) =>
    api.post('/lesson-sessions/admin/unlock', { groupId, note, date }),

  adminUngraded: () => api.get('/lesson-sessions/admin/ungraded'),
  /** So'nggi kunlarda avtomatik yopilgan darslar (o'tgan kunni ochish uchun) */
  adminClosed: (days = 7) => api.get('/lesson-sessions/admin/closed', { params: { days } }),
};

export const groupEventsApi = {
  create: (data: { groupId: string; title: string; eventAt: string; place?: string; description?: string }) =>
    api.post('/group-events', data),

  getByGroup: (groupId: string) => api.get('/group-events', { params: { groupId } }),

  getRsvpSummary: (id: string) => api.get(`/group-events/${id}/rsvp-summary`),

  delete: (id: string) => api.delete(`/group-events/${id}`),
};

export const appealsApi = {
  getAll: (params?: { from?: string; to?: string; type?: string; status?: string; groupId?: string; teacherId?: string }) =>
    api.get('/appeals', { params }),

  getById: (id: string) => api.get(`/appeals/${id}`),

  reply: (id: string, reply: string) => api.patch(`/appeals/${id}/reply`, { reply }),

  updateStatus: (id: string, status: string) => api.patch(`/appeals/${id}/status`, { status }),

  exportExcel: (params?: { from?: string; to?: string }) =>
    api.get('/appeals/export', { params, responseType: 'blob' }),
};

export const eventFeedbackApi = {
  getAll: (params?: { groupId?: string; teacherId?: string; eventId?: string; from?: string; to?: string }) =>
    api.get('/event-feedback', { params }),

  getStats: (params?: { groupId?: string; teacherId?: string; eventId?: string; from?: string; to?: string }) =>
    api.get('/event-feedback/stats', { params }),

  aiAnalyze: (params?: { groupId?: string; teacherId?: string; eventId?: string; from?: string; to?: string }) =>
    api.get('/event-feedback/ai-analyze', { params }),
};

// ============ RUXSATLAR ============
export const permissionsApi = {
  // O'zining ruxsatlari — tugmalarni ko'rsatish/yashirish uchun
  getMine: () => api.get('/permissions/me'),

  // Admin: mavjud ruxsatlar ro'yxati
  getCatalog: () => api.get('/permissions/catalog'),

  // Admin: odamlar + ularning ruxsatlari
  getUsers: (params?: { search?: string; role?: string }) =>
    api.get('/permissions/users', { params }),

  // Admin: bitta odamning ruxsatlarini to'liq belgilash
  setUserPermissions: (userId: string, permissions: string[]) =>
    api.put(`/permissions/users/${userId}`, { permissions }),
};

// ============ GAMIFIKATSIYA — COIN ============
export const coinsApi = {
  getBalance: (studentId: string) => api.get(`/coins/balance/${studentId}`),

  getHistory: (studentId: string) => api.get(`/coins/history/${studentId}`),

  getTeacherStats: (period?: 'today' | 'week' | 'month') =>
    api.get('/coins/teacher-stats', { params: { period } }),

  // O'quvchilar kesimi: kim qancha coin to'plagan / sarflagan
  getStudentStats: (params?: { period?: string; groupId?: string; teacherId?: string }) =>
    api.get('/coins/student-stats', { params }),

  // Bitta o'qituvchi qaysi o'quvchilarga qancha qo'ygan
  getTeacherBreakdown: (teacherId: string, period?: string) =>
    api.get(`/coins/teacher-breakdown/${teacherId}`, { params: { period } }),

  getSettings: () => api.get('/coins/settings'),

  updateSettings: (coinDailyLimitPerTeacher: number) =>
    api.put('/coins/settings', { coinDailyLimitPerTeacher }),
};

// ============ DO'KON ============
export const shopApi = {
  getItems: () => api.get('/shop/items'),

  createItem: (data: { name: string; description?: string; price: number; stock?: number | null; image?: File }) => {
    const form = new FormData();
    form.append('name', data.name);
    if (data.description) form.append('description', data.description);
    form.append('price', String(data.price));
    if (data.stock !== undefined && data.stock !== null) form.append('stock', String(data.stock));
    if (data.image) form.append('image', data.image);
    return api.post('/shop/items', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  updateItem: (id: string, data: Partial<{ name: string; description: string; price: number; stock: number | null; isActive: boolean; image: File }>) => {
    const form = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined) return;
      if (key === 'image' && value instanceof File) form.append('image', value);
      else if (key !== 'image') form.append(key, String(value));
    });
    return api.put(`/shop/items/${id}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  deleteItem: (id: string) => api.delete(`/shop/items/${id}`),

  createOrder: (itemId: string) => api.post('/shop/orders', { itemId }),

  getMyOrders: () => api.get('/shop/orders/mine'),

  listOrders: (params?: { status?: string; groupId?: string; teacherId?: string; from?: string; to?: string }) =>
    api.get('/shop/orders', { params }),

  fulfillOrder: (id: string) => api.patch(`/shop/orders/${id}/fulfill`),

  cancelOrder: (id: string, note?: string) => api.patch(`/shop/orders/${id}/cancel`, { note }),
};

// ============ ASSISTENT QABUL SOATLARI ============
export const supportHoursApi = {
  /** Ish vaqti, tushlik va chegaralar — backenddagi yagona manbadan */
  getRules: () => api.get('/support-hours/rules'),

  /** Assistentlar mehnati va reytingi (support_oversight ruxsati kerak) */
  getStats: (from: string, to: string) =>
    api.get('/support-hours/stats', { params: { from, to } }),

  // Assistent
  getMyDay: (date: string, assistantId?: string) =>
    api.get('/support-hours/my-day', { params: { date, assistantId } }),
  getMyWeek: (from: string, days = 7) =>
    api.get('/support-hours/my-week', { params: { date: from, days } }),
  setMyDay: (data: { date: string; hours: number[]; capacity?: number; note?: string | null; assistantId?: string }) =>
    api.put('/support-hours/my-day', data),
  toggleSlot: (id: string, isOpen: boolean) =>
    api.patch(`/support-hours/slots/${id}/toggle`, { isOpen }),
  deleteSlot: (id: string) => api.delete(`/support-hours/slots/${id}`),
  markAttendance: (bookingId: string, status: 'keldi' | 'kelmadi') =>
    api.patch(`/support-hours/bookings/${bookingId}/attendance`, { status }),

  // O'quvchi
  getAvailable: (date: string) => api.get('/support-hours/available', { params: { date } }),
  book: (slotId: string, topic?: string) => api.post('/support-hours/bookings', { slotId, topic }),
  cancelBooking: (id: string) => api.delete(`/support-hours/bookings/${id}`),
  getMyBookings: () => api.get('/support-hours/bookings/mine'),

  // Admin nazorati
  getOverview: (date: string) => api.get('/support-hours/overview', { params: { date } }),
  getAssistants: () => api.get('/support-hours/assistants'),
};

// ============ UYGA VAZIFA ============
export const homeworkApi = {
  // Bank (admin yozadi, o'qituvchi ko'radi)
  listBank: (params: { lessonItemId?: string; folderId?: string }) =>
    api.get('/homework/bank', { params }),
  createBank: (data: {
    lessonItemId: string;
    title: string;
    description?: string;
    contentType: 'link' | 'text';
    content: string;
    order?: number;
  }) => api.post('/homework/bank', data),
  updateBank: (id: string, data: Partial<{
    title: string;
    description: string | null;
    contentType: 'link' | 'text';
    content: string;
    order: number;
    isActive: boolean;
  }>) => api.put(`/homework/bank/${id}`, data),
  deleteBank: (id: string) => api.delete(`/homework/bank/${id}`),

  // O'qituvchi: darsga vazifa biriktirish
  getAssignOptions: (sessionId: string) => api.get(`/homework/session/${sessionId}/options`),
  /** extraLink — mentor o'zidan qo'shadigan qo'shimcha havola (ixtiyoriy) */
  assign: (sessionId: string, homeworkId: string, note?: string, extraLink?: string) =>
    api.post(`/homework/session/${sessionId}/assign`, { homeworkId, note, extraLink }),
  unassign: (sessionId: string) => api.delete(`/homework/session/${sessionId}/assign`),
  /** Shu darsda qaysi vazifa baholanayotgani (oldingi darsda berilgani) */
  getToGrade: (sessionId: string) => api.get(`/homework/session/${sessionId}/to-grade`),

  // O'quvchi
  getMine: () => api.get('/homework/mine'),
};

// ─────────────────────────────────────────────────────────────────────────────
//  Universal test paneli
//  Mentor qismi `api` (token bilan), ommaviy qism `publicApi` orqali —
//  ommaviy so'rovda 401 interceptor login sahifasiga uloqtirmasligi kerak.
// ─────────────────────────────────────────────────────────────────────────────
export const quizTestsApi = {
  // ── Mentor ──
  create: (data: any) => api.post('/quiz-tests', data),
  getMine: () => api.get('/quiz-tests'),
  getById: (id: string) => api.get(`/quiz-tests/${id}`),
  update: (id: string, data: any) => api.patch(`/quiz-tests/${id}`, data),
  remove: (id: string) => api.delete(`/quiz-tests/${id}`),
  duplicate: (id: string) => api.post(`/quiz-tests/${id}/duplicate`),
  preview: (id: string) => api.get(`/quiz-tests/${id}/preview`),

  // Savollar — rasm bo'lgani uchun FormData
  addQuestion: (id: string, form: FormData) =>
    api.post(`/quiz-tests/${id}/questions`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  bulkAddQuestions: (id: string, questions: any[]) =>
    api.post(`/quiz-tests/${id}/questions/bulk`, { questions }),
  updateQuestion: (id: string, qId: string, form: FormData) =>
    api.patch(`/quiz-tests/${id}/questions/${qId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteQuestion: (id: string, qId: string) =>
    api.delete(`/quiz-tests/${id}/questions/${qId}`),
  reorderQuestions: (id: string, ids: string[]) =>
    api.patch(`/quiz-tests/${id}/questions/reorder`, { ids }),

  // Natijalar
  getResults: (id: string) => api.get(`/quiz-tests/${id}/results`),
  /** Dizaynli Excel (3 varaq) — serverda quriladi */
  exportResults: (id: string) => api.get(`/quiz-tests/${id}/results/export`, { responseType: 'blob' }),
  getAttempt: (id: string, attemptId: string) =>
    api.get(`/quiz-tests/${id}/attempts/${attemptId}`),
  deleteAttempt: (id: string, attemptId: string) =>
    api.delete(`/quiz-tests/${id}/attempts/${attemptId}`),
  reviewAnswer: (id: string, answerId: string, data: { isCorrect: boolean; points?: number }) =>
    api.patch(`/quiz-tests/${id}/answers/${answerId}/review`, data),
};

// ─── MCP — Claude connector (Sozlamalar → Claude) ───────────────────────────
export interface McpConnection {
  id: string;
  clientId: string;
  clientName: string;
  redirectHost: string | null;
  user: { id: string; fullName: string; login: string };
  scopes: string[];
  canWrite: boolean;
  connectedAt: string;
  lastUsedAt: string | null;
  expiresAt: string;
}

/** OAuth/MCP so'rovi natijasi (diagnostika; maxfiy narsa yo'q) */
export interface McpEvent {
  at: string;
  method: string;
  path: string;
  status: number;
  ms: number;
  step: string;
  error?: string;
  detail?: string;
  clientAuth?: string;
  ua?: string;
}

export const mcpApi = {
  getConnections: () =>
    api.get<{ success: boolean; data: { enabled: boolean; serverUrl: string; scopes: string[]; connections: McpConnection[]; recentEvents?: McpEvent[] } }>(
      '/mcp/connections'
    ),
  revoke: (id: string) => api.delete(`/mcp/connections/${encodeURIComponent(id)}`),
  revokeAll: () => api.delete('/mcp/connections'),
  // Tashqi AI agent kalitlari (OAuth'siz Bearer) — /mcp va /api/agent/v1
  getAgentKeys: () =>
    api.get<{ success: boolean; data: { keys: McpAgentKey[]; mcpUrl: string; restUrl: string; expiryOptions: number[]; maxActive: number } }>(
      '/mcp/agent-keys'
    ),
  createAgentKey: (data: { name: string; access: 'read' | 'write'; expiresInDays: number | null }) =>
    api.post<{ success: boolean; data: McpAgentKey & { key: string } }>('/mcp/agent-keys', data),
  revokeAgentKey: (id: string) => api.delete(`/mcp/agent-keys/${id}`),
};

export interface McpAgentKey {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  canWrite: boolean;
  expiresAt: string | null;
  revokedAt: string | null;
  lastUsedAt: string | null;
  lastUsedIp: string | null;
  createdAt: string;
  owner: { id: string; fullName: string; login: string };
  status: 'active' | 'expired' | 'revoked' | 'owner_changed';
}

// ─── O'yinlar: "Tez yozish" ─────────────────────────────────────────────────
export type TypingCategory = 'text' | 'code' | 'battle';
export type TypingPeriod = 'week' | 'month' | 'all';
export interface TypingCounts {
  correctChars: number;
  totalKeys: number;
  errors: number;
  maxCombo: number;
}
export interface TypingLeaderRow {
  userId: string;
  fullName: string;
  value: number;
  accuracy: number | null;
  detail: string | null;
  extra: number | null;
  at: string | null;
  rank: number;
  groups: string[];
}

export const typingApi = {
  catalog: () => api.get('/typing/catalog'),
  startSolo: (data: { contentType: 'text' | 'code'; variant?: string; durationSec?: number; punctuation?: boolean; numbers?: boolean }) =>
    api.post('/typing/solo/start', data),
  // timeout: osilib qolgan so'rov abadiy "saqlanmoqda" bo'lib turmasin — qayta urinish SoloPractice'da
  finishSolo: (data: { sessionId: string; elapsedMs: number; counts: TypingCounts }) =>
    api.post('/typing/solo/finish', data, { timeout: 15_000 }),
  leaderboard: (params: { category: TypingCategory; period?: TypingPeriod; groupId?: string; limit?: number }) =>
    api.get('/typing/leaderboard', { params }),
  myStats: () => api.get('/typing/me/stats'),
  adminOverview: () => api.get('/typing/admin/overview'),
  adminLive: () => api.get('/typing/admin/live'),
  adminResults: (params: Record<string, string | number | undefined>) => api.get('/typing/admin/results', { params }),
  adminMatches: (params: { mode?: string; page?: number; limit?: number }) => api.get('/typing/admin/matches', { params }),
  adminMatch: (id: string) => api.get(`/typing/admin/matches/${id}`),
  adminStudentStats: (id: string) => api.get(`/typing/admin/students/${id}/stats`),
  // Sinf musobaqasi (mentor: o'zinikini, admin: hammasini)
  classMatches: (params: { page?: number; limit?: number }) => api.get('/typing/class/matches', { params }),
  classMatch: (id: string) => api.get(`/typing/class/matches/${id}`),
  classExcel: (id: string) => api.get(`/typing/class/matches/${id}/excel`, { responseType: 'blob' }),
};
