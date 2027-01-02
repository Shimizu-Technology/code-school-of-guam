// Restrict each comparison to a named host. The privacy notice uses the same selection.
// Recheck /api/v1/endpoints/zdr and pricing before switching the public model.
export const models = {
  haiku: { id: 'anthropic/claude-haiku-5.5', host: 'amazon-bedrock', company: 'Amazon Web Services' },
  luna: { id: 'openai/gpt-6-luna', host: 'azure', company: 'Microsoft' },
  flash: { id: 'deepseek/deepseek-v4.1-flash-1214', host: 'deepinfra/fp8', company: 'DeepInfra' },
} as const

// Tied on the visitor questions, with the shortest median time to first word and worst-case wait among the finalists.
export const assistantModel = models.haiku
