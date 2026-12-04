import { client } from "@/sanity/lib/client";
import SiteHeader from "../components/SiteHeader";

/* -------------------------------------------------------------------------- */
/* Page configuration                                                         */
/* -------------------------------------------------------------------------- */

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type SiteSettings = {
  name?: string;
  email?: string;
  aboutHeading?: string;
  aboutBody?: string;
};

type EducationEntry = {
  _key: string;
  institution?: string;
  location?: string;
  degree?: string;
  specialization?: string;
  minor?: string;
  details?: string[];
};

type ExperienceEntry = {
  _key: string;
  position?: string;
  dates?: string;
  organization?: string;
  location?: string;
  bullets?: string[];
};

type AwardEntry = {
  _key: string;
  year?: string;
  title?: string;
};

type CVPageData = {
  educationHeading?: string;
  education?: EducationEntry[];

  experienceHeading?: string;
  experience?: ExperienceEntry[];

  awardsHeading?: string;
  awards?: AwardEntry[];

  skillsHeading?: string;
  skills?: string[];
};

/* -------------------------------------------------------------------------- */
/* Sanity queries                                                             */
/* -------------------------------------------------------------------------- */

async function getSiteSettings(): Promise<SiteSettings | null> {
  return client.fetch(
    `
      *[_type == "siteSettings"][0] {
        name,
        email,
        aboutHeading,
        aboutBody
      }
    `,
    {},
    {
      cache: "no-store",
    }
  );
}

async function getCVPage(): Promise<CVPageData | null> {
  return client.fetch(
    `
      *[_type == "cvPage"][0] {
        educationHeading,

        education[] {
          _key,
          institution,
          location,
          degree,
          specialization,
          minor,
          details
        },

        experienceHeading,

        experience[] {
          _key,
          position,
          dates,
          organization,
          location,
          bullets
        },

        awardsHeading,

        awards[] {
          _key,
          year,
          title
        },

        skillsHeading,
        skills
      }
    `,
    {},
    {
      cache: "no-store",
    }
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable components                                                        */
/* -------------------------------------------------------------------------- */

type ResumeListProps = {
  items?: string[];
};

function ResumeList({ items = [] }: ResumeListProps) {
  const validItems = items.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0
  );

  if (validItems.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 space-y-2.5">
      {validItems.map((item, index) => (
        <div
          key={`${item}-${index}`}
          className="grid grid-cols-[28px_minmax(0,1fr)] items-start gap-x-2"
        >
          <span aria-hidden="true">//</span>

          <p className="whitespace-pre-line">{item}</p>
        </div>
      ))}
    </div>
  );
}

/* Section labels */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-6 flex items-baseline gap-0.5 border-b border-black/30 pb-2 font-editorial text-[13px] font-normal lowercase leading-none tracking-[-0.01em]">
      <span aria-hidden="true">/</span>
      {children}
    </h2>
  );
}

/* -------------------------------------------------------------------------- */
/* CV page                                                                    */
/* -------------------------------------------------------------------------- */

