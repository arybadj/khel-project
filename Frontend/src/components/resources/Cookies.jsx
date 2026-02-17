import React, { useEffect } from "react";
import ResourceLayout, { SectionCard } from "./ResourceLayout";
import { setMetaTags } from "../../seo";

export default function Terms() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/cookies` : undefined;
    setMetaTags({
      title: "KHEL - Cookies",
      description: "Cookie Policy for KHEL.",
      url,
      type: "website",
    });
  }, []);

  return (
    <ResourceLayout
      eyebrow="Terms"
      title="Terms of Service"
      subtitle="Please review these terms before using Khel."
    >
      <SectionCard title="Acceptance of Terms">
        By accessing or using Khel, you agree to follow these terms and all applicable
        laws. If you do not agree, please do not use the platform.
      </SectionCard>

      <SectionCard title="User Responsibilities">
        <ul className="list-disc list-inside space-y-2">
          <li>Provide accurate information when registering or creating events.</li>
          <li>Respect tournament rules and organizer guidelines.</li>
          <li>Keep your account secure and report unauthorized activity.</li>
        </ul>
      </SectionCard>

      <SectionCard title="Organizer Responsibilities">
        Organizers are responsible for event accuracy, schedules, and communications with
        participants. Khel provides tools but does not manage the event itself.
      </SectionCard>

      <SectionCard title="Platform Changes">
        We may update or modify features to improve the experience. Material changes to these
        terms will be communicated through the platform.
      </SectionCard>
    </ResourceLayout>
  );
}
