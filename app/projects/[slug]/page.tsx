import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import { client } from "@/sanity/lib/client";
import CoverImageSelection from "@/app/components/CoverImageSelection";
import GalleryCarousel from "@/app/components/GalleryCarousel";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type SanityImage = {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  lqip?: string;
};

type GalleryImage = {
  _type: "image";
  _key: string;
  url: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
  lqip?: string;
};

type GalleryVideo = {
  _type: "video";
  _key: string;
  url: string;
  caption?: string;
};

type GalleryPdf = {
  _type: "pdf";
  _key: string;
  url: string;
  title?: string;
  filename?: string;
};

type GalleryItem = GalleryImage | GalleryVideo | GalleryPdf;

type Project = {
  title: string;
  location?: string;
  year?: string;
  firm?: string;
  role?: string;
  projectType?: string;
  professor?: string;
  collaborators?: string[];
  slug?: string;
  description?: PortableTextBlock[];
  coverImage?: SanityImage;
  gallery?: GalleryItem[];
};

type SiteSettings = {
  email?: string;
};

type ProjectPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

/* -------------------------------------------------------------------------- */
/* Header Styling                                                             */
/* -------------------------------------------------------------------------- */

// Independent project title typography.
// Changes here will NOT affect SiteHeader or other pages.

const PROJECT_TITLE_CLASSES =
  "font-editorial text-[36px] font-thin leading-none tracking-[-0.07em] whitespace-nowrap sm:text-[48px] md:text-[58px] lg:text-[64px]";

const LINK_CLASSES =
  "transition-opacity duration-200 hover:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";

/* -------------------------------------------------------------------------- */
/* Queries                                                                    */
/* -------------------------------------------------------------------------- */

async function getProject(slug: string): Promise<Project | null> {
  return client.fetch(
    `
      *[
        _type == "project" &&
        slug.current == $slug
      ][0] {
        title,
        location,
        year,
        firm,
        role,
        projectType,
        professor,
        collaborators,
        description,

        "slug": slug.current,

        "coverImage": coverImage {
          alt,
          "url": asset->url,
          "width": asset->metadata.dimensions.width,
          "height": asset->metadata.dimensions.height,
          "lqip": asset->metadata.lqip
        },

        "gallery": gallery[] {
          _key,
          _type,

          ...select(
            _type == "image" => {
              alt,
              caption,
              "url": asset->url,
              "width": asset->metadata.dimensions.width,
              "height": asset->metadata.dimensions.height,
              "lqip": asset->metadata.lqip
            },

            _type == "video" => {
              caption,
              "url": file.asset->url
            },

            _type == "pdf" => {
              "title": title,
              "url": file.asset->url,
              "filename": file.asset->originalFilename
            }
          )
        }
      }
    `,
    { slug },
    { cache: "no-store" }
  );
}

