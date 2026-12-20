import { createFileRoute } from "@tanstack/react-router";
import { EmberBun } from "@/components/ember-bun";

export const Route = createFileRoute("/")({
  component: EmberBun,
});
