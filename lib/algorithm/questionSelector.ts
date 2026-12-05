// lib/utils/questionSelector.ts
export interface Question {
  text: string;
  options: string[];
  correctAnswer: number;
  instruction: string;
  explanation: string;
  fastestSolve: string;
  tip: string;
  type: string;
  year: number;
  examId: string | null;
  topicId: string | null;
  topicName: string;
  subTopic: string;
  subjectName: string;
  html: string | null;
  isCalc: boolean;
}

export interface SyllabusItem {
  Topic: string;
  subTopic: string[];
}

export interface QuestionFilter {
  count: number;
  syllabus: SyllabusItem[];
  subject?: string;
  years?: number[];
}

/**
 * Select random questions from all available questions
 * Runs entirely on client side
 */
export function selectRandomQuestions(
  allQuestions: Question[],
  filter: QuestionFilter,
): Question[] {
  if (allQuestions.length === 0) {
    console.warn("No questions provided");
    return [];
  }

  // Step 1: Filter by subject if specified
  let filteredQuestions = allQuestions;
  if (filter.subject) {
    filteredQuestions = filteredQuestions.filter(
      (q) => q.subjectName.toLowerCase() === filter.subject!.toLowerCase(),
    );
  }

  // Step 2: Filter by syllabus subtopics
  if (filter.syllabus && filter.syllabus.length > 0) {
    const syllabusSubtopics = new Set<string>();

    filter.syllabus.forEach((item) => {
      item.subTopic.forEach((subTopic) => {
        syllabusSubtopics.add(normalizeString(subTopic));
      });
    });

    filteredQuestions = filteredQuestions.filter((question) => {
      return syllabusSubtopics.has(normalizeString(question.subTopic));
    });
  }

  // Step 3: Filter by years if specified
  if (filter.years && filter.years.length > 0) {
    filteredQuestions = filteredQuestions.filter((q) =>
      filter.years!.includes(q.year),
    );
  }

  // Step 4: Remove duplicate questions based on text content (using a more robust ID)
  const uniqueQuestions = new Map<string, Question>();

  filteredQuestions.forEach((question) => {
    // Create a unique key that combines text and subtopic to avoid false duplicates
    // This prevents removing questions that have same text but different subtopics
    const uniqueKey = generateQuestionId(question);

    // Only keep the first occurrence of each unique question
    if (!uniqueQuestions.has(uniqueKey)) {
      uniqueQuestions.set(uniqueKey, question);
    }
  });

  filteredQuestions = Array.from(uniqueQuestions.values());

  // Step 5: Select random questions
  if (filteredQuestions.length === 0) {
    console.warn("No questions match the filter criteria");
    return [];
  }

  if (filteredQuestions.length <= filter.count) {
    return shuffleArray([...filteredQuestions]);
  }

  // Pass a copy to avoid mutation
  return getRandomQuestionsWithDistribution(
    [...filteredQuestions],
    filter.count,
  );
}

/**
 * Get random questions ensuring distribution across subtopics
 */
