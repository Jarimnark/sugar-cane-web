import type { Metadata } from "next";
import { contactEmail, DocPage } from "@/components/site/doc-page";
import { FeedbackCard, ListingRequestCard } from "@/components/site/feedback";

export const metadata: Metadata = {
  title: "Contact",
  description: "ติดต่อทีม Hopbu ส่ง Feedback หรือขอแก้ไขและลบเกม",
};

export default async function ContactPage() {
  const email = await contactEmail();
  return (
    <DocPage title="Contact" sub="ติดต่อทีม Hopbu">
      <div className="hb-prose">
        {email ? (
          <p>
            มีคำถาม อยากร่วมงาน หรือเจอปัญหา ส่งอีเมลมาที่{" "}
            <a href={`mailto:${email}`}>{email}</a> หรือเขียนในฟอร์มข้างล่างก็ได้
          </p>
        ) : (
          <p>
            มีคำถาม อยากร่วมงาน หรือเจอปัญหา เขียนในฟอร์มข้างล่างได้เลย ทีมอ่านทุกข้อความ
          </p>
        )}
      </div>
      <FeedbackCard id="feedback" />
      <ListingRequestCard id="developers" />
    </DocPage>
  );
}
