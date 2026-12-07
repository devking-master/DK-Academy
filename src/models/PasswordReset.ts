import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    /** SHA-256 of the emailed token; the raw token is never stored. */
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
// Mongo removes expired documents automatically.
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type PasswordResetDoc = InferSchemaType<typeof schema>;
export const PasswordResetModel =
  (models.PasswordReset as Model<PasswordResetDoc>) ||
  model<PasswordResetDoc>("PasswordReset", schema);
