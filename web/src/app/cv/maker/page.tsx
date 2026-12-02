import { CvMaker } from "@/components/cv/cv-maker";

export const dynamic = "force-dynamic";

export default function MakerPage() {
  return <CvMaker />;
}

export const metadata = {
  title: "CV Maker — Devzard",
  description: "Build your CV step-by-step — with or without AI.",
};
