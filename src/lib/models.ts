export type Model = {
  id: string;
  name: string;
  description: string;
};

/**
 * Only one backend model exists today (LLM_MODEL). More entries can be added
 * when the router exposes them.
 */
export const MODELS: Model[] = [
  {
    id: "neuraflix-chat",
    name: "NeuraFlix Chat",
    description: "Fast, everyday conversations",
  },
];

export const DEFAULT_MODEL_ID = MODELS[0].id;

export function getModel(modelId: string): Model {
  return MODELS.find((model) => model.id === modelId) ?? MODELS[0];
}