export default async function CVPage() {
  const [settings, cv] = await Promise.all([getSiteSettings(), getCVPage()]);

  const email = settings?.email || "hello@example.com";

  const education = cv?.education || [];
  const experience = cv?.experience || [];
  const awards = cv?.awards || [];
  const skills = cv?.skills || [];

  return (
    <div className="relative min-h-screen bg-white text-black">
      {/* ------------------------------------------------------------------ */}
      {/* Header                                                             */}
      {/* ------------------------------------------------------------------ */}

      <SiteHeader
        variant="inline"
        title={settings?.name || "Dean Hjerpyn"}
        href="/"
        email={email}
      />

      {/* ------------------------------------------------------------------ */}
      {/* Main CV layout                                                     */}
      {/* ------------------------------------------------------------------ */}

      <main className="px-4 pb-28 pt-12 md:px-10 md:pb-36 md:pt-16">
        <div
          className="
            mx-auto
            grid
            w-full
            max-w-[1800px]
            grid-cols-1
            gap-y-16
            lg:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)]
            lg:gap-x-20
            xl:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]
            xl:gap-x-32
          "
        >
          {/* -------------------------------------------------------------- */}
          {/* Left column: About Me                                          */}
          {/* -------------------------------------------------------------- */}

          <aside
            className="
              no-scrollbar
              w-full
              self-start
              lg:sticky
              lg:top-32
              lg:max-h-[calc(100svh-9rem)]
              lg:overflow-y-auto
              lg:overscroll-contain
              lg:pr-4
            "
          >
            {(settings?.aboutHeading || settings?.aboutBody) && (
              <section>
                <div
                  className="
                    max-w-[380px]
                    font-editorial
                    text-[13px]
                    font-normal
                    leading-[1.45]
                    tracking-[-0.01em]
                    md:text-[14px]
                  "
                >
                  {settings?.aboutHeading && (
                    <p
                      className="
                        mb-5
                        font-editorial
                        text-[16px]
                        font-normal
                        leading-[1.25]
                        tracking-[-0.025em]
                        md:text-[17px]
                      "
                    >
                      {settings.aboutHeading}
                    </p>
                  )}

                  {settings?.aboutBody && (
                    <p className="whitespace-pre-line">{settings.aboutBody}</p>
                  )}
                </div>
              </section>
            )}
          </aside>

          {/* -------------------------------------------------------------- */}
          {/* Right column: CV sections                                      */}
          {/* -------------------------------------------------------------- */}

          <section
            className="
              min-w-0
              w-full
              font-editorial
              text-[13px]
              font-normal
              leading-[1.38]
              tracking-[-0.012em]
              md:text-[14px]
              xl:text-[15px]
            "
          >
            {/* ========================================================== */}
            {/* Education                                                   */}
            {/* ========================================================== */}

            {education.length > 0 && (
              <section className="mb-16 md:mb-20">
                <SectionHeading>
                  {cv?.educationHeading || "Education"}
                </SectionHeading>

                <div className="space-y-8 font-editorial">
                  {education.map((entry) => (
                    <article key={entry._key}>
                      {entry.institution && (
                        <p>
                          {entry.institution}
                          {entry.location ? ` in ${entry.location}` : ""}
                        </p>
                      )}

                      {entry.degree && <p>{entry.degree}</p>}

                      {entry.specialization && <p>{entry.specialization}</p>}

                      {entry.minor && <p>{entry.minor}</p>}

                      <ResumeList items={entry.details} />
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ========================================================== */}
            {/* Experience                                                  */}
            {/* ========================================================== */}

            {experience.length > 0 && (
              <section className="mb-16 md:mb-20">
                <SectionHeading>
                  {cv?.experienceHeading || "Experience"}
                </SectionHeading>

                <div className="space-y-10 md:space-y-12">
                  {experience.map((entry) => (
                    <article
                      key={entry._key}
                      className="
                        grid
                        grid-cols-1
                        gap-y-2
                        xl:grid-cols-[150px_minmax(0,1fr)]
                        xl:gap-x-8
                      "
                    >
                      <p className="text-[13px] font-normal leading-[1.3]">
                        {entry.dates}
                      </p>

                      <div>
                        {entry.position && (
                          <p className="text-[14px] font-normal leading-[1.3] md:text-[15px]">
                            {entry.position}
                          </p>
                        )}

                        {(entry.organization || entry.location) && (
                          <p className="mt-1">
                            {entry.organization}

                            {entry.organization && entry.location ? ", " : ""}

                            {entry.location}
                          </p>
                        )}

                        <ResumeList items={entry.bullets} />
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ========================================================== */}
            {/* Awards                                                      */}
            {/* ========================================================== */}

            {awards.length > 0 && (
              <section className="mb-16 md:mb-20">
                <SectionHeading>{cv?.awardsHeading || "Awards"}</SectionHeading>

                <div className="space-y-5">
                  {awards.map((award) => (
                    <article
                      key={award._key}
                      className="
                        grid
                        grid-cols-[72px_minmax(0,1fr)]
                        gap-x-4
                      "
                    >
                      <span>{award.year ? `${award.year} //` : "//"}</span>

                      {award.title && <p>{award.title}</p>}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ========================================================== */}
            {/* Special Skills                                              */}
            {/* ========================================================== */}

            {skills.length > 0 && (
              <section>
                <SectionHeading>
                  {cv?.skillsHeading || "Special Skills"}
                </SectionHeading>

                <ResumeList items={skills} />
              </section>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