function getRandomQuestionsWithDistribution(
  questions: Question[],
  count: number,
): Question[] {
  // Group questions by subtopic
  const questionsBySubTopic = new Map<string, Question[]>();

  questions.forEach((question) => {
    const key = normalizeString(question.subTopic);
    if (!questionsBySubTopic.has(key)) {
      questionsBySubTopic.set(key, []);
    }
    questionsBySubTopic.get(key)!.push(question);
  });

  const selectedQuestions: Question[] = [];
  const usedQuestionIds = new Set<string>();

  // Keep track of used question texts to prevent ANY duplicates
  const usedQuestionTexts = new Set<string>();

  // First pass: Take at least one from each subtopic
  const subTopicsArray = Array.from(questionsBySubTopic.keys());

  for (const subTopic of subTopicsArray) {
    if (selectedQuestions.length >= count) break;

    const availableQuestions = questionsBySubTopic
      .get(subTopic)!
      .filter((q) => {
        const id = generateQuestionId(q);
        const text = normalizeString(q.text);
        // Check both ID and text to ensure no duplicates
        return !usedQuestionIds.has(id) && !usedQuestionTexts.has(text);
      });

    if (availableQuestions.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableQuestions.length);
      const randomQuestion = availableQuestions[randomIndex];
      selectedQuestions.push(randomQuestion);
      usedQuestionIds.add(generateQuestionId(randomQuestion));
      usedQuestionTexts.add(normalizeString(randomQuestion.text));
    }
  }

  // Second pass: Fill remaining slots randomly from remaining questions
  const remainingQuestions = questions.filter((q) => {
    const id = generateQuestionId(q);
    const text = normalizeString(q.text);
    return !usedQuestionIds.has(id) && !usedQuestionTexts.has(text);
  });

  // Shuffle remaining questions for randomness
  const shuffledRemaining = shuffleArray([...remainingQuestions]);

  // Take only what we need to reach the count
  const neededCount = count - selectedQuestions.length;
  const additionalQuestions = shuffledRemaining.slice(0, neededCount);

  // Add remaining questions
  selectedQuestions.push(...additionalQuestions);

  // Final shuffle to mix the order
  return shuffleArray(selectedQuestions);
}

/**
 * Helper: Generate unique ID for question (enhanced to be more specific)
 */
export function generateQuestionId(question: Question): string {
  // Use more fields to create a truly unique identifier
  // This prevents different questions with same text from being considered duplicates
  return `${normalizeString(question.text)}_${question.year}_${normalizeString(question.subTopic)}`;
}

/**
 * Helper: Normalize string for comparison
 */
export function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .trim();
}

/**
 * Helper: Generate unique ID for question
 */

/**
 * Helper: Shuffle array using Fisher-Yates algorithm
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Keep the rest of your V2 functions (selectRandomQuestionsV2, etc.) as they are...
/**
 * Algotithm 2: Generate unique ID for question
 */

export interface QuestionFilterV2 {
  count: number;
  topics: Set<string>; // Set of topic names
  subTopics: Set<string>; // Set of subtopic names
  subject?: string;
  years?: number[];
  ensureTopicDistribution?: boolean; // Whether to ensure questions come from different topics
  ensureSubtopicDistribution?: boolean; // Whether to ensure questions come from different subtopics
}

/**
 * Select random questions using separate topic and subtopic filters
 * Runs entirely on client side
 */
