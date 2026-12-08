"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid, List } from "lucide-react";
import { workProjects } from "@/lib/work/projects";
import {
  directoryCategory, directoryCapabilities, matchesDirectoryCategory,
  workVisuals, directoryCategories, isDirectoryCategory, type DirectoryCategory,
} from "@/lib/work/directory";
import "./work-gallery.css";
import { WorkMedia } from "@/components/work-media";
import { mediaForRole } from "@/lib/work/media";

type WorkView = "grid" | "list";
const viewPreferenceKey = "aiwa-work-view";
const categoryCounts = Object.fromEntries(directoryCategories.map(option => [
  option.id, workProjects.filter(project => matchesDirectoryCategory(project, option.id)).length,
]));

function readViewPreference(): WorkView {
  const urlView = new URL(window.location.href).searchParams.get("view");
  if (urlView === "list" || urlView === "grid") return urlView;
  try {
    return window.localStorage.getItem(viewPreferenceKey) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
}

export function WorkGallery() {
  const [category, setCategory] = useState<DirectoryCategory>("all");
  const [view, setView] = useState<WorkView>("list");

  useEffect(() => {
    const restore = () => {
      const requested = new URL(window.location.href).searchParams.get("category");
      setCategory(isDirectoryCategory(requested) ? requested : "all");
      setView(readViewPreference());
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  const filtered = workProjects.filter(project => matchesDirectoryCategory(project, category));
  const updateLocation = (nextCategory: DirectoryCategory, nextView: WorkView) => {
    const url = new URL(window.location.href);
    if (nextCategory === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", nextCategory);
    url.searchParams.set("view", nextView);
    window.history.pushState(null, "", url.pathname + url.search + url.hash);
  };
  const selectCategory = (next: DirectoryCategory) => {
    if (next === category) return;
    updateLocation(next, view);
    setCategory(next);
  };
  const selectView = (next: WorkView) => {
    if (next === view) return;
    updateLocation(category, next);
    setView(next);
    try { window.localStorage.setItem(viewPreferenceKey, next); } catch { /* optional preference */ }
  };

  return (
    <section className="work-gallery" aria-label="Selected Aiwa projects"
      data-work-gallery data-filter={category} data-view={view}>
      <div className="work-gallery__filterbar work-page__gutter">
        <div className="work-gallery__filters" role="group" aria-label="Filter projects by capability">
          {directoryCategories.map(option => (
            <button key={option.id} type="button" onClick={() => selectCategory(option.id)}
              aria-pressed={category === option.id} aria-controls="work-projects"
              data-filter-button={option.id}>
              {option.label} <span>{String(categoryCounts[option.id]).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <div className="work-gallery__view-controls" role="group" aria-label="Project display mode">
          <button type="button" aria-pressed={view === "list"} aria-controls="work-projects"
            data-view-button="list" onClick={() => selectView("list")}>
            <List size={19} strokeWidth={1.9} aria-hidden="true"/><span>LIST</span>
          </button>
          <button type="button" aria-pressed={view === "grid"} aria-controls="work-projects"
            data-view-button="grid" onClick={() => selectView("grid")}>
            <LayoutGrid size={17} strokeWidth={1.9} aria-hidden="true"/><span>GRID</span>
          </button>
        </div>
      </div>

      <p aria-live="polite" aria-atomic="true" className="work-gallery__sr">
        Showing {filtered.length} of {workProjects.length} projects.
      </p>
      <ol className="work-gallery__list work-page__gutter" id="work-projects">
        {filtered.map(project => {
          const projectNumber = String(workProjects.findIndex(item => item.slug === project.slug) + 1).padStart(2, "0");
          const tags = directoryCapabilities(project);
          const labels = directoryCategories.filter(option => tags.some(tag => tag === option.id));
          const media = mediaForRole(project.media, view === "list" ? "list-thumbnail" : "gallery-cover");
          return (
            <li key={project.slug} className={"work-gallery__item work-gallery__item--" + project.slug}
              data-work-project={project.slug} data-category={directoryCategory(project)} data-capabilities={tags.join(" ")}>
              <Link className="work-gallery__link" href={"/work/" + project.slug}
                aria-labelledby={"work-client-" + project.slug} aria-describedby={"work-description-" + project.slug}>
                <span className="work-gallery__number" aria-hidden="true">{projectNumber}</span>
                <div className="work-gallery__art" style={{ backgroundColor: workVisuals[project.slug].accent }}>
                  <WorkMedia asset={media} sizes={view === "list"
                    ? "(max-width: 767px) 32vw, 24vw"
                    : "(max-width: 767px) 92vw, 48vw"}/>
                </div>
                <div className="work-gallery__caption">
                  <strong className="work-gallery__client" id={"work-client-" + project.slug}>{project.client}</strong>
                  <span className="work-gallery__title">{project.title}</span>
                  <span className="work-gallery__desc" id={"work-description-" + project.slug}>{project.shortDescription}</span>
                  <span className="work-gallery__discipline">{labels.map(option => option.label).join(" / ")}</span>
                  <span className="work-gallery__provenance">{media.provenance.replaceAll("-", " ").toUpperCase()}</span>
                </div>
                <ArrowUpRight className="work-gallery__row-arrow" size={26} strokeWidth={1.5} aria-hidden="true"/>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
