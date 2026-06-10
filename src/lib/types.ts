export interface ActionItem {
  task: string;
  owner: string | null;
  due: string | null;
}

export interface MeetingSummary {
  duration: string;
  participants: string[];
  summary: string;
  decisions: string[];
  actions: ActionItem[];
}

export interface TranscribeResponse {
  transcript: string;
}

export interface SummarizeRequest {
  transcript: string;
}

export interface SummarizeResponse {
  result: MeetingSummary;
}
