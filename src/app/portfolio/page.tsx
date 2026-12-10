import { IaDirectory } from "@/components/ia-directory";
import { pageMetadata } from "@/lib/seo";

const description = "Explore Aiwa's published project stories and collections. Discover the thinking, craft and technology behind the work.";
export const metadata = pageMetadata("/portfolio", {
  title: "Portfolio | Aiwa Media Group", description,
  openGraph: { title: "Portfolio | Aiwa Media Group", description, type: "website" },
});
export default function Page() {
  return <IaDirectory path="/portfolio" label="Portfolio" headline="THE WORK." emphasis="IN CONTEXT." description={description} items={[{"href":"/portfolio/development","label":"Development portfolio","description":"Responsive websites, software and digital experiences."},{"href":"/portfolio/creatives","label":"Creatives portfolio","description":"Film, photography and design, told as a story."},{"href":"/portfolio/campaigns","label":"Campaigns portfolio","description":"Marketing, advertising, brand and events, with a way to book."},{"href":"/work","label":"Selected work","description":"Explore individual creative and marketing projects."},{"href":"/work/case-studies","label":"Case studies","description":"Discover documented client stories and outcomes."}]}/>;
}
