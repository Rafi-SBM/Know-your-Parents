export interface InterviewClip {
  id: string;
  file: Blob;
  name: string;
  seconds: number;
}
export interface InterviewAnswer {
  questionId: string;
  text: string;
  clips: InterviewClip[];
}
export interface InterviewDraft {
  id: string;
  personId: string;
  topicId: string;
  questionIndex: number;
  answers: InterviewAnswer[];
  createdAt: string;
  updatedAt: string;
}
