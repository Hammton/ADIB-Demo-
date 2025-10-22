import type { Suggestion } from "./app/components/Composer/Suggestions";

type Config = {
  /**
   * The prompt suggestions to show during the zero state when the user has yet to interact with the agent / copilot.
   */
  prefilledSuggestions?: Suggestion[];
};

export const config: Config = {
  prefilledSuggestions: [
    {
      text: "Show me a breakdown of all components by type with charts",
      type: "analyze",
    },
    {
      text: "Visualize applications by lifecycle status",
      type: "analyze",
    },
    {
      text: "Show me the most connected applications with a network graph",
      type: "investigate",
    },
    {
      text: "Compare active vs retired components with charts",
      type: "analyze",
    },
    {
      text: "Show me applications per department with visualization",
      type: "analyze",
    },
  ],
};
