import { cyberConfig } from "@/domains/cyber";
import ReportFormClient from "@/components/signal/ReportFormClient";

export default function CyberReportPage() {
  return <ReportFormClient config={cyberConfig} />;
}
