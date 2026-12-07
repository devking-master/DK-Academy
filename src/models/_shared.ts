import { Schema, model, models, type Model, type SchemaDefinition, type SchemaOptions } from "mongoose";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnySchema = Schema<any>;
/** Non-generic factory: keeps TypeScript from deep-inferring huge schema literal types. */
export const mk = (def: object, opts?: SchemaOptions): AnySchema => new Schema(def as SchemaDefinition, opts);
export function defineModel<T>(name: string, schema: AnySchema): Model<T> {
  return (models[name] ?? model(name, schema)) as unknown as Model<T>;
}
export { Schema };
