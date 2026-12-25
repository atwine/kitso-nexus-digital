import { Link } from "react-router";

// "Built on belief. Driven by knowledge." (Paper page H, "Story").
const Story = () => (
  <section className="page-line py-14 lg:py-[120px]">
    <div className="mx-auto flex max-w-[1200px] flex-col gap-5 lg:flex-row lg:gap-20">
      <h2 className="text-[34px] leading-9 tracking-[-0.045em] lg:w-[440px] lg:shrink-0 lg:text-[52px] lg:leading-[54px]">
        Built on belief. Driven by knowledge.
      </h2>
      <div className="flex flex-col gap-5 text-[17px] leading-7 text-[#3C3A37] lg:gap-[22px] lg:text-[19px] lg:leading-[31px]">
        <p>
          Kitso Nexus Advisory was founded on a simple belief: businesses in Southern Africa deserve the same calibre of operational technology and
          consulting that's available anywhere in the world.
        </p>
        <p>
          We saw too many organisations struggling with manual processes, disconnected systems and ERP that didn't fit their reality. So we built a
          consultancy that leads with listening, not software.
        </p>
        <p>
          Based in Gaborone, we build long-term partnerships, not one-off projects. When you work with us, you get a team that stays well beyond
          go-live.
        </p>
        <p>
          See our{" "}
          <Link to="/services" className="font-semibold text-kn-teal underline underline-offset-4">
            ERP, custom software and training services
          </Link>
          .
        </p>
      </div>
    </div>
  </section>
);

export default Story;
