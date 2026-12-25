import type { ContactReason } from "@/lib/fitCheck/calculate";
import { BOOKING_URL, CONSULTATION_MINUTES, WHATSAPP_COMMUNITY_URL } from "@/lib/contact";
import WhatsAppLogo from "@/components/WhatsAppLogo";
import { countStep } from "@/lib/fitCheck/count";
import { shareFitCheck } from "@/lib/fitCheck/share";
import { BackToSite, FitShell, ScreenTitle, Tick } from "./parts";
import { primaryButton } from "./shared";

// Screen 6 on Paper page I.
// Someone who wants it sorted soon picked "Email my report and book a call",
// so the booking card says the call is their next step.
// After a reload the name and email are gone on purpose, so the words stay general.
// Someone Odoo isn't right for yet isn't offered a call, and neither is someone who can't
// decide. If the sales representative will contact them instead, it says why.
const IN_TOUCH: Record<ContactReason, string> = {
  "custom-software": "We'll also be in touch about custom software.",
  "reach-decider": "We'll also be in touch to help you reach whoever decides.",
};

const DoneScreen = ({
  firstName,
  email,
  wantsCall = false,
  offerCall = true,
  inTouch = null,
}: {
  firstName?: string;
  email?: string;
  wantsCall?: boolean;
  offerCall?: boolean;
  inTouch?: ContactReason | null;
}) => (
  <FitShell tone="teal">
    <div className="flex flex-col gap-4 px-6 pt-[72px] lg:pt-12">
      <span className="flex size-16 items-center justify-center rounded-full bg-kn-lime">
        <Tick className="size-6" />
      </span>
      <ScreenTitle className="pt-4 text-[34px] font-bold leading-[38px] tracking-[-0.045em] text-white">
        Your report is on its way{firstName ? `, ${firstName}` : ""}.
      </ScreenTitle>
      <p className="text-base leading-6 text-white/85">
        Check <span className="break-all">{email ?? "your email"}</span> in a minute. Nothing there? Look in your spam folder.
      </p>
      {inTouch && <p className="text-base leading-6 text-white/85">{IN_TOUCH[inTouch]}</p>}
    </div>

    <div className="flex flex-col gap-3 px-6 pb-10 pt-7">
      {offerCall && (
        <section className="flex flex-col gap-2 rounded-3xl bg-white p-[22px]">
          <p className="text-xs font-bold uppercase leading-4 tracking-[0.06em] text-kn-olive">{wantsCall ? "Your next step · " : ""}Free · {CONSULTATION_MINUTES} minutes · Online</p>
          <h2 className="text-xl font-bold leading-[26px] tracking-[-0.02em] text-kn-night">{wantsCall ? "Now book your call" : "Book your report review"}</h2>
          <p className="text-[15px] leading-[22px] text-kn-body">
            We walk through your report with you and show what fixing your two weakest areas would look like.
          </p>
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => countStep("book", null)}
            className={`${primaryButton} mt-2 h-[52px] bg-kn-teal text-base text-white hover:bg-kn-teal/90`}
          >
            Pick a time
          </a>
        </section>
      )}
      <a
        href={WHATSAPP_COMMUNITY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`${primaryButton} h-14 gap-2.5 border-[1.5px] border-white/35 text-base font-semibold text-white hover:bg-white/10`}
      >
        <WhatsAppLogo className="size-5 shrink-0 text-kn-whatsapp" />
        Join the WhatsApp community
      </a>
      <button
        type="button"
        onClick={shareFitCheck}
        className={`${primaryButton} h-14 border-[1.5px] border-white/35 text-base font-semibold text-white hover:bg-white/10`}
      >
        Send this check to a friend
      </button>
      <BackToSite tone="teal" className="pt-3" />
    </div>
  </FitShell>
);

export default DoneScreen;
