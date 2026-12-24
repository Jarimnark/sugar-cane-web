import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/site/doc-page";
import { ButtonLink } from "@/components/ui/button";
import { t } from "@/lib/strings";

export const metadata: Metadata = {
  title: "About",
  description: "Hopbu คือที่รวมเกมจากนักพัฒนาอินดี้ไทย เปิดแล้วกด Play ได้เลย",
};

export default function AboutPage() {
  return (
    <DocPage title="About Hopbu" sub="ไม่รู้จะเล่นอะไร? Hopbu จัดให้ !">
      <div className="hb-prose">
        <p>
          Hopbu คือที่รวมเกมจากนักพัฒนาอินดี้ไทย ทั้งเกมที่เล่นบนเว็บได้ทันที และเกมบน Android กับ
          iOS เราอยากให้คนไทยเจอเกมดี ๆ ที่คนไทยทำ โดยไม่ต้องไล่หาจากหลายที่
        </p>
        <h2>สำหรับคนเล่น</h2>
        <ul>
          <li>
            เข้าไปดูเกมใน <Link href="/browse">Browse</Link> เลือกตาม Genre,
            Platform หรือจำนวนคนเล่น
          </li>
          <li>กด Play แล้วเล่นได้เลย ไม่ต้องสมัคร</li>
          <li>
            Login เพื่อกด Like, Save เกมไว้ใน My list และ Post ความคิดเห็นด้วยชื่อของคุณ
          </li>
        </ul>
        <h2>สำหรับนักพัฒนา</h2>
        <ul>
          <li>ลงเกมได้ฟรี ใส่ Banner, Screenshot และ Link ไปที่เล่นได้</li>
          <li>ดูยอด Views และ Like ของเกมคุณได้ใน My games</li>
          <li>
            ถ้าเกมของคุณถูกลงไว้โดยคนอื่น และอยากแก้หรือเอาออก บอกเราได้ที่{" "}
            <Link href="/contact#developers">Contact</Link>
          </li>
        </ul>
        <h2>คุยกับเรา</h2>
        <p>
          Hopbu ยังใหม่ และเราอยากรู้ว่าควรแก้หรือเพิ่มอะไร เขียนมาได้ที่{" "}
          <Link href="/contact#feedback">Contact</Link> ทีมอ่านทุกข้อความ
        </p>
      </div>
      <div className="hb-card__actions">
        <ButtonLink href="/browse" variant="primary">
          {t.nav.browse}
        </ButtonLink>
        <ButtonLink href="/games/new" variant="secondary" icon="plus">
          {t.nav.addGame}
        </ButtonLink>
      </div>
    </DocPage>
  );
}
