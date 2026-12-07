import { ApiError } from "./api";

/* Every UI string, following docs/context/glossary.md:
   English keywords for actions and nav, Thai sentences, casual tone. Thai only (D2). */

export const t = {
  brand: "Hopbu",
  tagline: "ที่รวมเกมจากนักพัฒนาอินดี้ไทย",

  nav: {
    home: "Home",
    browse: "Browse",
    myList: "My list",
    myGames: "My games",
    profile: "Profile",
    settings: "Settings",
    theme: "Theme",
    login: "Login",
    logout: "Logout",
    addGame: "Add game",
    back: "ย้อนกลับ",
    search: "ค้นหาเกม",
    menu: "เมนูบัญชี",
  },

  action: {
    play: "Play",
    like: "Like",
    save: "Save",
    saved: "Saved",
    share: "Share",
    post: "Post",
    edit: "Edit",
    delete: "Delete",
    cancel: "Cancel",
    confirm: "Confirm",
    publish: "Publish",
    unpublish: "Unpublish",
    saveDraft: "Save draft",
    seeMore: "ดูเพิ่ม",
    all: "ทั้งหมด",
    filter: "Filter",
    clearFilters: "Clear filters",
    replace: "Replace",
    connect: "Connect",
    disconnect: "Disconnect",
    copyLink: "Copy link",
    retry: "Retry",
    undo: "Undo",
    skip: "ข้ามไปก่อน",
    close: "ปิด",
  },

  rank: {
    trending: "Trending",
    mostLiked: "Most liked",
    popular: "Popular",
    new: "New",
    newest: "Newest",
    related: "Related games",
  },

  toast: {
    loginToLike: "Login เพื่อกด Like และเก็บเกมไว้ใน My list",
    loginToSave: "Login เพื่อกด Like และเก็บเกมไว้ใน My list",
    linkCopied: "Copy link แล้ว",
    posted: "Post แล้ว",
    commentDeleted: "Delete ความคิดเห็นแล้ว",
    restored: "เอากลับมาแล้ว",
    draftSaved: "Save draft แล้ว",
    published: "Publish แล้ว",
    unpublished: "Unpublish แล้ว",
    deleted: (name: string) => `Delete ${name} แล้ว`,
    savedToList: "Save ไว้ใน My list แล้ว",
    profileSaved: "Save แล้ว",
    connected: (provider: string) => `Connect ${provider} แล้ว`,
    disconnected: (provider: string) => `Disconnect ${provider} แล้ว`,
  },

  error: {
    network: "ไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองใหม่",
    generic: "ไม่สำเร็จ ลองใหม่อีกครั้ง",
    notFoundTitle: "ไม่เจอหน้านี้",
    notFoundBody: "ลิงก์อาจผิด หรือเกมนี้ถูกลบไปแล้ว",
    pageTitle: "โหลดหน้านี้ไม่สำเร็จ",
  },

  empty: {
    myList: "My list ยังว่างอยู่",
    myListBody: "ยังไม่มีเกมใน My list กด Save จากหน้าเกมที่ชอบได้เลย",
    myGames: "ยังไม่มีเกม ลองลงเกมแรกดู",
    search: (q: string) => `ไม่เจอเกมที่ตรงกับ “${q}”`,
    searchHint: "ลองพิมพ์ชื่อสั้นลง หรือดูใน Browse",
    browse: "ไม่เจอเกมที่ตรงกับ Filter นี้",
    comments: "ยังไม่มีความคิดเห็น เป็นคนแรกเลย",
  },

  myGames: {
    sub: "เกมที่คุณลงไว้ทั้งหมด",
    views: (n: string) => `${n} Views`,
    edited: (when: string) => `แก้ล่าสุด ${when}`,
    more: (name: string) => `More: ${name}`,
    deleteTitle: (name: string) => `ลบ ${name} ถาวร?`,
    deleteBody: "Like และความคิดเห็นทั้งหมดของเกมนี้จะหายไปด้วย และเอากลับมาไม่ได้",
    publishIncomplete: "ยัง Publish ไม่ได้ ข้อมูลยังไม่ครบ ไปเติมในหน้า Edit",
    tabs: "สถานะเกม",
    emptyTab: "ไม่มีเกมในแท็บนี้",
  },

  firstTime: {
    title: "ยินดีต้อนรับสู่ Hopbu",
    body: "ชื่อนี้จะโชว์บนเกมและความคิดเห็นของคุณ เปลี่ยนทีหลังได้ใน Settings",
    nameLabel: "ชื่อที่แสดง",
    nameTooShort: "ชื่อต้องยาวอย่างน้อย 2 ตัวอักษร",
  },

  myList: {
    sub: "เกมที่คุณ Save ไว้",
  },

  browse: {
    title: "Browse",
    count: (n: number) => `${n.toLocaleString("th-TH")} เกม`,
    shown: (shown: number, total: number) => `แสดง ${shown} จาก ${total}`,
    sort: "Sort",
    search: (q: string) => `ค้นหา: ${q}`,
    tag: (tag: string) => `Tag: ${tag}`,
    remove: (name: string) => `เอา ${name} ออก`,
    showResults: (n: number) => `ดู ${n.toLocaleString("th-TH")} เกม`,
    group: { genre: "Genre", platform: "Platform", style: "Play style", players: "Players" },
    emptyBody: "ลองเอาบาง Filter ออก หรือ Clear filters",
    emptySearchBody: "ลองพิมพ์ชื่อสั้นลง หรือ Clear filters",
  },

  login: {
    title: "Login",
    body: "Login เพื่อกด Like, Save เกมไว้ใน My list และ Post ความคิดเห็น",
    firstTime: "Login ครั้งแรก เราจะสร้างบัญชีให้เลย ไม่ต้องตั้งรหัสผ่าน",
    with: (provider: string) => `Continue with ${provider}`,
  },

  game: {
    by: "โดย",
    details: "รายละเอียด",
    media: "Screenshot และ Video",
    video: "Video",
    yourGame: "นี่คือเกมของคุณ ทุกคนเห็นหน้านี้แบบเดียวกับที่คุณเห็น",
    tag: "Tag",
    playBar: "Play",
  },

  comment: {
    heading: "ความคิดเห็น",
    placeholder: "เล่นแล้วเป็นยังไงบ้าง เล่าให้นักพัฒนาฟังหน่อย",
    label: "ความคิดเห็น",
    newest: "Newest",
    top: "Top",
    you: "คุณ",
    anonymous: "Anonymous",
    anonymousHint: "ไม่โชว์ชื่อและรูปของคุณในความคิดเห็นนี้",
    guestNote: "Login เพื่อใช้ชื่อของคุณ",
    developer: "Developer",
  },

  form: {
    optional: "ไม่บังคับ",
    maxImage: "ไม่เกิน 5MB",
    httpsOnly: "ต้องขึ้นต้นด้วย https://",
    beforePublish: "ก่อน Publish",
    unsavedChanges: "ยังไม่ได้ Save ออกจากหน้านี้เลยไหม",
  },

  settings: {
    lastProvider: "ต้องเหลืออย่างน้อย 1 ช่องทาง",
    notConnected: "ยังไม่ได้ Connect",
  },
} as const;

