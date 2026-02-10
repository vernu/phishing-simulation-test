export interface User {
  id: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
}

export interface RegisterResponse {
  message: string;
  user: User;
}

export interface PhishingTemplate {
  _id: string;
  name: string;
  subject: string;
  senderName: string;
  bodyContent: string;
}

export interface PhishingAttempt {
  _id: string;
  recipientEmail: string;
  templateId: PhishingTemplate | string;
  status: 'pending' | 'sent' | 'clicked';
  createdAt: string;
  clickedAt: string | null;
}
