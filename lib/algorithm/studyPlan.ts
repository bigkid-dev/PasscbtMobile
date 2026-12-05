// utils/studyPlanGenerator.ts
import { StudyPlan, Subject } from "@prisma/client";

interface Topic {
  id: string;
  title: string;
  order: number | null;
  content?: string;
  explanation?: string;
  memoryTrick?: string;
}

interface Syllabus {
  id: string;
  title: string;
  topics: Topic[];
  subjectId: string;
}

interface StudyPlanConfig {
  startDate: Date;
  hoursPerDay: number;
  daysPerWeek: number[];
  includeWeekends: boolean;
  difficultyLevel: "easy" | "medium" | "hard";
  preferredStudyTime: "morning" | "afternoon" | "evening";
}

export class StudyPlanGenerator {
  /**
   * Generate a 30-day study plan for multiple subjects
   */
  static async generateMultiSubjectPlan(
    syllabuses: Syllabus[],
    userId: string,
    config: StudyPlanConfig,
  ): Promise<StudyPlan[]> {
    const studyPlans: StudyPlan[] = [];

    // For each syllabus, generate a study plan
    for (const syllabus of syllabuses) {
      const studyPlan = await this.generateStudyPlan(syllabus, userId, config);
      studyPlans.push(studyPlan);
    }

    return studyPlans;
  }

  /**
   * Generate a study plan for a single syllabus
   */
  static async generateStudyPlan(
    syllabus: Syllabus,
    userId: string,
    config: StudyPlanConfig,
  ): Promise<any> {
    const {
      startDate,
      hoursPerDay,
      daysPerWeek,
      includeWeekends,
      difficultyLevel,
    } = config;
    const topics = syllabus.topics.sort((a, b) => a.order! - b.order!);

    // Calculate topics per day based on difficulty
    const topicsPerDay = this.calculateTopicsPerDay(
      topics.length,
      difficultyLevel,
    );

    // Generate study dates
    const studyDates = this.generateStudyDates(
      startDate,
      30,
      daysPerWeek,
      includeWeekends,
    );

    // Distribute topics across study dates
    const studyPlanItems = this.distributeTopics(
      topics,
      studyDates,
      topicsPerDay,
      hoursPerDay,
    );

    // Create study plan
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 30);

    const studyPlan = {
      title: `${syllabus.title} - 30-Day Study Plan`,
      startDate,
      endDate,
      subjectId: syllabus.subjectId,
      syllabusId: syllabus.id,
      userId,
      color: this.getSubjectColor(syllabus.title),
      items: studyPlanItems,
    };

    return studyPlan;
  }

  /**
   * Calculate how many topics to cover per day based on difficulty
   */
  private static calculateTopicsPerDay(
    totalTopics: number,
    difficultyLevel: "easy" | "medium" | "hard",
  ): number {
    const days = 22; // Assuming 8 rest days in 30 days

    switch (difficultyLevel) {
      case "easy":
        return Math.ceil(totalTopics / days);
      case "medium":
        return Math.ceil((totalTopics * 1.2) / days); // 20% more intensive
      case "hard":
        return Math.ceil((totalTopics * 1.5) / days); // 50% more intensive
      default:
        return Math.ceil(totalTopics / days);
    }
  }

  /**
   * Generate study dates for the plan
   */
  private static generateStudyDates(
    startDate: Date,
    totalDays: number,
    daysPerWeek: number[],
    includeWeekends: boolean,
  ): Date[] {
    const studyDates: Date[] = [];
    const currentDate = new Date(startDate);

    for (let i = 0; i < totalDays; i++) {
      const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 1 = Monday, etc.

      // Check if this day should be included
      const shouldInclude =
        (includeWeekends || (dayOfWeek !== 0 && dayOfWeek !== 6)) &&
        daysPerWeek.includes(dayOfWeek);

      if (shouldInclude) {
        studyDates.push(new Date(currentDate));
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return studyDates;
  }

  /**
   * Distribute topics across study dates
   */
  private static distributeTopics(
    topics: Topic[],
    studyDates: Date[],
    topicsPerDay: number,
    hoursPerDay: number,
  ): any[] {
    const studyPlanItems: any[] = [];
    let topicIndex = 0;

    for (let i = 0; i < studyDates.length && topicIndex < topics.length; i++) {
      const date = studyDates[i];

      // Determine topics for this day
      const dayTopics = topics.slice(topicIndex, topicIndex + topicsPerDay);
      topicIndex += topicsPerDay;

      // Create study plan items for each topic
      dayTopics.forEach((topic, topicOrder) => {
        studyPlanItems.push({
          topicId: topic.id,
          date: new Date(date),
          duration: Math.floor((hoursPerDay * 60) / dayTopics.length), // Equal time per topic
          order: topicOrder + 1,
          notes: `Study ${topic.title}`,
        });
      });
    }

    return studyPlanItems;
  }

  /**
   * Assign colors based on subject
   */
  private static getSubjectColor(subjectTitle: string): string {
    const colors = {
      CRS: "#EF4444", // Red
      Chemistry: "#10B981", // Emerald
      Math: "#3B82F6", // Blue
      Physics: "#8B5CF6", // Violet
      Biology: "#F59E0B", // Amber
      English: "#EC4899", // Pink
      default: "#6B7280", // Gray
    };

    for (const [key, color] of Object.entries(colors)) {
      if (subjectTitle.toLowerCase().includes(key.toLowerCase())) {
        return color;
      }
    }

    return colors.default;
  }
}
