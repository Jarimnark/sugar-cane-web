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
    about: "About",
    contact: "Contact",
    privacy: "Privacy",
    terms: "Terms",
  },

  site: {
    description: "ไม่รู้จะเล่นอะไร? Hopbu จัดให้ !",
    updated: (date: string) => `อัปเดตล่าสุด ${date}`,
  },

  feedback: {
    title: "Hopbu ควรแก้หรือเพิ่มอะไร?",
    sub: "บอกเราสั้น ๆ ได้เลย ทีมอ่านทุกข้อความ",
    label: "ข้อความ",
    placeholder: "เช่น อยากให้มีหมวดเกมเล่นสองคน",
    noLogin: "ไม่ต้อง Login",
    send: "Send",
    done: "ส่งแล้ว ขอบคุณที่ช่วยบอก",
    sendMore: "ส่งอีกข้อความ",
    max: 1000,
    errEmpty: "เขียนข้อความก่อนกด Send",
  },

  developers: {
    title: "เป็นนักพัฒนาเกม?",
    sub: "เอาเกมของคุณมาลง Hopbu ได้ฟรี ใส่ Link แล้วคนกด Play ได้ทันที",
    request: "เคลม แก้ไข หรือลบเกม",
    formTitle: "สำหรับนักพัฒนา",
    formSub:
      "เจอเกมของคุณบน Hopbu แต่คนอื่นเป็นคนลงไว้? เคลมความเป็นเจ้าของผ่านตรงนี้ได้เลย หรือถ้าอยากแก้ข้อมูลหรือเอาเกมออก ก็บอกเราได้เช่นกัน แค่บอกชื่อเกมกับสิ่งที่ต้องการ แล้วทิ้งช่องทางติดต่อไว้ ทีมจะติดต่อกลับไป ส่วนเกมที่คุณลงเอง แก้ได้เลยใน",
    message: "เกมไหน และอยากให้เราช่วยอะไร",
    aboutGame: (name: string, href: string) => `เกม: ${name} (${href})\n`,
    errChange: "บอกด้วยว่าอยากให้เราช่วยอะไร",
    contact: "ช่องทางติดต่อกลับ",
    contactPlaceholder: "อีเมล หรือ Link Facebook",
    errContact: "ใส่ช่องทางติดต่อ ทีมจะได้ตอบกลับได้",
    done: "ส่งแล้ว ทีมจะติดต่อกลับทางช่องทางที่ให้ไว้",
    claim: "เป็นผู้พัฒนาเกมนี้?",
    claimLink: "เคลม แก้ไข หรือลบเกม",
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

  profile: {
    games: "เกมที่ Publish",
    noGames: "ยังไม่มีเกมที่ Publish",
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
    group: {
      genre: "Genre",
      platform: "Platform",
      style: "Play style",
      players: "Players",
    },
    emptyBody: "ลองเอาบาง Filter ออก หรือ Clear filters",
    emptySearchBody: "ลองพิมพ์ชื่อสั้นลง หรือ Clear filters",
  },

  login: {
    title: "Login",
    body: "Login เพื่อกด Like, Save เกมไว้ใน My list และ Post ความคิดเห็น",
    firstTime: "Login ครั้งแรก เราจะสร้างบัญชีให้เลย ไม่ต้องตั้งรหัสผ่าน",
    agree: "การ Login ถือว่าคุณยอมรับ",
    and: "และ",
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

  editor: {
    toolbar: "จัดรูปแบบ",
    heading: "หัวข้อ",
    bold: "ตัวหนา",
    italic: "ตัวเอียง",
    underline: "ขีดเส้นใต้",
    list: "รายการ",
    listOrdered: "รายการตัวเลข",
    hint: "เลือกข้อความแล้วกดปุ่มด้านบนเพื่อจัดรูปแบบ",
  },

  gameForm: {
    addTitle: "Add game",
    addSub: "Save draft ได้ตลอด กรอกครบเมื่อไหร่ค่อย Publish",
    editSub: "แก้แล้วกด Save เกมจะอัปเดตทันที",
    editDraftSub: "Save draft ได้ตลอด กรอกครบเมื่อไหร่ค่อย Publish",
    save: "Save",
    saved: "Save แล้ว",
    info: "ข้อมูลเกม",
    media: "รูปและวิดีโอ",
    mediaSub: "รูปทั้งหมดเป็น 16:9",
    links: "Link",
    linksSub: "ใส่อย่างน้อย 1 Link ที่เปิดแล้วเล่นได้ทันที",
    category: "หมวดหมู่",
    categorySub: "ช่วยให้คนเจอเกมใน Browse",
    name: "ชื่อเกม",
    pitch: "คำโปรย",
    pitchPlaceholder: "ขายเกมให้ได้ใน 1 บรรทัด",
    pitchHint: "คนอ่านแค่ 3 วินาที เล่าว่าเกมสนุกตรงไหน",
    description: "รายละเอียด",
    descriptionPlaceholder: "เล่าเรื่องเกม วิธีเล่น และทีมที่ทำ",
    banner: "Banner",
    drop: "ลากรูปมาวาง หรือกดเพื่อเลือกไฟล์",
    dropHint: "16:9, JPG หรือ PNG, ไม่เกิน 5MB",
    uploading: "กำลังอัปโหลด…",
    screenshot: "Screenshot",
    screenshotMax: "สูงสุด 8 รูป",
    addScreenshot: "Add screenshot",
    removeScreenshot: (n: number) => `Delete screenshot ${n}`,
    removeBanner: "Delete banner",
    video: "Video",
    genre: "Genre",
    platform: "Platform",
    playStyle: "Play style",
    pickUpTo: (n: number) => `เลือก 1–${n}`,
    players: "Players",
    tag: "Tag",
    tagPlaceholder: "พิมพ์แล้วกด Enter เช่น pixel, แมว",
    tagHint: "ใช้หาเกมที่คล้ายกัน สูงสุด 5 อัน",
    removeTag: (tag: string) => `Remove ${tag}`,
    previewCap: "หน้าตาบนการ์ด",
    progress: (done: number, total: number) => `ครบ ${done} จาก ${total}`,
    check: {
      pitch: "คำโปรย",
      banner: "Banner",
      genre: "Genre",
      platform: "Platform",
      link: "Link อย่างน้อย 1 อัน",
      play_style: "Play style",
    },
    err: {
      name: "ชื่อเกมต้องยาวอย่างน้อย 2 ตัวอักษร",
      pitch: "ใส่คำโปรยสั้น ๆ 1 บรรทัด",
      banner: "ใส่ Banner 1 รูป",
      link: "ใส่อย่างน้อย 1 Link",
      https: "ใส่ Link ที่ขึ้นต้นด้วย https://",
      genre: "เลือก Genre อย่างน้อย 1 อัน",
      platform: "เลือก Platform อย่างน้อย 1 อัน",
      play_style: "เลือก Play style อย่างน้อย 1 อัน",
      fileType: "ใช้ไฟล์ JPG, PNG หรือ WebP",
      fileSize: "ไฟล์ใหญ่เกิน 5MB",
      description: "รายละเอียดยาวเกิน 5,000 ตัวอักษร",
      invalid: "ข้อมูลช่องนี้ไม่ถูกต้อง",
      missing: (n: number) => `ยังขาดอีก ${n} อย่าง ดูช่องที่เป็นสีแดง`,
    },
    unpublishGame: "Unpublish",
    deleteGame: "Delete game",
    leaveTitle: "ออกจากหน้านี้เลยไหม",
    leaveBody: "สิ่งที่แก้ไว้ยังไม่ได้ Save จะหายไป",
    leave: "ออกเลย",
  },

  form: {
    optional: "ไม่บังคับ",
    maxImage: "ไม่เกิน 5MB",
    httpsOnly: "ต้องขึ้นต้นด้วย https://",
    beforePublish: "ก่อน Publish",
    unsavedChanges: "ยังไม่ได้ Save ออกจากหน้านี้เลยไหม",
  },

  settings: {
    title: "Settings",
    nav: "Settings",
    profile: "Profile",
    profileSub: "ชื่อนี้โชว์บนเกมและความคิดเห็นของคุณ",
    photo: (name: string) => `รูปของ ${name}`,
    bio: "แนะนำตัว",
    login: "Login",
    lastProvider: "ต้องเหลืออย่างน้อย 1 ช่องทาง",
    connected: "Connected",
    onlyOne: "Connected, ช่องทางเดียวที่เหลือ",
    notConnected: "ยังไม่ได้ Connect",
    theme: "Theme",
    themeSub: "System จะตามการตั้งค่าของเครื่อง",
    themes: { light: "Light", system: "System", dark: "Dark" },
    account: "Account",
    devices: (n: number) => `Login อยู่ ${n} เครื่อง`,
    logoutOthers: "Logout เครื่องอื่นทั้งหมด",
    loggedOutOthers: "Logout เครื่องอื่นแล้ว",
    deleteAccount: "Delete account",
    deleteTitle: "ลบบัญชีถาวร?",
    deleteBody: (games: number) =>
      games > 0
        ? `เกมของคุณ ${games} เกมจะถูกเอาออกจาก Hopbu และ Login ด้วยบัญชีนี้ไม่ได้อีก เอากลับมาไม่ได้`
        : "Login ด้วยบัญชีนี้ไม่ได้อีก และเอากลับมาไม่ได้",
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
