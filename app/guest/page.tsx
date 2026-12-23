import type { Metadata } from "next";
import GuestForm from "@/components/GuestForm";
import PageTop from "@/components/PageTop";

export const metadata: Metadata = {
  title: "Be a guest",
  description: "Apply to be a guest on Life in Uptime. We talk with engineers, IT leaders and technologists about how they really got here.",
  alternates: { canonical: "/guest" },
};

export default function GuestPage() {
  return (
    <>
      <PageTop title="Come tell us how you got here" wide>
        <p className="mt-5 max-w-[50ch] text-xl">
          We talk with engineers, IT leaders and technologists about their careers. You don&apos;t need a big title or a big following, and the less straight your path was, the better.
        </p>
      </PageTop>
      <div className="mx-auto grid max-w-[1240px] gap-x-20 gap-y-12 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[22rem_minmax(0,40rem)]">
        <div className="space-y-9">
          <section>
            <h2 className="title-md">What makes a good episode</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-blue">
              <li>A real turn in your career, like a setback, an outage, a mentor or a big decision</li>
              <li>A way into tech that wasn&apos;t a straight line</li>
              <li>Something a listener can use, even if their path looks nothing like yours</li>
            </ul>
          </section>
          <section>
            <h2 className="title-md">What we usually pass on</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-blue">
              <li>A product pitch</li>
              <li>A technical talk with no story about you in it</li>
              <li>A bio without anything to talk about</li>
            </ul>
          </section>
        </div>
        <GuestForm />
      </div>
    </>
  );
}
