import { create } from "zustand";
import { persist } from "zustand/middleware";

interface StudentState {
  student: null | {
    studentId: string;
    regNumber: string;
    firstName: string;
    lastName: string;
    class: string;
  };
  setStudent: (data: any) => void;
  logout: () => void;
}

export const useStudentStore = create<StudentState>()(
  persist(
    (set) => ({
      student: null,

      setStudent: (data) =>
        set({
          student: {
            studentId: data.studentId,
            regNumber: data.regNumber,
            firstName: data.firstName,
            lastName: data.lastName,
            class: data.class,
          },
        }),
      logout: () => set({ student: null }),
    }),
    {
      name: "student-session",
    }
  )
);