export function selectRandomQuestionsV2(
  allQuestions: Question[],
  filter: QuestionFilterV2,
): Question[] {
  if (allQuestions.length === 0) {
    console.warn("No questions provided");
    return [];
  }

  // Step 1: Filter by subject if specified
  let filteredQuestions = allQuestions;
  if (filter.subject) {
    filteredQuestions = filteredQuestions.filter(
      (q) => q.subjectName?.toLowerCase() === filter.subject!.toLowerCase(),
    );
  }

  // Step 2: Filter by topics and/or subtopics
  if (
    (filter.topics && filter.topics.size > 0) ||
    (filter.subTopics && filter.subTopics.size > 0)
  ) {
    filteredQuestions = filteredQuestions.filter((question) => {
      const normalizedTopic = normalizeString(question.topicName!);
      const normalizedSubTopic = normalizeString(question.subTopic!);

      // Check if question matches either topic OR subtopic criteria
      const matchesTopic =
        filter.topics?.size === 0 ||
        Array.from(filter.topics).some(
          (topic) => normalizeString(topic) === normalizedTopic,
        );

      const matchesSubTopic =
        filter.subTopics?.size === 0 ||
        Array.from(filter.subTopics).some(
          (subTopic) => normalizeString(subTopic) === normalizedSubTopic,
        );

      // Include question if it matches either topics OR subtopics
      // If both sets are empty, include all (handled by size check above)
      return matchesTopic || matchesSubTopic;
    });
  }

  // Step 3: Filter by years if specified
  if (filter.years && filter.years.length > 0) {
    filteredQuestions = filteredQuestions.filter((q) =>
      filter.years!.includes(q.year),
    );
  }

  // Step 4: Remove duplicate questions based on text content
  const uniqueQuestions = new Map<string, Question>();

  filteredQuestions.forEach((question) => {
    // Create a unique key using text and year to identify duplicates
    const uniqueKey = `${normalizeString(question.text)}_${question.year}_${normalizeString(question.subTopic)}`;

    // Only keep the first occurrence of each unique question
    if (!uniqueQuestions.has(uniqueKey)) {
      uniqueQuestions.set(uniqueKey, question);
    }
  });

  filteredQuestions = Array.from(uniqueQuestions.values());

  // Step 5: Select random questions with optional distribution
  if (filteredQuestions.length === 0) {
    console.warn("No questions match the filter criteria");
    return [];
  }

  if (filteredQuestions.length <= filter.count) {
    return shuffleArray([...filteredQuestions]);
  }

  // Choose distribution strategy based on flags
  if (filter.ensureTopicDistribution && filter.ensureSubtopicDistribution) {
    return getRandomQuestionsWithTopicAndSubtopicDistribution(
      filteredQuestions,
      filter.count,
      filter.topics,
      filter.subTopics,
    );
  } else if (filter.ensureTopicDistribution) {
    return getRandomQuestionsWithTopicDistribution(
      filteredQuestions,
      filter.count,
      filter.topics,
    );
  } else if (filter.ensureSubtopicDistribution) {
    return getRandomQuestionsWithSubtopicDistribution(
      filteredQuestions,
      filter.count,
      filter.subTopics,
    );
  } else {
    // No distribution required, just random selection
    return getRandomQuestionsSimple(filteredQuestions, filter.count);
  }
}

// Update the distribution functions to also prevent duplicates
function getRandomQuestionsWithTopicDistribution(
  questions: Question[],
  count: number,
  topics: Set<string>,
): Question[] {
  // Group questions by topic
  const questionsByTopic = new Map<string, Question[]>();

  questions.forEach((question) => {
    const key = normalizeString(question.topicName!);
    if (!questionsByTopic.has(key)) {
      questionsByTopic.set(key, []);
    }
    questionsByTopic.get(key)!.push(question);
  });

  const selectedQuestions: Question[] = [];
  const usedQuestionIds = new Set<string>();
  const usedTexts = new Set<string>(); // Track used question texts

  // First pass: Take at least one from each topic (up to count)
  const topicsArray = Array.from(questionsByTopic.keys());
  shuffleArray(topicsArray); // Randomize topic order

  for (const topic of topicsArray) {
    if (selectedQuestions.length >= count) break;

    const availableQuestions = questionsByTopic.get(topic)!.filter((q) => {
      const id = generateQuestionId(q);
      const text = normalizeString(q.text);
      return !usedQuestionIds.has(id) && !usedTexts.has(text);
    });

    if (availableQuestions.length > 0) {
      const randomQuestion =
        availableQuestions[
          Math.floor(Math.random() * availableQuestions.length)
        ];
      selectedQuestions.push(randomQuestion);
      usedQuestionIds.add(generateQuestionId(randomQuestion));
      usedTexts.add(normalizeString(randomQuestion.text));
    }
  }

  // Second pass: Fill remaining slots randomly from all questions
  const remainingQuestions = questions.filter((q) => {
    const id = generateQuestionId(q);
    const text = normalizeString(q.text);
    return !usedQuestionIds.has(id) && !usedTexts.has(text);
  });

  while (selectedQuestions.length < count && remainingQuestions.length > 0) {
    const randomIndex = Math.floor(Math.random() * remainingQuestions.length);
    const selected = remainingQuestions[randomIndex];
    selectedQuestions.push(selected);
    usedQuestionIds.add(generateQuestionId(selected));
    usedTexts.add(normalizeString(selected.text));
    remainingQuestions.splice(randomIndex, 1);
  }

  return shuffleArray(selectedQuestions);
}

