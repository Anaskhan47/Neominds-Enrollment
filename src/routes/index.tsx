import { createFileRoute } from "@tanstack/react-router";
import { EnrollmentFlow } from "@/components/enrollment/EnrollmentFlow";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Enroll — NeoMinds Tech Hub" },
      {
        name: "description",
        content:
          "Premium student enrollment for NeoMinds Tech Hub — modern programs in tech, design, and AI.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main>
      <EnrollmentFlow />
    </main>
  );
}