async function getSiteSettings(): Promise<SiteSettings | null> {
  return client.fetch(
    `
      *[_type == "siteSettings"][0] {
        email
      }
    `,
    {},
    { cache: "no-store" }
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;

  const [project, settings] = await Promise.all([
    getProject(slug),
    getSiteSettings(),
  ]);

  if (!project) {
    notFound();
  }

  const email = settings?.email || "hello@example.com";

  /* ------------------------------------------------------------------------ */
  /* Project Metadata                                                         */
  /* ------------------------------------------------------------------------ */

  const projectDetails = [
    {
      label: "Location",
      value: project.location,
    },
    {
      label: "Year",
      value: project.year,
    },
    {
      label: "Firm",
      value: project.firm,
    },
    {
      label: "Role",
      value: project.role,
    },
    {
      label: "Type",
      value: project.projectType,
    },
    {
      label: "Professor",
      value: project.professor,
    },
    {
      label: "Collaborators",
      value:
        project.collaborators && project.collaborators.length > 0
          ? project.collaborators.join(", ")
          : undefined,
    },
  ].filter((detail) => detail.value);

  const galleryItems = (project.gallery || []).filter((item) => item.url);

  const titleParts = project.title.trim().split(/\s+/);

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-black">
      {/* ------------------------------------------------------------------ */}
      {/* Cover Image                                                         */}
      {/* ------------------------------------------------------------------ */}

      <section className="relative w-full bg-white px-4 pt-4 pb-4 md:px-8 md:pt-5 md:pb-10">
        {project.coverImage?.url && (
          <CoverImageSelection
            src={project.coverImage.url}
            alt={project.coverImage.alt || project.title}
            lqip={project.coverImage.lqip}
            width={project.coverImage.width}
            height={project.coverImage.height}
          />
        )}
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Independent Project Header                                         */}
      {/* ------------------------------------------------------------------ */}

      {/* Fixed Project Title - Top Left */}

      <div className="fixed left-4 top-4 z-[201] text-white mix-blend-difference md:left-10 md:top-8">
        <Link
          href="/"
          aria-label={`${project.title} homepage`}
          className={`block ${LINK_CLASSES}`}
        >
          <h1 className={PROJECT_TITLE_CLASSES}>
            {titleParts.map((part, index) => (
              <span key={`${part}-${index}`} className="block">
                {part}
              </span>
            ))}
          </h1>
        </Link>
      </div>

      {/* Fixed Navigation - Top Right */}

      <header className="pointer-events-none fixed inset-x-0 top-0 z-[200] text-black">
        <nav
          aria-label="Primary navigation"
          className="
            pointer-events-auto
            flex
            items-center
            justify-end
            gap-x-9
            px-4
            pt-4
            md:px-10
            md:pt-8
            font-sabon
            italic
            text-[11px]
            font-normal
            leading-none
            tracking-[0.12em]
          "
        >
          <Link href="/cv" className={LINK_CLASSES}>
            cv
          </Link>

          <Link href="/digital-garden" className={LINK_CLASSES}>
            digital garden
          </Link>

          <a href={`mailto:${email}`} className={LINK_CLASSES}>
            contact
          </a>
        </nav>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Description and Project Details                                    */}
      {/* ------------------------------------------------------------------ */}

      <section className="px-5 py-20 md:px-8 md:py-28 lg:py-32">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-x-8">
          {/* Project Description */}

          <div className="md:col-span-6 md:col-start-2 lg:col-span-5 lg:col-start-3">
            {project.description && project.description.length > 0 ? (
              <div className="font-mabrypro text-[16px] font-normal leading-[1.22] tracking-[-0.018em] md:text-[18px] lg:text-[20px]">
                <PortableText
                  value={project.description}
                  components={{
                    block: {
                      normal: ({ children }) => (
                        <p className="mb-5 last:mb-0">{children}</p>
                      ),

                      h2: ({ children }) => (
                        <h2 className="mb-5 mt-10 text-[1.25em] font-semibold leading-[0.95] tracking-[-0.025em]">
                          {children}
                        </h2>
                      ),

                      h3: ({ children }) => (
                        <h3 className="mb-4 mt-8 text-[1.05em] font-semibold leading-none">
                          {children}
                        </h3>
                      ),
                    },

                    list: {
                      bullet: ({ children }) => (
                        <div className="my-5 space-y-2">{children}</div>
                      ),

                      number: ({ children }) => (
                        <div className="my-5 space-y-2">{children}</div>
                      ),
                    },

                    listItem: {
                      bullet: ({ children }) => (
                        <div className="grid grid-cols-[22px_1fr] gap-1">
                          <span aria-hidden="true">//</span>
                          <span>{children}</span>
                        </div>
                      ),

                      number: ({ children, value }) => (
                        <div className="grid grid-cols-[28px_1fr] gap-1">
                          <span>{value.level}.</span>
                          <span>{children}</span>
                        </div>
                      ),
                    },
                  }}
                />
              </div>
            ) : (
              <p className="font-mabrypro text-[16px] leading-[1.2] md:text-[18px]">
                Project description coming soon.
              </p>
            )}
          </div>

          {/* Project Metadata */}

          {projectDetails.length > 0 && (
            <aside className="md:col-span-3 md:col-start-9">
              <dl className="grid grid-cols-2 gap-x-7 gap-y-7 font-mabrypro md:grid-cols-1 lg:grid-cols-2">
                {projectDetails.map((detail) => (
                  <div key={detail.label}>
                    <dt className="mb-1.5 text-[9px] font-normal uppercase leading-none tracking-[0.06em] text-neutral-500 md:text-[10px]">
                      {detail.label}
                    </dt>

                    <dd className="text-[11px] font-medium uppercase leading-[1.25] tracking-[0.015em] md:text-[12px]">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Additional Project Gallery                                         */}
      {/* ------------------------------------------------------------------ */}

      {galleryItems.length > 0 && (
        <section className="px-0 md:px-4 md:py-16">
          <GalleryCarousel items={galleryItems} projectTitle={project.title} />
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Bottom Navigation                                                   */}
      {/* ------------------------------------------------------------------ */}

      <footer className="px-5 py-8 md:px-8 md:py-10">
        <div className="flex items-center justify-between border-t border-black pt-4 font-mabrypro text-[9px] font-normal uppercase tracking-[0.05em] md:text-[10px]">
          <Link
            href="/"
            className="transition-opacity hover:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            ← Home
          </Link>

          <span>{project.year || "Dean Hjerpyn"}</span>
        </div>
      </footer>
    </main>
  );
}
