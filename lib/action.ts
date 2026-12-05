// "use server";

// import prisma from "./prisma";
import {
  UIExam,
  ExamWithQuestions,
  ExamResult,
  Student,
  Teacher,
} from "@/utils/types";

// src/lib/db.ts (or wherever you keep this)
// import { PrismaClient,  Prisma } from '@prisma/client';
import {
  PrismaClient,
  Prisma,
  ExamResult as PrismaExamResult,
  User,
} from "@prisma/client";

const prisma = new PrismaClient();

export const dbUtils = {
  // ======================
  // Exam operations
  // ======================

  /**
   * If exam.id exists, update; otherwise create a new exam.
   * You can adjust the input type to whatever you use in your app (DTO, zod schema, etc).
   */
  async getExams(): Promise<ExamWithQuestions[]> {
    return prisma.exam.findMany({
      include: { questions: true },
    });
  },

  async saveExam(exam: UIExam): Promise<ExamWithQuestions> {
    const questions = exam.questions.map((q) => ({
      text: q.text,
      options: q.options, // string[] = valid JSON
      correctAnswer: q.correctAnswer,
    }));

    if (exam.id) {
      return prisma.exam.update({
        where: { id: exam.id },
        data: {
          title: exam.title,
          subject: {
            connect: { id: exam.subject },
          },
          class: exam.class,
          timeLimit: exam.timeLimit,
          startTime: new Date(exam.startTime),
          endTime: new Date(exam.endTime),
          isPublished: exam.isPublished,
          questions: {
            deleteMany: {},
            create: questions,
          },
        },
        include: { questions: true },
      });
    }

    return prisma.exam.create({
      data: {
        title: exam.title,
        subject: {
          connect: { id: exam.subject },
        },
        class: exam.class,
        timeLimit: exam.timeLimit,
        startTime: new Date(exam.startTime),
        endTime: new Date(exam.endTime),
        isPublished: exam.isPublished ?? false,
        questions: {
          create: questions,
        },
      },
      include: { questions: true },
    });
  },
  async togglePublish(examId: string, isPublished: boolean) {
    return prisma.exam.update({
      where: { id: examId },
      data: { isPublished },
    });
  },

  async deleteExam(examId: string): Promise<void> {
    await prisma.exam.delete({
      where: { id: examId },
    });
  },

  async getExam(examId: string) {
    // Include questions and results if you need them
    return prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: true,
        results: true,
      },
    });
  },

  async getSubject() {
    return prisma.subject.findMany({
      select: {
        id: true,
        name: true,
        code: true,
      },
    });
  },

  // ======================
  // Result operations
  // ======================

  async getResults(): Promise<PrismaExamResult[]> {
    return prisma.examResult.findMany();
  },

  async getResultsByExam(examId: string): Promise<PrismaExamResult[]> {
    return prisma.examResult.findMany({
      where: { examId },
    });
  },

  async getResultsByClass(className: string): Promise<PrismaExamResult[]> {
    return prisma.examResult.findMany({
      where: { studentClass: className },
    });
  },

  async saveResult(input: {
    examId: string;
    studentId: string; // or string | null if you made it optional in schema
    score: number;
    studentClass: string;
    totalQuestions: number;
    timeTaken: number;
    answers: Record<string, number>;
  }): Promise<PrismaExamResult> {
    return prisma.examResult.create({
      data: {
        examId: input.examId,
        studentId: null,
        score: input.score,
        studentClass: input.studentClass,
        totalQuestions: input.totalQuestions,
        timeTaken: input.timeTaken,
        answer: input.answers, // Json
        // dateTaken uses default(now())
      },
    });
  },

  // ======================
  // Student operations
  // ======================

  async getStudentsInfo(): Promise<Student[]> {
    return prisma.student.findMany();
  },

  async addUserSubject(userId: string, subjectId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        subjects: {
          connect: { id: subjectId },
        },
      },
      include: { subjects: true },
    });
  },

  // async saveStudentinfo(
  //   student: Omit<Student, "id" | "result">
  // ): Promise<Student> {
  //   return prisma.student.create({
  //     data: {
  //       firstName: student.firstName,
  //       lastName: student.lastName,
  //       class: student.class,
  //     },
  //   });
  // },

  // ======================
  // Teacher operations
  // ======================

  // async getTeachers(): Promise<Teacher[]> {
  //   return prisma.teacher.findMany();
  // },

  /**
   * Register a new teacher.
   * You can replace the type with your own DTO if you like.
   */
  // async registerTeacher(data: Omit<Teacher, "id">): Promise<Teacher> {
  //   return prisma.teacher.create({
  //     data: {
  //       firstName: data.firstName,
  //       lastName: data.lastName,
  //       // class: data.class,
  //       subjects: data.subject, // this is Json in schema
  //     },
  //   });
  // },
};
