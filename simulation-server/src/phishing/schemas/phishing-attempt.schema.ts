import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PhishingAttemptDocument = PhishingAttempt & Document;

export enum PhishingAttemptStatus {
  PENDING = 'pending',
  SENT = 'sent',
  CLICKED = 'clicked',
}

@Schema({ collection: 'phishing_attempts', timestamps: { createdAt: true, updatedAt: false } })
export class PhishingAttempt {
  @Prop({ required: true })
  recipientEmail: string;

  @Prop({ type: Types.ObjectId, ref: 'PhishingTemplate', required: true })
  templateId: Types.ObjectId;

  @Prop({
    type: String,
    enum: PhishingAttemptStatus,
    default: PhishingAttemptStatus.PENDING,
  })
  status: PhishingAttemptStatus;

  @Prop()
  createdAt: Date;

  @Prop({ type: Date, default: null })
  clickedAt: Date | null;
}

export const PhishingAttemptSchema = SchemaFactory.createForClass(PhishingAttempt);