function getRandomQuestionsWithTopicAndSubtopicDistribution(
  questions: Question[],
  count: number,
  topics: Set<string>,
  subTopics: Set<string>,
): Question[] {
  const selectedQuestions: Question[] = [];
  const usedQuestionIds = new Set<string>();
  const usedTexts = new Set<string>(); // Track used question texts

  // Group questions by topic first
  const questionsByTopic = new Map<string, Question[]>();
  const questionsBySubTopic = new Map<string, Question[]>();

  questions.forEach((question) => {
    // Group by topic
    const topicKey = normalizeString(question.topicName);
    if (!questionsByTopic.has(topicKey)) {
      questionsByTopic.set(topicKey, []);
    }
    questionsByTopic.get(topicKey)!.push(question);

    // Also group by subtopic for second pass
    const subTopicKey = normalizeString(question.subTopic);
    if (!questionsBySubTopic.has(subTopicKey)) {
      questionsBySubTopic.set(subTopicKey, []);
    }
    questionsBySubTopic.get(subTopicKey)!.push(question);
  });

  // Phase 1: Ensure at least one question from each topic (if possible)
  const topicsArray = Array.from(questionsByTopic.keys());
  shuffleArray(topicsArray);

  for (const topic of topicsArray) {
    if (selectedQuestions.length >= count) break;

    const availableQuestions = questionsByTopic.get(topic)!.filter((q) => {
      const id = generateQuestionId(q);
      const text = normalizeString(q.text);
      return !usedQuestionIds.has(id) && !usedTexts.has(text);
    });

    if (availableQuestions.length > 0) {
      // Try to pick from different subtopics within this topic if possible
      const questionsInTopic = availableQuestions;
      const usedSubTopicsInTopic = new Set<string>();

      // Try to pick a question from a subtopic we haven't used in this topic
      let chosenQuestion = null;
      for (const q of shuffleArray(questionsInTopic)) {
        const subTopicKey = normalizeString(q.subTopic);
        if (!usedSubTopicsInTopic.has(subTopicKey)) {
          chosenQuestion = q;
          usedSubTopicsInTopic.add(subTopicKey);
          break;
        }
      }

      // If all subtopics already used or only one subtopic, pick randomly
      if (!chosenQuestion && availableQuestions.length > 0) {
        chosenQuestion =
          availableQuestions[
            Math.floor(Math.random() * availableQuestions.length)
          ];
      }

      if (chosenQuestion) {
        selectedQuestions.push(chosenQuestion);
        usedQuestionIds.add(generateQuestionId(chosenQuestion));
        usedTexts.add(normalizeString(chosenQuestion.text));
      }
    }
  }

  // Phase 2: Try to ensure subtopic distribution with remaining slots
  if (selectedQuestions.length < count) {
    const subTopicsArray = Array.from(questionsBySubTopic.keys());
    shuffleArray(subTopicsArray);

    // Track which subtopics we've already used
    const usedSubTopics = new Set<string>();
    selectedQuestions.forEach((q) => {
      usedSubTopics.add(normalizeString(q.subTopic));
    });

    // Try to add questions from unused subtopics
    for (const subTopic of subTopicsArray) {
      if (selectedQuestions.length >= count) break;
      if (usedSubTopics.has(subTopic)) continue; // Skip already used subtopics

      const availableQuestions = questionsBySubTopic
        .get(subTopic)!
        .filter((q) => {
          const id = generateQuestionId(q);
          const text = normalizeString(q.text);
          return !usedQuestionIds.has(id) && !usedTexts.has(text);
        });

      if (availableQuestions.length > 0) {
        const randomQuestion =
          availableQuestions[
            Math.floor(Math.random() * availableQuestions.length)
          ];
        selectedQuestions.push(randomQuestion);
        usedQuestionIds.add(generateQuestionId(randomQuestion));
        usedTexts.add(normalizeString(randomQuestion.text));
        usedSubTopics.add(subTopic);
      }
    }
  }

  // Phase 3: Fill any remaining slots randomly
  if (selectedQuestions.length < count) {
    const remainingQuestions = questions.filter((q) => {
      const id = generateQuestionId(q);
      const text = normalizeString(q.text);
      return !usedQuestionIds.has(id) && !usedTexts.has(text);
    });

    while (selectedQuestions.length < count && remainingQuestions.length > 0) {
      const randomIndex = Math.floor(Math.random() * remainingQuestions.length);
      const selected = remainingQuestions[randomIndex];
      selectedQuestions.push(selected);
      usedQuestionIds.add(generateQuestionId(selected));
      usedTexts.add(normalizeString(selected.text));
      remainingQuestions.splice(randomIndex, 1);
    }
  }

  return shuffleArray(selectedQuestions);
}

