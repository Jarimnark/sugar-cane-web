import type { Metadata } from "next";
import Link from "next/link";
import { contactEmail, DocPage } from "@/components/site/doc-page";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Hopbu เก็บข้อมูลอะไร ใช้ทำอะไร และลบได้อย่างไร",
};

const UPDATED = "2026-12-18";

export default async function PrivacyPage() {
  const email = await contactEmail();
  const reach = email ? (
    <>
      อีเมล <a href={`mailto:${email}`}>{email}</a> หรือฟอร์มในหน้า{" "}
      <Link href="/contact">Contact</Link>
    </>
  ) : (
    <>
      ฟอร์มในหน้า <Link href="/contact">Contact</Link>
    </>
  );

  return (
    <DocPage title="Privacy" sub="นโยบายความเป็นส่วนตัว" updated={UPDATED}>
      <div className="hb-prose">
        <p>
          หน้านี้อธิบายว่า Hopbu เก็บข้อมูลอะไรของคุณ เอาไปใช้ทำอะไร และคุณขอดูหรือลบได้อย่างไร
          ตาม พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) ผู้ดูแลข้อมูลคือทีม Hopbu
          ติดต่อได้ทาง {reach}
        </p>

        <h2 id="collect">ข้อมูลที่เราเก็บ</h2>
        <ul>
          <li>
            <strong>เมื่อคุณ Login</strong> ด้วย Google, Facebook หรือ Discord
            เราได้รับอีเมล ชื่อ รูปโปรไฟล์ และรหัสบัญชีของผู้ให้บริการนั้น เราไม่เห็นรหัสผ่านของคุณ
          </li>
          <li>
            <strong>Profile</strong> ชื่อที่แสดง รูป และ Bio ที่คุณตั้งเอง
          </li>
          <li>
            <strong>สิ่งที่คุณทำบน Hopbu</strong> เกมที่ลง รูปที่อัปโหลด ความคิดเห็น Like
            และเกมที่ Save ไว้
          </li>
          <li>
            <strong>อุปกรณ์ที่ Login อยู่</strong> IP address และชนิดเบราว์เซอร์ของแต่ละ
            Session เพื่อให้คุณดูและ Logout เครื่องอื่นได้ใน Settings
          </li>
          <li>
            <strong>ยอด Views</strong> เวลามีคนเปิดหน้าเกม เราเก็บรหัสที่แปลงจาก IP
            และเบราว์เซอร์แบบย้อนกลับไม่ได้ เพื่อไม่นับคนเดิมซ้ำ
          </li>
          <li>
            <strong>Feedback</strong> ข้อความที่คุณส่ง หน้าที่ส่งมา และช่องทางติดต่อถ้าคุณใส่ไว้
          </li>
        </ul>

        <h2 id="use">เราใช้ข้อมูลทำอะไร</h2>
        <ul>
          <li>ให้คุณ Login และใช้ Like, Save, My list, My games และความคิดเห็นได้</li>
          <li>
            แสดงชื่อและรูปของคุณข้างเกมและความคิดเห็นที่คุณ Post (ถ้าคุณไม่ได้เลือก Anonymous)
          </li>
          <li>จัดอันดับ Trending และ Most liked</li>
          <li>กันสแปมและการใช้งานที่ผิดปกติ</li>
          <li>ตอบ Feedback และคำขอแก้ไขเกม</li>
        </ul>
        <p>เราไม่ขายข้อมูลของคุณ และไม่ส่งข้อมูลให้ใครเพื่อการโฆษณา</p>

        <h2 id="cookies">Cookie และการนับผู้เข้าชม</h2>
        <p>
          Hopbu ใช้ Cookie ตัวเดียวชื่อ <code>session_id</code> เพื่อจำว่าคุณ Login อยู่
          JavaScript อ่าน Cookie นี้ไม่ได้ ส่วนธีมสว่าง/มืดที่คุณเลือก
          เก็บไว้ในเบราว์เซอร์ของคุณเองเท่านั้น
        </p>
        <p>
          เรานับจำนวนผู้เข้าชมด้วย Umami ซึ่งไม่ใช้ Cookie และไม่เก็บข้อมูลที่ระบุตัวคุณได้
          เราเห็นแค่ภาพรวม เช่น จำนวนคนเปิดแต่ละหน้า มาจากเว็บไหน ใช้มือถือหรือคอม
          และประเทศ
        </p>

        <h2 id="share">ใครเห็นข้อมูลบ้าง</h2>
        <ul>
          <li>ทุกคนเห็นเกมที่ Publish แล้ว ชื่อที่แสดง รูป Bio และความคิดเห็นของคุณ</li>
          <li>อีเมลของคุณไม่แสดงให้ใครเห็น</li>
          <li>
            ข้อมูลเก็บบนเซิร์ฟเวอร์ที่เราเช่าจาก DigitalOcean ส่วนการ Login ผ่าน Google,
            Facebook และ Discord เป็นไปตามนโยบายของผู้ให้บริการนั้น
          </li>
        </ul>

        <h2 id="keep">เก็บนานแค่ไหน</h2>
        <p>
          เราเก็บข้อมูลบัญชีไว้ตราบที่คุณยังใช้ Hopbu Session ที่ไม่ได้ใช้จะหมดอายุเอง Feedback
          เก็บไว้จนกว่าทีมจัดการเสร็จ
        </p>

        <h2 id="delete">ลบบัญชีและข้อมูลของคุณ</h2>
        <p>คุณลบบัญชีเองได้ทุกเมื่อ:</p>
        <ol>
          <li>
            Login แล้วไปที่ <Link href="/settings#account">Settings</Link>
          </li>
          <li>กด Delete account แล้วยืนยัน</li>
        </ol>
        <p>
          เมื่อลบแล้ว เราจะ Logout ทุกเครื่อง ซ่อนเกมทั้งหมดของคุณ ลบอีเมล ชื่อ รูป Bio
          และการเชื่อมกับ Google, Facebook หรือ Discord ทันที ความคิดเห็นที่เคย Post
          จะเหลือแค่ข้อความ โดยแสดงชื่อเป็น &ldquo;บัญชีที่ลบแล้ว&rdquo;
        </p>
        <p>
          ถ้า Login ไม่ได้แล้ว หรืออยากให้ลบความคิดเห็นด้วย ติดต่อเราทาง {reach}{" "}
          บอกช่องทางที่คุณใช้ Login (Google, Facebook หรือ Discord) และชื่อที่แสดง
          เราจะลบให้ภายใน 30 วัน และแจ้งกลับเมื่อเสร็จ ถ้าคุณ Login ด้วย Facebook แล้วเอา
          Hopbu ออกจากการตั้งค่า Facebook ของคุณ ก็ส่งคำขอแบบเดียวกันมาได้
        </p>

        <h2 id="rights">สิทธิ์ของคุณ</h2>
        <p>
          ตาม PDPA คุณขอดู ขอสำเนา ขอแก้ไข ขอลบ หรือคัดค้านการใช้ข้อมูลของคุณได้ ชื่อ รูป และ
          Bio แก้เองได้ใน Settings เรื่องอื่นติดต่อเราทาง {reach} ถ้าคิดว่าเราใช้ข้อมูลไม่ถูกต้อง
          คุณร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลได้
        </p>

        <h2 id="changes">การแก้ไขนโยบายนี้</h2>
        <p>
          ถ้าเราเปลี่ยนวิธีใช้ข้อมูล เราจะแก้หน้านี้และวันที่ด้านบน ถ้าเป็นเรื่องสำคัญ
          เราจะแจ้งบนหน้าเว็บด้วย
        </p>
      </div>
    </DocPage>
  );
}