/* API error codes (sugar-cane-service API_STATUS.md, Conventions) → Thai. */
const ERROR_CODES: Record<string, string> = {
  unauthorized: "Login ก่อนนะ แล้วลองอีกครั้ง",
  forbidden: "คุณไม่มีสิทธิ์ทำสิ่งนี้",
  not_found: "ไม่เจอสิ่งที่หา อาจถูกลบไปแล้ว",
  conflict: "มีคนแก้ไปก่อนแล้ว รีเฟรชแล้วลองใหม่",
  too_large: "ไฟล์ใหญ่เกินไป ไม่เกิน 5MB",
  rate_limited: "ช้าลงหน่อยนะ รอสักครู่แล้วลองใหม่",
  unavailable: "ระบบไม่ว่างชั่วคราว ลองใหม่อีกสักครู่",
  invalid_field: "บางช่องยังไม่ถูกต้อง เช็กช่องที่ขึ้นสีแดง",
  publish_incomplete: "ยัง Publish ไม่ได้ ใส่ช่องที่ขึ้นสีแดงให้ครบก่อนนะ",
  invalid_event: "ไม่สำเร็จ ลองใหม่อีกครั้ง",
  last_provider: "ต้องเหลืออย่างน้อย 1 ช่องทาง Connect อันอื่นก่อนแล้วค่อย Disconnect",
  provider_in_use: "บัญชีนี้ผูกกับผู้ใช้อื่นอยู่แล้ว",
  email_required: "บัญชีนี้ไม่มีอีเมลที่ยืนยันแล้ว ลองช่องทางอื่นนะ",
  invalid_state: "Login หมดเวลา ลองใหม่อีกครั้ง",
  oauth_cancelled: "ยกเลิก Login แล้ว",
  oauth_failed: "Login ไม่สำเร็จ ลองใหม่อีกครั้ง",
};

/** Thai message for any thrown value; use it for toasts and inline alerts. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return ERROR_CODES[err.code] ?? t.error.generic;
  if (err instanceof TypeError) return t.error.network;
  return t.error.generic;
}

/** Thai message for a ?error=<code> from the OAuth callback redirect. */
export function errorForCode(code: string | null | undefined): string | null {
  if (!code) return null;
  return ERROR_CODES[code] ?? t.error.generic;
}