// Keep the simple random selection function with deduplication
function getRandomQuestionsSimple(
  questions: Question[],
  count: number,
): Question[] {
  const shuffled = shuffleArray([...questions]);
  const selected: Question[] = [];
  const usedTexts = new Set<string>();

  for (const question of shuffled) {
    if (selected.length >= count) break;
    const text = normalizeString(question.text);
    if (!usedTexts.has(text)) {
      selected.push(question);
      usedTexts.add(text);
    }
  }

  return selected;
}
/**
 * Get random questions ensuring distribution across subtopics
 */
/**
 * Get random questions ensuring distribution across subtopics
 */
function getRandomQuestionsWithSubtopicDistribution(
  questions: Question[],
  count: number,
  subTopics: Set<string>,
): Question[] {
  // Group questions by subtopic
  const questionsBySubTopic = new Map<string, Question[]>();

  questions.forEach((question) => {
    const key = normalizeString(question.subTopic);
    if (!questionsBySubTopic.has(key)) {
      questionsBySubTopic.set(key, []);
    }
    questionsBySubTopic.get(key)!.push(question);
  });

  const selectedQuestions: Question[] = [];
  const usedQuestionIds = new Set<string>();
  const usedTexts = new Set<string>(); // ADD THIS - Track used question texts

  // First pass: Take at least one from each subtopic (up to count)
  const subTopicsArray = Array.from(questionsBySubTopic.keys());
  shuffleArray(subTopicsArray); // Randomize subtopic order

  for (const subTopic of subTopicsArray) {
    if (selectedQuestions.length >= count) break;

    const availableQuestions = questionsBySubTopic
      .get(subTopic)!
      .filter((q) => {
        const id = generateQuestionId(q);
        const text = normalizeString(q.text);
        return !usedQuestionIds.has(id) && !usedTexts.has(text); // MODIFIED
      });

    if (availableQuestions.length > 0) {
      const randomQuestion =
        availableQuestions[
          Math.floor(Math.random() * availableQuestions.length)
        ];
      selectedQuestions.push(randomQuestion);
      usedQuestionIds.add(generateQuestionId(randomQuestion));
      usedTexts.add(normalizeString(randomQuestion.text)); // ADD THIS
    }
  }

  // Second pass: Fill remaining slots randomly from all questions
  const remainingQuestions = questions.filter((q) => {
    const id = generateQuestionId(q);
    const text = normalizeString(q.text);
    return !usedQuestionIds.has(id) && !usedTexts.has(text); // MODIFIED
  });

  while (selectedQuestions.length < count && remainingQuestions.length > 0) {
    const randomIndex = Math.floor(Math.random() * remainingQuestions.length);
    const selected = remainingQuestions[randomIndex];
    selectedQuestions.push(selected);
    usedQuestionIds.add(generateQuestionId(selected));
    usedTexts.add(normalizeString(selected.text)); // ADD THIS
    remainingQuestions.splice(randomIndex, 1);
  }

  return shuffleArray(selectedQuestions);
}

/**
 * Get random questions ensuring distribution across both topics AND subtopics
 * This is more complex - we prioritize topic distribution first
 */

