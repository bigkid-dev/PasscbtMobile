import { Exam, Question } from "@prisma/client";

export type { Exam, Question };

// Prisma types with relations included
export type ExamWithQuestions = Exam & {
  questions: Question[];
};

// export interface Question {
//   id: string;
//   text: string;
//   options: string[];
//   correctAnswer: number;
// }

// export interface Exam {
//   id: string;
//   title: string;
//   subject: string;
//   class: string;
//   timeLimit: number; // in minutes
//   startTime: Date;
//   endTime: Date;
//   questions: Question[];
//   isPublished: boolean;
//   createdAt: Date;
// }

export type BoardType = "JAMB" | "WAEC" | "NECO" | "GCE" | "POST_UTME"

export interface UIQuestion {
  id?: string;
  text: string;
  options: string[];
  correctAnswer: number;
  instruction?: string;
  board?: BoardType;
  fastestSolve?: string | null; 
  explanation?: string;
  type?: string;
  year?: string;
  examId?: string;
  topicId?: string;
  topicName?: string;
  html?: string;
  isCalc?: boolean;
}

export interface UIExam {
  id?: string;
  title: string;
  subject: string;
  class: string;
  timeLimit: number;
  startTime: string; // form date string
  endTime: string; // form date string
  isPublished: boolean;
  questions: UIQuestion[];
}

export interface FormExam {
  title: string;
  subject: string;
  topic: string;
  timeLimit: number;
  isPublished: boolean;
  questions: UIQuestion[];
  class: string;
  startTime: string;
  endTime: string;
}

export type UpdateExamDTO = {
  id: string;
  title?: string;
  subject?: string;
  class?: string;
  timeLimit?: number;
  startTime?: Date;
  endTime?: Date;
};

export interface ExamResult {
  id: string;
  studentId: string;
  examId: string;
  studentName: string;
  studentClass: string;
  score: number;
  totalQuestions: number;
  answers: Record<string, number>;
  dateTaken: string;
  timeTaken: number; // in seconds
}

export interface StudentAnswer {
  questionId: string;
  selectedAnswer: number;
}

export const CLASSES = ["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3"] as const;

export const SUBJECTS = [
  "Computer_Science",
  "English_Language",
  "Mathematics",
  "Fine_Art",
  "Civic",
  "History",
  "PVS",
  "BST",
  "PHE",
  "Yoruba",
  "Data",
  "Business_Studies",
  "Economics",
] as const;

export type ClassType = (typeof CLASSES)[number];

export interface Student {
  firstName: string;
  lastName: string;
  class: string;
}

type Subject = (typeof SUBJECTS)[number];

export interface Teacher {
  firstName: string;
  lastName: string;
  subject: Subject[];
}
