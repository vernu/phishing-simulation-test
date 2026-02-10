import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PhishingTemplateDocument = PhishingTemplate & Document;

@Schema({ collection: 'phishing_templates' })
export class PhishingTemplate {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  senderName: string;

  @Prop({ required: true })
  bodyContent: string;
}

export const PhishingTemplateSchema = SchemaFactory.createForClass(PhishingTemplate);