export function selectRandomQuestionsStrict(
  allQuestions: Question[],
  filter: QuestionFilterV2,
): Question[] {
  if (allQuestions.length === 0) {
    console.warn("No questions provided");
    return [];
  }

  // Step 1: Filter by subject if specified
  let filteredQuestions = allQuestions;
  if (filter.subject) {
    filteredQuestions = filteredQuestions.filter(
      (q) => q.subjectName.toLowerCase() === filter.subject!.toLowerCase(),
    );
  }

  // Step 2: STRICT filtering - must match both topic AND subtopic
  if (
    filter.topics &&
    filter.topics.size > 0 &&
    filter.subTopics &&
    filter.subTopics.size > 0
  ) {
    filteredQuestions = filteredQuestions.filter((question) => {
      const normalizedTopic = normalizeString(question.topicName);
      const normalizedSubTopic = normalizeString(question.subTopic);

      // Check if question matches BOTH topic AND subtopic criteria
      const matchesTopic = Array.from(filter.topics!).some(
        (topic) => normalizeString(topic) === normalizedTopic,
      );

      const matchesSubTopic = Array.from(filter.subTopics!).some(
        (subTopic) => normalizeString(subTopic) === normalizedSubTopic,
      );

      // STRICT: Include only if matches BOTH
      return matchesTopic && matchesSubTopic;
    });
  }
  // If only topics or only subtopics provided, use OR logic
  else if (filter.topics && filter.topics.size > 0) {
    filteredQuestions = filteredQuestions.filter((question) => {
      const normalizedTopic = normalizeString(question.topicName);
      return Array.from(filter.topics!).some(
        (topic) => normalizeString(topic) === normalizedTopic,
      );
    });
  } else if (filter.subTopics && filter.subTopics.size > 0) {
    filteredQuestions = filteredQuestions.filter((question) => {
      const normalizedSubTopic = normalizeString(question.subTopic);
      return Array.from(filter.subTopics!).some(
        (subTopic) => normalizeString(subTopic) === normalizedSubTopic,
      );
    });
  }

  // Step 3: Filter by years if specified
  if (filter.years && filter.years.length > 0) {
    filteredQuestions = filteredQuestions.filter((q) =>
      filter.years!.includes(q.year),
    );
  }

  // Step 4: Remove duplicate questions based on text content (ADD THIS)
  const uniqueQuestions = new Map<string, Question>();

  filteredQuestions.forEach((question) => {
    // Create a unique key using text, year, and subtopic to identify duplicates
    const uniqueKey = `${normalizeString(question.text)}_${question.year}_${normalizeString(question.subTopic)}`;

    // Only keep the first occurrence of each unique question
    if (!uniqueQuestions.has(uniqueKey)) {
      uniqueQuestions.set(uniqueKey, question);
    }
  });

  filteredQuestions = Array.from(uniqueQuestions.values());

  // Step 5: Select random questions
  if (filteredQuestions.length === 0) {
    console.warn("No questions match the filter criteria");
    return [];
  }

  if (filteredQuestions.length <= filter.count) {
    return shuffleArray([...filteredQuestions]);
  }

  // Choose distribution strategy
  if (filter.ensureTopicDistribution && filter.ensureSubtopicDistribution) {
    return getRandomQuestionsWithTopicAndSubtopicDistribution(
      filteredQuestions,
      filter.count,
      filter.topics,
      filter.subTopics,
    );
  } else if (filter.ensureTopicDistribution) {
    return getRandomQuestionsWithTopicDistribution(
      filteredQuestions,
      filter.count,
      filter.topics,
    );
  } else if (filter.ensureSubtopicDistribution) {
    return getRandomQuestionsWithSubtopicDistribution(
      filteredQuestions,
      filter.count,
      filter.subTopics,
    );
  } else {
    return getRandomQuestionsSimple(filteredQuestions, filter.count);
  }
}

// Keep the existing helper functions (normalizeString, generateQuestionId, shuffleArray)
